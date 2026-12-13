"""Pydantic v2 Schemas for Stage 3 — Exact & Lexical Duplicate Detection + MinHash LSH."""

from __future__ import annotations

from enum import Enum
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field, model_validator


class SimilaritySignalType(str, Enum):
    EXACT_DUPLICATE = "EXACT_DUPLICATE"
    LEXICAL_SIMILARITY = "LEXICAL_SIMILARITY"
    REVIEW_REQUIRED = "REVIEW_REQUIRED"


class MinHashLshConfig(BaseModel):
    num_perm: int = Field(default=128, ge=32, le=512)
    bands: int = Field(default=16, ge=4, le=128)
    rows_per_band: int = Field(default=8, ge=2, le=32)
    seed: int = Field(default=20260301)

    @model_validator(mode="after")
    def validate_band_geometry(self) -> "MinHashLshConfig":
        if self.bands * self.rows_per_band != self.num_perm:
            raise ValueError(
                f"Invalid MinHash LSH geometry: bands ({self.bands}) * rows_per_band ({self.rows_per_band}) "
                f"must equal num_perm ({self.num_perm})."
            )
        return self


class SimilarityThresholds(BaseModel):
    lexical_similarity_threshold: float = Field(default=0.72, ge=0.1, le=1.0)
    review_required_threshold: float = Field(default=0.55, ge=0.05, le=1.0)
    min_canonical_chars: int = Field(default=8, ge=1, le=200)

    @model_validator(mode="after")
    def validate_threshold_order(self) -> "SimilarityThresholds":
        if self.review_required_threshold > self.lexical_similarity_threshold:
            raise ValueError(
                "review_required_threshold must be <= lexical_similarity_threshold"
            )
        return self


class SimilarityInputRecord(BaseModel):
    record_id: str = Field(..., min_length=1)
    text: str = Field(default="")
    language: Optional[str] = Field(default=None)
    record_type: Optional[str] = Field(default=None)
    domain_scope: Optional[str] = Field(default=None)
    competency: Optional[str] = Field(default=None)


class ExactFingerprintResult(BaseModel):
    record_id: str
    raw_text_sha256: str
    canonical_text_sha256: str
    canonical_char_length: int
    is_empty_or_malformed: bool
    malformed_reason: Optional[str] = None
    fingerprint_version: str


class DetectedSimilarityPair(BaseModel):
    record_a_id: str
    record_b_id: str
    signal_type: SimilaritySignalType
    comparison_method: str
    algorithm_version: str
    preprocessing_version: str
    fingerprint_version: str
    similarity_score: float = Field(..., ge=0.0, le=1.0)
    jaccard_score: float = Field(..., ge=0.0, le=1.0)
    tfidf_cosine_score: float = Field(..., ge=0.0, le=1.0)
    context_divergence_detected: bool = False
    shared_feature_samples: List[str] = Field(default_factory=list)
    explanation: str


class SkippedMalformedRecord(BaseModel):
    record_id: str
    reason_code: str


class CandidateBlockingStats(BaseModel):
    total_records: int
    valid_records: int
    skipped_empty_or_malformed: int
    naive_pairwise_comparisons: int
    lsh_candidate_pairs: int
    evaluated_pairs: int
    pruning_ratio_pct: float
    elapsed_ms: float
    lsh_config: MinHashLshConfig


class SimilarityDetectionRequest(BaseModel):
    records: List[SimilarityInputRecord] = Field(default_factory=list, max_length=5000)
    thresholds: SimilarityThresholds = Field(default_factory=SimilarityThresholds)
    lsh_config: MinHashLshConfig = Field(default_factory=MinHashLshConfig)
    include_fingerprints: bool = Field(default=False)
    compute_exact_lsh_recall: bool = Field(
        default=False,
        description="Optional brute-force recall verification for small evaluation sets (<= 300 records).",
    )


class RecallEvaluationMetrics(BaseModel):
    evaluated: bool
    ground_truth_lexical_pairs: int = 0
    lsh_recovered_pairs: int = 0
    recall: Optional[float] = None
    note: str = ""


class SimilarityDetectionResponse(BaseModel):
    algorithm_version: str
    preprocessing_version: str
    fingerprint_version: str
    exact_duplicate_count: int
    lexical_similarity_count: int
    review_required_count: int
    blocking_stats: CandidateBlockingStats
    recall_evaluation: Optional[RecallEvaluationMetrics] = None
    skipped_records: List[SkippedMalformedRecord] = Field(default_factory=list)
    fingerprints: List[ExactFingerprintResult] = Field(default_factory=list)
    pairs: List[DetectedSimilarityPair] = Field(default_factory=list)
    detected_at_utc: str
    metadata: Dict[str, Any] = Field(default_factory=dict)
