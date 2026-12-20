"""Multi-format authentic file extractor with mandatory SHA-256 verification.

Supports: CSV, JSON, JSONL, PDF (PyMuPDF), HTML (lxml), XML, and ZIP_CSV (O*NET 31.0).
Guarantees:
- Never modifies raw bytes.
- Verifies SHA-256 BEFORE parsing.
- Never uses AI/LLM generation to fill missing fields.
- Emits explicit ExtractionIssue objects for malformed rows/lines/pages so nothing is silently dropped.
"""

from __future__ import annotations

import csv
import hashlib
import io
import json
import re
from lxml import etree as ET
import zipfile
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional, Tuple

import lxml.html
import pymupdf

from src.schemas.authentic import QuarantineReasonCode, SupportedFileFormat

# Bound both the archive directory and actual decompression, before CSV parsing.
MAX_ZIP_MEMBERS = 10000
MAX_ZIP_MEMBER_BYTES = 128 * 1024 * 1024
MAX_ZIP_DECOMPRESSED_BYTES = 256 * 1024 * 1024


class Sha256MismatchError(ValueError):
    """Raised when raw bytes fail cryptographic SHA-256 verification."""


class UnsupportedOrCorruptFileError(ValueError):
    """Raised when a raw file cannot be opened in the declared format."""


@dataclass
class ExtractedItem:
    raw_ref: str
    payload: Dict[str, Any]
    sub_file: Optional[str] = None


@dataclass
class ExtractionIssue:
    raw_ref: str
    reason_code: QuarantineReasonCode
    error_detail: str
    raw_snippet: Optional[str] = None


@dataclass
class ExtractionResult:
    verified_sha256: str
    size_bytes: int
    items: List[ExtractedItem] = field(default_factory=list)
    issues: List[ExtractionIssue] = field(default_factory=list)


def verify_raw_sha256(raw_bytes: bytes, expected_sha256: str) -> str:
    if not raw_bytes:
        raise UnsupportedOrCorruptFileError("Raw artifact bytes cannot be empty.")
    computed = hashlib.sha256(raw_bytes).hexdigest()
    if computed != expected_sha256.lower().strip():
        raise Sha256MismatchError(
            f"SHA-256 integrity verification failed: expected {expected_sha256}, computed {computed}."
        )
    return computed


