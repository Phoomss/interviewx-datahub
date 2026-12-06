"""Canonical Normalizer, Deduplicator, Quarantine Engine, Validator & S3 Artifact Adapter for M3.

Enforces:
- Strict Track A (Commercial) vs Track B (Research-Only) bucket and record isolation.
- Dual commercial eligibility flags (`license_allows_commercial` AND `project_commercial_approved`).
- Verbatim original_text and original_language preservation (never overwritten or AI-filled).
- Two-level duplicate detection (`DUPLICATE_RECORD_ID` and `DUPLICATE_CONTENT_HASH`).
- Explicit quarantine of every invalid, malformed, or duplicate record (zero silent drops).
- Job status tracking with failure recording and clean retry/recovery semantics.
"""

from __future__ import annotations

import base64
import hashlib
import io
import json
import re
from collections import Counter
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Protocol, Tuple

from minio import Minio
from pydantic import ValidationError

from src.config import settings
from src.schemas.authentic import (
    ALLOWED_PROCESSED_BUCKETS,
    ALLOWED_RAW_BUCKETS,
    AuthenticClass,
    AuthenticIngestRequest,
    AuthenticIngestResponse,
    AuthenticSourceMetadata,
    AuthenticTrack,
    AuthenticValidateRequest,
    AuthenticValidateResponse,
    AuthenticVerificationStatus,
    CanonicalAuthenticRecord,
    ProcessingJobStatus,
    ProcessingJobStatusResponse,
    QuarantinedRecord,
    QuarantineReasonCode,
    SourceAdapterType,
)
from src.services.authentic_extractor import (
    ExtractedItem,
    Sha256MismatchError,
    UnsupportedOrCorruptFileError,
    extract_authentic_bytes,
)

EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
THAI_ID_RE = re.compile(r"\b\d-\d{4}-\d{5}-\d{2}-\d\b")
SSN_RE = re.compile(r"\b\d{3}-\d{2}-\d{4}\b")


class S3StorageProtocol(Protocol):
    def get_bytes(self, bucket: str, key: str) -> bytes: ...
    def put_bytes(self, bucket: str, key: str, data: bytes, content_type: str) -> None: ...


class MinioS3StorageAdapter:
    """Thin MinIO/SeaweedFS S3 adapter reading scoped raw bytes and writing canonical JSONL."""

    def __init__(self) -> None:
        self._client = Minio(
            settings.minio_endpoint,
            access_key=settings.minio_root_user,
            secret_key=settings.minio_root_password,
            secure=settings.minio_use_ssl,
        )

    def get_bytes(self, bucket: str, key: str) -> bytes:
        resp = self._client.get_object(bucket, key)
        try:
            return resp.read()
        finally:
            resp.close()
            resp.release_conn()

    def put_bytes(self, bucket: str, key: str, data: bytes, content_type: str) -> None:
        if not self._client.bucket_exists(bucket):
            self._client.make_bucket(bucket)
        self._client.put_object(
            bucket,
            key,
            io.BytesIO(data),
            length=len(data),
            content_type=content_type,
        )


def _sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


ROW_NUM_RE = re.compile(r"#(?:row|line|index|page|section|occupation)=(\d+)")


def _parse_source_row_number(raw_ref: str) -> Optional[int]:
    m = ROW_NUM_RE.search(raw_ref)
    return int(m.group(1)) if m else None


def _scan_pii_patterns(text: str, counter: Counter[str]) -> None:
    if EMAIL_RE.search(text):
        counter["email_pattern"] += 1
    if THAI_ID_RE.search(text):
        counter["thai_national_id_pattern"] += 1
    if SSN_RE.search(text):
        counter["us_ssn_pattern"] += 1


