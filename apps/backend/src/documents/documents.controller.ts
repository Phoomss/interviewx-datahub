import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  Req,
  Res,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { DocumentsService } from './documents.service';
import { TrainingEligibilityService } from './training-eligibility.service';
import { QualityValidationService } from './quality-validation.service';
import { SubmitReviewDto } from './dto/submit-review.dto';
import { FilterDocumentsDto } from './dto/filter-documents.dto';
import { ReclassifyDocumentDto } from './dto/reclassify-document.dto';
import { UpdateEligibilityDto } from './dto/update-eligibility.dto';
import { UploadDocumentBodyDto } from './dto/upload-document.dto';

function sanitizeHeaderFilename(name: string): string {
  const cleaned = (name || 'document.pdf')
    .replace(/[\r\n"]/g, '')
    .replace(/[^\x20-\x7E]/g, '_')
    .trim();
  return cleaned || 'document.pdf';
}

@ApiTags('Documents & Real Document Intelligence')
@ApiBearerAuth()
@Controller('documents')
export class DocumentsController {
  constructor(
    private readonly documentsService: DocumentsService,
    private readonly eligibilityService: TrainingEligibilityService,
    private readonly qualityService: QualityValidationService,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ดึงรายการเอกสารพร้อมตัวกรอง (Classification, Eligibility, Status)' })
  @ApiResponse({ status: 200, description: 'รายการเอกสารสำเร็จ' })
  findAll(@Query() filter: FilterDocumentsDto) {
    return this.documentsService.findAll(filter);
  }

  @Get('training-eligibility/records')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ดึงรายการเอกสารทั้งหมดพร้อมสถานะ Training Eligibility Dashboard' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getEligibilityRecords(@Query('limit') limit?: number) {
    return this.eligibilityService.listEligibilityRecords(limit ? Number(limit) : 50);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ดึงข้อมูลเอกสารและผลการสกัดโครงสร้างเชิงลึก (Deep Structured Profile & Provenance)' })
  @ApiResponse({ status: 200, description: 'รายละเอียดเอกสารสำเร็จ' })
  findOne(@Param('id') id: string) {
    return this.documentsService.findOne(id);
  }

  @Get(':id/provenance')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ดึงรายการความเชื่อมโยงของข้อมูลที่สกัดได้กับตำแหน่งข้อความในไฟล์จริง (Field Provenance)' })
  @ApiResponse({ status: 200, description: 'รายการ Provenance สำเร็จ' })
  getProvenance(@Param('id') id: string) {
    return this.documentsService.getDocumentProvenance(id);
  }

  @Get(':id/quality')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ดึงผลการประเมินคุณภาพข้อมูลเอกสาร 4 ระดับ (Quality Dashboard)' })
  @ApiResponse({ status: 200, description: 'ผลประเมินคุณภาพสำเร็จ' })
  getQuality(@Param('id') id: string) {
    return this.documentsService.getDocumentQuality(id);
  }

  @Get(':id/eligibility')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ประเมินสถานะความพร้อมในการนำไปฝึกสอน AI (Training Eligibility Gate)' })
  @ApiResponse({ status: 200, description: 'ผลการประเมินสิทธิ์การฝึกสอน' })
  evaluateEligibility(@Param('id') id: string) {
    return this.eligibilityService.evaluateEligibility(id);
  }

  @Post(':id/eligibility')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'อัปเดตสถานะ Training Eligibility ด้วยตนเอง (เฉพาะ ADMIN)' })
  updateEligibility(
    @Param('id') id: string,
    @Body() dto: UpdateEligibilityDto,
    @Req() req?: any,
  ) {
    return this.eligibilityService.updateEligibilityStatus(id, dto.status, dto.reason, req?.user?.id);
  }

  @Post(':id/reclassify')
  @Roles(UserRole.ADMIN, UserRole.ANNOTATOR, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'ปรับแก้หมวดหมู่เอกสารโดยมนุษย์ (Human Reclassification with Audit Trail)' })
  reclassify(
    @Param('id') id: string,
    @Body() dto: ReclassifyDocumentDto,
    @Req() req: any,
  ) {
    return this.documentsService.reclassifyDocument(id, dto, req?.user?.id);
  }

  @Delete('synthetic/clear')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'ลบเอกสารเรซูเมสังเคราะห์ทั้งหมดออกจากระบบเพื่อเตรียมสร้างใหม่' })
  @ApiResponse({ status: 200, description: 'ล้างเอกสารสังเคราะห์สำเร็จ' })
  clearSyntheticDocuments(@Query('includeReal') includeReal?: string, @Req() req?: any) {
    const wantsIncludeReal = includeReal === 'true';
    if (wantsIncludeReal && req?.user?.role !== UserRole.ADMIN) {
      throw new ForbiddenException('การลบเอกสารข้อมูลจริงทั้งหมดจำกัดสิทธิ์เฉพาะ ADMIN เท่านั้น');
    }
    return this.documentsService.clearSyntheticDocuments(wantsIncludeReal);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.ANNOTATOR)
  @ApiOperation({ summary: 'ลบเอกสารเรซูเมออกจากระบบ (Soft Delete)' })
  @ApiResponse({ status: 200, description: 'ลบเอกสารสำเร็จ' })
  remove(@Param('id') id: string) {
    return this.documentsService.remove(id);
  }

  @Get(':id/raw')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ดาวน์โหลดหรือเปิดดูไฟล์เอกสารต้นฉบับจาก MinIO แบบ Private Authorized Stream' })
  async getRawDocument(@Param('id') id: string, @Res() res: Response) {
    try {
      const docResult = await this.documentsService.findOne(id);
      const doc = docResult.data;
      const { stream, contentType } = await this.documentsService.getRawDocumentStreamWithMeta(id);
      const safeFileName = sanitizeHeaderFilename(doc.fileName);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `inline; filename="${safeFileName}"`);
      stream.pipe(res);
    } catch {
      res.status(404).json({ success: false, message: 'ไม่พบไฟล์เอกสารต้นฉบับใน Object Storage' });
    }
  }

  @Post(':id/review')
  @Roles(UserRole.ADMIN, UserRole.ANNOTATOR, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'บันทึกผลการตรวจสอบรับรอง (Approve / Reject / Edit) และสร้าง Audit Trail' })
  @ApiResponse({ status: 200, description: 'บันทึกผลการตรวจสอบสำเร็จ' })
  submitReview(
    @Param('id') id: string,
    @Body() dto: SubmitReviewDto,
    @Req() req: any,
  ) {
    const userIp = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.documentsService.submitReview(id, { ...dto, reviewerId: req.user?.id || dto.reviewerId }, userIp);
  }

  @Post('upload')
  @Roles(UserRole.ADMIN, UserRole.ANNOTATOR, UserRole.ML_ENGINEER)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 25 * 1024 * 1024 } }))
  @ApiOperation({ summary: 'อัปโหลดเอกสารเข้าระบบอย่างปลอดภัย (PDF, DOCX, XLSX, PPTX, PNG, JPG)' })
  @ApiResponse({ status: 201, description: 'อัปโหลดและสกัดข้อมูลเอกสารสำเร็จ' })
  uploadDocument(
    @UploadedFile() file: any,
    @Body() body: UploadDocumentBodyDto,
    @Req() req: any,
  ) {
    if (!file || !file.buffer) {
      throw new BadRequestException('กรุณาเลือกไฟล์เอกสารก่อนเริ่มนำเข้า');
    }
    const sourceType = body.sourceType || 'SYNTHETIC';
    if (sourceType !== 'SYNTHETIC' && req.user?.role !== UserRole.ADMIN) {
      throw new ForbiddenException(
        'การอัปโหลดเอกสารข้อมูลจริง (Real Authorized Data) จำกัดสิทธิ์เฉพาะผู้ดูแลระบบ (ADMIN) เท่านั้นตามนโยบาย PDPA',
      );
    }
    const userIp = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    return this.documentsService.uploadDocument(
      {
        fileName: body.fileName || file?.originalname,
        fileSizeBytes: file?.size,
        buffer: file?.buffer,
      },
      sourceType,
      body.consentId,
      userIp,
      req.user?.id,
    );
  }

  @Post('upload-multiple')
  @Roles(UserRole.ADMIN, UserRole.ANNOTATOR, UserRole.ML_ENGINEER)
  @UseInterceptors(FilesInterceptor('files', 20, { limits: { fileSize: 25 * 1024 * 1024 } }))
  @ApiOperation({ summary: 'อัปโหลดเอกสารจริงหรือจำลองหลายไฟล์พร้อมกัน (Bulk Document Ingestion & Deep Extraction)' })
  @ApiResponse({ status: 201, description: 'อัปโหลดและสกัดข้อมูลชุดเอกสารทั้งหมดสำเร็จ' })
  async uploadMultipleDocuments(
    @UploadedFiles() files: any[],
    @Body() body: UploadDocumentBodyDto,
    @Req() req: any,
  ) {
    if (!files || !files.length) {
      throw new BadRequestException('กรุณาเลือกไฟล์เอกสารอย่างน้อย 1 ไฟล์');
    }
    const sourceType = body.sourceType || 'SYNTHETIC';
    if (sourceType !== 'SYNTHETIC' && req.user?.role !== UserRole.ADMIN) {
      throw new ForbiddenException(
        'การอัปโหลดเอกสารข้อมูลจริง (Real Authorized Data) จำกัดสิทธิ์เฉพาะผู้ดูแลระบบ (ADMIN) เท่านั้นตามนโยบาย PDPA',
      );
    }
    const userIp = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    const results: any[] = [];
    const errors: any[] = [];

    for (const file of files) {
      try {
        const doc = await this.documentsService.uploadDocument(
          {
            fileName: file?.originalname,
            fileSizeBytes: file?.size,
            buffer: file?.buffer,
          },
          sourceType,
          body.consentId,
          userIp,
          req.user?.id,
        );
        results.push(doc.data);
      } catch (err: any) {
        errors.push({
          fileName: file?.originalname,
          error: err.message || 'การสกัดหรืออัปโหลดล้มเหลว',
        });
      }
    }

    return {
      success: true,
      totalCount: files.length,
      uploadedCount: results.length,
      failedCount: errors.length,
      data: results,
      errors: errors.length ? errors : undefined,
    };
  }
}
