"""Canonical Pydantic v2 schemas for InterviewX DataHub M3 Authentic Ingestion, Normalization & Validation.

Enforces:
- All 12 mandatory source metadata fields
- Explicit separation of `license_allows_commercial` and `project_commercial_approved`
- Verbatim preservation of `original_text` and `original_language`
- Cryptographic raw-artifact SHA-256 traceability
- Strict Track A (Commercial) vs Track B (Research-Only) isolation
- Rejection of Class E (Unverified / Synthetic) from approved tracks
- Explicit Quarantine records (never silently dropping invalid or duplicate records)
"""

from __future__ import annotations

from enum import Enum
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field, model_validator


class AuthenticClass(str, Enum):
    A = "A"
    B = "B"
    C = "C"
    D = "D"
    E = "E"


class AuthenticTrack(str, Enum):
    TRACK_A_COMMERCIAL = "TRACK_A_COMMERCIAL"
    TRACK_B_RESEARCH_ONLY = "TRACK_B_RESEARCH_ONLY"
    PENDING_REVIEW = "PENDING_REVIEW"
    REJECTED_CLASS_E = "REJECTED_CLASS_E"


class AuthenticVerificationStatus(str, Enum):
    VERIFIED_APPROVED = "VERIFIED_APPROVED"
    VERIFIED_RESEARCH_ONLY_GATED = "VERIFIED_RESEARCH_ONLY_GATED"
    VERIFIED_AUXILIARY_RESEARCH_ONLY = "VERIFIED_AUXILIARY_RESEARCH_ONLY"
    PENDING_LICENSE_REVIEW = "PENDING_LICENSE_REVIEW"
    BLOCKED_WAF_MANUAL_DOWNLOAD = "BLOCKED_WAF_MANUAL_DOWNLOAD"
    REJECTED_UNVERIFIED_OR_SYNTHETIC = "REJECTED_UNVERIFIED_OR_SYNTHETIC"


class SupportedFileFormat(str, Enum):
    CSV = "CSV"
    JSON = "JSON"
    JSONL = "JSONL"
    PDF = "PDF"
    HTML = "HTML"
    XML = "XML"
    ZIP_CSV = "ZIP_CSV"


class SourceAdapterType(str, Enum):
    TPQI_CSV = "tpqi_csv"
    ESCO_JSON = "esco_json"
    ONET_ZIP_CSV = "onet_zip_csv"
    OPM_PDF = "opm_pdf"
    ANTHROPIC_AUX_CSV = "anthropic_aux_csv"
    GENERIC_CSV = "generic_csv"
    GENERIC_JSON = "generic_json"
    GENERIC_JSONL = "generic_jsonl"
    GENERIC_PDF = "generic_pdf"
    GENERIC_HTML = "generic_html"


class ProcessingJobStatus(str, Enum):
    QUEUED = "QUEUED"
    RUNNING = "RUNNING"
    COMPLETED = "COMPLETED"
    COMPLETED_WITH_QUARANTINE = "COMPLETED_WITH_QUARANTINE"
    FAILED = "FAILED"


class QuarantineReasonCode(str, Enum):
    SCHEMA_VALIDATION_ERROR = "SCHEMA_VALIDATION_ERROR"
    MISSING_REQUIRED_METADATA = "MISSING_REQUIRED_METADATA"
    EMPTY_ORIGINAL_TEXT = "EMPTY_ORIGINAL_TEXT"
    DUPLICATE_RECORD_ID = "DUPLICATE_RECORD_ID"
    DUPLICATE_CONTENT_HASH = "DUPLICATE_CONTENT_HASH"
    TRACK_VIOLATION = "TRACK_VIOLATION"
    CLASS_E_REJECTED = "CLASS_E_REJECTED"
    COMMERCIAL_ELIGIBILITY_VIOLATION = "COMMERCIAL_ELIGIBILITY_VIOLATION"
    MALFORMED_ROW = "MALFORMED_ROW"
    PDF_EXTRACTION_EMPTY = "PDF_EXTRACTION_EMPTY"


AuthenticRecordType = Literal[
    "occupation",
    "skill_or_competency",
    "occupation_task",
    "assessment_rubric",
    "interview_question",
    "interview_guideline",
    "speaking_proficiency_level",
    "auxiliary_workplace_interview_transcript",
]

ALLOWED_RAW_BUCKETS = {
    "authentic-raw-commercial",
    "authentic-raw-research",
}
ALLOWED_PROCESSED_BUCKETS = {
    "authentic-processed-commercial",
    "authentic-processed-research",
}


