import { describe, it, expect, mock } from 'bun:test';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import {
  AuthenticRecordReviewStatus,
  AuthenticTrack,
  UserRole,
} from '@prisma/client';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { AuthenticRecordRepository } from './authentic-record.repository';

const VALID_SHA = 'f3b113bda6130d3ff583581160154751124497d0ac9b6ff7a6d6d392cc981278';

function createMockRepo() {
  const storedRecords: any[] = [];
  const auditLogs: any[] = [];
  let lastCommercialWhere: any = null;
  let lastResearchWhere: any = null;

  const prisma: any = {
    authenticDatasetRecord: {
      createMany: mock(async ({ data }: any) => {
        for (const r of data) {
          storedRecords.push({ id: `id-${storedRecords.length + 1}`, ...r });
        }
        return { count: data.length };
      }),
      findMany: mock(async ({ where }: any) => {
        if (where?.track === AuthenticTrack.TRACK_A_COMMERCIAL) {
          lastCommercialWhere = where;
          return storedRecords.filter(
            (r) =>
              r.track === AuthenticTrack.TRACK_A_COMMERCIAL &&
              r.commercialAllowed === true &&
              r.reviewStatus === AuthenticRecordReviewStatus.APPROVED,
          );
        }
        if (where?.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
          lastResearchWhere = where;
          return storedRecords.filter(
            (r) => r.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY && r.commercialAllowed === false,
          );
        }
        return storedRecords.filter((r) => !where?.sourceRefId || r.sourceRefId === where.sourceRefId);
      }),
      count: mock(async ({ where }: any) => {
        if (where?.track === AuthenticTrack.TRACK_A_COMMERCIAL) {
          return storedRecords.filter(
            (r) =>
              r.track === AuthenticTrack.TRACK_A_COMMERCIAL &&
              r.commercialAllowed === true &&
              r.reviewStatus === AuthenticRecordReviewStatus.APPROVED,
          ).length;
        }
        return storedRecords.filter((r) => r.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY).length;
      }),
      findUnique: mock(async ({ where }: any) =>
        storedRecords.find((r) => r.recordId === where.recordId) ?? null,
      ),
      update: mock(async ({ where, data }: any) => {
        const rec = storedRecords.find((r) => r.recordId === where.recordId);
        Object.assign(rec, data);
        return rec;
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
  const repo = new AuthenticRecordRepository(prisma, rbac);
  return {
    repo,
    storedRecords,
    auditLogs,
    getLastCommercialWhere: () => lastCommercialWhere,
    getLastResearchWhere: () => lastResearchWhere,
  };
}

describe('AuthenticRecordRepository (Decision 2 — PostgreSQL Indexing, Provenance & Consistency)', () => {
  it('enforces verbatim originalText, valid SHA-256, and Track A/B isolation on batch indexing', async () => {
    const { repo } = createMockRepo();

    // Empty originalText blocked
    await expect(
      repo.indexRecordsBatch(
        [
          {
            recordId: 'BAD-1',
            sourceRefId: 'src-1',
            rawArtifactId: 'raw-1',
            recordType: 'occupation',
            track: AuthenticTrack.TRACK_A_COMMERCIAL,
            commercialAllowed: true,
            domainScope: 'occupational_standards',
            originalLanguage: 'th',
            originalText: '   ',
            originalRecordRef: 'row=1',
            rawFileSha256: VALID_SHA,
            normalizedFields: {},
          },
        ],
        UserRole.ADMIN,
      ),
    ).rejects.toThrow(BadRequestException);

    // Auxiliary Anthropic transcript attempting to enter Track A blocked
    await expect(
      repo.indexRecordsBatch(
        [
          {
            recordId: 'AUX-LEAK-1',
            sourceRefId: 'src-anth',
            rawArtifactId: 'raw-anth',
            recordType: 'auxiliary_workplace_interview_transcript',
            track: AuthenticTrack.TRACK_A_COMMERCIAL,
            commercialAllowed: true,
            domainScope: 'workplace_ai_adoption_qualitative_interviews_NOT_hiring',
            originalLanguage: 'en',
            originalText: 'Real human workplace AI transcript',
            originalRecordRef: 'row=1',
            rawFileSha256: VALID_SHA,
            normalizedFields: {},
          },
        ],
        UserRole.ADMIN,
      ),
    ).rejects.toThrow(ForbiddenException);

    // Track B record with commercialAllowed=true blocked
    await expect(
      repo.indexRecordsBatch(
        [
          {
            recordId: 'B-BAD-1',
            sourceRefId: 'src-b',
            rawArtifactId: 'raw-b',
            recordType: 'auxiliary_workplace_interview_transcript',
            track: AuthenticTrack.TRACK_B_RESEARCH_ONLY,
            commercialAllowed: true,
            domainScope: 'workplace_ai_adoption_qualitative_interviews_NOT_hiring',
            originalLanguage: 'en',
            originalText: 'Transcript text',
            originalRecordRef: 'row=1',
            rawFileSha256: VALID_SHA,
            normalizedFields: {},
          },
        ],
        UserRole.ADMIN,
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('preserves verbatim Thai originalText during QA review and enforces Track A/B query isolation', async () => {
    const { repo, storedRecords, auditLogs, getLastCommercialWhere } = createMockRepo();

    const thaiOriginal = 'สาขาวิชาชีพเกษตรกรรม | สาขาส่งเสริมการเกษตร | อาชีพนักส่งเสริมการเกษตร | ระดับ 4';
    await repo.indexRecordsBatch(
      [
        {
          recordId: 'TPQI-STD-2005',
          sourceRefId: 'src-tpqi',
          rawArtifactId: 'raw-tpqi',
          recordType: 'occupation',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          commercialAllowed: true,
          domainScope: 'thai_occupational_standards',
          originalLanguage: 'th',
          originalTitle: 'อาชีพนักส่งเสริมการเกษตร',
          originalText: thaiOriginal,
          originalRecordRef: 'opendata_standards_20220524.csv#row=1:id=2005',
          rawFileSha256: VALID_SHA,
          normalizedFields: { tpqi_id: '2005' },
          reviewStatus: AuthenticRecordReviewStatus.PENDING_REVIEW,
        },
        {
          recordId: 'AUX-ANTH-1',
          sourceRefId: 'src-anth',
          rawArtifactId: 'raw-anth',
          recordType: 'auxiliary_workplace_interview_transcript',
          track: AuthenticTrack.TRACK_B_RESEARCH_ONLY,
          commercialAllowed: false,
          domainScope: 'workplace_ai_adoption_qualitative_interviews_NOT_hiring',
          originalLanguage: 'en',
          originalText: 'Human participant workplace AI interview transcript',
          originalRecordRef: 'workforce_transcripts.csv#row=1',
          rawFileSha256: VALID_SHA,
          normalizedFields: { is_hiring_interview: false },
          reviewStatus: AuthenticRecordReviewStatus.APPROVED,
        },
      ],
      UserRole.ADMIN,
    );

    // Unassigned ANNOTATOR is blocked from reviewing unassigned Track A record
    await expect(
      repo.updateRecordReviewStatus({
        recordId: 'TPQI-STD-2005',
        newStatus: AuthenticRecordReviewStatus.APPROVED,
        reviewerId: 'annotator-unassigned',
        actorRole: UserRole.ANNOTATOR,
      }),
    ).rejects.toThrow(ForbiddenException);

    // Assign record explicitly to annotator-1
    storedRecords[0].assignedAnnotatorId = 'annotator-1';

    // Pending Track A record does not appear in approved commercial query before review
    const beforeApproval = await repo.searchCommercialRecords({}, UserRole.ML_ENGINEER);
    expect(beforeApproval.total).toBe(0);
    expect(getLastCommercialWhere().track).toBe(AuthenticTrack.TRACK_A_COMMERCIAL);
    expect(getLastCommercialWhere().commercialAllowed).toBe(true);
    expect(getLastCommercialWhere().reviewStatus).toBe(AuthenticRecordReviewStatus.APPROVED);

    // Assigned ANNOTATOR approves Track A record — originalText stays 100% verbatim
    const updated = await repo.updateRecordReviewStatus({
      recordId: 'TPQI-STD-2005',
      newStatus: AuthenticRecordReviewStatus.APPROVED,
      reviewerId: 'annotator-1',
      actorRole: UserRole.ANNOTATOR,
      reviewNote: 'Verified against official TPQI CSV',
    });
    expect(updated.originalText).toBe(thaiOriginal);
    expect(updated.originalLanguage).toBe('th');
    expect(auditLogs.length).toBe(1);

    // ANNOTATOR searchCommercialRecords enforces assignedAnnotatorId === actorId
    await repo.searchCommercialRecords({}, UserRole.ANNOTATOR, 'annotator-1');
    expect(getLastCommercialWhere().assignedAnnotatorId).toBe('annotator-1');

    // Now commercial search returns ONLY the approved Track A Thai record, never Track B
    const afterApproval = await repo.searchCommercialRecords({ originalLanguage: 'th' }, UserRole.ML_ENGINEER);
    expect(afterApproval.total).toBe(1);
    expect(afterApproval.items[0].recordId).toBe('TPQI-STD-2005');

    // Researcher can search Track B, but ML_ENGINEER is blocked
    const research = await repo.searchResearchRecords({}, UserRole.RESEARCHER);
    expect(research.total).toBe(1);
    expect(research.items[0].recordId).toBe('AUX-ANTH-1');

    await expect(repo.searchResearchRecords({}, UserRole.ML_ENGINEER)).rejects.toThrow(
      ForbiddenException,
    );

    // PostgreSQL vs MinIO consistency check catches exact parity and detects content tampering
    const consistent = await repo.verifyPostgresMinioConsistency({
      sourceRefId: 'src-tpqi',
      expectedTrack: AuthenticTrack.TRACK_A_COMMERCIAL,
      minioRecords: [
        {
          record_id: 'TPQI-STD-2005',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          commercial_allowed: true,
          original_language: 'th',
          original_text: thaiOriginal,
          raw_file_sha256: VALID_SHA,
        },
      ],
    });
    expect(consistent.isConsistent).toBe(true);

    const drifted = await repo.verifyPostgresMinioConsistency({
      sourceRefId: 'src-tpqi',
      expectedTrack: AuthenticTrack.TRACK_A_COMMERCIAL,
      minioRecords: [
        {
          record_id: 'TPQI-STD-2005',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          commercial_allowed: true,
          original_language: 'th',
          original_text: 'MODIFIED TEXT',
          raw_file_sha256: VALID_SHA,
        },
      ],
    });
    expect(drifted.isConsistent).toBe(false);
    expect(drifted.contentMismatches).toEqual(['TPQI-STD-2005']);
    expect(storedRecords.length).toBe(2);
  });
});
