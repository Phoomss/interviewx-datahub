import { Controller, Get, Post, Patch, Body, Param, Query, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { TrainingService } from './training.service';
import { CreateTrainingJobDto, RegisterModelVersionDto, PromoteModelDto, CompareModelDto, BenchmarkModelDto, RagPlaygroundDto } from './dto/training.dto';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';
import { EXPERIMENT_PROFILE_POLICY, snapshotProfile } from './experiment-profile';

@ApiTags('AI Model Training & Model Registry')
@ApiBearerAuth()
@Controller('training')
export class TrainingController {
  constructor(private readonly trainingService: TrainingService) {}

  @Get('experiment-profiles')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  getExperimentProfiles() {
    return this.trainingService.listExperimentProfiles();
  }

  @Get('experiment-profile-policy')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  getExperimentProfilePolicy() {
    return EXPERIMENT_PROFILE_POLICY;
  }

  @Post('experiment-profiles/validate')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  validateExperimentProfile(@Body() body: { experimentProfile?: unknown }) {
    return snapshotProfile(body.experimentProfile, false);
  }

  @Get('providers')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ตรวจสอบสถานะการเชื่อมต่อผู้ให้บริการเทรนโมเดล (OpenAI / Gemini / GPU Worker)' })
  getProviders() {
    return this.trainingService.getTrainingProviders();
  }

  @Get('rag/context-stats')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ดึงสถิติคลังความรู้ DataHub และรายการ Flexible Rubrics สำหรับ RAG Grounding' })
  getRagContextStats() {
    return this.trainingService.getRagContextStats();
  }

  @Post('rag/playground')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'รัน RAG + Rubric Grounding จริงด้วย OpenAI / Gemini API โดยอ้างอิงข้อมูลจาก DataHub' })
  runRagPlayground(@Body() dto: RagPlaygroundDto, @Request() req: any) {
    return this.trainingService.runRagPlayground(dto, req.user?.id);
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

  @Get('models/:id/artifacts')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.AUDITOR, UserRole.VIEWER)
  getArtifacts(@Param('id') id: string) {
    return this.trainingService.getModelArtifacts(id);
  }

  @Post('models/:id/artifacts/verify')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.AUDITOR)
  verifyArtifacts(@Param('id') id: string) {
    return this.trainingService.getModelArtifacts(id, true);
  }

  @Get('models/:id/artifacts/download')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  downloadArtifact(@Param('id') id: string) {
    return this.trainingService.getModelArtifactDownload(id);
  }

  @Patch('models/:id/promote')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'เลื่อนสถานะโมเดล (Integrity Gate: บังคับตรวจคะแนน Benchmark และ Zero PII)' })
  promoteModel(@Param('id') id: string, @Body() dto: PromoteModelDto, @Request() req: any) {
    return this.trainingService.promoteModel(id, dto, req.user?.id);
  }

  @Post('models/:id/compare')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR)
  @ApiOperation({ summary: 'ทดสอบเปรียบเทียบคำตอบจริงระหว่าง Base Model กับ Fine-Tuned Model (A/B Compare)' })
  compareModel(@Param('id') id: string, @Body() dto: CompareModelDto) {
    return this.trainingService.compareModelVersion(id, dto);
  }

  @Post('models/:id/benchmark')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'รัน Live Benchmark จริงบนโมเดลที่เทรนแล้วและบันทึกคะแนนเข้า Model Registry' })
  benchmarkModel(@Param('id') id: string, @Body() dto: BenchmarkModelDto, @Request() req: any) {
    return this.trainingService.benchmarkModelVersion(id, dto || {}, req.user?.id);
  }

  @Get('models/active')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'ดึงข้อมูลโมเดลระดับ PRODUCTION ที่พร้อมให้บริการสำหรับ InterviewX Core' })
  @ApiQuery({ name: 'name', required: false })
  getActiveModel(@Query('name') name?: string) {
    return this.trainingService.getActiveProductionModel(name);
  }
}
