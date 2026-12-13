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
