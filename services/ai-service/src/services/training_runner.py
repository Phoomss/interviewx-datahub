import json
import logging
import re
import urllib.request
import urllib.error
import uuid
from typing import Dict, Any, List, Tuple
from minio import Minio

from src.config import settings
from src.schemas.training import (
    RunFinetuningRequest,
    RunFinetuningResponse,
    EvaluateModelRequest,
    EvaluateModelResponse,
)

logger = logging.getLogger("TrainingRunner")

EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
PHONE_RE = re.compile(r"(\+66|0)[0-9]{1,2}[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}")
THAI_ID_RE = re.compile(r"\b\d{1}[-\s]?\d{4}[-\s]?\d{5}[-\s]?\d{2}[-\s]?\d{1}\b")


class TrainingRunnerService:
    @staticmethod
    def scan_text_for_pii(text: str) -> List[str]:
        """Scan text for unredacted email, phone number, or Thai National ID patterns."""
        if not text:
            return []
        hits: List[str] = []
        if EMAIL_RE.search(text):
            hits.append("EMAIL")
        if PHONE_RE.search(text):
            hits.append("PHONE_NUMBER")
        if THAI_ID_RE.search(text):
            hits.append("THAI_NATIONAL_ID")
        return hits

    @classmethod
    def validate_dataset_jsonl(cls, raw_bytes: bytes) -> Dict[str, Any]:
        """Validate dataset file structure (JSON or JSONL) and enforce Zero-PII gate on every record."""
        if not raw_bytes or not raw_bytes.strip():
            raise ValueError("Dataset file is empty (0 bytes).")

        decoded = raw_bytes.decode("utf-8").strip()
        records: List[Dict[str, Any]] = []

        if decoded.startswith("["):
            parsed = json.loads(decoded)
            if not isinstance(parsed, list):
                raise ValueError("JSON dataset root must be an array of records.")
            records = parsed
        else:
            for line_num, line in enumerate(decoded.splitlines(), start=1):
                stripped = line.strip()
                if not stripped:
                    continue
                try:
                    obj = json.loads(stripped)
                except json.JSONDecodeError as exc:
                    raise ValueError(f"Invalid JSON on line {line_num}: {exc}") from exc
                if not isinstance(obj, dict):
                    raise ValueError(f"Line {line_num} must be a JSON object.")
                records.append(obj)

        if len(records) == 0:
            raise ValueError("Dataset contains 0 records.")

        pii_violations: List[Dict[str, Any]] = []
        detected_format = "GENERIC_JSON"

        for idx, rec in enumerate(records):
            serialized = json.dumps(rec, ensure_ascii=False)
            hits = cls.scan_text_for_pii(serialized)
            if hits:
                pii_violations.append({"record_index": idx, "pii_types": hits})

            if idx == 0:
                if "messages" in rec and isinstance(rec["messages"], list):
                    detected_format = "CHATML"
                elif "instruction" in rec and "output" in rec:
                    detected_format = "ALPACA"
                elif "conversations" in rec and isinstance(rec["conversations"], list):
                    detected_format = "SHAREGPT"
                elif "text" in rec:
                    detected_format = "EMBEDDING"

        if pii_violations:
            raise ValueError(
                f"Zero-PII pre-training gate blocked dataset: detected unredacted PII in {len(pii_violations)} record(s) "
                f"(first violation: {pii_violations[0]})."
            )

        return {
            "record_count": len(records),
            "detected_format": detected_format,
            "zero_pii_verified": True,
        }

    @classmethod
    def _download_dataset_from_minio(cls, storage_path: str) -> bytes:
        clean_path = storage_path.strip()
        if clean_path.startswith("minio://"):
            clean_path = clean_path[len("minio://") :]
        elif clean_path.startswith("s3://"):
            clean_path = clean_path[len("s3://") :]

        parts = clean_path.split("/", 1)
        if len(parts) == 2 and parts[0] in ("dataset-exports", "raw-documents", "model-checkpoints"):
            bucket, key = parts[0], parts[1]
        else:
            bucket, key = "dataset-exports", clean_path

        client = Minio(
            settings.minio_endpoint,
            access_key=settings.minio_root_user,
            secret_key=settings.minio_root_password,
            secure=settings.minio_use_ssl,
        )
        resp = None
        try:
            resp = client.get_object(bucket, key)
            return resp.read()
        finally:
            if resp:
                try:
                    resp.close()
                    resp.release_conn()
                except Exception:
                    pass

    @classmethod
    def _submit_to_gpu_worker(
        cls, req: RunFinetuningRequest, peft_cfg: Dict[str, Any], dataset_stats: Dict[str, Any]
    ) -> RunFinetuningResponse:
        worker_url = settings.gpu_training_worker_url.rstrip("/")
        payload = {
            "job_id": req.job_id,
            "base_model": req.base_model,
            "method": req.method,
            "dataset_storage_path": req.dataset_storage_path,
            "dataset_manifest_url": req.dataset_manifest_url,
            "peft_config": peft_cfg,
            "dataset_stats": dataset_stats,
        }
        http_req = urllib.request.Request(
            f"{worker_url}/v1/train",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "x-internal-service-key": settings.internal_service_key,
            },
            method="POST",
        )
        with urllib.request.urlopen(http_req, timeout=60) as resp:
            body = json.loads(resp.read().decode("utf-8"))
            return RunFinetuningResponse(
                job_id=req.job_id,
                status=body.get("status", "COMPLETED"),
                execution_mode="REAL_TRAINING",
                base_model=req.base_model,
                method=req.method,
                checkpoint_uri=body.get("checkpoint_uri"),
                training_steps=body.get("training_steps", []),
                final_metrics={
                    **body.get("final_metrics", {}),
                    "execution_mode": "REAL_TRAINING",
                    "dataset_validation": dataset_stats,
                    "trained": True,
                },
                peft_config_generated=peft_cfg,
                note=body.get("note", "Executed on configured GPU training worker."),
            )

    @classmethod
    def _submit_to_openai_finetuning(
        cls,
        req: RunFinetuningRequest,
        raw_bytes: bytes,
        peft_cfg: Dict[str, Any],
        dataset_stats: Dict[str, Any],
    ) -> RunFinetuningResponse:
        boundary = f"----InterviewXBoundary{uuid.uuid4().hex}"
        multipart_body = (
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="purpose"\r\n\r\n'
            f"fine-tune\r\n"
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="file"; filename="{req.job_id}.jsonl"\r\n'
            f"Content-Type: application/jsonl\r\n\r\n"
        ).encode("utf-8") + raw_bytes + f"\r\n--{boundary}--\r\n".encode("utf-8")

        upload_req = urllib.request.Request(
            "https://api.openai.com/v1/files",
            data=multipart_body,
            headers={
                "Authorization": f"Bearer {settings.openai_api_key}",
                "Content-Type": f"multipart/form-data; boundary={boundary}",
            },
            method="POST",
        )
        with urllib.request.urlopen(upload_req, timeout=60) as upload_resp:
            file_info = json.loads(upload_resp.read().decode("utf-8"))
            training_file_id = file_info["id"]

        ft_payload = {
            "training_file": training_file_id,
            "model": req.base_model,
            "hyperparameters": {
                "n_epochs": req.hyperparameters.epochs,
            },
        }
        ft_req = urllib.request.Request(
            "https://api.openai.com/v1/fine_tuning/jobs",
            data=json.dumps(ft_payload).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {settings.openai_api_key}",
                "Content-Type": "application/json",
            },
            method="POST",
        )
        with urllib.request.urlopen(ft_req, timeout=60) as ft_resp:
            ft_job = json.loads(ft_resp.read().decode("utf-8"))
            fine_tuned_model = ft_job.get("fine_tuned_model")
            return RunFinetuningResponse(
                job_id=req.job_id,
                status=ft_job.get("status", "RUNNING").upper(),
                execution_mode="REAL_TRAINING",
                base_model=req.base_model,
                method=req.method,
                checkpoint_uri=fine_tuned_model,  # None until OpenAI finishes training
                training_steps=[],
                final_metrics={
                    "execution_mode": "REAL_TRAINING",
                    "provider": "openai",
                    "provider_job_id": ft_job.get("id"),
                    "training_file_id": training_file_id,
                    "dataset_validation": dataset_stats,
                    "trained": bool(fine_tuned_model),
                },
                peft_config_generated=peft_cfg,
                note=f"Submitted real OpenAI fine-tuning job {ft_job.get('id')}.",
            )

    @classmethod
    def generate_peft_config(cls, req: RunFinetuningRequest) -> Dict[str, Any]:
        """Generates standard Hugging Face PEFT / LoRA configuration."""
        hp = req.hyperparameters
        return {
            "peft_type": "LORA",
            "task_type": "CAUSAL_LM",
            "r": hp.lora_r,
            "lora_alpha": hp.lora_alpha,
            "lora_dropout": hp.lora_dropout,
            "target_modules": hp.target_modules,
            "bias": "none",
            "quantization": hp.quantization,
            "base_model_name_or_path": req.base_model,
            "training_args": {
                "learning_rate": hp.learning_rate,
                "per_device_train_batch_size": hp.batch_size,
                "num_train_epochs": hp.epochs,
                "warmup_ratio": hp.warmup_ratio,
                "weight_decay": hp.weight_decay,
                "fp16": hp.quantization != "none",
                "bf16": False,
                "logging_steps": 10,
                "evaluation_strategy": "epoch",
                "save_strategy": "epoch",
            },
        }

    @classmethod
    def execute_finetuning(cls, req: RunFinetuningRequest) -> RunFinetuningResponse:
        """
        Explicitly separates DRY_RUN vs REAL_TRAINING:
        - DRY_RUN: validates hyperparameters and returns PEFT config with checkpoint_uri=None (never fake weights or metrics).
        - REAL_TRAINING: downloads real dataset from MinIO, enforces schema & Zero-PII scan, and delegates to
          GPU_TRAINING_WORKER_URL or OpenAI Fine-Tuning API; fails honestly (RuntimeError -> HTTP 503) if neither exists.
        """
        peft_cfg = cls.generate_peft_config(req)

        if req.execution_mode == "DRY_RUN":
            logger.info(
                f"Executing DRY_RUN Fine-Tuning Config Validation for job {req.job_id} on {req.base_model} ({req.method})"
            )
            return RunFinetuningResponse(
                job_id=req.job_id,
                status="DRY_RUN_CONFIG_READY",
                execution_mode="DRY_RUN",
                base_model=req.base_model,
                method=req.method,
                checkpoint_uri=None,
                training_steps=[],
                final_metrics={
                    "execution_mode": "DRY_RUN",
                    "trained": False,
                    "epochs_configured": req.hyperparameters.epochs,
                    "dataset_manifest_url": req.dataset_manifest_url,
                },
                peft_config_generated=peft_cfg,
                note="DRY_RUN: validated PEFT/LoRA configuration only. No checkpoint created and no metrics fabricated.",
            )

        # REAL_TRAINING mode
        target_path = req.dataset_storage_path or req.dataset_manifest_url
        if not target_path:
            raise ValueError("REAL_TRAINING requires a dataset_storage_path pointing to an exported dataset.")

        raw_bytes = cls._download_dataset_from_minio(target_path)
        dataset_stats = cls.validate_dataset_jsonl(raw_bytes)

        if settings.gpu_training_worker_url.strip():
            return cls._submit_to_gpu_worker(req, peft_cfg, dataset_stats)

        if settings.openai_api_key.strip() and req.base_model.startswith("gpt-"):
            return cls._submit_to_openai_finetuning(req, raw_bytes, peft_cfg, dataset_stats)

        raise RuntimeError(
            "REAL_TRAINING blocked: No GPU training worker (GPU_TRAINING_WORKER_URL) or supported OpenAI "
            "fine-tuning provider (OPENAI_API_KEY + gpt-* base_model) is configured in this environment."
        )

    @classmethod
    def evaluate_checkpoint(cls, req: EvaluateModelRequest) -> EvaluateModelResponse:
        """
        Real Output Evaluator / Fail-Closed Harness:
        - Rejects empty or pending:// / simulated:// checkpoint URIs.
        - If real `generated_outputs` are provided, computes real JSON adherence, completeness, and Zero-PII verification.
        - If `GPU_TRAINING_WORKER_URL` is configured, delegates benchmark execution to the worker.
        - Otherwise returns fail-closed NOT_EVALUATED (rubric_score=None, zero_pii_verified=False).
        """
        uri = (req.model_checkpoint_uri or "").strip()
        if not uri or uri.startswith("pending://") or uri.startswith("simulated://"):
            return EvaluateModelResponse(
                model_checkpoint_uri=uri,
                execution_mode="REJECTED_INVALID_CHECKPOINT",
                rubric_score=None,
                perplexity=None,
                fluency_score=None,
                json_format_adherence=None,
                zero_pii_verified=False,
                overall_quality_pass=False,
                detailed_benchmarks=[],
                note="Checkpoint URI is missing or a placeholder (pending:// / simulated://). Evaluation blocked.",
            )

        if req.generated_outputs and len(req.generated_outputs) > 0:
            total = len(req.generated_outputs)
            valid_json_count = 0
            non_empty_structured = 0
            pii_hits_total: List[Tuple[int, List[str]]] = []

            for idx, out in enumerate(req.generated_outputs):
                text = str(out or "").strip()
                hits = cls.scan_text_for_pii(text)
                if hits:
                    pii_hits_total.append((idx, hits))
                if len(text) >= 20:
                    non_empty_structured += 1
                try:
                    parsed = json.loads(text)
                    if isinstance(parsed, (dict, list)):
                        valid_json_count += 1
                except Exception:
                    pass

            json_adherence = round(valid_json_count / total, 4)
            fluency_score = round(non_empty_structured / total, 4)
            zero_pii = len(pii_hits_total) == 0
            rubric_score = round((0.5 * fluency_score) + (0.5 * json_adherence), 4)
            overall_pass = zero_pii and rubric_score >= 0.80

            return EvaluateModelResponse(
                model_checkpoint_uri=uri,
                execution_mode="REAL_OUTPUT_EVALUATION",
                rubric_score=rubric_score,
                perplexity=None,
                fluency_score=fluency_score,
                json_format_adherence=json_adherence,
                zero_pii_verified=zero_pii,
                overall_quality_pass=overall_pass,
                detailed_benchmarks=[
                    {"metric": "sample_count", "value": total},
                    {"metric": "valid_json_outputs", "value": valid_json_count},
                    {"metric": "pii_leakage_samples", "value": len(pii_hits_total)},
                ],
                note=(
                    "Evaluated against supplied model outputs."
                    if zero_pii
                    else f"Zero-PII gate FAILED: detected PII in {len(pii_hits_total)} output sample(s)."
                ),
            )

        if settings.gpu_training_worker_url.strip():
            worker_url = settings.gpu_training_worker_url.rstrip("/")
            eval_req = urllib.request.Request(
                f"{worker_url}/v1/evaluate",
                data=json.dumps(req.model_dump()).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "x-internal-service-key": settings.internal_service_key,
                },
                method="POST",
            )
            with urllib.request.urlopen(eval_req, timeout=60) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return EvaluateModelResponse(**data)

        logger.warning(
            f"Evaluation requested for '{uri}' without GPU evaluator or generated_outputs. Returning fail-closed NOT_EVALUATED."
        )
        return EvaluateModelResponse(
            model_checkpoint_uri=uri,
            execution_mode="NOT_EVALUATED",
            rubric_score=None,
            perplexity=None,
            fluency_score=None,
            json_format_adherence=None,
            zero_pii_verified=False,
            overall_quality_pass=False,
            detailed_benchmarks=[],
            note=(
                "No live GPU inference evaluator connected and no generated_outputs supplied. "
                "Metrics remain null and zero_pii_verified=False (fail-closed)."
            ),
        )
