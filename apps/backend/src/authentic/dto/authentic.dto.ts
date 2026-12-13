import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  AuthenticClass,
  AuthenticDomainCategory,
  AuthenticExportPurpose,
  AuthenticLicenseDecision,
  AuthenticRecordReviewStatus,
  AuthenticTrack,
  UserRole,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class CreateAuthenticDatasetDto {
  @ApiProperty({ example: 'track-a-occupational-standards' })
  @IsString()
  @Matches(/^[a-z0-9][a-z0-9-_]{2,63}$/)
  slug: string;

  @ApiProperty({ example: 'Official Occupational Standards (O*NET, ESCO, TPQI)' })
  @IsString()
  @MinLength(3)
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: AuthenticDomainCategory })
  @IsEnum(AuthenticDomainCategory)
  domainCategory: AuthenticDomainCategory;
}

export class CreateAuthenticSourceDto {
  @ApiProperty({ description: 'Target AuthenticDataset UUID' })
  @IsString()
  @IsNotEmpty()
  datasetId: string;

  @ApiProperty({ example: 'SRC-A-ONET-31' })
  @IsString()
  @MinLength(3)
  sourceId: string;

  @ApiProperty({ example: 'O*NET 31.0 Database (CSV Text Package)' })
  @IsString()
  @MinLength(3)
  sourceName: string;

  @ApiProperty({ example: 'https://www.onetcenter.org/database.html' })
  @IsUrl({ require_protocol: true })
  sourceUrl: string;

  @ApiProperty({ example: 'db_31_0_csv.zip' })
  @IsString()
  @IsNotEmpty()
  originalFileName: string;

  @ApiProperty({ example: '2026-08' })
  @IsString()
  @MinLength(4)
  publicationOrUpdateDate: string;

  @ApiProperty({ example: '2026-12-06T00:00:00.000Z' })
  @IsDateString()
  collectionDate: string;

  @ApiProperty({ example: 'Creative Commons Attribution 4.0 International (CC BY 4.0)' })
  @IsString()
  @MinLength(2)
  license: string;

  @ApiPropertyOptional({ example: 'https://www.onetcenter.org/license_db.html' })
  @IsOptional()
  @IsUrl({ require_protocol: true })
  licenseUrl?: string;

  @ApiPropertyOptional({ example: 'MIT License (code only)' })
  @IsOptional()
  @IsString()
  codeLicenseIfSeparate?: string;

  @ApiProperty({ example: 'Credit USDOL/ETA, O*NET 31.0 Database, CC BY 4.0.' })
  @IsString()
  @MinLength(3)
  attributionRequirement: string;

  @ApiProperty({ example: 'State clearly if modified; not endorsed by USDOL/ETA.' })
  @IsString()
  @MinLength(3)
  modificationRequirement: string;

  @ApiProperty({ example: 'en' })
  @IsString()
  @MinLength(2)
  language: string;

  @ApiProperty({ example: 'Official direct HTTP download from O*NET Resource Center' })
  @IsString()
  @MinLength(3)
  dataCollectionMethod: string;

  @ApiProperty({ enum: AuthenticClass })
  @IsEnum(AuthenticClass)
  authenticityType: AuthenticClass;

  @ApiProperty({ example: 'Officially collected by U.S. Department of Labor (USDOL/ETA)' })
  @IsString()
  @MinLength(3)
  humanGeneratedOrOfficial: string;

  @ApiProperty({ example: 'occupational_standards_and_skills' })
  @IsString()
  @MinLength(3)
  domainScope: string;

