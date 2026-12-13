import { describe, it, expect, mock } from 'bun:test';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';

function makeMockPrisma() {
  const auditLogs: any[] = [];
  const users = new Map<string, any>([
    [
      'user-1',
      { id: 'user-1', email: 'researcher@interviewx.internal', role: UserRole.VIEWER, isActive: true },
    ],
  ]);

  const tx = {
    user: {
      update: mock(async ({ where, data }: any) => {
        const u = users.get(where.id);
        u.role = data.role;
        return { id: u.id, role: u.role };
      }),
    },
    auditLog: {
      create: mock(async ({ data }: any) => {
        const row = { id: `audit-${auditLogs.length + 1}`, ...data };
        auditLogs.push(row);
        return row;
      }),
    },
  };

  const prisma: any = {
    user: {
      findUnique: mock(async ({ where }: any) => users.get(where.id) ?? null),
    },
    $transaction: mock(async (cb: any) => cb(tx)),
    _auditLogs: auditLogs,
  };
  return prisma;
}

describe('AuthenticRbacPolicyService (Decision 1 — 6 DataHub Internal Roles)', () => {
  it('enforces RESEARCHER strict isolation: allowed Track B research, blocked from commercial export & mutations', () => {
    const svc = new AuthenticRbacPolicyService(makeMockPrisma());
    expect(svc.hasPermission(UserRole.RESEARCHER, AuthenticAction.VIEW_TRACK_B_RESEARCH)).toBe(true);
    expect(svc.hasPermission(UserRole.RESEARCHER, AuthenticAction.EXPORT_RESEARCH_ONLY)).toBe(true);
    expect(() =>
      svc.assertPermission(UserRole.RESEARCHER, AuthenticAction.EXPORT_COMMERCIAL),
    ).toThrow(ForbiddenException);
    expect(() =>
      svc.assertPermission(UserRole.RESEARCHER, AuthenticAction.APPROVE_OR_OVERRIDE_LICENSE),
    ).toThrow(ForbiddenException);
    expect(() =>
      svc.assertPermission(UserRole.RESEARCHER, AuthenticAction.CREATE_DATASET_OR_SOURCE),
    ).toThrow(ForbiddenException);
  });

  it('enforces AUDITOR strict read-only permissions: blocks all create/modify/approve/export actions', () => {
    const svc = new AuthenticRbacPolicyService(makeMockPrisma());
    expect(svc.hasPermission(UserRole.AUDITOR, AuthenticAction.VIEW_AUDIT_LOGS)).toBe(true);
    expect(svc.hasPermission(UserRole.AUDITOR, AuthenticAction.VIEW_LICENSE_REVIEWS)).toBe(true);
    expect(svc.hasPermission(UserRole.AUDITOR, AuthenticAction.VIEW_GOVERNANCE_REPORTS)).toBe(true);

    const forbiddenForAuditor = [
      AuthenticAction.CREATE_DATASET_OR_SOURCE,
      AuthenticAction.UPLOAD_RAW_ARTIFACT,
      AuthenticAction.INDEX_RECORDS,
      AuthenticAction.REVIEW_RECORD_QA,
      AuthenticAction.APPROVE_OR_OVERRIDE_LICENSE,
      AuthenticAction.FREEZE_DATASET_VERSION,
      AuthenticAction.EXPORT_COMMERCIAL,
      AuthenticAction.EXPORT_RESEARCH_ONLY,
      AuthenticAction.MANAGE_DATAHUB_ROLES,
    ];
    for (const act of forbiddenForAuditor) {
      expect(() => svc.assertPermission(UserRole.AUDITOR, act)).toThrow(ForbiddenException);
    }
  });

  it('enforces ML_ENGINEER boundary: allowed Track A commercial export, blocked from license override & Track B', () => {
    const svc = new AuthenticRbacPolicyService(makeMockPrisma());
    expect(svc.hasPermission(UserRole.ML_ENGINEER, AuthenticAction.EXPORT_COMMERCIAL)).toBe(true);
    expect(() =>
      svc.assertPermission(UserRole.ML_ENGINEER, AuthenticAction.APPROVE_OR_OVERRIDE_LICENSE),
    ).toThrow(ForbiddenException);
    expect(() =>
      svc.assertPermission(UserRole.ML_ENGINEER, AuthenticAction.VIEW_TRACK_B_RESEARCH),
    ).toThrow(ForbiddenException);
    expect(() =>
      svc.assertPermission(UserRole.ML_ENGINEER, AuthenticAction.EXPORT_RESEARCH_ONLY),
    ).toThrow(ForbiddenException);
  });

  it('generates mandatory AuditLog entry on ADMIN role assignment and blocks non-ADMIN role changes', async () => {
    const prisma = makeMockPrisma();
    const svc = new AuthenticRbacPolicyService(prisma);

    await expect(
      svc.assignDataHubRole({
        actorId: 'ml-1',
        actorRole: UserRole.ML_ENGINEER,
        targetUserId: 'user-1',
        newRole: UserRole.RESEARCHER,
        reason: 'Attempted unauthorized escalation',
      }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      svc.assignDataHubRole({
        actorId: 'admin-1',
        actorRole: UserRole.ADMIN,
        targetUserId: 'user-1',
        newRole: UserRole.RESEARCHER,
        reason: 'ok',
      }),
    ).rejects.toThrow(BadRequestException);

    const res = await svc.assignDataHubRole({
      actorId: 'admin-1',
      actorRole: UserRole.ADMIN,
      targetUserId: 'user-1',
      newRole: UserRole.RESEARCHER,
      reason: 'Approved institutional academic research access',
      ipAddress: '10.0.0.5',
    });

    expect(res.previousRole).toBe(UserRole.VIEWER);
    expect(res.newRole).toBe(UserRole.RESEARCHER);
    expect(prisma._auditLogs.length).toBe(1);
    expect(prisma._auditLogs[0].action).toBe('ROLE_ASSIGNMENT_CHANGED');
    expect(prisma._auditLogs[0].payloadDiff.scope).toBe('DATAHUB_INTERNAL_RBAC');
    expect(prisma._auditLogs[0].payloadDiff.newRole).toBe(UserRole.RESEARCHER);
  });
});
