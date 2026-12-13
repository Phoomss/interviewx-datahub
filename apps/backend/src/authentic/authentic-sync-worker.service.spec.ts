import { describe, it, expect, mock } from 'bun:test';
import { ConflictException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AuthenticClass,
  AuthenticSourceVerificationStatus,
  AuthenticSyncJobStatus,
  AuthenticTrack,
  AuthenticVersionStatus,
  UserRole,
} from '@prisma/client';
import { AuthenticBucket, AuthenticStorageService } from '../storage/authentic-storage.service';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { AuthenticRecordRepository } from './authentic-record.repository';
import { AuthenticSyncWorkerService } from './authentic-sync-worker.service';
import { AuthenticVersionManagerService } from './authentic-version-manager.service';

const SHA_1 = 'f3b113bda6130d3ff583581160154751124497d0ac9b6ff7a6d6d392cc981278';
const SHA_2 = 'b51d12624483a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6';

function createSyncWorkerHarness() {
  const dataset = {
    id: 'ds-a',
    slug: 'track-a-core',
    track: AuthenticTrack.TRACK_A_COMMERCIAL,
    commercialAllowed: true,
    sources: [
      {
        id: 'src-tpqi',
        sourceId: 'SRC-A-TPQI',
        sourceName: 'TPQI Standards',
        sourceUrl: 'https://data.go.th/dataset/qualification',
        originalFileName: 'tpqi.csv',
        publicationOrUpdateDate: '2022-05-24',
        collectionDate: new Date('2026-12-06T00:00:00.000Z'),
        license: 'CC BY',
        language: 'th',
        dataCollectionMethod: 'CKAN',
        authenticityType: AuthenticClass.A,
        humanGeneratedOrOfficial: 'TPQI Official',
        verificationStatus: AuthenticSourceVerificationStatus.VERIFIED_APPROVED,
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        licenseAllowsCommercial: true,
        projectCommercialApproved: true,
        commercialAllowed: true,
        domainScope: 'thai_occupational_standards',
      },
      {
        id: 'src-esco',
        sourceId: 'SRC-A-ESCO',
        sourceName: 'ESCO v1.2.1',
        sourceUrl: 'https://esco.ec.europa.eu',
        originalFileName: 'esco.json',
        publicationOrUpdateDate: '2025-12',
        collectionDate: new Date('2026-12-06T00:00:00.000Z'),
        license: 'CC BY 4.0',
        language: 'en',
        dataCollectionMethod: 'EU REST API',
        authenticityType: AuthenticClass.A,
        humanGeneratedOrOfficial: 'European Commission',
        verificationStatus: AuthenticSourceVerificationStatus.VERIFIED_APPROVED,
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        licenseAllowsCommercial: true,
        projectCommercialApproved: true,
        commercialAllowed: true,
        domainScope: 'occupational_standards_and_skills',
      },
    ],
  };

  let version: any = {
    id: 'ver-1',
    datasetId: 'ds-a',
    versionTag: 'v1.0.0',
    status: AuthenticVersionStatus.DRAFT,
    schemaVersion: '1.0.0',
    track: AuthenticTrack.TRACK_A_COMMERCIAL,
    commercialAllowed: true,
    isFrozen: false,
    recordCount: 0,
    quarantinedRecordCount: 0,
    criticalValidationErrors: 0,
  };

  const runs = new Map<string, any>();
  const rawArtifacts: any[] = [];
  const indexedRecords: any[] = [];
  const auditLogs: any[] = [];

  const prisma: any = {
    authenticDatasetVersion: {
      findUnique: mock(async ({ where }: any) =>
        where.id === version.id ? { ...version, dataset } : null,
      ),
      update: mock(async ({ data }: any) => {
        version = { ...version, ...data };
        return version;
      }),
    },
    authenticImportRun: {
      findUnique: mock(async ({ where }: any) => {
        if (where.id) return runs.get(where.id) ?? null;
        if (where.idempotencyKey) {
          for (const r of runs.values()) {
            if (r.idempotencyKey === where.idempotencyKey) return r;
          }
        }
        return null;
      }),
      create: mock(async ({ data }: any) => {
        const row = { id: `run-${runs.size + 1}`, ...data };
        runs.set(row.id, row);
        return row;
      }),
      update: mock(async ({ where, data }: any) => {
        const cur = runs.get(where.id);
        const next = { ...cur, ...data };
        if (data.validationError?.increment) {
          next.validationError = (cur.validationError || 0) + data.validationError.increment;
        }
        runs.set(where.id, next);
        return next;
      }),
    },
    authenticRawArtifact: {
      findFirst: mock(async ({ where }: any) =>
        rawArtifacts.find((r) => r.sourceRefId === where.sourceRefId && r.sha256 === where.sha256) ??
        null,
      ),
      create: mock(async ({ data }: any) => {
        const row = { id: `raw-${rawArtifacts.length + 1}`, ...data };
        rawArtifacts.push(row);
        return row;
      }),
    },
    authenticDatasetRecord: {
      createMany: mock(async ({ data }: any) => {
        let count = 0;
        for (const r of data) {
          if (!indexedRecords.some((x) => x.recordId === r.recordId)) {
            indexedRecords.push(r);
            count += 1;
          }
        }
        return { count };
      }),
      count: mock(async ({ where }: any) =>
        indexedRecords.filter(
          (r) => r.sourceRefId === where.sourceRefId && r.rawFileSha256 === where.rawFileSha256,
        ).length,
      ),
    },
    auditLog: {
      create: mock(async ({ data }: any) => {
        const row = { id: `audit-${auditLogs.length + 1}`, ...data };
        auditLogs.push(row);
        return row;
      }),
    },
    $transaction: mock(async (cb: any) => cb(prisma)),
  };

  const config = new ConfigService({ NODE_ENV: 'test' });
  const storage = new AuthenticStorageService(config);
  const rbac = new AuthenticRbacPolicyService(prisma);
  const recordsRepo = new AuthenticRecordRepository(prisma, rbac);
  const versionManager = new AuthenticVersionManagerService(prisma, rbac);
  const worker = new AuthenticSyncWorkerService(
    prisma,
    config,
    rbac,
    storage,
    recordsRepo,
    versionManager,
  );

  return {
    worker,
    getVersion: () => version,
    setVersion: (patch: any) => {
      version = { ...version, ...patch };
    },
    runs,
    indexedRecords,
    auditLogs,
  };
}

