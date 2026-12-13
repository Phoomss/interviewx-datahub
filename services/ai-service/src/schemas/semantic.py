"""Pydantic v2 Schemas for Stage 4 — Pluggable EmbeddingProvider, Semantic Similarity & Intent/Competency Analysis."""

from __future__ import annotations

from enum import Enum
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field, model_validator


class EmbeddingProviderName(str, Enum):
    GEMINI = "GEMINI"
    OPENAI = "OPENAI"


class NormalizationMethod(str, Enum):
    L2_UNIT_NORM = "L2_UNIT_NORM"
    NONE = "NONE"


class DistanceMetric(str, Enum):
    COSINE = "COSINE"


class SemanticSignalType(str, Enum):
    SEMANTIC_SIMILARITY = "SEMANTIC_SIMILARITY"
    REVIEW_REQUIRED = "REVIEW_REQUIRED"


class IntentCategory(str, Enum):
    BEHAVIORAL_PAST_EXPERIENCE = "BEHAVIORAL_PAST_EXPERIENCE"
    TECHNICAL_ARCHITECTURE = "TECHNICAL_ARCHITECTURE"
    SITUATIONAL_DILEMMA = "SITUATIONAL_DILEMMA"
    CONCEPTUAL_KNOWLEDGE = "CONCEPTUAL_KNOWLEDGE"
    PROCESS_EXECUTION = "PROCESS_EXECUTION"
    ETHICS_GOVERNANCE = "ETHICS_GOVERNANCE"
    UNCERTAIN_AMBIGUOUS = "UNCERTAIN_AMBIGUOUS"


class EmbeddingItemInput(BaseModel):
    record_id: str = Field(..., min_length=1)
    text: str = Field(default="")


class EmbeddingGenerateRequest(BaseModel):
    provider: EmbeddingProviderName
    model_name: Optional[str] = Field(default=None)
    model_version: Optional[str] = Field(default=None)
    normalization_method: NormalizationMethod = Field(default=NormalizationMethod.L2_UNIT_NORM)
    distance_metric: DistanceMetric = Field(default=DistanceMetric.COSINE)
    timeout_seconds: float = Field(default=15.0, ge=1.0, le=60.0)
    max_retries: int = Field(default=2, ge=0, le=5)
    items: List[EmbeddingItemInput] = Field(..., min_length=1, max_length=200)


class GeneratedEmbeddingItem(BaseModel):
    record_id: str
    input_content_hash: str
    embedding_dimension: int
    embedding_hash: str
    vector: List[float]
    pii_redactions_applied: int = 0
    is_empty_or_malformed: bool = False
    malformed_reason: Optional[str] = None


class EmbeddingGenerateResponse(BaseModel):
    provider: EmbeddingProviderName
    model_name: str
    model_version: str
    preprocessing_version: str
    normalization_method: NormalizationMethod
    distance_metric: DistanceMetric
    embedding_dimension: int
    total_requested: int
    total_generated: int
    skipped_empty_or_malformed: int
    total_pii_redactions: int
    estimated_cost_usd: float
    latency_ms: float
    generated_at_utc: str
    items: List[GeneratedEmbeddingItem]


class SemanticRecordVector(BaseModel):
    record_id: str = Field(..., min_length=1)
    vector: List[float] = Field(..., min_length=1)
    embedding_hash: Optional[str] = None
    cache_key: Optional[str] = None
    domain_scope: Optional[str] = None
    record_type: Optional[str] = None
    competency: Optional[str] = None
    intent_category: Optional[str] = None


class SemanticThresholds(BaseModel):
    semantic_similarity_threshold: float = Field(default=0.82, ge=0.1, le=1.0)
    review_required_threshold: float = Field(default=0.70, ge=0.05, le=1.0)

    @model_validator(mode="after")
    def validate_order(self) -> "SemanticThresholds":
        if self.review_required_threshold > self.semantic_similarity_threshold:
            raise ValueError("review_required_threshold must be <= semantic_similarity_threshold")
        return self


