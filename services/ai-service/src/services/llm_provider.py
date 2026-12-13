"""Option A Thin LLM Provider Gateway (DEC-04 — Zero LangChain/LangGraph).

Architecture:
- Uses existing `httpx` + `pydantic` only (no extra dependencies).
- Enforces PII pre-flight redaction before external provider disclosure.
- Implements timeout (`10s` default aligned with D26/D27), exponential-backoff retry,
  per-provider Circuit Breaker (trips after 5 consecutive failures), and automatic
  secondary provider fallback.
- Records exact token usage (`prompt_tokens`, `completion_tokens`, `total_tokens`)
  and estimated USD cost for observability.
"""

from __future__ import annotations

import json
import logging
import time
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any, Callable, Dict, Optional, Tuple

import httpx

from src.config import settings
from src.services.embedding_provider import scrub_pii_before_external_embedding
from src.services.prompt_registry import compute_prompt_hash

logger = logging.getLogger("LlmProviderGateway")

# Approximate public list prices (USD per 1M tokens) strictly for transparent cost estimation
_LLM_USD_PER_1M: Dict[Tuple[str, str], Tuple[float, float]] = {
    ("GEMINI", "gemini-2.0-flash"): (0.10, 0.40),
    ("OPENAI", "gpt-4o-mini"): (0.15, 0.60),
}


class LlmProviderError(RuntimeError):
    """Base error for LLM provider failures."""


class LlmProviderUnavailableError(LlmProviderError):
    """Raised fail-closed when requested provider credentials are missing or circuit is open."""


class LlmProviderTransientError(LlmProviderError):
    """Raised on retryable HTTP 429/5xx or network timeout."""


@dataclass
class LlmTokenUsage:
    prompt_tokens: int = 0
    completion_tokens: int = 0
    total_tokens: int = 0
    estimated_usd: float = 0.0


@dataclass
class LlmInvocationResult:
    content: str
    parsed_json: Optional[Dict[str, Any]]
    provider: str
    model_name: str
    prompt_version: str
    prompt_hash: str
    usage: LlmTokenUsage
    latency_ms: float
    pii_redactions_applied: int


@dataclass
class CircuitBreakerState:
    failure_threshold: int = 5
    cooldown_seconds: float = 60.0
    consecutive_failures: int = 0
    opened_at: Optional[float] = None
    clock_fn: Callable[[], float] = field(default=time.monotonic)

    def is_open(self) -> bool:
        if self.opened_at is None:
            return False
        if (self.clock_fn() - self.opened_at) >= self.cooldown_seconds:
            # Half-open recovery probe permitted
            self.opened_at = None
            self.consecutive_failures = 0
            return False
        return True

    def record_success(self) -> None:
        self.consecutive_failures = 0
        self.opened_at = None

    def record_failure(self) -> None:
        self.consecutive_failures += 1
        if self.consecutive_failures >= self.failure_threshold:
            self.opened_at = self.clock_fn()


def _estimate_cost(provider: str, model: str, prompt_toks: int, comp_toks: int) -> float:
    in_rate, out_rate = _LLM_USD_PER_1M.get((provider.upper(), model), (0.0, 0.0))
    cost = (prompt_toks / 1_000_000.0) * in_rate + (comp_toks / 1_000_000.0) * out_rate
    return round(cost, 8)


