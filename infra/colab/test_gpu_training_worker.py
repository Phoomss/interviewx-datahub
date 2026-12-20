"""CPU regression tests; mocked training below is not a GPU smoke test.

Run with services/ai-service/.venv/Scripts/python -m pytest infra/colab -q.
"""

import ast
from dataclasses import make_dataclass
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import sys
import time
from types import SimpleNamespace
from unittest.mock import Mock

import pytest
from fastapi.testclient import TestClient
from packaging.requirements import Requirement
from packaging.version import Version


ROOT = Path(__file__).parent
spec = importlib.util.spec_from_file_location("colab_worker_test_target", ROOT / "gpu_training_worker.py")
worker = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = worker
spec.loader.exec_module(worker)


def _mock_process(result):
    class Process:
        stdout = result.stdout.splitlines(keepends=True)
        def __enter__(self): return self
        def __exit__(self, *args): return False
        def wait(self): return result.returncode
    return Process()


def config_class(length_key="max_length", omit=None):
    fields = [
        "output_dir", "dataset_text_field", length_key, "per_device_train_batch_size",
        "gradient_accumulation_steps", "num_train_epochs", "learning_rate", "warmup_ratio",
        "weight_decay", "fp16", "bf16", "logging_steps", "optim", "lr_scheduler_type",
        "save_strategy", "report_to", "seed", "eval_strategy",
    ]
    return make_dataclass("TestSFTConfig", [(name, object, None) for name in fields if name != omit])


class ModernTrainer:
    def __init__(self, model, train_dataset, args, callbacks, processing_class=None, eval_dataset=None):
        self.model, self.args, self.callbacks = model, args, callbacks
        self.eval_dataset = eval_dataset

    def train(self):
        state = SimpleNamespace(epoch=1.0, global_step=1, max_steps=1)
        self.callbacks[0].on_log(self.args, state, None, {"loss": 0.5})
        if self.eval_dataset is not None:
            self.callbacks[0].on_log(self.args, state, None, {"eval_loss": 0.4})
        return SimpleNamespace(training_loss=0.5)


class LegacyTrainer:
    def __init__(self, model, train_dataset, args, callbacks, tokenizer=None):
        pass


@pytest.mark.parametrize("length_key,trainer,tokenizer_key", [
    ("max_length", ModernTrainer, "processing_class"),
    ("max_seq_length", LegacyTrainer, "tokenizer"),
])
def test_sft_argument_placement(length_key, trainer, tokenizer_key, tmp_path):
    config = config_class(length_key)
    assert worker._sft_api(config, trainer) == (length_key, tokenizer_key)
    result = worker._build_sft_config(config, length_key, False, tmp_path)
    assert result.fp16 is True and result.bf16 is False
    assert getattr(result, length_key) == worker.MAX_SEQ_LENGTH
    assert not hasattr(result, "processing_class")


def test_unsupported_config_is_rejected_without_dropping_fields(tmp_path):
    with pytest.raises(TypeError, match="warmup_ratio"):
        worker._build_sft_config(config_class(omit="warmup_ratio"), "max_length", False, tmp_path)
    with pytest.raises(RuntimeError, match="Unsupported.*SFT API"):
        worker._sft_api(config_class(), lambda **kwargs: None)


@pytest.mark.parametrize("capability,bf16,expected", [((7, 5), True, False), ((8, 0), True, True), ((8, 0), False, False)])
def test_native_precision(capability, bf16, expected):
    torch = SimpleNamespace(cuda=SimpleNamespace(
        get_device_capability=lambda _: capability, is_bf16_supported=lambda: bf16,
    ))
    assert worker._use_bf16(torch) is expected


def test_dirty_indirect_import_requires_restart(monkeypatch):
    monkeypatch.delitem(sys.modules, "unsloth", raising=False)
    monkeypatch.setitem(sys.modules, "transformers.utils", SimpleNamespace())
    with pytest.raises(RuntimeError, match="Restart the runtime"):
        worker._load_training_runtime()


