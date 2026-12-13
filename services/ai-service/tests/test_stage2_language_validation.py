"""Stage 2 Automated Unit & FastAPI Contract Tests — Language Consistency Validation.

Covers:
1. Thai-only text under target='th' -> PASS
2. Thai text with allowed technical terms (REST API, JWT, SQL, STAR, Docker, KPI, p99) -> PASS
3. Thai text with unnecessary English prose sentences (including real pre-Stage-2 defect strings) -> FAIL
4. English text under target='en' -> PASS (and Thai leakage under target='en' -> FAIL)
5. Mixed-language content under target='mixed' -> PASS, and under target='th' -> FAIL
6. Proper nouns, organization names, and acronyms embedded in Thai -> PASS
7. Non-destructive Unicode NFC, Thai Sara Am (\u0e4d\u0e32 -> \u0e33), and zero-width char normalization
8. Empty and malformed control-character text -> FAIL
9. Ambiguous short/multilingual script content -> NEEDS_HUMAN_REVIEW / FAIL
10. All 10 UniversalSyntheticGenerator dataset types with language='th' -> 100% PASS with zero English prose leakage
11. LlmSyntheticEnhancer post-LLM language gate rejects English-leaking LLM patches
12. FastAPI /internal/v1/quality/* router internal key protection and batch contracts
"""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from src.config import settings
from src.main import app
from src.schemas.quality import (
    BatchLanguageValidationRequest,
    LanguageValidationOutcome,
    LanguageValidationRequest,
    RecordLanguageValidationItem,
    SupportedTargetLanguage,
)
from src.schemas.synthetic_universal import UniversalGenerateBatchRequest
from src.services.language_config import (
    LANGUAGE_POLICY_VERSION,
    LANGUAGE_VALIDATOR_VERSION,
    get_language_config,
    normalize_text_for_language_analysis,
)
from src.services.language_validator import LanguageConsistencyValidator
from src.services.llm_synthetic_enhancer import LlmSyntheticEnhancer
from src.services.universal_generator import UniversalSyntheticGenerator

VALID_KEY = settings.internal_service_key


def test_01_thai_only_text_passes_under_thai_target() -> None:
    req = LanguageValidationRequest(
        text=(
            "อธิบายแนวทางการวิเคราะห์ความเสี่ยงและการประสานงานกับผู้มีส่วนได้ส่วนเสีย "
            "เมื่อโครงการพัฒนาระบบหลักขององค์กรต้องเผชิญกับข้อจำกัดด้านเวลาและทรัพยากรอย่างจำกัด"
        ),
        target_language=SupportedTargetLanguage.TH,
        field_name="question_text",
        record_id="rec-th-pure-01",
    )
    res = LanguageConsistencyValidator.validate_text(req)
    assert res.outcome == LanguageValidationOutcome.PASS
    assert res.detected_primary_language == "th"
    assert res.metrics.thai_proportion >= 0.95
    assert res.metrics.english_unmasked_proportion == 0.0
    assert len(res.suspicious_segments) == 0
    assert res.policy_version == LANGUAGE_POLICY_VERSION
    assert res.validator_version == LANGUAGE_VALIDATOR_VERSION


def test_02_thai_with_allowed_technical_terms_passes_without_false_positive() -> None:
    req = LanguageValidationRequest(
        text=(
            "คุณออกแบบสถาปัตยกรรม REST API ที่ใช้ JWT ร่วมกับ PostgreSQL, Redis และ Docker "
            "บน Kubernetes เพื่อควบคุมค่าความหน่วงระดับ p99 และรักษามาตรฐาน SLA ตามกรอบ STAR อย่างไร?"
        ),
        target_language=SupportedTargetLanguage.TH,
        field_name="question_text",
        record_id="rec-th-tech-02",
    )
    res = LanguageConsistencyValidator.validate_text(req)
    assert res.outcome == LanguageValidationOutcome.PASS
    assert res.metrics.english_unmasked_proportion == 0.0
    assert len(res.suspicious_segments) == 0
    lowered_allowed = {t.lower() for t in res.allowed_terms_found}
    assert "rest api" in lowered_allowed
    assert "jwt" in lowered_allowed
    assert "postgresql" in lowered_allowed
    assert "kubernetes" in lowered_allowed
    assert "star" in lowered_allowed


