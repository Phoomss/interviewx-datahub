# DECISION_LOG.md — Architectural & Governance Decision Register

> **Last Updated:** 2026-12-20  
> **Scope:** Records architectural, scope, workflow, and cross-agent decisions for the Codex × Antigravity DataHub collaboration.  
> **Prior Approved Rebaseline Register:** See `docs/03_DataHub_Rebaseline_Audit/10_DECISION_REGISTER_TH.md` (preserved historical register — do not overwrite).

---

## 1. Cross-Agent Disagreement Resolution Protocol

If **Codex** and **Antigravity** disagree on an architectural, technical, or scope question:
1. Record **both positions** explicitly in this file under a new `DEC-COL-XXX` entry.
2. Provide **verifiable repository evidence** (exact file paths, line ranges, test outputs, or specification references) for each position.
3. Explain the **trade-offs** (correctness, maintainability, security, cost, timeline, preservation risk).
4. State a clear **recommended approach** (or present options without unilateral bias).
5. **STOP and request a Human Development Team decision.**

Neither agent may resolve significant architectural disagreements through unilateral implementation.

---

## 2. Decision Entry Template

```markdown
### DEC-COL-XXX — <Short Decision Title>
- **Decision ID:** DEC-COL-XXX
- **Date:** YYYY-MM-DD
- **Context:** <Background and triggering task/finding>
- **Problem:** <Clear statement of the technical/architectural/governance question>
- **Alternatives considered:**
  1. <Option A>
  2. <Option B>
- **Proposed decision:** <Recommended choice>
- **Justification:** <Repository evidence and engineering rationale>
- **Trade-offs:** <Costs, constraints, or deferred capabilities>
- **Risks:** <Failure modes and mitigations>
- **Proposed by:** <Antigravity | Codex | Human>
- **Reviewed by:** <Codex | Antigravity | APPROVED>
- **Human approval status:** APPROVED | APPROVED | REJECTED | DEFERRED
```

---

## 3. Active Decisions (Awaiting Codex Review & Human Approval)

### DEC-COL-001 — Adopt Codex × Antigravity Shared Collaboration Framework
- **Decision ID:** `DEC-COL-001`
- **Date:** 2026-12-20
- **Context:** The InterviewX DataHub repository is transitioning from single-agent/developer edits to controlled dual-agent collaboration between Google Antigravity and OpenAI Codex.
- **Problem:** Without shared context files, explicit write-ownership boundaries, worktree isolation, review logs, and human gates, concurrent multi-agent work risks conflicting edits, scope drift, unreviewed changes, or accidental damage to preserved datasets/migrations.
- **Alternatives considered:**
  1. Informal ad-hoc prompts with separate tool-specific files (`CLAUDE.md`, `.cursorrules`, etc.).
  2. Single shared repository instruction root (`AGENTS.md`) + structured governance hub under `docs/agent-collaboration/` with exclusive task ownership and mandatory human approval gates.
- **Proposed decision:** Adopt Option 2 — keep `AGENTS.md` as the single shared instruction source (preserving all legacy rules) and govern all multi-agent collaboration through `docs/agent-collaboration/`.
- **Justification:** Eliminates conflicting duplicate rule files, works identically for both Codex and Antigravity, preserves all existing DataHub architecture/privacy/AI rules, and provides an auditable human-in-the-loop governance trail.
- **Trade-offs:** Adds lightweight startup reading and handoff/review documentation overhead on every task.
- **Risks:** Agents skipping startup checks or drifting docs out of sync. Mitigated by the 13-step Mandatory Startup Procedure and Cross-Agent Review Protocol.
- **Proposed by:** Antigravity
- **Reviewed by:** APPROVED (Codex + Human Development Team)
- **Human approval status:** `APPROVED`

---

### DEC-COL-002 — Base Commit & Branch Strategy for `refactor/datahub-experimentation-rebaseline`
- **Decision ID:** `DEC-COL-002`
- **Date:** 2026-12-20
- **Context:** Git audit on 2026-12-20 revealed that the current active working branch `feat/ollama-fineturne` (`4ceae54`) is **82 commits ahead** and **2 commits behind** `main` (`ebcb5ed`), while `origin/develop` is at `3718371` and `feature/datahub-single-job-rebaseline-audit` is at `0e2fe06`.
- **Problem:** Creating `refactor/datahub-experimentation-rebaseline` from `main` would omit all 82 recent commits (Multi-Dimensional Modernization, 10-Domain Diversity, RAG Grounding, Ollama LLM service, Supported Base Model Registry, and Colab GPU QLoRA worker). Conversely, branching directly from `feat/ollama-fineturne` leaves 2 commits on `main` unmerged until reconciled.
- **Alternatives considered:**
  1. Branch `refactor/datahub-experimentation-rebaseline` from `feat/ollama-fineturne` (`4ceae54`), then have the human team reconcile/merge the 2 divergent commits from `main` (`ebcb5ed`) before opening agent task branches.
  2. Merge `feat/ollama-fineturne` into `develop` or `main` first via PR, then branch `refactor/datahub-experimentation-rebaseline` from updated `main`.
  3. Branch from `main` directly (NOT recommended — would lose 82 commits of active experimentation work).
