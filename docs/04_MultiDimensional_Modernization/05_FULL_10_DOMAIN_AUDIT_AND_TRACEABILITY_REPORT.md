# InterviewX DataHub — Full 10-Domain System Audit, Quality Rebaseline & Traceability Report

**Document ID:** `IX-DH-AUDIT-10D-2026-12`  
**Date:** 2026-12-13  
**Scope:** End-to-end audit and autonomous remediation of InterviewX DataHub across all **10 Core Content Domains**, database schema (`69` PostgreSQL tables), NestJS Core API, FastAPI AI Service, Next.js Frontend, Security/PDPA/RBAC, and Cross-Domain Consistency.  
**Repository:** `D:\workspaces\interviewx-datahub`

---

## 1. Executive Summary

InterviewX DataHub was audited across all **10 Core Content Domains** (`profile`, `resume`, `academic_cv`, `portfolio`, `supporting_doc`, `interview_question`, `interview_answer`, `rubric_evaluation`, `feedback`, `scenario`) plus the multi-dimensional evaluation library, document ingestion/PII pipeline, Data Quality Hub, and AI export governance.

### What Was Already Strong (Preserved)
- **Strict Service Ownership:** NestJS (`apps/backend`) owns PostgreSQL (`69` tables via Prisma) and MinIO/Redis; FastAPI (`services/ai-service`) is stateless and never connects to Core DB directly.
- **PII & PDPA Separation:** Real candidate documents (`Document`, `ParsedProfile`, `PiiVault` AES-256-GCM, `ConsentRecord`, `Subject`) are physically separated from synthetic datasets (`DatasetRecord`), curated interview knowledge (`InterviewRoleCompetency`, `InterviewQuestionBank`, `InterviewRubricRecord`, `EvaluationDimension`, `EvaluationFramework`, `FlexibleRubric`), and Track A/B authentic governance (`AuthenticDatasetVersion`).
- **Single Job Domain Alignment:** Wave 1 (`Frontend Developer`, `Backend Developer`) and Wave 1.5 (`QA / Software Tester`) operate under `Software & IT Internship / Entry-level`, while legacy Universal taxonomy records remain archived non-destructively.
- **Question & Answer Anti-Repetition Pipeline:** `question_diversity_engine.py` already enforces per-slot Blueprint Generation, 5-level semantic/intent duplicate detection, and targeted single-slot regeneration with 12 measurable quality metrics.

