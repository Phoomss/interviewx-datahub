import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AuthenticTrack,
  DatasetQualityAssessmentStatus,
  IntendedUseReadinessType,
  Prisma,
  QualityReviewStatus,
  QualityValidationOutcome,
  ReadinessDecisionStatus,
  SimilaritySignalType,
  UserRole,
} from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';
import {
  EvaluateReadinessDto,
  ListReadinessEvaluationsQueryDto,
} from './dto/authentic-quality.dto';

export const READINESS_POLICY_VERSION = 'ready-policy-1.0.0';
export const READINESS_VALIDATOR_VERSION = 'ready-eval-1.0.0';

export const READINESS_THRESHOLDS = {
  RAG_MIN_RECORDS: 10,
  FINETUNING_MIN_RECORDS: 50,
  BENCHMARK_MIN_EVAL_RECORDS: 30,
};

interface CriterionCheck {
  criterion: string;
  passed: boolean;
  detail: string;
}

@Injectable()
export class AuthenticReadinessService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rbac: AuthenticRbacPolicyService,
  ) {}

  private assertEvaluationPermission(actorRole: UserRole, track: AuthenticTrack): void {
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
      `Role '${actorRole}' is not permitted to evaluate readiness on track '${track}'.`,
    );
  }

  private resolveReadableTrack(
    actorRole: UserRole,
    requested?: AuthenticTrack,
  ): AuthenticTrack | undefined {
    if (actorRole === UserRole.VIEWER) {
      throw new ForbiddenException('Role VIEWER is not permitted to inspect readiness evaluations.');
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
   * Evaluates 4 strictly independent intended-use readiness decisions for a Track / Dataset Version:
   * 1. AUTHENTIC_DATA_AVAILABILITY
   * 2. RAG_READINESS
   * 3. FINETUNING_READINESS (NEVER inferred from RAG_READINESS!)
   * 4. BENCHMARK_READINESS (NEVER claimed without evaluation records, criteria & train/eval separation!)
   *
   * Persists 4 append-only rows in `authentic_readiness_evaluations` and emits an immutable AuditLog.
   * NEVER queries synthetic `dataset_records`; blocks FROZEN/SUPERSEDED/REVOKED versions.
   */
  async evaluateIndependentReadiness(params: {
    dto: EvaluateReadinessDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { dto, actorId, actorRole, ipAddress } = params;
    this.assertEvaluationPermission(actorRole, dto.track);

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
          `DatasetVersion '${ver.versionTag}' is frozen/finalized (${ver.status}). Historical readiness evidence cannot be altered.`,
        );
      }
    }

    // Gather Track-isolated Authentic evidence ONLY (NEVER synthetic `dataset_records`)
    const [
      sources,
      records,
      langFlags,
      simPairs,
      intentAnalyses,
      latestDiversity,
      latestCentralQa,
    ] = await Promise.all([
      this.prisma.authenticDatasetSource.findMany({
        where: { track: dto.track, ...(dto.datasetId ? { datasetId: dto.datasetId } : {}) },
        select: {
          sourceId: true,
          verificationStatus: true,
          licenseAllowsCommercial: true,
          projectCommercialApproved: true,
          commercialAllowed: true,
        },
      }),
      this.prisma.authenticDatasetRecord.findMany({
        where: { track: dto.track },
        select: { id: true, recordId: true, recordType: true, reviewStatus: true },
      }),
      this.prisma.authenticRecordQualityFlag.findMany({
        where: { track: dto.track, ...(dto.datasetVersionId ? { datasetVersionId: dto.datasetVersionId } : {}) },
        select: { id: true, outcome: true, reviewStatus: true },
      }),
      this.prisma.authenticSimilarityPair.findMany({
        where: { track: dto.track, ...(dto.datasetVersionId ? { datasetVersionId: dto.datasetVersionId } : {}) },
        select: { id: true, signalType: true, reviewStatus: true },
      }),
      this.prisma.authenticRecordIntentCompetency.findMany({
        where: { track: dto.track, ...(dto.datasetVersionId ? { datasetVersionId: dto.datasetVersionId } : {}) },
        select: { id: true, reviewStatus: true, isUncertainOrAmbiguous: true },
      }),
      this.prisma.authenticDiversityAssessment.findFirst({
        where: { track: dto.track, ...(dto.datasetVersionId ? { datasetVersionId: dto.datasetVersionId } : {}) },
        orderBy: { assessedAt: 'desc' },
        select: { id: true, assessmentStatus: true },
      }),
      this.prisma.authenticQualityAssessment.findFirst({
        where: { track: dto.track, ...(dto.datasetVersionId ? { datasetVersionId: dto.datasetVersionId } : {}) },
        orderBy: { assessedAt: 'desc' },
        select: { id: true, assessmentStatus: true, reviewWorkflowState: true, policyVersion: true },
      }),
    ]);

    const totalRecords = records.length;
    const approvedRecords = records.filter((r) => r.reviewStatus === 'APPROVED').length;
    const evalTypeRecords = records.filter(
      (r) =>
        r.recordType.toLowerCase().includes('rubric') ||
        r.recordType.toLowerCase().includes('assessment') ||
        r.recordType.toLowerCase().includes('benchmark') ||
        r.recordType.toLowerCase().includes('evaluation'),
    ).length;

    const allSourcesGoverned =
      sources.length > 0 &&
      sources.every((s) =>
        dto.track === AuthenticTrack.TRACK_A_COMMERCIAL
          ? s.verificationStatus === 'VERIFIED_APPROVED' &&
            s.licenseAllowsCommercial &&
            s.projectCommercialApproved &&
            s.commercialAllowed
          : s.verificationStatus !== 'PENDING_LICENSE_REVIEW' &&
            s.verificationStatus !== 'REJECTED_UNVERIFIED_OR_SYNTHETIC',
      );

    const langFailCount = langFlags.filter(
      (f) => f.outcome === QualityValidationOutcome.FAIL && f.reviewStatus !== QualityReviewStatus.OVERRIDDEN,
    ).length;
    const unreviewedExactDupes = simPairs.filter(
      (p) => p.signalType === SimilaritySignalType.EXACT_DUPLICATE && p.reviewStatus === QualityReviewStatus.PENDING_REVIEW,
    ).length;
    const verifiedIntentCount = intentAnalyses.filter(
      (i) => i.reviewStatus === QualityReviewStatus.APPROVED && !i.isUncertainOrAmbiguous,
    ).length;
    const centralQaApproved =
      latestCentralQa?.assessmentStatus === DatasetQualityAssessmentStatus.APPROVED ||
      latestCentralQa?.reviewWorkflowState === 'APPROVED' ||
      latestCentralQa?.reviewWorkflowState === 'OVERRIDDEN';

    const evidenceRefs = {
      centralQualityAssessmentId: latestCentralQa?.id ?? null,
      latestDiversityAssessmentId: latestDiversity?.id ?? null,
      sourceIds: sources.map((s) => s.sourceId).slice(0, 50),
      stage2FlagCount: langFlags.length,
      stage3And4PairCount: simPairs.length,
      stage4VerifiedIntentCount: verifiedIntentCount,
      syntheticRecordsExcluded: true,
    };

    // 1) AUTHENTIC_DATA_AVAILABILITY
    const availCriteria: CriterionCheck[] = [
      { criterion: 'HAS_VERIFIED_SOURCES', passed: allSourcesGoverned, detail: `sources=${sources.length}` },
      { criterion: 'HAS_AUTHENTIC_RECORDS', passed: totalRecords > 0, detail: `totalRecords=${totalRecords}` },
      { criterion: 'HAS_APPROVED_RECORDS', passed: approvedRecords > 0, detail: `approvedRecords=${approvedRecords}` },
    ];
    const availGaps: string[] = availCriteria.filter((c) => !c.passed).map((c) => c.criterion);
    const availStatus =
      totalRecords === 0
        ? ReadinessDecisionStatus.PENDING_AUTHENTIC_DATA_VALIDATION
        : !allSourcesGoverned
          ? ReadinessDecisionStatus.FAIL
          : approvedRecords === 0
            ? ReadinessDecisionStatus.PENDING_HUMAN_REVIEW
            : ReadinessDecisionStatus.READY;

    // 2) RAG_READINESS (independent evaluation)
    const ragCriteria: CriterionCheck[] = [
      { criterion: 'SOURCE_LICENSE_GOVERNANCE', passed: allSourcesGoverned, detail: `allSourcesGoverned=${allSourcesGoverned}` },
      { criterion: 'MIN_RAG_RECORDS_10', passed: approvedRecords >= READINESS_THRESHOLDS.RAG_MIN_RECORDS, detail: `approved=${approvedRecords}/${READINESS_THRESHOLDS.RAG_MIN_RECORDS}` },
      { criterion: 'LANGUAGE_CONSISTENCY_CLEAN', passed: langFlags.length > 0 && langFailCount === 0, detail: `flags=${langFlags.length}, fails=${langFailCount}` },
      { criterion: 'EXACT_DUPLICATES_REVIEWED', passed: unreviewedExactDupes === 0, detail: `unreviewedExactDupes=${unreviewedExactDupes}` },
    ];
    const ragGaps = ragCriteria.filter((c) => !c.passed).map((c) => c.criterion);
    let ragStatus: ReadinessDecisionStatus;
    if (totalRecords === 0) {
      ragStatus = ReadinessDecisionStatus.PENDING_AUTHENTIC_DATA_VALIDATION;
    } else if (!allSourcesGoverned || langFailCount > 0) {
      ragStatus = ReadinessDecisionStatus.FAIL;
    } else if (approvedRecords < READINESS_THRESHOLDS.RAG_MIN_RECORDS) {
      ragStatus = ReadinessDecisionStatus.INSUFFICIENT_DATA;
    } else if (langFlags.length === 0 || unreviewedExactDupes > 0) {
      ragStatus = ReadinessDecisionStatus.PENDING_HUMAN_REVIEW;
    } else if (centralQaApproved) {
      ragStatus = ReadinessDecisionStatus.READY;
    } else {
      ragStatus = ReadinessDecisionStatus.CONDITIONALLY_READY;
    }

    // 3) FINETUNING_READINESS (strictly independent — NEVER inferred from RAG_READINESS!)
    const ftCriteria: CriterionCheck[] = [
      { criterion: 'SOURCE_LICENSE_GOVERNANCE', passed: allSourcesGoverned, detail: `allSourcesGoverned=${allSourcesGoverned}` },
      { criterion: 'MIN_FINETUNING_RECORDS_50', passed: approvedRecords >= READINESS_THRESHOLDS.FINETUNING_MIN_RECORDS, detail: `approved=${approvedRecords}/${READINESS_THRESHOLDS.FINETUNING_MIN_RECORDS}` },
      { criterion: 'STAGE6_CENTRAL_QA_APPROVED', passed: centralQaApproved, detail: `centralQaStatus=${latestCentralQa?.assessmentStatus ?? 'NONE'}` },
      { criterion: 'LANGUAGE_CONSISTENCY_ZERO_FAIL', passed: langFlags.length > 0 && langFailCount === 0, detail: `fails=${langFailCount}` },
      { criterion: 'EXACT_DUPLICATES_REVIEWED', passed: unreviewedExactDupes === 0, detail: `unreviewedExactDupes=${unreviewedExactDupes}` },
      { criterion: 'STAGE5_DIVERSITY_EVALUATED', passed: Boolean(latestDiversity), detail: `diversityId=${latestDiversity?.id ?? 'NONE'}` },
    ];
    const ftGaps = ftCriteria.filter((c) => !c.passed).map((c) => c.criterion);
    let ftStatus: ReadinessDecisionStatus;
    if (totalRecords === 0) {
      ftStatus = ReadinessDecisionStatus.PENDING_AUTHENTIC_DATA_VALIDATION;
    } else if (!allSourcesGoverned || langFailCount > 0) {
      ftStatus = ReadinessDecisionStatus.FAIL;
    } else if (approvedRecords < READINESS_THRESHOLDS.FINETUNING_MIN_RECORDS) {
      ftStatus = ReadinessDecisionStatus.COVERAGE_GAP;
    } else if (!centralQaApproved || !latestDiversity || unreviewedExactDupes > 0) {
      ftStatus = ReadinessDecisionStatus.PENDING_HUMAN_REVIEW;
    } else {
      ftStatus = ReadinessDecisionStatus.READY;
    }

    // 4) BENCHMARK_READINESS (strictest — requires evaluation data, verified labels & train/eval separation!)
    const hasTrainEvalSep = dto.hasVerifiedTrainEvalSeparation === true;
    const benchCriteria: CriterionCheck[] = [
      { criterion: 'SOURCE_LICENSE_GOVERNANCE', passed: allSourcesGoverned, detail: `allSourcesGoverned=${allSourcesGoverned}` },
      { criterion: 'MIN_EVAL_CRITERIA_RECORDS_30', passed: evalTypeRecords >= READINESS_THRESHOLDS.BENCHMARK_MIN_EVAL_RECORDS, detail: `evalRecords=${evalTypeRecords}/${READINESS_THRESHOLDS.BENCHMARK_MIN_EVAL_RECORDS}` },
      { criterion: 'VERIFIED_INTENT_COMPETENCY_LABELS', passed: verifiedIntentCount >= READINESS_THRESHOLDS.BENCHMARK_MIN_EVAL_RECORDS, detail: `verifiedIntents=${verifiedIntentCount}` },
      { criterion: 'VERIFIED_TRAIN_EVAL_SEPARATION', passed: hasTrainEvalSep, detail: `hasVerifiedTrainEvalSeparation=${hasTrainEvalSep}` },
      { criterion: 'STAGE6_CENTRAL_QA_APPROVED', passed: centralQaApproved, detail: `centralQaStatus=${latestCentralQa?.assessmentStatus ?? 'NONE'}` },
    ];
    const benchGaps = benchCriteria.filter((c) => !c.passed).map((c) => c.criterion);
    let benchStatus: ReadinessDecisionStatus;
    if (totalRecords === 0) {
      benchStatus = ReadinessDecisionStatus.PENDING_AUTHENTIC_DATA_VALIDATION;
    } else if (!allSourcesGoverned) {
      benchStatus = ReadinessDecisionStatus.FAIL;
    } else if (
      evalTypeRecords < READINESS_THRESHOLDS.BENCHMARK_MIN_EVAL_RECORDS ||
      verifiedIntentCount < READINESS_THRESHOLDS.BENCHMARK_MIN_EVAL_RECORDS
    ) {
      benchStatus = ReadinessDecisionStatus.COVERAGE_GAP;
    } else if (!hasTrainEvalSep || !centralQaApproved) {
      benchStatus = ReadinessDecisionStatus.NOT_READY;
    } else {
      benchStatus = ReadinessDecisionStatus.READY;
    }

    const specs: Array<{
      intendedUse: IntendedUseReadinessType;
      decisionStatus: ReadinessDecisionStatus;
      criteria: CriterionCheck[];
      gaps: string[];
    }> = [
      {
        intendedUse: IntendedUseReadinessType.AUTHENTIC_DATA_AVAILABILITY,
        decisionStatus: availStatus,
        criteria: availCriteria,
        gaps: availGaps,
      },
      {
        intendedUse: IntendedUseReadinessType.RAG_READINESS,
        decisionStatus: ragStatus,
        criteria: ragCriteria,
        gaps: ragGaps,
      },
      {
        intendedUse: IntendedUseReadinessType.FINETUNING_READINESS,
        decisionStatus: ftStatus,
        criteria: ftCriteria,
        gaps: ftGaps,
      },
      {
        intendedUse: IntendedUseReadinessType.BENCHMARK_READINESS,
        decisionStatus: benchStatus,
        criteria: benchCriteria,
        gaps: benchGaps,
      },
    ];

    const createdRows = await this.prisma.$transaction(async (tx) => {
      const rows = [];
      for (const s of specs) {
        const reproHash = crypto
          .createHash('sha256')
          .update(
            JSON.stringify({
              policyVersion: READINESS_POLICY_VERSION,
              validatorVersion: READINESS_VALIDATOR_VERSION,
              track: dto.track,
              datasetVersionId: dto.datasetVersionId ?? null,
              intendedUse: s.intendedUse,
              decisionStatus: s.decisionStatus,
              criteria: s.criteria,
              evidenceRefs,
            }),
            'utf8',
          )
          .digest('hex');

        const row = await tx.authenticReadinessEvaluation.create({
          data: {
            datasetId: dto.datasetId ?? null,
            datasetVersionId: dto.datasetVersionId ?? null,
            track: dto.track,
            intendedUse: s.intendedUse,
            decisionStatus: s.decisionStatus,
            policyVersion: READINESS_POLICY_VERSION,
            validatorVersion: READINESS_VALIDATOR_VERSION,
            centralQualityAssessmentId: latestCentralQa?.id ?? null,
            evaluatedRecordCount: totalRecords,
            criteriaResultsJson: s.criteria as unknown as Prisma.InputJsonValue,
            blockingGapsJson: s.gaps as Prisma.InputJsonValue,
            evidenceReferencesJson: evidenceRefs as Prisma.InputJsonValue,
            reproducibilityHash: reproHash,
            evaluatedById: actorId,
          },
        });
        rows.push(row);
      }

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_READINESS_EVALUATED',
          entityName: 'AuthenticReadinessEvaluation',
          entityId: dto.datasetVersionId ?? dto.track,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            track: dto.track,
            datasetId: dto.datasetId ?? null,
            datasetVersionId: dto.datasetVersionId ?? null,
            policyVersion: READINESS_POLICY_VERSION,
            validatorVersion: READINESS_VALIDATOR_VERSION,
            decisions: {
              AUTHENTIC_DATA_AVAILABILITY: availStatus,
              RAG_READINESS: ragStatus,
              FINETUNING_READINESS: ftStatus,
              BENCHMARK_READINESS: benchStatus,
            },
          },
        },
      });

      return rows;
    });

    return {
      track: dto.track,
      datasetVersionId: dto.datasetVersionId ?? null,
      policyVersion: READINESS_POLICY_VERSION,
      validatorVersion: READINESS_VALIDATOR_VERSION,
      decisions: {
        AUTHENTIC_DATA_AVAILABILITY: availStatus,
        RAG_READINESS: ragStatus,
        FINETUNING_READINESS: ftStatus,
        BENCHMARK_READINESS: benchStatus,
      },
      evaluations: createdRows,
    };
  }

  /**
   * Lists immutable readiness evaluations strictly scoped by Track A/B RBAC.
   */
  async listReadinessEvaluations(params: {
    query: ListReadinessEvaluationsQueryDto;
    actorRole: UserRole;
  }) {
    const effectiveTrack = this.resolveReadableTrack(params.actorRole, params.query.track);
    const where: Prisma.AuthenticReadinessEvaluationWhereInput = {
      ...(effectiveTrack ? { track: effectiveTrack } : {}),
      ...(params.query.intendedUse ? { intendedUse: params.query.intendedUse } : {}),
      ...(params.query.datasetVersionId ? { datasetVersionId: params.query.datasetVersionId } : {}),
    };

    const [total, items] = await Promise.all([
      this.prisma.authenticReadinessEvaluation.count({ where }),
      this.prisma.authenticReadinessEvaluation.findMany({
        where,
        orderBy: { evaluatedAt: 'desc' },
        take: params.query.limit ?? 20,
      }),
    ]);

    return { total, items };
  }
}
