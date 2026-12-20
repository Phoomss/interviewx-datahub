from typing import Dict, Any, List, Literal, Optional
from pydantic import BaseModel, Field, ConfigDict, field_validator, model_validator
from src.schemas.base_models import DEFAULT_BASE_MODEL, SupportedBaseModel


class HyperparametersConfig(BaseModel):
    learning_rate: float = Field(default=2e-4, ge=1e-6, le=1e-2)
    batch_size: int = Field(default=4, ge=1, le=64)
    epochs: int = Field(default=3, ge=1, le=50)
    lora_r: int = Field(default=16, ge=4, le=128)
    lora_alpha: int = Field(default=32, ge=8, le=256)
    lora_dropout: float = Field(default=0.05, ge=0.0, le=0.5)
    target_modules: List[str] = Field(
        default_factory=lambda: ["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"]
    )
    quantization: str = Field(default="4bit", pattern="^(4bit|8bit|none)$")
    warmup_ratio: float = Field(default=0.03, ge=0.0, le=0.5)
    weight_decay: float = Field(default=0.01, ge=0.0, le=0.5)
    seed: int = Field(default=42, ge=0, le=2147483647)
    gradient_accumulation_steps: int = Field(default=2, ge=1, le=128)
    max_seq_length: int = Field(default=2048, ge=128, le=8192)


class ExperimentProfileRules(BaseModel):
    model_config = ConfigDict(extra="forbid")
    syntheticOnly: bool
    datasetTypes: List[str] = Field(min_length=1, max_length=20)


