# 09 — แผนการดำเนินงานปรับปรุงระบบ (Implementation Roadmap: Stages A–G)

> **สถานะ:** `[APPROVAL]` (อนุมัติแล้ว — พร้อมเข้าสู่ขั้นตอน Implementation เมื่อได้รับคำสั่ง)  
> **คำชี้แจง:** สถานะแผนงานคือ **อนุมัติแล้ว (`APPROVAL`)** แต่ยัง **ไม่ได้เริ่ม Implementation** และ **ไม่กำหนดวันส่งมอบเชิงปฏิทิน** เนื่องจากยังไม่มีข้อมูลตารางเวลาและชั่วโมงทำงานที่ทีมอนุมัติ — ใช้ระดับความซับซ้อนสัมพัทธ์ (`S` / `M` / `L` / `XL`) แทน

---

## ภาพรวมลำดับขั้นตอน (Stages A–G)

```text
[Stage A: Domain Alignment]
         |
         v (Gate A)
[Stage B: Dataset Schema & Governance]
         |
         v (Gate B)
[Stage C: Pipeline Adaptation]  --->  [Stage D: AI Workflow Enhancement]
         |                                      |
         +------------------+-------------------+
                            v (Gate C/D)
               [Stage E: Dataset Publishing]
                            |
                            v (Gate E)
             [Stage F: InterviewX Integration]
                            |
                            v (Gate F)
             [Stage G: Testing & Evaluation]
```

---

## Stage A — Domain Alignment
- **Objectives:** ยืนยัน Active Domain (`Software & IT Internship / Entry-level`), Active Roles (`Frontend Developer`, `Backend Developer` + แผน Wave 1.5 `QA / Software Tester`) และยุติข้อขัดแย้ง Baseline (`C-01` ถึง `C-08`).
- **Tasks:**
  1. ทีมลงนามอนุมัติ `DEC-01` ถึง `DEC-07` ใน Decision Register.
  2. กำหนด Competency Matrix เบื้องต้นสำหรับ Frontend, Backend และ Shared Core CS.
  3. แต่งตั้ง SME Reviewers อย่างเป็นทางการสำหรับแต่ละ Role.
- **Dependencies:** Team Review & Sign-off.
- **Expected Deliverables:** Approved Scope Baseline, Competency Matrix v1.0, SME Roster.
- **Acceptance Criteria:** ไม่มี Open Critical Conflict (`C-01`..`C-08` มีมติครบ).
- **Risks:** ความเห็นไม่ตรงกันเรื่องตัดขอบเขตจาก Universal Job เหลือ Single Domain.
- **Estimated Complexity:** `S`
- **Owner Alignment:** Tech Lead (นรงศักดิ์) + BA/QA (ณัฐพล) + Frontend Lead (สมหมาย).
- **Approval Gate A:** Team Sign-off on Active Domain & Role Scope.

---

## Stage B — Dataset Schema & Governance
- **Objectives:** ออกแบบ Physical Schema ของ `DS01–DS06` (ต่อยอดจาก M1–M4), ปรับ Taxonomy Active Filter (เพิ่ม `qa_software_tester` และ `career_intern`), และขยาย Policy คุณภาพเป็น 12 มิติ.
- **Tasks:**
  1. ออกแบบ Prisma Migration แบบ Additive (ไม่กระทบตารางเดิม).
  2. นิยาม JSON Schema / Pydantic v2 Models สำหรับ `DS01–DS06`.
  3. ขยาย `authentic-quality-policy.config.ts` จาก 9 -> 12 มิติ.
- **Dependencies:** Gate A.
- **Expected Deliverables:** Additive Migration Plan, Pydantic DS01–DS06 Schemas, Quality Policy `qual-policy-2.0.0`.
- **Acceptance Criteria:** `prisma validate` ผ่าน, Rollback SQL ครบ, รักษาข้อมูล Universal เดิม 100%.
- **Risks:** Schema ซ้ำซ้อนกับตาราง Authentic เดิมหากไม่ Reuse `AuthenticDatasetVersion`.
- **Estimated Complexity:** `M`
- **Owner Alignment:** กิติกร + Tech Lead (นรงศักดิ์).
- **Approval Gate B:** Architecture & Schema Review Approval.

---

## Stage C — Pipeline Adaptation
- **Objectives:** ปรับปรุง Pipeline นำเข้า คัดกรอง และเตรียมข้อมูล `DS01–DS06` โดยรักษา Authentic Raw Data & Zero-AI Ingestion เดิม.
- **Tasks:**
  1. คัดกรอง Authentic subset (ESCO/O*NET/OPM/UK) เฉพาะส่วน Software/IT และ Technical Docs ที่มี License ถูกต้อง.
  2. ปรับ `interview_banks.py` และ Normalizer ให้รองรับ `DS01–DS05` (ทั้ง `th` และ `en`).
  3. ขยายหน้า `/quality` (`AssessmentReviewPanel`) ให้ SME ตรวจระดับ Record ได้.
- **Dependencies:** Gate B.
- **Expected Deliverables:** Curated `DS01–DS05` Drafts, Record-level Review UI ใน `/quality`.
- **Acceptance Criteria:** 100% ของ records มี `source_refs[]` และผ่าน Automated Quality Gate (12 มิติ).
- **Risks:** ข้อมูลภาษาไทยด้าน Software Engineering มีแหล่ง Authentic น้อยกว่าภาษาอังกฤษ.
- **Estimated Complexity:** `L`
- **Owner Alignment:** Tech Lead (AI Service) + สมหมาย (Frontend `/quality`) + จิรเมธ (Backend).
- **Approval Gate C:** Automated Validation Pass + SME Spot Check.