def test_03_thai_target_with_unnecessary_english_sentences_fails() -> None:
    # Real pre-Stage-2 defect pattern observed in mixed resume/rubric records
    leaking_text = (
        "ผู้สมัครจบการศึกษาจาก มหาวิทยาลัยการกีฬาแห่งชาติ "
        "Results-oriented Software Engineer candidate with hands-on capability in TypeScript and system architecture."
    )
    res = LanguageConsistencyValidator.validate_text(
        LanguageValidationRequest(
            text=leaking_text,
            target_language=SupportedTargetLanguage.TH,
            field_name="professional_summary",
            record_id="rec-th-leak-03",
        )
    )
    assert res.outcome == LanguageValidationOutcome.FAIL
    assert len(res.suspicious_segments) >= 1
    assert any("Results-oriented" in seg.text or "candidate with" in seg.text for seg in res.suspicious_segments)

    # Pure English rubric sentence under target='th' must also FAIL
    pure_english_under_th = (
        "Comprehensive evaluation for Junior Software Engineer in technical interview context."
    )
    res_en = LanguageConsistencyValidator.validate_text(
        LanguageValidationRequest(
            text=pure_english_under_th,
            target_language=SupportedTargetLanguage.TH,
            field_name="question_context",
        )
    )
    assert res_en.outcome == LanguageValidationOutcome.FAIL


def test_04_english_text_under_english_target_and_thai_leakage_detection() -> None:
    res_ok = LanguageConsistencyValidator.validate_text(
        LanguageValidationRequest(
            text=(
                "Describe a high-stakes production outage where you led root-cause analysis, "
                "restored service availability within SLA, and implemented preventive guardrails."
            ),
            target_language=SupportedTargetLanguage.EN,
            field_name="question_text",
        )
    )
    assert res_ok.outcome == LanguageValidationOutcome.PASS
    assert res_ok.detected_primary_language == "en"

    res_thai_leak = LanguageConsistencyValidator.validate_text(
        LanguageValidationRequest(
            text="Describe your system architecture อธิบายสถาปัตยกรรมระบบและการจัดการฐานข้อมูลในองค์กรขนาดใหญ่",
            target_language=SupportedTargetLanguage.EN,
            field_name="question_text",
        )
    )
    assert res_thai_leak.outcome == LanguageValidationOutcome.FAIL
    assert res_thai_leak.reason_code == "UNEXPECTED_THAI_IN_ENGLISH_TARGET"


def test_05_mixed_language_mode_allows_bilingual_content_while_thai_mode_rejects() -> None:
    bilingual = (
        "อธิบายแนวทางการออกแบบระบบรองรับภาระงานสูง "
        "Please also explain how your team prioritizes reliability trade-offs during peak traffic."
    )
    res_mixed = LanguageConsistencyValidator.validate_text(
        LanguageValidationRequest(
            text=bilingual,
            target_language=SupportedTargetLanguage.MIXED,
        )
    )
    assert res_mixed.outcome == LanguageValidationOutcome.PASS

    res_th = LanguageConsistencyValidator.validate_text(
        LanguageValidationRequest(
            text=bilingual,
            target_language=SupportedTargetLanguage.TH,
        )
    )
    assert res_th.outcome == LanguageValidationOutcome.FAIL


def test_06_proper_nouns_and_acronyms_embedded_in_thai_pass() -> None:
    text = (
        "ผู้สมัครเคยร่วมโครงการวิจัยกับ NSTDA และทำงานพัฒนาระบบชำระเงินร่วมกับทีม SCB TechX "
        "โดยปฏิบัติตามมาตรฐาน ISO 27001 และ PDPA อย่างเคร่งครัดตลอดระยะเวลา 3 ปี"
    )
    res = LanguageConsistencyValidator.validate_text(
        LanguageValidationRequest(
            text=text,
            target_language=SupportedTargetLanguage.TH,
        )
    )
    assert res.outcome == LanguageValidationOutcome.PASS
    assert len(res.suspicious_segments) == 0


