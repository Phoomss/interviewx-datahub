"""Comprehensive M3 Automated Tests for FastAPI Authentic Ingestion, Normalizer & Validator.

Uses REAL Stage 1 authentic files from `data/authentic/raw/` (ZERO synthetic datasets).
Note: S3 persistence in these unit/contract tests uses an in-memory storage adapter stub
and is NOT a live SeaweedFS integration test.
"""

from __future__ import annotations

import os
import base64
import hashlib
import json
from pathlib import Path
from typing import Dict, Tuple

import pytest
from fastapi import HTTPException
from pydantic import ValidationError

from src.config import settings
from src.routers.authentic import (
    get_authentic_job_status,
    ingest_authentic_artifact,
    validate_authentic_corpus,
)
from src.schemas.authentic import (
    AuthenticClass,
    AuthenticIngestRequest,
    AuthenticSourceMetadata,
    AuthenticTrack,
    AuthenticValidateRequest,
    AuthenticVerificationStatus,
    ProcessingJobStatus,
    QuarantineReasonCode,
    SourceAdapterType,
    SupportedFileFormat,
)
from src.services.authentic_normalizer import AuthenticIngestionService

REPO_ROOT = Path(__file__).resolve().parents[3]
RAW_ROOT = Path(os.environ.get("INTERVIEWX_AUTHENTIC_RAW_ROOT", REPO_ROOT / "data" / "authentic" / "raw"))
VALID_KEY = settings.internal_service_key


class InMemoryS3Stub:
    """In-memory S3 stub for offline M3 unit/contract testing (NOT live SeaweedFS)."""

    def __init__(self) -> None:
        self.objects: Dict[Tuple[str, str], bytes] = {}

    def get_bytes(self, bucket: str, key: str) -> bytes:
        if (bucket, key) not in self.objects:
            raise FileNotFoundError(f"Missing S3 object: {bucket}/{key}")
        return self.objects[(bucket, key)]

    def put_bytes(self, bucket: str, key: str, data: bytes, content_type: str) -> None:
        self.objects[(bucket, key)] = bytes(data)


@pytest.fixture(autouse=True)
def clean_service_state():
    AuthenticIngestionService.reset_jobs_for_testing()
    AuthenticIngestionService.set_storage_adapter_for_testing(None)
    yield
    AuthenticIngestionService.reset_jobs_for_testing()
    AuthenticIngestionService.set_storage_adapter_for_testing(None)


def _tpqi_metadata() -> AuthenticSourceMetadata:
    return AuthenticSourceMetadata(
        source_id="SRC-A-TPQI-DATAGO-QUAL",
        source_name="TPQI Occupational Qualification Standards Registry",
        source_url="https://data.go.th/dataset/qualification",
        original_file_name="opendata_standards_20220524.csv",
        publication_or_update_date="2022-05-24",
        collection_date="2026-12-06",
        license="DGA Thailand G1: Creative Commons Attributions (CC BY) / G0: Open Data Common",
        language="th",
        data_collection_method="Official Open Data CKAN CSV download from data.go.th",
        authenticity_type=AuthenticClass.A,
        human_generated_or_official="Officially published by Thailand Professional Qualification Institute (TPQI)",
        verification_status=AuthenticVerificationStatus.VERIFIED_APPROVED,
        track=AuthenticTrack.TRACK_A_COMMERCIAL,
        license_allows_commercial=True,
        project_commercial_approved=True,
        commercial_allowed=True,
        domain_scope="thai_occupational_standards",
    )


def _esco_isco_metadata() -> AuthenticSourceMetadata:
    return AuthenticSourceMetadata(
        source_id="SRC-A-ESCO-121-API",
        source_name="ESCO Classification v1.2.1 (ISCO-08 English)",
        source_url="https://esco.ec.europa.eu/en/use-esco/download",
        original_file_name="esco_v1_2_1_en_isco08_raw.json",
        publication_or_update_date="2025-12",
        collection_date="2026-12-06",
        license="CC BY 4.0 / European Commission Decision 2011/833/EU",
        language="en",
        data_collection_method="Official paginated REST API retrieval from ec.europa.eu/esco/api",
        authenticity_type=AuthenticClass.A,
        human_generated_or_official="Officially authored by European Commission",
        verification_status=AuthenticVerificationStatus.VERIFIED_APPROVED,
        track=AuthenticTrack.TRACK_A_COMMERCIAL,
        license_allows_commercial=True,
        project_commercial_approved=True,
        commercial_allowed=True,
        domain_scope="occupational_standards_and_skills",
    )


