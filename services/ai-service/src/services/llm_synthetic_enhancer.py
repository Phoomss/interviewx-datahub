import json
import logging
import urllib.request
import urllib.error
from typing import Dict, Any, Type
from pydantic import BaseModel

from src.config import settings
from src.schemas.synthetic_universal import (
    UniversalGenerateBatchRequest,
    InterviewQuestionData,
    InterviewAnswerData,
    ScenarioBasedData,
    FeedbackData,
)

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
        """
        Enhances generated synthetic records with deep LLM variations if Gemini or OpenAI
        API keys are present. Validates patched output with Pydantic before returning,
        falling back cleanly to taxonomy-generated data on error or validation failure.
        """
        if not settings.gemini_api_key and not settings.openai_api_key:
            return item

        try:
            if settings.gemini_api_key:
                return cls._enhance_gemini(item, req)
            elif settings.openai_api_key:
                return cls._enhance_openai(item, req)
        except Exception as e:
            logger.warning(f"LLM synthetic enhancement failed ({e}); retaining taxonomy-generated record.")
            return item

        return item

    @classmethod
    def _enhance_gemini(
        cls, item: Dict[str, Any], req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        dt = req.dataset_type.lower()
        if dt not in SCHEMA_MAP:
            return item

        prompt = cls._build_prompt(item, req)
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
            return cls._apply_patch_and_validate(item, patch, dt)

    @classmethod
    def _enhance_openai(
        cls, item: Dict[str, Any], req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        dt = req.dataset_type.lower()
        if dt not in SCHEMA_MAP:
            return item

        prompt = cls._build_prompt(item, req)
        url = "https://api.openai.com/v1/chat/completions"
        payload = {
            "model": "gpt-4o-mini",
            "messages": [
                {"role": "system", "content": "You are a synthetic dataset generation engine. Return valid JSON only."},
                {"role": "user", "content": prompt},
            ],
            "temperature": 0.7,
            "response_format": {"type": "json_object"},
        }

        req_http = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {settings.openai_api_key}"},
            method="POST",
        )

        with urllib.request.urlopen(req_http, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            content = data.get("choices", [{}])[0].get("message", {}).get("content", "")
            patch = json.loads(content)
            return cls._apply_patch_and_validate(item, patch, dt)

    @classmethod
    def _build_prompt(cls, item: Dict[str, Any], req: UniversalGenerateBatchRequest) -> str:
        dt = req.dataset_type.lower()
        lang_note = "Respond in Thai." if req.language == "th" else "Respond in English."
        if dt == "interview_question":
            return (
                f"You are creating a rigorous interview question for profession '{req.profession_name}' in industry '{req.industry_key}'.\n"
                f"Seniority: {req.seniority}. Format: {req.interview_subcategory or req.interview_category}.\n"
                f"Base question: {item.get('question', '')}\n"
                f"{lang_note}\n"
                f"Return JSON with exact keys:\n"
                f"- 'question': sophisticated, realistic interview question (string)\n"
                f"- 'intent_and_objective': key competencies and reasoning being assessed (string)\n"
                f"- 'sample_follow_ups': array of 3 realistic follow-up questions (string[])"
            )
        elif dt == "interview_answer":
            quality = req.custom_parameters.get("answer_quality", "Good") if req.custom_parameters else "Good"
            return (
                f"You are creating a realistic candidate answer for profession '{req.profession_name}'.\n"
                f"Question: {item.get('question', '')}\n"
                f"Candidate Quality Level: {quality} (Poor/Average/Good/Excellent/Incomplete/Irrelevant).\n"
                f"{lang_note}\n"
                f"Return JSON with exact keys:\n"
                f"- 'answer_text': candidate speech in STAR format reflecting '{quality}' quality (string)\n"
                f"- 'key_strengths': array of 2-3 specific strengths (string[])\n"
                f"- 'weaknesses_or_gaps': array of 1-3 concrete gaps (string[])"
            )
        elif dt == "scenario":
            return (
                f"Create a high-stakes professional dilemma for '{req.profession_name}'.\n"
                f"Industry: {req.industry_key}. Seniority: {req.seniority}.\n"
                f"{lang_note}\n"
                f"Return JSON with exact keys:\n"
                f"- 'scenario_title': compelling title (string)\n"
                f"- 'scenario_context': realistic operational setting (string)\n"
                f"- 'problem_statement': detailed crisis or strategic problem (string)\n"
                f"- 'ethical_or_professional_dilemma': core ethical or strategic tension (string)"
            )
        elif dt == "feedback":
            return (
                f"Create constructive interview coaching feedback for '{req.profession_name}' ({req.seniority}) in '{req.industry_key}'.\n"
                f"Context: {item.get('interview_context', req.interview_category)}.\n"
                f"{lang_note}\n"
                f"Return JSON with exact keys:\n"
                f"- 'overall_summary': balanced executive summary (string)\n"
                f"- 'strengths': array of 3 concrete strengths (string[])\n"
                f"- 'areas_for_improvement': array of 2-3 improvement areas (string[])\n"
                f"- 'actionable_coaching_tips': array of 3 actionable coaching tips (string[])"
            )
        return "Return an empty JSON object {}."

    @classmethod
    def _apply_patch_and_validate(
        cls, item: Dict[str, Any], patch: Dict[str, Any], dt: str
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
            candidate["metadata"]["generation_version"] = "2.5.0-llm-augmented"

        if schema_cls:
            validated = schema_cls.model_validate(candidate)
            return validated.model_dump()
        return candidate
