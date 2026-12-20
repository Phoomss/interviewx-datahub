# TASK_BOARD.md — Shared Multi-Agent Task Board

> **Board Status:** `READY` (Initial Rebaseline Backlog — Awaiting Human Approval before starting DH-001+)  
> **Last Updated:** 2026-12-20  
> **Integration Branch (APPROVED):** `refactor/datahub-experimentation-rebaseline`

---

## 1. Supported Task States

| State | Meaning |
|---|---|
| `BACKLOG` | Identified future work; not yet scoped for approval |
| `PROPOSED` | Scoped and proposed by an agent; awaiting human approval |
| `READY` | Human-approved scope, paths, and branch; ready for assigned agent to begin |
| `IN_PROGRESS` | Actively being executed by the assigned agent in an isolated worktree |
| `BLOCKED` | Halted due to missing dependency, file ownership conflict, or open decision |
| `REVIEW_REQUIRED` | Implementation finished and handoff recorded in `HANDOFF.md`; awaiting peer agent review |
| `CHANGES_REQUESTED` | Reviewing agent logged blocking findings in `REVIEW_LOG.md`; returned to assigned agent |
| `VERIFIED` | Cross-agent review passed (`APPROVED` / `APPROVED_WITH_NOTES`) and required checks executed |
| `HUMAN_APPROVAL_REQUIRED` | Ready for Human Development Team gate review (commit, merge, schema, model, or acceptance) |
| `APPROVED` | Explicitly approved by the Human Development Team |
| `MERGED` | Merged into the approved integration/target branch with human authorization |
| `CLOSED` | Completed, verified, merged, and archived |

---

## 2. Task Ownership Protocol Rules

1. **Exclusive Write Ownership:** Only the `Assigned agent` may modify implementation files within `Allowed file paths`.
2. **Prohibited Files:** Neither agent may touch any path listed in `Prohibited file paths` (or outside `Allowed file paths`) without stopping and requesting human scope amendment.
3. **No Silent Rewrites:** The `Reviewing agent` must log findings in `REVIEW_LOG.md` and return the task to `CHANGES_REQUESTED` rather than directly editing implementation code.
4. **Status Integrity:** Do not advance a task to `VERIFIED` unless required tests were actually executed and passed. Do not advance to `APPROVED` without explicit Human Development Team sign-off.

---

## 3. Summary Index

| Task ID | Title | Assigned | Reviewer | Priority | Status | Human Approval |
|---|---|---|---|---|---|---|
| `DH-000` | Multi-Agent Collaboration Workflow Setup | Antigravity | Codex | P0 | `HUMAN_APPROVAL_REQUIRED` | `APPROVED` |
| `DH-AUD-001` | Comprehensive DataHub Architecture Audit & Rebaseline Design | Antigravity | Codex | P0 | `REVIEW_REQUIRED` | `APPROVED` |
| `DH-001` | Independent Technical Audit & Baseline Test Verification | Codex | Antigravity | P0 | `PROPOSED` | `APPROVED` |
| `DH-002` | Architecture & Context Documentation Reconciliation | Antigravity | Codex | P1 | `PROPOSED` | `APPROVED` |
| `DH-003` | Multi-Model Training & Registry Contract Hardening | Codex | Antigravity | P1 | `PROPOSED` | `APPROVED` |
| `DH-004` | Evaluation Harness, RAG Grounding & LLM Service Hardening | Codex | Antigravity | P1 | `PROPOSED` | `APPROVED` |
| `DH-005` | Dataset Governance Verification & CI Coverage Expansion | Codex | Antigravity | P1 | `PROPOSED` | `APPROVED` |
| `DH-006` | Experimentation Showcase UX/UI Verification & Polish | Antigravity | Codex | P2 | `PROPOSED` | `APPROVED` |
| `DH-007` | Frontend Automated Test Suite Expansion | Antigravity | Codex | P2 | `PROPOSED` | `APPROVED` |
| `DH-008` | End-to-End Security, Privacy & Independence Audit | Codex | Antigravity | P1 | `BACKLOG` | `APPROVED` |
| `DH-009` | Final Acceptance Testing & Academic Showcase Runbook | Antigravity | Codex | P1 | `BACKLOG` | `APPROVED` |

---

## 4. Detailed Task Specifications

