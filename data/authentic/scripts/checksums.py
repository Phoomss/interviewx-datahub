#!/usr/bin/env python3
"""Generate and verify SHA-256 checksum manifests for every raw authentic data file."""

from __future__ import annotations

import argparse
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

from schema import ChecksumRecord, DataTrack, SourceInventoryEntry

ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = ROOT / "raw"
MANIFESTS_DIR = ROOT / "manifests"
CHECKSUMS_DIR = ROOT / "checksums"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def build_dir_to_source_map() -> dict[str, SourceInventoryEntry]:
    inv = json.loads((MANIFESTS_DIR / "source_inventory.json").read_text(encoding="utf-8"))
    mapping: dict[str, SourceInventoryEntry] = {}
    for s in inv["sources"]:
        entry = SourceInventoryEntry.model_validate(s)
        if entry.raw_relative_dir:
            mapping[entry.raw_relative_dir] = entry
    return mapping


def generate_checksums() -> None:
    CHECKSUMS_DIR.mkdir(parents=True, exist_ok=True)
    dir_map = build_dir_to_source_map()
    records: list[ChecksumRecord] = []
    now = datetime.now(timezone.utc).isoformat()

    for path in sorted(RAW_DIR.rglob("*")):
        if not path.is_file():
            continue
        if path.name in (".gitkeep", ".DS_Store", "_download_receipt.json"):
            continue
        rel_to_raw = path.relative_to(RAW_DIR).as_posix()
        rel_to_root = path.relative_to(ROOT).as_posix()

        # Match directory prefix to verified source_id
        matched: SourceInventoryEntry | None = None
        for prefix, src in dir_map.items():
            if rel_to_raw.startswith(prefix + "/"):
                matched = src
                break
        if matched is None:
            raise ValueError(f"Unmapped raw file detected (provenance violation): {rel_to_root}")

        rec = ChecksumRecord(
            relative_path=rel_to_root,
            original_file_name=path.name,
            source_id=matched.source_id,
            track=matched.track,
            commercial_allowed=matched.commercial_allowed,
            size_bytes=path.stat().st_size,
            sha256=sha256_file(path),
            recorded_at=now,
        )
        records.append(rec)

    manifest = {
        "manifest_version": "1.0.0",
        "generated_at_utc": now,
        "total_files": len(records),
        "total_bytes": sum(r.size_bytes for r in records),
        "track_a_file_count": sum(1 for r in records if r.track == DataTrack.TRACK_A_COMMERCIAL),
        "track_b_file_count": sum(1 for r in records if r.track == DataTrack.TRACK_B_RESEARCH_ONLY),
        "files": [r.model_dump(mode="json") for r in records],
    }
    (CHECKSUMS_DIR / "sha256_manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )

    sha_lines = [f"{r.sha256}  {r.relative_path}" for r in records]
    (CHECKSUMS_DIR / "SHA256SUMS.txt").write_text("\n".join(sha_lines) + ("\n" if sha_lines else ""), encoding="utf-8")

    print(f"Generated SHA-256 checksums for {len(records)} raw files ({manifest['total_bytes']:,} bytes).")


def verify_checksums() -> None:
    manifest_path = CHECKSUMS_DIR / "sha256_manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    failures = 0
    for item in manifest["files"]:
        rec = ChecksumRecord.model_validate(item)
        p = ROOT / rec.relative_path
        if not p.exists():
            print(f"  [MISSING] {rec.relative_path}")
            failures += 1
            continue
        actual = sha256_file(p)
        if actual != rec.sha256:
            print(f"  [MISMATCH] {rec.relative_path}: expected {rec.sha256}, got {actual}")
            failures += 1
    if failures:
        raise SystemExit(f"Checksum verification FAILED with {failures} error(s).")
    print(f"Checksum verification PASSED: all {len(manifest['files'])} files match SHA-256 manifest.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate or verify SHA-256 checksums for raw authentic data.")
    parser.add_argument("--verify", action="store_true", help="Verify files on disk against sha256_manifest.json.")
    args = parser.parse_args()
    if args.verify:
        verify_checksums()
    else:
        generate_checksums()


if __name__ == "__main__":
    main()
