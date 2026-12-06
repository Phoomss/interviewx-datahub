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
import {
  AssignAnnotatorDto,
  AssignDataHubRoleDto,
  CreateAuthenticDatasetDto,
  CreateAuthenticSourceDto,
  CreateDatasetVersionDto,
  EvaluateExportDto,
  ListAuthenticDatasetsQueryDto,
  ReviewAuthenticRecordDto,
  SearchAuthenticRecordsDto,
  SubmitLicenseReviewDto,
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

  @Post('datasets/:id/versions')
  @AuthenticActions(AuthenticAction.FREEZE_DATASET_VERSION)
  @ApiOperation({
    summary: 'Freeze an immutable Authentic Dataset Version snapshot with SHA-256 content Merkle hash',
  })
  freezeVersion(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') datasetId: string,
    @Body() dto: CreateDatasetVersionDto,
    @Req() req: any,
  ) {
    return this.registry.freezeDatasetVersion(datasetId, dto, user.id, user.role, req?.ip);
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
}
