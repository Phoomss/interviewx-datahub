import { describe, expect, it, mock } from 'bun:test';
import { Readable } from 'stream';
import { createHash } from 'crypto';
import { TrainingService } from './training.service';

const sha = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
function fixture() {
  const weights = Buffer.from('isolated synthetic adapter bytes');
  const manifest = Buffer.from(JSON.stringify({ files: [{ path: 'adapter.safetensors', size_bytes: weights.length, sha256: sha(weights) }] }));
  const model: any = { id: 'fixture-model', artifactUri: 's3://dataset-exports/fixture/adapter.safetensors',
    evaluationMetrics: { artifact_package: { manifest_uri: 's3://dataset-exports/fixture/artifact-manifest.json', manifest_sha256: sha(manifest) } },
    trainingJob: { hyperparameters: { experiment_metadata: { profile_status: 'UNAVAILABLE' } } } };
  const prisma: any = { modelVersion: { findUnique: mock(async () => model), update: mock(async () => ({})) } };
  const storage: any = { artifactExists: mock(async () => true),
    getExportArtifactStream: mock(async (key: string) => Readable.from([key.endsWith('.json') ? manifest : weights])),
    getPresignedDownloadUrl: mock(async () => 'https://fixture.invalid/verified-download') };
  const service = new TrainingService(prisma, { get: (_key: string, fallback: string) => fallback } as any, storage);
  return { service, storage, prisma, model, weights, manifest };
}

describe('Artifact inspection and verified export', () => {
  it('shows unchecked metadata until verification is actually executed', async () => {
    const f = fixture(); const info = await f.service.getModelArtifacts('fixture-model');
    expect(info.availability).toBe('UNCHECKED'); expect(info.integrity).toBe('UNAVAILABLE');
    expect(info.download_available).toBe(false); expect(f.storage.artifactExists).not.toHaveBeenCalled();
  });
  it('verifies package bytes and prepares a signed file download without changing historical records', async () => {
    const f = fixture(); const before = JSON.stringify(f.model);
    const info = await f.service.getModelArtifacts('fixture-model', true);
    expect(info.integrity).toBe('SHA256_VERIFIED'); expect(info.files).toHaveLength(1);
    expect((await f.service.getModelArtifactDownload('fixture-model')).downloadUrl).toBe('https://fixture.invalid/verified-download');
    expect(f.prisma.modelVersion.update).not.toHaveBeenCalled(); expect(JSON.stringify(f.model)).toBe(before);
  });
  it('blocks missing storage objects', async () => {
    const f = fixture(); f.storage.artifactExists.mockResolvedValue(false);
    expect((await f.service.getModelArtifacts('fixture-model', true)).availability).toBe('MISSING');
    await expect(f.service.getModelArtifactDownload('fixture-model')).rejects.toThrow('verified durable');
  });
  for (const uri of ['gpu-worker:///tmp/adapter', 'file:///tmp/model', 'simulated://model', 's3://dataset-exports/../outside/model']) {
    it(`does not offer durable export for ${uri}`, async () => {
      const f = fixture(); f.model.artifactUri = uri;
      expect((await f.service.getModelArtifacts('fixture-model', true)).availability).toBe('UNAVAILABLE');
      await expect(f.service.getModelArtifactDownload('fixture-model')).rejects.toThrow('verified durable');
      expect(f.storage.getPresignedDownloadUrl).not.toHaveBeenCalled();
    });
  }
  for (const corrupt of ['manifest', 'weights', 'path']) {
    it(`rejects corrupt artifact package ${corrupt}`, async () => {
      const f = fixture();
      if (corrupt === 'manifest') f.model.evaluationMetrics.artifact_package.manifest_sha256 = '0'.repeat(64);
      if (corrupt === 'weights') f.storage.getExportArtifactStream.mockImplementation(async (key: string) => Readable.from([key.endsWith('.json') ? f.manifest : Buffer.from('corrupt')]));
      if (corrupt === 'path') f.model.artifactUri = 's3://dataset-exports/another-package/adapter.safetensors';
      await expect(f.service.getModelArtifactDownload('fixture-model')).rejects.toThrow();
      expect(f.storage.getPresignedDownloadUrl).not.toHaveBeenCalled();
    });
  }
  for (const path of ['../outside.safetensors', '%2e%2e/outside.safetensors']) {
    it(`rejects package path traversal ${path}`, async () => {
      const f = fixture();
      const manifest = Buffer.from(JSON.stringify({ files: [{ path, sha256: sha(f.weights), size_bytes: f.weights.length }] }));
      f.model.evaluationMetrics.artifact_package.manifest_sha256 = sha(manifest);
      f.storage.getExportArtifactStream.mockResolvedValue(Readable.from([manifest]));
      await expect(f.service.getModelArtifactDownload('fixture-model')).rejects.toThrow('Invalid artifact file');
      expect(f.storage.getPresignedDownloadUrl).not.toHaveBeenCalled();
    });
  }
});
