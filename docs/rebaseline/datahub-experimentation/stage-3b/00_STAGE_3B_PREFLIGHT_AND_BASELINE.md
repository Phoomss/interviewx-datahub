# 00 — Stage 3B Preflight & Verified Accepted Baseline

> **สถานะ:** `PREPARATION COMPLETE — AWAITING SCOPED IMPLEMENTATION APPROVAL`  
> **วันที่จัดทำ:** 2026-12-20  
> **ผู้จัดทำ (Planning & Contract Design Owner):** Antigravity  
> **Gate ที่เปิดใช้งาน:** **`Gate P-3B` (Controlled Preparation ONLY)** — ไม่ใช่อนุมัติการแก้ไขซอร์สโค้ด, การสร้าง branch/worktree, การ commit, หรือการเริ่ม Stages 3C–8  
> **Integration Baseline ที่ตรวจรับแล้ว:** `refactor/datahub-experimentation-rebaseline` @ `03b77f0dffb8d5e7ecb4317aa0d69eeb56c72fd5` (`03b77f0`)

---

## 1. การยืนยันการปิด Stage 3A และคำยืนยันการ Push ของ Tech Lead

บันทึกการตัดสินใจของ **Tech Lead** เมื่อ `2026-12-20` (โดยไม่แก้ไขรายงานประวัติศาสตร์ Stage 3A เดิม):
- **Gate P-3A Formal Closure:** **`APPROVED`** (`STAGE_3A_CLOSURE_VERIFIED`)
- **การยืนยัน Remote Push:** Tech Lead ยืนยันอย่างเป็นทางการว่า remote push ไปยัง `origin/refactor/datahub-experimentation-rebaseline` ที่ตรวจพบใน reflog ณ `2026-12-20 16:03:34 +0700` (commit `03b77f0dffb8d5e7ecb4317aa0d69eeb56c72fd5`) เป็นการดำเนินการโดยเจตนาของ Tech Lead เอง — ข้อสังเกตด้าน governance เรื่อง remote push ถือว่า **RESOLVED**
- **ขอบเขตที่ได้รับอนุมัติในรอบนี้:** Stage 3B preflight, repository audit, contract design, implementation planning และ scoped handoff preparation เท่านั้น

---

## 2. ผลการตรวจสอบ Repository & Git Preflight (Read-Only Verified 2026-12-20)

| รายการตรวจสอบ | ค่าที่ตรวจพบจริง | สถานะ |
|---|---|---|
| Integration Repository Root | `D:/workspaces/interviewx-datahub` | **VERIFIED** |
| Current Branch | `refactor/datahub-experimentation-rebaseline` | **VERIFIED** |
| Current HEAD (Full SHA) | `03b77f0dffb8d5e7ecb4317aa0d69eeb56c72fd5` | **VERIFIED** |
| Target Working Tree & Index (ก่อนสร้างเอกสารแผน) | Clean (`0` modified, `0` staged, `0` untracked) | **VERIFIED** |
| Local Remote-Tracking Ref | `origin/refactor/datahub-experimentation-rebaseline` @ `03b77f0dffb8d5e7ecb4317aa0d69eeb56c72fd5` (confirmed intentional Tech Lead push) | **VERIFIED** |
| Root `AGENTS.md` | Absent (`Test-Path = False`; `Gate C-4` remains `NOT AUTHORIZED`) | **VERIFIED** |
| Planning Dir `docs/rebaseline/datahub-experimentation/stage-3b/` | Absent prior to creation (`Test-Path = False`; zero overwrites) | **VERIFIED** |
| Protected Stage 3A Worktree | `D:/workspaces/interviewx-3a-security` @ `31dd73b1374fcbd915a3a6feb3f0ac05e153ab4d` (`agent/codex/stage-3a-security-containment`); sole untracked historical `STAGE_3A_INTEGRATION_CLOSURE_REPORT.md` intact | **PRESERVED** |
| Protected DH-001 Worktree | `D:/workspaces/DH-001-worktree` @ `d6264a84bcde708da32d8c921deee85efce72fff` (`agent/codex/DH-001-baseline-technical-audit`); clean (`0` changes) | **PRESERVED** |

