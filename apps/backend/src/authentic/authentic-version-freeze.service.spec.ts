import { describe, it, expect, mock } from 'bun:test';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AuthenticClass,
  AuthenticRecordReviewStatus,
  AuthenticSourceVerificationStatus,
  AuthenticTrack,
  AuthenticVersionStatus,
  UserRole,
} from '@prisma/client';
import { AuthenticBucket, AuthenticStorageService } from '../storage/authentic-storage.service';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';
import {
  AuthenticSnapshotFreezeService,
  verifyFrozenManifestIndependently,
} from './authentic-snapshot-freeze.service';
import { AuthenticVersionManagerService } from './authentic-version-manager.service';

const RAW_SHA = 'f3b113bda6130d3ff583581160154751124497d0ac9b6ff7a6d6d392cc981278';

function createVersionFreezeHarness(track: AuthenticTrack) {
  const isCommercial = track === AuthenticTrack.TRACK_A_COMMERCIAL;
  const dataset = {
    id: 'ds-1',
    slug: isCommercial ? 'track-a-core' : 'track-b-research',
    track,
    commercialAllowed: isCommercial,
    currentVersion: null as string | null,
    sources: [
      {
        id: 'src-1',
        sourceId: isCommercial ? 'SRC-A-TPQI-DATAGO-QUAL' : 'SRC-B-ANTHROPIC-AUX',
        sourceName: isCommercial ? 'TPQI Occupational Standards' : 'AnthropicInterviewer Auxiliary',
        sourceUrl: 'https://data.go.th/dataset/qualification',
        originalFileName: isCommercial ? 'opendata_standards_20220524.csv' : 'creatives_transcripts.csv',
        publicationOrUpdateDate: '2022-05-24',
        collectionDate: new Date('2026-12-06T00:00:00.000Z'),
        language: isCommercial ? 'th' : 'en',
        authenticityType: isCommercial ? AuthenticClass.A : AuthenticClass.B,
        track,
        license: isCommercial ? 'CC BY' : 'Dataset: CC-BY (version unspecified); Code: MIT',
        licenseUrl: 'https://data.go.th/dataset/qualification',
        codeLicenseIfSeparate: isCommercial ? null : 'MIT',
        licenseAllowsCommercial: isCommercial,
        projectCommercialApproved: isCommercial,
        commercialAllowed: isCommercial,
        verificationStatus: isCommercial
          ? AuthenticSourceVerificationStatus.VERIFIED_APPROVED
          : AuthenticSourceVerificationStatus.VERIFIED_AUXILIARY_RESEARCH_ONLY,
        attributionRequirement: 'Cite official source',
        modificationRequirement: 'Mark modifications',
        rawArtifacts: [
          {
            id: 'raw-1',
            originalFileName: isCommercial ? 'opendata_standards_20220524.csv' : 'creatives_transcripts.csv',
            s3Bucket: isCommercial ? AuthenticBucket.RAW_COMMERCIAL : AuthenticBucket.RAW_RESEARCH,
            s3ObjectKey: 'src/raw.csv',
            sha256: RAW_SHA,
            sizeBytes: BigInt(1151728),
          },
        ],
        licenseReviews: [{ id: 'lic-rev-1' }],
      },
    ],
  };

  const versions = new Map<string, any>();
  const auditLogs: any[] = [];
  const govStore = new Map<string, Buffer>();

  const records = [
    {
      recordId: isCommercial ? 'TPQI-STD-2005' : 'AUX-ANTH-CREATIVES-0000',
      sourceRefId: 'src-1',
      rawArtifactId: 'raw-1',
      track,
      commercialAllowed: isCommercial,
      reviewStatus: AuthenticRecordReviewStatus.APPROVED,
      rawFileSha256: RAW_SHA,
    },
  ];

  const prisma: any = {
    authenticDataset: {
      findUnique: mock(async ({ where }: any) => (where.id === dataset.id ? dataset : null)),
      update: mock(async ({ data }: any) => {
        Object.assign(dataset, data);
        return dataset;
      }),
    },
    authenticDatasetVersion: {
      findUnique: mock(async ({ where }: any) => {
        if (where.id) {
          const v = versions.get(where.id);
          return v ? { ...v, dataset } : null;
        }
        if (where.datasetId_versionTag) {
          for (const v of versions.values()) {
            if (
              v.datasetId === where.datasetId_versionTag.datasetId &&
              v.versionTag === where.datasetId_versionTag.versionTag
            ) {
              return { ...v, dataset };
            }
          }
        }
        return null;
      }),
      create: mock(async ({ data }: any) => {
        const row = {
          id: `ver-${versions.size + 1}`,
          createdAt: new Date('2026-12-06T00:00:00.000Z'),
          ...data,
        };
        versions.set(row.id, row);
        return row;
      }),
      update: mock(async ({ where, data }: any) => {
        const cur = versions.get(where.id);
        const next = { ...cur, ...data };
        versions.set(where.id, next);
        return next;
      }),
    },
    authenticDatasetRecord: {
      findMany: mock(async () => records),
    },
    auditLog: {
      create: mock(async ({ data }: any) => {
        const row = { id: data.id || `audit-${auditLogs.length + 1}`, ...data };
        auditLogs.push(row);
        return row;
      }),
    },
    $transaction: mock(async (cb: any) => cb(prisma)),
  };

  const storage = new AuthenticStorageService(new ConfigService({ NODE_ENV: 'test' }));
  const makeStubClient = () => ({
    bucketExists: async () => true,
    makeBucket: async () => undefined,
    statObject: async (b: string, k: string) => {
      const buf = govStore.get(`${b}/${k}`);
      if (!buf) {
        const e: any = new Error('NotFound');
        e.code = 'NotFound';
        throw e;
      }
      return { size: buf.length };
    },
    putObject: async (b: string, k: string, buf: Buffer) => {
      govStore.set(`${b}/${k}`, Buffer.from(buf));
    },
    getObject: async () => {
      throw new Error('unused');
    },
    presignedGetObject: async () => 'https://signed',
  });
  const stub = makeStubClient();
  storage.setClientsForTesting({
    trackA: stub,
    trackB: stub,
    governance: stub,
    dualIamEnabled: true,
  });

  const rbac = new AuthenticRbacPolicyService(prisma);
  const versionManager = new AuthenticVersionManagerService(prisma, rbac);
  const snapshotFreeze = new AuthenticSnapshotFreezeService(prisma, rbac, versionManager, storage);
  return { versionManager, snapshotFreeze, dataset, versions, auditLogs, govStore };
}

