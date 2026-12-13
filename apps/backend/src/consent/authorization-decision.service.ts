import { Injectable, Logger, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CheckAuthorizationDto } from './dto/check-authorization.dto';

export interface AuthorizationResult {
  isAuthorized: boolean;
  decisionCode:
    | 'PERMITTED'
    | 'CONSENT_NOT_FOUND'
    | 'CONSENT_INACTIVE'
    | 'CONSENT_WITHDRAWN'
    | 'CONSENT_EXPIRED'
    | 'PURPOSE_NOT_GRANTED'
    | 'CATEGORY_RESTRICTED'
    | 'ACTIVITY_RESTRICTED';
  decisionReason: string;
  consentId?: string;
  subjectId?: string;
  evaluatedAt: Date;
}

@Injectable()
export class AuthorizationDecisionService {
  private readonly logger = new Logger(AuthorizationDecisionService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * ตรวจสอบสิทธิ์การประมวลผลตามวัตถุประสงค์ (Purpose Limitation) และหมวดหมู่ข้อมูล
   * พร้อมบันทึกหลักฐานการตัดสินใจ (Audit Trail) ใน ProcessingAuthorizationLog
   */
  async evaluateAuthorization(
    dto: CheckAuthorizationDto,
    actorId?: string,
    ipAddress: string = '127.0.0.1',
  ): Promise<AuthorizationResult> {
    const now = new Date();
    let consentRecord: any = null;

    // 1. ระบุ ConsentRecord จาก consentId หรือ documentId หรือ subjectId
    if (dto.consentId) {
      consentRecord = await this.prisma.consentRecord.findUnique({
        where: { id: dto.consentId },
      });
    } else if (dto.documentId) {
      const doc = await this.prisma.document.findUnique({
        where: { id: dto.documentId },
        include: { consent: true },
      });
      if (doc?.consent) {
        consentRecord = doc.consent;
      }
    } else if (dto.subjectId) {
      consentRecord = await this.prisma.consentRecord.findFirst({
        where: { subjectIdentifier: dto.subjectId, status: 'ACTIVE', isActive: true },
        orderBy: { createdAt: 'desc' },
      });
    }

    // 2. หากไม่พบ Consent Record (Fail-Closed — ไม่มี demo bypass)
    if (!consentRecord) {
      const result: AuthorizationResult = {
        isAuthorized: false,
        decisionCode: 'CONSENT_NOT_FOUND',
        decisionReason: 'ไม่พบหนังสือแสดงความยินยอม (Consent Record) สำหรับข้อมูลนี้',
        subjectId: dto.subjectId,
        evaluatedAt: now,
      };
      await this.logDecision(dto, result, actorId, ipAddress);
      return result;
    }

    const subjectId = consentRecord.subjectIdentifier;
    const consentId = consentRecord.id;

    // 3. ตรวจสอบสถานะการเพิกถอน (Withdrawn)
    if (consentRecord.status === 'WITHDRAWN' || consentRecord.withdrawnAt) {
      const result: AuthorizationResult = {
        isAuthorized: false,
        decisionCode: 'CONSENT_WITHDRAWN',
        decisionReason: 'หนังสือแสดงความยินยอมถูกเพิกถอนไปแล้ว (Consent Withdrawn/Revoked)',
        consentId,
        subjectId,
        evaluatedAt: now,
      };
      await this.logDecision(dto, result, actorId, ipAddress);
      return result;
    }

    // 3.1 ตรวจสอบสถานะหมดอายุหรือถูกระงับ (Suspended / Inactive)
    if (consentRecord.status === 'EXPIRED') {
      const result: AuthorizationResult = {
        isAuthorized: false,
        decisionCode: 'CONSENT_EXPIRED',
        decisionReason: 'หนังสือแสดงความยินยอมอยู่ในสถานะหมดอายุ (Consent Expired)',
        consentId,
        subjectId,
        evaluatedAt: now,
      };
      await this.logDecision(dto, result, actorId, ipAddress);
      return result;
    }

    if (consentRecord.status !== 'ACTIVE' || !consentRecord.isActive) {
      const result: AuthorizationResult = {
        isAuthorized: false,
        decisionCode: 'CONSENT_INACTIVE',
        decisionReason: `หนังสือแสดงความยินยอมไม่ได้อยู่ในสถานะใช้งานได้ (Status: ${consentRecord.status})`,
        consentId,
        subjectId,
        evaluatedAt: now,
      };
      await this.logDecision(dto, result, actorId, ipAddress);
      return result;
    }

    // 4. ตรวจสอบขอบเขตวันที่มีผลบังคับใช้ (grantedAt <= now <= expiresAt)
    if (consentRecord.grantedAt && new Date(consentRecord.grantedAt) > now) {
      const result: AuthorizationResult = {
        isAuthorized: false,
        decisionCode: 'CONSENT_INACTIVE',
        decisionReason: `ความยินยอมยังไม่ถึงวันที่มีผลบังคับใช้ (${new Date(consentRecord.grantedAt).toISOString()})`,
        consentId,
        subjectId,
        evaluatedAt: now,
      };
      await this.logDecision(dto, result, actorId, ipAddress);
      return result;
    }

    if (consentRecord.expiresAt && new Date(consentRecord.expiresAt) < now) {
      const result: AuthorizationResult = {
        isAuthorized: false,
        decisionCode: 'CONSENT_EXPIRED',
        decisionReason: `ความยินยอมหมดอายุตั้งแต่วันที่ ${new Date(consentRecord.expiresAt).toISOString()}`,
        consentId,
        subjectId,
        evaluatedAt: now,
      };
      await this.logDecision(dto, result, actorId, ipAddress);
      return result;
    }

    // 5. ตรวจสอบวัตถุประสงค์ (Purpose Limitation Principle — Fail-Closed)
    const permittedPurposes: string[] = Array.isArray(consentRecord.permittedPurposes)
      ? consentRecord.permittedPurposes
      : [];

    const normalizedReqPurpose = dto.purpose.trim().toUpperCase();
    const isPurposeAllowed =
      permittedPurposes.length > 0 &&
      permittedPurposes.map((p) => String(p).toUpperCase()).includes(normalizedReqPurpose);

    if (!isPurposeAllowed) {
      const result: AuthorizationResult = {
        isAuthorized: false,
        decisionCode: 'PURPOSE_NOT_GRANTED',
        decisionReason: `วัตถุประสงค์ '${dto.purpose}' ไม่ได้รับอนุญาตในหนังสือยินยอมนี้ (อนุญาตเฉพาะ: ${permittedPurposes.join(', ') || 'ไม่มี'})`,
        consentId,
        subjectId,
        evaluatedAt: now,
      };
      await this.logDecision(dto, result, actorId, ipAddress);
      return result;
    }

    // 6. ตรวจสอบหมวดหมู่เอกสาร/ข้อมูล (Data Category Restriction — Fail-Closed)
    if (dto.dataCategory) {
      const permittedCats: string[] = Array.isArray(consentRecord.permittedDataCategories)
        ? consentRecord.permittedDataCategories
        : [];
      const normalizedCat = dto.dataCategory.trim().toUpperCase();
      const isCatAllowed =
        permittedCats.length > 0 &&
        permittedCats.map((c) => String(c).toUpperCase()).includes(normalizedCat);

      if (!isCatAllowed) {
        const result: AuthorizationResult = {
          isAuthorized: false,
          decisionCode: 'CATEGORY_RESTRICTED',
          decisionReason: `หมวดหมู่เอกสาร '${dto.dataCategory}' ไม่ได้รับอนุญาตตามความยินยอมนี้`,
          consentId,
          subjectId,
          evaluatedAt: now,
        };
        await this.logDecision(dto, result, actorId, ipAddress);
        return result;
      }
    }

    // 7. ตรวจสอบกิจกรรมการประมวลผล (Processing Activity Restriction — Fail-Closed)
    if (dto.activity) {
      const permittedActs: string[] = Array.isArray(consentRecord.permittedProcessingActivities)
        ? consentRecord.permittedProcessingActivities
        : [];
      const normalizedAct = dto.activity.trim().toUpperCase();
      const isActAllowed =
        permittedActs.length > 0 &&
        permittedActs.map((a) => String(a).toUpperCase()).includes(normalizedAct);

      if (!isActAllowed) {
        const result: AuthorizationResult = {
          isAuthorized: false,
          decisionCode: 'ACTIVITY_RESTRICTED',
          decisionReason: `กิจกรรมการประมวลผล '${dto.activity}' ไม่ได้รับอนุญาตตามความยินยอมนี้`,
          consentId,
          subjectId,
          evaluatedAt: now,
        };
        await this.logDecision(dto, result, actorId, ipAddress);
        return result;
      }
    }

    // 8. การอนุญาตสมบูรณ์ (Granted / Permitted)
    const result: AuthorizationResult = {
      isAuthorized: true,
      decisionCode: 'PERMITTED',
      decisionReason: 'การประมวลผลได้รับอนุญาตตามเงื่อนไขความยินยอมและวัตถุประสงค์ที่ระบุ',
      consentId,
      subjectId,
      evaluatedAt: now,
    };
    await this.logDecision(dto, result, actorId, ipAddress);
    return result;
  }

  /**
   * ตรวจสอบสิทธิ์แบบ Enforce (หากไม่อนุญาตจะขว้าง ForbiddenException ทันที)
   */
  async enforceAuthorization(
    dto: CheckAuthorizationDto,
    actorId?: string,
    ipAddress: string = '127.0.0.1',
  ): Promise<AuthorizationResult> {
    const decision = await this.evaluateAuthorization(dto, actorId, ipAddress);
    if (!decision.isAuthorized) {
      this.logger.warn(`Authorization DENIED for purpose ${dto.purpose}: ${decision.decisionReason}`);
      throw new ForbiddenException(`[Authorization Denied] ${decision.decisionReason}`);
    }
    return decision;
  }

  /**
   * บันทึกประวัติการตัดสินใจลง ProcessingAuthorizationLog
   */
  private async logDecision(
    dto: CheckAuthorizationDto,
    result: AuthorizationResult,
    actorId?: string,
    ipAddress?: string,
  ) {
    try {
      await this.prisma.processingAuthorizationLog.create({
        data: {
          consentId: result.consentId || null,
          documentId: dto.documentId || null,
          subjectId: result.subjectId || dto.subjectId || null,
          purpose: dto.purpose,
          activity: dto.activity,
          dataCategory: dto.dataCategory || null,
          isAuthorized: result.isAuthorized,
          decisionCode: result.decisionCode,
          decisionReason: result.decisionReason,
          actorId: actorId || null,
          ipAddress: ipAddress || null,
        },
      });
    } catch (err) {
      this.logger.debug(`Could not persist authorization decision log: ${err.message}`);
    }
  }

  /**
   * ดึงรายการประวัติการตรวจสอบสิทธิ์ (Authorization Decision Logs)
   */
  async getAuthorizationLogs(limit: number = 50) {
    const logs = await this.prisma.processingAuthorizationLog.findMany({
      take: limit,
      orderBy: { evaluatedAt: 'desc' },
      include: {
        consent: {
          select: { id: true, subjectIdentifier: true, consentType: true, status: true },
        },
        document: {
          select: { id: true, fileName: true, classification: true },
        },
      },
    });
    return { success: true, data: logs };
  }
}
