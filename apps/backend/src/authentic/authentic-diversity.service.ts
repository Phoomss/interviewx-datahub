import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AuthenticTrack,
  DiversityAssessmentStatus,
  DiversityDimension,
  DiversityFindingSeverity,
  DiversityFindingType,
  Prisma,
  QualityReviewStatus,
  UserRole,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';
import {
  ListDiversityAssessmentsQueryDto,
  ListDiversityFindingsQueryDto,
  ReviewDiversityFindingDto,
  RunDiversityAssessmentDto,
} from './dto/authentic-quality.dto';

export interface FastApiDiversityClient {
  analyzeDiversity(payload: Record<string, unknown>): Promise<{
    algorithm_version: string;
    config_version: string;
    track: string;
    dataset_version_id?: string | null;
    assessment_status: DiversityAssessmentStatus;
    total_records_evaluated: number;
    reproducibility_hash: string;
    elapsed_ms: number;
    assessed_at_utc: string;
    dimensions: Array<Record<string, unknown>>;
    findings: Array<{
      finding_code: string;
      dimension: DiversityDimension;
      finding_type: DiversityFindingType;
      severity: DiversityFindingSeverity;
      affected_record_count: number;
      relevant_taxonomy_ids: string[];
      evidence_references: Record<string, unknown>;
      depends_on_unverified_stage4: boolean;
      recommendation_authentic_only: string;
      algorithm_version: string;
    }>;
    metadata: Record<string, unknown>;
  }>;
}

@Injectable()
export class AuthenticDiversityService {
  private getInternalServiceKey(): string {
    const key = this.config.get<string>('INTERNAL_SERVICE_KEY', '');
    if (!key?.trim()) throw new Error('INTERNAL_SERVICE_KEY must be configured');
    return key;
  }