class SemanticSimilarityRequest(BaseModel):
    provider: str = Field(..., min_length=1)
    model_name: str = Field(..., min_length=1)
    model_version: str = Field(..., min_length=1)
    preprocessing_version: str = Field(..., min_length=1)
    normalization_method: NormalizationMethod = Field(default=NormalizationMethod.L2_UNIT_NORM)
    distance_metric: DistanceMetric = Field(default=DistanceMetric.COSINE)
    thresholds: SemanticThresholds = Field(default_factory=SemanticThresholds)
    records: List[SemanticRecordVector] = Field(default_factory=list, max_length=2000)


class DetectedSemanticPair(BaseModel):
    record_a_id: str
    record_b_id: str
    signal_type: SemanticSignalType
    comparison_method: str
    algorithm_version: str
    preprocessing_version: str
    provider: str
    model_name: str
    model_version: str
    distance_metric: DistanceMetric
    semantic_score: float = Field(..., ge=0.0, le=1.0)
    context_divergence_detected: bool = False
    intent_divergence_detected: bool = False
    cache_key_a: Optional[str] = None
    cache_key_b: Optional[str] = None
    explanation: str


class SemanticSimilarityResponse(BaseModel):
    algorithm_version: str
    preprocessing_version: str
    provider: str
    model_name: str
    model_version: str
    embedding_dimension: int
    distance_metric: DistanceMetric
    total_records: int
    evaluated_pairs: int
    semantic_similarity_count: int
    review_required_count: int
    elapsed_ms: float
    detected_at_utc: str
    pairs: List[DetectedSemanticPair] = Field(default_factory=list)


class TaxonomyCompetencyRef(BaseModel):
    competency_id: str = Field(..., min_length=1)
    name: str = Field(..., min_length=1)
    name_th: Optional[str] = None
    category: Optional[str] = None
    keywords: List[str] = Field(default_factory=list)


class IntentCompetencyRecordInput(BaseModel):
    record_id: str = Field(..., min_length=1)
    text: str = Field(default="")
    language: Optional[str] = None
    domain_scope: Optional[str] = None
    record_type: Optional[str] = None
    source_competency_ids: List[str] = Field(default_factory=list)


class MatchedCompetencyEvidence(BaseModel):
    competency_id: str
    competency_name: str
    match_confidence: float = Field(..., ge=0.0, le=1.0)
    matched_cues: List[str] = Field(default_factory=list)
    is_derived_mapping: bool = True


class RecordIntentCompetencyResult(BaseModel):
    record_id: str
    is_authentic_source: bool = False
    primary_intent: IntentCategory
    secondary_intents: List[IntentCategory] = Field(default_factory=list)
    intent_confidence: float = Field(..., ge=0.0, le=1.0)
    is_uncertain_or_ambiguous: bool = False
    intent_evidence_cues: List[str] = Field(default_factory=list)
    source_competency_ids: List[str] = Field(default_factory=list)
    matched_competencies: List[MatchedCompetencyEvidence] = Field(default_factory=list)
    is_empty_or_malformed: bool = False
    malformed_reason: Optional[str] = None
    explanation: str


class DetectedIntentPair(BaseModel):
    record_a_id: str
    record_b_id: str
    primary_intent_a: IntentCategory
    primary_intent_b: IntentCategory
    intent_similarity_score: float = Field(..., ge=0.0, le=1.0)
    competency_overlap_score: float = Field(..., ge=0.0, le=1.0)
    same_intent: bool
    same_competency: bool
    relationship_label: str
    explanation: str


class IntentCompetencyAnalysisRequest(BaseModel):
    records: List[IntentCompetencyRecordInput] = Field(default_factory=list, max_length=1000)
    taxonomy_competencies: List[TaxonomyCompetencyRef] = Field(default_factory=list, max_length=500)
    compute_pairwise_intent_similarity: bool = Field(default=True)
    min_intent_pair_score: float = Field(default=0.70, ge=0.1, le=1.0)


class IntentCompetencyAnalysisResponse(BaseModel):
    algorithm_version: str
    preprocessing_version: str
    total_records: int
    uncertain_or_ambiguous_count: int
    skipped_empty_or_malformed: int
    intent_distribution: Dict[str, int]
    elapsed_ms: float
    analyzed_at_utc: str
    records: List[RecordIntentCompetencyResult] = Field(default_factory=list)
    intent_pairs: List[DetectedIntentPair] = Field(default_factory=list)
    metadata: Dict[str, Any] = Field(default_factory=dict)
