"""Async OpenAI-compatible LLM Service for InterviewX (Ollama / ngrok / OpenAI).

Connects via ``openai.AsyncOpenAI`` using settings loaded from ``.env`` via
``pydantic-settings``:
- ``LLM_PROVIDER`` (default: ``ollama``)
- ``LLM_BASE_URL`` (ngrok / OpenAI-compatible URL ending with ``/v1``)
- ``LLM_API_KEY`` (default: ``ollama``)
- ``LLM_MODEL_NAME`` (default: ``qwen2.5:7b``)
- ``LLM_TIMEOUT_MS`` (default: ``60000``)
"""

from __future__ import annotations

import asyncio
import json
import logging
import re
import time
from typing import Any, Dict, Optional, Tuple, Union

import httpx
from openai import (
    APIConnectionError,
    APIStatusError,
    APITimeoutError,
    AsyncOpenAI,
    OpenAIError,
)
from pydantic import ValidationError

from src.config import Settings, settings
from src.services.embedding_provider import scrub_pii_before_external_embedding
from src.schemas.interview_evaluation import (
    InterviewEvaluateRequest,
    InterviewEvaluateResponse,
    InterviewEvaluationResult,
    LlmEvaluationMetadata,
)

logger = logging.getLogger("InterviewXLlmService")

NGROK_DEFAULT_HEADERS: Dict[str, str] = {
    "ngrok-skip-browser-warning": "true",
}

_MARKDOWN_FENCE_RE = re.compile(
    r"^\s*```(?:json)?\s*\r?\n?(.*?)\r?\n?```\s*$",
    re.DOTALL | re.IGNORECASE,
)


class LlmServiceError(RuntimeError):
    """Base error for InterviewX LLM Service operations."""

    error_code: str = "LLM_SERVICE_ERROR"

    def __init__(self, message: str, *, error_code: Optional[str] = None) -> None:
        super().__init__(message)
        if error_code:
            self.error_code = error_code


class LlmConfigurationError(LlmServiceError):
    """Raised when required LLM configuration values are missing or invalid."""

    error_code = "LLM_CONFIG_ERROR"


class LlmTimeoutError(LlmServiceError):
    """Raised when the LLM provider does not respond within the configured timeout."""

    error_code = "LLM_TIMEOUT"


class LlmConnectionError(LlmServiceError):
    """Raised when the LLM endpoint (e.g. ngrok tunnel / Ollama host) cannot be reached."""

    error_code = "LLM_CONNECTION_ERROR"


class LlmUpstreamError(LlmServiceError):
    """Raised when the upstream LLM API returns an HTTP error status."""

    error_code = "LLM_UPSTREAM_ERROR"

    def __init__(self, message: str, *, status_code: Optional[int] = None) -> None:
        super().__init__(message)
        self.status_code = status_code


class LlmJsonParseError(LlmServiceError):
    """Raised when the LLM response is empty or cannot be parsed as a JSON object."""

    error_code = "LLM_JSON_PARSE_ERROR"


class LlmSchemaValidationError(LlmJsonParseError):
    """Raised when parsed JSON does not match the expected Pydantic response schema."""

    error_code = "LLM_SCHEMA_VALIDATION_ERROR"

    def __init__(self, message: str, *, validation_errors: Optional[list[dict[str, Any]]] = None) -> None:
        super().__init__(message)
        self.validation_errors = validation_errors or []


def _format_rubric(rubric: Union[str, Dict[str, Any], list[Any]]) -> str:
    if isinstance(rubric, str):
        return rubric
    return json.dumps(rubric, ensure_ascii=False, indent=2)


