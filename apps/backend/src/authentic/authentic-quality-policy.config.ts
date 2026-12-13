/**
 * Stage 6: Versioned Central Dataset Quality Policy Configuration.
 *
 * Every threshold is explicitly documented with its governance justification.
 * Automated policy evaluation NEVER auto-approves a dataset for production;
 * explicit human review is always required.
 */

export const QUALITY_POLICY_VERSION = 'qual-policy-1.0.0';

export interface QualityPolicyConfig {
  policyVersion: string;
  minAuthenticSampleSize: number;
  maxLanguageFailRate: number;
  maxExactDuplicatePairRatio: number;
  maxLexicalSimilarityPairRatio: number;
  maxSemanticSimilarityPairRatio: number;
  maxMissingMetadataRate: number;
  requireHumanReviewForUnverifiedStage4: boolean;
  allowAutoApprovalFromAlgorithmScores: false;
  justifications: Record<string, string>;
}

export const DEFAULT_QUALITY_POLICY: QualityPolicyConfig = {
  policyVersion: QUALITY_POLICY_VERSION,
  minAuthenticSampleSize: 10,
  maxLanguageFailRate: 0.05,
  maxExactDuplicatePairRatio: 0.02,
  maxLexicalSimilarityPairRatio: 0.15,
  maxSemanticSimilarityPairRatio: 0.15,
  maxMissingMetadataRate: 0.20,
  requireHumanReviewForUnverifiedStage4: true,
  allowAutoApprovalFromAlgorithmScores: false,
  justifications: {
    minAuthenticSampleSize:
      'Minimum 10 authentic records aligns with Stage 5 small-sample entropy/Gini guard so small datasets report INSUFFICIENT_DATA.',
    maxLanguageFailRate:
      'At most 5% unreviewed language consistency FAIL flags permitted before blocking release; prevents English leakage into Thai corpora.',
    maxExactDuplicatePairRatio:
      'At most 2% exact duplicate pairs relative to total records to protect training/evaluation hygiene without auto-deleting originals.',
    maxLexicalSimilarityPairRatio:
      'At most 15% lexical near-duplicate pairs before requiring human curation.',
    maxSemanticSimilarityPairRatio:
      'At most 15% semantic similarity pairs (when validated embedding evidence exists) before requiring human curation.',
    maxMissingMetadataRate:
      'At most 20% missing/unclassified language or source governance metadata.',
    requireHumanReviewForUnverifiedStage4:
      'Unverified Stage 4 derived intent/competency classifications can never be treated as verified ground truth.',
    allowAutoApprovalFromAlgorithmScores:
      'Mandatory human-in-the-loop governance: automated scores can only transition to REVIEW_REQUIRED, never APPROVED.',
  },
};

export type QualityDimensionStatus =
  | 'PASS'
  | 'REVIEW_REQUIRED'
  | 'FAIL'
  | 'INSUFFICIENT_DATA'
  | 'PENDING_AUTHENTIC_DATA_VALIDATION'
  | 'PENDING_SOURCE_GOVERNANCE'
  | 'NOT_EVALUATED';

export interface EvaluatedQualityDimension {
  dimension:
    | 'SOURCE_AND_LICENSE_GOVERNANCE'
    | 'AUTHENTIC_DATA_AVAILABILITY'
    | 'LANGUAGE_CONSISTENCY'
    | 'EXACT_AND_LEXICAL_DUPLICATION'
    | 'SEMANTIC_SIMILARITY'
    | 'INTENT_AND_COMPETENCY_CONFIDENCE'
    | 'DATASET_DIVERSITY'
    | 'MISSING_AND_UNCLASSIFIED_RECORDS'
    | 'AUTHENTIC_VS_DERIVED_SEPARATION';
  status: QualityDimensionStatus;
  metrics: Record<string, unknown>;
  upstreamEvidenceIds: string[];
  notes: string;
}

/**
 * Extended 12-Dimension Quality Policy for InterviewX Specialized Datasets (DS01–DS06).
 * Preserves `qual-policy-1.0.0` untouched while adding Technical Accuracy, Rubric Consistency,
 * Reference Answer Quality, Evaluation Dataset Quality, and Source Traceability gates.
 */
export const INTERVIEW_QUALITY_POLICY_VERSION = 'qual-policy-2.0.0';

export type InterviewQualityDimension =
  | 'SOURCE_VALIDITY'
  | 'SOURCE_TRACEABILITY'
  | 'DATA_COMPLETENESS'
  | 'TECHNICAL_ACCURACY'
  | 'QUESTION_QUALITY'
  | 'QUESTION_DUPLICATION'
  | 'COMPETENCY_ALIGNMENT'
  | 'RUBRIC_CONSISTENCY'
  | 'REFERENCE_ANSWER_QUALITY'
  | 'EVALUATION_DATASET_QUALITY'
  | 'VERSION_INTEGRITY'
  | 'LICENSE_USAGE_COMPLIANCE';

export interface InterviewQualityPolicyConfig {
  policyVersion: string;
  dimensions: readonly InterviewQualityDimension[];
  maxLanguageFailRate: number;
  maxExactDuplicatePairRatio: number;
  maxLexicalSimilarityPairRatio: number;
  maxSemanticSimilarityPairRatio: number;
  maxMissingOptionalMetadataRate: number;
  requireExpertReviewForPublish: true;
  allowAutoApprovalFromAlgorithmScores: false;
  nfr02MinPearsonR: number;
  nfr02TargetPearsonR: number;
  nfr02MaxMae: number;
}

export const DEFAULT_INTERVIEW_QUALITY_POLICY: InterviewQualityPolicyConfig = {
  policyVersion: INTERVIEW_QUALITY_POLICY_VERSION,
  dimensions: [
    'SOURCE_VALIDITY',
    'SOURCE_TRACEABILITY',
    'DATA_COMPLETENESS',
    'TECHNICAL_ACCURACY',
    'QUESTION_QUALITY',
    'QUESTION_DUPLICATION',
    'COMPETENCY_ALIGNMENT',
    'RUBRIC_CONSISTENCY',
    'REFERENCE_ANSWER_QUALITY',
    'EVALUATION_DATASET_QUALITY',
    'VERSION_INTEGRITY',
    'LICENSE_USAGE_COMPLIANCE',
  ],
  maxLanguageFailRate: 0.05,
  maxExactDuplicatePairRatio: 0.02,
  maxLexicalSimilarityPairRatio: 0.15,
  maxSemanticSimilarityPairRatio: 0.15,
  maxMissingOptionalMetadataRate: 0.2,
  requireExpertReviewForPublish: true,
  allowAutoApprovalFromAlgorithmScores: false,
  nfr02MinPearsonR: 0.7,
  nfr02TargetPearsonR: 0.75,
  nfr02MaxMae: 15,
};