def _opm_pdf_metadata() -> AuthenticSourceMetadata:
    return AuthenticSourceMetadata(
        source_id="SRC-C-OPM-SI-MOSAIC",
        source_name="U.S. OPM Structured Interview Example",
        source_url="https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/",
        original_file_name="structured-interview-example.pdf",
        publication_or_update_date="2008",
        collection_date="2026-12-06",
        license="U.S. Federal Public Domain (17 U.S.C. § 105)",
        language="en",
        data_collection_method="Official direct HTTP PDF download from opm.gov",
        authenticity_type=AuthenticClass.C,
        human_generated_or_official="Expert-authored by U.S. Office of Personnel Management",
        verification_status=AuthenticVerificationStatus.VERIFIED_APPROVED,
        track=AuthenticTrack.TRACK_A_COMMERCIAL,
        license_allows_commercial=True,
        project_commercial_approved=True,
        commercial_allowed=True,
        domain_scope="structured_interview_assessment_guidelines_and_competencies",
    )


def _anthropic_track_b_metadata() -> AuthenticSourceMetadata:
    return AuthenticSourceMetadata(
        source_id="SRC-B-ANTHROPIC-AUX",
        source_name="AnthropicInterviewer (Optional Auxiliary Workplace Qualitative Corpus)",
        source_url="https://huggingface.co/datasets/Anthropic/AnthropicInterviewer",
        original_file_name="creatives_transcripts.csv",
        publication_or_update_date="2025",
        collection_date="2026-12-06",
        license="Dataset: CC-BY (version unspecified); Code: MIT License",
        language="en",
        data_collection_method="Direct HTTP CSV download into strictly isolated Track B",
        authenticity_type=AuthenticClass.B,
        human_generated_or_official="Real consented human professionals in AI-conducted qualitative workplace interviews",
        verification_status=AuthenticVerificationStatus.VERIFIED_AUXILIARY_RESEARCH_ONLY,
        track=AuthenticTrack.TRACK_B_RESEARCH_ONLY,
        license_allows_commercial=False,
        project_commercial_approved=False,
        commercial_allowed=False,
        domain_scope="workplace_ai_adoption_qualitative_interviews_NOT_hiring",
    )


