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


ROOT = Path(__file__).parent
spec = importlib.util.spec_from_file_location("colab_worker_test_target", ROOT / "gpu_training_worker.py")
worker = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = worker
spec.loader.exec_module(worker)


def config_class(length_key="max_length", omit=None):
    fields = [
        "output_dir", "dataset_text_field", length_key, "per_device_train_batch_size",
        "gradient_accumulation_steps", "num_train_epochs", "learning_rate", "warmup_ratio",
        "weight_decay", "fp16", "bf16", "logging_steps", "optim", "lr_scheduler_type",
        "save_strategy", "report_to", "seed",
    ]
    return make_dataclass("TestSFTConfig", [(name, object) for name in fields if name != omit])


class ModernTrainer:
    def __init__(self, model, train_dataset, args, callbacks, processing_class=None):
        self.model, self.args, self.callbacks = model, args, callbacks

    def train(self):
        state = SimpleNamespace(epoch=1.0, global_step=1, max_steps=1)
        self.callbacks[0].on_log(self.args, state, None, {"loss": 0.5})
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
    model.save_pretrained.side_effect = lambda path: Path(path).mkdir(parents=True, exist_ok=True)
    tokenizer.apply_chat_template.return_value = "Formatted ChatML"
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


@pytest.mark.parametrize("base_model,expected", [
    ("scb10x/llama3.1-typhoon2-8b-instruct", "llama-3.1"),
    ("SCB10X/TYPHOON-2", "llama-3.1"),
    ("meta-llama/Llama-3.1-8B-Instruct", "llama-3.1"),
    ("unsloth/gemma-3-4b-it-bnb-4bit", "gemma-3"),
    ("google/gemma-2-9b-it", "gemma"),
    ("google/gemma-7b-it", "gemma"),
    ("Qwen/Qwen2.5-7B-Instruct", "qwen-2.5"),
    ("unsloth/Qwen2.5-3B-Instruct-bnb-4bit", "qwen-2.5"),
])
def test_resolve_chat_template(base_model, expected):
    assert worker.resolve_chat_template(base_model) == expected


@pytest.mark.parametrize("base_model", ["other/model", "", "mistralai/Mistral-7B-Instruct"])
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
    assert metadata == {"base_model": base_model, "chat_template": template, "hf_model_loaded": base_model}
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
        response = client.post("/v1/train", headers={"X-Internal-Service-Key": worker.INTERNAL_SERVICE_KEY}, json={
            "job_id": "unsupported", "base_model": "other/model",
            "dataset_records": [{"messages": [{"role": "user", "content": "Question"}]}],
        })
    assert response.status_code == 422 and "Unsupported base model" in str(response.json()["detail"])
    thread.assert_not_called()


