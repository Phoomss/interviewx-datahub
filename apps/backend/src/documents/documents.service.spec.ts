import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { ReviewActionStatus } from './dto/submit-review.dto';

describe('DocumentsService - Ingestion, Review & PDPA Compliance', () => {
  let service: DocumentsService;
  let storedDoc: any;
  let mockPrisma: any;
  let mockStorage: any;
  let mockConfig: any;

  beforeEach(() => {
    storedDoc = {
      id: 'doc-db-100',
      fileName: 'candidate.pdf',
      fileType: 'PDF',
      fileSizeBytes: 12000,
      storagePath: 'raw-documents/synthetic/candidate.pdf',
      sourceType: 'SYNTHETIC',
      isSynthetic: true,
      status: 'PARSED',
      trainingEligibilityStatus: 'PENDING_REVIEW',
      deletedAt: null,
      createdAt: new Date(),
      parsedProfile: {
        id: 'profile-100',
        documentId: 'doc-db-100',
        rawText: 'Sample text',
        structuredData: { skills: ['TypeScript'] },
        confidenceScore: 0.92,
      },
      piiVault: {
        id: 'vault-secret-1',
        documentId: 'doc-db-100',
        isPurged: false,
        encryptedPayload: 'CIPHERTEXT',
      },
    };

    mockPrisma = {
      document: {
        findMany: mock().mockImplementation(async () => [storedDoc]),
        count: mock().mockResolvedValue(1),
        findUnique: mock().mockImplementation(async ({ where }: any) => {
          if (where.id === storedDoc.id && !storedDoc.deletedAt) return { ...storedDoc };
          return null;
        }),
        create: mock().mockImplementation(async ({ data }: any) => ({ ...storedDoc, ...data })),
        update: mock().mockImplementation(async ({ where, data }: any) => {
          if (where.id !== storedDoc.id) throw new Error('Not found');
          storedDoc = { ...storedDoc, ...data };
          return { ...storedDoc };
        }),
        deleteMany: mock().mockResolvedValue({ count: 1 }),
      },
      parsedProfile: {
        update: mock().mockImplementation(async ({ data }: any) => {
          if (storedDoc.parsedProfile) {
            storedDoc.parsedProfile = { ...storedDoc.parsedProfile, ...data };
          }
          return storedDoc.parsedProfile;
        }),
      },
      reviewTask: {
        create: mock().mockResolvedValue({ id: 'review-1' }),
      },
      datasetRecord: {
        deleteMany: mock().mockResolvedValue({ count: 0 }),
      },
      consentRecord: {
        findUnique: mock(),
        create: mock(),
      },
      auditLog: {
        create: mock().mockResolvedValue({}),
      },
      $transaction: mock().mockImplementation((cb: any) => cb(mockPrisma)),
    };

    mockStorage = {
      uploadRawDocument: mock().mockResolvedValue(undefined),
      getRawDocumentStream: mock(),
    };

    mockConfig = {
      get: mock().mockReturnValue(''),
    };

    const mockEligibility: any = {
      evaluateEligibility: mock().mockResolvedValue({
        status: 'APPROVED_FOR_TRAINING',
        isEligible: true,
        reasons: ['Passed all gates'],
      }),
    };

    service = new DocumentsService(
      mockPrisma,
      mockStorage,
      mockConfig,
      undefined,
      mockEligibility,
    );
  });

  it('should throw BadRequestException if real data is uploaded without Consent ID (PDPA)', async () => {
    await expect(
      service.uploadDocument(
        { fileName: 'candidate.pdf', buffer: Buffer.from('%PDF-1.4\nhello') },
        'REAL_AUTHORIZED',
        undefined,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException if buffer is empty or missing', async () => {
    await expect(
      service.uploadDocument(
        { fileName: 'candidate.pdf', buffer: Buffer.alloc(0) },
        'SYNTHETIC',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('should strip piiVault object in findOne and expose safe boolean flags only', async () => {
    const res = await service.findOne('doc-db-100');
    expect(res.success).toBe(true);
    expect((res.data as any).piiVault).toBeUndefined();
    expect(res.data.hasPiiVault).toBe(true);
    expect(res.data.piiPurged).toBe(false);
  });

  it('should throw NotFoundException in findOne when document does not exist in database', async () => {
    await expect(service.findOne('doc-does-not-exist')).rejects.toThrow(NotFoundException);
  });

  it('should persist status, corrections, and trainingEligibilityStatus on submitReview', async () => {
    const reviewResult = await service.submitReview('doc-db-100', {
      status: ReviewActionStatus.APPROVED,
      corrections: { skills: ['Updated Skill'] },
      reviewNotes: 'Verified by reviewer',
    });

    expect(reviewResult.success).toBe(true);
    expect(reviewResult.data.status).toBe(ReviewActionStatus.APPROVED);
    expect(reviewResult.data.trainingEligibilityStatus).toBe('APPROVED_FOR_TRAINING');

    const updatedDoc = await service.findOne('doc-db-100');
    expect(updatedDoc.data.status).toBe(ReviewActionStatus.APPROVED);
    expect(updatedDoc.data.trainingEligibilityStatus).toBe('APPROVED_FOR_TRAINING');
  });

  it('should soft-delete document when remove() is called', async () => {
    const res = await service.remove('doc-db-100');
    expect(res.success).toBe(true);
    expect(storedDoc.deletedAt).toBeTruthy();
  });

  it('should clear synthetic documents when clearSyntheticDocuments() is called', async () => {
    const res = await service.clearSyntheticDocuments(false);
    expect(res.success).toBe(true);
  });
});
