"""Tests for Multi-Dimensional Non-STAR Evidence Analyzer & Role-Aware Deduplication."""

from src.services.multidimensional_evaluator import (
    DedupQuestionInput,
    EvaluateEvidenceRequest,
    ExpectedSignalSpec,
    analyze_question_batch_dedup,
    evaluate_evidence_signals,
)


def test_evidence_evaluator_never_infers_absent_evidence_and_supports_non_star() -> None:
    req = EvaluateEvidenceRequest(
        framework_type="TECHNICAL",
        question_text="Explain how HTTP GET differs from POST.",
        candidate_answer="HTTP GET is used to read data and is idempotent. I always optimize everything.",
        expected_concepts=["idempotent", "request body"],
        expected_signals=[
            ExpectedSignalSpec(signal_type="NEGATIVE", keyword_or_concept="stores password in url")
        ],
    )
    res = evaluate_evidence_signals(req)
    assert res.framework_type == "TECHNICAL"
    assert res.star_mandatory is False
    assert res.inferred_absent_evidence is False
    assert res.signal_summary["POSITIVE"] == 1
    assert res.signal_summary["MISSING"] == 1  # "request body" NOT inferred!
    assert res.signal_summary["UNSUPPORTED_CLAIM"] == 1  # "always" flagged


def test_role_masked_generic_template_and_exact_duplicate_detection() -> None:
    items = [
        DedupQuestionInput(
            question_id="Q-1",
            role_id="backend_developer",
            competency_id="COMP-DB-SQL",
            question_type="ROLE_SPECIFIC_TECHNICAL",
            question_text="How would you optimize database indexing for a high-throughput PostgreSQL service?",
        ),
        DedupQuestionInput(
            question_id="Q-2",
            role_id="backend_developer",
            competency_id="COMP-DB-SQL",
            question_type="ROLE_SPECIFIC_TECHNICAL",
            question_text="  How would you optimize database indexing for a high-throughput PostgreSQL service? ",
        ),
        DedupQuestionInput(
            question_id="Q-3",
            role_id="backend_developer",
            competency_id="COMP-DB-SQL",
            question_type="ROLE_SPECIFIC_TECHNICAL",
            question_text="What challenges have you faced in your job?",
        ),
    ]
    out = analyze_question_batch_dedup(items)
    assert out[0].classification == "UNIQUE"
    assert out[0].role_specificity_score >= 0.8
    assert out[1].classification == "EXACT_DUPLICATE"
    assert out[1].matched_question_id == "Q-1"
    assert out[2].classification == "DUPLICATE_TEMPLATE"
    assert out[2].is_generic_template is True
