# 07 — Tech Lead Pre-Implementation Decision Briefing

> **สถานะเอกสาร:** `GATE P-0 COMPLETE — STAGE 3A AUTHORIZED & HANDED OFF TO CODEX (refactor/datahub-experimentation-rebaseline @ 7af583d)`  
> **วันที่จัดทำ:** 2026-12-20  
> **Git Reference:** Branch `feat/ollama-fineturne` @ commit `74bd87a` (`tracked-clean`; untracked `docs/rebaseline/` เท่านั้น)  
> **แหล่งข้อมูลที่อ้างอิง:** เอกสารชุด Consolidated Proposal 7 ฉบับ (`docs/rebaseline/datahub-experimentation/consolidated/00..06`), เอกสาร Antigravity Audit ต้นฉบับ 15 ฉบับ และ Codex Independent Technical Review 12 ฉบับ (`codex-review/00..11`, `R01`–`R33`)  
> **คำยืนยัน:** เอกสารนี้จัดทำเพื่อช่วย Tech Lead ตัดสินใจเท่านั้น **ไม่มีการแก้ไขซอร์สโค้ด, schema, migrations, datasets, artifacts, dependencies หรือรายงานเดิม และไม่มีการทำเครื่องหมายอนุมัติแทน Tech Lead**

---

## 1. บทสรุปผู้บริหารสำหรับ Tech Lead (Executive Summary)

1. **ความเห็นร่วมระหว่าง Antigravity และ Codex:** ทั้งสองเอเจนต์เห็นพ้องกัน 100% (`0` unresolved agent disagreements หลังตอบสนองครบ `R01`–`R33`) ว่า InterviewX DataHub ควรใช้แนวทาง **Refine and Rebaseline, Not Rebuild** คง Tech Stack เดิมทั้งหมด (`Next.js 14` + `NestJS 10` + `FastAPI Option A [Zero LangChain]` + `PostgreSQL 16` + `SeaweedFS S3` + `Redis 7` + self-hosted `MLflow v2.17.0` + `Colab GPU Worker`) และรักษาความเป็นแพลตฟอร์มทดลอง AI ที่แยกอิสระจาก InterviewX Core
2. **สิ่งที่ต้องตัดสินใจก่อนเริ่มลงมือ:** มีประเด็นที่ยังรอการตัดสินใจของมนุษย์ **9 เรื่อง (`UD-01`–`UD-09`)** และ Approval Gates ทั้งหมด **13 Gates** แบ่งเป็น Work Package Gates (`Gate P-0`, `Gate P-3A` ถึง `Gate P-8`) และ Separate Compute/Governance Gates (`Gate C-1` ถึง `Gate C-4`)
3. **คำแนะนำกลยุทธ์การอนุมัติ:** แนะนำ **`APPROVE SELECTED WORK PACKAGES`** โดยอนุมัติ **`Gate P-0` (Git Baseline + Read-Only Live Inventory)** และ **`Gate P-3A` (Security Containment & Privacy Hardening)** ก่อนทันที เพื่อปิดช่องโหว่ระดับ `CRITICAL`/`HIGH` (`NGROK_AUTHTOKEN`, shared `INTERNAL_SERVICE_KEY`, `JwtAuthGuard` fail-open, `revokeConsent` purge, Multer limits, `/v1/evaluate` path traversal) โดยไม่ต้องรอข้อสรุปเรื่อง Single Job role (`UD-03`) หรือ Schema Migration (`UD-04`) แล้วจึงทยอยอนุมัติ `P-3B` → `P-3C` → `P-4` → `P-5` → `P-7` → `P-8` ตามลำดับ (และเลื่อน `Stage 6 Optional` ออกหากไม่จำเป็นต่อ Committee Showcase)

---

## 2. รายละเอียดประเด็นที่รอการตัดสินใจครบทั้ง 9 รายการ (`UD-01`–`UD-09`)

### UD-01 — Security Containment Owner & Credential Rotation
- **Decision ID:** `UD-01`
- **Decision title:** Security Containment Owner & Credential Rotation (`R02`–`R07`, `R31`)
- **Current system behavior:** (1) `infra/colab/interviewx_gpu_training_worker.py:1215` มี hardcoded `NGROK_AUTHTOKEN` ถูก commit ใน Git; (2) Colab worker (`gpu_training_worker.py:92-99`) ใช้ `INTERNAL_SERVICE_KEY` เดียวกับ `JwtAuthGuard` (`jwt-auth.guard.ts:94-104`) ที่ให้สิทธิ์ `ADMIN` ทั้งระบบ; (3) `JwtAuthGuard` (`L63-91`) fail-open เมื่อ DB error หรือ `dbUser === null`; (4) `llm_extractor.py:119-141` ตั้ง `scrub_pii=False`; (5) `consent.service.ts:315-345` ไม่ล้างตารางลูกครบและตรวจ export แค่ `take: 25`; (6) `/v1/evaluate` (`gpu_training_worker.py:721-763`) ไม่มี path containment; (7) `documents.controller.ts:171,204` ไม่มี Multer `fileSize` limit; (8) `docker-compose.yml:159-160` มี default secrets ยาว >32 chars ข้าม prod check
- **Identified problem:** เสี่ยง privilege escalation ระดับ `ADMIN` จาก Colab token รั่ว, เสี่ยง PDPA non-compliance จาก purge ไม่ครบและ PII egress, เสี่ยง memory DoS และ path traversal
- **Why a human decision is required:** การเพิกถอน/หมุนเวียน `NGROK_AUTHTOKEN` ในบัญชีภายนอก, การประสานหมุนเวียน `INTERNAL_SERVICE_KEY` และการอนุมัติเริ่มงานแก้โค้ดความปลอดภัยต้องอาศัยเจ้าของระบบ
- **Available alternatives:**
  1. **Option A (Recommended):** เจ้าของระบบ revoke/rotate `NGROK_AUTHTOKEN` ทันที และอนุมัติแพ็กเกจ **`Stage 3A`** แยกต่างหากก่อนทุก Stage อื่น
  2. **Option B:** ชะลอการแก้ความปลอดภัยไปทำพร้อม Schema/Profile ใน Stage 3 รวมก้อนเดียว
- **Advantages and disadvantages:**
  - *Option A:* **ข้อดี:** ปิดความเสี่ยง `CRITICAL`/`HIGH` ได้ทันที (2–4 dev-days) โดยไม่ติดบล็อกเรื่อง schema/role — **ข้อเสีย:** ต้องจัดการประสาน key rotation และ update `.env` ในเครื่องนักพัฒนา
  - *Option B:* **ข้อดี:** รวมงาน backend เป็นรอบเดียว — **ข้อเสีย:** ปล่อยช่องโหว่ `CRITICAL`/`HIGH` ค้างไว้ระหว่างรอการตัดสินใจด้านวิชาการ/schema
- **Antigravity recommendation:** **Option A** (แยก `Stage 3A` ทำทันที)
- **Codex recommendation:** **Option A** (`08_REVISED_IMPLEMENTATION_ROADMAP.md:9,18`: `3A` ไม่ควรรอ schema/profile; rollback ห้ามคืน exposed secret)
- **Whether both agents agree:** **YES — AGREE 100%**
- **Recommended final decision:** **Option A** — ระบุผู้รับผิดชอบ revoke token และอนุมัติ `Gate P-3A` ทันที
- **Technical justification:** ลดความเสี่ยงด้านความมั่นคงและ PDPA ทันทีด้วยขอบเขตงานที่ชัดเจนและทดสอบแบบ offline ได้ 100%
- **Impact on existing functionality:** มีผลกระทบต่ำมาก (ต้องใส่ `GPU_TRAINING_WORKER_TOKEN` แยกใน `.env` และ Colab, ผู้ใช้ที่ถูกลบจะถูก reject `401` ทันทีตามมาตรฐาน)
- **Impact on architecture:** เสริมความแข็งแกร่งของ Auth/PII/Upload boundaries โดยไม่เปลี่ยน topology หลัก
- **Impact on database and datasets:** ไม่มี schema change; ขยายการล้างข้อมูลเมื่อถอน consent (`documentSection`/`fieldProvenanceRecord`/`parsedProfile.*Data`) โดยคง `AuditLog` และ `ConsentHistory` ไว้ครบ
- **Impact on AI training and evaluation:** ป้องกัน path traversal ใน `/v1/evaluate` และบังคับ pre-flight PII policy โดยรักษา extraction/eval JSON contract เดิม
- **Impact on development time:** `2–4 dev-days` (planning range)
- **Implementation risk:** `LOW–MEDIUM` (ควบคุมด้วย offline security/privacy unit tests)
- **Consequences of deferring the decision:** ช่องโหว่ระดับ `CRITICAL`/`HIGH` ยังเปิดอยู่ และไม่สามารถอนุมัติรัน Colab GPU หรือทดสอบระบบจริงได้อย่างปลอดภัย
- **Related Work Packages and Approval Gates:** `Stage 3A` (`Gate P-3A`)

---

### UD-02 — Git Baseline Branch, Reconciliation & `DH-001-worktree` Ownership
- **Decision ID:** `UD-02`
- **Decision title:** Git Baseline Branch, Reconciliation & `DH-001-worktree` Ownership (`R01`)
- **Current system behavior:** Workspace หลักอยู่ที่ `feat/ollama-fineturne` @ `74bd87a` (**84 commits ahead และ 2 commits behind `main`** @ `ebcb5ed`); มี worktree รองอยู่ที่ `D:/workspaces/DH-001-worktree` (`d6264a8`, branch `agent/codex/DH-001-baseline-technical-audit`) ซึ่งตรวจ `git status` ไม่ได้เพราะ Git `dubious ownership`
- **Identified problem:** หากแตกสาขาจาก `main` จะสูญเสีย 84 commits ล่าสุด (Multi-Dimensional, 10-Domain, RAG, Ollama, Typhoon 2, Colab Worker) และหากลบ `DH-001-worktree` โดยไม่ตรวจอาจทำลายงานค้างของนักพัฒนา
- **Why a human decision is required:** การสร้าง/merge สาขา Git และการตรวจสอบ/จัดการ worktree ภายนอก workspace หลักต้องได้รับอนุญาตจากเจ้าของ repository
- **Available alternatives:**
  1. **Option A (Recommended):** แตก `refactor/datahub-experimentation-rebaseline` จาก `feat/ollama-fineturne` (`74bd87a`) แล้วให้เจ้าของ reconcile 2 commits จาก `main` (`ebcb5ed`, `d7877bd`) พร้อมตรวจสอบ `DH-001-worktree` ก่อนตัดสินใจว่าจะเก็บหรือถอด
  2. **Option B:** Merge `feat/ollama-fineturne` เข้า `develop`/`main` ผ่าน PR ก่อน แล้วจึงแตก `refactor/datahub-experimentation-rebaseline` จาก `main`
- **Advantages and disadvantages:**
  - *Option A:* **ข้อดี:** รักษา 84 commits ครบและไม่แตะ `main`/`develop` ระหว่าง rebaseline — **ข้อเสีย:** ต้อง reconcile 2 commits จาก `main` บนสาขาใหม่
  - *Option B:* **ข้อดี:** `main` อัปเดตเป็นฐานเดียวชัดเจน — **ข้อเสีย:** นำ code ที่ยังมี 36 baseline test failures และ hardcoded ngrok token เข้า `main` ก่อนแก้
- **Antigravity recommendation:** **Option A**
- **Codex recommendation:** **Option A** (`R01` & `09_AGENT_TASK_OWNERSHIP_PROPOSAL.md:13`: ห้ามลบ `DH-001-worktree` ก่อนตรวจกับเจ้าของ)
- **Whether both agents agree:** **YES — AGREE 100%**
- **Recommended final decision:** **Option A** — แตกสาขาจาก `feat/ollama-fineturne` (`74bd87a`), reconcile 2 commits จาก `main`, และยืนยันสถานะ `DH-001-worktree`
- **Technical justification:** รักษาผลงานทั้งหมดโดยไม่ปนเปื้อน `main` ก่อนผ่าน `Stage 3A` และ `Stage 3B`
- **Impact on existing functionality:** ไม่มีผลต่อ runtime; ป้องกัน branch drift
- **Impact on architecture:** ไม่มี
- **Impact on database and datasets:** ไม่มี
- **Impact on AI training and evaluation:** รักษาโค้ด Colab/Typhoon 2/RAG ทั้ง 84 commits ไว้ครบ
- **Impact on development time:** `< 0.5 dev-day`
- **Implementation risk:** `LOW` (ตรวจ conflict ของ 2 commits `ebcb5ed`/`d7877bd` ก่อน merge)
- **Consequences of deferring the decision:** ไม่สามารถสร้าง task worktrees แยกสำหรับ Codex และ Antigravity ได้อย่างปลอดภัย
- **Related Work Packages and Approval Gates:** `Pre-Implementation Gate` (`Gate P-0`) → ปลดล็อก `Stages 3A–8`

