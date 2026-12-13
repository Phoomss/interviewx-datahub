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
    SyncTrainingJobRequest,
    SyncTrainingJobResponse,
    TrainingProvidersStatusResponse,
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
            examples.append({"textInput": text_input, "output": output_text})
        if len(examples) < 10:
            raise ValueError(
                f"Gemini Fine-Tuning requires at least 10 valid training examples, but dataset contains {len(examples)}."
            )
        return examples

    @staticmethod
    def _extract_http_error_detail(exc: urllib.error.HTTPError) -> str:
        try:
            body = exc.read().decode("utf-8", errors="replace")
            return f"HTTP {exc.code}: {body[:600]}"
        except Exception:
            return f"HTTP {exc.code}: {exc.reason}"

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
            "displayName": safe_display,
            "baseModel": normalized_base,
            "tuningTask": {
                "hyperParameters": {
                    "epochCount": min(max(req.hyperparameters.epochs, 1), 20),
                    "batchSize": min(max(req.hyperparameters.batch_size, 1), 16),
                    "learningRate": req.hyperparameters.learning_rate,
                },
                "trainingData": {
                    "examples": {
                        "examples": examples,
                    }
                },
            },
        }
        url = f"https://generativelanguage.googleapis.com/v1beta/tunedModels?key={settings.gemini_api_key}"
        gemini_req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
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
            url = f"https://generativelanguage.googleapis.com/v1beta/{resource_path}?key={settings.gemini_api_key}"
            gem_req = urllib.request.Request(url, method="GET")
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

        raise RuntimeError(f"Unsupported sync provider '{req.provider}'.")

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
                    "label": "Google Gemini 3.8 Flash — แนะนำ",
                    "provider": "gemini",
                    "method": "LORA",
                    "available": gemini_ok,
                },
                {
                    "id": "models/gemini-3.5-flash",
                    "label": "Google Gemini 3.5 Flash",
                    "provider": "gemini",
                    "method": "LORA",
                    "available": gemini_ok,
                },
                {
                    "id": "models/gemini-3.5-flash-lite",
                    "label": "Google Gemini 3.5 Flash-Lite — เร็ว/ประหยัด",
                    "provider": "gemini",
                    "method": "LORA",
                    "available": gemini_ok,
                },
                {
                    "id": "models/gemini-2.5-pro",
                    "label": "Google Gemini 2.5 Pro",
                    "provider": "gemini",
                    "method": "LORA",
                    "available": gemini_ok,
                },
                {
                    "id": "Qwen/Qwen2.5-7B-Instruct",
                    "label": "Qwen 2.5 7B Instruct (Self-Hosted GPU QLoRA)",
                    "provider": "gpu",
                    "method": "QLORA",
                    "available": gpu_ok,
                },
            ],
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
            return cls._submit_to_gpu_worker(req, peft_cfg, dataset_stats)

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
