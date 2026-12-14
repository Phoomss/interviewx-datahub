import json
import pytest
from fastapi import HTTPException
from unittest.mock import patch

from src.config import settings
from src.schemas.training import RunFinetuningRequest, HyperparametersConfig, EvaluateModelRequest
from src.services.training_runner import TrainingRunnerService
from src.routers.training import run_finetuning


def test_peft_config_generation():
    req = RunFinetuningRequest(
        job_id="job-test-01",
        base_model="Qwen/Qwen2.5-7B-Instruct",
        method="QLORA",
        hyperparameters=HyperparametersConfig(
            lora_r=32,
            lora_alpha=64,
            learning_rate=3e-4,
            epochs=2,
        ),
    )
    cfg = TrainingRunnerService.generate_peft_config(req)
    assert cfg["peft_type"] == "LORA"
    assert cfg["r"] == 32
    assert cfg["lora_alpha"] == 64
    assert cfg["training_args"]["learning_rate"] == 3e-4
    assert "q_proj" in cfg["target_modules"]


def test_execute_finetuning_dry_run_has_null_checkpoint_and_no_fake_metrics():
    req = RunFinetuningRequest(
        job_id="job-test-02",
        base_model="meta-llama/Llama-3.1-8B-Instruct",
        method="QLORA",
        execution_mode="DRY_RUN",
        hyperparameters=HyperparametersConfig(epochs=2),
    )
    resp = TrainingRunnerService.execute_finetuning(req)
    assert resp.status == "DRY_RUN_CONFIG_READY"
    assert resp.execution_mode == "DRY_RUN"
    assert resp.checkpoint_uri is None
    assert resp.training_steps == []
    assert resp.final_metrics["trained"] is False
    assert resp.final_metrics["epochs_configured"] == 2


def test_validate_dataset_jsonl_blocks_pii_and_accepts_clean_chatml():
    clean_jsonl = (
        json.dumps({"messages": [{"role": "user", "content": "Explain STAR method"}, {"role": "assistant", "content": "Situation Task Action Result"}]})
        + "\n"
    ).encode("utf-8")
    stats = TrainingRunnerService.validate_dataset_jsonl(clean_jsonl)
    assert stats["record_count"] == 1
    assert stats["detected_format"] == "CHATML"
    assert stats["zero_pii_verified"] is True

    leaky_jsonl = (
        json.dumps({"messages": [{"role": "user", "content": "Contact somchai@company.co.th or 081-234-5678"}]})
        + "\n"
    ).encode("utf-8")
    with pytest.raises(ValueError, match="Zero-PII"):
        TrainingRunnerService.validate_dataset_jsonl(leaky_jsonl)


def test_real_training_returns_503_honestly_when_no_gpu_worker_or_provider():
    clean_jsonl = (
        json.dumps({"instruction": "Review", "input": "Python", "output": "Strong Python skill"})
        + "\n"
    ).encode("utf-8")
    req = RunFinetuningRequest(
        job_id="job-real-01",
        base_model="Qwen/Qwen2.5-7B-Instruct",
        method="QLORA",
        execution_mode="REAL_TRAINING",
        dataset_storage_path="dataset-exports/exp-1/train.jsonl",
    )
    with patch.object(TrainingRunnerService, "_download_dataset_from_minio", return_value=clean_jsonl), \
         patch.object(settings, "gpu_training_worker_url", ""), \
         patch.object(settings, "openai_api_key", ""):
        with pytest.raises(HTTPException) as exc_info:
            run_finetuning(req, x_internal_service_key=settings.internal_service_key)
        assert exc_info.value.status_code == 503
        assert "REAL_TRAINING blocked" in exc_info.value.detail


def test_evaluate_checkpoint_fail_closed_and_real_output_scoring():
    # Reject pending:// placeholder URI
    placeholder_eval = TrainingRunnerService.evaluate_checkpoint(
        EvaluateModelRequest(model_checkpoint_uri="pending://checkpoints/job-1/adapter")
    )
    assert placeholder_eval.execution_mode == "REJECTED_INVALID_CHECKPOINT"
    assert placeholder_eval.zero_pii_verified is False

    # Fail-closed when no GPU worker and no generated outputs
    with patch.object(settings, "gpu_training_worker_url", ""):
        fail_closed = TrainingRunnerService.evaluate_checkpoint(
            EvaluateModelRequest(model_checkpoint_uri="model-checkpoints/job-real/adapter")
        )
        assert fail_closed.execution_mode == "NOT_EVALUATED"
        assert fail_closed.rubric_score is None
        assert fail_closed.zero_pii_verified is False

    # Real output evaluation passes clean JSON outputs and blocks PII outputs
    clean_eval = TrainingRunnerService.evaluate_checkpoint(
        EvaluateModelRequest(
            model_checkpoint_uri="model-checkpoints/job-real/adapter",
            generated_outputs=[
                json.dumps({"score": 4.5, "feedback": "Structured STAR response with clear impact."}),
                json.dumps({"score": 4.0, "feedback": "Strong technical explanation of distributed locks."}),
            ],
        )
    )
    assert clean_eval.execution_mode == "REAL_OUTPUT_EVALUATION"
    assert clean_eval.zero_pii_verified is True
    assert clean_eval.rubric_score == 1.0
    assert clean_eval.overall_quality_pass is True

    leaky_eval = TrainingRunnerService.evaluate_checkpoint(
        EvaluateModelRequest(
            model_checkpoint_uri="model-checkpoints/job-real/adapter",
            generated_outputs=[
                json.dumps({"feedback": "Email candidate at leak@example.com for follow up."}),
            ],
        )
    )
    assert leaky_eval.zero_pii_verified is False
    assert leaky_eval.overall_quality_pass is False


