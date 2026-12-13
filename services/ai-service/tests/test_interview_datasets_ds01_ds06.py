"""Tests for DS01–DS06 Schemas, 12-Dimension Bundle Validator, NFR02 Calibration & Software/IT Banks."""

from __future__ import annotations

import pytest
from pydantic import ValidationError

from src.schemas.interview_datasets import (
    CalibrateNfr02Request,
    CoreRubricDimension,
    DS01RoleCompetency,
    DS03InterviewQuestion,
    DS04RubricAnchor,
    DS05ReferenceAnswer,
    DS06EvaluationCase,
    SourceRef,
    ValidateBundleRequest,
)
from src.services.data_banks.interview_banks import get_dynamic_question
from src.services.interview_dataset_validator import (
    compute_nfr02_calibration,
    validate_interview_bundle,
)


def test_ds06_gold_standard_requires_expert_approval() -> None:
    with pytest.raises(ValidationError):
        DS06EvaluationCase(
            evaluation_case_id="EV-1",
            question_id="Q-1",
            candidate_answer="Sample answer",
            is_gold_standard=True,
            lifecycle_status="NORMALIZED",
            expert_reviewer_id=None,
        )


def test_ds05_star_requires_components_and_alternatives() -> None:
    with pytest.raises(ValidationError):
        DS05ReferenceAnswer(
            reference_id="REF-1",
            question_id="Q-1",
            reference_answer="I resolved a production bug.",
            expected_concepts=["Debugging"],
            key_points=["Root cause"],
            answer_structure="STAR",
            star_components=None,
            acceptable_alternatives=["Alternative approach"],
        )


def test_bundle_validator_blocks_missing_core_rubric_dimension() -> None:
    req = ValidateBundleRequest(
        role_competencies=[
            DS01RoleCompetency(
                role_id="backend_developer",
                role_name="Backend Developer",
                career_stage="INTERNSHIP",
                job_description="Builds REST APIs and SQL schemas.",
                competency_id="COMP_API",
                required_skills=["REST", "SQL"],
                source_refs=[SourceRef(source_id="SRC-A-ESCO")],
            )
        ],
        question_bank=[
            DS03InterviewQuestion(
                question_id="Q-1",
                role_id="backend_developer",
                career_stage="INTERNSHIP",
                question_type="FUNDAMENTAL_TECHNICAL",
                competency_id="COMP_API",
                question_text="Explain the difference between HTTP GET and POST.",
                expected_concepts=["Idempotency", "Payload"],
                source_refs=[SourceRef(source_id="RFC-9110")],
            )
        ],
        rubric_anchors=[
            DS04RubricAnchor(
                rubric_id="RUBRIC-1",
                evaluation_dimension=CoreRubricDimension.RELEVANCE_ACCURACY,
                dimension_description="Accuracy",
                score_anchors={"0-25": "a", "26-50": "b", "51-75": "c", "76-100": "d"},
                evidence_criteria=["quote"],
            )
        ],
    )
    res = validate_interview_bundle(req)
    assert res.overall_valid is False
    assert res.auto_approved is False
    assert res.recommended_status == "NEEDS_REVISION"


def test_nfr02_calibration_computes_pearson_and_mae() -> None:
    cases = [
        DS06EvaluationCase(
            evaluation_case_id=f"EV-{i}",
            question_id="Q-1",
            candidate_answer=f"Answer {i}",
            human_score=float(50 + i * 10),
            ai_score=float(52 + i * 10),
        )
        for i in range(5)
    ]
    res = compute_nfr02_calibration(CalibrateNfr02Request(cases=cases))
    assert res.status == "EVALUATED"
    assert res.pearson_r is not None and res.pearson_r >= 0.99
    assert res.mae == 2.0
    assert res.passes_mvp_gate is True
    assert res.passes_target_stretch is True


def test_software_it_banks_routed_for_frontend_and_backend() -> None:
    fe = get_dynamic_question("job", "Frontend Developer", "tech", "career_intern", "en")
    be = get_dynamic_question("job", "Backend Developer", "tech", "career_intern", "th")
    assert fe["matched_role_key"] == "frontend"
    assert be["matched_role_key"] == "backend"
    assert be["review_status"] == "PENDING_REVIEW"