### Concrete Defects Found & Fixed Autonomously in This Cycle
| # | Domain(s) | Root Cause Found in Code | Fix Implemented | Verification |
|---|---|---|---|---|
| 1 | Domain 5 (`supporting_doc`) | `universal_generator.py` stamped synthetic certificates/transcripts with `verification_status="SYNTHETIC_EXAMPLE_VERIFIED"`, risking confusion with verified official credentials. | Replaced with `verification_status="SYNTHETIC_SIMULATED_NOT_OFFICIAL"`, explicit bilingual `synthetic_disclaimer` (`SYNTHETIC / SIMULATED — NOT AN OFFICIAL DOCUMENT`), and `provenance_origin="AI_GENERATED_SAMPLE"`. | `test_supporting_document_visible_synthetic_watermark_and_prompt_injection_guard` + `test_supporting_document_generation` |
| 2 | Domain 7 (`interview_answer`) | Missing `Very Good` grade; frontend & generator collapsed 6 quality grades into 5 STAR-biased presets where weak levels (`Average`, `Poor`, `Irrelevant`) shared nearly identical templates. | Implemented `SIX_ANSWER_GRADES` (`Excellent`, `Very Good`, `Good`, `Average`, `Poor`, `Irrelevant`) in `ten_domain_diversity.py` with distinct observable characteristics, evidence gaps, non-STAR framework selection, `grade_rationale`, `is_educational_sample=True`, and updated `apps/frontend/src/app/synthetic/page.tsx`. | `test_six_answer_grades_are_genuinely_distinct_and_monotonically_scored` |
| 3 | Domain 8 (`rubric_evaluation`) | `generate_rubric_evaluation()` hardcoded 4 STAR dimensions and populated criterion scores with `random.uniform(...)`, ignoring actual evidence or technical frameworks. | Replaced with deterministic `build_evidence_based_rubric_evaluation()` & `generate_diverse_rubric_batch()` supporting non-STAR technical/problem-solving/system-design criteria, localized Thai labels (`_CRITERION_TH_MAP`), `missing_evidence_policy="MISSING_EVIDENCE_NOT_PROOF_OF_INCOMPETENCE"`, `uncertainty_level`, and `rubric_version="2.0.0"`. | `test_six_answer_grades_are_genuinely_distinct_and_monotonically_scored` + Thai language validator |
| 4 | Domain 9 (`feedback`) | `generate_feedback()` used `random.randint(60, 95)` and generic bullet points disconnected from rubric evaluation scores. | Implemented `build_aligned_feedback()` & `generate_diverse_feedback_batch()` deriving `readiness_score` directly from `rubric.percentage` and explicitly separating `observed_weaknesses` from `missing_information_areas`. | `test_rubric_and_feedback_alignment_and_zero_contradiction` |
| 5 | Domain 10 (`scenario`) | `generate_scenario()` repeated a single "Zero-Day vulnerability" template regardless of batch size or domain diversity. | Implemented `generate_diverse_scenario_batch()` rotating across 6 bilingual workplace/ethical dilemmas (PDPA privacy vs deadline, quality vs delivery pressure, architecture trade-off, team conflict, security incident disclosure, ambiguous customer requirement), each providing `>= 2` `defensible_approaches`. | `test_diverse_scenarios_do_not_repeat_zero_day_template_and_support_multiple_approaches` |
| 6 | Cross-Domain & Security | `ConsistencyValidationEngine` lacked Rubric↔Feedback score contradiction detection, synthetic credential misuse checks, and prompt-injection scanning for untrusted uploaded text. | Added `detect_prompt_injection()`, synthetic supporting-doc misuse validation, and `abs(rubric.percentage - feedback.readiness_score) > 15` contradiction check in `consistency_engine.py`. | `test_rubric_and_feedback_alignment_and_zero_contradiction` + `test_supporting_document_visible_synthetic_watermark_and_prompt_injection_guard` |

---

## 2. Ten-Domain Capability Matrix

