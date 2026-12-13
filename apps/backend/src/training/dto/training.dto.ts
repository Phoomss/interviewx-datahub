import { IsString, IsNotEmpty, IsOptional, IsEnum, IsObject, IsNumber, IsBoolean, IsArray, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTrainingJobDto {
  @ApiProperty({ description: 'Training Job Name', example: 'Fine-Tuning Qwen2.5 for Technical Interviews' })
  @IsString()
  @IsNotEmpty()
  jobName: string;

  @ApiProperty({ description: 'Base Foundation Model', example: 'Qwen/Qwen2.5-7B-Instruct' })
  @IsString()
  @IsNotEmpty()
  baseModel: string;

  @ApiPropertyOptional({ enum: ['QLORA', 'LORA', 'FULL'], default: 'QLORA' })
  @IsOptional()
  @IsEnum(['QLORA', 'LORA', 'FULL'])
  method?: 'QLORA' | 'LORA' | 'FULL';

  @ApiPropertyOptional({
    enum: ['DRY_RUN', 'REAL_TRAINING'],
    default: 'DRY_RUN',
    description: 'DRY_RUN validates PEFT config only; REAL_TRAINING requires real dataset + GPU worker or OpenAI fine-tune provider',
  })
  @IsOptional()
  @IsEnum(['DRY_RUN', 'REAL_TRAINING'])
  executionMode?: 'DRY_RUN' | 'REAL_TRAINING';

  @ApiPropertyOptional({ description: 'Linked Dataset Export ID' })
  @IsOptional()
  @IsString()
  datasetExportId?: string;

  @ApiPropertyOptional({ description: 'PEFT and Hyperparameters Config' })
  @IsOptional()
  @IsObject()
  hyperparameters?: Record<string, any>;
}

export class RegisterModelVersionDto {
  @ApiProperty({ description: 'Model Name Identifier', example: 'interviewx-tech-interviewer' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Semantic Version', example: 'v1.0.0' })
  @IsString()
  @IsNotEmpty()
  version: string;

  @ApiPropertyOptional({ description: 'Training Job ID' })
  @IsOptional()
  @IsString()
  trainingJobId?: string;

  @ApiProperty({ description: 'Base Foundation Model' })
  @IsString()
  @IsNotEmpty()
  baseModel: string;

  @ApiProperty({ description: 'MinIO/S3 URI to Adapter Weights or Merged Model' })
  @IsString()
  @IsNotEmpty()
  artifactUri: string;

  @ApiPropertyOptional({ description: 'Benchmark Quality Score (0.0 - 1.0)', example: 0.91 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  benchmarkScore?: number;

  @ApiPropertyOptional({ description: 'Zero PII Verified (must be explicitly true to pass production gate)', default: false })
  @IsOptional()
  @IsBoolean()
  piiScanPassed?: boolean;
}

export class PromoteModelDto {
  @ApiProperty({ enum: ['CANDIDATE', 'STAGING', 'PRODUCTION', 'ARCHIVED'], example: 'PRODUCTION' })
  @IsEnum(['CANDIDATE', 'STAGING', 'PRODUCTION', 'ARCHIVED'])
  targetStatus: 'CANDIDATE' | 'STAGING' | 'PRODUCTION' | 'ARCHIVED';

  @ApiPropertyOptional({ description: 'Inference Serving Endpoint URL' })
  @IsOptional()
  @IsString()
  deploymentEndpoint?: string;
}

export class CompareModelDto {
  @ApiProperty({ description: 'Interview test prompt to compare Base Model vs Fine-Tuned Model' })
  @IsString()
  @IsNotEmpty()
  prompt: string;

  @ApiPropertyOptional({ description: 'Optional system prompt override' })
  @IsOptional()
  @IsString()
  systemPrompt?: string;

  @ApiPropertyOptional({ description: 'Sampling temperature (0.0 - 1.5)', default: 0.2 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1.5)
  temperature?: number;
}

export class BenchmarkModelDto {
  @ApiPropertyOptional({ description: 'Optional custom test prompts', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  testPrompts?: string[];

  @ApiPropertyOptional({ description: 'Require valid JSON output on every benchmark prompt', default: false })
  @IsOptional()
  @IsBoolean()
  requireJson?: boolean;
}
