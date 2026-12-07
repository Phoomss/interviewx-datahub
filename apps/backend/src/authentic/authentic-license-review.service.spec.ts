import { describe, it, expect, mock } from 'bun:test';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import {
  AuthenticClass,
  AuthenticLicenseDecision,
  AuthenticSourceVerificationStatus,
  AuthenticTrack,
  UserRole,
} from '@prisma/client';
import { AuthenticLicenseReviewService } from './authentic-license-review.service';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';

function makeLicenseHarness(initialSource: any) {
  let sourceRow = { ...initialSource };
  const reviews: any[] = [];
  const auditLogs: any[] = [];

  const prisma: any = {
    authenticDatasetSource: {
      findUnique: mock(async () => ({ ...sourceRow })),
      update: mock(async ({ data }: any) => {
        sourceRow = { ...sourceRow, ...data };
        return { ...sourceRow };
      }),
    },
    authenticLicenseReview: {
      create: mock(async ({ data }: any) => {
        const row = { id: `rev-${reviews.length + 1}`, ...data };
        reviews.push(row);
        return row;
      }),
      findMany: mock(async () => reviews),
    },
    auditLog: {
      create: mock(async ({ data }: any) => {
        const row = { id: `audit-${auditLogs.length + 1}`, ...data };
        auditLogs.push(row);
        return row;
      }),
    },
    $transaction: mock(async (cb: any) => cb(prisma)),
  };

  const rbac = new AuthenticRbacPolicyService(prisma);
  const service = new AuthenticLicenseReviewService(prisma, rbac);
  return { service, reviews, auditLogs, getSource: () => sourceRow };
}

describe('AuthenticLicenseReviewService (Dual Commercial Flags, RBAC & Audit)', () => {
  const basePendingSource = {
    id: 'src-uuid-1',
    sourceId: 'SRC-A-ONET-31',
    authenticityType: AuthenticClass.A,
    track: AuthenticTrack.PENDING_REVIEW,
    verificationStatus: AuthenticSourceVerificationStatus.PENDING_LICENSE_REVIEW,
    licenseAllowsCommercial: false,
    projectCommercialApproved: false,
    commercialAllowed: false,
  };

  it('blocks ML_ENGINEER, AUDITOR, RESEARCHER, ANNOTATOR, and VIEWER from submitting license reviews', async () => {
    const { service } = makeLicenseHarness(basePendingSource);

    for (const role of [
      UserRole.ML_ENGINEER,
      UserRole.AUDITOR,
      UserRole.RESEARCHER,
      UserRole.ANNOTATOR,
      UserRole.VIEWER,
    ]) {
      await expect(
        service.submitLicenseReview({
          sourceId: 'SRC-A-ONET-31',
          reviewerId: 'user-x',
          actorRole: role,
          dto: {
            decision: AuthenticLicenseDecision.APPROVE_COMMERCIAL,
            licenseAllowsCommercial: true,
            projectCommercialApproved: true,
            reviewNotes: 'Unauthorized attempt to override license approval',
          },
        }),
      ).rejects.toThrow(ForbiddenException);
    }
  });

  it('enforces strict separation of licenseAllowsCommercial vs projectCommercialApproved', async () => {
    const { service, reviews, auditLogs } = makeLicenseHarness(basePendingSource);

    // Impossible: projectCommercialApproved=true when external license prohibits commercial use
    await expect(
      service.submitLicenseReview({
        sourceId: 'SRC-A-ONET-31',
        reviewerId: 'admin-1',
        actorRole: UserRole.ADMIN,
        dto: {
          decision: AuthenticLicenseDecision.APPROVE_COMMERCIAL,
          licenseAllowsCommercial: false,
          projectCommercialApproved: true,
          reviewNotes: 'Invalid: cannot approve commercial if license forbids it',
        },
      }),
    ).rejects.toThrow(BadRequestException);

    // Case: external license allows commercial, but project has NOT approved it yet (KEEP_PENDING)
    const pendingRes = await service.submitLicenseReview({
      sourceId: 'SRC-A-ONET-31',
      reviewerId: 'admin-1',
      actorRole: UserRole.ADMIN,
      dto: {
        decision: AuthenticLicenseDecision.KEEP_PENDING,
        licenseAllowsCommercial: true,
        projectCommercialApproved: false,
        reviewNotes: 'External license permits commercial; awaiting internal project sign-off',
      },
    });
    expect(pendingRes.source.licenseAllowsCommercial).toBe(true);
    expect(pendingRes.source.projectCommercialApproved).toBe(false);
    expect(pendingRes.source.commercialAllowed).toBe(false);
    expect(pendingRes.source.track).toBe(AuthenticTrack.PENDING_REVIEW);

    // Case: full dual approval grants commercialAllowed=true and emits immutable review + audit log
    const approvedRes = await service.submitLicenseReview({
      sourceId: 'SRC-A-ONET-31',
      reviewerId: 'admin-1',
      actorRole: UserRole.ADMIN,
      dto: {
        decision: AuthenticLicenseDecision.APPROVE_COMMERCIAL,
        licenseAllowsCommercial: true,
        projectCommercialApproved: true,
        licenseEvidenceUri: 's3://authentic-governance-artifacts/licenses/onet_license_db.html',
        reviewNotes: 'Verified CC BY 4.0 and approved for InterviewX Track A commercial use',
      },
    });
    expect(approvedRes.source.licenseAllowsCommercial).toBe(true);
    expect(approvedRes.source.projectCommercialApproved).toBe(true);
    expect(approvedRes.source.commercialAllowed).toBe(true);
    expect(approvedRes.source.track).toBe(AuthenticTrack.TRACK_A_COMMERCIAL);
    expect(reviews.length).toBe(2);
    expect(reviews[1].previousProjectCommercialApproved).toBe(false);
    expect(reviews[1].newProjectCommercialApproved).toBe(true);
    expect(auditLogs.length).toBe(2);
    expect(auditLogs[1].action).toBe('AUTHENTIC_LICENSE_REVIEW_SUBMITTED');
  });

  it('permanently blocks Class E sources from any commercial or research approval', async () => {
    const { service } = makeLicenseHarness({
      ...basePendingSource,
      sourceId: 'SRC-E-LIVECAREER-RESUMES',
      authenticityType: AuthenticClass.E,
      track: AuthenticTrack.REJECTED_CLASS_E,
      verificationStatus: AuthenticSourceVerificationStatus.REJECTED_UNVERIFIED_OR_SYNTHETIC,
    });

    await expect(
      service.submitLicenseReview({
        sourceId: 'SRC-E-LIVECAREER-RESUMES',
        reviewerId: 'admin-1',
        actorRole: UserRole.ADMIN,
        dto: {
          decision: AuthenticLicenseDecision.APPROVE_COMMERCIAL,
          licenseAllowsCommercial: true,
          projectCommercialApproved: true,
          reviewNotes: 'Attempting to approve Class E source',
        },
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.submitLicenseReview({
        sourceId: 'SRC-E-LIVECAREER-RESUMES',
        reviewerId: 'admin-1',
        actorRole: UserRole.ADMIN,
        dto: {
          decision: AuthenticLicenseDecision.APPROVE_RESEARCH_ONLY,
          licenseAllowsCommercial: false,
          projectCommercialApproved: false,
          reviewNotes: 'Attempting to approve Class E for research',
        },
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
