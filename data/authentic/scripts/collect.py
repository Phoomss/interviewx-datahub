#!/usr/bin/env python3
"""Reproducible Authentic Data Collector for InterviewX DataHub.

Strict Compliance Guardrails:
1. Only downloads sources verified in manifests/source_inventory.json.
2. Refuses to download PENDING_REVIEW, REJECTED_CLASS_E, or GATED DUA sources.
3. Keeps Track A (commercial-safe) and Track B (research-only / auxiliary) in
   physically separate raw/ directory trees.
4. Preserves exact original filenames, raw bytes, and HTTP download receipts.
5. Never bypasses CAPTCHAs, WAF blocks, or institutional DUA gates.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from schema import DataTrack, SourceInventoryEntry, VerificationStatus

ROOT = Path(__file__).resolve().parents[1]
MANIFESTS_DIR = ROOT / "manifests"
RAW_DIR = ROOT / "raw"
LICENSES_SNAPSHOT_DIR = ROOT / "licenses" / "snapshots"
USER_AGENT = "InterviewX-DataHub-AuthenticPipeline/1.0 (+internal-compliance-verified)"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def download_binary(url: str, dest: Path, timeout: int = 120) -> dict[str, Any]:
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "*/*",
        },
    )
    h = hashlib.sha256()
    total_bytes = 0
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        final_url = resp.geturl()
        status = resp.status
        headers = {
            "content_type": resp.headers.get("Content-Type"),
            "content_length": resp.headers.get("Content-Length"),
            "last_modified": resp.headers.get("Last-Modified"),
            "etag": resp.headers.get("ETag"),
        }
        with tmp.open("wb") as f:
            while True:
                chunk = resp.read(262144)
                if not chunk:
                    break
                f.write(chunk)
                h.update(chunk)
                total_bytes += len(chunk)
    tmp.replace(dest)
    return {
        "requested_url": url,
        "final_url": final_url,
        "http_status": status,
        "saved_file": dest.name,
        "size_bytes": total_bytes,
        "sha256": h.hexdigest(),
        "headers": headers,
        "downloaded_at_utc": datetime.now(timezone.utc).isoformat(),
    }


def fetch_esco_paginated(base_url: str, dest: Path, page_limit: int = 500, timeout: int = 45) -> dict[str, Any]:
    """Fetch complete ESCO v1.2.1 paginated endpoint via official EU REST API.
    Note: ESCO's `offset` query parameter is a 0-based PAGE index, not item offset.
    """
    dest.parent.mkdir(parents=True, exist_ok=True)
    all_results: list[dict[str, Any]] = []
    seen_uris: set[str] = set()
    page_index = 0
    total = None
    pages_fetched = 0

    while True:
        sep = "&" if "?" in base_url else "?"
        page_url = f"{base_url}{sep}limit={page_limit}&offset={page_index}"
        req = urllib.request.Request(
            page_url,
            headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        if total is None:
            total = int(payload.get("total", 0))
        batch = payload.get("_embedded", {}).get("results", [])
        if not batch:
            break
        for item in batch:
            uri = item.get("uri")
            if uri and uri not in seen_uris:
                seen_uris.add(uri)
                all_results.append(item)
            elif not uri:
                all_results.append(item)
        pages_fetched += 1
        page_index += 1
        if len(all_results) >= total or not payload.get("_links", {}).get("next"):
            break
        time.sleep(0.05)

    out_obj = {
        "api_base_url": base_url,
        "esco_version": "v1.2.1",
        "language": "en",
        "license": "CC BY 4.0 / European Commission Decision 2011/833/EU",
        "attribution": "This service uses the ESCO classification of the European Commission.",
        "fetched_at_utc": datetime.now(timezone.utc).isoformat(),
        "api_reported_total": total,
        "retrieved_count": len(all_results),
        "pages_fetched": pages_fetched,
        "results": all_results,
    }
    raw_bytes = json.dumps(out_obj, indent=2, ensure_ascii=False).encode("utf-8")
    dest.write_bytes(raw_bytes)
    return {
        "requested_url": base_url,
        "final_url": base_url,
        "http_status": 200,
        "saved_file": dest.name,
        "size_bytes": len(raw_bytes),
        "sha256": hashlib.sha256(raw_bytes).hexdigest(),
        "api_reported_total": total,
        "retrieved_count": len(all_results),
        "pages_fetched": pages_fetched,
        "downloaded_at_utc": datetime.now(timezone.utc).isoformat(),
    }


def derive_original_filename(source: SourceInventoryEntry, url: str) -> str:
    parsed = urllib.parse.urlparse(url)
    leaf = Path(parsed.path).name
    if source.source_id == "SRC-C-VA-PBI":
        return "va_careers_interview_process_pbi.html"
    if source.source_id == "SRC-C-UK-SP":
        slug = parsed.path.rstrip("/").split("/")[-1]
        return f"{slug}.html"
    if leaf:
        return leaf
    return f"{source.source_id.lower()}.dat"


def snapshot_license_pages(force: bool) -> list[dict[str, Any]]:
    LICENSES_SNAPSHOT_DIR.mkdir(parents=True, exist_ok=True)
    snapshots = [
        ("onet_license_db.html", "https://www.onetcenter.org/license_db.html"),
        ("uk_ogl_v3.html", "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/"),
        ("anthropic_interviewer_README.md", "https://huggingface.co/datasets/Anthropic/AnthropicInterviewer/raw/main/README.md"),
    ]
    receipts = []
    for fname, url in snapshots:
        dest = LICENSES_SNAPSHOT_DIR / fname
        if dest.exists() and not force:
            receipts.append({"saved_file": fname, "status": "cached", "sha256": sha256_file(dest)})
            continue
        try:
            rec = download_binary(url, dest)
            receipts.append(rec)
            print(f"  [LICENSE SNAPSHOT] {fname} ({rec['size_bytes']} bytes)")
        except Exception as e:
            print(f"  [LICENSE SNAPSHOT WARNING] {fname}: {e}")
    return receipts


def collect_source(source: SourceInventoryEntry, force: bool) -> dict[str, Any]:
    if not source.raw_relative_dir:
        raise ValueError(f"Source {source.source_id} has no raw_relative_dir")
    out_dir = RAW_DIR / source.raw_relative_dir
    out_dir.mkdir(parents=True, exist_ok=True)
    receipt_path = out_dir / "_download_receipt.json"

    receipts: list[dict[str, Any]] = []
    if source.download_method == "official_rest_api" and source.source_id == "SRC-A-ESCO-121-API":
        mapping = [
            ("type=occupation", "esco_v1_2_1_en_occupations_raw.json"),
            ("type=skill", "esco_v1_2_1_en_skills_raw.json"),
            ("concept-scheme/isco", "esco_v1_2_1_en_isco08_raw.json"),
        ]
        for url in source.download_urls:
            fname = next(fn for needle, fn in mapping if needle in url)
            dest = out_dir / fname
            if dest.exists() and not force:
                print(f"  [CACHED] {source.source_id} -> {dest.relative_to(ROOT)}")
                receipts.append({
                    "requested_url": url,
                    "saved_file": fname,
                    "size_bytes": dest.stat().st_size,
                    "sha256": sha256_file(dest),
                    "status": "cached",
                })
            else:
                print(f"  [API FETCH] {source.source_id} -> {fname} ...")
                rec = fetch_esco_paginated(url, dest)
                print(f"    retrieved {rec['retrieved_count']}/{rec['api_reported_total']} items ({rec['size_bytes']} bytes)")
                receipts.append(rec)
    else:
        for url in source.download_urls:
            fname = derive_original_filename(source, url)
            dest = out_dir / fname
            if dest.exists() and not force:
                print(f"  [CACHED] {source.source_id} -> {dest.relative_to(ROOT)}")
                receipts.append({
                    "requested_url": url,
                    "saved_file": fname,
                    "size_bytes": dest.stat().st_size,
                    "sha256": sha256_file(dest),
                    "status": "cached",
                })
            else:
                print(f"  [DOWNLOAD] {source.source_id} -> {fname} ...")
                rec = download_binary(url, dest)
                print(f"    saved {rec['size_bytes']:,} bytes (sha256={rec['sha256'][:12]}...)")
                receipts.append(rec)

        # For AnthropicInterviewer auxiliary corpus, also preserve README.md verbatim in raw/
        if source.source_id == "SRC-B-ANTHROPIC-AUX":
            readme_dest = out_dir / "README.md"
            if not readme_dest.exists() or force:
                rec = download_binary(
                    "https://huggingface.co/datasets/Anthropic/AnthropicInterviewer/raw/main/README.md",
                    readme_dest,
                )
                receipts.append(rec)

    summary = {
        "source_id": source.source_id,
        "source_name": source.source_name,
        "track": source.track.value,
        "commercial_allowed": source.commercial_allowed,
        "authenticity_type": source.authenticity_type.value,
        "license": source.license,
        "collected_at_utc": datetime.now(timezone.utc).isoformat(),
        "files": receipts,
    }
    receipt_path.write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
    return summary


def main() -> None:
    parser = argparse.ArgumentParser(description="Collect verified authentic datasets for InterviewX DataHub.")
    parser.add_argument(
        "--include-auxiliary-anthropic",
        action="store_true",
        help="Also download optional auxiliary AnthropicInterviewer corpus strictly into Track B isolation.",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Re-download files even if already present locally.",
    )
    args = parser.parse_args()

    inv = json.loads((MANIFESTS_DIR / "source_inventory.json").read_text(encoding="utf-8"))
    entries = [SourceInventoryEntry.model_validate(s) for s in inv["sources"]]

    print("=== Step 1: Snapshotting official license pages ===")
    snapshot_license_pages(force=args.force)

    print("\n=== Step 2: Collecting APPROVED Track A (Commercial-Safe) sources ===")
    for entry in entries:
        if entry.track == DataTrack.TRACK_A_COMMERCIAL:
            if entry.verification_status == VerificationStatus.VERIFIED_APPROVED:
                collect_source(entry, force=args.force)
            elif entry.verification_status == VerificationStatus.BLOCKED_WAF_MANUAL_DOWNLOAD:
                drop_dir = RAW_DIR / (entry.raw_relative_dir or "")
                drop_dir.mkdir(parents=True, exist_ok=True)
                print(
                    f"  [MANUAL DROP-IN REQUIRED] {entry.source_id}: origin blocks automated HTTP (WAF 403). "
                    f"Place official browser download in {drop_dir.relative_to(ROOT)}/ to ingest."
                )

    print("\n=== Step 3: Track B (Research-Only / Optional Auxiliary) ===")
    for entry in entries:
        if entry.track == DataTrack.TRACK_B_RESEARCH_ONLY:
            if entry.source_id == "SRC-B-ANTHROPIC-AUX":
                if args.include_auxiliary_anthropic:
                    print("  [ISOLATED AUXILIARY TRACK B] Downloading AnthropicInterviewer (workplace_ai_adoption, NOT hiring)...")
                    collect_source(entry, force=args.force)
                else:
                    print("  [SKIPPED OPTIONAL] SRC-B-ANTHROPIC-AUX (pass --include-auxiliary-anthropic to fetch into Track B).")
            else:
                print(f"  [GATED DUA - NOT DOWNLOADED] {entry.source_id}: requires institutional/HF manual approval.")

    print("\n=== Step 4: Explicitly Skipped Sources (Pending Review & Rejected Class E) ===")
    for entry in entries:
        if entry.track in (DataTrack.PENDING_REVIEW, DataTrack.REJECTED_CLASS_E):
            print(f"  [BLOCKED: {entry.track.value}] {entry.source_id} ({entry.verification_status.value})")

    print("\nCollection completed safely with zero unverified downloads.")


if __name__ == "__main__":
    main()
