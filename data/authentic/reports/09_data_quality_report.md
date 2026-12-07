# 09. Authentic Dataset Data Quality Report

**Validated At (UTC):** `2026-12-06T02:49:25.590829+00:00`  
**Overall Validation Gate:** `PASSED`  
**Raw Files Verified via SHA-256:** `21` (Failures: `0`)  
**Total Normalized Records (Track A Commercial):** `44,296`  
**Total Normalized Records (Track B Research-Only / Auxiliary):** `1,250`

---

## 1. Integrity, Traceability & Schema Validation Checks

| Check | Track A (Commercial-Safe) | Track B (Research-Only / Auxiliary) | Status |
| :--- | :---: | :---: | :---: |
| 12 Mandatory Source Metadata Fields (Pydantic v2) | 0 errors (44,296 validated) | 0 errors (1,250 validated) | PASS |
| Verbatim `original_text` Non-Empty Preservation | 0 empty | 0 empty | PASS |
| Duplicate `record_id` Check | 0 | 0 | PASS |
| Cryptographic Raw-File SHA-256 Traceability Link | 0 broken | 0 broken | PASS |
| Track A / Track B Boundary Violations | 0 | 0 | PASS |

---

## 2. Track A (Commercial-Safe) Record Breakdown

### By Normalized File
| File (`processed/track_a_commercial/`) | Record Count |
| :--- | ---: |
| `esco_1_2_1_en_isco08.jsonl` | 619 |
| `esco_1_2_1_en_occupations.jsonl` | 3,039 |
| `esco_1_2_1_en_skills.jsonl` | 13,939 |
| `ilr_speaking_scale.jsonl` | 11 |
| `onet_31_0_competency_elements.jsonl` | 3,006 |
| `onet_31_0_occupations.jsonl` | 1,016 |
| `onet_31_0_tasks.jsonl` | 18,838 |
| `opm_structured_interviews_and_mosaic.jsonl` | 112 |
| `tpqi_thai_occupational_standards.jsonl` | 3,606 |
| `uk_success_profiles.jsonl` | 98 |
| `va_pbi_interview_guide.jsonl` | 12 |

### By Source, Language, and Record Type
- **By Source ID:** `{"SRC-A-ESCO-121-API": 17597, "SRC-C-ILR-SPK": 11, "SRC-A-ONET-31": 22860, "SRC-C-OPM-SI-MOSAIC": 112, "SRC-A-TPQI-DATAGO-QUAL": 3606, "SRC-C-UK-SP": 98, "SRC-C-VA-PBI": 12}`
- **By Original Language:** `{"en": 40690, "th": 3606}`
- **By Record Type:** `{"occupation": 8280, "skill_or_competency": 16987, "speaking_proficiency_level": 11, "occupation_task": 18838, "interview_guideline": 68, "assessment_rubric": 112}`
- **By Authenticity Class:** `{"A": 44063, "C": 233}`

---

## 3. Track B (Isolated Research-Only / Optional Auxiliary) Record Breakdown

| File (`processed/track_b_research_only/`) | Record Count |
| :--- | ---: |
| `auxiliary_anthropic_interviewer_workplace_ai.jsonl` | 1,250 |

- **By Source ID:** `{"SRC-B-ANTHROPIC-AUX": 1250}`
- **By Original Language:** `{"en": 1250}`
- **By Record Type:** `{"auxiliary_workplace_interview_transcript": 1250}`

---

## 4. Automated PII Pattern Audit

Automated regex scans (`email`, `Thai National ID`, `US SSN`) were executed across all verbatim original records:
- **Track A Pattern Hits:** `{"SRC-C-UK-SP:email": 5}` *(Note: Official government documents such as OPM/UK/VA guides occasionally contain institutional agency contact emails like `assessment_information@opm.gov`, NOT candidate personal PII.)*
- **Track B Pattern Hits:** `{}`

## 5. Known Gaps / Unavailable Authentic Data (Honest Non-Fabrication Notice)

- **BLS OOH XML (`SRC-A-BLS-OOH-XML`)** and **ILO ISCO-08 Direct (`SRC-A-ILO-ISCO08-DIRECT`)**: Origin servers returned HTTP 403 (WAF) to automated HTTP clients. Pipeline supports reproducible offline ingestion when manually downloaded via browser into `raw/track_a_commercial/`. *(Note: 619 official ISCO-08 occupational groups were retrieved cleanly via the European Commission ESCO v1.2.1 REST API under CC BY 4.0.)*
- **Thai Human Job Interview Transcripts, Human STAR-Annotated Answers, University/Scholarship Interview Transcripts, and Open Consented Real Resumes**: Publicly unavailable under verifiable authentic open licenses — **zero synthetic records fabricated**.
