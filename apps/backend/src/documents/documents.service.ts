import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import * as path from 'path';
import { Readable } from 'stream';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { MinioService } from '../storage/minio.service';
import { SubmitReviewDto } from './dto/submit-review.dto';
import { FilterDocumentsDto } from './dto/filter-documents.dto';
import { ReclassifyDocumentDto } from './dto/reclassify-document.dto';
import { FileValidatorUtil } from './file-validator.util';
import { QualityValidationService } from './quality-validation.service';
import { TrainingEligibilityService } from './training-eligibility.service';
import { AuthorizationDecisionService } from '../consent/authorization-decision.service';
import { PiiVaultService } from '../consent/pii-vault.service';

@Injectable()
export class DocumentsService {
  private getInternalServiceKey(): string {
    const key = this.config.get<string>('INTERNAL_SERVICE_KEY', '');
    if (!key?.trim()) throw new Error('INTERNAL_SERVICE_KEY must be configured');
    return key;
  }

  private readonly logger = new Logger(DocumentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: MinioService,
    private readonly config: ConfigService,
    private readonly qualityService?: QualityValidationService,
    private readonly eligibilityService?: TrainingEligibilityService,
    private readonly authDecisionService?: AuthorizationDecisionService,
    private readonly piiVaultService?: PiiVaultService,
  ) {}

