# 02 — รายงานการตรวจสอบ Repository ทั้งระบบ (Full Repository Audit)

> **ขอบเขต:** Stage 1 — ตรวจสอบ Repository จริงแบบ Read-Only (ไม่พึ่งพา README เพียงอย่างเดียว)  
> **สถานะการตรวจสอบ:** `[VERIFIED]` สำหรับโครงสร้างไฟล์, Source Code, Prisma Schema, SQL Migrations และ JSON Manifests; `[NOT VERIFIED]` สำหรับสถานะ Runtime จริงของ Docker/PostgreSQL/SeaweedFS และไฟล์ดิบที่ถูก `.gitignore`

---

## 1. Repository Inventory (รายการ Component ทั้งระบบ)

| Component | Path | Responsibility | Technology | Status | Dependencies | Evidence | Recommendation |
|---|---|---|---|---|---|---|---|
| **Monorepo Root** | [package.json](file:///D:/workspaces/interviewx-datahub/package.json), [docker-compose.yml](file:///D:/workspaces/interviewx-datahub/docker-compose.yml) | Workspace orchestration & 7-container local stack | Bun workspaces, Docker Compose | Implemented `[VERIFIED]` | Postgres 16, Redis 7, SeaweedFS, MLflow 2.17 | `docker-compose.yml` L1–213 | `KEEP` |
| **Backend Core API** | [apps/backend/src/](file:///D:/workspaces/interviewx-datahub/apps/backend/src/) | Business logic, Auth/RBAC, Consent, PII Vault, Authentic Governance, Export, Queue, Training | NestJS 10, Prisma 5.21, BullMQ, MinIO SDK | Implemented `[VERIFIED]` | PostgreSQL, Redis, SeaweedFS, AI Service, MLflow | 11 controllers / 129 endpoints | `KEEP` + `MODIFY` |
| **Auth & RBAC Module** | [apps/backend/src/auth/](file:///D:/workspaces/interviewx-datahub/apps/backend/src/auth/) | JWT Auth & 6-Role RBAC (`ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `VIEWER`, `RESEARCHER`, `AUDITOR`) | NestJS Guards, JWT | Implemented `[VERIFIED]` | Prisma `User` | `auth.controller.ts` (4 endpoints), `jwt-auth.guard.ts` | `KEEP` |
| **Documents & Ingestion** | [apps/backend/src/documents/](file:///D:/workspaces/interviewx-datahub/apps/backend/src/documents/) | Resume/CV upload, Magic-byte validation, 5-level quality, Training eligibility | NestJS, FileValidatorUtil | Implemented `[VERIFIED]` | MinIO, AI Service `/parser`, Prisma | `documents.controller.ts` (14 endpoints) | `REDUCE` / `DEFER` (Real CV non-MVP) |
| **Consent & PII Vault** | [apps/backend/src/consent/](file:///D:/workspaces/interviewx-datahub/apps/backend/src/consent/) | PDPA consent, `AuthorizationDecisionService`, AES-256-GCM PII Vault, 2-phase purge | Node Crypto, BullMQ, Prisma | Implemented `[VERIFIED]` | PostgreSQL, Redis `consent-storage-cleanup`, MinIO | `consent.controller.ts` (9 endpoints), `pii-vault.service.ts` | `KEEP` |
| **Taxonomy Module** | [apps/backend/src/taxonomy/](file:///D:/workspaces/interviewx-datahub/apps/backend/src/taxonomy/) | Universal Job taxonomy: 15 industries, 104 professions, 29 seniority, 15 formats, 15 skill cats | NestJS, Prisma, `seed-data.ts` | Implemented `[VERIFIED]` | PostgreSQL taxonomy tables | `taxonomy.controller.ts` (24 endpoints), `seed-data.ts` | `REDUCE` + `MODIFY` (Focus IT + add QA) |
| **Synthetic Generator API** | [apps/backend/src/synthetic/](file:///D:/workspaces/interviewx-datahub/apps/backend/src/synthetic/) | Orchestrate synthetic batch generation & record review | NestJS, Prisma | Implemented `[VERIFIED]` | AI Service `/synthetic`, Prisma `DatasetRecord` | `synthetic.controller.ts` (9 endpoints) | `MODIFY` (Focus DS01–DS06) |
| **Authentic DataHub (M1–M4 + Stages 2–7)** | [apps/backend/src/authentic/](file:///D:/workspaces/interviewx-datahub/apps/backend/src/authentic/) | Source registry, dual-flag license review, sync worker, freeze manifest, Stages 2–7 quality/readiness | NestJS, Prisma, Crypto Merkle/SHA-256 | Implemented `[VERIFIED]` | AI Service `/authentic` & `/quality`, Dual-IAM S3, PG triggers | `authentic.controller.ts` (49 endpoints), 14 services | `KEEP` + `MODIFY` (Extend to DS01–DS06) |
| **Dataset Export & MLflow** | [apps/backend/src/export/](file:///D:/workspaces/interviewx-datahub/apps/backend/src/export/) | Pre-export safety gate, PII regex redaction, grouped split, MLflow logging | NestJS, MinIO, MLflow REST | Implemented `[VERIFIED]` | SeaweedFS `dataset-exports`, MLflow | `export.controller.ts` (6 endpoints), `export.service.ts` | `MODIFY` (Add Core 7-file package) |
| **Training & Model Registry** | [apps/backend/src/training/](file:///D:/workspaces/interviewx-datahub/apps/backend/src/training/) | LoRA/QLoRA job orchestration & 8-point Model Promotion Gate | NestJS, Prisma | Implemented `[VERIFIED]` (Dry-run default) | AI Service `/training`, MinIO | `training.controller.ts` (8 endpoints) | `DEFER` (Core uses Hosted LLM) |
| **Queue & Workers** | [apps/backend/src/queue/](file:///D:/workspaces/interviewx-datahub/apps/backend/src/queue/) | 4 BullMQ queues & workers with retry/backoff | BullMQ, ioredis | Implemented `[VERIFIED]` | Redis 7 | `queue.service.ts` L94–271 | `KEEP` |
| **Object Storage Service** | [apps/backend/src/storage/](file:///D:/workspaces/interviewx-datahub/apps/backend/src/storage/) | Core MinIO + Authentic Dual-IAM S3 storage isolation (7 buckets) | `minio` SDK, SeaweedFS S3 | Implemented `[VERIFIED]` | SeaweedFS (`infra/seaweedfs/`) | `minio.service.ts`, `authentic-storage.service.ts` | `KEEP` |
| **Analytics & Metrics** | [apps/backend/src/analytics/](file:///D:/workspaces/interviewx-datahub/apps/backend/src/analytics/) | Dataset balance, Shannon-Wiener entropy, p95 latency, audit logs | NestJS, Prisma | Implemented `[VERIFIED]` | PostgreSQL | `analytics.controller.ts` (3 endpoints) | `KEEP` |
| **AI & Data Service** | [services/ai-service/](file:///D:/workspaces/interviewx-datahub/services/ai-service/) | Multi-format parsing/OCR, LLM extraction, Synthetic gen, Authentic zero-AI ingest, Quality Stages 2–5, Training stub | FastAPI, Pydantic v2, PyMuPDF, httpx, minio | Implemented `[VERIFIED]` | Gemini/OpenAI REST (optional), SeaweedFS, Tesseract | 6 routers / 25 endpoints, 12 pip deps | `KEEP` + `MODIFY` |
| **Frontend Studio** | [apps/frontend/](file:///D:/workspaces/interviewx-datahub/apps/frontend/) | 10-route management UI incl. `/quality` Governance & Human Review Studio | Next.js 14.2, React 18, Tailwind v3, TanStack | Implemented `[VERIFIED]` | Backend REST API `/api/v1` | `apps/frontend/src/app/` (10 routes) | `KEEP` + `MODIFY` |
| **Authentic Collection Scripts & Data** | [data/authentic/](file:///D:/workspaces/interviewx-datahub/data/authentic/) | Offline collection, normalization, SHA-256 verification, manifests, reports | Python 3, Pydantic, JSONL | Partial `[VERIFIED]` (raw/processed gitignored) | External HTTP sources, SeaweedFS | `manifests/*.json`, `scripts/*.py` | `KEEP` (Preserve raw/provenance) |
| **InterviewX Core Specs** | [docs-interviex/](file:///D:/workspaces/interviewx-datahub/docs-interviex/) | Core SRS v1.2, Diagrams D01–D27, Survey n=102, `001_core.sql`, OpenAPI contracts | Markdown, Mermaid, SQL, OpenAPI 3.1 | Documented `[VERIFIED]` | N/A (Reference docs) | `docs-interviex/` | `KEEP` (Source of Truth) |

---

## 2. การตรวจสอบ Data Pipeline ที่มีอยู่จริง (Existing Data Pipeline Audit)

| Pipeline Stage | สถานะจริง (`[VERIFIED]`) | หลักฐานจาก Code / Scripts | ช่องโหว่ / ความเหมาะสมต่อ Single Job Domain |
|---|---|---|---|
| **1. Source Collection** | **ทำงานได้จริง (บางส่วนติด WAF)** | `data/authentic/scripts/collect.py`, `source_inventory.json` (7/9 Track A, 1/3 Track B เก็บได้จริง; 2 แหล่งติด HTTP 403 WAF) | เน้นมาตรฐานอาชีพสากลกว้าง ๆ ไม่มีแหล่งข้อมูลคำถามสัมภาษณ์ Software/IT |
| **2. File Ingestion** | **ทำงานได้จริง** | `documents.service.ts` (Magic byte + EICAR), `authentic.py` (`/internal/v1/authentic/ingest`) | สำหรับ Core DataHub จะรับงานผ่าน Structured Datasets (`DS01–DS06`) มากกว่าไฟล์ Resume |
| **3. Raw Data Storage** | **ทำงานได้จริง** | SeaweedFS 7 buckets + `authentic_raw_artifacts` + PG immutability trigger `fn_prevent_raw_artifact_mutation` | `KEEP` — รักษา Raw Provenance ทั้งหมด |
| **4. Data Extraction** | **ทำงานได้จริง** | `parser.py` (PyMuPDF, python-docx, openpyxl, python-pptx, OCR), `authentic_extractor.py` (CSV/JSON/JSONL/PDF/HTML/XML/ZIP_CSV) | `llm_extractor.py` ใช้ `urllib.request` ไม่มี Retry/Token Tracking; `authentic_extractor.py` พร้อมใช้ |
| **5. Data Cleaning & Normalization** | **ทำงานได้จริง** | `authentic_normalizer.py` (Zero-AI verbatim + quarantine JSONL), `data/authentic/scripts/normalize.py` | พร้อมใช้สำหรับ Authentic; ต้องเพิ่ม Normalizer สำหรับ Schema `DS01–DS06` |
| **6. Classification** | **Prototype / Heuristic** | `parser.py` (`/classify` 13 document types), `semantic_intent_analyzer.py` (Stage 4 intent/competency) | `semantic_intent_analyzer.py` ใช้กับ Universal intent ต้องปรับ Taxonomy ให้ตรง Software Competency |
| **7. Skills Extraction** | **ทำงานได้จริง (Heuristic/LLM)** | `extractor.py`, `llm_extractor.py` (13 skill categories) | ยังผูกกับ Resume extraction; ต้อง Map เข้า `DS01` & `DS02` |
| **8. Data Validation** | **ทำงานได้จริง** | `quality-validation.service.ts` (5-level doc validation), `authentic/scripts/validate.py` (Pydantic v2) | ต้องเพิ่ม Domain-specific rules (เช่น ตรวจ STAR completeness, Rubric 4-dimension anchor) |
| **9. Data Quality (Stages 2–7)** | **ทำงานได้จริง** | `language_validator.py`, `similarity_detector.py`, `diversity_analyzer.py`, `authentic-quality-assessment.service.ts`, `authentic-readiness.service.ts` | ยอดเยี่ยมสำหรับ Integrity/Duplication/Language/Diversity; ต้องเพิ่มมิติ Technical Accuracy & Rubric Consistency |
| **10. Dataset Preparation** | **ทำงานได้จริง (Generic)** | `universal_generator.py` + `interview_banks.py` + `llm_synthetic_enhancer.py` | `interview_banks.py` เป็น Template กว้าง ๆ ไม่มีโจทย์ Software/IT เฉพาะทาง |
| **11. Dataset Publishing / Freeze** | **ทำงานได้จริง (Authentic M4)** | `authentic-snapshot-freeze.service.ts` (Merkle SHA-256 + `manifest_integrity_hash` + `quality_evidence_snapshot`) | `KEEP` และขยายให้รองรับการ Freeze ชุดข้อมูล `DS01–DS06` |
| **12. Export / Import** | **Export ทำงานได้ / Core Import ยังไม่มี** | `export.service.ts` (Alpaca/ShareGPT/ChatML/Embedding/JSON/JSONL/CSV/XLSX) + `authentic-export-eligibility.service.ts` | ยังไม่มี Export Package มาตรฐานสำหรับ InterviewX Core (`role_competencies.json`, `question_bank.json`, `rubric.json` ฯลฯ) |
| **13. Error Handling & Retry** | **ทำงานได้ไม่สม่ำเสมอ** | `embedding_provider.py` มี Retry+Backoff+Timeout; `llm_extractor.py` & `llm_synthetic_enhancer.py` **ไม่มี Retry** | ต้องปรับ LLM calls ให้มี Retry/Timeout/Circuit Breaker สอดคล้อง D27 |
| **14. Scheduling** | **ยังไม่มี Cron/Scheduler** | `queue.service.ts` มี BullMQ workers แต่ไม่มี Recurring Job Scheduler | ปัจจุบันสั่งงานแบบ Manual/API Trigger |
| **15. Logging & Audit** | **ทำงานได้จริง** | `AuditLog`, `PiiAccessLog`, `ProcessingAuthorizationLog`, `AuthenticQualityReviewHistory` | `KEEP` — ครบถ้วนและ Append-only |

---

## 3. การตรวจสอบฐานข้อมูล (Database Audit — Read-Only)

- **Database Technology `[VERIFIED]`:** PostgreSQL 16 (`postgres:16-alpine` ใน `docker-compose.yml`), ควบคุม Schema ด้วย Prisma `5.21.1` และ Raw SQL Constraints/Triggers ใน `apps/backend/prisma/migrations/` (12 migrations).
- **Database Ownership `[VERIFIED]`:** `apps/backend` (NestJS) เป็นผู้ถือครอง Schema และเชื่อมต่อ PostgreSQL เพียงผู้เดียว; `services/ai-service` (FastAPI) **ไม่มี** SQL driver หรือ `DATABASE_URL` ใน `requirements.txt` / `config.py`.
- **Table Inventory Summary (`49` Prisma Models = `50` ตารางรวม `_prisma_migrations`) `[VERIFIED]`:**
  1. **Core & Identity/Privacy (11 models):** `User`, `Subject`, `ConsentRecord`, `ConsentHistory`, `ProcessingAuthorizationLog`, `Document`, `PiiVault`, `PiiAccessLog`, `DocumentPage`, `DocumentSection`, `FieldProvenanceRecord`, `DocumentQualityValidation`, `ParsedProfile`, `AnnotationReview`, `AuditLog` *(รวม 15 models ในกลุ่ม Core Document/Auth/Consent)*.
  2. **Taxonomy & Synthetic/Training (16 models):** `Industry`, `Profession`, `InterviewCategory`, `InterviewFormat`, `SeniorityLevel`, `SkillCategory`, `Skill`, `IndustryProfession`, `ProfessionSkill`, `ProfessionInterviewCategory`, `InterviewCategoryFormat`, `SyntheticJob`, `DatasetRecord`, `DatasetExport`, `TrainingJob`, `ModelVersion`.
  3. **Authentic DataHub M1–M4 (8 models):** `AuthenticDataset`, `AuthenticDatasetSource`, `AuthenticLicenseReview`, `AuthenticImportRun`, `AuthenticRawArtifact`, `AuthenticDatasetRecord`, `AuthenticDatasetVersion`, `AuthenticDatasetExport`.
  4. **Data Quality Milestone Stages 2–7 (10 models):** `AuthenticRecordQualityFlag`, `AuthenticDerivedRecord`, `AuthenticSimilarityPair`, `AuthenticEmbeddingCache`, `AuthenticRecordIntentCompetency`, `AuthenticDiversityAssessment`, `AuthenticDiversityFinding`, `AuthenticQualityAssessment`, `AuthenticQualityReviewHistory`, `AuthenticReadinessEvaluation`.
- **PostgreSQL Hardening (`[VERIFIED]` ใน `migration.sql`):** มี **13 Trigger Functions/Triggers** (เช่น ป้องกัน `UPDATE/DELETE` บน `authentic_raw_artifacts`, ป้องกันแก้ `original_text`, ป้องกันแก้ `FROZEN` version, ป้องกันแก้ `authentic_quality_review_history`) และ **24 `CHECK` Constraints**.

```mermaid
erDiagram
    User ||--o{ Document : "uploads"
    Subject ||--o{ ConsentRecord : "grants"
    Document ||--o| PiiVault : "encrypts_pii"
    Document ||--o| ParsedProfile : "extracts"
    Industry ||--o{ Profession : "contains"
    Profession ||--o{ DatasetRecord : "classifies"
    SyntheticJob ||--o{ DatasetRecord : "generates"
    AuthenticDataset ||--o{ AuthenticDatasetSource : "registers"
    AuthenticDatasetSource ||--o{ AuthenticRawArtifact : "ingests"
    AuthenticDatasetSource ||--o{ AuthenticDatasetRecord : "owns"
    AuthenticDataset ||--o{ AuthenticDatasetVersion : "versions"
    AuthenticDatasetVersion ||--o{ AuthenticQualityAssessment : "evaluates"
    AuthenticQualityAssessment ||--o{ AuthenticQualityReviewHistory : "audits"
    AuthenticDatasetVersion ||--o{ AuthenticReadinessEvaluation : "gates"
```

---

## 4. การตรวจสอบ Object Storage (SeaweedFS / MinIO Audit)

- **Storage Engine `[VERIFIED]`:** `docker-compose.yml` L47–59 ใช้ `chrislusf/seaweedfs@sha256:c2658820...` เปิด S3 gateway port `8333` (map `9000`) และ Console `23646` (map `9001`).
- **Buckets (7 Buckets) `[VERIFIED]`:**
  - Core (`minio.service.ts`): `raw-documents`, `dataset-exports`
  - Authentic (`authentic-storage.service.ts`): `authentic-raw-commercial`, `authentic-processed-commercial`, `authentic-raw-research`, `authentic-processed-research`, `authentic-governance-artifacts`
- **Access Isolation & Security `[VERIFIED]`:** `infra/seaweedfs/s3.production.example.json` กำหนด 4 identities (`interviewx_s3_admin`, `interviewx_track_a_commercial_svc`, `interviewx_track_b_research_svc`, `interviewx_governance_svc`). ใน Local Dev ใช้ Single Credential (`minioadmin`); ใน Production ใช้ Dual-IAM (`DUAL_IAM_CREDENTIAL_ISOLATED`). Write-once raw enforcement ตรวจ `statObject` -> `409 Conflict` ก่อนอัปโหลด.
- **ช่องว่างที่ตรวจพบ `[VERIFIED]`:** ยังไม่มี Bucket Retention/Lifecycle policy อัตโนมัติ, ยังไม่มี Off-site Backup script ใน Repository, และข้อมูลขนาด Volume จริงในเครื่องเป็น `[NOT VERIFIED]` เพราะ Docker daemon ไม่ได้ทำงาน.

---

## 5. การตรวจสอบ Data Quality Hub (`/quality`)

จากการตรวจสอบ `apps/frontend/src/app/quality/page.tsx`, `AssessmentReviewPanel.tsx`, `VersionFreezeAuditPanel.tsx`, `authentic-quality-assessment.service.ts`, และ `authentic-readiness.service.ts` `[VERIFIED]`:

- **ความสามารถที่มีอยู่แล้วและใช้ได้ทันที:**
  1. แสดงผลการประเมินความพร้อมอิสระ **4 ด้าน** (`AUTHENTIC_DATA_AVAILABILITY`, `RAG_READINESS`, `FINETUNING_READINESS`, `BENCHMARK_READINESS`).
  2. ตารางประเมินคุณภาพกลาง **9 มิติ** (`qual-policy-1.0.0`) พร้อมกฎห้าม Auto-approve จากคะแนนอัลกอริทึม.
  3. **Human Review Workflow** เต็มรูปแบบ (`PENDING_REVIEW` -> `IN_REVIEW` -> `APPROVED` / `REJECTED` / `NEEDS_REVISION` / `ADMIN`-only `OVERRIDDEN`) พร้อม Reviewer Assignment และประวัติแบบ Append-only.
  4. **Version Freeze Audit** แสดง Frozen Manifest, `quality_evidence_snapshot` และ `manifest_integrity_hash`.
  5. แท็บ **Stage 2 Language Consistency** (แยก `SYNTHETIC_DIAGNOSTIC_ONLY` ชัดเจน), **Stage 3–4 Similarity & Embedding Cache**, และ **Stage 5 8-Dimension Diversity**.
- **สิ่งที่ต้องเพิ่มเติมสำหรับ InterviewX (`[PROPOSED]`):**
  - ขยายจาก 9 มิติ ให้ครอบคลุมมิติเฉพาะของ Interview Dataset (Technical Accuracy, Question Quality, Competency Alignment, Rubric Consistency, Reference Answer Quality, Evaluation Dataset Quality).
  - เพิ่ม UI/Workflow สำหรับ **Expert Review Panel** รายข้อคำถาม/คำตอบ STAR/Rubric Anchor (ไม่ใช่แค่ระดับ Dataset Batch).

---

## 6. การตรวจสอบ Testing & Operational Readiness

| ชุดทดสอบ / ตรวจสอบ | จำนวนไฟล์ / เคสใน Repo (`[VERIFIED]`) | ผลการรันในรอบนี้ | ข้อจำกัด / หมายเหตุ |
|---|---|---|---|
| **Backend Unit Tests** (`apps/backend/src/**/*.spec.ts`) | **28 ไฟล์ / 154 test cases** | `[NOT VERIFIED]` | ไม่มี `bun` และ `node_modules` ในเครื่อง; ใช้ Mock Prisma เป็นหลัก |
| **AI Service Tests** (`services/ai-service/tests/test_*.py`) | **11 ไฟล์ / 79 test functions** | `[NOT VERIFIED]` | ไม่มี `.venv` / `pytest` ในเครื่อง (Global Python 3.12 ไม่มี packages) |
| **Authentic Pipeline Invariants** (`data/authentic/scripts/test_pipeline_invariants.py`) | **1 ไฟล์ / 5 test functions** | `[NOT VERIFIED]` | ต้องใช้ `pydantic` และ `pytest` |
| **Frontend Tests** (`apps/frontend/`) | **0 ไฟล์ / 0 test cases** | **ไม่มีชุดทดสอบ** | เป็นช่องว่างสำคัญของ Frontend |
| **CI/CD Pipelines** (`.github/`) | **0 workflows** | **ไม่มี CI/CD** | ยังไม่มีระบบทดสอบอัตโนมัติก่อน Merge |
| **Live Infrastructure (V1–V4)** | รายงานใน `12_live_verification_v1_v4_report.md` | `[DOCUMENTED]` (2026-12-06) | Docker daemon ปิดอยู่ จึงไม่สามารถทดสอบ Live รอบใหม่ได้ |

---

## 7. Existing Data Inventory (สรุปข้อมูลจริงที่มีอยู่)

| รายการ | Track A (Commercial-Safe) | Track B (Research-Only) | Pending Review | Rejected (Class E) |
|---|---:|---:|---:|---:|
| **จำนวนแหล่งข้อมูล (Sources)** `[VERIFIED]` | **9** (เก็บแล้ว 7, WAF 2) | **3** (เก็บแล้ว 1, Gated 2) | **5** | **2** |
| **จำนวน Records ตาม Manifest (`2026-12-06`)** `[DOCUMENTED]` | **44,296** (`en`: 40,690, `th`: 3,606) | **1,250** (`en`: 1,250) | **0** | **0** |
| **Authenticity Class** `[DOCUMENTED]` | Class A: 44,063 / Class C: 233 | Class B: 1,250 | Class A/C | Class E |
| **ไฟล์ดิบบนดิสก์ปัจจุบัน (`data/authentic/raw/`)** `[VERIFIED]` | **0 / 17** (gitignored) | **0 / 4** (gitignored) | 0 | 0 |
| **SHA-256 Verification บนดิสก์รอบนี้** `[VERIFIED]` | `NOT VERIFIED` (0/21 ไฟล์บนดิสก์) | `NOT VERIFIED` | — | — |
| **ข้อมูล Software/IT Interview Questions / STAR / Rubrics** `[VERIFIED]` | **0** (มีเฉพาะ Taxonomy & Generic Assessment Guides) | **0** (เป็น Workplace AI adoption transcripts) | 0 | 0 |

> **ข้อสรุปเชิงประจักษ์:** ระบบ DataHub มีโครงสร้าง Governance, Security, Storage Isolation และ Quality Engine ที่แข็งแกร่งมาก `[VERIFIED]` แต่ **ยังไม่มีชุดข้อมูลสัมภาษณ์สาย Software & IT (คำถาม, ความรู้เทคนิค, STAR Reference Answers, Evaluation Cases)** สำหรับป้อนให้ InterviewX Core `[VERIFIED]`.
