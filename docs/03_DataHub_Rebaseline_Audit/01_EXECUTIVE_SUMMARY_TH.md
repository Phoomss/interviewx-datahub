# 01 — บทสรุปผู้บริหาร (Executive Summary)

> **โครงการ:** InterviewX DataHub  
> **เอกสาร:** รายงานตรวจสอบระบบ, การปรับขอบเขตสู่ Single Job Domain และข้อเสนอสถาปัตยกรรม AI Workflow  
> **สถานะเอกสาร:** `[APPROVAL]` (อนุมัติแผน Rebaseline แล้ว — รอคำสั่งเริ่ม Implementation)  
> **ขอบเขตการดำเนินการในรอบนี้:** Audit + Architecture Assessment + Rebaseline Proposal (Read-Only ต่อระบบจริง 100%)

---

## 1. ภาพรวมสถานะปัจจุบัน (Current State)

จากการตรวจสอบ Repository จริงของ **InterviewX DataHub** พบว่าทีมได้พัฒนาระบบที่มีความสมบูรณ์ทางวิศวกรรมสูงในระดับโครงสร้างพื้นฐานและธรรมาภิบาลข้อมูลแบบ **Universal Job & Resume DataHub** `[VERIFIED]`:

- **Core Monorepo Stack `[VERIFIED]`:**
  - **Frontend (`apps/frontend/`):** Next.js `14.2.15`, React `18.3.1`, TypeScript, Tailwind CSS v3, TanStack Query/Table, Zod จำนวน 10 routes (`/`, `/login`, `/taxonomy`, `/synthetic`, `/resumes`, `/resumes/[id]/review`, `/quality`, `/datasets`, `/consent`, `/analytics`).
  - **Backend (`apps/backend/`):** NestJS `10.4.5`, Prisma ORM `5.21.1`, TypeScript, BullMQ `5.20.0`, MinIO SDK `8.0.2` รวม 11 Controllers / **129 REST Endpoints** และ RBAC 6 บทบาท (`ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `VIEWER`, `RESEARCHER`, `AUDITOR`).
  - **Database (`apps/backend/prisma/schema.prisma`):** PostgreSQL 16 มี **49 Prisma Models** (50 ตารางกายภาพรวม `_prisma_migrations`), **37 Enums**, **12 Migrations** (+ 9 `rollback.sql`), **13 Custom Trigger Functions/Triggers** และ **24 `CHECK` Constraints** เพื่อบังคับใช้ Immutability และ Track Isolation ในระดับฐานข้อมูล.
  - **AI & Data Service (`services/ai-service/`):** FastAPI + Pydantic v2 + PyMuPDF + python-docx + openpyxl + python-pptx + httpx + minio รวม 6 Routers / **25 Internal Endpoints** (`quality`: 12, `parser`: 4, `authentic`: 3, `synthetic`: 3, `training`: 2, `health`: 1).
  - **Object Storage (`docker-compose.yml`, `infra/seaweedfs/`):** ใช้ **SeaweedFS** (`chrislusf/seaweedfs`, S3 API port `8333` map เป็น `9000`, ชื่อ container `minio`) แบ่ง **7 Buckets** (2 Core + 5 Authentic Buckets ที่รองรับ Dual-IAM Isolation).
  - **Queues & Tracking:** Redis 7 + BullMQ **4 Queues / 4 Workers** (`document-processing`, `synthetic-generation`, `dataset-export`, `consent-storage-cleanup`) และ MLflow `v2.17.0`.
- **คลังข้อมูล Authentic DataHub (`data/authentic/`) `[VERIFIED]` / `[DOCUMENTED]`:**
  - มี Source Inventory จำนวน **19 แหล่งข้อมูล** แบ่งเป็น Track A (Commercial-Safe) 9 แหล่ง (เก็บแล้ว 7, ติด WAF 2), Track B (Research-Only) 3 แหล่ง (เก็บแล้ว 1 คือ `SRC-B-ANTHROPIC-AUX` 1,250 records), Pending Review 5 แหล่ง และ Rejected Class E 2 แหล่ง.
  - ตามรายงาน `validation_results.json` (`2026-12-06`) มีข้อมูล Track A รวม **44,296 records** (`en`: 40,690, `th`: 3,606) และ Track B รวม **1,250 records** (`en`).
  - **ข้อจำกัดการตรวจสอบในเครื่องปัจจุบัน `[NOT VERIFIED]`:** ไฟล์ดิบใน `data/authentic/raw/*` และ `processed/*` ถูก `.gitignore` ไว้ (มีเฉพาะ `.gitkeep` บนดิสก์) จึงตรวจ SHA-256 บนไฟล์ดิบในเครื่องไม่ได้ (0/21 ไฟล์) และ Docker daemon / PostgreSQL / SeaweedFS / Redis ไม่ได้เปิดทำงาน จึงยังไม่ได้ตรวจ Row Counts จริงใน DB/S3 รอบปัจจุบัน.

---

## 2. ทิศทางเป้าหมาย (Target Product Direction)

**InterviewX Core** (`docs-interviex/`) มีสถาปัตยกรรมที่ได้รับอนุมัติ (`v1.1/v1.2`) เป็น **AI Interview Simulation & Rubric Evaluation Platform** ซึ่งใช้ Hosted LLM APIs ผ่าน FastAPI AI Service แบบ Stateless ร่วมกับ Question Bank และ 4-Dimension Rubric ที่ตรึงเวอร์ชันใน Core PostgreSQL `[DOCUMENTED]`/`[VERIFIED]`.

การปรับทิศทางของ DataHub มีเป้าหมายเปลี่ยนจาก:
> *Universal Job Data Collection & Resume QLoRA Fine-Tuning Platform*
ไปเป็น:
> **InterviewX Specialized Interview Dataset & Data Governance Platform** (`[PROPOSED]`)

โดยจำกัด Active Domain เริ่มต้นเป็น **Software & IT Internship / Entry-level Interview** เพื่อให้เกิดความลึกของคำถาม ความรู้ทางเทคนิค เกณฑ์ Rubric (0–100, 4 มิติ) ตัวอย่างคำตอบ STAR และชุดข้อมูลประเมินผลความแม่นยำ AI (`NFR02`) ที่ตรวจสอบได้จริง.

---

## 3. ข้อค้นพบสำคัญ (Major Findings)

1. **โครงสร้าง Governance & Quality Hub มีมูลค่าสูงมากและควรเก็บไว้ (`KEEP` / `MODIFY`) `[VERIFIED]`:**
   - ระบบ Authentic DataHub (M1–M4) และ Data Quality Stages 2–8 (รวมหน้า `/quality`, `AuthenticQualityAssessment`, `AuthenticReadinessEvaluation`, `AuthenticSnapshotFreezeService`, `AuthenticStorageService` Dual-IAM) ถูกออกแบบมาอย่างรัดกุมและมี DB Triggers + RBAC ครบถ้วน สามารถนำมาเป็นแกนกลางกำกับดูแล Dataset ของ InterviewX (`DS01–DS06`) ได้โดยไม่ต้องสร้างใหม่.
2. **เกิดความคลาดเคลื่อนเชิงภารกิจระหว่าง DataHub เดิมกับ InterviewX Core `[CONFLICT]`:**
   - DataHub เดิมเน้น Resume/CV Parsing, Synthetic Profiles และ QLoRA Fine-Tuning (`SYSTEM.md` §9) แต่ InterviewX Core ใช้ Hosted LLM + Question Bank + 4-Dimension Rubric Scoring (`001_core.sql`, `internal-evaluation.openapi.yaml`).
3. **ช่องว่างข้อมูลเฉพาะทาง Software & IT (`Major Data Gap`) `[VERIFIED]`:**
   - Track A 44,296 records เป็นข้อมูลมาตรฐานอาชีพกว้างๆ (ESCO, O*NET, TPQI) และแนวทางสัมภาษณ์ภาครัฐ (OPM, UK, VA) — **ยังไม่มี** คลังคำถามสัมภาษณ์ Software/IT, ความรู้ทางเทคนิคเชิงลึก, คำตอบอ้างอิงแบบ STAR หรือชุดทดสอบ AI เทียบผู้เชี่ยวชาญ (`DS06`).
   - `services/ai-service/src/services/data_banks/interview_banks.py` มี 0 คำเฉพาะของ `frontend`, `backend`, `qa`, `tester`, `software`, `intern`.
   - `apps/backend/src/taxonomy/seed-data.ts` มี `frontend_developer`, `backend_developer`, `fullstack_developer`, `software_engineer`, `data_analyst` แต่ **ไม่มี `qa_software_tester`** (มีเพียง `qa_engineer_mfg` ในสายการผลิต) และ **ไม่มี `it_support`**.
4. **ข้อจำกัดการตรวจสอบและคุณภาพซอฟต์แวร์ปัจจุบัน `[VERIFIED]` / `[NOT VERIFIED]`:**
   - Backend มี 28 test files (`154` cases), AI Service มี 11 test files (`79` functions), Authentic Pipeline มี 1 test file (`5` functions) แต่ **Frontend มี 0 test files** และ **ไม่มี CI/CD workflow (`.github/` ไม่มี)** รวมถึงไม่สามารถรันทดสอบบนเครื่องนี้ได้เพราะไม่มี `bun`, `node_modules`, `.venv`/`pytest`.

---

## 4. ช่องว่างหลักที่ต้องปิดก่อนใช้งานจริง (Major Gaps)

| ลำดับ | ช่องว่างหลัก (Gap) | สถานะหลักฐาน | ผลกระทบ |
|---|---|---|---|
| **G-01** | ไม่มี Authentic/Expert-reviewed Datasets สำหรับ Software & IT Interview (`DS01–DS06`) | `[VERIFIED]` | AI Evaluation และ Question Bank ยังไม่มี Ground Truth / Reference สำหรับ `NFR02` |
| **G-02** | ขาด Role `qa_software_tester`, `it_support` และ `career_intern` ใน Taxonomy Seed | `[VERIFIED]` | ไม่รองรับ Role Scope ทั้งหมดที่เสนอหากไม่ปรับ Taxonomy |
| **G-03** | Core `content.question_bank` (`001_core.sql`) ขาด Metadata เชิง Role/Competency/Difficulty/Version | `[VERIFIED]` | ส่งออก DS03 เข้า Core แล้วสูญเสีย Metadata สำหรับ Adaptive/Role Filtering |
| **G-04** | `llm_extractor.py` & `llm_synthetic_enhancer.py` ใช้ `urllib.request` ไม่มี Retry/Token Tracking | `[VERIFIED]` | เสี่ยงต่อ Timeout, Rate Limit และตรวจสอบต้นทุน Token ไม่ได้ |
| **G-05** | ขาด Export Package Spec สำหรับ InterviewX Core (`role_competencies.json` ฯลฯ) และ Import Contract | `[PROPOSED]` | ยังไม่มีท่อส่งมอบ Dataset Versioned Package จาก DataHub ไปยัง Core |
| **G-06** | SeaweedFS ขาด Bucket Lifecycle / Off-site Backup และ Frontend ขาด Automated Tests / CI/CD | `[VERIFIED]` | ความเสี่ยงด้าน Operations และ Regression เมื่อปรับระบบ |

---

## 5. สถาปัตยกรรมเป้าหมายที่แนะนำ (Recommended Architecture)

- **Domain & Role Scope (`[APPROVAL]`):**
  - Active Domain: **Software & IT Internship / Entry-level Interview**
  - Active Role MVP ที่แนะนำ: **Two-role MVP (`Frontend Developer` + `Backend Developer`)** พร้อมความรู้พื้นฐานร่วมกัน (Core CS / Web / HTTP / Git / SQL / Testing Basics) และเตรียม `QA / Software Tester` เป็น Wave 1.5 ทันทีที่เพิ่ม Taxonomy และยืนยัน Subject Matter Expert (SME) แล้ว.
- **Target Dataset Architecture (`DS01–DS06`):**
  - `DS01`: Job Role & Competency Dataset
  - `DS02`: Technical Knowledge Dataset (แยก `SHARED_CORE` vs `ROLE_SPECIFIC`)
  - `DS03`: Interview Question Bank (รองรับ Behavioral, Situational, Fundamental Technical, Role-specific Technical, Problem-solving)
  - `DS04`: Rubric & Score Anchor Dataset (คง 4 มิติของ Core: `Relevance/Accuracy`, `Structure`, `Logic`, `Completeness` สเกล `0–100`)
  - `DS05`: Reference Answer & STAR Dataset (รองรับหลายแนวทางคำตอบที่ถูกต้อง `acceptable_alternatives[]`)
  - `DS06`: AI Evaluation & Human Validation Dataset (รองรับการวัด Correlation & MAE ตาม `NFR02`)
  - **Governance Backbone:** ใช้ตาราง M1–M4 และ Quality Stages 2–7 เดิมเป็นโครงสร้าง Metadata/Versioning/Review ร่วมกัน ไม่สร้างระบบ Governance ซ้ำซ้อน.
- **Integration Architecture:**
  - DataHub เป็นเจ้าของ Dataset Governance; InterviewX Core เป็นเจ้าของ Core Business DB (`001_core.sql`).
  - FastAPI AI Service **ห้าม** เชื่อมต่อ Core PostgreSQL โดยตรง (`ARCHITECTURE INVARIANT`).
  - ส่งมอบข้อมูลแบบ **Versioned Export Package (7 ไฟล์ + `dataset_manifest.json` + SHA-256)** ผ่าน Approved Admin Import API หรือ Signed S3 Pull พร้อมคง 6-Key Traceability (`dataset_version`, `question_version`, `rubric_version`, `ai_model_version`, `prompt_version`, `evaluation_version`).

---

## 6. สรุปการประเมิน LangChain และ LangGraph

- **สถานะปัจจุบัน `[VERIFIED]`:** ไม่มีการติดตั้ง LangChain หรือ LangGraph ใน `services/ai-service/requirements.txt` (มี 12 dependencies).
- **ทางเลือกที่แนะนำ (`[PROPOSED]`):** **Option A — Existing Pipeline Only (อัปเกรดโครงสร้างภายใน)**
  - ใช้ Python Pipeline + FastAPI + Pydantic v2 + Async `httpx` + `BaseLlmProvider` ABC (รูปแบบเดียวกับ `BaseEmbeddingProvider` ที่มีอยู่แล้วใน `embedding_provider.py`) + Versioned Prompt Registry + Token Usage Tracker.
  - ใช้ NestJS + PostgreSQL (`AuthenticQualityAssessment`, `AuthenticVersionManagerService`) และ BullMQ ที่มีอยู่แล้วเป็น Workflow & Human-in-the-loop State Machine (ไม่ซ้ำซ้อนกับ LangGraph).
  - **เหตุผล:** ลด Dependency bloat (สอดคล้อง `AGENTS.md` Rule #5), ลดภาระ Debug/Maintenance ของทีม 5 คน, ควบคุม Structured Output & Cost ได้ตรงกว่า.
  - **เงื่อนไขยกระดับในอนาคต (Conditional Escalation Triggers):** พิจารณา `Option B (Selective LangChain)` เฉพาะเมื่อต้องเชื่อม >3 LLM/Vector providers พร้อม tool-calling ที่ซับซ้อน และพิจารณา `Option D (Selective LangGraph)` เฉพาะใน Phase 2+ หากมี Agentic Multi-step Self-Critique Loop ที่ต้องการ Graph Checkpointing ภายใน FastAPI.

---

## 7. สรุปรายการที่ได้รับอนุมัติ (Approved Decisions Summary — APPROVAL)

1. `DEC-01`: อนุมัติเปลี่ยน Active Scope ของ DataHub เป็น **Software & IT Internship / Entry-level** (Two-role MVP: Frontend + Backend).
2. `DEC-02`: อนุมัติชะลอ/เก็บ Universal Non-IT Data และ QLoRA Fine-Tuning Mode ไว้เป็น Future/Archived (`DEFER` / `REDUCE`) ไม่ลบข้อมูลเดิม.
3. `DEC-03`: อนุมัติโครงสร้าง Dataset `DS01–DS06` และ Schema ระดับ Logical Design.
4. `DEC-04`: อนุมัติการเลือก **Option A (Existing Python Pipeline + Thin LLM Provider Abstraction)** และไม่อนุมัติติดตั้ง LangChain/LangGraph ในระยะ MVP.
5. `DEC-05`–`DEC-07`: ยุติข้อขัดแย้ง Baseline (`NFR02` `r >= 0.70` vs `0.75`, `NFR04` Latency SLA, การเพิ่ม `qa_software_tester` ใน Taxonomy, และการขยาย `content.question_bank` ใน `001_core.sql`).

---

## 8. สารบัญเอกสารส่งมอบทั้งหมด (Deliverables Index)

| ลำดับ | เอกสาร / แผนภาพ | ลิงก์เปิดไฟล์ |
|---|---|---|
| 01 | Executive Summary | [01_EXECUTIVE_SUMMARY_TH.md](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/01_EXECUTIVE_SUMMARY_TH.md) |
| 02 | Full Repository Audit | [02_REPOSITORY_AUDIT_TH.md](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/02_REPOSITORY_AUDIT_TH.md) |
| 03 | Single Job Domain Rebaseline | [03_SINGLE_JOB_DOMAIN_REBASELINE_TH.md](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/03_SINGLE_JOB_DOMAIN_REBASELINE_TH.md) |
| 04 | Target Dataset Architecture | [04_TARGET_DATASET_ARCHITECTURE_TH.md](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/04_TARGET_DATASET_ARCHITECTURE_TH.md) |
| 05 | LangChain & LangGraph Assessment | [05_LANGCHAIN_LANGGRAPH_ASSESSMENT_TH.md](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/05_LANGCHAIN_LANGGRAPH_ASSESSMENT_TH.md) |
| 06 | Data Quality & Governance | [06_DATA_QUALITY_GOVERNANCE_TH.md](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/06_DATA_QUALITY_GOVERNANCE_TH.md) |
| 07 | InterviewX Integration Architecture | [07_INTERVIEWX_INTEGRATION_ARCHITECTURE_TH.md](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/07_INTERVIEWX_INTEGRATION_ARCHITECTURE_TH.md) |
| 08 | Change Impact Analysis | [08_CHANGE_IMPACT_ANALYSIS_TH.md](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/08_CHANGE_IMPACT_ANALYSIS_TH.md) |
| 09 | Implementation Roadmap | [09_IMPLEMENTATION_ROADMAP_TH.md](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/09_IMPLEMENTATION_ROADMAP_TH.md) |
| 10 | Decision & Conflict Register | [10_DECISION_REGISTER_TH.md](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/10_DECISION_REGISTER_TH.md) |
| 11 | Audit Evidence & Verification | [11_AUDIT_EVIDENCE_TH.md](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/11_AUDIT_EVIDENCE_TH.md) |
| 12 | Final Review Report | [12_FINAL_REVIEW_REPORT_TH.md](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/12_FINAL_REVIEW_REPORT_TH.md) |
| D01–D07 | Mermaid Diagrams (7 files) | [D01](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/D01_EXISTING_DATAHUB_ARCHITECTURE.mmd), [D02](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/D02_TARGET_DATAHUB_ARCHITECTURE.mmd), [D03](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/D03_DATASET_LIFECYCLE.mmd), [D04](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/D04_DATASET_RELATIONSHIP.mmd), [D05](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/D05_LANGCHAIN_LANGGRAPH_WORKFLOW.mmd), [D06](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/D06_DATAHUB_INTERVIEWX_INTEGRATION.mmd), [D07](file:///D:/workspaces/interviewx-datahub/docs/03_DataHub_Rebaseline_Audit/D07_DATA_QUALITY_APPROVAL_FLOW.mmd) |
