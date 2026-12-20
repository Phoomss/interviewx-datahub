"""Stage 4 Unified Model Inference & Ollama Local Experimentation Service.

Reuses existing settings (`LLM_BASE_URL`, `GPU_TRAINING_WORKER_URL`, `GPU_TRAINING_WORKER_TOKEN`),
`MODEL_COMPATIBILITY_REGISTRY`, and PII scrubbing. Never auto-pulls, auto-deletes, or fabricates
unavailable metrics.
"""

from __future__ import annotations

import asyncio
import json
import time
import urllib.parse
from datetime import datetime, timezone
from typing import Any, AsyncIterator, Dict, List, Optional

import httpx

from src.config import Settings, settings
from src.schemas.base_models import (
    LEGACY_BASE_MODEL_ALIASES,
    MODEL_COMPATIBILITY_REGISTRY,
)
from src.schemas.stage4_evaluation import (
    OllamaCompatibilityRequest,
    OllamaCompatibilityResponse,
    OllamaHealthResponse,
    OllamaModelInfo,
    OllamaModelsResponse,
    Stage4InferenceRequest,
    Stage4InferenceResult,
)
from src.services.embedding_provider import scrub_pii_before_external_embedding
from src.services.stage4_metrics_service import parse_json_payload

_BLOCKED_METADATA_HOSTS = frozenset(
    {
        "169.254.169.254",
        "metadata.google.internal",
        "metadata.goog",
        "100.100.100.200",
    }
)


def _ollama_origin(cfg: Settings = settings) -> str:
    """Derive Ollama native REST root (stripping trailing /v1 if present) with SSRF guard."""
    raw = (cfg.llm_base_url or "http://localhost:11434/v1").strip().rstrip("/")
    parsed = urllib.parse.urlparse(raw)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("Invalid LLM_BASE_URL configuration")
    if parsed.hostname.lower() in _BLOCKED_METADATA_HOSTS:
        raise ValueError("Blocked cloud metadata endpoint in LLM_BASE_URL")
    if raw.endswith("/v1"):
        return raw[:-3].rstrip("/")
    return raw


def _resolve_model_family(model_id: str, fallback: Optional[str] = None) -> Optional[str]:
    normalized = LEGACY_BASE_MODEL_ALIASES.get(model_id, model_id)
    if normalized in MODEL_COMPATIBILITY_REGISTRY:
        return MODEL_COMPATIBILITY_REGISTRY[normalized]["family"]
    lowered = model_id.lower()
    if "typhoon" in lowered or "llama" in lowered:
        return "llama-3.1"
    if "gemma3" in lowered or "gemma-3" in lowered:
        return "gemma-3"
    if "gemma" in lowered:
        return "gemma-2"
    if "qwen" in lowered:
        return "qwen-2.5"
    return fallback