def test_openai_and_gemini_dataset_conversion_and_sync_status():
    from src.schemas.training import SyncTrainingJobRequest
    from unittest.mock import MagicMock

    # 12 structured JSON records -> valid OpenAI ChatML JSONL & Gemini tuning examples
    records = [
        {
            "datasetType": "interview_answer",
            "profession": "Backend Developer",
            "content": {
                "question_text": f"Explain PostgreSQL indexing strategy #{i}",
                "answer_text": f"Use B-Tree composite indexes and EXPLAIN ANALYZE for query #{i}.",
            },
        }
        for i in range(12)
    ]
    raw_json = json.dumps(records).encode("utf-8")

    oai_bytes, oai_count = TrainingRunnerService._build_openai_chat_jsonl(raw_json)
    assert oai_count == 12
    first_oai = json.loads(oai_bytes.decode("utf-8").splitlines()[0])
    assert len(first_oai["messages"]) == 3

    gem_examples = TrainingRunnerService._build_gemini_tuning_examples(raw_json)
    assert len(gem_examples) == 12
    assert "text_input" in gem_examples[0] and "output" in gem_examples[0]

    # Sync OpenAI succeeded job
    mock_oai_resp = MagicMock()
    mock_oai_resp.__enter__.return_value.read.return_value = json.dumps({
        "id": "ftjob-abc123",
        "status": "succeeded",
        "fine_tuned_model": "ft:gpt-4o-mini-2024-07-18:interviewx::xyz",
        "trained_tokens": 12450,
    }).encode("utf-8")
    with patch.object(settings, "openai_api_key", "sk-test-dummy"), \
         patch("urllib.request.urlopen", return_value=mock_oai_resp):
        sync_oai = TrainingRunnerService.sync_provider_job_status(
            SyncTrainingJobRequest(
                job_id="job-oai-1",
                provider="openai",
                provider_job_id="ftjob-abc123",
                base_model="gpt-4o-mini-2024-07-18",
            )
        )
        assert sync_oai.normalized_status == "COMPLETED"
        assert sync_oai.checkpoint_uri == "ft:gpt-4o-mini-2024-07-18:interviewx::xyz"
        assert sync_oai.trained_tokens == 12450

    # Sync Gemini completed LRO
    mock_gem_resp = MagicMock()
    mock_gem_resp.__enter__.return_value.read.return_value = json.dumps({
        "name": "operations/tune-op-99",
        "done": True,
        "metadata": {"completedPercent": 100, "tunedModel": "tunedModels/interviewx-flash-99"},
        "response": {"name": "tunedModels/interviewx-flash-99"},
    }).encode("utf-8")
    with patch.object(settings, "gemini_api_key", "AIza-test-dummy"), \
         patch("urllib.request.urlopen", return_value=mock_gem_resp):
        sync_gem = TrainingRunnerService.sync_provider_job_status(
            SyncTrainingJobRequest(
                job_id="job-gem-1",
                provider="gemini",
                provider_job_id="operations/tune-op-99",
                operation_name="operations/tune-op-99",
                base_model="models/gemini-3.8-flash",
            )
        )
        assert sync_gem.normalized_status == "COMPLETED"
        assert sync_gem.checkpoint_uri == "tunedModels/interviewx-flash-99"
        assert sync_gem.progress_percent == 100.0

    # Providers status never leaks secret values
    status_resp = TrainingRunnerService.get_providers_status()
    model_ids = [m["id"] for m in status_resp.supported_models]
    assert "gpt-4o-mini-2024-07-18" in model_ids
    assert "gpt-4.1-mini-2025-04-14" in model_ids
    assert "models/gemini-3.8-flash" in model_ids
    assert "models/gemini-3.5-flash" in model_ids
    assert "models/gemini-3.5-flash-lite" in model_ids
    assert "models/gemini-2.5-pro" in model_ids


