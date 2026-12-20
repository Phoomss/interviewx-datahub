# 13 — Stage 3B Risk Register & Required Human Decisions

---

## 1. Stage 3B Risk Register

| Risk ID | Risk Description | Severity | Likelihood | Mitigation Strategy |
|---|---|---|---|---|
| **RSK-3B-01** | Removing outbound `INTERNAL_SERVICE_KEY` fallbacks in 7 backend services + `config.py:30` breaks existing unit tests or standalone local dev without `.env` | **HIGH** | Medium | Update all affected backend/AI specs and `conftest.py` with explicit test-only fixture keys; verify Compose already injects `INTERNAL_SERVICE_KEY:?` on both services; fail closed with clear actionable error message. |
| **RSK-3B-02** | Windows CRLF vs Linux LF line endings cause `EXPECTED_WORKER_SHA256` mismatch between Windows worktree and Ubuntu CI `colab-cpu` job | **HIGH** | High | Enforce UTF-8 LF normalization consistently in SHA-256 verification and `gpu_training_worker.py` serialization; add cross-platform unit test verifying launcher & notebook SHA match. |
| **RSK-3B-03** | Scope creep pulling Stage 3C (`Single Job Profile` runtime/UI) or Stage 4 (`Fair Benchmark` / expert metrics) into Stage 3B PR | **MEDIUM** | Medium | Lock exact `34 MODIFY + 6 CREATE` file inventory (`11_EXACT_IMPLEMENTATION_SCOPE_AND_FILE_INVENTORY.md`); classify Single Job runtime as `DEFER_TO_STAGE_3C` and Evaluation/Benchmark runtime as `DEFER_TO_STAGE_4`. |
| **RSK-3B-04** | Unpinned Hugging Face model revisions drift between CPU contract design and future GPU execution (`Gate C-1`) | **MEDIUM** | Medium | Support explicit `model_revision` / `tokenizer_revision` fields in `DH-3B-05`/`07` now; record `UNPINNED (External HF check prerequisite)` until Tech Lead decides pinning timing (`HD-3B-03`). |
| **RSK-3B-05** | Changing `promoteModel` Gate 2 (rejecting ephemeral `gpu-worker://`) or `registerModelVersion` (`piiScanPassed: false`) breaks existing `training.service.spec.ts` assertions or historical `ModelVersion` reads | **MEDIUM** | Medium | Keep all 7 historical `ModelVersion` rows untouched & readable; update `training.service.spec.ts` to cover both fail-closed rejection and valid durable S3 promotion. |
| **RSK-3B-06** | `ExportService` split enforcement rejects small datasets (`< 3` candidate groups) when `val` or `test` is empty | **LOW** | Medium | Define explicit small-corpus handling policy (`HD-3B-02`) — fail closed for `REAL_TRAINING` when `train` is empty, emit explicit warning when `val` is empty on tiny datasets. |

---

## 2. Required Human Decisions Before Codex Begins Stage 3B Implementation (`HD-3B-01` – `HD-3B-06`)

