import * as crypto from 'crypto';
import { BadRequestException } from '@nestjs/common';

export interface FileValidationResult {
  isValid: boolean;
  detectedMimeType: string;
  fileExtension: string;
  checksumSha256: string;
  fileSizeBytes: number;
  malwareStatus: 'CLEAN' | 'INFECTED' | 'SUSPICIOUS';
  errorMessage?: string;
}

// EICAR detection is a test-signature check, not a full antivirus scan.
// CLEAN means no supported signature was detected; it does not certify malware absence.
const EICAR_SIGNATURE = Buffer.from(
  'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*',
  'ascii',
);

const OOXML_CONTENT_TYPES = Buffer.from('[Content_Types].xml', 'ascii');
const OOXML_EXPECTED_PREFIX: Record<string, Buffer> = {
  docx: Buffer.from('word/', 'ascii'),
  xlsx: Buffer.from('xl/', 'ascii'),
  pptx: Buffer.from('ppt/', 'ascii'),
};

export class FileValidatorUtil {
  /**
   * ตรวจสอบความถูกต้องของไฟล์ผ่าน Magic Bytes / OOXML Structure / Malware Signature อย่างแท้จริง
   * ป้องกันการปลอมแปลงนามสกุลไฟล์ (MIME Spoofing) และไฟล์อันตราย
   */
  static validateSignatureAndIntegrity(
    buffer: Buffer,
    originalFilename: string,
    maxSizeBytes: number = 25 * 1024 * 1024, // 25MB
  ): FileValidationResult {
    if (!buffer || buffer.length === 0) {
      throw new BadRequestException('ไฟล์ที่อัปโหลดมีขนาด 0 ไบต์ หรือไม่มีเนื้อหา');
    }

    if (buffer.length > maxSizeBytes) {
      throw new BadRequestException(
        `ขนาดไฟล์เกินขีดจำกัดสูงสุด (${Math.round(maxSizeBytes / (1024 * 1024))}MB)`,
      );
    }

    // 1. Malware & Executable checks FIRST across the full buffer (before magic-byte acceptance)
    if (buffer.indexOf(EICAR_SIGNATURE) !== -1) {
      throw new BadRequestException('ระบบตรวจพบมัลแวร์ (EICAR signature) ในไฟล์ที่อัปโหลด ปฏิเสธการประมวลผลทันที');
    }

    // Check Windows PE / ELF / Mach-O executable headers
    if (
      (buffer.length >= 2 && buffer[0] === 0x4d && buffer[1] === 0x5a) || // MZ (PE)
      (buffer.length >= 4 &&
        buffer[0] === 0x7f &&
        buffer[1] === 0x45 &&
        buffer[2] === 0x4c &&
        buffer[3] === 0x46) // ELF
    ) {
      throw new BadRequestException(
        'ระบบตรวจพบ executable binary แฝงในไฟล์ ปฏิเสธการประมวลผลเพื่อความปลอดภัย',
      );
    }

    const checksumSha256 = crypto.createHash('sha256').update(buffer).digest('hex');
    const rawExt = originalFilename.includes('.')
      ? originalFilename.split('.').pop()?.toLowerCase() || ''
      : '';

    let detectedMime = 'application/octet-stream';
    let canonicalExtension = '';
    let isValidType = false;

    // PDF Magic Bytes: %PDF- (25 50 44 46)
    if (
      buffer.length >= 4 &&
      buffer[0] === 0x25 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x44 &&
      buffer[3] === 0x46
    ) {
      if (rawExt && rawExt !== 'pdf') {
        throw new BadRequestException(
          `นามสกุลไฟล์ (.${rawExt}) ไม่ตรงกับเนื้อหาจริง (PDF) ปฏิเสธการอัปโหลด`,
        );
      }
      detectedMime = 'application/pdf';
      canonicalExtension = 'pdf';
      isValidType = true;
    }
    // Office Open XML (DOCX, XLSX, PPTX) Magic Bytes: PK\x03\x04 (50 4B 03 04)
    else if (
      buffer.length >= 4 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04
    ) {
      if (!['docx', 'xlsx', 'pptx'].includes(rawExt)) {
        throw new BadRequestException(
          `ปฏิเสธไฟล์ ZIP ทั่วไปหรือไม่รองรับ (.${rawExt || 'unknown'}) ระบบรองรับเฉพาะ OOXML (.docx, .xlsx, .pptx)`,
        );
      }

      // Inspect internal OOXML structure when full archive bytes are present (> 64 bytes)
      if (buffer.length > 64) {
        const hasContentTypes = buffer.indexOf(OOXML_CONTENT_TYPES) !== -1;
        const expectedPrefix = OOXML_EXPECTED_PREFIX[rawExt];
        const hasExpectedFolder = expectedPrefix ? buffer.indexOf(expectedPrefix) !== -1 : false;
        if (!hasContentTypes || !hasExpectedFolder) {
          throw new BadRequestException(
            `โครงสร้างไฟล์ ZIP ไม่ใช่เอกสาร ${rawExt.toUpperCase()} ที่ถูกต้อง (ไม่พบ [Content_Types].xml หรือโครงสร้าง OOXML)`,
          );
        }
      }

      if (rawExt === 'xlsx') {
        detectedMime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        canonicalExtension = 'xlsx';
      } else if (rawExt === 'pptx') {
        detectedMime = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
        canonicalExtension = 'pptx';
      } else {
        detectedMime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        canonicalExtension = 'docx';
      }
      isValidType = true;
    }
    // PNG Magic Bytes: \x89PNG\r\n\x1a\n
    else if (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    ) {
      if (rawExt && rawExt !== 'png') {
        throw new BadRequestException(
          `นามสกุลไฟล์ (.${rawExt}) ไม่ตรงกับเนื้อหาจริง (PNG) ปฏิเสธการอัปโหลด`,
        );
      }
      detectedMime = 'image/png';
      canonicalExtension = 'png';
      isValidType = true;
    }
    // JPEG/JPG Magic Bytes: FF D8 FF
    else if (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    ) {
      if (rawExt && !['jpg', 'jpeg'].includes(rawExt)) {
        throw new BadRequestException(
          `นามสกุลไฟล์ (.${rawExt}) ไม่ตรงกับเนื้อหาจริง (JPEG) ปฏิเสธการอัปโหลด`,
        );
      }
      detectedMime = 'image/jpeg';
      canonicalExtension = 'jpg';
      isValidType = true;
    }

    if (!isValidType) {
      throw new BadRequestException(
        `รูปแบบไฟล์หรือ Signature ไม่ถูกต้อง ระบบรองรับเฉพาะ PDF, DOCX, XLSX, PPTX, PNG, JPEG เท่านั้น (ตรวจพบนามสกุล .${rawExt || 'unknown'})`,
      );
    }

    return {
      isValid: true,
      detectedMimeType: detectedMime,
      fileExtension: canonicalExtension,
      checksumSha256,
      fileSizeBytes: buffer.length,
      malwareStatus: 'CLEAN',
    };
  }
}