---

## Stage D — AI Workflow Enhancement
- **Objectives:** ปรับปรุง AI Service ตาม **Option A** (Thin `BaseLlmProvider` ABC + `httpx` + Retry/Timeout + Token Usage Tracking + Prompt Registry) โดยไม่ติดตั้ง LangChain/LangGraph.
- **Tasks:**
  1. สร้าง `BaseLlmProvider` (ตามแบบ `BaseEmbeddingProvider`) สำหรับ Gemini & OpenAI.
  2. เพิ่ม Versioned Prompt Registry (`prompt_hash` trace ได้) และ PII pre-flight scrubbing.
  3. สร้าง/ปรับ AI-assisted Drafting helper สำหรับ `DS03`/`DS05` (บังคับ `PENDING_REVIEW` เสมอ).
- **Dependencies:** Gate B.
- **Expected Deliverables:** `BaseLlmProvider` module, Prompt Registry, Token/Cost Logger, Unit Tests.
- **Acceptance Criteria:** ทุก LLM call มี Timeout, Retry, Pydantic Validation และ Token Tracking; 0 LangChain deps.
- **Risks:** External LLM API Rate limit หรือ Schema drift.
- **Estimated Complexity:** `M`
- **Owner Alignment:** Tech Lead (นรงศักดิ์).
- **Approval Gate D:** Code Review + Offline Mocked Pytest Suite Pass.

---

## Stage E — Dataset Publishing
- **Objectives:** ดำเนินการ Expert Review ให้ครบ `DS01–DS06`, Freeze เวอร์ชัน และสร้าง 7-File Versioned Export Package พร้อม `dataset_manifest.json`.
- **Tasks:**
  1. SME ตรวจและอนุมัติ `DS01–DS05` และให้คะแนน Benchmark `DS06`.
  2. รัน Stage 6 Central Assessment + Stage 7 Readiness Evaluation.
  3. Freeze Version (`FROZEN` + Merkle SHA-256) และ Export Bundle ลง SeaweedFS `dataset-exports`.
- **Dependencies:** Gate C & Gate D.
- **Expected Deliverables:** Frozen `v1.0.0` Export Bundle (7 files + `dataset_manifest.json`), Audit Trail.
- **Acceptance Criteria:** `0` Track B leakage, `100%` Expert Approved, SHA-256 checksums ผ่านทั้งหมด.
- **Risks:** คอขวดเวลาของ SME ในการตรวจ Review จำนวนมาก.
- **Estimated Complexity:** `L`
- **Owner Alignment:** ณัฐพล (QA) + SMEs + ADMIN.
- **Approval Gate E:** Expert Sign-off + Version Freeze Approval (`ADMIN`).

---

## Stage F — InterviewX Integration
- **Objectives:** เชื่อมต่อ Versioned Export Package จาก DataHub เข้าสู่ InterviewX Core อย่างปลอดภัยตาม Trust Boundaries.
- **Tasks:**
  1. ขอ Change Approval เพิ่มคอลัมน์ Metadata ใน `content.question_bank` (`001_core.sql`) และปรับ Contract หากจำเป็น.
  2. พัฒนา Core Content Importer (อ่าน `dataset_manifest.json`, ตรวจ SHA-256, นำเข้าแบบ Idempotent).
  3. ยืนยัน 6-Key Version Traceability ใน `evaluation.feedback` และทดสอบ Rollback (`published` <-> `archived`).
- **Dependencies:** Gate E + Core Schema Change Approval.
- **Expected Deliverables:** Core Content Importer, Integration Verification Report, Rollback Runbook.
- **Acceptance Criteria:** FastAPI AI Service ยังคง 0 DB connections; Outbox & Idempotency ของ Core ทำงานปกติ; Rollback ทำงานได้จริง.
- **Risks:** Core Schema ไม่ตรงกับ `DS03` metadata หากไม่ได้รับอนุมัติ `C-07`.
- **Estimated Complexity:** `L`
- **Owner Alignment:** จิรเมธ + กิติกร + Tech Lead (นรงศักดิ์).
- **Approval Gate F:** Integration & Security Boundary Sign-off.

---

## Stage G — Testing & Evaluation
- **Objectives:** ทดสอบระบบครบทุกชั้น (Unit, Integration, Quality Gate, Frontend, CI/CD) และวัดความแม่นยำ AI เทียบ Human Expert (`NFR02`) ด้วย `DS06`.
- **Tasks:**
  1. เพิ่ม Frontend tests (จาก 0) และตั้งค่า CI/CD pipeline (`.github/workflows/`).
  2. รัน Calibration Benchmark บน `DS06` วัด Pearson `r` และ `MAE` เทียบเกณฑ์ `NFR02` (`r >= 0.70` / `0.75` ตามมติ `C-01`).
  3. ทดสอบ Load / Latency (`NFR04`) และ Circuit Breaker (D27).
- **Dependencies:** Gate F.
- **Expected Deliverables:** Full Test Report, `NFR02` Calibration Report, CI/CD Workflow, Updated System Docs.
- **Acceptance Criteria:** ทุก Automated Tests ผ่าน 100%, `NFR02` ผ่านเกณฑ์ที่อนุมัติ, `0` Critical/High bugs.
- **Risks:** คะแนน AI เทียบมนุษย์ต่ำกว่าเกณฑ์ ต้องกลับไปจูน `DS04` Score Anchors หรือ Prompt.
- **Estimated Complexity:** `M`
- **Owner Alignment:** ณัฐพล (QA/Tester) + Tech Lead (นรงศักดิ์).
- **Approval Gate G:** Final Production Readiness & Go-Live Sign-off.
