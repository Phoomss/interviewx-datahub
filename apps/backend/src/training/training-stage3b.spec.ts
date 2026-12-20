import { describe, it, expect, mock } from 'bun:test';
import { createHash } from 'crypto';
import { Readable } from 'stream';
import { TrainingService } from './training.service';
import { ExportService } from '../export/export.service';
import { DEFAULT_BASE_MODEL } from './supported-models';

const sha = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
function fixture() {
  const model: any = { id: 'candidate', name: 'test', version: 'v2', artifactUri: 's3://dataset-exports/pkg/adapter.safetensors',
    benchmarkScore: 0.95, minQualityScore: 0.8, piiScanPassed: true,
    trainingJob: { id: 'job', status: 'COMPLETED', hyperparameters: { execution_mode: 'REAL_TRAINING' },
      datasetExport: { filterCriteria: { isSyntheticOnly: false }, manifestSummary: {
        realAuthorizedRecords: 1, lineage: [{ sourceDocumentId: 'linked-document', isSynthetic: false }],
      } } } };
  const prisma: any = {
    modelVersion: { findUnique: mock(async () => model), create: mock(async ({ data }: any) => data), update: mock(async ({ data }: any) => data), updateMany: mock(async () => ({ count: 1 })) },
    trainingJob: { create: mock(async ({ data }: any) => data), findUnique: mock(async () => null), update: mock(async ({ data }: any) => data) },
    consentRecord: { count: mock(async () => 0) }, auditLog: { create: mock(async () => ({})) },
    $transaction: mock(async (fn: any) => fn(prisma)),
  };
  const storage: any = { artifactExists: mock(async () => true), getExportArtifactStream: mock(async () => Readable.from([])) };
  const service = new TrainingService(prisma, { get: (_key: string, fallback: string) => fallback } as any, storage);
  return { model, prisma, storage, service };
}

describe('Stage 3B model safety', () => {
  it('manual PII claims never establish a scan result', async () => {
    const f = fixture(); f.prisma.modelVersion.findUnique.mockResolvedValue(null);
    const result = await f.service.registerModelVersion({ name: 'test', version: '1', baseModel: DEFAULT_BASE_MODEL, artifactUri: 's3://dataset-exports/pkg/adapter', piiScanPassed: true });
    expect(result.piiScanPassed).toBe(false);
  });
  for (const uri of ['gpu-worker:///tmp/adapter', 'file:///tmp/adapter', 'https://unverified.invalid/model']) {
    it(`rejects non-durable production reference ${uri}`, async () => {
      const f = fixture(); f.model.artifactUri = uri;
      await expect(f.service.promoteModel('candidate', { targetStatus: 'PRODUCTION' })).rejects.toThrow('durable');
      expect(f.prisma.modelVersion.update).not.toHaveBeenCalled();
    });
  }
  it('fails closed without object-storage verification', async () => {
    const f = fixture(); f.storage.artifactExists.mockResolvedValue(false);
    await expect(f.service.promoteModel('candidate', { targetStatus: 'PRODUCTION' })).rejects.toThrow('does not exist');
  });
  it('checks only linked documents and includes expired/withdrawn consents', async () => {
    const f = fixture();
    await f.service.promoteModel('candidate', { targetStatus: 'PRODUCTION' });
    const where = f.prisma.consentRecord.count.mock.calls[0][0].where;
    expect(where.documents.some.id.in).toEqual(['linked-document']);
    expect(where.OR.some((value: any) => value.expiresAt)).toBe(true);
  });
  it('rejects missing real-data lineage', async () => {
    const f = fixture(); delete f.model.trainingJob.datasetExport.manifestSummary.lineage;
    await expect(f.service.promoteModel('candidate', { targetStatus: 'PRODUCTION' })).rejects.toThrow('lineage');
  });
  it('rejects withdrawn linked consent', async () => {
    const f = fixture(); f.prisma.consentRecord.count.mockResolvedValue(1);
    await expect(f.service.promoteModel('candidate', { targetStatus: 'PRODUCTION' })).rejects.toThrow('withdrawn');
  });
  it('requires a system-recorded PII verification', async () => {
    const f = fixture(); f.model.piiScanPassed = false;
    await expect(f.service.promoteModel('candidate', { targetStatus: 'PRODUCTION' })).rejects.toThrow('Zero PII');
  });
  for (const corrupt of ['none', 'manifest', 'file']) {
    it(`verifies durable package bytes (${corrupt})`, async () => {
      const f = fixture(); const weights = Buffer.from('isolated adapter fixture');
      const manifest = Buffer.from(JSON.stringify({ files: [{ path: 'adapter.safetensors', size_bytes: weights.length, sha256: sha(weights) }] }));
      f.model.evaluationMetrics = { artifact_package: { manifest_uri: 's3://dataset-exports/pkg/artifact-manifest.json', manifest_sha256: corrupt === 'manifest' ? '0'.repeat(64) : sha(manifest) } };
      f.storage.getExportArtifactStream.mockImplementation(async (key: string) => Readable.from([key.endsWith('.json') ? manifest : corrupt === 'file' ? Buffer.from('corrupt') : weights]));
      if (corrupt === 'none') {
        const result = await f.service.promoteModel('candidate', { targetStatus: 'PRODUCTION' });
        expect(result.status).toBe('PRODUCTION');
      } else {
        await expect(f.service.promoteModel('candidate', { targetStatus: 'PRODUCTION' })).rejects.toThrow();
        expect(f.prisma.modelVersion.update).not.toHaveBeenCalled();
      }
    });
  }
  it('persists explicit revisions and rejects secret configuration', async () => {
    const f = fixture(); const revision = 'a'.repeat(40);
    const job = await f.service.createTrainingJob({ jobName: 'revision', model_revision: revision, tokenizer_revision: revision });
    expect((job.hyperparameters as any).model_revision).toBe(revision);
    await expect(f.service.createTrainingJob({ jobName: 'secret', hyperparameters: { api_key: 'test-only' } })).rejects.toThrow('secret');
  });
  it('binds durable package metadata during safe registration', async () => {
    const f = fixture(); f.prisma.modelVersion.findUnique.mockResolvedValue(null);
    const dto = { name: 'test', version: 'v3', baseModel: DEFAULT_BASE_MODEL, artifactUri: f.model.artifactUri,
      artifactManifestUri: 's3://dataset-exports/pkg/artifact-manifest.json', artifactManifestSha256: 'a'.repeat(64) };
    const registered = await f.service.registerModelVersion(dto);
    expect((registered.evaluationMetrics as any).artifact_package.manifest_sha256).toBe(dto.artifactManifestSha256);
    expect(registered.piiScanPassed).toBe(false);
    await expect(f.service.registerModelVersion({ ...dto, artifactManifestSha256: undefined })).rejects.toThrow('together');
  });
});

