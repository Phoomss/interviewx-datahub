# TARGET_SCOPE.md — DataHub Experimentation & Showcase Rebaseline Scope

> **Document Status:** `APPROVED` (Awaiting Human Development Team Approval)  
> **Last Updated:** 2026-12-20  
> **APPROVED Integration Branch:** `refactor/datahub-experimentation-rebaseline`

---

## 1. Rebaseline Objective

Consolidate and stabilize **InterviewX DataHub** as a clean, well-documented, reproducible, and independently operable **AI Experimentation & Showcase Platform** supporting:
- Dataset experimentation and generation (Synthetic + Authorized Real + Authentic M1–M4 + Interview `DS01–DS06` + 10-Domain Diversity).
- Multi-model training and fine-tuning (Colab GPU QLoRA worker, Typhoon 2 / Gemma 2 / Gemma 3 / Llama 3.1 / Qwen 2.5, OpenAI, Gemini, Ollama).
- Honest, fail-closed AI evaluation, RAG grounding, and model benchmarking.
- End-to-end experiment tracking, model artifact export, and academic demonstration.

This rebaseline is an **incremental hardening, alignment, and verification effort** on the existing codebase — **NOT** a rebuild or feature purge.

---

## 2. In Scope (For Approved Execution Waves)

1. **Multi-Agent Governance & Repository Alignment:**
   - Establish Codex × Antigravity collaboration workflow, task ownership, Git worktree isolation, review/handoff trails, and human approval gates.
   - Reconcile documentation drift (`SYSTEM.md`, `docs/README.md`, `context/` links and model/route counts) against the live codebase.
   - Audit Git branch convergence (`feat/ollama-fineturne`, `feature/datahub-single-job-rebaseline-audit`, `develop`, `main`) and propose a clean integration path for human approval.
2. **Experimentation & Multi-Model Training Pipeline Reliability:**
   - Verify and harden the Supported Base Model Registry (`apps/backend/src/training/`), FastAPI training/evaluation runners (`services/ai-service/`), Ollama OpenAI-compatible LLM service, and Colab GPU QLoRA worker (`infra/colab/`).
   - Ensure strict contract consistency between NestJS DTOs, FastAPI Pydantic schemas, Colab worker validation, and Frontend Training/Benchmarking UI.
   - Preserve fail-closed semantics (`DRY_RUN` vs. `REAL_TRAINING`, `NOT_EVALUATED` when no real outputs exist, zero fabricated metrics/URLs).
3. **Dataset Experimentation, Quality Governance & Export Integrity:**
   - Preserve and verify Authentic DataHub (M1–M4), Quality Governance (Stages 2–8), Interview Datasets (`DS01–DS06`), Multi-Dimensional Evaluation & Deduplication, and 5 AI Export Profiles + 7-File Core Bundle exports.
   - Maintain strict Track A / Track B separation, PII Vault isolation, consent revocation purge, and Separation of Duties (zero auto-approval).
4. **Showcase UX/UI & Verification Coverage:**
   - Verify and polish showcase/demonstration flows in Next.js Studio (`/`, `/datasets`, `/quality`, `/synthetic`, `/resumes`, `/analytics`, `/consent`, `/taxonomy`) for academic demo clarity.
   - Expand Frontend automated test coverage (currently only 1 test file) and CI coverage (e.g., Colab CPU regression tests and integration branch triggers, pending human approval).
5. **Independent Operability & Security Verification:**
   - Verify DataHub starts and operates cleanly without requiring InterviewX Core runtime services.
   - Verify RBAC across all 6 roles, secret hygiene, and non-destructive migration integrity.

---

## 3. Out of Scope (Explicitly Excluded)

1. **Rebuilding existing working modules** from scratch (Auth, Consent/PII Vault, Documents, Taxonomy, Authentic M1–M4, Quality Stages 2–8, Multi-Dimensional Hub).
2. **Mandatory runtime integration** coupling DataHub and InterviewX Core (no shared runtime DB writes, no synchronous Core dependency on DataHub availability).
3. **Modifying InterviewX Core repository or `docs-interviex/`** original v1.0–v1.2 baseline documents.
4. **Installing LangChain or LangGraph** (violates approved Option A policy and CI guard).
5. **Deleting or mutating preserved datasets, migrations, checkpoints, experiment runs, or benchmark results.**
6. **Executing paid cloud fine-tuning/API runs or GPU training jobs** without explicit human cost & execution approval.
7. **External publishing** of datasets, model checkpoints, or artifacts (e.g., Hugging Face, public buckets) without explicit human authorization.

---

## 4. Preservation Matrix (Must Remain Intact)

| Asset Class | Repository / Runtime Location | Preservation Rule |
|---|---|---|
| Authentic Datasets & Provenance | `data/authentic/` (manifests, licenses, checksums, reports, scripts), PostgreSQL `authentic_*` tables | Zero destructive changes; preserve Track A/B isolation and DB immutability triggers |
| Synthetic & Interview Datasets | PostgreSQL `synthetic_*`, `interview_*` (`DS01–DS06`), `apps/backend/prisma/seed-*.ts` | Preserve existing records, versions, and Separation of Duties (`VALIDATED` != `APPROVED`) |
| Database Migrations & Constraints | `apps/backend/prisma/migrations/` (14 migrations + rollback scripts) | Additive migrations only (requires Human Gate G2); never alter applied migrations |
| Training History & Artifacts | `TrainingJob`, `ModelVersion`, `ModelBenchmark`, MLflow volume, SeaweedFS/MinIO buckets | Never wipe experiment history, checkpoints, or benchmark outputs |
| Colab GPU Worker & Tests | `infra/colab/` (`gpu_training_worker.py`, notebook, SHA-256 sync, tests) | Keep notebook/script/worker SHA-256 lock in sync |
| Original InterviewX Baseline Docs | `docs-interviex/` | Strictly read-only |

---

## 5. Initial Setup Phase Boundary (Current Phase)

During the current setup phase (**before human approval of this collaboration workflow**):
- **Allowed:** Repository audit, Git/doc inspection, updating `AGENTS.md` (preserving existing rules), and authoring `docs/agent-collaboration/*.md`.
- **Prohibited:** Any edits to `apps/`, `services/`, `infra/`, `data/`, `.github/`, Prisma schema/migrations, dependency manifests, Git commits/pushes, or GPU/cloud training execution.