def _parse_json_object(raw_content: Optional[str]) -> Dict[str, Any]:
    """Parse raw model output into a JSON object, handling optional markdown fences."""
    if not raw_content or not raw_content.strip():
        raise LlmJsonParseError("LLM returned an empty response body.")

    candidate = raw_content.strip()
    try:
        parsed = json.loads(candidate)
    except json.JSONDecodeError as first_err:
        fence_match = _MARKDOWN_FENCE_RE.match(candidate)
        if not fence_match:
            raise LlmJsonParseError(
                f"LLM response is not valid JSON: {first_err.msg} (line {first_err.lineno}, col {first_err.colno})."
            ) from first_err
        stripped = fence_match.group(1).strip()
        try:
            parsed = json.loads(stripped)
        except json.JSONDecodeError as second_err:
            raise LlmJsonParseError(
                f"LLM response is not valid JSON after stripping code fences: {second_err.msg}."
            ) from second_err

    if not isinstance(parsed, dict):
        raise LlmJsonParseError(
            f"Expected a JSON object from LLM, got {type(parsed).__name__}."
        )
    return parsed


def _build_evaluation_prompts(request: InterviewEvaluateRequest) -> Tuple[str, str]:
    system_prompt = (
        "You are an objective, evidence-based technical and behavioral interview evaluator for InterviewX.\n"
        "Evaluate the candidate's answer strictly against the provided rubric and question.\n"
        "Rules:\n"
        "1. Base every score and comment strictly on evidence present in candidate_answer. Never invent facts.\n"
        "2. Respond ONLY with a valid JSON object matching the exact schema below (no extra commentary).\n"
        f"3. Write summary, strengths, weaknesses, reasoning, and follow_up_question in language: '{request.language}'.\n"
        f"4. overall_score must be a number between 0 and {request.max_score}, and max_score must be {request.max_score}.\n"
        "Required JSON schema:\n"
        "{\n"
        '  "overall_score": <number>,\n'
        f'  "max_score": {request.max_score},\n'
        '  "summary": "<concise evaluation summary>",\n'
        '  "strengths": ["<strength 1>", "..."],\n'
        '  "weaknesses": ["<weakness or gap 1>", "..."],\n'
        '  "criterion_scores": [\n'
        "    {\n"
        '      "criterion": "<criterion name>",\n'
        '      "score": <number>,\n'
        '      "max_score": <number>,\n'
        '      "reasoning": "<evidence-based justification>"\n'
        "    }\n"
        "  ],\n"
        '  "follow_up_question": "<suggested follow-up question or null>"\n'
        "}"
    )

    rubric_text = _format_rubric(request.rubric)
    user_prompt = (
        f"Question:\n{request.question}\n\n"
        f"Rubric:\n{rubric_text}\n\n"
        f"Candidate Answer:\n{request.candidate_answer}"
    )
    return system_prompt, user_prompt


