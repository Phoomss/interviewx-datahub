# ARCHITECTURE_BASELINE.md — Verified Repository Architecture Snapshot

> **Audit Date:** 2026-12-20  
> **Audited By:** Google Antigravity (Read-Only Repository Inspection)  
> **Git Baseline:** Branch `feat/ollama-fineturne` @ commit `4ceae54` (clean working tree)  
> **Status:** `VERIFIED` (Static repository & Git inspection; live Docker containers and test execution were NOT run during documentation setup)

---

## 1. High-Level System Topology

InterviewX DataHub is a decoupled polyglot monorepo orchestrated via `docker-compose.yml` (7 services on `interviewx-network`):

```mermaid
flowchart TD
    UI["Next.js 14 Frontend Studio\napps/frontend (Port 3000)\n10 App Routes"]
    API["NestJS 10 Core Backend\napps/backend (Port 4000)\n14 Controllers, Global JWT + 6-Role RBAC"]
    AI["FastAPI AI Service\nservices/ai-service (Port 8000)\n9 Routers, 22 Service Modules (Zero LangChain)"]
    COLAB["Optional Self-Hosted Colab GPU Worker\ninfra/colab/gpu_training_worker.py\nQLoRA + /v1/train + /v1/generate"]
    OLLAMA["Optional Local/Cloud LLM Providers\nOllama (OpenAI-compat) / OpenAI / Gemini"]

    PG[("PostgreSQL 16\nPrisma 5.21.1\n68 Models, 52 Enums, 14 Migrations")]
    S3[("SeaweedFS S3 (container: minio)\nPorts 9000/9001\nCore + Dual-IAM Track A/B Buckets")]
    REDIS[("Redis 7 + BullMQ\n4 Background Queues")]
    MLFLOW[("MLflow v2.17.0\nPort 5001\nSQLite + S3 Artifact Store")]

    UI <-->|"REST + Bearer JWT"| API
    API <-->|"Internal HTTP + x-internal-service-key"| AI
    API --> PG
    API --> S3
    API --> REDIS
    API --> MLFLOW
    AI --> S3
    AI -.->|"Optional REAL_TRAINING / Benchmark"| COLAB
    AI -.->|"Optional LLM / Cloud Tuning"| OLLAMA
```

**Core Architectural Invariants (From `AGENTS.md`):**
1. Next.js communicates **only** with NestJS (never directly with FastAPI or PostgreSQL).
2. NestJS owns core business logic, RBAC, consent/PII governance, state machines, and public REST API.
3. FastAPI handles document parsing, AI extraction, synthetic generation, quality algorithms, RAG grounding, evaluation, and training orchestration.
4. Option A AI policy: **Zero LangChain / LangGraph** dependencies in `services/ai-service/requirements.txt` (verified: 13 dependencies, none are LangChain/LangGraph; enforced by `.github/workflows/ci.yml`).
5. DataHub operates completely independently of InterviewX Core runtime.

---

## 2. Verified Component Inventory (Live Codebase vs. Legacy Docs)

### 2.1 Backend (`apps/backend/`)
- **Stack:** NestJS `10.4.5`, Prisma `5.21.1`, TypeScript `5.6.3`, BullMQ `5.20.0`, ioredis, MinIO SDK `8.0.2`, Bun workspace runtime.
- **Modules (`AppModule`):** `PrismaModule`, `StorageModule`, `AuthModule`, `QueueModule`, `DocumentsModule`, `ExportModule`, `ConsentModule`, `AnalyticsModule`, `SyntheticModule`, `TaxonomyModule`, `TrainingModule`, `AuthenticModule`, `InterviewDatasetsModule`.
- **Controllers (14 files):**
  - `app.controller.ts`
  - `analytics/analytics.controller.ts`
  - `auth/auth.controller.ts`
  - `authentic/authentic.controller.ts`
  - `consent/consent.controller.ts`
  - `documents/documents.controller.ts`
  - `export/export.controller.ts`
  - `interview-datasets/interview-datasets.controller.ts`
  - `interview-datasets/multidimensional-governance.controller.ts`
  - `queue/queue.controller.ts`
  - `synthetic/synthetic.controller.ts`
  - `taxonomy/taxonomy.controller.ts`
  - `training/supported-models.controller.ts`
  - `training/training.controller.ts`
