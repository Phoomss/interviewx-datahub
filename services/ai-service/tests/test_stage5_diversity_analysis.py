"""Stage 5 Automated Unit, Metric, Reproducibility & FastAPI Contract Tests — Dataset Diversity Analysis.

HONESTY & PROVENANCE NOTE:
All tests in this file use clearly labeled controlled synthetic implementation fixtures
(NOT real authentic dataset validation). Real authentic-data validation remains pending
while `authentic_dataset_records` contains 0 rows in local PostgreSQL.
"""

from __future__ import annotations

import math
from collections import Counter

from fastapi.testclient import TestClient

from src.config import settings
from src.main import app
from src.schemas.diversity import (
    DiversityAnalysisRequest,
    DiversityAssessmentStatus,
    DiversityConfig,
    DiversityDimension,
    DiversityFindingType,
    DiversityRecordInput,
    SimilarityPairInput,
)
from src.services.diversity_analyzer import (
    DIVERSITY_ALGORITHM_VERSION,
    DIVERSITY_CONFIG_VERSION,
    DatasetDiversityAnalyzer,
    compute_distribution_metrics,
)

VALID_KEY = settings.internal_service_key


def test_01_diversity_metrics_mathematical_correctness() -> None:
    # Uniform 4-category distribution (5 records each, total=20, min_sample_size=10)
    uniform_counts = Counter({"A": 5, "B": 5, "C": 5, "D": 5})
    m_uni = compute_distribution_metrics(uniform_counts, total_records=20, missing_count=0, min_sample_size=10, expected_categories=4)
    assert abs(m_uni["shannon_entropy"] - math.log(4)) < 0.001
    assert m_uni["normalized_shannon_entropy"] == 1.0
    assert m_uni["simpson_diversity_index"] == 0.75
    assert m_uni["gini_concentration"] == 0.0
    assert m_uni["top_1_concentration"] == 0.25
    assert m_uni["top_3_concentration"] == 0.75
    assert m_uni["category_coverage_ratio"] == 1.0

    # Concentrated distribution (18 in A, 2 in B)
    skewed_counts = Counter({"A": 18, "B": 2})
    m_skew = compute_distribution_metrics(skewed_counts, total_records=25, missing_count=5, min_sample_size=10, expected_categories=4)
    assert m_skew["missing_coverage_rate"] == 0.2
    assert m_skew["top_1_concentration"] == 0.9
    assert m_skew["gini_concentration"] > 0.35
    assert m_skew["simpson_diversity_index"] < 0.20
    assert m_skew["category_coverage_ratio"] == 0.5


def test_02_empty_and_small_dataset_protection() -> None:
    # 1) Empty dataset -> PENDING_AUTHENTIC_DATA_VALIDATION
    empty_res = DatasetDiversityAnalyzer.analyze(
        DiversityAnalysisRequest(track="TRACK_A_COMMERCIAL", records=[])
    )
    assert empty_res.assessment_status == DiversityAssessmentStatus.PENDING_AUTHENTIC_DATA_VALIDATION
    assert empty_res.total_records_evaluated == 0
    assert len(empty_res.dimensions) == 8
    assert empty_res.metadata["authentic_data_available"] is False

    # 2) Small dataset (3 records < min_sample_size=10) -> INSUFFICIENT_DATA, no misleading entropy/Gini
    small_recs = [
        DiversityRecordInput(
            record_id=f"s-{i}",
            source_id="SRC-A",
            original_language="th",
            original_text="อธิบายการออกแบบระบบฐานข้อมูล",
        )
        for i in range(3)
    ]
    small_res = DatasetDiversityAnalyzer.analyze(
        DiversityAnalysisRequest(
            track="TRACK_A_COMMERCIAL",
            records=small_recs,
            config=DiversityConfig(min_sample_size=10),
        )
    )
    assert small_res.assessment_status == DiversityAssessmentStatus.INSUFFICIENT_DATA
    lang_dim = next(d for d in small_res.dimensions if d.dimension == DiversityDimension.LANGUAGE_DIVERSITY)
    assert lang_dim.status == DiversityAssessmentStatus.INSUFFICIENT_DATA
    assert lang_dim.shannon_entropy is None
    assert lang_dim.gini_concentration is None


