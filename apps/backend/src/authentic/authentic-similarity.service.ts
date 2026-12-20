import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AuthenticTrack,
  Prisma,
  QualityReviewStatus,
  SimilaritySignalType,
  UserRole,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';
import {
  ListSimilarityPairsQueryDto,
  ReviewSimilarityPairDto,
  RunSimilarityDetectionDto,
} from './dto/authentic-quality.dto';

export interface FastApiSimilarityClient {
  detectSimilarity(payload: {
    records: Array<{
      record_id: string;
      text: string;
      language?: string;
      record_type?: string;
      domain_scope?: string;
      competency?: string;
    }>;
    thresholds: {
      lexical_similarity_threshold: number;
      review_required_threshold: number;
      min_canonical_chars: number;
    };
    lsh_config: {
      num_perm: number;
      bands: number;
      rows_per_band: number;
      seed: number;
    };
  }): Promise<{
    algorithm_version: string;
    preprocessing_version: string;
    fingerprint_version: string;
    exact_duplicate_count: number;
    lexical_similarity_count: number;
    review_required_count: number;
    blocking_stats: {
      total_records: number;
      valid_records: number;
      skipped_empty_or_malformed: number;
      naive_pairwise_comparisons: number;
      lsh_candidate_pairs: number;
      evaluated_pairs: number;
      pruning_ratio_pct: number;
      elapsed_ms: number;
    };
    skipped_records: Array<{ record_id: string; reason_code: string }>;
    pairs: Array<{
      record_a_id: string;
      record_b_id: string;
      signal_type: SimilaritySignalType;
      comparison_method: string;
      algorithm_version: string;
      preprocessing_version: string;
      fingerprint_version: string;
      similarity_score: number;
      jaccard_score: number;
      tfidf_cosine_score: number;
      context_divergence_detected: boolean;
      shared_feature_samples: string[];
      explanation: string;
    }>;
    detected_at_utc: string;
    metadata: Record<string, unknown>;
  }>;
}

@Injectable()
export class AuthenticSimilarityService {
  private getInternalServiceKey(): string {
    const key = this.config.get<string>('INTERNAL_SERVICE_KEY', '');
    if (!key?.trim()) throw new Error('INTERNAL_SERVICE_KEY must be configured');
    return key;
  }