class ExperimentProfile(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str = Field(min_length=1, max_length=1000)
    version: str = Field(min_length=1, max_length=1000)
    status: Literal["ACTIVE"]
    targetRole: str = Field(min_length=1, max_length=1000)
    specialization: Optional[str] = Field(default=None, max_length=1000)
    experienceLevel: str = Field(min_length=1, max_length=1000)
    language: Literal["th", "en", "mixed"]
    competencyCategories: List[str] = Field(max_length=50)
    questionCategories: List[str] = Field(max_length=50)
    rubricVersion: str = Field(min_length=1, max_length=1000)
    trainingObjective: str = Field(min_length=1, max_length=1000)
    evaluationObjective: str = Field(min_length=1, max_length=1000)
    eligibilityRules: ExperimentProfileRules


class ExperimentProfileSnapshot(BaseModel):
    model_config = ConfigDict(extra="forbid")
    schema_version: Literal["1.0.0"]
    profile: ExperimentProfile
    sha256: str = Field(pattern=r"^[a-f0-9]{64}$")


class ExperimentModelIdentity(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str
    compatibility: Optional[Dict[str, Any]] = None
    model_revision: Optional[str] = Field(default=None, pattern=r"^[a-f0-9]{40}$")
    tokenizer_revision: Optional[str] = Field(default=None, pattern=r"^[a-f0-9]{40}$")


class ExperimentDatasetIdentity(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str
    version: Optional[str] = None
    manifest_sha256: Optional[str] = Field(default=None, pattern=r"^[a-f0-9]{64}$")
    manifest_storage_path: Optional[str] = None
    splits: Optional[Dict[str, Any]] = None
    freeze_status: Literal["FROZEN", "UNAVAILABLE"] = "UNAVAILABLE"


class ExperimentMetadata(BaseModel):
    model_config = ConfigDict(extra="forbid")
    schema_version: Literal["1.0.0"]
    experiment_profile: Optional[ExperimentProfileSnapshot] = None
    profile_status: Literal["AVAILABLE", "UNAVAILABLE"]
    dataset: Optional[ExperimentDatasetIdentity] = None
    model: ExperimentModelIdentity
    seed: int = Field(ge=0, le=2147483647)
    execution_mode: Literal["DRY_RUN", "REAL_TRAINING"]
    effective_configuration_status: Literal["AWAITING_WORKER"]


class RunFinetuningRequest(BaseModel):
    job_id: str
    base_model: SupportedBaseModel = DEFAULT_BASE_MODEL
    method: Literal["LORA", "QLORA", "FULL"] = "QLORA"
    model_revision: Optional[str] = Field(default=None, pattern=r"^[a-f0-9]{40}$")
    tokenizer_revision: Optional[str] = Field(default=None, pattern=r"^[a-f0-9]{40}$")
    execution_mode: Literal["DRY_RUN", "REAL_TRAINING"] = "DRY_RUN"
    dataset_storage_path: Optional[str] = None
    dataset_manifest_url: Optional[str] = None
    dataset_manifest_sha256: Optional[str] = Field(default=None, pattern=r"^[a-f0-9]{64}$")
    dataset_id: Optional[str] = None
    experiment_metadata: Optional[Dict[str, Any]] = None
    hyperparameters: HyperparametersConfig = Field(default_factory=HyperparametersConfig)

    @field_validator("experiment_metadata")
    @classmethod
    def validate_experiment_metadata(cls, value):
        if value is not None:
            ExperimentMetadata.model_validate(value)
        return value

    @model_validator(mode="after")
    def consistent_experiment_identity(self):
        metadata = self.experiment_metadata
        if metadata:
            if metadata["model"].get("id") != self.base_model or metadata["execution_mode"] != self.execution_mode or metadata["seed"] != self.hyperparameters.seed:
                raise ValueError("Experiment metadata disagrees with model, execution mode or seed")
            if bool(metadata.get("experiment_profile")) != (metadata["profile_status"] == "AVAILABLE"):
                raise ValueError("Experiment profile availability disagrees with its snapshot")
        return self


class TrainingStepMetric(BaseModel):
    epoch: float
    step: int
    train_loss: Optional[float] = None
    eval_loss: Optional[float] = None
    learning_rate: float


class RunFinetuningResponse(BaseModel):
    job_id: str
    status: str
    execution_mode: str = "DRY_RUN"
    base_model: str
    method: str
    checkpoint_uri: Optional[str] = None
    training_steps: List[TrainingStepMetric] = Field(default_factory=list)
    final_metrics: Dict[str, Any] = Field(default_factory=dict)
    peft_config_generated: Dict[str, Any] = Field(default_factory=dict)
    note: Optional[str] = None


class EvaluateModelRequest(BaseModel):
    model_checkpoint_uri: str
    benchmark_dataset_url: Optional[str] = None
    test_samples: Optional[List[Dict[str, Any]]] = None
    generated_outputs: Optional[List[str]] = None


class EvaluateModelResponse(BaseModel):
    model_checkpoint_uri: str
    execution_mode: str = "NOT_EVALUATED"
    rubric_score: Optional[float] = None
    perplexity: Optional[float] = None
    fluency_score: Optional[float] = None
    json_format_adherence: Optional[float] = None
    zero_pii_verified: bool = False
    overall_quality_pass: bool = False
    detailed_benchmarks: List[Dict[str, Any]] = Field(default_factory=list)
    note: Optional[str] = None


class SyncTrainingJobRequest(BaseModel):
    job_id: str
    provider: Literal["openai", "gemini", "gpu"]
    provider_job_id: str
    operation_name: Optional[str] = None
    base_model: SupportedBaseModel = DEFAULT_BASE_MODEL


class SyncTrainingJobResponse(BaseModel):
    job_id: str
    provider: str
    provider_job_id: str
    provider_status: str
    normalized_status: Literal["QUEUED", "RUNNING", "COMPLETED", "FAILED"]
    checkpoint_uri: Optional[str] = None
    trained_tokens: Optional[int] = None
    progress_percent: Optional[float] = None
    error_message: Optional[str] = None
    raw_metadata: Dict[str, Any] = Field(default_factory=dict)


class TrainingProvidersStatusResponse(BaseModel):
    openai_configured: bool
    gemini_configured: bool
    gpu_worker_configured: bool
    supported_models: List[Dict[str, Any]] = Field(default_factory=list)


class CompareModelsRequest(BaseModel):
    base_model: SupportedBaseModel = DEFAULT_BASE_MODEL
    fine_tuned_model: str
    prompt: str = Field(..., min_length=3, max_length=8000)
    system_prompt: Optional[str] = (
        "You are InterviewX, an expert technical and behavioral job interview evaluator and coach."
    )
    temperature: float = Field(default=0.2, ge=0.0, le=1.5)


class GPUGenerationSample(BaseModel):
    text: str = Field(min_length=1)
    latency_ms: int = Field(ge=0)


class GPUGenerationResponse(BaseModel):
    outputs: List[GPUGenerationSample] = Field(min_length=1, max_length=10)


class CompareModelsResponse(BaseModel):
    provider: str
    base_model: str
    fine_tuned_model: str
    prompt: str
    base_output: str
    fine_tuned_output: str
    base_latency_ms: int
    fine_tuned_latency_ms: int
    base_pii_clean: bool
    fine_tuned_pii_clean: bool
    output_changed: bool
    token_similarity: float


class RunModelBenchmarkRequest(BaseModel):
    model_checkpoint_uri: str
    base_model: SupportedBaseModel = DEFAULT_BASE_MODEL
    test_prompts: Optional[List[str]] = None
    require_json: bool = False


class BenchmarkSampleResult(BaseModel):
    prompt: str
    output_preview: str
    latency_ms: int
    completeness_pass: bool
    json_valid: bool
    pii_clean: bool
    sample_score: float


class RunModelBenchmarkResponse(BaseModel):
    model_checkpoint_uri: str
    provider: str
    execution_mode: str = "REAL_CLOUD_BENCHMARK"
    samples_evaluated: int
    rubric_score: float
    json_format_adherence: float
    completeness_score: float
    zero_pii_verified: bool
    overall_quality_pass: bool
    avg_latency_ms: int
    sample_results: List[BenchmarkSampleResult] = Field(default_factory=list)
    note: Optional[str] = None