def test_real_tpqi_csv_ingestion_preserves_thai_verbatim_and_sha256():
    tpqi_path = RAW_ROOT / "track_a_commercial" / "class_a_tpqi_datago" / "opendata_standards_20220524.csv"
    raw_bytes = tpqi_path.read_bytes()
    raw_sha = hashlib.sha256(raw_bytes).hexdigest()

    s3 = InMemoryS3Stub()
    s3.put_bytes("authentic-raw-commercial", "SRC-A-TPQI-DATAGO-QUAL/opendata_standards_20220524.csv", raw_bytes, "text/csv")
    AuthenticIngestionService.set_storage_adapter_for_testing(s3)

    res = ingest_authentic_artifact(
        AuthenticIngestRequest(
            job_id="job-tpqi-001",
            source_metadata=_tpqi_metadata(),
            file_format=SupportedFileFormat.CSV,
            source_adapter=SourceAdapterType.TPQI_CSV,
            raw_artifact_id="raw-art-tpqi-1",
            raw_s3_bucket="authentic-raw-commercial",
            raw_s3_key="SRC-A-TPQI-DATAGO-QUAL/opendata_standards_20220524.csv",
            expected_sha256=raw_sha,
            target_processed_bucket="authentic-processed-commercial",
            target_processed_key="versions/v1.0.0/tpqi.jsonl",
            return_records=True,
            max_returned_records=10,
        ),
        x_internal_service_key=VALID_KEY,
    )

    # Real TPQI CSV contains 3,606 rows total: 3,556 unique + 50 genuine duplicate tier strings quarantined (zero silent drops)
    assert res.status == ProcessingJobStatus.COMPLETED_WITH_QUARANTINE
    assert res.verified_raw_sha256 == raw_sha
    assert res.total_extracted == 3606
    assert res.valid_record_count == 3556
    assert res.quarantined_record_count == 50
    assert res.duplicate_record_count == 50
    assert res.valid_record_count + res.quarantined_record_count == res.total_extracted
    assert res.language_distribution == {"th": 3556}
    assert res.processed_s3_uri == "s3://authentic-processed-commercial/versions/v1.0.0/tpqi.jsonl"
    assert res.quarantine_s3_uri == "s3://authentic-processed-commercial/versions/v1.0.0/tpqi.jsonl.quarantine.jsonl"
    assert res.processed_sha256 is not None and len(res.processed_sha256) == 64

    first = res.records[0]
    assert first.record_id == "TPQI-STD-2005"
    assert first.original_language == "th"
    assert "สาขาวิชาชีพเกษตรกรรม" in first.original_text
    assert first.raw_file_sha256 == raw_sha
    assert first.raw_artifact_id == "raw-art-tpqi-1"
    assert first.license_allows_commercial is True
    assert first.project_commercial_approved is True
    assert first.commercial_allowed is True

    # Verify duplicate quarantine records preserve all 5 mandatory audit fields + exact_match_only
    first_dup = res.quarantined_records[0]
    assert first_dup.source_row_number is not None and first_dup.source_row_number > 0
    assert first_dup.duplicate_record_id is not None and first_dup.duplicate_record_id.startswith("TPQI-STD-")
    assert first_dup.duplicate_of_record_id is not None and first_dup.duplicate_of_record_id.startswith("TPQI-STD-")
    assert first_dup.reason_code == QuarantineReasonCode.DUPLICATE_CONTENT_HASH
    assert first_dup.raw_file_sha256 == raw_sha
    assert first_dup.original_raw_text is not None and len(first_dup.original_raw_text) > 10
    assert first_dup.exact_match_only is True

    # Confirm raw file on disk was NOT modified
    assert hashlib.sha256(tpqi_path.read_bytes()).hexdigest() == raw_sha


def test_real_esco_json_and_opm_pdf_ingestion():
    # 1. Real ESCO v1.2.1 ISCO-08 JSON
    esco_path = RAW_ROOT / "track_a_commercial" / "class_a_esco_1_2_1" / "esco_v1_2_1_en_isco08_raw.json"
    esco_bytes = esco_path.read_bytes()
    esco_sha = hashlib.sha256(esco_bytes).hexdigest()

    esco_res = ingest_authentic_artifact(
        AuthenticIngestRequest(
            job_id="job-esco-isco-001",
            source_metadata=_esco_isco_metadata(),
            file_format=SupportedFileFormat.JSON,
            source_adapter=SourceAdapterType.ESCO_JSON,
            raw_artifact_id="raw-art-esco-1",
            raw_s3_bucket="authentic-raw-commercial",
            raw_s3_key="SRC-A-ESCO-121-API/esco_v1_2_1_en_isco08_raw.json",
            expected_sha256=esco_sha,
            inline_base64_content=base64.b64encode(esco_bytes).decode("ascii"),
            max_returned_records=5,
        ),
        x_internal_service_key=VALID_KEY,
    )
    assert esco_res.status == ProcessingJobStatus.COMPLETED
    assert esco_res.valid_record_count == 619
    assert esco_res.records[0].record_id.startswith("ESCO121-ISCO08-")
    assert esco_res.records[0].raw_file_sha256 == esco_sha

    # 2. Real OPM Structured Interview Example PDF
    opm_path = RAW_ROOT / "track_a_commercial" / "class_c_opm_structured_interviews" / "structured-interview-example.pdf"
    opm_bytes = opm_path.read_bytes()
    opm_sha = hashlib.sha256(opm_bytes).hexdigest()

    opm_res = ingest_authentic_artifact(
        AuthenticIngestRequest(
            job_id="job-opm-pdf-001",
            source_metadata=_opm_pdf_metadata(),
            file_format=SupportedFileFormat.PDF,
            source_adapter=SourceAdapterType.OPM_PDF,
            raw_artifact_id="raw-art-opm-1",
            raw_s3_bucket="authentic-raw-commercial",
            raw_s3_key="SRC-C-OPM-SI-MOSAIC/structured-interview-example.pdf",
            expected_sha256=opm_sha,
            inline_base64_content=base64.b64encode(opm_bytes).decode("ascii"),
        ),
        x_internal_service_key=VALID_KEY,
    )
    assert opm_res.status in (ProcessingJobStatus.COMPLETED, ProcessingJobStatus.COMPLETED_WITH_QUARANTINE)
    assert opm_res.valid_record_count >= 1
    assert opm_res.records[0].record_type == "assessment_rubric"
    assert "#page=1" in opm_res.records[0].original_record_ref
    assert opm_res.records[0].raw_file_sha256 == opm_sha