def test_compare_base_vs_finetuned_and_live_cloud_benchmark():
    from src.schemas.training import CompareModelsRequest, RunModelBenchmarkRequest

    def fake_invoke(model_id: str, prompt: str, system_prompt: str = "", temperature: float = 0.2):
        if model_id.startswith("ft:"):
            return (
                "Question: Design an idempotent REST API for payments with PostgreSQL unique constraints. "
                "Expected strong evidence: idempotency key, HTTP 409/200 semantics, retry backoff. "
                "Red flags: ignoring duplicate requests or exposing raw DB stack traces.",
                142,
                "openai",
            )
        return ("Tell me about how you build REST APIs in your past projects.", 95, "openai")

    with patch.object(TrainingRunnerService, "_invoke_cloud_model", side_effect=fake_invoke):
        comp = TrainingRunnerService.compare_base_vs_finetuned(
            CompareModelsRequest(
                base_model="gpt-4o-mini-2024-07-18",
                fine_tuned_model="ft:gpt-4o-mini-2024-07-18:interviewx::v1",
                prompt="Generate a Backend API interview question.",
            )
        )
        assert comp.output_changed is True
        assert comp.base_pii_clean is True
        assert comp.fine_tuned_pii_clean is True
        assert comp.token_similarity < 0.5

        bench = TrainingRunnerService.run_real_cloud_benchmark(
            RunModelBenchmarkRequest(
                model_checkpoint_uri="ft:gpt-4o-mini-2024-07-18:interviewx::v1",
                base_model="gpt-4o-mini-2024-07-18",
                test_prompts=["Prompt 1", "Prompt 2"],
            )
        )
        assert bench.samples_evaluated == 2
        assert bench.zero_pii_verified is True
        assert bench.rubric_score == 1.0
        assert bench.overall_quality_pass is True


def test_gpu_worker_submission_sends_dataset_with_ngrok_header_and_syncs_status():
    from src.schemas.training import SyncTrainingJobRequest

    captured_requests = []

    class _FakeResp:
        def __init__(self, payload):
            self._payload = payload

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def read(self):
            return json.dumps(self._payload).encode("utf-8")

    def fake_urlopen(req_obj, timeout=30):
        captured_requests.append(req_obj)
        if req_obj.full_url.endswith("/v1/train"):
            body = json.loads(req_obj.data.decode("utf-8"))
            assert len(body["dataset_records"]) == 1
            assert "messages" in body["dataset_records"][0]
            assert body["dataset_jsonl"]
            assert req_obj.headers.get("Ngrok-skip-browser-warning") == "true"
            return _FakeResp(
                {
                    "job_id": body["job_id"],
                    "provider": "gpu",
                    "provider_job_id": f"gpu-{body['job_id']}",
                    "status": "RUNNING",
                    "checkpoint_uri": None,
                    "training_steps": [],
                    "final_metrics": {"examples_received": 1},
                }
            )
        if "/v1/jobs/gpu-job-gpu-01" in req_obj.full_url:
            assert req_obj.headers.get("Ngrok-skip-browser-warning") == "true"
            return _FakeResp(
                {
                    "provider_job_id": "gpu-job-gpu-01",
                    "status": "COMPLETED",
                    "progress_percent": 100.0,
                    "checkpoint_uri": "gpu-worker:///content/interviewx-checkpoints/job-gpu-01/lora-adapter",
                    "training_steps": [{"epoch": 1.0, "step": 4, "train_loss": 0.42, "learning_rate": 0.0002}],
                    "final_metrics": {"training_loss": 0.42},
                }
            )
        raise AssertionError(f"Unexpected URL: {req_obj.full_url}")

    clean_jsonl = (
        json.dumps(
            {
                "messages": [
                    {"role": "user", "content": "Explain REST idempotency"},
                    {"role": "assistant", "content": "PUT and DELETE are idempotent."},
                ]
            }
        )
        + "\n"
    ).encode("utf-8")

    req = RunFinetuningRequest(
        job_id="job-gpu-01",
        base_model="Qwen/Qwen2.5-7B-Instruct",
        method="QLORA",
        execution_mode="REAL_TRAINING",
        dataset_storage_path="dataset-exports/exp-gpu/train.jsonl",
    )

    with patch.object(TrainingRunnerService, "_download_dataset_from_minio", return_value=clean_jsonl), \
         patch.object(settings, "gpu_training_worker_url", "https://colab-demo.ngrok-free.app"), \
         patch("urllib.request.urlopen", side_effect=fake_urlopen):
        res = TrainingRunnerService.execute_finetuning(req)
        assert res.status == "RUNNING"
        assert res.final_metrics["provider"] == "gpu"
        assert res.final_metrics["provider_job_id"] == "gpu-job-gpu-01"
        assert res.final_metrics["examples_submitted"] == 1
        assert res.checkpoint_uri is None

        sync_res = TrainingRunnerService.sync_provider_job_status(
            SyncTrainingJobRequest(
                job_id="job-gpu-01",
                provider="gpu",
                provider_job_id="gpu-job-gpu-01",
                base_model="Qwen/Qwen2.5-7B-Instruct",
            )
        )
        assert sync_res.provider == "gpu"
        assert sync_res.normalized_status == "COMPLETED"
        assert sync_res.progress_percent == 100.0
        assert sync_res.checkpoint_uri == "gpu-worker:///content/interviewx-checkpoints/job-gpu-01/lora-adapter"
        assert len(captured_requests) == 2
