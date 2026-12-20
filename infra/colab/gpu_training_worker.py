"""InterviewX Self-Hosted / Google Colab GPU QLoRA Training Worker.

Exposes the exact FastAPI contract expected by InterviewX DataHub (`GPU_TRAINING_WORKER_URL`):
- GET  /health                  -> GPU diagnostics and worker readiness
- POST /v1/train                -> Receives Zero-PII ChatML dataset + PEFT config, runs Unsloth 4-bit QLoRA async
- GET  /v1/jobs/{job_id}        -> Reports live training progress, loss steps, and final checkpoint URI
- POST /v1/evaluate             -> Runs real inference on a trained checkpoint for Zero-PII & JSON adherence
- POST /v1/generate             -> Generates base/adapter outputs for DataHub Benchmark and Compare

Environment Variables:
- GPU_TRAINING_WORKER_TOKEN     (dedicated worker credential; never reuse INTERNAL_SERVICE_KEY)
- GPU_WORKER_OUTPUT_DIR         (default: ./interviewx-checkpoints)
- GPU_WORKER_MAX_SEQ_LENGTH     (default: 2048)
- GPU_WORKER_EXPORT_GGUF        (default: false; set true to also export Q4_K_M GGUF for Ollama)
"""

from __future__ import annotations

import gc
import hashlib
import hmac
import inspect
import json
import logging
import math
import os
import re
import sys
import threading
import time
import traceback
from pathlib import Path
from importlib.metadata import version
from typing import Literal, Annotated, Any, Dict, List, Optional

from fastapi import Depends, FastAPI, Header, HTTPException, status
from pydantic import BaseModel, BeforeValidator, Field, model_validator

