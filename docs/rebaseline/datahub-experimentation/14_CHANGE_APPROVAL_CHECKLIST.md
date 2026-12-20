# 14 — Change Approval Checklist (Pre-Implementation Gate)

> **คำชี้แจง Mandatory Approval Gate (Section 24):**  
> ขณะนี้ดำเนินการเสร็จสิ้นเฉพาะ **Stage 1 (Repository Audit)** และ **Stage 2 (Scope Rebaseline Proposal)** เท่านั้น  
> **ยังไม่มีการแก้ไขซอร์สโค้ด, ฐานข้อมูล, ชุดข้อมูล, artifacts, dependencies หรือเอกสารเดิมแม้แต่รายการเดียว**  
> กรุณาให้ทีมพัฒนาพิจารณาและอนุมัติรายการตัดสินใจด้านล่างก่อนอนุญาตให้เริ่ม **Stages 3–8**

---

## 1. รายการตัดสินใจที่ต้องได้รับการอนุมัติจากทีม (Required Team Decisions)

| Decision ID | หัวข้อที่ต้องตัดสินใจ | ข้อเสนอที่แนะนำ (Recommended) | ทางเลือกอื่น | ผลกระทบ | สถานะ |
|---|---|---|---|---|---|
| **DEC-01** | **Security P0: Hardcoded Ngrok Token & Shared Internal Key** (`SEC-01`, `SEC-02`) | (1) ทีมเพิกถอน `NGROK_AUTHTOKEN` เดิมใน ngrok dashboard ทันที, (2) ลบออกจาก `infra/colab/interviewx_gpu_training_worker.py:1215` (และตรวจ `.ipynb`), (3) แยก `GPU_TRAINING_WORKER_TOKEN` ออกจาก `INTERNAL_SERVICE_KEY` | คง key เดิมชั่วคราว (ไม่แนะนำ — เสี่ยง privilege escalation ระดับ ADMIN) | P0 Security | `[ ] PENDING` |
| **DEC-02** | **Git Branch & Reconciliation Strategy** (Section 23) | สร้างสาขา `refactor/datahub-experimentation-rebaseline` แตกจาก `feat/ollama-fineturne` (`74bd87a`) เพื่อรักษา 84 commits แล้ว reconcile 2 commits จาก `main` (`ebcb5ed`, `d7877bd`) + ล้าง/จัดการ worktree `D:/workspaces/DH-001-worktree` | Merge `feat/ollama-fineturne` เข้า `develop`/`main` ก่อนแล้วค่อยแตกสาขา | ป้องกันการสูญหายของ 84 commits | `[ ] PENDING` |
| **DEC-03** | **Default Single Job Experiment Profile** (Section 8) | ยืนยันค่าเริ่มต้นระหว่าง:<br>• **Option A (v1.3 Product Direction Draft):** `Software Developer Internship ONLY` + **5-dim rubric** (`Relevance`, `Structure`, `Logic`, `Completeness`, `Technical Correctness`)<br>• **Option B (Approved DataHub Rebaseline):** `Software & IT Internship/Entry-level` (`frontend_developer`, `backend_developer`, Wave 1.5 `qa_software_tester`) + **4-dim rubric** | รองรับทั้งสองแบบเป็น preset profiles ใน `ExperimentProfile` โดยให้ทีมเลือกว่า preset ใดเป็น default | กำหนดค่าเริ่มต้นของ Synthetic, Evaluation & Showcase โดยไม่ลบ Universal 14 industries | `[ ] PENDING` |
| **DEC-04** | **Additive Database Migration M15** (`09_DATABASE_AND_STORAGE_IMPACT.md`) | อนุมัติ Migration M15 แบบ Additive-Only พร้อม `rollback.sql`: (a) reproducibility columns บน `training_jobs` & `model_versions`, (b) ตาราง `model_benchmark_runs`, (c) ตาราง `experiment_profiles`, (d) missing append-only trigger บน `interview_expert_review_history` | เก็บ metadata ทั้งหมดใน JSON columns เดิมโดยไม่เพิ่มตาราง (ลดความสามารถ query/เปรียบเทียบ multi-run) | Zero breaking change ต่อ 68 models / 18 triggers เดิม | `[ ] PENDING` |
| **DEC-05** | **Colab Worker & Cloud Gemini Catalog Updates** (`05_DATASET_AND_TRAINING_AUDIT.md`) | อนุมัติ: (1) ซิงก์ SHA-256 & ซ่อม 32 Colab CPU tests, (2) ตรวจสอบและปรับ Cloud Gemini IDs (`gemini-3.8-flash` / `3.5-flash`) ให้ตรงกับ API จริง, (3) เพิ่ม optional S3/MinIO upload + SHA-256 + `save_pretrained_merged`, (4) ลบ `Qwen/Qwen2.5-3B-Instruct` ออกจาก map หรือขึ้นทะเบียนให้ครบ | คง local-only checkpoint (Gate 2 จะยัง fail สำหรับ Colab models) | ทำให้ multi-model training & artifact export ใช้งานได้ครบวงจร | `[ ] PENDING` |
| **DEC-06** | **Authentic Track B Fixture & CI Policy** (`12_TESTING_AND_ACCEPTANCE_CRITERIA.md`) | อนุมัติการปรับ `test_pipeline_invariants.py` และ `test_authentic_pipeline_m3.py` ให้แยก Track B / local raw-corpus tests ด้วย pytest marker (ไม่เมกข้อมูลปลอม, ไม่แก้ `validation_results.json` ด้วยข้อมูลปลอม) และเพิ่ม `infra/colab` CPU tests + `refactor/*` trigger ใน `.github/workflows/ci.yml` | นำเข้าไฟล์ Track B raw corpus กลับเข้าระบบและ re-run `run_pipeline.py --include-auxiliary-anthropic` (ต้องผ่าน license review) | ทำให้ CI ทั้ง 5 jobs กลับมาเขียว 100% | `[ ] PENDING` |
| **DEC-07** | **Framework & Chart Library Policy** (`07` & `08`) | (1) ยืนยัน `NOT REQUIRED` สำหรับ LangChain / LangGraph / LangSmith, (2) อนุมัติอัปเกรด self-hosted `MLflow v2.17.0` (`MlflowService` named experiments + `FINISHED` status), (3) เลือก Charting approach สำหรับ Showcase Dashboard: **Option A:** เพิ่ม `recharts` (ควบคู่ลบ unused deps `@tanstack/react-table`, `react-hook-form`) หรือ **Option B:** Custom SVG charts (0 new deps) | ใช้ progress bar เดิม (ไม่แนะนำ — ไม่ตอบโจทย์ loss/latency charts ต่อกรรมการ) | ควบคุม dependency bloat & คุณภาพ Showcase | `[ ] PENDING` |
| **DEC-08** | **Approval of DEPRECATE (3) & REMOVE CANDIDATE (4) Items** (`02_FEATURE_INVENTORY_AND_CLASSIFICATION.md`) | อนุมัติรายการ:<br>• **DEPRECATE (คง route ไว้ชั่วคราว):** `GET /training/models/active` prod serving semantics, legacy `POST /synthetic/jobs`, `CoreBundleExportService` prod rollback framing<br>• **REMOVE CANDIDATE (หลังตรวจ dependency):** 3 no-op BullMQ stub workers, dead `NAVIGATION_CATEGORIES` (259L) + mock PII state ใน `/consent`, unused frontend deps, orphaned `AuthenticDatasetExport` `QUEUED` stub | เลือกรักษาบางรายการไว้หรือต่อสาย BullMQ workers จริง | ลดความซับซ้อนและ dead code โดยไม่กระทบข้อมูลเดิม | `[ ] PENDING` |
| **DEC-09** | **Historical Inference Latency Display Policy** (Section 12) | อนุมัติการแสดงตาราง latency 4 รุ่นเดิมเฉพาะในรูปแบบ **`MANUALLY_REPORTED (Historical — Incomplete Provenance)`** ในหน้า Showcase/Reference เท่านั้น โดยไม่ insert เป็นผลรันใหม่ใน DB จนกว่าจะมีการรัน Fair Benchmark จริงภายใต้ controlled conditions | ซ่อนตัวเลขเดิมไว้ในเอกสารอย่างเดียวจนกว่าจะรัน benchmark ใหม่ครบ 4 รุ่น | รักษาความซื่อสัตย์ทางวิชาการต่อคณะกรรมการ | `[ ] PENDING` |
| **DEC-10** | **Authorization to Proceed to Stages 3–8** | อนุมัติเริ่มดำเนินงานตามลำดับ Stage 3 → Stage 4 → Stage 5 → Stage 6 → Stage 7 → Stage 8 (ไม่รัน GPU training หรือ paid APIs จนกว่าจะมีคำสั่งอนุมัติแยกต่างหาก) | อนุมัติเฉพาะบาง Stage (เช่น Stage 3 Security P0 + Test Fixes ก่อน) | เริ่มงานพัฒนาอย่างเป็นระบบ | `[ ] PENDING` |

