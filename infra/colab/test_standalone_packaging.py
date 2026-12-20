"""Standalone packaging verification for the Colab GPU training worker.

Tests run against isolated copies of `gpu_training_worker.py` outside the
repository (no checkout paths, no repo modules on `sys.path`, mocked ML runtime,
CPU-only execution) to prove the Colab notebook and launcher packaging contract.
"""

from __future__ import annotations

import ast
import hashlib
import importlib.util
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock

import pytest


ROOT = Path(__file__).parent
WORKER_SOURCE = ROOT / "gpu_training_worker.py"
NOTEBOOK_SOURCE = ROOT / "InterviewX_GPU_Training_Worker.ipynb"
LAUNCHER_SOURCE = ROOT / "interviewx_gpu_training_worker.py"

EXPECTED_LF_SHA256 = hashlib.sha256(
    WORKER_SOURCE.read_text(encoding="utf-8").encode("utf-8")
).hexdigest()


def _extract_cell4_source(source_name: str) -> str:
    if source_name.endswith(".ipynb"):
        notebook = json.loads(NOTEBOOK_SOURCE.read_text(encoding="utf-8"))
        return "".join(notebook["cells"][4]["source"])
    text = LAUNCHER_SOURCE.read_text(encoding="utf-8")
    start = text.index("# The repository Python file is authoritative.")
    end = text.index("import os\nimport sys\nimport threading", start)
    return text[start:end]


def _make_isolated_content_path(tmp_root: Path):
    """Map `/content/...` into an isolated temp directory with no repo checkout."""

    def isolated_path(*args):
        raw = str(Path(*args)) if args else ""
        normalized = raw.replace("\\", "/")
        if normalized.startswith("/content/"):
            return tmp_root / normalized[len("/content/") :]
        if normalized == "/content":
            return tmp_root
        return Path(*args)

    return isolated_path


def _install_mock_unsloth_runtime(monkeypatch, *, preflight_payload=None):
    """Install lightweight CPU-only mocked ML modules for isolated preflight."""
    from dataclasses import make_dataclass

    sft_fields = [
        "output_dir",
        "dataset_text_field",
        "max_length",
        "per_device_train_batch_size",
        "gradient_accumulation_steps",
        "num_train_epochs",
        "learning_rate",
        "warmup_ratio",
        "weight_decay",
        "fp16",
        "bf16",
        "logging_steps",
        "optim",
        "lr_scheduler_type",
        "save_strategy",
        "report_to",
        "seed",
        "eval_strategy",
    ]
    MockSFTConfig = make_dataclass(
        "MockSFTConfig", [(name, object, None) for name in sft_fields]
    )

    class MockSFTTrainer:
        def __init__(
            self, model, train_dataset, args, callbacks, processing_class=None, eval_dataset=None
        ):
            self.model = model
            self.args = args
            self.callbacks = callbacks
            self.eval_dataset = eval_dataset

        def train(self):
            state = SimpleNamespace(epoch=1.0, global_step=1, max_steps=1)
            self.callbacks[0].on_log(self.args, state, None, {"loss": 0.42})
            if self.eval_dataset is not None:
                self.callbacks[0].on_log(self.args, state, None, {"eval_loss": 0.37})
            return SimpleNamespace(training_loss=0.42)

    mock_torch = SimpleNamespace(
        version=SimpleNamespace(cuda="13.0"),
        cuda=SimpleNamespace(
            is_available=lambda: True,
            get_device_capability=lambda _: (7, 5),
            is_bf16_supported=lambda: False,
            get_device_properties=lambda _: SimpleNamespace(
                name="Mocked-CPU-Contract-GPU", total_memory=16 * (1024**3)
            ),
            empty_cache=lambda: None,
        ),
    )

    mock_fast_lm = Mock()
    mock_unsloth = SimpleNamespace(FastLanguageModel=mock_fast_lm)
    mock_chat = SimpleNamespace(get_chat_template=Mock(side_effect=lambda tok, **kw: tok))
    mock_datasets = SimpleNamespace(Dataset=Mock())
    mock_transformers = SimpleNamespace(TrainerCallback=object, AutoTokenizer=Mock())
    mock_trl = SimpleNamespace(SFTConfig=MockSFTConfig, SFTTrainer=MockSFTTrainer)

    monkeypatch.setitem(sys.modules, "unsloth", mock_unsloth)
    monkeypatch.setitem(sys.modules, "unsloth.chat_templates", mock_chat)
    monkeypatch.setitem(sys.modules, "torch", mock_torch)
    monkeypatch.setitem(sys.modules, "datasets", mock_datasets)
    monkeypatch.setitem(sys.modules, "transformers", mock_transformers)
    monkeypatch.setitem(sys.modules, "trl", mock_trl)
    return SimpleNamespace(
        fast_lm=mock_fast_lm,
        torch=mock_torch,
        datasets=mock_datasets,
        transformers=mock_transformers,
        trl=mock_trl,
        chat=mock_chat,
    )