@pytest.fixture
def runtime(monkeypatch, tmp_path):
    monkeypatch.setattr(worker, "OUTPUT_DIR", tmp_path)
    monkeypatch.setattr(worker, "EXPORT_GGUF", False)
    model, tokenizer = Mock(), Mock()
    def save_adapter(path):
        directory = Path(path); directory.mkdir(parents=True, exist_ok=True)
        (directory / 'adapter_config.json').write_text('{}')
        (directory / 'adapter_model.safetensors').write_bytes(b'isolated-test-weights')
    model.save_pretrained.side_effect = save_adapter
    tokenizer.save_pretrained.side_effect = lambda path: (Path(path) / 'tokenizer_config.json').write_text('{}')
    tokenizer.chat_template = "native"
    tokenizer.eos_token = "<eos>"
    tokenizer.eos_token_id = 2
    tokenizer.pad_token_id = 0
    def render(messages, tokenize=False, add_generation_prompt=False):
        # Realistic role/turn markers with all supplied content retained.
        template = get_chat_template.call_args.kwargs['chat_template'] if get_chat_template.called else 'gemma'
        marker = '<|eot_id|>' if template == 'llama-3.1' else '<|im_end|>' if template == 'qwen-2.5' else '<end_of_turn>'
        result = ''.join('<start_of_turn>' + ('model' if m['role'] == 'assistant' else m['role']) + '\n' + m['content'] + marker for m in messages)
        return result + ('<start_of_turn>model' if add_generation_prompt else '')
    tokenizer.apply_chat_template.side_effect = render
    tokenizer.return_value = {"input_ids": [1, 3, 2], "attention_mask": [1, 1, 1]}
    get_chat_template = Mock(return_value=tokenizer)
    monkeypatch.setitem(sys.modules, "unsloth.chat_templates", SimpleNamespace(get_chat_template=get_chat_template))
    language_model = Mock()
    language_model.from_pretrained.return_value = (model, tokenizer)
    language_model.get_peft_model.return_value = model
    dataset = Mock()
    dataset.from_list.return_value.map.side_effect = lambda fn, **kwargs: [
        fn(record) for record in dataset.from_list.call_args.args[0]
    ]
    torch = SimpleNamespace(
        float16="fp16", bfloat16="bf16",
        cuda=SimpleNamespace(get_device_capability=lambda _: (7, 5), is_bf16_supported=lambda: False),
    )
    loaded = (language_model, torch, dataset, object, config_class(), ModernTrainer)
    monkeypatch.setattr(worker, "_load_training_runtime", lambda: loaded)
    worker._JOBS.clear()
    worker._JOBS["gpu-test"] = {"status": "QUEUED", "checkpoint_uri": None}
    return SimpleNamespace(model=model, tokenizer=tokenizer, language_model=language_model, loaded=loaded,
                           dataset=dataset, get_chat_template=get_chat_template)


def run_job():
    worker._run_qlora_job("gpu-test", worker.TrainWorkerRequest(job_id="test"), [
        {"messages": [{"role": "user", "content": "Question"}, {"role": "assistant", "content": "Answer"}]}
    ])
    return worker.get_job_status("gpu-test")


def test_training_progress_completion_and_adapter_export(runtime):
    job = run_job()
    assert job["status"] == "COMPLETED" and job["progress_percent"] == 100
    assert job["training_steps"][0]["train_loss"] == 0.5
    assert job["checkpoint_uri"].endswith("/test/lora-adapter")
    assert job["final_metrics"]["training_loss"] == 0.5
    runtime.model.save_pretrained.assert_called_once()
    runtime.tokenizer.save_pretrained.assert_called_once()
    assert runtime.language_model.from_pretrained.call_args.kwargs["dtype"] is None


def test_experiment_metadata_is_retained_in_cpu_artifact_package(runtime):
    metadata = {"schema_version": "1.0.0", "model": {"id": worker.DEFAULT_BASE_MODEL},
                "execution_mode": "REAL_TRAINING", "experiment_profile": {"sha256": "a" * 64}}
    req = worker.TrainWorkerRequest(job_id="test", experiment_metadata=metadata)
    worker._run_qlora_job("gpu-test", req, [{"messages": [
        {"role": "user", "content": "Fixture question"}, {"role": "assistant", "content": "Fixture answer"}]}])
    result = worker.get_job_status("gpu-test")
    assert result["status"] == "COMPLETED"
    assert result["final_metrics"]["effective_config"]["experiment_metadata"] == metadata
    saved = json.loads((Path(result["final_metrics"]["adapter_local_path"]) / "metadata.json").read_text())
    assert saved["effective_config"]["experiment_metadata"] == metadata
    assert result["final_metrics"]["durable_artifact_verified"] is False


@pytest.mark.parametrize("metadata", [
    {"api_key": "fixture-only"},
    {"model": {"id": "unknown/model"}, "execution_mode": "REAL_TRAINING"},
    {"model": {"id": worker.DEFAULT_BASE_MODEL}, "execution_mode": "DRY_RUN"},
])
def test_worker_rejects_invalid_experiment_metadata(metadata):
    with pytest.raises(ValueError, match="experiment metadata|Experiment metadata"):
        worker.TrainWorkerRequest(job_id="fixture", experiment_metadata=metadata)