def test_dynamic_request_queues_normalized_conversations(monkeypatch):
    thread = Mock()
    monkeypatch.setattr(worker.threading, "Thread", thread)
    with TestClient(worker.app) as client:
        response = client.post("/v1/train", headers={"X-Internal-Service-Key": worker.INTERNAL_SERVICE_KEY}, json={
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
        headers = {"X-Internal-Service-Key": worker.INTERNAL_SERVICE_KEY}
        assert client.get("/v1/jobs/missing", headers=headers).status_code == 404
        assert client.post("/v1/train", headers=headers, json={"job_id": "empty"}).status_code == 422
        response = client.post("/v1/evaluate", headers=headers, json={"model_checkpoint_uri": "missing-adapter"})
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
    start = source.index("# `pip check` also reports conflicts")
    end = source.index("lock.write_text(", start)
    block = source[start:end]
    run = Mock(return_value=SimpleNamespace(returncode=returncode, stdout=output))
    log = tmp_path / "interviewx-worker-check.log"
    namespace = {
        "subprocess": SimpleNamespace(run=run, PIPE=-1, STDOUT=-2),
        "sys": SimpleNamespace(executable="colab-python"),
        "Path": lambda _: log,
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
        stdout=-1, stderr=-2, text=True, check=False,
    )


@pytest.mark.parametrize("returncode", [0, 1])
def test_colab_pip_output_is_saved_and_failure_includes_diagnostics(tmp_path, capsys, returncode):
    notebook = json.loads((ROOT / "InterviewX_GPU_Training_Worker.ipynb").read_text(encoding="utf-8"))
    tree = ast.parse("".join(notebook["cells"][2]["source"]))
    helper = next(node for node in tree.body if isinstance(node, ast.FunctionDef) and node.name == "run_pip")
    output = "Collecting package\nERROR: package-a requires package-b<2\nResolutionImpossible\n"
    run = Mock(return_value=SimpleNamespace(returncode=returncode, stdout=output))
    namespace = {
        "subprocess": SimpleNamespace(run=run, PIPE=-1, STDOUT=-2),
        "sys": SimpleNamespace(executable="colab-python"),
        "Path": lambda _: tmp_path,
    }
    exec(compile(ast.Module(body=[helper], type_ignores=[]), "colab-install-helper", "exec"), namespace)
    if returncode:
        with pytest.raises(RuntimeError, match="package-a requires package-b<2") as exc:
            namespace["run_pip"](["install", "--dry-run"], "resolve.log")
        assert "ResolutionImpossible" in str(exc.value)
        assert str(tmp_path / "resolve.log") in str(exc.value)
    else:
        assert namespace["run_pip"](["install", "--dry-run"], "resolve.log").returncode == 0
    assert (tmp_path / "resolve.log").read_text(encoding="utf-8") == output
    assert output in capsys.readouterr().out
    assert run.call_args.args[0] == ["colab-python", "-m", "pip", "install", "--dry-run"]


@pytest.mark.parametrize("package", ["torch", "triton", "torchvision", "torchaudio", "nvidia-cublas", "nvidia-cuda-runtime-cu13", "flash_attn"])
def test_install_plan_protects_gpu_stack(package):
    notebook = json.loads((ROOT / "InterviewX_GPU_Training_Worker.ipynb").read_text(encoding="utf-8"))
    tree = ast.parse("".join(notebook["cells"][2]["source"]))
    helpers = [node for node in tree.body if isinstance(node, ast.FunctionDef)]
    namespace = {}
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
        return SimpleNamespace(returncode=0, stdout="Simulated pip output")

    lock = tmp_path / "interviewx-worker-requirements.lock"
    header = "# interviewx-colab-cu130-v2\n" if lock_state == "old-profile" else "# interviewx-colab-cu130-v3\n"
    zoo_version = "2026.12.7" if lock_state == "current" else "2026.12.6"
    lock.write_text(header + f"unsloth-zoo=={zoo_version}\n")
    namespace = {
        "metadata": SimpleNamespace(distributions=lambda: distributions, distribution=distribution, PackageNotFoundError=MissingPackage),
        "subprocess": SimpleNamespace(run=run, PIPE=-1, STDOUT=-2, check_output=lambda *args, **kwargs: "datasets==4.7.0\nunsloth-zoo==2026.12.7\n"),
        "sys": SimpleNamespace(executable="colab-python", version="3.13", modules={}),
        "os": SimpleNamespace(getpid=lambda: 42),
        "Path": lambda path: tmp_path if path == "/content" else tmp_path / Path(path).name,
        "json": json,
        "time": time,
        "re": re,
        "Requirement": Requirement,
    }
    if resolver_fails:
        with pytest.raises(RuntimeError, match="ResolutionImpossible"):
            exec(compile(ast.Module(body=body, type_ignores=[]), "colab-install-cell", "exec"), namespace)
        assert len(calls) == 1 and "--dry-run" in calls[0]
        assert lock.exists() is (lock_state == "current")
    else:
        exec(compile(ast.Module(body=body, type_ignores=[]), "colab-install-cell", "exec"), namespace)
        assert len(calls) == 3 and "--dry-run" in calls[0] and "--dry-run" not in calls[1]
        assert "check" in calls[2]
        assert lock.read_text().startswith("# interviewx-colab-cu130-v3\n")
        audit = json.loads((tmp_path / "interviewx-worker-dependency-audit.json").read_text())
        assert audit["resolved_zoo"] == "2026.12.7"
        assert "-c" in calls[1] and "interviewx-worker-resolved-constraints.txt" in " ".join(calls[1])
    constraints = (tmp_path / "interviewx-worker-constraints.txt").read_text()
    assert "datasets==4.7.0\n" in constraints and "datasets==5.0.1" not in constraints
    assert "torch==2.14.1+cu130\n" in constraints and "triton==3.8.0\n" in constraints
    assert "unsloth-zoo>=2026.12.7\n" in constraints and "unsloth-zoo==" not in constraints
    assert "unsloth-zoo>=2026.12.7" in calls[0]
    assert not any("uninstall" in command or "--no-deps" in command for command in calls)
    if lock_state != "current":
        assert "download.pytorch.org/whl/cu130/xformers-0.0.35" in " ".join(calls[0])
    else:
        assert "-r" in calls[0]
    assert len(list(tmp_path.glob("interviewx-worker-requirements.lock.previous-*"))) == (lock_state != "current")