describe('M4 Version Lifecycle, Freeze Checks & Immutable Manifest', () => {
  it('enforces strict lifecycle transitions and blocks shortcuts straight to FROZEN', async () => {
    const { versionManager, snapshotFreeze } = createVersionFreezeHarness(
      AuthenticTrack.TRACK_A_COMMERCIAL,
    );

    const draft = await versionManager.createDraftVersion({
      datasetId: 'ds-1',
      versionTag: 'v1.0.0',
      actorId: 'mle-1',
      actorRole: UserRole.ML_ENGINEER,
    });
    expect(draft.status).toBe(AuthenticVersionStatus.DRAFT);

    // Direct DRAFT -> FROZEN shortcut MUST fail
    await expect(
      snapshotFreeze.freezeVersion({
        versionId: draft.id,
        actorId: 'admin-1',
        actorRole: UserRole.ADMIN,
        processedS3Uri: 's3://authentic-processed-commercial/v1.0.0/tpqi.jsonl',
        checksumManifestS3Uri: 's3://authentic-governance-artifacts/v1.0.0/SHA256SUMS.txt',
        attributionS3Uri: 's3://authentic-governance-artifacts/v1.0.0/ATTRIBUTION.md',
      }),
    ).rejects.toThrow(BadRequestException);

    // Direct DRAFT -> READY_TO_FREEZE shortcut MUST fail
    await expect(
      versionManager.approveVersionForFreeze({
        versionId: draft.id,
        actorId: 'admin-1',
        actorRole: UserRole.ADMIN,
        approvalNotes: 'Attempting to bypass SYNCING and VALIDATING',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('completes full Track A lifecycle DRAFT -> SYNCING -> VALIDATING -> PENDING_APPROVAL -> READY_TO_FREEZE -> FROZEN with independently verifiable immutable manifest', async () => {
    const { versionManager, snapshotFreeze, auditLogs } = createVersionFreezeHarness(
      AuthenticTrack.TRACK_A_COMMERCIAL,
    );

    const draft = await versionManager.createDraftVersion({
      datasetId: 'ds-1',
      versionTag: 'v1.0.0',
      actorId: 'mle-1',
      actorRole: UserRole.ML_ENGINEER,
    });

    await versionManager.transitionVersionStatus({
      versionId: draft.id,
      targetStatus: AuthenticVersionStatus.SYNCING,
      actorId: 'mle-1',
      reason: 'Start sync',
    });
    await versionManager.transitionVersionStatus({
      versionId: draft.id,
      targetStatus: AuthenticVersionStatus.VALIDATING,
      actorId: 'mle-1',
      reason: 'Sync done; validating',
      metrics: {
        recordCount: 1,
        quarantinedRecordCount: 0,
        criticalValidationErrors: 0,
        processedS3Uri: 's3://authentic-processed-commercial/versions/track-a-core/v1.0.0/tpqi.jsonl',
        checksumManifestS3Uri: 's3://authentic-governance-artifacts/versions/track-a-core/v1.0.0/SHA256SUMS.txt',
        attributionS3Uri: 's3://authentic-governance-artifacts/versions/track-a-core/v1.0.0/ATTRIBUTION.md',
      },
    });
    await versionManager.transitionVersionStatus({
      versionId: draft.id,
      targetStatus: AuthenticVersionStatus.PENDING_APPROVAL,
      actorId: 'mle-1',
      reason: 'Validation passed',
    });

    // ML_ENGINEER cannot approve for freeze (403)
    await expect(
      versionManager.approveVersionForFreeze({
        versionId: draft.id,
        actorId: 'mle-1',
        actorRole: UserRole.ML_ENGINEER,
        approvalNotes: 'Unauthorized ML Engineer approval',
      }),
    ).rejects.toThrow(ForbiddenException);

    // ADMIN approves PENDING_APPROVAL -> READY_TO_FREEZE
    await versionManager.approveVersionForFreeze({
      versionId: draft.id,
      actorId: 'admin-1',
      actorRole: UserRole.ADMIN,
      approvalNotes: 'Verified dual commercial flags, SHA-256, and record counts.',
    });

    // Record count mismatch vs MinIO MUST block freeze
    await expect(
      snapshotFreeze.freezeVersion({
        versionId: draft.id,
        actorId: 'admin-1',
        actorRole: UserRole.ADMIN,
        expectedMinioRecordCount: 999,
      }),
    ).rejects.toThrow(BadRequestException);

    // Freeze succeeds with matching count
    const { version: frozen, manifest } = await snapshotFreeze.freezeVersion({
      versionId: draft.id,
      actorId: 'admin-1',
      actorRole: UserRole.ADMIN,
      expectedMinioRecordCount: 1,
    });

    expect(frozen.status).toBe(AuthenticVersionStatus.FROZEN);
    expect(frozen.isFrozen).toBe(true);
    expect(frozen.versionManifestSha256).toHaveLength(64);
    expect(manifest.governance_policy_applied).toBe('COMMERCIAL_DUAL_APPROVAL_POLICY');
    expect(manifest.commercial_allowed).toBe(true);
    expect(manifest.license_eligibility_snapshot.all_sources_project_commercial_approved).toBe(true);

    // Independent manifest cryptographic verification passes
    const independentCheck = verifyFrozenManifestIndependently(manifest);
    expect(independentCheck.valid).toBe(true);

    // Tampering a single field invalidates manifest_integrity_hash independently
    const tampered = { ...manifest, record_count: 9999 };
    const tamperedCheck = verifyFrozenManifestIndependently(tampered);
    expect(tamperedCheck.valid).toBe(false);
    expect(tamperedCheck.errors.some((e) => e.includes('manifest_integrity_hash mismatch'))).toBe(true);

    // Frozen version is immutable: re-freezing or mutating throws 409 Conflict
    await expect(
      snapshotFreeze.freezeVersion({
        versionId: draft.id,
        actorId: 'admin-1',
        actorRole: UserRole.ADMIN,
      }),
    ).rejects.toThrow(ConflictException);

    // Creating duplicate v1.0.0 throws 409; creating new version v1.1.0 succeeds!
    await expect(
      versionManager.createDraftVersion({
        datasetId: 'ds-1',
        versionTag: 'v1.0.0',
        actorId: 'mle-1',
        actorRole: UserRole.ML_ENGINEER,
      }),
    ).rejects.toThrow(ConflictException);

    const v2 = await versionManager.createDraftVersion({
      datasetId: 'ds-1',
      versionTag: 'v1.1.0',
      actorId: 'mle-1',
      actorRole: UserRole.ML_ENGINEER,
    });
    expect(v2.versionTag).toBe('v1.1.0');
    expect(v2.status).toBe(AuthenticVersionStatus.DRAFT);

    // RESEARCHER blocked from inspecting Track A manifest
    await expect(
      snapshotFreeze.getAndVerifyFrozenManifest(draft.id, UserRole.RESEARCHER),
    ).rejects.toThrow(ForbiddenException);

    // AUDITOR can inspect & verify Track A manifest read-only
    const audCheck = await snapshotFreeze.getAndVerifyFrozenManifest(draft.id, UserRole.AUDITOR);
    expect(audCheck.verification.valid).toBe(true);
    expect(auditLogs.some((a) => a.action === 'AUTHENTIC_VERSION_FROZEN')).toBe(true);
  });

  it('freezes Track B Research-Only version under Research governance WITHOUT requiring Commercial approval', async () => {
    const { versionManager, snapshotFreeze } = createVersionFreezeHarness(
      AuthenticTrack.TRACK_B_RESEARCH_ONLY,
    );

    const draft = await versionManager.createDraftVersion({
      datasetId: 'ds-1',
      versionTag: 'v1.0.0-research',
      actorId: 'admin-1',
      actorRole: UserRole.ADMIN,
    });

    await versionManager.transitionVersionStatus({
      versionId: draft.id,
      targetStatus: AuthenticVersionStatus.SYNCING,
      actorId: 'admin-1',
      reason: 'Start research sync',
    });
    await versionManager.transitionVersionStatus({
      versionId: draft.id,
      targetStatus: AuthenticVersionStatus.VALIDATING,
      actorId: 'admin-1',
      reason: 'Validate research sync',
      metrics: {
        recordCount: 1,
        processedS3Uri: 's3://authentic-processed-research/v1.0.0-research/anth.jsonl',
        checksumManifestS3Uri: 's3://authentic-governance-artifacts/v1.0.0-research/SHA256SUMS.txt',
        attributionS3Uri: 's3://authentic-governance-artifacts/v1.0.0-research/ATTRIBUTION.md',
      },
    });
    await versionManager.transitionVersionStatus({
      versionId: draft.id,
      targetStatus: AuthenticVersionStatus.PENDING_APPROVAL,
      actorId: 'admin-1',
      reason: 'Ready for research governance review',
    });

    await versionManager.approveVersionForFreeze({
      versionId: draft.id,
      actorId: 'admin-1',
      actorRole: UserRole.ADMIN,
      approvalNotes: 'Approved strictly under Research-Only non-commercial governance policy.',
    });

    const { version: frozen, manifest } = await snapshotFreeze.freezeVersion({
      versionId: draft.id,
      actorId: 'admin-1',
      actorRole: UserRole.ADMIN,
    });

    expect(frozen.status).toBe(AuthenticVersionStatus.FROZEN);
    expect(frozen.commercialAllowed).toBe(false);
    expect(manifest.governance_policy_applied).toBe('RESEARCH_ONLY_GOVERNANCE_POLICY');
    expect(manifest.commercial_allowed).toBe(false);
    expect(verifyFrozenManifestIndependently(manifest).valid).toBe(true);

    // RESEARCHER can inspect Track B manifest; ML_ENGINEER is blocked
    const resView = await snapshotFreeze.getAndVerifyFrozenManifest(draft.id, UserRole.RESEARCHER);
    expect(resView.verification.valid).toBe(true);
    await expect(
      snapshotFreeze.getAndVerifyFrozenManifest(draft.id, UserRole.ML_ENGINEER),
    ).rejects.toThrow(ForbiddenException);
  });
});
