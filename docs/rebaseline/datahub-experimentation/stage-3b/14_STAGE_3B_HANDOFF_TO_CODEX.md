# 14 — Stage 3B Implementation Handoff to Codex (DECISIONS RECORDED — AWAITING CHECKPOINT & EXECUTION AUTHORIZATION)

> **Handoff Status:** **`HUMAN POLICY DECISIONS RESOLVED (HD-3B-01..HD-3B-06 OPTION A) — NOT YET AUTHORIZED FOR CODEX IMPLEMENTATION EXECUTION`**  
> **Prerequisites Before Activation:**  
> 1. Separate Tech Lead approval for **Codex** to verify and commit the exact 15 Stage 3B planning docs on `refactor/datahub-experimentation-rebaseline` (`HD-3B-06`, commit message: `docs(governance): record Stage 3B planning and human decisions`, **no push**) → produces verified `APPROVED_BASE_SHA`.  
> 2. Separate Tech Lead execution authorization for **Codex** to create the isolated worktree (`HD-3B-05`) from `APPROVED_BASE_SHA` and execute `DH-3B-01`–`DH-3B-08` (`34 MODIFY + 6 CREATE`, `HD-3B-01`).  
> **Prepared By:** Antigravity (Planning, Decision-Recording Edit Owner & Independent Cross-Reviewer)  
> **Intended Owner:** Codex (Documentation Checkpoint Owner & Future Exclusive Stage 3B Implementation Owner)  
> **Current Integration Reference:** `refactor/datahub-experimentation-rebaseline` @ `03b77f0dffb8d5e7ecb4317aa0d69eeb56c72fd5` *(Stage 3B worktree MUST branch from verified `HD-3B-06` `APPROVED_BASE_SHA`)*

---

## 1. Approved Proposed Isolated Git Branch & Worktree (`HD-3B-05` — CONDITIONAL ON VERIFIED `HD-3B-06` CHECKPOINT)

- **Approved Proposed Branch (`HD-3B-05` Option A):** `agent/codex/stage-3b-offline-dataset-training-contracts`
- **Approved Proposed Isolated Worktree (`HD-3B-05` Option A):** `D:/workspaces/interviewx-3b-contracts`
- **Pre-Condition (`HD-3B-06` Option A):** Do **NOT** create the branch or worktree until the 15-doc checkpoint commit on `refactor/datahub-experimentation-rebaseline` is completed and verified as `<APPROVED_BASE_SHA>`.
- **Proposed Command (for authorized execution ONLY after verified `HD-3B-06` checkpoint & separate implementation authorization):**
  ```powershell
  git -C D:/workspaces/interviewx-datahub worktree add -b agent/codex/stage-3b-offline-dataset-training-contracts D:/workspaces/interviewx-3b-contracts <APPROVED_BASE_SHA>
  ```
- **STRICT PROHIBITIONS:**
  - **DO NOT** reuse, modify, reset, or delete `D:/workspaces/interviewx-3a-security` (`agent/codex/stage-3a-security-containment @ 31dd73b`).
  - **DO NOT** reuse, modify, reset, or delete `D:/workspaces/DH-001-worktree` (`agent/codex/DH-001-baseline-technical-audit @ d6264a8`).

---

## 2. Scoped Task List & Exact File Boundaries (`HD-3B-01` Option A Selected — Execution NOT YET AUTHORIZED)

### 2.1 Authorized Tasks (`DH-3B-01` – `DH-3B-08`)
1. **`DH-3B-01`:** Global `services/ai-service/tests/conftest.py` offline isolation (`.env` disabled, client sockets denied), pytest markers in `pyproject.toml`, fix `test_stage4_semantic_intent.py:99`, split mandatory dual-flag/`PENDING_REVIEW` checks from `@pytest.mark.requires_track_b_corpus` in `test_authentic_pipeline_m3.py`.
2. **`DH-3B-02`:** Fix `services/ai-service/src/routers/interview_datasets.py:173` `LanguageConsistencyValidator.validate_text(LanguageValidationRequest(...))` TypeError (`R09`) + unit tests.
3. **`DH-3B-03`:** Update `infra/colab/test_gpu_generation.py` & `test_gpu_training_worker.py` to use `GPU_TRAINING_WORKER_TOKEN` fixtures; sync `EXPECTED_WORKER_SHA256` across `InterviewX_GPU_Training_Worker.ipynb` and `interviewx_gpu_training_worker.py` (LF-consistent); add `infra/colab/conftest.py`.
4. **`DH-3B-04`:** Remove `'interviewx_internal_service_secret_key_2026'` fallback from the 7 backend outbound services (`authentic-*.service.ts`, `documents.service.ts`, `synthetic.service.ts`); change `services/ai-service/src/config.py:30` default to `""` and enforce fail-closed empty-key + worker-token rejection across AI routers; add focused tests.
5. **`DH-3B-05`:** Implement deterministic `MODEL_COMPATIBILITY_REGISTRY` (`base_models.py`, `supported-models.ts`, `gpu_training_worker.py`), per-family native EOT/EOS & `attention_mask` checks (zero blind EOS append), optional `model_revision`/`tokenizer_revision` pass-through, and explicit `UNVERIFIED` tagging for Cloud Gemini IDs (`R28`).
6. **`DH-3B-06`:** Wire frozen `splits/train.jsonl` + `splits/val.jsonl` (never `splits/test.jsonl`) from `manifest.json` into `TrainingRunnerService` & `gpu_training_worker.py` (`eval_dataset`), fix `_ProgressCallback.on_log` to record `eval_loss`, and add exact-hash cross-split leakage rejection + split SHA-256 manifest fields in `export.service.ts`.
7. **`DH-3B-07`:** Capture `effective_config` + `worker_source_sha256` + `artifact-manifest.json` (SHA-256 per file, zero secrets) in `gpu_training_worker.py`; default `registerModelVersion` `piiScanPassed: false`; harden `promoteModel` Gate 2 (reject ephemeral `gpu-worker://` for `PRODUCTION`, verify durable S3 artifact) & scope Gate 4 to linked export lineage.
8. **`DH-3B-08`:** Update `.github/workflows/ci.yml` to add `colab-cpu` job, `-m "not requires_track_b_corpus"` filter, and `refactor/datahub-experimentation-rebaseline` to `push`/`pull_request` triggers while preserving `main` & `develop` (`HD-3B-04` Option A).

