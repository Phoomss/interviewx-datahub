import {
  AiExportProfileType,
  DeduplicationClassification,
  EvaluationDimensionCategory,
  EvaluationFrameworkType,
  IngestionSourceFormat,
  QualityReviewStatus,
} from '@prisma/client';

export enum EvidenceSignalType {
  POSITIVE = 'POSITIVE',
  NEGATIVE = 'NEGATIVE',
  MISSING = 'MISSING',
  WEAK = 'WEAK',
  STRONG = 'STRONG',
  UNSUPPORTED_CLAIM = 'UNSUPPORTED_CLAIM',
}
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class ExpectedSignalDto {
  @IsEnum(EvidenceSignalType)
  signalType!: EvidenceSignalType;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  weight?: number;
}

export class CreateEvaluationDimensionDto {
  @IsString()
  @IsNotEmpty()
  code!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  nameTh?: string;

  @IsString()
  @MinLength(5)
  description!: string;

  @IsOptional()
  @IsEnum(EvaluationDimensionCategory)
  category?: EvaluationDimensionCategory;

  @IsOptional()
  @IsString()
  version?: string;
}

export class CreateCompetencyDto {
  @IsString()
  @IsNotEmpty()
  competencyCode!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  nameTh?: string;

  @IsString()
  @MinLength(5)
  description!: string;

  @IsOptional()
  @IsEnum(EvaluationDimensionCategory)
  category?: EvaluationDimensionCategory;

  @IsOptional()
  @IsString()
  dimensionId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  indicators?: string[];

  @IsOptional()
  @IsString()
  version?: string;
}

export class CreateEvaluationFrameworkDto {
  @IsString()
  @IsNotEmpty()
  frameworkCode!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  nameTh?: string;

  @IsString()
  @MinLength(5)
  description!: string;

  @IsEnum(EvaluationFrameworkType)
  frameworkType!: EvaluationFrameworkType;

  @IsOptional()
  @IsObject()
  configuration?: Record<string, unknown>;

  @IsOptional()
  @IsString()
  version?: string;
}

export class CreateFlexibleRubricDto {
  @IsString()
  @IsNotEmpty()
  rubricCode!: string;

  @IsString()
  @IsNotEmpty()
  frameworkId!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsObject()
  scoringScale!: Record<string, unknown>;

  @IsArray()
  @ArrayMinSize(1)
  criteria!: Array<Record<string, unknown>>;

  @IsArray()
  @ArrayMinSize(1)
  performanceLevels!: Array<Record<string, unknown>>;

  @IsOptional()
  @IsObject()
  weights?: Record<string, number>;

  @IsOptional()
  @IsNumber()
  @Min(0)
  passingThreshold?: number;

  @IsOptional()
  @IsObject()
  applicability?: Record<string, unknown>;

  @IsOptional()
  @IsString()
  version?: string;
}

export class LinkQuestionEvaluationDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  competencyIds?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  frameworkIds?: string[];

  @IsOptional()
  @IsString()
  primaryFrameworkId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  rubricIds?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExpectedSignalDto)
  expectedSignals?: ExpectedSignalDto[];
}

export class IngestBatchDto {
  @IsEnum(IngestionSourceFormat)
  sourceFormat!: IngestionSourceFormat;

  @IsString()
  @IsNotEmpty()
  sourceName!: string;

  @IsOptional()
  @IsArray()
  records?: Array<Record<string, unknown>>;

  @IsOptional()
  @IsString()
  rawContent?: string;

  @IsOptional()
  @IsBoolean()
  runDeduplication?: boolean;
}

export class ReviewDedupFindingDto {
  @IsEnum(QualityReviewStatus)
  reviewStatus!: QualityReviewStatus;

  @IsOptional()
  @IsEnum(DeduplicationClassification)
  overrideClassification?: DeduplicationClassification;

  @IsString()
  @MinLength(5)
  reviewNotes!: string;
}

export class ImportCsvReviewsDto {
  @IsString()
  @IsNotEmpty()
  csvContent!: string;

  @IsOptional()
  @IsString()
  importBatchRef?: string;
}

export class ExportAiProfileDto {
  @IsEnum(AiExportProfileType)
  profile!: AiExportProfileType;

  @IsString()
  @IsNotEmpty()
  exportVersion!: string;

  @IsOptional()
  @IsIn(['jsonl', 'json', 'csv'])
  format?: 'jsonl' | 'json' | 'csv';

  @IsOptional()
  @IsBoolean()
  explicitFineTuningConsent?: boolean;
}
