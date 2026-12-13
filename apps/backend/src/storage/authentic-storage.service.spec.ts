import { describe, it, expect } from 'bun:test';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthenticTrack, UserRole } from '@prisma/client';
import * as crypto from 'crypto';
import { Readable } from 'stream';
import {
  AuthenticBucket,
  AuthenticS3Client,
  AuthenticStorageService,
} from './authentic-storage.service';

/**
 * In-memory IAM-aware S3 stub enforcing exact SeaweedFS s3.production.example.json bucket ACLs
 * so dual-credential isolation is tested end-to-end.
 */
class InMemoryIamS3Client implements AuthenticS3Client {
  constructor(
    private readonly store: Map<string, Buffer>,
    private readonly allowedBuckets: ReadonlySet<string>,
  ) {}

  private assertIam(bucket: string): void {
    if (!this.allowedBuckets.has(bucket)) {
      const err: any = new Error(`AccessDenied: IAM identity cannot access bucket '${bucket}'`);
      err.code = 'AccessDenied';
      err.statusCode = 403;
      throw err;
    }
  }

  async bucketExists(bucket: string): Promise<boolean> {
    this.assertIam(bucket);
    return true;
  }

  async makeBucket(bucket: string): Promise<void> {
    this.assertIam(bucket);
  }

  async statObject(bucket: string, objectName: string): Promise<{ size: number }> {
    this.assertIam(bucket);
    const key = `${bucket}/${objectName}`;
    const buf = this.store.get(key);
    if (!buf) {
      const err: any = new Error('NotFound');
      err.code = 'NotFound';
      err.statusCode = 404;
      throw err;
    }
    return { size: buf.length };
  }

  async putObject(bucket: string, objectName: string, stream: Buffer): Promise<void> {
    this.assertIam(bucket);
    this.store.set(`${bucket}/${objectName}`, Buffer.from(stream));
  }

  async getObject(bucket: string, objectName: string): Promise<NodeJS.ReadableStream> {
    this.assertIam(bucket);
    const buf = this.store.get(`${bucket}/${objectName}`);
    if (!buf) {
      const err: any = new Error('NoSuchKey');
      err.code = 'NoSuchKey';
      err.statusCode = 404;
      throw err;
    }
    return Readable.from([buf]);
  }

  async presignedGetObject(bucket: string, objectName: string, expiry = 900): Promise<string> {
    this.assertIam(bucket);
    return `https://s3.internal/${bucket}/${objectName}?X-Amz-Expires=${expiry}`;
  }
}

function createDualIamStorage() {
  const sharedStore = new Map<string, Buffer>();
  const trackAClient = new InMemoryIamS3Client(
    sharedStore,
    new Set([
      AuthenticBucket.RAW_COMMERCIAL,
      AuthenticBucket.PROCESSED_COMMERCIAL,
      AuthenticBucket.GOVERNANCE,
    ]),
  );
  const trackBClient = new InMemoryIamS3Client(
    sharedStore,
    new Set([
      AuthenticBucket.RAW_RESEARCH,
      AuthenticBucket.PROCESSED_RESEARCH,
      AuthenticBucket.GOVERNANCE,
    ]),
  );
  const govClient = new InMemoryIamS3Client(sharedStore, new Set([AuthenticBucket.GOVERNANCE]));

  const config = new ConfigService({ NODE_ENV: 'test' });
  const svc = new AuthenticStorageService(config);
  svc.setClientsForTesting({
    trackA: trackAClient,
    trackB: trackBClient,
    governance: govClient,
    dualIamEnabled: true,
  });
  return { svc, sharedStore };
}

