# 11 — Implementation Roadmap (Stages 1–8)

> **สถานะปัจจุบัน:** **Stage 1 (Repository Audit)** และ **Stage 2 (Scope Rebaseline Proposal)** เสร็จสมบูรณ์แล้ว  
> **กฎ Mandatory Approval Gate (Section 24):** **ห้ามเริ่ม Stages 3–8 จนกว่าทีมพัฒนาจะลงนามอนุมัติแผนและรายการตัดสินใจใน `14_CHANGE_APPROVAL_CHECKLIST.md` อย่างเป็นทางการ**

---

## 1. กลยุทธ์ Git & Change Management (Section 23)

- **สถานะ Git ปัจจุบัน (Confirmed):**
  - Active branch: `feat/ollama-fineturne` @ commit `74bd87a` (working tree clean; 2 commits ahead of `origin/feat/ollama-fineturne`)
  - ความต่างกับ `main` (`ebcb5ed`): `feat/ollama-fineturne` อยู่ **84 commits ahead** และ **2 commits behind `main`** (`ebcb5ed`, `d7877bd`)
  - Worktree รองที่ค้างอยู่: `D:/workspaces/DH-001-worktree` (`d6264a8`, `[agent/codex/DH-001-baseline-technical-audit]`)
- **สาขาที่แนะนำหลังได้รับอนุมัติ:** `refactor/datahub-experimentation-rebaseline`
  - **ข้อเสนอการสร้างสาขา:** แตกจาก `feat/ollama-fineturne` (เพื่อรักษาผลงาน 84 commits ทั้งหมด ได้แก่ Multi-Dimensional Modernization, 10-Domain Diversity, RAG Grounding, Ollama LLM, Typhoon 2 Registry และ Colab GPU Worker) จากนั้นให้ทีมตรวจสอบและ merge/reconcile 2 commits จาก `main` อย่างปลอดภัยก่อนเริ่ม Stage 3
  - **ข้อห้าม:** ห้ามแก้ `main` โดยตรง, ห้าม force-push, ห้าม commit หรือ push โดยไม่ได้รับอนุญาตจากทีม

---

## 2. แผนดำเนินงาน 8 Stages (Section 19)

### Stage 1 — Repository Audit *(COMPLETE)*
- **ผลลัพธ์:** ตรวจรับโครงสร้างครบทุกชั้น (Frontend, Backend, AI Service, Colab Worker, DB/Storage, Security, Docs, Tests, Historical Latency Records) โดยไม่แก้โค้ด/DB/datasets

### Stage 2 — Scope Rebaseline *(COMPLETE — AWAITING APPROVAL)*
- **ผลลัพธ์:** จัดทำเอกสารครบทั้ง 15 ฉบับภายใต้ `docs/rebaseline/datahub-experimentation/` พร้อม Feature Classification 48 รายการ, แผนภาพ Mermaid 11 แบบ, และ `14_CHANGE_APPROVAL_CHECKLIST.md`

---

### Stage 3 — Security P0, Dataset & Multi-Model Training Refinement *(Estimated: 4–6 dev-days)*
- **Dependencies:** Team approval of `14_CHANGE_APPROVAL_CHECKLIST.md`, Branch `refactor/datahub-experimentation-rebaseline` created, Additive Migration M15 approved
- **งานหลัก:**
  1. **Security P0 & Baseline Hardening:**
     - เพิกถอนและลบ hardcoded `NGROK_AUTHTOKEN` (`interviewx_gpu_training_worker.py:1215`), แยก `GPU_TRAINING_WORKER_TOKEN` ออกจาก `INTERNAL_SERVICE_KEY`, ปิด `/v1/evaluate` path traversal (`gpu_training_worker.py:724-727`)
     - แก้ `JwtAuthGuard` fail-open (`jwt-auth.guard.ts:64-83`), ลบ secret default ยาว >32 chars ใน `docker-compose.yml`, เพิ่ม Multer `limits.fileSize`, แก้ `ConsentService.revokeConsent` ให้ล้างตารางลูกครบ, บังคับ pre-flight PII scrubbing (`llm_extractor.py`, `llm_service.py`, `rag_grounding_service.py`), ส่ง Gemini key ผ่าน header
  2. **Dataset & Single Job Experiment Profile:**
     - ซ่อม `services/ai-service/src/routers/interview_datasets.py:173` (`validate_text` TypeError)
     - เพิ่ม Configurable `ExperimentProfile` (ตามมติทีมระหว่าง 4-dim vs 5-dim / 2+1 roles vs 1 role) โดยคง Universal 14 industries ไว้ครบ
     - เชื่อม `ExportService` `splits/train.jsonl` + `splits/val.jsonl` เข้ากับ `training_runner.py` เพื่อป้องกัน leakage และวัด `eval_loss` จริง
     - แก้ไขนโยบาย Track B test fixtures (`test_pipeline_invariants.py:108`, `test_authentic_pipeline_m3.py:321,532`) ตามมติทีมโดยไม่สร้างข้อมูลปลอม
  3. **Multi-Model Training & Colab Worker Alignment:**
     - ซิงก์ SHA-256 ของ `gpu_training_worker.py` กับ Notebook Cell 4 และ `interviewx_gpu_training_worker.py`, ซ่อม CPU tests ทั้ง 32 เคส (Gemma 2 mock + v4 installer tests)
     - ตรวจสอบและปรับรายการ Cloud Gemini model IDs (`supported-models.ts`, `base_models.py`, `training_runner.py`)
     - เพิ่ม chat-template smoke validation สำหรับทุกตระกูลโมเดล (รวม Typhoon 2 8B), ตั้ง `eos_token`/`pad_token`/`attention_mask`, บันทึก `effective_config`, `base_model_revision`, `peak_vram_mb`, `eval_loss`, และ optional S3/MinIO upload + SHA-256 + `save_pretrained_merged`
     - แก้ `TrainingService.promoteModel()` Gate 2 (รองรับ artifact/SHA-256) และ Gate 4 (ตรวจเฉพาะ lineage ของ export) + ปิดช่องโหว่ manual `piiScanPassed=true`
