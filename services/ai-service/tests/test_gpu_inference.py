import json
import urllib.error
from unittest.mock import MagicMock, patch

import pytest

from src.config import settings
from src.schemas.training import CompareModelsRequest, RunModelBenchmarkRequest
from src.services.training_runner import TrainingRunnerService as Runner


def test_gpu_compare_routes_base_and_adapter_to_worker():
    calls = []

    def generate(base, checkpoint, prompts, system, temperature):
        calls.append((base, checkpoint, prompts))
        return [("Adapted answer" if checkpoint else "Base answer", 12, "gpu")]

    with patch.object(Runner, "_generate_gpu", side_effect=generate), patch.object(Runner, "_invoke_cloud_model") as cloud:
        result = Runner.compare_base_vs_finetuned(CompareModelsRequest(
            base_model="Qwen/Qwen2.5-7B-Instruct", fine_tuned_model="gpu-worker:///tmp/adapter", prompt="Explain indexing",
        ))
    assert calls[0][1] is None
    assert calls[1][1] == "gpu-worker:///tmp/adapter"
    assert result.provider == "gpu" and result.output_changed
    assert result.base_output == "Base answer" and result.fine_tuned_output == "Adapted answer"
    cloud.assert_not_called()


def test_gpu_benchmark_batches_prompts_and_fails_pii_gate():
    with patch.object(Runner, "_generate_gpu", return_value=[
        ('{"feedback": "' + 'Useful detailed explanation. ' * 5 + '"}', 10, "gpu"),
        ('{"feedback": "Contact leak@example.com"}', 20, "gpu"),
    ]) as generate, patch.object(Runner, "_invoke_cloud_model") as cloud:
        result = Runner.run_real_cloud_benchmark(RunModelBenchmarkRequest(
            base_model="Qwen/Qwen2.5-7B-Instruct", model_checkpoint_uri="gpu-worker:///tmp/adapter",
            test_prompts=["One", "Two"], require_json=True,
        ))
    generate.assert_called_once()
    cloud.assert_not_called()
    assert result.execution_mode == "REAL_GPU_BENCHMARK"
    assert result.samples_evaluated == 2 and result.json_format_adherence == 1
    assert not result.zero_pii_verified and not result.overall_quality_pass


@pytest.mark.parametrize("payload", [{"outputs": []}, {"outputs": [{"text": " ", "latency_ms": 0}]},
    {"outputs": [{"text": "answer", "latency_ms": -1}]},
    {"outputs": [{"text": "answer", "latency_ms": 1}] }])
def test_gpu_generation_rejects_invalid_or_incomplete_worker_response(payload):
    response = MagicMock()
    response.__enter__.return_value.read.return_value = json.dumps(payload).encode()
    with patch.object(settings, "gpu_training_worker_url", "https://worker.test"), patch("urllib.request.urlopen", return_value=response):
        with pytest.raises(RuntimeError, match="GPU inference failed"):
            Runner._generate_gpu("Qwen/Qwen2.5-7B-Instruct", None, ["One", "Two"], "System", 0)


def test_gpu_generation_http_contract_and_old_worker_error():
    response = MagicMock()
    response.__enter__.return_value.read.return_value = b'{"outputs":[{"text":"Answer", "latency_ms":10}]}'
    with patch.object(settings, "gpu_training_worker_url", "https://worker.test/"), patch("urllib.request.urlopen", return_value=response) as http:
        assert Runner._generate_gpu("Qwen/Qwen2.5-7B-Instruct", None, ["One"], "System", 0) == [("Answer", 10, "gpu")]
        request = http.call_args.args[0]
        assert request.full_url == "https://worker.test/v1/generate"
        assert request.headers["Ngrok-skip-browser-warning"] == "true"
        assert json.loads(request.data)["model_checkpoint_uri"] is None
    error = urllib.error.HTTPError("https://worker.test/v1/generate", 404, "Missing", {}, None)
    with patch.object(settings, "gpu_training_worker_url", "https://worker.test"), patch("urllib.request.urlopen", side_effect=error):
        with pytest.raises(RuntimeError, match="Update gpu_training_worker.py"):
            Runner._generate_gpu("Qwen/Qwen2.5-7B-Instruct", None, ["One"], "System", 0)


def test_missing_gpu_worker_fails_without_network_request():
    with patch.object(settings, "gpu_training_worker_url", ""), patch("urllib.request.urlopen") as http:
        with pytest.raises(RuntimeError, match="GPU_TRAINING_WORKER_URL"):
            Runner._generate_gpu("Qwen/Qwen2.5-7B-Instruct", None, ["One"], "System", 0)
        http.assert_not_called()