class LlmService:
    """Async OpenAI-compatible LLM client configured for Ollama/ngrok and structured JSON."""

    def __init__(
        self,
        *,
        provider: str,
        base_url: str,
        api_key: str,
        model_name: str,
        timeout_seconds: float = 60.0,
        max_retries: int = 1,
        client: Optional[AsyncOpenAI] = None,
    ) -> None:
        cleaned_base_url = (base_url or "").strip().rstrip("/")
        cleaned_model = (model_name or "").strip()
        cleaned_api_key = (api_key or "").strip() or "ollama"

        if not cleaned_base_url:
            raise LlmConfigurationError("LLM_BASE_URL is not configured.")
        if not cleaned_model:
            raise LlmConfigurationError("LLM_MODEL_NAME is not configured.")

        self.provider = (provider or "ollama").strip()
        self.base_url = cleaned_base_url
        self.api_key = cleaned_api_key
        self.model_name = cleaned_model
        self.timeout_seconds = max(1.0, float(timeout_seconds))
        self.max_retries = max(0, int(max_retries))
        self._owns_client = client is None
        self.client: AsyncOpenAI = client or AsyncOpenAI(
            base_url=self.base_url,
            api_key=self.api_key,
            timeout=self.timeout_seconds,
            max_retries=self.max_retries,
            default_headers=dict(NGROK_DEFAULT_HEADERS),
        )

    @classmethod
    def from_settings(cls, cfg: Settings = settings) -> "LlmService":
        return cls(
            provider=cfg.llm_provider,
            base_url=cfg.llm_base_url,
            api_key=cfg.llm_api_key,
            model_name=cfg.llm_model_name,
            timeout_seconds=cfg.llm_timeout_seconds,
        )

    async def aclose(self) -> None:
        if self._owns_client:
            await self.client.close()

    async def __aenter__(self) -> "LlmService":
        return self

    async def __aexit__(self, exc_type: Any, exc: Any, tb: Any) -> None:
        await self.aclose()

    async def chat_json(
        self,
        *,
        system_prompt: str,
        user_prompt: str,
        temperature: float = 0.2,
    ) -> Tuple[Dict[str, Any], LlmEvaluationMetadata]:
        """Execute an async chat completion with enforced JSON object output."""
        system_prompt, _ = scrub_pii_before_external_embedding(system_prompt)
        user_prompt, _ = scrub_pii_before_external_embedding(user_prompt)
        started_at = time.perf_counter()
        try:
            completion = await self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                response_format={"type": "json_object"},
                temperature=temperature,
            )
        except (APITimeoutError, httpx.TimeoutException, asyncio.TimeoutError, TimeoutError) as exc:
            logger.warning(
                "LLM request timed out (provider=%s, model=%s, timeout=%.1fs)",
                self.provider,
                self.model_name,
                self.timeout_seconds,
            )
            raise LlmTimeoutError(
                f"LLM provider '{self.provider}' timed out after {self.timeout_seconds:.1f}s."
            ) from exc
        except APIConnectionError as exc:
            logger.error(
                "LLM connection failed (provider=%s)",
                self.provider,
            )
            raise LlmConnectionError(
                f"Unable to connect to LLM provider '{self.provider}'."
            ) from exc
        except APIStatusError as exc:
            logger.error(
                "LLM upstream HTTP error (provider=%s, status=%s)",
                self.provider,
                exc.status_code,
            )
            raise LlmUpstreamError(
                f"LLM provider '{self.provider}' returned HTTP {exc.status_code}.",
                status_code=exc.status_code,
            ) from exc
        except OpenAIError as exc:
            logger.error("Unexpected OpenAI SDK error (provider=%s)", self.provider)
            raise LlmUpstreamError(
                f"LLM provider '{self.provider}' request failed."
            ) from exc

        elapsed_ms = round((time.perf_counter() - started_at) * 1000.0, 2)

        choices = getattr(completion, "choices", None) or []
        if not choices:
            raise LlmJsonParseError("LLM response contained no completion choices.")

        message = getattr(choices[0], "message", None)
        raw_content = getattr(message, "content", None)
        parsed_json = _parse_json_object(raw_content)

        usage = getattr(completion, "usage", None)
        prompt_tokens = int(getattr(usage, "prompt_tokens", 0) or 0)
        completion_tokens = int(getattr(usage, "completion_tokens", 0) or 0)
        total_tokens = int(
            getattr(usage, "total_tokens", prompt_tokens + completion_tokens)
            or (prompt_tokens + completion_tokens)
        )

        metadata = LlmEvaluationMetadata(
            provider=self.provider,
            model_name=self.model_name,
            latency_ms=elapsed_ms,
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=total_tokens,
        )
        return parsed_json, metadata

    async def evaluate_interview_answer(
        self,
        request: InterviewEvaluateRequest,
    ) -> InterviewEvaluateResponse:
        """Evaluate a candidate's answer against a rubric and validate structured JSON output."""
        system_prompt, user_prompt = _build_evaluation_prompts(request)
        parsed_json, metadata = await self.chat_json(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            temperature=0.2,
        )

        try:
            evaluation = InterviewEvaluationResult.model_validate(parsed_json)
        except ValidationError as exc:
            logger.warning(
                "LLM evaluation JSON failed Pydantic schema validation: %s",
                exc.errors(),
            )
            raise LlmSchemaValidationError(
                "LLM returned JSON that does not match the evaluation schema.",
                validation_errors=[
                    {"loc": list(err.get("loc", ())), "msg": err.get("msg", "")}
                    for err in exc.errors()
                ],
            ) from exc

        return InterviewEvaluateResponse(
            success=True,
            evaluation=evaluation,
            metadata=metadata,
        )