### `DH-000` — Multi-Agent Collaboration Workflow Setup
- **Task ID:** `DH-000`
- **Task title:** Establish Codex × Antigravity Collaborative Development Workflow
- **Objective:** Audit existing instructions, docs, and Git state; update `AGENTS.md` preserving existing rules; create shared collaboration governance docs under `docs/agent-collaboration/` without modifying source code, schemas, datasets, or Git history.
- **Assigned agent:** Antigravity
- **Reviewing agent:** Codex (optional peer audit) + Human Development Team
- **Priority:** P0 (Critical Path)
- **Dependencies:** None
- **Approved scope:** Read-only repository/Git audit + collaboration documentation only (`AGENTS.md`, `docs/agent-collaboration/*.md`).
- **Allowed file paths:** `AGENTS.md`, `docs/agent-collaboration/**`
- **Prohibited file paths:** `apps/**`, `services/**`, `infra/**`, `data/**`, `docs-interviex/**`, `.github/**`, `package.json`, `docker-compose.yml`
- **Acceptance criteria:** All 11 shared collaboration context files created/updated; existing `AGENTS.md` requirements preserved; zero source/schema/dataset modifications; zero unauthorized commits/pushes; handoff logged in `HANDOFF.md`.
- **Required tests:** N/A (documentation-only setup; verify file existence and `git status` shows only collaboration docs modified).
- **Current status:** `HUMAN_APPROVAL_REQUIRED`
- **Related Git branch:** Working tree on `feat/ollama-fineturne` (no branch created or committed APPROVED human authorization)
- **Related commit:** Uncommitted (awaiting explicit human authorization to branch/commit)
- **Human approval status:** `APPROVED`

---

### `DH-AUD-001` — Comprehensive DataHub Architecture Audit & Rebaseline Design
- **Task ID:** `DH-AUD-001`
- **Task title:** Comprehensive Repository Architecture Audit, Feature Classification & Target Rebaseline Design
- **Objective:** Inspect live Backend, Frontend, AI Service, MLflow, Colab GPU Worker, and Prisma architecture; classify all existing features; identify unnecessary production-oriented complexity; define target AI experimentation & showcase scope; evaluate LangChain/LangGraph/LangSmith/MLflow; produce Mermaid target architecture diagrams and independently reviewable implementation tasks; hand off formally to Codex for independent review.
- **Assigned agent:** Antigravity
- **Reviewing agent:** Codex (independent technical review) + Human Development Team
- **Priority:** P0 (Critical Path)
- **Dependencies:** `DH-000`
- **Approved scope:** Read-only repository inspection and documentation updates under `docs/agent-collaboration/**` only; zero modifications to source code, DB schema, datasets, or dependencies.
- **Allowed file paths:** `docs/agent-collaboration/**`
- **Prohibited file paths:** `apps/**`, `services/**`, `infra/**`, `data/**`, `docs-interviex/**`, `.github/**`, `package.json`, `docker-compose.yml`
- **Acceptance criteria:** Evidence-backed `ARCHITECTURE_AUDIT_REPORT.md` covering all 12 audit deliverables (including feature classification, production complexity analysis, LangChain/LangGraph/LangSmith/MLflow assessment, Mermaid target architecture diagrams, prioritized roadmap, and task acceptance criteria); `TASK_BOARD.md`, `DECISION_LOG.md`, and formal `HANDOFF.md` addressed to Codex updated; task marked `REVIEW_REQUIRED`; zero source/schema/data edits.
- **Required tests:** N/A (read-only audit; verify via `git status` that zero application/DB/dependency files were modified).
- **Current status:** `REVIEW_REQUIRED`
- **Related Git branch:** Working tree on `feat/ollama-fineturne` (no commit/branch created APPROVED human authorization)
- **Related commit:** Uncommitted (awaiting Codex review and human authorization)
- **Human approval status:** `APPROVED`

---