def test_worker_has_no_repository_module_imports():
    """Standalone worker must only import stdlib and declared runtime packages."""
    tree = ast.parse(WORKER_SOURCE.read_text(encoding="utf-8"))
    roots = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                roots.add(alias.name.split(".")[0])
        elif isinstance(node, ast.ImportFrom) and node.module:
            roots.add(node.module.split(".")[0])
    forbidden = {"src", "services", "apps", "infra", "data"}
    assert not (roots & forbidden), f"Unexpected repository imports: {roots & forbidden}"


@pytest.mark.parametrize("source_name", ["InterviewX_GPU_Training_Worker.ipynb", "interviewx_gpu_training_worker.py"])
@pytest.mark.parametrize("line_ending", ["\n", "\r\n"])
def test_standalone_launcher_cell4_loads_via_upload_without_repo_checkout(
    tmp_path, monkeypatch, source_name, line_ending
):
    """Simulate Colab Cell 4 in an isolated temp dir with no repo checkout on disk."""
    content_dir = tmp_path / "isolated_content"
    content_dir.mkdir()
    output_dir = tmp_path / "isolated_outputs"
    output_dir.mkdir()

    raw_bytes = (
        WORKER_SOURCE.read_text(encoding="utf-8")
        .replace("\n", line_ending)
        .encode("utf-8")
    )
    upload_mock = Mock(return_value={"gpu_training_worker.py": raw_bytes})
    google_colab = SimpleNamespace(files=SimpleNamespace(upload=upload_mock))
    monkeypatch.setitem(sys.modules, "google", SimpleNamespace(colab=google_colab))
    monkeypatch.setitem(sys.modules, "google.colab", google_colab)
    monkeypatch.delitem(sys.modules, "gpu_training_worker", raising=False)

    monkeypatch.setenv("GPU_TRAINING_WORKER_TOKEN", "isolated-standalone-worker-token")
    monkeypatch.setenv("GPU_WORKER_OUTPUT_DIR", str(output_dir))
    monkeypatch.setenv("GPU_WORKER_EXPORT_GGUF", "false")
    monkeypatch.delenv("INTERNAL_SERVICE_KEY", raising=False)

    _install_mock_unsloth_runtime(monkeypatch)
    monkeypatch.setattr(
        "importlib.metadata.version", lambda pkg: "0.0.0-isolated-test"
    )

    cell4 = _extract_cell4_source(source_name)
    isolated_path = _make_isolated_content_path(content_dir)
    # Strip Path import from cell so our isolated /content mapper is active
    tree = ast.parse(cell4)
    body = [
        node
        for node in tree.body
        if not (
            isinstance(node, ast.ImportFrom)
            and node.module == "pathlib"
            and any(a.name == "Path" for a in node.names)
        )
    ]
    namespace = {"Path": isolated_path}

    try:
        exec(compile(ast.Module(body=body, type_ignores=[]), f"cell4-{source_name}", "exec"), namespace)
        upload_mock.assert_called_once()
        written_worker = content_dir / "gpu_training_worker.py"
        assert written_worker.is_file()
        assert hashlib.sha256(written_worker.read_bytes()).hexdigest() == EXPECTED_LF_SHA256
        assert namespace["actual_hash"] == EXPECTED_LF_SHA256

        preflight_file = content_dir / "interviewx-worker-preflight.json"
        assert preflight_file.is_file()
        preflight = json.loads(preflight_file.read_text(encoding="utf-8"))
        assert preflight["precision"] == "fp16"
        assert preflight["config_length_argument"] == "max_length"
        assert preflight["trainer_tokenizer_argument"] == "processing_class"

        loaded = sys.modules["gpu_training_worker"]
        assert loaded.DEFAULT_BASE_MODEL == "scb10x/llama3.1-typhoon2-8b-instruct"
        assert len(loaded.SUPPORTED_GPU_MODEL_IDS) == 5
    finally:
        sys.modules.pop("gpu_training_worker", None)