---

## 2. Pre-Implementation Safety & Audit Verification Checklist

- [x] **Stage 1 Repository Audit** ตรวจสอบครบทุกชั้น (Frontend, Backend, AI Service, Colab Worker, DB/Storage, Security, Docs, Tests, Historical Latency Records)
- [x] **Stage 2 Scope Rebaseline** จำแนกครบ 48 ฟีเจอร์ พร้อมวิเคราะห์ 12 Production-Oriented Features (Section 16)
- [x] **15 Required Deliverables** สร้างครบใน `docs/rebaseline/datahub-experimentation/`
- [x] **11 Required Mermaid Diagrams** ครบทั้ง 11 แผนภาพตาม Section 21
- [x] **Zero Unauthorized Modifications:**
  - Application source code modified: **NO (`0` files)**
  - Database schema / migrations modified: **NO (`0` files)**
  - Datasets / model artifacts modified: **NO (`0` files)**
  - Existing documentation files modified: **NO (`0` files)**
  - Dependencies installed: **NO**
  - GPU training triggered: **NO**
  - Paid API calls triggered during audit authoring: **NO** *(หมายเหตุ: ตรวจพบว่า unit test เดิม `test_stage4_semantic_intent.py:99` พยายามเรียก OpenAI เพราะอ่าน `.env` — บันทึกเป็น finding `REV-DH001-05` / `SEC` เพื่อแก้ไขการ isolate ใน Stage 4)*
  - External publishing performed: **NO**
  - Git commit / push / branch mutation performed: **NO**

---

## 3. Team Approval Sign-Off

| บทบาท | ชื่อผู้พิจารณา | สถานะ (`APPROVED` / `APPROVED WITH CHANGES` / `REJECTED`) | วันที่ | หมายเหตุ / เงื่อนไขเพิ่มเติม |
|---|---|---|---|---|
| **Project Lead / Architect** | ______________________ | `[ ]` | ____-__-__ | |
| **AI / ML Engineer** | ______________________ | `[ ]` | ____-__-__ | |
| **Backend / Data Engineer** | ______________________ | `[ ]` | ____-__-__ | |
| **Frontend / Showcase Lead** | ______________________ | `[ ]` | ____-__-__ | |
| **Academic Advisor (Optional)** | ______________________ | `[ ]` | ____-__-__ | |