class BaseLlmProvider(ABC):
    """Provider-independent JSON/text completion interface with retry, timeout, and PII scrubbing."""

    provider_name: str
    default_model_name: str

    def __init__(
        self,
        api_key: str,
        model_name: Optional[str] = None,
        timeout_seconds: float = 10.0,
        max_retries: int = 2,
        backoff_base_seconds: float = 0.25,
        sleep_fn: Callable[[float], None] = time.sleep,
        transport: Optional[httpx.BaseTransport] = None,
        circuit_breaker: Optional[CircuitBreakerState] = None,
    ) -> None:
        if not api_key or not api_key.strip():
            raise LlmProviderUnavailableError(
                f"LLM provider '{self.provider_name}' is unavailable: API key is not configured."
            )
        self._api_key = api_key.strip()
        self.model_name = (model_name or self.default_model_name).strip()
        self.timeout_seconds = timeout_seconds
        self.max_retries = max_retries
        self.backoff_base_seconds = backoff_base_seconds
        self._sleep = sleep_fn
        self._transport = transport
        self.circuit_breaker = circuit_breaker or CircuitBreakerState()

    @abstractmethod
    def _invoke_once(
        self,
        system_prompt: str,
        user_prompt: str,
        temperature: float,
        json_mode: bool,
    ) -> Tuple[str, LlmTokenUsage]:
        """Executes a single HTTP call returning (raw_text, LlmTokenUsage)."""

    def invoke(
        self,
        system_prompt: str,
        user_prompt: str,
        *,
        temperature: float = 0.2,
        json_mode: bool = True,
        prompt_version: str = "1.0.0",
        scrub_pii: bool = True,
    ) -> LlmInvocationResult:
        if self.circuit_breaker.is_open():
            raise LlmProviderUnavailableError(
                f"Circuit breaker is OPEN for provider '{self.provider_name}'."
            )

        redactions = 0
        safe_user_prompt = user_prompt
        if scrub_pii:
            safe_user_prompt, redactions = scrub_pii_before_external_embedding(user_prompt)

        t0 = time.perf_counter()
        last_err: Optional[Exception] = None
        for attempt in range(self.max_retries + 1):
            try:
                raw_text, usage = self._invoke_once(
                    system_prompt=system_prompt,
                    user_prompt=safe_user_prompt,
                    temperature=temperature,
                    json_mode=json_mode,
                )
                self.circuit_breaker.record_success()
                parsed_json: Optional[Dict[str, Any]] = None
                if json_mode:
                    parsed_json = json.loads(raw_text)
                elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
                return LlmInvocationResult(
                    content=raw_text,
                    parsed_json=parsed_json,
                    provider=self.provider_name,
                    model_name=self.model_name,
                    prompt_version=prompt_version,
                    prompt_hash=compute_prompt_hash(system_prompt, prompt_version),
                    usage=usage,
                    latency_ms=elapsed_ms,
                    pii_redactions_applied=redactions,
                )
            except LlmProviderTransientError as exc:
                last_err = exc
                self.circuit_breaker.record_failure()
                if attempt < self.max_retries:
                    self._sleep(self.backoff_base_seconds * (2 ** attempt))
                else:
                    raise
            except (json.JSONDecodeError, LlmProviderError) as exc:
                self.circuit_breaker.record_failure()
                raise LlmProviderError(f"{self.provider_name} response failure: {exc}") from exc

        raise last_err or LlmProviderError("Unknown LLM provider failure")


class GeminiLlmProvider(BaseLlmProvider):
    provider_name = "GEMINI"
    default_model_name = "gemini-2.0-flash"

    def _invoke_once(
        self,
        system_prompt: str,
        user_prompt: str,
        temperature: float,
        json_mode: bool,
    ) -> Tuple[str, LlmTokenUsage]:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model_name}:generateContent"
        gen_cfg: Dict[str, Any] = {"temperature": temperature}
        if json_mode:
            gen_cfg["responseMimeType"] = "application/json"

        payload = {
            "contents": [{"parts": [{"text": f"{system_prompt}\n\n{user_prompt}"}]}],
            "generationConfig": gen_cfg,
        }
        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": self._api_key,
        }
        try:
            with httpx.Client(timeout=self.timeout_seconds, transport=self._transport) as client:
                resp = client.post(url, json=payload, headers=headers)
        except httpx.TimeoutException as exc:
            raise LlmProviderTransientError(f"Gemini request timeout: {exc}") from exc
        except httpx.HTTPError as exc:
            raise LlmProviderTransientError(f"Gemini transport error: {exc}") from exc

        if resp.status_code in (429, 500, 502, 503, 504):
            raise LlmProviderTransientError(f"Gemini transient HTTP {resp.status_code}")
        if resp.status_code >= 400:
            raise LlmProviderError(f"Gemini HTTP {resp.status_code}: {resp.text[:200]}")

        data = resp.json()
        text_out = (
            data.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "")
        )
        meta = data.get("usageMetadata", {})
        p_tok = int(meta.get("promptTokenCount", 0) or 0)
        c_tok = int(meta.get("candidatesTokenCount", 0) or 0)
        t_tok = int(meta.get("totalTokenCount", p_tok + c_tok) or (p_tok + c_tok))
        usage = LlmTokenUsage(
            prompt_tokens=p_tok,
            completion_tokens=c_tok,
            total_tokens=t_tok,
            estimated_usd=_estimate_cost(self.provider_name, self.model_name, p_tok, c_tok),
        )
        return text_out, usage


