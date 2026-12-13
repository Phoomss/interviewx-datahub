import { Controller, Get, Post, Patch, Body, Param, Query, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { TrainingService } from './training.service';
import { CreateTrainingJobDto, RegisterModelVersionDto, PromoteModelDto } from './dto/training.dto';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('AI Model Training & Model Registry')
@ApiBearerAuth()
@Controller('training')
export class TrainingController {
  constructor(private readonly trainingService: TrainingService) {}

  @Get('providers')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ตรวจสอบสถานะการเชื่อมต่อผู้ให้บริการเทรนโมเดล (OpenAI / Gemini / GPU Worker)' })
  getProviders() {
    return this.trainingService.getTrainingProviders();
  }

  @Post('jobs')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'สร้างงานฝึกสอนโมเดล AI (LoRA / QLoRA Training Job Creation)' })
  createJob(@Body() dto: CreateTrainingJobDto, @Request() req: any) {
    return this.trainingService.createTrainingJob(dto, req.user?.id);
  }

  @Get('jobs')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ดึงรายการงานฝึกสอนโมเดลทั้งหมด' })
  @ApiQuery({ name: 'status', required: false, enum: ['QUEUED', 'RUNNING', 'COMPLETED', 'FAILED'] })
  listJobs(@Query('status') status?: string) {
    return this.trainingService.listTrainingJobs(status);
  }

  @Get('jobs/:id')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ดึงรายละเอียดและสถานะงานฝึกสอนโมเดล' })
  getJob(@Param('id') id: string) {
    return this.trainingService.getTrainingJob(id);
  }

  @Post('jobs/:id/trigger')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'สั่งเริ่มรันกระบวนการ Fine-Tuning และ Automated Benchmark' })
  triggerJob(@Param('id') id: string) {
    return this.trainingService.triggerTrainingJob(id);
  }

  @Post('jobs/:id/sync')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'ซิงก์สถานะงาน Fine-Tuning จาก OpenAI / Google Gemini และลงทะเบียนโมเดลเมื่อเสร็จสิ้น' })
  syncJob(@Param('id') id: string) {
    return this.trainingService.syncTrainingJob(id);
  }

  // ==========================================
  // Model Registry & Publishing
  // ==========================================

  @Post('models')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'ลงทะเบียนโมเดลเวอร์ชันใหม่เข้า Model Registry' })
  registerModel(@Body() dto: RegisterModelVersionDto, @Request() req: any) {
    return this.trainingService.registerModelVersion(dto, req.user?.id);
  }

  @Get('models')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ดึงรายการโมเดลใน Model Registry (CANDIDATE, STAGING, PRODUCTION)' })
  @ApiQuery({ name: 'status', required: false, enum: ['CANDIDATE', 'STAGING', 'PRODUCTION', 'ARCHIVED'] })
  listModels(@Query('status') status?: string) {
    return this.trainingService.listModelVersions(status);
  }

  @Patch('models/:id/promote')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'เลื่อนสถานะโมเดล (Integrity Gate: บังคับตรวจคะแนน Benchmark และ Zero PII)' })
  promoteModel(@Param('id') id: string, @Body() dto: PromoteModelDto, @Request() req: any) {
    return this.trainingService.promoteModel(id, dto, req.user?.id);
  }

  @Get('models/active')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ดึงข้อมูลโมเดลระดับ PRODUCTION ที่พร้อมให้บริการสำหรับ InterviewX Core' })
  @ApiQuery({ name: 'name', required: false })
  getActiveModel(@Query('name') name?: string) {
    return this.trainingService.getActiveProductionModel(name);
  }
}