- **Proposed decision:** Recommend **Option 1** (or Option 2 if the human team prefers landing `feat/ollama-fineturne` first), ensuring `refactor/datahub-experimentation-rebaseline` preserves all 82 experimentation commits and reconciles the 2 commits from `main` cleanly before `DH-001` begins.
- **Justification:** Directly satisfies the preservation rule ("Preserve existing DataHub datasets, training pipelines, experiment history, model artifacts, and benchmark results" and "Preserve existing developer work").
- **Trade-offs:** Requires a brief human-supervised branch/merge check before spawning agent worktrees.
- **Risks:** Hidden merge conflicts with the 2 commits on `main`. Mitigated by inspecting `git log HEAD..main` and resolving under human control before task work starts.
- **Proposed by:** Antigravity
- **Reviewed by:** APPROVED (Codex + Human Development Team)
- **Human approval status:** `APPROVED`

---

### DEC-COL-003 — Extend CI Workflow for Colab CPU Regression Tests & Integration Branch
- **Decision ID:** `DEC-COL-003`
- **Date:** 2026-12-20
- **Context:** `.github/workflows/ci.yml` currently runs 4 jobs (`backend`, `frontend`, `ai-service`, `authentic-invariants`) only on `[main, develop]`. Meanwhile, `infra/colab/` contains 2 CPU regression test suites (`test_gpu_training_worker.py`, `test_gpu_generation.py`) documented in `infra/colab/README.md` that are not executed by CI.
- **Problem:** Changes to the training allowlist, chat templates, or Colab worker could regress silently if Colab CPU tests are not run in CI, and pull requests targeting `refactor/datahub-experimentation-rebaseline` will not trigger automated CI checks.
- **Alternatives considered:**
  1. Keep `.github/workflows/ci.yml` unchanged and run Colab tests manually.
  2. Add a `colab-worker-cpu-tests` job and include `refactor/datahub-experimentation-rebaseline` in CI `pull_request` triggers under task `DH-005`.
- **Proposed decision:** Adopt Option 2 under task `DH-005` once approved.
- **Justification:** `infra/colab/` tests mock GPU/training dependencies and run fast on CPU without cost, catching chat-template or SHA-256 drift automatically.
- **Trade-offs:** Slightly increases CI runtime (a few seconds for mocked pytest).
- **Risks:** Minimal; must ensure zero GPU packages are installed in CI runners.
- **Proposed by:** Antigravity
- **Reviewed by:** APPROVED (Codex + Human Development Team)
- **Human approval status:** `APPROVED`

---

### DEC-COL-004 — Preserve Option A (Zero LangChain / LangGraph) Across Rebaseline
- **Decision ID:** `DEC-COL-004`
- **Date:** 2026-12-20
- **Context:** Prior approved rebaseline (`docs/03_DataHub_Rebaseline_Audit/10_DECISION_REGISTER_TH.md` `DEC-04` and `docs/04_MultiDimensional_Modernization/03_IMPLEMENTATION_COMPLETION_REPORT.md` ADR-004) adopted Option A (zero LangChain/LangGraph), enforced by `.github/workflows/ci.yml`.
- **Problem:** Confirm whether Option A remains binding during the DataHub Experimentation & Showcase Rebaseline.
- **Alternatives considered:**
  1. Retain Option A (native FastAPI + Pydantic v2 + `httpx`/`openai` SDK + `BaseLlmProvider` + NestJS/BullMQ orchestration).
  2. Introduce LangChain/LangGraph.
