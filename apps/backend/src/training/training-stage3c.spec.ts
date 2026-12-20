import { afterEach, describe, expect, it, mock } from 'bun:test';
import { createHash } from 'crypto';
import { Readable } from 'stream';
import { snapshotProfile, EXPERIMENT_PROFILE_POLICY } from './experiment-profile';
import { TrainingService } from './training.service';
import { ExportService } from '../export/export.service';
import { ExportDatasetFormat } from '../export/dto/create-export.dto';
import { DEFAULT_BASE_MODEL } from './supported-models';
import { SyntheticService } from '../synthetic/synthetic.service';

const profile = () => ({ id: 'isolated-research', version: '1', status: 'ACTIVE', targetRole: 'backend_developer',
  experienceLevel: 'Entry', language: 'en', competencyCategories: ['api'], questionCategories: ['technical'],
  rubricVersion: 'fixture-rubric-1', trainingObjective: 'Fixture instruction tuning', evaluationObjective: 'Held-out fixture preparation',
  eligibilityRules: { syntheticOnly: true, datasetTypes: ['interview_question'] } });
const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });
const sha = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
function fixture() {
  let dataset: any = null;
  let job: any = null;
  const models: any[] = [];
  const objects = new Map<string, Buffer>();
  const rows = Array.from({ length: 30 }, (_, i) => ({ id: `synthetic-fixture-${i}`, subjectId: `subject-${i}`,
    datasetType: 'interview_question', profession: { key: 'backend_developer' }, seniorityLevel: 'Entry', language: 'en', isSynthetic: true,
    content: { question: `Explain fixture API concern ${i}`, answer_text: `Fixture response for concern ${i}` } }));
  const prisma: any = {
    datasetRecord: { findMany: mock(async () => rows) }, document: { findMany: mock(async () => []) },
    datasetExport: {
      create: mock(async ({ data }: any) => { dataset = structuredClone(data); return dataset; }),
      findUnique: mock(async () => dataset), findMany: mock(async () => dataset ? [dataset] : []),
    },
    trainingJob: {
      create: mock(async ({ data }: any) => {
        if (data.id && job?.id === data.id) throw Object.assign(new Error('Unique request'), { code: 'P2002' });
        job = { id: 'fixture-job', ...structuredClone(data) }; return job;
      }),
      findUnique: mock(async () => job ? { ...job, datasetExport: dataset, modelVersions: models } : null),
      findMany: mock(async () => job ? [job] : []),
      update: mock(async ({ where, data }: any) => {
        if (where.status?.in && !where.status.in.includes(job.status)) throw Object.assign(new Error('Terminal job'), { code: 'P2025' });
        Object.assign(job, data); return { ...job, modelVersions: models };
      }),
      updateMany: mock(async ({ where, data }: any) => {
        if (job.status !== where.status) return { count: 0 };
        Object.assign(job, data); return { count: 1 };
      }),
    },
    modelVersion: {
      findUnique: mock(async ({ where }: any) => {
        const found = where.id ? models.find(value => value.id === where.id)
          : models.find(value => value.name === where.name_version?.name && value.version === where.name_version?.version);
        return found ? { ...found, trainingJob: job } : null;
      }), count: mock(async () => models.length),
      create: mock(async ({ data }: any) => { const value = { id: `model-${models.length}`, ...data }; models.push(value); return value; }),
    },
    auditLog: { create: mock(async () => ({})) },
  };
  prisma.$transaction = mock(async (callback: any) => callback(prisma));
  const storage: any = {
    uploadExportArtifact: mock(async (key: string, bytes: Buffer) => { objects.set(`dataset-exports/${key}`, bytes); return `dataset-exports/${key}`; }),
    getExportArtifactStream: mock(async (key: string) => Readable.from([objects.get(key)!])),
    artifactExists: mock(async (uri: string) => objects.has(uri.replace(/^s3:\/\//, ''))),
    getPresignedDownloadUrl: mock(async () => 'https://fixture.invalid/adapter-download'),
  };
  const tracking: any = { recordExportRun: mock(async () => null) };
  const exports = new ExportService(prisma, storage, tracking);
  const training = new TrainingService(prisma, { get: (_key: string, fallback: string) => fallback } as any, storage);
  const freeze = () => exports.createExport({ exportName: 'isolated-fixture', format: ExportDatasetFormat.CHATML,
    datasetType: 'interview_question', experimentProfile: profile() }, 'fixture-user');
  return { prisma, rows, objects, exports, training, freeze, models };
}

describe('Stage 3C profile and workflow', () => {
  it('requires an explicit research role and preserves snapshot bytes after caller edits', () => {
    expect(EXPERIMENT_PROFILE_POLICY.defaultProfile).toBeNull();
    const input = profile(); const result = snapshotProfile(input);
    input.targetRole = 'changed'; input.eligibilityRules.datasetTypes.push('resume');
    expect(result.profile.targetRole).toBe('backend_developer');
    expect(result.profile.eligibilityRules.datasetTypes).toEqual(['interview_question']);
    expect(() => snapshotProfile({ ...profile(), targetRole: '' })).toThrow('targetRole');
  });
  it('canonicalizes key order, set ordering and whitespace', () => {
    const input = profile();
    expect(snapshotProfile({ ...input, competencyCategories: ['z', 'api', 'api'] }).sha256)
      .toBe(snapshotProfile({ ...input, id: ` ${input.id} `, competencyCategories: ['api', 'z'] }).sha256);
    expect(snapshotProfile({ ...input, language: 'mixed' }).profile.language).toBe('mixed');
  });
  for (const invalid of [null, [], { ...profile(), api_key: 'fixture-only' }, { ...profile(), status: 'ARCHIVED' },
    { ...profile(), language: 'invalid-language-tag' }, { ...profile(), eligibilityRules: { syntheticOnly: true, datasetTypes: [] } }]) {
    it(`rejects malformed, unsupported or inactive profile ${JSON.stringify(invalid)?.slice(0, 45)}`, () => {
      expect(() => snapshotProfile(invalid)).toThrow();
    });
  }
  it('freezes the profile inside the checksummed manifest and reports exclusions', async () => {
    const f = fixture(); f.rows[0].language = 'th';
    (f.rows[1] as any).metadata = { experiment_profile: { sha256: 'b'.repeat(64) } };
    const result = await f.freeze();
    const manifestBytes = f.objects.get(result.data.manifestStoragePath)!;
    const manifest = JSON.parse(manifestBytes.toString());
    expect(result.data.manifestSummary.manifest_sha256).toBe(sha(manifestBytes));
    expect(manifest.experiment_profile.sha256).toBe(snapshotProfile(profile()).sha256);
    expect(manifest.profile_validation.excluded).toEqual([
      { recordId: f.rows[0].id, reason: 'LANGUAGE_UNVERIFIED_OR_MISMATCH' },
      { recordId: f.rows[1].id, reason: 'PROFILE_SNAPSHOT_MISMATCH' },
    ]);
    expect(manifest.freeze_status).toBe('FROZEN');
    expect(manifest.lineage.every((record: any) => record.isHumanVerified === false)).toBe(true);
    expect(manifest.leakage_audit.cross_split_exact_text_hash_overlap).toBe(0);
  });
  it('rejects profile eligibility conflicts before writing storage', async () => {
    const f = fixture();
    await expect(f.exports.createExport({ exportName: 'invalid', format: ExportDatasetFormat.JSONL,
      datasetType: 'interview_question', isSyntheticOnly: false, experimentProfile: profile() })).rejects.toThrow('synthetic-only');
    expect(f.objects.size).toBe(0);
    f.rows.forEach(row => { row.language = 'th'; });
    await expect(f.freeze()).rejects.toThrow('0 eligible');
    expect(f.objects.size).toBe(0);
  });
  it('connects frozen dataset, profile, dry run, history and reusable snapshots offline', async () => {
    const f = fixture(); const frozen = await f.freeze();
    const frozenBefore = JSON.stringify(frozen.data);
    const created = await f.training.createTrainingJob({ jobName: 'Offline profile workflow', datasetExportId: frozen.data.id });
    expect((created.hyperparameters as any).experiment_metadata.experiment_profile.sha256).toBe(snapshotProfile(profile()).sha256);
    let request: any;
    globalThis.fetch = mock(async (_url: any, init: any) => {
      request = JSON.parse(init.body);
      return new Response(JSON.stringify({ status: 'DRY_RUN_CONFIG_READY', execution_mode: 'DRY_RUN', final_metrics: { trained: false } }));
    }) as any;
    const result = await f.training.triggerTrainingJob(created.id);
    expect(result.status).toBe('COMPLETED'); expect(result.checkpointUri).toBeNull();
    expect(request.experiment_metadata.experiment_profile.sha256).toBe(snapshotProfile(profile()).sha256);
    expect(request.hyperparameters.experiment_metadata).toBeUndefined();
    expect((await f.training.listExperimentProfiles()).profiles).toHaveLength(1);
    expect(((await f.training.getTrainingJob(created.id)).hyperparameters as any).experiment_metadata.dataset.manifest_sha256).toBe(frozen.data.manifestSummary.manifest_sha256);
    await f.training.triggerTrainingJob(created.id);
    expect(globalThis.fetch).toHaveBeenCalledTimes(1); expect(f.models).toHaveLength(0);
    expect(JSON.stringify(frozen.data)).toBe(frozenBefore);
  });
  it('atomically claims a queued submission once under concurrent triggers', async () => {
    const f = fixture(); const job = await f.training.createTrainingJob({ jobName: 'Concurrent dry run' });
    globalThis.fetch = mock(async () => new Response(JSON.stringify({ status: 'DRY_RUN_CONFIG_READY', final_metrics: {} }))) as any;
    await Promise.all([f.training.triggerTrainingJob(job.id), f.training.triggerTrainingJob(job.id)]);
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });
  it('returns the original job on repeated submission and rejects reuse with different configuration', async () => {
    const f = fixture(); const dto = { jobName: 'Retried submission', idempotencyKey: 'fixture-request-key' };
    const first = await f.training.createTrainingJob(dto, 'fixture-user');
    const second = await f.training.createTrainingJob(dto, 'fixture-user');
    expect(second.id).toBe(first.id);
    await expect(f.training.createTrainingJob({ ...dto, hyperparameters: { seed: 17 } }, 'fixture-user')).rejects.toThrow('different training request');
  });
  it('rejects a changed profile and never retrofits historical exports', async () => {
    const f = fixture(); const frozen = await f.freeze();
    await expect(f.training.createTrainingJob({ jobName: 'Mismatch', datasetExportId: frozen.data.id,
      experimentProfile: { ...profile(), rubricVersion: 'different' } })).rejects.toThrow('does not match');
    delete (await f.prisma.datasetExport.findUnique()).manifestSummary.experiment_profile;
    await expect(f.training.createTrainingJob({ jobName: 'Historical', datasetExportId: frozen.data.id, experimentProfile: profile() })).rejects.toThrow('UNAVAILABLE');
  });
  it('rejects real requests with empty frozen training split', async () => {
    const f = fixture(); const frozen = await f.freeze(); (await f.prisma.datasetExport.findUnique()).manifestSummary.splits.train = 0;
    await expect(f.training.createTrainingJob({ jobName: 'Empty', datasetExportId: frozen.data.id,
      executionMode: 'REAL_TRAINING' })).rejects.toThrow('nonempty training split');
  });
  for (const hp of [{ epochs: 0 }, { batch_size: 1.5 }, { learning_rate: NaN }, { seed: -1 }, { target_modules: ['unknown'] }, { quantization: '8bit' }]) {
    it(`validates training configuration before queueing ${JSON.stringify(hp)}`, async () => {
      const f = fixture(); await expect(f.training.createTrainingJob({ jobName: 'Invalid', hyperparameters: hp })).rejects.toThrow();
      expect(f.prisma.trainingJob.create).not.toHaveBeenCalled();
    });
  }
  it('retains historical jobs without inventing profile metadata', async () => {
    const f = fixture(); f.prisma.trainingJob.findMany.mockResolvedValue([{ id: 'historical', hyperparameters: {} }]);
    expect((await f.training.listExperimentProfiles()).profiles).toHaveLength(0);
    expect((await f.training.listTrainingJobs())[0].hyperparameters).toEqual({});
  });
  it('processes mocked worker completion and registers reproducibility with the candidate once', async () => {
    const f = fixture(); const frozen = await f.freeze();
    const job = await f.training.createTrainingJob({ jobName: 'Mocked worker lifecycle', datasetExportId: frozen.data.id, executionMode: 'REAL_TRAINING' });
    globalThis.fetch = mock(async (url: any) => new Response(JSON.stringify(String(url).endsWith('run-finetuning')
      ? { status: 'RUNNING', execution_mode: 'REAL_TRAINING', final_metrics: { provider: 'gpu', provider_job_id: 'fixture-provider' } }
      : { provider: 'gpu', provider_job_id: 'fixture-provider', provider_status: 'COMPLETED', normalized_status: 'COMPLETED',
        checkpoint_uri: 'gpu-worker:///isolated-fixture/adapter', raw_metadata: { effective_config: { seed: 42 },
          final_metrics: { training_loss: 0.5, final_eval_loss: 0.6 }, artifact_manifest: { files: [] }, artifact_manifest_sha256: 'a'.repeat(64) } }))) as any;
    await f.training.triggerTrainingJob(job.id);
    const result = await f.training.syncTrainingJob(job.id);
    expect((result.job.evalMetrics as any).training_loss).toBe(0.5);
    expect(result.registeredModel.evaluationMetrics.experiment_metadata.experiment_profile.sha256).toBe(snapshotProfile(profile()).sha256);
    expect(result.registeredModel.piiScanPassed).toBe(false);
    await f.training.syncTrainingJob(job.id); expect(f.models).toHaveLength(1);
    expect(f.models[0].baseModel).toBe(DEFAULT_BASE_MODEL);
    const weights = Buffer.from('CPU fixture adapter bytes');
    const manifest = Buffer.from(JSON.stringify({ files: [{ path: 'adapter.safetensors', sha256: sha(weights), size_bytes: weights.length }] }));
    f.objects.set('dataset-exports/manual-fixture/adapter.safetensors', weights);
    f.objects.set('dataset-exports/manual-fixture/artifact-manifest.json', manifest);
    const registered = await f.training.registerModelVersion({ name: 'durable-fixture', version: '1', baseModel: DEFAULT_BASE_MODEL,
      trainingJobId: job.id, artifactUri: 's3://dataset-exports/manual-fixture/adapter.safetensors',
      artifactManifestUri: 's3://dataset-exports/manual-fixture/artifact-manifest.json', artifactManifestSha256: sha(manifest) });
    const inspected = await f.training.getModelArtifacts(registered.id, true);
    expect(inspected.integrity).toBe('SHA256_VERIFIED');
    expect(inspected.experiment_metadata.experiment_profile.sha256).toBe(snapshotProfile(profile()).sha256);
    expect((await f.training.getModelArtifactDownload(registered.id)).downloadUrl).toContain('fixture.invalid');
    expect(f.models[0].artifactUri).toBe('gpu-worker:///isolated-fixture/adapter');
  });
  it('rejects mismatched generation profiles before generation starts', async () => {
    const f = fixture(); const service = new SyntheticService(f.prisma, {} as any, {} as any);
    await expect(service.createUniversalJob({ jobName: 'Fixture', datasetType: 'interview_question', industryKey: 'tech',
      professionKeys: ['unrelated'], interviewCategory: 'job', seniority: 'Entry', language: 'en', experimentProfile: profile() })).rejects.toThrow('must match');
  });
  it('reuses the profile for synthetic generation configuration and record lineage', async () => {
    const prisma: any = {
      industry: { findFirst: mock(async () => ({ id: 'fixture-industry' })) },
      profession: { findFirst: mock(async () => ({ id: 'fixture-role', name: 'Fixture role', industry: { key: 'tech' } })) },
      syntheticJob: { create: mock(async ({ data }: any) => data), update: mock(async () => ({})) },
      datasetRecord: { findMany: mock(async () => []), create: mock(async ({ data }: any) => data) },
    };
    let payload: any;
    globalThis.fetch = mock(async (_url: any, init: any) => {
      payload = JSON.parse(init.body);
      return new Response(JSON.stringify({ items: [{ question_text: 'Synthetic fixture question' }] }));
    }) as any;
    const service = new SyntheticService(prisma, { get: (_key: string, fallback: string) => fallback || 'fixture-internal-key' } as any, {} as any);
    const result = await service.createUniversalJob({ jobName: 'Synthetic fixture', datasetType: 'interview_question', industryKey: 'tech',
      professionKeys: ['backend_developer'], interviewCategory: 'job', seniority: 'Entry', language: 'en', experimentProfile: profile() }, 'fixture-user');
    expect(payload.custom_parameters.experiment_profile.sha256).toBe(snapshotProfile(profile()).sha256);
    expect(result.records[0].isSynthetic).toBe(true);
    expect(result.records[0].metadata.experiment_profile.sha256).toBe(snapshotProfile(profile()).sha256);
    expect(prisma.syntheticJob.create.mock.calls[0][0].data.generationConfig.experiment_profile.sha256).toBe(snapshotProfile(profile()).sha256);
  });
});