### `DH-001` — Independent Technical Audit & Baseline Test Verification
- **Task ID:** `DH-001`
- **Task title:** Independent Technical Audit & Baseline Automated Test Verification
- **Objective:** Perform Codex's independent read-only technical audit of Backend, AI Service, Authentic Pipeline, and Colab CPU regression suites; capture exact live pass/fail metrics, typecheck/lint results, API contract drift, and technical risks.
- **Assigned agent:** Codex
- **Reviewing agent:** Antigravity
- **Priority:** P0 (Critical Path)
- **Dependencies:** `DH-000` (`APPROVED`), `DEC-COL-002` (`APPROVED`)
- **Approved scope:** Read-only code inspection and non-destructive test/lint/typecheck execution (CPU/mocked only; zero GPU or paid API calls); record findings in `HANDOFF.md` and `DECISION_LOG.md`.
- **Allowed file paths:** `docs/agent-collaboration/HANDOFF.md`, `docs/agent-collaboration/DECISION_LOG.md`, `docs/agent-collaboration/TASK_BOARD.md`
- **Prohibited file paths:** `apps/**`, `services/**`, `infra/**`, `data/**`, `docs-interviex/**`, `.env*`
- **Acceptance criteria:** Exact command outputs for backend (`prisma validate`, `typecheck`, `lint`, `bun test src/`), frontend (`typecheck`, `lint`, `bun test src/`), AI service (`pytest`), authentic invariants (`pytest`), and Colab CPU tests (`pytest infra/colab`); prioritized technical finding list handed off to Antigravity.
- **Required tests:** All existing read-only automated test, lint, and typecheck commands (no GPU/cloud runs).
- **Current status:** `PROPOSED`
- **Related Git branch:** `agent/codex/DH-001-baseline-technical-audit` (proposed)
- **Related commit:** `TBD`
- **Human approval status:** `APPROVED`

---

### `DH-002` — Architecture & Context Documentation Reconciliation
- **Task ID:** `DH-002`
- **Task title:** Reconcile `SYSTEM.md`, `docs/README.md`, and `context/` Against Live Codebase
- **Objective:** Fix broken macOS `file:///Users/mac/...` paths in `docs/README.md` and `context/*.md`, and update `SYSTEM.md` and `ARCHITECTURE_BASELINE.md` to accurately reflect 68 Prisma models, 14 migrations, Multi-Dimensional Modernization, 10-Domain Diversity, RAG Grounding, Ollama LLM service, Supported Base Model Registry, and Colab GPU QLoRA worker.
- **Assigned agent:** Antigravity
- **Reviewing agent:** Codex
- **Priority:** P1 (High)
- **Dependencies:** `DH-000` (`APPROVED`), `DH-001` (`VERIFIED`)
- **Approved scope:** Documentation reconciliation only; no application source code changes; never modify `docs-interviex/`.
- **Allowed file paths:** `SYSTEM.md`, `docs/README.md`, `context/**`, `docs/agent-collaboration/**`
- **Prohibited file paths:** `apps/**`, `services/**`, `infra/**`, `data/**`, `docs-interviex/**`, `docs/03_DataHub_Rebaseline_Audit/**`, `docs/03_Product_Direction_Rebaseline_v1.3/**`
- **Acceptance criteria:** Zero hardcoded `/Users/mac/` paths in active docs; model/controller/router/test counts match verified `DH-001` baseline; Codex confirms technical accuracy in `REVIEW_LOG.md`.
- **Required tests:** Link audit across `AGENTS.md`, `SYSTEM.md`, `docs/README.md`, `context/*.md`, and `docs/agent-collaboration/*.md`.
- **Current status:** `PROPOSED`
- **Related Git branch:** `agent/antigravity/DH-002-doc-reconciliation` (proposed)
- **Related commit:** `TBD`
- **Human approval status:** `APPROVED`

---

