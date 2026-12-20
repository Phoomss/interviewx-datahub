import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
  ArrayMinSize,
  ArrayMaxSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export const STAGE4_PROVIDERS = ['ollama', 'gpu_worker', 'openai', 'gemini', 'mock'] as const;
export type Stage4Provider = (typeof STAGE4_PROVIDERS)[number];

export const STAGE4_MODEL_VARIANTS = ['base', 'fine_tuned', 'local', 'cloud'] as const;
export type Stage4ModelVariant = (typeof STAGE4_MODEL_VARIANTS)[number];

export const STAGE4_TASK_TYPES = [
  'interview_question_generation',
  'interview_answer_evaluation',
  'rubric_scoring',
  'explainable_feedback',
  'follow_up_question_generation',
  'job_relevance',
  'structured_output_generation',
] as const;
export type Stage4TaskType = (typeof STAGE4_TASK_TYPES)[number];

export class InferenceMessageDto {
  @IsIn(['system', 'user', 'assistant'])
  role!: 'system' | 'user' | 'assistant';

  @IsString()
  @MinLength(1)
  @MaxLength(16000)
  content!: string;
}

export class PlaygroundRunDto {
  @IsIn(STAGE4_PROVIDERS)
  provider: Stage4Provider = 'mock';

  @IsString()
  @MinLength(1)
  @MaxLength(256)
  modelId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  modelFamily?: string;

  @IsOptional()
  @IsIn(STAGE4_MODEL_VARIANTS)
  modelVariant?: Stage4ModelVariant;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  baseModelRef?: string;

  @IsOptional()
  @IsString()
  @MaxLength(512)
  fineTunedModelRef?: string;

  @IsOptional()
  @Matches(/^[a-f0-9]{40}$/)
  modelRevision?: string;

  @IsOptional()
  @Matches(/^[a-f0-9]{40}$/)
  tokenizerRevision?: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  promptTemplate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  systemPrompt?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(32)
  @ValidateNested({ each: true })
  @Type(() => InferenceMessageDto)
  messages!: InferenceMessageDto[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2)
  temperature?: number;

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  @Max(1)
  topP?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(200)
  topK?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(8192)
  maxTokens?: number;

  @IsOptional()
  @IsInt()
  @Min(128)
  @Max(131072)
  contextLength?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  seed?: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @IsString({ each: true })
  stopSequences?: string[];

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(300)
  timeoutSeconds?: number;

  @IsOptional()
  @IsBoolean()
  expectJson?: boolean;

  @IsOptional()
  @IsIn(STAGE4_TASK_TYPES)
  taskType?: Stage4TaskType;

  @IsOptional()
  @IsIn(['valid_json', 'invalid_json', 'timeout', 'error', 'plain_text'])
  mockBehavior?: 'valid_json' | 'invalid_json' | 'timeout' | 'error' | 'plain_text';

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5000)
  mockLatencyMs?: number;
}

export class SavePlaygroundExperimentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  experimentName!: string;

  @IsOptional()
  @IsIn(STAGE4_TASK_TYPES)
  taskType?: Stage4TaskType;

  @IsOptional()
  @IsObject()
  experimentProfile?: Record<string, any>;

  @IsObject()
  request!: Record<string, any>;

  @IsObject()
  result!: Record<string, any>;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}

export class OllamaCompatibilityDto {
  @IsOptional()
  @IsString()
  @MaxLength(128)
  modelVersionId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1024)
  artifactUri?: string;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  baseModel?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  artifactFiles?: string[];
}

export class ComparisonModelSlotDto {
  @IsIn(STAGE4_PROVIDERS)
  provider: Stage4Provider = 'mock';

  @IsString()
  @MinLength(1)
  @MaxLength(256)
  modelId!: string;

  @IsOptional()
  @IsIn(STAGE4_MODEL_VARIANTS)
  modelVariant?: Stage4ModelVariant;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  label?: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  modelVersionId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  trainingJobId?: string;

  @IsOptional()
  @Matches(/^[a-f0-9]{40}$/)
  modelRevision?: string;

  @IsOptional()
  @Matches(/^[a-f0-9]{40}$/)
  tokenizerRevision?: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  promptTemplate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  quantization?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2)
  temperature?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(8192)
  maxTokens?: number;

  @IsOptional()
  @IsBoolean()
  expectJson?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  systemPrompt?: string;

  @IsOptional()
  @IsIn(['valid_json', 'invalid_json', 'timeout', 'error', 'plain_text'])
  mockBehavior?: 'valid_json' | 'invalid_json' | 'timeout' | 'error' | 'plain_text';
}