### 2.1 Accepted Stage 3A Commit Lineage (Full Resolved SHAs)

| Milestone | Full Commit SHA | Role |
|---|---|---|
| Original Common Ancestor | `7af583d6c1bec046cc5120a09eb8e0757cd79537` | Base before Stage 3A |
| Gate P-0 Documentation Checkpoint | `ab91e64ed22df6ac618b33002b01f0c9c84811e1` | Preserved 6 Gate P-0 docs + archive `README.md` |
| Accepted Stage 3A Implementation Checkpoint | `7cb5729c641c25b926c42c1065dd7f531365abf7` | `DH-3A-01`–`DH-3A-04` + scoped Redis amendment (41 paths; 24 impl/config/test blobs) |
| Checkpoint Documentation Follow-Up | `1f20736110219197736681002295b9996bb3b6c6` | Doc-only commit recording `7cb5729` SHA |
| Verification & Final Acceptance Commit | `31dd73b1374fcbd915a3a6feb3f0ac05e153ab4d` | Added `STAGE_3A_LIVE_RUNTIME_VERIFICATION.md` + `STAGE_3A_FINAL_HUMAN_ACCEPTANCE.md` |
| Verified Integration Merge (`--no-ff`) | `c619ad70dcc6f8633c7decbf30c40729e9a015cc` | Parents: `ab91e64...` (P1) + `31dd73b...` (P2) |
| Verified Final Closure Documentation (`HEAD`) | `03b77f0dffb8d5e7ecb4317aa0d69eeb56c72fd5` | Added `STAGE_3A_FINAL_INTEGRATION_CLOSURE_REPORT.md` only |

---

## 3. Source-of-Truth & Baseline Preservation Inventory

1. **Approved Planning & Governance Docs Inspected:**
   - `consolidated/01_FINAL_FEATURE_CLASSIFICATION_PROPOSAL.md`, `02_FINAL_TARGET_ARCHITECTURE_PROPOSAL.md`, `03_FINAL_IMPLEMENTATION_ROADMAP_PROPOSAL.md`, `04_CODEX_ANTIGRAVITY_TASK_ASSIGNMENT.md`, `05_UNRESOLVED_DECISIONS.md`, `06_FINAL_APPROVAL_CHECKLIST.md`
   - `codex-review/05_DATASET_TRAINING_AND_BENCHMARK_REVIEW.md`, `08_REVISED_IMPLEMENTATION_ROADMAP.md`
   - `handoffs/GATE_P0_AND_STAGE_3A_HANDOFF_TO_CODEX.md`, `STAGE_3A_CODEX_RETURN_HANDOFF.md`, `STAGE_3A_ANTIGRAVITY_CROSS_REVIEW.md`, `STAGE_3A_LIVE_RUNTIME_VERIFICATION.md`, `STAGE_3A_FINAL_HUMAN_ACCEPTANCE.md`, `STAGE_3A_FINAL_INTEGRATION_CLOSURE_REPORT.md`, and `handoffs/history/gate-p0-pre-implementation/README.md`
2. **Pre-Approved Human Decisions Active (`06_FINAL_APPROVAL_CHECKLIST.md:14`):**
   - `UD-01`–`UD-09` approved per Recommended Options:
     - `UD-03`: Default Single Job Profile = **`v1.3: Software Developer Internship, 5-dim rubric`** *(implemented in Stage 3C)*
     - `UD-04`: **`JSON-First`** experiment metadata persistence *(zero Prisma schema migration in Stage 3B/initial 3C)*
     - `UD-08`: Mark Gemini model IDs `UNVERIFIED` until official verification + separate Track B raw-corpus tests via pytest marker `-m requires_raw_corpus`
3. **Preserved Assets (Unchanged at `03b77f0`):**
   - Live PostgreSQL (`14/14` migrations, `69` tables, `1,923` Track A authentic records, `DS01–DS05`, `22` `training_jobs`, `7` `model_versions`, `4` `dataset_exports`, `61` `audit_logs`) — `PREVIOUSLY VERIFIED` in `RV-01`
   - Live SeaweedFS S3 (`7` buckets, `dataset-exports` = `20` objects / `1,110,451` bytes) — `PREVIOUSLY VERIFIED` in `RV-02`
   - Live Redis (`DBSIZE = 4` `:meta` hashes) — `PREVIOUSLY VERIFIED` in `RV-03`
   - Local files: `3` authorization hashes, `25` Track A raw-corpus hashes, `72` `data/` files, `35` baseline rebaseline reports (`33` identical to `7af583d` + `2` Gate P-0 docs), `49` archive mappings / `51` archive links.