@pytest.mark.parametrize("source_name", ["InterviewX_GPU_Training_Worker.ipynb", "interviewx_gpu_training_worker.py"])
def test_standalone_launcher_rejects_tampered_worker_and_restart_violations(
    tmp_path, monkeypatch, source_name
):
    """Tampered bytes and un-restarted sessions must fail closed before import."""
    content_dir = tmp_path / "isolated_content"
    content_dir.mkdir()
    tampered = WORKER_SOURCE.read_bytes() + b"\n# tampered\n"
    google_colab = SimpleNamespace(
        files=SimpleNamespace(upload=Mock(return_value={"gpu_training_worker.py": tampered}))
    )
    monkeypatch.setitem(sys.modules, "google", SimpleNamespace(colab=google_colab))
    monkeypatch.setitem(sys.modules, "google.colab", google_colab)
    monkeypatch.delitem(sys.modules, "gpu_training_worker", raising=False)

    cell4 = _extract_cell4_source(source_name)
    tree = ast.parse(cell4)
    body = [
        node
        for node in tree.body
        if not (
            isinstance(node, ast.ImportFrom)
            and node.module == "pathlib"
            and any(a.name == "Path" for a in node.names)
        )
    ]
    isolated_path = _make_isolated_content_path(content_dir)

    with pytest.raises(RuntimeError, match="Worker revision mismatch"):
        exec(compile(ast.Module(body=body, type_ignores=[]), "cell4-tampered", "exec"), {"Path": isolated_path})
    assert "gpu_training_worker" not in sys.modules
    assert not (content_dir / "gpu_training_worker.py").exists()

    # Same-PID restart marker must fail closed before loading worker
    (content_dir / "interviewx-worker-install-pid").write_text(str(os.getpid()), encoding="utf-8")
    with pytest.raises(RuntimeError, match="Restart the session after dependency installation"):
        exec(compile(ast.Module(body=body, type_ignores=[]), "cell4-restart", "exec"), {"Path": isolated_path})


