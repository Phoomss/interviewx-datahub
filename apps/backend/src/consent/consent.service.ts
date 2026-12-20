import {
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
  Optional,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MinioService } from '../storage/minio.service';
import { QueueService } from '../queue/queue.service';
import { CreateConsentDto } from './dto/create-consent.dto';
import { UploadRealDocumentDto } from './dto/upload-real-document.dto';
import { AuthorizationDecisionService } from './authorization-decision.service';
import { PiiVaultService } from './pii-vault.service';

@Injectable()
export class ConsentService {
  private readonly logger = new Logger(ConsentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly minio: MinioService,
    private readonly authDecisionService: AuthorizationDecisionService,
    private readonly piiVaultService: PiiVaultService,
    @Optional() private readonly queueService?: QueueService,
  ) {}

  /**
   * บันทึกหนังสือยินยอมฉบับใหม่ พร้อมบันทึกประวัติการให้ความยินยอม (Immutable Consent History)
   */
  async createConsent(dto: CreateConsentDto, actorId?: string, userIp: string = '127.0.0.1') {
    const consentId = `consent-${Date.now().toString(36)}`;
    const subjectId = dto.subjectIdentifier.trim();

    try {
      // 1. Upsert master Subject entity
      let subjectRefId: string | null = null;
      try {
        const subject = await this.prisma.subject.upsert({
          where: { pseudonymousId: subjectId },
          update: { status: 'ACTIVE' },
          create: { pseudonymousId: subjectId, status: 'ACTIVE' },
        });
        subjectRefId = subject.id;
      } catch (e: any) {
        this.logger.debug(`Subject entity upsert deferred: ${e.message}`);
      }

      const consent = await this.prisma.consentRecord.create({
        data: {
          id: consentId,
          subjectIdentifier: subjectId,
          subjectRefId,
          consentVersion: dto.consentVersion || '1.0',
          consentType: dto.consentType,
          legalBasis: (dto.legalBasis as any) || 'CONSENT',
          status: 'ACTIVE',
          permittedPurposes: dto.permittedPurposes || [
            'DOCUMENT_EXTRACTION',
            'PROFILE_MANAGEMENT',
            'DATASET_PREPARATION',
          ],
          permittedDataCategories: dto.permittedDataCategories || [
            'RESUME',
            'CV',
            'ACADEMIC_CV',
            'PORTFOLIO',
            'CERTIFICATE',
          ],
          permittedProcessingActivities: dto.permittedProcessingActivities || [
            'PARSING',
            'OCR',
            'DEEP_EXTRACTION',
            'PII_VAULTING',
          ],
          agreementDocumentUrl: dto.agreementDocumentUrl || null,
          evidenceReference: dto.evidenceReference || null,
          collectionMethod: dto.collectionMethod || 'DIRECT_PORTAL',
          expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
          isActive: true,
          grantedAt: new Date(),
        },
      });

      // บันทึก Immutable History
      await this.prisma.consentHistory.create({
        data: {
          consentId: consent.id,
          action: 'GRANTED',
          previousState: null,
          newState: consent as any,
          reason: 'Initial consent granted by subject',
          actorId: actorId || null,
          actorIp: userIp,
        },
      });

      // Audit Log
      await this.prisma.auditLog.create({
        data: {
          action: 'CREATE_CONSENT',
          entityName: 'ConsentRecord',
          entityId: consent.id,
          ipAddress: userIp,
          payloadDiff: {
            subjectIdentifier: subjectId,
            version: consent.consentVersion,
            purposes: consent.permittedPurposes,
          },
        },
      });

      return {
        success: true,
        message: 'บันทึกหนังสือแสดงความยินยอมสำเร็จ',
        data: consent,
      };
    } catch (err: any) {
      this.logger.error(`Failed to create consent record: ${err.message}`);
      throw err;
    }
  }

