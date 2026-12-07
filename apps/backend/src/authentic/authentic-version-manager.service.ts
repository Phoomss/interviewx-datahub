import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AuthenticClass,
  AuthenticSourceVerificationStatus,
  AuthenticTrack,
  AuthenticVersionStatus,
  UserRole,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';

/**
 * Mandatory explicit Version Lifecycle state machine:
 *   DRAFT -> SYNCING -> VALIDATING -> PENDING_APPROVAL -> READY_TO_FREEZE -> FROZEN
 * Separate failure states: FAILED, QUARANTINED
 * Terminal post-freeze archival states: SUPERSEDED, REVOKED (isFrozen stays true)
 *
 * Direct transitions to FROZEN bypassing validation & approval are strictly forbidden.
 */
export const VALID_VERSION_TRANSITIONS: Record<
  AuthenticVersionStatus,
  ReadonlySet<AuthenticVersionStatus>
> = {
  [AuthenticVersionStatus.DRAFT]: new Set([
    AuthenticVersionStatus.SYNCING,
    AuthenticVersionStatus.FAILED,
  ]),
  [AuthenticVersionStatus.SYNCING]: new Set([
    AuthenticVersionStatus.VALIDATING,
    AuthenticVersionStatus.FAILED,
    AuthenticVersionStatus.QUARANTINED,
  ]),
  [AuthenticVersionStatus.VALIDATING]: new Set([
    AuthenticVersionStatus.PENDING_APPROVAL,
    AuthenticVersionStatus.FAILED,
    AuthenticVersionStatus.QUARANTINED,
  ]),
  [AuthenticVersionStatus.PENDING_APPROVAL]: new Set([
    AuthenticVersionStatus.READY_TO_FREEZE,
    AuthenticVersionStatus.FAILED,
    AuthenticVersionStatus.QUARANTINED,
  ]),
  [AuthenticVersionStatus.READY_TO_FREEZE]: new Set([
    AuthenticVersionStatus.FROZEN,
    AuthenticVersionStatus.FAILED,
  ]),
  [AuthenticVersionStatus.FROZEN]: new Set([
    AuthenticVersionStatus.SUPERSEDED,
    AuthenticVersionStatus.REVOKED,
  ]),
  [AuthenticVersionStatus.FAILED]: new Set([AuthenticVersionStatus.DRAFT]),
  [AuthenticVersionStatus.QUARANTINED]: new Set([AuthenticVersionStatus.DRAFT]),
  [AuthenticVersionStatus.SUPERSEDED]: new Set([AuthenticVersionStatus.REVOKED]),
  [AuthenticVersionStatus.REVOKED]: new Set(),
};

