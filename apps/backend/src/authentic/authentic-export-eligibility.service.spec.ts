import { describe, it, expect, mock } from 'bun:test';
import { ForbiddenException } from '@nestjs/common';
import {
  AuthenticClass,
  AuthenticExportEligibilityDecision,
  AuthenticExportPurpose,
  AuthenticSourceVerificationStatus,
  AuthenticTrack,
  UserRole,
} from '@prisma/client';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { AuthenticExportEligibilityService } from './authentic-export-eligibility.service';

function createExportHarness(versionStub: any, approvedRecordCount: number) {
  const exportsCreated: any[] = [];
  const auditLogs: any[] = [];

  const prisma: any = {
    authenticDatasetVersion: {
      findUnique: mock(async () => versionStub),
    },
    authenticDatasetRecord: {
      count: mock(async () => approvedRecordCount),
    },
    authenticDatasetExport: {
      create: mock(async ({ data }: any) => {
        const row = { id: `exp-${exportsCreated.length + 1}`, ...data };
        exportsCreated.push(row);
        return row;
      }),
    },
    auditLog: {
      create: mock(async ({ data }: any) => {
        auditLogs.push(data);
        return { id: `audit-${auditLogs.length}`, ...data };
      }),
    },
    $transaction: mock(async (cb: any) => cb(prisma)),
  };

  const rbac = new AuthenticRbacPolicyService(prisma);
  const service = new AuthenticExportEligibilityService(prisma, rbac);
  return { service, exportsCreated, auditLogs };
}