| Decision ID | Decision Topic | Options & Recommendation | Impact if Deferred / Unapproved | Tech Lead Decision (`2026-12-20`) |
|---|---|---|---|---|
| **`HD-3B-01`** | **Exact Stage 3B Implementation Scope & File Inventory Approval** (`DH-3B-01`–`DH-3B-08`, `34 MODIFY + 6 CREATE`, zero schema/dep changes) | • **Option A (Recommended):** Approve exact `34 MODIFY + 6 CREATE` inventory in `11_EXACT_IMPLEMENTATION_SCOPE_AND_FILE_INVENTORY.md` including deferred Stage 3A technical debt (`DH-3B-03`, `DH-3B-04`).<br>• **Option B:** Approve a subset of tasks (specify exact Task IDs). | **BLOCKS** Codex from starting Stage 3B implementation. | **OPTION A SELECTED** *(Execution awaits final checkpoint & separate authorization)* |
| **`HD-3B-02`** | **Dataset Split Ratio Policy & Small-Corpus Floor** (`06_DATASET_VERSIONING_PROVENANCE_AND_SPLIT_CONTRACTS.md`) | • **Option A (Recommended):** Keep existing `80% / 10% / 10%` (`train/val/test`) default with configurable DTO override (`train + val < 1.0`) and exact-hash cross-split leakage rejection.<br>• **Option B:** Switch default to `70% / 15% / 15%`. | Required before finalizing `DH-3B-06` split rules. | **APPROVED — OPTION A** *(Incl. small-corpus no-fabrication & empty-split rules)* |
| **`HD-3B-03`** | **Hugging Face Model Revision Pinning Timing (`R11`)** | • **Option A (Recommended for Offline Stage 3B):** Add `model_revision` / `tokenizer_revision` contract fields & `from_pretrained(..., revision=...)` wiring in Stage 3B with `null` default (offline-safe, zero HF network calls), and require exact pinned SHAs before any future `Gate C-1` GPU run.<br>• **Option B:** Tech Lead supplies exact verified HF commit SHAs now to embed directly in `DH-3B-05`. | Clarifies whether pinned revision values are required inside Stage 3B or at `Gate C-1`. | **APPROVED — OPTION A** *(Unresolved tagged `UNPINNED`; pinned SHAs mandatory before `Gate C-1`)* |
| **`HD-3B-04`** | **CI Workflow Trigger Branches (`.github/workflows/ci.yml` — `UD-08`)** | • **Option A (Recommended):** Add `colab-cpu` job + `-m "not requires_track_b_corpus"` AND add `refactor/datahub-experimentation-rebaseline` to `push`/`pull_request` triggers.<br>• **Option B:** Keep CI triggers on `[main, develop]` only and add `colab-cpu` + Track B marker only. | Required before editing `.github/workflows/ci.yml` (`DH-3B-08`). | **APPROVED — OPTION A** *(Preserves `main`/`develop`; CPU/offline only; no push)* |
| **`HD-3B-05`** | **Isolated Stage 3B Git Branch & Worktree Authorization** | • **Option A (Recommended):** Authorize Codex to create branch `agent/codex/stage-3b-offline-dataset-training-contracts` and isolated worktree `D:/workspaces/interviewx-3b-contracts` from `refactor/datahub-experimentation-rebaseline` (`03b77f0`), keeping `D:/workspaces/interviewx-3a-security` and `D:/workspaces/DH-001-worktree` untouched.<br>• **Option B:** Specify alternative branch/worktree name. | **BLOCKS** Codex workspace creation. | **APPROVED — OPTION A (CONDITIONAL)** *(Must branch from verified `HD-3B-06` `APPROVED_BASE_SHA`)* |
| **`HD-3B-06`** | **Staging/Commit Disposition of These 15 Stage 3B Planning Docs** | • **Option A (Recommended):** Keep the 15 planning docs under `D:/workspaces/interviewx-datahub/docs/rebaseline/datahub-experimentation/stage-3b/` uncommitted during review, then authorize a scoped doc-only commit on `refactor/datahub-experimentation-rebaseline` before creating the Stage 3B worktree so Codex branches cleanly from them.<br>• **Option B:** Leave planning docs untracked and let Codex read them read-only from `D:/workspaces/interviewx-datahub`. | Determines exact base SHA for the Stage 3B worktree. | **APPROVED — OPTION A** *(Antigravity records edits; Codex verifies & commits 15 docs after separate approval; no push)* |

---

## 3. Tech Lead Separation of Duties & Authorization Status (`2026-12-20`)

- **Decision Authority:** Tech Lead (Accepted Stage 3A Baseline: `03b77f0dffb8d5e7ecb4317aa0d69eeb56c72fd5`, `STAGE_3A_CLOSURE_VERIFIED`).
- **Separation of Duties:**
  - **Antigravity:** Decision-Recording Edit Owner (authorized ONLY for targeted edits in existing docs `06_`, `07_`, `11_`, `12_`, `13_`, `14_`) and future Independent Cross-Reviewer.
  - **Codex:** Independent Documentation Verification & `HD-3B-06` Checkpoint Commit Owner (`docs(governance): record Stage 3B planning and human decisions`), and future Stage 3B Implementation Owner subject to separate execution authorization.
- **Explicit Status Boundaries:**
  - Human policy decisions (`HD-3B-01`–`HD-3B-06` Option A): **APPROVED / SELECTED**
  - Six-document decision-recording edits: **AUTHORIZED & APPLIED**
  - Documentation-only checkpoint (`HD-3B-06`): **AWAITING SEPARATE CODEX EXECUTION APPROVAL**
  - Worktree creation (`HD-3B-05`): **CONDITIONALLY APPROVED** *(blocked until verified `HD-3B-06` `APPROVED_BASE_SHA`)*
  - Stage 3B implementation execution (`DH-3B-01`–`DH-3B-08`): **NOT YET AUTHORIZED**
  - Git push / Stage 3C+ / `Gate P-6` (DEFERRED) / `Gate C-1`–`C-4`: **NOT AUTHORIZED**
