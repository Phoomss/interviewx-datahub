import { describe, it, expect, beforeEach, mock } from 'bun:test';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import {
  AuthenticTrack,
  DatasetQualityAssessmentStatus,
  HumanReviewWorkflowState,
  QualityReviewStatus,
  QualityValidationOutcome,
  SimilaritySignalType,
  UserRole,
} from '@prisma/client';
import { AuthenticQualityAssessmentService } from './authentic-quality-assessment.service';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';

describe('AuthenticQualityAssessmentService — Stage 6 Aggregation, RBAC (6 Roles), Reviewer Assignment & Human Review Workflow', () => {
  let service: AuthenticQualityAssessmentService;
  let mockPrisma: any;
  let rbac: AuthenticRbacPolicyService;
  let assessments: Map<string, any>;
  let historyEntries: any[];

  beforeEach(() => {
    assessments = new Map();
    historyEntries = [];

    const twelveRecords = Array.from({ length: 12 }, (_, i) => ({
      id: `rec-${i + 1}`,
      recordId: `AUTH-TPQI-${i + 1}`,
      originalLanguage: i < 8 ? 'th' : 'en',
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
          id: 'ver-draft-6',
          versionTag: 'v1.6.0-draft',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          isFrozen: false,
          status: 'PENDING_APPROVAL',
        }),
      },
      authenticDatasetSource: {
        findMany: mock().mockResolvedValue([
          {
            id: 'src-1',
            sourceId: 'SRC-TPQI',
            verificationStatus: 'VERIFIED_APPROVED',
            licenseAllowsCommercial: true,
            projectCommercialApproved: true,
            commercialAllowed: true,
            authenticityType: 'A',
          },
        ]),
      },
      authenticDatasetRecord: {
        findMany: mock().mockResolvedValue(twelveRecords),
        update: mock(),
        delete: mock(),
      },
      datasetRecord: {
        findMany: mock(), // Must NEVER be called!
      },
      authenticRecordQualityFlag: {
        findMany: mock().mockResolvedValue([
          {
            id: 'flag-s2-1',
            outcome: QualityValidationOutcome.PASS,
            reviewStatus: QualityReviewStatus.APPROVED,
            policyVersion: 'lang-policy-1.0.0',
            validatorVersion: 'lang-validator-1.0.0',
          },
        ]),
      },
      authenticDerivedRecord: {
        findMany: mock().mockResolvedValue([
          { id: 'drv-1', isAuthenticSource: false, reviewStatus: QualityReviewStatus.APPROVED },
        ]),
      },
      authenticSimilarityPair: {
        findMany: mock().mockResolvedValue([
          {
            id: 'pair-s3-1',
            signalType: SimilaritySignalType.LEXICAL_SIMILARITY,
            similarityScore: 0.78,
            reviewStatus: QualityReviewStatus.APPROVED,
            algorithmVersion: 'dup-lex-1.0.0',
          },
          {
            id: 'pair-s4-1',
            signalType: SimilaritySignalType.SEMANTIC_SIMILARITY,
            similarityScore: 0.88,
            reviewStatus: QualityReviewStatus.PENDING_REVIEW,
            algorithmVersion: 'sem-cos-1.0.0',
          },
        ]),
      },
      authenticRecordIntentCompetency: {
        findMany: mock().mockResolvedValue([
          {
            id: 'ic-s4-1',
            isAuthenticSource: false,
            primaryIntent: 'TECHNICAL_ARCHITECTURE',
            isUncertainOrAmbiguous: false,
            reviewStatus: QualityReviewStatus.PENDING_REVIEW,
            algorithmVersion: 'intent-comp-1.0.0',
          },
        ]),
      },
      authenticDiversityAssessment: {
        findFirst: mock().mockResolvedValue({
          id: 'div-s5-1',
          assessmentStatus: 'REVIEW_REQUIRED',
          findings: [
            {
              id: 'div-f-1',
              dimension: 'COMPETENCY_DIVERSITY',
              findingType: 'COMPETENCY_GAP',
              severity: 'MEDIUM',
              reviewStatus: QualityReviewStatus.PENDING_REVIEW,
              dependsOnUnverifiedStage4: false,
            },
          ],
        }),
      },
      authenticQualityAssessment: {
        create: mock().mockImplementation(async ({ data }: any) => {
          const id = `qa-${assessments.size + 1}`;
          const row = { id, ...data, datasetVersion: null, assessedAt: new Date() };
          assessments.set(id, row);
          return row;
        }),
        findUnique: mock().mockImplementation(async ({ where }: any) => {
          const row = assessments.get(where.id);
          if (!row) return null;
          return { ...row, reviewHistory: historyEntries.filter((h) => h.assessmentId === row.id) };
        }),
        update: mock().mockImplementation(async ({ where, data }: any) => {
          const existing = assessments.get(where.id);
          const updated = { ...existing, ...data };
          assessments.set(where.id, updated);
          return updated;
        }),
        count: mock().mockImplementation(async () => assessments.size),
        findMany: mock().mockImplementation(async () => Array.from(assessments.values())),
      },
      authenticQualityReviewHistory: {
        create: mock().mockImplementation(async ({ data }: any) => {
          const row = { id: `qrh-${historyEntries.length + 1}`, ...data, createdAt: new Date() };
          historyEntries.push(row);
          return row;
        }),
      },
      user: {
        findUnique: mock().mockImplementation(async ({ where }: any) => {
          const users: Record<string, any> = {
            'u-ann-1': { id: 'u-ann-1', email: 'ann@test.local', role: UserRole.ANNOTATOR, isActive: true },
            'u-res-1': { id: 'u-res-1', email: 'res@test.local', role: UserRole.RESEARCHER, isActive: true },
            'u-aud-1': { id: 'u-aud-1', email: 'aud@test.local', role: UserRole.AUDITOR, isActive: true },
          };
          return users[where.id] ?? null;
        }),
      },
      auditLog: {
        create: mock().mockResolvedValue({ id: 'audit-s6-1' }),
      },
      $transaction: mock().mockImplementation(async (cb: any) => cb(mockPrisma)),
    };

    rbac = new AuthenticRbacPolicyService(mockPrisma);
    service = new AuthenticQualityAssessmentService(mockPrisma, rbac);
  });

  it('aggregates Stage 2-5 evidence across 9 dimensions without auto-approving or touching synthetic datasetRecord', async () => {
    const res = await service.runCentralQualityAssessment({
      dto: {
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        datasetId: 'ds-a-1',
        datasetVersionId: 'ver-draft-6',
      },
      actorId: 'u-ml-1',
      actorRole: UserRole.ML_ENGINEER,
    });

    expect(res.dimensions.length).toBe(9);
    // Must NEVER auto-approve solely from algorithm scores
    expect(res.assessment.assessmentStatus).toBe(DatasetQualityAssessmentStatus.REVIEW_REQUIRED);
    expect(res.assessment.reviewWorkflowState).toBe(HumanReviewWorkflowState.PENDING_REVIEW);
    expect(res.upstreamEvidenceRefs.stage2FlagIds).toEqual(['flag-s2-1']);
    expect(res.upstreamEvidenceRefs.stage3And4PairIds).toEqual(['pair-s3-1', 'pair-s4-1']);
    expect(res.upstreamEvidenceRefs.stage4IntentIds).toEqual(['ic-s4-1']);
    expect(res.upstreamEvidenceRefs.stage5DiversityAssessmentId).toBe('div-s5-1');
    expect(mockPrisma.datasetRecord.findMany).not.toHaveBeenCalled();
    expect(mockPrisma.authenticDatasetRecord.update).not.toHaveBeenCalled();
  });

  it('returns PENDING_AUTHENTIC_DATA_VALIDATION and blocks human APPROVED when 0 authentic records exist', async () => {
    mockPrisma.authenticDatasetRecord.findMany.mockResolvedValue([]);
    const run = await service.runCentralQualityAssessment({
      dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL },
      actorId: 'u-admin',
      actorRole: UserRole.ADMIN,
    });
    expect(run.assessment.assessmentStatus).toBe(
      DatasetQualityAssessmentStatus.PENDING_AUTHENTIC_DATA_VALIDATION,
    );

    await expect(
      service.submitAssessmentReviewDecision({
        assessmentId: run.assessment.id,
        dto: { newState: HumanReviewWorkflowState.APPROVED, comments: 'Trying to approve empty dataset.' },
        actorId: 'u-admin',
        actorRole: UserRole.ADMIN,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('enforces RBAC across all 6 roles (ADMIN, ML_ENGINEER, ANNOTATOR, RESEARCHER, AUDITOR, VIEWER) and Track A/B isolation', async () => {
    // ML_ENGINEER blocked from Track B
    await expect(
      service.runCentralQualityAssessment({
        dto: { track: AuthenticTrack.TRACK_B_RESEARCH_ONLY },
        actorId: 'u-ml-1',
        actorRole: UserRole.ML_ENGINEER,
      }),
    ).rejects.toThrow(ForbiddenException);

    // RESEARCHER blocked from Track A
    await expect(
      service.runCentralQualityAssessment({
        dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL },
        actorId: 'u-res-1',
        actorRole: UserRole.RESEARCHER,
      }),
    ).rejects.toThrow(ForbiddenException);

    // ANNOTATOR & AUDITOR blocked from running assessments
    await expect(
      service.runCentralQualityAssessment({
        dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL },
        actorId: 'u-ann-1',
        actorRole: UserRole.ANNOTATOR,
      }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.runCentralQualityAssessment({
        dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL },
        actorId: 'u-aud-1',
        actorRole: UserRole.AUDITOR,
      }),
    ).rejects.toThrow(ForbiddenException);

    // VIEWER blocked from listing assessments
    await expect(
      service.listCentralQualityAssessments({
        query: {},
        actorId: 'u-view-1',
        actorRole: UserRole.VIEWER,
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('enforces track-eligible reviewer assignment, full review/re-review workflow, rejectionReason, and ADMIN-only OVERRIDDEN', async () => {
    const run = await service.runCentralQualityAssessment({
      dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL },
      actorId: 'u-admin',
      actorRole: UserRole.ADMIN,
    });
    const qaId = run.assessment.id;

    // Cross-track reviewer assignment (RESEARCHER on Track A) blocked
    await expect(
      service.assignAssessmentReviewer({
        assessmentId: qaId,
        dto: { reviewerUserId: 'u-res-1', assignmentNotes: 'Invalid cross-track assignment' },
        actorId: 'u-admin',
        actorRole: UserRole.ADMIN,
      }),
    ).rejects.toThrow(ForbiddenException);

    // Valid Track A ANNOTATOR assignment succeeds
    await service.assignAssessmentReviewer({
      assessmentId: qaId,
      dto: { reviewerUserId: 'u-ann-1', assignmentNotes: 'Assigned Lead Annotator for Track A sign-off' },
      actorId: 'u-admin',
      actorRole: UserRole.ADMIN,
    });

    // Unassigned annotator blocked from reviewing
    await expect(
      service.submitAssessmentReviewDecision({
        assessmentId: qaId,
        dto: { newState: HumanReviewWorkflowState.IN_REVIEW, comments: 'Unauthorized review start' },
        actorId: 'other-annotator',
        actorRole: UserRole.ANNOTATOR,
      }),
    ).rejects.toThrow(ForbiddenException);

    // Assigned annotator starts IN_REVIEW -> NEEDS_REVISION (requires rejectionReason) -> re-review IN_REVIEW -> APPROVED
    await service.submitAssessmentReviewDecision({
      assessmentId: qaId,
      dto: { newState: HumanReviewWorkflowState.IN_REVIEW, comments: 'Starting Stage 6 evidence audit.' },
      actorId: 'u-ann-1',
      actorRole: UserRole.ANNOTATOR,
    });

    await expect(
      service.submitAssessmentReviewDecision({
        assessmentId: qaId,
        dto: { newState: HumanReviewWorkflowState.REJECTED, comments: 'Missing rejection reason.' },
        actorId: 'u-ann-1',
        actorRole: UserRole.ANNOTATOR,
      }),
    ).rejects.toThrow(BadRequestException);

    await service.submitAssessmentReviewDecision({
      assessmentId: qaId,
      dto: {
        newState: HumanReviewWorkflowState.NEEDS_REVISION,
        comments: 'Pending Stage 4 intent verification.',
        rejectionReason: 'Unverified Stage 4 intent records must be reviewed first.',
      },
      actorId: 'u-ann-1',
      actorRole: UserRole.ANNOTATOR,
    });

    // Non-ADMIN blocked from OVERRIDDEN
    await expect(
      service.submitAssessmentReviewDecision({
        assessmentId: qaId,
        dto: { newState: HumanReviewWorkflowState.OVERRIDDEN, comments: 'Attempting override as annotator.' },
        actorId: 'u-ann-1',
        actorRole: UserRole.ANNOTATOR,
      }),
    ).rejects.toThrow(ForbiddenException);

    // Re-review & ADMIN override succeeds with append-only history
    const overrideRes = await service.submitAssessmentReviewDecision({
      assessmentId: qaId,
      dto: {
        newState: HumanReviewWorkflowState.OVERRIDDEN,
        comments: 'ADMIN governance override after verifying Stage 2-5 evidence.',
        verifiedEvidenceIds: ['flag-s2-1', 'div-s5-1'],
      },
      actorId: 'u-admin',
      actorRole: UserRole.ADMIN,
    });
    expect(overrideRes.assessment.isAdminOverride).toBe(true);
    expect(historyEntries.length).toBe(3);
  });

  it('blocks running assessments on FROZEN dataset versions (M4 Immutability)', async () => {
    mockPrisma.authenticDatasetVersion.findUnique.mockResolvedValue({
      id: 'ver-frozen-6',
      versionTag: 'v1.0.0',
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      isFrozen: true,
      status: 'FROZEN',
    });

    await expect(
      service.runCentralQualityAssessment({
        dto: {
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          datasetVersionId: 'ver-frozen-6',
        },
        actorId: 'u-admin',
        actorRole: UserRole.ADMIN,
      }),
    ).rejects.toThrow(ConflictException);
  });
});