@pytest.mark.parametrize("base_model,expected", [
    ("scb10x/llama3.1-typhoon2-8b-instruct", "llama-3.1"),
    ("meta-llama/Llama-3.1-8B-Instruct", "llama-3.1"),
    ("unsloth/gemma-3-12b-it", "gemma-3"),
    ("unsloth/gemma-2-9b-it-bnb-4bit", "gemma"),
    ("Qwen/Qwen2.5-7B-Instruct", "qwen-2.5"),
])
def test_resolve_chat_template(base_model, expected):
    assert worker.resolve_chat_template(base_model) == expected


@pytest.mark.parametrize("base_model", ["other/model", "", "mistralai/Mistral-7B-Instruct", "SCB10X/TYPHOON-2", "google/gemma-7b-it", "unsloth/Qwen2.5-3B-Instruct-bnb-4bit"])
def test_unsupported_model(base_model):
    with pytest.raises(ValueError, match="Unsupported base model"):
        worker.resolve_chat_template(base_model)


@pytest.mark.parametrize("column", ["messages", "conversations"])
@pytest.mark.parametrize("sharegpt", [False, True])
@pytest.mark.parametrize("jsonl", [False, True])
def test_dataset_normalization(column, sharegpt, jsonl):
    messages = ([{"from": "human", "value": "Question"}, {"from": "gpt", "value": "Answer"}]
                if sharegpt else [{"role": "user", "content": "Question"}, {"role": "assistant", "content": "Answer"}])
    record = {column: messages}
    payload = {"dataset_jsonl": json.dumps(record)} if jsonl else {"dataset_records": [record]}
    result = worker._extract_chatml_records(worker.TrainWorkerRequest(job_id="test", **payload))
    assert result == [{"messages": [{"role": "user", "content": "Question"}, {"role": "assistant", "content": "Answer"}]}]
    assert record[column] == messages


@pytest.mark.parametrize("base_model,template", [
    ("scb10x/llama3.1-typhoon2-8b-instruct", "llama-3.1"),
    ("unsloth/gemma-3-12b-it", "gemma-3"),
    ("unsloth/gemma-2-9b-it-bnb-4bit", "gemma"),
    ("unsloth/Qwen2.5-7B-Instruct-bnb-4bit", "qwen-2.5"),
    ("unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit", "llama-3.1"),
])
def test_dynamic_training_template_and_metadata(runtime, monkeypatch, base_model, template):
    monkeypatch.setattr(worker, "EXPORT_GGUF", True)
    trainer_init = Mock(wraps=ModernTrainer)
    trainer_init.__signature__ = worker.inspect.signature(ModernTrainer)
    monkeypatch.setattr(worker, "_load_training_runtime", lambda: (*runtime.loaded[:5], trainer_init))
    records = [{"conversations": [
        {"from": "system", "value": "Instructions"},
        {"from": "human", "value": "Question"},
        {"from": "gpt", "value": "Answer"},
    ]}]
    worker._run_qlora_job("gpu-test", worker.TrainWorkerRequest(job_id="test", base_model=base_model), records)
    job = worker.get_job_status("gpu-test")
    assert job["status"] == "COMPLETED"
    assert runtime.language_model.from_pretrained.call_args.kwargs == {
        "model_name": base_model, "max_seq_length": worker.MAX_SEQ_LENGTH,
        "dtype": None, "load_in_4bit": True,
    }
    if template == "gemma":
        runtime.get_chat_template.assert_not_called()
    else:
        runtime.get_chat_template.assert_called_once_with(
        runtime.tokenizer, chat_template=template,
        mapping={"role": "role", "content": "content", "user": "user", "assistant": "assistant"},
    )
    rendered = runtime.tokenizer.apply_chat_template.call_args.args[0]
    if template.startswith("gemma"):
        assert rendered[0] == {"role": "user", "content": "Instructions\n\nQuestion"}
    else:
        assert rendered[0] == {"role": "system", "content": "Instructions"}
    assert records[0]["conversations"][0]["from"] == "system"
    assert runtime.dataset.from_list.return_value.map.call_args.kwargs == {"remove_columns": ["messages"]}
    assert trainer_init.call_args.kwargs["processing_class"] is runtime.tokenizer
    assert trainer_init.call_args.kwargs["args"].max_length == worker.MAX_SEQ_LENGTH
    metadata = json.loads((Path(job["final_metrics"]["adapter_local_path"]) / "metadata.json").read_text())
    assert metadata["base_model"] == base_model and metadata["chat_template"] == template
    assert metadata["effective_config"]["seed"] == 42
    assert metadata["effective_config"]["revision_status"] == "UNPINNED"
    assert job["final_metrics"]["artifact_manifest"]["files"]
    runtime.model.save_pretrained_gguf.assert_called_once_with(
        str(worker.OUTPUT_DIR / "test" / "gguf"), runtime.tokenizer, quantization_method="q4_k_m",
    )


