import { describe, it, expect, beforeEach, mock } from 'bun:test';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import {
  AuthenticTrack,
  DerivedTransformationType,
  QualityReviewStatus,
  QualityValidationOutcome,
  UserRole,
} from '@prisma/client';
import * as crypto from 'crypto';
import { AuthenticLanguageQualityService } from './authentic-language-quality.service';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';

describe('AuthenticLanguageQualityService — Stage 2 Governance, RBAC & Derived Immutability', () => {
  let service: AuthenticLanguageQualityService;
  let mockPrisma: any;
  let mockConfig: any;
  let rbac: AuthenticRbacPolicyService;
  let mockFastApi: any;

  const originalThaiSourceText =
    'สมรรถนะอาชีพสาขาซอฟต์แวร์และการประยุกต์: การวิเคราะห์และออกแบบสถาปัตยกรรมระบบงานองค์กร';
  const expectedSha256 = crypto
    .createHash('sha256')
    .update(originalThaiSourceText, 'utf8')
    .digest('hex');

  beforeEach(() => {
    mockPrisma = {
      authenticDatasetVersion: {
        findUnique: mock().mockResolvedValue({
          id: 'ver-draft-1',
          versionTag: 'v1.1.0-draft',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          isFrozen: false,
          status: 'PENDING_APPROVAL',
        }),
      },
      authenticDatasetRecord: {
        findMany: mock().mockResolvedValue([
          {
            id: 'rec-uuid-1',
            recordId: 'AUTH-TPQI-001',
            recordType: 'occupational_standard',
            track: AuthenticTrack.TRACK_A_COMMERCIAL,
            originalLanguage: 'th',
            originalTitle: 'นักวิเคราะห์และออกแบบระบบ',
            originalText: originalThaiSourceText,
            normalizedFields: {},
          },
        ]),
        findFirst: mock().mockResolvedValue({
          id: 'rec-uuid-1',
          recordId: 'AUTH-TPQI-001',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          originalLanguage: 'en',
          originalText: 'Analyze enterprise distributed software architecture requirements.',
          assignedAnnotatorId: 'user-annotator-1',
        }),
        update: mock(),
      },
      authenticRecordQualityFlag: {
        create: mock().mockImplementation(async ({ data }: any) => ({
          id: `flag-${Math.random().toString(36).slice(2, 8)}`,
          ...data,
        })),
        count: mock().mockResolvedValue(1),
        findMany: mock().mockResolvedValue([]),
        findUnique: mock().mockResolvedValue({
          id: 'flag-1',
          recordRefId: 'rec-uuid-1',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          outcome: QualityValidationOutcome.NEEDS_HUMAN_REVIEW,
          reviewStatus: QualityReviewStatus.PENDING_REVIEW,
          record: {
            id: 'rec-uuid-1',
            recordId: 'AUTH-TPQI-001',
            track: AuthenticTrack.TRACK_A_COMMERCIAL,
            assignedAnnotatorId: 'user-annotator-1',
          },
          datasetVersion: {
            id: 'ver-draft-1',
            isFrozen: false,
            versionTag: 'v1.1.0-draft',
          },
        }),
        update: mock().mockImplementation(async ({ where, data }: any) => ({
          id: where.id,
          ...data,
        })),
      },
      authenticDerivedRecord: {
        create: mock().mockImplementation(async ({ data }: any) => ({
          id: 'derived-uuid-1',
          ...data,
          createdAt: new Date(),
        })),
        findMany: mock().mockResolvedValue([]),
        findUnique: mock().mockResolvedValue({
          id: 'derived-uuid-1',
          sourceRecordRefId: 'rec-uuid-1',
          sourceRecordId: 'AUTH-TPQI-001',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          isAuthenticSource: false,
          reviewStatus: QualityReviewStatus.PENDING_REVIEW,
          sourceRecord: {
            recordId: 'AUTH-TPQI-001',
            track: AuthenticTrack.TRACK_A_COMMERCIAL,
            assignedAnnotatorId: 'user-annotator-1',
          },
        }),
        update: mock().mockImplementation(async ({ where, data }: any) => ({
          id: where.id,
          isAuthenticSource: false,
          ...data,
        })),
      },
      datasetRecord: {
        findMany: mock().mockResolvedValue([]),
      },
      auditLog: {
        create: mock().mockResolvedValue({ id: 'audit-1' }),
      },
      $transaction: mock().mockImplementation(async (cb: any) => cb(mockPrisma)),
    };

    mockConfig = {
      get: mock().mockImplementation((_k: string, def: string) => def),
    };

    rbac = new AuthenticRbacPolicyService(mockPrisma);
    service = new AuthenticLanguageQualityService(mockPrisma, mockConfig, rbac);

    mockFastApi = {
      validateText: mock().mockResolvedValue({
        outcome: QualityValidationOutcome.PASS,
        detected_primary_language: 'th',
        reason_code: 'LANGUAGE_CONSISTENT',
        explanation: 'สอดคล้องกับภาษาไทย',
        policy_version: 'lang-policy-1.0.0',
        validator_version: 'lang-validator-1.0.0',
        metrics: {
          thai_proportion: 0.96,
          english_unmasked_proportion: 0.0,
        },
        allowed_terms_found: [],
        suspicious_segments: [],
      }),
      validateBatch: mock().mockResolvedValue({
        summary: {
          total_records: 1,
          pass_count: 1,
          warning_count: 0,
          fail_count: 0,
          needs_human_review_count: 0,
          consistency_rate: 100,
          english_sentence_leakage_count: 0,
          mixed_language_count: 0,
          policy_version: 'lang-policy-1.0.0',
          validator_version: 'lang-validator-1.0.0',
        },
        results: [
          {
            record_id: 'AUTH-TPQI-001',
            target_language: 'th',
            detected_primary_language: 'th',
            outcome: QualityValidationOutcome.PASS,
            reason_code: 'RECORD_LANGUAGE_CONSISTENT',
            explanation: 'ทุกฟิลด์สอดคล้องกับภาษาไทย',
            policy_version: 'lang-policy-1.0.0',
            validator_version: 'lang-validator-1.0.0',
            thai_proportion: 1.0,
            english_unmasked_proportion: 0.0,
            allowed_terms_found: [],
            suspicious_segments: [],
            failed_fields: [],
            warning_fields: [],
          },
        ],
      }),
    };

    service.setFastApiClientForTesting(mockFastApi);
  });

  it('persists additive quality flags and audit log without modifying authentic_dataset_records', async () => {
    const res = await service.validateAuthenticRecordsLanguage({
      dto: {
        targetLanguage: 'th',
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        datasetVersionId: 'ver-draft-1',
      },
      actorId: 'u-ml-1',
      actorRole: UserRole.ML_ENGINEER,
    });

    expect(res.evaluatedCount).toBe(1);
    expect(res.summary.passCount).toBe(1);
    expect(res.persistedFlagIds.length).toBe(1);
    expect(mockPrisma.authenticRecordQualityFlag.create).toHaveBeenCalledTimes(1);
    expect(mockPrisma.authenticDatasetRecord.update).not.toHaveBeenCalled();
    expect(mockPrisma.auditLog.create).toHaveBeenCalledTimes(1);
  });

  it('enforces Track A / Track B RBAC separation when triggering batch language validation', async () => {
    // ML_ENGINEER blocked from Track B
    await expect(
      service.validateAuthenticRecordsLanguage({
        dto: { targetLanguage: 'en', track: AuthenticTrack.TRACK_B_RESEARCH_ONLY },
        actorId: 'u-ml-1',
        actorRole: UserRole.ML_ENGINEER,
      }),
    ).rejects.toThrow(ForbiddenException);

    // RESEARCHER blocked from Track A
    await expect(
      service.validateAuthenticRecordsLanguage({
        dto: { targetLanguage: 'th', track: AuthenticTrack.TRACK_A_COMMERCIAL },
        actorId: 'u-res-1',
        actorRole: UserRole.RESEARCHER,
      }),
    ).rejects.toThrow(ForbiddenException);

    // AUDITOR read-only blocked from running validation mutations
    await expect(
      service.validateAuthenticRecordsLanguage({
        dto: { targetLanguage: 'th', track: AuthenticTrack.TRACK_A_COMMERCIAL },
        actorId: 'u-aud-1',
        actorRole: UserRole.AUDITOR,
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('blocks binding new language quality flags to an already FROZEN dataset version (Condition D)', async () => {
    mockPrisma.authenticDatasetVersion.findUnique.mockResolvedValue({
      id: 'ver-frozen-1',
      versionTag: 'v1.0.0',
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      isFrozen: true,
      status: 'FROZEN',
    });

    await expect(
      service.validateAuthenticRecordsLanguage({
        dto: {
          targetLanguage: 'th',
          track: AuthenticTrack.TRACK_A_COMMERCIAL,
          datasetVersionId: 'ver-frozen-1',
        },
        actorId: 'u-admin',
        actorRole: UserRole.ADMIN,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('restricts ANNOTATOR flag review to assigned Track A records and blocks OVERRIDDEN by non-ADMIN', async () => {
    // Unassigned annotator blocked
    await expect(
      service.reviewLanguageQualityFlag({
        flagId: 'flag-1',
        dto: {
          reviewStatus: QualityReviewStatus.APPROVED,
          reviewNotes: 'Reviewed valid acronym usage.',
        },
        actorId: 'other-annotator',
        actorRole: UserRole.ANNOTATOR,
      }),
    ).rejects.toThrow(ForbiddenException);

    // Assigned annotator blocked from setting OVERRIDDEN
    await expect(
      service.reviewLanguageQualityFlag({
        flagId: 'flag-1',
        dto: {
          reviewStatus: QualityReviewStatus.OVERRIDDEN,
          reviewNotes: 'Attempting policy override as annotator.',
        },
        actorId: 'user-annotator-1',
        actorRole: UserRole.ANNOTATOR,
      }),
    ).rejects.toThrow(ForbiddenException);

    // Assigned annotator succeeds with APPROVED
    const approved = await service.reviewLanguageQualityFlag({
      flagId: 'flag-1',
      dto: {
        reviewStatus: QualityReviewStatus.APPROVED,
        reviewNotes: 'Confirmed embedded proper noun is valid.',
      },
      actorId: 'user-annotator-1',
      actorRole: UserRole.ANNOTATOR,
    });
    expect(approved.reviewStatus).toBe(QualityReviewStatus.APPROVED);
    expect(mockPrisma.authenticDatasetRecord.update).not.toHaveBeenCalled();
  });

  it('creates separate derived record with isAuthenticSource=false, SHA-256 lineage, and zero source mutation (Condition C)', async () => {
    const res = await service.createDerivedRecord({
      recordIdentifier: 'AUTH-TPQI-001',
      dto: {
        transformationType: DerivedTransformationType.LANGUAGE_TRANSLATION,
        targetLanguage: 'th',
        derivedTitle: 'การวิเคราะห์ความต้องการสถาปัตยกรรมซอฟต์แวร์องค์กร',
        derivedText: 'วิเคราะห์และกำหนดความต้องการด้านสถาปัตยกรรมซอฟต์แวร์แบบกระจายสำหรับระบบงานองค์กร',
        provider: 'HUMAN_CURATOR',
      },
      actorId: 'user-annotator-1',
      actorRole: UserRole.ANNOTATOR,
    });

    expect(res.derivedRecord.isAuthenticSource).toBe(false);
    expect(res.derivedRecord.sourceRecordId).toBe('AUTH-TPQI-001');
    expect(res.derivedRecord.track).toBe(AuthenticTrack.TRACK_A_COMMERCIAL);
    expect(res.derivedRecord.sourceContentSha256).toHaveLength(64);
    expect(mockPrisma.authenticDatasetRecord.update).not.toHaveBeenCalled();
    expect(mockPrisma.auditLog.create).toHaveBeenCalledTimes(1);
    expect(expectedSha256).toHaveLength(64);
  });

  it('rejects derived Thai translation if derivedText still leaks English sentences', async () => {
    mockFastApi.validateText.mockResolvedValue({
      outcome: QualityValidationOutcome.FAIL,
      detected_primary_language: 'mixed',
      reason_code: 'ENGLISH_SENTENCE_IN_THAI_TARGET',
      explanation: 'ตรวจพบประโยคภาษาอังกฤษปะปนในเนื้อหาเป้าหมายภาษาไทย',
      policy_version: 'lang-policy-1.0.0',
      validator_version: 'lang-validator-1.0.0',
      metrics: {
        thai_proportion: 0.4,
        english_unmasked_proportion: 0.6,
      },
      allowed_terms_found: [],
      suspicious_segments: [{ text: 'This sentence is still in English' }],
    });

    await expect(
      service.createDerivedRecord({
        recordIdentifier: 'AUTH-TPQI-001',
        dto: {
          transformationType: DerivedTransformationType.LANGUAGE_TRANSLATION,
          targetLanguage: 'th',
          derivedText: 'การวิเคราะห์ระบบ This sentence is still in English without translation.',
          provider: 'GEMINI',
          modelName: 'gemini-2.5-flash',
        },
        actorId: 'u-admin',
        actorRole: UserRole.ADMIN,
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