---

### UD-03 — Default Single Job Role, Rubric Dimensions (4 vs 5) & Language/Task Defaults
- **Decision ID:** `UD-03`
- **Decision title:** Default Single Job Role, Rubric Dimensions & Language/Task Defaults (`R29`)
- **Current system behavior:** โค้ดปัจจุบัน (`domain-scope.config.ts:1-86`, `domain-scope.ts:1-49`) ยึดตามเอกสาร `docs/03_DataHub_Rebaseline_Audit/03_SINGLE_JOB_DOMAIN_REBASELINE_TH.md` (`[APPROVAL]`): **Software & IT Internship/Entry-level** (`frontend_developer`, `backend_developer`, Wave 1.5 `qa_software_tester`) + **4-dim rubric** (`Relevance_Accuracy`, `Structure`, `Logic`, `Completeness`); แต่เอกสารใหม่กว่า `docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_Product_Direction_v1.3_DRAFT.md` (`[DRAFT]`) และ `apps/frontend/src/app/page.tsx:35` ใช้ **Software Developer Internship ONLY** + **5-dim rubric** (แยก `Technical Correctness` ออกเป็นมิติที่ 5)
- **Identified problem:** โค้ดและเอกสารหลักขัดแย้งกันเองระหว่าง 4 มิติกับ 5 มิติ และระหว่าง 2+1 roles กับ 1 role
- **Why a human decision is required:** เป็นการกำหนดทิศทางโดเมนงานวิจัยหลักของโครงการ InterviewX ซึ่งเอเจนต์ไม่สามารถตัดสินใจแทนทีมวิจัยและอาจารย์ที่ปรึกษาได้
- **Available alternatives:**
  1. **Option A (v1.3 Product Direction Draft):** `Software Developer Internship ONLY` + **5-dim rubric** (`Relevance`, `Structure`, `Logic`, `Completeness`, `Technical Correctness`) + default language `th` / `mixed`
  2. **Option B (Approved DataHub Rebaseline):** `Software & IT Internship/Entry-level` (`frontend_developer`, `backend_developer`, Wave 1.5 `qa_software_tester`) + **4-dim rubric** (`Relevance_Accuracy`, `Structure`, `Logic`, `Completeness`)
  3. **Option C (Recommended — Configurable Presets with Explicit Default):** รองรับทั้ง Option A และ Option B เป็น configurable presets ใน `ExperimentProfile` (เก็บ per-run snapshot) โดยให้ Tech Lead เลือก 1 preset เป็นค่าเริ่มต้น และคง 14 Universal industries & taxonomy ไว้ครบ
- **Advantages and disadvantages:**
  - *Option A:* **ข้อดี:** ตรงกับ Product Direction v1.3 ล่าสุดของ InterviewX — **ข้อเสีย:** ต้องปรับ `domain-scope.config.ts`, `DS04` validation และ tests ที่ผูกกับ 4 มิติ
  - *Option B:* **ข้อดี:** ตรงกับโค้ด/DB ปัจจุบัน 100% แก้ไขน้อยที่สุด — **ข้อเสีย:** ไม่ตรงกับ 5-dim rubric ที่เขียนไว้ใน v1.3 draft และหน้า `/` (`page.tsx:35`)
  - *Option C:* **ข้อดี:** ยืดหยุ่น ไม่ hardcode role/rubric และคงความเข้ากันได้กับชุดข้อมูล DS01–DS06 เดิม — **ข้อเสีย:** ยังต้องให้ Tech Lead เลือกว่าจะตั้ง preset ใดเป็น default
- **Antigravity recommendation:** **Option C** (Configurable Presets โดยให้ Tech Lead เลือก default ระหว่าง v1.3 [5-dim] หรือ Rebaseline [4-dim])
- **Codex recommendation:** **Option C** (`R29` & `04_ARCHITECTURE_AND_SCOPE_REVIEW.md:9`: ห้าม hardcode ก่อน human sign-off; ใช้ profile ที่มี id/version/role/rubric/language/task defaults + per-run snapshot; เริ่มจาก config/JSON ก่อนได้)
- **Whether both agents agree:** **YES — AGREE 100%** (แต่ยังต้องให้ Tech Lead เลือก default preset)
- **Recommended final decision:** **Option C** พร้อมให้ Tech Lead ระบุ default preset ในแบบฟอร์มด้านล่าง (หากต้องการความสอดคล้องกับ v1.3 เลือก preset A; หากต้องการ zero friction กับ DS04 เดิมเลือก preset B)
- **Technical justification:** แยก domain profile ออกจาก schema หลัก ทำให้เปลี่ยนหรือเพิ่ม job role ในอนาคตได้โดยไม่ทำลาย Universal taxonomy และไม่ทำให้ประวัติการทดลองเดิมผิดเพี้ยน
- **Impact on existing functionality:** ไม่มีผลลบต่อชุดข้อมูลเดิม; ปรับเฉพาะ default filters ใน Synthetic/Evaluation/Dashboard
- **Impact on architecture:** เพิ่ม `ExperimentProfile` configuration + per-run snapshot
- **Impact on database and datasets:** คง 14 Universal industries, `DS01–DS06`, และ Authentic datasets ครบ 100%
- **Impact on AI training and evaluation:** กำหนด prompt templates, rubric dimensions และ acceptance criteria ของการทดลองให้ตรงกันทุกหน้า
- **Impact on development time:** `1–2 dev-days` (ภายใน `Stage 3C`)
- **Implementation risk:** `LOW` (หากใช้ Option C แบบ JSON/config snapshot)
- **Consequences of deferring the decision:** บล็อก `Stage 3C`, `Stage 4` และ `Stage 5` (แต่ **ไม่บล็อก `Stage 3A` และ `Stage 3B`**)
- **Related Work Packages and Approval Gates:** `Stage 3C` (`Gate P-3C`), `Stage 4` (`Gate P-4`), `Stage 5` (`Gate P-5`)

---

### UD-04 — Experiment Metadata Persistence (JSON-First vs Minimal Migration), Live Inventory & Retention Policy
- **Decision ID:** `UD-04`
- **Decision title:** Experiment Metadata Persistence (JSON-First vs Minimal Additive Migration), Live Inventory & Retention Policy (`R25`, `R26`)
- **Current system behavior:** `schema.prisma:531-579` มี `TrainingJob` (`hyperparameters`, `metrics` JSON) และ `ModelVersion` (`evaluationMetrics` JSON) อยู่แล้ว แต่ยังไม่มีคอลัมน์เฉพาะสำหรับ HF revision/seed/hardware/SHA-256 หรือตาราง `model_benchmark_runs` แยก; `benchmarkModelVersion` เขียนทับ `evaluationMetrics.live_benchmark` ในแถวเดิม; `interview_expert_review_history` (migration 14) ยังไม่มี trigger ใน SQL; `PiiVault.retentionUntil` (`schema.prisma:343`) ยังไม่มี policy/job บังคับใช้; และยังไม่ได้ตรวจ live DB state จริง
- **Identified problem:** เสนอ Migration M15 แบบเหมาเข่งพร้อม `DROP TABLE` rollback ในรายงานเดิมมีความเสี่ยงทำลายข้อมูลการทดลองใหม่เมื่อ rollback และเพิ่มความซับซ้อนเกินจำเป็นหาก JSON-first เพียงพอ
- **Why a human decision is required:** การเปลี่ยน database schema, การอนุญาต read-only live DB/S3 inventory, และการกำหนด PDPA retention policy ต้องได้รับอนุมัติจาก Tech Lead (Gate G2)
- **Available alternatives:**
  1. **Option A (Recommended Initial Step — JSON-First):** ใช้ JSON fields เดิมบน `TrainingJob` และ `ModelVersion` (`schema.prisma:531-579`) เก็บ versioned `effective_config`, `experiment_profile_snapshot`, `artifact_manifest` (พร้อม SHA-256) และ append-only array `benchmark_runs[]` โดย **ไม่สร้าง Prisma migration ในรอบนี้** (ทำเฉพาะ Read-Only Live Inventory ก่อนเริ่ม)
  2. **Option B (Scoped Minimal Additive Migration):** สร้าง migration เฉพาะตาราง/คอลัมน์ที่จำเป็นหลังตรวจ live DB catalog, field/index/lock budget และทดสอบ backup/restore rehearsal บน isolated PostgreSQL โดย app rollback **ห้าม `DROP` ตาราง/คอลัมน์ใหม่** (ใช้ forward-fix เท่านั้น)
- **Advantages and disadvantages:**
  - *Option A (JSON-First):* **ข้อดี:** Zero DDL lock risk, zero migration rollback risk, เร็วกว่า (`~1–2 dev-days`), คง 68 models / 14 migrations เดิม 100% — **ข้อเสีย:** Query/filter ข้าม benchmark runs ด้วย SQL ทำได้จำกัดกว่าตาราง relational และยังไม่ได้เพิ่ม trigger บน `interview_expert_review_history`
  - *Option B (Minimal Migration):* **ข้อดี:** รองรับ SQL indexing/query สำหรับ multi-run benchmarks และเพิ่ม trigger ที่ขาดได้ — **ข้อเสีย:** ใช้เวลาเพิ่ม, ต้องผ่าน lock budget + backup/restore rehearsal + strict non-destructive rollback discipline
- **Antigravity recommendation:** **Option A (JSON-First)** สำหรับรอบแรกเพื่อลดความเสี่ยงและส่งมอบ Showcase ได้เร็ว (แล้วค่อยประเมิน Option B หากจำนวน benchmark runs โตจนต้องใช้ SQL indexing)
- **Codex recommendation:** **Option A (JSON-First)** เปรียบเทียบก่อนสร้างตารางใหม่ (`04_ARCHITECTURE_AND_SCOPE_REVIEW.md:9`, `06_DATABASE_SECURITY_AND_REGRESSION_REVIEW.md:7-11`, `07_TECHNOLOGY_AND_FRAMEWORK_REVIEW.md:10`) และบังคับ Read-Only Live Inventory ก่อนเปลี่ยน
- **Whether both agents agree:** **YES — AGREE 100%**
- **Recommended final decision:** **Option A (JSON-First)** + อนุมัติ Read-Only Live DB/S3 Inventory (`Gate P-0`) + กำหนด PDPA retention rule
- **Technical justification:** ได้ reproducibility metadata, multi-run append-only history และ artifact SHA-256 ครบถ้วนโดยไม่ต้องเสี่ยง DDL lock หรือ destructive rollback
- **Impact on existing functionality:** Zero breaking change; ข้อมูลเดิมใน `TrainingJob`/`ModelVersion` อ่านได้ 100%
- **Impact on architecture:** คง PostgreSQL schema เดิม 68 models / 14 migrations
- **Impact on database and datasets:** Zero schema mutation (Option A); ปกป้อง 18 triggers และ 37 `CHECK` constraints เต็มรูปแบบ
- **Impact on AI training and evaluation:** เก็บ `effective_config`, revision SHA, hardware, runtime, provenance tags และ multi-run benchmarks ได้ครบใน versioned JSON schema
- **Impact on development time:** Option A `2 dev-days` vs Option B `3–4 dev-days`
- **Implementation risk:** Option A `LOW` vs Option B `MEDIUM–HIGH`
- **Consequences of deferring the decision:** บล็อก `Stage 3C` และ `Stage 4`
- **Related Work Packages and Approval Gates:** `Gate P-0` (Live Inventory), `Stage 3C` (`Gate P-3C`), `Stage 4` (`Gate P-4`)

---