logging.basicConfig(level=logging.INFO, format="[%(asctime)s] %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("InterviewXGPUWorker")

GPU_TRAINING_WORKER_TOKEN = os.getenv("GPU_TRAINING_WORKER_TOKEN", "").strip()
if GPU_TRAINING_WORKER_TOKEN and GPU_TRAINING_WORKER_TOKEN == os.getenv("INTERNAL_SERVICE_KEY"):
    raise RuntimeError("GPU_TRAINING_WORKER_TOKEN must differ from INTERNAL_SERVICE_KEY")
OUTPUT_DIR = Path(os.getenv("GPU_WORKER_OUTPUT_DIR", "./interviewx-checkpoints")).resolve()
MAX_SEQ_LENGTH = int(os.getenv("GPU_WORKER_MAX_SEQ_LENGTH", "2048"))
MAX_GENERATION_NEW_TOKENS = 1024
EXPORT_GGUF = os.getenv("GPU_WORKER_EXPORT_GGUF", "false").strip().lower() in ("1", "true", "yes")

# Pre-quantized mirrors reduce loading memory; sequence length and batch size still affect VRAM.
UNSLOTH_4BIT_MODEL_MAP: Dict[str, str] = {
    "Qwen/Qwen2.5-7B-Instruct": "unsloth/Qwen2.5-7B-Instruct-bnb-4bit",
    "Qwen/Qwen2.5-3B-Instruct": "unsloth/Qwen2.5-3B-Instruct-bnb-4bit",
    "meta-llama/Llama-3.1-8B-Instruct": "unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit",
}

DEFAULT_BASE_MODEL = "scb10x/llama3.1-typhoon2-8b-instruct"
SUPPORTED_GPU_MODEL_IDS = (
    DEFAULT_BASE_MODEL,
    "unsloth/gemma-2-9b-it-bnb-4bit",
    "unsloth/gemma-3-12b-it",
    "unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit",
    "unsloth/Qwen2.5-7B-Instruct-bnb-4bit",
)


def _validate_base_model(value: str) -> str:
    if not isinstance(value, str):
        raise ValueError("base_model must be a supported GPU model identifier")
    model = UNSLOTH_4BIT_MODEL_MAP.get(value, value)
    if model not in SUPPORTED_GPU_MODEL_IDS:
        raise ValueError(f"Unsupported base model: {value}")
    return model



# Exact deployment contract; CPU evidence does not certify GPU compatibility.
MODEL_COMPATIBILITY_REGISTRY = {
    DEFAULT_BASE_MODEL: {"family": "llama-3.1", "chat_template": "llama-3.1", "native_eot_marker": "<|eot_id|>"},
    "unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit": {"family": "llama-3.1", "chat_template": "llama-3.1", "native_eot_marker": "<|eot_id|>"},
    "unsloth/Qwen2.5-7B-Instruct-bnb-4bit": {"family": "qwen-2.5", "chat_template": "qwen-2.5", "native_eot_marker": "<|im_end|>"},
    "unsloth/gemma-2-9b-it-bnb-4bit": {"family": "gemma-2", "chat_template": "gemma", "native_eot_marker": "<end_of_turn>"},
    "unsloth/gemma-3-12b-it": {"family": "gemma-3", "chat_template": "gemma-3", "native_eot_marker": "<end_of_turn>"},
}
for _profile in MODEL_COMPATIBILITY_REGISTRY.values():
    _profile.update(validation_status="CPU_CONTRACT_ONLY", revision_status="UNPINNED", blind_append_eos=False)

SupportedBaseModel = Annotated[str, BeforeValidator(_validate_base_model)]

EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
PHONE_RE = re.compile(r"(\+66|0)[0-9]{1,2}[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}")
THAI_ID_RE = re.compile(r"\b\d{1}[-\s]?\d{4}[-\s]?\d{5}[-\s]?\d{2}[-\s]?\d{1}\b")

app = FastAPI(
    title="InterviewX GPU QLoRA Training Worker",
    version="1.0.0",
    description="Self-Hosted / Google Colab QLoRA Fine-Tuning Worker for InterviewX DataHub",
)

_JOBS_LOCK = threading.Lock()
_GPU_EXECUTION_LOCK = threading.Lock()
_JOBS: Dict[str, Dict[str, Any]] = {}


def verify_internal_key(x_internal_service_key: str = Header(...)) -> None:
    if not GPU_TRAINING_WORKER_TOKEN or not x_internal_service_key or not hmac.compare_digest(
        x_internal_service_key, GPU_TRAINING_WORKER_TOKEN
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid GPU worker token",
        )


class TrainWorkerRequest(BaseModel):
    job_id: str = Field(pattern=r"^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$")
    base_model: SupportedBaseModel = DEFAULT_BASE_MODEL
    method: Literal["QLORA"] = "QLORA"
    model_revision: Optional[str] = Field(default=None, pattern=r"^[a-f0-9]{40}$")
    tokenizer_revision: Optional[str] = Field(default=None, pattern=r"^[a-f0-9]{40}$")
    eval_records: List[Dict[str, Any]] = Field(default_factory=list)
    dataset_identity: Dict[str, Any] = Field(default_factory=dict)
    experiment_metadata: Optional[Dict[str, Any]] = None
    dataset_storage_path: Optional[str] = None
    dataset_manifest_url: Optional[str] = None
    dataset_records: Optional[List[Dict[str, Any]]] = None
    dataset_jsonl: Optional[str] = None
    peft_config: Dict[str, Any] = Field(default_factory=dict)
    dataset_stats: Dict[str, Any] = Field(default_factory=dict)

    @model_validator(mode="after")
    def supported_configuration(self):
        allowed = {"peft_type", "task_type", "r", "lora_alpha", "lora_dropout", "target_modules", "bias", "quantization", "base_model_name_or_path", "training_args"}
        args_allowed = {"learning_rate", "per_device_train_batch_size", "num_train_epochs", "warmup_ratio", "weight_decay", "fp16", "bf16", "logging_steps", "evaluation_strategy", "eval_strategy", "save_strategy", "gradient_accumulation_steps", "seed", "max_seq_length", "optim", "lr_scheduler_type"}
        if set(self.peft_config) - allowed or set(self.peft_config.get("training_args", {})) - args_allowed:
            raise ValueError("Unsupported training configuration fields")
        if self.peft_config.get("quantization", "4bit") != "4bit":
            raise ValueError("Worker supports 4bit QLoRA only")
        if set(self.dataset_identity) - {"dataset_id", "dataset_version", "manifest_sha256", "train_split_sha256", "val_split_sha256", "split_warning"}:
            raise ValueError("Unsupported dataset identity fields")
        if self.experiment_metadata is not None:
            metadata = self.experiment_metadata
            if len(json.dumps(metadata)) > 32768 or set(metadata) - {"schema_version", "experiment_profile", "profile_status", "dataset", "model", "seed", "execution_mode", "effective_configuration_status"}:
                raise ValueError("Unsupported experiment metadata fields or size")
            model_meta = metadata.get("model")
            if not isinstance(model_meta, dict) or UNSLOTH_4BIT_MODEL_MAP.get(model_meta.get("id"), model_meta.get("id")) != self.base_model or metadata.get("execution_mode") != "REAL_TRAINING":
                raise ValueError("Experiment metadata disagrees with worker model or execution mode")
        return self


class EvaluateWorkerRequest(BaseModel):
    model_checkpoint_uri: str
    benchmark_dataset_url: Optional[str] = None
    test_samples: Optional[List[Dict[str, Any]]] = None
    generated_outputs: Optional[List[str]] = None


def _validate_max_new_tokens(value: Any) -> int:
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError("max_new_tokens must be an integer between 1 and 1024")
    return value


class GenerateWorkerRequest(BaseModel):
    base_model: SupportedBaseModel = DEFAULT_BASE_MODEL
    model_checkpoint_uri: Optional[str] = None
    prompts: List[str] = Field(min_length=1, max_length=10)
    system_prompt: str = Field(default="You are InterviewX, an interview evaluator.", max_length=8000)
    temperature: float = Field(default=0.2, ge=0, le=1.5)
    max_new_tokens: Annotated[int, BeforeValidator(_validate_max_new_tokens)] = Field(
        default=512, ge=1, le=MAX_GENERATION_NEW_TOKENS
    )


def _generation_model_path(req: GenerateWorkerRequest) -> str:
    if req.base_model not in SUPPORTED_GPU_MODEL_IDS:
        raise HTTPException(status_code=422, detail="Unsupported GPU base model")
    if not req.model_checkpoint_uri:
        return req.base_model
    if not req.model_checkpoint_uri.startswith("gpu-worker://"):
        raise HTTPException(status_code=422, detail="GPU checkpoint must use gpu-worker://")
    adapter = Path(req.model_checkpoint_uri[len("gpu-worker://"):]).resolve()
    if not adapter.is_relative_to(OUTPUT_DIR) or not (adapter / "adapter_config.json").is_file():
        raise HTTPException(status_code=422, detail="Adapter is missing or outside GPU_WORKER_OUTPUT_DIR. Preserve or restore the checkpoint on this worker.")
    config = json.loads((adapter / "adapter_config.json").read_text(encoding="utf-8"))
    adapter_base = config.get("base_model_name_or_path")
    if UNSLOTH_4BIT_MODEL_MAP.get(adapter_base, adapter_base) != req.base_model:
        raise HTTPException(status_code=422, detail="Adapter base model does not match the requested base model")
    return str(adapter)


@app.post("/v1/generate", dependencies=[Depends(verify_internal_key)])
def generate(req: GenerateWorkerRequest) -> Dict[str, Any]:
    """Generate real outputs; AI Service owns benchmark scoring and comparison."""
    model_path = _generation_model_path(req)
    if any(not prompt.strip() or len(prompt) > 8000 for prompt in req.prompts):
        raise HTTPException(status_code=422, detail="Each prompt must contain 1–8000 characters")
    if not _GPU_EXECUTION_LOCK.acquire(blocking=False):
        raise HTTPException(status_code=503, detail="GPU is busy. Retry after the current training/evaluation finishes.")
    model = tokenizer = None
    torch = None
    try:
        FastLanguageModel, torch, _, _, _, _ = _load_training_runtime()
        chat_template = resolve_chat_template(req.base_model)
        model, tokenizer = FastLanguageModel.from_pretrained(
            model_name=model_path, max_seq_length=MAX_SEQ_LENGTH,
            dtype=None, load_in_4bit=True,
        )
        tokenizer = _configure_chat_tokenizer(tokenizer, chat_template)
        FastLanguageModel.for_inference(model)
        results = []
        for prompt in req.prompts:
            started = time.perf_counter()
            # Tokenize separately so Transformers returns an attention mask as well.
            text = tokenizer.apply_chat_template(_template_messages([
                {"role": "system", "content": req.system_prompt},
                {"role": "user", "content": prompt},
            ], chat_template), tokenize=False, add_generation_prompt=True)
            inputs = tokenizer(text, return_tensors="pt", add_special_tokens=False).to(model.device)
            input_len = int(inputs["input_ids"].shape[1])
            max_new_tokens = min(req.max_new_tokens, MAX_SEQ_LENGTH - input_len)
            if max_new_tokens < 1:
                raise HTTPException(status_code=422, detail="Prompt exceeds the GPU worker context window")
            generation_args = {"max_new_tokens": max_new_tokens, "do_sample": req.temperature > 0}
            if req.temperature > 0:
                generation_args["temperature"] = req.temperature
            with torch.no_grad():
                outputs = model.generate(**inputs, **generation_args)
            generated_ids = outputs[0][input_len:]
            output = tokenizer.decode(generated_ids, skip_special_tokens=True).strip()
            if not output:
                raise HTTPException(status_code=503, detail="GPU model generated an empty response")
            output_tokens = int(generated_ids.shape[0]) if hasattr(generated_ids, "shape") else len(generated_ids)
            eos_id = getattr(tokenizer, "eos_token_id", None)
            eos_ids = (
                {int(eos_id)}
                if isinstance(eos_id, int)
                else ({int(x) for x in eos_id if isinstance(x, int)} if isinstance(eos_id, (list, tuple, set)) else set())
            )
            last_tok = None
            if output_tokens > 0:
                last_item = generated_ids[-1]
                last_tok = int(last_item.item()) if hasattr(last_item, "item") else int(last_item)
            truncated = bool(output_tokens >= max_new_tokens and (not eos_ids or last_tok not in eos_ids))
            finish_reason = "length" if truncated else "stop"
            results.append({
                "text": output,
                "latency_ms": int((time.perf_counter() - started) * 1000),
                "input_tokens": input_len,
                "output_tokens": output_tokens,
                "max_new_tokens_applied": max_new_tokens,
                "truncated": truncated,
                "finish_reason": finish_reason,
            })
        return {"outputs": results}
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("GPU generation failed")
        raise HTTPException(status_code=503, detail=f"GPU inference failed: {exc}") from exc
    finally:
        model = tokenizer = None
        gc.collect()
        try:
            if torch is not None and torch.cuda.is_available():
                torch.cuda.empty_cache()
        finally:
            _GPU_EXECUTION_LOCK.release()


def _scan_pii(text: str) -> List[str]:
    hits: List[str] = []
    if EMAIL_RE.search(text):
        hits.append("EMAIL")
    if PHONE_RE.search(text):
        hits.append("PHONE_NUMBER")
    if THAI_ID_RE.search(text):
        hits.append("THAI_NATIONAL_ID")
    return hits


def resolve_chat_template(base_model: str) -> str:
    """Resolve only exact catalog IDs and explicit aliases."""
    return MODEL_COMPATIBILITY_REGISTRY[_validate_base_model(base_model)]["chat_template"]


def _normalize_messages(record: Dict[str, Any]) -> List[Dict[str, str]]:
    messages = record.get("messages", record.get("conversations"))
    if not isinstance(messages, list) or not messages:
        raise ValueError("Each dataset record requires non-empty messages or conversations")
    normalized = []
    for message in messages:
        if not isinstance(message, dict):
            raise ValueError("Each conversation message must be an object")
        role = message.get("role", message.get("from"))
        content = message.get("content", message.get("value"))
        if role == "human":
            role = "user"
        elif role == "gpt":
            role = "assistant"
        if role not in ("system", "user", "assistant") or not isinstance(content, str):
            raise ValueError("Messages require a system/user/assistant role and string content")
        normalized.append({"role": role, "content": content})
    return normalized


def _template_messages(messages: List[Dict[str, str]], chat_template: str) -> List[Dict[str, str]]:
    # Gemma templates cannot represent a separate system turn. Preserve its
    # instructions in the first user turn instead of dropping them.
    messages = [dict(message) for message in messages]
    if chat_template in ("gemma", "gemma-3"):
        system_parts = []
        while messages and messages[0]["role"] == "system":
            system_parts.append(messages.pop(0)["content"])
        if system_parts:
            if not messages or messages[0]["role"] != "user":
                raise ValueError("Gemma system instructions must precede a user message")
            messages[0]["content"] = "\n\n".join([*system_parts, messages[0]["content"]])
        if any(message["role"] == "system" for message in messages):
            raise ValueError("Gemma only supports system instructions at the start of a conversation")
    return messages


def _configure_chat_tokenizer(tokenizer, chat_template: str):
    """Keep Gemma 2's native chat format without rewriting SentencePiece protobufs."""
    if chat_template != "gemma":
        from unsloth.chat_templates import get_chat_template

        return get_chat_template(
            tokenizer,
            chat_template=chat_template,
            mapping={"role": "role", "content": "content", "user": "user", "assistant": "assistant"},
        )

    # All supported models resolving to "gemma" are Gemma 2 IT.
    # The native template avoids legacy SentencePiece protobuf conversion.
    if not getattr(tokenizer, "chat_template", None):
        raise RuntimeError(
            "Gemma 2 requires its original instruction-tuned tokenizer chat template. "
            "Load a compatible Gemma 2 IT tokenizer or restore the saved adapter tokenizer."
        )

    messages = _template_messages([
        {"role": "system", "content": "InterviewX template smoke test"},
        {"role": "user", "content": "interviewx_user_probe"},
        {"role": "assistant", "content": "interviewx_assistant_probe"},
    ], chat_template)
    training_text = tokenizer.apply_chat_template(
        messages, tokenize=False, add_generation_prompt=False
    )
    generation_text = tokenizer.apply_chat_template(
        messages[:-1], tokenize=False, add_generation_prompt=True
    )
    # Confirm role markers, both contents and the final generation prompt.
    user_marker = "<start_of_turn>user"
    model_marker = "<start_of_turn>model"
    end_marker = "<end_of_turn>"
    if not (
        isinstance(training_text, str)
        and isinstance(generation_text, str)
        and user_marker in training_text
        and model_marker in training_text
        and training_text.count(end_marker) >= 2
        and "InterviewX template smoke test" in training_text
        and "interviewx_user_probe" in training_text
        and "interviewx_assistant_probe" in training_text
        and user_marker in generation_text
        and end_marker in generation_text
        and generation_text.rstrip().endswith(model_marker)
    ):
        raise RuntimeError(
            "Gemma 2 native tokenizer chat template failed the InterviewX format check; "
            "refusing to train or generate with an unexpected conversation format."
        )
    logger.info("Gemma 2 native chat template validated; skipping SentencePiece rewrite.")
    return tokenizer


def _validate_training_text(tokenizer, text: str, base_model: str) -> None:
    marker = MODEL_COMPATIBILITY_REGISTRY[_validate_base_model(base_model)]["native_eot_marker"]
    if not isinstance(text, str) or marker not in text or not text.rstrip().endswith((marker, getattr(tokenizer, "eos_token", None) or marker)):
        raise ValueError("Native EOT/EOS missing from rendered conversation")
    encoded = tokenizer(text, add_special_tokens=False, return_attention_mask=True)
    ids, mask = encoded["input_ids"], encoded["attention_mask"]
    if not ids or len(ids) != len(mask) or any(x not in (0, 1) for x in mask) or not any(mask):
        raise ValueError("Invalid tokenizer attention_mask")
    if any(not m and token != tokenizer.pad_token_id for token, m in zip(ids, mask)):
        raise ValueError("Masked tokens must be padding")
    # The trainer owns padding; never append EOS or mask native EOS as padding.
    active = [i for i, value in enumerate(mask) if value]
    if active != list(range(active[0], active[-1] + 1)):
        raise ValueError("Attention mask cannot remove interior conversation tokens")


def _file_sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(chunk)
    return digest.hexdigest()


def _artifact_manifest(job_dir: Path) -> Dict[str, Any]:
    adapter = job_dir / 'lora-adapter'
    if not (adapter / 'adapter_config.json').is_file() or not (adapter / 'tokenizer_config.json').is_file() or not any((adapter / name).is_file() for name in ['adapter_model.safetensors', 'adapter_model.bin']):
        raise ValueError('Incomplete adapter/tokenizer artifact package')
    files = []
    for path in sorted(job_dir.rglob("*")):
        if path.is_symlink():
            raise ValueError("Artifact package cannot contain symlinks")
        if path.is_file() and path.name != "artifact-manifest.json" and "trainer-runs" not in path.parts:
            files.append({"path": path.relative_to(job_dir).as_posix(), "size_bytes": path.stat().st_size,
                          "sha256": _file_sha256(path)})
    result = {"manifest_version": "1.0.0", "files": files}
    (job_dir / "artifact-manifest.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    return result


def _extract_chatml_records(req: TrainWorkerRequest) -> List[Dict[str, Any]]:
    records: List[Dict[str, Any]] = []
    if req.dataset_records:
        records = req.dataset_records
    elif req.dataset_jsonl:
        for line in req.dataset_jsonl.splitlines():
            stripped = line.strip()
            if not stripped:
                continue
            obj = json.loads(stripped)
            if not isinstance(obj, dict):
                raise ValueError("Each dataset record must be an object")
            records.append(obj)
    return [{"messages": _normalize_messages(record)} for record in records]


def _update_job(provider_job_id: str, **updates: Any) -> None:
    with _JOBS_LOCK:
        if provider_job_id in _JOBS:
            _JOBS[provider_job_id].update(updates)


def _load_training_runtime():
    # datasets and other libraries can import Transformers indirectly. Never try
    # to repair a partially patched interpreter by deleting entries in sys.modules.
    if "unsloth" not in sys.modules:
        loaded = sorted({name.split(".")[0] for name in sys.modules} & {"transformers", "trl", "peft"})
        if loaded:
            raise RuntimeError(
                f"Imported before Unsloth: {', '.join(loaded)}. Restart the runtime and run preflight first."
            )
    from unsloth import FastLanguageModel
    import torch
    from datasets import Dataset
    from transformers import TrainerCallback
    from trl import SFTConfig, SFTTrainer

    if not torch.cuda.is_available():
        raise RuntimeError("CUDA GPU is not available on this worker. Enable GPU runtime in Colab.")
    return FastLanguageModel, torch, Dataset, TrainerCallback, SFTConfig, SFTTrainer


def _sft_api(SFTConfig, SFTTrainer):
    config_params = inspect.signature(SFTConfig).parameters
    trainer_params = inspect.signature(SFTTrainer).parameters
    length_key = next((key for key in ("max_length", "max_seq_length") if key in config_params), None)
    tokenizer_key = next((key for key in ("processing_class", "tokenizer") if key in trainer_params), None)
    if length_key is None or tokenizer_key is None:
        raise RuntimeError(
            "Unsupported TRL/Unsloth SFT API: expected max_length/max_seq_length on SFTConfig "
            "and processing_class/tokenizer on SFTTrainer. "
            f"SFTConfig{inspect.signature(SFTConfig)}; SFTTrainer{inspect.signature(SFTTrainer)}"
        )
    # Bind all trainer arguments before loading a multi-GB model.
    inspect.signature(SFTTrainer).bind(
        model=None, train_dataset=None, args=None, callbacks=[], **{tokenizer_key: None}
    )
    return length_key, tokenizer_key


def _use_bf16(torch) -> bool:
    # T4 (SM 7.5) must use FP16 even if an API reports emulated BF16 support.
    return torch.cuda.get_device_capability(0)[0] >= 8 and torch.cuda.is_bf16_supported()


def _build_sft_config(SFTConfig, length_key: str, use_bf16: bool, job_dir: Path, **overrides):
    kwargs = {
        "output_dir": str(job_dir / "trainer-runs"),
        "dataset_text_field": "text",
        length_key: MAX_SEQ_LENGTH,
        "per_device_train_batch_size": 1,
        "gradient_accumulation_steps": 2,
        "num_train_epochs": 3,
        "learning_rate": 2e-4,
        "warmup_ratio": 0.03,
        "weight_decay": 0.01,
        "fp16": not use_bf16,
        "bf16": use_bf16,
        "logging_steps": 1,
        "optim": "adamw_8bit",
        "lr_scheduler_type": "cosine",
        "save_strategy": "no",
        "report_to": "none",
        "seed": 42,
    }
    kwargs.update(overrides)
    # Do not filter unsupported fields: that silently changes the requested run.
    inspect.signature(SFTConfig).bind(**kwargs)
    return SFTConfig(**kwargs)


def preflight() -> Dict[str, Any]:
    """Validate imports, native GPU precision and the patched TRL API without loading a model."""
    _, torch, _, _, SFTConfig, SFTTrainer = _load_training_runtime()
    length_key, tokenizer_key = _sft_api(SFTConfig, SFTTrainer)
    use_bf16 = _use_bf16(torch)
    if MAX_SEQ_LENGTH <= 0:
        raise ValueError("GPU_WORKER_MAX_SEQ_LENGTH must be positive")
    _build_sft_config(SFTConfig, length_key, use_bf16, OUTPUT_DIR / "preflight")
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    result = {
        "versions": {name: version(name) for name in (
            "torch", "transformers", "trl", "peft", "unsloth", "unsloth_zoo", "triton", "bitsandbytes"
        )},
        "gpu_name": torch.cuda.get_device_properties(0).name,
        "vram_gb": round(torch.cuda.get_device_properties(0).total_memory / (1024**3), 3),
        "cuda_version": torch.version.cuda,
        "precision": "bf16" if use_bf16 else "fp16",
        "config_length_argument": length_key,
        "trainer_tokenizer_argument": tokenizer_key,
        "sft_config_signature": str(inspect.signature(SFTConfig)),
        "sft_trainer_signature": str(inspect.signature(SFTTrainer)),
    }
    logger.info("Training preflight: %s", result)
    return result


def _run_qlora_job(provider_job_id: str, req: TrainWorkerRequest, records: List[Dict[str, Any]]) -> None:
    """Execute real 4-bit QLoRA SFT with Unsloth + TRL on GPU."""
    with _GPU_EXECUTION_LOCK:
        _update_job(
            provider_job_id,
            status="RUNNING",
            progress_percent=5.0,
            started_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        )
        model = None
        tokenizer = None
        trainer = None
        trainer_kwargs = None
        try:
            chat_template = resolve_chat_template(req.base_model)
            records = [{"messages": _template_messages(_normalize_messages(record), chat_template)} for record in records]
            FastLanguageModel, torch, Dataset, TrainerCallback, SFTConfig, SFTTrainer = _load_training_runtime()
            length_key, tokenizer_key = _sft_api(SFTConfig, SFTTrainer)
            use_bf16 = _use_bf16(torch)

            peft_cfg = req.peft_config or {}
            train_args = peft_cfg.get("training_args") or {}
            lora_r = int(peft_cfg.get("r", 16))
            lora_alpha = int(peft_cfg.get("lora_alpha", 32))
            lora_dropout = float(peft_cfg.get("lora_dropout", 0.0))
            target_modules = peft_cfg.get(
                "target_modules",
                ["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
            )
            if not records:
                raise ValueError("Training split is empty")
            eval_records = [{"messages": _template_messages(_normalize_messages(rec), chat_template)} for rec in req.eval_records]
            for rec in [*records, *eval_records]:
                if _scan_pii(json.dumps(rec, ensure_ascii=False)):
                    raise ValueError("Zero-PII gate rejected training/validation record")
            epochs = int(train_args.get("num_train_epochs", 3))
            seed = int(train_args.get("seed", 42))
            seq_length = int(train_args.get("max_seq_length", MAX_SEQ_LENGTH))
            accumulation = int(train_args.get("gradient_accumulation_steps", 2))
            if not 128 <= seq_length <= 8192 or not 1 <= accumulation <= 128 or not 0 <= seed <= 2147483647:
                raise ValueError("Invalid sequence length, accumulation or seed")
            eval_config = {}
            if eval_records:
                params = inspect.signature(SFTConfig).parameters
                eval_key = "eval_strategy" if "eval_strategy" in params else "evaluation_strategy"
                eval_config[eval_key] = "epoch"
                inspect.signature(SFTTrainer).bind(model=None, train_dataset=None, eval_dataset=None, args=None, callbacks=[], **{tokenizer_key: None})
            batch_size = min(int(train_args.get("per_device_train_batch_size", 2)), 4)
            learning_rate = float(train_args.get("learning_rate", 2e-4))
            warmup_ratio = float(train_args.get("warmup_ratio", 0.03))
            weight_decay = float(train_args.get("weight_decay", 0.01))
            if (not all(math.isfinite(x) for x in (learning_rate, warmup_ratio, weight_decay, lora_dropout))
                or not 1e-6 <= learning_rate <= 1e-2 or not 0 <= lora_dropout <= 0.5
                or not 0 <= warmup_ratio <= 0.5 or not 0 <= weight_decay <= 0.5
                or not 1 <= epochs <= 50 or not 4 <= lora_r <= 128 or not 8 <= lora_alpha <= 256
                or not isinstance(target_modules, list) or not target_modules
                or set(target_modules) - {"q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"}):
                raise ValueError("Unsupported QLoRA hyperparameters")

            if MAX_SEQ_LENGTH <= 0 or epochs <= 0 or batch_size <= 0 or lora_r <= 0:
                raise ValueError("Sequence length, epochs, batch size and LoRA rank must be positive")
            job_dir = OUTPUT_DIR / req.job_id
            adapter_dir = job_dir / "lora-adapter"
            # Never overwrite a prior run's artifacts, even after worker restart.
            job_dir.mkdir(parents=True, exist_ok=False)
            sft_config = _build_sft_config(
                SFTConfig, length_key, use_bf16, job_dir,
                per_device_train_batch_size=max(1, min(batch_size, len(records))),
                num_train_epochs=epochs, learning_rate=learning_rate,
                warmup_ratio=warmup_ratio, weight_decay=weight_decay,
                seed=seed, gradient_accumulation_steps=accumulation,
                optim=train_args.get("optim", "adamw_8bit"), lr_scheduler_type=train_args.get("lr_scheduler_type", "cosine"),
                **{length_key: seq_length}, **eval_config,
            )

            hf_model_name = UNSLOTH_4BIT_MODEL_MAP.get(req.base_model, req.base_model)
            logger.info("[%s] Loading 4-bit model '%s'...", provider_job_id, hf_model_name)
            _update_job(provider_job_id, progress_percent=15.0)

            model, tokenizer = FastLanguageModel.from_pretrained(
                model_name=hf_model_name,
                max_seq_length=seq_length,
                dtype=None,
                load_in_4bit=True,
                **({"revision": req.model_revision} if req.model_revision else {}),
            )
            if req.tokenizer_revision:
                from transformers import AutoTokenizer
                tokenizer = AutoTokenizer.from_pretrained(hf_model_name, revision=req.tokenizer_revision)
            tokenizer = _configure_chat_tokenizer(tokenizer, chat_template)

            model = FastLanguageModel.get_peft_model(
                model,
                r=lora_r,
                target_modules=target_modules,
                lora_alpha=lora_alpha,
                lora_dropout=0.0 if lora_dropout <= 0.05 else lora_dropout,
                bias="none",
                use_gradient_checkpointing="unsloth",
                random_state=seed,
            )
            _update_job(provider_job_id, progress_percent=25.0)

            def _format_example(example: Dict[str, Any]) -> Dict[str, str]:
                text = tokenizer.apply_chat_template(
                    example["messages"],
                    tokenize=False,
                    add_generation_prompt=False,
                )
                _validate_training_text(tokenizer, text, req.base_model)
                return {"text": text}

            # Pass only rendered text to TRL so it cannot re-template messages.
            dataset = Dataset.from_list(records).map(_format_example, remove_columns=["messages"])
            eval_dataset = Dataset.from_list(eval_records).map(_format_example, remove_columns=["messages"]) if eval_records else None
            recorded_steps: List[Dict[str, Any]] = []

            class _ProgressCallback(TrainerCallback):
                def on_log(self, args, state, control, logs=None, **kwargs):
                    if not logs:
                        return
                    if "loss" in logs or "eval_loss" in logs:
                        step_info = {
                            "epoch": round(float(state.epoch or 0.0), 3),
                            "step": int(state.global_step),
                            "train_loss": round(float(logs["loss"]), 5) if "loss" in logs else None,
                            "eval_loss": round(float(logs["eval_loss"]), 5) if "eval_loss" in logs else None,
                            "learning_rate": float(logs.get("learning_rate", learning_rate)),
                        }
                        recorded_steps.append(step_info)
                        pct = 25.0
                        if state.max_steps and state.max_steps > 0:
                            pct = min(90.0, 25.0 + (state.global_step / state.max_steps) * 65.0)
                        _update_job(
                            provider_job_id,
                            progress_percent=round(pct, 1),
                            training_steps=list(recorded_steps),
                        )

            trainer_kwargs: Dict[str, Any] = {
                "model": model,
                "train_dataset": dataset,
                "args": sft_config,
                "callbacks": [_ProgressCallback()],
            }
            if eval_dataset is not None:
                trainer_kwargs["eval_dataset"] = eval_dataset
            trainer_kwargs[tokenizer_key] = tokenizer

            trainer = SFTTrainer(**trainer_kwargs)

            logger.info("[%s] Starting QLoRA training (%d examples, %d epochs)...", provider_job_id, len(records), epochs)
            train_result = trainer.train()
            final_loss = float(train_result.training_loss)
            if not math.isfinite(final_loss):
                raise RuntimeError("Training returned a non-finite loss; job cannot be completed")
            _update_job(provider_job_id, progress_percent=92.0)

            model.save_pretrained(str(adapter_dir))
            tokenizer.save_pretrained(str(adapter_dir))
            effective_config = {
                "method": req.method, "quantization": "4bit", "lora_r": lora_r, "lora_alpha": lora_alpha,
                "target_modules": target_modules, "requested_lora_dropout": lora_dropout,
                "effective_lora_dropout": 0.0 if lora_dropout <= 0.05 else lora_dropout,
                "batch_size": sft_config.per_device_train_batch_size,
                "effective_batch_size": sft_config.per_device_train_batch_size * accumulation,
                "gradient_accumulation_steps": accumulation, "epochs": epochs,
                "learning_rate": learning_rate, "warmup_ratio": warmup_ratio, "weight_decay": weight_decay,
                "optim": sft_config.optim, "lr_scheduler_type": sft_config.lr_scheduler_type,
                "eval_strategy": "epoch" if eval_records else "no", "max_seq_length": seq_length,
                "seed": seed, "precision": "bf16" if use_bf16 else "fp16",
                "base_model": req.base_model, "hf_model_loaded": hf_model_name, "tokenizer_id": hf_model_name,
                "resolved_model_revision": getattr(getattr(model, "config", None), "_commit_hash", None) if isinstance(getattr(getattr(model, "config", None), "_commit_hash", None), str) else None,
                "resolved_tokenizer_revision": tokenizer.init_kwargs.get('_commit_hash') if isinstance(getattr(tokenizer, 'init_kwargs', None), dict) else None,
                "source_commit_sha": "UNAVAILABLE",
                "model_revision": req.model_revision, "tokenizer_revision": req.tokenizer_revision,
                "revision_status": "PINNED" if req.model_revision and req.tokenizer_revision else "UNPINNED",
                "chat_template": chat_template, "dataset": req.dataset_identity,
                "experiment_metadata": req.experiment_metadata,
                "worker_source_sha256": hashlib.sha256(Path(__file__).read_text(encoding="utf-8").encode()).hexdigest(),
                "runtime_versions": {},
            }
            for package in ("torch", "transformers", "trl", "peft", "unsloth", "datasets"):
                try:
                    effective_config["runtime_versions"][package] = version(package)
                except Exception:
                    effective_config["runtime_versions"][package] = None
            (adapter_dir / "metadata.json").write_text(json.dumps({
                "base_model": req.base_model, "chat_template": chat_template, "hf_model_loaded": hf_model_name,
                "effective_config": effective_config, "training_steps": recorded_steps,
            }, indent=2, ensure_ascii=False), encoding="utf-8")
            logger.info("[%s] Saved LoRA adapter to %s", provider_job_id, adapter_dir)

            gguf_path: Optional[str] = None
            if EXPORT_GGUF:
                gguf_dir = job_dir / "gguf"
                model.save_pretrained_gguf(str(gguf_dir), tokenizer, quantization_method="q4_k_m")
                gguf_path = str(gguf_dir)
                logger.info("[%s] Exported Q4_K_M GGUF to %s", provider_job_id, gguf_dir)

            package = _artifact_manifest(job_dir)
            manifest_sha = hashlib.sha256((job_dir / "artifact-manifest.json").read_bytes()).hexdigest()
            checkpoint_uri = f"gpu-worker://{adapter_dir.as_posix()}"

            _update_job(
                provider_job_id,
                status="COMPLETED",
                progress_percent=100.0,
                checkpoint_uri=checkpoint_uri,
                training_steps=recorded_steps,
                final_metrics={
                    "training_loss": round(final_loss, 5),
                    "final_eval_loss": next((x["eval_loss"] for x in reversed(recorded_steps) if x["eval_loss"] is not None), None),
                    "split_warning": None if eval_records else "Empty validation split; no held-out validation performed",
                    "effective_config": effective_config,
                    "artifact_manifest": package, "artifact_manifest_sha256": manifest_sha,
                    "artifact_manifest_local_path": str(job_dir / "artifact-manifest.json"),
                    "durable_artifact_verified": False,
                    "examples_trained": len(records),
                    "epochs": epochs,
                    "hf_model_loaded": hf_model_name,
                    "base_model": req.base_model,
                    "chat_template": chat_template,
                    "adapter_local_path": str(adapter_dir),
                    "gguf_local_path": gguf_path,
                },
                completed_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            )
            logger.info("[%s] Training COMPLETED -> %s", provider_job_id, checkpoint_uri)
        except Exception as exc:
            logger.error("[%s] Training FAILED: %s\n%s", provider_job_id, exc, traceback.format_exc())
            _update_job(
                provider_job_id,
                status="FAILED",
                error_message=str(exc),
                completed_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            )
        finally:
            trainer = None
            trainer_kwargs = None
            del model
            del tokenizer
            gc.collect()
            try:
                import torch

                if torch.cuda.is_available():
                    torch.cuda.empty_cache()
            except Exception:
                pass


@app.get("/health")
def health() -> Dict[str, Any]:
    gpu_info: Dict[str, Any] = {"cuda_available": False, "gpu_name": None, "vram_gb": None}
    try:
        import torch

        if torch.cuda.is_available():
            props = torch.cuda.get_device_properties(0)
            gpu_info = {
                "cuda_available": True,
                "gpu_name": props.name,
                "vram_gb": round(props.total_memory / (1024**3), 2),
            }
    except Exception:
        pass

    with _JOBS_LOCK:
        active = sum(1 for j in _JOBS.values() if j["status"] in ("QUEUED", "RUNNING"))
        total = len(_JOBS)

    return {
        "status": "healthy",
        "service": "interviewx-gpu-training-worker",
        "output_dir": str(OUTPUT_DIR),
        "export_gguf": EXPORT_GGUF,
        "active_jobs": active,
        "total_jobs": total,
        **gpu_info,
    }


@app.post("/v1/train", dependencies=[Depends(verify_internal_key)])
def submit_train_job(req: TrainWorkerRequest) -> Dict[str, Any]:
    try:
        chat_template = resolve_chat_template(req.base_model)
        records = _extract_chatml_records(req)
        for record in [*records, *[{"messages": _normalize_messages(r)} for r in req.eval_records]]:
            _template_messages(record["messages"], chat_template)
            if _scan_pii(json.dumps(record, ensure_ascii=False)):
                raise ValueError("Zero-PII gate rejected training/validation record")
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    if not records:
        raise HTTPException(
            status_code=422,
            detail="GPU worker requires non-empty ChatML dataset_records or dataset_jsonl.",
        )

    provider_job_id = f"gpu-{req.job_id}"
    with _JOBS_LOCK:
        if provider_job_id in _JOBS or (OUTPUT_DIR / req.job_id).exists():
            raise HTTPException(status_code=409, detail="Training job already exists; artifacts are immutable")
        _JOBS[provider_job_id] = {
            "provider_job_id": provider_job_id,
            "job_id": req.job_id,
            "base_model": req.base_model,
            "method": req.method,
            "status": "QUEUED",
            "progress_percent": 0.0,
            "checkpoint_uri": None,
            "training_steps": [],
            "final_metrics": {},
            "error_message": None,
            "created_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }

    worker_thread = threading.Thread(
        target=_run_qlora_job,
        args=(provider_job_id, req, records),
        daemon=True,
    )
    worker_thread.start()

    return {
        "job_id": req.job_id,
        "provider": "gpu",
        "provider_job_id": provider_job_id,
        "status": "RUNNING",
        "checkpoint_uri": None,
        "training_steps": [],
        "final_metrics": {
            "examples_received": len(records),
            "base_model": req.base_model,
            "method": req.method,
        },
        "note": (
            f"Accepted by GPU QLoRA Worker ({len(records)} ChatML examples). "
            "Training is running asynchronously; click Sync Status in DataHub to poll progress."
        ),
    }


@app.get("/v1/jobs/{provider_job_id}", dependencies=[Depends(verify_internal_key)])
def get_job_status(provider_job_id: str) -> Dict[str, Any]:
    with _JOBS_LOCK:
        job = _JOBS.get(provider_job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"GPU training job '{provider_job_id}' not found on this worker.",
        )
    return job


@app.post("/v1/evaluate", dependencies=[Depends(verify_internal_key)])
def evaluate_checkpoint(req: EvaluateWorkerRequest) -> Dict[str, Any]:
    """Run real inference against a local LoRA adapter checkpoint on this GPU worker."""
    raw_uri = req.model_checkpoint_uri.strip()
    if not raw_uri.startswith("gpu-worker://"):
        raise HTTPException(status_code=422, detail="GPU checkpoint must use gpu-worker://")
    local_path = raw_uri[len("gpu-worker://"):]
    adapter_path = Path(local_path).resolve()
    if not adapter_path.is_relative_to(OUTPUT_DIR):
        raise HTTPException(status_code=422, detail="Adapter is outside GPU_WORKER_OUTPUT_DIR")
    if not adapter_path.exists():
        return {
            "model_checkpoint_uri": raw_uri,
            "execution_mode": "NOT_EVALUATED",
            "rubric_score": None,
            "perplexity": None,
            "fluency_score": None,
            "json_format_adherence": None,
            "zero_pii_verified": False,
            "overall_quality_pass": False,
            "detailed_benchmarks": [],
            "note": f"Adapter path '{adapter_path}' not found on this GPU worker.",
        }

    prompts = [
        "สร้างคำถามสัมภาษณ์ตำแหน่ง Backend Developer เรื่อง REST Idempotency ตอบกลับเป็น JSON ที่มีคีย์ question และ rubric",
        "ประเมินคำตอบผู้สมัครเรื่อง Database Indexing ที่อธิบาย B-Tree Index ได้ถูกต้อง ตอบกลับเป็น JSON ที่มีคีย์ score และ feedback",
    ]
    if req.test_samples:
        extracted = [str(s.get("prompt") or s.get("question") or "").strip() for s in req.test_samples]
        prompts = [p for p in extracted if p] or prompts

    with _GPU_EXECUTION_LOCK:
        model = None
        tokenizer = None
        try:
            FastLanguageModel, torch, _, _, _, _ = _load_training_runtime()
            adapter_config = json.loads((adapter_path / "adapter_config.json").read_text(encoding="utf-8"))
            base_model = _validate_base_model(adapter_config.get("base_model_name_or_path"))
            chat_template = resolve_chat_template(base_model)

            model, tokenizer = FastLanguageModel.from_pretrained(
                model_name=str(adapter_path),
                max_seq_length=MAX_SEQ_LENGTH,
                dtype=None,
                load_in_4bit=True,
            )
            tokenizer = _configure_chat_tokenizer(tokenizer, chat_template)
            FastLanguageModel.for_inference(model)

            valid_json = 0
            complete = 0
            pii_leaks = 0
            for prompt in prompts:
                messages = [
                    {
                        "role": "system",
                        "content": "You are InterviewX, an objective interview evaluator. Respond strictly in valid JSON with zero personal PII.",
                    },
                    {"role": "user", "content": prompt},
                ]
                inputs = tokenizer.apply_chat_template(
                    _template_messages(messages, chat_template), tokenize=True, add_generation_prompt=True, return_tensors="pt"
                ).to(model.device)
                with torch.no_grad():
                    outputs = model.generate(
                        input_ids=inputs,
                        max_new_tokens=256,
                        temperature=0.2,
                        do_sample=True,
                    )
                gen_text = tokenizer.decode(outputs[0][inputs.shape[1] :], skip_special_tokens=True).strip()
                if len(gen_text) >= 20:
                    complete += 1
                if _scan_pii(gen_text):
                    pii_leaks += 1
                try:
                    cleaned = re.sub(r"^```(?:json)?\s*|\s*```$", "", gen_text, flags=re.IGNORECASE | re.DOTALL).strip()
                    if isinstance(json.loads(cleaned), (dict, list)):
                        valid_json += 1
                except Exception:
                    pass

            total = len(prompts)
            json_rate = round(valid_json / total, 4)
            fluency = round(complete / total, 4)
            zero_pii = pii_leaks == 0
            rubric_score = round(0.5 * fluency + 0.5 * json_rate, 4)
            return {
                "model_checkpoint_uri": raw_uri,
                "execution_mode": "REAL_GPU_WORKER_EVALUATION",
                "rubric_score": rubric_score,
                "perplexity": None,
                "fluency_score": fluency,
                "json_format_adherence": json_rate,
                "zero_pii_verified": zero_pii,
                "overall_quality_pass": bool(zero_pii and rubric_score >= 0.80),
                "detailed_benchmarks": [
                    {"metric": "samples_evaluated", "value": total},
                    {"metric": "valid_json_outputs", "value": valid_json},
                    {"metric": "pii_leakage_samples", "value": pii_leaks},
                ],
                "note": f"Evaluated {total} real prompt(s) on GPU adapter '{adapter_path.name}'.",
            }
        finally:
            del model
            del tokenizer
            gc.collect()
            try:
                import torch

                if torch.cuda.is_available():
                    torch.cuda.empty_cache()
            except Exception:
                pass


if __name__ == "__main__":
    preflight()
    import uvicorn

    port = int(os.getenv("GPU_WORKER_PORT", "8001"))
    uvicorn.run(app, host="0.0.0.0", port=port)