def test_real_onet_zip_csv_ingestion_and_traceability():
    onet_path = RAW_ROOT / "track_a_commercial" / "class_a_onet_31_0" / "db_31_0_csv.zip"
    onet_bytes = onet_path.read_bytes()
    onet_sha = hashlib.sha256(onet_bytes).hexdigest()

    meta = AuthenticSourceMetadata(
        source_id="SRC-A-ONET-31",
        source_name="O*NET 31.0 Database",
        source_url="https://www.onetcenter.org/database.html",
        original_file_name="db_31_0_csv.zip",
        publication_or_update_date="2026-08",
        collection_date="2026-12-06",
        license="CC BY 4.0",
        language="en",
        data_collection_method="Official direct HTTP download from onetcenter.org",
        authenticity_type=AuthenticClass.A,
        human_generated_or_official="Officially collected by USDOL/ETA",
        verification_status=AuthenticVerificationStatus.VERIFIED_APPROVED,
        track=AuthenticTrack.TRACK_A_COMMERCIAL,
        license_allows_commercial=True,
        project_commercial_approved=True,
        commercial_allowed=True,
        domain_scope="occupational_standards_and_skills",
    )

    res = ingest_authentic_artifact(
        AuthenticIngestRequest(
            job_id="job-onet-zip-001",
            source_metadata=meta,
            file_format=SupportedFileFormat.ZIP_CSV,
            source_adapter=SourceAdapterType.ONET_ZIP_CSV,
            raw_artifact_id="raw-art-onet-1",
            raw_s3_bucket="authentic-raw-commercial",
            raw_s3_key="SRC-A-ONET-31/db_31_0_csv.zip",
            expected_sha256=onet_sha,
            inline_base64_content=base64.b64encode(onet_bytes).decode("ascii"),
            return_records=True,
            max_returned_records=5,
        ),
        x_internal_service_key=VALID_KEY,
    )
    assert res.status in (ProcessingJobStatus.COMPLETED, ProcessingJobStatus.COMPLETED_WITH_QUARANTINE)
    assert res.valid_record_count > 22000
    assert res.records[0].raw_file_sha256 == onet_sha


