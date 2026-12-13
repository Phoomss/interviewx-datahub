#!/usr/bin/env python3
"""Validate source_inventory.json against strict Pydantic v2 policy invariants
and generate separated Track A, Track B, Pending Review, Rejected Class E,
and JSON Schema manifests."""

from __future__ import annotations

import json
from pathlib import Path
from schema import (
    DataTrack,
    NormalizedAuthenticRecord,
    SourceInventoryEntry,
    VerificationStatus,
)

ROOT = Path(__file__).resolve().parents[1]
MANIFESTS_DIR = ROOT / "manifests"
LICENSES_DIR = ROOT / "licenses"


def main() -> None:
    inv_path = MANIFESTS_DIR / "source_inventory.json"
    raw_inv = json.loads(inv_path.read_text(encoding="utf-8"))

    validated: list[SourceInventoryEntry] = []
    seen_ids: set[str] = set()
    for item in raw_inv["sources"]:
        entry = SourceInventoryEntry.model_validate(item)
        if entry.source_id in seen_ids:
            raise ValueError(f"Duplicate source_id: {entry.source_id}")
        seen_ids.add(entry.source_id)
        validated.append(entry)

    # Export strict JSON Schema for normalized records and source inventory
    LICENSES_DIR.mkdir(parents=True, exist_ok=True)
    (MANIFESTS_DIR / "record_schema.json").write_text(
        json.dumps(NormalizedAuthenticRecord.model_json_schema(), indent=2, ensure_ascii=False),
        encoding="utf-8",
    )

    track_a = [e for e in validated if e.track == DataTrack.TRACK_A_COMMERCIAL]
    track_b = [e for e in validated if e.track == DataTrack.TRACK_B_RESEARCH_ONLY]
    pending = [e for e in validated if e.track == DataTrack.PENDING_REVIEW]
    rejected = [e for e in validated if e.track == DataTrack.REJECTED_CLASS_E]

    # Strict cross-track assertions
    assert all(e.commercial_allowed is True for e in track_a)
    assert all(e.commercial_allowed is False for e in track_b)
    assert all(e.commercial_allowed is False for e in pending)
    assert all(e.commercial_allowed is False for e in rejected)
    assert all(e.authenticity_type.value != "E" for e in track_a + track_b + pending)

    def dump_manifest(filename: str, track_name: str, commercial_export_eligible: bool, entries: list[SourceInventoryEntry]) -> None:
        payload = {
            "manifest_version": "1.0.0",
            "generated_date": raw_inv["inventory_date"],
            "track": track_name,
            "commercial_export_eligible": commercial_export_eligible,
            "source_count": len(entries),
            "sources": [e.model_dump(mode="json") for e in entries],
        }
        (MANIFESTS_DIR / filename).write_text(
            json.dumps(payload, indent=2, ensure_ascii=False),
            encoding="utf-8",
        )

    dump_manifest("track_a_commercial_manifest.json", "TRACK_A_COMMERCIAL", True, track_a)
    dump_manifest("track_b_research_only_manifest.json", "TRACK_B_RESEARCH_ONLY", False, track_b)
    dump_manifest("pending_review_manifest.json", "PENDING_REVIEW", False, pending)
    dump_manifest("rejected_class_e_manifest.json", "REJECTED_CLASS_E", False, rejected)

    collection_manifest = {
        "manifest_version": "1.0.0",
        "generated_date": raw_inv["inventory_date"],
        "summary": {
            "total_inventoried": len(validated),
            "track_a_commercial_total": len(track_a),
            "track_a_auto_downloadable": sum(
                1 for e in track_a if e.verification_status == VerificationStatus.VERIFIED_APPROVED
            ),
            "track_a_waf_manual_dropin": sum(
                1 for e in track_a if e.verification_status == VerificationStatus.BLOCKED_WAF_MANUAL_DOWNLOAD
            ),
            "track_b_research_only_total": len(track_b),
            "pending_review_total": len(pending),
            "rejected_class_e_total": len(rejected),
        },
        "manifests": {
            "track_a_commercial": "manifests/track_a_commercial_manifest.json",
            "track_b_research_only": "manifests/track_b_research_only_manifest.json",
            "pending_review": "manifests/pending_review_manifest.json",
            "rejected_class_e": "manifests/rejected_class_e_manifest.json",
            "record_schema": "manifests/record_schema.json",
        },
    }
    (MANIFESTS_DIR / "collection_manifest.json").write_text(
        json.dumps(collection_manifest, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )

    # Write machine-readable license verification matrix
    license_matrix = [
        {
            "source_id": e.source_id,
            "source_name": e.source_name,
            "authenticity_type": e.authenticity_type.value,
            "track": e.track.value,
            "verification_status": e.verification_status.value,
            "commercial_allowed": e.commercial_allowed,
            "license": e.license,
            "license_url": e.license_url,
            "code_license_if_separate": e.code_license_if_separate,
            "attribution_requirement": e.attribution_requirement,
            "modification_requirement": e.modification_requirement,
        }
        for e in validated
    ]
    (LICENSES_DIR / "LICENSE_VERIFICATION_MATRIX.json").write_text(
        json.dumps(license_matrix, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )

    # Write human-readable Attribution & Modification Notices for approved Track A sources
    lines = [
        "# InterviewX DataHub — Required Attribution & Modification Notices",
        "",
        "## Track A — Commercial-Safe Authentic Sources",
        "",
    ]
    for e in track_a:
        lines.extend([
            f"### {e.source_id}: {e.source_name}",
            f"- **Source URL:** {e.source_url}",
            f"- **License:** {e.license}",
            f"- **Attribution Requirement:** {e.attribution_requirement}",
            f"- **Modification Requirement:** {e.modification_requirement}",
            "",
        ])
    lines.extend([
        "## Track B — Research-Only & Auxiliary Sources (Excluded from Commercial Exports)",
        "",
    ])
    for e in track_b:
        lines.extend([
            f"### {e.source_id}: {e.source_name}",
            f"- **Source URL:** {e.source_url}",
            f"- **Dataset License:** {e.license}",
            f"- **Separate Code License:** {e.code_license_if_separate or 'N/A'}",
            f"- **Attribution Requirement:** {e.attribution_requirement}",
            f"- **Modification / Isolation Requirement:** {e.modification_requirement}",
            "",
        ])
    (LICENSES_DIR / "ATTRIBUTION_NOTICES.md").write_text("\n".join(lines), encoding="utf-8")

    print("Manifests & license matrix generated and validated successfully:")
    print(json.dumps(collection_manifest["summary"], indent=2))


if __name__ == "__main__":
    main()
