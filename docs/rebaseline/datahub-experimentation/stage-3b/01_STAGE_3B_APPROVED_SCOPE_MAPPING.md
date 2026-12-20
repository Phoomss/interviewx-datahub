# 01 — Stage 3B Approved Scope Mapping & Conflict Resolution

> **แหล่งอ้างอิงหลัก (Source of Truth):** `consolidated/03_FINAL_IMPLEMENTATION_ROADMAP_PROPOSAL.md`, `consolidated/04_CODEX_ANTIGRAVITY_TASK_ASSIGNMENT.md`, `consolidated/05_UNRESOLVED_DECISIONS.md`, `consolidated/06_FINAL_APPROVAL_CHECKLIST.md:20-22`

---

## 1. การตรวจสอบความสอดคล้องกับ Approved Roadmap (Scope-Conflict Transparency)

จากการเทียบ Master Prompt Gate P-3B (Sections 6–15) กับ Approved Roadmap (`06_FINAL_APPROVAL_CHECKLIST.md:20-22`) พบ **ขอบเขตสำคัญ 2 จุดที่ต้องจำแนกชัดเจนเพื่อป้องกัน Silent Scope Expansion**:

1. **Single Job Experiment Profile (`UD-03`, `R29`, `#36`) และ Minimal Experiment Metadata (`UD-04`, `R25`):**
   - ใน Approved Roadmap (`06_FINAL_APPROVAL_CHECKLIST.md:21`), การ **implement** Single Job Experiment Profile และ experiment metadata persistence อยู่ใน **`Gate P-3C` (Stage 3C)** ไม่ใช่ Stage 3B
   - **แนวทางจัดการที่ถูกต้อง:** ใน Stage 3B preparation นี้ Antigravity จัดทำ **contract specification** (`04_SINGLE_JOB_EXPERIMENT_PROFILE_CONTRACT.md`) ให้ครบถ้วนตาม `UD-03` (`v1.3: Software Developer Internship, 5-dim rubric`) และ `UD-04` (`JSON-First`) แต่จำแนกการ implement ใน runtime เป็น **`DEFER_TO_STAGE_3C`** (ไม่อนุญาตให้ Codex เขียนโค้ด Stage 3C ปนเข้ามาใน Stage 3B)
2. **Evaluation Dataset & Benchmark Execution/Persistence (`UD-05`, `R15`–`R17`):**
   - ใน Approved Roadmap (`06_FINAL_APPROVAL_CHECKLIST.md:22`), การ **implement** Task-Specific Evaluation, Expert Metrics (`RMSE`/`Spearman`/`QWK`), และ Fair Benchmark Runner/Persistence อยู่ใน **`Gate P-4` (Stage 4)** ไม่ใช่ Stage 3B
   - **แนวทางจัดการที่ถูกต้อง:** จัดทำ **contract specification** (`09_EVALUATION_AND_BENCHMARK_CONTRACTS.md`) เพื่อวางกรอบ interface ล่วงหน้า แต่จำแนกการ implement เป็น **`DEFER_TO_STAGE_4`**

---

## 2. รายการ Approved Stage 3B Task IDs (`DH-3B-01` – `DH-3B-08`)

สกัดจาก `03_FINAL_IMPLEMENTATION_ROADMAP_PROPOSAL.md` (`R08`–`R14`, `R28`, `R30`, `UD-08`) ผนวกรายการ Stage 3A Deferred Technical Debt ที่ Tech Lead ยอมรับเข้าสู่ Stage 3B:

| Task ID | ชื่อ Task | Roadmap / Codex Refs | Owner | Cross-Reviewer | Prerequisites |
|---|---|---|---|---|---|
| **`DH-3B-01`** | Offline Test Isolation & Track B Corpus Test Policy | `R30`, `UD-08`, Stage 3A Deferred 7.5 | Codex | Antigravity | Stage 3A closed (`03b77f0`) |
| **`DH-3B-02`** | Fix `interview_datasets.py:173` `validate_text` TypeError & DS Validator Regression | `R09` | Codex | Antigravity | `DH-3B-01` |
| **`DH-3B-03`** | Legacy Colab CPU Tests, `GPU_TRAINING_WORKER_TOKEN` Alignment & Worker SHA-256 Sync | `R08`, Stage 3A Deferred 7.1 & 7.2 | Codex | Antigravity | Stage 3A closed |
| **`DH-3B-04`** | Backend Outbound Internal-Key Fallback Removal & Standalone AI Service Fail-Closed Config | Stage 3A Deferred 7.3 & 7.4 | Codex | Antigravity | Stage 3A closed + Tech Lead approval of exact files |
| **`DH-3B-05`** | Multi-Model Compatibility Contract & Per-Family Native EOT/EOS / `attention_mask` Checks | `R10`, `R12`, `R28` | Codex | Antigravity | `DH-3B-03` |
| **`DH-3B-06`** | Frozen `splits/train.jsonl` + `val.jsonl` Wiring & `_ProgressCallback` `eval_loss` Support | `R13` | Codex | Antigravity | `DH-3B-05` |
| **`DH-3B-07`** | `effective_config` / Revision / Runtime Capture, Durable Artifact Package + SHA-256 & `promoteModel` Gate 2/4/6 Integrity Fixes | `R11`, `R14`, `#24`, `#40` | Codex | Antigravity | `DH-3B-06` |
| **`DH-3B-08`** | CI Workflow Update (`colab-cpu` Job, Offline Pytest Marker & Lockfile/Isolation Guard) | `R30`, `UD-08` | Codex | Antigravity | `DH-3B-01`..`DH-3B-07` + Tech Lead CI branch trigger decision (`HD-3B-04`) |