describe('AuthenticExportEligibilityService (Track Isolation, Pending/Class E Gate & Audit)', () => {
  it('PERMITS frozen Track A Commercial version with 100% approved Class A/C sources and logs audit', async () => {
    const { service, exportsCreated, auditLogs } = createExportHarness(
      {
        id: 'ver-a-1',
        versionTag: 'v1.0.0',
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        commercialAllowed: true,
        isFrozen: true,
        dataset: {
          slug: 'track-a-core',
          commercialAllowed: true,
          sources: [
            {
              id: 's-onet',
              sourceId: 'SRC-A-ONET-31',
              authenticityType: AuthenticClass.A,
              track: AuthenticTrack.TRACK_A_COMMERCIAL,
              licenseAllowsCommercial: true,
              projectCommercialApproved: true,
              commercialAllowed: true,
              verificationStatus: AuthenticSourceVerificationStatus.VERIFIED_APPROVED,
            },
          ],
        },
      },
      44296,
    );

    const res = await service.evaluateAndRecordEligibility({
      datasetVersionId: 'ver-a-1',
      requestedById: 'mle-1',
      actorRole: UserRole.ML_ENGINEER,
      requestedTrack: AuthenticTrack.TRACK_A_COMMERCIAL,
      exportPurpose: AuthenticExportPurpose.RAG_PREPARATION,
    });

    expect(res.permitted).toBe(true);
    expect(res.decision).toBe(AuthenticExportEligibilityDecision.PERMITTED);
    expect(res.eligibleRecordCount).toBe(44296);
    expect(exportsCreated[0].eligibilityDecision).toBe(AuthenticExportEligibilityDecision.PERMITTED);
    expect(auditLogs[0].action).toBe('AUTHENTIC_EXPORT_PERMITTED');
  });

  it('DENIES Track B version requested through Track A commercial export and records BLOCKED audit', async () => {
    const { service, exportsCreated, auditLogs } = createExportHarness(
      {
        id: 'ver-b-1',
        versionTag: 'v1.0.0-research',
        track: AuthenticTrack.TRACK_B_RESEARCH_ONLY,
        commercialAllowed: false,
        isFrozen: true,
        dataset: {
          slug: 'track-b-auxiliary',
          commercialAllowed: false,
          sources: [
            {
              id: 's-anth',
              sourceId: 'SRC-B-ANTHROPIC-AUX',
              authenticityType: AuthenticClass.B,
              track: AuthenticTrack.TRACK_B_RESEARCH_ONLY,
              commercialAllowed: false,
              verificationStatus: AuthenticSourceVerificationStatus.VERIFIED_AUXILIARY_RESEARCH_ONLY,
            },
          ],
        },
      },
      1250,
    );

    const res = await service.evaluateAndRecordEligibility({
      datasetVersionId: 'ver-b-1',
      requestedById: 'admin-1',
      actorRole: UserRole.ADMIN,
      requestedTrack: AuthenticTrack.TRACK_A_COMMERCIAL,
      exportPurpose: AuthenticExportPurpose.FINETUNING_CHATML,
    });

    expect(res.permitted).toBe(false);
    expect(res.decision).toBe(AuthenticExportEligibilityDecision.DENIED_TRACK_MISMATCH);
    expect(exportsCreated[0].status).toBe('BLOCKED');
    expect(auditLogs[0].action).toBe('AUTHENTIC_EXPORT_BLOCKED');
  });

  it('DENIES Class E and Pending Review sources from entering commercial exports', async () => {
    const classEHarness = createExportHarness(
      {
        id: 'ver-e',
        versionTag: 'v0.1.0',
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        commercialAllowed: true,
        isFrozen: true,
        dataset: {
          slug: 'tainted-e',
          commercialAllowed: true,
          sources: [
            {
              id: 's-e',
              sourceId: 'SRC-E-LIVECAREER-RESUMES',
              authenticityType: AuthenticClass.E,
              track: AuthenticTrack.REJECTED_CLASS_E,
              commercialAllowed: false,
              verificationStatus: AuthenticSourceVerificationStatus.REJECTED_UNVERIFIED_OR_SYNTHETIC,
            },
          ],
        },
      },
      100,
    );

    const eRes = await classEHarness.service.evaluateAndRecordEligibility({
      datasetVersionId: 'ver-e',
      requestedById: 'admin-1',
      actorRole: UserRole.ADMIN,
      requestedTrack: AuthenticTrack.TRACK_A_COMMERCIAL,
      exportPurpose: AuthenticExportPurpose.RAG_PREPARATION,
    });
    expect(eRes.permitted).toBe(false);
    expect(eRes.decision).toBe(AuthenticExportEligibilityDecision.DENIED_CLASS_E);

    const pendingHarness = createExportHarness(
      {
        id: 'ver-p',
        versionTag: 'v0.2.0',
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        commercialAllowed: true,
        isFrozen: true,
        dataset: {
          slug: 'pending-src',
          commercialAllowed: true,
          sources: [
            {
              id: 's-mhesi',
              sourceId: 'SRC-A-MHESI-UNIV',
              authenticityType: AuthenticClass.A,
              track: AuthenticTrack.PENDING_REVIEW,
              commercialAllowed: false,
              verificationStatus: AuthenticSourceVerificationStatus.PENDING_LICENSE_REVIEW,
            },
          ],
        },
      },
      50,
    );

    const pRes = await pendingHarness.service.evaluateAndRecordEligibility({
      datasetVersionId: 'ver-p',
      requestedById: 'admin-1',
      actorRole: UserRole.ADMIN,
      requestedTrack: AuthenticTrack.TRACK_A_COMMERCIAL,
      exportPurpose: AuthenticExportPurpose.RAG_PREPARATION,
    });
    expect(pRes.permitted).toBe(false);
    expect(pRes.decision).toBe(AuthenticExportEligibilityDecision.DENIED_NOT_APPROVED);
  });

  it('blocks RESEARCHER from commercial export and blocks AUDITOR from all exports at RBAC gate', async () => {
    const { service } = createExportHarness(null, 0);

    await expect(
      service.evaluateAndRecordEligibility({
        datasetVersionId: 'ver-a-1',
        requestedById: 'res-1',
        actorRole: UserRole.RESEARCHER,
        requestedTrack: AuthenticTrack.TRACK_A_COMMERCIAL,
        exportPurpose: AuthenticExportPurpose.FINETUNING_CHATML,
      }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.evaluateAndRecordEligibility({
        datasetVersionId: 'ver-b-1',
        requestedById: 'aud-1',
        actorRole: UserRole.AUDITOR,
        requestedTrack: AuthenticTrack.TRACK_B_RESEARCH_ONLY,
        exportPurpose: AuthenticExportPurpose.BENCHMARK_EVAL,
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('DENIES commercial export when licenseAllowsCommercial=true but projectCommercialApproved=false', async () => {
    const { service, exportsCreated } = createExportHarness(
      {
        id: 'ver-dual-fail',
        versionTag: 'v1.0.0',
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        commercialAllowed: true,
        isFrozen: true,
        dataset: {
          slug: 'dual-flag-check',
          commercialAllowed: true,
          sources: [
            {
              id: 's-1',
              sourceId: 'SRC-A-UNAPPROVED-PROJECT',
              authenticityType: AuthenticClass.A,
              track: AuthenticTrack.TRACK_A_COMMERCIAL,
              licenseAllowsCommercial: true,
              projectCommercialApproved: false,
              commercialAllowed: false,
              verificationStatus: AuthenticSourceVerificationStatus.VERIFIED_APPROVED,
            },
          ],
        },
      },
      100,
    );

    const res = await service.evaluateAndRecordEligibility({
      datasetVersionId: 'ver-dual-fail',
      requestedById: 'admin-1',
      actorRole: UserRole.ADMIN,
      requestedTrack: AuthenticTrack.TRACK_A_COMMERCIAL,
      exportPurpose: AuthenticExportPurpose.RAG_PREPARATION,
    });

    expect(res.permitted).toBe(false);
    expect(res.decision).toBe(AuthenticExportEligibilityDecision.DENIED_NOT_APPROVED);
    expect(exportsCreated[0].status).toBe('BLOCKED');
  });
});