@pytest.mark.parametrize("record", [
    {"messages": []}, {"messages": [{"role": "user", "content": 1}]},
    {"messages": ["invalid"]}, {"conversations": [{"from": "unknown", "value": "Question"}]},
])
def test_invalid_dataset_rejected(record):
    with pytest.raises(ValueError):
        worker._extract_chatml_records(worker.TrainWorkerRequest(job_id="test", dataset_records=[record]))


def test_unsupported_request_rejected_before_queue(monkeypatch):
    thread = Mock()
    monkeypatch.setattr(worker.threading, "Thread", thread)
    with TestClient(worker.app) as client:
        response = client.post("/v1/train", headers={"X-Internal-Service-Key": worker.GPU_TRAINING_WORKER_TOKEN}, json={
            "job_id": "unsupported", "base_model": "other/model",
            "dataset_records": [{"messages": [{"role": "user", "content": "Question"}]}],
        })
    assert response.status_code == 422 and "Unsupported base model" in str(response.json()["detail"])
    thread.assert_not_called()


def test_dynamic_request_queues_normalized_conversations(monkeypatch):
    thread = Mock()
    monkeypatch.setattr(worker.threading, "Thread", thread)
    with TestClient(worker.app) as client:
        response = client.post("/v1/train", headers={"X-Internal-Service-Key": worker.GPU_TRAINING_WORKER_TOKEN}, json={
            "job_id": "dynamic", "base_model": "scb10x/llama3.1-typhoon2-8b-instruct",
            "dataset_records": [{"conversations": [
                {"from": "human", "value": "Question"}, {"from": "gpt", "value": "Answer"},
            ]}],
        })
    assert response.status_code == 200
    provider_job_id, req, records = thread.call_args.kwargs["args"]
    assert req.base_model == "scb10x/llama3.1-typhoon2-8b-instruct"
    assert records == [{"messages": [{"role": "user", "content": "Question"}, {"role": "assistant", "content": "Answer"}]}]
    thread.return_value.start.assert_called_once()
    worker._JOBS.pop(provider_job_id)


@pytest.mark.parametrize("template", ["gemma", "gemma-3"])
def test_gemma_preserves_system_instructions(template):
    messages = [{"role": "system", "content": "First"}, {"role": "system", "content": "Second"},
                {"role": "user", "content": "Question"}, {"role": "assistant", "content": "Answer"}]
    result = worker._template_messages(messages, template)
    assert result[0] == {"role": "user", "content": "First\n\nSecond\n\nQuestion"}
    assert messages[0]["role"] == "system"
    with pytest.raises(ValueError, match="precede a user"):
        worker._template_messages(messages[:2], template)
    with pytest.raises(ValueError, match="start of a conversation"):
        worker._template_messages([messages[2], messages[0]], template)


def test_api_failure_precedes_model_loading(runtime, monkeypatch):
    loaded = (*runtime.loaded[:4], config_class(omit="warmup_ratio"), ModernTrainer)
    monkeypatch.setattr(worker, "_load_training_runtime", lambda: loaded)
    job = run_job()
    assert job["status"] == "FAILED" and "warmup_ratio" in job["error_message"]
    runtime.language_model.from_pretrained.assert_not_called()
    assert job["checkpoint_uri"] is None


@pytest.mark.parametrize("phase", ["train", "adapter", "tokenizer", "metadata", "gguf", "nan"])
def test_training_or_export_failure_never_reports_completed(runtime, monkeypatch, phase):
    if phase in ("train", "nan"):
        monkeypatch.setattr(ModernTrainer, "train", Mock(
            side_effect=RuntimeError("training failed") if phase == "train" else None,
            return_value=SimpleNamespace(training_loss=float("nan")),
        ))
    elif phase == "adapter":
        runtime.model.save_pretrained.side_effect = OSError("adapter export failed")
    elif phase == "tokenizer":
        runtime.tokenizer.save_pretrained.side_effect = OSError("tokenizer export failed")
    elif phase == "metadata":
        monkeypatch.setattr(Path, "write_text", Mock(side_effect=OSError("metadata export failed")))
    else:
        monkeypatch.setattr(worker, "EXPORT_GGUF", True)
        runtime.model.save_pretrained_gguf.side_effect = OSError("GGUF export failed")
    job = run_job()
    assert job["status"] == "FAILED"
    assert job["error_message"] and job["completed_at"]
    assert job["checkpoint_uri"] is None
    assert job.get("progress_percent", 0) < 100


