# 10 — ทะเบียนข้อขัดแย้งและการตัดสินใจ (Conflict & Decision Register)

> **สถานะ:** `[APPROVAL]` ทุกรายการ (อนุมัติแล้วทั้ง `DEC-01` ถึง `DEC-12`)

---

## ส่วนที่ 1: Conflict Register (ข้อขัดแย้งที่พบระหว่างเอกสารและระบบจริง)

| Conflict ID | ประเด็นที่ขัดแย้ง | แหล่งที่ 1 (Evidence A) | แหล่งที่ 2 (Evidence B) | ทางเลือกเพื่อตัดสินใจ |
|---|---|---|---|---|
| **C-01** | เกณฑ์ความแม่นยำ AI (`NFR02`) | `FR_NFR_RBAC_v1.2` & `MASTER_KNOWLEDGE_PACK_v1.2`: **Correlation >= 0.70, MAE <= 15** | `INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md` (L180, L219): **Correlation r >= 0.75** | ยึด `0.70` เป็น MVP Minimum Gate และ `0.75` เป็น Target Stretch Goal (แนะนำ) |
| **C-02** | เกณฑ์ Performance SLA (`NFR04`) | `FR_NFR_RBAC_v1.2`: Non-AI **P95 <= 2s**, AI **P95 <= 15s** | `MASTER_KNOWLEDGE_PACK_v1.2` (§6): General API **< 500ms**, AI Text **< 3–5s** | แยกนิยามให้ชัด: P50 Target (`<500ms` / `<5s`) vs P95 Hard SLA (`<=2s` / `<=15s`) |
| **C-03** | ตัวเลขสถิติ Survey ข้อ 11 | `MASTER_KNOWLEDGE_PACK_v1.2` (§3): AI Feedback `82.4%`, Sample Answers `74.5%` | `SURVEY_DETAILED_ANALYSIS.md` ข้อ 11: Feedback `56.86%`, Sample Answer `0.98%` (แต่ §9 ระบุ `74.50%`) | ให้ BA (ณัฐพล) ตรวจสอบไฟล์ดิบ `InterviewX_Survey_Validated_Aggregates.xlsx` เพื่อ Lock ตัวเลขทางการ |
| **C-04** | ขอบเขตสัมภาษณ์ R1 (Multi-Category vs Single Domain) | SRS v1.2 / Knowledge Pack v1.2: ครอบคลุม Job, Admission, Scholarship, English, Technical | Proposed Direction: **Single Job Domain (Software & IT Internship / Entry-level)** | ปรับ R1 Active Domain เป็น Software & IT และจัดหมวดอื่นเป็น Future Wave |
| **C-05** | ภารกิจ DataHub (Resume QLoRA vs Specialized Dataset) | `SYSTEM.md` (§9): เน้น Resume/CV Parsing & LoRA/QLoRA Fine-Tuning | InterviewX Core (`001_core.sql`, `internal-evaluation.openapi.yaml`): ใช้ Hosted LLM + Question Bank + Rubric | ปรับ DataHub เป็น Dataset Governance (`DS01–DS06`) และ `DEFER` QLoRA Training |
| **C-06** | ตำแหน่ง `QA / Software Tester` ใน Taxonomy | Proposed Role List: เสนอ `QA / Software Tester` ใน 3 ตำแหน่งแรก | `apps/backend/src/taxonomy/seed-data.ts`: **ไม่มี `qa_software_tester`** (มีแค่ `qa_engineer_mfg`) | เพิ่ม `qa_software_tester` ใน `tech` industry (Additive seed) |
| **C-07** | ฟิลด์ของ `content.question_bank` ใน Core | `DS03` ต้องการ `role_id`, `career_stage`, `competency_id`, `difficulty`, `expected_concepts`, `dataset_version` | `001_core.sql` (L52–57): มีแค่ `id, stable_key, version, category, locale, question_text, lifecycle` | เสนอ Additive Migration เพิ่มฟิลด์/JSONB metadata ใน `001_core.sql` |
| **C-08** | จำนวนตารางใน `SYSTEM.md` vs `schema.prisma` | `SYSTEM.md` (L386): ระบุ "50 tables total" | `schema.prisma`: นิยาม **49 Prisma models** (+ `_prisma_migrations` = 50 ตารางกายภาพ) | บันทึกคำอธิบายให้ชัดเจน (49 models + 1 Prisma internal table = 50 physical tables) |

---

## ส่วนที่ 2: Decision Register (รายการการตัดสินใจที่ได้รับอนุมัติ — APPROVAL)

