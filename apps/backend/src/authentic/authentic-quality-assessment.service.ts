import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AuthenticTrack,
  DatasetQualityAssessmentStatus,
  HumanReviewWorkflowState,
  Prisma,
  QualityReviewStatus,
  QualityValidationOutcome,
  SimilaritySignalType,
  UserRole,
} from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import {
  DEFAULT_QUALITY_POLICY,
  EvaluatedQualityDimension,
  QUALITY_POLICY_VERSION,
  QualityPolicyConfig,
} from './authentic-quality-policy.config';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';
import {
  AssignQualityReviewerDto,
  ListCentralQualityAssessmentsQueryDto,
  RunCentralQualityAssessmentDto,
  SubmitQualityReviewDecisionDto,
} from './dto/authentic-quality.dto';

const ALLOWED_WORKFLOW_TRANSITIONS: Record<
  HumanReviewWorkflowState,
  ReadonlySet<HumanReviewWorkflowState>
> = {
  [HumanReviewWorkflowState.PENDING_REVIEW]: new Set([
    HumanReviewWorkflowState.IN_REVIEW,
    HumanReviewWorkflowState.APPROVED,
    HumanReviewWorkflowState.REJECTED,
    HumanReviewWorkflowState.NEEDS_REVISION,
    HumanReviewWorkflowState.OVERRIDDEN,
  ]),
  [HumanReviewWorkflowState.IN_REVIEW]: new Set([
    HumanReviewWorkflowState.APPROVED,
    HumanReviewWorkflowState.REJECTED,
    HumanReviewWorkflowState.NEEDS_REVISION,
    HumanReviewWorkflowState.OVERRIDDEN,
  ]),
  [HumanReviewWorkflowState.NEEDS_REVISION]: new Set([
    HumanReviewWorkflowState.IN_REVIEW,
    HumanReviewWorkflowState.APPROVED,
    HumanReviewWorkflowState.REJECTED,
    HumanReviewWorkflowState.OVERRIDDEN,
  ]),
  [HumanReviewWorkflowState.REJECTED]: new Set([
    HumanReviewWorkflowState.IN_REVIEW,
    HumanReviewWorkflowState.OVERRIDDEN,
  ]),
  [HumanReviewWorkflowState.APPROVED]: new Set([
    HumanReviewWorkflowState.NEEDS_REVISION,
    HumanReviewWorkflowState.OVERRIDDEN,
  ]),
  [HumanReviewWorkflowState.OVERRIDDEN]: new Set([
    HumanReviewWorkflowState.IN_REVIEW,
    HumanReviewWorkflowState.NEEDS_REVISION,
    HumanReviewWorkflowState.OVERRIDDEN,
  ]),
};