describe('Stage 3B split contracts', () => {
  const service = new ExportService({} as any, {} as any, {} as any);
  const records = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `record-${i}`, subjectId: `candidate-${i}`, content: { question: `Question ${i}`, answer_text: `Answer ${i}` } }));
  it('uses deterministic 80/10/10 splits with candidate preservation', () => {
    const original = records(20);
    const first = service.assignGroupedSplits(structuredClone(original));
    const second = service.assignGroupedSplits(structuredClone(original).reverse());
    expect([first.train.length, first.val.length, first.test.length]).toEqual([16, 2, 2]);
    expect(first.train.map(r => r.id).sort()).toEqual(second.train.map(r => r.id).sort());
  });
  it('retains small-corpus floors without duplicating records', () => {
    for (const n of [0, 1, 2, 3]) {
      const split = service.assignGroupedSplits(records(n));
      expect(split.train.length + split.val.length + split.test.length).toBe(n);
      if (n === 3) expect([split.train.length, split.val.length, split.test.length]).toEqual([1, 1, 1]);
    }
    const overridden = service.assignGroupedSplits(records(3), 0.9, 0);
    expect([overridden.train.length, overridden.val.length, overridden.test.length]).toEqual([1, 1, 1]);
  });
  for (const ratios of [[NaN, 0.1], [0.9, 0.1], [0, 0.1], [0.8, -0.1], [Infinity, 0]]) {
    it(`rejects invalid ratios ${ratios}`, () => expect(() => service.assignGroupedSplits(records(3), ratios[0], ratios[1])).toThrow());
  }
  it('rejects exact rendered-content overlap across splits', () => {
    const same = records(3).map(r => ({ ...r, content: { question: 'Same question', answer_text: 'Same answer' } }));
    expect(() => service.assignGroupedSplits(same)).toThrow('leakage');
  });
  it('keeps transitive document and candidate identities together', () => {
    const rows: any[] = records(6);
    rows[0].sourceDocumentId = 'shared-doc'; rows[1].sourceDocumentId = 'shared-doc';
    rows[1].subjectId = rows[2].subjectId;
    service.assignGroupedSplits(rows);
    expect(new Set(rows.slice(0, 3).map(r => r.split)).size).toBe(1);
  });
});
