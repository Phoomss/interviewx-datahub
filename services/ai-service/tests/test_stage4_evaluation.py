"""Stage 4 AI Service tests: inference, Ollama, streaming, metrics, evidence & security."""

from __future__ import annotations

import json
import httpx
import pytest
from fastapi.testclient import TestClient

from src.config import Settings, settings
from src.main import app
from src.schemas.stage4_evaluation import (
    BaseVsFineTunedRequest,
    EvaluationRecordInput,
    ModelRunMetricsInput,
    OllamaCompatibilityRequest,
    ScoreRecordsRequest,
    Stage4InferenceRequest,
)
from src.services.stage4_inference_service import Stage4InferenceService, _ollama_origin
from src.services.stage4_metrics_service import (
    compare_base_vs_finetuned,
    compute_pearson,
    compute_quadratic_weighted_kappa,
    compute_spearman,
    score_evaluation_records,
    validate_evidence_quotes,
)


def _auth_headers() -> dict[str, str]:
    return {"x-internal-service-key": settings.internal_service_key}


def test_stage4_endpoints_fail_closed_auth():
    client = TestClient(app)
    for method, path, body in [
        ("GET", "/internal/v1/stage4/ollama/health", None),
        ("GET", "/internal/v1/stage4/ollama/models", None),
        ("POST", "/internal/v1/stage4/ollama/compatibility", {"artifact_uri": "s3://x/a.gguf"}),
        ("POST", "/internal/v1/stage4/inference/run", {"provider": "mock", "model_id": "m", "messages": [{"role": "user", "content": "hi"}]}),
        ("POST", "/internal/v1/stage4/evaluation/score-records", {"records": []}),
    ]:
        resp = client.request(method, path, json=body)
        assert resp.status_code == 401
        resp_worker = client.request(
            method, path, json=body, headers={"x-internal-service-key": settings.gpu_training_worker_token}
        )
        assert resp_worker.status_code == 401


def test_ssrf_guard_blocks_cloud_metadata_and_invalid_schemes():
    for bad_url in [
        "http://169.254.169.254/latest/meta-data",
        "http://metadata.google.internal/computeMetadata/v1",
        "file:///etc/passwd",
        "ftp://localhost:11434",
    ]:
        with pytest.raises(ValueError):
            _ollama_origin(Settings(llm_base_url=bad_url))
    assert _ollama_origin(Settings(llm_base_url="http://localhost:11434/v1")) == "http://localhost:11434"


