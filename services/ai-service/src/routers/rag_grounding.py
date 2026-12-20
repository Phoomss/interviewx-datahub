import hmac
from fastapi import APIRouter, Header, HTTPException, status

from src.config import settings
from src.services.rag_grounding_service import (
    RagGroundingService,
    RagGroundRunRequest,
    RagGroundRunResponse,
)

router = APIRouter(prefix="/internal/v1/rag", tags=["RAG & Rubric Grounding"])


def verify_internal_key(x_internal_service_key: str = Header(default="")):
    if (not settings.internal_service_key.strip() or not x_internal_service_key.strip()
        or x_internal_service_key == settings.gpu_training_worker_token
        or not hmac.compare_digest(x_internal_service_key.encode("utf-8"), settings.internal_service_key.encode("utf-8"))):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid internal service key",
        )


@router.post("/ground-and-run", response_model=RagGroundRunResponse)
def rag_ground_and_run(
    request: RagGroundRunRequest,
    x_internal_service_key: str = Header(default=""),
):
    verify_internal_key(x_internal_service_key)
    try:
        return RagGroundingService.run_grounded(request)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"RAG grounding execution error: {str(e)}",
        )
