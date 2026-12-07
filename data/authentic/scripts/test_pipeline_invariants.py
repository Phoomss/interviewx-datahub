"""Automated pytest suite verifying strict InterviewX DataHub Authentic Data Policy invariants."""

from __future__ import annotations

import json
from pathlib import Path
import pytest
from pydantic import ValidationError

from schema import (
    AuthenticityType,
    DataTrack,
    NormalizedAuthenticRecord,
    SourceInventoryEntry,
    VerificationStatus,
)

ROOT = Path(__file__).resolve().parents[1]


def _base_meta() -> dict:
    return {
        "source_id": "SRC-TEST-01",
        "source_name": "Test Official Source",
        "source_url": "https://example.gov/data",
        "original_file_name": "sample.csv",
        "publication_or_update_date": "2026-01",
        "collection_date": "2026-12-06",
        "license": "CC BY 4.0",
        "language": "en",
        "data_collection_method": "Direct official download",
        "authenticity_type": AuthenticityType.A_OFFICIAL_OCCUPATIONAL,
        "human_generated_or_official": "Official government dataset",
        "verification_status": VerificationStatus.VERIFIED_APPROVED,
        "attribution_requirement": "Cite source",
        "modification_requirement": "Mark changes",
        "domain_scope": "occupational_standards",
        "interviewx_categories": ["job_role_taxonomy"],
        "download_method": "direct_http",
    }


def test_class_e_cannot_be_approved_or_commercial() -> None:
    data = _base_meta()
    data["authenticity_type"] = AuthenticityType.E_UNVERIFIED_OR_UNKNOWN
    data["track"] = DataTrack.TRACK_A_COMMERCIAL
    data["commercial_allowed"] = True
    with pytest.raises(ValidationError):
        SourceInventoryEntry.model_validate(data)


def test_track_b_cannot_be_commercial_allowed() -> None:
    data = _base_meta()
    data["authenticity_type"] = AuthenticityType.B_REAL_HUMAN_PARTICIPANT
    data["track"] = DataTrack.TRACK_B_RESEARCH_ONLY
    data["verification_status"] = VerificationStatus.VERIFIED_RESEARCH_ONLY_GATED
    data["commercial_allowed"] = True
    with pytest.raises(ValidationError):
        SourceInventoryEntry.model_validate(data)


def test_pending_review_cannot_be_commercial_allowed() -> None:
    data = _base_meta()
    data["track"] = DataTrack.PENDING_REVIEW
    data["verification_status"] = VerificationStatus.PENDING_LICENSE_REVIEW
    data["commercial_allowed"] = True
    with pytest.raises(ValidationError):
        SourceInventoryEntry.model_validate(data)


def test_auxiliary_anthropic_cannot_enter_track_a_record() -> None:
    with pytest.raises(ValidationError):
        NormalizedAuthenticRecord(
            source_id="SRC-B-ANTHROPIC-AUX",
            source_name="AnthropicInterviewer",
            source_url="https://huggingface.co/datasets/Anthropic/AnthropicInterviewer",
            original_file_name="workforce_transcripts.csv",
            publication_or_update_date="2025",
            collection_date="2026-12-06",
            license="CC-BY",
            language="en",
            data_collection_method="HF CSV",
            authenticity_type=AuthenticityType.B_REAL_HUMAN_PARTICIPANT,
            human_generated_or_official="Real human participants",
            verification_status=VerificationStatus.VERIFIED_AUXILIARY_RESEARCH_ONLY,
            record_id="AUX-TEST-1",
            record_type="auxiliary_workplace_interview_transcript",
            track=DataTrack.TRACK_A_COMMERCIAL,
            commercial_allowed=True,
            domain_scope="workplace_ai_adoption",
            original_language="en",
            original_text="Sample transcript text",
            original_record_ref="row=1",
            raw_file_relative_path="raw/track_b_research_only/auxiliary_anthropic_interviewer/workforce_transcripts.csv",
            raw_file_sha256="a" * 64,
        )


def test_committed_manifests_and_validation_passed() -> None:
    val = json.loads((ROOT / "manifests" / "validation_results.json").read_text(encoding="utf-8"))
    assert val["overall_pass"] is True
    assert val["checksum_failures"] == []
    assert val["track_a_commercial"]["total_records"] > 40000
    assert val["track_a_commercial"]["separation_violations"] == []
    assert val["track_b_research_only"]["separation_violations"] == []
    assert "SRC-B-ANTHROPIC-AUX" not in val["track_a_commercial"]["by_source"]
    assert val["track_a_commercial"]["by_language"]["th"] > 3000
    assert val["track_b_research_only"]["by_source"]["SRC-B-ANTHROPIC-AUX"] == 1250
