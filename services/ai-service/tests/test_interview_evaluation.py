"""Unit and API tests for InterviewX AsyncOpenAI LLM Service and /api/v1/interview/evaluate."""

from __future__ import annotations

import json
from types import SimpleNamespace
from typing import Any, Callable

import httpx
import pytest
from fastapi.testclient import TestClient
from openai import APIConnectionError, APITimeoutError, AsyncOpenAI

from src.config import Settings, settings
from src.main import app
from src.routers.interview_evaluation import get_llm_service
from src.services.llm_service import LlmService

VALID_EVALUATION_JSON = {
    "overall_score": 8.5,
    "max_score": 10.0,
    "summary": "ผู้สมัครอธิบายหลักการทำงานของ REST และ Idempotency ได้ชัดเจน พร้อมยกตัวอย่างการใช้งานจริง",
    "strengths": [
        "แยกความแตกต่างของ GET, PUT, POST ได้ถูกต้อง",
        "อธิบายการใช้ Idempotency-Key ในระบบ Payment ได้ดี",
    ],
    "weaknesses": [
        "ยังไม่ได้กล่าวถึงการจัดการ Retry Backoff เมื่อเกิด Network Timeout",
    ],
    "criterion_scores": [
        {
            "criterion": "ความถูกต้องทางเทคนิค",
            "score": 4.5,
            "max_score": 5.0,
            "reasoning": "อธิบาย HTTP semantics และ idempotency ได้ถูกต้องครบถ้วน",
        },
        {
            "criterion": "การประยุกต์ใช้งานจริง",
            "score": 4.0,
            "max_score": 5.0,
            "reasoning": "ยกตัวอย่างระบบ Payment แต่ขาดรายละเอียด retry policy",
        },
    ],
    "follow_up_question": "หาก client ส่งคำขอซ้ำพร้อม Idempotency-Key เดิมแต่ payload เปลี่ยนไป ระบบควรตอบกลับอย่างไร?",
}


class _FakeCompletions:
    def __init__(self, handler: Callable[..., Any]) -> None:
        self._handler = handler
        self.calls: list[dict[str, Any]] = []

    async def create(self, **kwargs: Any) -> Any:
        self.calls.append(kwargs)
        result = self._handler(**kwargs)
        if isinstance(result, Exception):
            raise result
        return result


class _FakeAsyncOpenAI:
    def __init__(self, handler: Callable[..., Any]) -> None:
        self.completions = _FakeCompletions(handler)
        self.chat = SimpleNamespace(completions=self.completions)
        self.closed = False

    async def close(self) -> None:
        self.closed = True


def _make_completion(content: str, prompt_tokens: int = 120, completion_tokens: int = 85) -> Any:
    return SimpleNamespace(
        choices=[SimpleNamespace(message=SimpleNamespace(content=content))],
        usage=SimpleNamespace(
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=prompt_tokens + completion_tokens,
        ),
    )


def _auth_headers() -> dict[str, str]:
    return {"x-internal-service-key": settings.internal_service_key}


