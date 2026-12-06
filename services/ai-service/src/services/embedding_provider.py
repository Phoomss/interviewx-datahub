"""Stage 4: Pluggable EmbeddingProvider Architecture with PII Scrubbing, Retry, Timeout & Rate Limiting.

Guarantees:
- Strictly separates embedding generation from similarity calculation.
- Server-side API keys only (`settings.gemini_api_key`, `settings.openai_api_key`).
- Fail-closed when requested provider credentials are missing (NEVER silently substitutes another provider/model).
- PII pre-flight redaction before sending any text across external provider disclosure boundaries.
- Deterministic `input_content_hash` and `embedding_hash` for cache reproducibility.
"""

from __future__ import annotations

import hashlib
import json
import math
import re
import time
import urllib.error
import urllib.request
from abc import ABC, abstractmethod
from datetime import datetime, timezone
from typing import Any, Callable, Dict, List, Optional, Tuple

from src.config import settings
from src.schemas.semantic import (
    DistanceMetric,
    EmbeddingGenerateRequest,
    EmbeddingGenerateResponse,
    EmbeddingProviderName,
    GeneratedEmbeddingItem,
    NormalizationMethod,
)
from src.services.language_config import (
    has_corrupt_control_chars,
    normalize_text_for_language_analysis,
)

EMBEDDING_PREPROCESSING_VERSION = "emb-prep-1.0.0"

_WHITESPACE_RE = re.compile(r"\s+")
_EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
_PHONE_RE = re.compile(r"(?<!\d)(?:\+?\d{1,3}[-.\s]?)?(?:\(?0\d{1,2}\)?[-.\s]?)?\d{3,4}[-.\s]?\d{4}(?!\d)")
_THAI_NATIONAL_ID_RE = re.compile(r"(?<!\d)\d{1}[-\s]?\d{4}[-\s]?\d{5}[-\s]?\d{2}[-\s]?\d{1}(?!\d)")
_SECRET_TOKEN_RE = re.compile(r"\b(?:sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{25,}|Bearer\s+[A-Za-z0-9._-]{20,})\b")

# Approximate public list prices (USD per 1M tokens) strictly for transparent cost estimation
_ESTIMATED_USD_PER_1M_TOKENS: Dict[Tuple[str, str], float] = {
    ("GEMINI", "text-embedding-004"): 0.0,  # Free tier / standard pricing varies by tier
    ("OPENAI", "text-embedding-3-small"): 0.02,
    ("OPENAI", "text-embedding-3-large"): 0.13,
}


class EmbeddingProviderError(RuntimeError):
    """Base error for embedding provider failures."""


class EmbeddingProviderUnavailableError(EmbeddingProviderError):
    """Raised fail-closed when requested provider credentials or service are unavailable."""


class EmbeddingProviderTransientError(EmbeddingProviderError):
    """Raised on retryable HTTP 429/5xx/network timeout errors."""


def scrub_pii_before_external_embedding(text: str) -> Tuple[str, int]:
    """Redacts emails, phone numbers, Thai 13-digit National IDs, and secret tokens before external API calls."""
    redactions = 0

    def _sub(pattern: re.Pattern[str], repl: str, s: str) -> str:
        nonlocal redactions
        out, n = pattern.subn(repl, s)
        redactions += n
        return out

    cleaned = _sub(_EMAIL_RE, "[REDACTED_EMAIL]", text)
    cleaned = _sub(_THAI_NATIONAL_ID_RE, "[REDACTED_NATIONAL_ID]", cleaned)
    cleaned = _sub(_PHONE_RE, "[REDACTED_PHONE]", cleaned)
    cleaned = _sub(_SECRET_TOKEN_RE, "[REDACTED_SECRET]", cleaned)
    return cleaned, redactions


