"""Pydantic v2 Schemas for InterviewX Specialized Datasets (DS01–DS06)."""

from __future__ import annotations

from enum import Enum
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field, model_validator


class CareerStage(str, Enum):
    INTERNSHIP = "INTERNSHIP"
    ENTRY_LEVEL = "ENTRY_LEVEL"
    FRESH_GRAD = "FRESH_GRAD"


class KnowledgeScopeType(str, Enum):
    SHARED_CORE = "SHARED_CORE"
    ROLE_SPECIFIC = "ROLE_SPECIFIC"


class QuestionType(str, Enum):
    BEHAVIORAL = "BEHAVIORAL"
    SITUATIONAL = "SITUATIONAL"
    FUNDAMENTAL_TECHNICAL = "FUNDAMENTAL_TECHNICAL"
    ROLE_SPECIFIC_TECHNICAL = "ROLE_SPECIFIC_TECHNICAL"
    PROBLEM_SOLVING = "PROBLEM_SOLVING"


class DifficultyLevel(str, Enum):
    BASIC = "BASIC"
    INTERMEDIATE = "INTERMEDIATE"
    CHALLENGING = "CHALLENGING"


class CoreRubricDimension(str, Enum):
    RELEVANCE_ACCURACY = "Relevance_Accuracy"
    STRUCTURE = "Structure"
    LOGIC = "Logic"
    COMPETENCY_COMPLETENESS = "Completeness"


class SourceRef(BaseModel):
    source_id: str = Field(..., min_length=2)
    uri: Optional[str] = None
    sha256: Optional[str] = None
    license_track: str = "TRACK_A_COMMERCIAL"


class DS01RoleCompetency(BaseModel):
    role_id: str = Field(..., min_length=2)
    role_name: str = Field(..., min_length=2)
    career_stage: CareerStage
    job_description: str = Field(..., min_length=10)
    competency_id: str = Field(..., min_length=2)
    knowledge_scope: KnowledgeScopeType = KnowledgeScopeType.ROLE_SPECIFIC
    required_skills: List[str] = Field(..., min_length=1)
    skill_level: str = "FOUNDATIONAL"
    source_refs: List[SourceRef] = Field(default_factory=list)
    review_status: str = "PENDING_REVIEW"
    version: str = "0.1.0"


class DS02TechnicalKnowledge(BaseModel):
    knowledge_id: str = Field(..., min_length=2)
    topic_domain: str = Field(..., min_length=2)
    scope_type: KnowledgeScopeType
    applicable_roles: List[str] = Field(..., min_length=1)
    competency_id: str = Field(..., min_length=2)
    locale: Literal["th", "en"] = "en"
    summary: str = Field(..., min_length=10)
    key_concepts: List[str] = Field(..., min_length=1)
    misconceptions: List[str] = Field(default_factory=list)
    source_refs: List[SourceRef] = Field(default_factory=list)
    license_track: str = "TRACK_A_COMMERCIAL"
    review_status: str = "PENDING_REVIEW"
    version: str = "0.1.0"


class DS03InterviewQuestion(BaseModel):
    question_id: str = Field(..., min_length=2)
    role_id: str = Field(..., min_length=2)
    career_stage: CareerStage
    question_type: QuestionType
    competency_id: str = Field(..., min_length=2)
    knowledge_refs: List[str] = Field(default_factory=list)
    difficulty: DifficultyLevel = DifficultyLevel.BASIC
    locale: Literal["th", "en"] = "en"
    question_text: str = Field(..., min_length=10)
    expected_concepts: List[str] = Field(..., min_length=1)
    follow_up_questions: List[str] = Field(default_factory=list)
    rubric_id: str = "RUBRIC-SW-ENTRY-V1"
    source_refs: List[SourceRef] = Field(default_factory=list)
    review_status: str = "PENDING_REVIEW"
    version: str = "0.1.0"


class DS04RubricAnchor(BaseModel):
    rubric_id: str = Field(..., min_length=2)
    rubric_version: str = "1.0.0"
    evaluation_dimension: CoreRubricDimension
    dimension_description: str = Field(..., min_length=5)
    scoring_scale: Literal["0-100"] = "0-100"
    score_anchors: Dict[str, str] = Field(..., min_length=4)
    evidence_criteria: List[str] = Field(..., min_length=1)
    examples: List[str] = Field(default_factory=list)
    approval_status: str = "PENDING_REVIEW"


class StarComponents(BaseModel):
    situation: str = Field(..., min_length=5)
    task: str = Field(..., min_length=5)
    action: str = Field(..., min_length=5)
    result: str = Field(..., min_length=5)


