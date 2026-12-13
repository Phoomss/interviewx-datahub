"""Comprehensive Test Suite (Cases A–J) for Interview Question Diversity & Anti-Repetition Pipeline."""

from __future__ import annotations

from typing import Any, Dict, Sequence

from src.schemas.synthetic_universal import UniversalGenerateBatchRequest
from src.services.question_diversity_engine import (
    QuestionBlueprint,
    decompose_role_and_skills,
    evaluate_duplicate_signals,
    generate_diverse_question_batch,
)
from src.services.universal_generator import UniversalSyntheticGenerator


def _meta() -> Dict[str, Any]:
    return {
        "is_synthetic": True,
        "industry": "tech",
        "profession": "Full Stack Developer",
        "interview_category": "job_interview",
        "seniority_level": "Mid",
        "language": "en",
    }


def test_case_A_and_J_three_fullstack_questions_are_genuinely_distinct_and_preserve_count() -> None:
    """Case A & J: 3 questions for Full Stack Developer + Software Development are distinct and count == 3."""
    req = UniversalGenerateBatchRequest(
        dataset_type="interview_question",
        industry_key="tech",
        profession_key="fullstack_developer",
        profession_name="Full Stack Developer",
        interview_category="job_interview",
        seniority="Mid",
        skills=["Software Development"],
        language="en",
        difficulty="Mid",
        batch_size=3,
    )
    res = UniversalSyntheticGenerator.generate_batch_with_diagnostics(req)
    items = res["items"]
    metrics = res["quality_metrics"]

    assert res["requested_count"] == 3
    assert len(items) == 3
    assert metrics["generated_count"] == 3
    assert metrics["unique_count"] == 3
    assert metrics["exact_duplicate_rate"] == 0.0
    assert metrics["semantic_duplicate_rate"] == 0.0
    assert metrics["assessment_intent_diversity"] == 1.0

    # Verify genuinely different focuses & subskills (Frontend Architecture, Backend API, Database Transactions)
    focuses = [it["assessment_focus"] for it in items]
    subskills = [it["subskill_key"] for it in items]
    questions = [it["question"] for it in items]
    assert len(set(focuses)) == 3
    assert len(set(subskills)) == 3
    assert len(set(questions)) == 3


def test_case_B_different_wording_same_assessment_intent_is_detected() -> None:
    """Case B: Paraphrased question targeting the exact same assessment intent is detected."""
    existing = [
        {
            "question_id": "Q-1",
            "question": "How do you manage relational database transactions, ACID guarantees, and indexing during concurrent writes?",
            "intent_and_objective": "Evaluate relational schema modeling and ACID transaction management.",
            "assessment_focus": "Database Design & Transactions",
            "subskill_key": "database_transactions",
        }
    ]
    paraphrased_same_intent = {
        "question_id": "Q-2",
        "question": "Walk me through ensuring ACID rollback integrity and B-Tree index performance for concurrent relational database updates.",
        "intent_and_objective": "Assess ACID transaction consistency and relational indexing strategy.",
        "assessment_focus": "Database Transactions",
        "subskill_key": "database_transactions",
    }
    dup = evaluate_duplicate_signals(paraphrased_same_intent, existing)
    assert dup.classification in ("SAME_INTENT", "SEMANTIC_DUPLICATE", "NEAR_DUPLICATE")
    assert dup.matched_question_id == "Q-1"


def test_case_C_overlapping_competency_with_distinct_intent_is_not_rejected() -> None:
    """Case C: Overlapping broader competency (e.g. Backend Engineering) with distinct assessment intent stays UNIQUE."""
    existing = [
        {
            "question_id": "Q-API",
            "question": "How would you design REST API endpoint input validation, idempotency keys, and HTTP 4xx/5xx error contracts?",
            "intent_and_objective": "Evaluate REST contract design, validation, and error handling.",
            "assessment_focus": "Backend API Design",
            "subskill_key": "backend_api_design",
            "competencies_evaluated": ["Backend Engineering", "REST API Semantics"],
        }
    ]
    distinct_intent = {
        "question_id": "Q-DB",
        "question": "How do you diagnose slow SQL queries with EXPLAIN ANALYZE and guarantee ACID transactions under concurrent writes?",
        "intent_and_objective": "Evaluate relational modeling, indexing, and transaction management.",
        "assessment_focus": "Database Design & Transactions",
        "subskill_key": "database_transactions",
        "competencies_evaluated": ["Backend Engineering", "Relational Data Modeling"],
    }
    dup = evaluate_duplicate_signals(distinct_intent, existing)
    assert dup.classification == "UNIQUE"