def preprocess_text_for_embedding(text: str) -> Tuple[str, str, int, Optional[str]]:
    """Non-destructively normalizes and PII-scrubs text prior to embedding generation.

    Returns: (clean_text, input_content_hash, pii_redactions, malformed_reason)
    """
    if text is None or has_corrupt_control_chars(text):
        return "", "", 0, "MALFORMED_CONTROL_CHARACTERS"

    norm, _ = normalize_text_for_language_analysis(text)
    collapsed = _WHITESPACE_RE.sub(" ", norm).strip()
    if not collapsed:
        return "", "", 0, "EMPTY_CONTENT"

    scrubbed, redactions = scrub_pii_before_external_embedding(collapsed)
    content_hash = hashlib.sha256(scrubbed.encode("utf-8")).hexdigest()
    return scrubbed, content_hash, redactions, None


def normalize_embedding_vector(
    vector: List[float], method: NormalizationMethod
) -> List[float]:
    if method == NormalizationMethod.NONE:
        return [float(x) for x in vector]
    norm = math.sqrt(sum(float(x) * float(x) for x in vector))
    if norm <= 0.0:
        return [0.0 for _ in vector]
    return [float(x) / norm for x in vector]


def compute_embedding_hash(vector: List[float]) -> str:
    """Deterministic SHA-256 fingerprint over 6-decimal quantized vector representation."""
    quantized = ",".join(f"{x:.6f}" for x in vector)
    return hashlib.sha256(quantized.encode("utf-8")).hexdigest()


