import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticClass, AuthenticTrack, UserRole } from '@prisma/client';
import { CurrentUser } from '../auth/current-user.decorator';
import { AuthenticStorageService } from '../storage/authentic-storage.service';
import { AuthenticExportEligibilityService } from './authentic-export-eligibility.service';
import { AuthenticLicenseReviewService } from './authentic-license-review.service';
import {
  AuthenticActions,
  AuthenticPermissionsGuard,
} from './authentic-permissions.guard';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { AuthenticRecordRepository } from './authentic-record.repository';
import { AuthenticRegistryService } from './authentic-registry.service';
import { AuthenticSnapshotFreezeService } from './authentic-snapshot-freeze.service';
import { AuthenticSyncWorkerService } from './authentic-sync-worker.service';
import { AuthenticVersionManagerService } from './authentic-version-manager.service';
import { AuthenticDiversityService } from './authentic-diversity.service';
import { AuthenticLanguageQualityService } from './authentic-language-quality.service';
import { AuthenticQualityAssessmentService } from './authentic-quality-assessment.service';
import { AuthenticReadinessService } from './authentic-readiness.service';
import { AuthenticSemanticQualityService } from './authentic-semantic-quality.service';
import { AuthenticSimilarityService } from './authentic-similarity.service';
import {
  AssignQualityReviewerDto,
  CreateDerivedRecordDto,
  EvaluateReadinessDto,
  EvaluateSyntheticLanguageDto,
  ListCentralQualityAssessmentsQueryDto,
  ListDiversityAssessmentsQueryDto,
  ListDiversityFindingsQueryDto,
  ListIntentCompetenciesQueryDto,
  ListLanguageQualityFlagsQueryDto,
  ListReadinessEvaluationsQueryDto,
  ListSimilarityPairsQueryDto,
  ReviewDerivedRecordDto,
  ReviewDiversityFindingDto,
  ReviewIntentCompetencyDto,
  ReviewLanguageQualityFlagDto,
  ReviewSimilarityPairDto,
  RunCentralQualityAssessmentDto,
  RunDiversityAssessmentDto,
  RunIntentCompetencyAnalysisDto,
  RunLanguageValidationDto,
  RunSemanticSimilarityDto,
  RunSimilarityDetectionDto,
  SubmitQualityReviewDecisionDto,
} from './dto/authentic-quality.dto';
import {
  ApproveVersionForFreezeDto,
  AssignAnnotatorDto,
  AssignDataHubRoleDto,
  CreateAuthenticDatasetDto,
  CreateAuthenticSourceDto,
  CreateDraftVersionDto,
  EvaluateExportDto,
  FreezeDatasetVersionM4Dto,
  ListAuthenticDatasetsQueryDto,
  ReviewAuthenticRecordDto,
  SearchAuthenticRecordsDto,
  SubmitLicenseReviewDto,
  TriggerSyncJobDto,
} from './dto/authentic.dto';

interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
}

@ApiTags('Authentic DataHub (Stage 2 Governance)')
@ApiBearerAuth()
@UseGuards(AuthenticPermissionsGuard)
@Controller('authentic')
export class AuthenticController {
  constructor(
    private readonly registry: AuthenticRegistryService,
    private readonly licenseReview: AuthenticLicenseReviewService,
    private readonly records: AuthenticRecordRepository,
    private readonly exportEligibility: AuthenticExportEligibilityService,
    private readonly rbac: AuthenticRbacPolicyService,
    private readonly storage: AuthenticStorageService,
    private readonly versionManager: AuthenticVersionManagerService,
    private readonly syncWorker: AuthenticSyncWorkerService,
    private readonly snapshotFreeze: AuthenticSnapshotFreezeService,
    private readonly languageQuality: AuthenticLanguageQualityService,
    private readonly similarity: AuthenticSimilarityService,
    private readonly semanticQuality: AuthenticSemanticQualityService,
    private readonly diversity: AuthenticDiversityService,
    private readonly qualityAssessment: AuthenticQualityAssessmentService,
    private readonly readiness: AuthenticReadinessService,
  ) {}

  // ==========================================
  // 1. Dataset Registry & Versioning
  // ==========================================

  @Get('datasets')
  @ApiOperation({
    summary: 'List Authentic Datasets (strictly track-scoped by caller DataHub role)',
  })
  listDatasets(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListAuthenticDatasetsQueryDto,
  ) {
    return this.registry.listDatasets(user.role, query);
  }