class DS05ReferenceAnswer(BaseModel):
    reference_id: str = Field(..., min_length=2)
    question_id: str = Field(..., min_length=2)
    locale: Literal["th", "en"] = "en"
    reference_answer: str = Field(..., min_length=15)
    expected_concepts: List[str] = Field(..., min_length=1)
    key_points: List[str] = Field(..., min_length=1)
    answer_structure: Literal["STAR", "CONCEPT_EXPLANATION", "TRADEOFF_ANALYSIS"] = "CONCEPT_EXPLANATION"
    star_components: Optional[StarComponents] = None
    acceptable_alternatives: List[str] = Field(..., min_length=1)
    common_mistakes: List[str] = Field(default_factory=list)
    source_refs: List[SourceRef] = Field(default_factory=list)
    validation_status: str = "PENDING_REVIEW"
    version: str = "0.1.0"

    @model_validator(mode="after")
    def _validate_star(self) -> "DS05ReferenceAnswer":
        if self.answer_structure == "STAR" and self.star_components is None:
            raise ValueError("star_components is required when answer_structure is 'STAR'.")
        return self


class DS06EvaluationCase(BaseModel):
    evaluation_case_id: str = Field(..., min_length=2)
    question_id: str = Field(..., min_length=2)
    candidate_answer: str = Field(..., min_length=3)
    rubric_version: str = "1.0.0"
    human_score: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    human_dimension_scores: Optional[Dict[str, float]] = None
    expert_feedback: Optional[str] = None
    ai_score: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    ai_dimension_scores: Optional[Dict[str, float]] = None
    ai_feedback: Optional[str] = None
    error_category: Optional[str] = None
    is_gold_standard: bool = False
    lifecycle_status: str = "NORMALIZED"
    expert_reviewer_id: Optional[str] = None
    evaluation_version: str = "0.1.0"

    @model_validator(mode="after")
    def _guard_gold_standard(self) -> "DS06EvaluationCase":
        if self.is_gold_standard:
            if self.lifecycle_status not in ("APPROVED", "PUBLISHED") or not self.expert_reviewer_id:
                raise ValueError(
                    "DS06 record cannot be marked is_gold_standard=True without APPROVED/PUBLISHED status and expert_reviewer_id."
                )
        return self


class ValidateBundleRequest(BaseModel):
    role_competencies: List[DS01RoleCompetency] = Field(default_factory=list)
    technical_knowledge: List[DS02TechnicalKnowledge] = Field(default_factory=list)
    question_bank: List[DS03InterviewQuestion] = Field(default_factory=list)
    rubric_anchors: List[DS04RubricAnchor] = Field(default_factory=list)
    reference_answers: List[DS05ReferenceAnswer] = Field(default_factory=list)
    evaluation_cases: List[DS06EvaluationCase] = Field(default_factory=list)


class BundleDimensionCheck(BaseModel):
    dimension: str
    passed: bool
    detail: str


class ValidateBundleResponse(BaseModel):
    overall_valid: bool
    recommended_status: Literal["VALIDATED", "NEEDS_REVISION"]
    auto_approved: Literal[False] = False
    checks: List[BundleDimensionCheck]
    errors: List[str] = Field(default_factory=list)


class CalibrateNfr02Request(BaseModel):
    cases: List[DS06EvaluationCase]
    min_correlation: float = 0.70
    target_correlation: float = 0.75
    max_mae: float = 15.0


class CalibrateNfr02Response(BaseModel):
    status: Literal["EVALUATED", "INSUFFICIENT_DATA"]
    pair_count: int
    pearson_r: Optional[float] = None
    mae: Optional[float] = None
    passes_mvp_gate: bool = False
    passes_target_stretch: bool = False
    detail: str


class DraftInterviewItemRequest(BaseModel):
    target_family: Literal["DS03_QUESTION_BANK", "DS05_REFERENCE_ANSWER"]
    role_id: str = "frontend_developer"
    career_stage: CareerStage = CareerStage.INTERNSHIP
    question_type: QuestionType = QuestionType.FUNDAMENTAL_TECHNICAL
    competency_id: str = "COMP_WEB_FUNDAMENTALS"
    difficulty: DifficultyLevel = DifficultyLevel.BASIC
    locale: Literal["th", "en"] = "en"
    topic_summary: str = "HTTP GET vs POST and REST status codes"
    question_text: Optional[str] = None
    expected_concepts: List[str] = Field(default_factory=list)
    answer_structure: Literal["STAR", "CONCEPT_EXPLANATION", "TRADEOFF_ANALYSIS"] = "CONCEPT_EXPLANATION"


class DraftInterviewItemResponse(BaseModel):
    target_family: str
    review_status: Literal["PENDING_REVIEW"] = "PENDING_REVIEW"
    provider: str
    model_name: str
    prompt_version: str
    prompt_hash: str
    usage: Dict[str, Any]
    draft_payload: Dict[str, Any]