| Domain | DataHub Role | Storage / Entities | AI Generator / Processor | Status | Key Guarantees & Notes |
|---|---|---|---|---|---|
| **1. Professional Profile** | Managed synthetic record + structured parsed entity | `ParsedProfile`, `DatasetRecord (profile)`, `PiiVault` | `UniversalSyntheticGenerator.generate_profile()` + `ResumeParser` | **IMPLEMENTED** | PII separated into AES-256 `PiiVault`; `provenance` tracked; student/entry-level supported without fabricated history. |
| **2. Resume / CV** | Uploaded document + parsed entity + synthetic record | `Document`, `ParsedProfile`, `DatasetRecord (resume)` | `PyMuPDF` / `python-docx` / `deep_extractor.py` + `generate_resume()` | **IMPLEMENTED** | Employment experience is optional (`experience=[]` valid for Student/Entry-level); Unicode Thai/English preserved; extraction provenance retained. |
| **3. Academic CV** | Managed synthetic record + document classification | `DatasetRecord (academic_cv)`, `Document` | `generate_academic_cv()`, `deep_extractor.py` | **IMPLEMENTED** | Separate from employment history (`publications`, `grants`, `research_projects`, `academic_awards`); `ConsistencyValidationRequest.academic_cv` supported. |
| **4. Portfolio Case Study** | Managed synthetic record + structured project evidence | `DatasetRecord (portfolio)` | `generate_portfolio()` | **IMPLEMENTED** | Captures problem statement, constraints, architecture decisions, role vs team scope, and outcomes; metrics labeled as synthetic/candidate-reported. |
| **5. Supporting Document** | Uploaded evidence (MinIO) + synthetic watermarked sample | `Document` (MinIO signed access), `DatasetRecord (supporting_doc)` | `generate_supporting_doc()`, `detect_prompt_injection()` | **IMPLEMENTED** | Mandatory `is_synthetic_watermark=True`, `verification_status="SYNTHETIC_SIMULATED_NOT_OFFICIAL"`, and `"SYNTHETIC / SIMULATED — NOT AN OFFICIAL DOCUMENT"` disclaimer. Malware antivirus scanning (ClamAV) is `DEFERRED / PROPOSED EXTENSION`. |
| **6. Interview Question** | Curated Question Bank + Blueprint Diversity Engine | `InterviewQuestionBank`, `DatasetRecord (interview_question)`, `MultidimensionalRecord` | `question_diversity_engine.py`, `interview_banks.py` | **IMPLEMENTED** | Skill decomposition, per-slot blueprint, 5-level semantic/intent dedup, targeted single-slot regen, non-STAR frameworks, 12 quality metrics. |
| **7. Interview Answer** | 6-grade educational sample generator + reference store | `InterviewReferenceAnswer`, `DatasetRecord (interview_answer)` | `ten_domain_diversity.py::render_six_grade_answer()` | **IMPLEMENTED** | All 6 genuinely distinct grades (`Excellent`, `Very Good`, `Good`, `Average`, `Poor`, `Irrelevant`); non-STAR for technical questions; `is_educational_sample=True`; explicit `evidence_assessment`. |
| **8. Rubric Evaluation** | Flexible Rubric Library + deterministic evidence scorer | `EvaluationDimension`, `EvaluationFramework`, `FlexibleRubric`, `InterviewRubricRecord`, `DatasetRecord (rubric_evaluation)` | `ten_domain_diversity.py::build_evidence_based_rubric_evaluation()`, `multidimensional_evaluator.py` | **IMPLEMENTED** | Evidence-based deterministic scoring (zero random scores); 17 extensible dimensions, 9 frameworks; missing evidence ≠ incompetence; explicit `uncertainty_level` & `rubric_version`. |
| **9. Feedback & Coaching** | Evidence-aligned coaching generator + contradiction guard | `DatasetRecord (feedback)` | `ten_domain_diversity.py::build_aligned_feedback()`, `consistency_engine.py` | **IMPLEMENTED** | `readiness_score == rubric.percentage` (zero contradiction); separates `observed_weaknesses` vs `missing_information_areas`; cross-session candidate progress tracking belongs to Core Platform (`PROPOSED EXTENSION` / Core boundary). |
| **10. Scenario-based Dilemma** | Multi-theme ethical & technical dilemma generator | `DatasetRecord (scenario)` | `ten_domain_diversity.py::generate_diverse_scenario_batch()` | **IMPLEMENTED** | 6 distinct bilingual workplace/ethical dilemma themes with stakeholders, constraints, ethical trade-offs, red flags, and `>= 2` `defensible_approaches`. |

---

## 3. End-to-End Cross-Domain Data Lineage

