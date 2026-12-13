# 01. Authentic Dataset Source Inventory Report

**Inventory Date:** 2026-12-06  
**Machine-Readable Registry:** [`manifests/source_inventory.json`](../manifests/source_inventory.json)  
**Total Inventoried Sources:** `19` (`9` Track A Commercial-Safe | `3` Track B Research-Only & Auxiliary | `5` Pending Review | `2` Rejected Class E)

---

## 1. Track A — Commercial-Safe Authentic Sources (Verified & Approved)

| `source_id` | Source Name | Class | Language | Original File(s) | Pub / Update Date | Verification Status | Downloaded / Records |
| :--- | :--- | :---: | :---: | :--- | :---: | :--- | :--- |
| `SRC-A-ONET-31` | O*NET 31.0 Database (USDOL/ETA) | **A** | `en` | `db_31_0_csv.zip` | `2026-08` | `VERIFIED_APPROVED` | **Downloaded** — 22,860 records (1,016 occ + 18,838 tasks + 3,006 elements) |
| `SRC-A-ESCO-121-API` | ESCO Classification v1.2.1 (European Commission REST API) | **A** | `en` | `esco_v1_2_1_en_{occupations,skills,isco08}_raw.json` | `2025-12` | `VERIFIED_APPROVED` | **Downloaded** — 17,597 records (3,039 occ + 13,939 skills + 619 ISCO-08) |
| `SRC-A-TPQI-DATAGO-QUAL` | TPQI Occupational Qualification Standards (`data.go.th`) | **A** | `th` | `opendata_standards_20220524.csv` | `2022-05-24` | `VERIFIED_APPROVED` | **Downloaded** — 3,606 authentic Thai records |
| `SRC-A-BLS-OOH-XML` | U.S. BLS Occupational Outlook Handbook XML | **A** | `en` | `xml-compilation.xml` | `2026` | `BLOCKED_WAF_MANUAL_DOWNLOAD` | **Awaiting manual browser drop-in** (origin HTTP 403 WAF; parser ready) |
| `SRC-A-ILO-ISCO08-DIRECT` | ILO ISCO-08 Official Direct Download (`ilostat.ilo.org`) | **A** | `en` | `ISCO-08_structure_and_definitions.csv` | `2012` | `BLOCKED_WAF_MANUAL_DOWNLOAD` | **Awaiting manual browser drop-in** (origin HTTP 403 WAF; 619 ISCO-08 groups already fetched via ESCO v1.2.1 API) |
| `SRC-C-OPM-SI-MOSAIC` | U.S. OPM Structured Interviews & MOSAIC Competencies | **C** | `en` | 5 official PDFs (`guide.pdf`, `structured-interview-example.pdf`, `interviewing_tips_selecting_official.pdf`, `mosaic-studies-competencies.pdf`, `proficiency-levels-for-leadership-competencies.pdf`) | `2008-2024` | `VERIFIED_APPROVED` | **Downloaded** — 112 verbatim PDF pages |
| `SRC-C-VA-PBI` | U.S. VA Performance-Based Interviewing (PBI) Official Guide | **C** | `en` | `va_careers_interview_process_pbi.html` | `2026` | `VERIFIED_APPROVED` | **Downloaded** — 12 official guidance sections |
| `SRC-C-UK-SP` | UK Civil Service Success Profiles (GOV.UK Cabinet Office) | **C** | `en` | 5 official HTML guides (`behaviours`, `strengths`, `candidate-overview`, `experience`, `technical`) | `2024` | `VERIFIED_APPROVED` | **Downloaded** — 98 official rubric & guidance sections |
| `SRC-C-ILR-SPK` | U.S. ILR Skill Level Descriptions — Speaking (`govtilr.org`) | **C** | `en` | `ILRscale2.htm` | `2011` | `VERIFIED_APPROVED` | **Downloaded** — 11 proficiency level descriptors (Preface + Levels 0–5) |

---

## 2. Track B — Research-Only & Optional Auxiliary Sources (Strictly Isolated, `commercial_allowed = false`)

| `source_id` | Source Name | Class | Language | Access / License Constraint | Domain Scope | Status |
| :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| `SRC-BD-MIT-INTERVIEW` | MIT Interview Dataset (Naim et al., IEEE Trans. Affective Computing) | **B + D** | `en` | Gated institutional `.edu` DUA — Academic/Non-Commercial only | Real human mock job interviews (138 sessions) | **Not Downloaded** (DUA required; never bypassed) |
| `SRC-BD-RECRUITVIEW` | RecruitView (`AI4A-lab/RecruitView`, `arXiv:2512.00450`) | **B + D** | `en` | CC BY-NC 4.0 + Gated HF Responsible AI approval — Academic only | Real human multimodal interview clips (2,011 clips) | **Not Downloaded** (DUA required; never bypassed) |
| `SRC-B-ANTHROPIC-AUX` | AnthropicInterviewer (`Anthropic/AnthropicInterviewer`) | **B** | `en` | Data: `CC-BY` (version unspecified) / Code: `MIT` — Isolated Optional Auxiliary | **Workplace AI adoption** (AI-conducted qualitative interviews; **NOT hiring/STAR**) | **Downloaded ONLY into isolated Track B** — 1,250 transcripts |

---

## 3. Pending Review Sources (Held — NOT Downloaded, `commercial_allowed = false`)

| `source_id` | Source Name | Class | Language | Reason Held in Pending Review |
| :--- | :--- | :---: | :---: | :--- |
| `SRC-A-TPQI-NET-PDF-API` | TPQI-NET Detailed Competency PDFs & TPQI API | **A** | `th` | Agency website policy & API Client Key registration required; commercial reuse unconfirmed. |
| `SRC-C-OCSC-TH` | OCSC Interview Assessment & Core Competency Manuals (สำนักงาน ก.พ.) | **C** | `th` | Copyright © OCSC; commercial reuse not authorized under Thai Copyright Act § 14 / website ToS. |
| `SRC-A-MHESI-UNIV` | MHESI Thai Higher Education Open Data (`data.mhesi.go.th`) | **A** | `th` | Live CKAN metadata explicitly reports `license_id: "License not specified"`. |
| `SRC-A-NSO-TSCO` | NSO Thai ISCO-08 Translation (การจัดประเภทอาชีพตามมาตรฐานสากล) | **A** | `th` | No open-licensed machine-readable CSV/XLSX available on `data.go.th`. |
| `SRC-C-CEFR-COE` | Council of Europe CEFR Companion Volume | **C** | `en` | All Rights Reserved (>500 words or commercial use prohibited without written permission). |

---

## 4. Rejected Class E Sources (Permanently Unapproved — Zero Files Downloaded)

| `source_id` | Source / Category | Class | Reason for Rejection |
| :--- | :--- | :---: | :--- |
| `SRC-E-LIVECAREER-RESUMES` | Kaggle / HF LiveCareer-scraped Resume datasets | **E** | Scraped from ToS-protected commercial portal without documented candidate consent; unreliable CC0 uploader tags; PII risk. |
| `SRC-E-HF-SYNTHETIC-INTERVIEWS` | HF LLM-synthesized interview & Thai distilled chat dumps (`Nembi/llm-job-interview-dataset`, `Thaweewat/gpteacher-20k-th`, etc.) | **E** | AI-generated / machine-translated synthetic outputs; violates Policies #1–#4 and #7. |
