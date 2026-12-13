import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AuthenticTrack,
  InterviewDatasetLifecycle,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { computeNormalizedContentHash, normalizeInterviewText } from './deduplication.service';
import {
  DEFAULT_INTERVIEW_QUALITY_POLICY,
  INTERVIEW_QUALITY_POLICY_VERSION,
} from '../authentic/authentic-quality-policy.config';
import { SINGLE_JOB_DOMAIN_POLICY } from '../authentic/domain-scope.config';
import {
  CreateEvaluationCaseDto,
  CreateInterviewQuestionDto,
  CreateReferenceAnswerDto,
  CreateRoleCompetencyDto,
  CreateRubricAnchorDto,
  CreateTechnicalKnowledgeDto,
  InterviewDatasetFamily,
  SubmitExpertReviewDto,
} from './dto/interview-datasets.dto';

const ALLOWED_LIFECYCLE_TRANSITIONS: Record<
  InterviewDatasetLifecycle,
  ReadonlySet<InterviewDatasetLifecycle>
> = {
  RAW: new Set(['EXTRACTED', 'NORMALIZED', 'REJECTED']),
  EXTRACTED: new Set(['NORMALIZED', 'REJECTED']),
  NORMALIZED: new Set(['AUTOMATED_VALIDATION', 'VALIDATED', 'NEEDS_REVISION', 'REJECTED']),
  AUTOMATED_VALIDATION: new Set(['VALIDATED', 'NEEDS_REVISION', 'REJECTED']),
  NEEDS_REVISION: new Set(['NORMALIZED', 'AUTOMATED_VALIDATION', 'VALIDATED', 'REJECTED']),
  VALIDATED: new Set(['EXPERT_REVIEW', 'PENDING_REVIEW', 'NEEDS_REVISION']),
  PENDING_REVIEW: new Set(['EXPERT_REVIEW', 'APPROVED', 'NEEDS_REVISION', 'REJECTED']),
  EXPERT_REVIEW: new Set(['APPROVED', 'NEEDS_REVISION', 'REJECTED', 'PENDING_REVIEW']),
  APPROVED: new Set(['PUBLISHED', 'NEEDS_REVISION', 'DEPRECATED']),
  PUBLISHED: new Set(['DEPRECATED', 'ARCHIVED']),
  REJECTED: new Set(['NEEDS_REVISION', 'ARCHIVED']),
  DEPRECATED: new Set(['ARCHIVED']),
  ARCHIVED: new Set([]),
};

@Injectable()
export class InterviewDatasetsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDomainOverview() {
    const [ds01, ds02, ds03, ds04, ds05, ds06, bundles] = await Promise.all([
      this.prisma.interviewRoleCompetency.groupBy({ by: ['lifecycleStatus'], _count: true }),
      this.prisma.interviewTechnicalKnowledge.groupBy({ by: ['lifecycleStatus'], _count: true }),
      this.prisma.interviewQuestionBankItem.groupBy({ by: ['lifecycleStatus'], _count: true }),
      this.prisma.interviewRubricAnchor.groupBy({ by: ['lifecycleStatus'], _count: true }),
      this.prisma.interviewReferenceAnswer.groupBy({ by: ['lifecycleStatus'], _count: true }),
      this.prisma.interviewEvaluationCase.groupBy({ by: ['lifecycleStatus'], _count: true }),
      this.prisma.coreDatasetExportBundle.count(),
    ]);

