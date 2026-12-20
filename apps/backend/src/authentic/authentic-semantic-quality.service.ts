import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AuthenticTrack,
  Prisma,
  QualityReviewStatus,
  SimilaritySignalType,
  UserRole,
} from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';
import {
  ListIntentCompetenciesQueryDto,
  ReviewIntentCompetencyDto,
  RunIntentCompetencyAnalysisDto,
  RunSemanticSimilarityDto,
} from './dto/authentic-quality.dto';

export const EMBEDDING_PREPROCESSING_VERSION = 'emb-prep-1.0.0';

const DEFAULT_PROVIDER_MODELS: Record<'GEMINI' | 'OPENAI', { modelName: string; modelVersion: string }> = {
  GEMINI: { modelName: 'text-embedding-004', modelVersion: 'v1beta' },
  OPENAI: { modelName: 'text-embedding-3-small', modelVersion: 'v1' },
};

export interface FastApiSemanticClient {
  generateEmbeddings(payload: {
    provider: 'GEMINI' | 'OPENAI';
    model_name: string;
    model_version: string;
    normalization_method: 'L2_UNIT_NORM' | 'NONE';
    distance_metric: 'COSINE';
    items: Array<{ record_id: string; text: string }>;
  }): Promise<{
    provider: 'GEMINI' | 'OPENAI';
    model_name: string;
    model_version: string;
    preprocessing_version: string;
    normalization_method: 'L2_UNIT_NORM' | 'NONE';
    distance_metric: 'COSINE';
    embedding_dimension: number;
    total_requested: number;
    total_generated: number;
    skipped_empty_or_malformed: number;
    total_pii_redactions: number;
    estimated_cost_usd: number;
    latency_ms: number;
    items: Array<{
      record_id: string;
      input_content_hash: string;
      embedding_dimension: number;
      embedding_hash: string;
      vector: number[];
      pii_redactions_applied: number;
      is_empty_or_malformed: boolean;
      malformed_reason?: string | null;
    }>;
  }>;

  computeSemanticSimilarity(payload: {
    provider: string;
    model_name: string;
    model_version: string;
    preprocessing_version: string;
    normalization_method: 'L2_UNIT_NORM' | 'NONE';
    distance_metric: 'COSINE';
    thresholds: {
      semantic_similarity_threshold: number;
      review_required_threshold: number;
    };
    records: Array<{
      record_id: string;
      vector: number[];
      embedding_hash?: string;
      cache_key?: string;
      domain_scope?: string;
      record_type?: string;
      competency?: string;
      intent_category?: string;
    }>;
  }): Promise<{
    algorithm_version: string;
    preprocessing_version: string;
    provider: string;
    model_name: string;
    model_version: string;
    embedding_dimension: number;
    distance_metric: string;
    total_records: number;
    evaluated_pairs: number;
    semantic_similarity_count: number;
    review_required_count: number;
    elapsed_ms: number;
    pairs: Array<{
      record_a_id: string;
      record_b_id: string;
      signal_type: 'SEMANTIC_SIMILARITY' | 'REVIEW_REQUIRED';
      comparison_method: string;
      algorithm_version: string;
      preprocessing_version: string;
      provider: string;
      model_name: string;
      model_version: string;
      distance_metric: string;
      semantic_score: number;
      context_divergence_detected: boolean;
      intent_divergence_detected: boolean;
      cache_key_a?: string | null;
      cache_key_b?: string | null;
      explanation: string;
    }>;
  }>;

  analyzeIntentCompetency(payload: {
    records: Array<{
      record_id: string;
      text: string;
      language?: string;
      domain_scope?: string;
      record_type?: string;
      source_competency_ids: string[];
    }>;
    taxonomy_competencies: Array<{
      competency_id: string;
      name: string;
      name_th?: string | null;
      category?: string | null;
      keywords: string[];
    }>;
    compute_pairwise_intent_similarity: boolean;
    min_intent_pair_score: number;
  }): Promise<{
    algorithm_version: string;
    preprocessing_version: string;
    total_records: number;
    uncertain_or_ambiguous_count: number;
    skipped_empty_or_malformed: number;
    intent_distribution: Record<string, number>;
    elapsed_ms: number;
    records: Array<{
      record_id: string;
      is_authentic_source: boolean;
      primary_intent: string;
      secondary_intents: string[];
      intent_confidence: number;
      is_uncertain_or_ambiguous: boolean;
      intent_evidence_cues: string[];
      source_competency_ids: string[];
      matched_competencies: Array<{
        competency_id: string;
        competency_name: string;
        match_confidence: number;
        matched_cues: string[];
        is_derived_mapping: boolean;
      }>;
      is_empty_or_malformed: boolean;
      malformed_reason?: string | null;
      explanation: string;
    }>;
    intent_pairs: Array<{
      record_a_id: string;
      record_b_id: string;
      primary_intent_a: string;
      primary_intent_b: string;
      intent_similarity_score: number;
      competency_overlap_score: number;
      same_intent: boolean;
      same_competency: boolean;
      relationship_label: string;
      explanation: string;
    }>;
  }>;
}