@pytest.mark.asyncio
async def test_ollama_discovery_health_and_chat_with_mock_transport():
    def handler(request: httpx.Request) -> httpx.Response:
        if request.url.path == "/api/version":
            return httpx.Response(200, json={"version": "0.6.4"})
        if request.url.path == "/api/tags":
            return httpx.Response(
                200,
                json={
                    "models": [
                        {
                            "name": "scb10x/llama3.1-typhoon2-8b-instruct:latest",
                            "digest": "abc123",
                            "size": 4_900_000_000,
                            "details": {
                                "family": "llama",
                                "parameter_size": "8B",
                                "quantization_level": "Q4_K_M",
                            },
                        }
                    ]
                },
            )
        if request.url.path == "/api/chat":
            payload = json.loads(request.content.decode())
            if payload.get("stream"):
                lines = [
                    json.dumps({"message": {"content": '{"overall_score": 8.5, '}, "done": False}),
                    json.dumps(
                        {
                            "message": {"content": '"max_score": 10, "summary": "Solid answer."}'},
                            "done": True,
                            "done_reason": "stop",
                            "model": payload["model"],
                            "prompt_eval_count": 32,
                            "eval_count": 16,
                            "eval_duration": 800_000_000,
                            "load_duration": 120_000_000,
                        }
                    ),
                ]
                return httpx.Response(200, text="\n".join(lines) + "\n")
            return httpx.Response(
                200,
                json={
                    "model": payload["model"],
                    "message": {"content": '{"overall_score": 8.5, "max_score": 10, "summary": "Good."}'},
                    "done": True,
                    "done_reason": "stop",
                    "prompt_eval_count": 40,
                    "eval_count": 20,
                    "eval_duration": 500_000_000,
                    "load_duration": 100_000_000,
                },
            )
        return httpx.Response(404)

    cfg = Settings(llm_base_url="http://localhost:11434/v1")
    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        health = await Stage4InferenceService.check_ollama_health(cfg=cfg, client=client)
        assert health.connected is True and health.version == "0.6.4"

        models = await Stage4InferenceService.list_ollama_models(cfg=cfg, client=client)
        assert models.connected is True and len(models.models) == 1
        assert models.models[0].quantization_level == "Q4_K_M"
        assert models.models[0].availability_status == "LOCALLY_INSTALLED"

        req = Stage4InferenceRequest(
            provider="ollama",
            model_id="scb10x/llama3.1-typhoon2-8b-instruct:latest",
            messages=[{"role": "user", "content": "Evaluate answer"}],
            expect_json=True,
        )
        res = await Stage4InferenceService.run_inference(req, cfg=cfg, client=client)
        assert res.is_mock is False and res.execution_mode == "REAL"
        assert res.json_valid is True
        assert res.input_tokens == 40 and res.output_tokens == 20
        assert res.generation_duration_ms == 500.0
        assert res.tokens_per_second == 40.0
        assert res.model_load_duration_ms == 100.0
        assert res.time_to_first_token_ms is None  # non-streaming never fabricates TTFT

        chunks = [
            json.loads(line)
            async for line in Stage4InferenceService.stream_inference(req, cfg=cfg, client=client)
        ]
        assert any(c["type"] == "delta" for c in chunks)
        done = [c for c in chunks if c["type"] == "done"][-1]["result"]
        assert done["json_valid"] is True and done["output_tokens"] == 16 and done["tokens_per_second"] == 20.0


def test_ollama_compatibility_distinguishes_lora_gguf_modelfile_and_cloud():
    lora = Stage4InferenceService.check_ollama_compatibility(
        OllamaCompatibilityRequest(
            artifact_uri="s3://dataset-exports/job1/lora-adapter/adapter_model.safetensors",
            base_model="scb10x/llama3.1-typhoon2-8b-instruct",
            artifact_files=["lora-adapter/adapter_config.json", "lora-adapter/adapter_model.safetensors"],
        )
    )
    assert lora.directly_runnable_by_ollama is False
    assert lora.compatibility_status == "REQUIRES_GGUF_CONVERSION_OR_MERGE"
    assert lora.model_family == "llama-3.1"

    gguf_only = Stage4InferenceService.check_ollama_compatibility(
        OllamaCompatibilityRequest(artifact_uri="s3://dataset-exports/job1/gguf/model-q4_k_m.gguf")
    )
    assert gguf_only.directly_runnable_by_ollama is False
    assert gguf_only.compatibility_status == "REQUIRES_MODELFILE_IMPORT"

    bundle = Stage4InferenceService.check_ollama_compatibility(
        OllamaCompatibilityRequest(
            artifact_uri="s3://dataset-exports/job1/gguf/model-q4_k_m.gguf",
            artifact_files=["gguf/model-q4_k_m.gguf", "gguf/Modelfile"],
        )
    )
    assert bundle.directly_runnable_by_ollama is True
    assert bundle.compatibility_status == "DIRECTLY_RUNNABLE_GGUF"

    cloud = Stage4InferenceService.check_ollama_compatibility(
        OllamaCompatibilityRequest(artifact_uri="ft:gpt-4o-mini:org:job:abc")
    )
    assert cloud.directly_runnable_by_ollama is False
    assert cloud.compatibility_status == "UNSUPPORTED_ARTIFACT"