- **Risk:** `HIGH` (เกี่ยวข้องกับ auth, Colab worker, และ additive schema) → ต้องมี regression tests + `rollback.sql`

### Stage 4 — Evaluation, Benchmarking & Tracking Refinement *(Estimated: 4–5 dev-days)*
- **Dependencies:** Stage 3 complete (Additive `model_benchmark_runs` table & reproducibility columns ready)
- **งานหลัก:**
  1. **Task-Specific Evaluation Lab Backend:**
     - เพิ่ม NestJS RBAC proxy สำหรับ `POST /api/v1/interview/evaluate`, แทนที่ 7 silent `catch {}` ใน `runRagPlayground()` ด้วย `corpusWarnings[]`, เพิ่ม `ollama` provider และป้องกัน `</USER_INPUT>` breakout ใน `rag_grounding_service.py`, แก้ `LlmProviderGateway` circuit breaker ให้ persist ข้าม request
     - เพิ่มเมตริก Answer Evaluation (`RMSE`, `Spearman rho`, `QWK`, per-dimension agreement) แบบ fail-closed เฉพาะเมื่อมี expert-labeled DS06 reference scores
     - ปรับปรุง Explainability & Structured Output metrics (citation verification จริง, JSON Schema compliance, missing/invalid field rates)
  2. **Fair Benchmark Runner & Provenance Taxonomy:**
     - ยกระดับ `training_runner.py` & `gpu_training_worker.py` ให้รองรับ warm-up runs, repeated runs (`N>=3`), inference seed, TTFT, tokens/sec, P50/P95, input/output token counts, peak VRAM, hardware/runtime capture, และ Condition Mismatch Warnings
     - บันทึกผลลงตาราง `model_benchmark_runs` พร้อม `provenance_type` (`MEASURED` / `IMPORTED_HISTORICAL` / `MANUALLY_REPORTED` / `DEMONSTRATION` / `UNAVAILABLE`)
  3. **Self-Hosted MLflow v2.17.0 Upgrade:**
     - อัปเกรด `MlflowService` ให้สร้าง 4 named experiments (`dataset-exports`, `fine-tuning`, `model-benchmarks`, `rag-grounding`), ปิด run เป็น `FINISHED` พร้อม `end_time`, และ log sync/benchmark/compare/RAG runs
  4. **Test Isolation Fix:**
     - แก้ `test_stage4_semantic_intent.py:99` ให้ isolate `settings.openai_api_key` ไม่ให้ยิง outbound network จริงเมื่อมี `.env`
- **Risk:** `MEDIUM` (ต้องรักษา backward compatibility ของ API เดิมและห้ามรัน paid API ใน automated tests)

### Stage 5 — Showcase & Frontend Refinement *(Estimated: 4–6 dev-days)*
- **Dependencies:** Stage 3–4 API contracts frozen
- **งานหลัก:**
  1. **Overview Dashboard (`/`) & Analytics (`/analytics`):**
     - แสดง KPI จริงจาก DB, ลบป้าย `"Deferred MVP"` และค่า hardcode `"BullMQ 4 คิวงาน"`, เพิ่มกราฟจริง (Training/Val Loss, Base vs Fine-tuned Latency & Throughput, Dataset Composition, Metric Comparison), แก้ loading/error states, เปิดสิทธิ์ `AUDITOR` ดู Audit Logs
  2. **Modularize `/datasets` (1,796L → Sub-modules):**
     - แยกเป็น Training Lab, Model Playground (แสดง Raw + Parsed output, tokens, latency, Side-by-Side Comparison), Benchmark Lab, Experiment History (พร้อม MLflow links), Model Artifacts (checksum + download + Model Card)
     - แก้บั๊ก UI ทั้งหมด: `isSyntheticOnly` toggle, split ratio `<=1.0`, remove fake `"sha256-verified"` / `"0.98"` / `"candidate_resume.pdf"` / fake Save Draft, แก้ `/resumes` raw link 401
  3. **Read-Only Showcase Mode, Experiment Reports & Settings:**
     - สร้าง Read-Only Showcase Mode (ซ่อนปุ่ม mutating/costly, แสดง Provenance Badges ชัดเจน, ตอบ 10 คำถามกรรมการโดยไม่ใช้ live GPU/paid API)
     - สร้าง Experiment Report Exporter (Markdown / JSON / CSV / `@media print`)
     - สร้างหน้า `/settings` แสดงสถานะ provider/storage/defaults แบบ masked (zero secrets)
     - ปรับ Accessibility (accessible modals, `overflow-x-auto`, `htmlFor`) และซิงก์ Frontend/Backend RBAC + แก้ `AuthContext` re-fetch loop
