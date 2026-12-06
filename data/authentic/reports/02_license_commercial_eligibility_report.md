# 02. License & Commercial Eligibility Verification Report

**Verification Date:** 2026-12-06  
**Machine-Readable License Matrix:** [`licenses/LICENSE_VERIFICATION_MATRIX.json`](../licenses/LICENSE_VERIFICATION_MATRIX.json)  
**Attribution Bundle:** [`licenses/ATTRIBUTION_NOTICES.md`](../licenses/ATTRIBUTION_NOTICES.md)  
**Archived Official License Snapshots:** `data/authentic/licenses/snapshots/` (`onet_license_db.html`, `uk_ogl_v3.html`, `anthropic_interviewer_README.md`)

---

## 1. Fail-Closed Commercial Eligibility Policy

Per InterviewX DataHub Phase 2 Governance Rules:
- `commercial_allowed = true` **ONLY** when official license text and permitted commercial reuse conditions have been explicitly verified at the dataset/file level.
- `commercial_allowed = false` for **all** Non-Commercial, Research-Only, Unspecified, Restricted, Pending Review, Auxiliary, and Class E sources.
- Public availability on a government website, Hugging Face, or Kaggle is **never** treated as commercial permission.

---

## 2. Per-Source & Per-File License Verification Matrix

