from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_PLACEHOLDER_SECRETS = frozenset(
    {
        "your_gemini_api_key_here",
        "your_openai_api_key_here",
    }
)


def _resolve_env_files() -> tuple[str, ...]:
    """Resolve candidate .env files from monorepo root to service-local directory."""
    candidates: list[str] = []
    config_path = Path(__file__).resolve()
    if len(config_path.parents) > 3:
        candidates.append(str(config_path.parents[3] / ".env"))
    if len(config_path.parents) > 1:
        candidates.append(str(config_path.parents[1] / ".env"))
    candidates.append(".env")
    return tuple(dict.fromkeys(candidates))


class Settings(BaseSettings):
    app_name: str = "InterviewX AI Service"
    environment: str = "development"
    port: int = 8000
    internal_service_key: str = "interviewx_internal_service_secret_key_2026"
    cors_allowed_origins: str = "http://localhost:4000,http://backend:4000"
    minio_endpoint: str = "localhost:9000"
    minio_root_user: str = "minioadmin"
    minio_root_password: str = "minioadmin"
    minio_use_ssl: bool = False
    gemini_api_key: str = ""
    openai_api_key: str = ""
    gpu_training_worker_url: str = ""
    gpu_training_worker_token: str = ""

    # OpenAI-compatible LLM Service (e.g. Ollama via ngrok tunnel)
    llm_provider: str = "ollama"
    llm_base_url: str = "http://localhost:11434/v1"
    llm_api_key: str = "ollama"
    llm_model_name: str = "qwen2.5:7b"
    llm_timeout_ms: int = 60000

    model_config = SettingsConfigDict(
        env_file=_resolve_env_files(),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("gemini_api_key", "openai_api_key")
    @classmethod
    def _strip_placeholder_api_keys(cls, value: str) -> str:
        cleaned = value.strip()
        if cleaned.lower() in _PLACEHOLDER_SECRETS:
            return ""
        return cleaned

    @property
    def llm_timeout_seconds(self) -> float:
        return max(1.0, self.llm_timeout_ms / 1000.0)


settings = Settings()