def test_settings_loads_llm_env_defaults_and_overrides(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("LLM_PROVIDER", raising=False)
    monkeypatch.delenv("LLM_BASE_URL", raising=False)
    monkeypatch.delenv("LLM_API_KEY", raising=False)
    monkeypatch.delenv("LLM_MODEL_NAME", raising=False)

    default_cfg = Settings(_env_file=None)
    assert default_cfg.llm_provider == "ollama"
    assert default_cfg.llm_api_key == "ollama"
    assert default_cfg.llm_model_name == "qwen2.5:7b"

    monkeypatch.setenv("LLM_PROVIDER", "ollama")
    monkeypatch.setenv("LLM_BASE_URL", "https://abcd-1234.ngrok-free.app/v1")
    monkeypatch.setenv("LLM_API_KEY", "ollama")
    monkeypatch.setenv("LLM_MODEL_NAME", "qwen2.5:7b")
    monkeypatch.setenv("LLM_TIMEOUT_MS", "45000")

    custom_cfg = Settings(_env_file=None)
    assert custom_cfg.llm_base_url == "https://abcd-1234.ngrok-free.app/v1"
    assert custom_cfg.llm_timeout_seconds == 45.0


@pytest.mark.asyncio
async def test_llm_service_configures_async_openai_with_ngrok_header() -> None:
    service = LlmService(
        provider="ollama",
        base_url="https://demo-tunnel.ngrok-free.app/v1/",
        api_key="ollama",
        model_name="qwen2.5:7b",
        timeout_seconds=30.0,
    )
    try:
        assert isinstance(service.client, AsyncOpenAI)
        assert service.base_url == "https://demo-tunnel.ngrok-free.app/v1"
        assert str(service.client.base_url).rstrip("/") == "https://demo-tunnel.ngrok-free.app/v1"
        assert service.client.api_key == "ollama"
        assert service.client.default_headers.get("ngrok-skip-browser-warning") == "true"
    finally:
        await service.aclose()


def test_evaluate_endpoint_requires_valid_internal_key() -> None:
    client = TestClient(app)
    resp = client.post(
        "/api/v1/interview/evaluate",
        headers={"x-internal-service-key": "wrong-key"},
        json={
            "question": "Explain REST idempotency.",
            "candidate_answer": "PUT and DELETE are idempotent.",
            "rubric": "Score 0-10 on technical accuracy.",
        },
    )
    assert resp.status_code == 401


def test_evaluate_endpoint_success_with_structured_json_and_dict_rubric() -> None:
    fake_client = _FakeAsyncOpenAI(
        lambda **_: _make_completion(json.dumps(VALID_EVALUATION_JSON, ensure_ascii=False))
    )
    service = LlmService(
        provider="ollama",
        base_url="https://demo-tunnel.ngrok-free.app/v1",
        api_key="ollama",
        model_name="qwen2.5:7b",
        client=fake_client,  # type: ignore[arg-type]
    )

    async def _override_service():
        yield service

    app.dependency_overrides[get_llm_service] = _override_service
    try:
        client = TestClient(app)
        resp = client.post(
            "/api/v1/interview/evaluate",
            headers=_auth_headers(),
            json={
                "question": "อธิบายความหมายของ Idempotency ใน REST API",
                "candidate_answer": "GET และ PUT เป็น idempotent ส่วน POST ใช้ Idempotency-Key ช่วยป้องกันการตัดเงินซ้ำ",
                "rubric": {
                    "criteria": [
                        {"name": "ความถูกต้องทางเทคนิค", "max_score": 5},
                        {"name": "การประยุกต์ใช้งานจริง", "max_score": 5},
                    ]
                },
                "language": "th",
                "max_score": 10.0,
            },
        )
        assert resp.status_code == 200
        body = resp.json()
        assert body["success"] is True
        assert body["evaluation"]["overall_score"] == 8.5
        assert len(body["evaluation"]["criterion_scores"]) == 2
        assert body["metadata"]["provider"] == "ollama"
        assert body["metadata"]["model_name"] == "qwen2.5:7b"
        assert body["metadata"]["total_tokens"] == 205

        assert len(fake_client.completions.calls) == 1
        call_kwargs = fake_client.completions.calls[0]
        assert call_kwargs["model"] == "qwen2.5:7b"
        assert call_kwargs["response_format"] == {"type": "json_object"}
    finally:
        app.dependency_overrides.pop(get_llm_service, None)


def test_evaluate_endpoint_handles_timeout_with_504() -> None:
    req = httpx.Request("POST", "https://demo-tunnel.ngrok-free.app/v1/chat/completions")
    fake_client = _FakeAsyncOpenAI(lambda **_: APITimeoutError(request=req))
    service = LlmService(
        provider="ollama",
        base_url="https://demo-tunnel.ngrok-free.app/v1",
        api_key="ollama",
        model_name="qwen2.5:7b",
        timeout_seconds=15.0,
        client=fake_client,  # type: ignore[arg-type]
    )

    async def _override_service():
        yield service

    app.dependency_overrides[get_llm_service] = _override_service
    try:
        client = TestClient(app)
        resp = client.post(
            "/api/v1/interview/evaluate",
            headers=_auth_headers(),
            json={
                "question": "Explain database indexing.",
                "candidate_answer": "B-tree indexes speed up range queries.",
                "rubric": "Accuracy and trade-offs (0-10).",
            },
        )
        assert resp.status_code == 504
        detail = resp.json()["detail"]
        assert detail["error_code"] == "LLM_TIMEOUT"
    finally:
        app.dependency_overrides.pop(get_llm_service, None)


def test_evaluate_endpoint_handles_invalid_json_with_502() -> None:
    fake_client = _FakeAsyncOpenAI(lambda **_: _make_completion("Here is the score: {broken json"))
    service = LlmService(
        provider="ollama",
        base_url="https://demo-tunnel.ngrok-free.app/v1",
        api_key="ollama",
        model_name="qwen2.5:7b",
        client=fake_client,  # type: ignore[arg-type]
    )

    async def _override_service():
        yield service

    app.dependency_overrides[get_llm_service] = _override_service
    try:
        client = TestClient(app)
        resp = client.post(
            "/api/v1/interview/evaluate",
            headers=_auth_headers(),
            json={
                "question": "Explain CAP theorem.",
                "candidate_answer": "Consistency, Availability, Partition tolerance.",
                "rubric": "Explain trade-offs clearly.",
            },
        )
        assert resp.status_code == 502
        detail = resp.json()["detail"]
        assert detail["error_code"] == "LLM_JSON_PARSE_ERROR"
    finally:
        app.dependency_overrides.pop(get_llm_service, None)


def test_evaluate_endpoint_handles_schema_mismatch_with_502() -> None:
    bad_schema_payload = {
        "overall_score": 25.0,  # exceeds max_score (10.0)
        "max_score": 10.0,
        "summary": "Invalid out-of-range score",
    }
    fake_client = _FakeAsyncOpenAI(lambda **_: _make_completion(json.dumps(bad_schema_payload)))
    service = LlmService(
        provider="ollama",
        base_url="https://demo-tunnel.ngrok-free.app/v1",
        api_key="ollama",
        model_name="qwen2.5:7b",
        client=fake_client,  # type: ignore[arg-type]
    )

    async def _override_service():
        yield service

    app.dependency_overrides[get_llm_service] = _override_service
    try:
        client = TestClient(app)
        resp = client.post(
            "/api/v1/interview/evaluate",
            headers=_auth_headers(),
            json={
                "question": "Explain event loop in Node.js.",
                "candidate_answer": "It handles async I/O with libuv.",
                "rubric": "Score 0-10.",
            },
        )
        assert resp.status_code == 502
        detail = resp.json()["detail"]
        assert detail["error_code"] == "LLM_SCHEMA_VALIDATION_ERROR"
        assert len(detail["validation_errors"]) >= 1
    finally:
        app.dependency_overrides.pop(get_llm_service, None)


def test_evaluate_endpoint_handles_connection_error_with_503() -> None:
    req = httpx.Request("POST", "https://demo-tunnel.ngrok-free.app/v1/chat/completions")
    fake_client = _FakeAsyncOpenAI(lambda **_: APIConnectionError(request=req))
    service = LlmService(
        provider="ollama",
        base_url="https://demo-tunnel.ngrok-free.app/v1",
        api_key="ollama",
        model_name="qwen2.5:7b",
        client=fake_client,  # type: ignore[arg-type]
    )

    async def _override_service():
        yield service

    app.dependency_overrides[get_llm_service] = _override_service
    try:
        client = TestClient(app)
        resp = client.post(
            "/api/v1/interview/evaluate",
            headers=_auth_headers(),
            json={
                "question": "Explain Docker layers.",
                "candidate_answer": "Each Dockerfile instruction creates a cached layer.",
                "rubric": "Score 0-10.",
            },
        )
        assert resp.status_code == 503
        detail = resp.json()["detail"]
        assert detail["error_code"] == "LLM_CONNECTION_ERROR"
    finally:
        app.dependency_overrides.pop(get_llm_service, None)


def test_evaluate_endpoint_accepts_fenced_json_from_llm() -> None:
    fenced = f"```json\n{json.dumps(VALID_EVALUATION_JSON, ensure_ascii=False)}\n```"
    fake_client = _FakeAsyncOpenAI(lambda **_: _make_completion(fenced))
    service = LlmService(
        provider="ollama",
        base_url="https://demo-tunnel.ngrok-free.app/v1",
        api_key="ollama",
        model_name="qwen2.5:7b",
        client=fake_client,  # type: ignore[arg-type]
    )

    async def _override_service():
        yield service

    app.dependency_overrides[get_llm_service] = _override_service
    try:
        client = TestClient(app)
        resp = client.post(
            "/api/v1/interview/evaluate",
            headers=_auth_headers(),
            json={
                "question": "อธิบาย REST Idempotency",
                "candidate_answer": "PUT ซ้ำหลายครั้งได้ผลเดิม",
                "rubric": "ให้คะแนน 0-10",
            },
        )
        assert resp.status_code == 200
        assert resp.json()["evaluation"]["overall_score"] == 8.5
    finally:
        app.dependency_overrides.pop(get_llm_service, None)