| `source_id` | Verified License (Data) | Separate Code License | `commercial_allowed` | Track | Attribution & Modification Requirements |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `SRC-A-ONET-31` | **CC BY 4.0** (verified directly on `onetcenter.org/license_db.html`) | N/A | **`true`** | Track A | Credit USDOL/ETA + O*NET 31.0 Database + CC BY 4.0 link + O*NET® trademark; state modifications are not USDOL-endorsed. |
| `SRC-A-ESCO-121-API` | **CC BY 4.0 / EU Decision 2011/833/EU** (`esco.ec.europa.eu`) | N/A | **`true`** | Track A | Mandatory notice: *"This service uses the ESCO classification of the European Commission."* Indicate any subsets/adaptations. |
| `SRC-A-TPQI-DATAGO-QUAL` | **DGA Thailand G1: Creative Commons Attributions (`qualification`)** / **G0: Open Data Common (`qualification1`)** (verified via live `data.go.th` CKAN API) | N/A | **`true`** *(with caveat logged)* | Track A | Credit สถาบันคุณวุฒิวิชาชีพ (องค์การมหาชน) via `data.go.th`. *Caveat: CKAN `license_url` is `null`; governed by official DGA G0/G1 definitions permitting reuse with attribution. Written confirmation of exact CC version included in TPQI checklist.* |
| `SRC-A-BLS-OOH-XML` | **U.S. Federal Public Domain (17 U.S.C. § 105)** — text & data ONLY (**third-party photos/illustrations excluded**) | N/A | **`true`** *(manual drop-in)* | Track A | Cite U.S. BLS Occupational Outlook Handbook + retrieval date; do not use official seals/logos; strip any third-party media. |
| `SRC-A-ILO-ISCO08-DIRECT` | **CC BY 4.0** (`ilo.org/rights-and-permissions`) | N/A | **`true`** *(manual drop-in)* | Track A | Credit International Labour Organization (ILO), ISCO-08; indicate modifications. |
| `SRC-C-OPM-SI-MOSAIC` | **U.S. Federal Public Domain (17 U.S.C. § 105)** (all 5 verified `opm.gov` PDFs) | N/A | **`true`** | Track A | Cite U.S. Office of Personnel Management (OPM) with exact PDF title and URL. |
| `SRC-C-VA-PBI` | **U.S. Federal Public Domain (17 U.S.C. § 105)** — text ONLY (third-party images excluded) | N/A | **`true`** | Track A | Cite U.S. Department of Veterans Affairs (VA Careers — PBI); extract text only. |
| `SRC-C-UK-SP` | **Open Government Licence v3.0 (OGL v3.0)** (verified verbatim on all 5 GOV.UK pages + archived `uk_ogl_v3.html`) | N/A | **`true`** | Track A | Mandatory statement: *"Contains public sector information licensed under the Open Government Licence v3.0."* Exclude any third-party items marked outside OGL. |
| `SRC-C-ILR-SPK` | **U.S. Federal Public Domain (17 U.S.C. § 105)** (`govtilr.org`) | N/A | **`true`** | Track A | Cite Interagency Language Roundtable (ILR) Speaking Skill Level Descriptions (`govtilr.org`). |
| `SRC-B-ANTHROPIC-AUX` | **Dataset: `CC-BY`** *(version unspecified in README)* | **Code: `MIT License`** *(YAML frontmatter lists `mit`, README body explicitly separates Data=CC-BY vs Code=MIT)* | **`false`** *(isolated auxiliary)* | Track B | Cite Handa et al. (2025) Anthropic Interviewer. Held as `commercial_allowed=false` and isolated from Track A because (a) CC-BY version is unspecified in README, and (b) domain is workplace AI adoption, NOT commercial hiring/STAR training. |
| `SRC-BD-MIT-INTERVIEW` | **Academic / Non-Commercial Research Only** (ROC HCI Institutional `.edu` DUA) | N/A | **`false`** | Track B | Strict non-commercial research only; redistribution prohibited. |
| `SRC-BD-RECRUITVIEW` | **CC BY-NC 4.0** + Gated Hugging Face Responsible AI Academic Policy | N/A | **`false`** | Track B | Strict non-commercial academic use only; redistribution prohibited. |
| `SRC-A-TPQI-NET-PDF-API` | Agency website policy / API registration required | N/A | **`false`** | Pending Review | Skipped until official written TPQI clearance. |
| `SRC-C-OCSC-TH` | **Copyright © OCSC** (Thai Copyright Act B.E. 2537 § 14 applies to authored manuals; website ToS restricts commercial reuse) | N/A | **`false`** | Pending Review | Skipped until official written OCSC permission. |
| `SRC-A-MHESI-UNIV` | **`License not specified`** (verified live on `data.mhesi.go.th` & `data.go.th`) | N/A | **`false`** | Pending Review | Skipped per fail-closed policy. |
| `SRC-A-NSO-TSCO` | Publication terms unclear; no open CSV on `data.go.th` | N/A | **`false`** | Pending Review | Skipped pending NSO verification. |
| `SRC-C-CEFR-COE` | **All Rights Reserved © Council of Europe** (Non-commercial excerpts <500 words only) | N/A | **`false`** | Pending Review | Excluded; replaced in Track A by U.S. Public Domain ILR Speaking Scale. |
| `SRC-E-LIVECAREER-RESUMES` | Conflicting uploader CC0 tags vs commercial site ToS; no candidate consent | N/A | **`false`** | Rejected Class E | Permanently rejected. |
| `SRC-E-HF-SYNTHETIC-INTERVIEWS` | Synthetic / LLM-generated community datasets | N/A | **`false`** | Rejected Class E | Permanently rejected. |

---

## 3. Critical License Audit Catch Highlights

1. **`Anthropic/AnthropicInterviewer` Dual License Discrepancy Caught:** Hugging Face YAML metadata declares `license: mit`, which would mislead naive scrapers. Live inspection of the verbatim `README.md` (`licenses/snapshots/anthropic_interviewer_README.md`) proved: **`Data released under CC-BY, code released under MIT License`**.
2. **`MHESI` Unspecified Licenses Caught:** Live CKAN API queries against `data.mhesi.go.th` and `data.go.th` proved all inspected university datasets report `license_id: "License not specified"` — prevented unverified ingestion.
3. **`CEFR Companion Volume` Copyright Caught:** Confirmed **All Rights Reserved** by Council of Europe (commercial/bulk ingestion prohibited without written consent) and substituted cleanly with the **U.S. Public Domain ILR Speaking Scale** (`SRC-C-ILR-SPK`).
4. **Thai Government Agency Manual Distinction (`OCSC`):** Distinguished Thai Copyright Act B.E. 2537 § 7(3) (statutes/announcements) from § 14 (authored training/assessment manuals), preventing unauthorized commercial ingestion of OCSC manuals.