def test_07_thai_unicode_sara_am_and_zero_width_normalization_is_non_destructive() -> None:
    # Decomposed Sara Am (\u0e4d + \u0e32) + zero-width space (\u200b)
    raw_input = "การท\u0e4d\u0e32งานร่วมกับทีม\u200bและการก\u0e4d\u0e32หนดเป้าหมายคุณภาพข้อมูล"
    original_copy = str(raw_input)

    normalized, changed = normalize_text_for_language_analysis(raw_input)
    assert changed is True
    assert raw_input == original_copy  # Original string never mutated
    assert "\u0e4d\u0e32" not in normalized
    assert "\u200b" not in normalized
    assert "การทำงาน" in normalized
    assert "การกำหนด" in normalized

    res = LanguageConsistencyValidator.validate_text(
        LanguageValidationRequest(
            text=raw_input,
            target_language=SupportedTargetLanguage.TH,
        )
    )
    assert res.outcome == LanguageValidationOutcome.PASS
    assert res.metrics.unicode_normalized_differs is True


def test_08_empty_and_malformed_text_fail_deterministically() -> None:
    res_empty = LanguageConsistencyValidator.validate_text(
        LanguageValidationRequest(
            text="   \n\t  ",
            target_language=SupportedTargetLanguage.TH,
        )
    )
    assert res_empty.outcome == LanguageValidationOutcome.FAIL
    assert res_empty.reason_code == "EMPTY_CONTENT"

    res_ctrl = LanguageConsistencyValidator.validate_text(
        LanguageValidationRequest(
            text="ข้อมูลทดสอบ\x00ที่มีอักขระควบคุมเสียหาย",
            target_language=SupportedTargetLanguage.TH,
        )
    )
    assert res_ctrl.outcome == LanguageValidationOutcome.FAIL
    assert res_ctrl.reason_code == "MALFORMED_CONTROL_CHARACTERS"


def test_09_ambiguous_multilingual_or_borderline_text_triggers_human_review() -> None:
    # Pure technical acronym with zero Thai script under target='th' -> NEEDS_HUMAN_REVIEW
    res_tech_only = LanguageConsistencyValidator.validate_text(
        LanguageValidationRequest(
            text="SQL, REST API, JWT",
            target_language=SupportedTargetLanguage.TH,
        )
    )
    assert res_tech_only.outcome == LanguageValidationOutcome.NEEDS_HUMAN_REVIEW
    assert res_tech_only.reason_code == "TECHNICAL_OR_SHORT_TOKEN_WITHOUT_THAI"

    # Non-Thai/non-English script mixed in -> NEEDS_HUMAN_REVIEW or FAIL
    res_cjk = LanguageConsistencyValidator.validate_text(
        LanguageValidationRequest(
            text="อธิบายระบบฐานข้อมูล データベース設計と運用管理について説明してください",
            target_language=SupportedTargetLanguage.TH,
        )
    )
    assert res_cjk.outcome in (
        LanguageValidationOutcome.NEEDS_HUMAN_REVIEW,
        LanguageValidationOutcome.FAIL,
    )


@pytest.mark.parametrize(
    "dataset_type",
    [
        "profile",
        "resume",
        "interview_question",
        "interview_answer",
        "rubric_evaluation",
        "feedback",
        "scenario",
        "academic_cv",
        "portfolio",
        "supporting_doc",
    ],
)
def test_10_all_10_synthetic_generators_in_thai_pass_language_validator(
    dataset_type: str,
) -> None:
    req = UniversalGenerateBatchRequest(
        dataset_type=dataset_type,
        industry_key="technology",
        profession_key="software_engineer",
        profession_name="Software Engineer",
        interview_category="job_interview",
        seniority="Senior",
        language="th",
        difficulty="Senior",
        batch_size=2,
    )
    items = UniversalSyntheticGenerator.generate_batch(req)
    assert len(items) == 2

    for idx, payload in enumerate(items):
        # Verify synthetic provenance is always preserved
        assert payload["metadata"]["is_synthetic"] is True
        res = LanguageConsistencyValidator.validate_record(
            RecordLanguageValidationItem(
                record_id=f"syn-{dataset_type}-{idx}",
                target_language=SupportedTargetLanguage.TH,
                record_type=dataset_type,
                structured_payload=payload,
            )
        )
        assert res.outcome == LanguageValidationOutcome.PASS, (
            f"Generator '{dataset_type}' failed Thai language consistency: "
            f"{res.reason_code} | failed={res.failed_fields} | warn={res.warning_fields} | "
            f"suspicious={[s.model_dump() for s in res.suspicious_segments]}"
        )