### UD-05 — Model Evidence Level, Historical Latency Display, Expert Labels & Benchmark Budget
- **Decision ID:** `UD-05`
- **Decision title:** Model Evidence Level for Committee, Historical Latency Policy, Expert Labels & Compute Budget (`R10`–`R17`)
- **Current system behavior:** โค้ดรองรับ 5 GPU models ใน allowlist แต่ยังไม่มี GPU verification log ใน repo; ไม่พบไฟล์ต้นฉบับของค่า historical latency 4 รุ่น (15.6/3.7, 18.7/3.5, 24.7/24.7, 67.0/65.6) ใน 523 text/code files และ `.ipynb`; และการคำนวณ expert agreement metrics (`Pearson r`, `MAE`, `RMSE`, `Spearman`, `QWK`) ต้องมี DS06 expert-labeled pairs
- **Identified problem:** เสี่ยงต่อการอ้างผลเกินจริงต่อคณะกรรมการ (overclaiming CPU mock เป็น GPU support หรือแสดง historical latency เสมือน newly measured)
- **Why a human decision is required:** เกี่ยวข้องกับมาตรฐานความน่าเชื่อถือทางวิชาการต่อคณะกรรมการ, งบประมาณ/เวลา GPU/Cloud, และการจัดหาข้อมูล expert-labeled
- **Available alternatives:**
  1. **Model Evidence:** (1a) ยอมรับ `CPU_MOCK_TESTED` สำหรับ code contract + ระบุชัดว่า GPU execution unverified จนกว่าจะอนุมัติ `Gate C-1`; (1b) อนุมัติ Controlled GPU Smoke Test แยกต่างหากผ่าน `Gate C-1` (คง Gemma 3 เป็น optional)
  2. **Historical Latency Display:** (2a — Recommended) แสดงใน Showcase เฉพาะพร้อมป้าย **`MANUALLY_REPORTED (Historical — Incomplete Provenance)`** และ disclosure banner (ไม่ insert เป็น newly measured); (2b) ซ่อนตารางตัวเลขเก่าทั้งหมดจนกว่าจะรัน Fair Benchmark ใหม่; (2c) ทีมส่งมอบ raw log bundle นอก repo เพื่อตรวจสอบและนำเข้าเป็น `IMPORTED_HISTORICAL`
  3. **Expert Labels & Benchmark Budget:** (3a — Recommended) รันโค้ด evaluation แบบ fail-closed (`NOT_EVALUATED` เมื่อไม่มี expert pairs) และขออนุมัติงบ/เวลาแยกใน `Gate C-1`/`C-2` เมื่อพร้อมรันจริง
- **Advantages and disadvantages:**
  - *Option (1a + 2a + 3a):* **ข้อดี:** ซื่อสัตย์ทางวิชาการ 100%, ค่าใช้จ่าย GPU/API = 0 ในรอบ rebaseline, ไม่บล็อกงาน — **ข้อเสีย:** ยังไม่มี newly measured GPU benchmark ใหม่จนกว่าจะอนุมัติ `Gate C-1`
  - *Option (1b + 2b):* **ข้อดี:** ได้ newly measured evidence จริงสำหรับกรรมการ — **ข้อเสีย:** ต้องใช้งบ/เวลา Colab GPU และ expert annotators เพิ่ม
- **Antigravity recommendation:** **1a + 2a + 3a** (และเปิด `Gate C-1` แยกต่างหากเมื่อ `Stage 3B`/`4` ผ่าน offline tests แล้ว)
- **Codex recommendation:** **1a + 2a/2b + 3a** (`R10`, `R15`–`R17`, `10_BLOCKERS_AND_HUMAN_DECISIONS.md:11`)
- **Whether both agents agree:** **YES — AGREE 100%**
- **Recommended final decision:** **1a + 2a (หรือ 2c หากทีมมี raw bundle) + 3a** — แยก `Gate C-1`/`C-2` ออกจากแผนโค้ด
- **Technical justification:** รักษาความซื่อสัตย์ทางวิทยาศาสตร์และป้องกันค่าใช้จ่าย GPU/API ที่ไม่ได้รับอนุมัติ
- **Impact on existing functionality:** เปลี่ยนชื่อ `sample_score` เป็น heuristic proxy และบังคับแสดง `NOT_EVALUATED` / `UNAVAILABLE` เมื่อขาดข้อมูลจริง
- **Impact on architecture:** บังคับใช้ 5 Data Provenance Tags ทั่ว API และ UI
- **Impact on database and datasets:** ห้าม insert historical latency ลง DB เสมือน newly measured; ห้ามใช้ LLM-generated labels เป็น expert truth
- **Impact on AI training and evaluation:** แยก smoke variability (`N>=3`) ออกจาก P95/statistical significance ชัดเจน
- **Impact on development time:** ไม่มีผลเพิ่มเวลางานโค้ด (หากแยก GPU run ไป `Gate C-1`)
- **Implementation risk:** `LOW`
- **Consequences of deferring the decision:** ไม่สามารถสรุปหน้า Benchmark/Showcase narrative ใน `Stage 4` และ `Stage 5` ได้ชัดเจน
- **Related Work Packages and Approval Gates:** `Stage 3B` (`Gate P-3B`), `Stage 4` (`Gate P-4`), `Stage 5` (`Gate P-5`), `Gate C-1`, `Gate C-2`

---

### UD-06 — Showcase Mode Read-Only Enforcement Mechanism & PII/Export Limits
- **Decision ID:** `UD-06`
- **Decision title:** Showcase Mode Read-Only Enforcement Mechanism & PII/Export Recipient Limits (`R18`)
- **Current system behavior:** Frontend `/datasets` (`datasets/page.tsx:314-445`) มีปุ่ม trigger training, benchmark, compare และ promote ที่ยิงตรงไป NestJS; ยังไม่มี Read-Only Showcase Mode ที่บังคับฝั่ง Backend
- **Identified problem:** การซ่อนปุ่มเฉพาะฝั่ง UI ไม่สามารถป้องกัน mutating request หรือ paid API/GPU trigger ระหว่างการสาธิตได้
- **Why a human decision is required:** ต้องเลือกรูปแบบสถาปัตยกรรมของการนำเสนอ (Live local read-only stack vs Offline static snapshot) และกำหนดขอบเขตข้อมูลที่อนุญาตให้ส่งออกต่อคณะกรรมการ
- **Available alternatives:**
  1. **Option A (Recommended — Backend Read-Only Authorization + Showcase Toggle):** เพิ่ม server-side read-only enforcement (ใช้ `VIEWER` role + optional `SHOWCASE_READONLY_MODE=true` guard ที่บล็อก non-GET และ external compute/paid API triggers ด้วย `403`) + UI Showcase view ที่ซ่อนปุ่ม mutating + ตรวจสอบด้วย network-deny test
  2. **Option B (Approved Static Snapshot View):** สร้างตัวส่งออก JSON/HTML snapshot ที่ผ่านการอนุมัติแล้วมาเปิดแสดงแบบ offline 100% โดยไม่ต่อ backend/DB ระหว่างนำเสนอ
- **Advantages and disadvantages:**
  - *Option A:* **ข้อดี:** แสดง persisted DB data จริงได้แบบ interactive (filter, inspect raw vs parsed, export report) และปลอดภัยระดับ backend — **ข้อเสีย:** ต้องเปิด local Docker stack (PostgreSQL + Backend + Frontend) ระหว่างสาธิต (แต่ไม่ต้องเปิด GPU/Colab/Paid API)
  - *Option B:* **ข้อดี:** นำเสนอได้แม้ไม่เปิด Docker เลย, zero runtime risk — **ข้อเสีย:** ไม่ interactive เท่า live read-only query และต้อง regenerate snapshot ทุกครั้งที่มีผลทดลองใหม่
- **Antigravity recommendation:** **Option A** (พร้อม Report Export MD/JSON/CSV/Print เป็น backup offline ในตัว)
- **Codex recommendation:** ยอมรับได้ทั้ง **Option A** หรือ **Option B** ตราบใดที่มี backend read-only enforcement หรือ static approved snapshot + network-deny check และไม่พึ่ง UI hide-only (`R18`, `10_BLOCKERS_AND_HUMAN_DECISIONS.md:12`)
- **Whether both agents agree:** **YES — AGREE** (ทั้งสองตัวเลือกปลอดภัย; แนะนำ Option A เพื่อความ interactive + backup report)
- **Recommended final decision:** **Option A** — Backend Read-Only Guard (`VIEWER` / `SHOWCASE_READONLY_MODE`) + Report Export + Zero-PII export policy
- **Technical justification:** บังคับ read-only จริงทั้งระดับ API และ UI พร้อมคงประสบการณ์นำเสนอแบบ interactive บน `/datasets` เดิม
- **Impact on existing functionality:** ไม่มีผลต่อ role อื่นเมื่อไม่ได้เปิด Showcase Mode
- **Impact on architecture:** เพิ่ม NestJS Guard/Middleware เล็กๆ 1 ตัว + Frontend Showcase context
- **Impact on database and datasets:** Read-only 100% ใน Showcase Mode; ห้ามส่งออกข้อมูล PII ในรายงาน
- **Impact on AI training and evaluation:** ป้องกันไม่ให้เกิดการ trigger training/benchmark โดยไม่ตั้งใจระหว่างนำเสนอ
- **Impact on development time:** Option A `~1.5 dev-days` (ภายใน `Stage 5`) vs Option B `~2 dev-days`
- **Implementation risk:** `LOW`
- **Consequences of deferring the decision:** บล็อก `Stage 5` (Showcase Mode implementation)
- **Related Work Packages and Approval Gates:** `Stage 5` (`Gate P-5`)

---

### UD-07 — Conditional Simplification, Deprecation & Optional Enhancements (`Stage 6`)
- **Decision ID:** `UD-07`
- **Decision title:** Per-Item Approval for Conditional Removals, Deprecations & Optional Scope (`R21`–`R24`, `R27`)
- **Current system behavior:** มี 3 BullMQ stub workers (`queue.service.ts:118-143`), dead `NAVIGATION_CATEGORIES` (`navigation.ts:59-317`) + mock PII state (`consent/page.tsx:66-72`), unused frontend deps (`@tanstack/react-table`, `react-hook-form`), `GET /training/models/active`, legacy `POST /synthetic/jobs`, และ optional improvements (`MlflowService` lifecycle, `/settings` page, chart library vs SVG, HF metadata/token, Merged Safetensors)
- **Identified problem:** การลบโค้ด/dependency โดยไม่ตรวจ live Redis jobs, external callers หรือ config consumers เสี่ยงเกิด regression และ optional features อาจขยาย scope โดยไม่จำเป็นต่อการสาธิต
- **Why a human decision is required:** ต้องพิจารณาความคุ้มค่ารายรายการและอนุมัติการลบ/deprecate/เพิ่ม dependency (`Gate G3`/`G4`)
- **Available alternatives:**
  1. **Option A (Recommended — Defer Non-Essential `Stage 6` Until Core Complete):** ทำเฉพาะรายการสะอาดและปลอดภัยสูงใน `Stage 5` (ลบ mock PII dead state ใน `/consent`, ปรับ wording `#29`/`#31`, ใช้ SVG charts ก่อน) และ **DEFER** `Stage 6` (3 stub queues, unused npm deps, MLflow lifecycle, `/settings`, Merged Safetensors, HF metadata, chart lib) ไว้พิจารณาแยกทีหลัง
  2. **Option B (Selective Per-Item Approval):** อนุมัติเฉพาะรายการที่เลือกในตาราง `Gate P-6` หลังผ่าน live inventory
- **Advantages and disadvantages:**
  - *Option A:* **ข้อดี:** ลดความเสี่ยง regression ต่ำสุด, โฟกัส 100% ที่ความปลอดภัย ข้อมูล Evaluation และ Showcase — **ข้อเสีย:** คง dead stubs/deps บางส่วนไว้ชั่วคราว
  - *Option B:* **ข้อดี:** โค้ดเบสสะอาดขึ้นตามรายการที่เลือก — **ข้อเสีย:** เพิ่มเวลา inventory และ regression testing `1–3 dev-days`
