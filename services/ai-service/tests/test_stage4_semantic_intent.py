"""Stage 4 Automated Unit, Contract, Provider Failure/Retry & Thai-English Evaluation Tests.

HONESTY & PROVENANCE NOTE:
All tests in this file use controlled synthetic implementation fixtures and stubbed
EmbeddingProvider adapters (NO live paid external API keys required and NOT real authentic
production corpus validation). Real authentic-data validation remains pending until
authentic TPQI/ESCO/O*NET records are ingested into PostgreSQL.
"""

from __future__ import annotations

from typing import List

import pytest
from fastapi.testclient import TestClient

from src.config import settings
from src.main import app
from src.schemas.semantic import (
    DistanceMetric,
    EmbeddingGenerateRequest,
    EmbeddingItemInput,
    EmbeddingProviderName,
    IntentCategory,
    IntentCompetencyAnalysisRequest,
    IntentCompetencyRecordInput,
    NormalizationMethod,
    SemanticRecordVector,
    SemanticSignalType,
    SemanticSimilarityRequest,
    SemanticThresholds,
    TaxonomyCompetencyRef,
)
from src.services.embedding_provider import (
    BaseEmbeddingProvider,
    EmbeddingProviderFactory,
    EmbeddingProviderTransientError,
    EmbeddingProviderUnavailableError,
    GeminiEmbeddingProvider,
    preprocess_text_for_embedding,
)
from src.services.semantic_intent_analyzer import (
    IntentAndCompetencyAnalyzer,
    SemanticSimilarityService,
)

VALID_KEY = settings.internal_service_key


class FlakyStubEmbeddingProvider(BaseEmbeddingProvider):
    """Test-only stub verifying retry, backoff, PII redaction & deterministic vector output."""

    provider_name = EmbeddingProviderName.GEMINI
    default_model_name = "text-embedding-004"
    default_model_version = "v1beta"

    def __init__(self, fail_times: int = 0) -> None:
        super().__init__(
            api_key="test-server-side-key",
            max_retries=2,
            backoff_base_seconds=0.0,
            min_request_interval_seconds=0.0,
            sleep_fn=lambda _s: None,
        )
        self.fail_times = fail_times
        self.call_count = 0
        self.received_texts: List[str] = []

    def _embed_batch_once(self, texts: List[str]) -> List[List[float]]:
        self.call_count += 1
        self.received_texts.extend(texts)
        if self.call_count <= self.fail_times:
            raise EmbeddingProviderTransientError("Simulated HTTP 429 rate limit")
        # Return deterministic 4-dim vectors for testing
        return [[1.0, 0.2, 0.1, 0.0] for _ in texts]


@pytest.fixture(autouse=True)
def reset_provider_override() -> None:
    EmbeddingProviderFactory.set_provider_for_testing(None)
    yield
    EmbeddingProviderFactory.set_provider_for_testing(None)


def test_01_provider_fails_closed_when_api_key_missing_never_substitutes(monkeypatch) -> None:
    monkeypatch.setattr(settings, "openai_api_key", "")
    monkeypatch.setattr(settings, "gemini_api_key", "")
    with pytest.raises(EmbeddingProviderUnavailableError):
        GeminiEmbeddingProvider(api_key="")

    client = TestClient(app)
    res = client.post(
        "/internal/v1/quality/embeddings/generate",
        headers={"x-internal-service-key": VALID_KEY},
        json={
            "provider": "OPENAI",
            "items": [{"record_id": "r1", "text": "Test embedding without server API key"}],
        },
    )
    # Must fail closed with 503 Service Unavailable (never substitute or fake vectors)
    assert res.status_code == 503
    assert "Fail-closed" in res.json()["detail"]


def test_02_provider_retries_transient_429_and_propagates_persistent_failure() -> None:
    # Transient failure 2 times -> succeeds on 3rd attempt
    flaky_ok = FlakyStubEmbeddingProvider(fail_times=2)
    req = EmbeddingGenerateRequest(
        provider=EmbeddingProviderName.GEMINI,
        items=[EmbeddingItemInput(record_id="r1", text="อธิบายสถาปัตยกรรมระบบฐานข้อมูล")],
    )
    resp = flaky_ok.generate(req)
    assert flaky_ok.call_count == 3
    assert resp.total_generated == 1
    assert resp.embedding_dimension == 4
    assert len(resp.items[0].embedding_hash) == 64

    # Persistent failure (3 > max_retries=2) -> raises EmbeddingProviderTransientError
    flaky_fail = FlakyStubEmbeddingProvider(fail_times=5)
    with pytest.raises(EmbeddingProviderTransientError):
        flaky_fail.generate(req)
    assert flaky_fail.call_count == 3


