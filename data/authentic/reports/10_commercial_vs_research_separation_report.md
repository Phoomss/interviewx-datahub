# 10. Commercial (Track A) vs Research-Only (Track B) Separation Report

**Audit Timestamp (UTC):** `2026-12-06T02:49:25.590829+00:00`  
**Isolation Gate Status:** `PASSED — ZERO CROSS-TRACK CONTAMINATION`

---

## 1. Physical & Logical Isolation Verification

| Isolation Control | Track A (Commercial-Safe) | Track B (Research-Only & Auxiliary) | Pending Review / Class E |
| :--- | :--- | :--- | :--- |
| Raw Directory | `data/authentic/raw/track_a_commercial/` | `data/authentic/raw/track_b_research_only/` | **Not downloaded (zero files on disk)** |
| Processed Directory | `data/authentic/processed/track_a_commercial/` | `data/authentic/processed/track_b_research_only/` | **Not generated** |
| Manifest File | `manifests/track_a_commercial_manifest.json` | `manifests/track_b_research_only_manifest.json` | `manifests/pending_review_manifest.json` & `rejected_class_e_manifest.json` |
| `commercial_allowed` Flag | `true` (100% of records verified) | `false` (100% of records verified) | `false` (hard-enforced by Pydantic v2) |
| Normalized Record Count | `44,296` | `1,250` | `0` |
| Cross-Track Violations | `0` | `0` | `0` |

---

## 2. Special Isolation Verification: `Anthropic/AnthropicInterviewer` (`SRC-B-ANTHROPIC-AUX`)

- **Track Assignment:** `TRACK_B_RESEARCH_ONLY` (Optional Auxiliary Research Corpus ONLY)
- **Commercial Export Eligibility:** `commercial_allowed = false` (excluded from Track A & commercial hiring exports)
- **Verified Dual License:** Dataset = `CC-BY` (version unspecified in README); Code = `MIT` (verified verbatim in `licenses/snapshots/anthropic_interviewer_README.md`)
- **Domain Tag:** `workplace_ai_adoption_qualitative_interviews_NOT_hiring`
- **Explicit Flags on Every Record:** `is_hiring_interview = false`, `is_star_substitute = false`, `interviewer_type = 'AI-conducted qualitative research interviewer'`, `participant_type = 'Real consented human professional'`
- **Verified Presence in Track A:** `0` records (confirmed by automated validator)

---

## 3. Gated Academic Datasets (Track B — Not Bypassed)

- **`SRC-BD-MIT-INTERVIEW` (MIT Interview Dataset):** Held in `track_b_research_only_manifest.json`. Requires institutional `.edu` email application to ROC HCI; never downloaded or bypassed.
- **`SRC-BD-RECRUITVIEW` (`AI4A-lab/RecruitView`):** Held in `track_b_research_only_manifest.json`. CC BY-NC 4.0 + gated Hugging Face Responsible AI form; never downloaded or bypassed.

---

## 4. Rejected Class E & Pending Review Enforcement

- **Class E Rejected Sources (`2` entries):** `SRC-E-LIVECAREER-RESUMES`, `SRC-E-HF-SYNTHETIC-INTERVIEWS` — verified **0 files on disk**, **0 normalized records**, permanently blocked by Pydantic model validator.
- **Pending Review Sources (`5` entries):** `SRC-A-TPQI-NET-PDF-API`, `SRC-C-OCSC-TH`, `SRC-A-MHESI-UNIV`, `SRC-A-NSO-TSCO`, `SRC-C-CEFR-COE` — verified **0 files on disk**, **0 normalized records**, `commercial_allowed = false`.