  @ApiProperty({ type: [String], example: ['job_role_taxonomy', 'skill_ontology'] })
  @IsArray()
  @IsString({ each: true })
  interviewxCategories: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class SubmitLicenseReviewDto {
  @ApiProperty({ enum: AuthenticLicenseDecision })
  @IsEnum(AuthenticLicenseDecision)
  decision: AuthenticLicenseDecision;

  @ApiProperty({
    description: 'Whether the external source license legally permits commercial reuse',
    default: false,
  })
  @IsBoolean()
  licenseAllowsCommercial: boolean;

  @ApiProperty({
    description:
      'Whether InterviewX governance explicitly approves this source for commercial use (requires licenseAllowsCommercial=true)',
    default: false,
  })
  @IsBoolean()
  projectCommercialApproved: boolean;

  @ApiPropertyOptional({
    description: 'Set true if approving an auxiliary non-hiring research corpus in Track B',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isAuxiliaryResearch?: boolean;

  @ApiPropertyOptional({ example: 's3://authentic-governance-artifacts/licenses/onet_license_db.html' })
  @IsOptional()
  @IsString()
  licenseEvidenceUri?: string;

  @ApiProperty({ example: 'Verified CC BY 4.0 terms on onetcenter.org/license_db.html' })
  @IsString()
  @MinLength(10)
  reviewNotes: string;
}

export class CreateDatasetVersionDto {
  @ApiProperty({ example: 'v1.0.0' })
  @IsString()
  @Matches(/^v[0-9]+\.[0-9]+\.[0-9]+(-[a-z0-9.-]+)?$/)
  versionTag: string;

  @ApiProperty({ example: 's3://authentic-processed-commercial/versions/track-a/v1.0.0/corpus.jsonl' })
  @IsString()
  @MinLength(5)
  processedS3Uri: string;

  @ApiProperty({ example: 's3://authentic-governance-artifacts/track-a/v1.0.0/SHA256SUMS.txt' })
  @IsString()
  @MinLength(5)
  checksumManifestS3Uri: string;

  @ApiProperty({ example: 's3://authentic-governance-artifacts/track-a/v1.0.0/ATTRIBUTION_NOTICES.md' })
  @IsString()
  @MinLength(5)
  attributionS3Uri: string;
}

export class SearchAuthenticRecordsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourceRefId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recordType?: string;

  @ApiPropertyOptional({ example: 'th' })
  @IsOptional()
  @IsString()
  originalLanguage?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  domainScope?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  searchText?: string;

  @ApiPropertyOptional({ default: 50, minimum: 1, maximum: 500 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  limit?: number;

  @ApiPropertyOptional({ default: 0, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number;
}

export class ReviewAuthenticRecordDto {
  @ApiProperty({ enum: AuthenticRecordReviewStatus })
  @IsEnum(AuthenticRecordReviewStatus)
  reviewStatus: AuthenticRecordReviewStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reviewNote?: string;
}

export class AssignAnnotatorDto {
  @ApiProperty({ description: 'Target ANNOTATOR user UUID' })
  @IsString()
  @IsNotEmpty()
  annotatorUserId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  note?: string;
}

export class AssignDataHubRoleDto {
  @ApiProperty({ description: 'Target DataHub internal user UUID' })
  @IsString()
  @IsNotEmpty()
  targetUserId: string;

  @ApiProperty({ enum: UserRole })
  @IsEnum(UserRole)
  newRole: UserRole;

  @ApiProperty({ example: 'Approved institutional academic research access (Track B only)' })
  @IsString()
  @MinLength(5)
  reason: string;
}

export class EvaluateExportDto {
  @ApiProperty({ description: 'Frozen AuthenticDatasetVersion UUID' })
  @IsString()
  @IsNotEmpty()
  datasetVersionId: string;

  @ApiProperty({ enum: AuthenticExportPurpose })
  @IsEnum(AuthenticExportPurpose)
  exportPurpose: AuthenticExportPurpose;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  filterCriteria?: Record<string, unknown>;
}

export class ListAuthenticDatasetsQueryDto {
  @ApiPropertyOptional({ enum: AuthenticTrack })
  @IsOptional()
  @IsEnum(AuthenticTrack)
  track?: AuthenticTrack;

  @ApiPropertyOptional({ enum: AuthenticDomainCategory })
  @IsOptional()
  @IsEnum(AuthenticDomainCategory)
  domainCategory?: AuthenticDomainCategory;
}

export class CreateDraftVersionDto {
  @ApiProperty({ example: 'v1.0.0' })
  @IsString()
  @Matches(/^v[0-9]+\.[0-9]+\.[0-9]+(-[a-z0-9.-]+)?$/)
  versionTag: string;

  @ApiPropertyOptional({ example: '1.0.0', default: '1.0.0' })
  @IsOptional()
  @IsString()
  schemaVersion?: string;
}

export class SyncSourceSpecDto {
  @ApiProperty({ example: 'SRC-A-TPQI-DATAGO-QUAL' })
  @IsString()
  @MinLength(3)
  sourceId: string;

  @ApiProperty({ enum: ['CSV', 'JSON', 'JSONL', 'PDF', 'HTML', 'XML', 'ZIP_CSV'] })
  @IsString()
  fileFormat: 'CSV' | 'JSON' | 'JSONL' | 'PDF' | 'HTML' | 'XML' | 'ZIP_CSV';

  @ApiProperty({
    enum: [
      'tpqi_csv',
      'esco_json',
      'onet_zip_csv',
      'opm_pdf',
      'anthropic_aux_csv',
      'generic_csv',
      'generic_json',
      'generic_jsonl',
      'generic_pdf',
      'generic_html',
    ],
  })
  @IsString()
  sourceAdapter:
    | 'tpqi_csv'
    | 'esco_json'
    | 'onet_zip_csv'
    | 'opm_pdf'
    | 'anthropic_aux_csv'
    | 'generic_csv'
    | 'generic_json'
    | 'generic_jsonl'
    | 'generic_pdf'
    | 'generic_html';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  localFilePath?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rawS3Key?: string;

  @ApiProperty({ example: 'f3b113bda6130d3ff583581160154751124497d0ac9b6ff7a6d6d392cc981278' })
  @IsString()
  @Matches(/^[a-f0-9]{64}$/)
  expectedSha256: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contentType?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  autoApproveVerifiedRecords?: boolean;
}

export class TriggerSyncJobDto {
  @ApiProperty({ type: [SyncSourceSpecDto] })
  @IsArray()
  sources: SyncSourceSpecDto[];

  @ApiPropertyOptional({ example: 'stage2-m4-1.0.0' })
  @IsOptional()
  @IsString()
  pipelineVersion?: string;

  @ApiPropertyOptional({ default: 3, minimum: 1, maximum: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  maxAttempts?: number;
}

export class ApproveVersionForFreezeDto {
  @ApiProperty({ example: 'Verified all sources, SHA-256 parity, and license eligibility for v1.0.0 freeze.' })
  @IsString()
  @MinLength(8)
  approvalNotes: string;
}

export class FreezeDatasetVersionM4Dto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  processedS3Uri?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  checksumManifestS3Uri?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  attributionS3Uri?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  expectedMinioRecordCount?: number;
}