- **Antigravity recommendation:** **Option A** (DEFER optional items ออกจาก critical path แล้วเลือกเปิดทีละรายการภายหลังหากต้องการ)
- **Codex recommendation:** **Option A / Option B** (`04_ARCHITECTURE_AND_SCOPE_REVIEW.md:11`, `08_REVISED_IMPLEMENTATION_ROADMAP.md:14,18`: `Stage 6` เป็น optional — defer หากไม่มี user benefit ชัดเจน; ปฏิเสธ unconditional removal ทุกข้อ)
- **Whether both agents agree:** **YES — AGREE 100%**
- **Recommended final decision:** **Option A** (Defer `Stage 6` Optional ไว้ก่อนจนกว่า `Stages 3A–5` จะสมบูรณ์)
- **Technical justification:** หลีกเลี่ยง engineering complexity ที่ไม่จำเป็นต่อเป้าหมาย DataHub และ Committee Showcase
- **Impact on existing functionality:** Option A = ศูนย์ความเสี่ยง regression
- **Impact on architecture:** ไม่เปลี่ยนแปลงโครงสร้างหลัก (คง Redis/BullMQ `consent-storage-cleanup`, คง 4 export implementations, คง MLflow v2.17.0)
- **Impact on database and datasets:** Zero impact (Feature #35 ถูกย้ายเป็น `IMPROVE` แล้ว — ห้ามลบตาราง/แถว `AuthenticDatasetExport`)
- **Impact on AI training and evaluation:** ใช้ durable LoRA/GGUF package + SHA-256 เป็นขั้นต่ำ (ไม่บังคับ Merged Safetensors)
- **Impact on development time:** ประหยัดได้ `1–3+ dev-days`
- **Implementation risk:** `LOW` (Option A) / `MEDIUM` (Option B)
- **Consequences of deferring the decision:** **ไม่บล็อก critical path เลย** (`Stages 3A–5, 7–8` เดินต่อได้ทั้งหมด)
- **Related Work Packages and Approval Gates:** `Stage 6` (`Gate P-6` — Optional)

---

### UD-08 — Official Cloud Gemini Model Verification & Offline Corpus / CI Policy
- **Decision ID:** `UD-08`
- **Decision title:** Official Cloud Gemini Model IDs Verification & Offline Track B Corpus / CI Trigger Policy (`R28`, `R30`)
- **Current system behavior:** (1) `supported-models.ts:14` และ `base_models.py:17` มี `models/gemini-3.8-flash`, `3.5-flash`, `3.5-flash-lite`, `2.5-pro` ซึ่งยังไม่ผ่านการตรวจกับ official docs; (2) `test_authentic_pipeline_m3.py:321,532` และ `test_pipeline_invariants.py:108` ล้มเหลวเพราะ Track B raw files ถูก `.gitignore` และ `validation_results.json` ปัจจุบันมี Track B = 0; (3) `test_stage4_semantic_intent.py:99` อ่าน `.env` แล้วยิง OpenAI จริง; (4) `.github/workflows/ci.yml` trigger บน `[main, develop]` และไม่มี job สำหรับ `infra/colab`
- **Identified problem:** CI job `ai-service` และ `authentic-invariants` จะล้มเหลวบน clean checkout, Colab 32 failures ไม่ถูกตรวจใน CI, และ Cloud Gemini IDs อาจล้มเหลวเมื่อรันจริง
- **Why a human decision is required:** การปรับนโยบาย Track B test fixtures (ไม่สร้างข้อมูลปลอม), การเลือก workflow สาขา CI, และการตรวจ official Gemini entitlement ต้องได้รับอนุมัติจาก Tech Lead
- **Available alternatives:**
  1. **Track B / Offline Tests (Recommended):** แยก tests ที่ต้องใช้ `.gitignore`d raw corpus ด้วย pytest marker (`-m requires_raw_corpus`) และให้ CI รัน offline-isolated suite เสมอ (พร้อมแก้ `test_stage4_semantic_intent.py:99` ให้ isolate `.env` และเพิ่ม `colab-cpu` job ใน CI) — **ไม่สร้างข้อมูล Track B ปลอม**
  2. **Track B Re-ingestion Alternative:** ทีมนำเข้า raw files ของ Track B กลับเข้าเครื่อง/CI secret storage แล้วรัน `run_pipeline.py --include-auxiliary-anthropic` ใหม่ (ต้องผ่าน license review)
  3. **Gemini IDs:** คงสถานะ `UNVERIFIED` ใน catalog และตรวจ official Google GenAI docs ก่อนเปิดใช้ cloud training (ห้ามแก้ ID จากความจำ)
  4. **CI Trigger:** คง `pull_request: branches: [main, develop]` หากเปิด PR ตรงเข้า `develop`/`main` หรือเพิ่ม `refactor/datahub-experimentation-rebaseline` เฉพาะหากใช้เป็น integration branch สำหรับ sub-PRs
- **Advantages and disadvantages:**
  - *Recommended (Marker + Isolate + Colab CI + Verify Gemini via Docs):* **ข้อดี:** ทำให้ CI เขียว 100% แบบ offline ซื่อสัตย์ ไม่เมกข้อมูล, จับ Colab regression ได้อัตโนมัติ — **ข้อเสีย:** Track B raw integration tests จะรันเฉพาะในเครื่องที่มีไฟล์จริง
  - *Alternative (Re-ingest Track B):* **ข้อดี:** รัน `test_pipeline_invariants.py:108` โดยไม่แก้ assertion — **ข้อเสีย:** ขัดกับ `.gitignore` ของ raw corpus และเพิ่มภาระ license/storage ใน CI
- **Antigravity recommendation:** แยก Track B raw tests ด้วย marker (ไม่เมกข้อมูล) + isolate `.env` + เพิ่ม `colab-cpu` job + ตรวจ Gemini IDs จาก official docs
- **Codex recommendation:** ตรงกัน (`R28`, `R30`: isolate network ก่อน rerun, ไม่แก้ Gemini IDs จากความจำ, ไม่ต้องเพิ่ม source branch trigger โดยไม่จำเป็น)
- **Whether both agents agree:** **YES — AGREE 100%**
- **Recommended final decision:** ใช้ pytest marker สำหรับ local raw-corpus tests + isolate `.env` + เพิ่ม `colab-cpu` job ใน CI + ตรวจ Gemini IDs จาก official docs (ไม่เพิ่ม branch trigger จนกว่าจะใช้ integration-branch sub-PRs)
- **Technical justification:** รักษาความบริสุทธิ์ของข้อมูล Track B และสร้าง offline CI gate ที่เชื่อถือได้จริง
- **Impact on existing functionality:** ไม่มีผลต่อ production/runtime code
- **Impact on architecture:** ไม่มี
- **Impact on database and datasets:** คง `data/authentic/` manifests & Track A 44,296 records ไม่เปลี่ยนแปลง
- **Impact on AI training and evaluation:** ป้องกัน Colab regression ซ้ำและป้องกันการรัน Cloud Gemini ด้วย model ID ที่ยังไม่ยืนยัน
- **Impact on development time:** `~0.5–1 dev-day` (ภายใน `Stage 3B`)
- **Implementation risk:** `LOW`
- **Consequences of deferring the decision:** CI จะยังคงแดงและไม่สามารถใช้เป็น automated quality gate สำหรับ `Stage 3B–8` ได้
- **Related Work Packages and Approval Gates:** `Stage 3B` (`Gate P-3B`)

---

### UD-09 — Reverse Independence Verification for InterviewX Main Project (AC-16)
- **Decision ID:** `UD-09`
- **Decision title:** Reverse Independence Verification for InterviewX Main Project (`R32` / AC-16)
- **Current system behavior:** การตรวจซอร์สโค้ดและ `docker-compose.yml` ของ DataHub ยืนยันได้ว่า **DataHub ไม่พึ่ง InterviewX Core** (AC-15) แต่ repository ของแอปพลิเคชันหลัก InterviewX อยู่นอก workspace นี้
- **Identified problem:** ไม่สามารถลงนามรับรอง Acceptance Criterion `AC-16` ("InterviewX remains independently operable") ได้จากการตรวจโค้ด DataHub เพียงอย่างเดียว
- **Why a human decision is required:** ต้องให้ **InterviewX Main Project Owner** ตรวจสอบในฝั่ง InterviewX repository และยืนยันเป็นลายลักษณ์อักษรว่าไม่มี runtime dependency, shared DB หรือ mandatory model polling กับ DataHub
- **Available alternatives:**
  1. **Option A (Recommended):** InterviewX Main Project Owner ส่งเอกสาร/ข้อความยืนยันการแยกอิสระฝั่ง InterviewX แนบไว้ก่อนปิด `Stage 8` (AC-16)
  2. **Option B:** บันทึก AC-16 เป็น `OUT_OF_REPO_UNVERIFIED` ใน Final Report (ไม่แนะนำสำหรับการนำเสนอกรรมการ)
- **Advantages and disadvantages:**
  - *Option A:* **ข้อดี:** ปิด AC-16 อย่างสมบูรณ์และโปร่งใสต่อคณะกรรมการ — **ข้อเสีย:** ต้องประสานเจ้าของ repo InterviewX
  - *Option B:* **ข้อดี:** ไม่ต้องรออีก repo — **ข้อเสีย:** ทิ้งช่องโหว่ใน Acceptance Criteria ตอนนำเสนอ
- **Antigravity recommendation:** **Option A**
- **Codex recommendation:** **Option A** (`R32` & `04_ARCHITECTURE_AND_SCOPE_REVIEW.md:7`)
- **Whether both agents agree:** **YES — AGREE 100%**
- **Recommended final decision:** **Option A** — มอบหมาย InterviewX Main Project Owner ยืนยัน AC-16 ก่อนปิด `Gate P-8`
- **Technical justification:** รักษาความซื่อสัตย์ของหลักฐานการตรวจรับ (ไม่รับรองสิ่งที่อยู่นอก repository)
- **Impact on existing functionality / architecture / DB / AI:** ไม่มีผลต่อโค้ด DataHub (เป็น governance attestation)
- **Impact on development time:** `0 dev-days` ใน DataHub (งานประสานงาน owner)
- **Implementation risk:** `LOW`
- **Consequences of deferring the decision:** **ไม่บล็อก `Stages 3A–7`** แต่จะบล็อกการปิด `AC-16` ใน `Stage 8`
- **Related Work Packages and Approval Gates:** `Stage 8` (`Gate P-8`)

---

## 3. สรุป Approval Gates ครบทั้ง 13 Gates (`Gate P-0`, `Gate P-3A`–`P-8`, `Gate C-1`–`C-4`)

### 3.1 Work Package Gates (`Gate P-0` และ `Gate P-3A`–`P-8`)

| Gate ID | Related WP | Purpose | Scope of Authorized Changes | Assigned / Reviewer | Prerequisites | Expected Deliverables | Affected Modules | DB Impact & Preservation | Required Tests & Acceptance Criteria | Rollback Strategy | Approval Timing |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Gate P-0** | Pre-Implementation Gate | ยืนยัน Git baseline และเก็บ live DB/S3/Redis baseline ก่อนแก้โค้ด | สร้างสาขา `refactor/datahub-experimentation-rebaseline` (จาก `74bd87a`), ตรวจ `DH-001-worktree`, รัน read-only inventory | **Human Lead + Codex** / Antigravity | `UD-02` | Branch พร้อม, Worktree status confirmed, Read-Only Live Inventory report (counts/bytes/triggers/queues) | Git, PostgreSQL (read-only), SeaweedFS (read-only), Redis (read-only) | **None (Read-Only)**; ห้ามลบ `DH-001-worktree` | ยืนยัน applied migrations, row counts, artifact bytes & queue state | N/A (read-only) | **Before Implementation — Approve Immediately** |
| **Gate P-3A** | Stage 3A: Security Containment | ปิดช่องโหว่ความปลอดภัย & PDPA ระดับ `CRITICAL`/`HIGH` (`R02`–`R07`, `R31`) | ลบ hardcoded ngrok token, แยก `GPU_TRAINING_WORKER_TOKEN`, แก้ `JwtAuthGuard` fail-closed, แก้ `llm_extractor` PII, ขยาย `revokeConsent` purge & remove `take: 25`, ปิด `/v1/evaluate` path traversal, เพิ่ม Multer bounds, แก้ compose secrets/healthcheck, Gemini header auth | **Codex** (Human rotates secret) / **Antigravity** | `UD-01`, `Gate P-0` (**ไม่รอ UD-03/UD-04**) | Hardened auth/consent/upload/extractor/Colab code + offline security regression tests | `apps/backend/src/{auth,consent,documents,training}`, `services/ai-service/src/services/{llm_extractor,llm_service,rag_grounding_service,training_runner}`, `infra/colab/gpu_training_worker.py`, `docker-compose.yml` | **None**; ห้ามลบ `AuditLog`/`ConsentHistory`; preserve all datasets | Offline security/auth/privacy/upload/path tests ผ่าน 100%; 0 live network calls; 0 secret leaks | `git revert`; **ห้าม rollback ที่คืน exposed secret** | **Before Implementation — Approve Immediately** |
| **Gate P-3B** | Stage 3B: Offline Baseline, Dataset & Training Contracts | ซ่อม baseline test failures, Colab worker sync, dataset splits & artifact integrity (`R08`–`R14`, `R28`, `R30`) | Isolate `.env`/network ใน tests, Track B marker policy, แก้ `interview_datasets.py:173`, ซิงก์ Colab SHA-256 & 32 CPU tests, per-family native EOT/EOS + `attention_mask`, ต่อ frozen train/val splits & แก้ `_ProgressCallback` `eval_loss`, บันทึก `effective_config`/revision, durable artifact package + SHA-256 + Gate 2/4 & `piiScanPassed` bypass fix, เพิ่ม `colab-cpu` ใน CI | **Codex** / **Antigravity** | `Gate P-3A` verified + `UD-08` | Green offline Backend/AI/Authentic/Colab CPU tests + synced Colab notebook + durable artifact contract + updated CI | `apps/backend/src/{training,export}`, `services/ai-service/src/{routers/interview_datasets,services/training_runner}`, `infra/colab/*`, `.github/workflows/ci.yml` | **None**; preserve existing datasets, Track A 44,296 manifest, `TrainingJob`/`ModelVersion` history | Backend + AI + Authentic + Colab CPU suites ผ่าน 100% แบบ offline; แยก model evidence levels ชัดเจน | Per-commit `git revert`; preserve historical records/artifacts | **Before Implementation — Approve After `3A` Verified** |
| **Gate P-3C** | Stage 3C: Minimal Experiment Metadata & Single Job Profile | เพิ่ม Single Job Experiment Profile และ experiment metadata ที่ทำซ้ำได้ (`R25`, `R26`, `R29`) | **Option A (Recommended):** JSON-first versioned metadata + Configurable Experiment Profile snapshot; **หรือ Option B:** Scoped additive migration หลัง lock/restore rehearsal | **Codex** / **Antigravity** | `UD-03` + `UD-04` + `Gate P-0` inventory | Experiment Profile config/API + per-run snapshot + reproducibility metadata persistence (+ isolated DB/restore rehearsal หากเลือก Option B) | `apps/backend/src/{authentic/domain-scope.config,training}` (+ `prisma/` เฉพาะหากเลือก Option B) | **Option A: Zero schema change**; Option B: Additive only + preserve 68 models / 18 triggers / Universal 14 industries | Legacy null-field contract tests + profile tests (+ isolated PostgreSQL migration/immutability/restore tests หากเลือก Option B) | App rollback **คง additive data/tables ไว้** + forward-fix (**ห้าม `DROP TABLE` เป็น default**) | **Before Implementation — Approve After `UD-03` & `UD-04` Decided** |
| **Gate P-4** | Stage 4: Evaluation & Fair Benchmark Persistence | ยกระดับการประเมินแบบแยกภารกิจและ Fair Benchmark ที่ทำซ้ำได้ (`R15`–`R17`, `R23`) | เปลี่ยนชื่อ `sample_score` เป็น proxy, NestJS eval proxy, แทนที่ 7 silent `catch {}` ด้วย `corpusWarnings[]` + optional `ollama`, fail-closed expert metrics (`RMSE`/`Spearman`/`QWK`), Fair Benchmark Spec (smoke vs P95, provenance tags), ปรับ `#35` `AuthenticDatasetExport` status/workflow | **Codex** / **Antigravity** | `Gate P-3B` + `Gate P-3C` + `UD-05` | Evaluation proxy & metrics engine + Fair Benchmark persistence + `#35` workflow fix + deterministic tests | `apps/backend/src/{training,authentic}`, `services/ai-service/src/{routers,services}/{interview_evaluation,rag_grounding,training_runner,interview_dataset_validator}` | **None** (ใช้โครงสร้างจาก `3C`); ห้ามลบแถว `AuthenticDatasetExport` หรือ historical benchmarks | Deterministic metric tests, fail-closed `NOT_EVALUATED`, provenance badges, `corpusWarnings[]`; **0 paid API/GPU runs** | Per-commit `git revert`; preserve all persisted benchmark/audit records | **Before Implementation — Approve After `3B` & `3C` Contracts Frozen** |
| **Gate P-5** | Stage 5: Showcase & Frontend Refinement | ปรับปรุง Showcase UI บนหน้าจอเดิมพร้อม Read-Only Enforcement (`R18`–`R20`, `R22`) | Backend Read-Only Auth หรือ Approved Static Snapshot, reuse `/datasets` (incremental + characterization tests), ลบ fake fallbacks (`sha256-verified`, `0.98`, `candidate_resume.pdf`, Save Draft, mock PII), แก้ 401 raw link & `"Deferred MVP"`, Side-by-Side Compare, SVG charts, Report Export (MD/JSON/CSV/Print), Frontend tests | **Antigravity** (Backend read-only guard โดย Codex) / **Codex** | `Gate P-3A` + `Gate P-4` + `UD-06` | Modular Showcase & Experimentation UI + Report Exporter + expanded Frontend test suite + browser walkthrough | `apps/frontend/src/**` (+ read-only guard ใน `apps/backend/src/auth/`) | **None**; read-only ใน Showcase Mode | `typecheck`, `lint`, `bun test src/`, `next build` ผ่าน; network-deny test ยืนยัน 0 mutating/paid/GPU calls; browser walkthrough | Revert UI commits แยกได้อิสระโดยไม่กระทบ Backend/DB | **Before Implementation — Approve After `3A` & `4` Contracts Ready** |
| **Gate P-6** | Stage 6: Optional Simplification *(Per-Item)* | ลด dead code/stubs หรือเพิ่ม optional features เฉพาะรายการที่ทีมเลือก (`R21`–`R24`, `R27`) | เลือกอนุมัติรายรายการ: `#29`/`#30`/`#31` wording/deprecation, `#32` 3 stub queues, `#33` dead nav, `#34` unused deps, optional `MlflowService` lifecycle / `/settings` / chart lib / HF metadata / Merged Safetensors | **Codex** (Backend/Infra) + **Antigravity** (Frontend) / Cross-Review | Live Redis/caller inventory + `UD-07` per-item sign-off | เฉพาะรายการที่อนุมัติ + regression verification | `queue/`, `export/mlflow`, `frontend/package.json`, `navigation.ts` (ตามที่เลือก) | **None**; ห้ามลบ queue data/schema/history ที่ไม่ได้รับอนุมัติ | Legacy contracts + build + full offline regression ผ่าน | Revert แยกตามรายการ; **แนะนำ DEFER จนจบ Showcase** | **Before Implementation — Optional / Defer** |
| **Gate P-7** | Stage 7: Documentation & Runbook Rebaseline | ปรับเอกสารหลักให้ตรงความจริงและลบ production serving framing | อัปเดต `README.md`, `SYSTEM.md`, `USER_MANUAL.md`, `docs/README.md`, `context/00–11`, แก้ 77+ broken paths, ทำ Showcase Runbook | **Antigravity** / **Codex** | `Gate P-5` verified | เอกสารระบบที่ตรงความจริง + 0 broken local links + Committee Showcase Runbook | Root docs, `context/**`, `docs/README.md` | **None**; **`docs-interviex/` ห้ามแตะต้อง 100%** | Link audit + technical accuracy cross-review โดย Codex | Revert doc commit แยกอิสระ | **Before Implementation — Approve After `Stage 5`** |
| **Gate P-8** | Stage 8: Final Verification & Merge Gate | ตรวจรับครบ AC-01..AC-20 และขออนุมัติ merge เข้าสาขาเป้าหมาย | รัน full isolated verification, เทียบ post-change DB counts + S3 bytes กับ `Gate P-0`, ตรวจ AC-15 + แนบหลักฐาน AC-16 (`UD-09`), Final Report | **Codex + Antigravity** / **Human Lead** | ทุก approved packages ผ่าน cross-review + `UD-09` | Final Implementation Report + pre/post DB & S3 parity evidence + AC-01..AC-20 sign-off | All verified modules (no new feature code) | **Read-Only Parity Check** (counts & bytes match) | Full offline CI suites green + data preservation + independence verified | หยุดก่อน merge หากพบ blocking finding | **After Verification — Required Before Git Merge/Release** |

### 3.2 Separate Compute, Paid API & Governance Gates (`Gate C-1`–`C-4` — Never Bundled)

| Gate ID | Purpose & Scope | Assigned / Reviewer | Prerequisites | DB / Data Preservation | Required Verification & Rollback | Approval Timing |
|---|---|---|---|---|---|---|
| **Gate C-1** | อนุญาต Controlled Google Colab GPU Smoke Test / `REAL_TRAINING` (ระบุ model, pinned revision SHA, dataset version, GPU budget) | **Human Lead + Codex** / Antigravity | `Gate P-3A` + `Gate P-3B` ผ่าน 100% | ใช้เฉพาะ frozen train/val split ที่ผ่าน Zero-PII gate; ไม่ทับ checkpoint เดิม | ตรวจ effective config, peak VRAM, finite loss, artifact SHA-256; Rollback = ปิด Colab session & archive run | **Before GPU Execution — Separate Request Only** |
| **Gate C-2** | อนุญาต Live Paid Cloud LLM API Execution (OpenAI / Verified Gemini) ภายใต้ budget cap ที่กำหนด | **Human Lead + Codex** / Antigravity | `Gate P-3A` (PII scrubbing + header auth) + `R28` official Gemini doc check | บังคับ Zero-PII pre-flight; บันทึก cost/token usage | ตรวจ response schema, provenance tag `MEASURED`; Rollback = disable cloud key | **Before Paid API Call — Separate Request Only** |
| **Gate C-3** | อนุญาต External Publishing ของ datasets หรือ model artifacts (เช่น Private Hugging Face Repo) | **Human Lead** / Both Agents | License compatibility check + SHA-256 verification + Zero-PII audit | ห้ามเผยแพร่ Track B / Real PII / unlicensed data | ตรวจ license & checksum ก่อนอัปโหลด; Rollback = revoke/delete external repo | **Before External Upload — Separate Request Only** |
| **Gate C-4** | อนุญาตสร้าง root `AGENTS.md` และ Minimal 3–4 Collaboration Files (Task Board, Decision Log, Handoff/Review Log) | **Antigravity + Codex** / Human Lead | `Gate P-0` | Docs only — Zero code/DB impact | ยืนยันความกระชับ 3–4 ไฟล์ไม่สร้าง doc system ซ้ำซ้อน; Rollback = `git revert` | **Before Creating Agent Governance Files — Optional** |

---

## 4. สรุปการเปลี่ยนแปลงฟีเจอร์ครบทั้ง 48 รายการ (Feature Change Summary)

> **ไฮไลต์รายการที่อาจถูกปิดใช้งานหรือลบออก (Potentially Disabled / Removed — ทุกข้อต้องผ่าน Inventory + Human Approval):**
> - **DEPRECATE (2 — คง API ไว้ชั่วคราว):** `#29` `GET /api/v1/training/models/active` (deprecate production-serving framing), `#30` Legacy `POST /api/v1/synthetic/jobs` (conditional pending parity/client inventory)
> - **REMOVE CANDIDATE (3 — Strictly Conditional, Zero Unconditional Removal):** `#32` 3 No-Op BullMQ stub queues (`document-processing`, `synthetic-generation`, `dataset-export`; คง `consent-storage-cleanup` และ Redis), `#33` Dead `NAVIGATION_CATEGORIES` (259L) & unused mock PII state (`/consent:66-72`), `#34` Unused frontend deps (`@tanstack/react-table`, `react-hook-form`)
> - **หมายเหตุ:** Feature `#35` (`AuthenticDatasetExport` `QUEUED`) **ไม่ลบ** — ปรับเป็น **`IMPROVE`** ตาม Codex `R23` เพื่อรักษา audit-bearing records & FKs

| Group | # | Existing Feature | Current Behavior | Proposed Behavior | Final Classification | Reason for Change | Assigned Agent | Risk Level | Required Gate |
|---|---|---|---|---|---|---|---|---|---|
| **KEEP (10)** | 1 | Taxonomy & Multi-Domain Ontology | 15 อุตสาหกรรม 80+ ตำแหน่ง พร้อม `?activeDomainOnly=true` | คงคลังอาชีพเดิมครบ 100% ใช้ `tech` เป็นค่าเริ่มต้น | `KEEP` | รองรับ Single Job และอนาคตโดยไม่ลบ taxonomy เดิม | Antigravity (minor UI) | Low | `P-5` |
| | 2 | Authentic Ingestion & Provenance (M1–M3) | Zero-AI extraction + SHA-256 + quarantine | คงเดิม (เสริม XML/ZIP bounds ใน `3A`) | `KEEP` | แกนหลักด้าน dataset quality & provenance | Codex | Low | `P-3A` |
| | 3 | Authentic Track A/B & License Governance | แยก Track A Commercial vs Track B Research | คงเดิม 100% | `KEEP` | Non-negotiable data & license isolation | Codex | Low | None (Preserve) |
| | 4 | Authentic Version Freezing (M4) | 10-point check + SHA-256 manifests + DB triggers | คงเดิม 100% | `KEEP` | รับรอง dataset reproducibility | Codex | Low | None (Preserve) |
| | 5 | Quality Stages 2–5 Algorithms | Language, Similarity, Semantic Intent, 8D Diversity | คงอัลกอริทึมเดิม (isolate `.env` ใน test) | `KEEP` | อัลกอริทึมคุณภาพภาษาไทย/อังกฤษที่เสถียร | Codex | Low | `P-3B` |
| | 6 | Quality Stages 6–7 Assessment & Readiness | 9-dim assessment + 4-target readiness + append-only log | คงเดิม (ปรับ label 9/12/17 มิติใน UI) | `KEEP` | ระบบประเมินความพร้อม dataset ที่มี trigger คุ้มครอง | Antigravity (label) | Low | `P-5` |
| | 7 | Interview Datasets (`DS01–DS06`) & SoD | DS01–DS06 lifecycle + published triggers + SoD | คงเดิม + แก้ `interview_datasets.py:173` TypeError | `KEEP` | ชุดข้อมูลหลักสำหรับ Single Job | Codex | Low | `P-3B` |
| | 8 | Multi-Dimensional Frameworks & 5 AI Exports | 17 dims, 9 frameworks, CSV review, 5 AI export profiles | คงเดิม 100% | `KEEP` | แยกชุดข้อมูลตามภารกิจ AI อย่างถูกต้อง | Codex | Low | None (Preserve) |
| | 9 | Universal Document Parser & OCR | PDF/DOCX/XLSX/PPTX/Image + Tesseract TH/EN | คงเดิม 100% | `KEEP` | เสถียร มี unicode PDF tests ผ่าน | Codex | Low | None (Preserve) |
| | 25 | 4 Dataset Export Pipelines (Implementations) | 4 export services แยกตาม schema/license | **KEEP** backend implementations ทั้ง 4 ชุด; ปรับเฉพาะ UI cross-links | `KEEP` | Codex `R24`: แต่ละ export มี schema/license semantics ต่างกัน | Antigravity (UI) | Low | `P-5` |
| **IMPROVE (18)** | 10 | Overview Dashboard (`/`) | Live KPI บางส่วน + ป้าย `"Deferred MVP"` + ค่า hardcode | KPI จาก DB จริง + ลบป้าย/ค่า hardcode | `IMPROVE` | สะท้อนผลทดลองจริงสำหรับ Showcase (`R19`) | Antigravity | Low | `P-5` |
| | 11 | Auth, JWT Guard & 6-Role RBAC | `JwtAuthGuard` fail-open (`L63-91`); shared `ADMIN` key; RBAC UI/BE ไม่ตรง | Fail-closed `JwtAuthGuard`, scoped internal key, ซิงก์ RBAC | `IMPROVE` | ปิดช่องโหว่ `R03`, `R04` | Codex + Antigravity | Medium | `P-3A`, `P-5` |
| | 12 | PDPA Consent, PII Vault & Purge | `revokeConsent` ไม่ล้างตารางลูกครบ + ตรวจ export แค่ `take: 25` | Purge ครบทุกตารางลูก + ตรวจ historical exports ทั้งหมด (คง audit logs) | `IMPROVE` | ปิดช่องโหว่ PDPA (`R06`) | Codex | Medium | `P-3A` |
| | 13 | Document Ingestion, Upload & Review Studio | Multer ไร้ limit; `llm_extractor` `scrub_pii=False`; 401 raw link; fake `0.98`/Save Draft | เพิ่ม Multer bounds + EICAR note, แก้ PII policy, แก้ 401 & fake fallbacks | `IMPROVE` | ปิดช่องโหว่ `R05`, `R31` และ UX bugs | Codex + Antigravity | Medium | `P-3A`, `P-5` |
| | 14 | Synthetic Dataset Studio | Default `tech` แต่ยังมี Healthcare placeholders | ผูก Single Job Profile ที่อนุมัติ + ลบ Healthcare placeholders | `IMPROVE` | สอดคล้อง Single Job (`R29`) | Antigravity + Codex | Low | `P-3C`, `P-5` |
| | 15 | Universal Export & Grouped Splits | UI ล็อก `isSyntheticOnly=true`, split > 100%; training ส่งไฟล์รวม | ปลดล็อก toggle + validate `<=1.0`; ต่อ frozen train/val splits เข้า training | `IMPROVE` | กัน leakage และได้ `eval_loss` (`R13`) | Codex + Antigravity | Low | `P-3B`, `P-5` |
| | 16 | Multi-Model Training & Registry | Allowlist 5 GPU + 7 Cloud (`UNVERIFIED` Gemini); ขาด effective config/revision | แยก 5 evidence levels (`R10`), ติดป้าย Gemini `UNVERIFIED` (`R28`), เก็บ effective config/revision (`R11`) | `IMPROVE` | Reproducibility และความซื่อสัตย์ | Codex | Medium | `P-3B`, `P-3C` |
| | 17 | Colab GPU QLoRA Worker | Hardcoded ngrok token, SHA mismatch, 32 tests fail, `/v1/evaluate` traversal, `eval_loss` dropped | ลบ token (`3A`), path containment (`3A`), SHA sync & 32 tests (`3B`), per-family EOT/EOS (`R12`), `eval_loss` callback (`R13`) | `IMPROVE` | แก้ปัญหาวิกฤต `R02`, `R07`, `R08`, `R12`, `R13` | Codex | High | `P-3A`, `P-3B` |
| | 18 | RAG & Rubric Grounding Playground | 7 silent `catch {}`, ไม่ scrub PII, tag breakout, ไม่มี `ollama` | `corpusWarnings[]`, pre-flight PII, escape tags, optional `ollama` | `IMPROVE` | ขจัด silent failure & รองรับ zero-cost demo | Codex | Low | `P-3A`, `P-4` |
| | 19 | Model Compare & Live Benchmarking | `sample_score` heuristic, `N<=10`, ไม่มี warm-up/seed/TTFT/tokens-per-sec | เปลี่ยนชื่อ proxy (`R15`), Fair Benchmark Spec แยก smoke vs P95 + streaming TTFT (`R16`) | `IMPROVE` | ความเที่ยงตรงทางวิทยาศาสตร์ | Codex | Medium | `P-4` |
| | 20 | Structured Answer Eval & Ollama Service | ไม่มี NestJS proxy, ไม่มี PII/injection guard, circuit breaker reset | เพิ่ม NestJS proxy, PII/injection guard, fix circuit breaker, fail-closed expert metrics | `IMPROVE` | เปิดใช้งานใน Evaluation Lab อย่างปลอดภัย | Codex | Low | `P-3A`, `P-4` |
| | 21 | Self-Hosted MLflow v2.17.0 Client *(Optional)* | Deploy `v2.17.0` แล้วแต่ runs ค้าง `RUNNING` ใน `exp 0` | `RETAIN` server; ปรับ client lifecycle (`FINISHED`) & timeout แบบ optional | `IMPROVE` *(Optional)* | Codex `R27`: ไม่บังคับ 4 experiments บน critical path | Codex | Low | `P-6` |
| | 22 | Analytics & Diversity Dashboard | โหลดทั้งตารางเข้า RAM, ไม่มี loading/error/charts, `AUDITOR` ถูกบล็อก | SQL aggregation, loading/error states, SVG charts, เปิด `AUDITOR` | `IMPROVE` | ประสิทธิภาพและความโปร่งใสของ Dashboard | Codex + Antigravity | Low | `P-5` |
| | 23 | CI/CD & Automated Test Suites | `ai-service` & `authentic-invariants` fail; ขาด `colab-cpu`; `.env` leak | Isolate `.env`/network, Track B marker policy, เพิ่ม `colab-cpu` job, ขยาย frontend tests | `IMPROVE` | สร้าง offline CI gate ที่เชื่อถือได้ (`R30`) | Codex + Antigravity | Low | `P-3B`, `P-5` |
| | 24 | Model Registry & 8-Point Gate | Manual `piiScanPassed` bypass; Gate 2 fail สำหรับ Colab; Gate 4 global consent bug | ปิด bypass, แก้ Gate 2/4, ปรับ wording เป็น Artifact Registry (คง enum/API) | `IMPROVE` | Codex `03`: Integrity fix + wording simplification | Codex + Antigravity | Medium | `P-3B`, `P-5` |
| | 27 | Option A LLM Clients & Auth/PII Helpers | ก๊อปปี้ auth/PII หลายไฟล์, PII policy ไม่เท่ากัน | แก้ความปลอดภัย/PII ก่อน; ห้ามรวม privilege ต่างระดับเป็น key เดียว | `IMPROVE` | Codex `03`: Security first, refactor after contracts | Codex | Low | `P-3A`, `P-4` |
| | 28 | Docker Compose Infra & Queue Posture | Secret defaults ยาว >32 chars, SeaweedFS healthcheck `exit 0`, Redis ไร้รหัส | บังคับ secrets, แก้ healthcheck จริง, เพิ่ม Redis auth, bind MLflow localhost (คง Redis) | `IMPROVE` | Codex `03`: Hardening infra เดิม | Codex | Low | `P-3A` |
| | 35 | `AuthenticDatasetExport` `QUEUED` Workflow | สร้างแถว `PERMITTED` สถานะ `QUEUED` ที่มี FK + AuditLog แต่ไม่มีตัวปิดงาน | คงตารางและแถวประวัติทั้งหมด 100%; ปรับปรุง status/workflow ให้ซื่อสัตย์ | `IMPROVE` | Codex `R23`: ห้ามลบ audit-bearing table/rows | Codex | Low | `P-4` |
| **SIMPLIFY (2)** | 26 | Monolithic `/datasets` (1,796L) & Nav | ไฟล์เดียว 1,796 บรรทัด + role definitions ซ้ำ 3 ที่ | แตกคอมโพเนนต์แบบ incremental หลังมี characterization tests โดยคง URL/API | `SIMPLIFY` | เพิ่ม maintainability โดยไม่เกิด UI regression (`R19`) | Antigravity | Medium | `P-5` |
| | 31 | Core Bundle Rollback Wording | ตั้งสถานะ `DEPRECATED` แต่ใช้คำว่า production rollback | คงฟังก์ชัน archive/deprecate & specs ไว้ เปลี่ยนเฉพาะคำว่า `"rollback"` | `SIMPLIFY` | Codex `R24`: ฟังก์ชัน archive มีประโยชน์ | Codex + Antigravity | Low | `P-6` |
| **DEPRECATE (2)** | 29 | `GET /api/v1/training/models/active` | ระบุว่าเป็น InterviewX Core production serving | **KEEP API**; deprecate เฉพาะ production-serving framing (รอตรวจ external callers) | `DEPRECATE` *(Wording)* | Codex `R24`: ขัด Target Scope แต่ห้ามตัด API โดยไม่ตรวจ caller | Codex | Low | `P-6` |
| | 30 | Legacy `POST /api/v1/synthetic/jobs` | Generator รุ่นเก่าก่อน 10-type universal | Conditional deprecation หลังตรวจ parity & client inventory (คง `SyntheticJob` history) | `DEPRECATE` *(Conditional)* | Codex `R24`: ต้องตรวจ parity ก่อน | Codex | Low | `P-6` |
| **REMOVE CANDIDATE (3)** | 32 | 3 No-Op BullMQ Stub Queues | `document-processing`, `synthetic-generation`, `dataset-export` ทำแค่ log | เสนอลบหลัง inventory live Redis jobs/repeatables/API/specs (**คง `consent-storage-cleanup` & Redis**) | `REMOVE CANDIDATE` *(Conditional)* | Codex `R21`: หลีกเลี่ยงการลบงานที่อาจค้างใน Redis | Codex | Low | `P-6` |
| | 33 | Dead `NAVIGATION_CATEGORIES` & Mock PII State | 259 บรรทัดไม่ถูก import + mock PII state ใน `/consent:66-72` | ลบเฉพาะ unused symbols หลังตรวจ imports/tests (**ห้ามแตะ `vaultData`/consent**) | `REMOVE CANDIDATE` *(Symbol-Only)* | Codex `R22`: ตัด dead code & mock PII literal | Antigravity | Low | `P-5`/`P-6` |
| | 34 | Unused Frontend npm Deps | `@tanstack/react-table`, `react-hook-form` (0 imports) | ลบหลังตรวจ tool/config consumers + human approval + build gate | `REMOVE CANDIDATE` *(Conditional)* | Codex `03`: ลด dependency bloat แบบปลอดภัย | Antigravity | Low | `P-6` |
| **ADD CANDIDATE (7)** | 36 | Configurable Single Job Experiment Profile | Hardcoded `domain-scope.config.ts` | Profile ที่ตั้งค่าได้ + per-run snapshot (JSON-first) โดยคง Universal taxonomy | `ADD CANDIDATE` *(Core)* | รองรับ Single Job ตาม `UD-03` (`R29`) | Codex + Antigravity | Low | `P-3C` |
| | 37 | Minimal Persisted Benchmark Ledger + Provenance | เขียนทับ `evaluationMetrics` เดิม ไม่มี provenance tag | Append-only benchmark history (JSON-first หรือ scoped table) + 5 provenance tags | `ADD CANDIDATE` *(Core)* | หัวใจของ Reproducibility (`R16`, `R25`) | Codex | Medium | `P-3C`, `P-4` |
| | 38 | Read-Only Academic Showcase Mode | ยังไม่มีโหมดนำเสนอแบบ read-only ระดับระบบ | Reuse `/datasets` + Backend Read-Only Auth หรือ Approved Static Snapshot + network-deny check | `ADD CANDIDATE` *(Core)* | Codex `R18`: ป้องกัน mutating/paid calls ระหว่างนำเสนอ | Antigravity + Codex | Low | `P-5` |
| | 39 | Experiment Report Generator (MD/JSON/CSV/Print) | มีเฉพาะ Dataset Card MD | สร้างรายงานทดลองครบ 12 หัวข้อพร้อม provenance & limitations | `ADD CANDIDATE` *(Core)* | ใช้ประกอบงานวิจัยและการนำเสนอกรรมการ | Antigravity + Codex | Low | `P-5` |
| | 40 | Durable Model Artifact Package + SHA-256 | Colab เซฟเฉพาะ local disk ไม่ผ่าน Gate 2 | ขั้นต่ำ: durable LoRA/GGUF package + SHA-256; **Merged Safetensors = OPTIONAL/DEFER** | `ADD CANDIDATE` *(Core Min)* | Codex `R14`: Manual transfer + checksum | Codex | Medium | `P-3B` *(Merged: `P-6`)* |
| | 41 | Dedicated `GPU_TRAINING_WORKER_TOKEN` + Optional HF | ใช้ `INTERNAL_SERVICE_KEY` ร่วมกัน; ไม่มี HF revision/token | **P0 (`3A`):** แยก `GPU_TRAINING_WORKER_TOKEN`; **Optional (`P-6`):** HF metadata/token | `ADD CANDIDATE` *(P0 + Opt)* | ปิดช่องโหว่ `R03` + optional HF support | Codex | Low | `P-3A` *(HF: `P-6`)* |
| | 42 | Dedicated Frontend `/settings` Page | ไม่มีหน้าดู status/defaults แยก | **DEFER / OPTIONAL** — แสดง masked status ในหน้าเดิมก่อนจนกว่าจะอนุมัติ | `ADD CANDIDATE` *(Optional)* | Codex `04`: ไม่ใช่ critical path | Antigravity | Low | `P-6` |
| **OUT OF SCOPE (6)** | 43–48 | Auto Prod Deploy, Canary/Blue-Green, Auto Retraining, Shared DB Sync, Prod Session Ingestion, LangChain/LangGraph/LangSmith/K8s/Rust | ไม่มีในโค้ด (Option A enforced) | คงอยู่นอกขอบเขต DataHub 100% | `OUT OF SCOPE` | ขัดต่อ System Independence & Minimal Complexity | None | None | N/A |

---

## 5. สถาปัตยกรรมก่อนและหลังการปรับปรุง (Architecture Before and After)

- **Current Architecture:** Next.js 14 (10 routes, 1,796L `/datasets` monolith) → NestJS 10 (14 modules, fail-open `JwtAuthGuard`, shared `ADMIN` internal key, 1 active + 3 stub queues, 7 silent `catch {}`) → FastAPI (9 routers, Option A zero LangChain, `interview_datasets.py:173` bug, inconsistent PII scrubbing) → PostgreSQL 16 (68 models, 14 migrations) + SeaweedFS S3 (broken healthcheck) + Redis + MLflow v2.17.0 (unclosed runs) + Colab Worker (hardcoded ngrok token, SHA mismatch, local-only checkpoints, `/v1/evaluate` path traversal)
- **Proposed Target Architecture:** สถาปัตยกรรม 3-Tier Decoupled เดิมทั้งหมด แต่เสริม **Security/Privacy Hardened Boundary (`3A`)**, **Offline-Verified Training & Durable Artifact Contracts (`3B`)**, **JSON-First Reproducibility Metadata + Single Job Profile (`3C`)**, **Task-Specific Evaluation & Fair Benchmark Persistence (`4`)**, และ **Backend-Enforced Read-Only Showcase + Report Export บน UI เดิม (`5`)**
- **Components Unchanged:** Core tech stack (Next.js/NestJS/FastAPI/PostgreSQL/Redis/SeaweedFS/MLflow), Authentic M1–M4 & Track A/B isolation, Quality Stages 2–7, `DS01–DS06` + Multi-Dimensional 17 dims/9 frameworks, 4 Export backend implementations, Document Parser/OCR, Taxonomy 15 industries, `docs-interviex/`
- **Components Modified:** `JwtAuthGuard`, `ConsentService.revokeConsent`, `DocumentsController` Multer bounds, `TrainingService` (Gate 2/4, `runRagPlayground`, eval proxy, read-only guard), `llm_extractor`/`llm_service`/`rag_grounding_service`/`training_runner`/`interview_datasets.py`, `infra/colab/*`, `docker-compose.yml`, `.github/workflows/ci.yml`, และ `apps/frontend` (`/` + `/datasets` + `/resumes` + `/consent` + `/analytics`)
- **Components Potentially Removed (Stage 6 Conditional Only):** 3 no-op BullMQ stub workers, dead `NAVIGATION_CATEGORIES`, unused mock PII state in `/consent`, unused frontend deps (`@tanstack/react-table`, `react-hook-form`)
- **New Components (Minimal Only):** `GPU_TRAINING_WORKER_TOKEN` auth separation, Single Job `ExperimentProfile` config/snapshot, Backend Read-Only Showcase Guard (or static snapshot exporter), Experiment Report Exporter (MD/JSON/CSV/Print), NestJS Evaluation Proxy
- **Tech Stack / DB / API / AI / Frontend / Infra Changes:**
  - *Tech Stack:* **Zero framework migration** (Zero LangChain/LangGraph/LangSmith/K8s/Rust; Chart lib = Optional/SVG-first)
  - *Database:* **Zero schema change หากเลือก Option A (JSON-First)** หรือ Minimal Additive Migration หากเลือก Option B (non-destructive rollback)
  - *API:* Additive only (Eval proxy, Profile, Report export, `corpusWarnings[]`, backend read-only mode) — คง legacy routes ทั้งหมด
  - *AI Pipeline:* Fix `L173`, unified pre-flight PII policy, per-family native EOT/EOS, `eval_loss` callback fix, heuristic proxy rename, Fair Benchmark Spec
  - *Frontend:* Reuse 10 routes, modularize `/datasets` incrementally, remove fake fallbacks, add Showcase Mode + Report Export + tests
  - *Infra:* Fix SeaweedFS healthcheck, enforce secrets, Redis auth, MLflow localhost bind, add `colab-cpu` CI job

```mermaid
flowchart LR
    subgraph Before["BEFORE — Current As-Is DataHub"]
        B_UI["Next.js 14 (10 Routes)\n/datasets 1796L | Fake Fallbacks\nUI-Only Buttons | Deferred MVP Badge"]
        B_BE["NestJS 10\nFail-Open JWT | Shared ADMIN Key\nIncomplete Purge (take:25) | 7x catch{}\n3 Stub Queues | Gate 2/4 Bugs"]
        B_AI["FastAPI (Option A)\nL173 TypeError | scrub_pii=False\nHeuristic sample_score"]
        B_GPU["Colab Worker\nHardcoded Ngrok | SHA Mismatch\n32 Test Fails | Local-Only Adapters\n/v1/evaluate Path Traversal"]
        B_DB[("PG 68 Models | SeaweedFS (exit 0)\nRedis | MLflow v2.17 (Stuck Runs)")]
        B_UI --> B_BE --> B_AI --> B_GPU
        B_BE --> B_DB
    end

    subgraph After["AFTER — Target Independent Experimentation Platform"]
        A_UI["Next.js 14 (Same 10 Routes Reused)\nModular Showcase + Provenance Badges\nRaw vs Parsed Compare + Report Export"]
        A_BE["NestJS 10 (Hardened 3A-5)\nFail-Closed JWT | Backend Read-Only Guard\nComplete PDPA Purge | Eval Proxy\nFixed Gate 2/4 | Kept 4 Exports"]
        A_AI["FastAPI (Option A — Zero LangChain)\nUnified PII & Injection Guard\nFixed L173 | Task-Specific Eval\nFair Benchmark Spec (Smoke vs P95)"]
        A_GPU["Colab Worker (Optional Compute)\nDedicated Worker Token | SHA Synced\nPer-Family EOS + eval_loss | Path Safe\nDurable Package + SHA-256"]
        A_DB[("PG 68 Models (JSON-First Metadata)\nSeaweedFS (Real Healthcheck + Artifacts)\nRedis (Cleanup) | MLflow (Retained)")]
        A_IX["InterviewX Main Project\n(100% Independent — Optional Manual\nFile Transfer Only; AC-16 by Owner)"]
        A_UI -->|"JWT / Read-Only"| A_BE -->|"Scoped Key"| A_AI -.->|"Worker Token"| A_GPU
        A_BE --> A_DB
        A_DB -.->|"Manual Export Only"| A_IX
    end
```

- **การยืนยันความเป็นอิสระ (System Independence Verification):** DataHub ไม่มี runtime dependency, shared DB, production API polling หรือ auto-deployment ต่อ InterviewX (ยืนยันฝั่ง DataHub = **AC-15 Verified**; ยืนยันฝั่ง InterviewX = **AC-16 Pending Main Project Owner per `UD-09`**)

---

## 6. การจัดลำดับความสำคัญของ Work Packages (Implementation Priority)

| Priority | Work Packages | เหตุผลความจำเป็นต่อเป้าหมาย DataHub & Committee Showcase |
|---|---|---|
| **P0 — Essential** *(ต้องทำก่อน)* | • **`Gate P-0`** (Git Baseline + Live Read-Only Inventory)<br>• **`Stage 3A`** (Security Containment & Privacy Hardening)<br>• **`Stage 3B`** (Offline Test Baseline, Colab Sync & Training/Artifact Contracts) | ปิดช่องโหว่ `CRITICAL`/`HIGH`, หยุด secret/PII leakage, ทำให้ test suites & Colab worker กลับมาทำงานได้จริงอย่างซื่อสัตย์ |
| **P1 — Important** *(จำเป็นสำหรับ Showcase)* | • **`Stage 3C`** (Minimal Experiment Metadata [JSON-First] & Single Job Profile)<br>• **`Stage 4`** (Task-Specific Evaluation & Fair Benchmark Persistence)<br>• **`Stage 5`** (Backend-Enforced Read-Only Showcase UI & Report Export)<br>• **`Stage 7`** (Docs & Showcase Runbook Rebaseline)<br>• **`Stage 8`** (Cross-Review, Data Preservation & Final Acceptance) | ทำให้การทดลองทำซ้ำได้, ผลประเมินซื่อสัตย์ตามหลักวิชาการ, และสาธิตต่อคณะกรรมการได้โดยไม่ต้องเปิด GPU/Paid API |
| **P2 — Optional** *(ทำเมื่อมีเวลาและได้รับอนุมัติรายข้อ)* | • **`Stage 6`** (Conditional cleanup ของ `#29`–`#34`, `MlflowService` lifecycle, Charting library vs SVG)<br>• **`Gate C-1` / `Gate C-2`** (Controlled GPU Smoke Test / Verified Cloud Benchmark)<br>• **`Gate C-4`** (Root `AGENTS.md` + 3–4 minimal governance files) | เพิ่มความสมบูรณ์เชิงเทคนิค แต่ **ไม่จำเป็น** ต่อการเริ่มต้นและไม่บล็อก Showcase |
| **P3 — Defer** *(เลื่อนออกเพื่อลดความซับซ้อน)* | • Dedicated `/settings` page (`#42`)<br>• Merged Safetensors Export (`#40` extra format)<br>• External Hugging Face Metadata/Publishing (`Gate C-3`)<br>• 4 Mandatory MLflow Named Experiments (`#21`)<br>• Gemma 3 12B full GPU certification | เลื่อนออกได้ 100% โดยไม่กระทบเป้าหมายหลักหรือการนำเสนอต่อคณะกรรมการ |

---

## 7. แผนการทำงานร่วมกันระหว่าง Codex และ Antigravity

- **Codex Implements:** `apps/backend/src/{auth,consent,documents,training,export,queue,authentic,interview-datasets}`, `services/ai-service/**`, `infra/colab/**`, `.github/workflows/ci.yml`, `docker-compose.yml`, approved DB scripts/migrations (`Stages 3A, 3B, 3C, 4, 6-Backend`)
- **Antigravity Implements:** `apps/frontend/src/**` (pages, components, navigation, dashboard, showcase, report export, frontend tests), active docs & runbooks (`README.md`, `SYSTEM.md`, `USER_MANUAL.md`, `context/**`) (`Stages 5, 6-Frontend, 7`) + Joint `Stage 8` verification
- **Cross-Review:** Antigravity ตรวจงานทุก PR/Package ของ Codex; Codex ตรวจงานทุก PR/Package ของ Antigravity; Human Lead อนุมัติทุก Gate
- **Sequential Dependencies (ต้องรันตามลำดับ):** `Gate P-0` → `Stage 3A` → `Stage 3B` → `Stage 3C` → `Stage 4` → `Stage 5` (live integration) → `Stage 7` → `Stage 8`
- **Concurrent Work (รันขนานได้):**
  - ระหว่าง `Stage 3B`/`3C` ของ Codex, Antigravity สามารถทำ Frontend characterization tests, แก้ fake fallbacks/401 raw link และทำ Showcase UI wireframe ด้วย `DEMONSTRATION` fixtures ขนานกันได้ใน worktree แยก (หลังตกลง API contract และ ownership lock)
  - งาน `UD-09` (AC-16 confirmation จาก InterviewX owner) ดำเนินขนานกับทุก Stage ได้
- **Shared File Dependencies (Single-Owner Per Task):** `schema.prisma`, REST/DTO contracts (`training.dto.ts`, `supported-models.ts`), `package.json`, `docker-compose.yml`, `.github/workflows/ci.yml` — ห้ามแก้พร้อมกันเด็ดขาด
- **Git Branch & Worktree Requirements:** สร้าง integration branch `refactor/datahub-experimentation-rebaseline` จาก `feat/ollama-fineturne` (`74bd87a`); สร้าง worktree แยกต่อ agent task (เช่น `agent/codex/3a-security`, `agent/antigravity/5-showcase`); **ห้ามลบ `D:/workspaces/DH-001-worktree`** ก่อนเจ้าของตรวจสอบ
- **Handoff & Cross-Review Procedures:** ทุก handoff ต้องระบุ exact commit SHA, `git diff` summary, exact commands & raw test outputs (ไม่เผย secret), known limitations และ reviewer checks (เพราะสองเอเจนต์ไม่ได้แชร์ conversation history อัตโนมัติ)
- **Potential Conflicts Identified Before Start:**
  1. `supported-models.ts` / `training.dto.ts` contract drift ระหว่าง Backend (`Codex`) กับ Frontend (`Antigravity`) → ป้องกันด้วย contract freeze ก่อน `Stage 5`
  2. Read-only Showcase enforcement (`R18`) แตะทั้ง Backend guard (`Codex`) และ Frontend UI (`Antigravity`) → กำหนดให้ Codex ทำ Backend guard ใน `Stage 3A/4` แล้วส่ง contract ให้ Antigravity เชื่อมใน `Stage 5`
  3. `D:/workspaces/DH-001-worktree` มี dubious ownership → ต้องตรวจสอบกับเจ้าของใน `Gate P-0` ก่อนสร้าง worktree ใหม่

---

## 8. กลยุทธ์การอนุมัติที่แนะนำ (Recommended Approval Strategy)

- **คำแนะนำ:** **`APPROVE SELECTED WORK PACKAGES`** *(เริ่มต้นด้วย `Gate P-0` + `Gate P-3A` ทันที และทยอยอนุมัติ `Gate P-3B` → `P-3C` → `P-4` → `P-5` → `P-7` → `P-8` ตามลำดับเมื่อ prerequisites ผ่าน; เลื่อน `Gate P-6` และแยก `Gate C-1`–`C-4`)*
- **เหตุผลที่ไม่แนะนำ Blanket Approval:** `UD-03` (role/rubric), `UD-04` (JSON-first vs migration), `UD-05` (historical latency & compute budget), `UD-06` (read-only mechanism) และ `Gate P-0` live inventory ยังต้องได้รับการยืนยันจาก Tech Lead แต่ `Stage 3A` (Security Containment) มีความชัดเจน 100% และไม่ควรถูกชะลอ

| Work Package / Gate | Recommended Immediate Action | Condition Before Starting |
|---|---|---|
| `Gate P-0` (Baseline + Live Inventory) | **APPROVE NOW** | Confirm `UD-02` & `DH-001-worktree` |
| `Gate P-3A` (Security Containment) | **APPROVE NOW** | Confirm `UD-01` (ngrok token rotation owner) |
| `Gate P-3B` (Offline Baseline & Training Contracts) | **APPROVE WITH CONDITION** *(after `3A` verified)* | Confirm `UD-08` (Track B marker & CI policy) |
| `Gate P-3C` (Minimal Metadata & Single Job Profile) | **APPROVE AFTER `UD-03` & `UD-04`** | Tech Lead picks role/rubric default + JSON-First |
| `Gate P-4` (Evaluation & Fair Benchmark) | **APPROVE AFTER `3B` & `3C`** | Confirm `UD-05` (historical latency & proxy policy) |
| `Gate P-5` (Showcase & Frontend Refinement) | **APPROVE AFTER `3A` & `4`** | Confirm `UD-06` (Backend Read-Only vs Snapshot) |
| `Gate P-6` (Optional Simplification) | **DEFER** *(until core showcase complete)* | Per-item inventory + approval (`UD-07`) |
| `Gate P-7` (Docs & Runbook Rebaseline) | **APPROVE AFTER `Stage 5`** | Reflect actual accepted behavior only |
| `Gate P-8` (Final Verification & Merge) | **APPROVE AFTER VERIFICATION** | AC-01..AC-20 + `UD-09` (InterviewX owner AC-16) |
| `Gate C-1`–`C-4` (GPU / Paid API / Publish / Governance) | **HOLD (SEPARATE REQUEST ONLY)** | Explicit separate authorization when needed |

---

## 9. แบบฟอร์มตัดสินใจสำหรับ Tech Lead (Final Human Decision Form)

> **สถานะการบันทึกผล (2026-12-20):** บันทึกผลการตัดสินใจที่ Tech Lead ยืนยันโดยตรงแล้ว (`UD-01`–`UD-09` ตาม Recommended Options โดย `UD-03` = `v1.3 5-dim`, `UD-04` = `JSON-First`; อนุมัติ **`Gate P-0`** และ **`Gate P-3A`**; คง `Gate P-3B`–`P-8` รออนุมัติตามลำดับ; `Gate P-6` = `DEFER ALL`; `Gate C-1`–`C-4` = `NOT AUTHORIZED`) — **ยังไม่เริ่มแก้ไขซอร์สโค้ด รอคำสั่งเริ่มงานจากทีม**

### ส่วนที่ 1: การตัดสินใจรายประเด็น (`UD-01`–`UD-09`)

| ID | Decision Title | Recommended Option | Alternative Options | Tech Lead Selection | Optional Notes |
|---|---|---|---|---|---|
| **UD-01** | Security Containment Owner & Credential Rotation | **Option A:** Owner revokes `NGROK_AUTHTOKEN` now & approves `Stage 3A` immediately | Option B: Bundle security with schema/profile later | `[x] Option A` `[ ] Option B` | Owner: **นรงศ์ศักดิ์ (Tech Lead)** — **BLK-P0-01 CLOSED (`2026-12-20`, Human Confirmation Attested):** previous token revoked, new token generated & updated securely, not in Git (`DH-3A-01` will remove legacy literal from source) |
| **UD-02** | Git Baseline Branch, Reconciliation & `DH-001-worktree` | **Option A:** Branch `refactor/datahub-experimentation-rebaseline` from `feat/ollama-fineturne` (`74bd87a`), reconcile 2 `main` commits, verify `DH-001-worktree` first | Option B: Merge `feat/ollama-fineturne` into `main`/`develop` first | `[x] Option A` `[ ] Option B` | `DH-001-worktree` owner: **นรงศ์ศักดิ์ (Tech Lead)** — **BLK-P0-02 CLOSED (`2026-12-20`):** independently re-verified clean @ `d6264a8`; preserved untouched & NOT reused for Stage 3A |
| **UD-03** | Default Single Job Role, Rubric (4 vs 5) & Language/Task | **Option C:** Configurable presets + per-run snapshot (select default below) | Option A: v1.3 (`Software Dev Intern ONLY`, 5-dim) / Option B: Rebaseline (2+1 IT roles, 4-dim) | `[x] C (Default=v1.3 5-dim)`<br>`[ ] C (Default=4-dim IT)`<br>`[ ] A only  [ ] B only` | Default = `Software Developer Internship`, 5-dim rubric |
| **UD-04** | Experiment Metadata (JSON-First vs Migration) & Retention | **Option A:** JSON-First on existing `TrainingJob`/`ModelVersion` + Read-Only Live Inventory | Option B: Scoped Minimal Additive Migration (with lock/restore rehearsal & non-destructive rollback) | `[x] Option A (JSON-First)`<br>`[ ] Option B (Minimal Mig)` | Approved `2026-12-20` |
| **UD-05** | Model Evidence, Historical Latency, Expert Labels & Budget | **1a + 2a + 3a:** CPU mock contract (GPU unverified until `C-1`) + Show historical latency as `MANUALLY_REPORTED (Incomplete Provenance)` + Fail-closed expert metrics | 1b: Authorize GPU smoke (`C-1`) / 2b: Hide historical latency / 2c: Provide raw log bundle | `[x] 1a` `[ ] 1b`<br>`[x] 2a` `[ ] 2b  [ ] 2c`<br>`[x] 3a` | Approved `2026-12-20` |
| **UD-06** | Showcase Mode Read-Only Enforcement & Export Limits | **Option A:** Backend Read-Only Auth (`VIEWER` / `SHOWCASE_READONLY_MODE`) + Report Export + network-deny test | Option B: Approved Static Offline Snapshot | `[x] Option A` `[ ] Option B` | Approved `2026-12-20` |
| **UD-07** | Conditional Simplification & Optional Enhancements (`Stage 6`) | **Option A:** Defer `Stage 6` optional items until core showcase complete | Option B: Selective per-item approval in `Gate P-6` | `[x] Option A (Defer)`<br>`[ ] Option B (Per-item)` | Approved `2026-12-20` |
| **UD-08** | Official Cloud Gemini Verification & Offline Corpus / CI Policy | **Recommended:** Pytest marker for Track B local raw corpus + isolate `.env` + add `colab-cpu` CI job + verify Gemini via official docs | Re-ingest Track B raw corpus / Add `refactor/*` CI target trigger | `[x] Recommended`<br>`[ ] Add refactor/* trigger`<br>`[ ] Re-ingest Track B` | Approved `2026-12-20` |
| **UD-09** | Reverse Independence Verification for InterviewX (AC-16) | **Option A:** InterviewX Main Project Owner provides written AC-16 confirmation before `Gate P-8` | Option B: Mark AC-16 as `OUT_OF_REPO_UNVERIFIED` | `[x] Option A` `[ ] Option B` | Approved `2026-12-20` |

### ส่วนที่ 2: การอนุมัติราย Gate (`Gate P-0`, `P-3A`–`P-8`, `C-1`–`C-4`)

| Gate ID | Work Package / Authorization Scope | Decision | Approver / Date / Notes |
|---|---|---|---|
| **Gate P-0** | Git Baseline, Worktree Verification & Read-Only Live Inventory | `[x] APPROVE` `[ ] REVISE  [ ] DEFER` | Tech Lead (`2026-12-20`) |
| **Gate P-3A** | Stage 3A — Security Containment & Privacy Hardening | `[x] APPROVE` `[ ] REVISE  [ ] DEFER` | Tech Lead (`2026-12-20`) |
| **Gate P-3B** | Stage 3B — Offline Baseline, Dataset & Training Contracts | `[ ] APPROVE` `[x] APPROVE AFTER 3A` `[ ] DEFER` | Hold until `3A` verified |
| **Gate P-3C** | Stage 3C — Minimal Experiment Metadata & Single Job Profile | `[ ] APPROVE` `[ ] HOLD PENDING UD-03/04` `[ ] DEFER` | Hold until `3B` verified (`UD-03`/`04` decided) |
| **Gate P-4** | Stage 4 — Task-Specific Evaluation & Fair Benchmark Persistence | `[ ] APPROVE` `[x] APPROVE AFTER 3C` `[ ] DEFER` | Hold until `3C` verified |
| **Gate P-5** | Stage 5 — Showcase & Frontend Refinement | `[ ] APPROVE` `[x] APPROVE AFTER 4` `[ ] DEFER` | Hold until `4` verified |
| **Gate P-6** | Stage 6 — Optional Simplification *(specify approved items)* | `[ ] APPROVE SELECTED` `[x] DEFER ALL` | Tech Lead (`2026-12-20`) |
| **Gate P-7** | Stage 7 — Documentation & Showcase Runbook Rebaseline | `[ ] APPROVE` `[x] APPROVE AFTER 5` `[ ] DEFER` | Hold until `5` verified |
| **Gate P-8** | Stage 8 — Final Verification & Merge Gate *(approve post-verification)* | `[x] HOLD UNTIL VERIFICATION COMPLETE` | Post-verification merge gate |
| **Gate C-1** | Controlled Colab GPU Smoke Test / `REAL_TRAINING` | `[x] NOT AUTHORIZED` `[ ] AUTHORIZED (with scope)` | Separate request only |
| **Gate C-2** | Live Paid Cloud LLM API Execution | `[x] NOT AUTHORIZED` `[ ] AUTHORIZED (with cap)` | Separate request only |
| **Gate C-3** | External Publishing (Hugging Face / Public Buckets) | `[x] NOT AUTHORIZED` `[ ] AUTHORIZED (with check)` | Separate request only |
| **Gate C-4** | Create Root `AGENTS.md` & Minimal 3–4 Collaboration Files | `[x] NOT AUTHORIZED` `[ ] AUTHORIZED` | Separate request only |

**Tech Lead Approval Recorded:** Tech Lead / Development Team (via explicit confirmation) **Date:** `2026-12-20` *(Implementation NOT started — awaiting explicit start command)*