def test_03_pii_redacted_before_external_embedding_transmission() -> None:
    stub = FlakyStubEmbeddingProvider(fail_times=0)
    raw = (
        "ผู้สมัครติดต่อที่ somchai@example.com เบอร์ 081-234-5678 "
        "เลขบัตร 1-2345-67890-12-3 และคีย์ sk-1234567890abcdefghijklmno"
    )
    clean, content_hash, redactions, malformed = preprocess_text_for_embedding(raw)
    assert malformed is None
    assert redactions >= 4
    assert "somchai@example.com" not in clean
    assert "081-234-5678" not in clean
    assert "1-2345-67890-12-3" not in clean
    assert "sk-1234567890" not in clean
    assert len(content_hash) == 64

    resp = stub.generate(
        EmbeddingGenerateRequest(
            provider=EmbeddingProviderName.GEMINI,
            items=[EmbeddingItemInput(record_id="pii-1", text=raw)],
        )
    )
    assert resp.total_pii_redactions >= 4
    assert "[REDACTED_EMAIL]" in stub.received_texts[0]
    assert "somchai@example.com" not in stub.received_texts[0]


def test_04_semantic_similarity_separates_context_and_intent_divergence_and_rejects_dim_mismatch() -> None:
    # 1) Equivalent meaning, same context & intent -> SEMANTIC_SIMILARITY
    # 2) High cosine similarity, different intent -> downgraded to REVIEW_REQUIRED
    # 3) Distinct vector -> not flagged
    req = SemanticSimilarityRequest(
        provider="GEMINI",
        model_name="text-embedding-004",
        model_version="v1beta",
        preprocessing_version="emb-prep-1.0.0",
        normalization_method=NormalizationMethod.L2_UNIT_NORM,
        distance_metric=DistanceMetric.COSINE,
        thresholds=SemanticThresholds(
            semantic_similarity_threshold=0.82,
            review_required_threshold=0.70,
        ),
        records=[
            SemanticRecordVector(
                record_id="rec-a",
                vector=[0.90, 0.40, 0.10, 0.0],
                domain_scope="occupational",
                intent_category="TECHNICAL_ARCHITECTURE",
            ),
            SemanticRecordVector(
                record_id="rec-b",
                vector=[0.89, 0.42, 0.11, 0.0],
                domain_scope="occupational",
                intent_category="TECHNICAL_ARCHITECTURE",
            ),
            SemanticRecordVector(
                record_id="rec-c",
                vector=[0.88, 0.43, 0.10, 0.0],
                domain_scope="occupational",
                intent_category="ETHICS_GOVERNANCE",
            ),
            SemanticRecordVector(
                record_id="rec-d",
                vector=[0.0, 0.0, 0.10, 0.99],
                domain_scope="occupational",
                intent_category="BEHAVIORAL_PAST_EXPERIENCE",
            ),
        ],
    )
    res = SemanticSimilarityService.compute(req)
    assert res.semantic_similarity_count == 1
    assert res.review_required_count == 2  # (a,c) and (b,c) both have intent_divergence_detected=True
    pair_ab = [p for p in res.pairs if {p.record_a_id, p.record_b_id} == {"rec-a", "rec-b"}][0]
    assert pair_ab.signal_type == SemanticSignalType.SEMANTIC_SIMILARITY
    assert pair_ab.semantic_score >= 0.99

    pair_ac = [p for p in res.pairs if {p.record_a_id, p.record_b_id} == {"rec-a", "rec-c"}][0]
    assert pair_ac.signal_type == SemanticSignalType.REVIEW_REQUIRED
    assert pair_ac.intent_divergence_detected is True

    # Incompatible vector dimensions must raise ValueError (HTTP 422 via router)
    with pytest.raises(ValueError):
        SemanticSimilarityService.compute(
            SemanticSimilarityRequest(
                provider="GEMINI",
                model_name="text-embedding-004",
                model_version="v1beta",
                preprocessing_version="emb-prep-1.0.0",
                records=[
                    SemanticRecordVector(record_id="x1", vector=[1.0, 0.0]),
                    SemanticRecordVector(record_id="x2", vector=[1.0, 0.0, 0.0]),
                ],
            )
        )