class BaseEmbeddingProvider(ABC):
    """Provider-independent interface for embedding generation with retry, timeout & rate limiting."""

    provider_name: EmbeddingProviderName
    default_model_name: str
    default_model_version: str

    def __init__(
        self,
        api_key: str,
        model_name: Optional[str] = None,
        model_version: Optional[str] = None,
        timeout_seconds: float = 15.0,
        max_retries: int = 2,
        backoff_base_seconds: float = 0.25,
        min_request_interval_seconds: float = 0.05,
        sleep_fn: Callable[[float], None] = time.sleep,
    ) -> None:
        if not api_key or not api_key.strip():
            raise EmbeddingProviderUnavailableError(
                f"Embedding provider '{self.provider_name.value}' is unavailable: server-side API key is not configured. "
                f"Fail-closed: refusing to silently substitute another provider or fall back to lexical similarity."
            )
        self._api_key = api_key.strip()
        self.model_name = (model_name or self.default_model_name).strip()
        self.model_version = (model_version or self.default_model_version).strip()
        self.timeout_seconds = timeout_seconds
        self.max_retries = max_retries
        self.backoff_base_seconds = backoff_base_seconds
        self.min_request_interval_seconds = min_request_interval_seconds
        self._sleep = sleep_fn
        self._last_call_ts = 0.0

    def _respect_rate_limit(self) -> None:
        now = time.monotonic()
        elapsed = now - self._last_call_ts
        if self._last_call_ts > 0 and elapsed < self.min_request_interval_seconds:
            self._sleep(self.min_request_interval_seconds - elapsed)
        self._last_call_ts = time.monotonic()

    @abstractmethod
    def _embed_batch_once(self, texts: List[str]) -> List[List[float]]:
        """Provider-specific single HTTP invocation returning raw float vectors."""

    def embed_texts_with_retry(self, texts: List[str]) -> List[List[float]]:
        if not texts:
            return []
        last_err: Optional[Exception] = None
        for attempt in range(self.max_retries + 1):
            try:
                self._respect_rate_limit()
                vectors = self._embed_batch_once(texts)
                if len(vectors) != len(texts):
                    raise EmbeddingProviderError(
                        f"Provider '{self.provider_name.value}' returned {len(vectors)} vectors for {len(texts)} inputs."
                    )
                return vectors
            except EmbeddingProviderTransientError as exc:
                last_err = exc
                if attempt < self.max_retries:
                    self._sleep(self.backoff_base_seconds * (2 ** attempt))
                else:
                    raise
        raise last_err or EmbeddingProviderError("Unknown embedding provider failure")

    def generate(self, req: EmbeddingGenerateRequest) -> EmbeddingGenerateResponse:
        t0 = time.perf_counter()
        now_utc = datetime.now(timezone.utc).isoformat()

        valid_indices: List[int] = []
        valid_texts: List[str] = []
        preprocessed_meta: List[Tuple[str, str, int, Optional[str]]] = []
        total_pii_redactions = 0

        for idx, item in enumerate(req.items):
            clean_txt, content_hash, redactions, malformed = preprocess_text_for_embedding(item.text)
            preprocessed_meta.append((clean_txt, content_hash, redactions, malformed))
            total_pii_redactions += redactions
            if malformed is None:
                valid_indices.append(idx)
                valid_texts.append(clean_txt)

        raw_vectors = self.embed_texts_with_retry(valid_texts) if valid_texts else []
        vector_by_idx: Dict[int, List[float]] = {}
        dim = 0
        for idx, raw_vec in zip(valid_indices, raw_vectors):
            norm_vec = normalize_embedding_vector(raw_vec, req.normalization_method)
            if dim == 0:
                dim = len(norm_vec)
            elif len(norm_vec) != dim:
                raise EmbeddingProviderError(
                    f"Inconsistent embedding dimensions returned by {self.provider_name.value}: expected {dim}, got {len(norm_vec)}."
                )
            vector_by_idx[idx] = norm_vec

        out_items: List[GeneratedEmbeddingItem] = []
        for idx, item in enumerate(req.items):
            _, content_hash, redactions, malformed = preprocessed_meta[idx]
            if malformed is not None:
                out_items.append(
                    GeneratedEmbeddingItem(
                        record_id=item.record_id,
                        input_content_hash=content_hash,
                        embedding_dimension=0,
                        embedding_hash="",
                        vector=[],
                        pii_redactions_applied=redactions,
                        is_empty_or_malformed=True,
                        malformed_reason=malformed,
                    )
                )
            else:
                vec = vector_by_idx[idx]
                out_items.append(
                    GeneratedEmbeddingItem(
                        record_id=item.record_id,
                        input_content_hash=content_hash,
                        embedding_dimension=len(vec),
                        embedding_hash=compute_embedding_hash(vec),
                        vector=vec,
                        pii_redactions_applied=redactions,
                        is_empty_or_malformed=False,
                        malformed_reason=None,
                    )
                )

        approx_tokens = sum(max(1, len(t) // 3) for t in valid_texts)
        price_per_1m = _ESTIMATED_USD_PER_1M_TOKENS.get(
            (self.provider_name.value, self.model_name), 0.0
        )
        est_cost = round((approx_tokens / 1_000_000.0) * price_per_1m, 8)
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)

        return EmbeddingGenerateResponse(
            provider=self.provider_name,
            model_name=self.model_name,
            model_version=self.model_version,
            preprocessing_version=EMBEDDING_PREPROCESSING_VERSION,
            normalization_method=req.normalization_method,
            distance_metric=req.distance_metric,
            embedding_dimension=dim,
            total_requested=len(req.items),
            total_generated=len(valid_indices),
            skipped_empty_or_malformed=len(req.items) - len(valid_indices),
            total_pii_redactions=total_pii_redactions,
            estimated_cost_usd=est_cost,
            latency_ms=elapsed_ms,
            generated_at_utc=now_utc,
            items=out_items,
        )


class GeminiEmbeddingProvider(BaseEmbeddingProvider):
    provider_name = EmbeddingProviderName.GEMINI
    default_model_name = "text-embedding-004"
    default_model_version = "v1beta"

    def _embed_batch_once(self, texts: List[str]) -> List[List[float]]:
        url = (
            f"https://generativelanguage.googleapis.com/{self.model_version}/models/"
            f"{self.model_name}:batchEmbedContents"
        )
        payload = {
            "requests": [
                {
                    "model": f"models/{self.model_name}",
                    "content": {"parts": [{"text": t}]},
                }
                for t in texts
            ]
        }
        req_http = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": self._api_key,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req_http, timeout=self.timeout_seconds) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return [emb["values"] for emb in data.get("embeddings", [])]
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504):
                raise EmbeddingProviderTransientError(
                    f"Gemini embedding transient HTTP {e.code}"
                ) from e
            raise EmbeddingProviderError(f"Gemini embedding HTTP {e.code}") from e
        except (urllib.error.URLError, TimeoutError) as e:
            raise EmbeddingProviderTransientError(
                f"Gemini embedding network/timeout error: {e}"
            ) from e


