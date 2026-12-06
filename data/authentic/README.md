# InterviewX DataHub — Authentic Data Collection Pipeline (`data/authentic/`)

Reproducible, zero-synthetic, provenance-enforced data collection and normalization pipeline for **InterviewX DataHub**.

## Quickstart (Reproducible Rerun)

```bash
# Run Track A (Commercial-Safe) only:
services/ai-service/.venv/bin/python data/authentic/scripts/run_pipeline.py

# Run Track A + Optional Isolated Auxiliary Research Corpus (AnthropicInterviewer in Track B):
services/ai-service/.venv/bin/python data/authentic/scripts/run_pipeline.py --include-auxiliary-anthropic

# Verify raw file SHA-256 integrity at any time:
services/ai-service/.venv/bin/python data/authentic/scripts/checksums.py --verify

# Run automated policy & separation tests:
PYTHONPATH=data/authentic/scripts services/ai-service/.venv/bin/pytest -v data/authentic/scripts/test_pipeline_invariants.py
```

## Directory Structure

- `manifests/` — Source inventory, Track A & Track B separated manifests, JSON Schema (`record_schema.json`), normalization & validation summaries.
- `licenses/` — Machine-readable `LICENSE_VERIFICATION_MATRIX.json`, `ATTRIBUTION_NOTICES.md`, and archived official license page snapshots (`snapshots/`).
- `checksums/` — `sha256_manifest.json` and standard `SHA256SUMS.txt` covering every raw downloaded file.
- `scripts/` — Reproducible Pydantic v2 validated collection, checksum, normalization, validation, and test scripts.
- `reports/` — Full compliance, Thai official access, data quality, separation, and Stage 2 MinIO/PostgreSQL integration reports.
- `raw/` *(gitignored large binaries)* — Immutable original downloads separated into `track_a_commercial/` and `track_b_research_only/`.
- `processed/` *(gitignored generated JSONL)* — Traceable normalized JSONL records separated into `track_a_commercial/` and `track_b_research_only/`.

## Offline Browser Drop-In Support (WAF-Protected Official Sources)

Two approved Track A sources returned HTTP `403 Forbidden` (WAF) to automated HTTP clients and are never bypassed:
1. **BLS OOH XML (`SRC-A-BLS-OOH-XML`)**: Download `xml-compilation.xml` in a browser from `https://www.bls.gov/ooh/ooh-data.htm` and save to `data/authentic/raw/track_a_commercial/class_a_bls_ooh/xml-compilation.xml`, then rerun `run_pipeline.py`.
2. **ILO ISCO-08 (`SRC-A-ILO-ISCO08-DIRECT`)**: Download from `https://ilostat.ilo.org/resources/concepts-and-definitions/classification-occupation/` into `data/authentic/raw/track_a_commercial/class_a_ilo_isco08/`. *(Note: 619 official ISCO-08 occupational concept groups are already ingested cleanly via the European Commission ESCO v1.2.1 REST API under CC BY 4.0.)*
