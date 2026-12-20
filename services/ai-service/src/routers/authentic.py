"""Internal FastAPI router for Authentic DataHub M3 Ingestion, Normalization & Validation.

Security Boundary:
- Strictly internal (`/internal/v1/authentic/*`); NEVER exposed directly to public users.
- Protected by timing-safe `x-internal-service-key` validation (`hmac.compare_digest`).
- Does NOT duplicate NestJS user authentication, RBAC, or license governance.
"""

from __future__ import annotations

import hmac
from fastapi import APIRouter, Header, HTTPException, status

from src.config import settings
from src.schemas.authentic import (
    AuthenticIngestRequest,
    AuthenticIngestResponse,
    AuthenticValidateRequest,
    AuthenticValidateResponse,
    ProcessingJobStatusResponse,
)
from src.services.authentic_extractor import (
    Sha256MismatchError,
    UnsupportedOrCorruptFileError,
)
from src.services.authentic_normalizer import AuthenticIngestionService

router = APIRouter(
    prefix="/internal/v1/authentic",
    tags=["Authentic DataHub Processing (Internal)"],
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


@router.post("/ingest", response_model=AuthenticIngestResponse)
def ingest_authentic_artifact(
    request: AuthenticIngestRequest,
    x_internal_service_key: str = Header(default=""),
) -> AuthenticIngestResponse:
    verify_internal_key(x_internal_service_key)
    try:
        return AuthenticIngestionService.ingest_and_normalize(request)
    except (Sha256MismatchError, UnsupportedOrCorruptFileError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Authentic ingestion processing failure: {exc}",
        ) from exc


@router.post("/validate", response_model=AuthenticValidateResponse)
def validate_authentic_corpus(
    request: AuthenticValidateRequest,
    x_internal_service_key: str = Header(default=""),
) -> AuthenticValidateResponse:
    verify_internal_key(x_internal_service_key)
    try:
        return AuthenticIngestionService.validate_corpus(request)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Authentic corpus validation error: {exc}",
        ) from exc


@router.get("/jobs/{job_id}", response_model=ProcessingJobStatusResponse)
def get_authentic_job_status(
    job_id: str,
    x_internal_service_key: str = Header(default=""),
) -> ProcessingJobStatusResponse:
    verify_internal_key(x_internal_service_key)
    job = AuthenticIngestionService.get_job_status(job_id)
    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Authentic processing job '{job_id}' not found.",
        )
    return job
