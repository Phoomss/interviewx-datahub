# 06 — Final Approval Checklist (Per-Work-Package Human Gate)

> **คำชี้แจงสำคัญ:**  
> ข้อเสนอฉบับรวม (Consolidated Proposal) นี้รวมผลตรวจสอบจาก **Antigravity (15 รายงาน)** และ **Codex Independent Technical Review (12 รายงาน / R01–R33)** เข้าด้วยกันแล้ว  
> **ยังไม่มีการเริ่ม Stages 3–8 และไม่มีการแก้ไขซอร์สโค้ด, ฐานข้อมูล, ชุดข้อมูล, artifacts, dependencies หรือรายงานต้นฉบับใดๆ**  
> ทีมพัฒนาสามารถเลือกอนุมัติ **ทีละ Work Package** (โดยเฉพาะ **Stage 3A Security Containment** ที่เริ่มได้ทันทีโดยไม่ต้องรอการตัดสินใจเรื่อง schema หรือ profile)

---

## 1. การอนุมัติแยกตาม Work Package (Per-Package Authorization)

> **สถานะล่าสุด (อัปเดตเมื่อ 2026-12-20 — `Gate P-0` COMPLETE / `Stage 3A` HANDED OFF TO CODEX):**  
> - **Decisions (`UD-01`–`UD-09`):** `APPROVED` ตาม Recommended Options ทั้งหมด (`UD-03` Default = `v1.3: Software Developer Internship, 5-dim rubric`, `UD-04` = `JSON-First`)  
> - **Gate P-0 Status:** **`COMPLETE (ALL 4 BLOCKERS CLOSED — VERIFIED ON refactor/datahub-experimentation-rebaseline @ 7af583d)`**  
> - **Authorized Gates ปัจจุบัน:** **`Gate P-0`** (`COMPLETE`) และ **`Gate P-3A`** (`APPROVED — HANDED OFF TO CODEX: DH-3A-01..DH-3A-04`) | คง `Gate P-3B`–`P-8` = `NOT AUTHORIZED / HOLD`, `Gate P-6` = `DEFERRED`, `Gate C-1`–`C-4` = `NOT AUTHORIZED`

