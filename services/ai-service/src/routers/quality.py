"""Internal FastAPI endpoints for DataHub Quality Validation (Stage 2: Language Consistency)."""

from __future__ import annotations

import hmac
from typing import Any, Dict

from fastapi import APIRouter, Header, HTTPException, status

from src.config import settings
from src.schemas.quality import (
    BatchLanguageValidationRequest,
    BatchLanguageValidationResponse,
    LanguageValidationRequest,
    LanguageValidationResult,
    RecordLanguageValidationItem,
    RecordLanguageValidationResult,
)
from src.schemas.similarity import (
    SimilarityDetectionRequest,
    SimilarityDetectionResponse,
)
from src.schemas.semantic import (
    EmbeddingGenerateRequest,
    EmbeddingGenerateResponse,
    IntentCompetencyAnalysisRequest,
    IntentCompetencyAnalysisResponse,
    SemanticSimilarityRequest,
    SemanticSimilarityResponse,
)
from src.schemas.diversity import (
    DiversityAnalysisRequest,
    DiversityAnalysisResponse,
)
from src.services.diversity_analyzer import (
    DIVERSITY_ALGORITHM_VERSION,
    DIVERSITY_CONFIG_VERSION,
    DatasetDiversityAnalyzer,
)
from src.services.embedding_provider import (
    EmbeddingProviderError,
    EmbeddingProviderFactory,
    EmbeddingProviderUnavailableError,
)
from src.services.language_config import (
    LANGUAGE_CONFIG_REGISTRY,
    LANGUAGE_POLICY_VERSION,
    LANGUAGE_VALIDATOR_VERSION,
)
from src.services.language_validator import LanguageConsistencyValidator
from src.services.semantic_intent_analyzer import (
    IntentAndCompetencyAnalyzer,
    SemanticSimilarityService,
)
from src.services.similarity_detector import (
    ALGORITHM_VERSION,
    FINGERPRINT_VERSION,
    PREPROCESSING_VERSION,
    ExactAndLexicalSimilarityService,
)

router = APIRouter(prefix="/internal/v1/quality", tags=["Data Quality"])


def verify_internal_key(x_internal_service_key: str = Header(default="")) -> None:
    if (not settings.internal_service_key.strip() or not x_internal_service_key.strip()
        or x_internal_service_key == settings.gpu_training_worker_token
        or not hmac.compare_digest(x_internal_service_key.encode("utf-8"), settings.internal_service_key.encode("utf-8"))):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid internal service key",
        )


@router.get("/language-policies")
def list_language_policies(x_internal_service_key: str = Header(default="")) -> Dict[str, Any]:
    verify_internal_key(x_internal_service_key)
    return {
        "policy_version": LANGUAGE_POLICY_VERSION,
        "validator_version": LANGUAGE_VALIDATOR_VERSION,
        "languages": {
            code: {
                "code": cfg.code,
                "display_name": cfg.display_name,
                "display_name_th": cfg.display_name_th,
                "primary_script": cfg.primary_script,
                "min_primary_ratio_pass": cfg.min_primary_ratio_pass,
                "max_unmasked_secondary_ratio_pass": cfg.max_unmasked_secondary_ratio_pass,
                "warning_contiguous_secondary_words": cfg.warning_contiguous_secondary_words,
                "fail_contiguous_secondary_words": cfg.fail_contiguous_secondary_words,
                "generation_rules": cfg.generation_rules,
            }
            for code, cfg in LANGUAGE_CONFIG_REGISTRY.items()
        },
    }


@router.post("/validate-language", response_model=LanguageValidationResult)
def validate_language(
    request: LanguageValidationRequest,
    x_internal_service_key: str = Header(default=""),
) -> LanguageValidationResult:
    verify_internal_key(x_internal_service_key)
    return LanguageConsistencyValidator.validate_text(request)


@router.post("/validate-record-language", response_model=RecordLanguageValidationResult)
def validate_record_language(
    request: RecordLanguageValidationItem,
    x_internal_service_key: str = Header(default=""),
) -> RecordLanguageValidationResult:
    verify_internal_key(x_internal_service_key)
    return LanguageConsistencyValidator.validate_record(request)


