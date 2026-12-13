"""Pydantic v2 Schemas for Stage 5 — 8-Dimension Dataset Diversity Analysis & Coverage Gap Detection."""

from __future__ import annotations

from enum import Enum
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class DiversityDimension(str, Enum):
    LANGUAGE_DIVERSITY = "LANGUAGE_DIVERSITY"
    JOB_INDUSTRY_DIVERSITY = "JOB_INDUSTRY_DIVERSITY"
    COMPETENCY_DIVERSITY = "COMPETENCY_DIVERSITY"
    QUESTION_INTENT_DIVERSITY = "QUESTION_INTENT_DIVERSITY"
    QUESTION_STRUCTURE_DIVERSITY = "QUESTION_STRUCTURE_DIVERSITY"
    DIFFICULTY_SENIORITY_DIVERSITY = "DIFFICULTY_SENIORITY_DIVERSITY"
    SOURCE_DIVERSITY = "SOURCE_DIVERSITY"
    SEMANTIC_DIVERSITY = "SEMANTIC_DIVERSITY"


class DiversityFindingType(str, Enum):
    OVERREPRESENTED_CATEGORY = "OVERREPRESENTED_CATEGORY"
    UNDERREPRESENTED_CATEGORY = "UNDERREPRESENTED_CATEGORY"
    MISSING_CATEGORY = "MISSING_CATEGORY"
    UNCLASSIFIED_RECORDS = "UNCLASSIFIED_RECORDS"
    SOURCE_CONCENTRATION = "SOURCE_CONCENTRATION"
    COMPETENCY_GAP = "COMPETENCY_GAP"
    INTENT_IMBALANCE = "INTENT_IMBALANCE"
    LANGUAGE_IMBALANCE = "LANGUAGE_IMBALANCE"
    SEMANTIC_CONCENTRATION = "SEMANTIC_CONCENTRATION"


class DiversityFindingSeverity(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class DiversityAssessmentStatus(str, Enum):
    VERIFIED = "VERIFIED"
    REVIEW_REQUIRED = "REVIEW_REQUIRED"
    UNCLASSIFIED = "UNCLASSIFIED"
    INSUFFICIENT_DATA = "INSUFFICIENT_DATA"
    PENDING_AUTHENTIC_DATA_VALIDATION = "PENDING_AUTHENTIC_DATA_VALIDATION"


class DiversityConfig(BaseModel):
    min_sample_size: int = Field(default=10, ge=2, le=500)
    overrepresentation_share_threshold: float = Field(default=0.60, ge=0.2, le=0.99)
    underrepresentation_share_threshold: float = Field(default=0.05, ge=0.001, le=0.30)
    source_concentration_threshold: float = Field(default=0.70, ge=0.3, le=0.99)
    missing_rate_warning_threshold: float = Field(default=0.20, ge=0.01, le=0.99)
    semantic_cluster_concentration_threshold: float = Field(default=0.30, ge=0.05, le=0.99)


class DiversityRecordInput(BaseModel):
    record_id: str = Field(..., min_length=1)
    source_id: str = Field(..., min_length=1)
    source_name: Optional[str] = None
    source_license: Optional[str] = None
    original_language: Optional[str] = None
    record_type: Optional[str] = None
    domain_scope: Optional[str] = None
    original_text: str = Field(default="")
    # Explicit source taxonomy fields (preserved verbatim; never fabricated)
    occupation_id: Optional[str] = None
    occupation_name: Optional[str] = None
    industry_id: Optional[str] = None
    industry_name: Optional[str] = None
    job_family: Optional[str] = None
    source_competency_ids: List[str] = Field(default_factory=list)
    derived_competency_ids: List[str] = Field(default_factory=list)
    explicit_difficulty: Optional[str] = None
    derived_difficulty: Optional[str] = None
    explicit_seniority: Optional[str] = None
    derived_seniority: Optional[str] = None
    # Stage 4 intent link (explicitly tracks whether human-verified)
    stage4_primary_intent: Optional[str] = None
    stage4_intent_verified: bool = False
    stage4_intent_uncertain: bool = False


class SimilarityPairInput(BaseModel):
    record_a_id: str
    record_b_id: str
    signal_type: str
    similarity_score: float = Field(..., ge=0.0, le=1.0)


class DiversityAnalysisRequest(BaseModel):
    track: str = Field(..., min_length=1)
    dataset_version_id: Optional[str] = None
    records: List[DiversityRecordInput] = Field(default_factory=list, max_length=10000)
    similarity_pairs: List[SimilarityPairInput] = Field(default_factory=list, max_length=20000)
    expected_competency_ids: List[str] = Field(default_factory=list)
    expected_languages: List[str] = Field(default_factory=lambda: ["th", "en"])
    config: DiversityConfig = Field(default_factory=DiversityConfig)


class DimensionMetricsResult(BaseModel):
    dimension: DiversityDimension
    status: DiversityAssessmentStatus
    total_records: int
    classified_records: int
    missing_or_unclassified_records: int
    missing_coverage_rate: float = Field(..., ge=0.0, le=1.0)
    unique_categories: int
    expected_categories: Optional[int] = None
    category_coverage_ratio: Optional[float] = None
    frequency_distribution: Dict[str, int] = Field(default_factory=dict)
    percentage_distribution: Dict[str, float] = Field(default_factory=dict)
    shannon_entropy: Optional[float] = None
    normalized_shannon_entropy: Optional[float] = None
    simpson_diversity_index: Optional[float] = None
    gini_concentration: Optional[float] = None
    top_1_concentration: Optional[float] = None
    top_3_concentration: Optional[float] = None
    sample_adequacy_note: str = ""
    details: Dict[str, Any] = Field(default_factory=dict)


class DiversityGapFinding(BaseModel):
    finding_code: str
    dimension: DiversityDimension
    finding_type: DiversityFindingType
    severity: DiversityFindingSeverity
    affected_record_count: int = Field(..., ge=0)
    relevant_taxonomy_ids: List[str] = Field(default_factory=list)
    evidence_references: Dict[str, Any] = Field(default_factory=dict)
    depends_on_unverified_stage4: bool = False
    recommendation_authentic_only: str
    algorithm_version: str


class DiversityAnalysisResponse(BaseModel):
    algorithm_version: str
    config_version: str
    track: str
    dataset_version_id: Optional[str] = None
    assessment_status: DiversityAssessmentStatus
    total_records_evaluated: int
    reproducibility_hash: str
    elapsed_ms: float
    assessed_at_utc: str
    dimensions: List[DimensionMetricsResult] = Field(default_factory=list)
    findings: List[DiversityGapFinding] = Field(default_factory=list)
    metadata: Dict[str, Any] = Field(default_factory=dict)