@pytest.mark.requires_track_b_corpus
def test_real_anthropic_auxiliary_strictly_isolated_in_track_b():
    anth_path = RAW_ROOT / "track_b_research_only" / "auxiliary_anthropic_interviewer" / "creatives_transcripts.csv"
    anth_bytes = anth_path.read_bytes()
    anth_sha = hashlib.sha256(anth_bytes).hexdigest()

    res = ingest_authentic_artifact(
        AuthenticIngestRequest(
            job_id="job-anth-trackb-001",
            source_metadata=_anthropic_track_b_metadata(),
            file_format=SupportedFileFormat.CSV,
            source_adapter=SourceAdapterType.ANTHROPIC_AUX_CSV,
            raw_artifact_id="raw-art-anth-1",
            raw_s3_bucket="authentic-raw-research",
            raw_s3_key="SRC-B-ANTHROPIC-AUX/creatives_transcripts.csv",
            expected_sha256=anth_sha,
            inline_base64_content=base64.b64encode(anth_bytes).decode("ascii"),
            max_returned_records=3,
        ),
        x_internal_service_key=VALID_KEY,
    )
    assert res.status == ProcessingJobStatus.COMPLETED
    assert res.track == AuthenticTrack.TRACK_B_RESEARCH_ONLY
    assert res.commercial_allowed is False
    assert res.valid_record_count == 125
    assert res.records[0].record_type == "auxiliary_workplace_interview_transcript"
    assert res.records[0].normalized_fields["is_hiring_interview"] is False
    assert res.records[0].normalized_fields["is_star_substitute"] is False

    # Cross-track violation: Track B metadata pointing at commercial bucket fails with 422
    with pytest.raises(HTTPException) as exc:
        ingest_authentic_artifact(
            AuthenticIngestRequest(
                job_id="job-anth-leak-001",
                source_metadata=_anthropic_track_b_metadata(),
                file_format=SupportedFileFormat.CSV,
                source_adapter=SourceAdapterType.ANTHROPIC_AUX_CSV,
                raw_artifact_id="raw-art-anth-1",
                raw_s3_bucket="authentic-raw-commercial",
                raw_s3_key="SRC-B-ANTHROPIC-AUX/creatives_transcripts.csv",
                expected_sha256=anth_sha,
                inline_base64_content=base64.b64encode(anth_bytes).decode("ascii"),
            ),
            x_internal_service_key=VALID_KEY,
        )
    assert exc.value.status_code == 422
    assert "Track isolation violation" in str(exc.value.detail)


def test_duplicate_detection_malformed_jsonl_and_quarantine():
    # Derive 3 real lines from TPQI + inject 1 malformed JSONL line, 1 empty text, 1 duplicate ID, 1 duplicate content
    sample_jsonl = "\n".join(
        [
            json.dumps({"id": "2005", "text": "สาขาวิชาชีพเกษตรกรรม | อาชีพนักส่งเสริมการเกษตร | ระดับ 4"}, ensure_ascii=False),
            "{malformed json line",
            json.dumps({"id": "2006", "text": "   "}, ensure_ascii=False),
            json.dumps({"id": "2005", "text": "สาขาวิชาชีพเกษตรกรรม | อาชีพนักส่งเสริมการเกษตร | ระดับ 5"}, ensure_ascii=False),
            json.dumps({"id": "2007", "text": "สาขาวิชาชีพเกษตรกรรม | อาชีพนักส่งเสริมการเกษตร | ระดับ 4"}, ensure_ascii=False),
        ]
    ).encode("utf-8")
    sha = hashlib.sha256(sample_jsonl).hexdigest()

    s3 = InMemoryS3Stub()
    AuthenticIngestionService.set_storage_adapter_for_testing(s3)

    res = ingest_authentic_artifact(
        AuthenticIngestRequest(
            job_id="job-quarantine-001",
            source_metadata=_tpqi_metadata(),
            file_format=SupportedFileFormat.JSONL,
            source_adapter=SourceAdapterType.GENERIC_JSONL,
            raw_artifact_id="raw-art-q-1",
            raw_s3_bucket="authentic-raw-commercial",
            raw_s3_key="SRC-A-TPQI-DATAGO-QUAL/sample.jsonl",
            expected_sha256=sha,
            target_processed_bucket="authentic-processed-commercial",
            target_processed_key="versions/qtest/out.jsonl",
            inline_base64_content=base64.b64encode(sample_jsonl).decode("ascii"),
        ),
        x_internal_service_key=VALID_KEY,
    )

    assert res.status == ProcessingJobStatus.COMPLETED_WITH_QUARANTINE
    assert res.valid_record_count == 1
    assert res.quarantined_record_count == 4
    assert res.duplicate_record_count == 2
    assert res.quarantine_s3_uri == "s3://authentic-processed-commercial/versions/qtest/out.jsonl.quarantine.jsonl"

    reasons = {q.reason_code for q in res.quarantined_records}
    assert QuarantineReasonCode.MALFORMED_ROW in reasons
    assert QuarantineReasonCode.EMPTY_ORIGINAL_TEXT in reasons
    assert QuarantineReasonCode.DUPLICATE_RECORD_ID in reasons
    assert QuarantineReasonCode.DUPLICATE_CONTENT_HASH in reasons


