import { describe, it, expect, mock } from 'bun:test';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import {
  AuthenticClass,
  AuthenticDomainCategory,
  AuthenticRecordReviewStatus,
  AuthenticSourceVerificationStatus,
  AuthenticTrack,
  UserRole,
} from '@prisma/client';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { AuthenticRegistryService } from './authentic-registry.service';

function makeRegistryHarness() {
  const datasets: any[] = [];
  const sources: any[] = [];
  const records: any[] = [];
  const versions: any[] = [];
  const auditLogs: any[] = [];
  let lastAuditWhere: any = null;

  const prisma: any = {
    authenticDataset: {
      findUnique: mock(async ({ where }: any) => {
        const ds = datasets.find((d) => d.id === where.id || d.slug === where.slug);
        if (!ds) return null;
        return {
          ...ds,
          sources: sources.filter((s) => s.datasetId === ds.id),
          versions: versions.filter((v) => v.datasetId === ds.id),
        };
      }),
      findMany: mock(async ({ where }: any) => {
        if (!where?.track) return datasets;
        if (typeof where.track === 'string') {
          return datasets.filter((d) => d.track === where.track);
        }
        if (where.track.in) {
          return datasets.filter((d) => where.track.in.includes(d.track));
        }
        return datasets;
      }),
      create: mock(async ({ data }: any) => {
        const row = { id: `ds-${datasets.length + 1}`, ...data };
        datasets.push(row);
        return row;
      }),
      update: mock(async ({ where, data }: any) => {
        const ds = datasets.find((d) => d.id === where.id);
        Object.assign(ds, data);
        return ds;
      }),
    },
    authenticDatasetSource: {
      findUnique: mock(async ({ where }: any) =>
        sources.find((s) => s.sourceId === where.sourceId) ?? null,
      ),
      findMany: mock(async () => sources),
      create: mock(async ({ data }: any) => {
        const row = { id: `src-${sources.length + 1}`, ...data };
        sources.push(row);
        return row;
      }),
    },
    authenticDatasetRecord: {
      findMany: mock(async ({ where }: any) =>
        records.filter(
          (r) =>
            where.sourceRefId.in.includes(r.sourceRefId) &&
            r.track === where.track &&
            r.reviewStatus === AuthenticRecordReviewStatus.APPROVED,
        ),
      ),
    },
    authenticDatasetVersion: {
      create: mock(async ({ data }: any) => {
        const row = { id: `ver-${versions.length + 1}`, ...data };
        versions.push(row);
        return row;
      }),
    },
    auditLog: {
      create: mock(async ({ data }: any) => {
        const row = { id: `audit-${auditLogs.length + 1}`, ...data };
        auditLogs.push(row);
        return row;
      }),
      findMany: mock(async ({ where }: any) => {
        lastAuditWhere = where;
        return auditLogs;
      }),
      count: mock(async () => auditLogs.length),
    },
    $transaction: mock(async (cb: any) => cb(prisma)),
  };

  const rbac = new AuthenticRbacPolicyService(prisma);
  const service = new AuthenticRegistryService(prisma, rbac);
  return {
    service,
    datasets,
    sources,
    records,
    versions,
    auditLogs,
    getLastAuditWhere: () => lastAuditWhere,
  };
}

