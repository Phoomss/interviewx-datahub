# AGENTS.md

# InterviewX DataHub

> Shared repository-level instruction source for human developers and collaborative AI agents (**Google Antigravity** and **OpenAI Codex**). Do not duplicate conflicting instructions in tool-specific files.

## Project Overview
InterviewX DataHub is an internal data management, AI experimentation, and showcase platform for collecting, processing, validating, annotating, and preparing Resume / CV / Profile and Interview datasets, as well as supporting multi-model training, fine-tuning, AI evaluation, model benchmarking, experiment tracking, model artifact export, and academic demonstration for **InterviewX** LLM development.

**System Independence Boundary:**
- **InterviewX** is the main research project and end-user application.
- **InterviewX DataHub** is an independent supplementary AI experimentation and showcase platform.
- DataHub is **not** a mandatory production runtime subsystem of InterviewX; both systems must remain independently operable.

## Primary Objective
Build and maintain a reliable Dataset Management and AI Experimentation Platform that starts with Synthetic Data and gradually supports authorized real-world Resume / CV data, Authentic Governance datasets (M1–M4), Interview Domain datasets (`DS01–DS06`), multi-dimensional evaluation, and reproducible multi-model training/benchmarking — while preserving all existing datasets, pipelines, experiment history, model artifacts, and benchmark results.

## Technology Stack

### Frontend
- Next.js (14.x)
- TypeScript
- Tailwind CSS
- shadcn/ui
- TanStack Query / TanStack Table
- Zod

### Backend
- NestJS (10.x)
- TypeScript
- Prisma ORM (5.x)
- PostgreSQL (16)
- Swagger

### AI Service & Training Workers
- Python (3.12+)
- FastAPI
- Pydantic (v2)
- PyMuPDF, python-docx, openpyxl, python-pptx
- Pandas / Polars (where used in pipelines)
- OpenAI-compatible LLM providers (Ollama, OpenAI, Gemini) and self-hosted Colab GPU QLoRA worker (`infra/colab/`)
- **Option A Policy:** No LangChain / LangGraph dependencies in `services/ai-service/requirements.txt` (enforced by CI).

### Infrastructure
- Docker Compose
- Redis (7 / BullMQ)
- MinIO SDK / SeaweedFS S3-Compatible Storage
- MLflow (2.17)
- DVC

### Package Management
- Bun for JavaScript / TypeScript (package manager & runtime)
- Follow the existing Python dependency manager (`requirements.txt` / `requirements-dev.txt` with `.venv` in `services/ai-service/`).

## Architecture Rules

1. NestJS owns core business logic and REST API.
2. FastAPI handles AI and data processing.
3. Next.js communicates with NestJS.
4. PostgreSQL stores structured data.
5. MinIO / SeaweedFS S3 stores documents and artifacts.
6. Redis handles background jobs.
7. Keep services independently maintainable.
8. Use DTOs and schema validation.
9. Do not duplicate business logic between NestJS and FastAPI.
10. Do not introduce mandatory runtime integration between DataHub and InterviewX Core.

## Development Rules

1. Inspect the repository before modifying code.
2. Read only the relevant context files for each task (after completing the Mandatory Agent Startup Procedure below).
3. Follow existing project conventions.
4. Never overwrite existing working functionality without justification.
5. Avoid unnecessary dependencies.
6. Do not hardcode secrets.
7. Write tests for critical business logic.
8. Update documentation when contracts or architecture change.
9. Never use fake data to simulate successful production operations.
10. Keep implementation modular and maintainable.

## Data Privacy Rules

1. Synthetic and real-world data must be distinguishable.
2. Never use real personal data without valid authorization and legal basis.
3. Separate PII from training records.
4. Verify consent and usage permissions before training export.
5. Block PII leakage during dataset export.
6. Maintain audit logs.
7. Support consent withdrawal and data deletion workflows.

## AI Data Rules

1. Validate AI outputs using Pydantic.
2. Never assume extracted information is correct.
3. Preserve extraction provenance.
4. Require human review before approval.
5. Separate synthetic data from real-world data.
6. Prevent train/test data leakage.
7. Never fabricate training or evaluation metrics.

## Safety and Preservation Rules (Multi-Agent Mandatory)

Both agents must preserve:
- Existing authentic datasets and Track A / Track B isolation.
- Existing synthetic datasets.
- Dataset versions and frozen dataset records.
- Dataset provenance and license information.
- Database immutability constraints (triggers and `CHECK` constraints).
- Training history, model checkpoints, model artifacts, and benchmark results.
- Existing developer work.

Hard prohibitions (without explicit human approval):
- Do NOT execute destructive database commands (`DROP`, `TRUNCATE`, `prisma migrate reset`, force schema resets).
- Do NOT trigger expensive GPU training or paid API calls without approval.
- Do NOT upload datasets or model artifacts externally without approval.
- Do NOT expose secrets (`.env`, API keys, vault master keys, JWT secrets).
- Do NOT introduce mandatory runtime coupling between DataHub and InterviewX.

## Multi-Agent Collaboration Protocol (Codex × Antigravity)

This repository uses a controlled multi-agent workflow between **Google Antigravity** (Architecture, Planning, Frontend/UX, Verification & Review) and **OpenAI Codex** (Backend, AI Service, Pipelines, Database, Refactoring, Testing, Security & Review), under final **Human Development Team** authority.