---

## 3. การจำแนก Candidate Workstreams ทั้ง 10 กลุ่ม (Workstream Classification Matrix)

| Candidate Workstream | Approved Task Mapping | Classification | เหตุผลตาม Approved Roadmap & Evidence |
|---|---|---|---|
| 1. **Deferred security and technical debt** | `DH-3B-03`, `DH-3B-04`, `DH-3B-01` | **`APPROVED_STAGE_3B_SCOPE`** | Legacy Colab tests (`worker.INTERNAL_SERVICE_KEY`), Colab SHA-256 sync, backend outbound fallbacks, standalone `config.py:30`, และ Track B test cases ได้รับการอนุมัติโอนเข้า Stage 3B จาก `STAGE_3A_FINAL_HUMAN_ACCEPTANCE.md` |
| 2. **Reproducible offline baseline** | `DH-3B-01`, `DH-3B-08` | **`APPROVED_STAGE_3B_SCOPE`** | ตรงกับ Gate P-3B (`R30`, `UD-08`): isolate `.env`/network ใน tests, Track B pytest marker, และ CI `colab-cpu` |
| 3. **Single Job experiment profile** | Contract Doc `04` (design only) → Impl in Gate P-3C | **`DEFER_TO_STAGE_3C`** | Approved Roadmap (`06_FINAL_APPROVAL_CHECKLIST.md:21`) กำหนดการ implement `UD-03`/`UD-04` ใน **Stage 3C**; Stage 3B จัดทำ contract specification เท่านั้น |
| 4. **Dataset contracts** | `DH-3B-02` (validator bug fix) + `DH-3B-06` (split wiring); new dataset generation/tables out of scope | **`APPROVED_STAGE_3B_SCOPE`** *(existing validators & split wiring)* / **`DEFER_TO_STAGE_3C`** *(Single Job profile filtering)* | ซ่อม `interview_datasets.py:173` (`R09`) และต่อ frozen `splits/train.jsonl` + `val.jsonl` อยู่ใน Stage 3B; ไม่สร้างตารางหรือ generate dataset ใหม่ |
| 5. **Dataset versioning and provenance** | `DH-3B-06` (manifest & split hash pass-through); existing M4 immutability preserved | **`APPROVED_STAGE_3B_SCOPE`** *(manifest hash wiring)* / **`REQUIRES_HUMAN_DECISION`** *(formal split ratio policy `HD-3B-02`)* | M4 freeze & candidate-grouped split (`80/10/10`) มีอยู่แล้วใน `export.service.ts`; Stage 3B เชื่อม `dataset_manifest_url` + split hashes เข้า training โดยไม่แก้ schema |
| 6. **Multi-model training contracts** | `DH-3B-05`, `DH-3B-06`, `DH-3B-07` | **`APPROVED_STAGE_3B_SCOPE`** | ตรงกับ Gate P-3B (`R10`–`R13`, `R28`): per-family EOT/EOS, `eval_loss`, `effective_config`, unverified Gemini labeling; model revision pinning ต้องตัดสินใจเรื่อง external verification (`HD-3B-03`) |
| 7. **Evaluation dataset contracts** | Contract Doc `09` (design only) → Impl in Gate P-4 | **`DEFER_TO_STAGE_4`** | Approved Roadmap (`06_FINAL_APPROVAL_CHECKLIST.md:22`) กำหนด `R15`–`R17` (heuristic proxy rename, expert metrics, Fair Benchmark Runner) ใน **Stage 4** |
| 8. **Experiment reproducibility** | `DH-3B-07` (`effective_config` + runtime metadata JSON-first) | **`APPROVED_STAGE_3B_SCOPE`** *(worker/runner JSON capture)* / **`DEFER_TO_STAGE_3C`** *(profile snapshot persistence)* | บันทึก `effective_config`, runtime package versions, seed, worker SHA-256 ลง JSON metadata ของ `TrainingJob`/`adapter_dir/metadata.json` ใน Stage 3B (ไม่แก้ Prisma schema) |
| 9. **Artifact manifests** | `DH-3B-07` (`#24`, `#40`, `R14`) | **`APPROVED_STAGE_3B_SCOPE`** *(LoRA/GGUF manifest + SHA-256 + Gate 2/4/6 fix)* / **`OUT_OF_SCOPE`** *(Merged Safetensors / HF publish)* | Core minimal คือ durable package + SHA-256 manifest และแก้ `promoteModel` Gate 2/4 + manual `piiScanPassed` bypass; Merged Safetensors ถูก `DEFER` ตาม `01_FINAL_FEATURE_CLASSIFICATION_PROPOSAL.md` |
| 10. **Offline regression verification** | `DH-3B-01`, `DH-3B-03`, `DH-3B-08` | **`APPROVED_STAGE_3B_SCOPE`** | Backend + AI Service + Authentic Invariants + Colab 32+ CPU tests ผ่าน 100% แบบ offline isolated ไม่มี live network/GPU/paid calls |