/**
 * Mirrors FastAPI `preprocess_text_for_embedding` so NestJS cache lookups match
 * exact PII-scrubbed input content hashes before calling any external provider.
 */
export function computePreprocessedInputHash(rawText: string): string {
  const cleaned = (rawText || '')
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')
    .replace(/\u0E4D\u0E32/g, '\u0E33')
    .normalize('NFC')
    .replace(/\u0E4D\u0E32/g, '\u0E33')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[REDACTED_EMAIL]')
    .replace(/(?<!\d)\d{1}[-\s]?\d{4}[-\s]?\d{5}[-\s]?\d{2}[-\s]?\d{1}(?!\d)/g, '[REDACTED_NATIONAL_ID]')
    .replace(/(?<!\d)(?:\+?\d{1,3}[-.\s]?)?(?:\(?0\d{1,2}\)?[-.\s]?)?\d{3,4}[-.\s]?\d{4}(?!\d)/g, '[REDACTED_PHONE]')
    .replace(/\b(?:sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{25,}|Bearer\s+[A-Za-z0-9._-]{20,})\b/g, '[REDACTED_SECRET]');
  return crypto.createHash('sha256').update(cleaned, 'utf8').digest('hex');
}

/**
 * Deterministic, track-isolated, configuration-bound embedding cache key.
 */
export function computeEmbeddingCacheKey(params: {
  track: AuthenticTrack;
  datasetVersionId?: string | null;
  recordId: string;
  inputContentHash: string;
  provider: string;
  modelName: string;
  modelVersion: string;
  preprocessingVersion: string;
  normalizationMethod: string;
  distanceMetric: string;
}): string {
  const canonical = [
    params.track,
    params.datasetVersionId || 'NO_VERSION',
    params.recordId,
    params.inputContentHash,
    params.provider,
    params.modelName,
    params.modelVersion,
    params.preprocessingVersion,
    params.normalizationMethod,
    params.distanceMetric,
  ].join('|');
  return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
}

@Injectable()
export class AuthenticSemanticQualityService {
  private getInternalServiceKey(): string {
    const key = this.config.get<string>('INTERNAL_SERVICE_KEY', '');
    if (!key?.trim()) throw new Error('INTERNAL_SERVICE_KEY must be configured');
    return key;
  }