class AuthenticSourceMetadata(BaseModel):
    """All 12 mandatory source metadata fields plus dual commercial eligibility flags."""

    source_id: str = Field(..., min_length=3)
    source_name: str = Field(..., min_length=3)
    source_url: str = Field(..., pattern=r"^https?://")
    original_file_name: str = Field(..., min_length=1)
    publication_or_update_date: str = Field(..., min_length=4)
    collection_date: str = Field(..., min_length=10)
    license: str = Field(..., min_length=2)
    language: str = Field(..., min_length=2)
    data_collection_method: str = Field(..., min_length=3)
    authenticity_type: AuthenticClass
    human_generated_or_official: str = Field(..., min_length=3)
    verification_status: AuthenticVerificationStatus

    track: AuthenticTrack = AuthenticTrack.PENDING_REVIEW
    license_allows_commercial: bool = False
    project_commercial_approved: bool = False
    commercial_allowed: bool = False
    domain_scope: str = Field(..., min_length=3)

    @model_validator(mode="after")
    def enforce_governance_invariants(self) -> "AuthenticSourceMetadata":
        if self.authenticity_type == AuthenticClass.E:
            if (
                self.commercial_allowed
                or self.license_allows_commercial
                or self.project_commercial_approved
                or self.track != AuthenticTrack.REJECTED_CLASS_E
            ):
                raise ValueError(
                    "Policy violation: Class E sources must be REJECTED_CLASS_E with all commercial flags false."
                )

        if self.project_commercial_approved and not self.license_allows_commercial:
            raise ValueError(
                "Policy violation: project_commercial_approved cannot be true when license_allows_commercial is false."
            )

        expected_commercial = (
            self.license_allows_commercial
            and self.project_commercial_approved
            and self.track == AuthenticTrack.TRACK_A_COMMERCIAL
        )
        if self.commercial_allowed != expected_commercial:
            raise ValueError(
                "Policy violation: commercial_allowed must equal (license_allows_commercial AND project_commercial_approved AND track == TRACK_A_COMMERCIAL)."
            )

        if self.track == AuthenticTrack.TRACK_A_COMMERCIAL:
            if not self.commercial_allowed:
                raise ValueError(
                    "Policy violation: TRACK_A_COMMERCIAL requires both license_allows_commercial=true and project_commercial_approved=true."
                )
            if self.verification_status not in (
                AuthenticVerificationStatus.VERIFIED_APPROVED,
                AuthenticVerificationStatus.BLOCKED_WAF_MANUAL_DOWNLOAD,
            ):
                raise ValueError(
                    f"Policy violation: TRACK_A_COMMERCIAL requires VERIFIED_APPROVED status, got {self.verification_status}."
                )

        if self.track in (AuthenticTrack.TRACK_B_RESEARCH_ONLY, AuthenticTrack.PENDING_REVIEW):
            if self.commercial_allowed or self.project_commercial_approved:
                raise ValueError(
                    f"Policy violation: track {self.track.value} cannot have commercial_allowed or project_commercial_approved set to true."
                )

        return self


class CanonicalAuthenticRecord(AuthenticSourceMetadata):
    """Canonical normalized record emitted by FastAPI for MinIO JSONL & PostgreSQL projection."""

    record_id: str = Field(..., min_length=4)
    record_type: AuthenticRecordType

    # Verbatim original content preservation (NEVER overwritten)
    original_language: str = Field(..., min_length=2)
    original_title: Optional[str] = None
    original_text: str = Field(..., min_length=1)
    original_text_sha256: str = Field(..., pattern=r"^[a-f0-9]{64}$")
    original_record_ref: str = Field(..., min_length=1)

    # Raw artifact cryptographic traceability
    raw_artifact_id: str = Field(..., min_length=1)
    raw_s3_bucket: str = Field(..., min_length=3)
    raw_s3_key: str = Field(..., min_length=1)
    raw_file_sha256: str = Field(..., pattern=r"^[a-f0-9]{64}$")

    # Structured normalized fields (strictly separate from original_text)
    normalized_fields: Dict[str, Any] = Field(default_factory=dict)

    @model_validator(mode="after")
    def enforce_record_invariants(self) -> "CanonicalAuthenticRecord":
        if not self.original_text.strip():
            raise ValueError("Policy violation: original_text cannot be empty or whitespace-only.")
        if self.authenticity_type == AuthenticClass.E:
            raise ValueError("Policy violation: Class E records cannot enter canonical datasets.")
        if (
            self.record_type == "auxiliary_workplace_interview_transcript"
            and self.track != AuthenticTrack.TRACK_B_RESEARCH_ONLY
        ):
            raise ValueError(
                "Policy violation: auxiliary workplace interview transcripts must stay in TRACK_B_RESEARCH_ONLY."
            )
        if self.raw_s3_bucket not in ALLOWED_RAW_BUCKETS:
            raise ValueError(f"Policy violation: unauthorized raw_s3_bucket '{self.raw_s3_bucket}'.")
        if (
            self.track == AuthenticTrack.TRACK_A_COMMERCIAL
            and self.raw_s3_bucket != "authentic-raw-commercial"
        ):
            raise ValueError(
                "Track isolation violation: TRACK_A_COMMERCIAL record must trace to authentic-raw-commercial."
            )
        if (
            self.track == AuthenticTrack.TRACK_B_RESEARCH_ONLY
            and self.raw_s3_bucket != "authentic-raw-research"
        ):
            raise ValueError(
                "Track isolation violation: TRACK_B_RESEARCH_ONLY record must trace to authentic-raw-research."
            )
        return self