def test_03_eight_dimensions_gap_detection_and_semantic_cluster_concentration() -> None:
    # Controlled 12-record fixture with intentional imbalances & semantic clusters
    records = []
    for i in range(12):
        records.append(
            DiversityRecordInput(
                record_id=f"rec-{i:02d}",
                source_id="SRC-DOMINANT" if i < 10 else "SRC-SECOND",
                source_license="CC0",
                original_language="th" if i < 10 else "en",
                original_text=(
                    "อธิบายการออกแบบสถาปัตยกรรมระบบฐานข้อมูลและวิธีลดค่าความหน่วง?"
                    if i % 2 == 0
                    else "เล่าประสบการณ์จริงในการแก้ไขปัญหาและอธิบายผลลัพธ์ที่ได้?"
                ),
                occupation_id="OCC-SWE" if i < 9 else "OCC-DATA",
                industry_id="IND-TECH",
                source_competency_ids=["COMP-1"] if i < 8 else [],
                explicit_difficulty="Senior" if i < 4 else None,
                stage4_primary_intent="TECHNICAL_ARCHITECTURE" if i < 8 else "UNCERTAIN_AMBIGUOUS",
                stage4_intent_verified=False,  # Unverified Stage 4 -> must trigger REVIEW_REQUIRED!
                stage4_intent_uncertain=(i >= 8),
            )
        )

    # Plant 3 high-similarity pairs forming a 4-record cluster (4/12 = 33.3% >= 30%)
    pairs = [
        SimilarityPairInput(record_a_id="rec-00", record_b_id="rec-01", signal_type="SEMANTIC_SIMILARITY", similarity_score=0.91),
        SimilarityPairInput(record_a_id="rec-01", record_b_id="rec-02", signal_type="SEMANTIC_SIMILARITY", similarity_score=0.89),
        SimilarityPairInput(record_a_id="rec-02", record_b_id="rec-03", signal_type="LEXICAL_SIMILARITY", similarity_score=0.85),
    ]

    res = DatasetDiversityAnalyzer.analyze(
        DiversityAnalysisRequest(
            track="TRACK_A_COMMERCIAL",
            dataset_version_id="ver-test-1",
            records=records,
            similarity_pairs=pairs,
            expected_competency_ids=["COMP-1", "COMP-2", "COMP-3"],
            expected_languages=["th", "en", "mixed"],
            config=DiversityConfig(min_sample_size=10),
        )
    )

    assert len(res.dimensions) == 8
    assert res.assessment_status == DiversityAssessmentStatus.REVIEW_REQUIRED
    assert res.metadata["depends_on_unverified_stage4"] is True
    assert res.metadata["synthetic_records_excluded"] is True
    assert res.metadata["single_opaque_score_omitted"] is True

    finding_types = {f.finding_type for f in res.findings}
    assert DiversityFindingType.MISSING_CATEGORY in finding_types  # 'mixed' language missing
    assert DiversityFindingType.LANGUAGE_IMBALANCE in finding_types
    assert DiversityFindingType.OVERREPRESENTED_CATEGORY in finding_types  # OCC-SWE 9/12=75%
    assert DiversityFindingType.COMPETENCY_GAP in finding_types  # COMP-2, COMP-3 missing
    assert DiversityFindingType.SOURCE_CONCENTRATION in finding_types  # SRC-DOMINANT 10/12=83.3%
    assert DiversityFindingType.SEMANTIC_CONCENTRATION in finding_types  # 4/12=33.3% in cluster
    assert DiversityFindingType.UNCLASSIFIED_RECORDS in finding_types  # difficulty missing 8/12=66.7%

    # Verify Stage 4 intent finding explicitly flags depends_on_unverified_stage4
    intent_findings = [f for f in res.findings if f.dimension == DiversityDimension.QUESTION_INTENT_DIVERSITY]
    assert len(intent_findings) == 1
    assert intent_findings[0].depends_on_unverified_stage4 is True

    # Verify Difficulty/Seniority distinguishes explicit vs derived vs missing
    diff_dim = next(d for d in res.dimensions if d.dimension == DiversityDimension.DIFFICULTY_SENIORITY_DIVERSITY)
    assert diff_dim.details["explicit_source_labeled_records"] == 4
    assert diff_dim.details["derived_labeled_records"] == 0
    assert diff_dim.details["missing_classification_records"] == 8


def test_04_reproducibility_hash_invariant_to_record_order() -> None:
    recs = [
        DiversityRecordInput(record_id=f"r-{i}", source_id="SRC-1", original_language="th", original_text="อธิบายระบบ")
        for i in range(12)
    ]
    r1 = DatasetDiversityAnalyzer.analyze(DiversityAnalysisRequest(track="TRACK_A_COMMERCIAL", records=recs))
    r2 = DatasetDiversityAnalyzer.analyze(DiversityAnalysisRequest(track="TRACK_A_COMMERCIAL", records=list(reversed(recs))))
    assert r1.reproducibility_hash == r2.reproducibility_hash
    assert len(r1.reproducibility_hash) == 64


def test_05_fastapi_diversity_router_security_and_contracts() -> None:
    client = TestClient(app)

    assert client.get(
        "/internal/v1/quality/diversity-config",
        headers={"x-internal-service-key": "bad-key"},
    ).status_code == 401

    cfg = client.get(
        "/internal/v1/quality/diversity-config",
        headers={"x-internal-service-key": VALID_KEY},
    )
    assert cfg.status_code == 200
    assert cfg.json()["algorithm_version"] == DIVERSITY_ALGORITHM_VERSION
    assert cfg.json()["config_version"] == DIVERSITY_CONFIG_VERSION
    assert len(cfg.json()["dimensions"]) == 8

    res = client.post(
        "/internal/v1/quality/analyze-diversity",
        headers={"x-internal-service-key": VALID_KEY},
        json={"track": "TRACK_A_COMMERCIAL", "records": []},
    )
    assert res.status_code == 200
    assert res.json()["assessment_status"] == "PENDING_AUTHENTIC_DATA_VALIDATION"