### `DH-003` — Multi-Model Training & Registry Contract Hardening
- **Task ID:** `DH-003`
- **Task title:** Harden Training Runner, Supported Base Model Registry & Colab Worker Contracts
- **Objective:** Verify and harden end-to-end contracts across NestJS `training/` (`supported-models.controller.ts`, `training.service.ts`), FastAPI `training.py`/`training_runner.py`, and `infra/colab/gpu_training_worker.py` (reconcile cloud Gemini tuning IDs per `DEC-COL-006`, verify Colab artifact persistence vs. `promoteModel()` Gate 2 `AUD-F09`, keep SHA-256 worker/notebook sync, Typhoon 2 / Gemma 2 / Gemma 3 / Llama 3.1 / Qwen 2.5 allowlist parity, fail-closed `DRY_RUN`/`REAL_TRAINING`, and 8-point Model Registry gate).
- **Assigned agent:** Codex
- **Reviewing agent:** Antigravity
- **Priority:** P1 (High)
- **Dependencies:** `DH-001` (`VERIFIED`)
- **Approved scope:** Contract hardening, bug fixes, and automated CPU/unit regression tests for training & model registry modules; no database schema changes unless separately approved via Gate G2; no GPU execution.
- **Allowed file paths:** `apps/backend/src/training/**`, `services/ai-service/src/routers/training.py`, `services/ai-service/src/services/training_runner.py`, `services/ai-service/src/schemas/**`, `services/ai-service/tests/test_training_runner.py`, `services/ai-service/tests/test_supported_models.py`, `services/ai-service/tests/test_gpu_inference.py`, `infra/colab/**`
- **Prohibited file paths:** `apps/frontend/**`, `apps/backend/prisma/**`, `data/authentic/raw/**`, `docs-interviex/**`
- **Acceptance criteria:** Allowlist parity verified across NestJS, FastAPI, and Colab worker; notebook/script SHA-256 check passes; fail-closed error paths covered by automated tests; zero fabricated metrics or checkpoint URIs.
- **Required tests:** `apps/backend` training unit tests + typecheck/lint; `services/ai-service` `test_training_runner.py`, `test_supported_models.py`, `test_gpu_inference.py`; `pytest infra/colab`.
- **Current status:** `PROPOSED`
- **Related Git branch:** `agent/codex/DH-003-training-contract-hardening` (proposed)
- **Related commit:** `TBD`
- **Human approval status:** `APPROVED`

---

### `DH-004` — Evaluation Harness, RAG Grounding & LLM Service Hardening
- **Task ID:** `DH-004`
- **Task title:** Harden Evaluation Harness, RAG Grounding & OpenAI-Compatible LLM Service
- **Objective:** Unify Option A LLM gateway conventions across `llm_provider.py`, `llm_service.py` (add PII pre-flight scrubbing), and `rag_grounding_service.py` (extend provider support to `"ollama"` per `DEC-COL-008`); expose `interview_evaluation` behind a NestJS RBAC proxy; replace the 7 silent `catch {}` blocks in `TrainingService.runRagPlayground()` (`AUD-F08`) with structured `corpusWarnings[]`; enforce fail-closed `NOT_EVALUATED` and Option A zero-LangChain compliance.
- **Assigned agent:** Codex
- **Reviewing agent:** Antigravity
- **Priority:** P1 (High)
- **Dependencies:** `DH-001` (`VERIFIED`)
- **Approved scope:** FastAPI evaluation/RAG/LLM service reliability fixes and mocked unit tests; no live paid API calls; no new external dependencies without Gate G3 approval.
- **Allowed file paths:** `services/ai-service/src/routers/interview_evaluation.py`, `services/ai-service/src/routers/rag_grounding.py`, `services/ai-service/src/services/llm_service.py`, `services/ai-service/src/services/llm_provider.py`, `services/ai-service/src/services/rag_grounding_service.py`, `services/ai-service/src/services/multidimensional_evaluator.py`, `services/ai-service/tests/test_interview_evaluation.py`, `services/ai-service/tests/test_rag_grounding.py`, `services/ai-service/tests/test_llm_provider_option_a.py`, `services/ai-service/tests/test_multidimensional_evaluator.py`
- **Prohibited file paths:** `apps/frontend/**`, `apps/backend/prisma/**`, `services/ai-service/requirements.txt` (unless Gate G3 approved), `docs-interviex/**`
- **Acceptance criteria:** All targeted pytest suites pass without network/paid API calls; Option A zero-LangChain guard passes; fail-closed and PII redaction edge cases covered.
- **Required tests:** `pytest` on evaluation, RAG grounding, Option A provider, and multidimensional evaluator test suites.
- **Current status:** `PROPOSED`
- **Related Git branch:** `agent/codex/DH-004-eval-rag-llm-hardening` (proposed)
- **Related commit:** `TBD`
- **Human approval status:** `APPROVED`

---

