"""Pydantic v2 schemas for InterviewX DataHub Data Quality Improvement Milestone.

Stage 2 scope:
- Centralized language policy metadata & rules
- Text-level and structured record-level language consistency validation
- Batch validation for Authentic DataHub and Synthetic records
"""

from __future__ import annotations

from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class LanguageValidationOutcome(str, Enum):
    PASS = "PASS"
    WARNING = "WARNING"
    FAIL = "FAIL"
    NEEDS_HUMAN_REVIEW = "NEEDS_HUMAN_REVIEW"
    NOT_APPLICABLE = "NOT_APPLICABLE"


class SupportedTargetLanguage(str, Enum):
    TH = "th"
    EN = "en"
    MIXED = "mixed"


class SuspiciousLanguageSegment(BaseModel):
    text: str
    start_offset: int
    end_offset: int
    word_count: int
    reason: str
    severity: LanguageValidationOutcome


class LanguageMetrics(BaseModel):
    total_char_count: int
    thai_char_count: int
    latin_raw_char_count: int
    latin_unmasked_char_count: int
    other_script_char_count: int
    thai_proportion: float
    english_unmasked_proportion: float
    other_script_proportion: float
    unmasked_english_word_count: int
    max_contiguous_english_words: int
    technical_term_count: int
    unicode_normalized_differs: bool = False


class LanguageValidationRequest(BaseModel):
    text: str = Field(default="")
    target_language: SupportedTargetLanguage = SupportedTargetLanguage.TH
    field_name: Optional[str] = None
    record_id: Optional[str] = None
    extra_allowed_terms: List[str] = Field(default_factory=list)


class LanguageValidationResult(BaseModel):
    record_id: Optional[str] = None
    field_name: Optional[str] = None
    target_language: SupportedTargetLanguage
    detected_primary_language: str
    outcome: LanguageValidationOutcome
    reason_code: str
    explanation: str
    policy_version: str
    validator_version: str
    metrics: LanguageMetrics
    allowed_terms_found: List[str] = Field(default_factory=list)
    suspicious_segments: List[SuspiciousLanguageSegment] = Field(default_factory=list)
    validated_at_utc: str


class RecordLanguageValidationItem(BaseModel):
    record_id: str
    target_language: SupportedTargetLanguage = SupportedTargetLanguage.TH
    record_type: Optional[str] = None
    original_text: Optional[str] = None
    structured_payload: Optional[Dict[str, Any]] = None
    extra_allowed_terms: List[str] = Field(default_factory=list)


class RecordLanguageValidationResult(BaseModel):
    record_id: str
    record_type: Optional[str] = None
    target_language: SupportedTargetLanguage
    detected_primary_language: str
    outcome: LanguageValidationOutcome
    reason_code: str
    explanation: str
    policy_version: str
    validator_version: str
    thai_proportion: float
    english_unmasked_proportion: float
    allowed_terms_found: List[str] = Field(default_factory=list)
    suspicious_segments: List[SuspiciousLanguageSegment] = Field(default_factory=list)
    field_results: List[LanguageValidationResult] = Field(default_factory=list)
    failed_fields: List[str] = Field(default_factory=list)
    warning_fields: List[str] = Field(default_factory=list)
    validated_at_utc: str


class BatchLanguageValidationRequest(BaseModel):
    target_language: Optional[SupportedTargetLanguage] = None
    items: List[RecordLanguageValidationItem] = Field(..., min_length=1, max_length=1000)
    extra_allowed_terms: List[str] = Field(default_factory=list)


class BatchLanguageValidationSummary(BaseModel):
    total_records: int
    pass_count: int
    warning_count: int
    fail_count: int
    needs_human_review_count: int
    consistency_rate: float
    english_sentence_leakage_count: int
    mixed_language_count: int
    policy_version: str
    validator_version: str


class BatchLanguageValidationResponse(BaseModel):
    summary: BatchLanguageValidationSummary
    results: List[RecordLanguageValidationResult]