    return {
      domainPolicy: SINGLE_JOB_DOMAIN_POLICY,
      qualityPolicy: {
        version: INTERVIEW_QUALITY_POLICY_VERSION,
        ...DEFAULT_INTERVIEW_QUALITY_POLICY,
      },
      countsByFamily: {
        DS01_ROLE_COMPETENCY: ds01,
        DS02_TECHNICAL_KNOWLEDGE: ds02,
        DS03_QUESTION_BANK: ds03,
        DS04_RUBRIC_ANCHOR: ds04,
        DS05_REFERENCE_ANSWER: ds05,
        DS06_EVALUATION_CASE: ds06,
      },
      exportedBundleCount: bundles,
    };
  }

  async listByFamily(family: InterviewDatasetFamily, status?: InterviewDatasetLifecycle) {
    const where = status ? { lifecycleStatus: status } : {};
    switch (family) {
      case InterviewDatasetFamily.DS01_ROLE_COMPETENCY:
        return this.prisma.interviewRoleCompetency.findMany({ where, orderBy: { createdAt: 'desc' } });
      case InterviewDatasetFamily.DS02_TECHNICAL_KNOWLEDGE:
        return this.prisma.interviewTechnicalKnowledge.findMany({ where, orderBy: { createdAt: 'desc' } });
      case InterviewDatasetFamily.DS03_QUESTION_BANK:
        return this.prisma.interviewQuestionBankItem.findMany({ where, orderBy: { createdAt: 'desc' } });
      case InterviewDatasetFamily.DS04_RUBRIC_ANCHOR:
        return this.prisma.interviewRubricAnchor.findMany({ where, orderBy: { createdAt: 'desc' } });
      case InterviewDatasetFamily.DS05_REFERENCE_ANSWER:
        return this.prisma.interviewReferenceAnswer.findMany({ where, orderBy: { createdAt: 'desc' } });
      case InterviewDatasetFamily.DS06_EVALUATION_CASE:
        return this.prisma.interviewEvaluationCase.findMany({ where, orderBy: { createdAt: 'desc' } });
    }
  }

  async createRoleCompetency(dto: CreateRoleCompetencyDto, actorId: string) {
    const created = await this.prisma.interviewRoleCompetency.create({
      data: {
        roleId: dto.roleId,
        roleName: dto.roleName,
        careerStage: dto.careerStage,
        jobDescription: dto.jobDescription,
        competencyId: dto.competencyId,
        knowledgeScope: dto.knowledgeScope ?? 'ROLE_SPECIFIC',
        requiredSkillsJson: dto.requiredSkills as Prisma.InputJsonValue,
        skillLevel: dto.skillLevel ?? 'FOUNDATIONAL',
        sourceRefsJson: (dto.sourceRefs ?? []) as Prisma.InputJsonValue,
        lifecycleStatus: 'NORMALIZED',
        version: dto.version ?? '0.1.0',
      },
    });
    await this.recordAudit(actorId, 'DS01_CREATED', 'InterviewRoleCompetency', created.id, { roleId: dto.roleId });
    return created;
  }

  async createTechnicalKnowledge(dto: CreateTechnicalKnowledgeDto, actorId: string) {
    const created = await this.prisma.interviewTechnicalKnowledge.create({
      data: {
        knowledgeId: dto.knowledgeId,
        topicDomain: dto.topicDomain,
        scopeType: dto.scopeType,
        applicableRolesJson: dto.applicableRoles as Prisma.InputJsonValue,
        competencyId: dto.competencyId,
        locale: dto.locale ?? 'en',
        summary: dto.summary,
        keyConceptsJson: dto.keyConcepts as Prisma.InputJsonValue,
        misconceptionsJson: (dto.misconceptions ?? []) as Prisma.InputJsonValue,
        sourceRefsJson: (dto.sourceRefs ?? []) as Prisma.InputJsonValue,
        licenseTrack: dto.licenseTrack ?? AuthenticTrack.TRACK_A_COMMERCIAL,
        lifecycleStatus: 'NORMALIZED',
        version: dto.version ?? '0.1.0',
      },
    });
    await this.recordAudit(actorId, 'DS02_CREATED', 'InterviewTechnicalKnowledge', created.id, { knowledgeId: dto.knowledgeId });
    return created;
  }

  async createInterviewQuestion(dto: CreateInterviewQuestionDto, actorId: string) {
    const normalizedQuestion = normalizeInterviewText(dto.questionText);
    const created = await this.prisma.interviewQuestionBankItem.create({
      data: {
        questionId: dto.questionId,
        roleId: dto.roleId,
        careerStage: dto.careerStage,
        questionType: dto.questionType,
        competencyId: dto.competencyId,
        knowledgeRefsJson: (dto.knowledgeRefs ?? []) as Prisma.InputJsonValue,
        difficulty: dto.difficulty ?? 'BASIC',
        locale: dto.locale ?? 'en',
        questionText: normalizedQuestion,
        normalizedContentHash: computeNormalizedContentHash(normalizedQuestion),
        expectedConceptsJson: dto.expectedConcepts as Prisma.InputJsonValue,
        followUpQuestionsJson: (dto.followUpQuestions ?? []) as Prisma.InputJsonValue,
        rubricId: dto.rubricId ?? 'RUBRIC-SW-ENTRY-V1',
        sourceRefsJson: (dto.sourceRefs ?? []) as Prisma.InputJsonValue,
        lifecycleStatus: 'NORMALIZED',
        version: dto.version ?? '0.1.0',
        createdById: actorId,
      },
    });
    await this.recordAudit(actorId, 'DS03_CREATED', 'InterviewQuestionBankItem', created.id, { questionId: dto.questionId });
    return created;
  }

  async createRubricAnchor(dto: CreateRubricAnchorDto, actorId: string) {
    const created = await this.prisma.interviewRubricAnchor.create({
      data: {
        rubricId: dto.rubricId,
        rubricVersion: dto.rubricVersion ?? '1.0.0',
        evaluationDimension: dto.evaluationDimension,
        dimensionDescription: dto.dimensionDescription,
        scoringScale: '0-100',
        scoreAnchorsJson: dto.scoreAnchors as Prisma.InputJsonValue,
        evidenceCriteriaJson: dto.evidenceCriteria as Prisma.InputJsonValue,
        examplesJson: (dto.examples ?? []) as Prisma.InputJsonValue,
        lifecycleStatus: 'NORMALIZED',
      },
    });
    await this.recordAudit(actorId, 'DS04_CREATED', 'InterviewRubricAnchor', created.id, {
      rubricId: dto.rubricId,
      dimension: dto.evaluationDimension,
    });
    return created;
  }

  async createReferenceAnswer(dto: CreateReferenceAnswerDto, actorId: string) {
    if (!dto.acceptableAlternatives || dto.acceptableAlternatives.length === 0) {
      throw new BadRequestException('DS05 requires at least 1 acceptable alternative answer.');
    }
    if (dto.answerStructure === 'STAR' && !dto.starComponents) {
      throw new BadRequestException('DS05 requires starComponents when answerStructure is STAR.');
    }
    const created = await this.prisma.interviewReferenceAnswer.create({
      data: {
        referenceId: dto.referenceId,
        questionId: dto.questionId,
        locale: dto.locale ?? 'en',
        referenceAnswer: dto.referenceAnswer,
        expectedConceptsJson: dto.expectedConcepts as Prisma.InputJsonValue,
        keyPointsJson: dto.keyPoints as Prisma.InputJsonValue,
        answerStructure: dto.answerStructure ?? 'CONCEPT_EXPLANATION',
        starComponentsJson: (dto.starComponents ?? null) as Prisma.InputJsonValue,
        acceptableAlternativesJson: dto.acceptableAlternatives as Prisma.InputJsonValue,
        commonMistakesJson: (dto.commonMistakes ?? []) as Prisma.InputJsonValue,
        sourceRefsJson: (dto.sourceRefs ?? []) as Prisma.InputJsonValue,
        lifecycleStatus: 'NORMALIZED',
        version: dto.version ?? '0.1.0',
      },
    });
    await this.recordAudit(actorId, 'DS05_CREATED', 'InterviewReferenceAnswer', created.id, { referenceId: dto.referenceId });
    return created;
  }

  async createEvaluationCase(dto: CreateEvaluationCaseDto, actorId: string) {
    const created = await this.prisma.interviewEvaluationCase.create({
      data: {
        evaluationCaseId: dto.evaluationCaseId,
        questionId: dto.questionId,
        candidateAnswer: dto.candidateAnswer,
        rubricVersion: dto.rubricVersion ?? '1.0.0',
        humanScore: dto.humanScore ?? null,
        humanDimensionScoresJson: (dto.humanDimensionScores ?? null) as Prisma.InputJsonValue,
        expertFeedback: dto.expertFeedback ?? null,
        aiScore: dto.aiScore ?? null,
        aiDimensionScoresJson: (dto.aiDimensionScores ?? null) as Prisma.InputJsonValue,
        aiFeedback: dto.aiFeedback ?? null,
        errorCategory: dto.errorCategory ?? null,
        isGoldStandard: false, // Governance invariant: never Gold Standard without Expert Review
        lifecycleStatus: 'NORMALIZED',
        evaluationVersion: dto.evaluationVersion ?? '0.1.0',
      },
    });
    await this.recordAudit(actorId, 'DS06_CREATED', 'InterviewEvaluationCase', created.id, {
      evaluationCaseId: dto.evaluationCaseId,
    });
    return created;
  }

  /**
   * Automated Validation Gate: transitions record to VALIDATED or NEEDS_REVISION.
   * NEVER auto-approves to APPROVED or PUBLISHED.
   */
  async runAutomatedValidation(
    family: InterviewDatasetFamily,
    id: string,
    actorId: string,
  ) {
    const record = await this.findRecordOrThrow(family, id);
    if (record.lifecycleStatus === 'PUBLISHED') {
      throw new ConflictException('Cannot re-validate a PUBLISHED immutable record.');
    }

    const errors: string[] = [];
    const sourceRefs = (record as { sourceRefsJson?: unknown }).sourceRefsJson;
    if (
      family !== InterviewDatasetFamily.DS04_RUBRIC_ANCHOR &&
      family !== InterviewDatasetFamily.DS06_EVALUATION_CASE &&
      (!Array.isArray(sourceRefs) || sourceRefs.length === 0)
    ) {
      errors.push('Missing sourceRefs provenance');
    }

    const nextStatus: InterviewDatasetLifecycle =
      errors.length === 0 ? 'VALIDATED' : 'NEEDS_REVISION';

    this.assertValidTransition(record.lifecycleStatus, nextStatus);

    const updated = await this.updateLifecycle(family, id, {
      lifecycleStatus: nextStatus,
    });
    await this.recordAudit(actorId, 'DS_AUTOMATED_VALIDATION', family, id, {
      previousStatus: record.lifecycleStatus,
      nextStatus,
      errors,
    });
    return {
      record: updated,
      automatedValidationPassed: errors.length === 0,
      autoApproved: false,
      errors,
    };
  }

  /**
   * Mandatory Human / Expert Review Gate.
   * Records explicit reviewer ID, notes, and enforces Gold Standard invariant on DS06.
   */
  async submitExpertReview(
    family: InterviewDatasetFamily,
    id: string,
    dto: SubmitExpertReviewDto,
    reviewerId: string,
  ) {
    const record = await this.findRecordOrThrow(family, id);
    if (record.lifecycleStatus === 'PUBLISHED') {
      throw new ConflictException('PUBLISHED records are immutable and cannot be re-reviewed.');
    }

    // Separation of duties: record creator cannot self-approve when independent review is required
    const creatorId = (record as { createdById?: string | null }).createdById;
    if (dto.decision === 'APPROVED' && creatorId && creatorId === reviewerId) {
      throw new ForbiddenException(
        'Separation of duties: record creator cannot self-approve. An independent SME reviewer is required.',
      );
    }

    if (
      dto.decision === 'APPROVED' &&
      record.lifecycleStatus !== 'VALIDATED' &&
      record.lifecycleStatus !== 'EXPERT_REVIEW' &&
      record.lifecycleStatus !== 'PENDING_REVIEW'
    ) {
      throw new BadRequestException(
        `Record must pass AUTOMATED_VALIDATION (status VALIDATED) before Expert Approval. Current: ${record.lifecycleStatus}`,
      );
    }

    const targetStatus: InterviewDatasetLifecycle = dto.decision;
    this.assertValidTransition(record.lifecycleStatus, targetStatus);

    const updateData: Record<string, unknown> = {
      lifecycleStatus: targetStatus,
      expertReviewerId: reviewerId,
      reviewedAt: new Date(),
    };
    if (family !== InterviewDatasetFamily.DS06_EVALUATION_CASE) {
      updateData.expertReviewNotes = dto.reviewNotes;
    } else {
      updateData.expertFeedback = dto.reviewNotes;
      updateData.isGoldStandard = Boolean(dto.markGoldStandard && targetStatus === 'APPROVED');
    }

    const updated = await this.updateLifecycle(family, id, updateData);
    if (this.prisma.interviewExpertReviewHistory?.create) {
      await this.prisma.interviewExpertReviewHistory.create({
        data: {
          datasetFamily: family,
          recordId: id,
          reviewerId,
          previousStatus: record.lifecycleStatus,
          newStatus: targetStatus,
          reviewNotes: dto.reviewNotes,
        },
      });
    }
    await this.recordAudit(reviewerId, 'DS_EXPERT_REVIEW', family, id, {
      previousStatus: record.lifecycleStatus,
      newStatus: targetStatus,
      reviewNotes: dto.reviewNotes,
    });
    return updated;
  }

  private assertValidTransition(
    current: InterviewDatasetLifecycle,
    next: InterviewDatasetLifecycle,
  ): void {
    if (current === next) return;
    const allowed = ALLOWED_LIFECYCLE_TRANSITIONS[current];
    if (!allowed || !allowed.has(next)) {
      throw new ConflictException(
        `Invalid lifecycle transition from '${current}' to '${next}'.`,
      );
    }
  }

  private async findRecordOrThrow(family: InterviewDatasetFamily, id: string) {
    let row: { id: string; lifecycleStatus: InterviewDatasetLifecycle; [k: string]: unknown } | null = null;
    switch (family) {
      case InterviewDatasetFamily.DS01_ROLE_COMPETENCY:
        row = await this.prisma.interviewRoleCompetency.findUnique({ where: { id } });
        break;
      case InterviewDatasetFamily.DS02_TECHNICAL_KNOWLEDGE:
        row = await this.prisma.interviewTechnicalKnowledge.findUnique({ where: { id } });
        break;
      case InterviewDatasetFamily.DS03_QUESTION_BANK:
        row = await this.prisma.interviewQuestionBankItem.findUnique({ where: { id } });
        break;
      case InterviewDatasetFamily.DS04_RUBRIC_ANCHOR:
        row = await this.prisma.interviewRubricAnchor.findUnique({ where: { id } });
        break;
      case InterviewDatasetFamily.DS05_REFERENCE_ANSWER:
        row = await this.prisma.interviewReferenceAnswer.findUnique({ where: { id } });
        break;
      case InterviewDatasetFamily.DS06_EVALUATION_CASE:
        row = await this.prisma.interviewEvaluationCase.findUnique({ where: { id } });
        break;
    }
    if (!row) {
      throw new NotFoundException(`Record '${id}' in family '${family}' not found.`);
    }
    return row;
  }

  private async updateLifecycle(
    family: InterviewDatasetFamily,
    id: string,
    data: Record<string, unknown>,
  ) {
    switch (family) {
      case InterviewDatasetFamily.DS01_ROLE_COMPETENCY:
        return this.prisma.interviewRoleCompetency.update({ where: { id }, data });
      case InterviewDatasetFamily.DS02_TECHNICAL_KNOWLEDGE:
        return this.prisma.interviewTechnicalKnowledge.update({ where: { id }, data });
      case InterviewDatasetFamily.DS03_QUESTION_BANK:
        return this.prisma.interviewQuestionBankItem.update({ where: { id }, data });
      case InterviewDatasetFamily.DS04_RUBRIC_ANCHOR:
        return this.prisma.interviewRubricAnchor.update({ where: { id }, data });
      case InterviewDatasetFamily.DS05_REFERENCE_ANSWER:
        return this.prisma.interviewReferenceAnswer.update({ where: { id }, data });
      case InterviewDatasetFamily.DS06_EVALUATION_CASE:
        return this.prisma.interviewEvaluationCase.update({ where: { id }, data });
    }
  }

  private async recordAudit(
    userId: string,
    action: string,
    entityName: string,
    entityId: string,
    payloadDiff: Record<string, unknown>,
  ) {
    await this.prisma.auditLog.create({
      data: {
        userId,
        action,
        entityName,
        entityId,
        payloadDiff: payloadDiff as Prisma.InputJsonValue,
      },
    });
  }
}