  @Post('datasets')
  @AuthenticActions(AuthenticAction.CREATE_DATASET_OR_SOURCE)
  @ApiOperation({
    summary: 'Register a new Authentic Dataset container (defaults fail-closed: PENDING_REVIEW, commercialAllowed=false)',
  })
  createDataset(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateAuthenticDatasetDto,
    @Req() req: any,
  ) {
    return this.registry.createDataset(dto, user.id, user.role, req?.ip);
  }

  @Get('datasets/:id')
  @ApiOperation({ summary: 'Get Authentic Dataset metadata, sources, and frozen versions (track-scoped)' })
  getDataset(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.registry.getDatasetById(id, user.role);
  }

  @Post('datasets/:id/versions/draft')
  @AuthenticActions(AuthenticAction.FREEZE_DATASET_VERSION)
  @ApiOperation({
    summary: 'Create a new DRAFT Authentic Dataset Version (strict lifecycle entry point)',
  })
  createDraftVersion(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') datasetId: string,
    @Body() dto: CreateDraftVersionDto,
    @Req() req: any,
  ) {
    return this.versionManager.createDraftVersion({
      datasetId,
      versionTag: dto.versionTag,
      schemaVersion: dto.schemaVersion,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  @Post('versions/:versionId/sync')
  @AuthenticActions(AuthenticAction.INDEX_RECORDS)
  @ApiOperation({
    summary: 'Trigger idempotent Stage 1 / Artifact Sync Job (DRAFT -> SYNCING -> VALIDATING -> PENDING_APPROVAL)',
  })
  triggerSyncJob(
    @CurrentUser() user: AuthenticatedUser,
    @Param('versionId') versionId: string,
    @Body() dto: TriggerSyncJobDto,
    @Req() req: any,
  ) {
    return this.syncWorker.triggerAndRunSyncJob({
      datasetVersionId: versionId,
      sources: dto.sources,
      actorId: user.id,
      actorRole: user.role,
      pipelineVersion: dto.pipelineVersion,
      maxAttempts: dto.maxAttempts,
      ipAddress: req?.ip,
    });
  }

  @Post('sync-jobs/:jobId/recover')
  @AuthenticActions(AuthenticAction.INDEX_RECORDS)
  @ApiOperation({
    summary: 'Recover an interrupted or failed Sync Job from its last checkpoint',
  })
  recoverSyncJob(
    @CurrentUser() user: AuthenticatedUser,
    @Param('jobId') jobId: string,
    @Req() req: any,
  ) {
    return this.syncWorker.recoverSyncJob({
      importRunId: jobId,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  @Get('sync-jobs/:jobId')
  @ApiOperation({
    summary: 'Inspect Sync Job status, attempt count, checkpoint progress, and errors (track-scoped)',
  })
  getSyncJobStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('jobId') jobId: string,
  ) {
    return this.syncWorker.getSyncJobStatus(jobId, user.role);
  }

  @Post('versions/:versionId/approve-for-freeze')
  @AuthenticActions(AuthenticAction.APPROVE_OR_OVERRIDE_LICENSE)
  @ApiOperation({
    summary: 'ADMIN ONLY: Governance approval transitioning PENDING_APPROVAL -> READY_TO_FREEZE',
  })
  approveVersionForFreeze(
    @CurrentUser() user: AuthenticatedUser,
    @Param('versionId') versionId: string,
    @Body() dto: ApproveVersionForFreezeDto,
    @Req() req: any,
  ) {
    return this.versionManager.approveVersionForFreeze({
      versionId,
      actorId: user.id,
      actorRole: user.role,
      approvalNotes: dto.approvalNotes,
      ipAddress: req?.ip,
    });
  }

  @Post('versions/:versionId/freeze')
  @AuthenticActions(AuthenticAction.FREEZE_DATASET_VERSION)
  @ApiOperation({
    summary: 'Freeze READY_TO_FREEZE version with 10 mandatory integrity checks & immutable S3 version_manifest.json',
  })
  freezeVersion(
    @CurrentUser() user: AuthenticatedUser,
    @Param('versionId') versionId: string,
    @Body() dto: FreezeDatasetVersionM4Dto,
    @Req() req: any,
  ) {
    return this.snapshotFreeze.freezeVersion({
      versionId,
      actorId: user.id,
      actorRole: user.role,
      processedS3Uri: dto.processedS3Uri,
      checksumManifestS3Uri: dto.checksumManifestS3Uri,
      attributionS3Uri: dto.attributionS3Uri,
      expectedMinioRecordCount: dto.expectedMinioRecordCount,
      ipAddress: req?.ip,
    });
  }

  @Get('versions/:versionId/manifest')
  @ApiOperation({
    summary: 'Retrieve and independently verify the immutable frozen version manifest (track-scoped)',
  })
  getFrozenManifest(
    @CurrentUser() user: AuthenticatedUser,
    @Param('versionId') versionId: string,
  ) {
    return this.snapshotFreeze.getAndVerifyFrozenManifest(versionId, user.role);
  }

  // ==========================================
  // 2. Source Registry & Formal License Review
  // ==========================================

  @Get('sources')
  @ApiOperation({
    summary: 'List Authentic Dataset Sources with all 12 metadata fields and dual commercial flags',
  })
  listSources(
    @CurrentUser() user: AuthenticatedUser,
    @Query('track') track?: AuthenticTrack,
    @Query('language') language?: string,
    @Query('authenticityType') authenticityType?: AuthenticClass,
  ) {
    return this.registry.listSources(user.role, { track, language, authenticityType });
  }

  @Post('sources')
  @AuthenticActions(AuthenticAction.CREATE_DATASET_OR_SOURCE)
  @ApiOperation({
    summary: 'Register a new Authentic Source (fail-closed: licenseAllowsCommercial=false, projectCommercialApproved=false)',
  })
  registerSource(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateAuthenticSourceDto,
    @Req() req: any,
  ) {
    return this.registry.registerSource(dto, user.id, user.role, req?.ip);
  }

  @Get('sources/:sourceId/license-reviews')
  @AuthenticActions(AuthenticAction.VIEW_LICENSE_REVIEWS)
  @ApiOperation({ summary: 'Retrieve immutable license verification & commercial approval history for a source' })
  listLicenseReviews(
    @CurrentUser() user: AuthenticatedUser,
    @Param('sourceId') sourceId: string,
  ) {
    return this.licenseReview.listLicenseReviews(sourceId, user.role);
  }

  @Post('sources/:sourceId/license-reviews')
  @AuthenticActions(AuthenticAction.APPROVE_OR_OVERRIDE_LICENSE)
  @ApiOperation({
    summary: 'ADMIN ONLY: Submit formal license verification and project commercial approval decision',
  })
  submitLicenseReview(
    @CurrentUser() user: AuthenticatedUser,
    @Param('sourceId') sourceId: string,
    @Body() dto: SubmitLicenseReviewDto,
    @Req() req: any,
  ) {
    return this.licenseReview.submitLicenseReview({
      sourceId,
      dto,
      reviewerId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  // ==========================================
  // 3. Record Search, Assignment & QA Review
  // ==========================================

  @Get('records/commercial')
  @AuthenticActions(AuthenticAction.VIEW_TRACK_A_RECORDS)
  @ApiOperation({
    summary: 'Search Track A Commercial records (ANNOTATOR scoped strictly to assigned records)',
  })
  searchCommercialRecords(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: SearchAuthenticRecordsDto,
  ) {
    return this.records.searchCommercialRecords(query, user.role, user.id);
  }

  @Get('records/research')
  @AuthenticActions(AuthenticAction.VIEW_TRACK_B_RESEARCH)
  @ApiOperation({
    summary: 'Search Track B Research-Only records (ADMIN & RESEARCHER only; zero candidate PII)',
  })
  searchResearchRecords(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: SearchAuthenticRecordsDto,
  ) {
    return this.records.searchResearchRecords(query, user.role);
  }

  @Post('records/:recordId/assign-annotator')
  @AuthenticActions(AuthenticAction.MANAGE_DATAHUB_ROLES)
  @ApiOperation({ summary: 'ADMIN ONLY: Assign a Track A record to a specific DataHub ANNOTATOR' })
  assignAnnotator(
    @CurrentUser() user: AuthenticatedUser,
    @Param('recordId') recordId: string,
    @Body() dto: AssignAnnotatorDto,
    @Req() req: any,
  ) {
    return this.records.assignRecordToAnnotator({
      recordId,
      annotatorUserId: dto.annotatorUserId,
      actorId: user.id,
      actorRole: user.role,
      note: dto.note,
      ipAddress: req?.ip,
    });
  }

  @Patch('records/:recordId/review')
  @AuthenticActions(AuthenticAction.REVIEW_RECORD_QA)
  @ApiOperation({
    summary: 'Update record QA reviewStatus (ANNOTATOR restricted to assigned Track A records; originalText immutable)',
  })
  reviewRecord(
    @CurrentUser() user: AuthenticatedUser,
    @Param('recordId') recordId: string,
    @Body() dto: ReviewAuthenticRecordDto,
  ) {
    return this.records.updateRecordReviewStatus({
      recordId,
      newStatus: dto.reviewStatus,
      reviewerId: user.id,
      actorRole: user.role,
      reviewNote: dto.reviewNote,
    });
  }

  // ==========================================
  // 4. Separate Commercial & Research Export Gates
  // ==========================================

  @Post('exports/commercial/evaluate')
  @AuthenticActions(AuthenticAction.EXPORT_COMMERCIAL)
  @ApiOperation({
    summary: 'Track A Commercial Export Eligibility Gate (ADMIN & ML_ENGINEER only; RESEARCHER & AUDITOR blocked)',
  })
  evaluateCommercialExport(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: EvaluateExportDto,
  ) {
    return this.exportEligibility.evaluateAndRecordEligibility({
      datasetVersionId: dto.datasetVersionId,
      requestedById: user.id,
      actorRole: user.role,
      requestedTrack: AuthenticTrack.TRACK_A_COMMERCIAL,
      exportPurpose: dto.exportPurpose,
      filterCriteria: dto.filterCriteria,
    });
  }

  @Post('exports/research/evaluate')
  @AuthenticActions(AuthenticAction.EXPORT_RESEARCH_ONLY)
  @ApiOperation({
    summary: 'Track B Research-Only Export Eligibility Gate (ADMIN & RESEARCHER only; ML_ENGINEER & AUDITOR blocked)',
  })
  evaluateResearchExport(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: EvaluateExportDto,
  ) {
    return this.exportEligibility.evaluateAndRecordEligibility({
      datasetVersionId: dto.datasetVersionId,
      requestedById: user.id,
      actorRole: user.role,
      requestedTrack: AuthenticTrack.TRACK_B_RESEARCH_ONLY,
      exportPurpose: dto.exportPurpose,
      filterCriteria: dto.filterCriteria,
    });
  }

  // ==========================================
  // 5. Governance Audit Logs, Role Management & Storage Posture
  // ==========================================

  @Get('governance/audit-logs')
  @AuthenticActions(AuthenticAction.VIEW_AUDIT_LOGS)
  @ApiOperation({
    summary: 'Read-only Authentic Governance Audit Log feed (ADMIN & AUDITOR only; zero candidate PII)',
  })
  listGovernanceAuditLogs(
    @CurrentUser() user: AuthenticatedUser,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.registry.listGovernanceAuditLogs(user.role, {
      limit: limit ? Number(limit) : undefined,
      offset: offset ? Number(offset) : undefined,
    });
  }

  @Post('governance/roles')
  @AuthenticActions(AuthenticAction.MANAGE_DATAHUB_ROLES)
  @ApiOperation({
    summary: 'ADMIN ONLY: Assign internal DataHub governance role with mandatory immutable AuditLog',
  })
  assignDataHubRole(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AssignDataHubRoleDto,
    @Req() req: any,
  ) {
    return this.rbac.assignDataHubRole({
      actorId: user.id,
      actorRole: user.role,
      targetUserId: dto.targetUserId,
      newRole: dto.newRole,
      reason: dto.reason,
      ipAddress: req?.ip,
    });
  }

  @Get('governance/storage-posture')
  @AuthenticActions(AuthenticAction.VIEW_GOVERNANCE_REPORTS)
  @ApiOperation({
    summary: 'Inspect current object storage isolation posture (honestly distinguishes local dev vs production dual-IAM)',
  })
  getStoragePosture() {
    return this.storage.getSecurityPosture();
  }

  // ==========================================
  // 6. Stage 2 — Language Consistency Validation & Non-Destructive Derived Records
  // ==========================================

  @Post('quality/language/validate')
  @ApiOperation({
    summary: 'Execute deterministic language consistency validation across authentic records (non-destructive additive flags)',
  })
  validateAuthenticRecordsLanguage(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RunLanguageValidationDto,
    @Req() req: any,
  ) {
    return this.languageQuality.validateAuthenticRecordsLanguage({
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  @Get('quality/language/flags')
  @ApiOperation({
    summary: 'List language consistency flags strictly scoped by Track A/B isolation and ANNOTATOR assignment',
  })
  listLanguageQualityFlags(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListLanguageQualityFlagsQueryDto,
  ) {
    return this.languageQuality.listLanguageQualityFlags({
      query,
      actorId: user.id,
      actorRole: user.role,
    });
  }

  @Patch('quality/language/flags/:flagId/review')
  @AuthenticActions(AuthenticAction.REVIEW_RECORD_QA)
  @ApiOperation({
    summary: 'Submit human review decision on a language consistency flag (OVERRIDDEN restricted to ADMIN)',
  })
  reviewLanguageQualityFlag(
    @CurrentUser() user: AuthenticatedUser,
    @Param('flagId') flagId: string,
    @Body() dto: ReviewLanguageQualityFlagDto,
    @Req() req: any,
  ) {
    return this.languageQuality.reviewLanguageQualityFlag({
      flagId,
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  @Post('records/:recordId/derived')
  @ApiOperation({
    summary: 'Create a separate non-destructive derived/translated record (is_authentic_source=false; original_text immutable)',
  })
  createDerivedRecord(
    @CurrentUser() user: AuthenticatedUser,
    @Param('recordId') recordId: string,
    @Body() dto: CreateDerivedRecordDto,
    @Req() req: any,
  ) {
    return this.languageQuality.createDerivedRecord({
      recordIdentifier: recordId,
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  @Get('records/:recordId/derived')
  @ApiOperation({
    summary: 'List non-destructive derived/translated records linked to an authentic source record',
  })
  listDerivedRecords(
    @CurrentUser() user: AuthenticatedUser,
    @Param('recordId') recordId: string,
  ) {
    return this.languageQuality.listDerivedRecords({
      recordIdentifier: recordId,
      actorId: user.id,
      actorRole: user.role,
    });
  }

  @Patch('derived-records/:derivedId/review')
  @AuthenticActions(AuthenticAction.REVIEW_RECORD_QA)
  @ApiOperation({
    summary: 'Review a derived/translated record without converting it into authentic source content',
  })
  reviewDerivedRecord(
    @CurrentUser() user: AuthenticatedUser,
    @Param('derivedId') derivedId: string,
    @Body() dto: ReviewDerivedRecordDto,
    @Req() req: any,
  ) {
    return this.languageQuality.reviewDerivedRecord({
      derivedId,
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  @Post('quality/language/evaluate-synthetic')
  @ApiOperation({
    summary: 'Read-only language consistency diagnostic audit over synthetic dataset_records (SYNTHETIC_DIAGNOSTIC_ONLY)',
  })
  evaluateSyntheticLanguage(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: EvaluateSyntheticLanguageDto,
  ) {
    return this.languageQuality.evaluateSyntheticDatasetRecordsLanguage({
      dto,
      actorRole: user.role,
    });
  }

  // ==========================================
  // 7. Stage 3 — Exact & Lexical Duplicate Detection + MinHash LSH
  // ==========================================

  @Post('quality/similarity/detect')
  @ApiOperation({
    summary: 'Execute Track-isolated Stage 3 Exact Duplicate & Lexical Similarity Detection (MinHash LSH; idempotent, non-destructive)',
  })
  detectAuthenticSimilarity(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RunSimilarityDetectionDto,
    @Req() req: any,
  ) {
    return this.similarity.detectAuthenticSimilarity({
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  @Get('quality/similarity/pairs')
  @ApiOperation({
    summary: 'List detected Exact/Lexical similarity pairs strictly scoped by Track A/B isolation and ANNOTATOR assignment',
  })
  listSimilarityPairs(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListSimilarityPairsQueryDto,
  ) {
    return this.similarity.listSimilarityPairs({
      query,
      actorId: user.id,
      actorRole: user.role,
    });
  }

  @Patch('quality/similarity/pairs/:pairId/review')
  @AuthenticActions(AuthenticAction.REVIEW_RECORD_QA)
  @ApiOperation({
    summary: 'Submit human review decision on a similarity pair (non-destructive; OVERRIDDEN restricted to ADMIN)',
  })
  reviewSimilarityPair(
    @CurrentUser() user: AuthenticatedUser,
    @Param('pairId') pairId: string,
    @Body() dto: ReviewSimilarityPairDto,
    @Req() req: any,
  ) {
    return this.similarity.reviewSimilarityPair({
      pairId,
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  // ==========================================
  // 8. Stage 4 — Semantic Similarity, Embedding Cache & Derived Intent/Competency Analysis
  // ==========================================

  @Post('quality/semantic/detect')
  @ApiOperation({
    summary: 'Execute Track-isolated Stage 4 Semantic Similarity via pluggable EmbeddingProvider & reproducible cache (fail-closed if provider unconfigured)',
  })
  detectSemanticSimilarity(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RunSemanticSimilarityDto,
    @Req() req: any,
  ) {
    return this.semanticQuality.detectSemanticSimilarity({
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  @Get('quality/embeddings/cache-summary')
  @ApiOperation({
    summary: 'Inspect Track-scoped Embedding Cache metadata (never returns raw embedding vectors or source content)',
  })
  getEmbeddingCacheSummary(
    @CurrentUser() user: AuthenticatedUser,
    @Query('track') track?: AuthenticTrack,
  ) {
    return this.semanticQuality.getEmbeddingCacheSummary({
      track,
      actorRole: user.role,
    });
  }

  @Post('quality/intent-competency/analyze')
  @ApiOperation({
    summary: 'Execute separate Stage 4 Derived Intent & Competency Analysis grounded in DataHub taxonomy (is_authentic_source=false)',
  })
  analyzeIntentAndCompetency(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RunIntentCompetencyAnalysisDto,
    @Req() req: any,
  ) {
    return this.semanticQuality.analyzeIntentAndCompetency({
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  @Get('quality/intent-competency')
  @ApiOperation({
    summary: 'List derived intent/competency classifications scoped by Track A/B isolation and ANNOTATOR assignment',
  })
  listIntentCompetencies(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListIntentCompetenciesQueryDto,
  ) {
    return this.semanticQuality.listIntentCompetencies({
      query,
      actorId: user.id,
      actorRole: user.role,
    });
  }

  @Patch('quality/intent-competency/:analysisId/review')
  @AuthenticActions(AuthenticAction.REVIEW_RECORD_QA)
  @ApiOperation({
    summary: 'Submit human review decision on a derived intent/competency analysis (OVERRIDDEN restricted to ADMIN)',
  })
  reviewIntentCompetency(
    @CurrentUser() user: AuthenticatedUser,
    @Param('analysisId') analysisId: string,
    @Body() dto: ReviewIntentCompetencyDto,
    @Req() req: any,
  ) {
    return this.semanticQuality.reviewIntentCompetency({
      analysisId,
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  // ==========================================
  // 9. Stage 5 — 8-Dimension Dataset Diversity Analysis & Coverage Gap Review
  // ==========================================

  @Post('quality/diversity/analyze')
  @ApiOperation({
    summary: 'Execute Track-isolated 8-Dimension Dataset Diversity Analysis strictly on authentic records (never synthetic)',
  })
  runDiversityAssessment(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RunDiversityAssessmentDto,
    @Req() req: any,
  ) {
    return this.diversity.runDiversityAssessment({
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  @Get('quality/diversity/assessments')
  @ApiOperation({
    summary: 'List Dataset Diversity Assessments strictly scoped by Track A/B RBAC',
  })
  listDiversityAssessments(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListDiversityAssessmentsQueryDto,
  ) {
    return this.diversity.listDiversityAssessments({
      query,
      actorRole: user.role,
    });
  }

  @Get('quality/diversity/assessments/:assessmentId/findings')
  @ApiOperation({
    summary: 'List Coverage Gap & Imbalance Findings for a specific Diversity Assessment (Track-isolated)',
  })
  listAssessmentFindings(
    @CurrentUser() user: AuthenticatedUser,
    @Param('assessmentId') assessmentId: string,
    @Query() query: ListDiversityFindingsQueryDto,
  ) {
    return this.diversity.listAssessmentFindings({
      assessmentId,
      query,
      actorRole: user.role,
    });
  }

  @Patch('quality/diversity/findings/:findingId/review')
  @AuthenticActions(AuthenticAction.REVIEW_RECORD_QA)
  @ApiOperation({
    summary: 'Submit human review decision on a Diversity Coverage Gap Finding (OVERRIDDEN restricted to ADMIN)',
  })
  reviewDiversityFinding(
    @CurrentUser() user: AuthenticatedUser,
    @Param('findingId') findingId: string,
    @Body() dto: ReviewDiversityFindingDto,
    @Req() req: any,
  ) {
    return this.diversity.reviewDiversityFinding({
      findingId,
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  // ==========================================
  // 10. Stage 6 — Centralized Quality Assessment & Human Review RBAC
  // ==========================================

  @Post('quality/assessments/run')
  @ApiOperation({
    summary: 'Run Centralized Stage 6 Quality Assessment aggregating Stage 2-5 evidence (never auto-approves)',
  })
  runCentralQualityAssessment(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: RunCentralQualityAssessmentDto,
    @Req() req: any,
  ) {
    return this.qualityAssessment.runCentralQualityAssessment({
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  @Get('quality/assessments')
  @ApiOperation({
    summary: 'List Centralized Quality Assessments strictly scoped by Track A/B RBAC and reviewer assignment',
  })
  listCentralQualityAssessments(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListCentralQualityAssessmentsQueryDto,
  ) {
    return this.qualityAssessment.listCentralQualityAssessments({
      query,
      actorId: user.id,
      actorRole: user.role,
    });
  }

  @Get('quality/assessments/:assessmentId')
  @ApiOperation({
    summary: 'Get Centralized Quality Assessment with all 9 dimensions, upstream evidence refs & append-only review history',
  })
  getCentralQualityAssessment(
    @CurrentUser() user: AuthenticatedUser,
    @Param('assessmentId') assessmentId: string,
  ) {
    return this.qualityAssessment.getCentralQualityAssessment({
      assessmentId,
      actorId: user.id,
      actorRole: user.role,
    });
  }

  @Post('quality/assessments/:assessmentId/assign-reviewer')
  @AuthenticActions(AuthenticAction.MANAGE_DATAHUB_ROLES)
  @ApiOperation({
    summary: 'ADMIN ONLY: Assign a track-eligible internal reviewer to a Centralized Quality Assessment',
  })
  assignAssessmentReviewer(
    @CurrentUser() user: AuthenticatedUser,
    @Param('assessmentId') assessmentId: string,
    @Body() dto: AssignQualityReviewerDto,
    @Req() req: any,
  ) {
    return this.qualityAssessment.assignAssessmentReviewer({
      assessmentId,
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  @Patch('quality/assessments/:assessmentId/review')
  @ApiOperation({
    summary: 'Submit human review decision (IN_REVIEW, APPROVED, REJECTED, NEEDS_REVISION, or ADMIN-only OVERRIDDEN)',
  })
  submitAssessmentReviewDecision(
    @CurrentUser() user: AuthenticatedUser,
    @Param('assessmentId') assessmentId: string,
    @Body() dto: SubmitQualityReviewDecisionDto,
    @Req() req: any,
  ) {
    return this.qualityAssessment.submitAssessmentReviewDecision({
      assessmentId,
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  // ==========================================
  // 11. Stage 7 — Independent Intended-Use Readiness Evaluations
  // ==========================================

  @Post('quality/readiness/evaluate')
  @ApiOperation({
    summary: 'Evaluate 4 independent intended-use readiness decisions (AUTHENTIC_DATA_AVAILABILITY, RAG, FINETUNING, BENCHMARK)',
  })
  evaluateIndependentReadiness(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: EvaluateReadinessDto,
    @Req() req: any,
  ) {
    return this.readiness.evaluateIndependentReadiness({
      dto,
      actorId: user.id,
      actorRole: user.role,
      ipAddress: req?.ip,
    });
  }

  @Get('quality/readiness')
  @ApiOperation({
    summary: 'List immutable version-bound readiness evaluations strictly scoped by Track A/B RBAC',
  })
  listReadinessEvaluations(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListReadinessEvaluationsQueryDto,
  ) {
    return this.readiness.listReadinessEvaluations({
      query,
      actorRole: user.role,
    });
  }
}