export class CompareModelsStage4Dto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  comparisonName!: string;

  @IsOptional()
  @IsIn(['base_vs_finetuned', 'model_a_vs_b', 'multi_model', 'config_ab', 'prompt_ab'])
  comparisonMode?: string;

  @IsOptional()
  @IsIn(STAGE4_TASK_TYPES)
  taskType?: Stage4TaskType;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  rubricVersion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  systemPrompt?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(16000)
  prompt!: string;

  @IsOptional()
  @IsString()
  @MaxLength(16000)
  candidateAnswer?: string;

  @IsOptional()
  @IsBoolean()
  expectJson?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2)
  temperature?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(8192)
  maxTokens?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  seed?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(300)
  timeoutSeconds?: number;

  @IsOptional()
  @IsObject()
  experimentProfile?: Record<string, any>;

  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(6)
  @ValidateNested({ each: true })
  @Type(() => ComparisonModelSlotDto)
  models!: ComparisonModelSlotDto[];
}

export class SingleEvalRecordDto {
  @IsOptional()
  @IsString()
  @MaxLength(128)
  recordId?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(8000)
  question!: string;

  @IsOptional()
  @IsString()
  @MaxLength(16000)
  candidateAnswer?: string;

  @IsOptional()
  @IsNumber()
  referenceScore?: number;
}

export class RunEvaluationDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  evaluationName!: string;

  @IsOptional()
  @Matches(/^[A-Za-z0-9._-]{8,128}$/)
  idempotencyKey?: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  datasetExportId?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => SingleEvalRecordDto)
  singleRecord?: SingleEvalRecordDto;

  @IsIn(STAGE4_TASK_TYPES)
  taskType: Stage4TaskType = 'interview_answer_evaluation';

  @IsOptional()
  @IsString()
  @MaxLength(128)
  rubricVersion?: string;

  @IsIn(STAGE4_PROVIDERS)
  provider: Stage4Provider = 'mock';

  @IsString()
  @MinLength(1)
  @MaxLength(256)
  modelId!: string;

  @IsOptional()
  @IsIn(STAGE4_MODEL_VARIANTS)
  modelVariant?: Stage4ModelVariant;

  @IsOptional()
  @Matches(/^[a-f0-9]{40}$/)
  modelRevision?: string;

  @IsOptional()
  @Matches(/^[a-f0-9]{40}$/)
  tokenizerRevision?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2)
  temperature?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(8192)
  maxTokens?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  seed?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(300)
  timeoutSeconds?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(200)
  maxRecords?: number;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  systemPrompt?: string;

  @IsOptional()
  @IsBoolean()
  expectJson?: boolean;

  @IsOptional()
  @IsIn(['EXPLORATORY_REGRESSION', 'UNTOUCHED_TEST', 'CONTROLLED_PILOT'])
  evidenceClassification?: 'EXPLORATORY_REGRESSION' | 'UNTOUCHED_TEST' | 'CONTROLLED_PILOT';

  @IsOptional()
  @IsObject()
  experimentProfile?: Record<string, any>;

  @IsOptional()
  @IsIn(['valid_json', 'invalid_json', 'timeout', 'error', 'plain_text'])
  mockBehavior?: 'valid_json' | 'invalid_json' | 'timeout' | 'error' | 'plain_text';
}

export class RunBenchmarkDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  benchmarkName!: string;

  @IsOptional()
  @Matches(/^[A-Za-z0-9._-]{8,128}$/)
  idempotencyKey?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  datasetExportId!: string;

  @IsIn(STAGE4_TASK_TYPES)
  taskType: Stage4TaskType = 'interview_answer_evaluation';

  @IsOptional()
  @IsString()
  @MaxLength(128)
  rubricVersion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  promptTemplateVersion?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2)
  temperature?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(8192)
  maxTokens?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  seed?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  repetitions?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2)
  warmupRuns?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(4)
  concurrency?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(300)
  timeoutSeconds?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  maxRecords?: number;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  systemPrompt?: string;

  @IsOptional()
  @IsBoolean()
  expectJson?: boolean;

  @IsOptional()
  @IsIn(['EXPLORATORY_REGRESSION', 'UNTOUCHED_TEST', 'CONTROLLED_PILOT'])
  evidenceClassification?: 'EXPLORATORY_REGRESSION' | 'UNTOUCHED_TEST' | 'CONTROLLED_PILOT';

  @IsOptional()
  @IsObject()
  experimentProfile?: Record<string, any>;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(6)
  @ValidateNested({ each: true })
  @Type(() => ComparisonModelSlotDto)
  models!: ComparisonModelSlotDto[];
}

export class CreateExpertReviewDto {
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  experimentId!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  recordId!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  modelSlot!: string;

  @IsOptional()
  @IsBoolean()
  blinded?: boolean;

  @IsString()
  @MinLength(1)
  @MaxLength(128)
  rubricVersion!: string;

  @IsObject()
  dimensionScores!: Record<string, number>;

  @IsNumber()
  @Min(0)
  @Max(100)
  overallScore!: number;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  comments?: string;
}

export class CompareExperimentsDto {
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(10)
  @IsString({ each: true })
  experimentIds!: string[];
}