  private fastApiClientOverride: FastApiSemanticClient | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly rbac: AuthenticRbacPolicyService,
  ) {}

  setFastApiClientForTesting(client: FastApiSemanticClient | null): void {
    this.fastApiClientOverride = client;
  }

  private getFastApiClient(): FastApiSemanticClient {
    if (this.fastApiClientOverride) {
      return this.fastApiClientOverride;
    }

    const aiUrl = this.config.get<string>('AI_SERVICE_URL', 'http://localhost:8000');
    const internalKey = this.getInternalServiceKey();

    const postInternal = async <T>(path: string, payload: unknown): Promise<T> => {
      const res = await fetch(`${aiUrl}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-service-key': internalKey,
        },
        body: JSON.stringify(payload),
      });
      const text = await res.text();
      if (res.status === 503) {
        throw new ServiceUnavailableException(
          `Embedding provider unavailable (fail-closed): ${text}`,
        );
      }
      if (!res.ok) {
        throw new Error(`FastAPI ${path} HTTP ${res.status}: ${text}`);
      }
      return JSON.parse(text) as T;
    };

    return {
      generateEmbeddings: (payload) => postInternal('/internal/v1/quality/embeddings/generate', payload),
      computeSemanticSimilarity: (payload) => postInternal('/internal/v1/quality/semantic-similarity', payload),
      analyzeIntentCompetency: (payload) => postInternal('/internal/v1/quality/analyze-intent-competency', payload),
    };
  }

  private assertExecutionPermission(actorRole: UserRole, track: AuthenticTrack): void {
    if (actorRole === UserRole.ADMIN) {
      return;
    }
    if (actorRole === UserRole.ML_ENGINEER && track === AuthenticTrack.TRACK_A_COMMERCIAL) {
      this.rbac.assertPermission(actorRole, AuthenticAction.INDEX_RECORDS);
      return;
    }
    if (actorRole === UserRole.RESEARCHER && track === AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
      this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_B_RESEARCH);
      return;
    }
    throw new ForbiddenException(
      `Role '${actorRole}' is not permitted to execute Stage 4 semantic/intent analysis on track '${track}'.`,
    );
  }

  private async assertVersionMutableAndSameTrack(
    datasetVersionId: string | undefined,
    track: AuthenticTrack,
  ): Promise<void> {
    if (!datasetVersionId) {
      return;
    }
    const version = await this.prisma.authenticDatasetVersion.findUnique({
      where: { id: datasetVersionId },
      select: { id: true, versionTag: true, track: true, isFrozen: true, status: true },
    });
    if (!version) {
      throw new NotFoundException(`AuthenticDatasetVersion '${datasetVersionId}' not found.`);
    }
    if (version.track !== track) {
      throw new ForbiddenException(
        `Track mismatch: DatasetVersion '${version.versionTag}' belongs to '${version.track}', not '${track}'.`,
      );
    }
    if (
      version.isFrozen ||
      version.status === 'FROZEN' ||
      version.status === 'SUPERSEDED' ||
      version.status === 'REVOKED'
    ) {
      throw new ConflictException(
        `DatasetVersion '${version.versionTag}' is frozen/finalized (${version.status}). Historical quality evidence cannot be altered.`,
      );
    }
  }

  /**
   * Executes Track-isolated Stage 4 Semantic Similarity using reproducible Embedding Cache.
   * - Reuses cached embeddings ONLY when track, datasetVersionId, inputContentHash,
   *   provider, modelName, modelVersion, preprocessingVersion, normalizationMethod, and distanceMetric match.
   * - Calls external EmbeddingProvider ONLY for cache misses; fails closed (503) if provider key is missing.
   * - Never mixes semantic scores with Stage 3 lexical rows.
   * - Never deletes, merges, or modifies authentic_dataset_records.
   */
  async detectSemanticSimilarity(params: {
    dto: RunSemanticSimilarityDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { dto, actorId, actorRole, ipAddress } = params;
    this.assertExecutionPermission(actorRole, dto.track);
    await this.assertVersionMutableAndSameTrack(dto.datasetVersionId, dto.track);

    const semThresh = dto.semanticSimilarityThreshold ?? 0.82;
    const revThresh = dto.reviewRequiredThreshold ?? 0.70;
    if (revThresh > semThresh) {
      throw new BadRequestException('reviewRequiredThreshold must be <= semanticSimilarityThreshold.');
    }

    const defaults = DEFAULT_PROVIDER_MODELS[dto.provider];
    const modelName = dto.modelName?.trim() || defaults.modelName;
    const modelVersion = dto.modelVersion?.trim() || defaults.modelVersion;
    const normalizationMethod = dto.normalizationMethod ?? 'L2_UNIT_NORM';
    const distanceMetric = 'COSINE' as const;

    const records = await this.prisma.authenticDatasetRecord.findMany({
      where: {
        track: dto.track,
        ...(dto.recordIds && dto.recordIds.length > 0 ? { recordId: { in: dto.recordIds } } : {}),
      },
      orderBy: { createdAt: 'asc' },
      take: dto.limit ?? 200,
      select: {
        id: true,
        recordId: true,
        recordType: true,
        track: true,
        domainScope: true,
        originalTitle: true,
        originalText: true,
        normalizedFields: true,
      },
    });

    if (records.length < 2) {
      return {
        evaluatedRecords: records.length,
        provider: dto.provider,
        modelName,
        modelVersion,
        cacheHitCount: 0,
        cacheMissCount: 0,
        cacheHitRatePct: 0,
        semanticSimilarityCount: 0,
        reviewRequiredCount: 0,
        newlyPersistedCount: 0,
        alreadyExistingCount: 0,
        estimatedProviderCostUsd: 0,
      };
    }

    const recordByRecordId = new Map(records.map((r) => [r.recordId, r]));
    const textByRecordId = new Map(
      records.map((r) => [
        r.recordId,
        r.originalTitle ? `${r.originalTitle}\n${r.originalText}` : r.originalText,
      ]),
    );

    // 1. Compute track-isolated deterministic cache keys and look up PostgreSQL cache
    const cacheKeyByRecordId = new Map<string, string>();
    const contentHashByRecordId = new Map<string, string>();
    for (const r of records) {
      const inputHash = computePreprocessedInputHash(textByRecordId.get(r.recordId) || '');
      contentHashByRecordId.set(r.recordId, inputHash);
      cacheKeyByRecordId.set(
        r.recordId,
        computeEmbeddingCacheKey({
          track: dto.track,
          datasetVersionId: dto.datasetVersionId ?? null,
          recordId: r.recordId,
          inputContentHash: inputHash,
          provider: dto.provider,
          modelName,
          modelVersion,
          preprocessingVersion: EMBEDDING_PREPROCESSING_VERSION,
          normalizationMethod,
          distanceMetric,
        }),
      );
    }

    const existingCacheRows = await this.prisma.authenticEmbeddingCache.findMany({
      where: {
        track: dto.track,
        cacheKey: { in: Array.from(cacheKeyByRecordId.values()) },
      },
      select: {
        recordId: true,
        cacheKey: true,
        embeddingHash: true,
        embeddingDimension: true,
        embeddingVectorJson: true,
      },
    });

    const cachedByRecordId = new Map(existingCacheRows.map((c) => [c.recordId, c]));
    const missRecords = records.filter((r) => !cachedByRecordId.has(r.recordId));

    const client = this.getFastApiClient();
    let estimatedCostUsd = 0;
    let totalPiiRedactions = 0;

    // 2. Generate embeddings ONLY for cache misses and persist write-once cache entries
    if (missRecords.length > 0) {
      const genResp = await client.generateEmbeddings({
        provider: dto.provider,
        model_name: modelName,
        model_version: modelVersion,
        normalization_method: normalizationMethod,
        distance_metric: distanceMetric,
        items: missRecords.map((r) => ({
          record_id: r.recordId,
          text: textByRecordId.get(r.recordId) || '',
        })),
      });

      estimatedCostUsd = genResp.estimated_cost_usd;
      totalPiiRedactions = genResp.total_pii_redactions;

      for (const item of genResp.items) {
        if (item.is_empty_or_malformed || item.vector.length === 0) {
          continue;
        }
        const parent = recordByRecordId.get(item.record_id);
        if (!parent) {
          continue;
        }
        const cacheKey = computeEmbeddingCacheKey({
          track: dto.track,
          datasetVersionId: dto.datasetVersionId ?? null,
          recordId: parent.recordId,
          inputContentHash: item.input_content_hash,
          provider: genResp.provider,
          modelName: genResp.model_name,
          modelVersion: genResp.model_version,
          preprocessingVersion: genResp.preprocessing_version,
          normalizationMethod: genResp.normalization_method,
          distanceMetric: genResp.distance_metric,
        });

        await this.prisma.authenticEmbeddingCache.create({
          data: {
            recordRefId: parent.id,
            recordId: parent.recordId,
            datasetVersionId: dto.datasetVersionId ?? null,
            track: dto.track,
            provider: genResp.provider,
            modelName: genResp.model_name,
            modelVersion: genResp.model_version,
            embeddingDimension: item.embedding_dimension,
            embeddingVectorJson: item.vector as Prisma.InputJsonValue,
            embeddingHash: item.embedding_hash,
            inputContentHash: item.input_content_hash,
            preprocessingVersion: genResp.preprocessing_version,
            normalizationMethod: genResp.normalization_method,
            distanceMetric: genResp.distance_metric,
            cacheKey,
          },
        });

        cachedByRecordId.set(parent.recordId, {
          recordId: parent.recordId,
          cacheKey,
          embeddingHash: item.embedding_hash,
          embeddingDimension: item.embedding_dimension,
          embeddingVectorJson: item.vector,
        });
      }
    }

    // 3. Compute cosine semantic similarity separately from embedding generation
    const vectorInputs = records
      .filter((r) => cachedByRecordId.has(r.recordId))
      .map((r) => {
        const c = cachedByRecordId.get(r.recordId)!;
        const nf =
          r.normalizedFields && typeof r.normalizedFields === 'object' && !Array.isArray(r.normalizedFields)
            ? (r.normalizedFields as Record<string, unknown>)
            : {};
        return {
          record_id: r.recordId,
          vector: c.embeddingVectorJson as number[],
          embedding_hash: c.embeddingHash,
          cache_key: c.cacheKey,
          domain_scope: r.domainScope,
          record_type: r.recordType,
          competency: typeof nf.competency === 'string' ? nf.competency : undefined,
        };
      });

    const semResp = await client.computeSemanticSimilarity({
      provider: dto.provider,
      model_name: modelName,
      model_version: modelVersion,
      preprocessing_version: EMBEDDING_PREPROCESSING_VERSION,
      normalization_method: normalizationMethod,
      distance_metric: distanceMetric,
      thresholds: {
        semantic_similarity_threshold: semThresh,
        review_required_threshold: revThresh,
      },
      records: vectorInputs,
    });

    // 4. Persist semantic similarity pairs idempotently (NEVER touching Stage 3 lexical rows)
    const { newlyPersistedIds, alreadyExistingCount } = await this.prisma.$transaction(async (tx) => {
      const insertedIds: string[] = [];
      let existingCnt = 0;

      for (const pair of semResp.pairs) {
        const rawA = recordByRecordId.get(pair.record_a_id);
        const rawB = recordByRecordId.get(pair.record_b_id);
        if (!rawA || !rawB || rawA.id === rawB.id) {
          continue;
        }
        if (rawA.track !== dto.track || rawB.track !== dto.track) {
          throw new ForbiddenException('Cross-track semantic similarity pair blocked.');
        }

        const [first, second] = rawA.id < rawB.id ? [rawA, rawB] : [rawB, rawA];
        const signalEnum =
          pair.signal_type === 'SEMANTIC_SIMILARITY'
            ? SimilaritySignalType.SEMANTIC_SIMILARITY
            : SimilaritySignalType.REVIEW_REQUIRED;

        const existing = await tx.authenticSimilarityPair.findUnique({
          where: {
            recordARefId_recordBRefId_signalType_algorithmVersion_preprocessingVersion: {
              recordARefId: first.id,
              recordBRefId: second.id,
              signalType: signalEnum,
              algorithmVersion: pair.algorithm_version,
              preprocessingVersion: pair.preprocessing_version,
            },
          },
          select: { id: true },
        });

        if (existing) {
          existingCnt += 1;
          continue;
        }

        const created = await tx.authenticSimilarityPair.create({
          data: {
            recordARefId: first.id,
            recordBRefId: second.id,
            recordAId: first.recordId,
            recordBId: second.recordId,
            datasetVersionId: dto.datasetVersionId ?? null,
            track: dto.track,
            signalType: signalEnum,
            comparisonMethod: pair.comparison_method,
            algorithmVersion: pair.algorithm_version,
            preprocessingVersion: pair.preprocessing_version,
            fingerprintVersion: `${pair.provider}:${pair.model_name}:${pair.model_version}`,
            similarityScore: pair.semantic_score,
            jaccardScore: 0,
            tfidfCosineScore: 0,
            contextDivergenceDetected:
              pair.context_divergence_detected || pair.intent_divergence_detected,
            evidenceJson: {
              provider: pair.provider,
              modelName: pair.model_name,
              modelVersion: pair.model_version,
              distanceMetric: pair.distance_metric,
              cacheKeyA: pair.cache_key_a ?? null,
              cacheKeyB: pair.cache_key_b ?? null,
              intentDivergenceDetected: pair.intent_divergence_detected,
              explanation: pair.explanation,
            } as Prisma.InputJsonValue,
            reviewStatus: QualityReviewStatus.PENDING_REVIEW,
          },
          select: { id: true },
        });
        insertedIds.push(created.id);
      }

      const cacheHitCount = records.length - missRecords.length;
      const cacheHitRatePct = Number(((cacheHitCount / records.length) * 100).toFixed(2));

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_SEMANTIC_SIMILARITY_EXECUTED',
          entityName: 'AuthenticSimilarityPair',
          entityId: dto.datasetVersionId ?? dto.track,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            track: dto.track,
            datasetVersionId: dto.datasetVersionId ?? null,
            provider: dto.provider,
            modelName,
            modelVersion,
            evaluatedRecords: records.length,
            cacheHitCount,
            cacheMissCount: missRecords.length,
            cacheHitRatePct,
            totalPiiRedactions,
            estimatedProviderCostUsd: estimatedCostUsd,
            semanticSimilarityCount: semResp.semantic_similarity_count,
            reviewRequiredCount: semResp.review_required_count,
            newlyPersistedCount: insertedIds.length,
            alreadyExistingCount: existingCnt,
          },
        },
      });

      return { newlyPersistedIds: insertedIds, alreadyExistingCount: existingCnt };
    });

    const cacheHitCount = records.length - missRecords.length;
    const cacheHitRatePct = Number(((cacheHitCount / records.length) * 100).toFixed(2));

    return {
      evaluatedRecords: records.length,
      provider: dto.provider,
      modelName,
      modelVersion,
      embeddingDimension: semResp.embedding_dimension,
      algorithmVersion: semResp.algorithm_version,
      preprocessingVersion: semResp.preprocessing_version,
      cacheHitCount,
      cacheMissCount: missRecords.length,
      cacheHitRatePct,
      totalPiiRedactions,
      estimatedProviderCostUsd: estimatedCostUsd,
      semanticSimilarityCount: semResp.semantic_similarity_count,
      reviewRequiredCount: semResp.review_required_count,
      newlyPersistedCount: newlyPersistedIds.length,
      alreadyExistingCount,
      newlyPersistedIds,
    };
  }

  /**
   * Track-scoped metadata-only summary of cached embeddings (NEVER returns raw vectors or source text).
   */
  async getEmbeddingCacheSummary(params: {
    track?: AuthenticTrack;
    actorRole: UserRole;
  }) {
    const { track, actorRole } = params;
    if (actorRole === UserRole.VIEWER) {
      throw new ForbiddenException('Role VIEWER cannot inspect embedding cache metadata.');
    }

    let effectiveTrack = track;
    if (actorRole === UserRole.ML_ENGINEER || actorRole === UserRole.ANNOTATOR) {
      if (effectiveTrack && effectiveTrack !== AuthenticTrack.TRACK_A_COMMERCIAL) {
        throw new ForbiddenException(`Role '${actorRole}' is restricted to TRACK_A_COMMERCIAL cache metadata.`);
      }
      effectiveTrack = AuthenticTrack.TRACK_A_COMMERCIAL;
    } else if (actorRole === UserRole.RESEARCHER) {
      if (effectiveTrack && effectiveTrack !== AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
        throw new ForbiddenException(`Role 'RESEARCHER' is restricted to TRACK_B_RESEARCH_ONLY cache metadata.`);
      }
      effectiveTrack = AuthenticTrack.TRACK_B_RESEARCH_ONLY;
    }

    const where: Prisma.AuthenticEmbeddingCacheWhereInput = effectiveTrack
      ? { track: effectiveTrack }
      : {};

    const total = await this.prisma.authenticEmbeddingCache.count({ where });
    const rows = await this.prisma.authenticEmbeddingCache.findMany({
      where,
      take: 200,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        recordId: true,
        datasetVersionId: true,
        track: true,
        provider: true,
        modelName: true,
        modelVersion: true,
        embeddingDimension: true,
        embeddingHash: true,
        inputContentHash: true,
        preprocessingVersion: true,
        normalizationMethod: true,
        distanceMetric: true,
        cacheKey: true,
        createdAt: true,
        // Explicitly EXCLUDED: embeddingVectorJson
      },
    });

    return { total, entries: rows };
  }

  /**
   * Executes separate Stage 4 Intent & Competency Analysis grounded in existing DataHub taxonomy.
   * - Always stores derived rows with isAuthenticSource = false.
   * - Preserves verbatim sourceCompetencyIds from authentic normalizedFields.
   * - Never mutates authentic_dataset_records or frozen dataset versions.
   */
  async analyzeIntentAndCompetency(params: {
    dto: RunIntentCompetencyAnalysisDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { dto, actorId, actorRole, ipAddress } = params;
    this.assertExecutionPermission(actorRole, dto.track);
    await this.assertVersionMutableAndSameTrack(dto.datasetVersionId, dto.track);

    const records = await this.prisma.authenticDatasetRecord.findMany({
      where: {
        track: dto.track,
        ...(dto.recordIds && dto.recordIds.length > 0 ? { recordId: { in: dto.recordIds } } : {}),
      },
      orderBy: { createdAt: 'asc' },
      take: dto.limit ?? 200,
      select: {
        id: true,
        recordId: true,
        recordType: true,
        track: true,
        domainScope: true,
        originalLanguage: true,
        originalTitle: true,
        originalText: true,
        normalizedFields: true,
      },
    });

    if (records.length === 0) {
      return {
        evaluatedRecords: 0,
        newlyPersistedAnalyses: 0,
        alreadyExistingAnalyses: 0,
        newlyPersistedIntentPairs: 0,
        uncertainOrAmbiguousCount: 0,
        intentDistribution: {},
      };
    }

    // Ground competency matching strictly in existing DataHub taxonomy (`skills` table)
    const taxonomySkills = await this.prisma.skill.findMany({
      where: { deletedAt: null },
      take: 300,
      select: {
        id: true,
        name: true,
        nameTh: true,
        category: { select: { name: true } },
      },
    });

    const recordByRecordId = new Map(records.map((r) => [r.recordId, r]));
    const client = this.getFastApiClient();
    const analysisResp = await client.analyzeIntentCompetency({
      records: records.map((r) => {
        const nf =
          r.normalizedFields && typeof r.normalizedFields === 'object' && !Array.isArray(r.normalizedFields)
            ? (r.normalizedFields as Record<string, unknown>)
            : {};
        const srcCompIds: string[] = [];
        if (Array.isArray(nf.source_competency_ids)) {
          for (const x of nf.source_competency_ids) {
            if (typeof x === 'string' && x.trim()) srcCompIds.push(x.trim());
          }
        }
        if (typeof nf.competency_id === 'string' && nf.competency_id.trim()) {
          srcCompIds.push(nf.competency_id.trim());
        }
        return {
          record_id: r.recordId,
          text: r.originalTitle ? `${r.originalTitle}\n${r.originalText}` : r.originalText,
          language: r.originalLanguage,
          domain_scope: r.domainScope,
          record_type: r.recordType,
          source_competency_ids: srcCompIds,
        };
      }),
      taxonomy_competencies: taxonomySkills.map((s) => ({
        competency_id: s.id,
        name: s.name,
        name_th: s.nameTh,
        category: s.category?.name ?? null,
        keywords: [],
      })),
      compute_pairwise_intent_similarity: dto.persistIntentSimilarityPairs !== false,
      min_intent_pair_score: dto.minIntentPairScore ?? 0.70,
    });

    const persisted = await this.prisma.$transaction(async (tx) => {
      let newAnalyses = 0;
      let existingAnalyses = 0;
      let newIntentPairs = 0;

      for (const recRes of analysisResp.records) {
        const parent = recordByRecordId.get(recRes.record_id);
        if (!parent) continue;

        const existing = await tx.authenticRecordIntentCompetency.findUnique({
          where: {
            recordRefId_algorithmVersion_preprocessingVersion: {
              recordRefId: parent.id,
              algorithmVersion: analysisResp.algorithm_version,
              preprocessingVersion: analysisResp.preprocessing_version,
            },
          },
          select: { id: true },
        });
        if (existing) {
          existingAnalyses += 1;
          continue;
        }

        await tx.authenticRecordIntentCompetency.create({
          data: {
            recordRefId: parent.id,
            recordId: parent.recordId,
            datasetVersionId: dto.datasetVersionId ?? null,
            track: dto.track,
            isAuthenticSource: false,
            primaryIntent: recRes.primary_intent,
            secondaryIntentsJson: recRes.secondary_intents as Prisma.InputJsonValue,
            intentConfidence: recRes.intent_confidence,
            isUncertainOrAmbiguous: recRes.is_uncertain_or_ambiguous,
            sourceCompetencyIdsJson: recRes.source_competency_ids as Prisma.InputJsonValue,
            matchedCompetenciesJson: recRes.matched_competencies as Prisma.InputJsonValue,
            algorithmVersion: analysisResp.algorithm_version,
            preprocessingVersion: analysisResp.preprocessing_version,
            evidenceJson: {
              intentEvidenceCues: recRes.intent_evidence_cues,
              explanation: recRes.explanation,
              isDerivedClassification: true,
            } as Prisma.InputJsonValue,
            reviewStatus: QualityReviewStatus.PENDING_REVIEW,
          },
        });
        newAnalyses += 1;
      }

      if (dto.persistIntentSimilarityPairs !== false) {
        for (const ip of analysisResp.intent_pairs) {
          const rawA = recordByRecordId.get(ip.record_a_id);
          const rawB = recordByRecordId.get(ip.record_b_id);
          if (!rawA || !rawB || rawA.id === rawB.id) continue;
          const [first, second] = rawA.id < rawB.id ? [rawA, rawB] : [rawB, rawA];

          const existingPair = await tx.authenticSimilarityPair.findUnique({
            where: {
              recordARefId_recordBRefId_signalType_algorithmVersion_preprocessingVersion: {
                recordARefId: first.id,
                recordBRefId: second.id,
                signalType: SimilaritySignalType.INTENT_SIMILARITY,
                algorithmVersion: analysisResp.algorithm_version,
                preprocessingVersion: analysisResp.preprocessing_version,
              },
            },
            select: { id: true },
          });
          if (existingPair) continue;

          await tx.authenticSimilarityPair.create({
            data: {
              recordARefId: first.id,
              recordBRefId: second.id,
              recordAId: first.recordId,
              recordBId: second.recordId,
              datasetVersionId: dto.datasetVersionId ?? null,
              track: dto.track,
              signalType: SimilaritySignalType.INTENT_SIMILARITY,
              comparisonMethod: 'INTENT_COMPETENCY_ANALYSIS',
              algorithmVersion: analysisResp.algorithm_version,
              preprocessingVersion: analysisResp.preprocessing_version,
              fingerprintVersion: 'intent-derived-1.0.0',
              similarityScore: ip.intent_similarity_score,
              jaccardScore: ip.competency_overlap_score,
              tfidfCosineScore: 0,
              contextDivergenceDetected: !ip.same_competency,
              evidenceJson: {
                primaryIntentA: ip.primary_intent_a,
                primaryIntentB: ip.primary_intent_b,
                competencyOverlapScore: ip.competency_overlap_score,
                sameIntent: ip.same_intent,
                sameCompetency: ip.same_competency,
                relationshipLabel: ip.relationship_label,
                explanation: ip.explanation,
              } as Prisma.InputJsonValue,
              reviewStatus: QualityReviewStatus.PENDING_REVIEW,
            },
          });
          newIntentPairs += 1;
        }
      }

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_INTENT_COMPETENCY_ANALYZED',
          entityName: 'AuthenticRecordIntentCompetency',
          entityId: dto.datasetVersionId ?? dto.track,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            track: dto.track,
            datasetVersionId: dto.datasetVersionId ?? null,
            evaluatedRecords: records.length,
            newlyPersistedAnalyses: newAnalyses,
            alreadyExistingAnalyses: existingAnalyses,
            newlyPersistedIntentPairs: newIntentPairs,
            uncertainOrAmbiguousCount: analysisResp.uncertain_or_ambiguous_count,
            algorithmVersion: analysisResp.algorithm_version,
            isAuthenticSource: false,
          },
        },
      });

      return { newAnalyses, existingAnalyses, newIntentPairs };
    });

    return {
      evaluatedRecords: records.length,
      algorithmVersion: analysisResp.algorithm_version,
      preprocessingVersion: analysisResp.preprocessing_version,
      newlyPersistedAnalyses: persisted.newAnalyses,
      alreadyExistingAnalyses: persisted.existingAnalyses,
      newlyPersistedIntentPairs: persisted.newIntentPairs,
      uncertainOrAmbiguousCount: analysisResp.uncertain_or_ambiguous_count,
      intentDistribution: analysisResp.intent_distribution,
      isAuthenticSource: false,
    };
  }

  /**
   * Lists derived intent/competency classifications scoped by RBAC & Track A/B isolation.
   */
  async listIntentCompetencies(params: {
    query: ListIntentCompetenciesQueryDto;
    actorId: string;
    actorRole: UserRole;
  }) {
    const { query, actorId, actorRole } = params;
    if (actorRole === UserRole.VIEWER) {
      throw new ForbiddenException('Role VIEWER cannot inspect record-level intent/competency analyses.');
    }

    let effectiveTrack = query.track;
    if (actorRole === UserRole.ML_ENGINEER || actorRole === UserRole.ANNOTATOR) {
      if (effectiveTrack && effectiveTrack !== AuthenticTrack.TRACK_A_COMMERCIAL) {
        throw new ForbiddenException(`Role '${actorRole}' is restricted to TRACK_A_COMMERCIAL.`);
      }
      effectiveTrack = AuthenticTrack.TRACK_A_COMMERCIAL;
    } else if (actorRole === UserRole.RESEARCHER) {
      if (effectiveTrack && effectiveTrack !== AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
        throw new ForbiddenException(`Role 'RESEARCHER' is restricted to TRACK_B_RESEARCH_ONLY.`);
      }
      effectiveTrack = AuthenticTrack.TRACK_B_RESEARCH_ONLY;
    }

    const where: Prisma.AuthenticRecordIntentCompetencyWhereInput = {
      ...(effectiveTrack ? { track: effectiveTrack } : {}),
      ...(query.primaryIntent ? { primaryIntent: query.primaryIntent } : {}),
      ...(query.reviewStatus ? { reviewStatus: query.reviewStatus } : {}),
      ...(query.datasetVersionId ? { datasetVersionId: query.datasetVersionId } : {}),
      ...(actorRole === UserRole.ANNOTATOR
        ? { record: { assignedAnnotatorId: actorId } }
        : {}),
    };

    const limit = query.limit ?? 50;
    const offset = query.offset ?? 0;

    const [total, items] = await Promise.all([
      this.prisma.authenticRecordIntentCompetency.count({ where }),
      this.prisma.authenticRecordIntentCompetency.findMany({
        where,
        orderBy: { analyzedAt: 'desc' },
        take: limit,
        skip: offset,
      }),
    ]);

    return { total, limit, offset, items };
  }

  /**
   * Human review decision on a derived intent/competency classification.
   */
  async reviewIntentCompetency(params: {
    analysisId: string;
    dto: ReviewIntentCompetencyDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { analysisId, dto, actorId, actorRole, ipAddress } = params;
    this.rbac.assertPermission(actorRole, AuthenticAction.REVIEW_RECORD_QA);

    if (dto.reviewStatus === QualityReviewStatus.OVERRIDDEN && actorRole !== UserRole.ADMIN) {
      throw new ForbiddenException('Only ADMIN can set OVERRIDDEN on derived intent/competency classifications.');
    }

    const existing = await this.prisma.authenticRecordIntentCompetency.findUnique({
      where: { id: analysisId },
      include: {
        record: { select: { recordId: true, assignedAnnotatorId: true } },
        datasetVersion: { select: { versionTag: true, isFrozen: true, status: true } },
      },
    });

    if (!existing) {
      throw new NotFoundException(`AuthenticRecordIntentCompetency '${analysisId}' not found.`);
    }

    if (
      existing.datasetVersion &&
      (existing.datasetVersion.isFrozen ||
        existing.datasetVersion.status === 'FROZEN' ||
        existing.datasetVersion.status === 'SUPERSEDED' ||
        existing.datasetVersion.status === 'REVOKED')
    ) {
      throw new ConflictException(
        `Cannot mutate intent/competency analysis bound to frozen version '${existing.datasetVersion.versionTag}'.`,
      );
    }

    if (actorRole === UserRole.ANNOTATOR) {
      if (existing.track !== AuthenticTrack.TRACK_A_COMMERCIAL) {
        throw new ForbiddenException('ANNOTATOR cannot review Track B derived classifications.');
      }
      if (existing.record.assignedAnnotatorId !== actorId) {
        throw new ForbiddenException(`ANNOTATOR '${actorId}' is not assigned to record '${existing.record.recordId}'.`);
      }
    }

    const previousReviewStatus = existing.reviewStatus;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.authenticRecordIntentCompetency.update({
        where: { id: analysisId },
        data: {
          reviewStatus: dto.reviewStatus,
          reviewedById: actorId,
          reviewNotes: dto.reviewNotes.trim(),
          reviewedAt: new Date(),
        },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_INTENT_COMPETENCY_REVIEWED',
          entityName: 'AuthenticRecordIntentCompetency',
          entityId: analysisId,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            recordId: existing.recordId,
            track: existing.track,
            isAuthenticSource: false,
            primaryIntent: existing.primaryIntent,
            previousReviewStatus,
            newReviewStatus: dto.reviewStatus,
            reviewNotes: dto.reviewNotes.trim(),
          },
        },
      });

      return updated;
    });
  }
}
