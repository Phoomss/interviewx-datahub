import logging
from typing import Dict, Any

from src.schemas.training import (
    RunFinetuningRequest,
    RunFinetuningResponse,
    EvaluateModelRequest,
    EvaluateModelResponse,
)

logger = logging.getLogger("TrainingRunner")


class TrainingRunnerService:
    @classmethod
    def generate_peft_config(cls, req: RunFinetuningRequest) -> Dict[str, Any]:
        """
        Generates standard Hugging Face PEFT / LoRA configuration.
        """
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
        Config-Only / Dry-Run fine-tuning orchestrator.
        Generates validated PEFT/LoRA configuration without fabricating training loss or perplexity metrics.
        Connect a real GPU training worker (TRL / PEFT / vLLM) to record real training runs.
        """
        logger.info(
            f"Preparing Config-Only Dry-Run Fine-Tuning Job {req.job_id} on base model {req.base_model} ({req.method})"
        )
        peft_cfg = cls.generate_peft_config(req)
        checkpoint_uri = f"pending://checkpoints/{req.job_id}/{req.base_model.replace('/', '_')}-lora-adapter"

        return RunFinetuningResponse(
            job_id=req.job_id,
            status="CONFIG_READY",
            execution_mode="CONFIG_ONLY_DRY_RUN",
            base_model=req.base_model,
            method=req.method,
            checkpoint_uri=checkpoint_uri,
            training_steps=[],
            final_metrics={
                "execution_mode": "CONFIG_ONLY_DRY_RUN",
                "trained": False,
                "epochs_configured": req.hyperparameters.epochs,
                "dataset_manifest_url": req.dataset_manifest_url,
            },
            peft_config_generated=peft_cfg,
            note="Config-Only Dry-Run: validated PEFT configuration generated. No synthetic training metrics were fabricated.",
        )

    @classmethod
    def evaluate_checkpoint(cls, req: EvaluateModelRequest) -> EvaluateModelResponse:
        """
        Fail-Closed evaluation harness stub.
        Never fabricates benchmark scores or Zero-PII verification results when no real evaluation runner is connected.
        """
        logger.warning(
            f"Evaluation requested for '{req.model_checkpoint_uri}' without an active GPU/inference evaluator. Returning fail-closed NOT_EVALUATED."
        )

        return EvaluateModelResponse(
            model_checkpoint_uri=req.model_checkpoint_uri,
            execution_mode="NOT_EVALUATED",
            rubric_score=None,
            perplexity=None,
            fluency_score=None,
            json_format_adherence=None,
            zero_pii_verified=False,
            overall_quality_pass=False,
            detailed_benchmarks=[],
            note=(
                "No live model evaluation backend is connected. Metrics are intentionally left null and "
                "zero_pii_verified=False so Production Promotion Gate remains blocked until real evaluation passes."
            ),
        )
