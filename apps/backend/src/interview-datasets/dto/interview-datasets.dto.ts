import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import {
  AuthenticTrack,
  CoreRubricDimension,
  InterviewCareerStage,
  InterviewDifficulty,
  InterviewQuestionType,
  KnowledgeScopeType,
} from '@prisma/client';

export enum InterviewDatasetFamily {
  DS01_ROLE_COMPETENCY = 'DS01_ROLE_COMPETENCY',
  DS02_TECHNICAL_KNOWLEDGE = 'DS02_TECHNICAL_KNOWLEDGE',
  DS03_QUESTION_BANK = 'DS03_QUESTION_BANK',
  DS04_RUBRIC_ANCHOR = 'DS04_RUBRIC_ANCHOR',
  DS05_REFERENCE_ANSWER = 'DS05_REFERENCE_ANSWER',
  DS06_EVALUATION_CASE = 'DS06_EVALUATION_CASE',
}

export class CreateRoleCompetencyDto {
  @IsString()
  @MinLength(2)
  roleId!: string;

  @IsString()
  @MinLength(2)
  roleName!: string;

  @IsEnum(InterviewCareerStage)
  careerStage!: InterviewCareerStage;

  @IsString()
  @MinLength(10)
  jobDescription!: string;

  @IsString()
  @MinLength(2)
  competencyId!: string;

  @IsEnum(KnowledgeScopeType)
  @IsOptional()
  knowledgeScope?: KnowledgeScopeType;

  @IsArray()
  requiredSkills!: string[];

  @IsString()
  @IsOptional()
  skillLevel?: string;

  @IsArray()
  @IsOptional()
  sourceRefs?: Array<Record<string, unknown>>;

  @IsString()
  @IsOptional()
  version?: string;
}

export class CreateTechnicalKnowledgeDto {
  @IsString()
  @MinLength(2)
  knowledgeId!: string;

  @IsString()
  @MinLength(2)
  topicDomain!: string;

  @IsEnum(KnowledgeScopeType)
  scopeType!: KnowledgeScopeType;

  @IsArray()
  applicableRoles!: string[];

  @IsString()
  @MinLength(2)
  competencyId!: string;

  @IsString()
  @IsOptional()
  locale?: string;

  @IsString()
  @MinLength(10)
  summary!: string;

  @IsArray()
  keyConcepts!: string[];

  @IsArray()
  @IsOptional()
  misconceptions?: string[];

  @IsArray()
  @IsOptional()
  sourceRefs?: Array<Record<string, unknown>>;

  @IsEnum(AuthenticTrack)
  @IsOptional()
  licenseTrack?: AuthenticTrack;

  @IsString()
  @IsOptional()
  version?: string;
}

export class CreateInterviewQuestionDto {
  @IsString()
  @MinLength(2)
  questionId!: string;

  @IsString()
  @MinLength(2)
  roleId!: string;

  @IsEnum(InterviewCareerStage)
  careerStage!: InterviewCareerStage;

  @IsEnum(InterviewQuestionType)
  questionType!: InterviewQuestionType;

  @IsString()
  @MinLength(2)
  competencyId!: string;

  @IsArray()
  @IsOptional()
  knowledgeRefs?: string[];

  @IsEnum(InterviewDifficulty)
  @IsOptional()
  difficulty?: InterviewDifficulty;

  @IsString()
  @IsOptional()
  locale?: string;

  @IsString()
  @MinLength(10)
  questionText!: string;

  @IsArray()
  expectedConcepts!: string[];

  @IsArray()
  @IsOptional()
  followUpQuestions?: string[];

  @IsString()
  @IsOptional()
  rubricId?: string;

  @IsArray()
  @IsOptional()
  sourceRefs?: Array<Record<string, unknown>>;

  @IsString()
  @IsOptional()
  version?: string;
}

export class CreateRubricAnchorDto {
  @IsString()
  @MinLength(2)
  rubricId!: string;

  @IsString()
  @IsOptional()
  rubricVersion?: string;

  @IsEnum(CoreRubricDimension)
  evaluationDimension!: CoreRubricDimension;

  @IsString()
  @MinLength(5)
  dimensionDescription!: string;

  @IsObject()
  scoreAnchors!: Record<string, string>;

  @IsArray()
  evidenceCriteria!: string[];

  @IsArray()
  @IsOptional()
  examples?: string[];
}

export class CreateReferenceAnswerDto {
  @IsString()
  @MinLength(2)
  referenceId!: string;

  @IsString()
  @MinLength(2)
  questionId!: string;

  @IsString()
  @IsOptional()
  locale?: string;

  @IsString()
  @MinLength(10)
  referenceAnswer!: string;

  @IsArray()
  expectedConcepts!: string[];

  @IsArray()
  keyPoints!: string[];

  @IsString()
  @IsOptional()
  answerStructure?: string;

  @IsObject()
  @IsOptional()
  starComponents?: Record<string, string>;

  @IsArray()
  acceptableAlternatives!: string[];

  @IsArray()
  @IsOptional()
  commonMistakes?: string[];

  @IsArray()
  @IsOptional()
  sourceRefs?: Array<Record<string, unknown>>;

  @IsString()
  @IsOptional()
  version?: string;
}

export class CreateEvaluationCaseDto {
  @IsString()
  @MinLength(2)
  evaluationCaseId!: string;

  @IsString()
  @MinLength(2)
  questionId!: string;

  @IsString()
  @MinLength(3)
  candidateAnswer!: string;

  @IsString()
  @IsOptional()
  rubricVersion?: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  humanScore?: number;

  @IsObject()
  @IsOptional()
  humanDimensionScores?: Record<string, number>;

  @IsString()
  @IsOptional()
  expertFeedback?: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  aiScore?: number;

  @IsObject()
  @IsOptional()
  aiDimensionScores?: Record<string, number>;

  @IsString()
  @IsOptional()
  aiFeedback?: string;

  @IsString()
  @IsOptional()
  errorCategory?: string;

  @IsString()
  @IsOptional()
  evaluationVersion?: string;
}

export class SubmitExpertReviewDto {
  @IsEnum(['APPROVED', 'NEEDS_REVISION', 'REJECTED'] as const)
  decision!: 'APPROVED' | 'NEEDS_REVISION' | 'REJECTED';

  @IsString()
  @MinLength(5)
  reviewNotes!: string;

  @IsBoolean()
  @IsOptional()
  technicalAccuracyChecked?: boolean;

  @IsBoolean()
  @IsOptional()
  questionClarityChecked?: boolean;

  @IsBoolean()
  @IsOptional()
  competencyAlignmentChecked?: boolean;

  @IsBoolean()
  @IsOptional()
  expectedConceptsChecked?: boolean;

  @IsBoolean()
  @IsOptional()
  rubricDimensionsChecked?: boolean;

  @IsBoolean()
  @IsOptional()
  scoreAnchorsChecked?: boolean;

  @IsBoolean()
  @IsOptional()
  referenceAnswerChecked?: boolean;

  @IsBoolean()
  @IsOptional()
  markGoldStandard?: boolean;
}

export class ExportCoreBundleDto {
  @IsString()
  @MinLength(3)
  bundleVersion!: string;

  @IsString()
  @IsOptional()
  aiModelVersion?: string;

  @IsString()
  @IsOptional()
  promptVersion?: string;

  @IsString()
  @IsOptional()
  evaluationVersion?: string;
}

export class RollbackCoreBundleDto {
  @IsString()
  @MinLength(5)
  reason!: string;
}

export type DatasetFamilyParam = InterviewDatasetFamily;