describe('AuthenticRegistryService (Registry, Track Isolation, Version Freeze & Audit Scope)', () => {
  it('defaults newly registered datasets & sources fail-closed and locks Class E to REJECTED_CLASS_E', async () => {
    const { service, auditLogs } = makeRegistryHarness();

    const ds = await service.createDataset(
      {
        slug: 'occupational-core',
        name: 'Official Occupational Standards',
        domainCategory: AuthenticDomainCategory.OCCUPATIONAL,
      },
      'mle-1',
      UserRole.ML_ENGINEER,
    );
    expect(ds.track).toBe(AuthenticTrack.PENDING_REVIEW);
    expect(ds.commercialAllowed).toBe(false);

    const srcA = await service.registerSource(
      {
        datasetId: ds.id,
        sourceId: 'SRC-A-ONET-31',
        sourceName: 'O*NET 31.0',
        sourceUrl: 'https://www.onetcenter.org/database.html',
        originalFileName: 'db_31_0_csv.zip',
        publicationOrUpdateDate: '2026-08',
        collectionDate: '2026-12-06T00:00:00.000Z',
        license: 'CC BY 4.0',
        attributionRequirement: 'Credit USDOL/ETA',
        modificationRequirement: 'Mark changes',
        language: 'en',
        dataCollectionMethod: 'Direct official HTTP download',
        authenticityType: AuthenticClass.A,
        humanGeneratedOrOfficial: 'Official USDOL/ETA data',
        domainScope: 'occupational_standards',
        interviewxCategories: ['job_role_taxonomy'],
      },
      'mle-1',
      UserRole.ML_ENGINEER,
    );
    expect(srcA.licenseAllowsCommercial).toBe(false);
    expect(srcA.projectCommercialApproved).toBe(false);
    expect(srcA.commercialAllowed).toBe(false);
    expect(srcA.track).toBe(AuthenticTrack.PENDING_REVIEW);

    const srcE = await service.registerSource(
      {
        datasetId: ds.id,
        sourceId: 'SRC-E-SCRAPE',
        sourceName: 'Unverified Scrape',
        sourceUrl: 'https://example.com/scrape',
        originalFileName: 'scrape.csv',
        publicationOrUpdateDate: '2024',
        collectionDate: '2026-12-06T00:00:00.000Z',
        license: 'Unknown',
        attributionRequirement: 'None',
        modificationRequirement: 'None',
        language: 'en',
        dataCollectionMethod: 'Unverified',
        authenticityType: AuthenticClass.E,
        humanGeneratedOrOfficial: 'Unknown',
        domainScope: 'rejected',
        interviewxCategories: [],
      },
      'admin-1',
      UserRole.ADMIN,
    );
    expect(srcE.track).toBe(AuthenticTrack.REJECTED_CLASS_E);
    expect(srcE.verificationStatus).toBe(
      AuthenticSourceVerificationStatus.REJECTED_UNVERIFIED_OR_SYNTHETIC,
    );
    expect(srcE.commercialAllowed).toBe(false);
    expect(auditLogs.length).toBe(3);
  });

  it('enforces strict Track A / Track B dataset isolation across RESEARCHER and ML_ENGINEER', async () => {
    const { service, datasets } = makeRegistryHarness();
    datasets.push(
      {
        id: 'ds-a',
        slug: 'track-a',
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        commercialAllowed: true,
      },
      {
        id: 'ds-b',
        slug: 'track-b',
        track: AuthenticTrack.TRACK_B_RESEARCH_ONLY,
        commercialAllowed: false,
      },
    );

    const researcherList = await service.listDatasets(UserRole.RESEARCHER);
    expect(researcherList.map((d) => d.id)).toEqual(['ds-b']);
    await expect(service.getDatasetById('ds-a', UserRole.RESEARCHER)).rejects.toThrow(
      ForbiddenException,
    );

    const mlList = await service.listDatasets(UserRole.ML_ENGINEER);
    expect(mlList.map((d) => d.id)).toEqual(['ds-a']);
    await expect(service.getDatasetById('ds-b', UserRole.ML_ENGINEER)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('freezes Track A dataset version with deterministic Merkle SHA-256 and blocks unapproved dual flags', async () => {
    const { service, datasets, sources, records } = makeRegistryHarness();
    datasets.push({
      id: 'ds-a',
      slug: 'track-a-core',
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      commercialAllowed: true,
    });
    sources.push({
      id: 'src-1',
      datasetId: 'ds-a',
      sourceId: 'SRC-A-TPQI',
      authenticityType: AuthenticClass.A,
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      licenseAllowsCommercial: true,
      projectCommercialApproved: false, // Missing internal project sign-off!
      commercialAllowed: false,
      verificationStatus: AuthenticSourceVerificationStatus.VERIFIED_APPROVED,
    });
    records.push({
      recordId: 'TPQI-STD-2005',
      sourceRefId: 'src-1',
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      reviewStatus: AuthenticRecordReviewStatus.APPROVED,
      rawFileSha256: 'a'.repeat(64),
    });

    await expect(
      service.freezeDatasetVersion(
        'ds-a',
        {
          versionTag: 'v1.0.0',
          processedS3Uri: 's3://authentic-processed-commercial/v1.0.0/tpqi.jsonl',
          checksumManifestS3Uri: 's3://authentic-governance-artifacts/v1.0.0/SHA256SUMS.txt',
          attributionS3Uri: 's3://authentic-governance-artifacts/v1.0.0/ATTRIBUTION_NOTICES.md',
        },
        'mle-1',
        UserRole.ML_ENGINEER,
      ),
    ).rejects.toThrow(BadRequestException);

    // Grant full dual commercial approval -> freeze succeeds
    sources[0].projectCommercialApproved = true;
    sources[0].commercialAllowed = true;

    const frozen = await service.freezeDatasetVersion(
      'ds-a',
      {
        versionTag: 'v1.0.0',
        processedS3Uri: 's3://authentic-processed-commercial/v1.0.0/tpqi.jsonl',
        checksumManifestS3Uri: 's3://authentic-governance-artifacts/v1.0.0/SHA256SUMS.txt',
        attributionS3Uri: 's3://authentic-governance-artifacts/v1.0.0/ATTRIBUTION_NOTICES.md',
      },
      'mle-1',
      UserRole.ML_ENGINEER,
    );
    expect(frozen.isFrozen).toBe(true);
    expect(frozen.recordCount).toBe(1);
    expect(frozen.contentMerkleSha256).toHaveLength(64);
  });

  it('restricts governance audit logs to ADMIN and AUDITOR only and scopes out candidate PII tables', async () => {
    const { service, getLastAuditWhere } = makeRegistryHarness();

    await expect(service.listGovernanceAuditLogs(UserRole.ML_ENGINEER)).rejects.toThrow(
      ForbiddenException,
    );
    await expect(service.listGovernanceAuditLogs(UserRole.RESEARCHER)).rejects.toThrow(
      ForbiddenException,
    );
    await expect(service.listGovernanceAuditLogs(UserRole.ANNOTATOR)).rejects.toThrow(
      ForbiddenException,
    );
    await expect(service.listGovernanceAuditLogs(UserRole.VIEWER)).rejects.toThrow(
      ForbiddenException,
    );

    const res = await service.listGovernanceAuditLogs(UserRole.AUDITOR);
    expect(res).toBeDefined();
    const entitiesQueried = getLastAuditWhere().OR[0].entityName.in as string[];
    expect(entitiesQueried).not.toContain('PiiVault');
    expect(entitiesQueried).not.toContain('Document');
  });
});
