import hmac
from fastapi import APIRouter, Header, HTTPException, status
from src.config import settings
from src.schemas.training import (
    RunFinetuningRequest,
    RunFinetuningResponse,
    EvaluateModelRequest,
    EvaluateModelResponse,
    SyncTrainingJobRequest,
    SyncTrainingJobResponse,
    TrainingProvidersStatusResponse,
    CompareModelsRequest,
    CompareModelsResponse,
    RunModelBenchmarkRequest,
    RunModelBenchmarkResponse,
)
from src.services.training_runner import TrainingRunnerService

router = APIRouter(prefix="/internal/v1/training", tags=["Training & Fine-Tuning"])


def verify_internal_key(x_internal_service_key: str = Header(default="")):
    if (not settings.internal_service_key.strip() or not x_internal_service_key.strip()
        or x_internal_service_key == settings.gpu_training_worker_token
        or not hmac.compare_digest(x_internal_service_key.encode("utf-8"), settings.internal_service_key.encode("utf-8"))):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid internal service key",
        )


@router.post("/run-finetuning", response_model=RunFinetuningResponse)
def run_finetuning(request: RunFinetuningRequest, x_internal_service_key: str = Header(default="")):
    verify_internal_key(x_internal_service_key)
    try:
        return TrainingRunnerService.execute_finetuning(request)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(e),
        )
    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e),
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Fine-tuning job execution error: {str(e)}",
        )


@router.post("/evaluate-model", response_model=EvaluateModelResponse)
def evaluate_model(request: EvaluateModelRequest, x_internal_service_key: str = Header(default="")):
    verify_internal_key(x_internal_service_key)
    try:
        return TrainingRunnerService.evaluate_checkpoint(request)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Model evaluation benchmark error: {str(e)}",
        )


@router.get("/providers", response_model=TrainingProvidersStatusResponse)
def get_training_providers(x_internal_service_key: str = Header(default="")):
    verify_internal_key(x_internal_service_key)
    return TrainingRunnerService.get_providers_status()


@router.post("/sync-job-status", response_model=SyncTrainingJobResponse)
def sync_training_job_status(request: SyncTrainingJobRequest, x_internal_service_key: str = Header(default="")):
    verify_internal_key(x_internal_service_key)
    try:
        return TrainingRunnerService.sync_provider_job_status(request)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(e),
        )
    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e),
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Training job status sync error: {str(e)}",
        )


@router.post("/compare-models", response_model=CompareModelsResponse)
def compare_models(request: CompareModelsRequest, x_internal_service_key: str = Header(default="")):
    verify_internal_key(x_internal_service_key)
    try:
        return TrainingRunnerService.compare_base_vs_finetuned(request)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Model comparison error: {str(e)}")


@router.post("/run-benchmark", response_model=RunModelBenchmarkResponse)
def run_model_benchmark(request: RunModelBenchmarkRequest, x_internal_service_key: str = Header(default="")):
    verify_internal_key(x_internal_service_key)
    try:
        return TrainingRunnerService.run_real_cloud_benchmark(request)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Benchmark execution error: {str(e)}")