class Stage4InferenceService:
    """Provider-normalized inference and read-only Ollama experimentation service."""

    @classmethod
    async def check_ollama_health(
        cls,
        cfg: Settings = settings,
        client: Optional[httpx.AsyncClient] = None,
    ) -> OllamaHealthResponse:
        checked_at = datetime.now(timezone.utc).isoformat()
        try:
            origin = _ollama_origin(cfg)
        except ValueError as exc:
            return OllamaHealthResponse(
                connected=False,
                base_url=cfg.llm_base_url,
                error=str(exc),
                checked_at=checked_at,
            )

        owns = client is None
        http = client or httpx.AsyncClient(timeout=min(5.0, cfg.llm_timeout_seconds))
        try:
            resp = await http.get(
                f"{origin}/api/version",
                headers={"ngrok-skip-browser-warning": "true"},
            )
            resp.raise_for_status()
            payload = resp.json() if resp.content else {}
            return OllamaHealthResponse(
                connected=True,
                base_url=origin,
                version=payload.get("version"),
                checked_at=checked_at,
            )
        except Exception as exc:
            return OllamaHealthResponse(
                connected=False,
                base_url=origin,
                error=f"Ollama unreachable at {origin}: {exc}",
                checked_at=checked_at,
            )
        finally:
            if owns:
                await http.aclose()

    @classmethod
    async def list_ollama_models(
        cls,
        cfg: Settings = settings,
        client: Optional[httpx.AsyncClient] = None,
    ) -> OllamaModelsResponse:
        try:
            origin = _ollama_origin(cfg)
        except ValueError as exc:
            return OllamaModelsResponse(connected=False, base_url=cfg.llm_base_url, error=str(exc))

        owns = client is None
        http = client or httpx.AsyncClient(timeout=min(10.0, cfg.llm_timeout_seconds))
        try:
            resp = await http.get(
                f"{origin}/api/tags",
                headers={"ngrok-skip-browser-warning": "true"},
            )
            resp.raise_for_status()
            body = resp.json() if resp.content else {}
            raw_models = body.get("models") if isinstance(body, dict) else []
            parsed: List[OllamaModelInfo] = []
            for entry in raw_models or []:
                if not isinstance(entry, dict) or not entry.get("name"):
                    continue
                details = entry.get("details") if isinstance(entry.get("details"), dict) else {}
                parsed.append(
                    OllamaModelInfo(
                        name=str(entry["name"]),
                        digest=entry.get("digest"),
                        size_bytes=entry.get("size") if isinstance(entry.get("size"), int) else None,
                        modified_at=entry.get("modified_at"),
                        family=details.get("family") or _resolve_model_family(str(entry["name"])),
                        parameter_size=details.get("parameter_size"),
                        quantization_level=details.get("quantization_level"),
                        capabilities=["chat", "generate"],
                    )
                )
            return OllamaModelsResponse(connected=True, base_url=origin, models=parsed)
        except Exception as exc:
            return OllamaModelsResponse(
                connected=False,
                base_url=origin,
                models=[],
                error=f"Failed to discover local Ollama models at {origin}: {exc}",
            )
        finally:
            if owns:
                await http.aclose()

    @classmethod
    def check_ollama_compatibility(cls, req: OllamaCompatibilityRequest) -> OllamaCompatibilityResponse:
        """Honest artifact-to-Ollama compatibility check; never claims LoRA/safetensors runs directly."""
        uri = req.artifact_uri.strip()
        lower_uri = uri.lower()
        lower_files = [f.lower() for f in req.artifact_files]
        normalized_base = (
            LEGACY_BASE_MODEL_ALIASES.get(req.base_model, req.base_model)
            if req.base_model
            else None
        )
        compat_entry = (
            MODEL_COMPATIBILITY_REGISTRY.get(normalized_base)
            if normalized_base
            else None
        )
        family = compat_entry["family"] if compat_entry else (
            _resolve_model_family(normalized_base) if normalized_base else None
        )
        chat_template = compat_entry["chat_template"] if compat_entry else None

        has_gguf = lower_uri.endswith(".gguf") or any(f.endswith(".gguf") for f in lower_files)
        has_modelfile = any(f.endswith("modelfile") for f in lower_files)
        has_adapter = (
            "lora-adapter" in lower_uri
            or "adapter_model" in lower_uri
            or any("adapter_config.json" in f or "adapter_model." in f for f in lower_files)
        )
        has_safetensors = lower_uri.endswith(".safetensors") or any(
            f.endswith(".safetensors") for f in lower_files
        )
        is_cloud = lower_uri.startswith(("ft:", "tunedmodels/"))

        lineage = {
            "base_model": normalized_base or req.base_model,
            "training_job_id": req.training_job_id,
            "artifact_uri": uri,
            "ollama_model_name": req.ollama_model_name,
        }

        if is_cloud:
            return OllamaCompatibilityResponse(
                artifact_uri=uri,
                directly_runnable_by_ollama=False,
                compatibility_status="UNSUPPORTED_ARTIFACT",
                artifact_category="CLOUD_HOSTED_MODEL",
                base_model=normalized_base or req.base_model,
                model_family=family,
                chat_template=chat_template,
                recommended_steps=["Cloud-hosted fine-tuned models cannot be exported to local Ollama."],
                warnings=["Remote cloud provider model identifier cannot execute locally in Ollama."],
                lineage=lineage,
            )

        if has_gguf and has_modelfile:
            return OllamaCompatibilityResponse(
                artifact_uri=uri,
                directly_runnable_by_ollama=True,
                compatibility_status="DIRECTLY_RUNNABLE_GGUF",
                artifact_category="MODELFILE_BUNDLE",
                base_model=normalized_base or req.base_model,
                model_family=family,
                chat_template=chat_template,
                recommended_steps=[
                    "Import with `ollama create <model-name> -f Modelfile` after Tech Lead authorization."
                ],
                warnings=[],
                lineage=lineage,
            )

        if has_gguf:
            return OllamaCompatibilityResponse(
                artifact_uri=uri,
                directly_runnable_by_ollama=False,
                compatibility_status="REQUIRES_MODELFILE_IMPORT",
                artifact_category="GGUF_WEIGHTS",
                base_model=normalized_base or req.base_model,
                model_family=family,
                chat_template=chat_template,
                recommended_steps=[
                    "Create a Modelfile referencing this GGUF file with matching chat template and stop tokens.",
                    "Run `ollama create <model-name> -f Modelfile` on the target Ollama host.",
                ],
                warnings=["GGUF weights require a Modelfile import before Ollama can serve them."],
                lineage=lineage,
            )

        if has_adapter:
            return OllamaCompatibilityResponse(
                artifact_uri=uri,
                directly_runnable_by_ollama=False,
                compatibility_status="REQUIRES_GGUF_CONVERSION_OR_MERGE",
                artifact_category="LORA_ADAPTER",
                base_model=normalized_base or req.base_model,
                model_family=family,
                chat_template=chat_template,
                recommended_steps=[
                    "Merge the LoRA adapter into its base model weights and convert to GGUF (e.g., Q4_K_M via GPU_WORKER_EXPORT_GGUF=true).",
                    "Import the resulting GGUF into Ollama via a Modelfile matching the base model chat template.",
                ],
                warnings=[
                    "A LoRA adapter / safetensors checkpoint is NOT directly executable by Ollama without merging/GGUF conversion or verified adapter import."
                ],
                lineage=lineage,
            )

        if has_safetensors:
            return OllamaCompatibilityResponse(
                artifact_uri=uri,
                directly_runnable_by_ollama=False,
                compatibility_status="REQUIRES_GGUF_CONVERSION_OR_MERGE",
                artifact_category="SAFETENSORS_WEIGHTS",
                base_model=normalized_base or req.base_model,
                model_family=family,
                chat_template=chat_template,
                recommended_steps=[
                    "Convert merged Safetensors weights to GGUF format before importing into Ollama."
                ],
                warnings=["Raw Safetensors files are not directly runnable by Ollama."],
                lineage=lineage,
            )

        return OllamaCompatibilityResponse(
            artifact_uri=uri,
            directly_runnable_by_ollama=False,
            compatibility_status="UNSUPPORTED_ARTIFACT",
            artifact_category="UNKNOWN",
            base_model=normalized_base or req.base_model,
            model_family=family,
            chat_template=chat_template,
            recommended_steps=["Verify artifact package manifest and confirm GGUF export before Ollama import."],
            warnings=["Artifact format could not be verified as Ollama-compatible."],
            lineage=lineage,
        )

    @classmethod
    async def run_inference(
        cls,
        req: Stage4InferenceRequest,
        cfg: Settings = settings,
        client: Optional[httpx.AsyncClient] = None,
    ) -> Stage4InferenceResult:
        family = _resolve_model_family(req.model_id, req.model_family)
        effective_config = {
            "provider": req.provider,
            "model_id": req.model_id,
            "model_family": family,
            "model_variant": req.model_variant,
            "model_revision": req.model_revision,
            "tokenizer_revision": req.tokenizer_revision,
            "prompt_template": req.prompt_template,
            "temperature": req.temperature,
            "top_p": req.top_p,
            "top_k": req.top_k,
            "max_tokens": req.max_tokens,
            "context_length": req.context_length,
            "seed": req.seed,
            "stop_sequences": req.stop_sequences,
            "timeout_seconds": req.timeout_seconds,
        }

        if req.provider == "mock":
            return await cls._run_mock_inference(req, family, effective_config)
        if req.provider == "ollama":
            return await cls._run_ollama_inference(req, family, effective_config, cfg, client=client)
        if req.provider == "gpu_worker":
            return await cls._run_gpu_worker_inference(req, family, effective_config, cfg, client=client)

        return Stage4InferenceResult(
            provider=req.provider,
            model_id=req.model_id,
            model_family=family,
            model_variant=req.model_variant,
            base_model_ref=req.base_model_ref,
            fine_tuned_model_ref=req.fine_tuned_model_ref,
            model_revision=req.model_revision,
            tokenizer_revision=req.tokenizer_revision,
            execution_mode="REAL",
            is_mock=False,
            effective_config=effective_config,
            error=f"Provider '{req.provider}' is not enabled for offline Stage 4 inference; use 'mock', 'ollama', or configured 'gpu_worker'.",
            error_code="PROVIDER_NOT_CONFIGURED",
        )

    @classmethod
    async def _run_mock_inference(
        cls,
        req: Stage4InferenceRequest,
        family: Optional[str],
        effective_config: Dict[str, Any],
    ) -> Stage4InferenceResult:
        started = time.perf_counter()
        behavior = req.mock_behavior or ("valid_json" if req.expect_json else "valid_json")
        if req.mock_latency_ms is not None and req.mock_latency_ms > 0:
            await asyncio.sleep(min(req.mock_latency_ms, 50.0) / 1000.0)

        if behavior == "timeout":
            elapsed = round((time.perf_counter() - started) * 1000.0, 3)
            return Stage4InferenceResult(
                provider="mock",
                model_id=req.model_id,
                model_family=family,
                model_variant=req.model_variant,
                base_model_ref=req.base_model_ref,
                fine_tuned_model_ref=req.fine_tuned_model_ref,
                model_revision=req.model_revision,
                tokenizer_revision=req.tokenizer_revision,
                execution_mode="MOCK",
                is_mock=True,
                total_duration_ms=req.mock_latency_ms if req.mock_latency_ms is not None else elapsed,
                effective_config=effective_config,
                provider_metadata={"simulated_behavior": "timeout"},
                error="Simulated mock inference timeout",
                error_code="INFERENCE_TIMEOUT",
            )

        if behavior == "error":
            elapsed = round((time.perf_counter() - started) * 1000.0, 3)
            return Stage4InferenceResult(
                provider="mock",
                model_id=req.model_id,
                model_family=family,
                model_variant=req.model_variant,
                base_model_ref=req.base_model_ref,
                fine_tuned_model_ref=req.fine_tuned_model_ref,
                model_revision=req.model_revision,
                tokenizer_revision=req.tokenizer_revision,
                execution_mode="MOCK",
                is_mock=True,
                total_duration_ms=req.mock_latency_ms if req.mock_latency_ms is not None else elapsed,
                effective_config=effective_config,
                provider_metadata={"simulated_behavior": "error"},
                error="Simulated mock provider error",
                error_code="INFERENCE_ERROR",
            )

        last_user = next(
            (m.content for m in reversed(req.messages) if m.role == "user"),
            req.messages[-1].content,
        )
        # Extract an exact short excerpt from the user input for deterministic evidence quote testing
        excerpt = last_user.strip()[:48].strip()
        base_score = 7.5 if req.model_variant == "base" else 8.6

        if behavior == "invalid_json":
            raw_text = f"[MOCK INVALID JSON OUTPUT for {req.model_id}] Summary: not valid JSON {{"
        elif behavior == "plain_text":
            raw_text = (
                f"[MOCK RESPONSE | {req.model_id} ({req.model_variant})] "
                f"Evaluated prompt excerpt: {excerpt}"
            )
        else:
            payload = {
                "overall_score": base_score,
                "max_score": 10.0,
                "summary": f"[MOCK] Deterministic offline evaluation for {req.model_id} ({req.model_variant}).",
                "strengths": ["Addresses the core technical concept referenced in the answer."],
                "weaknesses": ["Could expand on failure recovery and observability trade-offs."],
                "evidence_quotes": [excerpt] if excerpt else [],
                "criterion_scores": [
                    {
                        "criterion": "technical_accuracy",
                        "score": base_score,
                        "max_score": 10.0,
                        "reasoning": f"[MOCK] Grounded in input excerpt: {excerpt}",
                    }
                ],
                "follow_up_question": "How would you verify idempotency under concurrent retries?",
            }
            raw_text = json.dumps(payload, ensure_ascii=False)

        parsed, json_valid = parse_json_payload(raw_text)
        elapsed = round((time.perf_counter() - started) * 1000.0, 3)
        reported_ms = req.mock_latency_ms if req.mock_latency_ms is not None else max(elapsed, 1.0)
        input_toks = max(1, len(" ".join(m.content for m in req.messages).split()))
        output_toks = max(1, len(raw_text.split()))
        tps = round(output_toks / (reported_ms / 1000.0), 3) if reported_ms > 0 else None

        return Stage4InferenceResult(
            provider="mock",
            model_id=req.model_id,
            model_family=family,
            model_variant=req.model_variant,
            base_model_ref=req.base_model_ref,
            fine_tuned_model_ref=req.fine_tuned_model_ref,
            model_revision=req.model_revision,
            tokenizer_revision=req.tokenizer_revision,
            execution_mode="MOCK",
            is_mock=True,
            generated_text=raw_text,
            structured_output=parsed,
            json_valid=json_valid,
            finish_reason="stop",
            input_tokens=input_toks,
            output_tokens=output_toks,
            total_duration_ms=reported_ms,
            time_to_first_token_ms=round(reported_ms * 0.25, 3),
            generation_duration_ms=reported_ms,
            tokens_per_second=tps,
            timing_definition="MOCK_DETERMINISTIC_MS",
            effective_config=effective_config,
            provider_metadata={"notice": "Mock response for offline testing; not real model output."},
        )

    @classmethod
    async def _run_ollama_inference(
        cls,
        req: Stage4InferenceRequest,
        family: Optional[str],
        effective_config: Dict[str, Any],
        cfg: Settings,
        client: Optional[httpx.AsyncClient] = None,
    ) -> Stage4InferenceResult:
        origin = _ollama_origin(cfg)
        messages: List[Dict[str, str]] = []
        if req.system_prompt:
            clean_sys, _ = scrub_pii_before_external_embedding(req.system_prompt)
            messages.append({"role": "system", "content": clean_sys})
        for msg in req.messages:
            clean_content, _ = scrub_pii_before_external_embedding(msg.content)
            messages.append({"role": msg.role, "content": clean_content})

        options: Dict[str, Any] = {
            "temperature": req.temperature,
            "num_predict": req.max_tokens,
        }
        if req.top_p is not None:
            options["top_p"] = req.top_p
        if req.top_k is not None:
            options["top_k"] = req.top_k
        if req.context_length is not None:
            options["num_ctx"] = req.context_length
        if req.seed is not None:
            options["seed"] = req.seed
        if req.stop_sequences:
            options["stop"] = req.stop_sequences

        body: Dict[str, Any] = {
            "model": req.model_id,
            "messages": messages,
            "stream": False,
            "options": options,
        }
        if req.expect_json:
            body["format"] = "json"

        started = time.perf_counter()
        owns = client is None
        http = client or httpx.AsyncClient(timeout=req.timeout_seconds)
        try:
            resp = await http.post(
                f"{origin}/api/chat",
                json=body,
                headers={"ngrok-skip-browser-warning": "true"},
            )
            elapsed_ms = round((time.perf_counter() - started) * 1000.0, 3)
            resp.raise_for_status()
            data = resp.json()
            text = ((data.get("message") or {}).get("content") or "").strip()
            parsed, json_valid = parse_json_payload(text)

            eval_count = data.get("eval_count") if isinstance(data.get("eval_count"), int) else None
            prompt_eval_count = (
                data.get("prompt_eval_count") if isinstance(data.get("prompt_eval_count"), int) else None
            )
            eval_dur_ns = data.get("eval_duration") if isinstance(data.get("eval_duration"), int) else None
            load_dur_ns = data.get("load_duration") if isinstance(data.get("load_duration"), int) else None
            gen_ms = round(eval_dur_ns / 1_000_000.0, 3) if eval_dur_ns and eval_dur_ns > 0 else None
            load_ms = round(load_dur_ns / 1_000_000.0, 3) if load_dur_ns and load_dur_ns >= 0 else None
            tps = (
                round(eval_count / (gen_ms / 1000.0), 3)
                if eval_count is not None and gen_ms is not None and gen_ms > 0
                else None
            )

            return Stage4InferenceResult(
                provider="ollama",
                model_id=data.get("model") or req.model_id,
                model_family=family,
                model_variant=req.model_variant,
                base_model_ref=req.base_model_ref,
                fine_tuned_model_ref=req.fine_tuned_model_ref,
                model_revision=req.model_revision,
                tokenizer_revision=req.tokenizer_revision,
                execution_mode="REAL",
                is_mock=False,
                generated_text=text,
                structured_output=parsed,
                json_valid=json_valid,
                finish_reason=data.get("done_reason") or ("stop" if data.get("done") else None),
                input_tokens=prompt_eval_count,
                output_tokens=eval_count,
                total_duration_ms=elapsed_ms,
                time_to_first_token_ms=None,
                generation_duration_ms=gen_ms,
                model_load_duration_ms=load_ms,
                tokens_per_second=tps,
                timing_definition="CLIENT_MONOTONIC_END_TO_END_MS",
                effective_config=effective_config,
                provider_metadata={
                    "ollama_base_url": origin,
                    "ollama_total_duration_ns": data.get("total_duration"),
                },
            )
        except httpx.TimeoutException as exc:
            elapsed_ms = round((time.perf_counter() - started) * 1000.0, 3)
            return Stage4InferenceResult(
                provider="ollama",
                model_id=req.model_id,
                model_family=family,
                model_variant=req.model_variant,
                execution_mode="REAL",
                is_mock=False,
                total_duration_ms=elapsed_ms,
                effective_config=effective_config,
                error=f"Ollama request timed out after {req.timeout_seconds}s: {exc}",
                error_code="INFERENCE_TIMEOUT",
            )
        except Exception as exc:
            elapsed_ms = round((time.perf_counter() - started) * 1000.0, 3)
            return Stage4InferenceResult(
                provider="ollama",
                model_id=req.model_id,
                model_family=family,
                model_variant=req.model_variant,
                execution_mode="REAL",
                is_mock=False,
                total_duration_ms=elapsed_ms,
                effective_config=effective_config,
                error=f"Ollama inference failed: {exc}",
                error_code="OLLAMA_INFERENCE_ERROR",
            )
        finally:
            if owns:
                await http.aclose()

    @classmethod
    async def stream_inference(
        cls,
        req: Stage4InferenceRequest,
        cfg: Settings = settings,
        client: Optional[httpx.AsyncClient] = None,
    ) -> AsyncIterator[str]:
        """Yield NDJSON chunks for streaming inference (mock or Ollama)."""
        if req.provider == "mock":
            result = await cls.run_inference(req, cfg=cfg, client=client)
            text = result.generated_text or ""
            chunk_size = max(16, len(text) // 4) if text else 1
            for idx in range(0, len(text), chunk_size):
                yield json.dumps({"type": "delta", "content": text[idx : idx + chunk_size], "is_mock": True}) + "\n"
            yield json.dumps({"type": "done", "result": result.model_dump()}) + "\n"
            return

        if req.provider != "ollama":
            result = await cls.run_inference(req, cfg=cfg, client=client)
            yield json.dumps({"type": "done", "result": result.model_dump()}) + "\n"
            return

        origin = _ollama_origin(cfg)
        messages: List[Dict[str, str]] = []
        if req.system_prompt:
            clean_sys, _ = scrub_pii_before_external_embedding(req.system_prompt)
            messages.append({"role": "system", "content": clean_sys})
        for msg in req.messages:
            clean_content, _ = scrub_pii_before_external_embedding(msg.content)
            messages.append({"role": msg.role, "content": clean_content})

        body: Dict[str, Any] = {
            "model": req.model_id,
            "messages": messages,
            "stream": True,
            "options": {"temperature": req.temperature, "num_predict": req.max_tokens},
        }
        started = time.perf_counter()
        first_token_ms: Optional[float] = None
        collected: List[str] = []
        final_meta: Dict[str, Any] = {}
        owns = client is None
        http = client or httpx.AsyncClient(timeout=req.timeout_seconds)
        try:
            async with http.stream(
                "POST",
                f"{origin}/api/chat",
                json=body,
                headers={"ngrok-skip-browser-warning": "true"},
            ) as resp:
                resp.raise_for_status()
                async for line in resp.aiter_lines():
                    if not line.strip():
                        continue
                    chunk = json.loads(line)
                    delta = (chunk.get("message") or {}).get("content") or ""
                    if delta:
                        if first_token_ms is None:
                            first_token_ms = round((time.perf_counter() - started) * 1000.0, 3)
                        collected.append(delta)
                        yield json.dumps({"type": "delta", "content": delta, "is_mock": False}) + "\n"
                    if chunk.get("done"):
                        final_meta = chunk
            full_text = "".join(collected).strip()
            parsed, json_valid = parse_json_payload(full_text)
            elapsed_ms = round((time.perf_counter() - started) * 1000.0, 3)
            eval_count = final_meta.get("eval_count") if isinstance(final_meta.get("eval_count"), int) else None
            eval_dur_ns = final_meta.get("eval_duration") if isinstance(final_meta.get("eval_duration"), int) else None
            gen_ms = round(eval_dur_ns / 1_000_000.0, 3) if eval_dur_ns and eval_dur_ns > 0 else None
            tps = round(eval_count / (gen_ms / 1000.0), 3) if eval_count and gen_ms and gen_ms > 0 else None
            result = Stage4InferenceResult(
                provider="ollama",
                model_id=final_meta.get("model") or req.model_id,
                model_family=_resolve_model_family(req.model_id, req.model_family),
                model_variant=req.model_variant,
                execution_mode="REAL",
                is_mock=False,
                generated_text=full_text,
                structured_output=parsed,
                json_valid=json_valid,
                finish_reason=final_meta.get("done_reason") or "stop",
                input_tokens=final_meta.get("prompt_eval_count") if isinstance(final_meta.get("prompt_eval_count"), int) else None,
                output_tokens=eval_count,
                total_duration_ms=elapsed_ms,
                time_to_first_token_ms=first_token_ms,
                generation_duration_ms=gen_ms,
                tokens_per_second=tps,
            )
            yield json.dumps({"type": "done", "result": result.model_dump()}) + "\n"
        except Exception as exc:
            yield json.dumps({"type": "error", "error": f"Ollama stream failed: {exc}"}) + "\n"
        finally:
            if owns:
                await http.aclose()

    @classmethod
    async def _run_gpu_worker_inference(
        cls,
        req: Stage4InferenceRequest,
        family: Optional[str],
        effective_config: Dict[str, Any],
        cfg: Settings,
        client: Optional[httpx.AsyncClient] = None,
    ) -> Stage4InferenceResult:
        worker_url = (cfg.gpu_training_worker_url or "").strip().rstrip("/")
        worker_token = (cfg.gpu_training_worker_token or "").strip()
        if not worker_url or not worker_token:
            return Stage4InferenceResult(
                provider="gpu_worker",
                model_id=req.model_id,
                model_family=family,
                model_variant=req.model_variant,
                execution_mode="REAL",
                is_mock=False,
                effective_config=effective_config,
                error="GPU worker URL or token is not configured.",
                error_code="GPU_WORKER_NOT_CONFIGURED",
            )
        if worker_token == (cfg.internal_service_key or "").strip():
            return Stage4InferenceResult(
                provider="gpu_worker",
                model_id=req.model_id,
                model_family=family,
                model_variant=req.model_variant,
                execution_mode="REAL",
                is_mock=False,
                effective_config=effective_config,
                error="GPU_TRAINING_WORKER_TOKEN must differ from INTERNAL_SERVICE_KEY.",
                error_code="INVALID_WORKER_SECURITY_CONFIG",
            )

        prompt = "\n\n".join(m.content for m in req.messages if m.role == "user")
        clean_prompt, _ = scrub_pii_before_external_embedding(prompt)
        clean_sys, _ = scrub_pii_before_external_embedding(
            req.system_prompt or "You are InterviewX, an interview evaluator."
        )
        started = time.perf_counter()
        owns = client is None
        http = client or httpx.AsyncClient(timeout=req.timeout_seconds)
        bounded_max_new_tokens = max(1, min(int(req.max_tokens), 1024))
        try:
            resp = await http.post(
                f"{worker_url}/v1/generate",
                json={
                    "base_model": req.base_model_ref or req.model_id,
                    "model_checkpoint_uri": req.fine_tuned_model_ref,
                    "prompts": [clean_prompt],
                    "system_prompt": clean_sys,
                    "temperature": min(req.temperature, 1.5),
                    "max_new_tokens": bounded_max_new_tokens,
                },
                headers={
                    "x-internal-service-key": worker_token,
                    "ngrok-skip-browser-warning": "true",
                },
            )
            elapsed_ms = round((time.perf_counter() - started) * 1000.0, 3)
            resp.raise_for_status()
            data = resp.json()
            sample = (data.get("outputs") or [{}])[0]
            text = str(sample.get("text") or "").strip()
            parsed, json_valid = parse_json_payload(text)
            gen_ms = float(sample["latency_ms"]) if isinstance(sample.get("latency_ms"), (int, float)) else None
            in_tok = int(sample["input_tokens"]) if isinstance(sample.get("input_tokens"), int) else None
            out_tok = int(sample["output_tokens"]) if isinstance(sample.get("output_tokens"), int) else None
            tps = round(out_tok / (gen_ms / 1000.0), 3) if (out_tok is not None and gen_ms is not None and gen_ms > 0) else None
            truncated = bool(sample.get("truncated")) if "truncated" in sample else None
            finish_reason = sample.get("finish_reason") or ("length" if truncated else "stop")
            return Stage4InferenceResult(
                provider="gpu_worker",
                model_id=req.model_id,
                model_family=family,
                model_variant=req.model_variant,
                base_model_ref=req.base_model_ref,
                fine_tuned_model_ref=req.fine_tuned_model_ref,
                model_revision=req.model_revision,
                tokenizer_revision=req.tokenizer_revision,
                execution_mode="REAL",
                is_mock=False,
                generated_text=text,
                structured_output=parsed,
                json_valid=json_valid,
                finish_reason=finish_reason,
                input_tokens=in_tok,
                output_tokens=out_tok,
                total_duration_ms=elapsed_ms,
                generation_duration_ms=gen_ms,
                tokens_per_second=tps,
                effective_config={**effective_config, "gpu_worker_max_new_tokens": bounded_max_new_tokens},
                provider_metadata={
                    "worker_url": worker_url,
                    "truncated": truncated,
                    "max_new_tokens_applied": sample.get("max_new_tokens_applied", bounded_max_new_tokens),
                },
            )
        except Exception as exc:
            elapsed_ms = round((time.perf_counter() - started) * 1000.0, 3)
            return Stage4InferenceResult(
                provider="gpu_worker",
                model_id=req.model_id,
                model_family=family,
                model_variant=req.model_variant,
                execution_mode="REAL",
                is_mock=False,
                total_duration_ms=elapsed_ms,
                effective_config=effective_config,
                error=f"GPU worker inference failed: {exc}",
                error_code="GPU_WORKER_INFERENCE_ERROR",
            )
        finally:
            if owns:
                await http.aclose()