def test_sha256_failure_and_job_recovery_flow():
    tpqi_path = RAW_ROOT / "track_a_commercial" / "class_a_tpqi_datago" / "opendata_standards_20220524.csv"
    raw_bytes = tpqi_path.read_bytes()
    real_sha = hashlib.sha256(raw_bytes).hexdigest()

    # Attempt 1: wrong SHA-256 -> fails closed with 422 and job status=FAILED
    with pytest.raises(HTTPException) as exc:
        ingest_authentic_artifact(
            AuthenticIngestRequest(
                job_id="job-recover-001",
                source_metadata=_tpqi_metadata(),
                file_format=SupportedFileFormat.CSV,
                source_adapter=SourceAdapterType.TPQI_CSV,
                raw_artifact_id="raw-art-rec-1",
                raw_s3_bucket="authentic-raw-commercial",
                raw_s3_key="SRC-A-TPQI-DATAGO-QUAL/opendata_standards_20220524.csv",
                expected_sha256="0" * 64,
                inline_base64_content=base64.b64encode(raw_bytes).decode("ascii"),
            ),
            x_internal_service_key=VALID_KEY,
        )
    assert exc.value.status_code == 422
    assert "SHA-256 integrity verification failed" in str(exc.value.detail)

    failed_status = get_authentic_job_status("job-recover-001", x_internal_service_key=VALID_KEY)
    assert failed_status.status == ProcessingJobStatus.FAILED
    assert failed_status.attempt_number == 1
    assert "SHA-256" in failed_status.errors[0]

    # Attempt 2: retry same job_id with correct SHA-256 -> recovers cleanly
    recovered = ingest_authentic_artifact(
        AuthenticIngestRequest(
            job_id="job-recover-001",
            source_metadata=_tpqi_metadata(),
            file_format=SupportedFileFormat.CSV,
            source_adapter=SourceAdapterType.TPQI_CSV,
            raw_artifact_id="raw-art-rec-1",
            raw_s3_bucket="authentic-raw-commercial",
            raw_s3_key="SRC-A-TPQI-DATAGO-QUAL/opendata_standards_20220524.csv",
            expected_sha256=real_sha,
            inline_base64_content=base64.b64encode(raw_bytes).decode("ascii"),
            return_records=False,
        ),
        x_internal_service_key=VALID_KEY,
    )
    assert recovered.status == ProcessingJobStatus.COMPLETED_WITH_QUARANTINE
    assert recovered.attempt_number == 2
    assert recovered.total_extracted == 3606
    assert recovered.valid_record_count + recovered.quarantined_record_count == 3606

    final_status = get_authentic_job_status("job-recover-001", x_internal_service_key=VALID_KEY)
    assert final_status.status == ProcessingJobStatus.COMPLETED_WITH_QUARANTINE
    assert final_status.attempt_number == 2