describe('M4 AuthenticSyncWorkerService (Idempotency, Duplicate Prevention, Retry & Checkpoint Recovery)', () => {
  it('prevents duplicate sync jobs via idempotencyKey and blocks syncing into FROZEN versions', async () => {
    const { worker, getVersion, setVersion } = createSyncWorkerHarness();

    worker.setFastApiClientForTesting({
      ingest: async (payload: any) => ({
        job_id: payload.job_id,
        status: 'COMPLETED',
        verified_raw_sha256: SHA_1,
        total_extracted: 1,
        valid_record_count: 1,
        quarantined_record_count: 0,
        duplicate_record_count: 0,
        processed_s3_uri: `s3://${AuthenticBucket.PROCESSED_COMMERCIAL}/v1.0.0/tpqi.jsonl`,
        records: [
          {
            record_id: 'TPQI-STD-2005',
            record_type: 'occupation',
            track: AuthenticTrack.TRACK_A_COMMERCIAL,
            commercial_allowed: true,
            domain_scope: 'thai_occupational_standards',
            original_language: 'th',
            original_title: 'อาชีพนักส่งเสริมการเกษตร',
            original_text: 'สาขาวิชาชีพเกษตรกรรม | ระดับ 4',
            original_record_ref: 'tpqi.csv#row=1',
            raw_file_sha256: SHA_1,
            normalized_fields: { tpqi_id: '2005' },
          },
        ],
        errors: [],
      }),
    });

    const spec = {
      sourceId: 'SRC-A-TPQI',
      fileFormat: 'CSV' as const,
      sourceAdapter: 'tpqi_csv' as const,
      rawS3Key: 'SRC-A-TPQI/tpqi.csv',
      expectedSha256: SHA_1,
      autoApproveVerifiedRecords: true,
    };

    const first = await worker.triggerAndRunSyncJob({
      datasetVersionId: 'ver-1',
      sources: [spec],
      actorId: 'mle-1',
      actorRole: UserRole.ML_ENGINEER,
      baseBackoffMs: 0,
    });
    expect(first.syncStatus).toBe(AuthenticSyncJobStatus.COMPLETED);
    expect(getVersion().status).toBe(AuthenticVersionStatus.PENDING_APPROVAL);

    // Duplicate trigger for identical (versionId, track, sources) MUST throw 409 Conflict
    await expect(
      worker.triggerAndRunSyncJob({
        datasetVersionId: 'ver-1',
        sources: [spec],
        actorId: 'mle-1',
        actorRole: UserRole.ML_ENGINEER,
        baseBackoffMs: 0,
      }),
    ).rejects.toThrow(ConflictException);

    // Syncing into FROZEN version MUST throw 409 Conflict
    setVersion({ status: AuthenticVersionStatus.FROZEN, isFrozen: true });
    await expect(
      worker.triggerAndRunSyncJob({
        datasetVersionId: 'ver-1',
        sources: [{ ...spec, expectedSha256: SHA_2 }],
        actorId: 'mle-1',
        actorRole: UserRole.ML_ENGINEER,
        baseBackoffMs: 0,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('recovers an interrupted multi-source sync job from checkpoint without re-processing completed sources', async () => {
    const { worker, getVersion, indexedRecords, auditLogs } = createSyncWorkerHarness();

    const fastApiCalls: string[] = [];
    let escoShouldFail = true;

    worker.setFastApiClientForTesting({
      ingest: async (payload: any) => {
        const sid = payload.source_metadata.source_id;
        fastApiCalls.push(sid);
        if (sid === 'SRC-A-ESCO' && escoShouldFail) {
          throw new Error('Simulated transient FastAPI network timeout');
        }
        const isTpqi = sid === 'SRC-A-TPQI';
        return {
          job_id: payload.job_id,
          status: 'COMPLETED',
          verified_raw_sha256: isTpqi ? SHA_1 : SHA_2,
          total_extracted: 1,
          valid_record_count: 1,
          quarantined_record_count: 0,
          duplicate_record_count: 0,
          processed_s3_uri: `s3://${AuthenticBucket.PROCESSED_COMMERCIAL}/v1.0.0/${sid}.jsonl`,
          records: [
            {
              record_id: isTpqi ? 'TPQI-STD-2005' : 'ESCO121-ISCO08-C2411',
              record_type: 'occupation',
              track: AuthenticTrack.TRACK_A_COMMERCIAL,
              commercial_allowed: true,
              domain_scope: 'occupational_standards',
              original_language: isTpqi ? 'th' : 'en',
              original_title: isTpqi ? 'อาชีพนักส่งเสริมการเกษตร' : 'Accountants',
              original_text: isTpqi ? 'สาขาวิชาชีพเกษตรกรรม | ระดับ 4' : 'Accountants (2411)',
              original_record_ref: 'row=1',
              raw_file_sha256: isTpqi ? SHA_1 : SHA_2,
              normalized_fields: {},
            },
          ],
          errors: [],
        };
      },
    });

    // Run 1: SRC-A-TPQI succeeds & checkpoints; SRC-A-ESCO fails across maxAttempts=2 -> FAILED
    const failedRun = await worker.triggerAndRunSyncJob({
      datasetVersionId: 'ver-1',
      sources: [
        {
          sourceId: 'SRC-A-TPQI',
          fileFormat: 'CSV',
          sourceAdapter: 'tpqi_csv',
          rawS3Key: 'SRC-A-TPQI/tpqi.csv',
          expectedSha256: SHA_1,
        },
        {
          sourceId: 'SRC-A-ESCO',
          fileFormat: 'JSON',
          sourceAdapter: 'esco_json',
          rawS3Key: 'SRC-A-ESCO/esco.json',
          expectedSha256: SHA_2,
        },
      ],
      actorId: 'admin-1',
      actorRole: UserRole.ADMIN,
      maxAttempts: 2,
      baseBackoffMs: 0,
    });

    expect(failedRun.syncStatus).toBe(AuthenticSyncJobStatus.FAILED);
    expect(failedRun.attemptCount).toBe(2);
    expect(getVersion().status).toBe(AuthenticVersionStatus.FAILED);
    // TPQI was called ONLY ONCE (checkpointed before retry!), ESCO was attempted twice
    expect(fastApiCalls).toEqual(['SRC-A-TPQI', 'SRC-A-ESCO', 'SRC-A-ESCO']);

    // Run 2: Fault resolves -> recoverSyncJob resumes from checkpoint, skips TPQI, finishes ESCO!
    escoShouldFail = false;
    const recoveredRun = await worker.recoverSyncJob({
      importRunId: failedRun.id,
      actorId: 'admin-1',
      actorRole: UserRole.ADMIN,
      baseBackoffMs: 0,
    });

    expect(recoveredRun.syncStatus).toBe(AuthenticSyncJobStatus.COMPLETED);
    expect(recoveredRun.filesProcessed).toBe(2);
    expect(recoveredRun.recordsIndexed).toBe(2);
    expect(getVersion().status).toBe(AuthenticVersionStatus.PENDING_APPROVAL);
    // TPQI was STILL never called a second time!
    expect(fastApiCalls).toEqual(['SRC-A-TPQI', 'SRC-A-ESCO', 'SRC-A-ESCO', 'SRC-A-ESCO']);
    expect(indexedRecords.length).toBe(2);
    expect(auditLogs.some((a) => a.action === 'AUTHENTIC_SYNC_JOB_RECOVERY_INITIATED')).toBe(true);
    expect(auditLogs.some((a) => a.action === 'AUTHENTIC_SYNC_JOB_COMPLETED')).toBe(true);
  });
});