- **Risk:** `MEDIUM` (UI refactor ขนาดกลาง → ต้องมี Frontend unit/component tests ครอบคลุม)

### Stage 6 — Architecture Simplification *(Estimated: 2–3 dev-days)*
- **Dependencies:** Stage 5 complete + Explicit team approval for every `DEPRECATE` / `REMOVE CANDIDATE` item
- **งานหลัก:**
  1. ทำเครื่องหมาย `@ApiOperation({ deprecated: true })` บน `GET /training/models/active`, `POST /synthetic/jobs`, และปรับถ้อยคำ `POST /interview-datasets/bundles/:id/rollback` (คง route ไว้ไม่ทำลาย client เดิม)
  2. ลบรายการที่ทีมอนุมัติแล้วหลังตรวจ dependency 100%: 3 no-op BullMQ stub workers, dead `NAVIGATION_CATEGORIES` (259L), mock PII state ใน `/consent`, unused npm deps (`@tanstack/react-table`, `react-hook-form`), และจัดการ orphaned `AuthenticDatasetExport` `QUEUED` stub
  3. รวม duplicated utilities (`verify_internal_key` shared FastAPI dependency, shared PII scrubber, `canonicalJsonStringify`)
  4. แก้ `docker-compose.yml` SeaweedFS healthcheck (`|| exit 1`), เพิ่ม `REDIS_PASSWORD` และ bind MLflow เฉพาะ localhost
- **Risk:** `LOW–MEDIUM` (ควบคุมด้วย dependency check + regression suite)

### Stage 7 — Documentation Rebaseline *(Estimated: 2 dev-days)*
- **Dependencies:** Stages 3–6 complete
- **งานหลัก:**
  1. อัปเดต `README.md`, `SYSTEM.md`, `USER_MANUAL.md`, `docs/README.md`, `context/00–11` ให้ตรงกับ Target System Definition (Independent AI Experimentation Platform) และตัวเลข live จริง (models, migrations, routes, tests, Colab, Typhoon 2, RAG, Ollama)
  2. แก้ลิงก์ macOS `file:///Users/mac/...` ทั้ง 77+ จุด และ Windows paths 13 จุด เป็น relative links
  3. จัดทำคู่มือ Setup, Experiment Methodology และ Committee Showcase Runbook
  4. ยืนยันว่า `docs-interviex/` ไม่ถูกแตะต้องแม้แต่ไฟล์เดียว
- **Risk:** `LOW`

### Stage 8 — Verification and Final Report *(Estimated: 2–3 dev-days)*
- **Dependencies:** Stages 3–7 complete
- **งานหลัก:**
  1. รันชุดทดสอบอัตโนมัติทั้งหมด (Backend, Frontend, AI Service, Authentic Invariants, Colab CPU, CI workflow validation) โดยไม่เรียก GPU หรือ paid API
  2. ตรวจ Regression Safety, Data Preservation (68+ models, 18+ triggers, 44,296 Track A records), Experiment Traceability, System Independence (รัน DataHub โดยไม่มี InterviewX Core) และ Showcase Walkthrough
  3. จัดทำ Final Implementation Report พร้อม Known Limitations ที่ซื่อสัตย์ เพื่อขอ Final Sign-Off ก่อน merge
- **Risk:** `LOW`

---

## 3. สรุประยะเวลาโดยประมาณ (Total Estimated Effort)

| Stage | Effort (Dev-Days) | Priority | Gate Required |
|---|---:|---|---|
| Stage 1–2 (Audit & Proposal) | Complete | P0 | **Approval Gate (Now)** |
| Stage 3 (Security P0, Dataset & Training) | 4–6 days | P0/P1 | Security + Migration M15 + Branch Gate |
| Stage 4 (Evaluation, Benchmark & MLflow) | 4–5 days | P1 | API Contract Gate |
| Stage 5 (Frontend & Showcase Mode) | 4–6 days | P1/P2 | Chart Dep (G3) + UX Review |
| Stage 6 (Approved Simplification) | 2–3 days | P2 | Deprecation/Removal Gate |
| Stage 7 (Documentation Rebaseline) | 2 days | P2 | Doc Consistency Check |
| Stage 8 (Verification & Final Report) | 2–3 days | P1 | Final Acceptance & Merge Gate |
| **รวม Stages 3–8** | **18–25 dev-days** | | |