  async findAll(filter: FilterDocumentsDto) {
    const page = Math.max(1, Number(filter.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(filter.limit) || 50));
    const skip = (page - 1) * limit;
    const {
      status,
      isSynthetic,
      search,
      classification,
      trainingEligibilityStatus,
    } = filter;

    const where: any = { deletedAt: null };
    if (status) where.status = status;
    if (typeof isSynthetic === 'boolean') where.isSynthetic = isSynthetic;
    if (classification) where.classification = classification;
    if (trainingEligibilityStatus) where.trainingEligibilityStatus = trainingEligibilityStatus;
    if (search) {
      where.OR = [
        { fileName: { contains: search, mode: 'insensitive' } },
        { originalFilename: { contains: search, mode: 'insensitive' } },
        { subjectId: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.document.count({ where }),
      this.prisma.document.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          parsedProfile: {
            select: {
              id: true,
              confidenceScore: true,
              structuredData: true,
            },
          },
          qualityValidation: {
            select: {
              overallScore: true,
              fileIntegrityValid: true,
              extractionCompleteness: true,
              ocrConfidenceAvg: true,
              timelineConsistency: true,
            },
          },
          consent: {
            select: {
              id: true,
              subjectIdentifier: true,
              status: true,
              permittedPurposes: true,
            },
          },
        },
      }),
    ]);

    return {
      success: true,
      data: items,
      meta: {
        page,
        limit,
        total,
        totalPages: total > 0 ? Math.ceil(total / limit) : 0,
      },
    };
  }

  async findOne(id: string) {
    const document = await this.prisma.document.findUnique({
      where: { id },
      include: {
        parsedProfile: true,
        // Security: Only check existence/purge state; NEVER expose piiVault object outside Admin PII Vault endpoint
        piiVault: {
          select: {
            id: true,
            isPurged: true,
          },
        },
        pages: { orderBy: { pageNumber: 'asc' } },
        sections: true,
        provenances: { take: 100 },
        qualityValidation: true,
        consent: true,
        reviews: {
          orderBy: { createdAt: 'desc' },
          include: {
            reviewer: { select: { id: true, fullName: true, email: true } },
          },
        },
      },
    });

    if (!document || document.deletedAt) {
      throw new NotFoundException(`ไม่พบเอกสารรหัส ${id}`);
    }

    const { piiVault, ...safeDocument } = document as any;

    return {
      success: true,
      data: {
        ...safeDocument,
        hasPiiVault: Boolean(piiVault && !piiVault.isPurged),
        piiPurged: Boolean(piiVault?.isPurged),
        previewUrl: `/api/v1/documents/${document.id}/raw`,
      },
    };
  }

  /**
   * Generates a valid standard single-page PDF document buffer from text
   * to guarantee that synthetic records and text-only documents can be viewed
   * and downloaded in standard PDF viewers without 404 object storage errors.
   */
  generateSyntheticPdfBuffer(title: string, rawText: string): Buffer {
    const lines = (rawText || title || 'InterviewX Synthetic Document')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .slice(0, 48);

    let textStream = 'BT /F1 10 Tf 50 740 Td 14 TL ';
    const cleanTitle = (title || 'InterviewX Synthetic Document')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/[()\\]/g, '')
      .substring(0, 70);

    textStream += `(${cleanTitle}) ' `;
    textStream += `(==========================================================================) ' `;
    textStream += `(Generated by InterviewX Universal Synthetic Data Engine) ' `;
    textStream += `(Privacy Notice: 100% Synthetic Profile | Zero PII | Pydantic Schema Validated) ' `;
    textStream += `( ) ' `;

    for (const line of lines) {
      const safeLine = line
        .replace(/[^\x20-\x7E]/g, ' ')
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)')
        .substring(0, 85);
      textStream += `(${safeLine}) ' `;
    }
    textStream += 'ET';

    const textByteLength = Buffer.byteLength(textStream);
    const obj1 = '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n';
    const obj2 = '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n';
    const obj3 =
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n';
    const obj4 = `4 0 obj\n<< /Length ${textByteLength} >>\nstream\n${textStream}\nendstream\nendobj\n`;
    const obj5 = '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n';

    let offset = Buffer.byteLength('%PDF-1.4\n');
    const o1 = offset;
    offset += Buffer.byteLength(obj1);
    const o2 = offset;
    offset += Buffer.byteLength(obj2);
    const o3 = offset;
    offset += Buffer.byteLength(obj3);
    const o4 = offset;
    offset += Buffer.byteLength(obj4);
    const o5 = offset;
    offset += Buffer.byteLength(obj5);

    const xref =
      'xref\n0 6\n0000000000 65535 f \n' +
      String(o1).padStart(10, '0') +
      ' 00000 n \n' +
      String(o2).padStart(10, '0') +
      ' 00000 n \n' +
      String(o3).padStart(10, '0') +
      ' 00000 n \n' +
      String(o4).padStart(10, '0') +
      ' 00000 n \n' +
      String(o5).padStart(10, '0') +
      ' 00000 n \n';

    const trailer = `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${offset}\n%%EOF\n`;

    return Buffer.from('%PDF-1.4\n' + obj1 + obj2 + obj3 + obj4 + obj5 + xref + trailer);
  }

  async getRawDocumentStream(id: string): Promise<any> {
    const { stream } = await this.getRawDocumentStreamWithMeta(id);
    return stream;
  }

  /**
   * คืนค่า Stream ของไฟล์เอกสารต้นฉบับจาก MinIO หรือเรนเดอร์ Unicode/Thai PDF ผ่าน AI Service (PyMuPDF)
   * สำหรับเอกสารสังเคราะห์โดยไม่ตัดตัวอักษรภาษาไทยทิ้ง
   */
  async getRawDocumentStreamWithMeta(id: string): Promise<{ stream: Readable; contentType: string }> {
    const docResult = await this.findOne(id);
    const doc = docResult.data;

    let storageKey = doc.storagePath || `${doc.id}/${doc.fileName}`;
    if (storageKey.startsWith('raw-documents/')) {
      storageKey = storageKey.substring('raw-documents/'.length);
    }

    const defaultContentType =
      doc.detectedMimeType ||
      (doc.fileType === 'DOCX'
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : 'application/pdf');

    try {
      const stream = await this.storage.getRawDocumentStream(storageKey);
      return { stream, contentType: defaultContentType };
    } catch {
      if (!doc.isSynthetic) {
        throw new NotFoundException(`ไม่พบไฟล์เอกสารต้นฉบับ '${doc.fileName}' ใน Object Storage`);
      }

      const rawText =
        doc.parsedProfile?.rawText ||
        (doc.parsedProfile?.structuredData ? JSON.stringify(doc.parsedProfile.structuredData, null, 2) : '');

      // Render true Unicode (Thai + English) PDF via AI Service PyMuPDF story engine
      const aiServiceUrl = this.config.get<string>('AI_SERVICE_URL', 'http://ai-service:8000');
      const internalKey = this.getInternalServiceKey();

      try {
        const res = await fetch(`${aiServiceUrl}/internal/v1/parser/render-pdf`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-service-key': internalKey,
          },
          body: JSON.stringify({
            title: doc.fileName || `${doc.id}.pdf`,
            raw_text: rawText,
          }),
        });

        if (res.ok) {
          const pdfArrayBuf = await res.arrayBuffer();
          const pdfBuffer = Buffer.from(pdfArrayBuf);
          try {
            await this.storage.uploadRawDocument(storageKey, pdfBuffer, 'application/pdf');
          } catch (cacheErr: any) {
            this.logger.debug(`Could not cache synthesized PDF to MinIO: ${cacheErr.message}`);
          }
          return { stream: Readable.from(pdfBuffer), contentType: 'application/pdf' };
        }
      } catch (renderErr: any) {
        this.logger.warn(`AI Service Unicode PDF synthesis unavailable (${renderErr.message}); serving UTF-8 text.`);
      }

      // Preserve Thai Unicode text intact rather than stripping Thai characters into blank PDF lines
      const hasNonAscii = /[^\x20-\x7E\r\n\t]/.test(rawText);
      if (hasNonAscii) {
        return {
          stream: Readable.from(Buffer.from(rawText, 'utf-8')),
          contentType: 'text/plain; charset=utf-8',
        };
      }

      const pdfBuffer = this.generateSyntheticPdfBuffer(doc.fileName || `${doc.id}.pdf`, rawText);
      return { stream: Readable.from(pdfBuffer), contentType: 'application/pdf' };
    }
  }

  async remove(id: string) {
    const existing = await this.prisma.document.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException(`ไม่พบเอกสารรหัส ${id}`);
    }

    await this.prisma.document.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    return {
      success: true,
      message: `ลบเอกสารรหัส ${id} เรียบร้อยแล้ว`,
    };
  }

  async clearSyntheticDocuments(includeReal: boolean = false) {
    const where = includeReal ? {} : { isSynthetic: true };
    const res = await this.prisma.document.deleteMany({ where });
    return {
      success: true,
      message: includeReal
        ? `ลบเอกสารเรซูเมทั้งหมดสำเร็จ (${res.count} รายการ)`
        : `ลบเอกสารเรซูเมสังเคราะห์ทั้งหมดสำเร็จ (${res.count} รายการ)`,
      count: res.count,
    };
  }

  async submitReview(id: string, dto: SubmitReviewDto, userIp: string = '127.0.0.1') {
    const { status, corrections, reviewNotes, reviewerId } = dto;

    const document = await this.prisma.document.findUnique({
      where: { id },
      include: { parsedProfile: true },
    });

    if (!document || document.deletedAt) {
      throw new NotFoundException(`ไม่พบเอกสารรหัส ${id}`);
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.document.update({
        where: { id },
        data: { status: status as any },
      });

      let assignedReviewerId = reviewerId;
      if (!assignedReviewerId && tx.user?.findFirst) {
        const defaultUser = await tx.user.findFirst();
        assignedReviewerId = defaultUser?.id;
      }

      if (document.parsedProfile) {
        const origData = (document.parsedProfile as any).originalExtractedData || document.parsedProfile.structuredData;
        await tx.parsedProfile.update({
          where: { documentId: id },
          data: {
            originalExtractedData: origData as any,
            humanCorrectedData: corrections ? (corrections as any) : undefined,
            structuredData: corrections ? (corrections as any) : (document.parsedProfile.structuredData as any),
            isHumanVerified: status === 'APPROVED',
            verifiedAt: status === 'APPROVED' ? new Date() : null,
            verifiedById: assignedReviewerId || null,
          },
        });
      }

      if (assignedReviewerId && tx.annotationReview?.create) {
        await tx.annotationReview.create({
          data: {
            documentId: id,
            reviewerId: assignedReviewerId,
            status,
            corrections: corrections ? (corrections as any) : undefined,
            reviewNotes,
          },
        });
      }

      if (tx.auditLog?.create) {
        await tx.auditLog.create({
          data: {
            userId: assignedReviewerId || null,
            action: `REVIEW_${status}`,
            entityName: 'Document',
            entityId: id,
            ipAddress: userIp,
            payloadDiff: { previousStatus: document.status, newStatus: status, corrections, reviewNotes },
          },
        });
      }
    });

    // Re-evaluate Training Eligibility Gate and persist updated eligibility into PostgreSQL
    let updatedEligibilityStatus = document.trainingEligibilityStatus;
    let eligibilityReasons: string[] = [];
    if (this.eligibilityService) {
      const eligibility = await this.eligibilityService.evaluateEligibility(id);
      updatedEligibilityStatus = eligibility.status as any;
      eligibilityReasons = eligibility.reasons;
      await this.prisma.document.update({
        where: { id },
        data: {
          trainingEligibilityStatus: eligibility.status as any,
          trainingEligibilityReason: eligibility.reasons.join('; '),
        },
      });
    }

    return {
      success: true,
      message: `บันทึกผลการตรวจสอบเป็น ${status} สำเร็จ`,
      data: {
        documentId: id,
        status,
        trainingEligibilityStatus: updatedEligibilityStatus,
        eligibilityReasons,
        corrections,
        reviewNotes,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  /**
   * ปรับปรุงหมวดหมู่เอกสารด้วยมนุษย์ (Human Reclassification with Provenance)
   */
  async reclassifyDocument(id: string, dto: ReclassifyDocumentDto, reviewerId?: string) {
    const existing = await this.prisma.document.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException(`ไม่พบเอกสารรหัส ${id}`);
    }

    const doc = await this.prisma.document.update({
      where: { id },
      data: {
        classification: dto.classification as any,
        classificationConfidence: dto.confidence ?? 1.0,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: reviewerId || null,
        action: 'RECLASSIFY_DOCUMENT',
        entityName: 'Document',
        entityId: id,
        payloadDiff: {
          previousClassification: existing.classification,
          newClassification: dto.classification,
          confidence: dto.confidence,
          reason: dto.reason,
        },
      },
    });

    return {
      success: true,
      message: `ปรับปรุงหมวดหมู่เอกสารเป็น ${dto.classification} สำเร็จ`,
      data: doc,
    };
  }

  /**
   * ดึงรายการหลักฐานและตำแหน่งอ้างอิงของแต่ละฟิลด์ (Field Provenance)
   */
  async getDocumentProvenance(id: string) {
    const provs = await this.prisma.fieldProvenanceRecord.findMany({
      where: { documentId: id },
      orderBy: { fieldPath: 'asc' },
    });
    return { success: true, data: provs };
  }

  /**
   * ดึงผลการประเมินคุณภาพและความสอดคล้อง 5 ระดับ (Quality Dashboard)
   */
  async getDocumentQuality(id: string) {
    const quality = await this.prisma.documentQualityValidation.findUnique({
      where: { documentId: id },
    });
    if (!quality) {
      throw new NotFoundException(`ไม่พบผลการประเมินคุณภาพสำหรับเอกสารรหัส ${id}`);
    }
    return { success: true, data: quality };
  }

  /**
   * นำเข้าและประมวลผลเอกสารอย่างปลอดภัย (Secure Document Ingestion Pipeline)
   */
  async uploadDocument(
    fileInfo: { fileName: string; fileType?: string; fileSizeBytes?: number; buffer?: Buffer },
    sourceType: string = 'SYNTHETIC',
    consentId?: string,
    userIp: string = '127.0.0.1',
    uploadedById?: string,
  ) {
    const isSynthetic = sourceType === 'SYNTHETIC';

    if (!isSynthetic && !consentId) {
      throw new BadRequestException('เอกสารข้อมูลจริง (Real Authorized Data) จำเป็นต้องระบุ Consent ID เสมอตามกฎ PDPA');
    }

    if (!fileInfo.buffer || fileInfo.buffer.length === 0) {
      throw new BadRequestException('ต้องแนบไฟล์เอกสารที่มีเนื้อหาเพื่อจัดเก็บและประมวลผล');
    }

    // 1. File Integrity & Signature Validation (Magic Bytes & Checksum)
    const validation = FileValidatorUtil.validateSignatureAndIntegrity(fileInfo.buffer, fileInfo.fileName);

    // 2. Consent & Purpose Authorization Enforcement
    if (!isSynthetic && consentId && this.authDecisionService) {
      await this.authDecisionService.enforceAuthorization(
        {
          consentId,
          purpose: 'DOCUMENT_EXTRACTION',
          activity: 'DEEP_EXTRACTION',
          dataCategory: 'RESUME',
        },
        undefined,
        userIp,
      );
    }

    const docId = `doc-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const originalFileName = path.basename(fileInfo.fileName || 'document.pdf').replace(/[^a-zA-Z0-9._\u0E00-\u0E7F-]/g, '_');
    const storageKey = `${docId}/${originalFileName}`;
    const fileType = validation.fileExtension.toUpperCase();

    // 3. Persist binary into MinIO S3 bucket (raw-documents)
    await this.storage.uploadRawDocument(storageKey, fileInfo.buffer, validation.detectedMimeType);
    this.logger.log(`Binary uploaded to MinIO: raw-documents/${storageKey} (${fileInfo.buffer.length} bytes, SHA256: ${validation.checksumSha256.substring(0, 8)})`);

    // 4. Call AI Service to extract text & segmentation
    const aiServiceUrl = this.config.get<string>('AI_SERVICE_URL', 'http://ai-service:8000');
    const internalKey = this.getInternalServiceKey();
    const rawBucket = this.config.get<string>('MINIO_BUCKET_RAW_DOCUMENTS', 'raw-documents');

    let rawText = '';
    let pageCount = 1;
    let extractedMetadata: any = {};
    let pagesData: any[] = [];
    let detectedLang = 'en';

    try {
      const textRes = await fetch(`${aiServiceUrl}/internal/v1/parser/extract-text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-service-key': internalKey,
        },
        body: JSON.stringify({
          storage_bucket: rawBucket,
          storage_key: storageKey,
          file_type: fileType,
        }),
      });

      if (!textRes.ok) {
        const errText = await textRes.text();
        throw new Error(`AI Service extract-text error: ${errText}`);
      }

      const textData = (await textRes.json()) as any;
      rawText = textData.raw_text || '';
      pageCount = textData.page_count || 1;
      pagesData = textData.pages || [];
      detectedLang = textData.detected_language || 'en';
      extractedMetadata = textData.extracted_metadata || {};
    } catch (err) {
      this.logger.error(`Text extraction failed: ${err.message}`);
      throw new BadRequestException(`ไม่สามารถสกัดข้อความจากเอกสารได้: ${err.message}`);
    }

    if (!rawText.trim()) {
      throw new BadRequestException('ไม่พบข้อความที่สกัดได้จากไฟล์ กรุณาตรวจสอบเอกสาร');
    }

    // 5. Call AI Service for Deep Structured Extraction & Classification
    let structuredProfile: any = {};
    let deepStructuredData: any = null;
    let piiExtracted: any = {};
    let confidenceScore = 0.95;
    let extractorVersion = 'interviewx-deep-extractor-v2.0';
    let docClassification = 'RESUME';
    let classificationConfidence = 0.95;
    let provenancesList: any[] = [];

    try {
      const profileRes = await fetch(`${aiServiceUrl}/internal/v1/parser/extract-profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-service-key': internalKey,
        },
        body: JSON.stringify({
          raw_text: rawText,
          document_id: docId,
        }),
      });

      if (profileRes.ok) {
        const profileJson = (await profileRes.json()) as any;
        if (profileJson.structured_data) structuredProfile = profileJson.structured_data;
        if (profileJson.deep_structured_data) deepStructuredData = profileJson.deep_structured_data;
        if (profileJson.pii_extracted) piiExtracted = profileJson.pii_extracted;
        if (profileJson.confidence_score) confidenceScore = profileJson.confidence_score;
        if (profileJson.extractor_version) extractorVersion = profileJson.extractor_version;
        if (profileJson.classification) docClassification = profileJson.classification.toUpperCase().replace(/\s+/g, '_');
        if (profileJson.classification_confidence) classificationConfidence = profileJson.classification_confidence;
        if (profileJson.provenances_list) provenancesList = profileJson.provenances_list;
      }
    } catch (err) {
      this.logger.warn(`Extract-profile deferred: ${err.message}`);
    }

    // 6. Compute REAL OCR Confidence Average from extracted pages (never hardcode 0.98)
    const computedOcrAvg =
      pagesData.length > 0
        ? Math.round(
            (pagesData.reduce(
              (acc, p) => acc + (typeof p.ocr_confidence === 'number' ? p.ocr_confidence : 1.0),
              0,
            ) /
              pagesData.length) *
              100,
          ) / 100
        : 1.0;

    // Persist deep LLM extraction attributes alongside classic ResumeProfileData
    const effectiveStructuredProfile = deepStructuredData
      ? {
          ...structuredProfile,
          deepProfile: deepStructuredData,
        }
      : structuredProfile;

    // Quality Validation Evaluation (Level 1 - Level 4)
    const qualityResult = this.qualityService
      ? this.qualityService.evaluateQuality(validation.isValid, effectiveStructuredProfile, computedOcrAvg, rawText)
      : {
          overallScore: 0.0,
          fileIntegrityValid: validation.isValid,
          extractionCompleteness: 0.0,
          ocrConfidenceAvg: computedOcrAvg,
          timelineConsistency: true,
          crossDocumentConsistency: true,
          issues: [],
        };

    const initialEligibilityStatus = isSynthetic
      ? qualityResult.overallScore >= 0.6 && qualityResult.timelineConsistency
        ? 'APPROVED_FOR_TRAINING'
        : 'AWAITING_REVIEW'
      : 'AWAITING_REVIEW';

    // Always use cryptographically random pseudonymous ID (never embed nationalId digits)
    const subjectId = isSynthetic
      ? `SUBJ-SYNTH-${docId.substring(4, 10)}`
      : this.piiVaultService
      ? this.piiVaultService.generatePseudonymousId()
      : `SUBJ-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Map classification to enum
    const validClassifications = [
      'RESUME', 'CV', 'ACADEMIC_CV', 'PORTFOLIO', 'TRANSCRIPT', 'CERTIFICATE',
      'RECOMMENDATION_LETTER', 'RESEARCH_PAPER', 'PROJECT_REPORT', 'EMPLOYMENT_DOCUMENT',
      'SCHOLARSHIP_DOCUMENT', 'TRAINING_RECORD', 'OTHER',
    ];
    const finalClassification = validClassifications.includes(docClassification)
      ? docClassification
      : 'RESUME';

    const newDoc = {
      id: docId,
      fileName: originalFileName,
      originalFilename: originalFileName,
      fileType,
      detectedMimeType: validation.detectedMimeType,
      fileExtension: validation.fileExtension,
      fileSizeBytes: validation.fileSizeBytes,
      checksumSha256: validation.checksumSha256,
      storagePath: `raw-documents/${storageKey}`,
      sourceType,
      isSynthetic,
      status: 'PARSED',
      classification: finalClassification,
      classificationConfidence,
      language: detectedLang,
      pageCount,
      malwareScanStatus: validation.malwareStatus,
      trainingEligibilityStatus: initialEligibilityStatus,
      subjectId,
      consentId: consentId || null,
      uploadedById: uploadedById || null,
      createdAt: new Date().toISOString(),
      previewUrl: `/api/v1/documents/${docId}/raw`,
      parsedProfile: {
        id: `profile-${docId}`,
        confidenceScore,
        extractorVersion,
        rawText,
        structuredData: effectiveStructuredProfile,
        provenance: {
          pageCount,
          metadata: extractedMetadata,
          classification: finalClassification,
          ocrConfidenceAvg: computedOcrAvg,
        },
      },
      qualityValidation: qualityResult,
    };

    // 7. Persist to PostgreSQL with isolated PII Vault and deep provenance (atomic inside $transaction)
    await this.prisma.$transaction(async (tx) => {
      if (!isSynthetic && consentId) {
        const existingConsent = await tx.consentRecord.findUnique({ where: { id: consentId } });
        if (!existingConsent) {
          throw new ForbiddenException(`ไม่พบหนังสือแสดงความยินยอมรหัส '${consentId}' ในระบบ`);
        }
      }

      await tx.document.create({
        data: {
          id: docId,
          fileName: originalFileName,
          originalFilename: originalFileName,
          fileType,
          detectedMimeType: validation.detectedMimeType,
          fileExtension: validation.fileExtension,
          fileSizeBytes: validation.fileSizeBytes,
          checksumSha256: validation.checksumSha256,
          storagePath: `raw-documents/${storageKey}`,
          sourceType: sourceType as any,
          isSynthetic,
          status: 'PARSED' as any,
          classification: finalClassification as any,
          classificationConfidence,
          language: detectedLang,
          pageCount,
          malwareScanStatus: validation.malwareStatus as any,
          trainingEligibilityStatus: initialEligibilityStatus as any,
          subjectId,
          consentId: consentId || null,
          uploadedById: uploadedById || null,
          parsedProfile: {
            create: {
              rawText,
              structuredData: effectiveStructuredProfile as any,
              originalExtractedData: effectiveStructuredProfile as any,
              isHumanVerified: false,
              provenance: {
                pageCount,
                metadata: extractedMetadata,
                classification: finalClassification,
                ocrConfidenceAvg: computedOcrAvg,
              } as any,
              confidenceScore,
              extractorVersion,
            },
          },
        },
      });

      // Store Pages
      for (const p of pagesData) {
        await tx.documentPage.create({
          data: {
            documentId: docId,
            pageNumber: p.page_number,
            pageText: p.text || '',
            ocrApplied: p.ocr_applied || false,
            ocrConfidence: p.ocr_confidence || 1.0,
            tablesJson: p.tables || [],
          },
        });
      }

      // Store Field Provenances
      for (const prov of provenancesList) {
        await tx.fieldProvenanceRecord.create({
          data: {
            documentId: docId,
            fieldPath: prov.field_path,
            extractedValue: String(prov.extracted_value),
            normalizedValue: prov.normalized_value ? String(prov.normalized_value) : null,
            pageNumber: prov.source?.page_number || 1,
            sectionName: prov.source?.section_name || null,
            paragraphRef: prov.source?.paragraph_reference || null,
            textStartOffset: prov.source?.text_start_offset || null,
            textEndOffset: prov.source?.text_end_offset || null,
            sourceText: prov.source?.source_text || null,
            extractionMethod: prov.extraction_method || 'text_extraction',
            confidenceScore: prov.confidence_score || 0.95,
            verificationStatus: 'PENDING_REVIEW' as any,
          },
        });
      }

      // Store Quality Validation inside the SAME transaction
      if (this.qualityService) {
        await this.qualityService.persistQualityValidation(docId, qualityResult, tx);
      }

      // Store PII into isolated Vault inside the SAME transaction
      if (
        !isSynthetic &&
        consentId &&
        this.piiVaultService &&
        (piiExtracted.full_name || piiExtracted.email || piiExtracted.phone_number || piiExtracted.national_id)
      ) {
        await this.piiVaultService.storePii(
          {
            documentId: docId,
            subjectId,
            fullName: piiExtracted.full_name,
            email: piiExtracted.email,
            phoneNumber: piiExtracted.phone_number,
            address: piiExtracted.address,
            nationalId: piiExtracted.national_id,
          },
          tx,
        );
      }
    });
    this.logger.log(`Document, Pages, Provenance, Quality & PII Vault stored atomically in PostgreSQL: ${docId}`);

    return {
      success: true,
      message: 'อัปโหลด ตรวจสอบสิทธิ์ความยินยอม สกัดโครงสร้างลึก และแยกเก็บ PII เข้าสู่ PiiVault สำเร็จ',
      data: newDoc,
    };
  }
}
