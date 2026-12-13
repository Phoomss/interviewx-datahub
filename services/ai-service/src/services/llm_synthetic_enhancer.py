import json
import logging
import urllib.error
import urllib.request
from typing import Any, Dict, Type

from pydantic import BaseModel

from src.config import settings
from src.schemas.quality import (
    LanguageValidationOutcome,
    RecordLanguageValidationItem,
    SupportedTargetLanguage,
)
from src.schemas.synthetic_universal import (
    FeedbackData,
    InterviewAnswerData,
    InterviewQuestionData,
    ScenarioBasedData,
    UniversalGenerateBatchRequest,
)
from src.services.language_config import (
    get_language_config,
    localize_industry_th,
    localize_profession_th,
    localize_seniority_th,
)
from src.services.language_validator import LanguageConsistencyValidator

logger = logging.getLogger("LlmSyntheticEnhancer")

SCHEMA_MAP: Dict[str, Type[BaseModel]] = {
    "interview_question": InterviewQuestionData,
    "interview_answer": InterviewAnswerData,
    "scenario": ScenarioBasedData,
    "feedback": FeedbackData,
}


class LlmSyntheticEnhancer:
    @classmethod
    def enhance_if_configured(
        cls, item: Dict[str, Any], req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        """Enhances generated synthetic records with LLM variations if API keys are present.

        Enforces both Pydantic v2 schema validation AND centralized LanguageConsistencyValidator:
        if an LLM injects unnecessary English sentences into a Thai-targeted record, the patch is
        rejected and the validated base record is preserved untouched.
        """
        if not settings.gemini_api_key and not settings.openai_api_key:
            return item

        try:
            if settings.gemini_api_key:
                return cls._enhance_gemini(item, req)
            if settings.openai_api_key:
                return cls._enhance_openai(item, req)
        except Exception as e:
            logger.warning(
                f"LLM synthetic enhancement failed ({e}); retaining deterministic taxonomy record."
            )
            return item

        return item

    @classmethod
    def _enhance_gemini(
        cls, item: Dict[str, Any], req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        dt = req.dataset_type.lower()
        if dt not in SCHEMA_MAP:
            return item

        cfg = get_language_config(req.language)
        prompt = f"{cfg.system_prompt_instruction}\n\n{cls._build_prompt(item, req)}"
        url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "temperature": 0.7,
                "responseMimeType": "application/json",
            },
        }

        req_http = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": settings.gemini_api_key,
            },
            method="POST",
        )

        with urllib.request.urlopen(req_http, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            candidate = data.get("candidates", [{}])[0]
            text_resp = candidate.get("content", {}).get("parts", [{}])[0].get("text", "")
            patch = json.loads(text_resp)
            return cls._apply_patch_and_validate(item, patch, dt, req.language)

    @classmethod
    def _enhance_openai(
        cls, item: Dict[str, Any], req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        dt = req.dataset_type.lower()
        if dt not in SCHEMA_MAP:
            return item

        cfg = get_language_config(req.language)
        prompt = cls._build_prompt(item, req)
        url = "https://api.openai.com/v1/chat/completions"
        payload = {
            "model": "gpt-4o-mini",
            "messages": [
                {"role": "system", "content": cfg.system_prompt_instruction},
                {"role": "user", "content": prompt},
            ],
            "temperature": 0.7,
            "response_format": {"type": "json_object"},
        }

        req_http = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {settings.openai_api_key}",
            },
            method="POST",
        )

        with urllib.request.urlopen(req_http, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            content = data.get("choices", [{}])[0].get("message", {}).get("content", "")
            patch = json.loads(content)
            return cls._apply_patch_and_validate(item, patch, dt, req.language)

    @classmethod
    def _build_prompt(cls, item: Dict[str, Any], req: UniversalGenerateBatchRequest) -> str:
        dt = req.dataset_type.lower()
        cfg = get_language_config(req.language)
        is_th = cfg.code == "th"
        prof_label = localize_profession_th(req.profession_name) if is_th else req.profession_name
        ind_label = localize_industry_th(req.industry_key) if is_th else req.industry_key
        sen_label = localize_seniority_th(req.seniority) if is_th else req.seniority
        rules_bullet = "\n".join(f"- {r}" for r in cfg.generation_rules)

        if is_th:
            if dt == "interview_question":
                return (
                    f"สร้างคำถามสัมภาษณ์เชิงลึกสำหรับตำแหน่ง '{prof_label}' ในกลุ่มอุตสาหกรรม '{ind_label}' ({sen_label})\n"
                    f"คำถามตั้งต้น: {item.get('question', '')}\n"
                    f"ข้อกำหนดด้านภาษา:\n{rules_bullet}\n"
                    f"ส่งคืน JSON ที่มีคีย์ต่อไปนี้เป็นภาษาไทยทั้งหมด:\n"
                    f"- 'question': คำถามสัมภาษณ์ภาษาไทยที่สมจริงและเจาะลึก (string)\n"
                    f"- 'intent_and_objective': วัตถุประสงค์และสมรรถนะที่ต้องการวัดผลเป็นภาษาไทย (string)\n"
                    f"- 'sample_follow_ups': คำถามเจาะลึกต่อเนื่องเป็นภาษาไทย 3 ข้อ (string[])"
                )
            if dt == "interview_answer":
                quality = (
                    req.custom_parameters.get("answer_quality", "Good")
                    if req.custom_parameters
                    else "Good"
                )
                return (
                    f"สร้างคำตอบสัมภาษณ์ของผู้สมัครในตำแหน่ง '{prof_label}' ({sen_label})\n"
                    f"คำถาม: {item.get('question', '')}\n"
                    f"ระดับคุณภาพคำตอบ: {quality}\n"
                    f"ข้อกำหนดด้านภาษา:\n{rules_bullet}\n"
                    f"ส่งคืน JSON ที่มีคีย์ต่อไปนี้เป็นภาษาไทยทั้งหมด:\n"
                    f"- 'answer_text': คำตอบผู้สมัครเป็นภาษาไทยตามระดับคุณภาพ '{quality}' (string)\n"
                    f"- 'key_strengths': จุดเด่นของคำตอบเป็นภาษาไทย 2-3 ข้อ (string[])\n"
                    f"- 'weaknesses_or_gaps': จุดที่ควรปรับปรุงเป็นภาษาไทย 1-3 ข้อ (string[])"
                )
            if dt == "scenario":
                return (
                    f"สร้างสถานการณ์จำลองเชิงจริยธรรมและการตัดสินใจในภาวะวิกฤตสำหรับ '{prof_label}' ({sen_label}) ด้าน '{ind_label}'\n"
                    f"ข้อกำหนดด้านภาษา:\n{rules_bullet}\n"
                    f"ส่งคืน JSON ที่มีคีย์ต่อไปนี้เป็นภาษาไทยทั้งหมด:\n"
                    f"- 'scenario_title': ชื่อสถานการณ์ภาษาไทย (string)\n"
                    f"- 'scenario_context': บริบทเหตุการณ์สมจริงเป็นภาษาไทย (string)\n"
                    f"- 'problem_statement': โจทย์ปัญหาสำคัญที่ต้องตัดสินใจเป็นภาษาไทย (string)\n"
                    f"- 'ethical_or_professional_dilemma': ประเด็นความขัดแย้งเชิงจริยธรรมหรือวิชาชีพเป็นภาษาไทย (string)"
                )
            if dt == "feedback":
                return (
                    f"สร้างรายงานข้อเสนอแนะและการโค้ชหลังสัมภาษณ์สำหรับ '{prof_label}' ({sen_label}) ด้าน '{ind_label}'\n"
                    f"ข้อกำหนดด้านภาษา:\n{rules_bullet}\n"
                    f"ส่งคืน JSON ที่มีคีย์ต่อไปนี้เป็นภาษาไทยทั้งหมด:\n"
                    f"- 'overall_summary': บทสรุปภาพรวมเป็นภาษาไทย (string)\n"
                    f"- 'strengths': จุดแข็งเป็นภาษาไทย 3 ข้อ (string[])\n"
                    f"- 'areas_for_improvement': จุดที่ต้องพัฒนาเป็นภาษาไทย 2-3 ข้อ (string[])\n"
                    f"- 'actionable_coaching_tips': คำแนะนำเชิงปฏิบัติเป็นภาษาไทย 3 ข้อ (string[])"
                )
            return "{}"

        # English / Mixed prompt branch
        if dt == "interview_question":
            return (
                f"Create a rigorous interview question for profession '{req.profession_name}' in industry '{req.industry_key}'.\n"
                f"Seniority: {req.seniority}. Format: {req.interview_subcategory or req.interview_category}.\n"
                f"Base question: {item.get('question', '')}\n"
                f"Language rules:\n{rules_bullet}\n"
                f"Return JSON with exact keys: 'question', 'intent_and_objective', 'sample_follow_ups' (string[3])."
            )
        if dt == "interview_answer":
            quality = (
                req.custom_parameters.get("answer_quality", "Good")
                if req.custom_parameters
                else "Good"
            )
            return (
                f"Create a realistic candidate answer for profession '{req.profession_name}'.\n"
                f"Question: {item.get('question', '')}\n"
                f"Candidate Quality Level: {quality}.\n"
                f"Language rules:\n{rules_bullet}\n"
                f"Return JSON with exact keys: 'answer_text', 'key_strengths' (string[]), 'weaknesses_or_gaps' (string[])."
            )
        if dt == "scenario":
            return (
                f"Create a high-stakes professional dilemma for '{req.profession_name}' in '{req.industry_key}' ({req.seniority}).\n"
                f"Language rules:\n{rules_bullet}\n"
                f"Return JSON with exact keys: 'scenario_title', 'scenario_context', 'problem_statement', 'ethical_or_professional_dilemma'."
            )
        if dt == "feedback":
            return (
                f"Create constructive interview coaching feedback for '{req.profession_name}' ({req.seniority}) in '{req.industry_key}'.\n"
                f"Language rules:\n{rules_bullet}\n"
                f"Return JSON with exact keys: 'overall_summary', 'strengths' (string[]), 'areas_for_improvement' (string[]), 'actionable_coaching_tips' (string[])."
            )
        return "{}"

    @classmethod
    def _apply_patch_and_validate(
        cls, item: Dict[str, Any], patch: Dict[str, Any], dt: str, target_lang: str = "en"
    ) -> Dict[str, Any]:
        if not isinstance(patch, dict):
            return item

        candidate = json.loads(json.dumps(item))
        schema_cls = SCHEMA_MAP.get(dt)
        allowed_keys = set(schema_cls.model_fields.keys()) if schema_cls else set()

        for k, v in patch.items():
            if v is not None and v != "" and k != "metadata" and (not allowed_keys or k in allowed_keys):
                candidate[k] = v

        if "metadata" in candidate and isinstance(candidate["metadata"], dict):
            candidate["metadata"]["is_synthetic"] = True
            candidate["metadata"]["generation_version"] = "2.6.0-llm-lang-validated"

        if schema_cls:
            validated_model = schema_cls.model_validate(candidate)
            dumped = validated_model.model_dump()
        else:
            dumped = candidate

        # Enforce deterministic LanguageConsistencyValidator gate before accepting LLM patch
        lang_enum = (
            SupportedTargetLanguage.TH
            if (target_lang or "").lower().startswith("th")
            else (
                SupportedTargetLanguage.EN
                if (target_lang or "").lower().startswith("en")
                else SupportedTargetLanguage.MIXED
            )
        )
        lang_check = LanguageConsistencyValidator.validate_record(
            RecordLanguageValidationItem(
                record_id="llm-patch-check",
                target_language=lang_enum,
                record_type=dt,
                structured_payload=dumped,
            )
        )
        if lang_check.outcome == LanguageValidationOutcome.FAIL:
            logger.warning(
                f"Rejected LLM patch for '{dt}' due to language policy violation ({lang_check.reason_code}: {lang_check.explanation})."
            )
            return item

        return dumped