| Gate ID | Work Package | Prerequisite Decisions | Decision (`APPROVE` / `REVISE` / `DEFER`) | Approver & Date |
|---|---|---|---|---|
| **Gate P-0** | **Git Baseline & Pre-Change Read-Only Inventory** (`UD-02`, `R26`) — แตกสาขา `refactor/datahub-experimentation-rebaseline` (`7af583d`), ตรวจ `DH-001-worktree`, รัน `DH-P0-02` read-only live DB/S3/Redis inventory | `UD-02` (`APPROVED: Option A`) | `[x] APPROVE` `[x] COMPLETE` | นรงศ์ศักดิ์ (Tech Lead, `2026-12-20`) |
| **Gate P-3A** | **Stage 3A — Security Containment & Privacy Hardening** (`R02`–`R07`, `R31`, `UD-01`) — Revoke/remove ngrok token, split `GPU_TRAINING_WORKER_TOKEN`, fail-closed `JwtAuthGuard`, PII scrubbing, complete `revokeConsent` purge + remove `take: 25` cap, `/v1/evaluate` path check, Multer bounds, compose secrets/healthcheck | `UD-01` (`APPROVED: Option A`) *(ไม่รอ UD-03/UD-04)* | `[x] APPROVE` `[ ] REVISE` `[ ] DEFER` | Tech Lead / Team (`2026-12-20`) |
| **Gate P-3B** | **Stage 3B — Offline Baseline, Dataset & Training Contracts** (`R08`–`R14`, `R28`, `R30`, `UD-08`) — Isolate `.env`/network in tests, Track B test policy, fix `interview_datasets.py:173`, sync Colab SHA-256 & 32 CPU tests, per-family EOT/EOS & `eval_loss` callback, durable artifact package + SHA-256 + Gate 2/4 fix, CI `colab-cpu` | `Gate P-3A` + `UD-08` (`APPROVED: Recommended`) | `[ ] APPROVE` `[ ] REVISE` `[ ] DEFER` *(Pending after 3A)* | _______________ |
| **Gate P-3C** | **Stage 3C — Minimal Experiment Metadata & Single Job Profile** (`R25`, `R26`, `R29`, `UD-03`, `UD-04`) — `[x] JSON-First` / `[ ] Scoped Additive Migration` + Default Single Job Role/Rubric (`v1.3 5-dim`) | `UD-03` (`v1.3 5-dim`) + `UD-04` (`JSON-First`) + `Gate P-0` inventory | `[ ] APPROVE` `[ ] REVISE` `[ ] DEFER` *(Pending after 3B)* | _______________ |
| **Gate P-4** | **Stage 4 — Task-Specific Evaluation & Fair Benchmark Persistence** (`R15`–`R17`, `R23`, `UD-05`) — Rename heuristic proxy, NestJS eval proxy, RAG `corpusWarnings[]` + `ollama`, fail-closed expert metrics, Fair Benchmark Spec, `#35` export status improvement | `Gate P-3B` + `Gate P-3C` + `UD-05` (`APPROVED: 1a+2a+3a`) | `[ ] APPROVE` `[ ] REVISE` `[ ] DEFER` *(Pending after 3C)* | _______________ |
| **Gate P-5** | **Stage 5 — Showcase & Frontend Refinement** (`R18`–`R20`, `R22`, `UD-06`) — `[x] Backend Read-Only Auth` / `[ ] Approved Static Snapshot`; reuse `/datasets`, remove fake fallbacks, fix 401 raw link, Side-by-Side Compare, SVG charts, Report Export, Frontend tests | `Gate P-3A` + `Gate P-4` + `UD-06` (`APPROVED: Option A`) | `[ ] APPROVE` `[ ] REVISE` `[ ] DEFER` *(Pending after 4)* | _______________ |
| **Gate P-6** | **Stage 6 — Optional Simplification *(Per-Item Only)*** (`R21`–`R24`, `R27`, `UD-07`):<br>`[ ]` #29 `/models/active` prod wording (keep API)<br>`[ ]` #30 legacy `/synthetic/jobs` deprecation (after parity)<br>`[ ]` #31 Core Bundle archive wording<br>`[ ]` #32 3 BullMQ stub queues (after live Redis inventory)<br>`[ ]` #33 dead `NAVIGATION_CATEGORIES` & mock PII state<br>`[ ]` #34 unused frontend deps (`@tanstack/react-table`, `react-hook-form`)<br>`[ ]` Optional: `MlflowService` lifecycle (`R27`)<br>`[ ]` Optional: `/settings` page (`#42`)<br>`[ ]` Optional: Charting library (e.g. `recharts`) vs SVG<br>`[ ]` Optional: HF metadata/token / Merged Safetensors (`R14`) | Live inventory + Per-item selection (`UD-07: Option A Defer`) | `[ ] APPROVE SELECTED` `[x] DEFER ALL` | Tech Lead / Team (`2026-12-20`) |
| **Gate P-7** | **Stage 7 — Documentation & Showcase Runbook Rebaseline** — Update active docs, fix 77+ broken paths, preserve `docs-interviex/` untouched | `Gate P-5` | `[ ] APPROVE` `[ ] REVISE` `[ ] DEFER` *(Pending after 5)* | _______________ |
| **Gate P-8** | **Stage 8 — Cross-Review, Live Verification & Final Merge Gate** — Full offline/isolated test pass, post-change DB counts + S3 bytes parity, AC-15 + AC-16 (`UD-09` from InterviewX owner) | All approved packages + `UD-09` (`APPROVED: Option A`) | `[ ] APPROVE` `[ ] REVISE` `[ ] DEFER` *(Hold until verification)* | _______________ |

---

## 2. การอนุมัติแยกต่างหากสำหรับ Compute / Paid APIs / External Publishing (Never Bundled)

