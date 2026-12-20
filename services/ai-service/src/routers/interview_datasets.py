"""Internal FastAPI Router for DS01–DS06 Validation, NFR02 Calibration & Option A Drafting."""

from __future__ import annotations

import hmac
from typing import Any, Dict, List

from fastapi import APIRouter, Header, HTTPException, status

from src.config import settings
from src.schemas.interview_datasets import (
    CalibrateNfr02Request,
    CalibrateNfr02Response,
    DraftInterviewItemRequest,
    DraftInterviewItemResponse,
    DS03InterviewQuestion,
    DS05ReferenceAnswer,
    ValidateBundleRequest,
    ValidateBundleResponse,
)
from src.schemas.quality import LanguageValidationOutcome, LanguageValidationRequest, SupportedTargetLanguage
from src.services.interview_dataset_validator import (
    compute_nfr02_calibration,
    validate_interview_bundle,
)
from src.services.multidimensional_evaluator import (
    DedupFindingOutput,
    DedupQuestionInput,
    EvaluateEvidenceRequest,
    EvaluateEvidenceResponse,
    analyze_question_batch_dedup,
    evaluate_evidence_signals,
)
from src.services.language_validator import LanguageConsistencyValidator
from src.services.llm_provider import (
    LlmProviderError,
    LlmProviderGateway,
    LlmProviderUnavailableError,
)
from src.services.prompt_registry import get_prompt, list_prompts

router = APIRouter(
    prefix="/internal/v1/interview-datasets",
    tags=["Interview Datasets DS01–DS06 (Internal)"],
)


def _verify_internal_key(x_internal_service_key: str = Header(default="")) -> None:
    if (not settings.internal_service_key.strip() or not x_internal_service_key.strip()
        or x_internal_service_key == settings.gpu_training_worker_token) or not hmac.compare_digest(
        x_internal_service_key.encode("utf-8"), settings.internal_service_key.encode("utf-8")
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid internal service key",
        )


@router.get("/prompts")
def list_registered_prompts(
    x_internal_service_key: str = Header(default=""),
) -> List[Dict[str, str]]:
    _verify_internal_key(x_internal_service_key)
    return [
        {
            "prompt_key": p.prompt_key,
            "version": p.version,
            "description": p.description,
            "prompt_hash": p.prompt_hash,
        }
        for p in list_prompts()
    ]


@router.post("/validate-bundle", response_model=ValidateBundleResponse)
def validate_ds_bundle(
    request: ValidateBundleRequest,
    x_internal_service_key: str = Header(default=""),
) -> ValidateBundleResponse:
    _verify_internal_key(x_internal_service_key)
    return validate_interview_bundle(request)


@router.post("/calibrate-nfr02", response_model=CalibrateNfr02Response)
def calibrate_nfr02(
    request: CalibrateNfr02Request,
    x_internal_service_key: str = Header(default=""),
) -> CalibrateNfr02Response:
    _verify_internal_key(x_internal_service_key)
    return compute_nfr02_calibration(request)