def test_isolated_subprocess_executes_standalone_worker_outside_repo(tmp_path):
    """Copy ONLY gpu_training_worker.py to a temp dir outside the repo and run full CPU contract."""
    isolated_dir = tmp_path / "standalone_worker_only"
    isolated_dir.mkdir()
    output_dir = tmp_path / "isolated_checkpoints"
    output_dir.mkdir()
    copied_worker = isolated_dir / "gpu_training_worker.py"
    shutil.copyfile(WORKER_SOURCE, copied_worker)

    harness = isolated_dir / "verify_standalone.py"
    harness.write_text(
        r'''
import hashlib
import importlib.util
import json
import os
import sys
from dataclasses import make_dataclass
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock

# Confirm repo root is NOT on sys.path
repo_markers = [p for p in sys.path if "interviewx-datahub" in p and "standalone_worker_only" not in p and ".venv" not in p]
assert not repo_markers, f"Repo paths leaked into sys.path: {repo_markers}"

from fastapi.testclient import TestClient

worker_path = Path(__file__).parent / "gpu_training_worker.py"
spec = importlib.util.spec_from_file_location("gpu_training_worker", worker_path)
worker = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = worker
spec.loader.exec_module(worker)

# 1. Verify model registry and family / chat template resolution
expected_templates = {
    "scb10x/llama3.1-typhoon2-8b-instruct": "llama-3.1",
    "unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit": "llama-3.1",
    "unsloth/Qwen2.5-7B-Instruct-bnb-4bit": "qwen-2.5",
    "unsloth/gemma-2-9b-it-bnb-4bit": "gemma",
    "unsloth/gemma-3-12b-it": "gemma-3",
    "Qwen/Qwen2.5-7B-Instruct": "qwen-2.5",
    "meta-llama/Llama-3.1-8B-Instruct": "llama-3.1",
}
for model_id, expected_tpl in expected_templates.items():
    assert worker.resolve_chat_template(model_id) == expected_tpl

# 2. Verify auth & containment via HTTP TestClient
token = os.environ["GPU_TRAINING_WORKER_TOKEN"]
headers = {"X-Internal-Service-Key": token}
with TestClient(worker.app) as client:
    assert client.get("/health").status_code == 200
    assert client.get("/v1/jobs/none", headers={"X-Internal-Service-Key": "wrong"}).status_code == 401
    assert client.post("/v1/evaluate", headers=headers, json={"model_checkpoint_uri": "gpu-worker://../escape"}).status_code == 422
    assert client.post("/v1/train", headers=headers, json={
        "job_id": "bad-model-meta",
        "experiment_metadata": {"model": None, "execution_mode": "REAL_TRAINING"},
        "dataset_records": [{"messages": [{"role": "user", "content": "hi"}, {"role": "assistant", "content": "hello"}]}],
    }).status_code == 422

# 3. Verify TrainingRunnerService-compatible payload runs cleanly with mocked CPU runtime
sft_fields = [
    "output_dir", "dataset_text_field", "max_length", "per_device_train_batch_size",
    "gradient_accumulation_steps", "num_train_epochs", "learning_rate", "warmup_ratio",
    "weight_decay", "fp16", "bf16", "logging_steps", "optim", "lr_scheduler_type",
    "save_strategy", "report_to", "seed", "eval_strategy",
]
SFTConfig = make_dataclass("SFTConfig", [(f, object, None) for f in sft_fields])

class MockTrainer:
    def __init__(self, model, train_dataset, args, callbacks, processing_class=None, eval_dataset=None):
        self.args = args
        self.callbacks = callbacks
        self.eval_dataset = eval_dataset
    def train(self):
        state = SimpleNamespace(epoch=1.0, global_step=1, max_steps=1)
        self.callbacks[0].on_log(self.args, state, None, {"loss": 0.44})
        if self.eval_dataset is not None:
            self.callbacks[0].on_log(self.args, state, None, {"eval_loss": 0.39})
        return SimpleNamespace(training_loss=0.44)

model, tokenizer = Mock(), Mock()
def save_adapter(path):
    d = Path(path); d.mkdir(parents=True, exist_ok=True)
    (d / "adapter_config.json").write_text(json.dumps({"base_model_name_or_path": worker.DEFAULT_BASE_MODEL}))
    (d / "adapter_model.safetensors").write_bytes(b"standalone-cpu-fixture")
model.save_pretrained.side_effect = save_adapter
tokenizer.save_pretrained.side_effect = lambda path: (Path(path) / "tokenizer_config.json").write_text("{}")
tokenizer.chat_template = "native"
tokenizer.eos_token = "<eos>"
tokenizer.eos_token_id = 2
tokenizer.pad_token_id = 0
tokenizer.apply_chat_template.side_effect = lambda msgs, **kw: "".join(m["content"] + "<|eot_id|>" for m in msgs)
tokenizer.return_value = {"input_ids": [1, 2, 3], "attention_mask": [1, 1, 1]}

get_chat = Mock(return_value=tokenizer)
sys.modules["unsloth.chat_templates"] = SimpleNamespace(get_chat_template=get_chat)
auto_tok = Mock()
auto_tok.from_pretrained.return_value = tokenizer
sys.modules["transformers"] = SimpleNamespace(AutoTokenizer=auto_tok)

fast_lm = Mock()
fast_lm.from_pretrained.return_value = (model, tokenizer)
fast_lm.get_peft_model.return_value = model
dataset = Mock()
dataset.from_list.return_value.map.side_effect = lambda fn, **kw: [fn(r) for r in dataset.from_list.call_args.args[0]]
torch_mock = SimpleNamespace(
    cuda=SimpleNamespace(get_device_capability=lambda _: (7, 5), is_bf16_supported=lambda: False, is_available=lambda: False, empty_cache=lambda: None)
)
worker._load_training_runtime = lambda: (fast_lm, torch_mock, dataset, object, SFTConfig, MockTrainer)

rev = "b" * 40
exp_meta = {
    "schema_version": "1.0.0",
    "profile_status": "AVAILABLE",
    "experiment_profile": {"schema_version": "1.0.0", "sha256": "c" * 64, "profile": {"id": "standalone-test"}},
    "dataset": {"id": "ds-standalone", "version": "v1"},
    "model": {"id": worker.DEFAULT_BASE_MODEL, "model_revision": rev, "tokenizer_revision": rev},
    "seed": 42,
    "execution_mode": "REAL_TRAINING",
    "effective_configuration_status": "AWAITING_WORKER",
}
req = worker.TrainWorkerRequest(
    job_id="standalone-job-1",
    base_model=worker.DEFAULT_BASE_MODEL,
    method="QLORA",
    model_revision=rev,
    tokenizer_revision=rev,
    dataset_records=[{"messages": [{"role": "user", "content": "Q1"}, {"role": "assistant", "content": "A1"}]}],
    eval_records=[{"messages": [{"role": "user", "content": "ValQ"}, {"role": "assistant", "content": "ValA"}]}],
    dataset_identity={"dataset_id": "ds-standalone", "dataset_version": "v1", "manifest_sha256": "d" * 64},
    experiment_metadata=exp_meta,
    peft_config={
        "peft_type": "LORA", "task_type": "CAUSAL_LM", "r": 16, "lora_alpha": 32, "lora_dropout": 0.05,
        "target_modules": ["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        "bias": "none", "quantization": "4bit", "base_model_name_or_path": worker.DEFAULT_BASE_MODEL,
        "training_args": {
            "seed": 42, "max_seq_length": 2048, "gradient_accumulation_steps": 2,
            "learning_rate": 2e-4, "per_device_train_batch_size": 4, "num_train_epochs": 1,
            "warmup_ratio": 0.03, "weight_decay": 0.01, "fp16": True, "bf16": False,
            "logging_steps": 10, "evaluation_strategy": "epoch", "save_strategy": "epoch",
        },
    },
)
worker._JOBS["gpu-standalone-job-1"] = {"status": "QUEUED", "checkpoint_uri": None}
worker._run_qlora_job("gpu-standalone-job-1", req, worker._extract_chatml_records(req))
status = worker.get_job_status("gpu-standalone-job-1")
assert status["status"] == "COMPLETED", status
metrics = status["final_metrics"]
assert metrics["training_loss"] == 0.44
assert metrics["final_eval_loss"] == 0.39
assert metrics["durable_artifact_verified"] is False
assert metrics["effective_config"]["experiment_metadata"] == exp_meta
assert metrics["effective_config"]["worker_source_sha256"] == hashlib.sha256(worker_path.read_text(encoding="utf-8").encode("utf-8")).hexdigest()
manifest_path = Path(metrics["artifact_manifest_local_path"])
assert manifest_path.is_file()
assert hashlib.sha256(manifest_path.read_bytes()).hexdigest() == metrics["artifact_manifest_sha256"]
for item in metrics["artifact_manifest"]["files"]:
    fp = manifest_path.parent / item["path"]
    assert fp.stat().st_size == item["size_bytes"]
    assert hashlib.sha256(fp.read_bytes()).hexdigest() == item["sha256"]
print("STANDALONE_OK")
''',
        encoding="utf-8",
    )

    env = os.environ.copy()
    env.pop("PYTHONPATH", None)
    env.pop("INTERNAL_SERVICE_KEY", None)
    env["GPU_TRAINING_WORKER_TOKEN"] = "subprocess-isolated-token"
    env["GPU_WORKER_OUTPUT_DIR"] = str(output_dir)
    env["GPU_WORKER_EXPORT_GGUF"] = "false"

    result = subprocess.run(
        [sys.executable, str(harness)],
        cwd=str(isolated_dir),
        env=env,
        capture_output=True,
        text=True,
        timeout=30,
    )
    assert result.returncode == 0, f"STDOUT:\n{result.stdout}\nSTDERR:\n{result.stderr}"
    assert "STANDALONE_OK" in result.stdout