### 2.2 Exact File Inventory Reference
- **Allowed `MODIFY` (`34` exact files) & `CREATE` (`6` exact files):** Strictly as listed in `11_EXACT_IMPLEMENTATION_SCOPE_AND_FILE_INVENTORY.md` Section 2. Zero wildcards.
- **Strictly Prohibited:** `apps/frontend/**`, `apps/backend/prisma/**`, `data/**`, `package.json`, `bun.lock`, `requirements*.txt`, `docker-compose.yml`, `.env.example`, `apps/backend/src/{auth,consent,queue}/**`, `AGENTS.md`, `docs-interviex/**`, all baseline/Stage 3A reports & archives, `D:/workspaces/interviewx-3a-security`, `D:/workspaces/DH-001-worktree`.
- **Prohibited Operations:** GPU runs (`Gate C-1`), paid API calls (`Gate C-2`), external publishing (`Gate C-3`), `git push`, `git merge`, deployment, image rebuild, Stage 3C/4/5/6/7/8 work.

---

## 3. Diagram 10 — Antigravity-to-Codex Handoff & Approval Gates

```mermaid
flowchart LR
    AGY_PLAN["EXISTING NOW: Antigravity\nStage 3B Preparation & 15 Planning Docs\n(Uncommitted in stage-3b/)"]
    TL_GATE1{"Human Tech Lead\nApproval Gate\n(HD-3B-01..HD-3B-06)"}
    CDX_IMPL["PROPOSED STAGE 3B: Codex\nIsolated Worktree D:/workspaces/interviewx-3b-contracts\n(DH-3B-01..DH-3B-08 + Offline Tests)"]
    CDX_HAND["Codex Return Handoff\n(STAGE_3B_CODEX_RETURN_HANDOFF.md\n+ Raw Outputs + Zero Secrets)"]
    AGY_REV["Antigravity Independent\nCross-Review\n(Audit Diff + Re-Run Offline Suites)"]
    TL_GATE2{"Human Tech Lead\nStage 3B Acceptance &\nSeparate Git Merge Gate"}
    NEXT["DEFERRED: Separate Gate P-3C\n(NOT AUTHORIZED)"]

    AGY_PLAN --> TL_GATE1
    TL_GATE1 -->|"Approved Scope Only"| CDX_IMPL
    CDX_IMPL --> CDX_HAND --> AGY_REV --> TL_GATE2
    TL_GATE2 -.->|"Separate Approval Only"| NEXT
```

---

## 4. Mandatory Return Handoff & Stop Protocol (When Authorized)

Upon completing `DH-3B-01`–`DH-3B-08` in `D:/workspaces/interviewx-3b-contracts`, **Codex MUST STOP** (do NOT merge, push, deploy, or start Stage 3C) and produce `docs/rebaseline/datahub-experimentation/handoffs/STAGE_3B_CODEX_RETURN_HANDOFF.md` containing:
1. Exact worktree path, branch, base SHA, HEAD SHA, and `git diff --stat`.
2. Exact 1:1 compliance proof against the `34 MODIFY + 6 CREATE` file inventory.
3. Exact offline commands executed and raw pass/fail/deselected outputs (Backend, AI Service, Colab CPU, Authentic Invariants) with zero secrets.
4. Preservation hash check (25 raw Track A files, 72 `data/` files, `prisma/`, `apps/frontend/`, protected worktrees).
5. Updated acceptance matrix (`AC-3B-01`–`AC-3B-18`) ready for Antigravity independent cross-review and Tech Lead acceptance.