### `DH-005` — Dataset Governance Verification & CI Coverage Expansion
- **Task ID:** `DH-005`
- **Task title:** Verify Dataset Governance/Export Safety & Expand CI Checks
- **Objective:** Upgrade `apps/backend/src/export/mlflow.service.ts` per `DEC-COL-005` (`AUD-F06`: named experiments `dataset-exports`, `fine-tuning`, `model-benchmarks`, `rag-grounding`; call `runs/update` `status: FINISHED` + `end_time`; log `syncTrainingJob`, `benchmarkModelVersion`, `compareModelVersion`, and `runRagPlayground` runs); verify Authentic M1–M4 / `DS01–DS06` export safety; and (upon `DEC-COL-003` approval) add `infra/colab` CPU tests and integration branch triggers to `.github/workflows/ci.yml`.
- **Assigned agent:** Codex
- **Reviewing agent:** Antigravity
- **Priority:** P1 (High)
- **Dependencies:** `DH-001` (`VERIFIED`), `DH-003` (`VERIFIED`), `DEC-COL-003` (`APPROVED`)
- **Approved scope:** Backend authentic/export/interview-datasets verification + `.github/workflows/ci.yml` update; zero destructive DB or dataset mutations.
- **Allowed file paths:** `apps/backend/src/authentic/**`, `apps/backend/src/export/**`, `apps/backend/src/interview-datasets/**`, `.github/workflows/ci.yml`
- **Prohibited file paths:** `apps/frontend/**`, `apps/backend/prisma/migrations/**`, `data/authentic/raw/**`, `data/authentic/manifests/**`, `docs-interviex/**`
- **Acceptance criteria:** All authentic, export, and interview-datasets unit tests pass; CI workflow YAML validates cleanly and preserves Option A guard; Track A/B & Separation of Duties invariants verified.
- **Required tests:** `apps/backend` `bun test src/`, `bun run typecheck`, `bun run lint`, `bun run build`; `data/authentic/scripts/test_pipeline_invariants.py`; `pytest infra/colab`.
- **Current status:** `PROPOSED`
- **Related Git branch:** `agent/codex/DH-005-governance-ci-expansion` (proposed)
- **Related commit:** `TBD`
- **Human approval status:** `APPROVED`

---

### `DH-006` — Experimentation Showcase UX/UI Verification & Polish
- **Task ID:** `DH-006`
- **Task title:** Polish Frontend Studio Showcase Flows for Multi-Model & Dataset Experimentation
- **Objective:** Realign `apps/frontend/src/app/page.tsx` (remove stale `"Deferred MVP"` badge on `/datasets`, present 2-pillar Experimentation Lab + Governance showcase per `DEC-COL-007`), decompose the monolithic 1,796-line `apps/frontend/src/app/datasets/page.tsx` into modular components under `components/experimentation/` using `@tanstack/react-query`, unify `config/navigation.ts` with `FloatingNavigationMenu.tsx`, add Benchmark Leaderboard & MLflow deep links, and preserve 6-role RBAC and honest `DRY_RUN`/`NOT_EVALUATED` badges.
- **Assigned agent:** Antigravity
- **Reviewing agent:** Codex
- **Priority:** P2 (Medium)
- **Dependencies:** `DH-003` (`VERIFIED`), `DH-004` (`VERIFIED`)
- **Approved scope:** Frontend components, hooks, and styling under `apps/frontend/src/` consuming approved NestJS REST contracts only (no direct FastAPI calls; no new npm packages without Gate G3).
- **Allowed file paths:** `apps/frontend/src/**`
- **Prohibited file paths:** `apps/backend/**`, `services/**`, `infra/**`, `apps/frontend/package.json` (unless Gate G3 approved), `docs-interviex/**`
- **Acceptance criteria:** Clean `tsc --noEmit`, `next lint`, `next build`; browser walkthrough verified across target routes; zero direct FastAPI calls; honest display of `DRY_RUN` / `NOT_EVALUATED` states.
- **Required tests:** `apps/frontend`: `bun run typecheck`, `bun run lint`, `bun test src/`, `bun run build`, plus browser-based verification screenshots/notes where available.
- **Current status:** `PROPOSED`
- **Related Git branch:** `agent/antigravity/DH-006-showcase-ui-polish` (proposed)
- **Related commit:** `TBD`
- **Human approval status:** `APPROVED`

---

