# MASTER_PLAN.md — DataHub Experimentation & Showcase Rebaseline Roadmap

> **Document Status:** `APPROVED` (Awaiting Human Development Team Approval)  
> **Last Updated:** 2026-12-20  
> **Integration Branch (APPROVED):** `refactor/datahub-experimentation-rebaseline`

---

## 1. Planning Principles

1. **Incremental Hardening Over Rebuilding:** Preserve all existing DataHub modules, datasets, migrations, experiment tracking, checkpoints, and benchmark results.
2. **Read-Only Audit Before Code Writes:** Confirm actual runtime/test baselines and close documentation drift before modifying production code.
3. **Exclusive Ownership & Clean Dependencies:** Every phase splits cleanly into non-overlapping file paths between Codex (Backend/AI/Pipelines/Tests) and Antigravity (Architecture/Docs/Frontend/Verification).
4. **Human Gates at Every Transition:** No phase transition, schema change, dependency addition, GPU/cloud spend, or branch merge proceeds without explicit human approval (see `APPROVAL_GATES.md`).

---

## 2. Phased Execution Plan

```mermaid
flowchart LR
    P0["Phase 0\nCollaboration Setup\n(Current — Awaiting Approval)"]
    P1["Phase 1\nBaseline Verification &\nBranch Alignment"]
    P2["Phase 2\nTraining, Evaluation &\nDataset Pipeline Hardening"]
    P3["Phase 3\nShowcase UI, Contracts &\nFrontend Test Coverage"]
    P4["Phase 4\nEnd-to-End Verification,\nSecurity & Demo Readiness"]

    P0 -->|"Gate G1: Workflow &\nBranch Approval"| P1
    P1 -->|"Gate G1/G4: Audit\nSign-off"| P2
    P1 -->|"Gate G1: Contract\nFreeze"| P3
    P2 -->|"Cross-Agent Review"| P4
    P3 -->|"Cross-Agent Review"| P4
    P4 -->|"Gate G6: Final\nAcceptance & Merge"| DONE["Approved Integration\nRelease"]
```

### Phase 0 — Multi-Agent Collaboration Setup *(Current Phase — Pending Human Approval)*
- **Objective:** Establish shared repository context, agent roles, task ownership protocol, Git isolation strategy, review/handoff formats, approval gates, and initial task board.
- **Deliverables:** Updated `AGENTS.md` + 10 governance documents in `docs/agent-collaboration/`.
- **Exit Gate:** Human Development Team approves workflow (`G1`) and selects base commit for `refactor/datahub-experimentation-rebaseline` (`DEC-COL-002`).

### Phase 1 — Independent Baseline Verification & Documentation Reconciliation
- **DH-001 (Codex — Read-Only Audit & Baseline Test Run):** Execute existing Backend (`bun test`, `typecheck`, `lint`, `prisma validate`), AI Service (`pytest`), Authentic Invariants (`pytest`), and Colab CPU regression tests (`pytest infra/colab`); produce an evidence-backed technical audit report of failures, warnings, security findings, and contract mismatches.
- **DH-002 (Antigravity — Documentation & Link Reconciliation):** Reconcile `SYSTEM.md`, `docs/README.md`, and `context/00-PROJECT-CONTEXT.md` against the verified live architecture (68 Prisma models, 14 migrations, Colab GPU worker, Typhoon 2 registry, Ollama LLM service, RAG grounding, 10-domain modernization) and eliminate broken macOS `file:///Users/mac/...` links.
- **Exit Gate:** Cross-agent review completed; human team confirms target integration branch and approves Phase 2/3 task scopes.

### Phase 2 — Core Experimentation, Training & Dataset Pipeline Hardening (Codex Lead / Antigravity Review)
- **DH-003 (Codex — Training & Model Registry Contract Alignment):** Verify and harden consistency across NestJS `training/` (including `supported-models.controller.ts`), FastAPI `training.py`/`training_runner.py`, and `infra/colab/gpu_training_worker.py` (strict allowlist sync, fail-closed `DRY_RUN`/`REAL_TRAINING`, MLflow lineage, zero fabricated metrics, Colab SHA-256 sync).
- **DH-004 (Codex — Evaluation, Benchmarking & RAG Grounding Verification):** Audit and harden `interview_evaluation.py`, `rag_grounding.py`, `llm_service.py` (Ollama/OpenAI/Gemini), and fail-closed benchmark comparison paths; add regression tests for error handling, PII pre-flight redaction, and timeout/circuit-breaker behavior.
- **DH-005 (Codex — Dataset Governance, Export Safety & CI Expansion):** Verify Authentic M1–M4 isolation, Quality Stages 2–7, `DS01–DS06` 7-File Core Bundle & 5 AI Export profiles, and (with human approval) extend `.github/workflows/ci.yml` to run `infra/colab` CPU regression tests and trigger on `refactor/datahub-experimentation-rebaseline`.
- **Exit Gate:** Antigravity architecture compliance review (`APPROVED`) + Human approval for any API/CI/schema decisions (`G1`/`G2`/`G3`).

### Phase 3 — Experimentation Showcase UX/UI & Frontend Verification (Antigravity Lead / Codex Review)
- **DH-006 (Antigravity — Showcase UI Polish & Workflow Clarity):** Refine Next.js Studio flows (`/datasets`, `/quality`, `/analytics`, `/`) for clear academic demonstration of dataset experimentation, multi-model training/benchmark comparison, RAG grounding, and authentic governance status without breaking existing RBAC or routes.
- **DH-007 (Antigravity — Frontend Automated Test Suite & Type/Build Verification):** Add automated unit/component tests under `apps/frontend/src/` covering critical experimentation, model registry, quality governance, and RBAC view guards; verify `typecheck`, `lint`, `test`, and `next build`.
- **Exit Gate:** Codex engineering & security review (`APPROVED`) + browser verification where available.

### Phase 4 — Cross-System Integration, Security Audit & Academic Demo Readiness
- **DH-008 (Codex — Security, Privacy & Independence Audit):** Perform end-to-end security & privacy regression check (6-role RBAC enforcement, PII Vault encryption/purge, Track A/B isolation, zero secret leaks, zero mandatory InterviewX Core runtime coupling).
- **DH-009 (Antigravity — Final Acceptance Testing & Showcase Runbook):** Execute end-to-end acceptance checklist across all showcase scenarios (using approved test accounts and local/mocked safe paths; no unapproved paid GPU runs), verify documentation completeness, and prepare final handoff package for human acceptance.
- **Exit Gate:** Human Development Team Final Acceptance (`G6`) and authorized branch merge.

---

## 3. Dependencies & Risk Controls

- **Zero Concurrent File Collisions:** `DH-001`/`DH-002` touch disjoint paths; `DH-003`/`DH-004`/`DH-005` (`apps/backend/`, `services/ai-service/`, `infra/colab/`, `.github/`) are strictly isolated from `DH-006`/`DH-007` (`apps/frontend/`).
- **Contract Freeze Rule:** Any REST/DTO change discovered in `DH-003` or `DH-004` must be documented in `DECISION_LOG.md` and `context/04-API-CONTRACT.md` and approved before `DH-006` consumes it.
- **Cost & Compute Guardrail:** All automated tests use CPU/mocked training dependencies by default. Any live Colab GPU smoke test or paid cloud API benchmark requires explicit Human Gate `G5` approval.