class OpenAIEmbeddingProvider(BaseEmbeddingProvider):
    provider_name = EmbeddingProviderName.OPENAI
    default_model_name = "text-embedding-3-small"
    default_model_version = "v1"

    def _embed_batch_once(self, texts: List[str]) -> List[List[float]]:
        url = f"https://api.openai.com/{self.model_version}/embeddings"
        payload = {"model": self.model_name, "input": texts}
        req_http = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self._api_key}",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req_http, timeout=self.timeout_seconds) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                ordered = sorted(data.get("data", []), key=lambda item: item.get("index", 0))
                return [item["embedding"] for item in ordered]
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504):
                raise EmbeddingProviderTransientError(
                    f"OpenAI embedding transient HTTP {e.code}"
                ) from e
            raise EmbeddingProviderError(f"OpenAI embedding HTTP {e.code}") from e
        except (urllib.error.URLError, TimeoutError) as e:
            raise EmbeddingProviderTransientError(
                f"OpenAI embedding network/timeout error: {e}"
            ) from e


class EmbeddingProviderFactory:
    """Resolves configured server-side EmbeddingProvider without silent substitution."""

    _provider_override: Optional[BaseEmbeddingProvider] = None

    @classmethod
    def set_provider_for_testing(cls, provider: Optional[BaseEmbeddingProvider]) -> None:
        cls._provider_override = provider

    @classmethod
    def create(cls, req: EmbeddingGenerateRequest) -> BaseEmbeddingProvider:
        if cls._provider_override is not None:
            if cls._provider_override.provider_name != req.provider:
                raise EmbeddingProviderUnavailableError(
                    f"Requested provider '{req.provider.value}' does not match configured provider "
                    f"'{cls._provider_override.provider_name.value}'. Silent substitution is forbidden."
                )
            return cls._provider_override

        if req.provider == EmbeddingProviderName.GEMINI:
            return GeminiEmbeddingProvider(
                api_key=settings.gemini_api_key,
                model_name=req.model_name,
                model_version=req.model_version,
                timeout_seconds=req.timeout_seconds,
                max_retries=req.max_retries,
            )
        if req.provider == EmbeddingProviderName.OPENAI:
            return OpenAIEmbeddingProvider(
                api_key=settings.openai_api_key,
                model_name=req.model_name,
                model_version=req.model_version,
                timeout_seconds=req.timeout_seconds,
                max_retries=req.max_retries,
            )
        raise EmbeddingProviderUnavailableError(f"Unsupported embedding provider: {req.provider}")

    @classmethod
    def list_provider_status(cls) -> Dict[str, Any]:
        return {
            "preprocessing_version": EMBEDDING_PREPROCESSING_VERSION,
            "silent_substitution_allowed": False,
            "pii_redaction_before_external_transmission": True,
            "providers": {
                "GEMINI": {
                    "configured": bool(settings.gemini_api_key and settings.gemini_api_key.strip()),
                    "default_model": GeminiEmbeddingProvider.default_model_name,
                    "default_model_version": GeminiEmbeddingProvider.default_model_version,
                },
                "OPENAI": {
                    "configured": bool(settings.openai_api_key and settings.openai_api_key.strip()),
                    "default_model": OpenAIEmbeddingProvider.default_model_name,
                    "default_model_version": OpenAIEmbeddingProvider.default_model_version,
                },
            },
        }