def test_notebook_cell3_loads_colab_userdata_and_fails_closed_when_empty() -> None:
    """Cell 3 must load GPU_TRAINING_WORKER_TOKEN from Google Colab Secrets and fail fast if unset."""
    nb = json.loads(NOTEBOOK_SOURCE.read_text(encoding="utf-8"))
    env_cells = [c for c in nb["cells"] if c.get("id") == "worker-environment"]
    assert len(env_cells) == 1
    source = "".join(env_cells[0]["source"])
    assert "from google.colab import userdata" in source
    assert 'userdata.get(name)' in source
    assert "if not worker_token:" in source
    assert "raise RuntimeError(" in source


def test_gpu_worker_generate_max_new_tokens_bounds_and_truncation(monkeypatch: pytest.MonkeyPatch) -> None:
    """Verify 512/1024 accepted, >1024/<=0/bool/invalid rejected (422), and truncation finish_reason reported."""
    import gpu_training_worker as worker
    from fastapi.testclient import TestClient

    monkeypatch.setattr(worker, "GPU_TRAINING_WORKER_TOKEN", "test-worker-token-bounds")
    headers = {"X-Internal-Service-Key": "test-worker-token-bounds"}

    class _FakeTensor:
        def __init__(self, values: list[int]):
            self._values = values
            self.shape = (len(values),)

        def __getitem__(self, item):
            if isinstance(item, slice):
                return _FakeTensor(self._values[item])
            return self._values[item]

    class _FakeBatch(dict):
        def to(self, _device):
            return self

    class _FakeTokenizer:
        eos_token_id = 2

        def apply_chat_template(self, messages, tokenize=False, add_generation_prompt=True):
            return str(messages)

        def __call__(self, text, return_tensors="pt", add_special_tokens=False):
            t = _FakeTensor([10, 11, 12, 13])
            t.shape = (1, 4)
            return _FakeBatch(input_ids=t)

        def decode(self, ids, skip_special_tokens=True):
            if len(ids._values) >= 1024:
                return '{"overall_score": 8, "summary": "truncated'
            return '{"overall_score": 8, "max_score": 10, "summary": "complete"}'

    captured_max_new_tokens: list[int] = []

    class _FakeModel:
        device = "cpu"

        def generate(self, **kwargs):
            mnt = kwargs["max_new_tokens"]
            captured_max_new_tokens.append(mnt)
            if mnt == 1024:
                # Simulate hitting max_new_tokens without EOS (truncated)
                return [_FakeTensor([10, 11, 12, 13] + [99] * 1024)]
            # Simulate clean EOS stop before limit (complete JSON)
            return [_FakeTensor([10, 11, 12, 13, 42, 43, 2])]

    class _FakeFLM:
        @staticmethod
        def from_pretrained(**_kwargs):
            return _FakeModel(), _FakeTokenizer()

        @staticmethod
        def for_inference(_model):
            return None

    class _FakeNoGrad:
        def __enter__(self):
            return None

        def __exit__(self, *args):
            return False

    fake_torch = type("_Torch", (), {
        "no_grad": staticmethod(lambda: _FakeNoGrad()),
        "cuda": type("_Cuda", (), {"is_available": staticmethod(lambda: False)})(),
    })()

    monkeypatch.setattr(worker, "_load_training_runtime", lambda: (_FakeFLM, fake_torch, None, None, None, None))
    monkeypatch.setattr(worker, "_configure_chat_tokenizer", lambda tok, _tmpl: tok)

    with TestClient(worker.app) as client:
        # Unauth / wrong token rejected
        assert client.post("/v1/generate", json={"prompts": ["hi"]}).status_code == 422
        assert client.post("/v1/generate", headers={"X-Internal-Service-Key": "wrong"}, json={"prompts": ["hi"]}).status_code == 401

        # Invalid token limits rejected (422)
        for bad_limit in (0, -5, 1025, 2048, "abc", True):
            r = client.post(
                "/v1/generate",
                headers=headers,
                json={"prompts": ["Evaluate answer"], "max_new_tokens": bad_limit},
            )
            assert r.status_code == 422, f"Expected 422 for max_new_tokens={bad_limit!r}, got {r.status_code}"

        # 512 accepted -> complete JSON with finish_reason="stop", truncated=False
        r512 = client.post(
            "/v1/generate",
            headers=headers,
            json={"prompts": ["Evaluate answer"], "max_new_tokens": 512},
        )
        assert r512.status_code == 200, r512.text
        out512 = r512.json()["outputs"][0]
        assert out512["finish_reason"] == "stop"
        assert out512["truncated"] is False
        assert out512["max_new_tokens_applied"] == 512
        assert json.loads(out512["text"])["overall_score"] == 8

        # 1024 accepted -> truncated JSON reported honestly with finish_reason="length", truncated=True
        r1024 = client.post(
            "/v1/generate",
            headers=headers,
            json={"prompts": ["Evaluate answer"], "max_new_tokens": 1024},
        )
        assert r1024.status_code == 200, r1024.text
        out1024 = r1024.json()["outputs"][0]
        assert out1024["finish_reason"] == "length"
        assert out1024["truncated"] is True
        assert out1024["output_tokens"] == 1024
        assert out1024["max_new_tokens_applied"] == 1024
        assert captured_max_new_tokens == [512, 1024]
