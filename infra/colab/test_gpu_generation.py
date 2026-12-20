from contextlib import nullcontext
import importlib.util
import json
from pathlib import Path
import sys
from types import SimpleNamespace
from unittest.mock import Mock

from fastapi.testclient import TestClient
import pytest

spec = importlib.util.spec_from_file_location("generation_worker", Path(__file__).with_name("gpu_training_worker.py"))
worker = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = worker
spec.loader.exec_module(worker)
BASE = "Qwen/Qwen2.5-7B-Instruct"


@pytest.fixture
def adapter(monkeypatch, tmp_path):
    monkeypatch.setattr(worker, "OUTPUT_DIR", tmp_path)
    path = tmp_path / "job" / "lora-adapter"
    path.mkdir(parents=True)
    (path / "adapter_config.json").write_text(json.dumps({"base_model_name_or_path": worker.UNSLOTH_4BIT_MODEL_MAP[BASE]}))
    return path


def test_checkpoint_resolution_and_guards(adapter):
    request = worker.GenerateWorkerRequest(base_model=BASE, prompts=["Test"])
    assert worker._generation_model_path(request) == worker.UNSLOTH_4BIT_MODEL_MAP[BASE]
    request.model_checkpoint_uri = f"gpu-worker://{adapter.as_posix()}"
    assert worker._generation_model_path(request) == str(adapter.resolve())
    for uri in ["/etc/passwd", "gpu-worker:///outside/adapter", f"gpu-worker://{adapter.parent / 'missing'}"]:
        request.model_checkpoint_uri = uri
        with pytest.raises(worker.HTTPException):
            worker._generation_model_path(request)
    request.model_checkpoint_uri = f"gpu-worker://{adapter.as_posix()}"
    (adapter / "adapter_config.json").write_text('{"base_model_name_or_path":"different"}')
    with pytest.raises(worker.HTTPException, match="422"):
        worker._generation_model_path(request)


@pytest.mark.parametrize("base_model", worker.SUPPORTED_GPU_MODEL_IDS)
def test_generate_real_runtime_contract_and_cleanup(monkeypatch, adapter, base_model):
    (adapter / "adapter_config.json").write_text(json.dumps({"base_model_name_or_path": base_model}))
    class Batch(dict):
        def to(self, device):
            return self

    model = Mock(device="cuda")
    model.generate.return_value = [[1, 2, 3, 4]]
    tokenizer = Mock(return_value=Batch(input_ids=SimpleNamespace(shape=(1, 2)), attention_mask="mask"))
    tokenizer.chat_template = "native"
    tokenizer.apply_chat_template.side_effect = lambda messages, tokenize=False, add_generation_prompt=False: ''.join(
        '<start_of_turn>' + ('model' if m['role'] == 'assistant' else m['role']) + '\n' + m['content'] + '<end_of_turn>' for m in messages
    ) + ('<start_of_turn>model' if add_generation_prompt else '')
    tokenizer.decode.return_value = "Generated answer"
    fast = Mock()
    fast.from_pretrained.return_value = model, tokenizer
    torch = SimpleNamespace(float16="fp16", bfloat16="bf16", no_grad=nullcontext, cuda=Mock())
    torch.cuda.get_device_capability.return_value = (7, 5)
    monkeypatch.setattr(worker, "_load_training_runtime", lambda: (fast, torch, None, None, None, None))
    get_chat_template = Mock(return_value=tokenizer)
    monkeypatch.setitem(sys.modules, "unsloth.chat_templates", SimpleNamespace(get_chat_template=get_chat_template))
    request = worker.GenerateWorkerRequest(base_model=base_model, prompts=["One", "Two"], temperature=0,
                                          model_checkpoint_uri=f"gpu-worker://{adapter.as_posix()}")
    result = worker.generate(request)
    assert [item["text"] for item in result["outputs"]] == ["Generated answer", "Generated answer"]
    assert fast.from_pretrained.call_args.kwargs["dtype"] is None
    if worker.resolve_chat_template(base_model) == 'gemma':
        get_chat_template.assert_not_called()
    else:
        assert get_chat_template.call_args.kwargs["chat_template"] == worker.resolve_chat_template(base_model)
    rendered_messages = tokenizer.apply_chat_template.call_args.args[0]
    if "gemma" in base_model:
        assert rendered_messages[0]["role"] == "user"
        assert request.system_prompt in rendered_messages[0]["content"]
    else:
        assert rendered_messages[0]["role"] == "system"
    assert model.generate.call_args.kwargs["do_sample"] is False
    assert "temperature" not in model.generate.call_args.kwargs
    assert model.generate.call_args.kwargs["attention_mask"] == "mask"
    torch.cuda.empty_cache.assert_called_once()
    assert not worker._GPU_EXECUTION_LOCK.locked()
    model.generate.side_effect = RuntimeError("OOM")
    with pytest.raises(worker.HTTPException) as exc:
        worker.generate(request)
    assert exc.value.status_code == 503
    assert not worker._GPU_EXECUTION_LOCK.locked()


def test_generate_auth_busy_and_input_limits(adapter):
    client = TestClient(worker.app)
    body = {"base_model": BASE, "prompts": ["Test"]}
    assert client.post("/v1/generate", json=body, headers={"x-internal-service-key": "wrong"}).status_code == 401
    headers = {"x-internal-service-key": worker.GPU_TRAINING_WORKER_TOKEN}
    assert client.post("/v1/generate", json={**body, "base_model": "unknown/model"}, headers=headers).status_code == 422
    for prompts in [[], ["Test"] * 11, [" "], ["x" * 8001]]:
        assert client.post("/v1/generate", json={**body, "prompts": prompts}, headers=headers).status_code == 422
    worker._GPU_EXECUTION_LOCK.acquire()
    try:
        assert client.post("/v1/generate", json=body, headers=headers).status_code == 503
    finally:
        worker._GPU_EXECUTION_LOCK.release()


def test_worker_defaults_to_typhoon_and_accepts_registered_models():
    assert worker.TrainWorkerRequest(job_id="default").base_model == worker.DEFAULT_BASE_MODEL
    assert worker.GenerateWorkerRequest(prompts=["Question"]).base_model == worker.DEFAULT_BASE_MODEL
    for model in worker.SUPPORTED_GPU_MODEL_IDS:
        request = worker.GenerateWorkerRequest(base_model=model, prompts=["Question"])
        assert worker._generation_model_path(request) == model