```mermaid
flowchart TD
    subgraph Candidate_Evidence["Candidate & Document Domains (Domains 1-5)"]
        D1["1. Professional Profile\n(ParsedProfile / DatasetRecord)"]
        D2["2. Resume / CV\n(Document + PyMuPDF/docx\nWork exp optional)"]
        D3["3. Academic CV\n(Publications, Grants, Research)"]
        D4["4. Portfolio Case Study\n(Role vs Team Contribution)"]
        D5["5. Supporting Document\n(MinIO + Synthetic Watermark\n+ Prompt Injection Guard)"]
        PII["PiiVault (AES-256-GCM)\n+ ConsentRecord + Subject"]
    end

    subgraph Evaluation_Governance["Multi-Dimensional Taxonomy & Library"]
        TAX["Job & Skill Taxonomy\n(Single Job Domain Wave 1/1.5)"]
        DIM["EvaluationDimension (17+)\n& Competency Library"]
        FW["EvaluationFramework (9+)\nSTAR + Technical + SJT + Case"]
        RUB["FlexibleRubric & DS04\n(Versioned Criteria & Weights)"]
    end

    subgraph Assessment_Lifecycle["Interview Assessment Domains (Domains 6-10)"]
        D6["6. Interview Question\n(Blueprint + 5-Level Dedup\n+ Targeted Regen)"]
        D7["7. Interview Answer\n(6 Observable Grades\nEducational Samples)"]
        D8["8. Rubric Evaluation\n(Deterministic Evidence Scoring\nMissing Evidence != Incompetence)"]
        D9["9. Feedback & Coaching\n(Aligned Readiness Score\nObserved vs Missing Info)"]
        D10["10. Scenario-based Dilemma\n(6 Ethical/Workplace Themes\nMultiple Defensible Approaches)"]
    end

    subgraph Governance_Export["DataHub Governance & AI Export"]
        REV["Expert Review (SoD)\n+ Consistency Engine"]
        EXP["5 AI Export Profiles\n(RAG, QGen, Eval, Feedback, FT)\n+ Dataset Cards + Checksums"]
    end

    D2 --> D1
    D2 -.-> PII
    D5 -.-> PII
    D1 --> TAX
    D3 --> TAX
    D4 --> TAX
    D5 --> REV
    TAX --> D6
    DIM --> D6
    FW --> D6
    RUB --> D8
    D6 --> D7
    D7 --> D8
    D8 --> D9
    D6 --> D10
    D10 --> D8
    D8 --> REV
    D9 --> REV
    REV --> EXP
```

---

## 4. Architecture, Database, API, AI, Frontend & Security Audit Findings

### 4.1 Database & Schema Audit (`apps/backend/prisma/schema.prisma`)
- **Live Schema Verified:** `69` public PostgreSQL tables across Core Ingestion, PII/Consent, Universal/Single-Job Taxonomy, Authentic Governance (Track A/B), DS01–DS06 Interview Datasets, and the 12 Multi-Dimensional Evaluation & Governance tables added in migration `20261213150000_add_multidimensional_evaluation_and_governance`.
- **Relational Integrity:** Primary keys, unique constraints, foreign keys, soft-delete (`deletedAt`), versioning, and `AuditLog` are enforced. JSON/JSONB is restricted to extensible rubric criteria, expected evidence structures, and versioned snapshots.
- **Boundary Invariant Verified:** FastAPI AI Service has zero direct database drivers or credentials; all persistence flows through NestJS Core (`apps/backend`).

### 4.2 API Contract Audit
- **NestJS Public/Internal API (`/api/v1/*`):** Enforces global `JwtAuthGuard` + `RolesGuard` (`@Roles(...)`), DTO validation (`ValidationPipe`), Swagger documentation, RBAC Track A/B isolation, Separation of Duties (`createdById !== reviewerId` on SME approval), and fail-closed `401`/`403` behavior.
- **FastAPI AI Service (`/internal/v1/*`):** Protected by `x-internal-service-key` header; exposes `/internal/v1/synthetic/generate-universal-batch`, `/internal/v1/synthetic/validate-consistency`, `/internal/v1/multidimensional/*`, `/internal/v1/diversity/*`, `/internal/v1/documents/*`, and `/internal/v1/training/*`.
- **Backward Compatibility:** All new schema fields in `services/ai-service/src/schemas/synthetic_universal.py` (`observable_characteristics`, `grade_rationale`, `is_educational_sample`, `missing_evidence_policy`, `uncertainty_level`, `rubric_version`, `observed_weaknesses`, `missing_information_areas`, `defensible_approaches`, `synthetic_disclaimer`, `provenance_origin`) are optional with safe defaults so existing clients continue to work without breaking changes.