describe('AuthenticStorageService (Decision 3 — Unit/Contract Policy Simulation; NOT Live SeaweedFS Test)', () => {
  it('honestly reports single-credential local dev mode as NOT production-grade isolation', () => {
    const svc = new AuthenticStorageService(new ConfigService({ NODE_ENV: 'test' }));
    const posture = svc.getSecurityPosture();
    expect(posture.dualIamEnabled).toBe(false);
    expect(posture.productionGradeStorageIsolation).toBe(false);
    expect(posture.isolationMode).toBe('SINGLE_CREDENTIAL_LOCAL_DEV_ONLY');
  });

  it('rejects arbitrary user-supplied bucket names and blocks Pending/Rejected tracks', () => {
    const { svc } = createDualIamStorage();
    expect(() => svc.assertAllowedBucket('arbitrary-user-bucket')).toThrow(ForbiddenException);
    expect(() => svc.assertAllowedBucket('raw-documents')).toThrow(ForbiddenException);
    expect(() => svc.resolveBucket(AuthenticTrack.PENDING_REVIEW, 'RAW')).toThrow(ForbiddenException);
    expect(() => svc.resolveBucket(AuthenticTrack.REJECTED_CLASS_E, 'RAW')).toThrow(ForbiddenException);
  });

  it('enforces immutable write-once raw uploads (409 on overwrite) and SHA-256 verification', async () => {
    const { svc, sharedStore } = createDualIamStorage();
    const payload = Buffer.from('id,tier1_name\n2005,สาขาวิชาชีพเกษตรกรรม\n', 'utf-8');
    const sha = crypto.createHash('sha256').update(payload).digest('hex');

    // Rejects wrong expected SHA-256
    await expect(
      svc.uploadRawArtifactImmutable({
        actorRole: UserRole.ADMIN,
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        sourceId: 'SRC-A-TPQI-DATAGO-QUAL',
        originalFileName: 'opendata_standards_20220524.csv',
        buffer: payload,
        contentType: 'text/csv',
        expectedSha256: '0'.repeat(64),
      }),
    ).rejects.toThrow(BadRequestException);

    // First upload succeeds
    const uploaded = await svc.uploadRawArtifactImmutable({
      actorRole: UserRole.ADMIN,
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      sourceId: 'SRC-A-TPQI-DATAGO-QUAL',
      originalFileName: 'opendata_standards_20220524.csv',
      buffer: payload,
      contentType: 'text/csv',
      expectedSha256: sha,
    });
    expect(uploaded.bucket).toBe(AuthenticBucket.RAW_COMMERCIAL);
    expect(uploaded.sha256).toBe(sha);
    expect(uploaded.isImmutable).toBe(true);

    // Second upload to identical raw object fails with 409 Conflict (immutability)
    await expect(
      svc.uploadRawArtifactImmutable({
        actorRole: UserRole.ADMIN,
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        sourceId: 'SRC-A-TPQI-DATAGO-QUAL',
        originalFileName: 'opendata_standards_20220524.csv',
        buffer: payload,
        contentType: 'text/csv',
        expectedSha256: sha,
      }),
    ).rejects.toThrow(ConflictException);

    // Download verifies SHA-256 cleanly
    const verified = await svc.downloadAndVerifyArtifact({
      actorRole: UserRole.ML_ENGINEER,
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      bucket: AuthenticBucket.RAW_COMMERCIAL,
      objectKey: uploaded.objectKey,
      expectedSha256: sha,
    });
    expect(verified.toString('utf-8')).toBe(payload.toString('utf-8'));

    // Tampered storage bytes fail closed on download verification
    sharedStore.set(
      `${AuthenticBucket.RAW_COMMERCIAL}/${uploaded.objectKey}`,
      Buffer.from('tampered'),
    );
    await expect(
      svc.downloadAndVerifyArtifact({
        actorRole: UserRole.ML_ENGINEER,
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        bucket: AuthenticBucket.RAW_COMMERCIAL,
        objectKey: uploaded.objectKey,
        expectedSha256: sha,
      }),
    ).rejects.toThrow(InternalServerErrorException);
  });

  it('policy simulation (in-memory stub): Track A credentials CANNOT access Track B objects and vice versa when dual IAM is configured', async () => {
    const { svc } = createDualIamStorage();
    expect(svc.getSecurityPosture().productionGradeStorageIsolation).toBe(true);

    const trackABuf = Buffer.from('O*NET 31.0 official commercial data', 'utf-8');
    const trackBBuf = Buffer.from('AnthropicInterviewer auxiliary research transcript', 'utf-8');

    const aRes = await svc.uploadRawArtifactImmutable({
      actorRole: UserRole.ADMIN,
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      sourceId: 'SRC-A-ONET-31',
      originalFileName: 'db_31_0_csv.zip',
      buffer: trackABuf,
      contentType: 'application/zip',
    });

    const bRes = await svc.uploadRawArtifactImmutable({
      actorRole: UserRole.ADMIN,
      track: AuthenticTrack.TRACK_B_RESEARCH_ONLY,
      sourceId: 'SRC-B-ANTHROPIC-AUX',
      originalFileName: 'workforce_transcripts.csv',
      buffer: trackBBuf,
      contentType: 'text/csv',
    });

    // Credential-level IAM isolation verification
    expect(
      await svc.probeCredentialBucketAccess('TRACK_A', AuthenticBucket.RAW_COMMERCIAL, aRes.objectKey),
    ).toBe(true);
    expect(
      await svc.probeCredentialBucketAccess('TRACK_A', AuthenticBucket.RAW_RESEARCH, bRes.objectKey),
    ).toBe(false);

    expect(
      await svc.probeCredentialBucketAccess('TRACK_B', AuthenticBucket.RAW_RESEARCH, bRes.objectKey),
    ).toBe(true);
    expect(
      await svc.probeCredentialBucketAccess('TRACK_B', AuthenticBucket.RAW_COMMERCIAL, aRes.objectKey),
    ).toBe(false);

    // Application-level RBAC cross-track verification
    await expect(
      svc.getPresignedExportUrl({
        actorRole: UserRole.RESEARCHER,
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        bucket: AuthenticBucket.PROCESSED_COMMERCIAL,
        objectKey: 'exports/commercial.jsonl',
      }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      svc.getPresignedExportUrl({
        actorRole: UserRole.ML_ENGINEER,
        track: AuthenticTrack.TRACK_B_RESEARCH_ONLY,
        bucket: AuthenticBucket.PROCESSED_RESEARCH,
        objectKey: 'exports/research.jsonl',
      }),
    ).rejects.toThrow(ForbiddenException);
  });
});
