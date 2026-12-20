import { describe, it, expect, beforeEach, mock } from 'bun:test';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ConsentService } from './consent.service';
import { AuthorizationDecisionService } from './authorization-decision.service';
import { PiiVaultService } from './pii-vault.service';

describe('ConsentService & Authorization Decision Engine', () => {
  let consentService: ConsentService;
  let authDecisionService: AuthorizationDecisionService;
  let piiVaultService: PiiVaultService;

  const mockPrisma: any = {
    consentRecord: {
      findUnique: mock(),
      findFirst: mock(),
      findMany: mock().mockResolvedValue([]),
      create: mock(),
      update: mock(),
      upsert: mock().mockResolvedValue({}),
    },
    consentHistory: {
      create: mock().mockResolvedValue({}),
    },
    processingAuthorizationLog: {
      create: mock().mockResolvedValue({}),
      findMany: mock().mockResolvedValue([]),
    },
    document: {
      findUnique: mock(),
      update: mock().mockResolvedValue({}),
    },
    piiVault: {
      upsert: mock().mockResolvedValue({ id: 'vault-1', subjectId: 'SUBJ-2026-9841' }),
      findUnique: mock(),
      updateMany: mock().mockResolvedValue({ count: 1 }),
      deleteMany: mock().mockResolvedValue({ count: 1 }),
    },
    piiAccessLog: {
      create: mock().mockResolvedValue({}),
      findMany: mock().mockResolvedValue([]),
    },
    subject: {
      upsert: mock().mockResolvedValue({ id: 'subj-1', subjectIdentifier: 'SUBJ-2026-9841' }),
      findUnique: mock(),
      updateMany: mock().mockResolvedValue({ count: 1 }),
    },
    parsedProfile: { updateMany: mock().mockResolvedValue({ count: 1 }) },
    documentSection: { deleteMany: mock().mockResolvedValue({ count: 1 }) },
    fieldProvenanceRecord: { deleteMany: mock().mockResolvedValue({ count: 1 }) },
    documentPage: { deleteMany: mock().mockResolvedValue({ count: 1 }) },
    datasetExport: {
      findMany: mock().mockResolvedValue([]),
    },
    auditLog: {
      create: mock().mockResolvedValue({}),
    },
    $transaction: mock().mockImplementation((cb) => cb(mockPrisma)),
  };

  const mockMinio: any = {
    uploadRawDocument: mock().mockResolvedValue(undefined),
    deleteRawDocument: mock().mockResolvedValue(undefined),
  };

  const mockConfig: any = {
    get: mock().mockImplementation((key: string, defaultVal?: string) => {
      if (key === 'PII_VAULT_MASTER_KEY') return 'super_secret_pii_vault_key_32bytes_sample!';
      return defaultVal;
    }),
  };

  const mockQueue: any = {
    enqueueConsentCleanupJob: mock().mockResolvedValue({ queued: true, jobId: 'cleanup-1' }),
  };

  beforeEach(() => {
    mockMinio.deleteRawDocument.mockReset();
    mockMinio.deleteRawDocument.mockResolvedValue(undefined);
    mockPrisma.auditLog.create.mockClear();
    mockPrisma.document.update.mockClear();
    mockPrisma.subject.updateMany.mockClear();
    mockQueue.enqueueConsentCleanupJob.mockClear();
    mockPrisma.parsedProfile.updateMany.mockClear();
    mockPrisma.documentSection.deleteMany.mockClear();
    mockPrisma.documentSection.deleteMany.mockResolvedValue({ count: 1 });
    mockPrisma.fieldProvenanceRecord.deleteMany.mockClear();
    mockPrisma.documentPage.deleteMany.mockClear();
    mockPrisma.datasetExport.findMany.mockClear();
    piiVaultService = new PiiVaultService(mockPrisma, mockConfig);
    authDecisionService = new AuthorizationDecisionService(mockPrisma);
    consentService = new ConsentService(
      mockPrisma,
      mockMinio,
      authDecisionService,
      piiVaultService,
      mockQueue,
    );
  });

  it('should authorize valid consent for permitted purpose and category', async () => {
    mockPrisma.consentRecord.findUnique.mockResolvedValue({
      id: 'consent-valid-01',
      subjectIdentifier: 'SUBJ-2026-0001',
      status: 'ACTIVE',
      isActive: true,
      permittedPurposes: ['DOCUMENT_EXTRACTION', 'AI_MODEL_TRAINING'],
      permittedDataCategories: ['RESUME', 'ACADEMIC_CV'],
      permittedProcessingActivities: ['PARSING', 'DEEP_EXTRACTION', 'DATASET_EXPORT'],
      expiresAt: new Date(Date.now() + 86400000), // tomorrow
      withdrawnAt: null,
    });

    const decision = await authDecisionService.evaluateAuthorization({
      consentId: 'consent-valid-01',
      purpose: 'AI_MODEL_TRAINING',
      activity: 'DATASET_EXPORT',
      dataCategory: 'RESUME',
    });

    expect(decision.isAuthorized).toBe(true);
    expect(decision.decisionCode).toBe('PERMITTED');
  });

  it('should deny authorization when purpose is not permitted (Purpose Limitation)', async () => {
    mockPrisma.consentRecord.findUnique.mockResolvedValue({
      id: 'consent-limited-01',
      subjectIdentifier: 'SUBJ-2026-0002',
      status: 'ACTIVE',
      isActive: true,
      permittedPurposes: ['DOCUMENT_EXTRACTION', 'PROFILE_MANAGEMENT'], // NO AI_MODEL_TRAINING
      permittedDataCategories: ['RESUME'],
      permittedProcessingActivities: ['PARSING'],
      expiresAt: new Date(Date.now() + 86400000),
      withdrawnAt: null,
    });

    const decision = await authDecisionService.evaluateAuthorization({
      consentId: 'consent-limited-01',
      purpose: 'AI_MODEL_TRAINING',
      activity: 'DATASET_EXPORT',
      dataCategory: 'RESUME',
    });

    expect(decision.isAuthorized).toBe(false);
    expect(decision.decisionCode).toBe('PURPOSE_NOT_GRANTED');
  });

  it('should deny authorization when consent has expired', async () => {
    mockPrisma.consentRecord.findUnique.mockResolvedValue({
      id: 'consent-expired-01',
      subjectIdentifier: 'SUBJ-2026-0003',
      status: 'ACTIVE',
      isActive: true,
      permittedPurposes: ['DOCUMENT_EXTRACTION'],
      expiresAt: new Date(Date.now() - 86400000), // expired yesterday
      withdrawnAt: null,
    });

    const decision = await authDecisionService.evaluateAuthorization({
      consentId: 'consent-expired-01',
      purpose: 'DOCUMENT_EXTRACTION',
      activity: 'PARSING',
    });

    expect(decision.isAuthorized).toBe(false);
    expect(decision.decisionCode).toBe('CONSENT_EXPIRED');
  });

  it('should deny authorization when consent is withdrawn', async () => {
    mockPrisma.consentRecord.findUnique.mockResolvedValue({
      id: 'consent-withdrawn-01',
      subjectIdentifier: 'SUBJ-2026-0004',
      status: 'WITHDRAWN',
      isActive: false,
      withdrawnAt: new Date(),
    });

    const decision = await authDecisionService.evaluateAuthorization({
      consentId: 'consent-withdrawn-01',
      purpose: 'DOCUMENT_EXTRACTION',
      activity: 'PARSING',
    });

    expect(decision.isAuthorized).toBe(false);
    expect(decision.decisionCode).toBe('CONSENT_WITHDRAWN');
  });

  it('should deny authorization when document category is restricted', async () => {
    mockPrisma.consentRecord.findUnique.mockResolvedValue({
      id: 'consent-cat-01',
      subjectIdentifier: 'SUBJ-2026-0005',
      status: 'ACTIVE',
      isActive: true,
      permittedPurposes: ['DOCUMENT_EXTRACTION'],
      permittedDataCategories: ['TRANSCRIPT'], // Only transcripts, not Resumes
      permittedProcessingActivities: ['PARSING'],
      expiresAt: new Date(Date.now() + 86400000),
    });

    const decision = await authDecisionService.evaluateAuthorization({
      consentId: 'consent-cat-01',
      purpose: 'DOCUMENT_EXTRACTION',
      activity: 'PARSING',
      dataCategory: 'RESUME',
    });

    expect(decision.isAuthorized).toBe(false);
    expect(decision.decisionCode).toBe('CATEGORY_RESTRICTED');
  });

  it('should throw ForbiddenException on enforceAuthorization when unauthorized', async () => {
    mockPrisma.consentRecord.findUnique.mockResolvedValue({
      id: 'consent-cat-02',
      status: 'WITHDRAWN',
      isActive: false,
    });

    await expect(
      authDecisionService.enforceAuthorization({
        consentId: 'consent-cat-02',
        purpose: 'AI_MODEL_TRAINING',
        activity: 'DATASET_EXPORT',
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should create immutable consent history, purge PII, and remove raw files from MinIO when revoking consent', async () => {
    mockPrisma.consentRecord.findUnique.mockResolvedValue({
      id: 'consent-revoke-01',
      subjectIdentifier: 'SUBJ-2026-9999',
      status: 'ACTIVE',
      isActive: true,
      documents: [
        { id: 'doc-real-1', storagePath: 'raw-documents/real-authorized/doc-real-1.pdf' },
        { id: 'doc-real-2', storagePath: 'raw-documents/real-authorized/doc-real-2.pdf' },
      ],
    });
    mockPrisma.consentRecord.update.mockResolvedValue({});

    const exports = Array.from({ length: 40 }, (_, i) => ({ id: `export-${i}` }));
    mockPrisma.datasetExport.findMany.mockResolvedValue(exports);
    const result = await consentService.revokeConsent('consent-revoke-01', 'User requested data erasure');

    expect(result.success).toBe(true);
    expect(mockPrisma.consentHistory.create).toHaveBeenCalled();
    expect(mockPrisma.auditLog.create).toHaveBeenCalled();
    expect(mockMinio.deleteRawDocument).toHaveBeenCalledTimes(2);
    for (const id of ['doc-real-1', 'doc-real-2']) {
      expect(mockPrisma.parsedProfile.updateMany).toHaveBeenCalledWith({ where: { documentId: id }, data: {
        rawText: '[PURGED_UNDER_PDPA_CONSENT_REVOCATION]', structuredData: Prisma.JsonNull,
        originalExtractedData: Prisma.DbNull, humanCorrectedData: Prisma.DbNull,
      } });
      for (const table of ['documentSection', 'fieldProvenanceRecord', 'documentPage']) {
        expect(mockPrisma[table].deleteMany).toHaveBeenCalledWith({ where: { documentId: id } });
      }
    }
    expect(mockPrisma.datasetExport.findMany.mock.calls.at(-1)[0]).not.toHaveProperty('take');
    expect(result.data.candidateExportsToInspect).toHaveLength(40);
    expect(mockPrisma.auditLog).not.toHaveProperty('deleteMany');
    expect(mockPrisma.consentHistory).not.toHaveProperty('deleteMany');
  });

  it('should fail-closed and deny authorization when permittedPurposes is empty', async () => {
    mockPrisma.consentRecord.findUnique.mockResolvedValue({
      id: 'consent-empty-purposes',
      subjectIdentifier: 'SUBJ-2026-0006',
      status: 'ACTIVE',
      isActive: true,
      permittedPurposes: [],
      permittedDataCategories: ['RESUME'],
      permittedProcessingActivities: ['PARSING'],
      expiresAt: new Date(Date.now() + 86400000),
    });

    const decision = await authDecisionService.evaluateAuthorization({
      consentId: 'consent-empty-purposes',
      purpose: 'AI_MODEL_TRAINING',
      activity: 'PARSING',
      dataCategory: 'RESUME',
    });

    expect(decision.isAuthorized).toBe(false);
    expect(decision.decisionCode).toBe('PURPOSE_NOT_GRANTED');
  });

  it('does not delete storage or report completion if a required DB purge fails', async () => {
    mockPrisma.consentRecord.findUnique.mockResolvedValue({
      id: 'consent-purge-error', status: 'ACTIVE', isActive: true,
      documents: [{ id: 'doc-purge-error', storagePath: 'offline.pdf' }],
    });
    mockPrisma.documentSection.deleteMany.mockRejectedValue(new Error('Required purge failed'));
    await expect(consentService.revokeConsent('consent-purge-error', 'Erasure')).rejects.toThrow('Required purge failed');
    expect(mockMinio.deleteRawDocument).not.toHaveBeenCalled();
    expect(mockPrisma.auditLog.create).not.toHaveBeenCalled();
  });

  it('should deny authorization when consent status is SUSPENDED', async () => {
    mockPrisma.consentRecord.findUnique.mockResolvedValue({
      id: 'consent-suspended-01',
      subjectIdentifier: 'SUBJ-2026-0007',
      status: 'SUSPENDED',
      isActive: true,
      permittedPurposes: ['DOCUMENT_EXTRACTION'],
    });

    const decision = await authDecisionService.evaluateAuthorization({
      consentId: 'consent-suspended-01',
      purpose: 'DOCUMENT_EXTRACTION',
      activity: 'PARSING',
    });

    expect(decision.isAuthorized).toBe(false);
    expect(decision.decisionCode).toBe('CONSENT_INACTIVE');
  });

  it('should keep DELETION_PENDING, enqueue cleanup, write audit log, and throw 503 when MinIO deletion fails', async () => {
    mockPrisma.consentRecord.findUnique.mockResolvedValue({
      id: 'consent-revoke-fail-minio',
      subjectIdentifier: 'SUBJ-2026-8888',
      status: 'ACTIVE',
      isActive: true,
      documents: [
        { id: 'doc-real-fail', storagePath: 'raw-documents/real-authorized/doc-real-fail.pdf' },
      ],
    });
    mockPrisma.consentRecord.update.mockResolvedValue({});
    mockMinio.deleteRawDocument.mockRejectedValue(new Error('MinIO connection refused'));

    await expect(
      consentService.revokeConsent('consent-revoke-fail-minio', 'Erasure with storage outage'),
    ).rejects.toThrow(ServiceUnavailableException);

    expect(mockMinio.deleteRawDocument).toHaveBeenCalledTimes(3);
    expect(mockQueue.enqueueConsentCleanupJob).toHaveBeenCalledTimes(1);
    const auditCall = mockPrisma.auditLog.create.mock.calls.at(-1)?.[0];
    expect(auditCall?.data?.action).toBe('CONSENT_REVOKE_STORAGE_PURGE_PENDING_RETRY');
  });
});