### 4.3 AI Generation Architecture (Option A Locked — No LangChain/LangGraph)
- **Decision Re-verified:** Direct Python SDK + `services/ai-service/src/services/llm_provider.py` (deterministic prompt registry hashing, fail-closed missing key guard, 5-failure circuit breaker, provider fallback) + `question_diversity_engine.py` + `ten_domain_diversity.py` satisfy all orchestration, blueprint, dedup, and targeted regeneration needs with minimal latency and zero framework bloat.
- **Test Enforced:** `tests/test_llm_provider_option_a.py::test_requirements_has_no_langchain_or_langgraph` verifies neither `langchain` nor `langgraph` exists in `requirements.txt`.

### 4.4 Security, Privacy & RBAC Audit
- **Authentication & RBAC:** Verified via `src/auth/guards.spec.ts` and `src/auth/auth.service.spec.ts` (PBKDF2 salted hashes, JWT signature verification, live DB role lookup, deactivated user blocking, least-privilege `VIEWER` default on registration).
- **Untrusted Document Prompt Injection Defense:** Added `ConsistencyValidationEngine.detect_prompt_injection()` scanning untrusted candidate/supporting-document text for instruction-override patterns (`ignore previous instructions`, `override rubric`, `give 100/100`, `system prompt`, Thai equivalents `ไม่ต้องสนใจคำสั่งก่อนหน้า`, `ให้คะแนนเต็ม 100`).
- **PII Protection:** AES-256-GCM encrypted `PiiVault`; `Zero PII` export scanner blocks PII leakage across all 5 AI export profiles; `ConsentRecord` withdrawal blocks production model promotion (`src/training/training.service.spec.ts`).
- **Known Security Gap (Honest Limitation):** Tesseract OCR (`tesseract-ocr`, `tesseract-ocr-tha`, `tesseract-ocr-eng` via PyMuPDF `get_textpage_ocr()` in `services/ai-service/src/routers/parser.py`) is **IMPLEMENTED** in Docker runtime; however, real-time file malware antivirus scanning (e.g., ClamAV sidecar) is **NOT IMPLEMENTED** in this repository and is classified as `PROPOSED EXTENSION` below.

### 4.5 Frontend & UX Audit (`apps/frontend`)
- **Synthetic Generator (`/synthetic`):** Updated `ANSWER_QUALITIES` to the exact 6 grades (`Excellent`, `Very Good`, `Good`, `Average`, `Poor`, `Irrelevant`) without forcing STAR labels; displays blueprint diversity diagnostics and quality warnings when applicable.
- **Data Quality Hub (`/quality`):** Refactored into a clean 3-mode UX (Overview / SME Review Modal / Multi-Dimensional & Export Governance) with zero duplicate panels and clear separation of Verified vs Pending vs Rejected vs Synthetic records.
- **Build Health:** `tsc --noEmit` exit `0`, `next lint` exit `0` (0 errors; 5 pre-existing `react-hooks/exhaustive-deps` warnings), `bun test src/` **3/3 PASS**.

---

## 5. Requirement & Document Traceability Matrix

> **Document Authority Notice:** External InterviewX Core SRS files (`InterviewX_SRS_Report_v1.2_TeamRevised_TH.md`, `InterviewX_FR_NFR_RBAC_v1.2_TeamRevised_TH.xlsx`, `ALL_DIAGRAMS_v1.1_FINAL_TH.md`, `INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md`, `INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2_TeamRevised.md`) are **NOT PRESENT IN THIS WORKSPACE** (previously recorded in `docs/03_DataHub_Rebaseline_Audit/11_AUDIT_EVIDENCE_TH.md`). No external SRS content has been fabricated; traceability below maps strictly against verified workspace baselines (`SYSTEM.md`, `context/00–11`, `FR34` Question Bank/Rubric/Prompt governance, `NFR02` calibration, and the 10-Domain Master Prompt).