- **Global Guards:** `JwtAuthGuard` and `RolesGuard` registered globally via `APP_GUARD`, with 6 roles (`ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `VIEWER`, `RESEARCHER`, `AUDITOR`).
- **Automated Tests:** **32** `*.spec.ts` files (`bun test src/`).

### 2.2 Database (`apps/backend/prisma/`)
- **Schema (`schema.prisma`):** **68 Prisma models**, **52 enums** (note: `SYSTEM.md` currently lists 56 models / 13 migrations and needs reconciliation).
- **Committed Migrations (14 directories):**
  1. `20261101000000_init`
  2. `20261103140000_add_many_to_many_taxonomy`
  3. `20261205000000_sync_enterprise_schema`
  4. `20261206000000_add_authentic_datahub_m1`
  5. `20261206120000_add_authentic_m2_governance`
  6. `20261206180000_add_authentic_m4_sync_versioning`
  7. `20261206200000_add_stage2_language_governance`
  8. `20261206210000_add_stage3_similarity_pairs`
  9. `20261206220000_add_stage4_semantic_intent_competency`
  10. `20261206230000_add_stage5_diversity_assessments`
  11. `20261206240000_add_stage6_central_quality_assessment`
  12. `20261206250000_add_stage7_readiness_evaluations`
  13. `20261213000000_add_interview_domain_datasets_ds01_ds06`
  14. `20261213150000_add_multidimensional_evaluation_and_governance`
- **Seed & Import Scripts:** `import-authentic-software-it.ts`, `seed-software-it-expanded.ts`, `seed-software-it-diversity-pack-v2.ts`.
- **Immutability Protections:** PostgreSQL `CHECK` constraints and triggers enforce Class E rejection, Track A/B isolation, immutable `authentic_raw_artifacts` / `original_text`, immutable published `DS01–DS06` records, and expert-reviewed `DS06` Gold Standard rules.

### 2.3 Frontend (`apps/frontend/`)
- **Stack:** Next.js `14.2.15`, React `18.3.1`, TypeScript `5.6.3`, Tailwind CSS `3.4.14`, TanStack Query `5.59.16`, TanStack Table `8.20.5`, React Hook Form, Zod, Lucide React.
- **App Routes (10 pages + root layout):** `/`, `/login`, `/taxonomy`, `/synthetic`, `/resumes`, `/resumes/[id]/review`, `/quality`, `/datasets`, `/consent`, `/analytics`.
- **Automated Tests:** **1** test file (`src/config/__tests__/domain-scope.test.ts`). Expanding frontend test coverage is a known rebaseline priority.

### 2.4 AI Service (`services/ai-service/`)
- **Stack:** FastAPI `>=0.115.0`, Uvicorn, Pydantic v2, PyMuPDF, python-docx, openpyxl, python-pptx, lxml, httpx, openai `>=1.55.0`, minio (`.venv` + `requirements.txt` / `requirements-dev.txt`).
- **Routers (9):** `authentic.py`, `health.py`, `interview_datasets.py`, `interview_evaluation.py`, `parser.py`, `quality.py`, `rag_grounding.py`, `synthetic.py`, `training.py`.
- **Core Services (22 modules + `data_banks/`):** Includes `llm_provider.py`, `llm_service.py` (async OpenAI-compatible/Ollama), `training_runner.py`, `rag_grounding_service.py`, `multidimensional_evaluator.py`, `question_diversity_engine.py`, `ten_domain_diversity.py`, `interview_dataset_validator.py`, `authentic_extractor.py`, `authentic_normalizer.py`, `language_validator.py`, `similarity_detector.py`, `semantic_intent_analyzer.py`, `diversity_analyzer.py`, `universal_generator.py`, `prompt_registry.py`.
- **Automated Tests:** **20** `test_*.py` files in `services/ai-service/tests/`. *(Note: 6 tests in `test_authentic_pipeline_m3.py` depend on `.gitignore`-excluded raw binary corpora under `data/authentic/raw/*`.)*

### 2.5 GPU QLoRA Worker & Infrastructure (`infra/`)
- **Colab GPU Worker (`infra/colab/`):**
  - `gpu_training_worker.py`, `interviewx_gpu_training_worker.py`, `InterviewX_GPU_Training_Worker.ipynb`, `README.md`.
  - Dynamic 5-model allowlist aligned with NestJS `GET /api/v1/models/supported` (default: `scb10x/llama3.1-typhoon2-8b-instruct`; supports Typhoon 2, Gemma 2, Gemma 3, Llama 3.1, Qwen 2.5 chat templates + `/v1/train` + `/v1/generate` + optional `q4_k_m` GGUF export).
  - **2 CPU regression test suites:** `test_gpu_training_worker.py`, `test_gpu_generation.py` (currently **not** wired into `.github/workflows/ci.yml`).
  - **Integrity Note:** Notebook/exported script enforces SHA-256 verification against `gpu_training_worker.py`.
- **SeaweedFS S3 (`infra/seaweedfs/`):** Dual-IAM production configuration template (`s3.production.example.json`) separating Track A, Track B, and Governance buckets.

### 2.6 Authentic Data Pipeline (`data/authentic/`)
- Tracked governance artifacts: `checksums/`, `licenses/`, `manifests/`, `reports/`, `scripts/` (including `test_pipeline_invariants.py`).
- Large raw/processed data files are `.gitignore`d (`data/authentic/raw/*`, `data/authentic/processed/*`, except `.gitkeep`; `software_it_authentic_track_a.jsonl` is currently present locally).

---

## 3. Git & CI Baseline Audit

- **Remote:** `origin` -> `https://github.com/Phoomss/interviewx-datahub.git`
- **Current Working Tree:** `D:/workspaces/interviewx-datahub` on `feat/ollama-fineturne` @ `4ceae54` (clean prior to collaboration doc creation; single active worktree).
- **Branch Topology Observed:**
  - `main`: `ebcb5ed` (`Merge pull request #2 from Phoomss/develop`)
  - `origin/develop`: `3718371` (`Merge pull request #3 from Phoomss/docs/update-srs`)
  - `feature/datahub-single-job-rebaseline-audit`: `0e2fe06`
  - `feat/ollama-fineturne`: `4ceae54` (**82 commits ahead, 2 commits behind `main`**)
- **CI Workflow (`.github/workflows/ci.yml`):**
  - Runs 4 jobs: `backend`, `frontend`, `ai-service` (including Option A zero-LangChain grep check), `authentic-invariants`.
  - Triggers only on `push` / `pull_request` targeting `[main, develop]`.

---

## 4. Documented Drift & Baseline Gaps (Inputs to Rebaseline Task Board)

1. **Documentation Drift:** `SYSTEM.md` lags behind `feat/ollama-fineturne` (lists 56 models / 13 migrations vs. 68 models / 14 migrations; lacks Multi-Dimensional Modernization, 10-Domain Diversity, RAG Grounding, Ollama LLM service, Supported Base Model Registry, and Colab GPU Worker). `docs/README.md` and `context/00-PROJECT-CONTEXT.md` still contain hardcoded macOS `file:///Users/mac/...` paths.
2. **Branch Convergence Risk:** `feat/ollama-fineturne` is 82 commits ahead and 2 commits behind `main`. Base commit for `refactor/datahub-experimentation-rebaseline` must be explicitly chosen by the human team (see `DECISION_LOG.md` `DEC-COL-002`).
3. **CI Coverage Gaps:** `infra/colab/` CPU regression tests (`test_gpu_training_worker.py`, `test_gpu_generation.py`) are not executed in `.github/workflows/ci.yml`, and CI does not trigger on `refactor/datahub-experimentation-rebaseline`.
4. **Frontend Test Coverage Gap:** Only 1 frontend test file exists across 10 pages; key experimentation/benchmarking/governance UI components lack automated tests.
5. **Unverified Runtime State in Setup Phase:** Docker containers, live DB row counts, and full test suites were intentionally not executed during this read-only collaboration setup phase; baseline verification is scheduled as the first post-approval task (`DH-001` / `DH-002`).
