# 04 — Codex × Antigravity Task Assignment & Collaboration Proposal

> **สถานะ:** `PROPOSAL — AWAITING EXPLICIT HUMAN APPROVAL`  
> **คำชี้แจง:** เอกสารนี้เป็นข้อเสนอการแบ่งหน้าที่สำหรับการดำเนินงานหลังได้รับอนุมัติเท่านั้น **ยังไม่มีการมอบหมายงาน, ไม่มีการ spawn agents, ไม่มีการสร้าง worktree, และยังไม่มีการแก้ไขซอร์สโค้ดใดๆ**

---

## 1. การแบ่งขอบเขตความเป็นเจ้าของแบบไม่ซ้อนทับ (Exclusive Ownership Matrix)

ยึดตามข้อเสนอร่วมจาก `codex-review/09_AGENT_TASK_OWNERSHIP_PROPOSAL.md` เพื่อป้องกันการแก้ไฟล์ชนกัน (zero concurrent file collisions) และให้เกิดการตรวจสอบอิสระสองทิศทาง (two-way cross-review):

| Owner | Exclusive Paths / Packages | Primary Responsibilities | Cross-Reviewer |
|---|---|---|---|
| **Codex** | • `apps/backend/src/auth/**`, `consent/**`, `training/**`, `export/**`, `queue/**`, `documents/**`, `authentic/**`, `interview-datasets/**`<br>• `services/ai-service/**`<br>• `infra/colab/**`<br>• Approved Prisma migrations (`apps/backend/prisma/**`), DB integrity/restore tests, backend/AI/Colab/CI tests | • **Stage 3A:** Security containment (`R02`–`R07`, `R31`), token split, fail-closed `JwtAuthGuard`, complete PDPA purge & export inventory, upload bounds, Colab `/v1/evaluate` path containment<br>• **Stage 3B:** Offline test isolation, `interview_datasets.py:173` fix, Colab SHA-256 sync & 32 CPU tests, per-family EOT/EOS & `eval_loss` callback fix, durable artifact package + Gate 2/4 fixes<br>• **Stage 3C:** JSON-first หรือ approved minimal additive schema + isolated DB/restore rehearsal<br>• **Stage 4:** Proxy, proxy metric rename, fail-closed expert metrics, Fair Benchmark persistence, `#35` export status improvement<br>• **Stage 6 (Optional):** Approved backend/queue/Docker cleanup | **Antigravity** |
| **Antigravity** | • `apps/frontend/src/**` (pages, components, navigation, dashboard, showcase, report export, frontend tests)<br>• Approved architecture & runbook docs (`README.md`, `SYSTEM.md`, `USER_MANUAL.md`, `docs/README.md`, `context/**`, `docs/rebaseline/**`) | • **Stage 5:** Incremental `/datasets` modularization (after characterization tests), remove fake fallbacks (`R20`, `R22`), fix 401 raw link, Showcase UI wired to backend read-only / approved snapshot (`R18`), Side-by-Side Compare, SVG charts (or approved chart lib), Experiment Report Export (MD/JSON/CSV/Print), Frontend test suite & browser walkthrough<br>• **Stage 6 (Optional):** Approved frontend dead-symbol/dep cleanup<br>• **Stage 7:** Documentation & Showcase Runbook rebaseline (preserving `docs-interviex/` untouched)<br>• **Stage 8 (Joint):** Final acceptance walkthrough & consolidated evidence report | **Codex** |
| **Human Lead / Project Owner** | Governance, Credentials, External Systems & Final Gates | • Revoke/rotate exposed `NGROK_AUTHTOKEN` & manage secrets (`R02`)<br>• Confirm baseline branch reconciliation & `D:/workspaces/DH-001-worktree` ownership (`R01`)<br>• Sign off default Single Job role & rubric version (`R29`)<br>• Approve JSON-first vs minimal migration, live DB/object inventory & rollback policy (`R25`, `R26`)<br>• Approve model evidence expectations, historical latency display, expert label plan & paid/GPU compute budget (`R10`–`R17`, `R28`)<br>• Provide/coordinate InterviewX main project reverse-independence evidence (`R32` / AC-16)<br>• Authorize each Work Package (`P-3A`..`P-8`) and final Git merges | Both agents provide verifiable evidence |

---

## 2. กฎการควบคุม Shared Files, Worktrees และ Parallel Execution

1. **Single-Owner Rule for Shared Files:** ไฟล์ที่มีผลกระทบร่วมกัน (`apps/backend/prisma/schema.prisma`, REST/DTO API contracts, `package.json`, `requirements.txt`, `docker-compose.yml`, `.github/workflows/ci.yml`) ต้องมี **เจ้าของคนเดียวต่อ task** ห้ามสองเอเจนต์แก้ไฟล์เดียวกันพร้อมกัน เอเจนต์อีกฝ่ายทำหน้าที่ review เท่านั้น
2. **Git Worktree Isolation:**
   - ก่อนเริ่มงานแบบขนาน ให้สร้าง worktree แยกต่อ task จาก agreed baseline branch (`refactor/datahub-experimentation-rebaseline`) หลังจากตรวจสอบและยืนยันสถานะของ `D:/workspaces/DH-001-worktree` กับเจ้าของแล้ว
   - **ห้ามลบหรือแก้ไข `D:/workspaces/DH-001-worktree`** โดยไม่ได้รับการยืนยันจากเจ้าของ (`R01`)
3. **Frontend Parallel Prototyping Rule:** Antigravity สามารถทำ UI wireframe/contract fixtures ขนานกับงาน Backend (`3B`/`3C`) ได้หลังจากตกลง ownership & API contract แล้ว โดยข้อมูล fixture ทุกชุดต้องติดป้าย **`DEMONSTRATION`** และห้ามบันทึกเป็น measurement จริงในฐานข้อมูล

---

## 3. Minimal Collaboration & Handoff Protocol (Lean — 3–4 Files Only When Approved)

เพื่อไม่สร้างระบบจัดการเอกสารที่หนักเกินจำเป็น (ตามข้อแนะนำของ Codex ใน `09_AGENT_TASK_OWNERSHIP_PROPOSAL.md:15`) เมื่อทีมอนุมัติเริ่มดำเนินงาน แนะนำให้ใช้ไฟล์กำกับงานแบบกระชับเพียง 3–4 ไฟล์ (ไม่สร้างในรอบนี้จนกว่าจะได้รับอนุมัติ):
- `AGENTS.md` (เฉพาะเมื่อทีมอนุมัติให้มี root agent instructions)
- Task Board (ระบุ: `Task ID`, `Owner`, `Base SHA`, `Allowed/Shared Paths`, `API/Schema Contracts`, `Acceptance Criteria`, `Status`, `Cross-Reviewer`, `Human Gate`)
- Decision Log (บันทึกเฉพาะ decision ที่ส่งผลต่อ architecture/scope/schema)
- Handoff & Review Log (เนื่องจาก **Codex และ Antigravity ไม่ได้แชร์ conversation history โดยอัตโนมัติ** ทุก handoff ต้องระบุ: exact commit SHA, `git diff` summary, exact commands & raw test results [ไม่เผย secret], known limitations, และสิ่งที่ขอให้ reviewer ตรวจ)

**Mandatory Cross-Review Gate:** ทุกการเปลี่ยนแปลงที่มีนัยสำคัญต่อ Authentication/Security, Database Schema/Migrations, Multi-Model Training/Artifacts, Evaluation/Benchmark Metrics, และ Showcase Read-Only Enforcement ต้องผ่าน **Cross-Agent Review** และ **Human Gate** ก่อน merge เสมอ