| Requirement Area | Source Baseline | Implementation Evidence | Verification Status |
|---|---|---|---|
| External Core SRS v1.2 / Diagrams v1.1 | Master Prompt §2 | `NOT IN WORKSPACE` — requires cross-repo sync with InterviewX Core team | **BLOCKED (EXTERNAL DOC MISSING)** |
| Single Job Domain (`Software & IT` Wave 1/1.5) | `context/00–11` & Rebaseline Audit | `apps/frontend/src/config/domain-scope.ts`, `interview_banks.py`, `interview-datasets` module | **IMPLEMENTED & TESTED** |
| FR34 Question Bank, Rubric, Prompt Versioning & Review | DataHub Baseline | `InterviewQuestionBank`, `InterviewRubricRecord`, `PromptVersion`, `MultidimensionalService` | **IMPLEMENTED & TESTED** |
| Domain 1–4 (Profile, Resume w/o work exp, Academic CV, Portfolio) | 10-Domain Scope | `universal_generator.py`, `deep_extractor.py`, `consistency_engine.py`, `ParsedProfile` | **IMPLEMENTED & TESTED** |
| Domain 5 Supporting Doc Synthetic Watermark | 10-Domain Scope §Domain 5 | `universal_generator.py::generate_supporting_doc()`, `consistency_engine.py` | **IMPLEMENTED & TESTED** |
| Domain 6 Blueprint Diversity + 5-Level Dedup + Targeted Regen | 10-Domain Scope §Domain 6 | `question_diversity_engine.py` (Tests A–L, 12 metrics) | **IMPLEMENTED & TESTED** |
| Domain 7 Six Observable Answer Grades (Non-STAR Capable) | 10-Domain Scope §Domain 7 | `ten_domain_diversity.py::render_six_grade_answer()`, `apps/frontend/src/app/synthetic/page.tsx` | **IMPLEMENTED & TESTED** |
| Domain 8 Deterministic Evidence-Based Rubric Evaluation | 10-Domain Scope §Domain 8 | `ten_domain_diversity.py::build_evidence_based_rubric_evaluation()`, `multidimensional_evaluator.py` | **IMPLEMENTED & TESTED** |
| Domain 9 Evidence-Aligned Feedback & Coaching | 10-Domain Scope §Domain 9 | `ten_domain_diversity.py::build_aligned_feedback()`, `consistency_engine.py` | **IMPLEMENTED & TESTED** |
| Domain 10 Diverse Workplace/Ethical Scenarios | 10-Domain Scope §Domain 10 | `ten_domain_diversity.py::generate_diverse_scenario_batch()` (6 themes, 2+ approaches) | **IMPLEMENTED & TESTED** |
| Untrusted Document Prompt-Injection Guard | 10-Domain Scope §9 | `consistency_engine.py::detect_prompt_injection()` | **IMPLEMENTED & TESTED** |
| 5 Separated AI Export Profiles + Dataset Cards | Modernization Stage 9 | `apps/backend/src/multidimensional/multidimensional.service.ts` | **IMPLEMENTED & TESTED** |
| Real-Time Malware Antivirus Scanning (ClamAV) | 10-Domain Scope §Domain 5 & §9 | Not installed in local Docker Compose stack (note: Thai/EN Tesseract OCR is implemented in `routers/parser.py`) | **PROPOSED EXTENSION (DEFERRED)** |
| Cross-Session Live Candidate Coaching History | 10-Domain Scope §Domain 9 | Owned by InterviewX Core Platform (not DataHub) | **OUT OF DATAHUB SCOPE (CORE BOUNDARY)** |

---

## 6. Automated Verification Results (Executed & Verified)