  private fastApiClientOverride: FastApiSimilarityClient | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly rbac: AuthenticRbacPolicyService,
  ) {}

  setFastApiClientForTesting(client: FastApiSimilarityClient | null): void {
    this.fastApiClientOverride = client;
  }

  private getFastApiClient(): FastApiSimilarityClient {
    if (this.fastApiClientOverride) {
      return this.fastApiClientOverride;
    }

    const aiUrl = this.config.get<string>('AI_SERVICE_URL', 'http://localhost:8000');
    const internalKey = this.getInternalServiceKey();

    return {
      async detectSimilarity(payload) {
        const res = await fetch(`${aiUrl}/internal/v1/quality/detect-similarity`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-service-key': internalKey,
          },
          body: JSON.stringify(payload),
        });
        const text = await res.text();
        if (!res.ok) {
          throw new Error(`FastAPI /internal/v1/quality/detect-similarity HTTP ${res.status}: ${text}`);
        }
        return JSON.parse(text);
      },
    };
  }

  private assertDetectionPermission(actorRole: UserRole, track: AuthenticTrack): void {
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
      `Role '${actorRole}' is not permitted to execute similarity detection on track '${track}'.`,
    );
  }

  /**
   * Executes Track-isolated Stage 3 Exact & Lexical Duplicate Detection with MinHash LSH.
   * - Idempotent repeated execution: existing pairs with matching unique key are preserved
   *   (including any human review status/notes) and NOT duplicated.
   * - Never deletes, merges, or modifies authentic_dataset_records.
   * - Blocks attaching new similarity assessments to FROZEN / SUPERSEDED / REVOKED versions.
   */
  async detectAuthenticSimilarity(params: {
    dto: RunSimilarityDetectionDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { dto, actorId, actorRole, ipAddress } = params;
    this.assertDetectionPermission(actorRole, dto.track);

    const numPerm = dto.numPerm ?? 128;
    const bands = dto.bands ?? 16;
    const rowsPerBand = dto.rowsPerBand ?? 8;
    if (bands * rowsPerBand !== numPerm) {
      throw new BadRequestException(
        `Invalid MinHash LSH geometry: bands (${bands}) * rowsPerBand (${rowsPerBand}) must equal numPerm (${numPerm}).`,
      );
    }

    const lexicalThreshold = dto.lexicalSimilarityThreshold ?? 0.72;
    const reviewThreshold = dto.reviewRequiredThreshold ?? 0.55;
    if (reviewThreshold > lexicalThreshold) {
      throw new BadRequestException(
        'reviewRequiredThreshold must be <= lexicalSimilarityThreshold.',
      );
    }

    if (dto.datasetVersionId) {
      const version = await this.prisma.authenticDatasetVersion.findUnique({
        where: { id: dto.datasetVersionId },
        select: { id: true, versionTag: true, track: true, isFrozen: true, status: true },
      });
      if (!version) {
        throw new NotFoundException(`AuthenticDatasetVersion '${dto.datasetVersionId}' not found.`);
      }
      if (version.track !== dto.track) {
        throw new ForbiddenException(
          `Track mismatch: DatasetVersion '${version.versionTag}' belongs to '${version.track}', not '${dto.track}'.`,
        );
      }
      if (
        version.isFrozen ||
        version.status === 'FROZEN' ||
        version.status === 'SUPERSEDED' ||
        version.status === 'REVOKED'
      ) {
        throw new ConflictException(
          `DatasetVersion '${version.versionTag}' is already frozen/finalized (${version.status}). Historical quality evidence cannot be altered.`,
        );
      }
    }

    // Strictly query records within dto.track only (zero cross-track exposure)
    const records = await this.prisma.authenticDatasetRecord.findMany({
      where: {
        track: dto.track,
        ...(dto.recordIds && dto.recordIds.length > 0 ? { recordId: { in: dto.recordIds } } : {}),
      },
      orderBy: { createdAt: 'asc' },
      take: dto.limit ?? 500,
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

    if (records.length < 2) {
      return {
        evaluatedRecords: records.length,
        newlyPersistedCount: 0,
        alreadyExistingCount: 0,
        exactDuplicateCount: 0,
        lexicalSimilarityCount: 0,
        reviewRequiredCount: 0,
        blockingStats: null,
        semanticSimilarityAvailable: false,
      };
    }

    const recordByRecordId = new Map(records.map((r) => [r.recordId, r]));

    const client = this.getFastApiClient();
    const response = await client.detectSimilarity({
      records: records.map((r) => {
        const nf =
          r.normalizedFields && typeof r.normalizedFields === 'object' && !Array.isArray(r.normalizedFields)
            ? (r.normalizedFields as Record<string, unknown>)
            : {};
        const comp = typeof nf.competency === 'string' ? nf.competency : undefined;
        return {
          record_id: r.recordId,
          text: r.originalTitle ? `${r.originalTitle}\n${r.originalText}` : r.originalText,
          language: r.originalLanguage,
          record_type: r.recordType,
          domain_scope: r.domainScope,
          competency: comp,
        };
      }),
      thresholds: {
        lexical_similarity_threshold: lexicalThreshold,
        review_required_threshold: reviewThreshold,
        min_canonical_chars: 8,
      },
      lsh_config: {
        num_perm: numPerm,
        bands,
        rows_per_band: rowsPerBand,
        seed: dto.seed ?? 20260301,
      },
    });

    const { newlyPersistedIds, alreadyExistingCount } = await this.prisma.$transaction(async (tx) => {
      const insertedIds: string[] = [];
      let existingCnt = 0;

      for (const pair of response.pairs) {
        const rawA = recordByRecordId.get(pair.record_a_id);
        const rawB = recordByRecordId.get(pair.record_b_id);
        if (!rawA || !rawB || rawA.id === rawB.id) {
          continue;
        }
        // Double-check strict track parity
        if (rawA.track !== dto.track || rawB.track !== dto.track) {
          throw new ForbiddenException('Cross-track similarity pair detected and blocked.');
        }

        // Enforce canonical ordering recordARefId < recordBRefId matching DB CHECK constraint
        const [first, second] = rawA.id < rawB.id ? [rawA, rawB] : [rawB, rawA];

        const existing = await tx.authenticSimilarityPair.findUnique({
          where: {
            recordARefId_recordBRefId_signalType_algorithmVersion_preprocessingVersion: {
              recordARefId: first.id,
              recordBRefId: second.id,
              signalType: pair.signal_type,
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
            signalType: pair.signal_type,
            comparisonMethod: pair.comparison_method,
            algorithmVersion: pair.algorithm_version,
            preprocessingVersion: pair.preprocessing_version,
            fingerprintVersion: pair.fingerprint_version,
            similarityScore: pair.similarity_score,
            jaccardScore: pair.jaccard_score,
            tfidfCosineScore: pair.tfidf_cosine_score,
            contextDivergenceDetected: pair.context_divergence_detected,
            evidenceJson: {
              sharedFeatureSamples: pair.shared_feature_samples,
              explanation: pair.explanation,
              semanticSimilarityAvailable: false,
            } as Prisma.InputJsonValue,
            reviewStatus: QualityReviewStatus.PENDING_REVIEW,
          },
          select: { id: true },
        });
        insertedIds.push(created.id);
      }

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_SIMILARITY_DETECTION_EXECUTED',
          entityName: 'AuthenticSimilarityPair',
          entityId: dto.datasetVersionId ?? dto.track,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            track: dto.track,
            datasetVersionId: dto.datasetVersionId ?? null,
            evaluatedRecords: records.length,
            exactDuplicateCount: response.exact_duplicate_count,
            lexicalSimilarityCount: response.lexical_similarity_count,
            reviewRequiredCount: response.review_required_count,
            newlyPersistedCount: insertedIds.length,
            alreadyExistingCount: existingCnt,
            algorithmVersion: response.algorithm_version,
            preprocessingVersion: response.preprocessing_version,
            fingerprintVersion: response.fingerprint_version,
            lshCandidatePairs: response.blocking_stats.lsh_candidate_pairs,
            naivePairwiseComparisons: response.blocking_stats.naive_pairwise_comparisons,
            semanticSimilarityAvailable: false,
          },
        },
      });

      return { newlyPersistedIds: insertedIds, alreadyExistingCount: existingCnt };
    });

    return {
      evaluatedRecords: records.length,
      algorithmVersion: response.algorithm_version,
      preprocessingVersion: response.preprocessing_version,
      fingerprintVersion: response.fingerprint_version,
      exactDuplicateCount: response.exact_duplicate_count,
      lexicalSimilarityCount: response.lexical_similarity_count,
      reviewRequiredCount: response.review_required_count,
      newlyPersistedCount: newlyPersistedIds.length,
      alreadyExistingCount,
      newlyPersistedIds,
      blockingStats: response.blocking_stats,
      skippedRecords: response.skipped_records,
      semanticSimilarityAvailable: false,
    };
  }

  /**
   * Lists detected similarity pairs strictly scoped by DataHub RBAC and Track A/B isolation.
   */
  async listSimilarityPairs(params: {
    query: ListSimilarityPairsQueryDto;
    actorId: string;
    actorRole: UserRole;
  }) {
    const { query, actorId, actorRole } = params;

    if (actorRole === UserRole.VIEWER) {
      throw new ForbiddenException('Role VIEWER is not permitted to inspect similarity pairs.');
    }

    let effectiveTrack = query.track;
    if (actorRole === UserRole.ML_ENGINEER || actorRole === UserRole.ANNOTATOR) {
      if (effectiveTrack && effectiveTrack !== AuthenticTrack.TRACK_A_COMMERCIAL) {
        throw new ForbiddenException(
          `Role '${actorRole}' is restricted to TRACK_A_COMMERCIAL similarity pairs.`,
        );
      }
      effectiveTrack = AuthenticTrack.TRACK_A_COMMERCIAL;
    } else if (actorRole === UserRole.RESEARCHER) {
      if (effectiveTrack && effectiveTrack !== AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
        throw new ForbiddenException(
          `Role 'RESEARCHER' is restricted to TRACK_B_RESEARCH_ONLY similarity pairs.`,
        );
      }
      effectiveTrack = AuthenticTrack.TRACK_B_RESEARCH_ONLY;
    }

    const where: Prisma.AuthenticSimilarityPairWhereInput = {
      ...(effectiveTrack ? { track: effectiveTrack } : {}),
      ...(query.signalType ? { signalType: query.signalType } : {}),
      ...(query.reviewStatus ? { reviewStatus: query.reviewStatus } : {}),
      ...(query.datasetVersionId ? { datasetVersionId: query.datasetVersionId } : {}),
      ...(actorRole === UserRole.ANNOTATOR
        ? {
            OR: [
              { recordA: { assignedAnnotatorId: actorId } },
              { recordB: { assignedAnnotatorId: actorId } },
            ],
          }
        : {}),
    };

    const limit = query.limit ?? 50;
    const offset = query.offset ?? 0;

    const [total, items] = await Promise.all([
      this.prisma.authenticSimilarityPair.count({ where }),
      this.prisma.authenticSimilarityPair.findMany({
        where,
        orderBy: [{ similarityScore: 'desc' }, { detectedAt: 'desc' }],
        take: limit,
        skip: offset,
        include: {
          recordA: {
            select: {
              id: true,
              recordId: true,
              recordType: true,
              domainScope: true,
              originalLanguage: true,
              originalTitle: true,
            },
          },
          recordB: {
            select: {
              id: true,
              recordId: true,
              recordType: true,
              domainScope: true,
              originalLanguage: true,
              originalTitle: true,
            },
          },
        },
      }),
    ]);

    return { total, limit, offset, items };
  }

  /**
   * Records a human review decision on a detected similarity pair.
   * - Never automatically deletes, merges, or mutates authentic_dataset_records.
   * - OVERRIDDEN requires ADMIN role.
   * - ANNOTATOR restricted to Track A pairs involving an assigned record.
   * - Blocks updates on pairs bound to frozen dataset versions.
   */
  async reviewSimilarityPair(params: {
    pairId: string;
    dto: ReviewSimilarityPairDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { pairId, dto, actorId, actorRole, ipAddress } = params;
    this.rbac.assertPermission(actorRole, AuthenticAction.REVIEW_RECORD_QA);

    if (dto.reviewStatus === QualityReviewStatus.OVERRIDDEN && actorRole !== UserRole.ADMIN) {
      throw new ForbiddenException(
        'Only ADMIN can set QualityReviewStatus.OVERRIDDEN on a similarity pair.',
      );
    }

    const existing = await this.prisma.authenticSimilarityPair.findUnique({
      where: { id: pairId },
      include: {
        recordA: { select: { recordId: true, assignedAnnotatorId: true } },
        recordB: { select: { recordId: true, assignedAnnotatorId: true } },
        datasetVersion: { select: { id: true, versionTag: true, isFrozen: true, status: true } },
      },
    });

    if (!existing) {
      throw new NotFoundException(`AuthenticSimilarityPair '${pairId}' not found.`);
    }

    if (
      existing.datasetVersion &&
      (existing.datasetVersion.isFrozen ||
        existing.datasetVersion.status === 'FROZEN' ||
        existing.datasetVersion.status === 'SUPERSEDED' ||
        existing.datasetVersion.status === 'REVOKED')
    ) {
      throw new ConflictException(
        `Cannot modify similarity pair bound to frozen dataset version '${existing.datasetVersion.versionTag}'.`,
      );
    }

    if (actorRole === UserRole.ANNOTATOR) {
      if (existing.track !== AuthenticTrack.TRACK_A_COMMERCIAL) {
        throw new ForbiddenException('ANNOTATOR cannot review Track B Research-Only similarity pairs.');
      }
      const isAssigned =
        existing.recordA.assignedAnnotatorId === actorId ||
        existing.recordB.assignedAnnotatorId === actorId;
      if (!isAssigned) {
        throw new ForbiddenException(
          `ANNOTATOR '${actorId}' is not assigned to either record in pair '${pairId}'.`,
        );
      }
    }

    const previousReviewStatus = existing.reviewStatus;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.authenticSimilarityPair.update({
        where: { id: pairId },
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
          action: 'AUTHENTIC_SIMILARITY_PAIR_REVIEWED',
          entityName: 'AuthenticSimilarityPair',
          entityId: pairId,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            recordAId: existing.recordAId,
            recordBId: existing.recordBId,
            track: existing.track,
            signalType: existing.signalType,
            similarityScore: existing.similarityScore,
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
