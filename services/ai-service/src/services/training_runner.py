import json
import hashlib
import logging
import re
import time
import urllib.request
import urllib.error
import uuid
from typing import Dict, Any, List, Tuple
from minio import Minio

from src.config import settings
from src.services.embedding_provider import scrub_pii_before_external_embedding
from src.schemas.base_models import SUPPORTED_GPU_MODEL_IDS, validate_base_model, CLOUD_MODEL_VERIFICATION
from src.schemas.training import (
    RunFinetuningRequest,
    RunFinetuningResponse,
    EvaluateModelRequest,
    EvaluateModelResponse,
    SyncTrainingJobRequest,
    SyncTrainingJobResponse,
    TrainingProvidersStatusResponse,
    CompareModelsRequest,
    CompareModelsResponse,
    RunModelBenchmarkRequest,
    RunModelBenchmarkResponse,
    BenchmarkSampleResult,
    GPUGenerationResponse,
)

logger = logging.getLogger("TrainingRunner")

EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
PHONE_RE = re.compile(r"(\+66|0)[0-9]{1,2}[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}")
THAI_ID_RE = re.compile(r"\b\d{1}[-\s]?\d{4}[-\s]?\d{5}[-\s]?\d{2}[-\s]?\d{1}\b")


class TrainingRunnerService:
    @staticmethod
    def _gpu_worker_token() -> str:
        token = settings.gpu_training_worker_token.strip()
        if not token or token == settings.internal_service_key:
            raise RuntimeError("Configure a dedicated GPU_TRAINING_WORKER_TOKEN distinct from INTERNAL_SERVICE_KEY")
        return token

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
        cls,
        req: RunFinetuningRequest,
        raw_bytes: bytes,
        peft_cfg: Dict[str, Any],
        dataset_stats: Dict[str, Any],
        eval_records: List[Dict[str, Any]] | None = None,
    ) -> RunFinetuningResponse:
        worker_url = settings.gpu_training_worker_url.rstrip("/")
        records = cls._parse_dataset_records(raw_bytes)
        normalized_chatml: List[Dict[str, Any]] = []
        for rec in records:
            msgs = cls._record_to_chat_messages(rec)
            if any(m["role"] == "assistant" and m["content"] for m in msgs):
                normalized_chatml.append({"messages": msgs})

        if not normalized_chatml:
            raise ValueError("Dataset contains 0 valid assistant training examples after normalization.")

        dataset_jsonl = "\n".join(
            json.dumps(item, ensure_ascii=False) for item in normalized_chatml
        )

        payload = {
            "job_id": req.job_id,
            "base_model": req.base_model,
            "model_revision": req.model_revision,
            "tokenizer_revision": req.tokenizer_revision,
            "eval_records": [{"messages": cls._record_to_chat_messages(rec)} for rec in (eval_records or [])],
            "dataset_identity": {k: dataset_stats[k] for k in ("dataset_id", "dataset_version", "manifest_sha256", "train_split_sha256", "val_split_sha256", "split_warning") if k in dataset_stats},
            "method": req.method,
            "dataset_storage_path": req.dataset_storage_path,
            "dataset_manifest_url": req.dataset_manifest_url,
            "dataset_records": normalized_chatml,
            "dataset_jsonl": dataset_jsonl,
            "peft_config": peft_cfg,
            "dataset_stats": dataset_stats,
            "experiment_metadata": req.experiment_metadata,
        }
        http_req = urllib.request.Request(
            f"{worker_url}/v1/train",
            data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "x-internal-service-key": cls._gpu_worker_token(),
                "ngrok-skip-browser-warning": "true",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(http_req, timeout=60) as resp:
                body = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            raise RuntimeError(
                f"GPU training worker rejected job ({cls._extract_http_error_detail(exc)})"
            ) from exc
        except urllib.error.URLError as exc:
            raise RuntimeError(
                f"Unable to reach GPU training worker at '{worker_url}': {exc.reason}"
            ) from exc

        worker_status = str(body.get("status", "RUNNING")).upper()
        provider_job_id = str(body.get("provider_job_id") or req.job_id)
        checkpoint_uri = body.get("checkpoint_uri")
        is_completed = worker_status == "COMPLETED" and bool(checkpoint_uri)

        return RunFinetuningResponse(
            job_id=req.job_id,
            status=worker_status,
            execution_mode="REAL_TRAINING",
            base_model=req.base_model,
            method=req.method,
            checkpoint_uri=checkpoint_uri,
            training_steps=body.get("training_steps", []),
            final_metrics={
                **body.get("final_metrics", {}),
                "provider": "gpu",
                "provider_job_id": provider_job_id,
                "provider_status": worker_status,
                "execution_mode": "REAL_TRAINING",
                "dataset_validation": dataset_stats,
                "split_warning": dataset_stats.get("split_warning"),
                "examples_submitted": len(normalized_chatml),
                "trained": is_completed,
            },
            peft_config_generated=peft_cfg,
            note=body.get("note", f"Submitted to GPU training worker ({worker_url})."),
        )

    @classmethod
    def _parse_dataset_records(cls, raw_bytes: bytes) -> List[Dict[str, Any]]:
        """Parse JSON array or JSONL bytes into a list of dict records."""
        if not raw_bytes or not raw_bytes.strip():
            raise ValueError("Dataset file is empty (0 bytes).")
        decoded = raw_bytes.decode("utf-8").strip()
        records: List[Dict[str, Any]] = []
        if decoded.startswith("["):
            parsed = json.loads(decoded)
            if not isinstance(parsed, list):
                raise ValueError("JSON dataset root must be an array of records.")
            records = [r for r in parsed if isinstance(r, dict)]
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
        return records

    @classmethod
    def _record_to_chat_messages(cls, rec: Dict[str, Any]) -> List[Dict[str, str]]:
        """Normalize CHATML, ALPACA, SHAREGPT, or structured DataHub records into OpenAI ChatML messages."""
        if isinstance(rec.get("messages"), list) and len(rec["messages"]) >= 2:
            cleaned = []
            for m in rec["messages"]:
                if isinstance(m, dict) and m.get("role") in ("system", "user", "assistant"):
                    cleaned.append({"role": m["role"], "content": str(m.get("content", "")).strip()})
            if any(m["role"] == "assistant" and m["content"] for m in cleaned):
                return cleaned

        if "instruction" in rec and "output" in rec:
            user_text = str(rec.get("instruction", "")).strip()
            inp = str(rec.get("input", "")).strip()
            if inp:
                user_text = f"{user_text}\n\nContext:\n{inp}"
            return [
                {"role": "system", "content": "You are InterviewX, an expert job interview evaluator and coach."},
                {"role": "user", "content": user_text or "Provide an interview response."},
                {"role": "assistant", "content": str(rec.get("output", "")).strip()},
            ]

        if isinstance(rec.get("conversations"), list) and len(rec["conversations"]) >= 2:
            msgs = [{"role": "system", "content": "You are InterviewX, an expert job interview evaluator and coach."}]
            for turn in rec["conversations"]:
                if not isinstance(turn, dict):
                    continue
                sender = str(turn.get("from", "")).lower()
                val = str(turn.get("value", "")).strip()
                if not val:
                    continue
                role = "user" if sender in ("human", "user") else "assistant"
                msgs.append({"role": role, "content": val})
            if any(m["role"] == "assistant" for m in msgs):
                return msgs

        # Structured DataHub JSON record fallback
        payload = rec.get("content") if isinstance(rec.get("content"), dict) else rec
        dataset_type = str(rec.get("datasetType") or rec.get("dataset_type") or "interview_record")
        role_name = str(
            payload.get("profession_name")
            or payload.get("role")
            or rec.get("profession")
            or "Software Developer"
        )
        question_prompt = (
            payload.get("question_text")
            or payload.get("question")
            or payload.get("scenario_title")
            or f"Generate a structured {dataset_type} interview dataset artifact for {role_name}."
        )
        answer_out = (
            payload.get("answer_text")
            or payload.get("reference_answer")
            or json.dumps(payload, ensure_ascii=False)
        )
        return [
            {"role": "system", "content": "You are InterviewX, a specialized job interview dataset and assessment assistant."},
            {"role": "user", "content": str(question_prompt).strip()},
            {"role": "assistant", "content": str(answer_out).strip()},
        ]

    @classmethod
    def _build_openai_chat_jsonl(cls, raw_bytes: bytes) -> Tuple[bytes, int]:
        """Convert dataset bytes into OpenAI-compliant ChatML JSONL (requires >= 10 examples)."""
        records = cls._parse_dataset_records(raw_bytes)
        lines: List[str] = []
        for rec in records:
            msgs = cls._record_to_chat_messages(rec)
            if any(m["role"] == "assistant" and m["content"] for m in msgs):
                lines.append(json.dumps({"messages": msgs}, ensure_ascii=False))
        if len(lines) < 10:
            raise ValueError(
                f"OpenAI Fine-Tuning requires at least 10 valid training examples, but dataset contains {len(lines)}."
            )
        return ("\n".join(lines) + "\n").encode("utf-8"), len(lines)

    @classmethod
    def _build_gemini_tuning_examples(cls, raw_bytes: bytes) -> List[Dict[str, str]]:
        """Convert dataset bytes into Google Gemini tuning examples [{textInput, output}] (requires >= 10 examples)."""
        records = cls._parse_dataset_records(raw_bytes)
        examples: List[Dict[str, str]] = []
        for rec in records:
            msgs = cls._record_to_chat_messages(rec)
            system_parts = [m["content"] for m in msgs if m["role"] == "system" and m["content"]]
            user_parts = [m["content"] for m in msgs if m["role"] == "user" and m["content"]]
            assistant_parts = [m["content"] for m in msgs if m["role"] == "assistant" and m["content"]]
            if not user_parts or not assistant_parts:
                continue
            prefix = f"{system_parts[0]}\n\n" if system_parts else ""
            text_input = f"{prefix}{user_parts[-1]}"[:40000]
            output_text = assistant_parts[-1][:5000]
            examples.append({"text_input": text_input, "output": output_text})
        if len(examples) < 10:
            raise ValueError(
                f"Gemini Fine-Tuning requires at least 10 valid training examples, but dataset contains {len(examples)}."
            )
        return examples

    @staticmethod
    def _extract_http_error_detail(exc: urllib.error.HTTPError) -> str:
        # Upstream bodies/reasons can echo credentials or candidate content.
        return f"HTTP {exc.code}"

    @classmethod
    def _submit_to_openai_finetuning(
        cls,
        req: RunFinetuningRequest,
        raw_bytes: bytes,
        peft_cfg: Dict[str, Any],
        dataset_stats: Dict[str, Any],
    ) -> RunFinetuningResponse:
        jsonl_bytes, converted_count = cls._build_openai_chat_jsonl(raw_bytes)
        boundary = f"----InterviewXBoundary{uuid.uuid4().hex}"
        multipart_body = (
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="purpose"\r\n\r\n'
            f"fine-tune\r\n"
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="file"; filename="{req.job_id}.jsonl"\r\n'
            f"Content-Type: application/jsonl\r\n\r\n"
        ).encode("utf-8") + jsonl_bytes + f"\r\n--{boundary}--\r\n".encode("utf-8")

        upload_req = urllib.request.Request(
            "https://api.openai.com/v1/files",
            data=multipart_body,
            headers={
                "Authorization": f"Bearer {settings.openai_api_key}",
                "Content-Type": f"multipart/form-data; boundary={boundary}",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(upload_req, timeout=60) as upload_resp:
                file_info = json.loads(upload_resp.read().decode("utf-8"))
                training_file_id = file_info["id"]
        except urllib.error.HTTPError as exc:
            raise RuntimeError(f"OpenAI file upload failed ({cls._extract_http_error_detail(exc)})") from exc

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
        try:
            with urllib.request.urlopen(ft_req, timeout=60) as ft_resp:
                ft_job = json.loads(ft_resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            raise RuntimeError(f"OpenAI fine-tuning job creation failed ({cls._extract_http_error_detail(exc)})") from exc

        fine_tuned_model = ft_job.get("fine_tuned_model")
        return RunFinetuningResponse(
            job_id=req.job_id,
            status=str(ft_job.get("status", "RUNNING")).upper(),
            execution_mode="REAL_TRAINING",
            base_model=req.base_model,
            method=req.method,
            checkpoint_uri=fine_tuned_model,  # None until OpenAI finishes training
            training_steps=[],
            final_metrics={
                "execution_mode": "REAL_TRAINING",
                "provider": "openai",
                "provider_job_id": ft_job.get("id"),
                "provider_status": ft_job.get("status", "validating_files"),
                "training_file_id": training_file_id,
                "converted_examples": converted_count,
                "dataset_validation": dataset_stats,
                "trained": bool(fine_tuned_model),
            },
            peft_config_generated=peft_cfg,
            note=f"Submitted real OpenAI fine-tuning job {ft_job.get('id')}. Click 'Sync Status' to poll completion.",
        )

    @classmethod
    def _submit_to_gemini_finetuning(
        cls,
        req: RunFinetuningRequest,
        raw_bytes: bytes,
        peft_cfg: Dict[str, Any],
        dataset_stats: Dict[str, Any],
    ) -> RunFinetuningResponse:
        examples = cls._build_gemini_tuning_examples(raw_bytes)
        normalized_base = (
            req.base_model if req.base_model.startswith("models/") else f"models/{req.base_model}"
        )
        safe_display = re.sub(r"[^a-zA-Z0-9 _-]", "-", f"InterviewX-{req.job_id[:8]}")[:40]
        payload = {
            "display_name": safe_display,
            "base_model": normalized_base,
            "tuning_task": {
                "hyperparameters": {
                    "epoch_count": min(max(req.hyperparameters.epochs, 1), 20),
                    "batch_size": min(max(req.hyperparameters.batch_size, 1), 16),
                    "learning_rate": req.hyperparameters.learning_rate,
                },
                "training_data": {
                    "examples": {
                        "examples": examples,
                    }
                },
            },
        }
        url = f"https://generativelanguage.googleapis.com/v1beta/tunedModels"
        gemini_req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json", "x-goog-api-key": settings.gemini_api_key},
            method="POST",
        )
        try:
            with urllib.request.urlopen(gemini_req, timeout=60) as resp:
                lro = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            raise RuntimeError(f"Gemini fine-tuning job creation failed ({cls._extract_http_error_detail(exc)})") from exc

        operation_name = lro.get("name") or ""
        tuned_model_name = (
            (lro.get("metadata") or {}).get("tunedModel")
            or (lro.get("response") or {}).get("name")
            or None
        )
        is_done = bool(lro.get("done"))
        return RunFinetuningResponse(
            job_id=req.job_id,
            status="COMPLETED" if (is_done and tuned_model_name) else "RUNNING",
            execution_mode="REAL_TRAINING",
            base_model=normalized_base,
            method=req.method,
            checkpoint_uri=tuned_model_name if is_done else None,
            training_steps=[],
            final_metrics={
                "execution_mode": "REAL_TRAINING",
                "provider": "gemini",
                "provider_job_id": operation_name or tuned_model_name or req.job_id,
                "operation_name": operation_name,
                "tuned_model_name": tuned_model_name,
                "provider_status": "ACTIVE" if is_done else "CREATING",
                "converted_examples": len(examples),
                "dataset_validation": dataset_stats,
                "trained": is_done and bool(tuned_model_name),
            },
            peft_config_generated=peft_cfg,
            note=f"Submitted real Google Gemini fine-tuning operation {operation_name or tuned_model_name}. Click 'Sync Status' to poll completion.",
        )

    @classmethod
    def sync_provider_job_status(cls, req: SyncTrainingJobRequest) -> SyncTrainingJobResponse:
        """Poll real cloud fine-tuning status from OpenAI or Google Gemini (never fabricates completion)."""
        if req.provider == "openai":
            if not settings.openai_api_key.strip():
                raise RuntimeError("OPENAI_API_KEY is not configured in this environment.")
            url = f"https://api.openai.com/v1/fine_tuning/jobs/{req.provider_job_id}"
            oai_req = urllib.request.Request(
                url,
                headers={"Authorization": f"Bearer {settings.openai_api_key}"},
                method="GET",
            )
            try:
                with urllib.request.urlopen(oai_req, timeout=30) as resp:
                    job_data = json.loads(resp.read().decode("utf-8"))
            except urllib.error.HTTPError as exc:
                raise RuntimeError(f"OpenAI status sync failed ({cls._extract_http_error_detail(exc)})") from exc

            raw_status = str(job_data.get("status", "running")).lower()
            if raw_status == "succeeded":
                norm_status = "COMPLETED"
            elif raw_status in ("failed", "cancelled"):
                norm_status = "FAILED"
            elif raw_status in ("validating_files", "queued"):
                norm_status = "QUEUED"
            else:
                norm_status = "RUNNING"

            err_obj = job_data.get("error") or {}
            err_msg = err_obj.get("message") if isinstance(err_obj, dict) else None
            return SyncTrainingJobResponse(
                job_id=req.job_id,
                provider="openai",
                provider_job_id=req.provider_job_id,
                provider_status=raw_status.upper(),
                normalized_status=norm_status,
                checkpoint_uri=job_data.get("fine_tuned_model"),
                trained_tokens=job_data.get("trained_tokens"),
                progress_percent=100.0 if norm_status == "COMPLETED" else None,
                error_message=err_msg,
                raw_metadata={
                    "finished_at": job_data.get("finished_at"),
                    "result_files": job_data.get("result_files", []),
                    "model": job_data.get("model"),
                },
            )

        if req.provider == "gemini":
            if not settings.gemini_api_key.strip():
                raise RuntimeError("GEMINI_API_KEY is not configured in this environment.")
            resource_path = (req.operation_name or req.provider_job_id).lstrip("/")
            url = f"https://generativelanguage.googleapis.com/v1beta/{resource_path}"
            gem_req = urllib.request.Request(url, headers={"x-goog-api-key": settings.gemini_api_key}, method="GET")
            try:
                with urllib.request.urlopen(gem_req, timeout=30) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
            except urllib.error.HTTPError as exc:
                raise RuntimeError(f"Gemini status sync failed ({cls._extract_http_error_detail(exc)})") from exc

            # Handle both Long-Running Operation (operations/*) and direct TunedModel resource (tunedModels/*)
            if "done" in data:
                metadata = data.get("metadata") or {}
                completed_pct = metadata.get("completedPercent")
                if data.get("error"):
                    err_msg = (data.get("error") or {}).get("message") or str(data.get("error"))
                    return SyncTrainingJobResponse(
                        job_id=req.job_id,
                        provider="gemini",
                        provider_job_id=req.provider_job_id,
                        provider_status="FAILED",
                        normalized_status="FAILED",
                        checkpoint_uri=None,
                        progress_percent=float(completed_pct) if completed_pct is not None else None,
                        error_message=err_msg,
                        raw_metadata={"metadata": metadata},
                    )
                if data.get("done") is True:
                    tuned_name = (data.get("response") or {}).get("name") or metadata.get("tunedModel")
                    return SyncTrainingJobResponse(
                        job_id=req.job_id,
                        provider="gemini",
                        provider_job_id=req.provider_job_id,
                        provider_status="ACTIVE",
                        normalized_status="COMPLETED",
                        checkpoint_uri=tuned_name,
                        progress_percent=100.0,
                        raw_metadata={"metadata": metadata},
                    )
                return SyncTrainingJobResponse(
                    job_id=req.job_id,
                    provider="gemini",
                    provider_job_id=req.provider_job_id,
                    provider_status="CREATING",
                    normalized_status="RUNNING",
                    checkpoint_uri=None,
                    progress_percent=float(completed_pct) if completed_pct is not None else None,
                    raw_metadata={"metadata": metadata},
                )

            # Direct TunedModel resource fallback
            state = str(data.get("state", "CREATING")).upper()
            norm_status = "COMPLETED" if state == "ACTIVE" else ("FAILED" if state == "FAILED" else "RUNNING")
            return SyncTrainingJobResponse(
                job_id=req.job_id,
                provider="gemini",
                provider_job_id=req.provider_job_id,
                provider_status=state,
                normalized_status=norm_status,
                checkpoint_uri=data.get("name") if norm_status == "COMPLETED" else None,
                progress_percent=100.0 if norm_status == "COMPLETED" else None,
                raw_metadata={"state": state},
            )

        if req.provider == "gpu":
            worker_url = settings.gpu_training_worker_url.strip().rstrip("/")
            if not worker_url:
                raise RuntimeError("GPU_TRAINING_WORKER_URL is not configured in this environment.")
            job_path = req.provider_job_id.strip().lstrip("/")
            gpu_req = urllib.request.Request(
                f"{worker_url}/v1/jobs/{job_path}",
                headers={
                    "x-internal-service-key": cls._gpu_worker_token(),
                    "ngrok-skip-browser-warning": "true",
                },
                method="GET",
            )
            try:
                with urllib.request.urlopen(gpu_req, timeout=30) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
            except urllib.error.HTTPError as exc:
                raise RuntimeError(
                    f"GPU worker status sync failed ({cls._extract_http_error_detail(exc)})"
                ) from exc
            except urllib.error.URLError as exc:
                raise RuntimeError(
                    f"Unable to reach GPU worker at '{worker_url}' for status sync: {exc.reason}"
                ) from exc

            raw_status = str(data.get("status", "RUNNING")).upper()
            if raw_status in ("COMPLETED", "SUCCEEDED"):
                norm_status = "COMPLETED"
            elif raw_status in ("FAILED", "CANCELLED", "ERROR"):
                norm_status = "FAILED"
            elif raw_status == "QUEUED":
                norm_status = "QUEUED"
            else:
                norm_status = "RUNNING"

            return SyncTrainingJobResponse(
                job_id=req.job_id,
                provider="gpu",
                provider_job_id=str(data.get("provider_job_id") or req.provider_job_id),
                provider_status=raw_status,
                normalized_status=norm_status,
                checkpoint_uri=data.get("checkpoint_uri"),
                trained_tokens=data.get("trained_tokens"),
                progress_percent=data.get("progress_percent"),
                error_message=data.get("error_message"),
                raw_metadata=data.get("raw_metadata") or {
                    "training_steps": data.get("training_steps", []),
                    "final_metrics": data.get("final_metrics", {}),
                    "ollama_model_name": data.get("ollama_model_name"),
                    "effective_config": data.get("final_metrics", {}).get("effective_config"),
                    "artifact_manifest": data.get("final_metrics", {}).get("artifact_manifest"),
                    "artifact_manifest_sha256": data.get("final_metrics", {}).get("artifact_manifest_sha256"),
                },
            )

        raise RuntimeError(f"Unsupported sync provider '{req.provider}'.")

    @classmethod
    def _detect_model_provider(cls, model_id: str) -> str:
        clean = (model_id or "").strip()
        if clean.startswith("ft:") or clean.startswith("gpt-"):
            return "openai"
        if clean.startswith("tunedModels/") or clean.startswith("models/gemini-") or clean.startswith("gemini-"):
            return "gemini"
        return "unsupported"

    @classmethod
    def _invoke_cloud_model(
        cls,
        model_id: str,
        prompt: str,
        system_prompt: str = "You are InterviewX, an expert job interview evaluator and coach.",
        temperature: float = 0.2,
    ) -> Tuple[str, int, str]:
        """Invoke a real OpenAI or Google Gemini model (base or fine-tuned) and return (output_text, latency_ms, provider)."""
        prompt, _ = scrub_pii_before_external_embedding(prompt)
        system_prompt, _ = scrub_pii_before_external_embedding(system_prompt)
        provider = cls._detect_model_provider(model_id)
        started = time.perf_counter()

        if provider == "openai":
            if not settings.openai_api_key.strip():
                raise RuntimeError("OPENAI_API_KEY is not configured in this environment.")
            payload = {
                "model": model_id,
                "temperature": temperature,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt},
                ],
                "max_tokens": 1500,
            }
            req = urllib.request.Request(
                "https://api.openai.com/v1/chat/completions",
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Authorization": f"Bearer {settings.openai_api_key}",
                    "Content-Type": "application/json",
                },
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=45) as resp:
                    body = json.loads(resp.read().decode("utf-8"))
            except urllib.error.HTTPError as exc:
                raise RuntimeError(f"OpenAI inference failed for '{model_id}' ({cls._extract_http_error_detail(exc)})") from exc
            text = (
                ((body.get("choices") or [{}])[0].get("message") or {}).get("content") or ""
            ).strip()
            elapsed_ms = int((time.perf_counter() - started) * 1000)
            return text, elapsed_ms, "openai"

        if provider == "gemini":
            if not settings.gemini_api_key.strip():
                raise RuntimeError("GEMINI_API_KEY is not configured in this environment.")
            resource = model_id if (model_id.startswith("models/") or model_id.startswith("tunedModels/")) else f"models/{model_id}"
            url = f"https://generativelanguage.googleapis.com/v1beta/{resource}:generateContent"
            payload = {
                "contents": [
                    {
                        "role": "user",
                        "parts": [{"text": f"{system_prompt}\n\n{prompt}"}],
                    }
                ],
                "generationConfig": {
                    "temperature": temperature,
                    "maxOutputTokens": 1500,
                },
            }
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json", "x-goog-api-key": settings.gemini_api_key},
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=45) as resp:
                    body = json.loads(resp.read().decode("utf-8"))
            except urllib.error.HTTPError as exc:
                raise RuntimeError(f"Gemini inference failed for '{model_id}' ({cls._extract_http_error_detail(exc)})") from exc
            candidates = body.get("candidates") or []
            parts = ((candidates[0].get("content") or {}).get("parts") or []) if candidates else []
            text = "\n".join(str(p.get("text", "")) for p in parts if isinstance(p, dict)).strip()
            elapsed_ms = int((time.perf_counter() - started) * 1000)
            return text, elapsed_ms, "gemini"

        raise RuntimeError(
            f"Live cloud inference comparison is only supported for OpenAI (gpt-*/ft:*) and Google Gemini (models/gemini-*/tunedModels/*), got '{model_id}'."
        )

    @staticmethod
    def _token_jaccard(a: str, b: str) -> float:
        toks_a = set(re.findall(r"[a-zA-Z0-9ก-๙]+", (a or "").lower()))
        toks_b = set(re.findall(r"[a-zA-Z0-9ก-๙]+", (b or "").lower()))
        if not toks_a and not toks_b:
            return 1.0
        union = toks_a | toks_b
        return round(len(toks_a & toks_b) / len(union), 4) if union else 0.0

    @classmethod
    def _generate_gpu(
        cls, base_model: str, checkpoint_uri: str | None, prompts: List[str],
        system_prompt: str, temperature: float,
    ) -> List[Tuple[str, int, str]]:
        base_model = validate_base_model(base_model)
        if base_model not in SUPPORTED_GPU_MODEL_IDS:
            raise ValueError("GPU inference requires a supported GPU base_model")
        worker_url = settings.gpu_training_worker_url.strip().rstrip("/")
        if not worker_url:
            raise RuntimeError("GPU_TRAINING_WORKER_URL is required for GPU Benchmark/Compare. Keep the Colab worker running.")
        request = urllib.request.Request(
            f"{worker_url}/v1/generate",
            data=json.dumps({
                "base_model": base_model, "model_checkpoint_uri": checkpoint_uri,
                "prompts": prompts, "system_prompt": system_prompt, "temperature": temperature,
            }).encode("utf-8"),
            headers={"Content-Type": "application/json", "x-internal-service-key": cls._gpu_worker_token(),
                     "ngrok-skip-browser-warning": "true"}, method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=600) as response:
                result = GPUGenerationResponse.model_validate_json(response.read())
            if len(result.outputs) != len(prompts):
                raise ValueError("GPU worker returned a different number of outputs than prompts")
            if any(not sample.text.strip() for sample in result.outputs):
                raise ValueError("GPU worker returned an empty output")
            return [(sample.text, sample.latency_ms, "gpu") for sample in result.outputs]
        except urllib.error.HTTPError as exc:
            detail = cls._extract_http_error_detail(exc)
            if exc.code == 404:
                detail += " Update gpu_training_worker.py and restart the worker cell; /v1/generate is required. Preserve existing checkpoints."
            raise RuntimeError(f"GPU inference failed ({detail})") from exc
        except (urllib.error.URLError, TimeoutError, ValueError) as exc:
            raise RuntimeError(f"GPU inference failed: {exc}") from exc

    @classmethod
    def compare_base_vs_finetuned(cls, req: CompareModelsRequest) -> CompareModelsResponse:
        """Execute real side-by-side inference on Base Model vs Fine-Tuned Model (never fabricates outputs)."""
        sys_prompt = req.system_prompt or "You are InterviewX, an expert job interview evaluator and coach."
        if req.fine_tuned_model.startswith("gpu-worker://"):
            base_out, base_ms, prov_base = cls._generate_gpu(
                req.base_model, None, [req.prompt], sys_prompt, req.temperature
            )[0]
            ft_out, ft_ms, prov_ft = cls._generate_gpu(
                req.base_model, req.fine_tuned_model, [req.prompt], sys_prompt, req.temperature
            )[0]
        else:
            base_out, base_ms, prov_base = cls._invoke_cloud_model(
                req.base_model, req.prompt, sys_prompt, req.temperature
            )
            ft_out, ft_ms, prov_ft = cls._invoke_cloud_model(
                req.fine_tuned_model, req.prompt, sys_prompt, req.temperature
            )
        base_clean = len(cls.scan_text_for_pii(base_out)) == 0
        ft_clean = len(cls.scan_text_for_pii(ft_out)) == 0
        sim = cls._token_jaccard(base_out, ft_out)
        return CompareModelsResponse(
            provider=prov_ft if prov_ft != "unsupported" else prov_base,
            base_model=req.base_model,
            fine_tuned_model=req.fine_tuned_model,
            prompt=req.prompt,
            base_output=base_out,
            fine_tuned_output=ft_out,
            base_latency_ms=base_ms,
            fine_tuned_latency_ms=ft_ms,
            base_pii_clean=base_clean,
            fine_tuned_pii_clean=ft_clean,
            output_changed=(base_out.strip() != ft_out.strip()),
            token_similarity=sim,
        )

    DEFAULT_BENCHMARK_PROMPTS: List[str] = [
        "Generate a Backend Developer technical interview question on PostgreSQL indexing with expected strong evidence and red flags.",
        "Evaluate this junior Frontend Developer answer about React state management: 'I used Redux everywhere because it is popular, without measuring re-renders.' Give evidence-based feedback without inventing unstated facts.",
        "สร้างคำถามสัมภาษณ์ตำแหน่ง QA / Software Tester ระดับเริ่มต้น เกี่ยวกับการออกแบบ Test Case สำหรับระบบชำระเงิน พร้อมเกณฑ์ประเมินที่ชัดเจน",
        "Propose a workplace ethical dilemma for a Software Developer involving a PDPA customer data leak right before a release deadline, including at least two defensible approaches.",
        "Provide a structured coaching recommendation for a candidate whose technical explanation was accurate but missed error-handling edge cases.",
    ]

    @classmethod
    def run_real_cloud_benchmark(cls, req: RunModelBenchmarkRequest) -> RunModelBenchmarkResponse:
        """Score real cloud or GPU responses using format, length, and PII checks."""
        clean_uri = (req.model_checkpoint_uri or "").strip()
        if not clean_uri or clean_uri.startswith("pending://") or clean_uri.startswith("simulated://"):
            raise ValueError(f"Invalid checkpoint URI '{clean_uri}' for live benchmark.")

        prompts = [p.strip() for p in (req.test_prompts or cls.DEFAULT_BENCHMARK_PROMPTS) if p and p.strip()]
        if not prompts:
            raise ValueError("Benchmark requires at least 1 test prompt.")

        sys_prompt = (
            "You are InterviewX, an expert technical and behavioral interview evaluator. "
            + ("Respond strictly in valid JSON." if req.require_json else "Provide clear, structured, evidence-based responses with zero personal contact info (no emails, phone numbers, or national IDs).")
        )

        results: List[BenchmarkSampleResult] = []
        provider = cls._detect_model_provider(clean_uri)
        total_ms = 0
        json_passes = 0
        complete_passes = 0
        all_pii_clean = True

        gpu_outputs = None
        if clean_uri.startswith("gpu-worker://"):
            gpu_outputs = cls._generate_gpu(req.base_model, clean_uri, prompts[:10], sys_prompt, 0.1)
        for index, prompt in enumerate(prompts[:10]):
            out_text, latency_ms, detected_prov = (
                gpu_outputs[index] if gpu_outputs is not None else
                cls._invoke_cloud_model(clean_uri, prompt, sys_prompt, temperature=0.1)
            )
            provider = detected_prov
            total_ms += latency_ms

            pii_hits = cls.scan_text_for_pii(out_text)
            pii_clean = len(pii_hits) == 0
            if not pii_clean:
                all_pii_clean = False

            completeness_pass = len(out_text.strip()) >= 80
            if completeness_pass:
                complete_passes += 1

            json_valid = True
            if req.require_json:
                try:
                    stripped = out_text.strip()
                    if stripped.startswith("```"):
                        stripped = re.sub(r"^```(?:json)?\s*|\s*```$", "", stripped, flags=re.IGNORECASE | re.DOTALL).strip()
                    json.loads(stripped)
                    json_valid = True
                except Exception:
                    json_valid = False
            if json_valid:
                json_passes += 1

            # Real deterministic sample score (completeness 0.5 + format 0.3 + zero-pii 0.2)
            sample_score = round(
                (0.5 if completeness_pass else (0.2 if len(out_text.strip()) >= 25 else 0.0))
                + (0.3 if json_valid else 0.0)
                + (0.2 if pii_clean else 0.0),
                4,
            )
            results.append(
                BenchmarkSampleResult(
                    prompt=prompt,
                    output_preview=out_text[:500],
                    latency_ms=latency_ms,
                    completeness_pass=completeness_pass,
                    json_valid=json_valid,
                    pii_clean=pii_clean,
                    sample_score=sample_score,
                )
            )

        count = len(results)
        avg_score = round(sum(r.sample_score for r in results) / count, 4)
        completeness_rate = round(complete_passes / count, 4)
        json_rate = round(json_passes / count, 4)
        avg_ms = int(total_ms / count)
        overall_pass = bool(all_pii_clean and avg_score >= 0.80)

        return RunModelBenchmarkResponse(
            model_checkpoint_uri=clean_uri,
            provider=provider,
            execution_mode="REAL_GPU_BENCHMARK" if gpu_outputs is not None else "REAL_CLOUD_BENCHMARK",
            samples_evaluated=count,
            rubric_score=avg_score,
            json_format_adherence=json_rate,
            completeness_score=completeness_rate,
            zero_pii_verified=all_pii_clean,
            overall_quality_pass=overall_pass,
            avg_latency_ms=avg_ms,
            sample_results=results,
            note=f"Evaluated {count} real inference responses on '{clean_uri}' ({provider.upper()}). Zero-PII={'PASS' if all_pii_clean else 'FAIL'}.",
        )

    @classmethod
    def get_providers_status(cls) -> TrainingProvidersStatusResponse:
        openai_ok = bool(settings.openai_api_key and settings.openai_api_key.strip())
        gemini_ok = bool(settings.gemini_api_key and settings.gemini_api_key.strip())
        gpu_ok = bool(settings.gpu_training_worker_url and settings.gpu_training_worker_url.strip())
        return TrainingProvidersStatusResponse(
            openai_configured=openai_ok,
            gemini_configured=gemini_ok,
            gpu_worker_configured=gpu_ok,
            supported_models=[
                {
                    "id": "gpt-4o-mini-2024-07-18",
                    "label": "OpenAI GPT-4o mini (2024-07-18) — แนะนำ",
                    "provider": "openai",
                    "method": "FULL",
                    "available": openai_ok,
                },
                {
                    "id": "gpt-4.1-mini-2025-04-14",
                    "label": "OpenAI GPT-4.1 mini (2025-04-14)",
                    "provider": "openai",
                    "method": "FULL",
                    "available": openai_ok,
                },
                {
                    "id": "gpt-4.1-nano-2025-04-14",
                    "label": "OpenAI GPT-4.1 nano (2025-04-14) — ประหยัดสุด",
                    "provider": "openai",
                    "method": "FULL",
                    "available": openai_ok,
                },
                {
                    "id": "models/gemini-3.8-flash",
                    "verification_status": CLOUD_MODEL_VERIFICATION["models/gemini-3.8-flash"],
                    "label": "Google Gemini 3.8 Flash — แนะนำ",
                    "provider": "gemini",
                    "method": "LORA",
                    "available": gemini_ok,
                },
                {
                    "id": "models/gemini-3.5-flash",
                    "verification_status": CLOUD_MODEL_VERIFICATION["models/gemini-3.5-flash"],
                    "label": "Google Gemini 3.5 Flash",
                    "provider": "gemini",
                    "method": "LORA",
                    "available": gemini_ok,
                },
                {
                    "id": "models/gemini-3.5-flash-lite",
                    "verification_status": CLOUD_MODEL_VERIFICATION["models/gemini-3.5-flash-lite"],
                    "label": "Google Gemini 3.5 Flash-Lite — เร็ว/ประหยัด",
                    "provider": "gemini",
                    "method": "LORA",
                    "available": gemini_ok,
                },
                {
                    "id": "models/gemini-2.5-pro",
                    "verification_status": CLOUD_MODEL_VERIFICATION["models/gemini-2.5-pro"],
                    "label": "Google Gemini 2.5 Pro",
                    "provider": "gemini",
                    "method": "LORA",
                    "available": gemini_ok,
                },
                *[{
                    "id": model,
                    "label": model,
                    "provider": "gpu",
                    "method": "QLORA",
                    "available": gpu_ok,
                } for model in SUPPORTED_GPU_MODEL_IDS],
            ],
        )

    @classmethod
    def generate_peft_config(cls, req: RunFinetuningRequest) -> Dict[str, Any]:
        """Generates standard Hugging Face PEFT / LoRA configuration."""
        hp = req.hyperparameters
        if req.base_model in SUPPORTED_GPU_MODEL_IDS and (req.method != "QLORA" or hp.quantization != "4bit"):
            raise ValueError("GPU worker supports 4bit QLoRA only")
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
                "seed": hp.seed,
                "max_seq_length": hp.max_seq_length,
                "gradient_accumulation_steps": hp.gradient_accumulation_steps,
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
    def _load_frozen_training_data(cls, req):
        identity = {}
        evaluation = []
        if req.dataset_manifest_url:
            manifest_bytes = cls._download_dataset_from_minio(req.dataset_manifest_url)
            manifest = json.loads(manifest_bytes)
            if req.experiment_metadata and req.experiment_metadata.get("experiment_profile"):
                if not req.dataset_manifest_sha256:
                    raise ValueError("Profiled training requires a pinned dataset manifest SHA-256")
                expected = req.experiment_metadata["experiment_profile"]
                if manifest.get("experiment_profile") != expected:
                    raise ValueError("Frozen dataset experiment profile mismatch")
            if req.dataset_manifest_sha256 and hashlib.sha256(manifest_bytes).hexdigest() != req.dataset_manifest_sha256:
                raise ValueError("Dataset manifest SHA-256 mismatch")
            if manifest.get('freeze_status', 'FROZEN') != 'FROZEN':
                raise ValueError("Dataset export is not frozen")
            if req.dataset_id and manifest.get('dataset_id', manifest.get('exportId')) != req.dataset_id:
                raise ValueError("Dataset manifest identity mismatch")
            identity.update(dataset_id=manifest.get("dataset_id", manifest.get("exportId")),
                            dataset_version=manifest.get("dataset_version", "LEGACY"),
                            manifest_sha256=hashlib.sha256(manifest_bytes).hexdigest())
            splits = manifest.get("splits") if "splits" in manifest else manifest.get("datasetSplits")
            if "splits" in manifest or "datasetSplits" in manifest:
                if not isinstance(splits, dict):
                    raise ValueError("Invalid frozen split manifest")
                values = {}
                for name, legacy in (("train", "train"), ("val", "validation")):
                    entry = splits.get(name, splits.get(legacy))
                    if not isinstance(entry, dict):
                        raise ValueError("Frozen train/val split metadata is required")
                    path = entry.get("storage_path", entry.get("storagePath"))
                    sha = entry.get("sha256", entry.get("hash"))
                    count = entry.get("record_count", entry.get("count"))
                    if not isinstance(path, str) or not path.endswith(f"/splits/{name}.jsonl") or not re.fullmatch(r"[a-f0-9]{64}", sha or ""):
                        raise ValueError("Frozen split path/hash is invalid; expected JSONL train/val")
                    if not isinstance(count, int) or isinstance(count, bool) or count < 0:
                        raise ValueError("Frozen split count is invalid")
                    manifest_root = req.dataset_manifest_url.removeprefix('s3://').removeprefix('minio://').rsplit('/', 1)[0]
                    split_root = path.removeprefix('s3://').removeprefix('minio://').rsplit('/splits/', 1)[0]
                    if split_root != manifest_root or '..' in path.split('/'):
                        raise ValueError("Split must belong to the linked frozen export")
                    raw = cls._download_dataset_from_minio(path)
                    if hashlib.sha256(raw).hexdigest() != sha:
                        raise ValueError("Frozen split SHA-256 mismatch")
                    parsed = cls._parse_dataset_records(raw) if raw.strip() else []
                    if len(parsed) != count:
                        raise ValueError("Frozen split record count mismatch")
                    if parsed:
                        cls.validate_dataset_jsonl(raw)
                    values[name] = (raw, parsed)
                    identity[f"{name}_split_sha256"] = sha
                raw, training = values["train"]
                evaluation = values["val"][1]
                if not training:
                    raise ValueError("Frozen training split is empty")
                canonical = lambda rec: json.dumps(cls._record_to_chat_messages(rec), ensure_ascii=False, sort_keys=True)
                if {canonical(r) for r in training} & {canonical(r) for r in evaluation}:
                    raise ValueError("Exact cross-split training/validation leakage")
                if not evaluation:
                    identity["split_warning"] = "Frozen validation split is empty; no held-out validation performed"
                return raw, evaluation, identity
        if not req.dataset_storage_path:
            raise ValueError("REAL_TRAINING requires dataset_storage_path or frozen split manifest")
        identity["split_warning"] = "Legacy export without frozen splits; no held-out validation performed"
        return cls._download_dataset_from_minio(req.dataset_storage_path), evaluation, identity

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
                    "experiment_metadata": req.experiment_metadata,
                },
                peft_config_generated=peft_cfg,
                note="DRY_RUN: validated PEFT/LoRA configuration only. No checkpoint created and no metrics fabricated.",
            )

        # REAL_TRAINING mode
        target_path = req.dataset_storage_path or req.dataset_manifest_url
        if not target_path:
            raise ValueError("REAL_TRAINING requires a dataset_storage_path pointing to an exported dataset.")

        raw_bytes, eval_records, identity = cls._load_frozen_training_data(req)
        dataset_stats = {**cls.validate_dataset_jsonl(raw_bytes), **identity}

        if req.base_model.startswith("gpt-"):
            if settings.openai_api_key.strip():
                return cls._submit_to_openai_finetuning(req, raw_bytes, peft_cfg, dataset_stats)
            raise RuntimeError(
                f"REAL_TRAINING blocked: Selected OpenAI base_model '{req.base_model}' requires OPENAI_API_KEY."
            )

        if req.base_model.startswith("gemini-") or req.base_model.startswith("models/gemini-"):
            if settings.gemini_api_key.strip():
                return cls._submit_to_gemini_finetuning(req, raw_bytes, peft_cfg, dataset_stats)
            raise RuntimeError(
                f"REAL_TRAINING blocked: Selected Gemini base_model '{req.base_model}' requires GEMINI_API_KEY."
            )

        if settings.gpu_training_worker_url.strip():
            return cls._submit_to_gpu_worker(req, raw_bytes, peft_cfg, dataset_stats, eval_records)

        raise RuntimeError(
            "REAL_TRAINING blocked: No GPU training worker (GPU_TRAINING_WORKER_URL), OpenAI "
            "fine-tuning provider (OPENAI_API_KEY + gpt-* base_model), or Gemini fine-tuning "
            "provider (GEMINI_API_KEY + models/gemini-* base_model) is configured for this base_model."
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
                    "x-internal-service-key": cls._gpu_worker_token(),
                    "ngrok-skip-browser-warning": "true",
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
