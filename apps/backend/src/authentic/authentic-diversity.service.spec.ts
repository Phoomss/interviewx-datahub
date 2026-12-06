import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { ConflictException, ForbiddenException } from '@nestjs/common';
import {
  AuthenticTrack,
  DiversityAssessmentStatus,
  DiversityDimension,
  DiversityFindingSeverity,
  DiversityFindingType,
  QualityReviewStatus,
  UserRole,
} from '@prisma/client';
import { AuthenticDiversityService } from './authentic-diversity.service';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';

describe('AuthenticDiversityService — Stage 5 Governance, Track Isolation, M4 Immutability & Human Review', () => {
  let service: AuthenticDiversityService;
  let mockPrisma: any;
  let mockConfig: any;
  let rbac: AuthenticRbacPolicyService;
  let mockFastApi: any;

  beforeEach(() => {
    mockPrisma = {
      authenticDataset: {
        findUnique: mock().mockResolvedValue({
          id: 'ds-a-1',
          slug: 'track-a-standards',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
        }),
      },
      authenticDatasetVersion: {
        findUnique: mock().mockResolvedValue({
          id: 'ver-draft-5',
          versionTag: 'v1.5.0-draft',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          isFrozen: false,
          status: 'PENDING_APPROVAL',
        }),
      },
      authenticDatasetRecord: {
        findMany: mock().mockResolvedValue([
          {
            id: 'rec-a-1',
            recordId: 'AUTH-TPQI-01',
            recordType: 'occupational_standard',
            track: AuthenticTrack.TRACK_A_COMMERCIAL,
            domainScope: 'occupational',
            originalLanguage: 'th',
            originalText: 'อธิบายการออกแบบสถาปัตยกรรมระบบฐานข้อมูล',
            normalizedFields: { occupation_id: 'OCC-SWE', source_competency_ids: ['TPQI-1'] },
            source: { sourceId: 'SRC-TPQI', sourceName: 'TPQI', license: 'CC0' },
          },
        ]),
        update: mock(),
        delete: mock(),
      },
      datasetRecord: {
        findMany: mock(), // Must NEVER be called by AuthenticDiversityService!
      },
      authenticSimilarityPair: {
        findMany: mock().mockResolvedValue([]),
      },
      authenticRecordIntentCompetency: {
        findMany: mock().mockResolvedValue([]),
      },
      skill: {
        findMany: mock().mockResolvedValue([{ id: 'skill-1' }, { id: 'skill-2' }]),
      },
      authenticDiversityAssessment: {
        create: mock().mockImplementation(async ({ data }: any) => ({
          id: 'ass-1',
          ...data,
          assessedAt: new Date(),
        })),
        count: mock().mockResolvedValue(1),
        findMany: mock().mockResolvedValue([]),
        findUnique: mock().mockResolvedValue({
          id: 'ass-1',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          assessmentStatus: DiversityAssessmentStatus.REVIEW_REQUIRED,
          datasetVersionId: 'ver-draft-5',
        }),
      },
      authenticDiversityFinding: {
        create: mock().mockImplementation(async ({ data }: any) => ({
          id: 'find-1',
          ...data,
        })),
        findMany: mock().mockResolvedValue([]),
        findUnique: mock().mockResolvedValue({
          id: 'find-1',
          assessmentId: 'ass-1',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          dimension: DiversityDimension.COMPETENCY_DIVERSITY,
          findingType: DiversityFindingType.COMPETENCY_GAP,
          reviewStatus: QualityReviewStatus.PENDING_REVIEW,
          datasetVersion: { versionTag: 'v1.5.0-draft', isFrozen: false, status: 'PENDING_APPROVAL' },
        }),
        update: mock().mockImplementation(async ({ where, data }: any) => ({
          id: where.id,
          ...data,
        })),
      },
      auditLog: {
        create: mock().mockResolvedValue({ id: 'audit-div-1' }),
      },
      $transaction: mock().mockImplementation(async (cb: any) => cb(mockPrisma)),
    };

    mockConfig = { get: mock().mockImplementation((_k: string, def: string) => def) };
    rbac = new AuthenticRbacPolicyService(mockPrisma);
    service = new AuthenticDiversityService(mockPrisma, mockConfig, rbac);

    mockFastApi = {
      analyzeDiversity: mock().mockResolvedValue({
        algorithm_version: 'div-8d-1.0.0',
        config_version: 'div-cfg-1.0.0',
        track: 'TRACK_A_COMMERCIAL',
        dataset_version_id: 'ver-draft-5',
        assessment_status: DiversityAssessmentStatus.INSUFFICIENT_DATA,
        total_records_evaluated: 1,
        reproducibility_hash: 'a'.repeat(64),
        elapsed_ms: 2.4,
        assessed_at_utc: '2026-12-06T15:00:00Z',
        dimensions: [],
        findings: [
          {
            finding_code: 'COMPETENCY_TAXONOMY_GAP',
            dimension: DiversityDimension.COMPETENCY_DIVERSITY,
            finding_type: DiversityFindingType.COMPETENCY_GAP,
            severity: DiversityFindingSeverity.HIGH,
            affected_record_count: 0,
            relevant_taxonomy_ids: ['skill-1', 'skill-2'],
            evidence_references: { missing_count: 2 },
            depends_on_unverified_stage4: false,
            recommendation_authentic_only: 'Acquire authentic sources for missing competencies.',
            algorithm_version: 'div-8d-1.0.0',
          },
        ],
        metadata: { synthetic_records_excluded: true },
      }),
    };

    service.setFastApiClientForTesting(mockFastApi);
  });

  it('persists diversity assessment & findings strictly from authentic records (never queries synthetic datasetRecord)', async () => {
    const res = await service.runDiversityAssessment({
      dto: {
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        datasetId: 'ds-a-1',
        datasetVersionId: 'ver-draft-5',
      },
      actorId: 'u-ml-1',
      actorRole: UserRole.ML_ENGINEER,
    });

    expect(res.assessment.id).toBe('ass-1');
    expect(res.findings.length).toBe(1);
    expect(mockPrisma.datasetRecord.findMany).not.toHaveBeenCalled();
    expect(mockPrisma.authenticDatasetRecord.update).not.toHaveBeenCalled();
    expect(mockPrisma.authenticDatasetRecord.delete).not.toHaveBeenCalled();
    expect(mockPrisma.auditLog.create).toHaveBeenCalledTimes(1);
  });

  it('enforces strict Track A / Track B RBAC isolation across all roles', async () => {
    await expect(
      service.runDiversityAssessment({
        dto: { track: AuthenticTrack.TRACK_B_RESEARCH_ONLY },
        actorId: 'u-ml-1',
        actorRole: UserRole.ML_ENGINEER,
      }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.runDiversityAssessment({
        dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL },
        actorId: 'u-res-1',
        actorRole: UserRole.RESEARCHER,
      }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.runDiversityAssessment({
        dto: { track: AuthenticTrack.TRACK_A_COMMERCIAL },
        actorId: 'u-aud-1',
        actorRole: UserRole.AUDITOR,
      }),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.listDiversityAssessments({
        query: {},
        actorRole: UserRole.VIEWER,
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('blocks attaching diversity assessments or reviewing findings on FROZEN dataset versions (M4 Immutability)', async () => {
    mockPrisma.authenticDatasetVersion.findUnique.mockResolvedValue({
      id: 'ver-frozen',
      versionTag: 'v1.0.0',
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      isFrozen: true,
      status: 'FROZEN',
    });

    await expect(
      service.runDiversityAssessment({
        dto: {
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          datasetVersionId: 'ver-frozen',
        },
        actorId: 'u-admin',
        actorRole: UserRole.ADMIN,
      }),
    ).rejects.toThrow(ConflictException);

    mockPrisma.authenticDiversityFinding.findUnique.mockResolvedValue({
      id: 'find-frozen',
      assessmentId: 'ass-1',
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      dimension: DiversityDimension.COMPETENCY_DIVERSITY,
      findingType: DiversityFindingType.COMPETENCY_GAP,
      reviewStatus: QualityReviewStatus.PENDING_REVIEW,
      datasetVersion: { versionTag: 'v1.0.0', isFrozen: true, status: 'FROZEN' },
    });

    await expect(
      service.reviewDiversityFinding({
        findingId: 'find-frozen',
        dto: { reviewStatus: QualityReviewStatus.APPROVED, reviewNotes: 'Trying to mutate frozen finding.' },
        actorId: 'u-admin',
        actorRole: UserRole.ADMIN,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('enforces human review RBAC (ADMIN-only OVERRIDDEN, Track A ANNOTATOR) with AuditLog', async () => {
    await expect(
      service.reviewDiversityFinding({
        findingId: 'find-1',
        dto: { reviewStatus: QualityReviewStatus.OVERRIDDEN, reviewNotes: 'Annotator attempting override.' },
        actorId: 'u-ann-1',
        actorRole: UserRole.ANNOTATOR,
      }),
    ).rejects.toThrow(ForbiddenException);

    const approved = await service.reviewDiversityFinding({
      findingId: 'find-1',
      dto: { reviewStatus: QualityReviewStatus.APPROVED, reviewNotes: 'Confirmed competency gap requires authentic TPQI ingestion.' },
      actorId: 'u-ann-1',
      actorRole: UserRole.ANNOTATOR,
    });
    expect(approved.reviewStatus).toBe(QualityReviewStatus.APPROVED);
    expect(mockPrisma.auditLog.create).toHaveBeenCalledTimes(1);
  });
});