def test_http_contract_auth_and_validation():
    with TestClient(worker.app) as client:
        assert client.get("/health").status_code == 200
        assert client.get("/v1/jobs/missing", headers={"X-Internal-Service-Key": "wrong"}).status_code == 401
        headers = {"X-Internal-Service-Key": worker.GPU_TRAINING_WORKER_TOKEN}
        assert client.get("/v1/jobs/missing", headers=headers).status_code == 404
        assert client.post("/v1/train", headers=headers, json={"job_id": "empty"}).status_code == 422
        response = client.post("/v1/evaluate", headers=headers, json={"model_checkpoint_uri": f"gpu-worker://{worker.OUTPUT_DIR / 'missing-adapter'}"})
        assert response.json()["execution_mode"] == "NOT_EVALUATED"


def test_notebook_structure_syntax_and_source_hash():
    notebook = json.loads((ROOT / "InterviewX_GPU_Training_Worker.ipynb").read_text(encoding="utf-8"))
    assert notebook["nbformat"] == 4 and len(notebook["cells"]) == 6
    assert len({cell["id"] for cell in notebook["cells"]}) == len(notebook["cells"])
    sources = ["".join(cell["source"]) for cell in notebook["cells"]]
    for cell, source in zip(notebook["cells"], sources):
        if cell["cell_type"] == "code":
            # The sole IPython escape is nvidia-smi; all other code is standard Python.
            ast.parse("\n".join(line for line in source.splitlines() if not line.startswith("!")))
            assert cell["execution_count"] is None and cell["outputs"] == []
    assert not any("%%writefile" in source for source in sources)
    assert hashlib.sha256((ROOT / "gpu_training_worker.py").read_text(encoding="utf-8").encode()).hexdigest() in sources[4]
    assert "preflight()" in sources[4] and "importlib.reload" not in sources[5]
    assert 'GPU_WORKER_MAX_SEQ_LENGTH"] = "2048"' in sources[3]
    assert 'GPU_WORKER_PORT"] = "8001"' in sources[3]
    assert 'KNOWN_BENIGN' in sources[2]
    assert 'Unexpected dependency conflicts:' in sources[2]


@pytest.mark.parametrize("source_file", ["InterviewX_GPU_Training_Worker.ipynb", "interviewx_gpu_training_worker.py"])
@pytest.mark.parametrize("returncode,output,should_fail", [
    (0, "No broken requirements found.\n", False),
    (1, "ipython 7.34.0 requires jedi, which is not installed.\n", False),
    (1, "gcsfs 2026.3.0 requires fsspec==2026.3.0, but you have fsspec 2026.2.0.\n", False),
    (1, "IPython requires Jedi.\n\nGCSFS requires FSSPEC.\n", False),
    (1, "ipython requires jedi.\ntrl requires transformers>=5.0.\n", True),
    (1, "ipython requires another-package.\n", True),
    (1, "ERROR: pip check could not run.\n", True),
])
def test_pip_check_allows_only_requested_colab_conflicts(tmp_path, capsys, source_file, returncode, output, should_fail):
    source = (ROOT / source_file).read_text(encoding="utf-8")
    if source_file.endswith(".ipynb"):
        source = "".join(json.loads(source)["cells"][2]["source"])
    start = source.index("check = subprocess.run(")
    end = source.index("# 13. Generate Worker-specific Requirements Lock", start)
    block = source[start:end]
    run = Mock(return_value=SimpleNamespace(returncode=returncode, stdout=output))
    log = tmp_path / "interviewx-worker-check.log"
    namespace = {
        "subprocess": SimpleNamespace(run=run, PIPE=-1, STDOUT=-2),
        "sys": SimpleNamespace(executable="colab-python"),
        "Path": Path, "BASE_DIR": tmp_path, "audit": {}, "AUDIT_PATH": tmp_path / "audit.json",
        "write_text_atomic": lambda p, text: p.write_text(text, encoding="utf-8"),
        "write_json": lambda p, value: p.write_text(json.dumps(value), encoding="utf-8"),
    }
    if should_fail:
        with pytest.raises(RuntimeError, match="Unexpected dependency conflicts:") as exc:
            exec(compile(block, "colab-pip-check", "exec"), namespace)
        assert "ipython requires jedi." not in str(exc.value)
    else:
        exec(compile(block, "colab-pip-check", "exec"), namespace)
    assert log.read_text() == output
    assert output in capsys.readouterr().out
    run.assert_called_once_with(
        ["colab-python", "-m", "pip", "check"],
        stdout=-1, stderr=-2, text=True, encoding="utf-8", errors="replace", check=False,
    )


