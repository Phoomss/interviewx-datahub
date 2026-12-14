"""Pydantic schemas for InterviewX LLM Answer Evaluation (/api/v1/interview/evaluate)."""

from __future__ import annotations

from typing import Any, Dict, List, Optional, Union

from pydantic import BaseModel, Field, field_validator, model_validator


class InterviewEvaluateRequest(BaseModel):
    """Payload received from NestJS to evaluate a candidate's interview answer."""

    question: str = Field(
        ...,
        min_length=1,
        description="Interview question presented to the candidate",
    )
    candidate_answer: str = Field(
        ...,
        min_length=1,
        description="Candidate's response text to evaluate",
    )
    rubric: Union[str, Dict[str, Any], List[Any]] = Field(
        ...,
        description="Scoring rubric (plain text, structured object, or list of criteria)",
    )
    language: str = Field(
        default="th",
        min_length=2,
        max_length=16,
        description="Preferred language for evaluation feedback (e.g. 'th', 'en')",
    )
    max_score: float = Field(
        default=10.0,
        gt=0,
        le=100.0,
        description="Maximum score scale for overall evaluation",
    )

    @field_validator("question", "candidate_answer")
    @classmethod
    def _reject_blank_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field must not be blank.")
        return cleaned

    @field_validator("rubric")
    @classmethod
    def _validate_non_empty_rubric(
        cls, value: Union[str, Dict[str, Any], List[Any]]
    ) -> Union[str, Dict[str, Any], List[Any]]:
        if isinstance(value, str):
            cleaned = value.strip()
            if not cleaned:
                raise ValueError("rubric string must not be blank.")
            return cleaned
        if not value:
            raise ValueError("rubric must not be empty.")
        return value


class CriterionScore(BaseModel):
    """Per-criterion score and evidence-based reasoning."""

    criterion: str = Field(..., min_length=1, description="Name of the rubric criterion")
    score: float = Field(..., ge=0.0, description="Awarded score for this criterion")
    max_score: float = Field(..., gt=0.0, description="Maximum possible score for this criterion")
    reasoning: str = Field(..., min_length=1, description="Evidence-based justification for the score")

    @model_validator(mode="after")
    def _check_score_within_max(self) -> "CriterionScore":
        if self.score > self.max_score:
            raise ValueError(
                f"criterion '{self.criterion}' score ({self.score}) exceeds max_score ({self.max_score})."
            )
        return self


class InterviewEvaluationResult(BaseModel):
    """Strictly validated structured JSON output returned by the LLM evaluator."""

    overall_score: float = Field(..., ge=0.0, description="Overall evaluation score")
    max_score: float = Field(default=10.0, gt=0.0, description="Maximum overall score")
    summary: str = Field(..., min_length=1, description="Concise overall evaluation summary")
    strengths: List[str] = Field(
        default_factory=list,
        description="Strengths observed directly in the candidate's answer",
    )
    weaknesses: List[str] = Field(
        default_factory=list,
        description="Gaps or weaknesses relative to the rubric",
    )
    criterion_scores: List[CriterionScore] = Field(
        default_factory=list,
        description="Score breakdown per rubric criterion",
    )
    follow_up_question: Optional[str] = Field(
        default=None,
        description="Suggested follow-up question to probe deeper",
    )

    @model_validator(mode="after")
    def _check_overall_score_within_max(self) -> "InterviewEvaluationResult":
        if self.overall_score > self.max_score:
            raise ValueError(
                f"overall_score ({self.overall_score}) exceeds max_score ({self.max_score})."
            )
        return self


class LlmEvaluationMetadata(BaseModel):
    """Provenance and runtime metrics for an LLM evaluation invocation."""

    provider: str
    model_name: str
    latency_ms: float
    prompt_tokens: int = 0
    completion_tokens: int = 0
    total_tokens: int = 0


class InterviewEvaluateResponse(BaseModel):
    """Standard response returned by POST /api/v1/interview/evaluate."""

    success: bool = True
    evaluation: InterviewEvaluationResult
    metadata: LlmEvaluationMetadata
