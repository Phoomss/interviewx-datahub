import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AuthenticClass,
  AuthenticLicenseDecision,
  AuthenticSourceVerificationStatus,
  AuthenticTrack,
  UserRole,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { SubmitLicenseReviewDto } from './dto/authentic.dto';

export interface SubmitLicenseReviewParams {
  sourceId: string;
  dto: SubmitLicenseReviewDto;
  reviewerId: string;
  actorRole: UserRole;
  ipAddress?: string;
}

@Injectable()
export class AuthenticLicenseReviewService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rbac: AuthenticRbacPolicyService,
  ) {}

  /**
   * Formal License Review & Project Commercial Approval Workflow (ADMIN ONLY).
   * Strictly separates `licenseAllowsCommercial` (external legal license) from
   * `projectCommercialApproved` (internal InterviewX governance sign-off).
   * Effective `commercialAllowed = licenseAllowsCommercial && projectCommercialApproved && newTrack === TRACK_A_COMMERCIAL`.
   */
  async submitLicenseReview(params: SubmitLicenseReviewParams) {
    this.rbac.assertPermission(params.actorRole, AuthenticAction.APPROVE_OR_OVERRIDE_LICENSE);

    const source = await this.prisma.authenticDatasetSource.findUnique({
      where: { sourceId: params.sourceId },
    });

    if (!source) {
      throw new NotFoundException(`AuthenticDatasetSource '${params.sourceId}' not found.`);
    }

    const { dto } = params;

    // Hard Policy 1: Class E can NEVER be approved for commercial or research use
    if (
      source.authenticityType === AuthenticClass.E &&
      dto.decision !== AuthenticLicenseDecision.REJECT_CLASS_E
    ) {
      throw new BadRequestException(
        `Policy violation: Class E source '${source.sourceId}' cannot be approved (${dto.decision}).`,
      );
    }

    // Hard Policy 2: Internal project commercial approval is impossible if external license prohibits commercial use
    if (dto.projectCommercialApproved && !dto.licenseAllowsCommercial) {
      throw new BadRequestException(
        'Policy violation: projectCommercialApproved cannot be true when licenseAllowsCommercial is false.',
      );
    }

    let nextTrack: AuthenticTrack;
    let nextStatus: AuthenticSourceVerificationStatus;
    let nextLicenseAllowsCommercial: boolean;
    let nextProjectCommercialApproved: boolean;
    let nextAuthenticityType: AuthenticClass = source.authenticityType;

    switch (dto.decision) {
      case AuthenticLicenseDecision.APPROVE_COMMERCIAL: {
        if (!dto.licenseAllowsCommercial || !dto.projectCommercialApproved) {
          throw new BadRequestException(
            'APPROVE_COMMERCIAL requires BOTH licenseAllowsCommercial=true AND projectCommercialApproved=true.',
          );
        }
        nextTrack = AuthenticTrack.TRACK_A_COMMERCIAL;
        nextStatus = AuthenticSourceVerificationStatus.VERIFIED_APPROVED;
        nextLicenseAllowsCommercial = true;
        nextProjectCommercialApproved = true;
        break;
      }

      case AuthenticLicenseDecision.APPROVE_RESEARCH_ONLY: {
        if (dto.projectCommercialApproved) {
          throw new BadRequestException(
            'APPROVE_RESEARCH_ONLY must set projectCommercialApproved=false (Track B cannot be commercially approved).',
          );
        }
        nextTrack = AuthenticTrack.TRACK_B_RESEARCH_ONLY;
        nextStatus = dto.isAuxiliaryResearch
          ? AuthenticSourceVerificationStatus.VERIFIED_AUXILIARY_RESEARCH_ONLY
          : AuthenticSourceVerificationStatus.VERIFIED_RESEARCH_ONLY_GATED;
        // Preserve factual external license flag (e.g. CC-BY auxiliary corpus may or may not allow commercial),
        // while keeping projectCommercialApproved=false so commercialAllowed remains strictly false.
        nextLicenseAllowsCommercial = dto.licenseAllowsCommercial;
        nextProjectCommercialApproved = false;
        break;
      }

      case AuthenticLicenseDecision.KEEP_PENDING:
      case AuthenticLicenseDecision.REVOKE: {
        nextTrack = AuthenticTrack.PENDING_REVIEW;
        nextStatus = AuthenticSourceVerificationStatus.PENDING_LICENSE_REVIEW;
        nextLicenseAllowsCommercial = dto.licenseAllowsCommercial;
        nextProjectCommercialApproved = false;
        break;
      }

      case AuthenticLicenseDecision.REJECT_CLASS_E: {
        nextAuthenticityType = AuthenticClass.E;
        nextTrack = AuthenticTrack.REJECTED_CLASS_E;
        nextStatus = AuthenticSourceVerificationStatus.REJECTED_UNVERIFIED_OR_SYNTHETIC;
        nextLicenseAllowsCommercial = false;
        nextProjectCommercialApproved = false;
        break;
      }
    }

    // Fail-closed effective commercial flag
    const nextCommercialAllowed =
      nextLicenseAllowsCommercial &&
      nextProjectCommercialApproved &&
      nextTrack === AuthenticTrack.TRACK_A_COMMERCIAL;

    const prevState = {
      track: source.track,
      verificationStatus: source.verificationStatus,
      licenseAllowsCommercial: source.licenseAllowsCommercial,
      projectCommercialApproved: source.projectCommercialApproved,
      commercialAllowed: source.commercialAllowed,
    };

    return this.prisma.$transaction(async (tx) => {
      const updatedSource = await tx.authenticDatasetSource.update({
        where: { id: source.id },
        data: {
          authenticityType: nextAuthenticityType,
          track: nextTrack,
          verificationStatus: nextStatus,
          licenseAllowsCommercial: nextLicenseAllowsCommercial,
          projectCommercialApproved: nextProjectCommercialApproved,
          commercialAllowed: nextCommercialAllowed,
        },
      });

      const review = await tx.authenticLicenseReview.create({
        data: {
          sourceRefId: source.id,
          reviewerId: params.reviewerId,
          decision: dto.decision,
          previousLicenseAllowsCommercial: prevState.licenseAllowsCommercial,
          newLicenseAllowsCommercial: nextLicenseAllowsCommercial,
          previousProjectCommercialApproved: prevState.projectCommercialApproved,
          newProjectCommercialApproved: nextProjectCommercialApproved,
          previousCommercialAllowed: prevState.commercialAllowed,
          newCommercialAllowed: nextCommercialAllowed,
          previousTrack: prevState.track,
          newTrack: nextTrack,
          licenseEvidenceUri: dto.licenseEvidenceUri ?? null,
          reviewNotes: dto.reviewNotes.trim(),
        },
      });

      await tx.auditLog.create({
        data: {
          userId: params.reviewerId,
          action: 'AUTHENTIC_LICENSE_REVIEW_SUBMITTED',
          entityName: 'AuthenticDatasetSource',
          entityId: source.id,
          ipAddress: params.ipAddress ?? null,
          payloadDiff: {
            sourceId: source.sourceId,
            decision: dto.decision,
            previous: prevState,
            next: {
              track: nextTrack,
              verificationStatus: nextStatus,
              licenseAllowsCommercial: nextLicenseAllowsCommercial,
              projectCommercialApproved: nextProjectCommercialApproved,
              commercialAllowed: nextCommercialAllowed,
            },
            licenseEvidenceUri: dto.licenseEvidenceUri ?? null,
            reviewNotes: dto.reviewNotes.trim(),
          },
        },
      });

      return { source: updatedSource, review };
    });
  }

  async listLicenseReviews(sourceId: string, actorRole: UserRole) {
    this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_LICENSE_REVIEWS);

    const source = await this.prisma.authenticDatasetSource.findUnique({
      where: { sourceId },
      select: {
        id: true,
        sourceId: true,
        sourceName: true,
        track: true,
        license: true,
        licenseUrl: true,
        codeLicenseIfSeparate: true,
        licenseAllowsCommercial: true,
        projectCommercialApproved: true,
        commercialAllowed: true,
        verificationStatus: true,
      },
    });

    if (!source) {
      throw new NotFoundException(`AuthenticDatasetSource '${sourceId}' not found.`);
    }

    const reviews = await this.prisma.authenticLicenseReview.findMany({
      where: { sourceRefId: source.id },
      orderBy: { reviewedAt: 'desc' },
      select: {
        id: true,
        decision: true,
        previousLicenseAllowsCommercial: true,
        newLicenseAllowsCommercial: true,
        previousProjectCommercialApproved: true,
        newProjectCommercialApproved: true,
        previousCommercialAllowed: true,
        newCommercialAllowed: true,
        previousTrack: true,
        newTrack: true,
        licenseEvidenceUri: true,
        reviewNotes: true,
        reviewedAt: true,
        reviewer: {
          select: { id: true, fullName: true, role: true },
        },
      },
    });

    return { source, reviews };
  }
}
