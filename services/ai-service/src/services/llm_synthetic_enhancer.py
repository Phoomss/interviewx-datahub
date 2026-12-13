import json
import logging
from typing import Any, Dict, Type

from pydantic import BaseModel

from src.config import settings
from src.services.llm_provider import GeminiLlmProvider, OpenAiLlmProvider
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
        provider = GeminiLlmProvider(api_key=settings.gemini_api_key, timeout_seconds=15.0)
        result = provider.invoke(
            cfg.system_prompt_instruction,
            cls._build_prompt(item, req),
            temperature=0.7,
            json_mode=True,
            prompt_version="1.0.0",
        )
        return cls._apply_patch_and_validate(item, result.parsed_json or {}, dt, req.language)

    @classmethod
    def _enhance_openai(
        cls, item: Dict[str, Any], req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        dt = req.dataset_type.lower()
        if dt not in SCHEMA_MAP:
            return item

        cfg = get_language_config(req.language)
        provider = OpenAiLlmProvider(api_key=settings.openai_api_key, timeout_seconds=15.0)
        result = provider.invoke(
            cfg.system_prompt_instruction,
            cls._build_prompt(item, req),
            temperature=0.7,
            json_mode=True,
            prompt_version="1.0.0",
        )
        return cls._apply_patch_and_validate(item, result.parsed_json or {}, dt, req.language)

    @classmethod
    def enhance_with_blueprint(
        cls,
        item: Dict[str, Any],
        req: UniversalGenerateBatchRequest,
        blueprint: Any,
        covered_items: Any = None,
    ) -> Dict[str, Any]:
        """Blueprint-constrained LLM enhancement avoiding already-covered focuses and questions."""
        if not settings.gemini_api_key and not settings.openai_api_key:
            return item

        covered_focuses = [
            str(x.get("assessment_focus") or "")
            for x in (covered_items or [])
            if isinstance(x, dict) and x.get("assessment_focus")
        ]
        covered_questions = [
            str(x.get("question") or "")[:140]
            for x in (covered_items or [])
            if isinstance(x, dict) and x.get("question")
        ]
        blueprint_context = (
            f"\nAssigned Blueprint Constraints (MUST FOLLOW STRICTLY):\n"
            f"- Primary Skill: {getattr(blueprint, 'primary_skill', '')}\n"
            f"- Subskill: {getattr(blueprint, 'subskill', '')}\n"
            f"- Assessment Focus: {getattr(blueprint, 'assessment_focus', '')}\n"
            f"- Required Intent: {getattr(blueprint, 'question_intent', '')}\n"
            f"- Evaluation Framework: {getattr(blueprint, 'applicable_evaluation_framework', 'TECHNICAL')}\n"
            f"- Scenario Context: {getattr(blueprint, 'scenario_context', '')}\n"
            f"- Already Covered Focuses (DO NOT REPEAT): {', '.join(covered_focuses) or 'None'}\n"
            f"- Already Generated Questions (DO NOT PARAPHRASE OR REPEAT INTENT): {covered_questions}\n"
        )
        enriched_item = dict(item)
        enriched_item["_blueprint_prompt_context"] = blueprint_context
        enhanced = cls.enhance_if_configured(enriched_item, req)
        enhanced.pop("_blueprint_prompt_context", None)
        return enhanced

    @classmethod
    def _build_prompt(cls, item: Dict[str, Any], req: UniversalGenerateBatchRequest) -> str:
        dt = req.dataset_type.lower()
        cfg = get_language_config(req.language)
        is_th = cfg.code == "th"
        prof_label = localize_profession_th(req.profession_name) if is_th else req.profession_name
        ind_label = localize_industry_th(req.industry_key) if is_th else req.industry_key
        sen_label = localize_seniority_th(req.seniority) if is_th else req.seniority
        rules_bullet = "\n".join(f"- {r}" for r in cfg.generation_rules)
        bp_ctx = str(item.get("_blueprint_prompt_context") or "")

        if is_th:
            if dt == "interview_question":
                return (
                    f"สร้างคำถามสัมภาษณ์เชิงลึกสำหรับตำแหน่ง '{prof_label}' ในกลุ่มอุตสาหกรรม '{ind_label}' ({sen_label})\n"
                    f"คำถามตั้งต้น: {item.get('question', '')}\n"
                    f"{bp_ctx}\n"
                    f"ข้อกำหนดด้านภาษา:\n{rules_bullet}\n"
                    f"ส่งคืน JSON ที่มีคีย์ต่อไปนี้เป็นภาษาไทยทั้งหมด:\n"
                    f"- 'question': คำถามสัมภาษณ์ภาษาไทยที่ตรงตาม Assessment Focus และไม่ซ้ำคำถามก่อนหน้า (string)\n"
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
                f"{bp_ctx}\n"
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