---

## 4. Diagram 1 — Stage 3B System Context & Authorization Boundaries

```mermaid
flowchart TB
    subgraph Existing["EXISTING VERIFIED (Stage 3A Closed @ 03b77f0)"]
        BE_SEC["NestJS Backend Hardened Boundary\n(Fail-Closed JwtAuthGuard, 6-Role RBAC,\nAuthenticated Redis/BullMQ, PDPA Purge)"]
        AI_SEC["FastAPI AI Service Hardened Boundary\n(Pre-Flight PII Scrub, x-goog-api-key,\nXML/ZIP Bounds, Dedicated Worker Token)"]
        DATA_PRES["Preserved Data & Volumes\n(PG16 14 Migrations, SeaweedFS 7 Buckets,\nTrack A Raw 25 Files, Universal Taxonomy)"]
    end

    subgraph Stage3B["PROPOSED STAGE 3B CONTRACTS (Awaiting Scoped Implementation Approval)"]
        S3B_DEBT["Deferred Debt & Security Alignment\n(Colab Tests/SHA Sync, Outbound Key Fallbacks,\nStandalone AI Config Fail-Closed)"]
        S3B_TEST["Reproducible Offline Baseline & CI\n(conftest/dotenv Isolation, Track B Marker,\nR09 validate_text Fix, CI colab-cpu Job)"]
        S3B_TRAIN["Dataset & Training Contracts\n(Frozen train/val Splits, eval_loss Callback,\nPer-Family EOT/EOS, Effective Config,\nDurable Artifact Package + SHA-256 + Gate 2/4/6 Fix)"]
    end

    subgraph Stage3C["DEFERRED STAGE 3C (Gate P-3C — NOT AUTHORIZED)"]
        S3C_PROF["Single Job Profile Runtime Snapshot\n(v1.3 Software Dev Internship, 5-dim,\nJSON-First Experiment Metadata)"]
    end

    subgraph Stage4["DEFERRED STAGE 4 (Gate P-4 — NOT AUTHORIZED)"]
        S4_EVAL["Task-Specific Evaluation & Fair Benchmark\n(Proxy Rename, Expert Metrics, P95 Spec)"]
    end

    subgraph Unauth["UNAUTHORIZED EXTERNAL OPERATIONS (Gate C-1..C-4 / Deploy)"]
        EXT["Colab GPU Execution | Paid LLM APIs |\nHF Publishing | Prod Image Rebuild & Deploy"]
    end

    BE_SEC --> S3B_DEBT
    AI_SEC --> S3B_TEST
    AI_SEC --> S3B_TRAIN
    S3B_TRAIN -.->|"Non-Destructive Read"| DATA_PRES
    S3B_TRAIN -.->|"Contract Freeze Feeds"| S3C_PROF
    S3C_PROF -.->|"Contract Freeze Feeds"| S4_EVAL
    S3B_TRAIN -.-x|"BLOCKED BY GATE"| EXT
```

---

## 5. Governance Boundaries Active During Gate P-3B Preparation

- **Authorized Now:** Read-only repository inspection, contract design, planning documentation under `docs/rebaseline/datahub-experimentation/stage-3b/` (unstaged/uncommitted).
- **Requires Separate Scoped Approval Before Codex Starts:** All source/config/test/CI edits, isolated Stage 3B branch & worktree creation (`agent/codex/stage-3b-offline-dataset-training-contracts` @ `D:/workspaces/interviewx-3b-contracts`), test execution, commits, and merges.
- **Remains NOT AUTHORIZED:** `Gate P-3C`–`P-8`, `Gate P-6` (`DEFERRED`), `Gate C-1`–`C-4`, GPU training, paid LLM APIs, external publishing, production deployment/image rebuild, and destructive data operations.