def test_11_llm_synthetic_enhancer_rejects_english_leaking_llm_patch() -> None:
    req = UniversalGenerateBatchRequest(
        dataset_type="interview_question",
        industry_key="technology",
        profession_key="software_engineer",
        profession_name="Software Engineer",
        interview_category="job_interview",
        seniority="Senior",
        language="th",
        batch_size=1,
    )
    base_item = UniversalSyntheticGenerator.generate_interview_question(req)

    # 1) Simulate an English-leaking LLM patch for language='th' -> must be rejected
    english_patch = {
        "question": "Can you describe how you designed a distributed architecture under tight deadlines?",
        "intent_and_objective": "Assess distributed system trade-offs and leadership.",
    }
    rejected = LlmSyntheticEnhancer._apply_patch_and_validate(
        base_item, english_patch, "interview_question", "th"
    )
    assert rejected["question"] == base_item["question"]

    # 2) Simulate a valid Thai LLM patch with technical terms -> must be accepted
    valid_thai_patch = {
        "question": "คุณเคยออกแบบสถาปัตยกรรม REST API และฐานข้อมูล PostgreSQL เพื่อรองรับภาระงานสูงภายใต้ข้อจำกัดเวลาที่เร่งด่วนอย่างไร?",
        "intent_and_objective": "ประเมินการตัดสินใจเชิงสถาปัตยกรรมและการบริหารความเสี่ยงในระบบจริง",
    }
    accepted = LlmSyntheticEnhancer._apply_patch_and_validate(
        base_item, valid_thai_patch, "interview_question", "th"
    )
    assert accepted["question"] == valid_thai_patch["question"]
    assert accepted["metadata"]["is_synthetic"] is True

    # 3) Verify centralized system prompt enforces Thai rules
    cfg_th = get_language_config("th")
    assert "ภาษาไทย" in cfg_th.system_prompt_instruction


def test_12_fastapi_quality_router_security_and_batch_contract() -> None:
    client = TestClient(app)

    bad_res = client.get(
        "/internal/v1/quality/language-policies",
        headers={"x-internal-service-key": "wrong-key"},
    )
    assert bad_res.status_code == 401

    pol_res = client.get(
        "/internal/v1/quality/language-policies",
        headers={"x-internal-service-key": VALID_KEY},
    )
    assert pol_res.status_code == 200
    policies = pol_res.json()
    assert policies["policy_version"] == LANGUAGE_POLICY_VERSION
    assert "th" in policies["languages"]

    single_res = client.post(
        "/internal/v1/quality/validate-language",
        headers={"x-internal-service-key": VALID_KEY},
        json={
            "text": "อธิบายการออกแบบระบบฐานข้อมูล PostgreSQL เพื่อรองรับธุรกรรมจำนวนมาก",
            "target_language": "th",
        },
    )
    assert single_res.status_code == 200
    assert single_res.json()["outcome"] == "PASS"

    rec_res = client.post(
        "/internal/v1/quality/validate-record-language",
        headers={"x-internal-service-key": VALID_KEY},
        json={
            "record_id": "rec-router-1",
            "target_language": "th",
            "original_text": "Results-oriented engineer with strong leadership skills.",
        },
    )
    assert rec_res.status_code == 200
    assert rec_res.json()["outcome"] == "FAIL"

    batch_res = client.post(
        "/internal/v1/quality/validate-language-batch",
        headers={"x-internal-service-key": VALID_KEY},
        json={
            "target_language": "th",
            "items": [
                {
                    "record_id": "b-1",
                    "target_language": "th",
                    "original_text": "อธิบายการใช้ REST API และ Docker ในการพัฒนาระบบงานวิศวกรรมซอฟต์แวร์",
                },
                {
                    "record_id": "b-2",
                    "target_language": "th",
                    "original_text": "This entire response was accidentally generated in English instead of Thai.",
                },
            ],
        },
    )
    assert batch_res.status_code == 200
    bjson = batch_res.json()
    assert bjson["summary"]["total_records"] == 2
    assert bjson["summary"]["pass_count"] == 1
    assert bjson["summary"]["fail_count"] == 1
    assert bjson["summary"]["consistency_rate"] == 50.0
    assert bjson["summary"]["english_sentence_leakage_count"] == 1
