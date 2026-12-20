"""Pydantic v2 contracts for Stage 4 Model Inference, Ollama, Evaluation, Metrics & Benchmarking."""

from __future__ import annotations

from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


InferenceProvider = Literal["ollama", "gpu_worker", "openai", "gemini", "mock"]
ModelVariant = Literal["base", "fine_tuned", "local", "cloud"]
ExecutionClassification = Literal["MOCK", "REAL"]

EvaluationTaskType = Literal[
    "interview_question_generation",
    "interview_answer_evaluation",
    "rubric_scoring",
    "explainable_feedback",
    "follow_up_question_generation",
    "job_relevance",
    "structured_output_generation",
]

ScoreProvenance = Literal[
    "CANDIDATE_MODEL_OUTPUT",
    "DETERMINISTIC_RULE",
    "MODEL_ASSISTED",
    "HUMAN_EXPERT",
    "VERIFIED_REFERENCE",
]


class InferenceMessage(BaseModel):
    model_config = ConfigDict(extra="forbid")
    role: Literal["system", "user", "assistant"]
    content: str = Field(..., min_length=1, max_length=16000)


class Stage4InferenceRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    provider: InferenceProvider = "mock"
    model_id: str = Field(..., min_length=1, max_length=256)
    model_family: Optional[str] = Field(default=None, max_length=64)
    model_variant: ModelVariant = "base"
    base_model_ref: Optional[str] = Field(default=None, max_length=256)
    fine_tuned_model_ref: Optional[str] = Field(default=None, max_length=512)
    model_revision: Optional[str] = Field(default=None, pattern=r"^[a-f0-9]{40}$")
    tokenizer_revision: Optional[str] = Field(default=None, pattern=r"^[a-f0-9]{40}$")
    prompt_template: Optional[str] = Field(default=None, max_length=128)
    system_prompt: Optional[str] = Field(default=None, max_length=8000)
    messages: List[InferenceMessage] = Field(..., min_length=1, max_length=32)
    temperature: float = Field(default=0.2, ge=0.0, le=2.0)
    top_p: Optional[float] = Field(default=None, gt=0.0, le=1.0)
    top_k: Optional[int] = Field(default=None, ge=1, le=200)
    max_tokens: int = Field(default=512, ge=1, le=8192)
    context_length: Optional[int] = Field(default=None, ge=128, le=131072)
    seed: Optional[int] = Field(default=None, ge=0, le=2147483647)
    stop_sequences: List[str] = Field(default_factory=list, max_length=8)
    stream: bool = False
    timeout_seconds: float = Field(default=60.0, ge=1.0, le=300.0)
    expect_json: bool = False
    task_type: Optional[EvaluationTaskType] = None
    mock_behavior: Optional[Literal["valid_json", "invalid_json", "timeout", "error", "plain_text"]] = None
    mock_latency_ms: Optional[float] = Field(default=None, ge=0.0, le=5000.0)

    @field_validator("model_id")
    @classmethod
    def _clean_model_id(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned or ".." in cleaned or "\\" in cleaned:
            raise ValueError("Invalid model_id")
        return cleaned

    @model_validator(mode="after")
    def _validate_mock_behavior_scope(self) -> "Stage4InferenceRequest":
        if self.mock_behavior is not None and self.provider != "mock":
            raise ValueError("mock_behavior is only permitted when provider='mock'")
        return self


class Stage4InferenceResult(BaseModel):
    model_config = ConfigDict(extra="forbid")

    provider: InferenceProvider
    model_id: str
    model_family: Optional[str] = None
    model_variant: ModelVariant = "base"
    base_model_ref: Optional[str] = None
    fine_tuned_model_ref: Optional[str] = None
    model_revision: Optional[str] = None
    tokenizer_revision: Optional[str] = None
    execution_mode: ExecutionClassification
    is_mock: bool
    generated_text: Optional[str] = None
    structured_output: Optional[Dict[str, Any]] = None
    json_valid: Optional[bool] = None
    finish_reason: Optional[str] = None
    input_tokens: Optional[int] = None
    output_tokens: Optional[int] = None
    total_duration_ms: Optional[float] = None
    time_to_first_token_ms: Optional[float] = None
    generation_duration_ms: Optional[float] = None
    model_load_duration_ms: Optional[float] = None
    tokens_per_second: Optional[float] = None
    timing_definition: str = "CLIENT_MONOTONIC_END_TO_END_MS"
    effective_config: Dict[str, Any] = Field(default_factory=dict)
    provider_metadata: Dict[str, Any] = Field(default_factory=dict)
    error: Optional[str] = None
    error_code: Optional[str] = None


class OllamaHealthResponse(BaseModel):
    connected: bool
    base_url: str
    version: Optional[str] = None
    error: Optional[str] = None
    checked_at: str


class OllamaModelInfo(BaseModel):
    name: str
    digest: Optional[str] = None
    size_bytes: Optional[int] = None
    modified_at: Optional[str] = None
    family: Optional[str] = None
    parameter_size: Optional[str] = None
    quantization_level: Optional[str] = None
    availability_status: Literal["LOCALLY_INSTALLED"] = "LOCALLY_INSTALLED"
    capabilities: List[str] = Field(default_factory=list)


class OllamaModelsResponse(BaseModel):
    connected: bool
    base_url: str
    models: List[OllamaModelInfo] = Field(default_factory=list)
    error: Optional[str] = None


class OllamaCompatibilityRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    artifact_uri: str = Field(..., min_length=1, max_length=1024)
    base_model: Optional[str] = Field(default=None, max_length=256)
    architecture: Optional[str] = Field(default=None, max_length=256)
    artifact_files: List[str] = Field(default_factory=list, max_length=500)
    ollama_model_name: Optional[str] = Field(default=None, max_length=256)
    training_job_id: Optional[str] = Field(default=None, max_length=128)


class OllamaCompatibilityResponse(BaseModel):
    artifact_uri: str
    directly_runnable_by_ollama: bool
    compatibility_status: Literal[
        "DIRECTLY_RUNNABLE_GGUF",
        "REQUIRES_MODELFILE_IMPORT",
        "REQUIRES_GGUF_CONVERSION_OR_MERGE",
        "UNSUPPORTED_ARTIFACT",
    ]
    artifact_category: Literal[
        "GGUF_WEIGHTS",
        "LORA_ADAPTER",
        "SAFETENSORS_WEIGHTS",
        "MODELFILE_BUNDLE",
        "CLOUD_HOSTED_MODEL",
        "UNKNOWN",
    ]
    base_model: Optional[str] = None
    model_family: Optional[str] = None
    chat_template: Optional[str] = None
    recommended_steps: List[str] = Field(default_factory=list)
    warnings: List[str] = Field(default_factory=list)
    lineage: Dict[str, Any] = Field(default_factory=dict)


class RubricDimensionSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(..., min_length=1, max_length=128)
    max_score: float = Field(default=10.0, gt=0.0, le=100.0)
    weight: Optional[float] = Field(default=None, gt=0.0, le=1.0)


class EvaluationRecordInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    record_id: str = Field(..., min_length=1, max_length=128)
    question: Optional[str] = Field(default=None, max_length=8000)
    candidate_answer: Optional[str] = Field(default=None, max_length=16000)
    generated_text: Optional[str] = Field(default=None, max_length=32000)
    parsed_output: Optional[Dict[str, Any]] = None
    reference_score: Optional[float] = None
    reference_label: Optional[str] = None
    expert_scores: List[float] = Field(default_factory=list)
    latency_ms: Optional[float] = Field(default=None, ge=0.0)
    generation_duration_ms: Optional[float] = Field(default=None, ge=0.0)
    time_to_first_token_ms: Optional[float] = Field(default=None, ge=0.0)
    input_tokens: Optional[int] = Field(default=None, ge=0)
    output_tokens: Optional[int] = Field(default=None, ge=0)
    status: Literal["SUCCESS", "FAILED", "TIMEOUT"] = "SUCCESS"
    error: Optional[str] = None


class ScoreRecordsRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    task_type: EvaluationTaskType = "interview_answer_evaluation"
    rubric_version: str = Field(default="rubric-v1", min_length=1, max_length=128)
    required_fields: List[str] = Field(
        default_factory=lambda: ["overall_score", "max_score", "summary"]
    )
    score_field: str = Field(default="overall_score", max_length=64)
    min_score: float = Field(default=0.0, ge=0.0)
    max_score: float = Field(default=10.0, gt=0.0, le=100.0)
    dimensions: List[RubricDimensionSpec] = Field(default_factory=list)
    require_explanation: bool = False
    validate_evidence_quotes: bool = True
    execution_mode: ExecutionClassification = "MOCK"
    records: List[EvaluationRecordInput] = Field(default_factory=list, max_length=2000)


class StatisticValue(BaseModel):
    value: Optional[float] = None
    status: Literal["COMPUTED", "UNAVAILABLE"] = "UNAVAILABLE"
    sample_count: int = 0
    reason: Optional[str] = None


class EvidenceCheckResult(BaseModel):
    quotes_checked: int = 0
    quotes_verified: int = 0
    valid: Optional[bool] = None
    missing_quotes: List[str] = Field(default_factory=list)


class RecordEvaluationDetail(BaseModel):
    record_id: str
    status: Literal["SUCCESS", "FAILED", "TIMEOUT"]
    json_valid: Optional[bool] = None
    schema_compliant: Optional[bool] = None
    required_fields_present: Optional[bool] = None
    missing_fields: List[str] = Field(default_factory=list)
    score_in_range: Optional[bool] = None
    explanation_present: Optional[bool] = None
    evidence_check: EvidenceCheckResult = Field(default_factory=EvidenceCheckResult)
    extracted_score: Optional[float] = None
    dimension_scores: Dict[str, float] = Field(default_factory=dict)
    reference_score: Optional[float] = None
    absolute_error: Optional[float] = None
    provenance: ScoreProvenance = "DETERMINISTIC_RULE"
    error: Optional[str] = None


class ReferenceAgreementMetrics(BaseModel):
    mae: StatisticValue = Field(default_factory=StatisticValue)
    rmse: StatisticValue = Field(default_factory=StatisticValue)
    pearson_r: StatisticValue = Field(default_factory=StatisticValue)
    spearman_rho: StatisticValue = Field(default_factory=StatisticValue)
    weighted_kappa: StatisticValue = Field(default_factory=StatisticValue)


class QualityMetricsSummary(BaseModel):
    sample_count: int
    successful_count: int
    failed_count: int
    timeout_count: int
    success_rate: Optional[float] = None
    failure_rate: Optional[float] = None
    timeout_rate: Optional[float] = None
    json_validity_rate: Optional[float] = None
    schema_compliance_rate: Optional[float] = None
    required_field_completeness: Optional[float] = None
    score_range_compliance: Optional[float] = None
    explanation_presence_rate: Optional[float] = None
    evidence_validity_rate: Optional[float] = None
    mean_rubric_score: Optional[float] = None
    dimension_mean_scores: Dict[str, float] = Field(default_factory=dict)
    reference_agreement: ReferenceAgreementMetrics = Field(default_factory=ReferenceAgreementMetrics)
    provenance: ScoreProvenance = "DETERMINISTIC_RULE"


class PerformanceMetricsSummary(BaseModel):
    sample_count: int
    latency_sample_count: int = 0
    timing_definition: str = "CLIENT_MONOTONIC_END_TO_END_MS"
    mean_latency_ms: Optional[float] = None
    median_latency_ms: Optional[float] = None
    p95_latency_ms: Optional[float] = None
    p95_method: str = "LINEAR_INTERPOLATION"
    p95_sample_warning: Optional[str] = None
    min_latency_ms: Optional[float] = None
    max_latency_ms: Optional[float] = None
    stddev_latency_ms: Optional[float] = None
    mean_generation_duration_ms: Optional[float] = None
    mean_ttft_ms: Optional[float] = None
    mean_input_tokens: Optional[float] = None
    mean_output_tokens: Optional[float] = None
    mean_tokens_per_second: Optional[float] = None
    tokens_per_second_sample_count: int = 0
    timeout_rate: Optional[float] = None
    failure_rate: Optional[float] = None


class ScoreRecordsResponse(BaseModel):
    task_type: EvaluationTaskType
    rubric_version: str
    execution_mode: ExecutionClassification
    is_mock: bool
    quality_metrics: QualityMetricsSummary
    performance_metrics: PerformanceMetricsSummary
    record_results: List[RecordEvaluationDetail] = Field(default_factory=list)


class MetricDelta(BaseModel):
    metric: str
    direction: Literal["HIGHER_IS_BETTER", "LOWER_IS_BETTER"]
    unit: str
    base_value: Optional[float] = None
    fine_tuned_value: Optional[float] = None
    improvement: Optional[float] = None
    percentage_change: Optional[float] = None
    percentage_point_change: Optional[float] = None
    status: Literal["COMPUTED", "UNAVAILABLE"] = "UNAVAILABLE"
    reason: Optional[str] = None


class ModelRunMetricsInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    model_id: str
    model_variant: ModelVariant
    model_revision: Optional[str] = None
    provider: InferenceProvider = "mock"
    chat_template: Optional[str] = None
    quantization: Optional[str] = None
    hardware_environment: Optional[str] = None
    quality_metrics: QualityMetricsSummary
    performance_metrics: PerformanceMetricsSummary
    training_diagnostics: Optional[Dict[str, Any]] = None


class BaseVsFineTunedRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    base_run: ModelRunMetricsInput
    fine_tuned_run: ModelRunMetricsInput
    dataset_id: Optional[str] = None
    dataset_version: Optional[str] = None
    rubric_version: Optional[str] = None
    execution_mode: ExecutionClassification = "MOCK"


class BaseVsFineTunedResponse(BaseModel):
    execution_mode: ExecutionClassification
    is_mock: bool
    dataset_id: Optional[str] = None
    dataset_version: Optional[str] = None
    rubric_version: Optional[str] = None
    comparable_conditions: bool
    comparability_warnings: List[str] = Field(default_factory=list)
    quality_deltas: List[MetricDelta] = Field(default_factory=list)
    performance_deltas: List[MetricDelta] = Field(default_factory=list)
    training_diagnostics: Optional[Dict[str, Any]] = None
    training_diagnostics_note: str = (
        "Training and validation loss are training diagnostics only, not proof of interview evaluation quality."
    )
