import importlib.util
import json
from pathlib import Path
import re
import sys
from unittest.mock import MagicMock, patch

from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import ValidationError
import pytest

from src.config import settings
from src.routers.training import router
from src.schemas.base_models import DEFAULT_BASE_MODEL, SUPPORTED_GPU_MODEL_IDS
from src.schemas.training import CompareModelsRequest, RunFinetuningRequest, RunModelBenchmarkRequest
from src.services.training_runner import TrainingRunnerService as Runner


@pytest.mark.parametrize("model", SUPPORTED_GPU_MODEL_IDS)
def test_training_and_inference_schemas_accept_each_gpu_model(model):
    assert RunFinetuningRequest(job_id="job", base_model=model).base_model == model
    assert CompareModelsRequest(base_model=model, fine_tuned_model="gpu-worker:///adapter", prompt="Question").base_model == model
    assert RunModelBenchmarkRequest(base_model=model, model_checkpoint_uri="gpu-worker:///adapter").base_model == model


def test_defaults_and_legacy_aliases():
    assert RunFinetuningRequest(job_id="job").base_model == DEFAULT_BASE_MODEL
    assert CompareModelsRequest(fine_tuned_model="gpu-worker:///adapter", prompt="Question").base_model == DEFAULT_BASE_MODEL
    assert RunModelBenchmarkRequest(model_checkpoint_uri="gpu-worker:///adapter").base_model == DEFAULT_BASE_MODEL
    assert RunFinetuningRequest(job_id="job", base_model="Qwen/Qwen2.5-7B-Instruct").base_model == SUPPORTED_GPU_MODEL_IDS[-1]


@pytest.mark.parametrize("model", ["unknown/model", "", 123, None])
def test_schemas_reject_unregistered_models(model):
    for schema, payload in [
        (RunFinetuningRequest, {"job_id": "job"}),
        (CompareModelsRequest, {"fine_tuned_model": "gpu-worker:///adapter", "prompt": "Question"}),
        (RunModelBenchmarkRequest, {"model_checkpoint_uri": "gpu-worker:///adapter"}),
    ]:
        with pytest.raises(ValidationError):
            schema(**payload, base_model=model)


@pytest.mark.parametrize("model", SUPPORTED_GPU_MODEL_IDS)
def test_selected_model_reaches_training_and_generation_worker(model):
    records = [{"messages": [{"role": "user", "content": "Question"}, {"role": "assistant", "content": "Answer"}]}]
    response = MagicMock()
    response.__enter__.return_value.read.return_value = b'{"status":"RUNNING","provider_job_id":"gpu-job"}'
    with patch.object(settings, "gpu_training_worker_url", "https://worker.test"), \
         patch.object(Runner, "_download_dataset_from_minio", return_value=json.dumps(records[0]).encode()), \
         patch("urllib.request.urlopen", return_value=response) as http:
        result = Runner.execute_finetuning(RunFinetuningRequest(
            job_id="job", base_model=model, execution_mode="REAL_TRAINING", dataset_storage_path="dataset-exports/train.jsonl",
        ))
        assert result.base_model == model
        assert json.loads(http.call_args.args[0].data)["base_model"] == model
        response.__enter__.return_value.read.return_value = b'{"outputs":[{"text":"Answer", "latency_ms":10}]}'
        Runner._generate_gpu(model, None, ["Question"], "System", 0)
        assert json.loads(http.call_args.args[0].data)["base_model"] == model


def test_invalid_http_payload_fails_before_training_or_inference():
    app = FastAPI()
    app.include_router(router)
    with TestClient(app) as client, patch.object(Runner, "execute_finetuning") as train, \
         patch.object(Runner, "compare_base_vs_finetuned") as compare:
        headers = {"x-internal-service-key": settings.internal_service_key}
        assert client.post("/internal/v1/training/run-finetuning", headers=headers,
                           json={"job_id": "job", "base_model": "unknown/model"}).status_code == 422
        assert client.post("/internal/v1/training/compare-models", headers=headers,
                           json={"base_model": "unknown/model", "fine_tuned_model": "gpu-worker:///adapter", "prompt": "Question"}).status_code == 422
        train.assert_not_called()
        compare.assert_not_called()


def test_registry_ids_remain_in_sync_across_independent_deployments():
    root = Path(__file__).resolve().parents[3]
    spec = importlib.util.spec_from_file_location("registry_worker", root / "infra/colab/gpu_training_worker.py")
    worker = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = worker
    spec.loader.exec_module(worker)
    assert worker.SUPPORTED_GPU_MODEL_IDS == SUPPORTED_GPU_MODEL_IDS
    assert worker.DEFAULT_BASE_MODEL == DEFAULT_BASE_MODEL
    source = (root / "apps/backend/src/training/supported-models.ts").read_text(encoding="utf-8")
    registry = source.split("export const SUPPORTED_GPU_MODELS = [", 1)[1].split("].map", 1)[0]
    ids = [DEFAULT_BASE_MODEL, *re.findall(r"id: '([^']+)'", registry)]
    assert tuple(ids) == SUPPORTED_GPU_MODEL_IDS
    assert f"DEFAULT_BASE_MODEL = '{DEFAULT_BASE_MODEL}'" in source


def test_provider_status_lists_all_gpu_models_without_claiming_unconfigured_worker():
    with patch.object(settings, "gpu_training_worker_url", ""):
        models = [model for model in Runner.get_providers_status().supported_models if model["provider"] == "gpu"]
    assert [model["id"] for model in models] == list(SUPPORTED_GPU_MODEL_IDS)
    assert all(model["available"] is False for model in models)