@router.post("/validate-language-batch", response_model=BatchLanguageValidationResponse)
def validate_language_batch(
    request: BatchLanguageValidationRequest,
    x_internal_service_key: str = Header(default=""),
) -> BatchLanguageValidationResponse:
    verify_internal_key(x_internal_service_key)
    return LanguageConsistencyValidator.validate_batch(request)


@router.get("/similarity-config")
def get_similarity_config(x_internal_service_key: str = Header(default="")) -> Dict[str, Any]:
    verify_internal_key(x_internal_service_key)
    return {
        "algorithm_version": ALGORITHM_VERSION,
        "preprocessing_version": PREPROCESSING_VERSION,
        "fingerprint_version": FINGERPRINT_VERSION,
        "supported_signals": ["EXACT_DUPLICATE", "LEXICAL_SIMILARITY", "REVIEW_REQUIRED"],
        "semantic_similarity_available": False,
    }


@router.post("/detect-similarity", response_model=SimilarityDetectionResponse)
def detect_similarity(
    request: SimilarityDetectionRequest,
    x_internal_service_key: str = Header(default=""),
) -> SimilarityDetectionResponse:
    verify_internal_key(x_internal_service_key)
    return ExactAndLexicalSimilarityService.detect(request)


# ==========================================
# Stage 4 — Pluggable EmbeddingProvider, Semantic Similarity & Intent/Competency
# ==========================================


@router.get("/embedding-providers")
def list_embedding_providers(x_internal_service_key: str = Header(default="")) -> Dict[str, Any]:
    verify_internal_key(x_internal_service_key)
    return EmbeddingProviderFactory.list_provider_status()


@router.post("/embeddings/generate", response_model=EmbeddingGenerateResponse)
def generate_embeddings(
    request: EmbeddingGenerateRequest,
    x_internal_service_key: str = Header(default=""),
) -> EmbeddingGenerateResponse:
    verify_internal_key(x_internal_service_key)
    try:
        provider = EmbeddingProviderFactory.create(request)
        return provider.generate(request)
    except EmbeddingProviderUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except EmbeddingProviderError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc),
        ) from exc


@router.post("/semantic-similarity", response_model=SemanticSimilarityResponse)
def compute_semantic_similarity(
    request: SemanticSimilarityRequest,
    x_internal_service_key: str = Header(default=""),
) -> SemanticSimilarityResponse:
    verify_internal_key(x_internal_service_key)
    try:
        return SemanticSimilarityService.compute(request)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc


@router.post("/analyze-intent-competency", response_model=IntentCompetencyAnalysisResponse)
def analyze_intent_competency(
    request: IntentCompetencyAnalysisRequest,
    x_internal_service_key: str = Header(default=""),
) -> IntentCompetencyAnalysisResponse:
    verify_internal_key(x_internal_service_key)
    return IntentAndCompetencyAnalyzer.analyze(request)


# ==========================================
# Stage 5 — 8-Dimension Dataset Diversity Analysis & Coverage Gap Detection
# ==========================================


@router.get("/diversity-config")
def get_diversity_config(x_internal_service_key: str = Header(default="")) -> Dict[str, Any]:
    verify_internal_key(x_internal_service_key)
    return {
        "algorithm_version": DIVERSITY_ALGORITHM_VERSION,
        "config_version": DIVERSITY_CONFIG_VERSION,
        "dimensions": [
            "LANGUAGE_DIVERSITY",
            "JOB_INDUSTRY_DIVERSITY",
            "COMPETENCY_DIVERSITY",
            "QUESTION_INTENT_DIVERSITY",
            "QUESTION_STRUCTURE_DIVERSITY",
            "DIFFICULTY_SENIORITY_DIVERSITY",
            "SOURCE_DIVERSITY",
            "SEMANTIC_DIVERSITY",
        ],
        "synthetic_records_excluded": True,
    }


@router.post("/analyze-diversity", response_model=DiversityAnalysisResponse)
def analyze_diversity(
    request: DiversityAnalysisRequest,
    x_internal_service_key: str = Header(default=""),
) -> DiversityAnalysisResponse:
    verify_internal_key(x_internal_service_key)
    return DatasetDiversityAnalyzer.analyze(request)
