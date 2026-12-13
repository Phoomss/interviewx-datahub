"""Strict Pydantic v2 schemas for InterviewX DataHub Authentic Data Collection Pipeline.

Enforces:
- All 12 mandatory source metadata fields on every source & normalized record
- Verbatim preservation of original text and original language
- Explicit commercial_allowed flag (defaults fail-closed to False)
- Strict separation of Track A (commercial-safe) vs Track B (research-only)
- Rejection of Class E (unverified/unknown origin) from approved datasets
"""

from __future__ import annotations

from datetime import date, datetime
from enum import Enum
from typing import Any, Literal, Optional
from pydantic import BaseModel, Field, field_validator, model_validator


class AuthenticityType(str, Enum):
    A_OFFICIAL_OCCUPATIONAL = "A"
    B_REAL_HUMAN_PARTICIPANT = "B"
    C_EXPERT_ASSESSMENT = "C"
    D_ACADEMIC_RESEARCH = "D"
    E_UNVERIFIED_OR_UNKNOWN = "E"


class DataTrack(str, Enum):
    TRACK_A_COMMERCIAL = "TRACK_A_COMMERCIAL"
    TRACK_B_RESEARCH_ONLY = "TRACK_B_RESEARCH_ONLY"
    PENDING_REVIEW = "PENDING_REVIEW"
    REJECTED_CLASS_E = "REJECTED_CLASS_E"


class VerificationStatus(str, Enum):
    VERIFIED_APPROVED = "VERIFIED_APPROVED"
    VERIFIED_RESEARCH_ONLY_GATED = "VERIFIED_RESEARCH_ONLY_GATED"
    VERIFIED_AUXILIARY_RESEARCH_ONLY = "VERIFIED_AUXILIARY_RESEARCH_ONLY"
    PENDING_LICENSE_REVIEW = "PENDING_LICENSE_REVIEW"
    BLOCKED_WAF_MANUAL_DOWNLOAD = "BLOCKED_WAF_MANUAL_DOWNLOAD"
    REJECTED_UNVERIFIED_OR_SYNTHETIC = "REJECTED_UNVERIFIED_OR_SYNTHETIC"


class SourceMetadata12(BaseModel):
    """The 12 mandatory source metadata fields required on every source and record."""

    source_id: str = Field(..., min_length=3)
    source_name: str = Field(..., min_length=3)
    source_url: str = Field(..., pattern=r"^https?://")
    original_file_name: str = Field(..., min_length=1)
    publication_or_update_date: str = Field(..., min_length=4)
    collection_date: str = Field(..., min_length=10)
    license: str = Field(..., min_length=2)
    language: str = Field(..., min_length=2)
    data_collection_method: str = Field(..., min_length=3)
    authenticity_type: AuthenticityType
    human_generated_or_official: str = Field(..., min_length=3)
    verification_status: VerificationStatus


class SourceInventoryEntry(SourceMetadata12):
    """Full source inventory entry with licensing, commercial gate, and track assignment."""

    track: DataTrack
    commercial_allowed: bool = False
    license_url: Optional[str] = None
    code_license_if_separate: Optional[str] = None
    attribution_requirement: str
    modification_requirement: str
    domain_scope: str
    interviewx_categories: list[str]
    download_method: Literal[
        "direct_http",
        "official_rest_api",
        "manual_portal_or_browser",
        "gated_dua_application",
        "not_permitted",
    ]
    download_urls: list[str] = Field(default_factory=list)
    raw_relative_dir: Optional[str] = None
    notes: str = ""

    @model_validator(mode="after")
    def enforce_policy_invariants(self) -> "SourceInventoryEntry":
        # Rule 1: Class E can NEVER be approved or commercially allowed.
        if self.authenticity_type == AuthenticityType.E_UNVERIFIED_OR_UNKNOWN:
            if self.commercial_allowed:
                raise ValueError("Policy violation: Class E sources cannot have commercial_allowed=True.")
            if self.track != DataTrack.REJECTED_CLASS_E:
                raise ValueError("Policy violation: Class E sources must have track=REJECTED_CLASS_E.")
            if self.verification_status != VerificationStatus.REJECTED_UNVERIFIED_OR_SYNTHETIC:
                raise ValueError("Policy violation: Class E sources cannot be approved.")

        # Rule 2: Track A requires commercial_allowed=True and verified status.
        if self.track == DataTrack.TRACK_A_COMMERCIAL:
            if not self.commercial_allowed:
                raise ValueError("Policy violation: TRACK_A_COMMERCIAL requires verified commercial_allowed=True.")
            if self.verification_status not in (
                VerificationStatus.VERIFIED_APPROVED,
                VerificationStatus.BLOCKED_WAF_MANUAL_DOWNLOAD,
            ):
                raise ValueError(f"Policy violation: Invalid verification_status {self.verification_status} for Track A.")

        # Rule 3: Track B and Pending Review must NEVER have commercial_allowed=True.
        if self.track in (DataTrack.TRACK_B_RESEARCH_ONLY, DataTrack.PENDING_REVIEW):
            if self.commercial_allowed:
                raise ValueError(f"Policy violation: {self.track} MUST have commercial_allowed=False.")

        return self


class NormalizedAuthenticRecord(SourceMetadata12):
    """Schema for every normalized record written to data/authentic/processed/*.jsonl."""

    record_id: str = Field(..., min_length=4)
    record_type: Literal[
        "occupation",
        "skill_or_competency",
        "occupation_task",
        "assessment_rubric",
        "interview_question",
        "interview_guideline",
        "speaking_proficiency_level",
        "auxiliary_workplace_interview_transcript",
    ]
    track: DataTrack
    commercial_allowed: bool
    domain_scope: str

    # Verbatim original content preservation (NEVER overwritten)
    original_language: str = Field(..., min_length=2)
    original_title: Optional[str] = None
    original_text: str = Field(..., min_length=1)
    original_record_ref: str = Field(..., min_length=1)

    # Raw-file cryptographic traceability
    raw_file_relative_path: str = Field(..., min_length=3)
    raw_file_sha256: str = Field(..., pattern=r"^[a-f0-9]{64}$")

    # Normalized structured payload (separate from original_text)
    normalized_fields: dict[str, Any] = Field(default_factory=dict)

    @model_validator(mode="after")
    def enforce_record_invariants(self) -> "NormalizedAuthenticRecord":
        if self.authenticity_type == AuthenticityType.E_UNVERIFIED_OR_UNKNOWN:
            raise ValueError("Policy violation: Class E record cannot enter normalized dataset.")
        if self.track == DataTrack.TRACK_A_COMMERCIAL and not self.commercial_allowed:
            raise ValueError("Policy violation: Track A record must have commercial_allowed=True.")
        if self.track == DataTrack.TRACK_B_RESEARCH_ONLY and self.commercial_allowed:
            raise ValueError("Policy violation: Track B record must have commercial_allowed=False.")
        if self.record_type == "auxiliary_workplace_interview_transcript" and self.track != DataTrack.TRACK_B_RESEARCH_ONLY:
            raise ValueError("Policy violation: Auxiliary AnthropicInterviewer transcripts must stay in TRACK_B_RESEARCH_ONLY.")
        return self


class ChecksumRecord(BaseModel):
    relative_path: str
    original_file_name: str
    source_id: str
    track: DataTrack
    commercial_allowed: bool
    size_bytes: int = Field(..., ge=0)
    sha256: str = Field(..., pattern=r"^[a-f0-9]{64}$")
    recorded_at: str
