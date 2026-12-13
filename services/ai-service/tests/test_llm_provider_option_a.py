"""Tests for Option A Thin LLM Provider Gateway & Prompt Registry (Zero LangChain)."""

from __future__ import annotations

import json
import pathlib
import httpx
import pytest

from src.services.llm_provider import (
    CircuitBreakerState,
    GeminiLlmProvider,
    LlmProviderGateway,
    LlmProviderUnavailableError,
    OpenAiLlmProvider,
)
from src.services.prompt_registry import compute_prompt_hash, get_prompt


def test_requirements_has_no_langchain_or_langgraph() -> None:
    req_txt = pathlib.Path(__file__).resolve().parents[1] / "requirements.txt"
    content = req_txt.read_text(encoding="utf-8").lower()
    assert "langchain" not in content
    assert "langgraph" not in content


def test_prompt_registry_hash_is_deterministic() -> None:
    p1 = get_prompt("ds03_question_draft")
    p2 = compute_prompt_hash(p1.template, p1.version)
    assert p1.prompt_hash == p2
    assert len(p1.prompt_hash) == 64


def test_missing_api_key_fails_closed() -> None:
    with pytest.raises(LlmProviderUnavailableError):
        GeminiLlmProvider(api_key="")
    gateway = LlmProviderGateway(primary=None, fallback=None)
    with pytest.raises(LlmProviderUnavailableError):
        gateway.invoke_json("sys", "user")


def test_circuit_breaker_trips_at_5_and_gateway_falls_back() -> None:
    now = [0.0]
    cb = CircuitBreakerState(failure_threshold=5, cooldown_seconds=60.0, clock_fn=lambda: now[0])
    assert cb.is_open() is False
    for _ in range(5):
        cb.record_failure()
    assert cb.is_open() is True

    def failing_handler(_: httpx.Request) -> httpx.Response:
        return httpx.Response(503, json={"error": "unavailable"})

    def ok_openai_handler(request: httpx.Request) -> httpx.Response:
        body = json.loads(request.content.decode("utf-8"))
        # Verify PII scrubbing occurred before external call
        assert "[REDACTED_EMAIL]" in body["messages"][1]["content"]
        return httpx.Response(
            200,
            json={
                "choices": [{"message": {"content": '{"question_text": "Explain HTTP GET vs POST."}'}}],
                "usage": {"prompt_tokens": 12, "completion_tokens": 8, "total_tokens": 20},
            },
        )

    primary = GeminiLlmProvider(
        api_key="test-gemini",
        max_retries=0,
        transport=httpx.MockTransport(failing_handler),
        circuit_breaker=cb,
    )
    fallback = OpenAiLlmProvider(
        api_key="test-openai",
        max_retries=0,
        transport=httpx.MockTransport(ok_openai_handler),
    )
    gateway = LlmProviderGateway(primary=primary, fallback=fallback)
    res = gateway.invoke_json("sys", "Candidate email is alice@example.com")
    assert res.provider == "OPENAI"
    assert res.usage.total_tokens == 20
    assert res.pii_redactions_applied >= 1