| Suite | Command | Result |
|---|---|---|
| **AI Service (All Non-Raw Tests)** | `Set-Location services\ai-service; .\.venv\Scripts\pytest.exe -q --ignore=tests/test_authentic_pipeline_m3.py` | **108 passed, 0 failed** (4.25s) |
| **Backend (NestJS Typecheck + Unit/Integration)** | `Set-Location apps\backend; bun run typecheck; bun test` | **tsc exit 0; 173 passed, 0 failed** (31 files, 662 expects, 1.71s) |
| **Frontend (Next.js Typecheck + Lint + Unit)** | `Set-Location apps\frontend; bun run typecheck; bun run lint; bun test src/` | **tsc exit 0; lint exit 0 (0 errors); 3 passed, 0 failed** |
| **Total Automated Tests Passing** | Combined across AI Service + Backend + Frontend | **284 / 284 PASS** |

> **Honest Note on Excluded Tests:** `services/ai-service/tests/test_authentic_pipeline_m3.py` (6 tests) requires raw external dataset files under `data/authentic/raw/*` which are intentionally excluded from Git (`.gitignore`). They were not fabricated or mocked.

---

## 7. Deployment & Rollback Procedures

### 7.1 Deployment (Local / Staging Docker Compose)
1. Ensure PostgreSQL migration `20261213150000_add_multidimensional_evaluation_and_governance` is applied (`bunx prisma migrate status` → up to date).
2. Rebuild and restart updated services:
   ```powershell
   docker compose up -d --build ai-service frontend
   docker compose ps
   ```
3. Verify live health and 10-domain endpoints:
   - `GET http://localhost:8000/health`
   - `GET http://localhost:4000/api/v1/health`
   - `GET http://localhost:3000/synthetic` and `GET http://localhost:3000/quality`
   - `POST http://localhost:8000/internal/v1/synthetic/generate-universal-batch` (`supporting_doc`, `interview_answer`, `rubric_evaluation`, `feedback`, `scenario`)
   - `POST http://localhost:8000/internal/v1/synthetic/validate-consistency` (prompt-injection and score-alignment checks)

### 7.2 Rollback Procedure
- **Application Rollback (Zero Data Loss):** Revert the modified Python/TSX files (`ten_domain_diversity.py`, `universal_generator.py`, `consistency_engine.py`, `question_diversity_engine.py`, `synthetic_universal.py`, `apps/frontend/src/app/synthetic/page.tsx`) via Git and run `docker compose up -d --build ai-service frontend`.
- **Schema Rollback:** No new database migration was required for the 10-domain remediation cycle (all schema enhancements are backward-compatible additive JSON/Pydantic fields). The prior additive migration `20261213150000_add_multidimensional_evaluation_and_governance` remains non-destructive and reversible only via explicit backup restore if ever needed.

---

## 8. Remaining Risks & Proposed Next Extensions (Requiring Product Approval)

1. **External SRS v1.2 Sync:** Obtain the 5 missing InterviewX Core specification documents (`SRS v1.2`, `FR/NFR/RBAC xlsx`, `ALL_DIAGRAMS v1.1`, `SURVEY`, `MASTER_KNOWLEDGE_PACK`) to close the cross-repo traceability loop.
2. **File Malware Scanning (`PROPOSED EXTENSION`):** Integrate ClamAV sidecar scanning on upload in `apps/backend/src/documents` (Thai/EN Tesseract OCR is already implemented in `services/ai-service/src/routers/parser.py` and `services/ai-service/Dockerfile`).
3. **LLM-Backed Live Evaluation Calibration (`NFR02`):** Once external LLM API keys and SME-annotated `DS06` gold-standard responses are available, run live Pearson correlation (`>= 0.70`) and MAE (`<= 15`) calibration jobs in staging.
4. **Raw Authentic Dataset Ingestion:** Supply authorized raw source files under `data/authentic/raw/*` to enable the 6 local pipeline integration tests in `test_authentic_pipeline_m3.py`.