@router.post("/draft-item", response_model=DraftInterviewItemResponse)
def draft_interview_item(
    request: DraftInterviewItemRequest,
    x_internal_service_key: str = Header(default=""),
) -> DraftInterviewItemResponse:
    """Option A LLM-assisted drafting for DS03/DS05. Always forces PENDING_REVIEW."""
    _verify_internal_key(x_internal_service_key)
    gateway = LlmProviderGateway.from_settings()
    if not gateway.has_configured_provider():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No LLM provider configured (GEMINI_API_KEY / OPENAI_API_KEY missing).",
        )

    try:
        if request.target_family == "DS03_QUESTION_BANK":
            spec = get_prompt("ds03_question_draft")
            user_prompt = spec.template.format(
                role_id=request.role_id,
                career_stage=request.career_stage.value,
                question_type=request.question_type.value,
                competency_id=request.competency_id,
                difficulty=request.difficulty.value,
                locale=request.locale,
                topic_summary=request.topic_summary,
            )
            result = gateway.invoke_json(
                "Return valid JSON only for InterviewX DS03.",
                user_prompt,
                temperature=0.3,
                prompt_version=spec.version,
            )
            parsed = result.parsed_json or {}
            validated = DS03InterviewQuestion(
                question_id="DRAFT-PENDING",
                role_id=request.role_id,
                career_stage=request.career_stage,
                question_type=request.question_type,
                competency_id=request.competency_id,
                difficulty=request.difficulty,
                locale=request.locale,
                question_text=str(parsed.get("question_text", "")),
                expected_concepts=[str(x) for x in parsed.get("expected_concepts", [])],
                follow_up_questions=[str(x) for x in parsed.get("follow_up_questions", [])],
                review_status="PENDING_REVIEW",
            )
            text_to_check = validated.question_text
            draft_payload: Dict[str, Any] = validated.model_dump(mode="json")
        else:
            spec = get_prompt("ds05_reference_answer_draft")
            user_prompt = spec.template.format(
                question_text=request.question_text or request.topic_summary,
                expected_concepts=request.expected_concepts,
                locale=request.locale,
                answer_structure=request.answer_structure,
            )
            result = gateway.invoke_json(
                "Return valid JSON only for InterviewX DS05.",
                user_prompt,
                temperature=0.3,
                prompt_version=spec.version,
            )
            parsed = result.parsed_json or {}
            validated_ref = DS05ReferenceAnswer(
                reference_id="DRAFT-REF-PENDING",
                question_id="DRAFT-PENDING",
                locale=request.locale,
                reference_answer=str(parsed.get("reference_answer", "")),
                expected_concepts=request.expected_concepts or [request.topic_summary],
                key_points=[str(x) for x in parsed.get("key_points", [])],
                answer_structure=request.answer_structure,
                star_components=parsed.get("star_components"),
                acceptable_alternatives=[str(x) for x in parsed.get("acceptable_alternatives", [])],
                common_mistakes=[str(x) for x in parsed.get("common_mistakes", [])],
                validation_status="PENDING_REVIEW",
            )
            text_to_check = validated_ref.reference_answer
            draft_payload = validated_ref.model_dump(mode="json")

        # Enforce Thai/English language policy
        target_lang = SupportedTargetLanguage.TH if request.locale == "th" else SupportedTargetLanguage.EN
        lang_res = LanguageConsistencyValidator.validate_text(
            LanguageValidationRequest(text=text_to_check, target_language=target_lang)
        )
        if lang_res.outcome == LanguageValidationOutcome.FAIL:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail=f"Drafted content failed language policy ({lang_res.reason_code}).",
            )

        return DraftInterviewItemResponse(
            target_family=request.target_family,
            review_status="PENDING_REVIEW",
            provider=result.provider,
            model_name=result.model_name,
            prompt_version=result.prompt_version,
            prompt_hash=result.prompt_hash,
            usage={
                "prompt_tokens": result.usage.prompt_tokens,
                "completion_tokens": result.usage.completion_tokens,
                "total_tokens": result.usage.total_tokens,
                "estimated_usd": result.usage.estimated_usd,
                "latency_ms": result.latency_ms,
                "pii_redactions_applied": result.pii_redactions_applied,
            },
            draft_payload=draft_payload,
        )
    except LlmProviderUnavailableError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc
    except (LlmProviderError, ValueError) as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc


@router.post("/evaluate-evidence", response_model=EvaluateEvidenceResponse)
def evaluate_answer_evidence(
    request: EvaluateEvidenceRequest,
    x_internal_service_key: str = Header(default=""),
) -> EvaluateEvidenceResponse:
    """Strictly evidence-based multi-dimensional signal evaluation (STAR + Non-STAR; never infers absent evidence)."""
    _verify_internal_key(x_internal_service_key)
    return evaluate_evidence_signals(request)


@router.post("/deduplicate", response_model=List[DedupFindingOutput])
def deduplicate_interview_questions(
    items: List[DedupQuestionInput],
    x_internal_service_key: str = Header(default=""),
) -> List[DedupFindingOutput]:
    """Multi-stage deduplication & role-masked generic template detection for interview questions."""
    _verify_internal_key(x_internal_service_key)
    return analyze_question_batch_dedup(items)