@Injectable()
export class AuthenticQualityAssessmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rbac: AuthenticRbacPolicyService,
  ) {}

  private assertRunPermission(actorRole: UserRole, track: AuthenticTrack): void {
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
      `Role '${actorRole}' is not permitted to run centralized quality assessment on track '${track}'.`,
    );
  }

  private resolveReadableTrack(
    actorRole: UserRole,
    requested?: AuthenticTrack,
  ): AuthenticTrack | undefined {
    if (actorRole === UserRole.VIEWER) {
      throw new ForbiddenException(
        'Role VIEWER is not permitted to inspect centralized quality assessments.',
      );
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
   * Centralized Stage 6 Quality Assessment:
   * Aggregates existing persisted evidence from Stages 2–5 without recalculating or overwriting upstream rows.
   * NEVER auto-approves solely from algorithm scores; NEVER queries synthetic `dataset_records`.
   */
  async runCentralQualityAssessment(params: {
    dto: RunCentralQualityAssessmentDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { dto, actorId, actorRole, ipAddress } = params;
    this.assertRunPermission(actorRole, dto.track);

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

    const policy: QualityPolicyConfig = {
      ...DEFAULT_QUALITY_POLICY,
      minAuthenticSampleSize:
        dto.minAuthenticSampleSize ?? DEFAULT_QUALITY_POLICY.minAuthenticSampleSize,
    };

    // Aggregate ONLY Track-scoped Authentic tables (NEVER synthetic `dataset_records`)
    const [
      sources,
      records,
      langFlags,
      derivedRecords,
      simPairs,
      intentAnalyses,
      latestDiversity,
    ] = await Promise.all([
      this.prisma.authenticDatasetSource.findMany({
        where: {
          track: dto.track,
          ...(dto.datasetId ? { datasetId: dto.datasetId } : {}),
        },
        select: {
          id: true,
          sourceId: true,
          verificationStatus: true,
          licenseAllowsCommercial: true,
          projectCommercialApproved: true,
          commercialAllowed: true,
          authenticityType: true,
        },
      }),
      this.prisma.authenticDatasetRecord.findMany({
        where: { track: dto.track },
        select: {
          id: true,
          recordId: true,
          originalLanguage: true,
          reviewStatus: true,
        },
      }),
      this.prisma.authenticRecordQualityFlag.findMany({
        where: {
          track: dto.track,
          ...(dto.datasetVersionId ? { datasetVersionId: dto.datasetVersionId } : {}),
        },
        select: {
          id: true,
          outcome: true,
          reviewStatus: true,
          policyVersion: true,
          validatorVersion: true,
        },
      }),
      this.prisma.authenticDerivedRecord.findMany({
        where: { track: dto.track },
        select: { id: true, isAuthenticSource: true, reviewStatus: true },
      }),
      this.prisma.authenticSimilarityPair.findMany({
        where: {
          track: dto.track,
          ...(dto.datasetVersionId ? { datasetVersionId: dto.datasetVersionId } : {}),
        },
        select: {
          id: true,
          signalType: true,
          similarityScore: true,
          reviewStatus: true,
          algorithmVersion: true,
        },
      }),
      this.prisma.authenticRecordIntentCompetency.findMany({
        where: {
          track: dto.track,
          ...(dto.datasetVersionId ? { datasetVersionId: dto.datasetVersionId } : {}),
        },
        select: {
          id: true,
          isAuthenticSource: true,
          primaryIntent: true,
          isUncertainOrAmbiguous: true,
          reviewStatus: true,
          algorithmVersion: true,
        },
      }),
      this.prisma.authenticDiversityAssessment.findFirst({
        where: {
          track: dto.track,
          ...(dto.datasetVersionId ? { datasetVersionId: dto.datasetVersionId } : {}),
        },
        orderBy: { assessedAt: 'desc' },
        include: {
          findings: {
            select: {
              id: true,
              dimension: true,
              findingType: true,
              severity: true,
              reviewStatus: true,
              dependsOnUnverifiedStage4: true,
            },
          },
        },
      }),
    ]);

    const totalRecords = records.length;
    const blockingIssues: string[] = [];
    const dimensions: EvaluatedQualityDimension[] = [];

    // 1. Source & License Governance
    const unverifiedSources = sources.filter((s) => {
      if (dto.track === AuthenticTrack.TRACK_A_COMMERCIAL) {
        return !(
          s.verificationStatus === 'VERIFIED_APPROVED' &&
          s.licenseAllowsCommercial &&
          s.projectCommercialApproved &&
          s.commercialAllowed
        );
      }
      return (
        s.verificationStatus === 'PENDING_LICENSE_REVIEW' ||
        s.verificationStatus === 'REJECTED_UNVERIFIED_OR_SYNTHETIC'
      );
    });

    const sourceStatus =
      sources.length === 0 || unverifiedSources.length > 0
        ? 'PENDING_SOURCE_GOVERNANCE'
        : 'PASS';
    if (sourceStatus !== 'PASS') {
      blockingIssues.push(
        sources.length === 0
          ? 'NO_VERIFIED_AUTHENTIC_SOURCES_REGISTERED'
          : `UNVERIFIED_OR_UNAPPROVED_SOURCES:${unverifiedSources.length}`,
      );
    }
    dimensions.push({
      dimension: 'SOURCE_AND_LICENSE_GOVERNANCE',
      status: sourceStatus,
      metrics: {
        totalSources: sources.length,
        unverifiedSourceCount: unverifiedSources.length,
      },
      upstreamEvidenceIds: sources.map((s) => s.sourceId).slice(0, 50),
      notes:
        sourceStatus === 'PASS'
          ? 'All registered sources satisfy track-specific license & commercial governance.'
          : 'Missing verified sources or pending license/commercial approval.',
    });

    // 2. Authentic Data Availability
    const availStatus =
      totalRecords === 0
        ? 'PENDING_AUTHENTIC_DATA_VALIDATION'
        : totalRecords < policy.minAuthenticSampleSize
          ? 'INSUFFICIENT_DATA'
          : 'PASS';
    if (availStatus !== 'PASS') {
      blockingIssues.push(availStatus);
    }
    dimensions.push({
      dimension: 'AUTHENTIC_DATA_AVAILABILITY',
      status: availStatus,
      metrics: {
        totalAuthenticRecords: totalRecords,
        minAuthenticSampleSize: policy.minAuthenticSampleSize,
        syntheticRecordsExcluded: true,
      },
      upstreamEvidenceIds: [],
      notes:
        totalRecords === 0
          ? 'Zero authentic records indexed; real authentic-data validation remains pending.'
          : totalRecords < policy.minAuthenticSampleSize
            ? `Record count (${totalRecords}) below minimum threshold (${policy.minAuthenticSampleSize}).`
            : 'Sufficient authentic records indexed for quality evaluation.',
    });

    // 3. Stage 2 Language Consistency
    const langFailCount = langFlags.filter(
      (f) => f.outcome === QualityValidationOutcome.FAIL && f.reviewStatus !== QualityReviewStatus.OVERRIDDEN,
    ).length;
    const langReviewCount = langFlags.filter(
      (f) =>
        (f.outcome === QualityValidationOutcome.NEEDS_HUMAN_REVIEW ||
          f.outcome === QualityValidationOutcome.WARNING) &&
        f.reviewStatus === QualityReviewStatus.PENDING_REVIEW,
    ).length;
    const langFailRate = totalRecords > 0 ? Number((langFailCount / totalRecords).toFixed(4)) : 0;
    const langStatus =
      langFlags.length === 0
        ? 'NOT_EVALUATED'
        : langFailRate > policy.maxLanguageFailRate
          ? 'FAIL'
          : langReviewCount > 0 || langFailCount > 0
            ? 'REVIEW_REQUIRED'
            : 'PASS';
    if (langStatus === 'FAIL') {
      blockingIssues.push(`LANGUAGE_CONSISTENCY_FAIL_RATE:${langFailRate}`);
    }
    dimensions.push({
      dimension: 'LANGUAGE_CONSISTENCY',
      status: langStatus,
      metrics: {
        totalFlags: langFlags.length,
        unoverriddenFailCount: langFailCount,
        pendingReviewCount: langReviewCount,
        failRate: langFailRate,
      },
      upstreamEvidenceIds: langFlags.map((f) => f.id).slice(0, 50),
      notes: 'Aggregated strictly from Stage 2 authentic_record_quality_flags.',
    });

    // 4. Stage 3 Exact & Lexical Duplication
    const exactPairs = simPairs.filter((p) => p.signalType === SimilaritySignalType.EXACT_DUPLICATE);
    const lexicalPairs = simPairs.filter((p) => p.signalType === SimilaritySignalType.LEXICAL_SIMILARITY);
    const pendingStage3 = [...exactPairs, ...lexicalPairs].filter(
      (p) => p.reviewStatus === QualityReviewStatus.PENDING_REVIEW,
    ).length;
    const exactRatio = totalRecords > 0 ? Number((exactPairs.length / totalRecords).toFixed(4)) : 0;
    const lexRatio = totalRecords > 0 ? Number((lexicalPairs.length / totalRecords).toFixed(4)) : 0;
    const dupStatus =
      exactRatio > policy.maxExactDuplicatePairRatio || lexRatio > policy.maxLexicalSimilarityPairRatio
        ? 'FAIL'
        : pendingStage3 > 0
          ? 'REVIEW_REQUIRED'
          : 'PASS';
    if (dupStatus === 'FAIL') {
      blockingIssues.push(`DUPLICATION_THRESHOLD_EXCEEDED:exact=${exactRatio},lexical=${lexRatio}`);
    }
    dimensions.push({
      dimension: 'EXACT_AND_LEXICAL_DUPLICATION',
      status: dupStatus,
      metrics: {
        exactDuplicatePairs: exactPairs.length,
        lexicalSimilarityPairs: lexicalPairs.length,
        pendingHumanReviewPairs: pendingStage3,
        exactRatio,
        lexicalRatio: lexRatio,
      },
      upstreamEvidenceIds: [...exactPairs, ...lexicalPairs].map((p) => p.id).slice(0, 50),
      notes: 'Aggregated strictly from Stage 3 EXACT_DUPLICATE & LEXICAL_SIMILARITY pairs.',
    });

    // 5. Stage 4 Semantic Similarity (strictly separate from lexical)
    const semanticPairs = simPairs.filter((p) => p.signalType === SimilaritySignalType.SEMANTIC_SIMILARITY);
    const pendingSemantic = semanticPairs.filter(
      (p) => p.reviewStatus === QualityReviewStatus.PENDING_REVIEW,
    ).length;
    const semRatio = totalRecords > 0 ? Number((semanticPairs.length / totalRecords).toFixed(4)) : 0;
    const semStatus =
      semanticPairs.length === 0
        ? 'NOT_EVALUATED'
        : semRatio > policy.maxSemanticSimilarityPairRatio
          ? 'FAIL'
          : pendingSemantic > 0
            ? 'REVIEW_REQUIRED'
            : 'PASS';
    dimensions.push({
      dimension: 'SEMANTIC_SIMILARITY',
      status: semStatus,
      metrics: {
        semanticSimilarityPairs: semanticPairs.length,
        pendingHumanReviewPairs: pendingSemantic,
        semanticRatio: semRatio,
      },
      upstreamEvidenceIds: semanticPairs.map((p) => p.id).slice(0, 50),
      notes: 'Aggregated strictly from Stage 4 SEMANTIC_SIMILARITY pairs (never merged with Stage 3 lexical).',
    });

    // 6. Stage 4 Intent & Competency Confidence (never auto-treats unverified as ground truth)
    const unverifiedIntentCount = intentAnalyses.filter(
      (i) => i.reviewStatus !== QualityReviewStatus.APPROVED,
    ).length;
    const uncertainIntentCount = intentAnalyses.filter((i) => i.isUncertainOrAmbiguous).length;
    const intentStatus =
      intentAnalyses.length === 0
        ? 'NOT_EVALUATED'
        : unverifiedIntentCount > 0 || uncertainIntentCount > 0
          ? 'REVIEW_REQUIRED'
          : 'PASS';
    dimensions.push({
      dimension: 'INTENT_AND_COMPETENCY_CONFIDENCE',
      status: intentStatus,
      metrics: {
        totalDerivedIntentAnalyses: intentAnalyses.length,
        unverifiedStage4Count: unverifiedIntentCount,
        uncertainOrAmbiguousCount: uncertainIntentCount,
      },
      upstreamEvidenceIds: intentAnalyses.map((i) => i.id).slice(0, 50),
      notes: 'Derived Stage 4 classifications require human verification before being treated as ground truth.',
    });

    // 7. Stage 5 Dataset Diversity
    const divFindings = latestDiversity?.findings ?? [];
    const pendingDivFindings = divFindings.filter(
      (f) => f.reviewStatus === QualityReviewStatus.PENDING_REVIEW,
    ).length;
    const highOrCritFindings = divFindings.filter(
      (f) =>
        (f.severity === 'HIGH' || f.severity === 'CRITICAL') &&
        f.reviewStatus === QualityReviewStatus.PENDING_REVIEW,
    ).length;
    const divStatus = !latestDiversity
      ? 'NOT_EVALUATED'
      : latestDiversity.assessmentStatus === 'PENDING_AUTHENTIC_DATA_VALIDATION'
        ? 'PENDING_AUTHENTIC_DATA_VALIDATION'
        : latestDiversity.assessmentStatus === 'INSUFFICIENT_DATA'
          ? 'INSUFFICIENT_DATA'
          : highOrCritFindings > 0 || pendingDivFindings > 0
            ? 'REVIEW_REQUIRED'
            : 'PASS';
    dimensions.push({
      dimension: 'DATASET_DIVERSITY',
      status: divStatus,
      metrics: {
        latestDiversityAssessmentId: latestDiversity?.id ?? null,
        latestDiversityStatus: latestDiversity?.assessmentStatus ?? null,
        totalFindings: divFindings.length,
        pendingFindings: pendingDivFindings,
        highOrCriticalPendingFindings: highOrCritFindings,
      },
      upstreamEvidenceIds: latestDiversity
        ? [latestDiversity.id, ...divFindings.map((f) => f.id).slice(0, 25)]
        : [],
      notes: 'Aggregated strictly from Stage 5 authentic_diversity_assessments & findings.',
    });

    // 8. Missing & Unclassified Records
    const missingLangCount = records.filter((r) => !r.originalLanguage || !r.originalLanguage.trim()).length;
    const missingRate = totalRecords > 0 ? Number((missingLangCount / totalRecords).toFixed(4)) : 0;
    const missingStatus =
      totalRecords === 0
        ? 'PENDING_AUTHENTIC_DATA_VALIDATION'
        : missingRate > policy.maxMissingMetadataRate
          ? 'REVIEW_REQUIRED'
          : 'PASS';
    dimensions.push({
      dimension: 'MISSING_AND_UNCLASSIFIED_RECORDS',
      status: missingStatus,
      metrics: {
        missingLanguageRecords: missingLangCount,
        missingRate,
      },
      upstreamEvidenceIds: [],
      notes: 'Tracks missing core source metadata without inferring missing values via LLM.',
    });

    // 9. Authentic vs Derived Classification Separation
    const derivedViolationCount =
      derivedRecords.filter((d) => d.isAuthenticSource).length +
      intentAnalyses.filter((i) => i.isAuthenticSource).length;
    const sepStatus = derivedViolationCount > 0 ? 'FAIL' : 'PASS';
    if (sepStatus === 'FAIL') {
      blockingIssues.push(`DERIVED_LABELED_AS_AUTHENTIC:${derivedViolationCount}`);
    }
    dimensions.push({
      dimension: 'AUTHENTIC_VS_DERIVED_SEPARATION',
      status: sepStatus,
      metrics: {
        derivedRecordCount: derivedRecords.length,
        derivedIntentCount: intentAnalyses.length,
        authenticityViolations: derivedViolationCount,
        syntheticDatasetRecordsExcluded: true,
      },
      upstreamEvidenceIds: derivedRecords.map((d) => d.id).slice(0, 25),
      notes: 'Confirms all derived/translated/intent rows carry is_authentic_source=false and synthetic rows are excluded.',
    });

    // Determine automated DatasetQualityAssessmentStatus (NEVER auto-APPROVED!)
    let assessmentStatus: DatasetQualityAssessmentStatus;
    if (totalRecords === 0) {
      assessmentStatus = DatasetQualityAssessmentStatus.PENDING_AUTHENTIC_DATA_VALIDATION;
    } else if (sourceStatus === 'PENDING_SOURCE_GOVERNANCE') {
      assessmentStatus = DatasetQualityAssessmentStatus.PENDING_SOURCE_GOVERNANCE;
    } else if (totalRecords < policy.minAuthenticSampleSize) {
      assessmentStatus = DatasetQualityAssessmentStatus.INSUFFICIENT_DATA;
    } else {
      // Even when automated checks pass, human sign-off is ALWAYS required before APPROVED
      assessmentStatus = DatasetQualityAssessmentStatus.REVIEW_REQUIRED;
    }

    const upstreamEvidenceRefs = {
      policyVersion: QUALITY_POLICY_VERSION,
      stage2FlagIds: langFlags.map((f) => f.id).slice(0, 100),
      stage3And4PairIds: simPairs.map((p) => p.id).slice(0, 100),
      stage4IntentIds: intentAnalyses.map((i) => i.id).slice(0, 100),
      stage5DiversityAssessmentId: latestDiversity?.id ?? null,
      stage5DiversityFindingIds: divFindings.map((f) => f.id).slice(0, 100),
    };

    const reproducibilityHash = crypto
      .createHash('sha256')
      .update(
        JSON.stringify({
          policyVersion: policy.policyVersion,
          track: dto.track,
          datasetVersionId: dto.datasetVersionId ?? null,
          totalRecords,
          upstreamEvidenceRefs,
          dimensions,
        }),
        'utf8',
      )
      .digest('hex');

    const created = await this.prisma.$transaction(async (tx) => {
      const row = await tx.authenticQualityAssessment.create({
        data: {
          datasetId: dto.datasetId ?? null,
          datasetVersionId: dto.datasetVersionId ?? null,
          track: dto.track,
          policyVersion: policy.policyVersion,
          policySnapshotJson: policy as unknown as Prisma.InputJsonValue,
          assessmentStatus,
          reviewWorkflowState: HumanReviewWorkflowState.PENDING_REVIEW,
          totalRecordsEvaluated: totalRecords,
          dimensionResultsJson: dimensions as unknown as Prisma.InputJsonValue,
          upstreamEvidenceRefsJson: upstreamEvidenceRefs as Prisma.InputJsonValue,
          blockingIssuesJson: blockingIssues as Prisma.InputJsonValue,
          reproducibilityHash,
          createdById: actorId,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_CENTRAL_QUALITY_ASSESSMENT_EXECUTED',
          entityName: 'AuthenticQualityAssessment',
          entityId: row.id,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            track: dto.track,
            datasetId: dto.datasetId ?? null,
            datasetVersionId: dto.datasetVersionId ?? null,
            policyVersion: policy.policyVersion,
            assessmentStatus,
            reviewWorkflowState: HumanReviewWorkflowState.PENDING_REVIEW,
            totalRecordsEvaluated: totalRecords,
            blockingIssueCount: blockingIssues.length,
            reproducibilityHash,
          },
        },
      });

      return row;
    });

    return {
      assessment: created,
      dimensions,
      blockingIssues,
      upstreamEvidenceRefs,
    };
  }

  /**
   * Lists centralized quality assessments scoped strictly by Track A/B RBAC and ANNOTATOR assignment.
   */
  async listCentralQualityAssessments(params: {
    query: ListCentralQualityAssessmentsQueryDto;
    actorId: string;
    actorRole: UserRole;
  }) {
    const { query, actorId, actorRole } = params;
    const effectiveTrack = this.resolveReadableTrack(actorRole, query.track);

    const where: Prisma.AuthenticQualityAssessmentWhereInput = {
      ...(effectiveTrack ? { track: effectiveTrack } : {}),
      ...(query.assessmentStatus ? { assessmentStatus: query.assessmentStatus } : {}),
      ...(query.reviewWorkflowState ? { reviewWorkflowState: query.reviewWorkflowState } : {}),
      ...(query.datasetVersionId ? { datasetVersionId: query.datasetVersionId } : {}),
      ...(actorRole === UserRole.ANNOTATOR ? { assignedReviewerId: actorId } : {}),
    };

    const [total, items] = await Promise.all([
      this.prisma.authenticQualityAssessment.count({ where }),
      this.prisma.authenticQualityAssessment.findMany({
        where,
        orderBy: { assessedAt: 'desc' },
        take: query.limit ?? 20,
        include: {
          _count: { select: { reviewHistory: true } },
        },
      }),
    ]);

    return { total, items };
  }

  /**
   * Retrieves a single centralized quality assessment with full 9-dimension breakdown and append-only review history.
   */
  async getCentralQualityAssessment(params: {
    assessmentId: string;
    actorId: string;
    actorRole: UserRole;
  }) {
    const row = await this.prisma.authenticQualityAssessment.findUnique({
      where: { id: params.assessmentId },
      include: {
        reviewHistory: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!row) {
      throw new NotFoundException(`AuthenticQualityAssessment '${params.assessmentId}' not found.`);
    }

    this.resolveReadableTrack(params.actorRole, row.track);
    if (params.actorRole === UserRole.ANNOTATOR && row.assignedReviewerId !== params.actorId) {
      throw new ForbiddenException(
        `ANNOTATOR '${params.actorId}' is not assigned to quality assessment '${row.id}'.`,
      );
    }

    return row;
  }

  /**
   * ADMIN ONLY: Assigns an eligible internal reviewer to a centralized quality assessment.
   * Enforces track-compatible reviewer role (no cross-track assignment!).
   */
  async assignAssessmentReviewer(params: {
    assessmentId: string;
    dto: AssignQualityReviewerDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    this.rbac.assertPermission(params.actorRole, AuthenticAction.MANAGE_DATAHUB_ROLES);

    const assessment = await this.prisma.authenticQualityAssessment.findUnique({
      where: { id: params.assessmentId },
      include: {
        datasetVersion: { select: { versionTag: true, isFrozen: true, status: true } },
      },
    });
    if (!assessment) {
      throw new NotFoundException(`AuthenticQualityAssessment '${params.assessmentId}' not found.`);
    }

    if (
      assessment.datasetVersion &&
      (assessment.datasetVersion.isFrozen ||
        assessment.datasetVersion.status === 'FROZEN' ||
        assessment.datasetVersion.status === 'SUPERSEDED' ||
        assessment.datasetVersion.status === 'REVOKED')
    ) {
      throw new ConflictException(
        `Cannot assign reviewer to assessment bound to frozen version '${assessment.datasetVersion.versionTag}'.`,
      );
    }

    const reviewer = await this.prisma.user.findUnique({
      where: { id: params.dto.reviewerUserId },
      select: { id: true, email: true, role: true, isActive: true },
    });
    if (!reviewer || !reviewer.isActive) {
      throw new NotFoundException(`Active reviewer user '${params.dto.reviewerUserId}' not found.`);
    }

    // Track-specific reviewer eligibility check
    const eligibleForTrackA =
      reviewer.role === UserRole.ADMIN || reviewer.role === UserRole.ANNOTATOR;
    const eligibleForTrackB =
      reviewer.role === UserRole.ADMIN || reviewer.role === UserRole.RESEARCHER;

    if (assessment.track === AuthenticTrack.TRACK_A_COMMERCIAL && !eligibleForTrackA) {
      throw new ForbiddenException(
        `User role '${reviewer.role}' cannot be assigned to review TRACK_A_COMMERCIAL assessments.`,
      );
    }
    if (assessment.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY && !eligibleForTrackB) {
      throw new ForbiddenException(
        `User role '${reviewer.role}' cannot be assigned to review TRACK_B_RESEARCH_ONLY assessments.`,
      );
    }

    const previousReviewerId = assessment.assignedReviewerId;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.authenticQualityAssessment.update({
        where: { id: assessment.id },
        data: { assignedReviewerId: reviewer.id },
      });

      await tx.auditLog.create({
        data: {
          userId: params.actorId,
          action: 'AUTHENTIC_QUALITY_REVIEWER_ASSIGNED',
          entityName: 'AuthenticQualityAssessment',
          entityId: assessment.id,
          ipAddress: params.ipAddress ?? null,
          payloadDiff: {
            track: assessment.track,
            previousReviewerId,
            newReviewerId: reviewer.id,
            reviewerRole: reviewer.role,
            assignmentNotes: params.dto.assignmentNotes.trim(),
          },
        },
      });

      return updated;
    });
  }

  /**
   * Human review workflow decision with immutable append-only history & AuditLog.
   * - Supports PENDING_REVIEW -> IN_REVIEW -> APPROVED | REJECTED | NEEDS_REVISION, re-review, and ADMIN OVERRIDDEN.
   * - Never alters automated dimensionResultsJson or upstreamEvidenceRefsJson.
   * - Blocks approving unvalidated/empty datasets unless explicit ADMIN OVERRIDDEN.
   */
  async submitAssessmentReviewDecision(params: {
    assessmentId: string;
    dto: SubmitQualityReviewDecisionDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { assessmentId, dto, actorId, actorRole, ipAddress } = params;

    if (
      actorRole === UserRole.AUDITOR ||
      actorRole === UserRole.VIEWER ||
      actorRole === UserRole.ML_ENGINEER
    ) {
      throw new ForbiddenException(
        `Role '${actorRole}' is not permitted to submit human review decisions on quality assessments.`,
      );
    }

    const isAdminOverride = dto.newState === HumanReviewWorkflowState.OVERRIDDEN;
    if (isAdminOverride && actorRole !== UserRole.ADMIN) {
      throw new ForbiddenException(
        'Only ADMIN can execute an OVERRIDDEN decision on a centralized quality assessment.',
      );
    }

    if (
      (dto.newState === HumanReviewWorkflowState.REJECTED ||
        dto.newState === HumanReviewWorkflowState.NEEDS_REVISION) &&
      (!dto.rejectionReason || dto.rejectionReason.trim().length < 5)
    ) {
      throw new BadRequestException(
        'A rejectionReason (>= 5 characters) is required when transitioning to REJECTED or NEEDS_REVISION.',
      );
    }

    const existing = await this.prisma.authenticQualityAssessment.findUnique({
      where: { id: assessmentId },
      include: {
        datasetVersion: { select: { versionTag: true, isFrozen: true, status: true } },
      },
    });
    if (!existing) {
      throw new NotFoundException(`AuthenticQualityAssessment '${assessmentId}' not found.`);
    }

    if (
      existing.datasetVersion &&
      (existing.datasetVersion.isFrozen ||
        existing.datasetVersion.status === 'FROZEN' ||
        existing.datasetVersion.status === 'SUPERSEDED' ||
        existing.datasetVersion.status === 'REVOKED')
    ) {
      throw new ConflictException(
        `Cannot submit review decision on frozen dataset version '${existing.datasetVersion.versionTag}'.`,
      );
    }

    // Track & assignment enforcement
    if (actorRole === UserRole.ANNOTATOR) {
      this.rbac.assertPermission(actorRole, AuthenticAction.REVIEW_RECORD_QA);
      if (existing.track !== AuthenticTrack.TRACK_A_COMMERCIAL) {
        throw new ForbiddenException('ANNOTATOR cannot review Track B Research-Only assessments.');
      }
      if (existing.assignedReviewerId !== actorId) {
        throw new ForbiddenException(
          `ANNOTATOR '${actorId}' is not assigned as reviewer for assessment '${assessmentId}'.`,
        );
      }
    } else if (actorRole === UserRole.RESEARCHER) {
      this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_B_RESEARCH);
      if (existing.track !== AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
        throw new ForbiddenException('RESEARCHER cannot review Track A Commercial assessments.');
      }
      if (existing.assignedReviewerId !== actorId) {
        throw new ForbiddenException(
          `RESEARCHER '${actorId}' is not assigned as reviewer for assessment '${assessmentId}'.`,
        );
      }
    }

    const allowedNext = ALLOWED_WORKFLOW_TRANSITIONS[existing.reviewWorkflowState];
    if (!allowedNext || !allowedNext.has(dto.newState)) {
      throw new ConflictException(
        `Invalid review workflow transition from '${existing.reviewWorkflowState}' to '${dto.newState}'.`,
      );
    }

    // Guardrail: cannot mark APPROVED when authentic data is unvalidated or source governance is pending
    if (
      dto.newState === HumanReviewWorkflowState.APPROVED &&
      (existing.assessmentStatus === DatasetQualityAssessmentStatus.PENDING_AUTHENTIC_DATA_VALIDATION ||
        existing.assessmentStatus === DatasetQualityAssessmentStatus.PENDING_SOURCE_GOVERNANCE ||
        existing.totalRecordsEvaluated === 0)
    ) {
      throw new ConflictException(
        `Cannot APPROVE assessment in status '${existing.assessmentStatus}' with ${existing.totalRecordsEvaluated} authentic records.`,
      );
    }

    // Map human review workflow state to assessmentStatus (without touching automated evidence)
    let nextAssessmentStatus = existing.assessmentStatus;
    if (dto.newState === HumanReviewWorkflowState.APPROVED) {
      nextAssessmentStatus = DatasetQualityAssessmentStatus.APPROVED;
    } else if (dto.newState === HumanReviewWorkflowState.REJECTED) {
      nextAssessmentStatus = DatasetQualityAssessmentStatus.REJECTED;
    } else if (dto.newState === HumanReviewWorkflowState.NEEDS_REVISION) {
      nextAssessmentStatus = DatasetQualityAssessmentStatus.NEEDS_REVISION;
    }

    const previousState = existing.reviewWorkflowState;

    return this.prisma.$transaction(async (tx) => {
      const historyRow = await tx.authenticQualityReviewHistory.create({
        data: {
          assessmentId: existing.id,
          track: existing.track,
          actorId,
          actorRole,
          previousState,
          newState: dto.newState,
          isAdminOverride,
          comments: dto.comments.trim(),
          rejectionReason: dto.rejectionReason?.trim() || null,
          evidenceRefsJson: {
            verifiedEvidenceIds: dto.verifiedEvidenceIds ?? [],
          } as Prisma.InputJsonValue,
        },
      });

      const updated = await tx.authenticQualityAssessment.update({
        where: { id: existing.id },
        data: {
          assessmentStatus: nextAssessmentStatus,
          reviewWorkflowState: dto.newState,
          finalReviewedById: actorId,
          finalReviewNotes: dto.comments.trim(),
          rejectionReason: dto.rejectionReason?.trim() || existing.rejectionReason,
          isAdminOverride: isAdminOverride ? true : existing.isAdminOverride,
          reviewedAt: new Date(),
        },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: isAdminOverride
            ? 'AUTHENTIC_QUALITY_ASSESSMENT_ADMIN_OVERRIDDEN'
            : 'AUTHENTIC_QUALITY_ASSESSMENT_REVIEWED',
          entityName: 'AuthenticQualityAssessment',
          entityId: existing.id,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            track: existing.track,
            previousState,
            newState: dto.newState,
            nextAssessmentStatus,
            isAdminOverride,
            historyEntryId: historyRow.id,
            rejectionReason: dto.rejectionReason?.trim() || null,
          },
        },
      });

      return {
        assessment: updated,
        historyEntry: historyRow,
      };
    });
  }
}
