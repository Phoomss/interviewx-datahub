import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DeduplicationClassification, UserRole } from '@prisma/client';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { CoverageAndExportService } from './coverage-and-export.service';
import { DeduplicationService } from './deduplication.service';
import {
  CreateCompetencyDto,
  CreateEvaluationDimensionDto,
  CreateEvaluationFrameworkDto,
  CreateFlexibleRubricDto,
  ExportAiProfileDto,
  ImportCsvReviewsDto,
  IngestBatchDto,
  LinkQuestionEvaluationDto,
  ReviewDedupFindingDto,
} from './dto/multidimensional.dto';
import { EvaluationFrameworkService } from './evaluation-framework.service';
import { IngestionNormalizationService } from './ingestion-normalization.service';

@ApiTags('Multi-Dimensional Interview Governance (Frameworks, Ingestion, Dedup, Coverage, AI Profiles)')
@ApiBearerAuth()
@Controller('interview-governance')
export class MultidimensionalGovernanceController {
  constructor(
    private readonly frameworkService: EvaluationFrameworkService,
    private readonly ingestionService: IngestionNormalizationService,
    private readonly dedupService: DeduplicationService,
    private readonly coverageExportService: CoverageAndExportService,
  ) {}

  // ==========================================
  // Multi-Dimensional Evaluation Library (Non-STAR + STAR)
  // ==========================================

  @Get('library')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.AUDITOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get configurable dimensions, competencies, evaluation frameworks & flexible rubrics' })
  getLibrary() {
    return this.frameworkService.getFullLibrarySummary();
  }

  @Post('library/seed-baseline')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'Idempotently seed 17 dimensions, 9 frameworks (STAR + Non-STAR), 3 heterogeneous rubrics & competencies' })
  seedBaseline(@CurrentUser('id') userId: string) {
    return this.frameworkService.seedBaselineLibrary(userId);
  }

  @Post('dimensions')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'Add a configurable evaluation dimension without schema changes' })
  createDimension(@Body() dto: CreateEvaluationDimensionDto, @CurrentUser('id') userId: string) {
    return this.frameworkService.createDimension(dto, userId);
  }

  @Post('competencies')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR)
  @ApiOperation({ summary: 'Create a versioned interview competency' })
  createCompetency(@Body() dto: CreateCompetencyDto, @CurrentUser('id') userId: string) {
    return this.frameworkService.createCompetency(dto, userId);
  }

  @Post('frameworks')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'Create an evaluation framework (STAR or Non-STAR)' })
  createFramework(@Body() dto: CreateEvaluationFrameworkDto, @CurrentUser('id') userId: string) {
    return this.frameworkService.createFramework(dto, userId);
  }

  @Post('rubrics')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'Create a flexible framework-bound rubric with custom scale, criteria & weights' })
  createRubric(@Body() dto: CreateFlexibleRubricDto, @CurrentUser('id') userId: string) {
    return this.frameworkService.createFlexibleRubric(dto, userId);
  }

  @Post('questions/:questionRecordId/evaluation-links')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR)
  @ApiOperation({ summary: 'Link competencies, frameworks, rubrics & expected evidence signals to a question' })
  linkQuestionEvaluation(
    @Param('questionRecordId') questionRecordId: string,
    @Body() dto: LinkQuestionEvaluationDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.frameworkService.linkQuestionEvaluation(questionRecordId, dto, userId);
  }

  // ==========================================
  // Multi-Format Ingestion, Normalization & Quarantine
  // ==========================================

  @Post('ingestion/batches')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR)
  @ApiOperation({ summary: 'Ingest structured JSON/JSONL/CSV/XLSX/API question batch with normalization & quarantine' })
  ingestBatch(@Body() dto: IngestBatchDto, @CurrentUser('id') userId: string) {
    return this.ingestionService.ingestQuestionBatch(dto, userId);
  }

  @Get('ingestion/batches')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.AUDITOR)
  @ApiOperation({ summary: 'List traceable ingestion batches' })
  listBatches() {
    return this.ingestionService.listBatches();
  }

  @Get('ingestion/quarantine')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.AUDITOR)
  @ApiOperation({ summary: 'List quarantined invalid rows with validation errors' })
  listQuarantine(@Query('batchId') batchId?: string) {
    return this.ingestionService.listQuarantinedRecords(batchId);
  }

  // ==========================================
  // Multi-Stage Deduplication & Role-Masked Detection
  // ==========================================

  @Post('deduplication/scan')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'Run multi-stage deduplication & role-masked generic template scan across DS03' })
  runDedupScan(@CurrentUser('id') userId: string) {
    return this.dedupService.scanQuestionBank(userId);
  }

  @Get('deduplication/findings')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.AUDITOR)
  @ApiOperation({ summary: 'List multi-stage deduplication & domain-specificity findings' })
  listDedupFindings(@Query('classification') classification?: DeduplicationClassification) {
    return this.dedupService.listFindings(classification);
  }

  @Post('deduplication/findings/:id/review')
  @Roles(UserRole.ADMIN, UserRole.ANNOTATOR)
  @ApiOperation({ summary: 'Human SME review of a deduplication / generic-template finding' })
  reviewDedupFinding(
    @Param('id') id: string,
    @Body() dto: ReviewDedupFindingDto,
    @CurrentUser('id') reviewerId: string,
  ) {
    return this.dedupService.reviewFinding(id, dto, reviewerId);
  }

  // ==========================================
  // Coverage Analysis, CSV Review Workflow & 5 AI Export Profiles
  // ==========================================

  @Get('coverage')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.ANNOTATOR, UserRole.AUDITOR, UserRole.VIEWER)
  @ApiOperation({ summary: 'Get multi-dimensional coverage matrix, quality ratios & actionable gap alerts' })
  getCoverage() {
    return this.coverageExportService.getCoverageAnalysis();
  }

  @Get('reviews/export-csv')
  @Roles(UserRole.ADMIN, UserRole.ANNOTATOR, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'Export offline CSV review worksheet for SME review' })
  exportReviewCsv() {
    return this.coverageExportService.exportReviewCsv();
  }

  @Post('reviews/import-csv')
  @Roles(UserRole.ADMIN, UserRole.ANNOTATOR)
  @ApiOperation({ summary: 'Validated controlled re-import of SME CSV reviews with separation of duties' })
  importReviewCsv(@Body() dto: ImportCsvReviewsDto, @CurrentUser('id') reviewerId: string) {
    return this.coverageExportService.importReviewCsv(dto, reviewerId);
  }

  @Get('ai-exports')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER, UserRole.AUDITOR)
  @ApiOperation({ summary: 'List versioned AI profile exports with Dataset Cards & checksums' })
  listAiExports() {
    return this.coverageExportService.listAiProfileExports();
  }

  @Post('ai-exports')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'Export approved-only AI dataset profile (RAG/QGen/Eval/Feedback/FineTuning) + Dataset Card MD/JSON' })
  exportAiProfile(@Body() dto: ExportAiProfileDto, @CurrentUser('id') userId: string) {
    return this.coverageExportService.exportAiProfile(dto, userId);
  }
}