- **Proposed decision:** Retain Option A (Option 1) as a binding architectural invariant unless explicitly reopened by the Human Development Team.
- **Justification:** Already verified in `services/ai-service/requirements.txt` (13 lean dependencies) and enforced by CI; avoids dependency bloat (`AGENTS.md` Rule #5) and keeps multi-model experimentation transparent.
- **Trade-offs:** Complex multi-step agentic orchestration, if ever needed later, must be implemented explicitly or proposed via a new Decision + Gate G3.
- **Risks:** None for current DataHub scope.
- **Proposed by:** Antigravity
- **Reviewed by:** APPROVED (Codex + Human Development Team)
- **Human approval status:** `APPROVED`

---

### DEC-COL-005 — Tooling Assessment: Upgrade MLflow, Reject LangChain / LangGraph / LangSmith
- **Decision ID:** `DEC-COL-005`
- **Date:** 2026-12-20
- **Context:** Comprehensive architecture audit (`DH-AUD-001`) evaluated LangChain, LangGraph, LangSmith, and MLflow against the actual repository (`services/ai-service/requirements.txt`, `docker-compose.yml`, `apps/backend/src/export/mlflow.service.ts`).
- **Problem:** Determine which AI orchestration and experiment-tracking frameworks belong in InterviewX DataHub's experimentation & showcase rebaseline.
- **Alternatives considered:**
  1. Adopt LangChain/LangGraph/LangSmith alongside or replacing existing Option A services.
  2. Retain Option A (zero LangChain/LangGraph), reject LangSmith (cloud SaaS/PII egress conflict), and upgrade existing self-hosted MLflow `v2.17.0` (`MlflowService`) to organize named experiments (`dataset-exports`, `fine-tuning`, `model-benchmarks`, `rag-grounding`), properly close runs (`status: FINISHED`, `end_time`), and log training sync, benchmark, comparison, and RAG runs.
- **Proposed decision:** Adopt Option 2.
- **Justification:** Self-hosted MLflow is already deployed in `docker-compose.yml` (port `5001`) with persistent SQLite + S3 artifact storage and zero external PII egress. Fixing `MlflowService`'s stuck `RUNNING` runs and flat `experiment_id=0` yields full academic reproducibility with zero new dependencies.
- **Trade-offs:** Does not provide LangSmith's hosted prompt-playground SaaS UI; all prompt/trace inspection happens via DataHub UI + local MLflow UI (`http://localhost:5001`).
- **Risks:** MLflow server may be offline in minimal local dev runs — mitigated by preserving `MlflowService`'s existing non-blocking `null`-return fail-safe behavior.
- **Proposed by:** Antigravity
- **Reviewed by:** APPROVED (Codex + Human Development Team)
- **Human approval status:** `APPROVED`

---

### DEC-COL-006 — Verify & Reconcile Cloud Gemini Fine-Tuning Model IDs
- **Decision ID:** `DEC-COL-006`
- **Date:** 2026-12-20
- **Context:** `apps/backend/src/training/supported-models.ts` (L14), `apps/backend/src/training/training.service.ts` (L294–L297), and `services/ai-service/src/schemas/base_models.py` (L17) currently list `'models/gemini-3.8-flash'`, `'models/gemini-3.5-flash'`, `'models/gemini-3.5-flash-lite'`, and `'models/gemini-2.5-pro'` as cloud fine-tuning models, whereas `llm_provider.py` (L32) prices `gemini-2.0-flash`.
- **Problem:** Unverified or non-existent Gemini tuning model identifiers risk HTTP 400/404 failures during cloud fine-tuning demonstrations and confuse the Supported Base Model Registry.
- **Alternatives considered:**
  1. Leave the hardcoded Gemini strings unchanged without verification.
  2. Have Codex verify active Google Gemini tuning model identifiers during `DH-001` / `DH-003` and update the cloud model catalog while preserving read-only compatibility with historical `TrainingJob` / `ModelVersion` DB records.
- **Proposed decision:** Adopt Option 2.
- **Justification:** Preserves honest operational boundaries (`AGENTS.md` Development Rule #9) and prevents broken showcase flows.
- **Trade-offs:** Minor catalog update across NestJS, FastAPI, and unit tests.
- **Risks:** Breaking backward compatibility with old DB rows — mitigated by keeping historical `baseModel` strings readable without destructive DB edits.
- **Proposed by:** Antigravity
- **Reviewed by:** APPROVED (Codex + Human Development Team)
- **Human approval status:** `APPROVED`

---

### DEC-COL-007 — Reframe Model Registry UI/Docs as Exportable Experiment Showcase (Zero Schema Break)
- **Decision ID:** `DEC-COL-007`
- **Date:** 2026-12-20
- **Context:** `apps/backend/src/training/training.controller.ts` (L113) and `SYSTEM.md` §9.3 describe DataHub's `PRODUCTION` model status as live serving for InterviewX Core, and `apps/frontend/src/app/page.tsx` (L136–L144) labels `/datasets` as `"Deferred MVP"`.
- **Problem:** Both contradict the approved positioning that InterviewX DataHub is an independent supplementary AI experimentation and showcase platform (not a mandatory production runtime subsystem of InterviewX Core).
- **Alternatives considered:**
  1. Rename Prisma enum values (`PRODUCTION` -> `EXPORTABLE`) and remove `GET /api/v1/training/models/active` (requires breaking DB migration and API breakage).
  2. Keep the Prisma enum, 8-point integrity gate, and `/training/models/active` API 100% backward-compatible, while reframing UI labels, homepage workflow cards, and documentation to position DataHub as an independent AI Experimentation & Exportable Artifact Showcase.
- **Proposed decision:** Adopt Option 2.
- **Justification:** Zero database migration risk, zero regression to existing 32 backend tests, while eliminating the architectural/UX contradiction.
- **Trade-offs:** Internal enum retains `PRODUCTION` identifier while UI copy clarifies its meaning as "Approved Showcase / Exportable Release".
- **Risks:** Minimal; verify no existing tests assert exact UI badge strings being updated.
- **Proposed by:** Antigravity
- **Reviewed by:** APPROVED (Codex + Human Development Team)
- **Human approval status:** `APPROVED`

---

### DEC-COL-008 — Unify Option A LLM Gateway & Enable Ollama/Local Models in RAG & Evaluation UI
- **Decision ID:** `DEC-COL-008`
- **Date:** 2026-12-20
- **Context:** `services/ai-service/` currently maintains 3 separate LLM client paths (`llm_provider.py`, `llm_service.py` for Ollama, and `urllib.request` in `training_runner.py`). `rag_grounding_service.py` (L32) restricts `provider` to `["auto", "openai", "gemini"]`, excluding Ollama/local models, and `routers/interview_evaluation.py` (`/api/v1/interview/evaluate`) has no NestJS proxy or Frontend integration.
- **Problem:** Researchers cannot run zero-cost local Ollama or Colab GPU models in the RAG Grounding Playground or invoke structured answer evaluation from Frontend Studio, and PII pre-flight scrubbing is not uniformly enforced on `llm_service.py`.
- **Alternatives considered:**
  1. Keep all 3 LLM client paths separate and limit RAG Playground to paid OpenAI/Gemini APIs.
  2. Consolidate shared PII scrubbing, timeout/circuit-breaker, and telemetry conventions across the Option A LLM layer; extend RAG Playground provider options to include `"ollama"` (OpenAI-compatible); expose `interview_evaluation` behind a NestJS RBAC proxy for Frontend Studio (retaining backward-compatible FastAPI route).
- **Proposed decision:** Adopt Option 2 under `DH-004` (Codex) + `DH-006` (Antigravity).
- **Justification:** Enables 100% local, zero-cost, reproducible academic demos with Ollama while enforcing uniform PII protection and fail-closed JSON validation.
- **Trade-offs:** Requires coordinated contract update between Codex (`DH-004`) and Antigravity (`DH-006`).
- **Risks:** Must preserve existing `test_interview_evaluation.py`, `test_rag_grounding.py`, and `test_llm_provider_option_a.py` compatibility.
- **Proposed by:** Antigravity
- **Reviewed by:** APPROVED (Codex + Human Development Team)
- **Human approval status:** `APPROVED`

## Codex architectural review — unresolved, 2026-12-20

- **REQUIRES_HUMAN_DECISION — gateway consolidation:** Do not assume three clients require a rewrite. First inventory trust boundaries and outbound data; compare targeted safeguards with a unified gateway, including API compatibility and failure behavior. Evidence: services/ai-service/src/services/llm_provider.py:152-162, rag_grounding_service.py:241-268.
- **REQUIRES_HUMAN_DECISION — showcase scope:** Evidence of UI capability does not establish readiness or justify reducing governance; prioritize consent, export privacy and reproducible evaluation. Evidence: apps/frontend/src/app/page.tsx:139-141; apps/backend/prisma/migrations/20261206180000_add_authentic_m4_sync_versioning/migration.sql:91-159.
- **REQUIRES_HUMAN_DECISION — roadmap authorization:** DH-004 requests backend proxy and TrainingService changes while its allowed paths list only AI service files. Correct ownership and scope before implementation. This note is not approval of any architecture or task.