@Injectable()
export class AuthenticVersionManagerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rbac: AuthenticRbacPolicyService,
  ) {}

  assertValidTransition(
    current: AuthenticVersionStatus,
    target: AuthenticVersionStatus,
  ): void {
    const allowed = VALID_VERSION_TRANSITIONS[current];
    if (!allowed || !allowed.has(target)) {
      throw new BadRequestException(
        `Invalid dataset version lifecycle transition: '${current}' -> '${target}' is prohibited. Required sequence: DRAFT -> SYNCING -> VALIDATING -> PENDING_APPROVAL -> READY_TO_FREEZE -> FROZEN.`,
      );
    }
  }

  /**
   * Create a new DRAFT Dataset Version.
   * Any content change after a version is FROZEN must create a new version tag here.
   */
  async createDraftVersion(params: {
    datasetId: string;
    versionTag: string;
    schemaVersion?: string;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    this.rbac.assertPermission(params.actorRole, AuthenticAction.FREEZE_DATASET_VERSION);

    const dataset = await this.prisma.authenticDataset.findUnique({
      where: { id: params.datasetId },
      include: { sources: true },
    });
    if (!dataset) {
      throw new NotFoundException(`AuthenticDataset '${params.datasetId}' not found.`);
    }

    if (
      dataset.track !== AuthenticTrack.TRACK_A_COMMERCIAL &&
      dataset.track !== AuthenticTrack.TRACK_B_RESEARCH_ONLY
    ) {
      throw new BadRequestException(
        `Cannot create version for dataset '${dataset.slug}' in track '${dataset.track}'.`,
      );
    }

    if (
      params.actorRole === UserRole.ML_ENGINEER &&
      dataset.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY
    ) {
      throw new ForbiddenException(
        'RBAC violation: ML_ENGINEER cannot create versions for Track B research-only datasets.',
      );
    }

    const existing = await this.prisma.authenticDatasetVersion.findUnique({
      where: {
        datasetId_versionTag: {
          datasetId: dataset.id,
          versionTag: params.versionTag,
        },
      },
    });
    if (existing) {
      throw new ConflictException(
        `Version '${params.versionTag}' already exists for dataset '${dataset.slug}'. Create a new version tag instead of modifying an existing version.`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const version = await tx.authenticDatasetVersion.create({
        data: {
          datasetId: dataset.id,
          versionTag: params.versionTag,
          status: AuthenticVersionStatus.DRAFT,
          schemaVersion: params.schemaVersion || '1.0.0',
          track: dataset.track,
          commercialAllowed: dataset.track === AuthenticTrack.TRACK_A_COMMERCIAL,
          recordCount: 0,
          quarantinedRecordCount: 0,
          criticalValidationErrors: 0,
          isFrozen: false,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: params.actorId,
          action: 'AUTHENTIC_VERSION_DRAFT_CREATED',
          entityName: 'AuthenticDatasetVersion',
          entityId: version.id,
          ipAddress: params.ipAddress ?? null,
          payloadDiff: {
            datasetSlug: dataset.slug,
            versionTag: version.versionTag,
            schemaVersion: version.schemaVersion,
            track: version.track,
            status: version.status,
          },
        },
      });

      return version;
    });
  }

  /**
   * Validated non-freeze lifecycle transition helper (used by Sync Worker & Validation stages).
   * Explicitly forbids transitioning directly into FROZEN here (must go through AuthenticSnapshotFreezeService).
   */
  async transitionVersionStatus(params: {
    versionId: string;
    targetStatus: AuthenticVersionStatus;
    actorId: string;
    reason: string;
    metrics?: {
      recordCount?: number;
      quarantinedRecordCount?: number;
      criticalValidationErrors?: number;
      processedS3Uri?: string;
      checksumManifestS3Uri?: string;
      attributionS3Uri?: string;
      contentMerkleSha256?: string;
    };
  }) {
    if (params.targetStatus === AuthenticVersionStatus.FROZEN) {
      throw new BadRequestException(
        'Direct transition to FROZEN via transitionVersionStatus is prohibited; use AuthenticSnapshotFreezeService.freezeVersion().',
      );
    }

    const version = await this.prisma.authenticDatasetVersion.findUnique({
      where: { id: params.versionId },
    });
    if (!version) {
      throw new NotFoundException(`AuthenticDatasetVersion '${params.versionId}' not found.`);
    }

    if (
      version.isFrozen &&
      params.targetStatus !== AuthenticVersionStatus.SUPERSEDED &&
      params.targetStatus !== AuthenticVersionStatus.REVOKED
    ) {
      throw new ConflictException(
        `Dataset version '${version.versionTag}' is FROZEN and immutable. Create a new version instead.`,
      );
    }

    this.assertValidTransition(version.status, params.targetStatus);

    const prevStatus = version.status;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.authenticDatasetVersion.update({
        where: { id: version.id },
        data: {
          status: params.targetStatus,
          ...(params.metrics?.recordCount !== undefined ? { recordCount: params.metrics.recordCount } : {}),
          ...(params.metrics?.quarantinedRecordCount !== undefined
            ? { quarantinedRecordCount: params.metrics.quarantinedRecordCount }
            : {}),
          ...(params.metrics?.criticalValidationErrors !== undefined
            ? { criticalValidationErrors: params.metrics.criticalValidationErrors }
            : {}),
          ...(params.metrics?.processedS3Uri ? { processedS3Uri: params.metrics.processedS3Uri } : {}),
          ...(params.metrics?.checksumManifestS3Uri
            ? { checksumManifestS3Uri: params.metrics.checksumManifestS3Uri }
            : {}),
          ...(params.metrics?.attributionS3Uri ? { attributionS3Uri: params.metrics.attributionS3Uri } : {}),
          ...(params.metrics?.contentMerkleSha256
            ? { contentMerkleSha256: params.metrics.contentMerkleSha256 }
            : {}),
        },
      });

      await tx.auditLog.create({
        data: {
          userId: params.actorId,
          action: 'AUTHENTIC_VERSION_STATE_CHANGED',
          entityName: 'AuthenticDatasetVersion',
          entityId: version.id,
          payloadDiff: {
            versionTag: version.versionTag,
            previousStatus: prevStatus,
            newStatus: params.targetStatus,
            reason: params.reason,
          },
        },
      });

      return updated;
    });
  }

  /**
   * Governance approval gate: PENDING_APPROVAL -> READY_TO_FREEZE.
   * - Track A Commercial: requires ADMIN approval + verified dual commercial flags on all sources.
   * - Track B Research-Only: follows Research governance policy (ADMIN approval, verifies NO Class E
   *   and commercialAllowed=false; does NOT force Track B through commercial approval!).
   */
  async approveVersionForFreeze(params: {
    versionId: string;
    actorId: string;
    actorRole: UserRole;
    approvalNotes: string;
    ipAddress?: string;
  }) {
    this.rbac.assertPermission(params.actorRole, AuthenticAction.APPROVE_OR_OVERRIDE_LICENSE);

    if (!params.approvalNotes || params.approvalNotes.trim().length < 8) {
      throw new BadRequestException('Approval notes (>= 8 characters) are required.');
    }

    const version = await this.prisma.authenticDatasetVersion.findUnique({
      where: { id: params.versionId },
      include: {
        dataset: {
          include: { sources: true },
        },
      },
    });
    if (!version) {
      throw new NotFoundException(`AuthenticDatasetVersion '${params.versionId}' not found.`);
    }

    if (version.isFrozen) {
      throw new ConflictException(`Version '${version.versionTag}' is already FROZEN.`);
    }

    this.assertValidTransition(version.status, AuthenticVersionStatus.READY_TO_FREEZE);

    if (version.criticalValidationErrors > 0) {
      throw new BadRequestException(
        `Cannot approve version '${version.versionTag}': ${version.criticalValidationErrors} outstanding critical validation errors.`,
      );
    }

    const sources = version.dataset.sources;
    if (sources.length === 0) {
      throw new BadRequestException(`Version '${version.versionTag}' has zero linked sources.`);
    }

    if (sources.some((s) => s.authenticityType === AuthenticClass.E)) {
      throw new BadRequestException(
        `Governance rejection: version '${version.versionTag}' contains a Class E source.`,
      );
    }

    if (version.track === AuthenticTrack.TRACK_A_COMMERCIAL) {
      const unapproved = sources.find(
        (s) =>
          s.track !== AuthenticTrack.TRACK_A_COMMERCIAL ||
          !s.licenseAllowsCommercial ||
          !s.projectCommercialApproved ||
          !s.commercialAllowed ||
          s.verificationStatus !== AuthenticSourceVerificationStatus.VERIFIED_APPROVED,
      );
      if (unapproved) {
        throw new BadRequestException(
          `Commercial approval gate failed: source '${unapproved.sourceId}' lacks full dual commercial clearance.`,
        );
      }
    } else if (version.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
      const invalidResearch = sources.find(
        (s) =>
          s.track !== AuthenticTrack.TRACK_B_RESEARCH_ONLY ||
          s.commercialAllowed ||
          s.projectCommercialApproved ||
          (s.verificationStatus !== AuthenticSourceVerificationStatus.VERIFIED_RESEARCH_ONLY_GATED &&
            s.verificationStatus !== AuthenticSourceVerificationStatus.VERIFIED_AUXILIARY_RESEARCH_ONLY),
      );
      if (invalidResearch) {
        throw new BadRequestException(
          `Research governance approval failed: source '${invalidResearch.sourceId}' violates Track B research-only policy.`,
        );
      }
    } else {
      throw new BadRequestException(
        `Track '${version.track}' is not eligible for freeze approval.`,
      );
    }

    const approvedAt = new Date();

    return this.prisma.$transaction(async (tx) => {
      const audit = await tx.auditLog.create({
        data: {
          userId: params.actorId,
          action: 'AUTHENTIC_VERSION_APPROVED_FOR_FREEZE',
          entityName: 'AuthenticDatasetVersion',
          entityId: version.id,
          ipAddress: params.ipAddress ?? null,
          payloadDiff: {
            datasetSlug: version.dataset.slug,
            versionTag: version.versionTag,
            track: version.track,
            governancePolicy:
              version.track === AuthenticTrack.TRACK_A_COMMERCIAL
                ? 'COMMERCIAL_DUAL_APPROVAL_POLICY'
                : 'RESEARCH_ONLY_GOVERNANCE_POLICY',
            approvalNotes: params.approvalNotes.trim(),
            approvedAt: approvedAt.toISOString(),
          },
        },
        select: { id: true },
      });

      const updated = await tx.authenticDatasetVersion.update({
        where: { id: version.id },
        data: {
          status: AuthenticVersionStatus.READY_TO_FREEZE,
          approvedById: params.actorId,
          approvedAt,
          approvalAuditLogId: audit.id,
        },
      });

      return { version: updated, approvalAuditLogId: audit.id };
    });
  }
}
