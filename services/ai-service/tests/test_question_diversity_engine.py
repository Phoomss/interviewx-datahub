"""Comprehensive Automated Test Suite (Tests A–L) for Question & Answer Diversity,
5-Level Semantic Duplicate Detection, Narrow Skills, Targeted Regeneration & API Mapping.
"""

from __future__ import annotations

from typing import Any, Dict, Sequence

from fastapi.testclient import TestClient

from src.config import settings
from src.main import app
from src.schemas.synthetic_universal import UniversalGenerateBatchRequest
from src.services.question_diversity_engine import (
    QuestionBlueprint,
    evaluate_duplicate_signals,
    generate_diverse_answer_batch,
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


def test_A_exact_duplicate_detected_and_regenerated() -> None:
    """Test A: Exact duplicate output triggers targeted regeneration."""
    calls = 0

    def duplicate_once(base_item: Dict[str, Any], bp: QuestionBlueprint, covered: Sequence[Dict[str, Any]]) -> Dict[str, Any]:
        nonlocal calls
        calls += 1
        if calls == 2 and covered:
            return dict(covered[0])  # exact duplicate of slot 1
        return base_item

    res = generate_diverse_question_batch(
        profession_name="Full Stack Developer",
        skills=["Software Development"],
        requested_count=3,
        metadata_factory=_meta,
        llm_enhancer_fn=duplicate_once,
    )
    assert res.generated_count == 3
    assert res.metrics.exact_duplicate_rate > 0
    assert res.metrics.successful_regenerations == 1
    assert len({it["question"] for it in res.items}) == 3


def test_B_near_duplicate_minor_wording_detected() -> None:
    """Test B: Minor wording differences classified as NEAR_DUPLICATE."""
    existing = [
        {
            "question_id": "Q-1",
            "question": "How do you design a REST API endpoint with strict schema validation, idempotency protection, and consistent HTTP error contracts?",
            "intent_and_objective": "Evaluate REST contract design and error handling.",
            "assessment_focus": "Backend API Design",
            "subskill_key": "backend_api_design",
        }
    ]
    near = {
        "question_id": "Q-2",
        "question": "How would you design a REST API endpoint with strict schema validation, idempotency protection, and consistent HTTP error contracts?",
        "intent_and_objective": "Evaluate REST contract design and error handling.",
        "assessment_focus": "Backend API Design",
        "subskill_key": "backend_api_design",
    }
    dup = evaluate_duplicate_signals(near, existing)
    assert dup.classification == "NEAR_DUPLICATE"


def test_C_semantic_duplicate_different_wording_same_meaning_detected() -> None:
    """Test C: Different wording expressing the same underlying technical meaning is detected."""
    existing = [
        {
            "question_id": "Q-1",
            "question": "How do you guarantee ACID transaction atomicity and B-Tree index performance for concurrent relational database updates?",
            "intent_and_objective": "Evaluate relational database indexing and ACID transaction concurrency.",
            "assessment_focus": "Database Design & Transactions",
            "subskill_key": "database_transactions",
        }
    ]
    semantic = {
        "question_id": "Q-2",
        "question": "Explain ensuring atomic rollback consistency and query index tuning when multiple database writes execute concurrently.",
        "intent_and_objective": "Assess ACID transaction integrity and database indexing strategy.",
        "assessment_focus": "Database Transactions",
        "subskill_key": "database_transactions",
    }
    dup = evaluate_duplicate_signals(semantic, existing)
    assert dup.classification in ("SEMANTIC_DUPLICATE", "SAME_ASSESSMENT_INTENT", "NEAR_DUPLICATE")


def test_D_same_assessment_intent_with_different_scenario_detected() -> None:
    """Test D: Different scenario/wording but identical assessment objective flagged as SAME_ASSESSMENT_INTENT."""
    existing = [
        {
            "question_id": "Q-1",
            "question": "Explain how you enforce RBAC authorization, JWT validation, and XSS prevention in a banking portal.",
            "intent_and_objective": "Evaluate authentication vs authorization, RBAC, and OWASP vulnerability prevention.",
            "assessment_focus": "Security & Access Control",
            "subskill_key": "security_auth",
            "scenario_context": "Online banking portal",
        }
    ]
    same_intent = {
        "question_id": "Q-2",
        "question": "Describe protecting an e-commerce checkout using JWT tokens, least-privilege RBAC, and SQL injection/XSS defenses.",
        "intent_and_objective": "Evaluate authentication vs authorization, RBAC, and OWASP vulnerability prevention.",
        "assessment_focus": "Security & Access Control",
        "subskill_key": "security_auth",
        "scenario_context": "E-commerce checkout",
    }
    dup = evaluate_duplicate_signals(same_intent, existing)
    assert dup.classification == "SAME_ASSESSMENT_INTENT"


def test_E_valid_shared_competency_with_distinct_objectives_accepted_as_unique() -> None:
    """Test E: Shared broader competency with meaningfully different objectives stays UNIQUE."""
    existing = [
        {
            "question_id": "Q-API",
            "question": "How would you design REST API input DTO validation, idempotency keys, and HTTP 4xx/5xx error contracts?",
            "intent_and_objective": "Evaluate REST API contract design and error handling.",
            "assessment_focus": "Backend API Design",
            "subskill_key": "backend_api_design",
            "competencies_evaluated": ["Backend Engineering"],
        }
    ]
    distinct = {
        "question_id": "Q-DB",
        "question": "How do you diagnose slow SQL queries and guarantee ACID transaction atomicity under concurrent writes?",
        "intent_and_objective": "Evaluate relational modeling, indexing, and transaction isolation.",
        "assessment_focus": "Database Design & Transactions",
        "subskill_key": "database_transactions",
        "competencies_evaluated": ["Backend Engineering"],
    }
    dup = evaluate_duplicate_signals(distinct, existing)
    assert dup.classification == "UNIQUE"


def test_F_fullstack_software_development_3_questions_and_3_answers_distinct_dimensions() -> None:
    """Test F: Full Stack Developer / Software Development / 3 questions & 3 answers have distinct dimensions & zero 40% STAR cloning."""
    q_res = generate_diverse_question_batch(
        profession_name="Full Stack Developer",
        skills=["Software Development"],
        requested_count=3,
        metadata_factory=_meta,
    )
    assert q_res.generated_count == 3
    assert len({it["assessment_dimension"] for it in q_res.items}) == 3
    assert len({it["assessment_focus"] for it in q_res.items}) == 3
    assert len({it["scenario_context"] for it in q_res.items}) == 3

    a_res = generate_diverse_answer_batch(
        profession_name="Full Stack Developer",
        skills=["Software Development"],
        requested_count=3,
        metadata_factory=_meta,
        answer_quality="Excellent",
    )
    assert a_res.generated_count == 3
    assert len({it["question"] for it in a_res.items}) == 3
    assert len({it["answer_text"] for it in a_res.items}) == 3
    assert len({it["scenario_context"] for it in a_res.items}) == 3
    assert all("40%" not in it["answer_text"] for it in a_res.items)


def test_G_narrow_skill_preserved_while_varying_dimensions_and_scenarios() -> None:
    """Test G: Narrow atomic skill ('PostgreSQL Indexing') is preserved in every question while varying dimensions & scenarios."""
    res = generate_diverse_question_batch(
        profession_name="Backend Developer",
        skills=["PostgreSQL Indexing"],
        requested_count=3,
        metadata_factory=_meta,
    )
    assert res.generated_count == 3
    assert all("PostgreSQL Indexing" in it["question"] for it in res.items)
    assert len({it["assessment_dimension"] for it in res.items}) == 3
    assert len({it["scenario_context"] for it in res.items}) == 3
    assert res.metrics.skill_relevance == 1.0


def test_H_targeted_regeneration_replaces_only_duplicate_preserving_valid_items() -> None:
    """Test H: Two valid items + one duplicate -> only slot 3 regenerated; slots 1 & 2 preserved intact."""
    call_idx = 0

    def dup_slot_3_once(base_item: Dict[str, Any], bp: QuestionBlueprint, covered: Sequence[Dict[str, Any]]) -> Dict[str, Any]:
        nonlocal call_idx
        call_idx += 1
        if call_idx == 3 and len(covered) == 2:
            return dict(covered[1])  # duplicate slot 2
        return base_item

    res = generate_diverse_question_batch(
        profession_name="Full Stack Developer",
        skills=["Software Development"],
        requested_count=3,
        metadata_factory=_meta,
        llm_enhancer_fn=dup_slot_3_once,
    )
    assert res.generated_count == 3
    assert res.items[0]["regeneration_status"] == "ORIGINAL"
    assert res.items[1]["regeneration_status"] == "ORIGINAL"
    assert res.items[2]["regeneration_status"] == "REGENERATED"
    assert len({it["subskill_key"] for it in res.items}) == 3


def test_I_retry_limit_stops_and_reports_quality_warning() -> None:
    """Test I: Repeatedly returning duplicates stops after max_regeneration_retries and reports warning."""
    def always_duplicate(base_item: Dict[str, Any], bp: QuestionBlueprint, covered: Sequence[Dict[str, Any]]) -> Dict[str, Any]:
        if covered:
            return dict(covered[0])
        return base_item

    res = generate_diverse_question_batch(
        profession_name="Full Stack Developer",
        skills=["Software Development"],
        requested_count=2,
        metadata_factory=_meta,
        llm_enhancer_fn=always_duplicate,
        max_regeneration_retries=2,
    )
    assert res.generated_count == 1  # Slot 1 preserved; slot 2 rejected after retry limit
    assert res.metrics.regeneration_attempts == 2
    assert len(res.warnings) > 0
    assert any("retry limit" in w.lower() for w in res.warnings)


def test_J_answer_evaluation_uses_non_star_framework_and_evidence_distinction() -> None:
    """Test J: Answers use question-specific frameworks (non-STAR for technical), distinct rubrics & explicit evidence classification."""
    res = generate_diverse_answer_batch(
        profession_name="Full Stack Developer",
        skills=["Software Development"],
        requested_count=3,
        metadata_factory=_meta,
        answer_quality="Good",
    )
    assert res.generated_count == 3
    for item in res.items:
        assert item["structure_framework_used"] == "TECHNICAL"
        assert item["applicable_rubric"]["star_mandatory"] is False
        ev = item["evidence_assessment"]
        assert isinstance(ev["candidate_provided_evidence"], list)
        assert isinstance(ev["missing_evidence"], list)
        assert ev["inferred_evidence"] == []  # Never fabricates inferred facts
    # Distinct rubrics across slots
    assert res.items[0]["applicable_rubric"]["rubric_reference"] != res.items[1]["applicable_rubric"]["rubric_reference"]


def test_K_thai_and_english_questions_and_answers_distinct_and_dedup_works() -> None:
    """Test K: Both Thai and English questions & answers generate distinct sets and detect Thai duplicates."""
    for lang in ("th", "en"):
        for dtype in ("interview_question", "interview_answer"):
            req = UniversalGenerateBatchRequest(
                dataset_type=dtype,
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
            assert res["requested_count"] == 3
            assert len(res["items"]) == 3
            assert res["quality_metrics"]["assessment_intent_diversity"] == 1.0
            assert res["quality_metrics"]["scenario_diversity"] == 1.0

    # Thai duplicate detection
    th_dup = evaluate_duplicate_signals(
        {
            "question_id": "TH-2",
            "question": "คุณออกแบบการจัดการสถานะคอมโพเนนต์และการเรนเดอร์หน้าเว็บอย่างไร",
            "intent_and_objective": "ประเมินการจัดการสถานะและการควบคุมการเรนเดอร์หน้าเว็บ",
            "assessment_focus": "สถาปัตยกรรมหน้าเว็บ",
            "subskill_key": "frontend_architecture",
        },
        [
            {
                "question_id": "TH-1",
                "question": "คุณออกแบบขอบเขตคอมโพเนนต์ การจัดการสถานะ และการป้องกันการเรนเดอร์หน้าเว็บซ้ำอย่างไร",
                "intent_and_objective": "ประเมินการจัดการสถานะและการควบคุมการเรนเดอร์หน้าเว็บ",
                "assessment_focus": "สถาปัตยกรรมหน้าเว็บ",
                "subskill_key": "frontend_architecture",
            }
        ],
    )
    assert th_dup.classification in ("NEAR_DUPLICATE", "SAME_ASSESSMENT_INTENT", "SEMANTIC_DUPLICATE")


def test_L_api_response_maps_unique_ids_blueprints_rubrics_and_12_metrics() -> None:
    """Test L: FastAPI endpoint returns distinct IDs, blueprints, rubrics & all 12 quality metrics."""
    client = TestClient(app)
    resp = client.post(
        "/internal/v1/synthetic/generate-universal-batch",
        headers={"x-internal-service-key": settings.internal_service_key},
        json={
            "dataset_type": "interview_answer",
            "industry_key": "tech",
            "profession_key": "fullstack_developer",
            "profession_name": "Full Stack Developer",
            "interview_category": "job_interview",
            "seniority": "Mid",
            "skills": ["Software Development"],
            "language": "en",
            "difficulty": "Mid",
            "batch_size": 3,
            "custom_parameters": {"answer_quality": "Excellent"},
        },
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["requested_count"] == 3
    assert body["count"] == 3
    assert len({it["question_id"] for it in body["items"]}) == 3
    assert len({it["blueprint"]["question_id"] for it in body["items"]}) == 3
    assert len({it["applicable_rubric"]["rubric_reference"] for it in body["items"]}) == 3
    m = body["quality_metrics"]
    for key in (
        "exact_duplicate_rate",
        "near_duplicate_rate",
        "semantic_duplicate_rate",
        "assessment_intent_diversity",
        "scenario_diversity",
        "competency_coverage",
        "assessment_dimension_coverage",
        "blueprint_compliance",
        "successful_regeneration_rate",
        "role_relevance",
        "skill_relevance",
    ):
        assert key in m
