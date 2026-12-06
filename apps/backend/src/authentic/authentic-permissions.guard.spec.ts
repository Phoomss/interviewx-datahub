import { describe, it, expect } from 'bun:test';
import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';
import { AuthenticController } from './authentic.controller';
import { AuthenticPermissionsGuard } from './authentic-permissions.guard';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';

function makeContext(handlerName: keyof AuthenticController, role?: string) {
  return {
    getHandler: () => (AuthenticController.prototype as any)[handlerName],
    getClass: () => AuthenticController,
    switchToHttp: () => ({
      getRequest: () => ({
        user: role ? { id: 'u-1', email: 'test@interviewx.internal', role } : undefined,
      }),
    }),
  } as any;
}

describe('AuthenticPermissionsGuard — API Endpoint RBAC Matrix & End-User Rejection', () => {
  const reflector = new Reflector();
  const rbac = new AuthenticRbacPolicyService({} as any);
  const guard = new AuthenticPermissionsGuard(reflector, rbac);

  it('rejects unauthenticated requests and InterviewX end-user roles (FREE_USER, PAID_USER, GUEST)', () => {
    expect(() => guard.canActivate(makeContext('listDatasets', undefined))).toThrow(
      ForbiddenException,
    );
    for (const endUserRole of ['GUEST', 'FREE_USER', 'PAID_USER', 'CANDIDATE']) {
      expect(() => guard.canActivate(makeContext('listDatasets', endUserRole))).toThrow(
        ForbiddenException,
      );
      expect(() => guard.canActivate(makeContext('evaluateCommercialExport', endUserRole))).toThrow(
        ForbiddenException,
      );
    }
  });

  it('enforces API-layer isolation across all 6 DataHub internal roles', () => {
    // 1. RESEARCHER: allowed Track B records & research export; BLOCKED from commercial export, license review, writes
    expect(guard.canActivate(makeContext('searchResearchRecords', UserRole.RESEARCHER))).toBe(true);
    expect(guard.canActivate(makeContext('evaluateResearchExport', UserRole.RESEARCHER))).toBe(true);
    expect(() =>
      guard.canActivate(makeContext('evaluateCommercialExport', UserRole.RESEARCHER)),
    ).toThrow(ForbiddenException);
    expect(() =>
      guard.canActivate(makeContext('submitLicenseReview', UserRole.RESEARCHER)),
    ).toThrow(ForbiddenException);
    expect(() =>
      guard.canActivate(makeContext('createDataset', UserRole.RESEARCHER)),
    ).toThrow(ForbiddenException);

    // 2. AUDITOR: allowed audit logs, license reviews, storage posture; BLOCKED from ALL write/approve/export routes
    expect(guard.canActivate(makeContext('listGovernanceAuditLogs', UserRole.AUDITOR))).toBe(true);
    expect(guard.canActivate(makeContext('listLicenseReviews', UserRole.AUDITOR))).toBe(true);
    expect(guard.canActivate(makeContext('getStoragePosture', UserRole.AUDITOR))).toBe(true);
    for (const writeEndpoint of [
      'createDataset',
      'registerSource',
      'submitLicenseReview',
      'freezeVersion',
      'reviewRecord',
      'assignAnnotator',
      'evaluateCommercialExport',
      'evaluateResearchExport',
      'assignDataHubRole',
    ] as const) {
      expect(() => guard.canActivate(makeContext(writeEndpoint, UserRole.AUDITOR))).toThrow(
        ForbiddenException,
      );
    }

    // 3. ML_ENGINEER: allowed Track A commercial export & dataset registration; BLOCKED from license review, Track B, role management
    expect(guard.canActivate(makeContext('evaluateCommercialExport', UserRole.ML_ENGINEER))).toBe(true);
    expect(guard.canActivate(makeContext('createDataset', UserRole.ML_ENGINEER))).toBe(true);
    expect(() =>
      guard.canActivate(makeContext('submitLicenseReview', UserRole.ML_ENGINEER)),
    ).toThrow(ForbiddenException);
    expect(() =>
      guard.canActivate(makeContext('searchResearchRecords', UserRole.ML_ENGINEER)),
    ).toThrow(ForbiddenException);
    expect(() =>
      guard.canActivate(makeContext('evaluateResearchExport', UserRole.ML_ENGINEER)),
    ).toThrow(ForbiddenException);
    expect(() =>
      guard.canActivate(makeContext('assignDataHubRole', UserRole.ML_ENGINEER)),
    ).toThrow(ForbiddenException);

    // 4. ANNOTATOR: allowed commercial record read & QA review; BLOCKED from exports, license review, Track B, writes
    expect(guard.canActivate(makeContext('searchCommercialRecords', UserRole.ANNOTATOR))).toBe(true);
    expect(guard.canActivate(makeContext('reviewRecord', UserRole.ANNOTATOR))).toBe(true);
    expect(() =>
      guard.canActivate(makeContext('evaluateCommercialExport', UserRole.ANNOTATOR)),
    ).toThrow(ForbiddenException);
    expect(() =>
      guard.canActivate(makeContext('searchResearchRecords', UserRole.ANNOTATOR)),
    ).toThrow(ForbiddenException);
    expect(() =>
      guard.canActivate(makeContext('submitLicenseReview', UserRole.ANNOTATOR)),
    ).toThrow(ForbiddenException);

    // 5. ADMIN: allowed governance routes
    expect(guard.canActivate(makeContext('submitLicenseReview', UserRole.ADMIN))).toBe(true);
    expect(guard.canActivate(makeContext('assignDataHubRole', UserRole.ADMIN))).toBe(true);
    expect(guard.canActivate(makeContext('assignAnnotator', UserRole.ADMIN))).toBe(true);
    expect(guard.canActivate(makeContext('listGovernanceAuditLogs', UserRole.ADMIN))).toBe(true);
  });
});