def test_05_intent_and_competency_analysis_multilingual_taxonomy_and_uncertainty() -> None:
    taxonomy = [
        TaxonomyCompetencyRef(
            competency_id="skill-db-01",
            name="PostgreSQL",
            name_th="ฐานข้อมูล",
            category="Backend",
            keywords=["indexing", "query optimization"],
        ),
        TaxonomyCompetencyRef(
            competency_id="skill-sec-02",
            name="Data Privacy & PDPA",
            name_th="ข้อมูลส่วนบุคคล",
            category="Governance",
            keywords=["pdpa", "gdpr", "compliance"],
        ),
    ]

    req = IntentCompetencyAnalysisRequest(
        taxonomy_competencies=taxonomy,
        records=[
            # Thai Technical Architecture
            IntentCompetencyRecordInput(
                record_id="th-arch",
                text="อธิบายการออกแบบสถาปัตยกรรมฐานข้อมูล PostgreSQL และโครงสร้างดัชนีเพื่อลดค่าความหน่วง p99",
                language="th",
                source_competency_ids=["TPQI-IT-401"],
            ),
            # English Technical Architecture (same intent, same competency)
            IntentCompetencyRecordInput(
                record_id="en-arch",
                text="Explain how you design database indexing and query optimization in PostgreSQL for low p99 latency.",
                language="en",
                source_competency_ids=["ESCO-2512"],
            ),
            # Mixed Thai-English Ethics/Governance (different intent, different competency)
            IntentCompetencyRecordInput(
                record_id="mix-ethics",
                text="อธิบายแนวทางธรรมาภิบาลและ PDPA compliance เพื่อปกป้องข้อมูลส่วนบุคคลในระบบองค์กร",
                language="mixed",
                source_competency_ids=[],
            ),
            # Behavioral past experience (same competency PostgreSQL, different intent!)
            IntentCompetencyRecordInput(
                record_id="th-behav",
                text="เล่าประสบการณ์จากเหตุการณ์จริงที่คุณเคยแก้ไขปัญหาฐานข้อมูล PostgreSQL ล่มในโครงการล่าสุดตามหลัก STAR",
                language="th",
                source_competency_ids=["TPQI-IT-401"],
            ),
            # Short uncertain text (no cues -> UNCERTAIN_AMBIGUOUS, no invented competencies!)
            IntentCompetencyRecordInput(
                record_id="short-uncertain",
                text="ช่วยตอบสั้นๆ",
                language="th",
            ),
            # Empty & malformed
            IntentCompetencyRecordInput(record_id="empty-1", text="   "),
            IntentCompetencyRecordInput(record_id="bad-ctrl", text="ข้อมูล\x00เสียหาย"),
        ],
    )

    res = IntentAndCompetencyAnalyzer.analyze(req)
    assert res.metadata["is_authentic_source"] is False
    assert res.metadata["invents_unsupported_competencies"] is False
    by_id = {r.record_id: r for r in res.records}

    # All derived records have is_authentic_source = False
    assert all(r.is_authentic_source is False for r in res.records)

    assert by_id["th-arch"].primary_intent == IntentCategory.TECHNICAL_ARCHITECTURE
    assert by_id["th-arch"].source_competency_ids == ["TPQI-IT-401"]
    assert any(m.competency_id == "skill-db-01" for m in by_id["th-arch"].matched_competencies)

    assert by_id["en-arch"].primary_intent == IntentCategory.TECHNICAL_ARCHITECTURE
    assert by_id["mix-ethics"].primary_intent == IntentCategory.ETHICS_GOVERNANCE
    assert any(m.competency_id == "skill-sec-02" for m in by_id["mix-ethics"].matched_competencies)

    assert by_id["th-behav"].primary_intent == IntentCategory.BEHAVIORAL_PAST_EXPERIENCE
    assert by_id["short-uncertain"].primary_intent == IntentCategory.UNCERTAIN_AMBIGUOUS
    assert by_id["short-uncertain"].is_uncertain_or_ambiguous is True
    assert by_id["short-uncertain"].matched_competencies == []  # Never invents competencies!

    assert by_id["empty-1"].is_empty_or_malformed is True
    assert by_id["bad-ctrl"].malformed_reason == "MALFORMED_CONTROL_CHARACTERS"

    # Pairwise intent comparison: th-arch & en-arch share intent + PostgreSQL competency
    arch_pair = [p for p in res.intent_pairs if {p.record_a_id, p.record_b_id} == {"th-arch", "en-arch"}]
    assert len(arch_pair) == 1
    assert arch_pair[0].relationship_label == "SAME_INTENT_SAME_COMPETENCY"