def test_metric_edge_cases_never_fabricate_zeros_or_hide_failures():
    # Empty dataset -> rates are None, reference stats UNAVAILABLE
    empty = score_evaluation_records(ScoreRecordsRequest(records=[]))
    assert empty.quality_metrics.sample_count == 0
    assert empty.quality_metrics.json_validity_rate is None
    assert empty.quality_metrics.mean_rubric_score is None
    assert empty.quality_metrics.reference_agreement.mae.status == "UNAVAILABLE"
    assert empty.performance_metrics.mean_latency_ms is None
    assert empty.performance_metrics.mean_tokens_per_second is None

    # Mixed valid, invalid JSON, out-of-range score, missing tokens, zero duration, timeout & failed
    records = [
        EvaluationRecordInput(
            record_id="r1",
            candidate_answer="I use idempotency keys stored in PostgreSQL.",
            generated_text=json.dumps(
                {
                    "overall_score": 8.0,
                    "max_score": 10.0,
                    "summary": "Clear explanation with database persistence.",
                    "evidence_quotes": ["idempotency keys stored in PostgreSQL"],
                    "criterion_scores": [{"criterion": "accuracy", "score": 8.0}],
                }
            ),
            reference_score=8.0,
            latency_ms=120.0,
            generation_duration_ms=100.0,
            output_tokens=50,
            status="SUCCESS",
        ),
        EvaluationRecordInput(
            record_id="r2",
            candidate_answer="I add retries.",
            generated_text=json.dumps(
                {
                    "overall_score": 12.0,  # out of range (> 10)
                    "max_score": 10.0,
                    "summary": "Fabricated quote test.",
                    "evidence_quotes": ["this quote does not exist in answer"],
                }
            ),
            reference_score=6.0,
            latency_ms=200.0,
            generation_duration_ms=0.0,  # zero duration must NOT divide by zero
            output_tokens=20,
            status="SUCCESS",
        ),
        EvaluationRecordInput(
            record_id="r3",
            generated_text="not valid json at all",
            latency_ms=None,  # missing latency
            output_tokens=None,  # missing tokens
            status="SUCCESS",
        ),
        EvaluationRecordInput(
            record_id="r4",
            status="TIMEOUT",
            error="Timed out",
            latency_ms=60000.0,
        ),
        EvaluationRecordInput(
            record_id="r5",
            status="FAILED",
            error="Upstream 503",
        ),
    ]
    res = score_evaluation_records(
        ScoreRecordsRequest(records=records, require_explanation=True, validate_evidence_quotes=True)
    )
    qm = res.quality_metrics
    pm = res.performance_metrics

    assert qm.sample_count == 5
    assert qm.successful_count == 3 and qm.failed_count == 2 and qm.timeout_count == 1
    assert qm.success_rate == 0.6 and qm.failure_rate == 0.4 and qm.timeout_rate == 0.2
    assert qm.json_validity_rate == 0.4  # 2 of 5 (failed records stay in denominator)
    assert qm.schema_compliance_rate == 0.2  # only r1 passes range + evidence + required fields
    assert qm.score_range_compliance == 0.2  # only r1 in [0, 10]
    assert qm.evidence_validity_rate == 0.5  # r1 valid, r2 fabricated quote invalid
    assert qm.mean_rubric_score == 8.0
    assert qm.reference_agreement.mae.value == 0.0 and qm.reference_agreement.mae.sample_count == 1
    assert qm.reference_agreement.pearson_r.status == "UNAVAILABLE"  # insufficient samples

    assert pm.latency_sample_count == 3
    assert pm.p95_sample_warning is not None  # n < 20 warning
    assert pm.tokens_per_second_sample_count == 1  # zero-duration r2 excluded safely
    assert pm.mean_tokens_per_second == 500.0  # 50 tokens / 0.1s