### `DH-007` — Frontend Automated Test Suite Expansion
- **Task ID:** `DH-007`
- **Task title:** Expand Frontend Automated Unit & Component Tests
- **Objective:** Address the frontend test coverage gap (currently 1 test file) by adding targeted tests for API client error handling, RBAC role visibility configs, model registry selection logic, and dataset/quality governance state helpers.
- **Assigned agent:** Antigravity
- **Reviewing agent:** Codex
- **Priority:** P2 (Medium)
- **Dependencies:** `DH-006` (`VERIFIED`)
- **Approved scope:** Test files under `apps/frontend/src/**/__tests__/**` or `*.test.ts(x)`; no dependency additions unless approved via Gate G3.
- **Allowed file paths:** `apps/frontend/src/**/*.test.ts`, `apps/frontend/src/**/*.test.tsx`, `apps/frontend/src/**/__tests__/**`
- **Prohibited file paths:** `apps/backend/**`, `services/**`, `infra/**`, `apps/frontend/package.json` (unless Gate G3 approved)
- **Acceptance criteria:** Meaningful regression tests added and passing via `bun test src/`; zero flaky external network dependencies; `typecheck`, `lint`, and `build` remain green.
- **Required tests:** `cd apps/frontend && bun test src/ && bun run typecheck && bun run lint && bun run build`.
- **Current status:** `PROPOSED`
- **Related Git branch:** `agent/antigravity/DH-007-frontend-tests` (proposed)
- **Related commit:** `TBD`
- **Human approval status:** `APPROVED`

---

### `DH-008` — End-to-End Security, Privacy & Independence Audit
- **Task ID:** `DH-008`
- **Task title:** Full Security, PDPA/PII Privacy & System Independence Audit
- **Objective:** Conduct comprehensive security review covering 6-role RBAC enforcement, PII Vault AES-256-GCM separation & revocation purge, export PII blocking, secret scanning, internal service key enforcement, and verification that DataHub has zero mandatory runtime dependency on InterviewX Core.
- **Assigned agent:** Codex
- **Reviewing agent:** Antigravity
- **Priority:** P1 (High)
- **Dependencies:** `DH-005` (`VERIFIED`), `DH-007` (`VERIFIED`)
- **Approved scope:** Security audit & targeted security regression tests; findings logged in `REVIEW_LOG.md` and `HANDOFF.md`.
- **Allowed file paths:** `docs/agent-collaboration/REVIEW_LOG.md`, `docs/agent-collaboration/HANDOFF.md` (write scope for fixes to be authorized per finding)
- **Prohibited file paths:** Production data, `.env`, `docs-interviex/**`
- **Acceptance criteria:** Zero open `CRITICAL` or `HIGH` security/privacy findings; verified standalone DataHub operation without InterviewX Core.
- **Required tests:** Full security & RBAC backend tests + AI service PII redaction tests + secret hygiene inspection.
- **Current status:** `BACKLOG`
- **Related Git branch:** `agent/codex/DH-008-security-independence-audit` (proposed)
- **Related commit:** `TBD`
- **Human approval status:** `APPROVED`

---

### `DH-009` — Final Acceptance Testing & Academic Showcase Runbook
- **Task ID:** `DH-009`
- **Task title:** Final Acceptance Testing & Academic Demo Readiness Package
- **Objective:** Execute acceptance checklist across all DataHub capabilities (dataset experimentation, synthetic/authentic governance, `DS01–DS06`, multi-model training config/registry, evaluation/RAG grounding, artifact export), update `USER_MANUAL.md` / showcase walkthrough if needed, and prepare final sign-off package for the Human Development Team.
- **Assigned agent:** Antigravity
- **Reviewing agent:** Codex
- **Priority:** P1 (High)
- **Dependencies:** `DH-008` (`VERIFIED`)
- **Approved scope:** Acceptance verification & documentation updates; no paid GPU/API runs without Gate G5.
- **Allowed file paths:** `docs/agent-collaboration/**`, `USER_MANUAL.md`, `README.md`
- **Prohibited file paths:** `apps/**`, `services/**`, `infra/**`, `data/**`, `docs-interviex/**`
- **Acceptance criteria:** All acceptance criteria across `DH-001`–`DH-008` verified; honest known-limitations log updated; ready for Human Gate `G6` merge approval.
- **Required tests:** End-to-end acceptance checklist verification + full CI green status.
- **Current status:** `BACKLOG`
- **Related Git branch:** `agent/antigravity/DH-009-acceptance-showcase` (proposed)
- **Related commit:** `TBD`
- **Human approval status:** `APPROVED`
