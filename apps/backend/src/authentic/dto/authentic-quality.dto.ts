import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  AuthenticTrack,
  DatasetQualityAssessmentStatus,
  DerivedTransformationType,
  DiversityDimension,
  DiversityFindingSeverity,
  HumanReviewWorkflowState,
  IntendedUseReadinessType,
  QualityReviewStatus,
  QualityValidationOutcome,
  SimilaritySignalType,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class RunLanguageValidationDto {
  @ApiProperty({ enum: ['th', 'en', 'mixed'], example: 'th' })
  @IsString()
  @IsIn(['th', 'en', 'mixed'])
  targetLanguage: 'th' | 'en' | 'mixed';

  @ApiProperty({ enum: AuthenticTrack, example: AuthenticTrack.TRACK_A_COMMERCIAL })
  @IsEnum(AuthenticTrack)
  track: AuthenticTrack;

  @ApiPropertyOptional({ description: 'Optional non-frozen AuthenticDatasetVersion ID to bind evidence' })
  @IsOptional()
  @IsString()
  datasetVersionId?: string;

  @ApiPropertyOptional({ description: 'Optional subset of AuthenticDatasetRecord record_id values' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  recordIds?: string[];

  @ApiPropertyOptional({ description: 'Optional domain-specific technical terms to allowlist' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  extraAllowedTerms?: string[];

  @ApiPropertyOptional({ default: 100, minimum: 1, maximum: 500 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  limit?: number;
}

export class ListLanguageQualityFlagsQueryDto {
  @ApiPropertyOptional({ enum: AuthenticTrack })
  @IsOptional()
  @IsEnum(AuthenticTrack)
  track?: AuthenticTrack;

  @ApiPropertyOptional({ enum: QualityValidationOutcome })
  @IsOptional()
  @IsEnum(QualityValidationOutcome)
  outcome?: QualityValidationOutcome;

  @ApiPropertyOptional({ enum: QualityReviewStatus })
  @IsOptional()
  @IsEnum(QualityReviewStatus)
  reviewStatus?: QualityReviewStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  datasetVersionId?: string;

  @ApiPropertyOptional({ default: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number;
}

export class ReviewLanguageQualityFlagDto {
  @ApiProperty({ enum: QualityReviewStatus, example: QualityReviewStatus.APPROVED })
  @IsEnum(QualityReviewStatus)
  reviewStatus: QualityReviewStatus;

  @ApiProperty({ example: 'Verified embedded English acronyms are official occupational standard identifiers.' })
  @IsString()
  @MinLength(5)
  reviewNotes: string;
}

export class CreateDerivedRecordDto {
  @ApiProperty({
    enum: DerivedTransformationType,
    example: DerivedTransformationType.LANGUAGE_TRANSLATION,
  })
  @IsEnum(DerivedTransformationType)
  transformationType: DerivedTransformationType;

  @ApiProperty({ enum: ['th', 'en', 'mixed'], example: 'th' })
  @IsString()
  @IsIn(['th', 'en', 'mixed'])
  targetLanguage: 'th' | 'en' | 'mixed';

  @ApiPropertyOptional({ example: 'วิศวกรซอฟต์แวร์ระดับอาวุโส' })
  @IsOptional()
  @IsString()
  derivedTitle?: string;

  @ApiProperty({
    description: 'Translated or normalized content stored separately with is_authentic_source=false',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  derivedText: string;

  @ApiProperty({
    example: 'HUMAN_CURATOR',
    description: 'Origin of transformation (e.g. HUMAN_CURATOR, DETERMINISTIC_NORMALIZER, GEMINI, OPENAI)',
  })
  @IsString()
  @MinLength(2)
  provider: string;

  @ApiPropertyOptional({ example: 'gemini-2.5-flash' })
  @IsOptional()
  @IsString()
  modelName?: string;

  @ApiPropertyOptional({ default: true, description: 'Reject derivedText if it fails targetLanguage consistency' })
  @IsOptional()
  @IsBoolean()
  enforceLanguageConsistency?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reviewNotes?: string;
}

export class ReviewDerivedRecordDto {
  @ApiProperty({ enum: QualityReviewStatus, example: QualityReviewStatus.APPROVED })
  @IsEnum(QualityReviewStatus)
  reviewStatus: QualityReviewStatus;

  @ApiProperty({ example: 'Human-reviewed Thai translation preserves occupational competency meaning without altering authentic source.' })
  @IsString()
  @MinLength(5)
  reviewNotes: string;
}

export class EvaluateSyntheticLanguageDto {
  @ApiPropertyOptional({ enum: ['th', 'en', 'mixed'], default: 'th' })
  @IsOptional()
  @IsString()
  @IsIn(['th', 'en', 'mixed'])
  targetLanguage?: 'th' | 'en' | 'mixed';

  @ApiPropertyOptional({ description: 'Optional datasetType filter (e.g. resume, rubric_evaluation)' })
  @IsOptional()
  @IsString()
  datasetType?: string;

  @ApiPropertyOptional({ default: 50, minimum: 1, maximum: 200 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;
}

// ==========================================
// Stage 3 — Exact & Lexical Duplicate Detection DTOs
// ==========================================

export class RunSimilarityDetectionDto {
  @ApiProperty({ enum: AuthenticTrack, example: AuthenticTrack.TRACK_A_COMMERCIAL })
  @IsEnum(AuthenticTrack)
  track: AuthenticTrack;

  @ApiPropertyOptional({ description: 'Optional non-frozen AuthenticDatasetVersion ID to bind evidence' })
  @IsOptional()
  @IsString()
  datasetVersionId?: string;

  @ApiPropertyOptional({ description: 'Optional subset of AuthenticDatasetRecord record_id values' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  recordIds?: string[];

  @ApiPropertyOptional({ default: 0.72, minimum: 0.1, maximum: 1.0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.1)
  @Max(1.0)
  lexicalSimilarityThreshold?: number;

  @ApiPropertyOptional({ default: 0.55, minimum: 0.05, maximum: 1.0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.05)
  @Max(1.0)
  reviewRequiredThreshold?: number;

  @ApiPropertyOptional({ default: 128, minimum: 32, maximum: 512 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(32)
  @Max(512)
  numPerm?: number;

  @ApiPropertyOptional({ default: 16, minimum: 4, maximum: 128 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(4)
  @Max(128)
  bands?: number;

  @ApiPropertyOptional({ default: 8, minimum: 2, maximum: 32 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2)
  @Max(32)
  rowsPerBand?: number;

  @ApiPropertyOptional({ default: 20260301 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  seed?: number;

  @ApiPropertyOptional({ default: 500, minimum: 2, maximum: 5000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2)
  @Max(5000)
  limit?: number;
}

export class ListSimilarityPairsQueryDto {
  @ApiPropertyOptional({ enum: AuthenticTrack })
  @IsOptional()
  @IsEnum(AuthenticTrack)
  track?: AuthenticTrack;

  @ApiPropertyOptional({ enum: SimilaritySignalType })
  @IsOptional()
  @IsEnum(SimilaritySignalType)
  signalType?: SimilaritySignalType;

  @ApiPropertyOptional({ enum: QualityReviewStatus })
  @IsOptional()
  @IsEnum(QualityReviewStatus)
  reviewStatus?: QualityReviewStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  datasetVersionId?: string;

  @ApiPropertyOptional({ default: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number;
}

export class ReviewSimilarityPairDto {
  @ApiProperty({ enum: QualityReviewStatus, example: QualityReviewStatus.APPROVED })
  @IsEnum(QualityReviewStatus)
  reviewStatus: QualityReviewStatus;

  @ApiProperty({ example: 'Verified distinct occupational contexts despite shared wording; retain both records.' })
  @IsString()
  @MinLength(5)
  reviewNotes: string;
}

// ==========================================
// Stage 4 — Semantic Similarity, Embedding Cache & Intent/Competency DTOs
// ==========================================

export class RunSemanticSimilarityDto {
  @ApiProperty({ enum: AuthenticTrack, example: AuthenticTrack.TRACK_A_COMMERCIAL })
  @IsEnum(AuthenticTrack)
  track: AuthenticTrack;

  @ApiProperty({ enum: ['GEMINI', 'OPENAI'], example: 'GEMINI' })
  @IsString()
  @IsIn(['GEMINI', 'OPENAI'])
  provider: 'GEMINI' | 'OPENAI';

  @ApiPropertyOptional({ example: 'text-embedding-004' })
  @IsOptional()
  @IsString()
  modelName?: string;

  @ApiPropertyOptional({ example: 'v1beta' })
  @IsOptional()
  @IsString()
  modelVersion?: string;

  @ApiPropertyOptional({ enum: ['L2_UNIT_NORM', 'NONE'], default: 'L2_UNIT_NORM' })
  @IsOptional()
  @IsString()
  @IsIn(['L2_UNIT_NORM', 'NONE'])
  normalizationMethod?: 'L2_UNIT_NORM' | 'NONE';

  @ApiPropertyOptional({ description: 'Optional non-frozen AuthenticDatasetVersion ID' })
  @IsOptional()
  @IsString()
  datasetVersionId?: string;

  @ApiPropertyOptional({ description: 'Optional subset of AuthenticDatasetRecord record_id values' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  recordIds?: string[];

  @ApiPropertyOptional({ default: 0.82, minimum: 0.1, maximum: 1.0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.1)
  @Max(1.0)
  semanticSimilarityThreshold?: number;

  @ApiPropertyOptional({ default: 0.70, minimum: 0.05, maximum: 1.0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.05)
  @Max(1.0)
  reviewRequiredThreshold?: number;

  @ApiPropertyOptional({ default: 200, minimum: 2, maximum: 1000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2)
  @Max(1000)
  limit?: number;
}

export class RunIntentCompetencyAnalysisDto {
  @ApiProperty({ enum: AuthenticTrack, example: AuthenticTrack.TRACK_A_COMMERCIAL })
  @IsEnum(AuthenticTrack)
  track: AuthenticTrack;

  @ApiPropertyOptional({ description: 'Optional non-frozen AuthenticDatasetVersion ID' })
  @IsOptional()
  @IsString()
  datasetVersionId?: string;

  @ApiPropertyOptional({ description: 'Optional subset of AuthenticDatasetRecord record_id values' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  recordIds?: string[];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  persistIntentSimilarityPairs?: boolean;

  @ApiPropertyOptional({ default: 0.70, minimum: 0.1, maximum: 1.0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.1)
  @Max(1.0)
  minIntentPairScore?: number;

  @ApiPropertyOptional({ default: 200, minimum: 1, maximum: 1000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  limit?: number;
}

export class ListIntentCompetenciesQueryDto {
  @ApiPropertyOptional({ enum: AuthenticTrack })
  @IsOptional()
  @IsEnum(AuthenticTrack)
  track?: AuthenticTrack;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  primaryIntent?: string;

  @ApiPropertyOptional({ enum: QualityReviewStatus })
  @IsOptional()
  @IsEnum(QualityReviewStatus)
  reviewStatus?: QualityReviewStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  datasetVersionId?: string;

  @ApiPropertyOptional({ default: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number;
}

export class ReviewIntentCompetencyDto {
  @ApiProperty({ enum: QualityReviewStatus, example: QualityReviewStatus.APPROVED })
  @IsEnum(QualityReviewStatus)
  reviewStatus: QualityReviewStatus;

  @ApiProperty({ example: 'Verified derived intent classification and taxonomy competency link; source record untouched.' })
  @IsString()
  @MinLength(5)
  reviewNotes: string;
}

// ==========================================
// Stage 5 — Dataset Diversity Analysis DTOs
// ==========================================

export class RunDiversityAssessmentDto {
  @ApiProperty({ enum: AuthenticTrack, example: AuthenticTrack.TRACK_A_COMMERCIAL })
  @IsEnum(AuthenticTrack)
  track: AuthenticTrack;

  @ApiPropertyOptional({ description: 'Optional AuthenticDataset ID (must match track)' })
  @IsOptional()
  @IsString()
  datasetId?: string;

  @ApiPropertyOptional({ description: 'Optional non-frozen AuthenticDatasetVersion ID (must match track)' })
  @IsOptional()
  @IsString()
  datasetVersionId?: string;

  @ApiPropertyOptional({ default: 10, minimum: 2, maximum: 500 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2)
  @Max(500)
  minSampleSize?: number;

  @ApiPropertyOptional({ default: 0.60, minimum: 0.2, maximum: 0.99 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.2)
  @Max(0.99)
  overrepresentationShareThreshold?: number;

  @ApiPropertyOptional({ default: 0.70, minimum: 0.3, maximum: 0.99 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.3)
  @Max(0.99)
  sourceConcentrationThreshold?: number;

  @ApiPropertyOptional({ default: ['th', 'en'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  expectedLanguages?: string[];

  @ApiPropertyOptional({ default: 2000, minimum: 1, maximum: 10000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  limit?: number;
}

export class ListDiversityAssessmentsQueryDto {
  @ApiPropertyOptional({ enum: AuthenticTrack })
  @IsOptional()
  @IsEnum(AuthenticTrack)
  track?: AuthenticTrack;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  datasetVersionId?: string;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class ListDiversityFindingsQueryDto {
  @ApiPropertyOptional({ enum: DiversityDimension })
  @IsOptional()
  @IsEnum(DiversityDimension)
  dimension?: DiversityDimension;

  @ApiPropertyOptional({ enum: DiversityFindingSeverity })
  @IsOptional()
  @IsEnum(DiversityFindingSeverity)
  severity?: DiversityFindingSeverity;

  @ApiPropertyOptional({ enum: QualityReviewStatus })
  @IsOptional()
  @IsEnum(QualityReviewStatus)
  reviewStatus?: QualityReviewStatus;
}

export class ReviewDiversityFindingDto {
  @ApiProperty({ enum: QualityReviewStatus, example: QualityReviewStatus.APPROVED })
  @IsEnum(QualityReviewStatus)
  reviewStatus: QualityReviewStatus;

  @ApiProperty({ example: 'Confirmed authentic Thai competency gap; scheduled verified TPQI source ingestion.' })
  @IsString()
  @MinLength(5)
  reviewNotes: string;
}

// ==========================================
// Stage 6 — Central Quality Assessment & Human Review RBAC DTOs
// ==========================================

export class RunCentralQualityAssessmentDto {
  @ApiProperty({ enum: AuthenticTrack, example: AuthenticTrack.TRACK_A_COMMERCIAL })
  @IsEnum(AuthenticTrack)
  track: AuthenticTrack;

  @ApiPropertyOptional({ description: 'Optional AuthenticDataset ID (must match track)' })
  @IsOptional()
  @IsString()
  datasetId?: string;

  @ApiPropertyOptional({ description: 'Optional non-frozen AuthenticDatasetVersion ID (must match track)' })
  @IsOptional()
  @IsString()
  datasetVersionId?: string;

  @ApiPropertyOptional({ default: 10, minimum: 2, maximum: 500 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2)
  @Max(500)
  minAuthenticSampleSize?: number;
}

export class ListCentralQualityAssessmentsQueryDto {
  @ApiPropertyOptional({ enum: AuthenticTrack })
  @IsOptional()
  @IsEnum(AuthenticTrack)
  track?: AuthenticTrack;

  @ApiPropertyOptional({ enum: DatasetQualityAssessmentStatus })
  @IsOptional()
  @IsEnum(DatasetQualityAssessmentStatus)
  assessmentStatus?: DatasetQualityAssessmentStatus;

  @ApiPropertyOptional({ enum: HumanReviewWorkflowState })
  @IsOptional()
  @IsEnum(HumanReviewWorkflowState)
  reviewWorkflowState?: HumanReviewWorkflowState;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  datasetVersionId?: string;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class AssignQualityReviewerDto {
  @ApiProperty({ description: 'Target internal DataHub User ID (must be track-eligible)' })
  @IsString()
  @IsNotEmpty()
  reviewerUserId: string;

  @ApiProperty({ example: 'Assigned Lead Annotator for Stage 6 Track A quality sign-off.' })
  @IsString()
  @MinLength(5)
  assignmentNotes: string;
}

export class SubmitQualityReviewDecisionDto {
  @ApiProperty({ enum: HumanReviewWorkflowState, example: HumanReviewWorkflowState.IN_REVIEW })
  @IsEnum(HumanReviewWorkflowState)
  newState: HumanReviewWorkflowState;

  @ApiProperty({ example: 'Inspected Stage 2-5 evidence references; verified language consistency and diversity gaps.' })
  @IsString()
  @MinLength(5)
  comments: string;

  @ApiPropertyOptional({ description: 'Required when newState is REJECTED or NEEDS_REVISION' })
  @IsOptional()
  @IsString()
  rejectionReason?: string;

  @ApiPropertyOptional({ description: 'Optional list of upstream evidence IDs verified during review' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  verifiedEvidenceIds?: string[];
}

// ==========================================
// Stage 7 — Independent Intended-Use Readiness DTOs
// ==========================================

export class EvaluateReadinessDto {
  @ApiProperty({ enum: AuthenticTrack, example: AuthenticTrack.TRACK_A_COMMERCIAL })
  @IsEnum(AuthenticTrack)
  track: AuthenticTrack;

  @ApiPropertyOptional({ description: 'Optional AuthenticDataset ID (must match track)' })
  @IsOptional()
  @IsString()
  datasetId?: string;

  @ApiPropertyOptional({ description: 'Optional non-frozen AuthenticDatasetVersion ID (must match track)' })
  @IsOptional()
  @IsString()
  datasetVersionId?: string;

  @ApiPropertyOptional({
    default: false,
    description: 'Explicit governance attestation that strict train/eval split separation has been verified for benchmark evaluation',
  })
  @IsOptional()
  @IsBoolean()
  hasVerifiedTrainEvalSeparation?: boolean;
}

export class ListReadinessEvaluationsQueryDto {
  @ApiPropertyOptional({ enum: AuthenticTrack })
  @IsOptional()
  @IsEnum(AuthenticTrack)
  track?: AuthenticTrack;

  @ApiPropertyOptional({ enum: IntendedUseReadinessType })
  @IsOptional()
  @IsEnum(IntendedUseReadinessType)
  intendedUse?: IntendedUseReadinessType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  datasetVersionId?: string;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