def test_statistical_edge_cases_constant_and_valid_correlations():
    # Constant values -> UNAVAILABLE (never 0 or NaN)
    assert compute_pearson([5.0, 5.0, 5.0], [1.0, 2.0, 3.0]).status == "UNAVAILABLE"
    assert compute_spearman([5.0, 5.0, 5.0], [1.0, 2.0, 3.0]).status == "UNAVAILABLE"
    assert compute_quadratic_weighted_kappa([5.0, 5.0, 5.0], [5.0, 5.0, 5.0], 0, 10).status == "UNAVAILABLE"

    # Insufficient samples
    assert compute_pearson([1.0, 2.0], [1.0, 2.0]).status == "UNAVAILABLE"

    # Perfect monotonic correlation
    p = compute_pearson([1.0, 2.0, 3.0, 4.0], [2.0, 4.0, 6.0, 8.0])
    assert p.status == "COMPUTED" and p.value == 1.0
    s = compute_spearman([1.0, 2.0, 3.0, 4.0], [10.0, 20.0, 100.0, 500.0])
    assert s.status == "COMPUTED" and s.value == 1.0
    k = compute_quadratic_weighted_kappa([2.0, 5.0, 8.0, 9.0], [2.0, 5.0, 8.0, 9.0], 0, 10)
    assert k.status == "COMPUTED" and k.value == 1.0


def test_evidence_quote_validator():
    ev_ok = validate_evidence_quotes(
        {"evidence_quotes": ["B-Tree index speeds up lookups"]},
        "Using a B-Tree   index speeds up lookups for range queries.",
    )
    assert ev_ok.valid is True and ev_ok.quotes_verified == 1

    ev_bad = validate_evidence_quotes(
        {"evidence_quotes": ["quantum blockchain optimizer"]},
        "I used a PostgreSQL B-Tree index.",
    )
    assert ev_bad.valid is False and ev_bad.missing_quotes == ["quantum blockchain optimizer"]


def test_base_vs_finetuned_deltas_zero_denominator_and_comparability_warnings():
    base_score = score_evaluation_records(
        ScoreRecordsRequest(
            records=[
                EvaluationRecordInput(
                    record_id="r1",
                    generated_text="invalid",  # json_validity_rate = 0.0 -> tests zero denominator!
                    latency_ms=400.0,
                    status="SUCCESS",
                )
            ]
        )
    )
    ft_score = score_evaluation_records(
        ScoreRecordsRequest(
            records=[
                EvaluationRecordInput(
                    record_id="r1",
                    generated_text=json.dumps({"overall_score": 8.5, "max_score": 10.0, "summary": "Good."}),
                    latency_ms=250.0,
                    status="SUCCESS",
                )
            ]
        )
    )
    comp = compare_base_vs_finetuned(
        BaseVsFineTunedRequest(
            base_run=ModelRunMetricsInput(
                model_id="base-m",
                model_variant="base",
                provider="ollama",
                quantization="Q4_K_M",
                quality_metrics=base_score.quality_metrics,
                performance_metrics=base_score.performance_metrics,
            ),
            fine_tuned_run=ModelRunMetricsInput(
                model_id="ft-m",
                model_variant="fine_tuned",
                provider="gpu_worker",  # intentionally different to trigger comparability warning
                quantization="4bit",
                quality_metrics=ft_score.quality_metrics,
                performance_metrics=ft_score.performance_metrics,
                training_diagnostics={"training_loss": 0.42, "eval_loss": 0.39},
            ),
        )
    )
    assert comp.comparable_conditions is False
    assert any("providers differ" in w for w in comp.comparability_warnings)
    json_delta = next(d for d in comp.quality_deltas if d.metric == "json_validity_rate")
    assert json_delta.improvement == 1.0
    assert json_delta.percentage_point_change == 100.0
    assert json_delta.percentage_change is None  # zero denominator handled safely!
    lat_delta = next(d for d in comp.performance_deltas if d.metric == "mean_latency_ms")
    assert lat_delta.improvement == 150.0  # lower is better: 400 - 250 = +150ms faster
    assert "not proof of interview evaluation quality" in comp.training_diagnostics_note


