import {
  Injectable,
  OnModuleInit,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MinioService } from '../storage/minio.service';
import { CreateConsentDto } from './dto/create-consent.dto';
import { UploadRealDocumentDto } from './dto/upload-real-document.dto';
import { AuthorizationDecisionService } from './authorization-decision.service';
import { PiiVaultService } from './pii-vault.service';

@Injectable()
export class ConsentService implements OnModuleInit {
  private readonly logger = new Logger(ConsentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly minio: MinioService,
    private readonly authDecisionService: AuthorizationDecisionService,
    private readonly piiVaultService: PiiVaultService,
  ) {}

  async onModuleInit() {
    try {
      await this.prisma.consentRecord.upsert({
        where: { id: 'consent-demo-9841' },
        update: {
          permittedPurposes: [
            'DOCUMENT_EXTRACTION',
            'PROFILE_MANAGEMENT',
            'RESUME_ANALYSIS',
            'PORTFOLIO_ANALYSIS',
            'DATASET_PREPARATION',
            'AI_MODEL_TRAINING',
            'MODEL_FINE_TUNING',
            'AI_EVALUATION',
            'ACADEMIC_RESEARCH',
            'SYSTEM_IMPROVEMENT',
          ],
          permittedDataCategories: [
            'RESUME',
            'CV',
            'ACADEMIC_CV',
            'PORTFOLIO',
            'TRANSCRIPT',
            'CERTIFICATE',
            'RECOMMENDATION_LETTER',
            'RESEARCH_PAPER',
            'PROJECT_REPORT',
            'EMPLOYMENT_DOCUMENT',
            'SCHOLARSHIP_DOCUMENT',
            'TRAINING_RECORD',
            'OTHER',
          ],
          permittedProcessingActivities: [
            'PARSING',
            'OCR',
            'DEEP_EXTRACTION',
            'PII_VAULTING',
            'QUALITY_VALIDATION',
            'HUMAN_REVIEW',
            'DATASET_EXPORT',
            'ANONYMIZATION',
          ],
        },
        create: {
          id: 'consent-demo-9841',
          subjectIdentifier: 'SUBJ-2026-9841',
          consentVersion: '1.0',
          consentType: 'LLM_TRAINING_AND_EVALUATION',
          legalBasis: 'CONSENT',
          status: 'ACTIVE',
          permittedPurposes: [
            'DOCUMENT_EXTRACTION',
            'PROFILE_MANAGEMENT',
            'RESUME_ANALYSIS',
            'PORTFOLIO_ANALYSIS',
            'DATASET_PREPARATION',
            'AI_MODEL_TRAINING',
            'MODEL_FINE_TUNING',
            'AI_EVALUATION',
            'ACADEMIC_RESEARCH',
            'SYSTEM_IMPROVEMENT',
          ],
          permittedDataCategories: [
            'RESUME',
            'CV',
            'ACADEMIC_CV',
            'PORTFOLIO',
            'TRANSCRIPT',
            'CERTIFICATE',
            'RECOMMENDATION_LETTER',
            'RESEARCH_PAPER',
            'PROJECT_REPORT',
            'EMPLOYMENT_DOCUMENT',
            'SCHOLARSHIP_DOCUMENT',
            'TRAINING_RECORD',
            'OTHER',
          ],
          permittedProcessingActivities: [
            'PARSING',
            'OCR',
            'DEEP_EXTRACTION',
            'PII_VAULTING',
            'QUALITY_VALIDATION',
            'HUMAN_REVIEW',
            'DATASET_EXPORT',
            'ANONYMIZATION',
          ],
          agreementDocumentUrl: 'https://minio.internal/consent-agreements/signed-9841.pdf',
          evidenceReference: 'EVID-SHA256-489bf2a1',
          collectionMethod: 'DIRECT_PORTAL',
          isActive: true,
          grantedAt: new Date(),
          expiresAt: new Date(Date.now() + 365 * 24 * 3600 * 1000 * 3), // 3 years
        },
      });
      this.logger.log('Default Consent Record seeded: consent-demo-9841');
    } catch (err) {
      this.logger.debug(`Consent record auto-seed deferred: ${err.message}`);
    }
  }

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
   * ถอนความยินยอม (Consent Revocation / Withdrawal):
   * - เพิกถอน ConsentRecord และบันทึกประวัติ immutable
   * - ทำลายข้อมูล PII ใน PiiVault (Hard Delete)
   * - ลบไฟล์ต้นฉบับออกจาก MinIO Object Storage และล้าง rawText ที่อาจมี PII
   * - ปรับสถานะ Document เป็น ARCHIVED และ TrainingEligibility เป็น CONSENT_WITHDRAWN
   * - ป้องกันการนำข้อมูลไปส่งออกหรือฝึกสอน AI โมเดล
   */
  async revokeConsent(
    consentId: string,
    reason: string = 'Data Subject Request',
    actorId?: string,
    userIp: string = '127.0.0.1',
  ) {
    this.logger.warn(`Executing PDPA Consent Revocation for ID: ${consentId}. Reason: ${reason}`);

    const consent = await this.prisma.consentRecord.findUnique({
      where: { id: consentId },
      include: { documents: true },
    });

    if (!consent) {
      throw new NotFoundException(`ไม่พบหนังสือยินยอมรหัส ${consentId}`);
    }

    const docs = consent.documents || [];
    const withdrawnAt = new Date();

    await this.prisma.$transaction(async (tx) => {
      // 1. เพิกถอนสถานะ Consent
      await tx.consentRecord.update({
        where: { id: consentId },
        data: {
          status: 'WITHDRAWN',
          isActive: false,
          revokedAt: withdrawnAt,
          withdrawnAt,
        },
      });

      // 1.1 อัปเดตสถานะใน Master Subject Entity
      if (consent.subjectIdentifier) {
        await tx.subject.updateMany({
          where: { pseudonymousId: consent.subjectIdentifier },
          data: { status: 'CONSENT_WITHDRAWN' },
        });
      }

      // 2. บันทึก Immutable History
      await tx.consentHistory.create({
        data: {
          consentId,
          action: 'WITHDRAWN',
          previousState: { status: consent.status, isActive: consent.isActive },
          newState: { status: 'WITHDRAWN', isActive: false, withdrawnAt },
          reason,
          actorId: actorId || null,
          actorIp: userIp,
        },
      });

      // 3. ทำลาย PII ใน PiiVault ภายใน Transaction และอัปเดตสถานะเอกสารทุกฉบับที่เกี่ยวข้อง
      for (const doc of docs) {
        await this.piiVaultService.purgePii(doc.id, tx);

        await tx.document.update({
          where: { id: doc.id },
          data: {
            status: 'ARCHIVED' as any,
            trainingEligibilityStatus: 'CONSENT_WITHDRAWN',
            trainingEligibilityReason: `Consent withdrawn on ${withdrawnAt.toISOString()}: ${reason}`,
            deletedAt: withdrawnAt,
          },
        });

        // Redact rawText and delete raw document pages that may retain unmasked PII
        if (tx.parsedProfile?.updateMany) {
          await tx.parsedProfile.updateMany({
            where: { documentId: doc.id },
            data: { rawText: '[PURGED_UNDER_PDPA_CONSENT_REVOCATION]' },
          });
        }
        if (tx.documentPage?.deleteMany) {
          await tx.documentPage.deleteMany({
            where: { documentId: doc.id },
          });
        }
      }

      // 3.1 ตรวจสอบประวัติ DatasetExport ย้อนหลังเพื่อแจ้งเตือน Retraction Alert
      const pastExports = await tx.datasetExport.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: { id: true, exportName: true, dvcHash: true },
      });

      // 4. บันทึก AuditLog
      await tx.auditLog.create({
        data: {
          userId: actorId || null,
          action: 'CONSENT_REVOKE_AND_PURGE',
          entityName: 'ConsentRecord',
          entityId: consentId,
          ipAddress: userIp,
          payloadDiff: {
            subjectIdentifier: consent.subjectIdentifier,
            revokedAt: withdrawnAt.toISOString(),
            affectedDocumentsCount: docs.length,
            reason,
            candidateExportsToInspect: pastExports,
          },
        },
      });
    });

    // 5. ลบไฟล์เอกสารต้นฉบับออกจาก MinIO Storage (PDPA Right to be Forgotten)
    const storageCleanupErrors: string[] = [];
    for (const doc of docs) {
      if (doc.storagePath && typeof this.minio.deleteRawDocument === 'function') {
        try {
          await this.minio.deleteRawDocument(doc.storagePath);
        } catch (storageErr: any) {
          this.logger.warn(
            `Could not delete MinIO object '${doc.storagePath}' for revoked document '${doc.id}': ${storageErr.message}`,
          );
          storageCleanupErrors.push(doc.id);
        }
      }
    }

    return {
      success: true,
      message: `เพิกถอนความยินยอมและทำลายข้อมูล PII ใน PiiVault เรียบร้อยแล้ว (PDPA Compliant)`,
      data: {
        consentId,
        status: 'WITHDRAWN',
        isActive: false,
        withdrawnAt: withdrawnAt.toISOString(),
        affectedDocumentsCount: docs.length,
        storageCleanupWarnings: storageCleanupErrors.length ? storageCleanupErrors : undefined,
      },
    };
  }

  /**
   * ดึงข้อมูลใน PiiVault (เรียกผ่าน PiiVaultService พร้อมจำกัดสิทธิ์ ADMIN)
   */
  async getPiiVault(documentId: string, userRole: string = 'ANNOTATOR', actorId?: string, userIp: string = '127.0.0.1') {
    return this.piiVaultService.retrievePii(documentId, userRole, actorId, 'MANUAL_INSPECTION', userIp);
  }
}