class AuthenticIngestionService:
    """Stateless FastAPI processing orchestrator with in-memory job status & recovery tracking."""

    _jobs: Dict[str, ProcessingJobStatusResponse] = {}
    _storage_override: Optional[S3StorageProtocol] = None

    @classmethod
    def set_storage_adapter_for_testing(cls, adapter: Optional[S3StorageProtocol]) -> None:
        cls._storage_override = adapter

    @classmethod
    def reset_jobs_for_testing(cls) -> None:
        cls._jobs.clear()

    @classmethod
    def get_job_status(cls, job_id: str) -> Optional[ProcessingJobStatusResponse]:
        return cls._jobs.get(job_id)

    @classmethod
    def _get_storage(cls) -> S3StorageProtocol:
        if cls._storage_override is not None:
            return cls._storage_override
        return MinioS3StorageAdapter()

    @classmethod
    def _enforce_track_and_bucket_boundaries(cls, req: AuthenticIngestRequest) -> None:
        meta = req.source_metadata

        # 1. Never ingest Class E or Pending Review into commercial/research corpora
        if meta.authenticity_type == AuthenticClass.E or meta.track == AuthenticTrack.REJECTED_CLASS_E:
            raise ValueError("Policy violation: Class E / REJECTED_CLASS_E sources cannot be ingested.")

        if meta.track == AuthenticTrack.PENDING_REVIEW:
            raise ValueError(
                "Policy violation: PENDING_REVIEW sources cannot be ingested until license review assigns Track A or Track B."
            )

        # 2. Enforce strict raw bucket whitelist & track parity
        if req.raw_s3_bucket not in ALLOWED_RAW_BUCKETS:
            raise ValueError(f"Storage boundary violation: unauthorized raw_s3_bucket '{req.raw_s3_bucket}'.")

        expected_raw_bucket = (
            "authentic-raw-commercial"
            if meta.track == AuthenticTrack.TRACK_A_COMMERCIAL
            else "authentic-raw-research"
        )
        if req.raw_s3_bucket != expected_raw_bucket:
            raise ValueError(
                f"Track isolation violation: track '{meta.track.value}' must read from '{expected_raw_bucket}', not '{req.raw_s3_bucket}'."
            )

        # 3. Enforce strict processed bucket whitelist & track parity if target specified
        if req.target_processed_bucket:
            if req.target_processed_bucket not in ALLOWED_PROCESSED_BUCKETS:
                raise ValueError(
                    f"Storage boundary violation: unauthorized target_processed_bucket '{req.target_processed_bucket}'."
                )
            expected_proc_bucket = (
                "authentic-processed-commercial"
                if meta.track == AuthenticTrack.TRACK_A_COMMERCIAL
                else "authentic-processed-research"
            )
            if req.target_processed_bucket != expected_proc_bucket:
                raise ValueError(
                    f"Track isolation violation: track '{meta.track.value}' must write to '{expected_proc_bucket}', not '{req.target_processed_bucket}'."
                )

        # 4. Enforce auxiliary AnthropicInterviewer isolation
        if req.source_adapter == SourceAdapterType.ANTHROPIC_AUX_CSV:
            if meta.track != AuthenticTrack.TRACK_B_RESEARCH_ONLY or meta.commercial_allowed:
                raise ValueError(
                    "Policy violation: anthropic_aux_csv adapter is restricted strictly to TRACK_B_RESEARCH_ONLY with commercial_allowed=false."
                )

    @classmethod
    def _build_candidate_from_item(
        cls,
        item: ExtractedItem,
        req: AuthenticIngestRequest,
        verified_sha: str,
        index: int,
    ) -> Tuple[Optional[Dict[str, Any]], Optional[QuarantinedRecord]]:
        meta = req.source_metadata
        p = item.payload
        adapter = req.source_adapter

        def quarantine(reason: QuarantineReasonCode, detail: str) -> Tuple[None, QuarantinedRecord]:
            return None, QuarantinedRecord(
                quarantine_id=f"Q-{req.job_id}-{index:06d}",
                source_id=meta.source_id,
                raw_artifact_id=req.raw_artifact_id,
                raw_file_sha256=verified_sha,
                raw_record_ref=item.raw_ref,
                reason_code=reason,
                error_detail=detail,
                raw_snippet=str(p)[:280],
            )

        record_id: str
        record_type: str = req.default_record_type
        original_language: str = meta.language
        original_title: Optional[str] = None
        original_text: str = ""
        normalized_fields: Dict[str, Any] = {}

        if adapter == SourceAdapterType.TPQI_CSV:
            rid = str(p.get("id") or "").strip()
            t1 = str(p.get("tier1_name") or "").strip()
            t2 = str(p.get("tier2_name") or "").strip()
            t3 = str(p.get("tier3_name") or "").strip()
            t4 = str(p.get("tier4_name") or "").strip()
            if not rid or not (t1 or t3):
                return quarantine(
                    QuarantineReasonCode.EMPTY_ORIGINAL_TEXT,
                    "TPQI CSV row missing required 'id' or Thai tier occupation name.",
                )
            record_id = f"TPQI-STD-{rid}"
            record_type = "occupation"
            original_language = "th"
            original_title = t3 or t1
            original_text = " | ".join(part for part in [t1, t2, t3, t4] if part)
            normalized_fields = {
                "tpqi_id": rid,
                "standard_group_code": str(p.get("standard_group_code") or "").strip(),
                "standard_frame": str(p.get("standard_frame") or "").strip(),
                "tier1_sector_th": t1,
                "tier2_branch_th": t2,
                "tier3_occupation_th": t3,
                "tier4_qualification_level_th": t4,
            }

        elif adapter == SourceAdapterType.ESCO_JSON:
            uri = str(p.get("uri") or "").strip()
            title = str(p.get("title") or "").strip()
            code = str(p.get("code") or "").strip() or None
            desc_obj = p.get("description")
            desc = ""
            if isinstance(desc_obj, dict):
                en_b = desc_obj.get("en") or {}
                desc = str(en_b.get("literal") or "").strip() if isinstance(en_b, dict) else ""
            elif isinstance(desc_obj, str):
                desc = desc_obj.strip()

            if not uri or not title:
                return quarantine(
                    QuarantineReasonCode.MISSING_REQUIRED_METADATA,
                    "ESCO JSON item missing required 'uri' or 'title'.",
                )
            leaf = uri.rstrip("/").split("/")[-1]
            class_name = str(p.get("className") or "")
            if "/skill/" in uri or class_name.lower() == "skill":
                record_type = "skill_or_competency"
                prefix = "ESCO121-SKILL"
            elif "/isco/" in uri:
                record_type = "occupation"
                prefix = "ESCO121-ISCO08"
            else:
                record_type = "occupation"
                prefix = "ESCO121-OCC"

            record_id = f"{prefix}-{leaf}"
            original_language = "en"
            original_title = title
            original_text = (
                f"{title} ({code}): {desc}"
                if (code and desc)
                else (f"{title}: {desc}" if desc else (f"{title} ({code})" if code else title))
            )
            normalized_fields = {
                "esco_uri": uri,
                "code": code,
                "preferred_label": title,
                "class_name": class_name or None,
                "broader_isco_group": p.get("broaderIscoGroup"),
            }

        elif adapter == SourceAdapterType.ONET_ZIP_CSV:
            sub = item.sub_file or ""
            if sub == "occupation_data.csv":
                code = str(p.get("O*NET-SOC Code") or "").strip()
                title = str(p.get("Title") or "").strip()
                desc = str(p.get("Description") or "").strip()
                if not code or not desc:
                    return quarantine(
                        QuarantineReasonCode.EMPTY_ORIGINAL_TEXT,
                        "O*NET occupation_data.csv row missing O*NET-SOC Code or Description.",
                    )
                record_id = f"ONET31-OCC-{code}"
                record_type = "occupation"
                original_title = title
                original_text = f"{title} ({code}): {desc}"
                normalized_fields = {"onet_soc_code": code, "occupation_title": title}
            elif sub == "task_statements.csv":
                code = str(p.get("O*NET-SOC Code") or "").strip()
                title = str(p.get("Title") or "").strip()
                tid = str(p.get("Task ID") or "").strip()
                task = str(p.get("Task") or "").strip()
                if not tid or not task:
                    return quarantine(
                        QuarantineReasonCode.EMPTY_ORIGINAL_TEXT,
                        "O*NET task_statements.csv row missing Task ID or Task text.",
                    )
                record_id = f"ONET31-TASK-{code}-{tid}"
                record_type = "occupation_task"
                original_title = title
                original_text = task
                normalized_fields = {
                    "onet_soc_code": code,
                    "occupation_title": title,
                    "task_id": tid,
                    "task_type": str(p.get("Task Type") or "").strip() or None,
                }
            elif sub == "content_model_reference.csv":
                eid = str(p.get("Element ID") or "").strip()
                ename = str(p.get("Element Name") or "").strip()
                desc = str(p.get("Description") or "").strip()
                if not eid or not ename:
                    return quarantine(
                        QuarantineReasonCode.EMPTY_ORIGINAL_TEXT,
                        "O*NET content_model_reference.csv row missing Element ID or Element Name.",
                    )
                record_id = f"ONET31-ELEM-{eid}"
                record_type = "skill_or_competency"
                original_title = ename
                original_text = f"{ename}: {desc}" if desc else ename
                normalized_fields = {"element_id": eid, "element_name": ename}
            else:
                return quarantine(
                    QuarantineReasonCode.MALFORMED_ROW,
                    f"Unexpected O*NET table member '{sub}'.",
                )

        elif adapter in (SourceAdapterType.OPM_PDF, SourceAdapterType.GENERIC_PDF):
            page_num = int(p.get("page_number") or index)
            text = str(p.get("text") or "").strip()
            doc_file = str(p.get("document_file") or meta.original_file_name)
            if not text:
                return quarantine(
                    QuarantineReasonCode.PDF_EXTRACTION_EMPTY,
                    f"Empty text extracted from PDF page {page_num}.",
                )
            stem = re.sub(r"[^A-Za-z0-9]+", "_", doc_file.rsplit(".", 1)[0]).upper()
            record_id = f"{meta.source_id}-{stem}-P{page_num:03d}"
            record_type = "assessment_rubric" if "example" in doc_file.lower() or "proficiency" in doc_file.lower() else "interview_guideline"
            original_title = f"{doc_file} (Page {page_num})"
            original_text = text
            normalized_fields = {
                "document_file": doc_file,
                "page_number": page_num,
                "total_pages": p.get("total_pages"),
                "char_count": len(text),
            }

        elif adapter == SourceAdapterType.ANTHROPIC_AUX_CSV:
            tid = str(p.get("transcript_id") or "").strip()
            text = str(p.get("text") or "").strip()
            if not tid or not text:
                return quarantine(
                    QuarantineReasonCode.EMPTY_ORIGINAL_TEXT,
                    "AnthropicInterviewer row missing transcript_id or text.",
                )
            split = meta.original_file_name.replace("_transcripts.csv", "").replace(".csv", "")
            record_id = f"AUX-ANTH-{split.upper()}-{tid}"
            record_type = "auxiliary_workplace_interview_transcript"
            original_language = "en"
            original_title = f"AnthropicInterviewer ({split}) — {tid}"
            original_text = text
            normalized_fields = {
                "split": split,
                "transcript_id": tid,
                "interviewer_type": "AI-conducted qualitative research interviewer",
                "participant_type": "Real consented human professional",
                "is_hiring_interview": False,
                "is_star_substitute": False,
                "char_count": len(text),
            }

        elif adapter == SourceAdapterType.GENERIC_HTML:
            heading = str(p.get("heading") or "Section").strip()
            body = str(p.get("body") or "").strip()
            sec_idx = int(p.get("section_index") or index)
            if not body:
                return quarantine(
                    QuarantineReasonCode.EMPTY_ORIGINAL_TEXT,
                    f"HTML section {sec_idx} has empty body text.",
                )
            record_id = f"{meta.source_id}-SEC-{sec_idx:04d}"
            original_title = heading
            original_text = f"{heading}\n\n{body}"
            normalized_fields = {"section_index": sec_idx, "section_heading": heading, "char_count": len(body)}

        else:
            # GENERIC_CSV, GENERIC_JSON, GENERIC_JSONL
            text_key = req.text_field or next(
                (k for k in ("original_text", "text", "description", "content", "body", "task") if k in p),
                None,
            )
            title_key = req.title_field or next(
                (k for k in ("original_title", "title", "name", "label") if k in p),
                None,
            )
            id_key = req.id_field or next(
                (k for k in ("record_id", "id", "code", "uri") if k in p),
                None,
            )
            raw_text = str(p.get(text_key) or "").strip() if text_key else ""
            if not raw_text:
                return quarantine(
                    QuarantineReasonCode.EMPTY_ORIGINAL_TEXT,
                    f"Record missing non-empty text field (checked '{text_key or 'default text fields'}').",
                )
            raw_id = str(p.get(id_key) or f"ROW{index:06d}").strip() if id_key else f"ROW{index:06d}"
            safe_id = re.sub(r"[^A-Za-z0-9._-]+", "_", raw_id)
            record_id = raw_id if raw_id.startswith(meta.source_id) else f"{meta.source_id}-{safe_id}"
            original_title = str(p.get(title_key) or "").strip() or None if title_key else None
            original_text = raw_text
            original_language = str(p.get("original_language") or p.get("language") or meta.language).strip() or meta.language
            normalized_fields = {k: v for k, v in p.items() if k != text_key}

        base_meta = meta.model_dump(mode="python")
        candidate = {
            **base_meta,
            "record_id": record_id,
            "record_type": record_type,
            "original_language": original_language,
            "original_title": original_title,
            "original_text": original_text,
            "original_text_sha256": _sha256_text(original_text),
            "original_record_ref": item.raw_ref,
            "raw_artifact_id": req.raw_artifact_id,
            "raw_s3_bucket": req.raw_s3_bucket,
            "raw_s3_key": req.raw_s3_key,
            "raw_file_sha256": verified_sha,
            "normalized_fields": normalized_fields,
        }
        return candidate, None

    @classmethod
    def ingest_and_normalize(cls, req: AuthenticIngestRequest) -> AuthenticIngestResponse:
        started_at = datetime.now(timezone.utc).isoformat()
        prev_job = cls._jobs.get(req.job_id)
        attempt = (prev_job.attempt_number + 1) if prev_job else 1

        cls._jobs[req.job_id] = ProcessingJobStatusResponse(
            job_id=req.job_id,
            source_id=req.source_metadata.source_id,
            track=req.source_metadata.track,
            status=ProcessingJobStatus.RUNNING,
            attempt_number=attempt,
            total_extracted=0,
            valid_record_count=0,
            quarantined_record_count=0,
            duplicate_record_count=0,
            started_at_utc=started_at,
        )

        errors: List[str] = []

        try:
            # 1. Enforce Track A/B & bucket boundaries BEFORE reading bytes
            cls._enforce_track_and_bucket_boundaries(req)

            # 2. Load immutable raw bytes (inline or from track-scoped S3 raw bucket)
            if req.inline_base64_content is not None:
                try:
                    raw_bytes = base64.b64decode(req.inline_base64_content, validate=True)
                except Exception as e:
                    raise UnsupportedOrCorruptFileError(f"Invalid base64 inline payload: {e}") from e
            else:
                raw_bytes = cls._get_storage().get_bytes(req.raw_s3_bucket, req.raw_s3_key)

            # 3. Verify SHA-256 & extract items (never modifies raw_bytes)
            extracted = extract_authentic_bytes(
                raw_bytes=raw_bytes,
                expected_sha256=req.expected_sha256,
                file_format=req.file_format,
                original_file_name=req.source_metadata.original_file_name,
            )
        except (ValueError, Sha256MismatchError, UnsupportedOrCorruptFileError) as err:
            completed_at = datetime.now(timezone.utc).isoformat()
            err_msg = str(err)
            cls._jobs[req.job_id] = ProcessingJobStatusResponse(
                job_id=req.job_id,
                source_id=req.source_metadata.source_id,
                track=req.source_metadata.track,
                status=ProcessingJobStatus.FAILED,
                attempt_number=attempt,
                total_extracted=0,
                valid_record_count=0,
                quarantined_record_count=0,
                duplicate_record_count=0,
                errors=[err_msg],
                started_at_utc=started_at,
                completed_at_utc=completed_at,
            )
            raise

        valid_records: List[CanonicalAuthenticRecord] = []
        quarantined: List[QuarantinedRecord] = []
        seen_record_ids: Dict[str, str] = {}
        seen_content_hashes: Dict[str, str] = {}
        duplicate_count = 0
        lang_counter: Counter[str] = Counter()
        pii_counter: Counter[str] = Counter()

        # Route extraction-stage issues straight to quarantine (zero silent drops)
        for idx, issue in enumerate(extracted.issues, 1):
            quarantined.append(
                QuarantinedRecord(
                    quarantine_id=f"Q-{req.job_id}-EXT-{idx:06d}",
                    source_id=req.source_metadata.source_id,
                    raw_artifact_id=req.raw_artifact_id,
                    raw_file_sha256=extracted.verified_sha256,
                    raw_record_ref=issue.raw_ref,
                    source_row_number=_parse_source_row_number(issue.raw_ref),
                    reason_code=issue.reason_code,
                    error_detail=issue.error_detail,
                    original_raw_text=issue.raw_snippet,
                    raw_snippet=issue.raw_snippet,
                )
            )

        # Normalize, validate via Pydantic v2, and deduplicate every extracted item
        for idx, item in enumerate(extracted.items, 1):
            candidate, q_rec = cls._build_candidate_from_item(
                item=item,
                req=req,
                verified_sha=extracted.verified_sha256,
                index=idx,
            )
            if q_rec is not None:
                quarantined.append(q_rec)
                continue
            assert candidate is not None

            try:
                canonical = CanonicalAuthenticRecord.model_validate(candidate)
            except ValidationError as ve:
                quarantined.append(
                    QuarantinedRecord(
                        quarantine_id=f"Q-{req.job_id}-VAL-{idx:06d}",
                        source_id=req.source_metadata.source_id,
                        raw_artifact_id=req.raw_artifact_id,
                        raw_file_sha256=extracted.verified_sha256,
                        raw_record_ref=item.raw_ref,
                        reason_code=QuarantineReasonCode.SCHEMA_VALIDATION_ERROR,
                        error_detail=str(ve)[:400],
                        raw_snippet=str(candidate.get("original_text", ""))[:200],
                    )
                )
                continue

            # Exact Duplicate Detection ONLY (never semantic similarity):
            # Level 1: exact record_id match; Level 2: exact verbatim SHA-256 content hash match
            if canonical.record_id in seen_record_ids:
                duplicate_count += 1
                quarantined.append(
                    QuarantinedRecord(
                        quarantine_id=f"Q-{req.job_id}-DUPID-{idx:06d}",
                        source_id=canonical.source_id,
                        raw_artifact_id=req.raw_artifact_id,
                        raw_file_sha256=extracted.verified_sha256,
                        raw_record_ref=canonical.original_record_ref,
                        source_row_number=_parse_source_row_number(canonical.original_record_ref),
                        duplicate_record_id=canonical.record_id,
                        duplicate_of_record_id=seen_record_ids[canonical.record_id],
                        exact_match_only=True,
                        reason_code=QuarantineReasonCode.DUPLICATE_RECORD_ID,
                        error_detail=f"Exact duplicate record_id '{canonical.record_id}' detected in batch.",
                        original_raw_text=canonical.original_text,
                        raw_snippet=canonical.original_text[:200],
                    )
                )
                continue

            content_key = f"{canonical.source_id}:{canonical.record_type}:{canonical.original_title or ''}:{canonical.original_text_sha256}"
            if content_key in seen_content_hashes:
                duplicate_count += 1
                quarantined.append(
                    QuarantinedRecord(
                        quarantine_id=f"Q-{req.job_id}-DUPTXT-{idx:06d}",
                        source_id=canonical.source_id,
                        raw_artifact_id=req.raw_artifact_id,
                        raw_file_sha256=extracted.verified_sha256,
                        raw_record_ref=canonical.original_record_ref,
                        source_row_number=_parse_source_row_number(canonical.original_record_ref),
                        duplicate_record_id=canonical.record_id,
                        duplicate_of_record_id=seen_content_hashes[content_key],
                        exact_match_only=True,
                        reason_code=QuarantineReasonCode.DUPLICATE_CONTENT_HASH,
                        error_detail=f"Exact verbatim original_text SHA-256 match ({canonical.original_text_sha256[:12]}...) with record '{seen_content_hashes[content_key]}'.",
                        original_raw_text=canonical.original_text,
                        raw_snippet=canonical.original_text[:200],
                    )
                )
                continue

            seen_record_ids[canonical.record_id] = canonical.record_id
            seen_content_hashes[content_key] = canonical.record_id
            lang_counter[canonical.original_language] += 1
            _scan_pii_patterns(canonical.original_text, pii_counter)
            valid_records.append(canonical)

        # Optional persistence of canonical JSONL (& quarantine JSONL) to track-scoped processed bucket
        processed_s3_uri: Optional[str] = None
        processed_sha256: Optional[str] = None
        quarantine_s3_uri: Optional[str] = None

        if req.target_processed_bucket and req.target_processed_key and valid_records:
            jsonl_bytes = ("\n".join(r.model_dump_json() for r in valid_records) + "\n").encode("utf-8")
            processed_sha256 = hashlib.sha256(jsonl_bytes).hexdigest()
            cls._get_storage().put_bytes(
                req.target_processed_bucket,
                req.target_processed_key,
                jsonl_bytes,
                "application/x-ndjson",
            )
            processed_s3_uri = f"s3://{req.target_processed_bucket}/{req.target_processed_key}"

            if quarantined:
                q_key = f"{req.target_processed_key}.quarantine.jsonl"
                q_bytes = ("\n".join(q.model_dump_json() for q in quarantined) + "\n").encode("utf-8")
                cls._get_storage().put_bytes(
                    req.target_processed_bucket,
                    q_key,
                    q_bytes,
                    "application/x-ndjson",
                )
                quarantine_s3_uri = f"s3://{req.target_processed_bucket}/{q_key}"

        total_extracted = len(extracted.items) + len(extracted.issues)
        if len(valid_records) == 0:
            final_status = ProcessingJobStatus.FAILED
            errors.append("Zero valid canonical records produced; inspect quarantined_records.")
        elif quarantined:
            final_status = ProcessingJobStatus.COMPLETED_WITH_QUARANTINE
        else:
            final_status = ProcessingJobStatus.COMPLETED

        completed_at = datetime.now(timezone.utc).isoformat()
        cls._jobs[req.job_id] = ProcessingJobStatusResponse(
            job_id=req.job_id,
            source_id=req.source_metadata.source_id,
            track=req.source_metadata.track,
            status=final_status,
            attempt_number=attempt,
            total_extracted=total_extracted,
            valid_record_count=len(valid_records),
            quarantined_record_count=len(quarantined),
            duplicate_record_count=duplicate_count,
            verified_raw_sha256=extracted.verified_sha256,
            processed_s3_uri=processed_s3_uri,
            errors=errors,
            started_at_utc=started_at,
            completed_at_utc=completed_at,
        )

        returned_records = valid_records[: req.max_returned_records] if req.return_records else []

        return AuthenticIngestResponse(
            job_id=req.job_id,
            status=final_status,
            source_id=req.source_metadata.source_id,
            track=req.source_metadata.track,
            license_allows_commercial=req.source_metadata.license_allows_commercial,
            project_commercial_approved=req.source_metadata.project_commercial_approved,
            commercial_allowed=req.source_metadata.commercial_allowed,
            verified_raw_sha256=extracted.verified_sha256,
            raw_size_bytes=extracted.size_bytes,
            total_extracted=total_extracted,
            valid_record_count=len(valid_records),
            quarantined_record_count=len(quarantined),
            duplicate_record_count=duplicate_count,
            language_distribution=dict(lang_counter),
            pii_pattern_hits=dict(pii_counter),
            processed_s3_uri=processed_s3_uri,
            processed_sha256=processed_sha256,
            quarantine_s3_uri=quarantine_s3_uri,
            records=returned_records,
            quarantined_records=quarantined,
            errors=errors,
            attempt_number=attempt,
            started_at_utc=started_at,
            completed_at_utc=completed_at,
        )

    @classmethod
    def validate_corpus(cls, req: AuthenticValidateRequest) -> AuthenticValidateResponse:
        raw_items: List[Tuple[str, Any]] = []
        quarantined: List[QuarantinedRecord] = []
        errors: List[str] = []

        if req.jsonl_content is not None:
            for line_no, raw_line in enumerate(req.jsonl_content.splitlines(), 1):
                line = raw_line.strip()
                if not line:
                    continue
                try:
                    raw_items.append((f"jsonl#line={line_no}", json.loads(line)))
                except Exception as e:
                    quarantined.append(
                        QuarantinedRecord(
                            quarantine_id=f"Q-VAL-LINE-{line_no}",
                            source_id="UNKNOWN",
                            raw_artifact_id="UNKNOWN",
                            raw_file_sha256="0" * 64,
                            raw_record_ref=f"jsonl#line={line_no}",
                            reason_code=QuarantineReasonCode.MALFORMED_ROW,
                            error_detail=f"Invalid JSONL line {line_no}: {e}",
                            raw_snippet=line[:200],
                        )
                    )
        elif req.records is not None:
            for idx, obj in enumerate(req.records, 1):
                raw_items.append((f"records[{idx - 1}]", obj))
        else:
            raise ValueError("Either 'records' or 'jsonl_content' must be provided.")

        valid_count = 0
        duplicate_count = 0
        track_violations = 0
        commercial_violations = 0
        seen_ids: set[str] = set()
        seen_hashes: set[str] = set()
        lang_counter: Counter[str] = Counter()
        pii_counter: Counter[str] = Counter()

        for idx, (ref, obj) in enumerate(raw_items, 1):
            if not isinstance(obj, dict):
                quarantined.append(
                    QuarantinedRecord(
                        quarantine_id=f"Q-VAL-{idx:06d}",
                        source_id="UNKNOWN",
                        raw_artifact_id="UNKNOWN",
                        raw_file_sha256="0" * 64,
                        raw_record_ref=ref,
                        reason_code=QuarantineReasonCode.MALFORMED_ROW,
                        error_detail="Record entry must be a JSON object.",
                    )
                )
                continue

            try:
                rec = CanonicalAuthenticRecord.model_validate(obj)
            except ValidationError as ve:
                detail = str(ve)
                reason = QuarantineReasonCode.SCHEMA_VALIDATION_ERROR
                if "Class E" in detail:
                    reason = QuarantineReasonCode.CLASS_E_REJECTED
                elif "commercial" in detail.lower():
                    reason = QuarantineReasonCode.COMMERCIAL_ELIGIBILITY_VIOLATION
                    commercial_violations += 1
                elif "track" in detail.lower():
                    reason = QuarantineReasonCode.TRACK_VIOLATION
                    track_violations += 1
                quarantined.append(
                    QuarantinedRecord(
                        quarantine_id=f"Q-VAL-{idx:06d}",
                        source_id=str(obj.get("source_id") or "UNKNOWN"),
                        raw_artifact_id=str(obj.get("raw_artifact_id") or "UNKNOWN"),
                        raw_file_sha256=str(obj.get("raw_file_sha256") or ("0" * 64)),
                        raw_record_ref=ref,
                        reason_code=reason,
                        error_detail=detail[:400],
                    )
                )
                continue

            # Track match check
            if rec.track != req.expected_track:
                track_violations += 1
                quarantined.append(
                    QuarantinedRecord(
                        quarantine_id=f"Q-VAL-TRK-{idx:06d}",
                        source_id=rec.source_id,
                        raw_artifact_id=rec.raw_artifact_id,
                        raw_file_sha256=rec.raw_file_sha256,
                        raw_record_ref=ref,
                        reason_code=QuarantineReasonCode.TRACK_VIOLATION,
                        error_detail=f"Record track '{rec.track.value}' violates expected track '{req.expected_track.value}'.",
                    )
                )
                continue

            # Commercial eligibility gate
            if req.require_commercial_eligibility and not (
                rec.license_allows_commercial
                and rec.project_commercial_approved
                and rec.commercial_allowed
                and rec.track == AuthenticTrack.TRACK_A_COMMERCIAL
                and rec.verification_status == AuthenticVerificationStatus.VERIFIED_APPROVED
            ):
                commercial_violations += 1
                quarantined.append(
                    QuarantinedRecord(
                        quarantine_id=f"Q-VAL-COM-{idx:06d}",
                        source_id=rec.source_id,
                        raw_artifact_id=rec.raw_artifact_id,
                        raw_file_sha256=rec.raw_file_sha256,
                        raw_record_ref=ref,
                        reason_code=QuarantineReasonCode.COMMERCIAL_ELIGIBILITY_VIOLATION,
                        error_detail="Record lacks full dual commercial approval for commercial corpus.",
                    )
                )
                continue

            # Verbatim SHA-256 check on original_text
            if _sha256_text(rec.original_text) != rec.original_text_sha256:
                quarantined.append(
                    QuarantinedRecord(
                        quarantine_id=f"Q-VAL-HASH-{idx:06d}",
                        source_id=rec.source_id,
                        raw_artifact_id=rec.raw_artifact_id,
                        raw_file_sha256=rec.raw_file_sha256,
                        raw_record_ref=ref,
                        reason_code=QuarantineReasonCode.SCHEMA_VALIDATION_ERROR,
                        error_detail="original_text_sha256 does not match verbatim original_text bytes.",
                    )
                )
                continue

            # Duplicate checks
            if rec.record_id in seen_ids:
                duplicate_count += 1
                quarantined.append(
                    QuarantinedRecord(
                        quarantine_id=f"Q-VAL-DUPID-{idx:06d}",
                        source_id=rec.source_id,
                        raw_artifact_id=rec.raw_artifact_id,
                        raw_file_sha256=rec.raw_file_sha256,
                        raw_record_ref=ref,
                        reason_code=QuarantineReasonCode.DUPLICATE_RECORD_ID,
                        error_detail=f"Duplicate record_id '{rec.record_id}'.",
                    )
                )
                continue

            ckey = f"{rec.source_id}:{rec.record_type}:{rec.original_title or ''}:{rec.original_text_sha256}"
            if ckey in seen_hashes:
                duplicate_count += 1
                quarantined.append(
                    QuarantinedRecord(
                        quarantine_id=f"Q-VAL-DUPTXT-{idx:06d}",
                        source_id=rec.source_id,
                        raw_artifact_id=rec.raw_artifact_id,
                        raw_file_sha256=rec.raw_file_sha256,
                        raw_record_ref=ref,
                        reason_code=QuarantineReasonCode.DUPLICATE_CONTENT_HASH,
                        error_detail=f"Duplicate verbatim original_text hash '{rec.original_text_sha256[:12]}...'.",
                    )
                )
                continue

            seen_ids.add(rec.record_id)
            seen_hashes.add(ckey)
            lang_counter[rec.original_language] += 1
            _scan_pii_patterns(rec.original_text, pii_counter)
            valid_count += 1

        total_inspected = len(raw_items) + sum(
            1 for q in quarantined if q.raw_record_ref.startswith("jsonl#line=") and q.source_id == "UNKNOWN"
        )
        invalid_count = len(quarantined)
        overall_pass = invalid_count == 0 and valid_count > 0

        if valid_count == 0:
            errors.append("No valid canonical records found.")

        return AuthenticValidateResponse(
            overall_pass=overall_pass,
            expected_track=req.expected_track,
            require_commercial_eligibility=req.require_commercial_eligibility,
            total_inspected=total_inspected,
            valid_count=valid_count,
            invalid_count=invalid_count,
            duplicate_count=duplicate_count,
            track_violation_count=track_violations,
            commercial_eligibility_violation_count=commercial_violations,
            pii_pattern_hits=dict(pii_counter),
            language_distribution=dict(lang_counter),
            quarantined_records=quarantined,
            errors=errors,
        )