class OpenAiLlmProvider(BaseLlmProvider):
    provider_name = "OPENAI"
    default_model_name = "gpt-4o-mini"

    def _invoke_once(
        self,
        system_prompt: str,
        user_prompt: str,
        temperature: float,
        json_mode: bool,
    ) -> Tuple[str, LlmTokenUsage]:
        url = "https://api.openai.com/v1/chat/completions"
        payload: Dict[str, Any] = {
            "model": self.model_name,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": temperature,
        }
        if json_mode:
            payload["response_format"] = {"type": "json_object"}

        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self._api_key}",
        }
        try:
            with httpx.Client(timeout=self.timeout_seconds, transport=self._transport) as client:
                resp = client.post(url, json=payload, headers=headers)
        except httpx.TimeoutException as exc:
            raise LlmProviderTransientError(f"OpenAI request timeout: {exc}") from exc
        except httpx.HTTPError as exc:
            raise LlmProviderTransientError(f"OpenAI transport error: {exc}") from exc

        if resp.status_code in (429, 500, 502, 503, 504):
            raise LlmProviderTransientError(f"OpenAI transient HTTP {resp.status_code}")
        if resp.status_code >= 400:
            raise LlmProviderError(f"OpenAI HTTP {resp.status_code}: {resp.text[:200]}")

        data = resp.json()
        text_out = data.get("choices", [{}])[0].get("message", {}).get("content", "")
        meta = data.get("usage", {})
        p_tok = int(meta.get("prompt_tokens", 0) or 0)
        c_tok = int(meta.get("completion_tokens", 0) or 0)
        t_tok = int(meta.get("total_tokens", p_tok + c_tok) or (p_tok + c_tok))
        usage = LlmTokenUsage(
            prompt_tokens=p_tok,
            completion_tokens=c_tok,
            total_tokens=t_tok,
            estimated_usd=_estimate_cost(self.provider_name, self.model_name, p_tok, c_tok),
        )
        return text_out, usage


class LlmProviderGateway:
    """Orchestrates primary -> fallback LLM provider invocation (D27 Circuit Breaker)."""

    def __init__(self, primary: Optional[BaseLlmProvider], fallback: Optional[BaseLlmProvider] = None):
        self.primary = primary
        self.fallback = fallback

    @classmethod
    def from_settings(cls) -> "LlmProviderGateway":
        providers = []
        if settings.gemini_api_key:
            providers.append(GeminiLlmProvider(api_key=settings.gemini_api_key))
        if settings.openai_api_key:
            providers.append(OpenAiLlmProvider(api_key=settings.openai_api_key))
        if not providers:
            return cls(primary=None, fallback=None)
        return cls(primary=providers[0], fallback=providers[1] if len(providers) > 1 else None)

    def has_configured_provider(self) -> bool:
        return self.primary is not None or self.fallback is not None

    def invoke_json(
        self,
        system_prompt: str,
        user_prompt: str,
        *,
        temperature: float = 0.2,
        prompt_version: str = "1.0.0",
        scrub_pii: bool = True,
    ) -> LlmInvocationResult:
        if self.primary is None and self.fallback is None:
            raise LlmProviderUnavailableError(
                "No LLM provider configured (GEMINI_API_KEY / OPENAI_API_KEY missing)."
            )

        if self.primary is not None:
            try:
                return self.primary.invoke(
                    system_prompt,
                    user_prompt,
                    temperature=temperature,
                    json_mode=True,
                    prompt_version=prompt_version,
                    scrub_pii=scrub_pii,
                )
            except LlmProviderError as exc:
                logger.warning(f"Primary LLM provider '{self.primary.provider_name}' failed: {exc}")
                if self.fallback is None:
                    raise

        assert self.fallback is not None
        return self.fallback.invoke(
            system_prompt,
            user_prompt,
            temperature=temperature,
            json_mode=True,
            prompt_version=prompt_version,
            scrub_pii=scrub_pii,
        )