| Separate Gate | รายการ | สถานะเริ่มต้น | การอนุมัติแยกต่างหาก |
|---|---|---|---|
| **Gate C-1** | Controlled Google Colab GPU Smoke Test / `REAL_TRAINING` (ระบุ model, pinned revision, dataset version, budget) | **NOT AUTHORIZED** | `[ ] AUTHORIZED (with written scope)` |
| **Gate C-2** | Live Paid Cloud LLM API Execution (OpenAI / Verified Gemini) | **NOT AUTHORIZED** | `[ ] AUTHORIZED (with budget cap)` |
| **Gate C-3** | External Publishing of Datasets or Model Artifacts (Hugging Face / Public Buckets) | **NOT AUTHORIZED** | `[ ] AUTHORIZED (with license check)` |
| **Gate C-4** | Creating Root `AGENTS.md` & Minimal 3–4 Collaboration Files (`04_CODEX_ANTIGRAVITY_TASK_ASSIGNMENT.md`) | **NOT AUTHORIZED** | `[ ] AUTHORIZED` |

---

## 3. การยืนยันสถานะความปลอดภัยและการสงวนไฟล์ (Audit Preservation Attestation)

- [x] **Original Antigravity Reports (15 files)** under `docs/rebaseline/datahub-experimentation/00..14` preserved untouched (SHA-256 unchanged)
- [x] **Codex Review Reports (12 files)** under `docs/rebaseline/datahub-experimentation/codex-review/` preserved untouched
- [x] **Consolidated Proposal (7 files)** created under `docs/rebaseline/datahub-experimentation/consolidated/`
- [x] **Application Source Code (`apps/`, `services/`, `infra/`):** `0` files modified
- [x] **Database Schema & Migrations (`apps/backend/prisma/`):** `0` files modified
- [x] **Datasets & Model Artifacts (`data/`, storage):** `0` files modified
- [x] **Dependencies (`package.json`, `requirements.txt`):** `0` files modified, `0` packages installed
- [x] **Stages 3–8 Implementation:** **NOT STARTED** (awaiting explicit human authorization)

---

## 4. Human Development Team Sign-Off

| บทบาท | ชื่อผู้พิจารณา | สถานะการอนุมัติ | วันที่ | เงื่อนไข / Work Packages ที่อนุมัติ |
|---|---|---|---|---|
| **Project Lead / Architect** | Tech Lead / Development Team | `[x] APPROVED (Selected)` | 2026-12-20 | `UD-01`–`UD-09` Recommended (`UD-03`: v1.3 5-dim, `UD-04`: JSON-First); Approved `Gate P-0` & `Gate P-3A`; `Gate P-6` Deferred; awaiting start command |
| **AI / ML Engineer** | ______________________ | `[ ]` | ____-__-__ | |
| **Backend / Security Lead** | นรงศ์ศักดิ์ (Tech Lead — authorized to cover `Backend / Security Lead` for `Gate P-0` & `Gate P-3A` only) | `[x] APPROVED (Gate P-0 COMPLETE & P-3A AUTHORIZED)` | 2026-12-20 | **BLK-P0-01 CLOSED (Human Attested):** นรงศ์ศักดิ์ confirmed previous `NGROK_AUTHTOKEN` revoked, new token generated & updated securely (not committed to Git; safe diff check passed); **BLK-P0-02 CLOSED:** Owner = นรงศ์ศักดิ์ (independently re-verified clean @ `d6264a8`, preserved untouched & not reused); **BLK-P0-03 CLOSED:** `refactor/datahub-experimentation-rebaseline` @ `7af583d` + `DH-P0-02` Live Inventory complete; **BLK-P0-04 CLOSED:** Sign-off covered for `P-0`/`3A` only |
| **Frontend / Showcase Lead** | ______________________ | `[ ]` | ____-__-__ | |
| **InterviewX Main Project Owner (AC-16)** | ______________________ | `[ ]` | ____-__-__ | |