def test_http_mock_inference_and_stream_contract():
    client = TestClient(app)
    resp = client.post(
        "/internal/v1/stage4/inference/run",
        headers=_auth_headers(),
        json={
            "provider": "mock",
            "model_id": "scb10x/llama3.1-typhoon2-8b-instruct",
            "model_variant": "fine_tuned",
            "messages": [{"role": "user", "content": "Explain REST idempotency."}],
            "expect_json": True,
        },
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["is_mock"] is True and body["execution_mode"] == "MOCK"
    assert body["json_valid"] is True and body["structured_output"]["overall_score"] == 8.6

    stream_resp = client.post(
        "/internal/v1/stage4/inference/stream",
        headers=_auth_headers(),
        json={
            "provider": "mock",
            "model_id": "scb10x/llama3.1-typhoon2-8b-instruct",
            "messages": [{"role": "user", "content": "Explain REST idempotency."}],
        },
    )
    assert stream_resp.status_code == 200
    lines = [json.loads(line) for line in stream_resp.text.splitlines() if line.strip()]
    assert any(l["type"] == "delta" for l in lines)
    assert lines[-1]["type"] == "done" and lines[-1]["result"]["is_mock"] is True


def test_gpu_worker_inference_bounds_max_new_tokens_and_detects_truncation():
    import asyncio
    captured_payloads = []

    def handler(request: httpx.Request) -> httpx.Response:
        if request.url.path == "/v1/generate":
            body = json.loads(request.content.decode("utf-8"))
            captured_payloads.append(body)
            return httpx.Response(
                200,
                json={
                    "outputs": [
                        {
                            "text": '{"overall_score": 8, "max_score": 10, "summary": "cut off mid-json',
                            "latency_ms": 12500,
                            "input_tokens": 410,
                            "output_tokens": 1024,
                            "max_new_tokens_applied": body["max_new_tokens"],
                            "truncated": True,
                            "finish_reason": "length",
                        }
                    ]
                },
            )
        return httpx.Response(404)

    cfg = Settings(
        gpu_training_worker_url="http://localhost:8001",
        gpu_training_worker_token="distinct-worker-token-for-test",
        internal_service_key="distinct-internal-key-for-test",
    )

    async def _run():
        async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as http_client:
            return await Stage4InferenceService.run_inference(
                Stage4InferenceRequest(
                    provider="gpu_worker",
                    model_id="scb10x/llama3.1-typhoon2-8b-instruct",
                    model_variant="fine_tuned",
                    messages=[{"role": "user", "content": "Evaluate this answer"}],
                    max_tokens=2048,  # must be clamped to 1024 for worker contract
                    expect_json=True,
                ),
                cfg=cfg,
                client=http_client,
            )

    res = asyncio.run(_run())
    assert captured_payloads[0]["max_new_tokens"] == 1024
    assert res.finish_reason == "length"
    assert res.provider_metadata["truncated"] is True
    assert res.input_tokens == 410
    assert res.output_tokens == 1024
    assert res.json_valid is False
    assert res.structured_output is None

    # Truncated JSON must NEVER be classified as schema-compliant
    scored = score_evaluation_records(
        ScoreRecordsRequest(
            task_type="interview_answer_evaluation",
            rubric_version="domain-policy-1.0.0",
            records=[
                {
                    "record_id": "trunc-1",
                    "question": "Q",
                    "candidate_answer": "A",
                    "generated_text": res.generated_text,
                    "parsed_output": res.structured_output,
                    "status": "SUCCESS",
                }
            ],
        )
    )
    assert scored.quality_metrics.json_validity_rate == 0.0
    assert scored.quality_metrics.schema_compliance_rate == 0.0
    assert scored.record_results[0].json_valid is False
    assert scored.record_results[0].schema_compliant is False
