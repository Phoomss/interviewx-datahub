import { describe, it, expect, beforeEach, mock } from 'bun:test';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import {
  AuthenticTrack,
  QualityReviewStatus,
  SimilaritySignalType,
  UserRole,
} from '@prisma/client';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { AuthenticSimilarityService } from './authentic-similarity.service';

describe('AuthenticSimilarityService — Stage 3 RBAC, Track Isolation, Frozen Immutability & Idempotency', () => {
  let service: AuthenticSimilarityService;
  let mockPrisma: any;
  let mockConfig: any;
  let rbac: AuthenticRbacPolicyService;
  let mockFastApi: any;
  let persistedPairs: Map<string, any>;

  beforeEach(() => {
    persistedPairs = new Map();

    mockPrisma = {
      authenticDatasetVersion: {
        findUnique: mock().mockResolvedValue({
          id: 'ver-draft-1',
          versionTag: 'v1.2.0-draft',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          isFrozen: false,
          status: 'PENDING_APPROVAL',
        }),
      },
      authenticDatasetRecord: {
        findMany: mock().mockResolvedValue([
          {
            id: '00000000-0000-0000-0000-000000000001',
            recordId: 'AUTH-TPQI-101',
            recordType: 'occupational_standard',
            track: AuthenticTrack.TRACK_A_COMMERCIAL,
            domainScope: 'occupational',
            originalLanguage: 'th',
            originalTitle: 'วิศวกรซอฟต์แวร์',
            originalText: 'วิเคราะห์และออกแบบสถาปัตยกรรมระบบงานองค์กร',
            normalizedFields: {},
          },
          {
            id: '00000000-0000-0000-0000-000000000002',
            recordId: 'AUTH-TPQI-102',
            recordType: 'occupational_standard',
            track: AuthenticTrack.TRACK_A_COMMERCIAL,
            domainScope: 'occupational',
            originalLanguage: 'th',
            originalTitle: 'วิศวกรซอฟต์แวร์',
            originalText: 'วิเคราะห์และออกแบบสถาปัตยกรรมระบบงานองค์กร!',
            normalizedFields: {},
          },
        ]),
        update: mock(),
        delete: mock(),
      },
      authenticSimilarityPair: {
        findUnique: mock().mockImplementation(async ({ where }: any) => {
          if (where.id) {
            return persistedPairs.get(where.id) ?? null;
          }
          const k = where.recordARefId_recordBRefId_signalType_algorithmVersion_preprocessingVersion;
          if (!k) return null;
          const compKey = `${k.recordARefId}|${k.recordBRefId}|${k.signalType}|${k.algorithmVersion}|${k.preprocessingVersion}`;
          return persistedPairs.get(compKey) ?? null;
        }),
        create: mock().mockImplementation(async ({ data }: any) => {
          const id = `pair-${persistedPairs.size + 1}`;
          const row = { id, ...data };
          const compKey = `${data.recordARefId}|${data.recordBRefId}|${data.signalType}|${data.algorithmVersion}|${data.preprocessingVersion}`;
          persistedPairs.set(compKey, row);
          persistedPairs.set(id, {
            ...row,
            recordA: { recordId: data.recordAId, assignedAnnotatorId: 'user-annotator-1' },
            recordB: { recordId: data.recordBId, assignedAnnotatorId: null },
            datasetVersion: null,
          });
          return row;
        }),
        update: mock().mockImplementation(async ({ where, data }: any) => {
          const existing = persistedPairs.get(where.id);
          const updated = { ...existing, ...data };
          persistedPairs.set(where.id, updated);
          return updated;
        }),
        count: mock().mockResolvedValue(1),
        findMany: mock().mockResolvedValue([]),
      },
      auditLog: {
        create: mock().mockResolvedValue({ id: 'audit-sim-1' }),
      },
      $transaction: mock().mockImplementation(async (cb: any) => cb(mockPrisma)),
    };

    mockConfig = {
      get: mock().mockImplementation((_k: string, def: string) => def),
    };

    rbac = new AuthenticRbacPolicyService(mockPrisma);
    service = new AuthenticSimilarityService(mockPrisma, mockConfig, rbac);

    mockFastApi = {
      detectSimilarity: mock().mockResolvedValue({
        algorithm_version: 'dup-lex-1.0.0',
        preprocessing_version: 'lex-prep-1.0.0',
        fingerprint_version: 'dup-fp-1.0.0',
        exact_duplicate_count: 1,
        lexical_similarity_count: 0,
        review_required_count: 0,
        blocking_stats: {
          total_records: 2,
          valid_records: 2,
          skipped_empty_or_malformed: 0,
          naive_pairwise_comparisons: 1,
          lsh_candidate_pairs: 0,
          evaluated_pairs: 1,
          pruning_ratio_pct: 100,
          elapsed_ms: 1.5,
        },
        skipped_records: [],
        pairs: [
          {
            record_a_id: 'AUTH-TPQI-101',
            record_b_id: 'AUTH-TPQI-102',
            signal_type: SimilaritySignalType.EXACT_DUPLICATE,
            comparison_method: 'EXACT_CANONICAL_SHA256',
            algorithm_version: 'dup-lex-1.0.0',
            preprocessing_version: 'lex-prep-1.0.0',
            fingerprint_version: 'dup-fp-1.0.0',
            similarity_score: 1.0,
            jaccard_score: 1.0,
            tfidf_cosine_score: 1.0,
            context_divergence_detected: false,
            shared_feature_samples: ['sha256:abcdef1234567890'],
            explanation: 'Exact canonical SHA-256 match',
          },
        ],
        detected_at_utc: '2026-12-06T14:30:00Z',
        metadata: { semantic_similarity_available: false },
      }),
    };

    service.setFastApiClientForTesting(mockFastApi);
  });

  it('executes idempotently on repeated runs without duplicating pairs or modifying authentic_dataset_records', async () => {
    const run1 = await service.detectAuthenticSimilarity({
      dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL, datasetVersionId: 'ver-draft-1' },
      actorId: 'u-ml-1',
      actorRole: UserRole.ML_ENGINEER,
    });
    expect(run1.newlyPersistedCount).toBe(1);
    expect(run1.alreadyExistingCount).toBe(0);
    expect(run1.semanticSimilarityAvailable).toBe(false);
    expect(mockPrisma.authenticDatasetRecord.update).not.toHaveBeenCalled();
    expect(mockPrisma.authenticDatasetRecord.delete).not.toHaveBeenCalled();

    // Second identical execution must NOT duplicate the pair
    const run2 = await service.detectAuthenticSimilarity({
      dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL, datasetVersionId: 'ver-draft-1' },
      actorId: 'u-ml-1',
      actorRole: UserRole.ML_ENGINEER,
    });
    expect(run2.newlyPersistedCount).toBe(0);
    expect(run2.alreadyExistingCount).toBe(1);
    expect(mockPrisma.authenticSimilarityPair.create).toHaveBeenCalledTimes(1);
    expect(mockPrisma.auditLog.create).toHaveBeenCalledTimes(2);
  });

  it('enforces strict Track A / Track B RBAC separation on detection and listing', async () => {
    // ML_ENGINEER blocked from Track B
    await expect(
      service.detectAuthenticSimilarity({
        dto: { track: AuthenticTrack.TRACK_B_RESEARCH_ONLY },
        actorId: 'u-ml-1',
        actorRole: UserRole.ML_ENGINEER,
      }),
    ).rejects.toThrow(ForbiddenException);

    // RESEARCHER blocked from Track A
    await expect(
      service.detectAuthenticSimilarity({
        dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL },
        actorId: 'u-res-1',
        actorRole: UserRole.RESEARCHER,
      }),
    ).rejects.toThrow(ForbiddenException);

    // AUDITOR strictly read-only
    await expect(
      service.detectAuthenticSimilarity({
        dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL },
        actorId: 'u-aud-1',
        actorRole: UserRole.AUDITOR,
      }),
    ).rejects.toThrow(ForbiddenException);

    // VIEWER blocked from listing record-level pairs
    await expect(
      service.listSimilarityPairs({
        query: {},
        actorId: 'u-view-1',
        actorRole: UserRole.VIEWER,
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('blocks attaching new similarity assessments to a FROZEN dataset version (M4 Immutability)', async () => {
    mockPrisma.authenticDatasetVersion.findUnique.mockResolvedValue({
      id: 'ver-frozen-1',
      versionTag: 'v1.0.0',
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      isFrozen: true,
      status: 'FROZEN',
    });

    await expect(
      service.detectAuthenticSimilarity({
        dto: {
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          datasetVersionId: 'ver-frozen-1',
        },
        actorId: 'u-admin',
        actorRole: UserRole.ADMIN,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('validates MinHash LSH band geometry and threshold ordering', async () => {
    await expect(
      service.detectAuthenticSimilarity({
        dto: {
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          numPerm: 128,
          bands: 10,
          rowsPerBand: 8, // 80 != 128
        },
        actorId: 'u-admin',
        actorRole: UserRole.ADMIN,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('enforces ANNOTATOR assignment scope and ADMIN-only OVERRIDDEN on pair review', async () => {
    const run1 = await service.detectAuthenticSimilarity({
      dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL },
      actorId: 'u-admin',
      actorRole: UserRole.ADMIN,
    });
    const pairId = run1.newlyPersistedIds![0];

    // Unassigned annotator blocked
    await expect(
      service.reviewSimilarityPair({
        pairId,
        dto: {
          reviewStatus: QualityReviewStatus.APPROVED,
          reviewNotes: 'Confirming duplicate pair.',
        },
        actorId: 'other-annotator',
        actorRole: UserRole.ANNOTATOR,
      }),
    ).rejects.toThrow(ForbiddenException);

    // Assigned annotator blocked from setting OVERRIDDEN
    await expect(
      service.reviewSimilarityPair({
        pairId,
        dto: {
          reviewStatus: QualityReviewStatus.OVERRIDDEN,
          reviewNotes: 'Trying to override policy as annotator.',
        },
        actorId: 'user-annotator-1',
        actorRole: UserRole.ANNOTATOR,
      }),
    ).rejects.toThrow(ForbiddenException);

    // Assigned annotator succeeds with APPROVED and never deletes/updates authentic_dataset_records
    const reviewed = await service.reviewSimilarityPair({
      pairId,
      dto: {
        reviewStatus: QualityReviewStatus.APPROVED,
        reviewNotes: 'Confirmed exact duplicate across source import batches; retain non-destructive flag.',
      },
      actorId: 'user-annotator-1',
      actorRole: UserRole.ANNOTATOR,
    });
    expect(reviewed.reviewStatus).toBe(QualityReviewStatus.APPROVED);
    expect(mockPrisma.authenticDatasetRecord.delete).not.toHaveBeenCalled();
  });
});