def test_case_D_and_E_targeted_regeneration_fixes_duplicate_and_preserves_valid_questions() -> None:
    """Case D & E: Duplicate on slot 2 triggers targeted regeneration while preserving slot 1 untouched."""
    calls: list[str] = []

    def flaky_llm(
        base_item: Dict[str, Any],
        bp: QuestionBlueprint,
        covered: Sequence[Dict[str, Any]],
    ) -> Dict[str, Any]:
        calls.append(bp.subskill_key)
        # First time slot 2 is called (calls == 2), force an exact duplicate of slot 1!
        if len(calls) == 2 and len(covered) >= 1:
            dup_copy = dict(base_item)
            dup_copy["question"] = covered[0]["question"]
            dup_copy["intent_and_objective"] = covered[0]["intent_and_objective"]
            dup_copy["assessment_focus"] = covered[0]["assessment_focus"]
            dup_copy["subskill_key"] = covered[0]["subskill_key"]
            return dup_copy
        return base_item

    res = generate_diverse_question_batch(
        profession_name="Full Stack Developer",
        skills=["Software Development"],
        requested_count=3,
        metadata_factory=_meta,
        llm_enhancer_fn=flaky_llm,
    )

    assert res.generated_count == 3
    assert res.metrics.regeneration_attempts >= 1
    assert res.metrics.successful_regenerations >= 1
    assert res.metrics.successful_regeneration_rate == 1.0
    # Slot 1 was preserved untouched (frontend_architecture)
    assert res.items[0]["subskill_key"] == "frontend_architecture"
    # All 3 final questions are distinct
    assert len({it["subskill_key"] for it in res.items}) == 3


def test_case_F_explicit_quality_warning_when_diversity_cannot_be_achieved() -> None:
    """Case F: Returns explicit quality warning when requested count exceeds available distinct subskills."""
    res = generate_diverse_question_batch(
        profession_name="Full Stack Developer",
        skills=["Software Development"],
        requested_count=15,  # exceeds available distinct subskills (10)
        metadata_factory=_meta,
    )
    assert len(res.warnings) > 0
    assert res.generated_count < 15
    assert any("only" in w.lower() or "exhausted" in w.lower() for w in res.warnings)
    # Valid generated items are still all distinct (never silently padded with duplicates)
    assert len({it["subskill_key"] for it in res.items}) == res.generated_count


def test_case_G_context_aware_decomposition_and_role_relevance() -> None:
    """Case G: Decomposition adapts to job role and skill instead of using a single fixed mapping."""
    fs_keys = [s.subskill_key for s in decompose_role_and_skills("Full Stack Developer", ["Software Development"])]
    qa_keys = [s.subskill_key for s in decompose_role_and_skills("QA / Software Tester", ["Software Testing"])]
    data_keys = [s.subskill_key for s in decompose_role_and_skills("Data Analyst", ["SQL Analytics"])]

    assert fs_keys[0] == "frontend_architecture"
    assert qa_keys[0] == "qa_test_design"
    assert data_keys[0] == "data_modeling_analytics"
    assert fs_keys[:3] != qa_keys[:3]


def test_case_H_expected_signals_and_rubrics_are_question_specific_and_non_star() -> None:
    """Case H: Each question has its own expected_signals, rubric, and framework (STAR not mandatory)."""
    res = generate_diverse_question_batch(
        profession_name="Full Stack Developer",
        skills=["Software Development"],
        requested_count=4,
        metadata_factory=_meta,
    )
    assert res.generated_count == 4

    # Expected signals and rubric criteria differ per question
    signals_0 = [s["indicator"] for s in res.items[0]["expected_signals"]]
    signals_1 = [s["indicator"] for s in res.items[1]["expected_signals"]]
    signals_2 = [s["indicator"] for s in res.items[2]["expected_signals"]]
    assert signals_0 != signals_1
    assert signals_1 != signals_2

    criteria_0 = [c["name"] for c in res.items[0]["applicable_rubric"]["criteria"]]
    criteria_1 = [c["name"] for c in res.items[1]["applicable_rubric"]["criteria"]]
    assert criteria_0 != criteria_1

    # Technical/Case questions do NOT force STAR
    assert res.items[0]["applicable_evaluation_framework"] == "TECHNICAL"
    assert res.items[0]["applicable_rubric"]["star_mandatory"] is False
    assert res.items[3]["applicable_evaluation_framework"] == "CASE_BASED"


def test_case_I_thai_and_english_question_sets_both_distinct_and_clean() -> None:
    """Case I: Both Thai (th) and English (en) batches generate 3 distinct role-relevant questions."""
    for lang in ("th", "en"):
        req = UniversalGenerateBatchRequest(
            dataset_type="interview_question",
            industry_key="tech",
            profession_key="fullstack_developer",
            profession_name="Full Stack Developer",
            interview_category="job_interview",
            seniority="Mid",
            skills=["Software Development"],
            language=lang,
            difficulty="Mid",
            batch_size=3,
        )
        res = UniversalSyntheticGenerator.generate_batch_with_diagnostics(req)
        items = res["items"]
        assert len(items) == 3
        assert len({it["assessment_focus"] for it in items}) == 3
        assert len({it["question"] for it in items}) == 3
        if lang == "th":
            # Thai questions contain Thai script
            assert all(any("\u0e00" <= ch <= "\u0e7f" for ch in it["question"]) for it in items)