| Decision ID | Decision Topic | Current State | Proposed Decision | Alternatives | Evidence | Risk | Impact | Decision Owner | Approval Status |
|---|---|---|---|---|---|---|---|---|---|
| **DEC-01** | Active Domain Scope | Universal Job (15 industries, 104 professions) | ปรับเป็น **Software & IT Internship / Entry-level** | คง Universal Job (ไม่แนะนำ) | `seed-data.ts`, `interview_banks.py`, Survey 85.3% นักศึกษา/จบใหม่ | แคบลงในช่วงแรก | High (Scope & Data) | Tech Lead + ทั้งทีม | `APPROVAL` |
| **DEC-02** | Active Role MVP Scope | ยังไม่มี Role-specific interview dataset | **Two-role MVP (`Frontend` + `Backend`)**; `QA` เข้า Wave 1.5 | Single-role MVP หรือ Three-role MVP | `seed-data.ts` ขาด `qa_software_tester`, ความพร้อม SME ในทีม | QA ล่าช้า 1 wave | Medium | Tech Lead + Frontend Lead + QA | `APPROVAL` |
| **DEC-03** | QLoRA Fine-Tuning & Real Resume Ingestion | Implemented (`DRY_RUN` / `documents/`) | **`DEFER`** QLoRA & Bulk Resume Parsing; โฟกัส `DS01–DS06` | ทำควบคู่กัน (ภาระเกินทีม 5 คน) | `training_runner.py`, `001_core.sql` (Hosted LLM) | งานที่ทำไว้ถูกพัก (แต่ไม่ลบ) | Medium | Tech Lead | `APPROVAL` |
| **DEC-04** | LangChain & LangGraph Adoption | ไม่ได้ติดตั้ง (0 deps) | **Option A — Existing Python Pipeline + Thin `BaseLlmProvider` ABC** | Option B (Selective LangChain), Option C, Option D | `requirements.txt`, `embedding_provider.py`, `AuthenticQualityAssessment` | ต้องเขียน `BaseLlmProvider` เอง (~200 บรรทัด) | Low-Medium | Tech Lead | `APPROVAL` |
| **DEC-05** | Target Dataset Architecture (`DS01–DS06`) | มีเฉพาะ `DatasetRecord` & Authentic M1–M4 | อนุมัติ `DS01–DS06` โดย Reuse M1–M4 Governance Backbone | สร้างระบบ Governance แยกใหม่ (ซ้ำซ้อน) | `schema.prisma`, `001_core.sql` | Migration effort ระยะ Stage B | High | Tech Lead + กิติกร + จิรเมธ | `APPROVAL` |
| **DEC-06** | Quality Dimensions Expansion (9 -> 12) | `qual-policy-1.0.0` (9 มิติ) | ขยายเป็น **12 มิติ** พร้อม Mandatory Expert Review | คง 9 มิติ (ไม่ครอบคลุม Technical Accuracy & Rubric) | `authentic-quality-policy.config.ts` | ภาระ SME Review เพิ่มขึ้น | Medium | ณัฐพล (QA) + Tech Lead | `APPROVAL` |
| **DEC-07** | Core `content.question_bank` Schema Extension | ขาด Role/Competency/Difficulty/Expected Concepts | เพิ่ม Metadata columns / JSONB ใน `001_core.sql` (Additive) | ฝังใน `category` string (ไม่ยืดหยุ่น) | `001_core.sql` L52–57 | ต้องแก้ Core SQL baseline | Medium | จิรเมธ + กิติกร + Tech Lead | `APPROVAL` |
| **DEC-08** | Export Package Standard (7 Files + Manifest) | Export เดิมเป็น Alpaca/ShareGPT/ChatML | เพิ่ม **Core 7-File Export Bundle + `dataset_manifest.json`** | ส่งเฉพาะ JSONL เดี่ยว | `export.service.ts`, `authentic-snapshot-freeze.service.ts` | ต้องเขียน Core Importer | Medium | จิรเมธ + Tech Lead | `APPROVAL` |
| **DEC-09** | `NFR02` Accuracy Threshold Resolution (`C-01`) | ขัดแย้งระหว่าง `0.70` กับ `0.75` | ใช้ `r >= 0.70, MAE <= 15` เป็น Release Gate และ `0.75` เป็น Target | บังคับ `0.75` ทันที | `FR_NFR_RBAC_v1.2`, `SURVEY_DETAILED_ANALYSIS.md` | Gate เข้มเกินไปอาจบล็อก MVP | Medium | ณัฐพล (BA/QA) + Tech Lead | `APPROVAL` |
| **DEC-10** | `NFR04` Latency SLA Resolution (`C-02`) | ขัดแย้งระหว่าง `500ms/3-5s` กับ `2s/15s` | กำหนด P50 = `<500ms / <5s` และ P95 Hard SLA = `<=2s / <=15s` | ยึดค่าใดค่าหนึ่ง | `FR_NFR_RBAC_v1.2`, `MASTER_KNOWLEDGE_PACK_v1.2` | ความเข้าใจไม่ตรงกันตอน Load Test | Low | Tech Lead + ณัฐพล | `APPROVAL` |
| **DEC-11** | Taxonomy Update (`qa_software_tester`, `career_intern`) | ขาด `qa_software_tester` (มี `qa_engineer_mfg`), ขาด `career_intern` | เพิ่ม Additive seed entries โดยไม่ลบข้อมูลเดิม | Map เข้า `software_engineer` / `career_entry` | `apps/backend/src/taxonomy/seed-data.ts` | ไม่มี (Additive) | Low | กิติกร | `APPROVAL` |
| **DEC-12** | Frontend Testing & CI/CD Baseline | 0 Frontend tests, 0 CI/CD workflows | บังคับเพิ่ม Frontend tests + GitHub Actions ใน Stage G | ทดสอบ Manual อย่างเดียว | Repo inspection (`apps/frontend/`, `.github/`) | เสี่ยง Regression | Medium | สมหมาย + ณัฐพล + Tech Lead | `APPROVAL` |
