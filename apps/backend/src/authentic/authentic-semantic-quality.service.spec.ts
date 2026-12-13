import { describe, it, expect, beforeEach, mock } from 'bun:test';
import {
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
import {
  AuthenticSemanticQualityService,
  computeEmbeddingCacheKey,
  computePreprocessedInputHash,
} from './authentic-semantic-quality.service';

describe('AuthenticSemanticQualityService — Stage 4 Cache Reproducibility, Track Isolation, RBAC & M4 Immutability', () => {
  let service: AuthenticSemanticQualityService;
  let mockPrisma: any;
  let mockConfig: any;
  let rbac: AuthenticRbacPolicyService;
  let mockFastApi: any;
  let cacheStore: Map<string, any>;
  let pairStore: Map<string, any>;
  let intentStore: Map<string, any>;

  beforeEach(() => {
    cacheStore = new Map();
    pairStore = new Map();
    intentStore = new Map();

    mockPrisma = {
      authenticDatasetVersion: {
        findUnique: mock().mockResolvedValue({
          id: 'ver-draft-4',
          versionTag: 'v1.4.0-draft',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          isFrozen: false,
          status: 'PENDING_APPROVAL',
        }),
      },
      authenticDatasetRecord: {
        findMany: mock().mockResolvedValue([
          {
            id: '00000000-0000-0000-0000-0000000000a1',
            recordId: 'AUTH-S4-001',
            recordType: 'occupational_standard',
            track: AuthenticTrack.TRACK_A_COMMERCIAL,
            domainScope: 'occupational',
            originalLanguage: 'th',
            originalTitle: 'สถาปนิกฐานข้อมูล',
            originalText: 'ออกแบบสถาปัตยกรรมฐานข้อมูล PostgreSQL เพื่อรองรับธุรกรรมปริมาณมาก',
            normalizedFields: { source_competency_ids: ['TPQI-DB-01'] },
          },
          {
            id: '00000000-0000-0000-0000-0000000000a2',
            recordId: 'AUTH-S4-002',
            recordType: 'occupational_standard',
            track: AuthenticTrack.TRACK_A_COMMERCIAL,
            domainScope: 'occupational',
            originalLanguage: 'en',
            originalTitle: 'Database Architect',
            originalText: 'Design PostgreSQL database architecture for high-throughput workloads',
            normalizedFields: { source_competency_ids: ['ESCO-2521'] },
          },
        ]),
        update: mock(),
        delete: mock(),
      },
      authenticEmbeddingCache: {
        findMany: mock().mockImplementation(async ({ where }: any) => {
          const keys: string[] = where?.cacheKey?.in ?? [];
          const out: any[] = [];
          for (const k of keys) {
            const row = cacheStore.get(k);
            if (row && (!where.track || row.track === where.track)) {
              out.push(row);
            }
          }
          return out;
        }),
        create: mock().mockImplementation(async ({ data }: any) => {
          const row = { id: `emb-${cacheStore.size + 1}`, ...data, createdAt: new Date() };
          cacheStore.set(data.cacheKey, row);
          return row;
        }),
        count: mock().mockImplementation(async () => cacheStore.size),
      },
      authenticSimilarityPair: {
        findUnique: mock().mockImplementation(async ({ where }: any) => {
          const k = where.recordARefId_recordBRefId_signalType_algorithmVersion_preprocessingVersion;
          if (!k) return null;
          const comp = `${k.recordARefId}|${k.recordBRefId}|${k.signalType}|${k.algorithmVersion}|${k.preprocessingVersion}`;
          return pairStore.get(comp) ?? null;
        }),
        create: mock().mockImplementation(async ({ data }: any) => {
          const id = `sem-pair-${pairStore.size + 1}`;
          const comp = `${data.recordARefId}|${data.recordBRefId}|${data.signalType}|${data.algorithmVersion}|${data.preprocessingVersion}`;
          const row = { id, ...data };
          pairStore.set(comp, row);
          return row;
        }),
      },
      authenticRecordIntentCompetency: {
        findUnique: mock().mockImplementation(async ({ where }: any) => {
          if (where.id) return intentStore.get(where.id) ?? null;
          const k = where.recordRefId_algorithmVersion_preprocessingVersion;
          if (!k) return null;
          return intentStore.get(`${k.recordRefId}|${k.algorithmVersion}|${k.preprocessingVersion}`) ?? null;
        }),
        create: mock().mockImplementation(async ({ data }: any) => {
          const id = `ic-${intentStore.size + 1}`;
          const row = {
            id,
            ...data,
            record: { recordId: data.recordId, assignedAnnotatorId: 'user-annotator-1' },
            datasetVersion: null,
          };
          intentStore.set(id, row);
          intentStore.set(`${data.recordRefId}|${data.algorithmVersion}|${data.preprocessingVersion}`, row);
          return row;
        }),
        update: mock().mockImplementation(async ({ where, data }: any) => {
          const existing = intentStore.get(where.id);
          const updated = { ...existing, ...data };
          intentStore.set(where.id, updated);
          return updated;
        }),
        count: mock().mockResolvedValue(2),
        findMany: mock().mockResolvedValue([]),
      },
      skill: {
        findMany: mock().mockResolvedValue([
          { id: 'skill-pg-1', name: 'PostgreSQL', nameTh: 'ฐานข้อมูล', category: { name: 'Backend' } },
        ]),
      },
      auditLog: {
        create: mock().mockResolvedValue({ id: 'audit-s4-1' }),
      },
      $transaction: mock().mockImplementation(async (cb: any) => cb(mockPrisma)),
    };

    mockConfig = { get: mock().mockImplementation((_k: string, def: string) => def) };
    rbac = new AuthenticRbacPolicyService(mockPrisma);
    service = new AuthenticSemanticQualityService(mockPrisma, mockConfig, rbac);

    mockFastApi = {
      generateEmbeddings: mock().mockImplementation(async ({ items }: any) => ({
        provider: 'GEMINI',
        model_name: 'text-embedding-004',
        model_version: 'v1beta',
        preprocessing_version: 'emb-prep-1.0.0',
        normalization_method: 'L2_UNIT_NORM',
        distance_metric: 'COSINE',
        embedding_dimension: 4,
        total_requested: items.length,
        total_generated: items.length,
        skipped_empty_or_malformed: 0,
        total_pii_redactions: 0,
        estimated_cost_usd: 0.0001,
        latency_ms: 12.5,
        items: items.map((it: any) => ({
          record_id: it.record_id,
          input_content_hash: computePreprocessedInputHash(it.text),
          embedding_dimension: 4,
          embedding_hash: 'a'.repeat(64),
          vector: [0.92, 0.38, 0.1, 0.0],
          pii_redactions_applied: 0,
          is_empty_or_malformed: false,
          malformed_reason: null,
        })),
      })),
      computeSemanticSimilarity: mock().mockResolvedValue({
        algorithm_version: 'sem-cos-1.0.0',
        preprocessing_version: 'emb-prep-1.0.0',
        provider: 'GEMINI',
        model_name: 'text-embedding-004',
        model_version: 'v1beta',
        embedding_dimension: 4,
        distance_metric: 'COSINE',
        total_records: 2,
        evaluated_pairs: 1,
        semantic_similarity_count: 1,
        review_required_count: 0,
        elapsed_ms: 1.2,
        pairs: [
          {
            record_a_id: 'AUTH-S4-001',
            record_b_id: 'AUTH-S4-002',
            signal_type: 'SEMANTIC_SIMILARITY',
            comparison_method: 'EMBEDDING_COSINE_SIMILARITY',
            algorithm_version: 'sem-cos-1.0.0',
            preprocessing_version: 'emb-prep-1.0.0',
            provider: 'GEMINI',
            model_name: 'text-embedding-004',
            model_version: 'v1beta',
            distance_metric: 'COSINE',
            semantic_score: 0.94,
            context_divergence_detected: false,
            intent_divergence_detected: false,
            cache_key_a: 'k1',
            cache_key_b: 'k2',
            explanation: 'Cross-lingual semantic match via GEMINI/text-embedding-004',
          },
        ],
      }),
      analyzeIntentCompetency: mock().mockResolvedValue({
        algorithm_version: 'intent-comp-1.0.0',
        preprocessing_version: 'intent-prep-1.0.0',
        total_records: 2,
        uncertain_or_ambiguous_count: 0,
        skipped_empty_or_malformed: 0,
        intent_distribution: { TECHNICAL_ARCHITECTURE: 2 },
        elapsed_ms: 2.1,
        records: [
          {
            record_id: 'AUTH-S4-001',
            is_authentic_source: false,
            primary_intent: 'TECHNICAL_ARCHITECTURE',
            secondary_intents: [],
            intent_confidence: 0.9,
            is_uncertain_or_ambiguous: false,
            intent_evidence_cues: ['ออกแบบสถาปัตยกรรม', 'ฐานข้อมูล'],
            source_competency_ids: ['TPQI-DB-01'],
            matched_competencies: [
              {
                competency_id: 'skill-pg-1',
                competency_name: 'PostgreSQL',
                match_confidence: 0.85,
                matched_cues: ['postgresql', 'ฐานข้อมูล'],
                is_derived_mapping: true,
              },
            ],
            is_empty_or_malformed: false,
            explanation: 'Derived intent classification',
          },
          {
            record_id: 'AUTH-S4-002',
            is_authentic_source: false,
            primary_intent: 'TECHNICAL_ARCHITECTURE',
            secondary_intents: [],
            intent_confidence: 0.88,
            is_uncertain_or_ambiguous: false,
            intent_evidence_cues: ['architecture'],
            source_competency_ids: ['ESCO-2521'],
            matched_competencies: [
              {
                competency_id: 'skill-pg-1',
                competency_name: 'PostgreSQL',
                match_confidence: 0.8,
                matched_cues: ['postgresql'],
                is_derived_mapping: true,
              },
            ],
            is_empty_or_malformed: false,
            explanation: 'Derived intent classification',
          },
        ],
        intent_pairs: [
          {
            record_a_id: 'AUTH-S4-001',
            record_b_id: 'AUTH-S4-002',
            primary_intent_a: 'TECHNICAL_ARCHITECTURE',
            primary_intent_b: 'TECHNICAL_ARCHITECTURE',
            intent_similarity_score: 1.0,
            competency_overlap_score: 0.3333,
            same_intent: true,
            same_competency: false,
            relationship_label: 'SAME_INTENT_DIFFERENT_COMPETENCY',
            explanation: 'Same intent, partially distinct source competencies',
          },
        ],
      }),
    };

    service.setFastApiClientForTesting(mockFastApi);
  });

  it('reuses cached embeddings on repeated runs (0% -> 100% cache hit) and never mutates authentic records', async () => {
    const run1 = await service.detectSemanticSimilarity({
      dto: {
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        provider: 'GEMINI',
        datasetVersionId: 'ver-draft-4',
      },
      actorId: 'u-ml-1',
      actorRole: UserRole.ML_ENGINEER,
    });
    expect(run1.cacheHitCount).toBe(0);
    expect(run1.cacheMissCount).toBe(2);
    expect(run1.cacheHitRatePct).toBe(0);
    expect(run1.newlyPersistedCount).toBe(1);
    expect(mockFastApi.generateEmbeddings).toHaveBeenCalledTimes(1);
    expect(mockPrisma.authenticDatasetRecord.update).not.toHaveBeenCalled();
    expect(mockPrisma.authenticDatasetRecord.delete).not.toHaveBeenCalled();

    // Second run MUST achieve 100% cache hit and zero external provider calls
    const run2 = await service.detectSemanticSimilarity({
      dto: {
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        provider: 'GEMINI',
        datasetVersionId: 'ver-draft-4',
      },
      actorId: 'u-ml-1',
      actorRole: UserRole.ML_ENGINEER,
    });
    expect(run2.cacheHitCount).toBe(2);
    expect(run2.cacheMissCount).toBe(0);
    expect(run2.cacheHitRatePct).toBe(100);
    expect(run2.newlyPersistedCount).toBe(0);
    expect(run2.alreadyExistingCount).toBe(1);
    expect(mockFastApi.generateEmbeddings).toHaveBeenCalledTimes(1);
  });

  it('guarantees disjoint cache keys across tracks, models, and dataset versions (no cross-track reuse)', () => {
    const base = {
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      datasetVersionId: 'v1',
      recordId: 'REC-1',
      inputContentHash: 'f'.repeat(64),
      provider: 'GEMINI',
      modelName: 'text-embedding-004',
      modelVersion: 'v1beta',
      preprocessingVersion: 'emb-prep-1.0.0',
      normalizationMethod: 'L2_UNIT_NORM',
      distanceMetric: 'COSINE',
    };
    const keyTrackA = computeEmbeddingCacheKey(base);
    const keyTrackB = computeEmbeddingCacheKey({ ...base, track: AuthenticTrack.TRACK_B_RESEARCH_ONLY });
    const keyOtherModel = computeEmbeddingCacheKey({ ...base, provider: 'OPENAI', modelName: 'text-embedding-3-small' });
    const keyOtherVer = computeEmbeddingCacheKey({ ...base, datasetVersionId: 'v2' });

    expect(new Set([keyTrackA, keyTrackB, keyOtherModel, keyOtherVer]).size).toBe(4);
  });

  it('enforces Track A/B RBAC isolation and blocks frozen version writes (M4 Immutability)', async () => {
    await expect(
      service.detectSemanticSimilarity({
        dto: { track: AuthenticTrack.TRACK_B_RESEARCH_ONLY, provider: 'GEMINI' },
        actorId: 'u-ml-1',
        actorRole: UserRole.ML_ENGINEER,
      }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.analyzeIntentAndCompetency({
        dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL },
        actorId: 'u-res-1',
        actorRole: UserRole.RESEARCHER,
      }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.getEmbeddingCacheSummary({ actorRole: UserRole.VIEWER }),
    ).rejects.toThrow(ForbiddenException);

    mockPrisma.authenticDatasetVersion.findUnique.mockResolvedValue({
      id: 'ver-frozen',
      versionTag: 'v1.0.0',
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      isFrozen: true,
      status: 'FROZEN',
    });

    await expect(
      service.detectSemanticSimilarity({
        dto: {
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          provider: 'GEMINI',
          datasetVersionId: 'ver-frozen',
        },
        actorId: 'u-admin',
        actorRole: UserRole.ADMIN,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('persists derived intent/competency classifications (isAuthenticSource=false) and enforces human review RBAC', async () => {
    const res = await service.analyzeIntentAndCompetency({
      dto: {
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        datasetVersionId: 'ver-draft-4',
      },
      actorId: 'u-admin',
      actorRole: UserRole.ADMIN,
    });
    expect(res.isAuthenticSource).toBe(false);
    expect(res.newlyPersistedAnalyses).toBe(2);
    expect(res.newlyPersistedIntentPairs).toBe(1);

    // Ensure INTENT_SIMILARITY was stored separately from SEMANTIC_SIMILARITY / LEXICAL_SIMILARITY
    const createdPairCall = mockPrisma.authenticSimilarityPair.create.mock.calls[0][0].data;
    expect(createdPairCall.signalType).toBe(SimilaritySignalType.INTENT_SIMILARITY);

    // ANNOTATOR cannot set OVERRIDDEN; assigned ANNOTATOR can APPROVE
    const analysisId = 'ic-1';
    await expect(
      service.reviewIntentCompetency({
        analysisId,
        dto: { reviewStatus: QualityReviewStatus.OVERRIDDEN, reviewNotes: 'Trying override' },
        actorId: 'user-annotator-1',
        actorRole: UserRole.ANNOTATOR,
      }),
    ).rejects.toThrow(ForbiddenException);

    const approved = await service.reviewIntentCompetency({
      analysisId,
      dto: { reviewStatus: QualityReviewStatus.APPROVED, reviewNotes: 'Confirmed derived intent classification.' },
      actorId: 'user-annotator-1',
      actorRole: UserRole.ANNOTATOR,
    });
    expect(approved.reviewStatus).toBe(QualityReviewStatus.APPROVED);
  });
});
