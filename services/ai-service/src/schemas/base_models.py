"""Validated model identifiers; display metadata is owned by NestJS's registry."""

from typing import Annotated

from pydantic import BeforeValidator

DEFAULT_BASE_MODEL = "scb10x/llama3.1-typhoon2-8b-instruct"
SUPPORTED_GPU_MODEL_IDS = (
    DEFAULT_BASE_MODEL,
    "unsloth/gemma-2-9b-it-bnb-4bit",
    "unsloth/gemma-3-12b-it",
    "unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit",
    "unsloth/Qwen2.5-7B-Instruct-bnb-4bit",
)
CLOUD_BASE_MODELS = (
    "gpt-4o-mini-2024-07-18", "gpt-4.1-mini-2025-04-14", "gpt-4.1-nano-2025-04-14",
    "models/gemini-3.8-flash", "models/gemini-3.5-flash", "models/gemini-3.5-flash-lite", "models/gemini-2.5-pro",
)
LEGACY_BASE_MODEL_ALIASES = {
    "Qwen/Qwen2.5-7B-Instruct": "unsloth/Qwen2.5-7B-Instruct-bnb-4bit",
    "meta-llama/Llama-3.1-8B-Instruct": "unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit",
}


def validate_base_model(value: str) -> str:
    if not isinstance(value, str):
        raise ValueError("base_model must be a supported model identifier")
    model = LEGACY_BASE_MODEL_ALIASES.get(value, value)
    if model not in (*SUPPORTED_GPU_MODEL_IDS, *CLOUD_BASE_MODELS):
        raise ValueError(f"Unsupported base_model: {value}")
    return model


SupportedBaseModel = Annotated[str, BeforeValidator(validate_base_model)]