class QuarantinedRecord(BaseModel):
    """Explicit quarantine entry for rejected, malformed, or exact-duplicate records (never silently dropped).

    Duplicate detection uses EXACT record_id or EXACT cryptographic SHA-256 content equality only
    (never semantic similarity).
    """

    quarantine_id: str
    source_id: str
    raw_artifact_id: str
    raw_file_sha256: str
    raw_record_ref: str
    source_row_number: Optional[int] = None
    duplicate_record_id: Optional[str] = None
    duplicate_of_record_id: Optional[str] = None
    exact_match_only: bool = True
    reason_code: QuarantineReasonCode
    error_detail: str
    original_raw_text: Optional[str] = None
    raw_snippet: Optional[str] = None


class AuthenticIngestRequest(BaseModel):
    job_id: str = Field(..., min_length=3)
    source_metadata: AuthenticSourceMetadata
    file_format: SupportedFileFormat
    source_adapter: SourceAdapterType
    raw_artifact_id: str = Field(..., min_length=1)
    raw_s3_bucket: str = Field(..., min_length=3)
    raw_s3_key: str = Field(..., min_length=1)
    expected_sha256: str = Field(..., pattern=r"^[a-f0-9]{64}$")

    # Optional S3 persistence target for canonical JSONL output
    target_processed_bucket: Optional[str] = None
    target_processed_key: Optional[str] = None

    # Optional inline base64 payload (used when NestJS streams bytes directly or in offline tests)
    inline_base64_content: Optional[str] = None

    # Optional record return controls (bounded to avoid oversized HTTP responses)
    return_records: bool = True
    max_returned_records: int = Field(default=5000, ge=0, le=50000)

    # Generic adapter column/field overrides (optional)
    text_field: Optional[str] = None
    title_field: Optional[str] = None
    id_field: Optional[str] = None
    default_record_type: AuthenticRecordType = "occupation"


class AuthenticIngestResponse(BaseModel):
    job_id: str
    status: ProcessingJobStatus
    source_id: str
    track: AuthenticTrack
    license_allows_commercial: bool
    project_commercial_approved: bool
    commercial_allowed: bool
    verified_raw_sha256: str
    raw_size_bytes: int
    total_extracted: int
    valid_record_count: int
    quarantined_record_count: int
    duplicate_record_count: int
    language_distribution: Dict[str, int] = Field(default_factory=dict)
    pii_pattern_hits: Dict[str, int] = Field(default_factory=dict)
    processed_s3_uri: Optional[str] = None
    processed_sha256: Optional[str] = None
    quarantine_s3_uri: Optional[str] = None
    records: List[CanonicalAuthenticRecord] = Field(default_factory=list)
    quarantined_records: List[QuarantinedRecord] = Field(default_factory=list)
    errors: List[str] = Field(default_factory=list)
    attempt_number: int = 1
    started_at_utc: str
    completed_at_utc: str


class AuthenticValidateRequest(BaseModel):
    expected_track: AuthenticTrack
    require_commercial_eligibility: bool = False
    records: Optional[List[Dict[str, Any]]] = None
    jsonl_content: Optional[str] = None


class AuthenticValidateResponse(BaseModel):
    overall_pass: bool
    expected_track: AuthenticTrack
    require_commercial_eligibility: bool
    total_inspected: int
    valid_count: int
    invalid_count: int
    duplicate_count: int
    track_violation_count: int
    commercial_eligibility_violation_count: int
    pii_pattern_hits: Dict[str, int] = Field(default_factory=dict)
    language_distribution: Dict[str, int] = Field(default_factory=dict)
    quarantined_records: List[QuarantinedRecord] = Field(default_factory=list)
    errors: List[str] = Field(default_factory=list)


class ProcessingJobStatusResponse(BaseModel):
    job_id: str
    source_id: str
    track: AuthenticTrack
    status: ProcessingJobStatus
    attempt_number: int
    total_extracted: int
    valid_record_count: int
    quarantined_record_count: int
    duplicate_record_count: int
    verified_raw_sha256: Optional[str] = None
    processed_s3_uri: Optional[str] = None
    errors: List[str] = Field(default_factory=list)
    started_at_utc: str
    completed_at_utc: Optional[str] = None