@pytest.mark.parametrize("returncode", [0, 1])
def test_colab_pip_output_is_saved_and_failure_includes_diagnostics(tmp_path, capsys, returncode):
    notebook = json.loads((ROOT / "InterviewX_GPU_Training_Worker.ipynb").read_text(encoding="utf-8"))
    tree = ast.parse("".join(notebook["cells"][2]["source"]))
    helper = next(node for node in tree.body if isinstance(node, ast.FunctionDef) and node.name == "run_pip")
    output = "Collecting package\nERROR: package-a requires package-b<2\nResolutionImpossible\n"
    run = Mock(return_value=SimpleNamespace(returncode=returncode, stdout=output))
    namespace = {
        "subprocess": SimpleNamespace(Popen=lambda *a, **kw: _mock_process(run(*a, **kw)), PIPE=-1, STDOUT=-2),
        "sys": SimpleNamespace(executable="colab-python"),
        "Path": Path, "BASE_DIR": tmp_path,
    }
    exec(compile(ast.Module(body=[helper], type_ignores=[]), "colab-install-helper", "exec"), namespace)
    if returncode:
        with pytest.raises(RuntimeError, match="package-a requires package-b<2") as exc:
            namespace["run_pip"](["install", "--dry-run"], "resolve.log")
        assert "ResolutionImpossible" in str(exc.value)
        assert str(tmp_path / "resolve.log") in str(exc.value)
    else:
        assert namespace["run_pip"](["install", "--dry-run"], "resolve.log") == output
    assert (tmp_path / "resolve.log").read_text(encoding="utf-8") == output
    assert output in capsys.readouterr().out
    assert run.call_args.args[0] == ["colab-python", "-m", "pip", "install", "--dry-run"]


@pytest.mark.parametrize("package", ["torch", "triton", "torchvision", "torchaudio", "nvidia-cublas", "nvidia-cuda-runtime-cu13", "flash_attn"])
def test_install_plan_protects_gpu_stack(package, tmp_path):
    notebook = json.loads((ROOT / "InterviewX_GPU_Training_Worker.ipynb").read_text(encoding="utf-8"))
    tree = ast.parse("".join(notebook["cells"][2]["source"]))
    helpers = [node for node in tree.body if isinstance(node, ast.FunctionDef)]
    namespace = {"re": re, "json": json, "REPORT_PATH": tmp_path / "plan.json"}
    exec(compile(ast.Module(body=helpers, type_ignores=[]), "colab-plan-validation", "exec"), namespace)
    plan = {"install": [{"metadata": {"name": package, "version": "99.0"}}]}
    with pytest.raises(RuntimeError, match="Refusing planned GPU stack change"):
        namespace["validate_install_plan"](plan, {"torch": "2.14.1+cu130"})
    # xFormers is required by the published Linux Unsloth distribution.
    namespace["validate_install_plan"]({"install": [{"metadata": {"name": "xformers", "version": "0.0.35"}}]}, {})


