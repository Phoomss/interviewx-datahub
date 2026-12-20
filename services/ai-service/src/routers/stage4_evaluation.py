"""Internal FastAPI Router for Stage 4 Inference, Ollama, Evaluation & Benchmarking."""

from __future__ import annotations

import hmac
from fastapi import APIRouter, Depends, Header, HTTPException, status
from fastapi.responses import StreamingResponse

from src.config import settings
from src.schemas.stage4_evaluation import (
    BaseVsFineTunedRequest,
    BaseVsFineTunedResponse,
    OllamaCompatibilityRequest,
    OllamaCompatibilityResponse,
    OllamaHealthResponse,
    OllamaModelsResponse,
    ScoreRecordsRequest,
    ScoreRecordsResponse,
    Stage4InferenceRequest,
    Stage4InferenceResult,
)
from src.services.stage4_inference_service import Stage4InferenceService
from src.services.stage4_metrics_service import (
    compare_base_vs_finetuned,
    score_evaluation_records,
)

router = APIRouter(
    prefix="/internal/v1/stage4",
    tags=["Stage 4 Evaluation & Benchmarking"],
)


def verify_internal_key(x_internal_service_key: str = Header(default="")) -> None:
    if (
        not settings.internal_service_key.strip()
        or not x_internal_service_key.strip()
        or x_internal_service_key == settings.gpu_training_worker_token
        or not hmac.compare_digest(
            x_internal_service_key.encode("utf-8"),
            settings.internal_service_key.encode("utf-8"),
        )
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid internal service key",
        )


@router.get(
    "/ollama/health",
    response_model=OllamaHealthResponse,
    dependencies=[Depends(verify_internal_key)],
)
async def ollama_health() -> OllamaHealthResponse:
    return await Stage4InferenceService.check_ollama_health()


@router.get(
    "/ollama/models",
    response_model=OllamaModelsResponse,
    dependencies=[Depends(verify_internal_key)],
)
async def ollama_models() -> OllamaModelsResponse:
    return await Stage4InferenceService.list_ollama_models()


@router.post(
    "/ollama/compatibility",
    response_model=OllamaCompatibilityResponse,
    dependencies=[Depends(verify_internal_key)],
)
async def ollama_compatibility(req: OllamaCompatibilityRequest) -> OllamaCompatibilityResponse:
    return Stage4InferenceService.check_ollama_compatibility(req)


@router.post(
    "/inference/run",
    response_model=Stage4InferenceResult,
    dependencies=[Depends(verify_internal_key)],
)
async def run_inference(req: Stage4InferenceRequest) -> Stage4InferenceResult:
    return await Stage4InferenceService.run_inference(req)


@router.post(
    "/inference/stream",
    dependencies=[Depends(verify_internal_key)],
)
async def stream_inference(req: Stage4InferenceRequest) -> StreamingResponse:
    return StreamingResponse(
        Stage4InferenceService.stream_inference(req),
        media_type="application/x-ndjson",
    )


@router.post(
    "/evaluation/score-records",
    response_model=ScoreRecordsResponse,
    dependencies=[Depends(verify_internal_key)],
)
async def score_records(req: ScoreRecordsRequest) -> ScoreRecordsResponse:
    return score_evaluation_records(req)


@router.post(
    "/comparison/base-vs-finetuned",
    response_model=BaseVsFineTunedResponse,
    dependencies=[Depends(verify_internal_key)],
)
async def compare_models(req: BaseVsFineTunedRequest) -> BaseVsFineTunedResponse:
    return compare_base_vs_finetuned(req)
