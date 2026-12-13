from unittest.mock import patch

from src.services.rag_grounding_service import (
    KnowledgeChunk,
    RagGroundingService,
    RagGroundRunRequest,
    RubricContext,
)


def test_hybrid_rag_retrieval_ranks_role_and_mode_relevant_chunks_first():
    chunks = [
        KnowledgeChunk(
            id="DS03:Q-FE-01",
            source_type="QUESTION_BANK",
            title="Frontend React virtual DOM question",
            content="Explain React reconciliation and state memoization with useMemo.",
            role="Frontend Developer",
        ),
        KnowledgeChunk(
            id="DS02:K-BE-01",
            source_type="TECHNICAL_KNOWLEDGE",
            title="PostgreSQL B-Tree Indexing and Query Plans",
            content="Composite indexes, EXPLAIN ANALYZE, avoiding unnecessary indexes on every column.",
            role="Backend Developer",
        ),
        KnowledgeChunk(
            id="DS04:R-BE-01",
            source_type="RUBRIC",
            title="Backend REST API & Database Rubric",
            content="Evaluate HTTP status codes (4xx vs 5xx), idempotency, PostgreSQL index trade-offs.",
            role="Backend Developer",
        ),
    ]

    retrieved = RagGroundingService.retrieve_top_k(
        query="ประเมินคำตอบเรื่อง PostgreSQL index และ REST API error handling",
        job_role="Backend Developer",
        mode="answer_evaluation",
        chunks=chunks,
        top_k=2,
    )
    assert len(retrieved) == 2
    assert retrieved[0].id in ("DS04:R-BE-01", "DS02:K-BE-01")
    assert all(r.role == "Backend Developer" for r in retrieved)


def test_rag_ground_and_run_cites_sources_and_falls_back_cleanly():
    req = RagGroundRunRequest(
        mode="answer_evaluation",
        provider="auto",
        job_role="Backend Developer",
        user_prompt="Evaluate candidate answer on PostgreSQL indexing.",
        knowledge_chunks=[
            KnowledgeChunk(
                id="DS02:K-PG-01",
                source_type="TECHNICAL_KNOWLEDGE",
                title="PostgreSQL Indexing",
                content="Avoid indexing every column because write overhead increases.",
                role="Backend Developer",
            )
        ],
        rubric=RubricContext(
            rubric_id="RUB-TECH-01",
            name="Technical Correctness Rubric",
            version="2.0.0",
            framework_name="Technical Assessment",
            criteria=[{"name": "Technical Accuracy", "weight": 0.5, "description": "Correct DB indexing trade-offs"}],
        ),
    )

    call_count = {"n": 0}

    def fake_invoke(model_id: str, prompt: str, system_prompt: str = "", temperature: float = 0.2):
        call_count["n"] += 1
        assert "<DATAHUB_SOURCES>" in prompt
        assert "DS02:K-PG-01" in prompt
        assert "Technical Correctness Rubric" in prompt
        if "gemini" in model_id:
            raise RuntimeError("Simulated Gemini primary failure")
        return ("Score: 65/100 based on [DS02:K-PG-01]. Observed weakness: indexing all columns hurts writes.", 120, "openai")

    with patch("src.services.rag_grounding_service.settings.gemini_api_key", "AIza-test"), \
         patch("src.services.rag_grounding_service.settings.openai_api_key", "sk-test"), \
         patch("src.services.training_runner.TrainingRunnerService._invoke_cloud_model", side_effect=fake_invoke):
        resp = RagGroundingService.run_grounded(req)
        assert resp.provider_used == "openai"
        assert resp.fallback_triggered is True
        assert resp.grounding_verified is True
        assert resp.zero_pii_verified is True
        assert resp.rubric_applied["rubric_id"] == "RUB-TECH-01"
        assert len(resp.retrieved_sources) == 1
