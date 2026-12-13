import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { ConflictException, ForbiddenException } from '@nestjs/common';
import {
  AuthenticClass,
  AuthenticSourceVerificationStatus,
  AuthenticTrack,
  AuthenticVersionStatus,
  DatasetQualityAssessmentStatus,
  IntendedUseReadinessType,
  QualityReviewStatus,
  QualityValidationOutcome,
  ReadinessDecisionStatus,
  UserRole,
} from '@prisma/client';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { AuthenticReadinessService } from './authentic-readiness.service';
import {
  AuthenticSnapshotFreezeService,
  verifyFrozenManifestIndependently,
} from './authentic-snapshot-freeze.service';
import { AuthenticVersionManagerService } from './authentic-version-manager.service';

describe('AuthenticReadinessService & M4 Frozen Manifest Quality Evidence — Stage 7', () => {
  let service: AuthenticReadinessService;
  let mockPrisma: any;
  let rbac: AuthenticRbacPolicyService;

  beforeEach(() => {
    const twentyRecords = Array.from({ length: 20 }, (_, i) => ({
      id: `rec-${i + 1}`,
      recordId: `AUTH-TPQI-${i + 1}`,
      recordType: 'occupational_standard',
      reviewStatus: 'APPROVED',
    }));

    mockPrisma = {
      authenticDataset: {
        findUnique: mock().mockResolvedValue({
          id: 'ds-a-1',
          slug: 'track-a-standards',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
        }),
      },
      authenticDatasetVersion: {
        findUnique: mock().mockResolvedValue({
          id: 'ver-draft-7',
          versionTag: 'v1.7.0-draft',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          isFrozen: false,
          status: 'READY_TO_FREEZE',
        }),
      },
      authenticDatasetSource: {
        findMany: mock().mockResolvedValue([
          {
            sourceId: 'SRC-TPQI',
            verificationStatus: 'VERIFIED_APPROVED',
            licenseAllowsCommercial: true,
            projectCommercialApproved: true,
            commercialAllowed: true,
          },
        ]),
      },
      authenticDatasetRecord: {
        findMany: mock().mockResolvedValue(twentyRecords),
      },
      datasetRecord: {
        findMany: mock(), // Must NEVER be called!
      },
      authenticRecordQualityFlag: {
        findMany: mock().mockResolvedValue([
          { id: 'f1', outcome: QualityValidationOutcome.PASS, reviewStatus: QualityReviewStatus.APPROVED },
        ]),
      },
      authenticSimilarityPair: {
        findMany: mock().mockResolvedValue([]),
      },
      authenticRecordIntentCompetency: {
        findMany: mock().mockResolvedValue([]),
      },
      authenticDiversityAssessment: {
        findFirst: mock().mockResolvedValue({ id: 'div-1', assessmentStatus: 'VERIFIED' }),
      },
      authenticQualityAssessment: {
        findFirst: mock().mockResolvedValue({
          id: 'qa-1',
          assessmentStatus: DatasetQualityAssessmentStatus.APPROVED,
          reviewWorkflowState: 'APPROVED',
          policyVersion: 'qual-policy-1.0.0',
        }),
      },
      authenticReadinessEvaluation: {
        create: mock().mockImplementation(async ({ data }: any) => ({
          id: `ready-${data.intendedUse}`,
          ...data,
          evaluatedAt: new Date(),
        })),
        count: mock().mockResolvedValue(4),
        findMany: mock().mockResolvedValue([]),
      },
      auditLog: {
        create: mock().mockResolvedValue({ id: 'audit-s7-1' }),
      },
      $transaction: mock().mockImplementation(async (cb: any) => cb(mockPrisma)),
    };

    rbac = new AuthenticRbacPolicyService(mockPrisma);
    service = new AuthenticReadinessService(mockPrisma, rbac);
  });

  it('evaluates RAG, Fine-tuning, and Benchmark independently (never infers Fine-tuning or Benchmark from RAG)', async () => {
    const res = await service.evaluateIndependentReadiness({
      dto: {
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        datasetId: 'ds-a-1',
        datasetVersionId: 'ver-draft-7',
      },
      actorId: 'u-ml-1',
      actorRole: UserRole.ML_ENGINEER,
    });

    expect(res.decisions.AUTHENTIC_DATA_AVAILABILITY).toBe(ReadinessDecisionStatus.READY);
    expect(res.decisions.RAG_READINESS).toBe(ReadinessDecisionStatus.READY);
    // 20 < 50 -> Fine-tuning MUST be COVERAGE_GAP even though RAG is READY!
    expect(res.decisions.FINETUNING_READINESS).toBe(ReadinessDecisionStatus.COVERAGE_GAP);
    // 0 benchmark eval records -> Benchmark MUST be COVERAGE_GAP!
    expect(res.decisions.BENCHMARK_READINESS).toBe(ReadinessDecisionStatus.COVERAGE_GAP);
    expect(res.evaluations.length).toBe(4);
    expect(mockPrisma.datasetRecord.findMany).not.toHaveBeenCalled();
  });

  it('blocks BENCHMARK_READINESS unless train/eval separation is explicitly verified', async () => {
    const sixtyRecords = Array.from({ length: 60 }, (_, i) => ({
      id: `rec-${i + 1}`,
      recordId: `AUTH-EVAL-${i + 1}`,
      recordType: i < 35 ? 'rubric_evaluation' : 'occupational_standard',
      reviewStatus: 'APPROVED',
    }));
    const thirtyFiveIntents = Array.from({ length: 35 }, (_, i) => ({
      id: `ic-${i + 1}`,
      reviewStatus: QualityReviewStatus.APPROVED,
      isUncertainOrAmbiguous: false,
    }));
    mockPrisma.authenticDatasetRecord.findMany.mockResolvedValue(sixtyRecords);
    mockPrisma.authenticRecordIntentCompetency.findMany.mockResolvedValue(thirtyFiveIntents);

    const withoutSep = await service.evaluateIndependentReadiness({
      dto: {
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        hasVerifiedTrainEvalSeparation: false,
      },
      actorId: 'u-admin',
      actorRole: UserRole.ADMIN,
    });
    expect(withoutSep.decisions.RAG_READINESS).toBe(ReadinessDecisionStatus.READY);
    expect(withoutSep.decisions.FINETUNING_READINESS).toBe(ReadinessDecisionStatus.READY);
    expect(withoutSep.decisions.BENCHMARK_READINESS).toBe(ReadinessDecisionStatus.NOT_READY);

    const withSep = await service.evaluateIndependentReadiness({
      dto: {
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        hasVerifiedTrainEvalSeparation: true,
      },
      actorId: 'u-admin',
      actorRole: UserRole.ADMIN,
    });
    expect(withSep.decisions.BENCHMARK_READINESS).toBe(ReadinessDecisionStatus.READY);
  });

  it('returns PENDING_AUTHENTIC_DATA_VALIDATION for all 4 uses when 0 authentic records exist', async () => {
    mockPrisma.authenticDatasetRecord.findMany.mockResolvedValue([]);
    const res = await service.evaluateIndependentReadiness({
      dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL },
      actorId: 'u-admin',
      actorRole: UserRole.ADMIN,
    });
    expect(res.decisions.AUTHENTIC_DATA_AVAILABILITY).toBe(ReadinessDecisionStatus.PENDING_AUTHENTIC_DATA_VALIDATION);
    expect(res.decisions.RAG_READINESS).toBe(ReadinessDecisionStatus.PENDING_AUTHENTIC_DATA_VALIDATION);
    expect(res.decisions.FINETUNING_READINESS).toBe(ReadinessDecisionStatus.PENDING_AUTHENTIC_DATA_VALIDATION);
    expect(res.decisions.BENCHMARK_READINESS).toBe(ReadinessDecisionStatus.PENDING_AUTHENTIC_DATA_VALIDATION);
  });

  it('enforces RBAC, Track A/B isolation, and M4 frozen version immutability', async () => {
    await expect(
      service.evaluateIndependentReadiness({
        dto: { track: AuthenticTrack.TRACK_B_RESEARCH_ONLY },
        actorId: 'u-ml-1',
        actorRole: UserRole.ML_ENGINEER,
      }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.listReadinessEvaluations({ query: {}, actorRole: UserRole.VIEWER }),
    ).rejects.toThrow(ForbiddenException);

    mockPrisma.authenticDatasetVersion.findUnique.mockResolvedValue({
      id: 'ver-frozen-7',
      versionTag: 'v1.0.0',
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      isFrozen: true,
      status: 'FROZEN',
    });

    await expect(
      service.evaluateIndependentReadiness({
        dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL, datasetVersionId: 'ver-frozen-7' },
        actorId: 'u-admin',
        actorRole: UserRole.ADMIN,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('seals version-bound Stage 6 quality & Stage 7 readiness snapshot inside M4 frozen manifest_integrity_hash', async () => {
    const freezePrisma: any = {
      authenticDatasetVersion: {
        findUnique: mock().mockResolvedValue({
          id: 'ver-ready-freeze',
          versionTag: 'v2.0.0',
          schemaVersion: '1.0.0',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          status: AuthenticVersionStatus.READY_TO_FREEZE,
          isFrozen: false,
          criticalValidationErrors: 0,
          quarantinedRecordCount: 0,
          approvedById: 'u-admin',
          approvedAt: new Date('2026-12-06T12:00:00Z'),
          approvalAuditLogId: 'aud-approve-1',
          createdAt: new Date('2026-12-06T11:00:00Z'),
          dataset: {
            id: 'ds-a-1',
            slug: 'track-a-standards',
            sources: [
              {
                id: 'src-uuid-1',
                sourceId: 'SRC-TPQI',
                sourceName: 'TPQI Standards',
                sourceUrl: 'https://data.go.th',
                originalFileName: 'tpqi.csv',
                publicationOrUpdateDate: '2026-01',
                collectionDate: new Date('2026-12-01T00:00:00Z'),
                language: 'th',
                authenticityType: AuthenticClass.A,
                track: AuthenticTrack.TRACK_A_COMMERCIAL,
                license: 'CC0',
                licenseUrl: null,
                codeLicenseIfSeparate: null,
                licenseAllowsCommercial: true,
                projectCommercialApproved: true,
                commercialAllowed: true,
                verificationStatus: AuthenticSourceVerificationStatus.VERIFIED_APPROVED,
                attributionRequirement: 'TPQI',
                modificationRequirement: 'Preserve provenance',
                licenseReviews: [{ id: 'lr-1' }],
                rawArtifacts: [
                  {
                    id: 'raw-1',
                    originalFileName: 'tpqi.csv',
                    s3Bucket: 'authentic-raw-commercial',
                    s3ObjectKey: 'tpqi/tpqi.csv',
                    sha256: 'a'.repeat(64),
                    sizeBytes: BigInt(1024),
                  },
                ],
              },
            ],
          },
        }),
        update: mock().mockImplementation(async ({ data }: any) => ({ id: 'ver-ready-freeze', ...data })),
      },
      authenticDatasetRecord: {
        findMany: mock().mockResolvedValue([
          {
            recordId: 'AUTH-TPQI-1',
            rawFileSha256: 'a'.repeat(64),
            originalText: 'สมรรถนะอาชีพสาขาซอฟต์แวร์',
            reviewStatus: 'APPROVED',
            commercialAllowed: true,
          },
        ]),
      },
      authenticQualityAssessment: {
        findFirst: mock().mockResolvedValue({
          id: 'qa-ver-2',
          policyVersion: 'qual-policy-1.0.0',
          assessmentStatus: DatasetQualityAssessmentStatus.APPROVED,
          reviewWorkflowState: 'APPROVED',
          assessedAt: new Date('2026-12-06T13:00:00Z'),
          upstreamEvidenceRefsJson: { stage2FlagIds: ['flag-1'], stage5DiversityAssessmentId: 'div-1' },
        }),
      },
      authenticReadinessEvaluation: {
        findMany: mock().mockResolvedValue([
          {
            id: 'r-rag-1',
            intendedUse: IntendedUseReadinessType.RAG_READINESS,
            decisionStatus: ReadinessDecisionStatus.READY,
            policyVersion: 'ready-policy-1.0.0',
            validatorVersion: 'ready-eval-1.0.0',
            evaluatedAt: new Date('2026-12-06T13:05:00Z'),
            reproducibilityHash: 'b'.repeat(64),
          },
          {
            id: 'r-ft-1',
            intendedUse: IntendedUseReadinessType.FINETUNING_READINESS,
            decisionStatus: ReadinessDecisionStatus.COVERAGE_GAP,
            policyVersion: 'ready-policy-1.0.0',
            validatorVersion: 'ready-eval-1.0.0',
            evaluatedAt: new Date('2026-12-06T13:05:00Z'),
            reproducibilityHash: 'c'.repeat(64),
          },
        ]),
      },
      authenticDataset: {
        update: mock().mockResolvedValue({}),
      },
      auditLog: {
        create: mock().mockResolvedValue({ id: 'aud-freeze-1' }),
      },
      $transaction: mock().mockImplementation(async (cb: any) => cb(freezePrisma)),
    };

    const freezeRbac = new AuthenticRbacPolicyService(freezePrisma);
    const versionMgr = new AuthenticVersionManagerService(freezePrisma, freezeRbac);
    const mockStorage: any = {};
    const freezeSvc = new AuthenticSnapshotFreezeService(
      freezePrisma,
      freezeRbac,
      versionMgr,
      mockStorage,
    );

    const frozen = await freezeSvc.freezeVersion({
      versionId: 'ver-ready-freeze',
      actorId: 'u-admin',
      actorRole: UserRole.ADMIN,
      processedS3Uri: 's3://bucket/processed.jsonl',
      checksumManifestS3Uri: 's3://bucket/checksums.json',
      attributionS3Uri: 's3://bucket/attribution.txt',
      persistManifestToS3: false,
    });

    const manifest = frozen.manifest;
    expect(manifest.quality_evidence_snapshot).toBeDefined();
    expect(manifest.quality_evidence_snapshot?.central_quality_assessment_id).toBe('qa-ver-2');
    expect(manifest.quality_evidence_snapshot?.independent_readiness_decisions.length).toBe(2);

    // Independently verify cryptographic manifest_integrity_hash covers the sealed quality snapshot!
    const verification = verifyFrozenManifestIndependently(manifest);
    expect(verification.valid).toBe(true);
    expect(verification.errors).toEqual([]);
  });
});