  /**
   * ดึงรายการหนังสือยินยอมทั้งหมดในระบบ
   */
  async listConsents() {
    const consents = await this.prisma.consentRecord.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { documents: true, consentHistories: true, authorizationLogs: true },
        },
      },
    });
    return { success: true, data: consents };
  }

  /**
   * ดึงรายละเอียดหนังสือยินยอมรายฉบับ พร้อมประวัติการเปลี่ยนแปลง
   */
  async getConsent(id: string) {
    const consent = await this.prisma.consentRecord.findUnique({
      where: { id },
      include: {
        consentHistories: { orderBy: { createdAt: 'desc' } },
        documents: { select: { id: true, fileName: true, status: true, classification: true } },
        authorizationLogs: { take: 20, orderBy: { evaluatedAt: 'desc' } },
      },
    });
    if (!consent) {
      throw new NotFoundException(`ไม่พบหนังสือยินยอมรหัส ${id}`);
    }
    return { success: true, data: consent };
  }

  /**
   * นำเข้าเรซูเมจริงพร้อมตรวจสอบสิทธิ์การประมวลผล (Authorization Check) และแยกเก็บ PII เข้าสู่ PiiVault
   */
  async onboardRealDocument(dto: UploadRealDocumentDto, userIp: string = '127.0.0.1', actorId?: string) {
    // 1. ตรวจสอบสิทธิ์ผ่าน Authorization Decision Service
    await this.authDecisionService.enforceAuthorization(
      {
        consentId: dto.consentId,
        purpose: 'DOCUMENT_EXTRACTION',
        activity: 'PII_VAULTING',
        dataCategory: 'RESUME',
      },
      actorId,
      userIp,
    );

    const docId = `doc-real-${Date.now().toString(36)}`;
    const storagePath = `raw-documents/real-authorized/${docId}.pdf`;
    // Always generate a cryptographically random pseudonymous ID (never embed nationalId digits)
    const subjectId = this.piiVaultService.generatePseudonymousId();

    const result = await this.prisma.$transaction(async (tx) => {
      // 1. สร้างแถว Document
      const doc = await tx.document.create({
        data: {
          id: docId,
          fileName: dto.fileName,
          originalFilename: dto.fileName,
          fileType: 'PDF',
          fileSizeBytes: 310000,
          storagePath,
          sourceType: 'REAL_AUTHORIZED' as any,
          isSynthetic: false,
          status: 'IN_REVIEW' as any,
          classification: 'RESUME',
          classificationConfidence: 0.99,
          trainingEligibilityStatus: 'EXTRACTION_COMPLETED',
          subjectId,
          consentId: dto.consentId,
          uploadedById: actorId || null,
        },
      });

      // 2. แยกเก็บ PII ใน PiiVault พร้อมเข้ารหัส AES-256-GCM ภายใน Transaction เดียวกัน
      await this.piiVaultService.storePii(
        {
          documentId: doc.id,
          subjectId,
          fullName: dto.piiData.fullName,
          email: dto.piiData.email,
          phoneNumber: dto.piiData.phoneNumber,
          address: dto.piiData.address,
          nationalId: dto.piiData.nationalId,
        },
        tx,
      );

      // 3. จัดเก็บ Profile ที่ไม่มี PII ลง ParsedProfile
      const profile = await tx.parsedProfile.create({
        data: {
          documentId: doc.id,
          rawText: dto.rawText || `Raw content of real CV for pseudonym ${subjectId}`,
          structuredData: dto.profileData as any,
          confidenceScore: 0.98,
          extractorVersion: 'verified-onboarding-v2.0',
        },
      });

      // 4. บันทึกประวัติใน AuditLog
      await tx.auditLog.create({
        data: {
          userId: actorId || null,
          action: 'ONBOARD_REAL_CV',
          entityName: 'Document',
          entityId: doc.id,
          ipAddress: userIp,
          payloadDiff: {
            consentId: dto.consentId,
            subjectId,
            fileName: dto.fileName,
            piiVaultIsolated: true,
          },
        },
      });

      return { doc, subjectId, profileId: profile.id };
    });

    return {
      success: true,
      message: 'นำเข้าเรซูเมจริงและแยกเก็บ PII เข้าสู่ PiiVault สำเร็จ',
      data: result,
    };
  }

  /**
   * ถอนความยินยอมแบบ 2-Phase Idempotent DB + MinIO Deletion พร้อม Recovery Strategy:
   * - Phase A (DB Transaction): เพิกถอน Consent, ตั้งสถานะ Subject/Document เป็น DELETION_PENDING,
   *   ทำลาย PII ใน PiiVault และล้าง rawText/DocumentPage
   * - Phase B (MinIO Storage Deletion): ลบไฟล์ดิบออกจาก Object Storage พร้อม Retry 3 ครั้ง
   * - Phase C (Finalization / Recovery):
   *   - หากลบ MinIO สำเร็จทั้งหมด: อัปเดตเป็น CONSENT_WITHDRAWN และบันทึก AuditLog สมบูรณ์
   *   - หากลบ MinIO ล้มเหลวบางส่วน: คงสถานะ DELETION_PENDING, ส่งงาน Retry เข้า BullMQ,
   *     บันทึก AuditLog และตอบ HTTP 503 โดยไม่อ้างว่าลบข้อมูลครบถ้วนแล้ว
   */
  async revokeConsent(
    consentId: string,
    reason: string = 'Data Subject Request',
    actorId?: string,
    userIp: string = '127.0.0.1',
  ) {
    const effectiveReason = reason || 'Data Subject Request';
    this.logger.warn(`Executing PDPA Consent Revocation for ID: ${consentId}.`);

    const consent = await this.prisma.consentRecord.findUnique({
      where: { id: consentId },
      include: { documents: true },
    });

    if (!consent) {
      throw new NotFoundException(`ไม่พบหนังสือยินยอมรหัส ${consentId}`);
    }

    const docs = consent.documents || [];
    const withdrawnAt = new Date();
    let candidateExportsToInspect: any[] = [];

    // Phase A: Atomic DB Revocation & PII Vault Purge
    await this.prisma.$transaction(async (tx) => {
      await tx.consentRecord.update({
        where: { id: consentId },
        data: {
          status: 'WITHDRAWN',
          isActive: false,
          revokedAt: consent.revokedAt || withdrawnAt,
          withdrawnAt: consent.withdrawnAt || withdrawnAt,
        },
      });

      if (consent.subjectIdentifier) {
        await tx.subject.updateMany({
          where: { pseudonymousId: consent.subjectIdentifier },
          data: { status: docs.length > 0 ? 'DELETION_PENDING' : 'CONSENT_WITHDRAWN' },
        });
      }

      await tx.consentHistory.create({
        data: {
          consentId,
          action: 'WITHDRAWN',
          previousState: { status: consent.status, isActive: consent.isActive },
          newState: { status: 'WITHDRAWN', isActive: false, withdrawnAt },
          reason: effectiveReason,
          actorId: actorId || null,
          actorIp: userIp,
        },
      });

      for (const doc of docs) {
        await this.piiVaultService.purgePii(doc.id, tx);

        await tx.document.update({
          where: { id: doc.id },
          data: {
            status: 'ARCHIVED' as any,
            trainingEligibilityStatus: 'DELETION_PENDING',
            trainingEligibilityReason: `Consent withdrawn on ${withdrawnAt.toISOString()}: ${effectiveReason}`,
            deletedAt: withdrawnAt,
          },
        });

        await tx.parsedProfile.updateMany({
          where: { documentId: doc.id },
          data: {
            rawText: '[PURGED_UNDER_PDPA_CONSENT_REVOCATION]',
            structuredData: Prisma.JsonNull,
            originalExtractedData: Prisma.DbNull,
            humanCorrectedData: Prisma.DbNull,
          },
        });
        await tx.fieldProvenanceRecord.deleteMany({ where: { documentId: doc.id } });
        await tx.documentSection.deleteMany({ where: { documentId: doc.id } });
        await tx.documentPage.deleteMany({
          where: { documentId: doc.id },
        });
      }

      candidateExportsToInspect = await tx.datasetExport.findMany({
        orderBy: { createdAt: 'desc' },
        select: { id: true, exportName: true, dvcHash: true, createdAt: true },
      });
    });

    // Phase B: MinIO Object Storage Deletion with Bounded Retry (3 attempts)
    const purgedDocIds: string[] = [];
    const failedDocs: { documentId: string; storagePath: string; error: string }[] = [];

    for (const doc of docs) {
      if (!doc.storagePath) {
        purgedDocIds.push(doc.id);
        continue;
      }

      let deleted = false;
      let lastError = 'Storage delete failed';
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          await this.minio.deleteRawDocument(doc.storagePath);
          deleted = true;
          break;
        } catch (storageErr: any) {
          lastError = storageErr?.message || 'Unknown MinIO error';
          if (attempt < 3) {
            await new Promise((r) => setTimeout(r, attempt * 50));
          }
        }
      }

      if (deleted) {
        purgedDocIds.push(doc.id);
      } else {
        this.logger.error(
          `MinIO purge failed after 3 attempts for revoked document '${doc.id}' (${doc.storagePath}): ${lastError}`,
        );
        failedDocs.push({
          documentId: doc.id,
          storagePath: doc.storagePath,
          error: lastError,
        });
      }
    }

    // Phase C: Reconcile DB State & Audit Log
    for (const docId of purgedDocIds) {
      await this.prisma.document.update({
        where: { id: docId },
        data: {
          trainingEligibilityStatus: 'CONSENT_WITHDRAWN',
        },
      });
    }

    if (failedDocs.length === 0) {
      if (consent.subjectIdentifier) {
        await this.prisma.subject.updateMany({
          where: { pseudonymousId: consent.subjectIdentifier },
          data: { status: 'CONSENT_WITHDRAWN' },
        });
      }

      await this.prisma.auditLog.create({
        data: {
          userId: actorId || null,
          action: 'CONSENT_REVOKE_AND_PURGE_COMPLETED',
          entityName: 'ConsentRecord',
          entityId: consentId,
          ipAddress: userIp,
          payloadDiff: {
            subjectIdentifier: consent.subjectIdentifier,
            revokedAt: withdrawnAt.toISOString(),
            affectedDocumentsCount: docs.length,
            purgedDocumentsCount: purgedDocIds.length,
            storagePurged: true,
            piiVaultPurged: true,
            reason: effectiveReason,
            candidateExportsToInspect,
          },
        },
      });

      return {
        success: true,
        message: 'เพิกถอนความยินยอม ทำลาย PII ใน PiiVault และลบไฟล์ต้นฉบับใน Object Storage เรียบร้อยแล้ว (PDPA Compliant)',
        data: {
          consentId,
          status: 'WITHDRAWN',
          isActive: false,
          withdrawnAt: withdrawnAt.toISOString(),
          piiVaultPurged: true,
          storagePurged: true,
          affectedDocumentsCount: docs.length,
          candidateExportsToInspect,
        },
      };
    }

    // Partial failure: DB PII purged, MinIO deletion failed — enqueue recovery job & fail transparently
    await this.prisma.auditLog.create({
      data: {
        userId: actorId || null,
        action: 'CONSENT_REVOKE_STORAGE_PURGE_PENDING_RETRY',
        entityName: 'ConsentRecord',
        entityId: consentId,
        ipAddress: userIp,
        payloadDiff: {
          subjectIdentifier: consent.subjectIdentifier,
          revokedAt: withdrawnAt.toISOString(),
          piiVaultPurged: true,
          storagePurged: false,
          purgedDocIds,
          failedDocs,
          reason: effectiveReason,
        },
      },
    });

    if (this.queueService && typeof (this.queueService as any).enqueueConsentCleanupJob === 'function') {
      await (this.queueService as any).enqueueConsentCleanupJob({
        consentId,
        subjectIdentifier: consent.subjectIdentifier,
        failedDocs,
      });
    }

    throw new ServiceUnavailableException({
      success: false,
      message:
        'เพิกถอนความยินยอมและทำลายข้อมูล PII ในฐานข้อมูลแล้ว แต่การลบไฟล์ต้นฉบับใน Object Storage ล้มเหลวบางส่วน ระบบบันทึกสถานะ DELETION_PENDING เพื่อรอดำเนินการซ้ำ (สามารถเรียกซ้ำได้อย่างปลอดภัย)',
      consentId,
      piiVaultPurged: true,
      storagePurged: false,
      pendingStorageDeletionDocIds: failedDocs.map((f) => f.documentId),
    });
  }

  /**
   * ดึงข้อมูลใน PiiVault (เรียกผ่าน PiiVaultService พร้อมจำกัดสิทธิ์ ADMIN)
   */
  async getPiiVault(documentId: string, userRole: string = 'ANNOTATOR', actorId?: string, userIp: string = '127.0.0.1') {
    return this.piiVaultService.retrievePii(documentId, userRole, actorId, 'MANUAL_INSPECTION', userIp);
  }
}
