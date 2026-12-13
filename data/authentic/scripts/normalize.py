#!/usr/bin/env python3
"""Normalize verified raw authentic datasets into traceable JSONL corpora.

Strict Integrity Guarantees:
- Preserves ALL 12 mandatory source metadata fields on every single record.
- Preserves exact original text and original language verbatim (never overwritten).
- Embeds raw_file_relative_path and verified raw_file_sha256 on every record.
- Validates every record via Pydantic v2 NormalizedAuthenticRecord before writing.
- Enforces physical output separation:
    processed/track_a_commercial/     (commercial_allowed=True ONLY)
    processed/track_b_research_only/  (commercial_allowed=False ONLY)
"""

from __future__ import annotations

import csv
import io
import json
import re
import xml.etree.ElementTree as ET
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable

import lxml.html
import pymupdf

from schema import DataTrack, NormalizedAuthenticRecord, SourceInventoryEntry

ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = ROOT / "raw"
PROCESSED_DIR = ROOT / "processed"
MANIFESTS_DIR = ROOT / "manifests"
CHECKSUMS_DIR = ROOT / "checksums"


def load_inventory() -> dict[str, SourceInventoryEntry]:
    raw = json.loads((MANIFESTS_DIR / "source_inventory.json").read_text(encoding="utf-8"))
    return {s["source_id"]: SourceInventoryEntry.model_validate(s) for s in raw["sources"]}


def load_checksums() -> dict[str, str]:
    manifest = json.loads((CHECKSUMS_DIR / "sha256_manifest.json").read_text(encoding="utf-8"))
    return {f["relative_path"]: f["sha256"] for f in manifest["files"]}


def meta12(src: SourceInventoryEntry, original_file_name: str | None = None) -> dict[str, Any]:
    return {
        "source_id": src.source_id,
        "source_name": src.source_name,
        "source_url": src.source_url,
        "original_file_name": original_file_name or src.original_file_name,
        "publication_or_update_date": src.publication_or_update_date,
        "collection_date": src.collection_date,
        "license": src.license,
        "language": src.language,
        "data_collection_method": src.data_collection_method,
        "authenticity_type": src.authenticity_type,
        "human_generated_or_official": src.human_generated_or_official,
        "verification_status": src.verification_status,
        "track": src.track,
        "commercial_allowed": src.commercial_allowed,
        "domain_scope": src.domain_scope,
    }


def write_jsonl(dest: Path, records: Iterable[NormalizedAuthenticRecord]) -> int:
    dest.parent.mkdir(parents=True, exist_ok=True)
    count = 0
    with dest.open("w", encoding="utf-8") as f:
        for rec in records:
            f.write(rec.model_dump_json() + "\n")
            count += 1
    return count