  private fastApiClientOverride: FastApiDiversityClient | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly rbac: AuthenticRbacPolicyService,
  ) {}

  setFastApiClientForTesting(client: FastApiDiversityClient | null): void {
    this.fastApiClientOverride = client;
  }

  private getFastApiClient(): FastApiDiversityClient {
    if (this.fastApiClientOverride) {
      return this.fastApiClientOverride;
    }

    const aiUrl = this.config.get<string>('AI_SERVICE_URL', 'http://localhost:8000');
    const internalKey = this.getInternalServiceKey();

    return {
      async analyzeDiversity(payload) {
        const res = await fetch(`${aiUrl}/internal/v1/quality/analyze-diversity`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-service-key': internalKey,
          },
          body: JSON.stringify(payload),
        });
        const text = await res.text();
        if (!res.ok) {
          throw new Error(`FastAPI /internal/v1/quality/analyze-diversity HTTP ${res.status}: ${text}`);
        }
        return JSON.parse(text);
      },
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
      `Role '${actorRole}' is not permitted to execute diversity analysis on track '${track}'.`,
    );
  }

  private resolveReadableTrack(actorRole: UserRole, requested?: AuthenticTrack): AuthenticTrack | undefined {
    if (actorRole === UserRole.VIEWER) {
      throw new ForbiddenException('Role VIEWER is not permitted to inspect detailed diversity assessments.');
    }
    if (actorRole === UserRole.ADMIN || actorRole === UserRole.AUDITOR) {
      return requested;
    }
    if (actorRole === UserRole.ML_ENGINEER || actorRole === UserRole.ANNOTATOR) {
      if (requested && requested !== AuthenticTrack.TRACK_A_COMMERCIAL) {
        throw new ForbiddenException(`Role '${actorRole}' is restricted to TRACK_A_COMMERCIAL.`);
      }
      return AuthenticTrack.TRACK_A_COMMERCIAL;
    }
    if (actorRole === UserRole.RESEARCHER) {
      if (requested && requested !== AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
        throw new ForbiddenException(`Role 'RESEARCHER' is restricted to TRACK_B_RESEARCH_ONLY.`);
      }
      return AuthenticTrack.TRACK_B_RESEARCH_ONLY;
    }
    throw new ForbiddenException(`Role '${actorRole}' is not authorized.`);
  }

  /**
   * Executes Track-isolated 8-Dimension Dataset Diversity Analysis strictly over authentic_dataset_records.
   * - NEVER queries or includes synthetic dataset_records.
   * - NEVER aggregates across Track A and Track B.
   * - Blocks attaching new assessments to FROZEN / SUPERSEDED / REVOKED dataset versions.
   * - Never auto-approves findings depending on unverified Stage 4 classifications.
   */
  async runDiversityAssessment(params: {
    dto: RunDiversityAssessmentDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { dto, actorId, actorRole, ipAddress } = params;
    this.assertExecutionPermission(actorRole, dto.track);

    if (dto.datasetId) {
      const ds = await this.prisma.authenticDataset.findUnique({
        where: { id: dto.datasetId },
        select: { id: true, slug: true, track: true },
      });
      if (!ds) {
        throw new NotFoundException(`AuthenticDataset '${dto.datasetId}' not found.`);
      }
      if (ds.track !== dto.track) {
        throw new ForbiddenException(
          `Track mismatch: AuthenticDataset '${ds.slug}' belongs to '${ds.track}', not '${dto.track}'.`,
        );
      }
    }

    if (dto.datasetVersionId) {
      const ver = await this.prisma.authenticDatasetVersion.findUnique({
        where: { id: dto.datasetVersionId },
        select: { id: true, versionTag: true, track: true, isFrozen: true, status: true },
      });
      if (!ver) {
        throw new NotFoundException(`AuthenticDatasetVersion '${dto.datasetVersionId}' not found.`);
      }
      if (ver.track !== dto.track) {
        throw new ForbiddenException(
          `Track mismatch: DatasetVersion '${ver.versionTag}' belongs to '${ver.track}', not '${dto.track}'.`,
        );
      }
      if (
        ver.isFrozen ||
        ver.status === 'FROZEN' ||
        ver.status === 'SUPERSEDED' ||
        ver.status === 'REVOKED'
      ) {
        throw new ConflictException(
          `DatasetVersion '${ver.versionTag}' is frozen/finalized (${ver.status}). Historical quality evidence cannot be altered.`,
        );
      }
    }

    // Strictly query ONLY authentic_dataset_records within dto.track (NEVER synthetic dataset_records)
    const records = await this.prisma.authenticDatasetRecord.findMany({
      where: { track: dto.track },
      orderBy: { createdAt: 'asc' },
      take: dto.limit ?? 2000,
      select: {
        id: true,
        recordId: true,
        recordType: true,
        track: true,
        domainScope: true,
        originalLanguage: true,
        originalText: true,
        normalizedFields: true,
        source: {
          select: {
            sourceId: true,
            sourceName: true,
            license: true,
          },
        },
      },
    });

    const recordRefIds = records.map((r) => r.id);

    // Fetch Track-isolated Stage 3/4 similarity pairs & Stage 4 intent/competency classifications + DataHub Skill taxonomy
    const [similarityPairs, intentRows, taxonomySkills] = await Promise.all([
      recordRefIds.length > 0
        ? this.prisma.authenticSimilarityPair.findMany({
            where: {
              track: dto.track,
              recordARefId: { in: recordRefIds },
              recordBRefId: { in: recordRefIds },
            },
            select: {
              recordAId: true,
              recordBId: true,
              signalType: true,
              similarityScore: true,
            },
          })
        : Promise.resolve([]),
      recordRefIds.length > 0
        ? this.prisma.authenticRecordIntentCompetency.findMany({
            where: {
              track: dto.track,
              recordRefId: { in: recordRefIds },
            },
            orderBy: { analyzedAt: 'desc' },
            select: {
              recordId: true,
              primaryIntent: true,
              isUncertainOrAmbiguous: true,
              reviewStatus: true,
              matchedCompetenciesJson: true,
            },
          })
        : Promise.resolve([]),
      this.prisma.skill.findMany({
        where: { deletedAt: null },
        take: 300,
        select: { id: true },
      }),
    ]);

    const intentByRecordId = new Map<
      string,
      {
        primaryIntent: string;
        isUncertain: boolean;
        verified: boolean;
        derivedCompIds: string[];
      }
    >();
    for (const row of intentRows) {
      if (intentByRecordId.has(row.recordId)) continue;
      const derivedIds: string[] = [];
      if (Array.isArray(row.matchedCompetenciesJson)) {
        for (const entry of row.matchedCompetenciesJson as Array<Record<string, unknown>>) {
          if (entry && typeof entry.competency_id === 'string') {
            derivedIds.push(entry.competency_id);
          }
        }
      }
      intentByRecordId.set(row.recordId, {
        primaryIntent: row.primaryIntent,
        isUncertain: row.isUncertainOrAmbiguous,
        verified: row.reviewStatus === QualityReviewStatus.APPROVED,
        derivedCompIds: derivedIds,
      });
    }

    const configPayload = {
      min_sample_size: dto.minSampleSize ?? 10,
      overrepresentation_share_threshold: dto.overrepresentationShareThreshold ?? 0.60,
      underrepresentation_share_threshold: 0.05,
      source_concentration_threshold: dto.sourceConcentrationThreshold ?? 0.70,
      missing_rate_warning_threshold: 0.20,
      semantic_cluster_concentration_threshold: 0.30,
    };

    const client = this.getFastApiClient();
    const analysis = await client.analyzeDiversity({
      track: dto.track,
      dataset_version_id: dto.datasetVersionId ?? null,
      config: configPayload,
      expected_languages: dto.expectedLanguages ?? ['th', 'en'],
      expected_competency_ids: taxonomySkills.map((s) => s.id),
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
        const intentInfo = intentByRecordId.get(r.recordId);
        return {
          record_id: r.recordId,
          source_id: r.source.sourceId,
          source_name: r.source.sourceName,
          source_license: r.source.license,
          original_language: r.originalLanguage,
          record_type: r.recordType,
          domain_scope: r.domainScope,
          original_text: r.originalText,
          occupation_id: typeof nf.occupation_id === 'string' ? nf.occupation_id : null,
          occupation_name: typeof nf.occupation_name === 'string' ? nf.occupation_name : null,
          industry_id: typeof nf.industry_id === 'string' ? nf.industry_id : null,
          industry_name: typeof nf.industry_name === 'string' ? nf.industry_name : null,
          job_family: typeof nf.job_family === 'string' ? nf.job_family : null,
          source_competency_ids: srcCompIds,
          derived_competency_ids: intentInfo?.derivedCompIds ?? [],
          explicit_difficulty: typeof nf.difficulty === 'string' ? nf.difficulty : null,
          derived_difficulty: null,
          explicit_seniority: typeof nf.seniority === 'string' ? nf.seniority : null,
          derived_seniority: null,
          stage4_primary_intent: intentInfo?.primaryIntent ?? null,
          stage4_intent_verified: intentInfo?.verified ?? false,
          stage4_intent_uncertain: intentInfo?.isUncertain ?? false,
        };
      }),
      similarity_pairs: similarityPairs.map((p) => ({
        record_a_id: p.recordAId,
        record_b_id: p.recordBId,
        signal_type: p.signalType,
        similarity_score: p.similarityScore,
      })),
    });

    const persisted = await this.prisma.$transaction(async (tx) => {
      const assessment = await tx.authenticDiversityAssessment.create({
        data: {
          datasetId: dto.datasetId ?? null,
          datasetVersionId: dto.datasetVersionId ?? null,
          track: dto.track,
          assessmentStatus: analysis.assessment_status,
          totalRecordsEvaluated: analysis.total_records_evaluated,
          algorithmVersion: analysis.algorithm_version,
          configVersion: analysis.config_version,
          configSnapshotJson: configPayload as Prisma.InputJsonValue,
          dimensionMetricsJson: analysis.dimensions as Prisma.InputJsonValue,
          summaryJson: analysis.metadata as Prisma.InputJsonValue,
          reproducibilityHash: analysis.reproducibility_hash,
          createdById: actorId,
          reviewStatus: QualityReviewStatus.PENDING_REVIEW,
        },
      });

      const createdFindings = [];
      for (const f of analysis.findings) {
        const findingRow = await tx.authenticDiversityFinding.create({
          data: {
            assessmentId: assessment.id,
            datasetVersionId: dto.datasetVersionId ?? null,
            track: dto.track,
            findingCode: f.finding_code,
            dimension: f.dimension,
            findingType: f.finding_type,
            severity: f.severity,
            affectedRecordCount: f.affected_record_count,
            relevantTaxonomyIdsJson: f.relevant_taxonomy_ids as Prisma.InputJsonValue,
            evidenceReferencesJson: f.evidence_references as Prisma.InputJsonValue,
            recommendationText: f.recommendation_authentic_only,
            dependsOnUnverifiedStage4: f.depends_on_unverified_stage4,
            algorithmVersion: f.algorithm_version,
            reviewStatus: QualityReviewStatus.PENDING_REVIEW,
          },
        });
        createdFindings.push(findingRow);
      }

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_DIVERSITY_ASSESSMENT_EXECUTED',
          entityName: 'AuthenticDiversityAssessment',
          entityId: assessment.id,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            track: dto.track,
            datasetId: dto.datasetId ?? null,
            datasetVersionId: dto.datasetVersionId ?? null,
            assessmentStatus: analysis.assessment_status,
            totalRecordsEvaluated: analysis.total_records_evaluated,
            findingCount: createdFindings.length,
            reproducibilityHash: analysis.reproducibility_hash,
            algorithmVersion: analysis.algorithm_version,
            syntheticRecordsExcluded: true,
          },
        },
      });

      return { assessment, findings: createdFindings };
    });

    return {
      assessment: persisted.assessment,
      dimensions: analysis.dimensions,
      findings: persisted.findings,
      elapsedMs: analysis.elapsed_ms,
    };
  }

  /**
   * Lists diversity assessments strictly scoped by Track A/B RBAC.
   */
  async listDiversityAssessments(params: {
    query: ListDiversityAssessmentsQueryDto;
    actorRole: UserRole;
  }) {
    const effectiveTrack = this.resolveReadableTrack(params.actorRole, params.query.track);
    const where: Prisma.AuthenticDiversityAssessmentWhereInput = {
      ...(effectiveTrack ? { track: effectiveTrack } : {}),
      ...(params.query.datasetVersionId ? { datasetVersionId: params.query.datasetVersionId } : {}),
    };

    const [total, items] = await Promise.all([
      this.prisma.authenticDiversityAssessment.count({ where }),
      this.prisma.authenticDiversityAssessment.findMany({
        where,
        orderBy: { assessedAt: 'desc' },
        take: params.query.limit ?? 20,
        include: {
          _count: { select: { findings: true } },
        },
      }),
    ]);

    return { total, items };
  }

  /**
   * Lists findings for a specific diversity assessment (Track-isolated).
   */
  async listAssessmentFindings(params: {
    assessmentId: string;
    query: ListDiversityFindingsQueryDto;
    actorRole: UserRole;
  }) {
    const assessment = await this.prisma.authenticDiversityAssessment.findUnique({
      where: { id: params.assessmentId },
      select: { id: true, track: true, assessmentStatus: true, datasetVersionId: true },
    });
    if (!assessment) {
      throw new NotFoundException(`AuthenticDiversityAssessment '${params.assessmentId}' not found.`);
    }

    this.resolveReadableTrack(params.actorRole, assessment.track);

    const items = await this.prisma.authenticDiversityFinding.findMany({
      where: {
        assessmentId: assessment.id,
        ...(params.query.dimension ? { dimension: params.query.dimension } : {}),
        ...(params.query.severity ? { severity: params.query.severity } : {}),
        ...(params.query.reviewStatus ? { reviewStatus: params.query.reviewStatus } : {}),
      },
      orderBy: [{ severity: 'desc' }, { assessedAt: 'desc' }],
    });

    return {
      assessmentId: assessment.id,
      track: assessment.track,
      assessmentStatus: assessment.assessmentStatus,
      total: items.length,
      items,
    };
  }

  /**
   * Human review decision on a diversity coverage gap finding.
   * - Never creates, deletes, or modifies authentic records.
   * - OVERRIDDEN requires ADMIN role.
   * - Blocks mutating findings bound to frozen dataset versions.
   */
  async reviewDiversityFinding(params: {
    findingId: string;
    dto: ReviewDiversityFindingDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { findingId, dto, actorId, actorRole, ipAddress } = params;
    this.rbac.assertPermission(actorRole, AuthenticAction.REVIEW_RECORD_QA);

    if (dto.reviewStatus === QualityReviewStatus.OVERRIDDEN && actorRole !== UserRole.ADMIN) {
      throw new ForbiddenException('Only ADMIN can set OVERRIDDEN on a diversity finding.');
    }

    const existing = await this.prisma.authenticDiversityFinding.findUnique({
      where: { id: findingId },
      include: {
        datasetVersion: { select: { versionTag: true, isFrozen: true, status: true } },
      },
    });
    if (!existing) {
      throw new NotFoundException(`AuthenticDiversityFinding '${findingId}' not found.`);
    }

    if (
      existing.datasetVersion &&
      (existing.datasetVersion.isFrozen ||
        existing.datasetVersion.status === 'FROZEN' ||
        existing.datasetVersion.status === 'SUPERSEDED' ||
        existing.datasetVersion.status === 'REVOKED')
    ) {
      throw new ConflictException(
        `Cannot mutate diversity finding bound to frozen version '${existing.datasetVersion.versionTag}'.`,
      );
    }

    if (actorRole === UserRole.ANNOTATOR && existing.track !== AuthenticTrack.TRACK_A_COMMERCIAL) {
      throw new ForbiddenException('ANNOTATOR cannot review Track B Research-Only diversity findings.');
    }

    const previousReviewStatus = existing.reviewStatus;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.authenticDiversityFinding.update({
        where: { id: findingId },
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
          action: 'AUTHENTIC_DIVERSITY_FINDING_REVIEWED',
          entityName: 'AuthenticDiversityFinding',
          entityId: findingId,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            assessmentId: existing.assessmentId,
            track: existing.track,
            dimension: existing.dimension,
            findingType: existing.findingType,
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
