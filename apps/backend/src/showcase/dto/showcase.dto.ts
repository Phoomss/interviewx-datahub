import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ShowcaseFilterQueryDto {
  @IsOptional()
  @IsIn(['real', 'demo'])
  mode?: 'real' | 'demo';

  @IsOptional()
  @IsString()
  @MaxLength(128)
  profileId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  datasetVersion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  modelFamily?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  modelVariant?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  experimentType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  language?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  rankMetric?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;
}

export class SaveResearchFindingDto {
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(2000)
  objective!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(2000)
  methodology!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(4000)
  interpretation!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(2000)
  limitations!: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  experimentIds?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  evidenceReferences?: string[];
}

export class GenerateReportDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsIn(['real', 'demo'])
  mode?: 'real' | 'demo';

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  experimentIds?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  includeFindingIds?: string[];

  @IsOptional()
  @IsIn(['json', 'jsonl', 'csv', 'html'])
  format?: 'json' | 'jsonl' | 'csv' | 'html';
}