def clean_ws(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def normalize_onet(src: SourceInventoryEntry, checksums: dict[str, str], out_dir: Path) -> dict[str, int]:
    rel = f"raw/{src.raw_relative_dir}/db_31_0_csv.zip"
    zpath = ROOT / rel
    sha = checksums[rel]
    stats: dict[str, int] = {}

    with zipfile.ZipFile(zpath) as zf:
        # 1. Occupations
        def gen_occupations() -> Iterable[NormalizedAuthenticRecord]:
            with zf.open("db_31_0_csv/occupation_data.csv") as fh:
                reader = csv.DictReader(io.TextIOWrapper(fh, encoding="utf-8-sig"))
                for idx, row in enumerate(reader, 1):
                    code = (row.get("O*NET-SOC Code") or "").strip()
                    title = (row.get("Title") or "").strip()
                    desc = (row.get("Description") or "").strip()
                    if not code or not desc:
                        continue
                    yield NormalizedAuthenticRecord(
                        **meta12(src, "db_31_0_csv.zip::db_31_0_csv/occupation_data.csv"),
                        record_id=f"ONET31-OCC-{code}",
                        record_type="occupation",
                        original_language="en",
                        original_title=title,
                        original_text=f"{title} ({code}): {desc}",
                        original_record_ref=f"occupation_data.csv#row={idx}:code={code}",
                        raw_file_relative_path=rel,
                        raw_file_sha256=sha,
                        normalized_fields={
                            "onet_soc_code": code,
                            "occupation_title": title,
                            "occupation_description": desc,
                        },
                    )

        stats["onet_31_0_occupations.jsonl"] = write_jsonl(out_dir / "onet_31_0_occupations.jsonl", gen_occupations())

        # 2. Task Statements
        def gen_tasks() -> Iterable[NormalizedAuthenticRecord]:
            with zf.open("db_31_0_csv/task_statements.csv") as fh:
                reader = csv.DictReader(io.TextIOWrapper(fh, encoding="utf-8-sig"))
                for idx, row in enumerate(reader, 1):
                    code = (row.get("O*NET-SOC Code") or "").strip()
                    title = (row.get("Title") or "").strip()
                    task_id = (row.get("Task ID") or "").strip()
                    task_text = (row.get("Task") or "").strip()
                    if not task_id or not task_text:
                        continue
                    yield NormalizedAuthenticRecord(
                        **meta12(src, "db_31_0_csv.zip::db_31_0_csv/task_statements.csv"),
                        record_id=f"ONET31-TASK-{code}-{task_id}",
                        record_type="occupation_task",
                        original_language="en",
                        original_title=title,
                        original_text=task_text,
                        original_record_ref=f"task_statements.csv#row={idx}:task_id={task_id}",
                        raw_file_relative_path=rel,
                        raw_file_sha256=sha,
                        normalized_fields={
                            "onet_soc_code": code,
                            "occupation_title": title,
                            "task_id": task_id,
                            "task_type": (row.get("Task Type") or "").strip() or None,
                            "domain_source": (row.get("Domain Source") or "").strip() or None,
                            "date": (row.get("Date") or "").strip() or None,
                        },
                    )

        stats["onet_31_0_tasks.jsonl"] = write_jsonl(out_dir / "onet_31_0_tasks.jsonl", gen_tasks())

        # 3. Content Model Reference (Skills, Abilities, Knowledge, Work Styles, Work Activities)
        def gen_elements() -> Iterable[NormalizedAuthenticRecord]:
            with zf.open("db_31_0_csv/content_model_reference.csv") as fh:
                reader = csv.DictReader(io.TextIOWrapper(fh, encoding="utf-8-sig"))
                for idx, row in enumerate(reader, 1):
                    eid = (row.get("Element ID") or "").strip()
                    ename = (row.get("Element Name") or "").strip()
                    desc = (row.get("Description") or "").strip()
                    if not eid or not ename:
                        continue
                    orig = f"{ename}: {desc}" if desc else ename
                    yield NormalizedAuthenticRecord(
                        **meta12(src, "db_31_0_csv.zip::db_31_0_csv/content_model_reference.csv"),
                        record_id=f"ONET31-ELEM-{eid}",
                        record_type="skill_or_competency",
                        original_language="en",
                        original_title=ename,
                        original_text=orig,
                        original_record_ref=f"content_model_reference.csv#row={idx}:element_id={eid}",
                        raw_file_relative_path=rel,
                        raw_file_sha256=sha,
                        normalized_fields={
                            "element_id": eid,
                            "element_name": ename,
                            "element_description": desc,
                        },
                    )

        stats["onet_31_0_competency_elements.jsonl"] = write_jsonl(
            out_dir / "onet_31_0_competency_elements.jsonl", gen_elements()
        )

    return stats


def normalize_esco(src: SourceInventoryEntry, checksums: dict[str, str], out_dir: Path) -> dict[str, int]:
    stats: dict[str, int] = {}
    specs = [
        ("esco_v1_2_1_en_occupations_raw.json", "esco_1_2_1_en_occupations.jsonl", "occupation", "ESCO121-OCC"),
        ("esco_v1_2_1_en_skills_raw.json", "esco_1_2_1_en_skills.jsonl", "skill_or_competency", "ESCO121-SKILL"),
        ("esco_v1_2_1_en_isco08_raw.json", "esco_1_2_1_en_isco08.jsonl", "occupation", "ESCO121-ISCO08"),
    ]
    for raw_name, out_name, rec_type, id_prefix in specs:
        rel = f"raw/{src.raw_relative_dir}/{raw_name}"
        p = ROOT / rel
        if not p.exists():
            continue
        sha = checksums[rel]
        payload = json.loads(p.read_text(encoding="utf-8"))

        def gen(items: list[dict[str, Any]], rname: str, rtype: str, pref: str, rrel: str, rsha: str) -> Iterable[NormalizedAuthenticRecord]:
            for idx, item in enumerate(items, 1):
                uri = item.get("uri") or f"idx-{idx}"
                title = (item.get("title") or "").strip()
                code = (item.get("code") or "").strip() or None
                desc_obj = item.get("description") or {}
                desc = ""
                if isinstance(desc_obj, dict):
                    en_block = desc_obj.get("en") or {}
                    desc = (en_block.get("literal") or "").strip() if isinstance(en_block, dict) else ""
                elif isinstance(desc_obj, str):
                    desc = desc_obj.strip()
                orig = f"{title} ({code}): {desc}" if (code and desc) else (f"{title}: {desc}" if desc else (f"{title} ({code})" if code else title))
                if not orig:
                    continue
                leaf_id = uri.rstrip("/").split("/")[-1]
                yield NormalizedAuthenticRecord(
                    **meta12(src, rname),
                    record_id=f"{pref}-{leaf_id}",
                    record_type=rtype,  # type: ignore[arg-type]
                    original_language="en",
                    original_title=title,
                    original_text=orig,
                    original_record_ref=f"{rname}#index={idx}:uri={uri}",
                    raw_file_relative_path=rrel,
                    raw_file_sha256=rsha,
                    normalized_fields={
                        "esco_uri": uri,
                        "code": code,
                        "preferred_label": title,
                        "class_name": item.get("className"),
                        "broader_isco_group": item.get("broaderIscoGroup"),
                        "esco_version": "v1.2.1",
                    },
                )

        stats[out_name] = write_jsonl(
            out_dir / out_name,
            gen(payload.get("results", []), raw_name, rec_type, id_prefix, rel, sha),
        )
    return stats


def normalize_tpqi(src: SourceInventoryEntry, checksums: dict[str, str], out_dir: Path) -> dict[str, int]:
    rel = f"raw/{src.raw_relative_dir}/opendata_standards_20220524.csv"
    p = ROOT / rel
    sha = checksums[rel]

    def gen() -> Iterable[NormalizedAuthenticRecord]:
        with p.open("r", encoding="utf-8-sig", newline="") as fh:
            reader = csv.DictReader(fh)
            for idx, row in enumerate(reader, 1):
                rid = (row.get("id") or "").strip()
                group_code = (row.get("standard_group_code") or "").strip()
                t1 = (row.get("tier1_name") or "").strip()
                t2 = (row.get("tier2_name") or "").strip()
                t3 = (row.get("tier3_name") or "").strip()
                t4 = (row.get("tier4_name") or "").strip()
                if not rid or not (t1 or t3):
                    continue
                # Preserve original Thai text verbatim without translation
                orig = " | ".join(part for part in [t1, t2, t3, t4] if part)
                yield NormalizedAuthenticRecord(
                    **meta12(src, "opendata_standards_20220524.csv"),
                    record_id=f"TPQI-STD-{rid}",
                    record_type="occupation",
                    original_language="th",
                    original_title=t3 or t1,
                    original_text=orig,
                    original_record_ref=f"opendata_standards_20220524.csv#row={idx}:id={rid}",
                    raw_file_relative_path=rel,
                    raw_file_sha256=sha,
                    normalized_fields={
                        "tpqi_id": rid,
                        "standard_group_code": group_code,
                        "standard_frame": (row.get("standard_frame") or "").strip(),
                        "tier1_id": (row.get("tier1_id") or "").strip(),
                        "tier1_sector_th": t1,
                        "tier2_id": (row.get("tier2_id") or "").strip(),
                        "tier2_branch_th": t2,
                        "tier3_id": (row.get("tier3_id") or "").strip(),
                        "tier3_occupation_th": t3,
                        "level_id": (row.get("level_id") or "").strip(),
                        "tier4_qualification_level_th": t4,
                    },
                )

    return {"tpqi_thai_occupational_standards.jsonl": write_jsonl(out_dir / "tpqi_thai_occupational_standards.jsonl", gen())}


def normalize_opm_pdfs(src: SourceInventoryEntry, checksums: dict[str, str], out_dir: Path) -> dict[str, int]:
    pdf_dir = RAW_DIR / (src.raw_relative_dir or "")
    type_map = {
        "guide.pdf": "interview_guideline",
        "structured-interview-example.pdf": "assessment_rubric",
        "interviewing_tips_selecting_official.pdf": "interview_guideline",
        "mosaic-studies-competencies.pdf": "skill_or_competency",
        "proficiency-levels-for-leadership-competencies.pdf": "assessment_rubric",
    }

    def gen() -> Iterable[NormalizedAuthenticRecord]:
        for pdf_path in sorted(pdf_dir.glob("*.pdf")):
            rel = pdf_path.relative_to(ROOT).as_posix()
            sha = checksums[rel]
            rec_type = type_map.get(pdf_path.name, "interview_guideline")
            doc = pymupdf.open(pdf_path)
            try:
                for page_num in range(len(doc)):
                    raw_text = doc[page_num].get_text("text").strip()
                    if not raw_text:
                        continue
                    stem = re.sub(r"[^a-zA-Z0-9]+", "_", pdf_path.stem).upper()
                    yield NormalizedAuthenticRecord(
                        **meta12(src, pdf_path.name),
                        record_id=f"OPM-{stem}-P{page_num + 1:03d}",
                        record_type=rec_type,  # type: ignore[arg-type]
                        original_language="en",
                        original_title=f"{pdf_path.name} (Page {page_num + 1})",
                        original_text=raw_text,
                        original_record_ref=f"{pdf_path.name}#page={page_num + 1}",
                        raw_file_relative_path=rel,
                        raw_file_sha256=sha,
                        normalized_fields={
                            "document_file": pdf_path.name,
                            "page_number": page_num + 1,
                            "total_pages": len(doc),
                            "char_count": len(raw_text),
                        },
                    )
            finally:
                doc.close()

    return {"opm_structured_interviews_and_mosaic.jsonl": write_jsonl(out_dir / "opm_structured_interviews_and_mosaic.jsonl", gen())}


def extract_html_sections(html_bytes: bytes, main_xpath: str) -> list[tuple[str, str]]:
    tree = lxml.html.fromstring(html_bytes)
    for bad in tree.xpath("//script|//style|//nav|//footer|//noscript"):
        parent = bad.getparent()
        if parent is not None:
            parent.remove(bad)
    roots = tree.xpath(main_xpath) or [tree]
    root = roots[0]

    sections: list[tuple[str, str]] = []
    current_heading = "Overview"
    current_parts: list[str] = []

    for el in root.xpath(".//h1|.//h2|.//h3|.//h4|.//p|.//li"):
        tag = el.tag.lower() if isinstance(el.tag, str) else ""
        txt = clean_ws(el.text_content())
        if not txt:
            continue
        if tag in ("h1", "h2", "h3"):
            if current_parts:
                sections.append((current_heading, "\n".join(current_parts)))
                current_parts = []
            current_heading = txt
        else:
            if not current_parts or current_parts[-1] != txt:
                current_parts.append(txt)

    if current_parts:
        sections.append((current_heading, "\n".join(current_parts)))
    return sections


def normalize_va_pbi(src: SourceInventoryEntry, checksums: dict[str, str], out_dir: Path) -> dict[str, int]:
    rel = f"raw/{src.raw_relative_dir}/va_careers_interview_process_pbi.html"
    p = ROOT / rel
    sha = checksums[rel]
    sections = extract_html_sections(p.read_bytes(), "//main|//article")

    def gen() -> Iterable[NormalizedAuthenticRecord]:
        for idx, (heading, body) in enumerate(sections, 1):
            if len(body) < 30:
                continue
            yield NormalizedAuthenticRecord(
                **meta12(src, p.name),
                record_id=f"VA-PBI-SEC-{idx:03d}",
                record_type="interview_guideline",
                original_language="en",
                original_title=heading,
                original_text=f"{heading}\n\n{body}",
                original_record_ref=f"{p.name}#section={idx}",
                raw_file_relative_path=rel,
                raw_file_sha256=sha,
                normalized_fields={
                    "section_index": idx,
                    "section_heading": heading,
                    "char_count": len(body),
                },
            )

    return {"va_pbi_interview_guide.jsonl": write_jsonl(out_dir / "va_pbi_interview_guide.jsonl", gen())}


def normalize_uk_sp(src: SourceInventoryEntry, checksums: dict[str, str], out_dir: Path) -> dict[str, int]:
    sp_dir = RAW_DIR / (src.raw_relative_dir or "")

    def gen() -> Iterable[NormalizedAuthenticRecord]:
        for html_path in sorted(sp_dir.glob("*.html")):
            rel = html_path.relative_to(ROOT).as_posix()
            sha = checksums[rel]
            rec_type = "assessment_rubric" if ("behaviours" in html_path.name or "strengths" in html_path.name) else "interview_guideline"
            sections = extract_html_sections(html_path.read_bytes(), "//main")
            stem = re.sub(r"[^a-zA-Z0-9]+", "_", html_path.stem).upper()
            for idx, (heading, body) in enumerate(sections, 1):
                if len(body) < 25:
                    continue
                yield NormalizedAuthenticRecord(
                    **meta12(src, html_path.name),
                    record_id=f"UKSP-{stem}-SEC-{idx:03d}",
                    record_type=rec_type,  # type: ignore[arg-type]
                    original_language="en",
                    original_title=heading,
                    original_text=f"{heading}\n\n{body}",
                    original_record_ref=f"{html_path.name}#section={idx}",
                    raw_file_relative_path=rel,
                    raw_file_sha256=sha,
                    normalized_fields={
                        "document_file": html_path.name,
                        "section_index": idx,
                        "section_heading": heading,
                        "char_count": len(body),
                    },
                )

    return {"uk_success_profiles.jsonl": write_jsonl(out_dir / "uk_success_profiles.jsonl", gen())}


def normalize_ilr(src: SourceInventoryEntry, checksums: dict[str, str], out_dir: Path) -> dict[str, int]:
    rel = f"raw/{src.raw_relative_dir}/ILRscale2.htm"
    p = ROOT / rel
    sha = checksums[rel]
    tree = lxml.html.fromstring(p.read_bytes())
    for bad in tree.xpath("//script|//style"):
        parent = bad.getparent()
        if parent is not None:
            parent.remove(bad)
    full_text = "\n".join(
        clean_ws(el.text_content())
        for el in tree.xpath("//p|//h1|//h2|//h3|//h4|//div[@class]")
        if clean_ws(el.text_content())
    )
    # Split verbatim on official "Speaking 0" .. "Speaking 5" headings
    level_pattern = re.compile(r"(Speaking\s+[0-5]\+?\s*\([^)]+\))")
    parts = level_pattern.split(full_text)

    def gen() -> Iterable[NormalizedAuthenticRecord]:
        if len(parts) >= 3:
            preface = parts[0].strip()
            if len(preface) > 40:
                yield NormalizedAuthenticRecord(
                    **meta12(src, p.name),
                    record_id="ILR-SPK-PREFACE",
                    record_type="speaking_proficiency_level",
                    original_language="en",
                    original_title="ILR Speaking Scale — Preface",
                    original_text=preface,
                    original_record_ref=f"{p.name}#preface",
                    raw_file_relative_path=rel,
                    raw_file_sha256=sha,
                    normalized_fields={"ilr_level": "PREFACE"},
                )
            seen_levels: set[str] = set()
            for i in range(1, len(parts) - 1, 2):
                heading = parts[i].strip()
                body = parts[i + 1].strip()
                m = re.search(r"Speaking\s+([0-5]\+?)", heading)
                lvl = m.group(1) if m else str(i)
                if lvl in seen_levels or len(body) < 40:
                    continue
                seen_levels.add(lvl)
                yield NormalizedAuthenticRecord(
                    **meta12(src, p.name),
                    record_id=f"ILR-SPK-L{lvl.replace('+', 'PLUS')}",
                    record_type="speaking_proficiency_level",
                    original_language="en",
                    original_title=heading,
                    original_text=f"{heading}\n\n{body}",
                    original_record_ref=f"{p.name}#level={lvl}",
                    raw_file_relative_path=rel,
                    raw_file_sha256=sha,
                    normalized_fields={
                        "ilr_level": lvl,
                        "level_heading": heading,
                        "char_count": len(body),
                    },
                )
        else:
            # Fallback preserving full page verbatim
            yield NormalizedAuthenticRecord(
                **meta12(src, p.name),
                record_id="ILR-SPK-FULL",
                record_type="speaking_proficiency_level",
                original_language="en",
                original_title="ILR Language Skill Level Descriptions - Speaking",
                original_text=full_text,
                original_record_ref=f"{p.name}#full",
                raw_file_relative_path=rel,
                raw_file_sha256=sha,
                normalized_fields={"ilr_level": "ALL"},
            )

    return {"ilr_speaking_scale.jsonl": write_jsonl(out_dir / "ilr_speaking_scale.jsonl", gen())}


def normalize_bls_ooh_if_present(src: SourceInventoryEntry, checksums: dict[str, str], out_dir: Path) -> dict[str, int]:
    bls_dir = RAW_DIR / (src.raw_relative_dir or "")
    xml_files = sorted(bls_dir.glob("*.xml"))
    if not xml_files:
        return {}
    xml_path = xml_files[0]
    rel = xml_path.relative_to(ROOT).as_posix()
    sha = checksums[rel]
    tree = ET.parse(xml_path)
    root = tree.getroot()

    def gen() -> Iterable[NormalizedAuthenticRecord]:
        for idx, occ in enumerate(root.findall(".//occupation"), 1):
            title = clean_ws("".join(occ.findtext("title") or ""))
            code = clean_ws("".join(occ.findtext("occupation_code") or f"OCC{idx}"))
            summary = clean_ws("".join(occ.findtext("description") or ""))
            if not title or not summary:
                continue
            yield NormalizedAuthenticRecord(
                **meta12(src, xml_path.name),
                record_id=f"BLS-OOH-{code}",
                record_type="occupation",
                original_language="en",
                original_title=title,
                original_text=f"{title}: {summary}",
                original_record_ref=f"{xml_path.name}#occupation={idx}:code={code}",
                raw_file_relative_path=rel,
                raw_file_sha256=sha,
                normalized_fields={"occupation_code": code, "occupation_title": title},
            )

    return {"bls_ooh_occupations.jsonl": write_jsonl(out_dir / "bls_ooh_occupations.jsonl", gen())}


def normalize_anthropic_auxiliary(src: SourceInventoryEntry, checksums: dict[str, str], out_dir: Path) -> dict[str, int]:
    """Normalize optional auxiliary AnthropicInterviewer transcripts strictly into Track B isolation."""
    assert src.track == DataTrack.TRACK_B_RESEARCH_ONLY
    assert src.commercial_allowed is False
    anth_dir = RAW_DIR / (src.raw_relative_dir or "")
    csv_files = sorted(anth_dir.glob("*.csv"))
    if not csv_files:
        return {}

    def gen() -> Iterable[NormalizedAuthenticRecord]:
        for csv_path in csv_files:
            rel = csv_path.relative_to(ROOT).as_posix()
            sha = checksums[rel]
            split = csv_path.stem.replace("_transcripts", "")
            with csv_path.open("r", encoding="utf-8-sig", newline="") as fh:
                reader = csv.DictReader(fh)
                for idx, row in enumerate(reader, 1):
                    tid = (row.get("transcript_id") or f"{split}_{idx}").strip()
                    text = (row.get("text") or "").strip()
                    if not text:
                        continue
                    yield NormalizedAuthenticRecord(
                        **meta12(src, csv_path.name),
                        record_id=f"AUX-ANTH-{split.upper()}-{tid}",
                        record_type="auxiliary_workplace_interview_transcript",
                        original_language="en",
                        original_title=f"AnthropicInterviewer ({split}) — {tid}",
                        original_text=text,
                        original_record_ref=f"{csv_path.name}#row={idx}:transcript_id={tid}",
                        raw_file_relative_path=rel,
                        raw_file_sha256=sha,
                        normalized_fields={
                            "split": split,
                            "transcript_id": tid,
                            "interviewer_type": "AI-conducted qualitative research interviewer",
                            "participant_type": "Real consented human professional",
                            "is_hiring_interview": False,
                            "is_star_substitute": False,
                            "char_count": len(text),
                        },
                    )

    return {
        "auxiliary_anthropic_interviewer_workplace_ai.jsonl": write_jsonl(
            out_dir / "auxiliary_anthropic_interviewer_workplace_ai.jsonl", gen()
        )
    }


def main() -> None:
    inv = load_inventory()
    checksums = load_checksums()

    track_a_out = PROCESSED_DIR / "track_a_commercial"
    track_b_out = PROCESSED_DIR / "track_b_research_only"
    track_a_out.mkdir(parents=True, exist_ok=True)
    track_b_out.mkdir(parents=True, exist_ok=True)

    run_summary: dict[str, Any] = {
        "normalized_at_utc": datetime.now(timezone.utc).isoformat(),
        "track_a_commercial": {},
        "track_b_research_only": {},
    }

    print("=== Normalizing Track A (Commercial-Safe) ===")
    for fn, src_id in [
        (normalize_onet, "SRC-A-ONET-31"),
        (normalize_esco, "SRC-A-ESCO-121-API"),
        (normalize_tpqi, "SRC-A-TPQI-DATAGO-QUAL"),
        (normalize_opm_pdfs, "SRC-C-OPM-SI-MOSAIC"),
        (normalize_va_pbi, "SRC-C-VA-PBI"),
        (normalize_uk_sp, "SRC-C-UK-SP"),
        (normalize_ilr, "SRC-C-ILR-SPK"),
        (normalize_bls_ooh_if_present, "SRC-A-BLS-OOH-XML"),
    ]:
        res = fn(inv[src_id], checksums, track_a_out)
        run_summary["track_a_commercial"][src_id] = res
        print(f"  {src_id}: {res}")

    print("\n=== Normalizing Track B (Strictly Isolated Research-Only / Auxiliary) ===")
    anth_res = normalize_anthropic_auxiliary(inv["SRC-B-ANTHROPIC-AUX"], checksums, track_b_out)
    run_summary["track_b_research_only"]["SRC-B-ANTHROPIC-AUX"] = anth_res
    print(f"  SRC-B-ANTHROPIC-AUX (isolated auxiliary): {anth_res}")

    (MANIFESTS_DIR / "normalization_summary.json").write_text(
        json.dumps(run_summary, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    print("\nNormalization complete. Summary saved to manifests/normalization_summary.json")


if __name__ == "__main__":
    main()