@pytest.mark.parametrize("resolver_fails", [False, True])
@pytest.mark.parametrize("lock_state", ["old-profile", "old-zoo", "current"])
def test_installer_resolves_before_mutation_and_replaces_stale_python_constraints(tmp_path, resolver_fails, lock_state):
    """Simulated pip lifecycle only; does not assert a real package resolution."""
    notebook = json.loads((ROOT / "InterviewX_GPU_Training_Worker.ipynb").read_text(encoding="utf-8"))
    tree = ast.parse("".join(notebook["cells"][2]["source"]))
    body = [node for node in tree.body if not isinstance(node, (ast.Import, ast.ImportFrom))]
    pins = {"unsloth": "2026.12.9", "transformers": "5.18.0", "trl": "1.19.0", "peft": "0.22.0", "datasets": "4.7.0", "accelerate": "1.16.0", "bitsandbytes": "0.50.0", "xformers": "0.0.35"}
    installed = {"torch": "2.14.1+cu130", "triton": "3.8.0", "datasets": "5.0.1", "nvidia-cublas-cu13": "13.0"}
    distributions = [SimpleNamespace(metadata={"Name": name}, version=value, requires=[])
                     for name, value in installed.items()]

    class MissingPackage(Exception):
        pass

    def distribution(name):
        for dist in distributions:
            if dist.metadata["Name"] == name:
                return dist
        raise MissingPackage(name)

    calls = []

    def run(command, **kwargs):
        calls.append(command)
        if "--dry-run" in command:
            if resolver_fails:
                return SimpleNamespace(returncode=1, stdout="ERROR: dependency conflict, ResolutionImpossible")
            Path(command[command.index("--report") + 1]).write_text(json.dumps({"install": [
                {"metadata": {"name": "datasets", "version": "4.7.0"}},
                {"metadata": {"name": "xformers", "version": "0.0.35"}},
                {"metadata": {"name": "unsloth_zoo", "version": "2026.12.7"}},
            ]}))
        if 'install' in command and '--dry-run' not in command:
            installed.update(pins)
            installed.update({"unsloth-zoo": "2026.12.7", "fastapi": "1.0", "uvicorn": "1.0", "pyngrok": "1.0", "pydantic": "1.0"})
        return SimpleNamespace(returncode=0, stdout="Simulated pip output")

    lock = tmp_path / "interviewx-worker-requirements.lock"
    header = "# interviewx-colab-cu130-v2\n" if lock_state == "old-profile" else "# interviewx-colab-cu130-v3\n" if lock_state == "old-zoo" else "# interviewx-colab-cu130-v4\n"
    zoo_version = "2026.12.7" if lock_state == "current" else "2026.12.6"
    lock.write_text(header + ''.join(f'{name}=={value}\n' for name, value in pins.items() if name != 'xformers') + 'xformers @ https://download.pytorch.org/whl/cu130/xformers-0.0.35-py39-none-manylinux_2_28_x86_64.whl\n' + ''.join(f'{name}==1.0\n' for name in ['fastapi', 'uvicorn', 'pyngrok', 'pydantic']) + f"unsloth-zoo=={zoo_version}\n")
    namespace = {
        "metadata": SimpleNamespace(distributions=lambda: distributions, distribution=distribution, PackageNotFoundError=MissingPackage, version=lambda name: installed.get(name, "2026.12.7" if name == "unsloth-zoo" else "1.0")),
        "subprocess": SimpleNamespace(Popen=lambda *a, **kw: _mock_process(run(*a, **kw)), run=run, PIPE=-1, STDOUT=-2, check_output=lambda *args, **kwargs: "datasets==4.7.0\nunsloth-zoo==2026.12.7\n"),
        "sys": SimpleNamespace(executable="colab-python", version="3.13", modules={}),
        "os": SimpleNamespace(getpid=lambda: 42, kill=Mock()),
        "signal": SimpleNamespace(SIGKILL=9),
        "Path": lambda path: tmp_path if str(path) == "/content" else tmp_path / Path(path).name,
        "json": json,
        "time": SimpleNamespace(time_ns=time.time_ns, sleep=lambda _: None),
        "re": re,
        "Requirement": Requirement, "Version": Version,
    }
    if resolver_fails:
        with pytest.raises(RuntimeError, match="ResolutionImpossible"):
            exec(compile(ast.Module(body=body, type_ignores=[]), "colab-install-cell", "exec"), namespace)
        assert len(calls) == 1 and "--dry-run" in calls[0]
        assert lock.exists() is (lock_state == "current")
    else:
        exec(compile(ast.Module(body=body, type_ignores=[]), "colab-install-cell", "exec"), namespace)
        assert len(calls) == 4 and "--dry-run" in calls[0] and "--dry-run" not in calls[1]
        assert "check" in calls[2]
        assert lock.read_text().startswith("# interviewx-colab-cu130-v4\n")
        audit = json.loads((tmp_path / "interviewx-worker-dependency-audit.json").read_text())
        assert "unsloth-zoo==2026.12.7" in lock.read_text()
        assert audit["status"] == "installation-complete"
        assert "freeze" in calls[3]
        namespace["os"].kill.assert_called_once_with(42, 9)
        assert "-c" in calls[1] and "interviewx-worker-resolved-constraints.txt" in " ".join(calls[1])
    constraints = (tmp_path / "interviewx-worker-constraints.txt").read_text()
    assert "datasets==4.7.0\n" in constraints and "datasets==5.0.1" not in constraints
    assert "torch==2.14.1+cu130\n" in constraints and "triton==3.8.0\n" in constraints
    assert "unsloth-zoo>=2026.12.7\n" in constraints and "unsloth-zoo==" not in constraints
    if lock_state != "current":
        assert "unsloth-zoo>=2026.12.7" in calls[0]
    assert not any("uninstall" in command or "--no-deps" in command for command in calls)
    if lock_state != "current":
        assert "download.pytorch.org/whl/cu130/xformers-0.0.35" in " ".join(calls[0])
    else:
        assert "-r" in calls[0]
    assert len(list(tmp_path.glob("interviewx-worker-requirements.lock.previous-*"))) == (lock_state != "current")


