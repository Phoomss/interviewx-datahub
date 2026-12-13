import {
  Injectable,
  Logger,
  ForbiddenException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

export interface PiiVaultPayload {
  documentId: string;
  subjectId: string;
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  nationalId?: string;
  passportNumber?: string;
  dateOfBirth?: Date | string;
  sensitiveData?: Record<string, any>;
}

@Injectable()
export class PiiVaultService {
  private readonly logger = new Logger(PiiVaultService.name);
  private readonly masterKey: Buffer;
  private readonly keyId = 'vault-master-k1';

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    const nodeEnv = this.config.get<string>('NODE_ENV', 'development');
    // Dedicated PII Vault master key — isolated from JWT_SECRET so JWT rotation never breaks PII decryption
    const configuredKey = this.config.get<string>('PII_VAULT_MASTER_KEY');

    if (nodeEnv === 'production' && (!configuredKey || configuredKey.length < 32)) {
      throw new Error('FATAL: PII_VAULT_MASTER_KEY must be configured (>= 32 chars) in production.');
    }

    const secret =
      configuredKey ||
      'interviewx_dev_only_pii_vault_master_key_32bytes!';
    this.masterKey = crypto.createHash('sha256').update(secret).digest();
  }

  /**
   * เข้ารหัสข้อความด้วย AES-256-GCM
   */
  encrypt(plainText: string): string {
    if (!plainText) return '';
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.masterKey, iv);
    let encrypted = cipher.update(plainText, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  }

  /**
   * ถอดรหัสข้อความด้วย AES-256-GCM
   */
  decrypt(cipherText: string): string {
    if (!cipherText || !cipherText.includes(':')) return '';
    try {
      const [ivHex, authTagHex, encryptedHex] = cipherText.split(':');
      const iv = Buffer.from(ivHex, 'hex');
      const authTag = Buffer.from(authTagHex, 'hex');
      const decipher = crypto.createDecipheriv('aes-256-gcm', this.masterKey, iv);
      decipher.setAuthTag(authTag);
      let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      return decrypted;
    } catch (err: any) {
      this.logger.error(`Failed to decrypt PII ciphertext: ${err.message}`);
      return '*** DECRYPTION_FAILED ***';
    }
  }

  /**
   * สร้างรหัสระบุตัวตนแบบนามแฝง (Pseudonymous Subject Identifier)
   */
  generatePseudonymousId(): string {
    const year = new Date().getFullYear();
    const randomSuffix = crypto.randomBytes(4).toString('hex').toUpperCase();
    return `SUBJ-${year}-${randomSuffix}`;
  }

  /**
   * บันทึกข้อมูล PII ลง PiiVault แบบแยกส่วนเด็ดขาด พร้อมเข้ารหัส AES-256-GCM (รองรับ Prisma Transaction)
   */
  async storePii(payload: PiiVaultPayload, tx?: Prisma.TransactionClient) {
    const db = tx || this.prisma;
    const sensitivePayload = {
      fullName: payload.fullName,
      email: payload.email,
      phoneNumber: payload.phoneNumber,
      address: payload.address,
      nationalId: payload.nationalId,
      passportNumber: payload.passportNumber,
      dateOfBirth: payload.dateOfBirth,
      sensitiveData: payload.sensitiveData || {},
    };

    const encryptedPayload = this.encrypt(JSON.stringify(sensitivePayload));

    try {
      // Never store plaintext sensitiveData outside encryptedPayload
      const record = await db.piiVault.upsert({
        where: { documentId: payload.documentId },
        update: {
          subjectId: payload.subjectId,
          sensitiveData: {},
          encryptedPayload,
          encryptionKeyId: this.keyId,
          isPurged: false,
        },
        create: {
          documentId: payload.documentId,
          subjectId: payload.subjectId,
          sensitiveData: {},
          encryptedPayload,
          encryptionKeyId: this.keyId,
          isPurged: false,
        },
      });

      return {
        vaultId: record.id,
        subjectId: record.subjectId,
        isEncrypted: true,
      };
    } catch (err: any) {
      this.logger.error(`Failed to persist PII into PiiVault for document '${payload.documentId}': ${err.message}`);
      throw new InternalServerErrorException('ไม่สามารถบันทึกข้อมูล PII ลง PiiVault ได้');
    }
  }

  /**
   * ดึงข้อมูล PII พร้อมตรวจสอบสิทธิ์ Role (เฉพาะ ADMIN เท่านั้นที่ถอดรหัสได้)
   * และบันทึกประวัติการเข้าถึง (PiiAccessLog) ทุกครั้ง
   */
  async retrievePii(
    documentId: string,
    userRole: string = 'VIEWER',
    actorId?: string,
    purpose: string = 'MANUAL_INSPECTION',
    userIp: string = '127.0.0.1',
  ) {
    const isAuthorized = userRole === 'ADMIN';

    const vaultRecord = await this.prisma.piiVault.findUnique({
      where: { documentId },
    });

    if (!vaultRecord) {
      throw new NotFoundException(`ไม่พบข้อมูลใน PiiVault สำหรับเอกสารรหัส ${documentId}`);
    }

    // บันทึกการเข้าถึง PiiAccessLog ทุกครั้ง ไม่ว่าจะได้สิทธิ์หรือไม่
    try {
      await this.prisma.piiAccessLog.create({
        data: {
          vaultId: vaultRecord.id,
          documentId,
          actorId: actorId || null,
          actorRole: userRole,
          purpose,
          fieldsRequested: ['fullName', 'email', 'phoneNumber', 'nationalId', 'address'],
          accessDecision: isAuthorized ? 'GRANTED' : 'DENIED_ROLE',
          ipAddress: userIp,
        },
      });
    } catch (err: any) {
      this.logger.error(`Failed to write PiiAccessLog: ${err.message}`);
    }

    if (!isAuthorized) {
      this.logger.warn(
        `Unauthorized PII access attempt by role '${userRole}' on document '${documentId}'. Access denied.`,
      );
      throw new ForbiddenException(
        'การเข้าถึงข้อมูลระบุตัวตนบุคคล (PII Vault) ถูกจำกัดเฉพาะผู้ดูแลระบบ (ADMIN) เท่านั้นตามกฎระเบียบ PDPA',
      );
    }

    if (vaultRecord.isPurged) {
      return {
        success: true,
        message: 'ข้อมูล PII ถูกทำลายถาวรแล้ว (Right to be Forgotten)',
        data: {
          isPurged: true,
          subjectId: vaultRecord.subjectId,
        },
      };
    }

    // ถอดรหัส encryptedPayload สำหรับ ADMIN
    let decryptedData: any = {};
    if (vaultRecord.encryptedPayload) {
      const decryptedStr = this.decrypt(vaultRecord.encryptedPayload);
      if (decryptedStr === '*** DECRYPTION_FAILED ***') {
        throw new InternalServerErrorException('ไม่สามารถถอดรหัสข้อมูลใน PiiVault ได้ กรุณาตรวจสอบคีย์เข้ารหัส');
      }
      if (decryptedStr) {
        decryptedData = JSON.parse(decryptedStr);
      }
    }

    return {
      success: true,
      message: 'ดึงข้อมูลระบุตัวตน (PII Vault - Admin View)',
      data: {
        vaultId: vaultRecord.id,
        documentId: vaultRecord.documentId,
        subjectId: vaultRecord.subjectId,
        fullName: decryptedData.fullName || null,
        email: decryptedData.email || null,
        phoneNumber: decryptedData.phoneNumber || null,
        address: decryptedData.address || null,
        nationalId: decryptedData.nationalId || null,
        passportNumber: decryptedData.passportNumber || null,
        dateOfBirth: decryptedData.dateOfBirth || null,
        sensitiveData: decryptedData.sensitiveData || {},
        encryptionKeyId: vaultRecord.encryptionKeyId,
        retentionUntil: vaultRecord.retentionUntil,
        isPurged: vaultRecord.isPurged,
        createdAt: vaultRecord.createdAt,
      },
    };
  }

  /**
   * ทำลายข้อมูล PII ใน Vault ทันทีเมื่อถอนความยินยอม (Hard Delete / Right to be Forgotten)
   */
  async purgePii(documentId: string, tx?: Prisma.TransactionClient) {
    const db = tx || this.prisma;
    try {
      await db.piiVault.updateMany({
        where: { documentId },
        data: {
          encryptedPayload: null,
          sensitiveData: {},
          isPurged: true,
        },
      });
      return { success: true, message: 'Purged PII from vault' };
    } catch (err: any) {
      this.logger.error(`Purge PII failed for document '${documentId}': ${err.message}`);
      throw new InternalServerErrorException('ไม่สามารถทำลายข้อมูล PII ใน PiiVault ได้');
    }
  }

  /**
   * ดึงประวัติการเข้าถึง PII Vault ทั้งหมด (Audit Logs)
   */
  async getAccessLogs(limit: number = 50) {
    const logs = await this.prisma.piiAccessLog.findMany({
      take: limit,
      orderBy: { accessedAt: 'desc' },
    });
    return { success: true, data: logs };
  }
}
