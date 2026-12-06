import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AuthenticClass,
  AuthenticExportEligibilityDecision,
  AuthenticExportPurpose,
  AuthenticExportStatus,
  AuthenticRecordReviewStatus,
  AuthenticSourceVerificationStatus,
  AuthenticTrack,
  Prisma,
  UserRole,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';

export interface EvaluateExportEligibilityInput {
  datasetVersionId: string;
  requestedById: string;
  actorRole: UserRole;
  requestedTrack: AuthenticTrack;
  exportPurpose: AuthenticExportPurpose;
  filterCriteria?: Record<string, unknown>;
}

export interface ExportEligibilityOutcome {
  exportId: string;
  permitted: boolean;
  decision: AuthenticExportEligibilityDecision;
  reason: string;
  eligibleRecordCount: number;
  versionTag: string;
}

@Injectable()
export class AuthenticExportEligibilityService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rbac: AuthenticRbacPolicyService,
  ) {}

  /**
   * Fail-closed Export Eligibility Gate.
   * - Enforces strict Track A vs Track B RBAC and track isolation.
   * - Blocks unfrozen versions, pending/rejected records, and Class E sources.
   * - Records EVERY decision (PERMITTED or DENIED_*) in authentic_dataset_exports + audit_logs.
   */
  async evaluateAndRecordEligibility(
    input: EvaluateExportEligibilityInput,
  ): Promise<ExportEligibilityOutcome> {
    if (input.requestedTrack === AuthenticTrack.TRACK_A_COMMERCIAL) {
      this.rbac.assertPermission(input.actorRole, AuthenticAction.EXPORT_COMMERCIAL);
    } else if (input.requestedTrack === AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
      this.rbac.assertPermission(input.actorRole, AuthenticAction.EXPORT_RESEARCH_ONLY);
    } else {
      throw new ForbiddenException(
        `Export denied: track '${input.requestedTrack}' cannot be exported.`,
      );
    }

    const version = await this.prisma.authenticDatasetVersion.findUnique({
      where: { id: input.datasetVersionId },
      include: {
        dataset: {
          include: {
            sources: true,
          },
        },
      },
    });

    if (!version) {
      throw new NotFoundException(
        `AuthenticDatasetVersion '${input.datasetVersionId}' not found.`,
      );
    }

    const deny = async (
      decision: AuthenticExportEligibilityDecision,
      reason: string,
    ): Promise<ExportEligibilityOutcome> => {
      const exportRow = await this.prisma.$transaction(async (tx) => {
        const exp = await tx.authenticDatasetExport.create({
          data: {
            datasetVersionId: version.id,
            requestedById: input.requestedById,
            exportTrack: input.requestedTrack,
            exportPurpose: input.exportPurpose,
            eligibilityDecision: decision,
            eligibilityReason: reason,
            filterCriteria: (input.filterCriteria ?? {}) as Prisma.InputJsonValue,
            exportedRecordCount: 0,
            status: AuthenticExportStatus.BLOCKED,
          },
        });

        await tx.auditLog.create({
          data: {
            userId: input.requestedById,
            action: 'AUTHENTIC_EXPORT_BLOCKED',
            entityName: 'AuthenticDatasetExport',
            entityId: exp.id,
            payloadDiff: {
              datasetVersionId: version.id,
              versionTag: version.versionTag,
              requestedTrack: input.requestedTrack,
              versionTrack: version.track,
              decision,
              reason,
            },
          },
        });

        return exp;
      });

      return {
        exportId: exportRow.id,
        permitted: false,
        decision,
        reason,
        eligibleRecordCount: 0,
        versionTag: version.versionTag,
      };
    };

    // Gate 1: Dataset version must be frozen
    if (!version.isFrozen) {
      return deny(
        AuthenticExportEligibilityDecision.DENIED_UNFROZEN_VERSION,
        `Dataset version '${version.versionTag}' is not frozen and cannot be exported.`,
      );
    }

    // Gate 2: Strict Track Parity (Track B cannot enter Track A commercial export & vice versa)
    if (version.track !== input.requestedTrack) {
      return deny(
        AuthenticExportEligibilityDecision.DENIED_TRACK_MISMATCH,
        `Track isolation violation: version '${version.versionTag}' belongs to '${version.track}', not '${input.requestedTrack}'.`,
      );
    }

    // Gate 3: Commercial eligibility flag check for Track A
    if (
      input.requestedTrack === AuthenticTrack.TRACK_A_COMMERCIAL &&
      (!version.commercialAllowed || !version.dataset.commercialAllowed)
    ) {
      return deny(
        AuthenticExportEligibilityDecision.DENIED_NOT_APPROVED,
        `Commercial export denied: dataset version '${version.versionTag}' does not have verified commercialAllowed=true.`,
      );
    }

    const sources = version.dataset.sources;

    // Gate 4: Zero Class E sources allowed
    if (sources.some((s) => s.authenticityType === AuthenticClass.E)) {
      return deny(
        AuthenticExportEligibilityDecision.DENIED_CLASS_E,
        `Export denied: dataset '${version.dataset.slug}' contains an unverified/rejected Class E source.`,
      );
    }

    // Gate 5: For commercial exports, every linked source must have BOTH
    // licenseAllowsCommercial=true AND projectCommercialApproved=true AND commercialAllowed=true AND VERIFIED_APPROVED
    if (input.requestedTrack === AuthenticTrack.TRACK_A_COMMERCIAL) {
      const nonEligibleSource = sources.find(
        (s) =>
          s.track !== AuthenticTrack.TRACK_A_COMMERCIAL ||
          !s.licenseAllowsCommercial ||
          !s.projectCommercialApproved ||
          !s.commercialAllowed ||
          s.verificationStatus !== AuthenticSourceVerificationStatus.VERIFIED_APPROVED,
      );
      if (nonEligibleSource) {
        return deny(
          AuthenticExportEligibilityDecision.DENIED_NOT_APPROVED,
          `Commercial export denied: source '${nonEligibleSource.sourceId}' lacks full dual commercial clearance (status=${nonEligibleSource.verificationStatus}, licenseAllowsCommercial=${nonEligibleSource.licenseAllowsCommercial}, projectCommercialApproved=${nonEligibleSource.projectCommercialApproved}).`,
        );
      }
    }

    const sourceIds = sources.map((s) => s.id);

    // Gate 6: Count strictly eligible APPROVED records and ensure zero pending/rejected leakage
    const eligibleCount = await this.prisma.authenticDatasetRecord.count({
      where: {
        sourceRefId: { in: sourceIds },
        track: input.requestedTrack,
        commercialAllowed: input.requestedTrack === AuthenticTrack.TRACK_A_COMMERCIAL,
        reviewStatus: AuthenticRecordReviewStatus.APPROVED,
      },
    });

    if (eligibleCount === 0) {
      return deny(
        AuthenticExportEligibilityDecision.DENIED_EMPTY_DATASET,
        `Export denied: zero APPROVED records available for version '${version.versionTag}' in track '${input.requestedTrack}'.`,
      );
    }

    // All gates PASSED — persist PERMITTED export record + audit log
    const permittedReason = `All eligibility gates passed for version '${version.versionTag}' (${input.requestedTrack}, ${eligibleCount} APPROVED records).`;
    const exportRow = await this.prisma.$transaction(async (tx) => {
      const exp = await tx.authenticDatasetExport.create({
        data: {
          datasetVersionId: version.id,
          requestedById: input.requestedById,
          exportTrack: input.requestedTrack,
          exportPurpose: input.exportPurpose,
          eligibilityDecision: AuthenticExportEligibilityDecision.PERMITTED,
          eligibilityReason: permittedReason,
          filterCriteria: (input.filterCriteria ?? {}) as Prisma.InputJsonValue,
          exportedRecordCount: eligibleCount,
          status: AuthenticExportStatus.QUEUED,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: input.requestedById,
          action: 'AUTHENTIC_EXPORT_PERMITTED',
          entityName: 'AuthenticDatasetExport',
          entityId: exp.id,
          payloadDiff: {
            datasetVersionId: version.id,
            versionTag: version.versionTag,
            exportTrack: input.requestedTrack,
            exportPurpose: input.exportPurpose,
            eligibleRecordCount: eligibleCount,
          },
        },
      });

      return exp;
    });

    return {
      exportId: exportRow.id,
      permitted: true,
      decision: AuthenticExportEligibilityDecision.PERMITTED,
      reason: permittedReason,
      eligibleRecordCount: eligibleCount,
      versionTag: version.versionTag,
    };
  }
}
