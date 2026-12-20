"""FastAPI Router for InterviewX LLM Answer Evaluation (/api/v1/interview/evaluate)."""

from __future__ import annotations

import hmac
from collections.abc import AsyncIterator

from fastapi import APIRouter, Depends, Header, HTTPException, status

from src.config import settings
from src.schemas.interview_evaluation import (
    InterviewEvaluateRequest,
    InterviewEvaluateResponse,
)
from src.services.llm_service import (
    LlmConfigurationError,
    LlmConnectionError,
    LlmJsonParseError,
    LlmSchemaValidationError,
    LlmService,
    LlmTimeoutError,
    LlmUpstreamError,
)

router = APIRouter(
    prefix="/api/v1/interview",
    tags=["Interview Evaluation"],
)


def verify_internal_key(x_internal_service_key: str = Header(default="")) -> None:
    if (not settings.internal_service_key.strip() or not x_internal_service_key.strip()
        or x_internal_service_key == settings.gpu_training_worker_token) or not hmac.compare_digest(
        x_internal_service_key.encode("utf-8"), settings.internal_service_key.encode("utf-8")
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid internal service key",
        )


async def get_llm_service() -> AsyncIterator[LlmService]:
    try:
        service = LlmService.from_settings()
    except LlmConfigurationError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"error_code": exc.error_code, "message": str(exc)},
        ) from exc

    async with service:
        yield service


@router.post(
    "/evaluate",
    response_model=InterviewEvaluateResponse,
    summary="Evaluate a candidate's interview answer using the configured LLM",
    dependencies=[Depends(verify_internal_key)],
)
async def evaluate_interview_answer(
    request: InterviewEvaluateRequest,
    llm_service: LlmService = Depends(get_llm_service),
) -> InterviewEvaluateResponse:
    """Receive question, candidate_answer, and rubric from NestJS and return structured JSON evaluation."""
    try:
        return await llm_service.evaluate_interview_answer(request)
    except LlmTimeoutError as exc:
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail={"error_code": exc.error_code, "message": str(exc)},
        ) from exc
    except LlmSchemaValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail={
                "error_code": exc.error_code,
                "message": str(exc),
                "validation_errors": exc.validation_errors,
            },
        ) from exc
    except LlmJsonParseError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail={"error_code": exc.error_code, "message": str(exc)},
        ) from exc
    except LlmConnectionError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"error_code": exc.error_code, "message": str(exc)},
        ) from exc
    except LlmUpstreamError as exc:
        http_status = (
            status.HTTP_429_TOO_MANY_REQUESTS
            if exc.status_code == status.HTTP_429_TOO_MANY_REQUESTS
            else status.HTTP_502_BAD_GATEWAY
        )
        raise HTTPException(
            status_code=http_status,
            detail={
                "error_code": exc.error_code,
                "message": str(exc),
                "upstream_status": exc.status_code,
            },
        ) from exc
    except LlmConfigurationError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"error_code": exc.error_code, "message": str(exc)},
        ) from exc