def test_06_controlled_labeled_evaluation_metrics_precision_recall_f1_fpr_fnr() -> None:
    """Computes real Precision/Recall/F1/FPR/FNR on a small labeled synthetic evaluation fixture."""
    # 6 labeled pairs: 3 positive (truly equivalent meaning), 3 negative (distinct meaning)
    labeled_pairs = [
        ("p1a", "p1b", True, [0.95, 0.30, 0.05, 0.0], [0.93, 0.35, 0.07, 0.0]),
        ("p2a", "p2b", True, [0.10, 0.92, 0.35, 0.0], [0.14, 0.90, 0.39, 0.0]),
        ("p3a", "p3b", True, [0.05, 0.20, 0.95, 0.22], [0.08, 0.25, 0.93, 0.26]),
        ("n1a", "n1b", False, [0.99, 0.10, 0.0, 0.0], [0.10, 0.99, 0.0, 0.0]),
        ("n2a", "n2b", False, [0.0, 0.95, 0.30, 0.0], [0.0, 0.20, 0.10, 0.97]),
        ("n3a", "n3b", False, [0.80, 0.55, 0.20, 0.0], [0.20, 0.30, 0.90, 0.25]),
    ]

    tp = fp = tn = fn = 0
    for a_id, b_id, is_pos, va, vb in labeled_pairs:
        res = SemanticSimilarityService.compute(
            SemanticSimilarityRequest(
                provider="GEMINI",
                model_name="text-embedding-004",
                model_version="v1beta",
                preprocessing_version="emb-prep-1.0.0",
                thresholds=SemanticThresholds(
                    semantic_similarity_threshold=0.82,
                    review_required_threshold=0.70,
                ),
                records=[
                    SemanticRecordVector(record_id=a_id, vector=va),
                    SemanticRecordVector(record_id=b_id, vector=vb),
                ],
            )
        )
        pred_pos = res.semantic_similarity_count == 1
        if is_pos and pred_pos:
            tp += 1
        elif not is_pos and pred_pos:
            fp += 1
        elif not is_pos and not pred_pos:
            tn += 1
        else:
            fn += 1

    precision = tp / (tp + fp)
    recall = tp / (tp + fn)
    f1 = 2 * precision * recall / (precision + recall)
    fpr = fp / (fp + tn)
    fnr = fn / (fn + tp)
    assert precision == 1.0
    assert recall == 1.0
    assert f1 == 1.0
    assert fpr == 0.0
    assert fnr == 0.0


def test_07_fastapi_stage4_router_security_and_contracts() -> None:
    client = TestClient(app)

    assert client.get(
        "/internal/v1/quality/embedding-providers",
        headers={"x-internal-service-key": "wrong"},
    ).status_code == 401

    prov_res = client.get(
        "/internal/v1/quality/embedding-providers",
        headers={"x-internal-service-key": VALID_KEY},
    )
    assert prov_res.status_code == 200
    assert prov_res.json()["silent_substitution_allowed"] is False

    stub = FlakyStubEmbeddingProvider(fail_times=0)
    EmbeddingProviderFactory.set_provider_for_testing(stub)

    gen_res = client.post(
        "/internal/v1/quality/embeddings/generate",
        headers={"x-internal-service-key": VALID_KEY},
        json={
            "provider": "GEMINI",
            "items": [{"record_id": "r-http-1", "text": "อธิบายการออกแบบระบบที่รองรับผู้ใช้งานจำนวนมาก"}],
        },
    )
    assert gen_res.status_code == 200
    assert gen_res.json()["total_generated"] == 1

    # Requesting OPENAI while only GEMINI stub is set must fail closed (503), never substitute
    mismatch_res = client.post(
        "/internal/v1/quality/embeddings/generate",
        headers={"x-internal-service-key": VALID_KEY},
        json={
            "provider": "OPENAI",
            "items": [{"record_id": "r-http-2", "text": "Test mismatch"}],
        },
    )
    assert mismatch_res.status_code == 503
