import { IsString, IsNotEmpty, IsOptional, IsEnum, IsObject, IsNumber, IsBoolean, IsArray, IsIn, Matches, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ACCEPTED_BASE_MODEL_IDS, DEFAULT_BASE_MODEL } from '../supported-models';

export class BaseModelDto {
  @ApiPropertyOptional({ enum: ACCEPTED_BASE_MODEL_IDS, default: DEFAULT_BASE_MODEL })
  @IsString()
  @IsIn(ACCEPTED_BASE_MODEL_IDS)
  base_model?: string = DEFAULT_BASE_MODEL;

  @ApiPropertyOptional({ description: 'Legacy alias for base_model; takes precedence when provided', enum: ACCEPTED_BASE_MODEL_IDS })
  @IsOptional()
  @IsIn(ACCEPTED_BASE_MODEL_IDS)
  baseModel?: string;
}

export class CreateTrainingJobDto extends BaseModelDto {
  @ApiPropertyOptional({ description: 'Reuse this key when retrying the same submission; scoped to the authenticated user' })
  @IsOptional()
  @Matches(/^[A-Za-z0-9._-]{8,128}$/)
  idempotencyKey?: string;

  @ApiPropertyOptional({ description: 'Configurable Single Job profile, snapshotted for this run' })
  @IsOptional()
  @IsObject()
  experimentProfile?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Pinned model commit SHA; null until verified before GPU execution' })
  @IsOptional()
  @Matches(/^[a-f0-9]{40}$/)
  model_revision?: string;

  @ApiPropertyOptional({ description: 'Pinned tokenizer commit SHA' })
  @IsOptional()
  @Matches(/^[a-f0-9]{40}$/)
  tokenizer_revision?: string;

  @ApiProperty({ description: 'Training Job Name', example: 'Fine-Tuning Typhoon 2 for Technical Interviews' })
  @IsString()
  @IsNotEmpty()
  jobName: string;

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
  @ApiPropertyOptional({ description: 'Durable package manifest in dataset-exports' })
  @IsOptional()
  @Matches(/^s3:\/\/dataset-exports\/.+\/artifact-manifest\.json$/)
  artifactManifestUri?: string;

  @ApiPropertyOptional({ description: 'SHA-256 of the durable artifact manifest bytes' })
  @IsOptional()
  @Matches(/^[a-f0-9]{64}$/)
  artifactManifestSha256?: string;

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
  @ApiPropertyOptional({ description: 'Must match the registered adapter base model; defaults to its stored base model', enum: ACCEPTED_BASE_MODEL_IDS })
  @IsOptional()
  @IsIn(ACCEPTED_BASE_MODEL_IDS)
  base_model?: string;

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
  @ApiPropertyOptional({ description: 'Must match the registered adapter base model', enum: ACCEPTED_BASE_MODEL_IDS })
  @IsOptional()
  @IsIn(ACCEPTED_BASE_MODEL_IDS)
  base_model?: string;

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

export class RagPlaygroundDto {
  @ApiProperty({
    enum: ['question_generation', 'answer_evaluation', 'feedback_coaching', 'rag_qa'],
    default: 'answer_evaluation',
  })
  @IsEnum(['question_generation', 'answer_evaluation', 'feedback_coaching', 'rag_qa'])
  mode: 'question_generation' | 'answer_evaluation' | 'feedback_coaching' | 'rag_qa';

  @ApiPropertyOptional({ enum: ['auto', 'openai', 'gemini'], default: 'auto' })
  @IsOptional()
  @IsEnum(['auto', 'openai', 'gemini'])
  provider?: 'auto' | 'openai' | 'gemini';

  @ApiPropertyOptional({ description: 'Optional specific model ID (e.g. gpt-4o-mini, models/gemini-2.5-flash)' })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiPropertyOptional({ description: 'Target Job Role', default: 'Backend Developer' })
  @IsOptional()
  @IsString()
  jobRole?: string;

  @ApiProperty({ description: 'Question, candidate answer, or knowledge query to run with RAG + Rubric grounding' })
  @IsString()
  @IsNotEmpty()
  userPrompt: string;

  @ApiPropertyOptional({ description: 'Optional Flexible Rubric ID to bind to evaluation' })
  @IsOptional()
  @IsString()
  rubricId?: string;

  @ApiPropertyOptional({ description: 'Optional DatasetExport ID to ground strictly on an exported MinIO snapshot (.json/.jsonl)' })
  @IsOptional()
  @IsString()
  datasetExportId?: string;

  @ApiPropertyOptional({ description: 'Number of top DataHub sources to retrieve (1-12)', default: 5 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(12)
  topK?: number;
}
