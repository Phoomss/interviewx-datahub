import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  InterviewDatasetLifecycle,
  UserRole,
} from '@prisma/client';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { CoreBundleExportService } from './core-bundle-export.service';
import {
  CreateEvaluationCaseDto,
  CreateInterviewQuestionDto,
  CreateReferenceAnswerDto,
  CreateRoleCompetencyDto,
  CreateRubricAnchorDto,
  CreateTechnicalKnowledgeDto,
  ExportCoreBundleDto,
  InterviewDatasetFamily,
  RollbackCoreBundleDto,
  SubmitExpertReviewDto,
} from './dto/interview-datasets.dto';
import { InterviewDatasetsService } from './interview-datasets.service';

@ApiTags('Interview Datasets (DS01–DS06)')
@ApiBearerAuth()
@Controller('interview-datasets')
export class InterviewDatasetsController {
  constructor(
    private readonly datasetsService: InterviewDatasetsService,
    private readonly bundleService: CoreBundleExportService,
  ) {}

  @Get('policy')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.AUDITOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get Active Single Job Domain policy, 12-dim quality policy & DS01–DS06 counts' })
  getDomainOverview() {
    return this.datasetsService.getDomainOverview();
  }

  @Get('bundles')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.AUDITOR)
  @ApiOperation({ summary: 'List exported 7-file InterviewX Core dataset bundles' })
  listBundles() {
    return this.bundleService.listBundles();
  }

  @Post('bundles/export')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'Export fail-closed 7-file Core Dataset Bundle + SHA-256 manifest' })
  exportBundle(
    @Body() dto: ExportCoreBundleDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.bundleService.exportCoreBundle(dto, userId);
  }

  @Post('bundles/:id/verify')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.AUDITOR)
  @ApiOperation({ summary: 'Verify canonical manifest_integrity_hash of an exported bundle' })
  verifyBundle(@Param('id') id: string) {
    return this.bundleService.verifyBundleIntegrity(id);
  }

  @Post('bundles/:id/rollback')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Deprecate/rollback an exported Core bundle with audit trail (ADMIN only)' })
  rollbackBundle(
    @Param('id') id: string,
    @Body() dto: RollbackCoreBundleDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.bundleService.rollbackBundle(id, dto.reason, userId);
  }

  @Get(':family')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.AUDITOR)
  @ApiOperation({ summary: 'List DS01–DS06 records by dataset family' })
  listFamily(
    @Param('family') family: InterviewDatasetFamily,
    @Query('status') status?: InterviewDatasetLifecycle,
  ) {
    this.assertValidFamily(family);
    return this.datasetsService.listByFamily(family, status);
  }

  @Post('ds01')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR)
  createDs01(@Body() dto: CreateRoleCompetencyDto, @CurrentUser('id') userId: string) {
    return this.datasetsService.createRoleCompetency(dto, userId);
  }

  @Post('ds02')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR)
  createDs02(@Body() dto: CreateTechnicalKnowledgeDto, @CurrentUser('id') userId: string) {
    return this.datasetsService.createTechnicalKnowledge(dto, userId);
  }

  @Post('ds03')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR)
  createDs03(@Body() dto: CreateInterviewQuestionDto, @CurrentUser('id') userId: string) {
    return this.datasetsService.createInterviewQuestion(dto, userId);
  }

  @Post('ds04')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  createDs04(@Body() dto: CreateRubricAnchorDto, @CurrentUser('id') userId: string) {
    return this.datasetsService.createRubricAnchor(dto, userId);
  }

  @Post('ds05')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR)
  createDs05(@Body() dto: CreateReferenceAnswerDto, @CurrentUser('id') userId: string) {
    return this.datasetsService.createReferenceAnswer(dto, userId);
  }

  @Post('ds06')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR)
  createDs06(@Body() dto: CreateEvaluationCaseDto, @CurrentUser('id') userId: string) {
    return this.datasetsService.createEvaluationCase(dto, userId);
  }

  @Post(':family/:id/validate')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR)
  @ApiOperation({ summary: 'Run automated validation (transitions to VALIDATED or NEEDS_REVISION, never APPROVED)' })
  validateRecord(
    @Param('family') family: InterviewDatasetFamily,
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    this.assertValidFamily(family);
    return this.datasetsService.runAutomatedValidation(family, id, userId);
  }

  @Post(':family/:id/expert-review')
  @Roles(UserRole.ADMIN, UserRole.ANNOTATOR)
  @ApiOperation({ summary: 'Submit Human/Expert Review decision with 7-criteria governance checklist' })
  expertReview(
    @Param('family') family: InterviewDatasetFamily,
    @Param('id') id: string,
    @Body() dto: SubmitExpertReviewDto,
    @CurrentUser('id') userId: string,
  ) {
    this.assertValidFamily(family);
    return this.datasetsService.submitExpertReview(family, id, dto, userId);
  }

  private assertValidFamily(family: string): void {
    const valid = Object.values(InterviewDatasetFamily) as string[];
    if (!valid.includes(family)) {
      throw new BadRequestException(
        `Invalid dataset family '${family}'. Expected one of: ${valid.join(', ')}`,
      );
    }
  }
}