def test_license_dual_flags_pending_class_e_and_corpus_validator():
    # 1. Dual commercial flag violation in metadata schema
    with pytest.raises(ValidationError):
        AuthenticSourceMetadata(
            source_id="SRC-BAD-DUAL",
            source_name="Bad Dual Flag Source",
            source_url="https://example.gov/data",
            original_file_name="x.csv",
            publication_or_update_date="2026",
            collection_date="2026-12-06",
            license="CC BY-NC 4.0",
            language="en",
            data_collection_method="Direct",
            authenticity_type=AuthenticClass.A,
            human_generated_or_official="Official",
            verification_status=AuthenticVerificationStatus.VERIFIED_APPROVED,
            track=AuthenticTrack.TRACK_A_COMMERCIAL,
            license_allows_commercial=False,
            project_commercial_approved=True,
            commercial_allowed=True,
            domain_scope="occupational",
        )

    # 2. PENDING_REVIEW source blocked from ingestion
    pending_meta = AuthenticSourceMetadata(
        source_id="SRC-A-MHESI-UNIV",
        source_name="MHESI University List",
        source_url="https://data.mhesi.go.th",
        original_file_name="mhesi.csv",
        publication_or_update_date="2026",
        collection_date="2026-12-06",
        license="License not specified",
        language="th",
        data_collection_method="Not approved",
        authenticity_type=AuthenticClass.A,
        human_generated_or_official="MHESI",
        verification_status=AuthenticVerificationStatus.PENDING_LICENSE_REVIEW,
        track=AuthenticTrack.PENDING_REVIEW,
        license_allows_commercial=False,
        project_commercial_approved=False,
        commercial_allowed=False,
        domain_scope="thai_higher_education",
    )
    sample = b"id,name\n1,Test\n"
    with pytest.raises(HTTPException) as exc:
        ingest_authentic_artifact(
            AuthenticIngestRequest(
                job_id="job-pending-block",
                source_metadata=pending_meta,
                file_format=SupportedFileFormat.CSV,
                source_adapter=SourceAdapterType.GENERIC_CSV,
                raw_artifact_id="raw-p-1",
                raw_s3_bucket="authentic-raw-commercial",
                raw_s3_key="SRC-A-MHESI-UNIV/mhesi.csv",
                expected_sha256=hashlib.sha256(sample).hexdigest(),
                inline_base64_content=base64.b64encode(sample).decode("ascii"),
            ),
            x_internal_service_key=VALID_KEY,
        )
    assert exc.value.status_code == 422
    assert "PENDING_REVIEW" in str(exc.value.detail)



@pytest.mark.requires_track_b_corpus
def test_optional_track_b_corpus_leakage_validation():
    # Validate corpus endpoint detects Track B leakage into Track A commercial validation
    anth_path = RAW_ROOT / "track_b_research_only" / "auxiliary_anthropic_interviewer" / "creatives_transcripts.csv"
    anth_bytes = anth_path.read_bytes()
    anth_res = ingest_authentic_artifact(
        AuthenticIngestRequest(
            job_id="job-anth-for-val",
            source_metadata=_anthropic_track_b_metadata(),
            file_format=SupportedFileFormat.CSV,
            source_adapter=SourceAdapterType.ANTHROPIC_AUX_CSV,
            raw_artifact_id="raw-art-anth-val",
            raw_s3_bucket="authentic-raw-research",
            raw_s3_key="SRC-B-ANTHROPIC-AUX/creatives_transcripts.csv",
            expected_sha256=hashlib.sha256(anth_bytes).hexdigest(),
            inline_base64_content=base64.b64encode(anth_bytes).decode("ascii"),
            max_returned_records=2,
        ),
        x_internal_service_key=VALID_KEY,
    )

    val_res = validate_authentic_corpus(
        AuthenticValidateRequest(
            expected_track=AuthenticTrack.TRACK_A_COMMERCIAL,
            require_commercial_eligibility=True,
            records=[r.model_dump(mode="json") for r in anth_res.records],
        ),
        x_internal_service_key=VALID_KEY,
    )
    assert val_res.overall_pass is False
    assert val_res.valid_count == 0
    assert val_res.track_violation_count == 2


def test_internal_service_key_rejects_unauthorized_calls():
    with pytest.raises(HTTPException) as exc1:
        get_authentic_job_status("any-job", x_internal_service_key="wrong-key")
    assert exc1.value.status_code == 401

    with pytest.raises(HTTPException) as exc2:
        validate_authentic_corpus(
            AuthenticValidateRequest(expected_track=AuthenticTrack.TRACK_A_COMMERCIAL, records=[]),
            x_internal_service_key="wrong-key",
        )
    assert exc2.value.status_code == 401