### Mandatory Agent Startup Procedure

At the beginning of every task, each agent MUST:
1. Read `AGENTS.md`.
2. Read `docs/agent-collaboration/PROJECT_CONTEXT.md`.
3. Read `docs/agent-collaboration/TARGET_SCOPE.md`.
4. Read `docs/agent-collaboration/ARCHITECTURE_BASELINE.md`.
5. Read `docs/agent-collaboration/MASTER_PLAN.md`.
6. Read `docs/agent-collaboration/TASK_BOARD.md`.
7. Read `docs/agent-collaboration/DECISION_LOG.md`.
8. Read the latest `docs/agent-collaboration/HANDOFF.md`.
9. Read `docs/agent-collaboration/APPROVAL_GATES.md`.
10. Inspect `git status` and the current branch.
11. Verify the latest approved commit.
12. Confirm task ownership on `TASK_BOARD.md`.
13. Identify conflicting or uncommitted changes.

If required context is missing, inconsistent, or outdated, **stop and report the issue**. Never infer human approval from another agent's recommendation.

### Core Collaboration Guardrails
- **Exclusive Write Ownership:** Only the assigned agent may modify implementation files for an active task, strictly within `Allowed file paths`. Reviewing agents must never silently rewrite implementation code.
- **Git Isolation:** Never modify `main` directly, never force-push, never reset/overwrite another agent's work, never auto-merge task branches, and never commit or push without explicit human authorization. Use isolated Git worktrees per concurrent task branch (`agent/codex/DH-TASK-ID-...` or `agent/antigravity/DH-TASK-ID-...`) off the approved integration branch (`refactor/datahub-experimentation-rebaseline`).
- **Cross-Agent Review & Handoff:** Every significant implementation requires a recorded handoff in `HANDOFF.md` and a cross-agent review in `REVIEW_LOG.md`. Agent review does not replace human approval.
- **Disagreement Escalation:** Record conflicting architectural positions in `DECISION_LOG.md` with repository evidence and trade-offs, then stop for a human decision.

## Workflow

Before implementation:
1. Execute the Mandatory Agent Startup Procedure above.
2. Inspect repository and confirm exclusive task ownership and branch/worktree isolation.
3. Read relevant domain context files from `context/` or `docs/`.
4. Identify dependencies and affected modules.
5. Verify required human approval gates before starting write work.

After implementation:
1. Run tests (report only actually executed tests and real results).
2. Run type checks.
3. Run lint.
4. Verify integration (and browser verification where applicable).
5. Update documentation and `docs/agent-collaboration/HANDOFF.md`.
6. Update `docs/agent-collaboration/TASK_BOARD.md` to `REVIEW_REQUIRED` and report completed work and known issues.

## Context Index

### Multi-Agent Collaboration Hub (`docs/agent-collaboration/`)
- Project Context: [PROJECT_CONTEXT.md](docs/agent-collaboration/PROJECT_CONTEXT.md)
- Target Scope: [TARGET_SCOPE.md](docs/agent-collaboration/TARGET_SCOPE.md)
- Architecture Baseline: [ARCHITECTURE_BASELINE.md](docs/agent-collaboration/ARCHITECTURE_BASELINE.md)
- Agent Responsibilities: [AGENT_RESPONSIBILITIES.md](docs/agent-collaboration/AGENT_RESPONSIBILITIES.md)
- Master Plan: [MASTER_PLAN.md](docs/agent-collaboration/MASTER_PLAN.md)
- Task Board: [TASK_BOARD.md](docs/agent-collaboration/TASK_BOARD.md)
- Decision Log: [DECISION_LOG.md](docs/agent-collaboration/DECISION_LOG.md)
- Handoff Log: [HANDOFF.md](docs/agent-collaboration/HANDOFF.md)
- Review Log: [REVIEW_LOG.md](docs/agent-collaboration/REVIEW_LOG.md)
- Approval Gates: [APPROVAL_GATES.md](docs/agent-collaboration/APPROVAL_GATES.md)

### System & Domain Context (`SYSTEM.md` & `context/`)
- Master System Manual: [SYSTEM.md](SYSTEM.md)
- Project overview: [00-PROJECT-CONTEXT.md](context/00-PROJECT-CONTEXT.md)
- Requirements: [01-REQUIREMENTS.md](context/01-REQUIREMENTS.md)
- Architecture: [02-ARCHITECTURE.md](context/02-ARCHITECTURE.md)
- Database: [03-DATABASE.md](context/03-DATABASE.md)
- API contracts: [04-API-CONTRACT.md](context/04-API-CONTRACT.md)
- Data pipeline: [05-DATA-PIPELINE.md](context/05-DATA-PIPELINE.md)
- Synthetic data: [06-SYNTHETIC-DATA.md](context/06-SYNTHETIC-DATA.md)
- LLM training: [07-LLM-TRAINING.md](context/07-LLM-TRAINING.md)
- Security: [08-SECURITY-PRIVACY.md](context/08-SECURITY-PRIVACY.md)
- UI/UX: [09-UI-UX.md](context/09-UI-UX.md)
- Testing: [10-TESTING.md](context/10-TESTING.md)
- Roadmap: [11-ROADMAP.md](context/11-ROADMAP.md)

Always read only the domain context files relevant to the current task after completing the Mandatory Agent Startup Procedure.
