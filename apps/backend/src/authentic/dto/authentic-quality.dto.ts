import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  AuthenticTrack,
  DerivedTransformationType,
  QualityReviewStatus,
  QualityValidationOutcome,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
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
