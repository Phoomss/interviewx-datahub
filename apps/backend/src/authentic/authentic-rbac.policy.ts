import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export enum AuthenticAction {
  VIEW_TRACK_A_METADATA = 'VIEW_TRACK_A_METADATA',
  VIEW_TRACK_A_RECORDS = 'VIEW_TRACK_A_RECORDS',
  VIEW_TRACK_B_RESEARCH = 'VIEW_TRACK_B_RESEARCH',
  VIEW_AUDIT_LOGS = 'VIEW_AUDIT_LOGS',
  VIEW_LICENSE_REVIEWS = 'VIEW_LICENSE_REVIEWS',
  VIEW_GOVERNANCE_REPORTS = 'VIEW_GOVERNANCE_REPORTS',
  CREATE_DATASET_OR_SOURCE = 'CREATE_DATASET_OR_SOURCE',
  UPLOAD_RAW_ARTIFACT = 'UPLOAD_RAW_ARTIFACT',
  INDEX_RECORDS = 'INDEX_RECORDS',
  REVIEW_RECORD_QA = 'REVIEW_RECORD_QA',
  APPROVE_OR_OVERRIDE_LICENSE = 'APPROVE_OR_OVERRIDE_LICENSE',
  FREEZE_DATASET_VERSION = 'FREEZE_DATASET_VERSION',
  EXPORT_COMMERCIAL = 'EXPORT_COMMERCIAL',
  EXPORT_RESEARCH_ONLY = 'EXPORT_RESEARCH_ONLY',
  MANAGE_DATAHUB_ROLES = 'MANAGE_DATAHUB_ROLES',
}

/**
 * Least-privilege permission matrix for DataHub internal roles.
 * Strictly separate from InterviewX end-user roles.
 */
const ROLE_PERMISSIONS: Record<UserRole, ReadonlySet<AuthenticAction>> = {
  [UserRole.ADMIN]: new Set<AuthenticAction>(Object.values(AuthenticAction)),

  [UserRole.ML_ENGINEER]: new Set<AuthenticAction>([
    AuthenticAction.VIEW_TRACK_A_METADATA,
    AuthenticAction.VIEW_TRACK_A_RECORDS,
    AuthenticAction.VIEW_LICENSE_REVIEWS,
    AuthenticAction.VIEW_GOVERNANCE_REPORTS,
    AuthenticAction.CREATE_DATASET_OR_SOURCE,
    AuthenticAction.UPLOAD_RAW_ARTIFACT,
    AuthenticAction.INDEX_RECORDS,
    AuthenticAction.FREEZE_DATASET_VERSION,
    AuthenticAction.EXPORT_COMMERCIAL,
    // Explicitly DENIED: APPROVE_OR_OVERRIDE_LICENSE, VIEW_TRACK_B_RESEARCH, EXPORT_RESEARCH_ONLY, MANAGE_DATAHUB_ROLES
  ]),

  [UserRole.ANNOTATOR]: new Set<AuthenticAction>([
    AuthenticAction.VIEW_TRACK_A_METADATA,
    AuthenticAction.VIEW_TRACK_A_RECORDS,
    AuthenticAction.REVIEW_RECORD_QA,
    // Explicitly DENIED: license approval, exports, Track B, role management
  ]),

  [UserRole.RESEARCHER]: new Set<AuthenticAction>([
    AuthenticAction.VIEW_TRACK_B_RESEARCH,
    AuthenticAction.VIEW_LICENSE_REVIEWS,
    AuthenticAction.VIEW_GOVERNANCE_REPORTS,
    AuthenticAction.EXPORT_RESEARCH_ONLY,
    // Explicitly DENIED: EXPORT_COMMERCIAL, Track A commercial mutations, license approval
  ]),

  [UserRole.AUDITOR]: new Set<AuthenticAction>([
    AuthenticAction.VIEW_TRACK_A_METADATA,
    AuthenticAction.VIEW_AUDIT_LOGS,
    AuthenticAction.VIEW_LICENSE_REVIEWS,
    AuthenticAction.VIEW_GOVERNANCE_REPORTS,
    // Strictly READ-ONLY: ZERO create, modify, approve, delete, or export permissions
  ]),

  [UserRole.VIEWER]: new Set<AuthenticAction>([
    AuthenticAction.VIEW_TRACK_A_METADATA,
    // Strictly minimal read-only metadata view
  ]),
};

export interface AssignDataHubRoleParams {
  actorId: string;
  actorRole: UserRole;
  targetUserId: string;
  newRole: UserRole;
  reason: string;
  ipAddress?: string;
}

@Injectable()
export class AuthenticRbacPolicyService {
  constructor(private readonly prisma: PrismaService) {}

  hasPermission(role: UserRole, action: AuthenticAction): boolean {
    const allowed = ROLE_PERMISSIONS[role];
    return Boolean(allowed && allowed.has(action));
  }

  assertPermission(role: UserRole, action: AuthenticAction): void {
    if (!this.hasPermission(role, action)) {
      throw new ForbiddenException(
        `Access denied: DataHub role '${role}' is not permitted to perform '${action}'.`,
      );
    }
  }

  /**
   * Assigns or updates an internal DataHub user role inside an atomic transaction
   * and ALWAYS emits an immutable audit event in audit_logs.
   */
  async assignDataHubRole(params: AssignDataHubRoleParams): Promise<{
    userId: string;
    previousRole: UserRole;
    newRole: UserRole;
    auditLogId: string;
  }> {
    this.assertPermission(params.actorRole, AuthenticAction.MANAGE_DATAHUB_ROLES);

    if (!params.reason || params.reason.trim().length < 5) {
      throw new BadRequestException('A justification reason (>= 5 characters) is required for role changes.');
    }

    const existing = await this.prisma.user.findUnique({
      where: { id: params.targetUserId },
      select: { id: true, email: true, role: true, isActive: true },
    });

    if (!existing) {
      throw new NotFoundException(`Target DataHub user '${params.targetUserId}' not found.`);
    }

    const previousRole = existing.role;
    const targetEmail = existing.email;

    const result = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: params.targetUserId },
        data: { role: params.newRole },
        select: { id: true, role: true },
      });

      const audit = await tx.auditLog.create({
        data: {
          userId: params.actorId,
          action: 'ROLE_ASSIGNMENT_CHANGED',
          entityName: 'User',
          entityId: params.targetUserId,
          ipAddress: params.ipAddress ?? null,
          payloadDiff: {
            targetEmail,
            previousRole,
            newRole: params.newRole,
            reason: params.reason.trim(),
            scope: 'DATAHUB_INTERNAL_RBAC',
          },
        },
        select: { id: true },
      });

      return { updated, audit };
    });

    return {
      userId: result.updated.id,
      previousRole,
      newRole: result.updated.role,
      auditLogId: result.audit.id,
    };
  }
}