def _clean_ws(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def extract_authentic_bytes(
    raw_bytes: bytes,
    expected_sha256: str,
    file_format: SupportedFileFormat,
    original_file_name: str,
) -> ExtractionResult:
    """Verify SHA-256 and extract raw items cleanly according to declared format."""
    verified_sha = verify_raw_sha256(raw_bytes, expected_sha256)
    result = ExtractionResult(verified_sha256=verified_sha, size_bytes=len(raw_bytes))

    if file_format == SupportedFileFormat.CSV:
        _extract_csv(raw_bytes, original_file_name, result)
    elif file_format == SupportedFileFormat.JSON:
        _extract_json(raw_bytes, original_file_name, result)
    elif file_format == SupportedFileFormat.JSONL:
        _extract_jsonl(raw_bytes, original_file_name, result)
    elif file_format == SupportedFileFormat.PDF:
        _extract_pdf(raw_bytes, original_file_name, result)
    elif file_format == SupportedFileFormat.HTML:
        _extract_html(raw_bytes, original_file_name, result)
    elif file_format == SupportedFileFormat.XML:
        _extract_xml(raw_bytes, original_file_name, result)
    elif file_format == SupportedFileFormat.ZIP_CSV:
        _extract_zip_csv(raw_bytes, original_file_name, result)
    else:
        raise UnsupportedOrCorruptFileError(f"Unsupported file format: {file_format}")

    return result


def _extract_csv(raw_bytes: bytes, file_name: str, result: ExtractionResult) -> None:
    try:
        text = raw_bytes.decode("utf-8-sig")
    except UnicodeDecodeError as e:
        raise UnsupportedOrCorruptFileError(f"CSV '{file_name}' is not valid UTF-8: {e}") from e

    reader = csv.DictReader(io.StringIO(text, newline=""))
    if not reader.fieldnames:
        raise UnsupportedOrCorruptFileError(f"CSV '{file_name}' has no header row.")

    for idx, row in enumerate(reader, 1):
        if None in row:
            result.issues.append(
                ExtractionIssue(
                    raw_ref=f"{file_name}#row={idx}",
                    reason_code=QuarantineReasonCode.MALFORMED_ROW,
                    error_detail="CSV row has extra unmapped columns exceeding header count.",
                    raw_snippet=str(row)[:300],
                )
            )
            continue
        cleaned_row = {k: (v if v is not None else "") for k, v in row.items() if k is not None}
        result.items.append(ExtractedItem(raw_ref=f"{file_name}#row={idx}", payload=cleaned_row))


def _extract_json(raw_bytes: bytes, file_name: str, result: ExtractionResult) -> None:
    try:
        data = json.loads(raw_bytes.decode("utf-8-sig"))
    except Exception as e:
        raise UnsupportedOrCorruptFileError(f"JSON '{file_name}' is malformed: {e}") from e

    if isinstance(data, list):
        items = data
    elif isinstance(data, dict):
        # Support ESCO-style {"results": [...]} or {"records": [...]} or {"items": [...]} or single dict
        if isinstance(data.get("results"), list):
            items = data["results"]
        elif isinstance(data.get("records"), list):
            items = data["records"]
        elif isinstance(data.get("items"), list):
            items = data["items"]
        else:
            items = [data]
    else:
        raise UnsupportedOrCorruptFileError(f"JSON '{file_name}' root must be an object or array.")

    for idx, item in enumerate(items, 1):
        if not isinstance(item, dict):
            result.issues.append(
                ExtractionIssue(
                    raw_ref=f"{file_name}#index={idx}",
                    reason_code=QuarantineReasonCode.MALFORMED_ROW,
                    error_detail=f"Expected JSON object at index {idx}, got {type(item).__name__}.",
                    raw_snippet=str(item)[:250],
                )
            )
            continue
        result.items.append(ExtractedItem(raw_ref=f"{file_name}#index={idx}", payload=item))


def _extract_jsonl(raw_bytes: bytes, file_name: str, result: ExtractionResult) -> None:
    try:
        text = raw_bytes.decode("utf-8-sig")
    except UnicodeDecodeError as e:
        raise UnsupportedOrCorruptFileError(f"JSONL '{file_name}' is not valid UTF-8: {e}") from e

    for line_no, raw_line in enumerate(text.splitlines(), 1):
        line = raw_line.strip()
        if not line:
            continue
        try:
            obj = json.loads(line)
        except Exception as e:
            result.issues.append(
                ExtractionIssue(
                    raw_ref=f"{file_name}#line={line_no}",
                    reason_code=QuarantineReasonCode.MALFORMED_ROW,
                    error_detail=f"Invalid JSON on line {line_no}: {e}",
                    raw_snippet=line[:250],
                )
            )
            continue
        if not isinstance(obj, dict):
            result.issues.append(
                ExtractionIssue(
                    raw_ref=f"{file_name}#line={line_no}",
                    reason_code=QuarantineReasonCode.MALFORMED_ROW,
                    error_detail=f"Expected JSON object on line {line_no}, got {type(obj).__name__}.",
                    raw_snippet=line[:250],
                )
            )
            continue
        result.items.append(ExtractedItem(raw_ref=f"{file_name}#line={line_no}", payload=obj))


def _extract_pdf(raw_bytes: bytes, file_name: str, result: ExtractionResult) -> None:
    if not raw_bytes.startswith(b"%PDF-"):
        raise UnsupportedOrCorruptFileError(f"File '{file_name}' failed PDF magic-byte check (%PDF-).")
    try:
        doc = pymupdf.open(stream=raw_bytes, filetype="pdf")
    except Exception as e:
        raise UnsupportedOrCorruptFileError(f"PDF '{file_name}' could not be opened: {e}") from e

    try:
        total_pages = len(doc)
        for idx in range(total_pages):
            page_num = idx + 1
            text = doc[idx].get_text("text").strip()
            if not text:
                result.issues.append(
                    ExtractionIssue(
                        raw_ref=f"{file_name}#page={page_num}",
                        reason_code=QuarantineReasonCode.PDF_EXTRACTION_EMPTY,
                        error_detail=f"PDF page {page_num} yielded empty text (blank or un-OCRed scan).",
                    )
                )
                continue
            result.items.append(
                ExtractedItem(
                    raw_ref=f"{file_name}#page={page_num}",
                    payload={
                        "document_file": file_name,
                        "page_number": page_num,
                        "total_pages": total_pages,
                        "text": text,
                    },
                )
            )
    finally:
        doc.close()


def _extract_html(raw_bytes: bytes, file_name: str, result: ExtractionResult) -> None:
    try:
        tree = lxml.html.fromstring(raw_bytes)
    except Exception as e:
        raise UnsupportedOrCorruptFileError(f"HTML '{file_name}' could not be parsed: {e}") from e

    for bad in tree.xpath("//script|//style|//nav|//footer|//noscript"):
        parent = bad.getparent()
        if parent is not None:
            parent.remove(bad)

    roots = tree.xpath("//main|//article") or [tree]
    root = roots[0]

    sections: List[Tuple[str, str]] = []
    heading = "Overview"
    parts: List[str] = []

    for el in root.xpath(".//h1|.//h2|.//h3|.//h4|.//p|.//li"):
        tag = el.tag.lower() if isinstance(el.tag, str) else ""
        txt = _clean_ws(el.text_content())
        if not txt:
            continue
        if tag in ("h1", "h2", "h3"):
            if parts:
                sections.append((heading, "\n".join(parts)))
                parts = []
            heading = txt
        else:
            if not parts or parts[-1] != txt:
                parts.append(txt)
    if parts:
        sections.append((heading, "\n".join(parts)))

    for idx, (sec_heading, sec_body) in enumerate(sections, 1):
        result.items.append(
            ExtractedItem(
                raw_ref=f"{file_name}#section={idx}",
                payload={
                    "document_file": file_name,
                    "section_index": idx,
                    "heading": sec_heading,
                    "body": sec_body,
                },
            )
        )


def _extract_xml(raw_bytes: bytes, file_name: str, result: ExtractionResult) -> None:
    try:
        parser = ET.XMLParser(resolve_entities=False, load_dtd=False, no_network=True)
        root = ET.fromstring(raw_bytes, parser=parser)
        if root.getroottree().docinfo.doctype:
            raise UnsupportedOrCorruptFileError('XML DTD/entity declarations are prohibited.')
    except Exception as e:
        raise UnsupportedOrCorruptFileError(f"XML '{file_name}' could not be parsed: {e}") from e

    occupations = root.findall(".//occupation")
    for idx, occ in enumerate(occupations, 1):
        title = _clean_ws(occ.findtext("title") or "")
        code = _clean_ws(occ.findtext("occupation_code") or f"OCC{idx}")
        desc = _clean_ws(occ.findtext("description") or "")
        result.items.append(
            ExtractedItem(
                raw_ref=f"{file_name}#occupation={idx}:code={code}",
                payload={"occupation_code": code, "title": title, "description": desc},
            )
        )


def _extract_zip_csv(raw_bytes: bytes, file_name: str, result: ExtractionResult) -> None:
    try:
        zf = zipfile.ZipFile(io.BytesIO(raw_bytes))
    except Exception as e:
        raise UnsupportedOrCorruptFileError(f"ZIP '{file_name}' could not be opened: {e}") from e

    target_tables = {
        "occupation_data.csv",
        "task_statements.csv",
        "content_model_reference.csv",
    }
    with zf:
        members = zf.infolist()
        if (len(members) > MAX_ZIP_MEMBERS
                or sum(m.file_size for m in members) > MAX_ZIP_DECOMPRESSED_BYTES
                or any(m.file_size > MAX_ZIP_MEMBER_BYTES for m in members)):
            raise UnsupportedOrCorruptFileError('ZIP decompressed size/member limit exceeded.')
        decompressed_bytes = 0
        for info in sorted(members, key=lambda m: m.filename):
            member = info.filename
            leaf = member.rsplit("/", 1)[-1]
            if leaf not in target_tables:
                continue
            with zf.open(info) as fh:
                content = fh.read(min(MAX_ZIP_MEMBER_BYTES,
                                      MAX_ZIP_DECOMPRESSED_BYTES - decompressed_bytes) + 1)
                decompressed_bytes += len(content)
                if (len(content) > MAX_ZIP_MEMBER_BYTES
                        or decompressed_bytes > MAX_ZIP_DECOMPRESSED_BYTES):
                    raise UnsupportedOrCorruptFileError('ZIP decompressed size limit exceeded.')
                reader = csv.DictReader(io.TextIOWrapper(io.BytesIO(content), encoding="utf-8-sig"))
                for idx, row in enumerate(reader, 1):
                    if None in row:
                        result.issues.append(
                            ExtractionIssue(
                                raw_ref=f"{file_name}::{member}#row={idx}",
                                reason_code=QuarantineReasonCode.MALFORMED_ROW,
                                error_detail="Extra unmapped columns in zipped CSV row.",
                                raw_snippet=str(row)[:250],
                            )
                        )
                        continue
                    cleaned = {k: (v if v is not None else "") for k, v in row.items() if k is not None}
                    result.items.append(
                        ExtractedItem(
                            raw_ref=f"{file_name}::{member}#row={idx}",
                            payload=cleaned,
                            sub_file=leaf,
                        )
                    )