@pytest.mark.parametrize('model', worker.SUPPORTED_GPU_MODEL_IDS)
def test_family_eot_and_padding_contract(model):
    marker = worker.MODEL_COMPATIBILITY_REGISTRY[model]['native_eot_marker']
    tokenizer = Mock(eos_token='<eos>', eos_token_id=2, pad_token_id=2)
    tokenizer.return_value = {'input_ids': [1, 3, 2, 2], 'attention_mask': [1, 1, 1, 0]}
    worker._validate_training_text(tokenizer, 'answer' + marker, model)
    with pytest.raises(ValueError, match='EOT'):
        worker._validate_training_text(tokenizer, 'answer without native marker', model)
    for ids, mask in [([1, 2], [1]), ([1, 2], [0, 0]), ([1, 3, 2], [1, 0, 1])]:
        tokenizer.return_value = {'input_ids': ids, 'attention_mask': mask}
        with pytest.raises(ValueError):
            worker._validate_training_text(tokenizer, 'answer' + marker, model)


def test_eval_only_logs_revisions_effective_config_and_package(runtime, monkeypatch):
    revision = 'a' * 40
    auto = Mock()
    auto.from_pretrained.return_value = runtime.tokenizer
    monkeypatch.setitem(sys.modules, 'transformers', SimpleNamespace(AutoTokenizer=auto))
    monkeypatch.setattr(worker, 'GPU_TRAINING_WORKER_TOKEN', 'never-serialize-worker-test-only')
    req = worker.TrainWorkerRequest(job_id='test', model_revision=revision, tokenizer_revision=revision,
        eval_records=[{'messages': [{'role': 'user', 'content': 'Validation question'}, {'role': 'assistant', 'content': 'Validation answer'}]}],
        peft_config={'lora_dropout': 0.05, 'training_args': {'seed': 17, 'gradient_accumulation_steps': 3}},
        dataset_identity={'dataset_id': 'frozen-fixture', 'dataset_version': 'v1'})
    worker._run_qlora_job('gpu-test', req, [{'messages': [{'role': 'user', 'content': 'Training'}, {'role': 'assistant', 'content': 'Answer'}]}])
    job = worker.get_job_status('gpu-test')
    assert job['status'] == 'COMPLETED', job
    assert runtime.language_model.from_pretrained.call_args.kwargs['revision'] == revision
    auto.from_pretrained.assert_called_once_with(req.base_model, revision=revision)
    assert job['training_steps'][-1]['train_loss'] is None
    assert job['training_steps'][-1]['eval_loss'] == 0.4
    metrics = job['final_metrics']
    assert metrics['final_eval_loss'] == 0.4
    config = metrics['effective_config']
    assert config['seed'] == 17 and config['effective_lora_dropout'] == 0.0
    assert config['requested_lora_dropout'] == 0.05 and config['gradient_accumulation_steps'] == 3
    assert config['dataset']['dataset_id'] == 'frozen-fixture'
    assert config['revision_status'] == 'PINNED'
    assert len(config['worker_source_sha256']) == 64
    manifest = Path(metrics['artifact_manifest_local_path'])
    assert hashlib.sha256(manifest.read_bytes()).hexdigest() == metrics['artifact_manifest_sha256']
    package = json.loads(manifest.read_text())
    for item in package['files']:
        path = manifest.parent / item['path']
        assert path.stat().st_size == item['size_bytes']
        assert hashlib.sha256(path.read_bytes()).hexdigest() == item['sha256']
    assert 'never-serialize-worker-test-only' not in (manifest.parent / 'lora-adapter/metadata.json').read_text()


def test_existing_artifacts_are_never_overwritten(runtime):
    first = run_job()
    assert first['status'] == 'COMPLETED'
    sentinel = worker.OUTPUT_DIR / 'test/lora-adapter/adapter_model.safetensors'
    before = sentinel.read_bytes()
    second = run_job()
    assert second['status'] == 'FAILED'
    assert sentinel.read_bytes() == before


def test_both_launchers_verify_the_lf_normalized_worker():
    source = (ROOT / 'gpu_training_worker.py').read_text(encoding='utf-8')
    expected = hashlib.sha256(source.encode()).hexdigest()
    assert hashlib.sha256(source.replace('\n', '\r\n').replace('\r\n', '\n').encode()).hexdigest() == expected
    notebook = json.loads((ROOT / 'InterviewX_GPU_Training_Worker.ipynb').read_text(encoding='utf-8'))
    for text in [(ROOT / 'interviewx_gpu_training_worker.py').read_text(encoding='utf-8'),
                 ''.join(''.join(cell['source']) for cell in notebook['cells'])]:
        assert re.search(r'EXPECTED_WORKER_SHA256\s*=\s*\(\s*"([a-f0-9]{64})"', text).group(1) == expected
        assert '.replace("\\r\\n", "\\n")' in text
