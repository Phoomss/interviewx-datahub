# ARCHITECTURE_AUDIT_REPORT.md — InterviewX DataHub Comprehensive Audit & Rebaseline

> **Task ID:** `DH-AUD-001`  
> **Prepared By:** Google Antigravity (Architecture, Planning & Verification Agent)  
> **Addressed To:** OpenAI Codex (Independent Technical Review) & Human Development Team (Approval)  
> **Audit Date:** 2026-12-20  
> **Git Baseline:** `feat/ollama-fineturne` @ commit `4ceae54` (82 commits ahead, 2 commits behind `main` @ `ebcb5ed`)  
> **Execution Mode:** Strictly Read-Only Audit (zero edits to application code, DB schema, datasets, or dependencies)  
> **Review Status:** `REVIEW_REQUIRED`

---

## 1. Executive Summary

**InterviewX DataHub** is a mature, richly engineered monorepo that has organically evolved across four waves: (1) Universal Resume/CV PDPA Platform, (2) Authentic DataHub Governance (M1–M4 + Quality Stages 2–8), (3) Single-Domain IT Interview Datasets (`DS01–DS06`) & Multi-Dimensional Modernization, and (4) Multi-Model Fine-Tuning, Colab GPU QLoRA Worker, Ollama LLM Evaluation, and RAG Grounding Playground (`feat/ollama-fineturne`).

**Core Audit Conclusion:**
- **Do NOT rebuild.** The repository already contains working implementations of nearly every AI experimentation capability needed for an academic showcase (Synthetic Generation, Authentic Governance, `DS01–DS06`, Multi-Model QLoRA/Cloud Training, Supported Base Model Registry with Typhoon 2 default, Live Benchmarking, Base vs. Fine-Tuned A/B Comparison, RAG + Rubric Grounding, and MLflow `v2.17.0`).
- **Key Architectural Friction:** Rather than missing capabilities, the platform suffers from **(a) strategic identity drift in UI/docs** (the homepage still marks `/datasets` Training & Export as `"Deferred MVP"` while `/datasets` is a 1,796-line active experimentation workbench), **(b) fragmented LLM/inference plumbing** (3 parallel LLM clients in `services/ai-service/`), **(c) underutilized MLflow tracking** (runs stuck in `RUNNING` under default `experiment_id=0`, missing benchmark/sync/RAG tracking), **(d) production-heavy governance ceremony overshadowing experimentation workflows**, and **(e) thin frontend test coverage** (1 test file across 10 routes).

---

## 2. Verified Existing System Architecture (Repository Evidence)

| Layer | Verified Technology & Scale | Key Repository Evidence |
|---|---|---|
| **Frontend Studio** | Next.js `14.2.15`, React `18.3.1`, TypeScript `5.6.3`, Tailwind CSS, TanStack Query/Table (installed), Zod; **10 routes**, **1 test file** | `apps/frontend/package.json`, `apps/frontend/src/app/*/page.tsx`, `apps/frontend/src/config/__tests__/domain-scope.test.ts` |
| **Core Backend API** | NestJS `10.4.5`, Prisma `5.21.1`, Bun workspace; **13 modules**, **14 controllers**, **32 spec files**, Global JWT + 6-role RBAC | `apps/backend/src/app.module.ts`, `apps/backend/src/*/*.controller.ts` |
| **Database Layer** | PostgreSQL 16; **68 Prisma models**, **52 enums**, **14 committed migrations**, DB immutability triggers & `CHECK` constraints | `apps/backend/prisma/schema.prisma`, `apps/backend/prisma/migrations/*` |
| **AI & Processing Service** | FastAPI `>=0.115`, Pydantic v2, `httpx`, `openai>=1.55`, `minio`, PyMuPDF/Office parsers; **9 routers**, **22 service modules**, **20 test files**, **13 deps (Zero LangChain)** | `services/ai-service/src/main.py`, `services/ai-service/requirements.txt`, `services/ai-service/tests/test_*.py` |
| **GPU Training Worker** | Self-hosted Google Colab QLoRA worker (`Unsloth` + `TRL`); 5-model allowlist (Typhoon 2 default, Gemma 2/3, Llama 3.1, Qwen 2.5), `/v1/train`, `/v1/generate`, optional `q4_k_m` GGUF, SHA-256 sync check, **2 CPU regression test suites** | `infra/colab/gpu_training_worker.py`, `infra/colab/README.md`, `infra/colab/test_gpu_*.py` |
| **Storage, Queue & Tracking** | SeaweedFS S3 (container `minio`, ports `9000/9001`, Dual-IAM template), Redis 7 + BullMQ (4 queues with graceful offline fallback), MLflow `v2.17.0` (port `5001`, persistent SQLite + S3 artifact root) | `docker-compose.yml`, `infra/seaweedfs/s3.production.example.json`, `apps/backend/src/queue/queue.service.ts`, `apps/backend/src/export/mlflow.service.ts` |
| **Authentic Data Pipeline** | Manifests, license matrix, SHA-256 checksums, reports, Python pipeline + `test_pipeline_invariants.py` (raw/processed binaries `.gitignore`d) | `data/authentic/manifests/*`, `data/authentic/scripts/test_pipeline_invariants.py` |
| **CI/CD** | GitHub Actions (`backend`, `frontend`, `ai-service` with Option A grep guard, `authentic-invariants`), triggers on `[main, develop]` only | `.github/workflows/ci.yml` |

### 2.1 Verified Concrete Findings (Evidence-Backed)

| Finding ID | Category | Evidence (File & Lines) | Impact |
|---|---|---|---|
| **AUD-F01** | UI / Scope Contradiction | `apps/frontend/src/app/page.tsx` (L31–L72, L136–L144) badges `/datasets` as `"Deferred MVP"` and limits the 4-step workflow to `DS01–DS06` Core Export, while `apps/frontend/src/app/datasets/page.tsx` (L1–L1796) actively implements RAG Playground, Export, Multi-Model Training, Benchmark, and A/B Compare. | Misleads academic evaluators and hides DataHub's core experimentation showcase on the landing page. |
| **AUD-F02** | Navigation Drift | `apps/frontend/src/config/navigation.ts` (L59–L317) defines a 6-category navigation structure that differs from the active `SYSTEM_MODULES` in `apps/frontend/src/components/navigation/FloatingNavigationMenu.tsx` (L41–L137); neither highlights RAG Playground, Benchmarking, or MLflow. | Dead/divergent config code; confusing navigation for demonstration flows. |
| **AUD-F03** | Fragmented LLM Layer (3 Clients) | (1) `services/ai-service/src/services/llm_provider.py` (`BaseLlmProvider`, `httpx`, circuit breaker, PII scrubbing, token/cost tracking); (2) `services/ai-service/src/services/llm_service.py` (`AsyncOpenAI` for Ollama/ngrok — no PII scrubbing, no circuit breaker, no `prompt_hash`); (3) `services/ai-service/src/services/training_runner.py` (synchronous `urllib.request.urlopen`), called directly by `rag_grounding_service.py` (L7, L32) which hardcodes `provider: Literal["auto", "openai", "gemini"]`. | Prevents Ollama and local fine-tuned GPU adapters from participating in RAG grounding; inconsistent timeout, PII redaction, and cost/latency telemetry across AI endpoints. |
| **AUD-F04** | FastAPI Internal Route Inconsistency | `services/ai-service/src/routers/interview_evaluation.py` (L26) mounts at `/api/v1/interview/evaluate` (still requiring `x-internal-service-key`), whereas all other internal AI routers use `/internal/v1/...`, and NestJS has no controller proxying it to Frontend. | Breaks consistent internal API convention and leaves the Ollama-backed structured evaluator inaccessible from Frontend Studio. |
| **AUD-F05** | Unverified Cloud Gemini Tuning Model IDs | `apps/backend/src/training/supported-models.ts` (L14), `apps/backend/src/training/training.service.ts` (L294–L297), and `services/ai-service/src/schemas/base_models.py` (L17) hardcode `'models/gemini-3.8-flash'`, `'models/gemini-3.5-flash'`, `'models/gemini-3.5-flash-lite'`, `'models/gemini-2.5-pro'`, while `llm_provider.py` (L32) prices `gemini-2.0-flash`. | Risk of runtime 404/400 failures if cloud Gemini fine-tuning is invoked with unsupported model identifiers; requires Codex verification. |
| **AUD-F06** | MLflow Underutilization & Stuck Runs | `apps/backend/src/export/mlflow.service.ts` (L41–L170) hardcodes `experiment_id: '0'`, never calls `POST /api/2.0/mlflow/runs/update` (`status: 'FINISHED'`, `end_time`), logs only `rubric_score` on `triggerTrainingJob`, and never logs `syncTrainingJob` metrics/checkpoints, `benchmarkModelVersion`, `compareModelVersion`, or `runRagPlayground`. | MLflow UI shows incomplete, perpetually `RUNNING` runs in a single flat experiment, weakening academic reproducibility showcase. |
| **AUD-F07** | Monolithic Frontend Pages & Unused Query Layer | `apps/frontend/src/app/datasets/page.tsx` is **1,796 lines** (30+ `useState` hooks, raw `apiFetch` calls instead of installed `@tanstack/react-query`); `apps/frontend/src/app/quality/page.tsx` is **960 lines**. Only 1 test file exists in `apps/frontend/src/`. | High regression risk during UI improvements; difficult to test or review cleanly. |
| **AUD-F08** | Silent Error Swallowing in RAG Context Assembly | `apps/backend/src/training/training.service.ts` (L809, L824, L838, L852, L866, L891, L929) wraps 7 Prisma queries in empty `catch {}` blocks. | Database errors or missing seeds fail silently as empty RAG corpora with zero diagnostics in logs or responses. |
| **AUD-F09** | Model Promotion Gate vs. Colab Local Artifact URI | `apps/backend/src/training/training.service.ts` (L1017–L1026) bypasses `MinioService.artifactExists()` only for `ft:` and `tunedModels/`, while `infra/colab/README.md` (L50–L53) saves adapters under `GPU_WORKER_OUTPUT_DIR/<job_id>/lora-adapter/`. | Needs Codex verification that Colab `REAL_TRAINING` either uploads adapters to SeaweedFS/MinIO or has an explicit verified artifact scheme so promotion/export works end-to-end. |
| **AUD-F10** | Doc Drift & CI Gaps | `SYSTEM.md` lists 56 models / 13 migrations (live: 68 models / 14 migrations); `docs/README.md` and `context/00-PROJECT-CONTEXT.md` contain macOS `/Users/mac/...` paths; `.github/workflows/ci.yml` omits `infra/colab` CPU tests and only triggers on `[main, develop]`. | Outdated onboarding/academic docs and unguarded regressions on Colab worker and integration branch. |

---

## 3. Comprehensive Feature Classification Matrix

Classifications:
- **`CORE_EXPERIMENTATION`** — Primary showcase & AI research capability; keep and actively refine.
- **`ENHANCE_FOR_SHOWCASE`** — Already implemented; polish UX, observability, and contracts for academic demo clarity.
- **`KEEP_GOVERNANCE_LIGHTWEIGHT`** — High-value governance/integrity mechanism; keep fully intact in backend/DB, streamline UI presentation so it supports rather than blocks experimentation.
- **`DE_EMPHASIZE_PRODUCTION_COMPLEXITY`** — Production-enterprise feature that adds operational/UI overhead for an academic experimentation lab; **preserve code & data intact**, but clearly scope as optional/secondary (never delete).

| Feature / Subsystem | Primary Evidence Path | Classification | Recommended Action |
|---|---|---|---|
| **Synthetic Data Studio (10-Domain + Diversity Anti-Repetition)** | `apps/backend/src/synthetic/`, `services/ai-service/src/services/ten_domain_diversity.py`, `question_diversity_engine.py`, `apps/frontend/src/app/synthetic/` | `CORE_EXPERIMENTATION` | Preserve & surface generation metrics (diversity, deduplication ratio) in Experiment Overview. |
| **Interview Domain Datasets (`DS01–DS06`) & Multi-Dimensional Hub** | `apps/backend/src/interview-datasets/`, `services/ai-service/src/services/multidimensional_evaluator.py`, `apps/frontend/src/components/quality/MultidimensionalHubPanel.tsx` | `CORE_EXPERIMENTATION` | Keep intact; integrate coverage/readiness indicators cleanly with dataset export & evaluation. |
| **Dataset Export (8 Formats + 5 AI Profiles + 7-File Core Bundle + SHA-256)** | `apps/backend/src/export/`, `apps/backend/src/interview-datasets/core-bundle-export.service.ts` | `CORE_EXPERIMENTATION` | Preserve all export formats & Zero-PII gate; link exported manifest SHA-256 directly into MLflow & Training Jobs. |
| **Multi-Model Fine-Tuning (`DRY_RUN` / `REAL_TRAINING`) & Supported Base Model Registry** | `apps/backend/src/training/`, `services/ai-service/src/services/training_runner.py`, `infra/colab/gpu_training_worker.py` | `ENHANCE_FOR_SHOWCASE` | Unify allowlist validation, verify Gemini IDs, verify Colab artifact persistence, enrich MLflow run logging. |
| **Model Benchmarking & Base vs. Fine-Tuned A/B Comparison** | `training.controller.ts` (`/compare`, `/benchmark`), `training_runner.py`, `apps/frontend/src/app/datasets/page.tsx` | `ENHANCE_FOR_SHOWCASE` | Add structured side-by-side rubric scorecards, multi-model leaderboard view, and MLflow metric logging; preserve fail-closed `NOT_EVALUATED`. |
| **RAG + Rubric Grounding Playground** | `services/ai-service/src/services/rag_grounding_service.py`, `training.service.ts` (`runRagPlayground`), `datasets/page.tsx` | `ENHANCE_FOR_SHOWCASE` | Extend provider support to Ollama / local GPU adapters, replace silent `catch {}`, log runs to MLflow. |
| **Structured Interview Answer Evaluator (Ollama / OpenAI-compat)** | `services/ai-service/src/services/llm_service.py`, `routers/interview_evaluation.py` | `ENHANCE_FOR_SHOWCASE` | Expose via NestJS proxy & Frontend Evaluation Lab; add PII pre-flight scrubbing and unify with `BaseLlmProvider`. |
| **MLflow Experiment Tracking (`v2.17.0`)** | `docker-compose.yml`, `apps/backend/src/export/mlflow.service.ts` | `ENHANCE_FOR_SHOWCASE` | Upgrade from minimal stub to full experiment tracker (named experiments, proper `FINISHED` status, benchmark/training/RAG logging, UI deep links). |
| **Model Artifact Registry & Exportable Packaging** | `apps/backend/src/training/training.service.ts` (`registerModelVersion`, `promoteModel`) | `KEEP_GOVERNANCE_LIGHTWEIGHT` | Preserve 8-point integrity gate; reframe `PRODUCTION` label/docs as **Approved Showcase / Exportable Release** (not mandatory InterviewX Core runtime). |
| **Authentic DataHub (M1–M4 + Quality Stages 2–8)** | `apps/backend/src/authentic/` (17 services), `data/authentic/`, `apps/frontend/src/app/quality/` | `KEEP_GOVERNANCE_LIGHTWEIGHT` | Preserve 100% of Track A/B isolation, DB triggers, manifests, and audit UI; group under Governance tab to keep primary experimentation flows uncluttered. |
| **Universal Taxonomy & Ontology (15 Industries, 80+ Professions)** | `apps/backend/src/taxonomy/`, `apps/frontend/src/app/taxonomy/` | `KEEP_GOVERNANCE_LIGHTWEIGHT` | Keep intact with active IT highlight + archived universal toggle. |
| **Real Resume Upload, OCR & Side-by-Side Review (`/resumes`)** | `apps/backend/src/documents/`, `services/ai-service/src/routers/parser.py`, `apps/frontend/src/app/resumes/` | `DE_EMPHASIZE_PRODUCTION_COMPLEXITY` | Preserve working functionality & tests; position as Secondary/Compliance Ingestion module rather than primary experimentation path. |
| **Enterprise PDPA Consent & AES-256-GCM PII Vault (`/consent`)** | `apps/backend/src/consent/`, `apps/frontend/src/app/consent/` | `KEEP_GOVERNANCE_LIGHTWEIGHT` | Preserve 100% of encryption, revocation purge, and audit logs as a Compliance & Privacy showcase pillar; never weaken controls. |
| **6-Role Enterprise RBAC & Dual-IAM SeaweedFS S3 Setup** | `apps/backend/src/auth/`, `authentic-rbac.policy.ts`, `infra/seaweedfs/s3.production.example.json` | `DE_EMPHASIZE_PRODUCTION_COMPLEXITY` | Preserve backend enforcement & QA test accounts; keep Dual-IAM S3 production config optional for local academic demos (`minioadmin` default works out-of-the-box). |
| **4 BullMQ Background Queues & P95 Ops Telemetry** | `apps/backend/src/queue/queue.service.ts`, `apps/frontend/src/app/analytics/page.tsx` | `DE_EMPHASIZE_PRODUCTION_COMPLEXITY` | Preserve graceful Redis-optional fallback; replace ops-centric queue throughput prominence with experiment & benchmark analytics on `/analytics`. |
| **InterviewX Core Active Serving Endpoint (`GET /training/models/active`)** | `training.controller.ts` (L111–L117) | `DE_EMPHASIZE_PRODUCTION_COMPLEXITY` | Preserve endpoint for backward compatibility (returns `deploymentEndpoint: null` when unconfigured), explicitly document as optional artifact lookup — never mandatory for InterviewX Core runtime. |

---

## 4. Identification of Unnecessary Production-Oriented Complexity

For an **independent AI experimentation and academic showcase platform**, the following patterns in the current repository reflect over-engineered production-platform ceremony that should be **de-emphasized or simplified operationally (without deleting code, tables, or safety invariants)**:

1. **Production Serving Framing (`PRODUCTION` Model Serving for Core):** Framing DataHub's registry as a live production model server for InterviewX Core (`SYSTEM.md` §9.3, `training.controller.ts` L113) implies runtime coupling. **Refinement:** Treat promoted models as **Verified Exportable Artifacts** (LoRA adapter, GGUF, model card, benchmark manifest) consumed offline/explicitly if desired.
2. **Governance-Heavy Entry Experience:** 17 Authentic services (`~275 KB` in `apps/backend/src/authentic/`), 6-role RBAC ceremony, and a 960-line `/quality` console dominate the homepage (`page.tsx`), while actual AI experimentation (multi-model training, RAG grounding, A/B compare, benchmarking) is hidden inside a single 1,796-line `/datasets` page marked `"Deferred MVP"`. **Refinement:** Rebalance Information Architecture into two clear pillars — **AI Experimentation Lab** (Datasets → Training → Evaluation/RAG → Benchmarks/MLflow) and **Data Governance & Compliance** (Quality/DS01–DS06, Authentic M1–M4, PDPA/PII Vault, Taxonomy, Resumes).
3. **Enterprise Dual-IAM S3 & Queue Ops Overhead in Demo Mode:** Dual-IAM SeaweedFS (`s3.production.example.json`) and BullMQ queue throughput cards (`analytics/page.tsx` L108–L120) are production SRE concerns. **Refinement:** Keep Dual-IAM opt-in via env vars and keep BullMQ graceful degradation intact; prioritize dataset/model experiment comparison charts on `/analytics`.
4. **Triple-Duplicated LLM Transport Code:** Maintaining separate `httpx`, `AsyncOpenAI`, and `urllib.request` clients across 5 Python modules adds unnecessary maintenance complexity compared to a single unified Option A provider gateway.

---

## 5. Target AI Experimentation & Showcase Scope

InterviewX DataHub's refined target scope focuses on **6 Showcase Pillars**, all operating independently of InterviewX Core:

1. **Dataset Experimentation & Synthesis:** Explore, synthesize (10-domain & Software/IT), deduplicate, inspect coverage gaps, and freeze versioned datasets (`Synthetic`, `Authentic M1–M4`, `DS01–DS06`, `Authorized Real`).
2. **Reproducible Dataset Export:** Export Zero-PII datasets in LLM training formats (`ChatML`, `Alpaca`, `ShareGPT`, `JSONL`) and 5 AI Profiles / 7-File Core Bundles with SHA-256 manifests logged to MLflow.
3. **Multi-Model Fine-Tuning & Adapter Registry:** Compare and fine-tune across the verified base model catalog (`Typhoon 2 8B`, `Gemma 2 9B`, `Gemma 3 12B`, `Llama 3.1 8B`, `Qwen 2.5 7B`, plus verified cloud models) via `DRY_RUN` validation or human-approved `REAL_TRAINING` on Colab GPU / cloud providers.
4. **Honest AI Evaluation & RAG Grounding Lab:** Run structured rubric evaluation (including local Ollama / OpenAI-compatible models) and Hybrid-RAG + Rubric Grounding with full source citation, PII pre-flight checks, and fail-closed `NOT_EVALUATED` integrity.
5. **Model Benchmarking & Side-by-Side Comparison:** Run standardized multi-model benchmarks, inspect per-criterion rubric scores, latency, token usage, and Base vs. Fine-Tuned A/B comparisons.
6. **Experiment Tracking & Model Artifact Export:** Track all dataset exports, training runs, benchmarks, and RAG experiments cleanly in self-hosted **MLflow `v2.17.0`**, and export self-contained model artifact bundles + model cards for academic demonstration.

---

## 6. Workflow Improvement Proposals

### 6.1 Dataset Workflow Improvements
- **Manifest-to-Training Lineage:** Automatically carry `datasetExport.id`, `dvcHash` (SHA-256), `recordCount`, and `isSyntheticOnly` into `TrainingJob` metadata and MLflow tags so every model checkpoint traces back to its exact immutable dataset snapshot.
- **Explicit Corpus Diagnostics:** Replace the 7 silent `catch {}` blocks in `TrainingService.runRagPlayground()` (`training.service.ts` L809–L929) with structured warning collection (`corpusWarnings[]`) so missing or empty dataset tables are surfaced transparently.
- **Starter Showcase Seed Verification:** Ensure reproducible non-destructive seeding for demo datasets (`DS01–DS05`, flexible rubrics, sample synthetic profiles) without ever auto-approving SME items.

### 6.2 Training Workflow Improvements
- **Unified Provider & Allowlist Verification:** Reconcile `supported-models.ts`, `base_models.py`, and `gpu_training_worker.py` against verified active cloud model IDs (flagging or updating unverified `gemini-3.8-flash` / `gemini-3.5-flash*` entries via `DEC-COL-006`).
- **Colab Artifact Persistence Contract:** Verify and document how Colab QLoRA outputs (`lora-adapter/` + optional `q4_k_m` GGUF + `metadata.json`) are uploaded/indexed in SeaweedFS/MinIO or validated cleanly by `promoteModel()` Gate 2.
- **Full MLflow Lifecycle Tracking:** Upgrade `MlflowService` to create/resolve named experiments, update runs on `syncTrainingJob` completion, log training/eval loss + checkpoint URI + dataset SHA-256, and call `runs/update` (`status: 'FINISHED'`, `end_time`).

### 6.3 Evaluation & RAG Grounding Workflow Improvements
- **Consolidate LLM Transport (Option A):** Standardize `llm_service.py` (Ollama/OpenAI-compat) and `rag_grounding_service.py` onto shared PII pre-flight redaction, timeout/circuit-breaker, and token/latency telemetry conventions; allow `RagGroundRunRequest.provider` to accept `"ollama"` (and optionally `"gpu_worker"`) in addition to `"auto" | "openai" | "gemini"`.
- **NestJS Proxy for Structured Interview Evaluation:** Expose `services/ai-service/src/routers/interview_evaluation.py` behind a consistent NestJS `/api/v1/training/evaluate-answer` (or `/api/v1/evaluation/answer`) endpoint with JWT RBAC and optional MLflow logging, while aligning internal FastAPI prefix conventions (preserving backward compatibility).

### 6.4 Benchmarking Workflow Improvements
- **Standardized Benchmark Suites & Leaderboard:** Persist structured per-sample and aggregate metrics (overall rubric score, per-dimension scores, JSON validity rate, Zero-PII pass rate, median/P95 latency, token usage) in `ModelVersion.evaluationMetrics` and log every `benchmarkModelVersion()` / `compareModelVersion()` run to MLflow's `model-benchmarks` experiment.
- **Multi-Model Comparison Matrix:** Support comparing **Base vs. Fine-Tuned** AND **Model A vs. Model B** (e.g., Typhoon 2 8B vs. Gemma 2 9B vs. Qwen 2.5 7B) on identical prompt presets with downloadable JSON/CSV report exports for thesis/paper tables.

### 6.5 Frontend & Academic Showcase Improvements
1. **Realign Home Dashboard (`apps/frontend/src/app/page.tsx`):**
   - Remove the stale `"Deferred MVP"` tag on `/datasets`; present the true 2-pillar platform: **(A) AI Experimentation & Showcase** (Synthetic/Datasets → Export → Multi-Model Training → RAG & Evaluation → Benchmarks & MLflow) and **(B) Data Governance & PDPA Compliance** (Quality/DS01–DS06, Authentic M1–M4, Consent/PII Vault, Taxonomy, Resumes).
2. **Modularize `apps/frontend/src/app/datasets/page.tsx` (1,796 lines → focused components):**
   - Decompose into dedicated sub-components under `apps/frontend/src/components/experimentation/`: `RagGroundingLab.tsx`, `DatasetExportPanel.tsx`, `TrainingJobsPanel.tsx`, `ModelRegistryAndBenchmarkPanel.tsx`, and `ModelCompareModal.tsx`.
   - Adopt installed `@tanstack/react-query` hooks for caching, retry, and clean loading/error states.
3. **Unify Navigation (`FloatingNavigationMenu.tsx` & `config/navigation.ts`):**
   - Remove divergence between `navigation.ts` and `FloatingNavigationMenu.tsx`; add quick deep links to Experimentation Lab tabs (`/datasets#rag`, `/datasets#training`, `/datasets#models`), Swagger (`/docs`), and local MLflow UI (`http://localhost:5001`) when configured.
4. **Academic Demo Enhancements:**
   - Add an **Experiment Comparison & Benchmark Leaderboard** card on `/analytics` and `/datasets` with one-click JSON/CSV export for academic presentations and thesis figures.
   - Display clear, honest status badges (`DRY_RUN — Config Validated`, `REAL_TRAINING`, `NOT_EVALUATED`, `ZERO-PII VERIFIED`) everywhere so evaluators immediately see integrity guardrails in action.
5. **Frontend Automated Test Coverage:**
   - Expand `apps/frontend/src/` beyond its current 1 test file to test `supported-models.ts` schema validation, RBAC visibility helpers, fail-closed status badge rendering, and experimentation API helpers.

---

## 7. Assessment: LangChain, LangGraph, LangSmith, and MLflow

| Tool | Current Repo Status (Verified) | Verdict | Evidence-Based Rationale |
|---|---|---|---|
| **LangChain** | **Not installed** (`services/ai-service/requirements.txt` has 13 deps; CI blocks `langchain` via grep guard in `.github/workflows/ci.yml` L51–L56). | **REJECT (`DO NOT ADOPT`)** | `llm_provider.py`, `llm_service.py`, `rag_grounding_service.py`, and Pydantic v2 already deliver structured JSON output, retries, circuit breaking, PII scrubbing, and hybrid retrieval directly with zero framework overhead. Adding LangChain would violate `AGENTS.md` Rule #5, break CI Option A guard, and obscure prompt/token transparency. |
| **LangGraph** | **Not installed** (blocked by CI Option A guard). | **REJECT (`DO NOT ADOPT`)** | DataHub's human-in-the-loop and training lifecycles are persisted cleanly in PostgreSQL + NestJS (`TrainingJob`, `AuthenticQualityAssessment`, `InterviewQuestionBankItem`). FastAPI endpoints are stateless request/response processors. No cyclic multi-agent state graph is required in DataHub. |
| **LangSmith** | **Not installed / not configured**. | **REJECT (`DO NOT ADOPT`)** | Cloud SaaS dependency that transmits prompts/evaluation payloads externally — conflicts with PDPA/Zero-PII principles and offline/local academic demo reliability. Adds vendor lock-in and cost while duplicating tracing that self-hosted MLflow + PostgreSQL `AuditLog` already provide. |
| **MLflow (`v2.17.0`)** | **Already deployed** in `docker-compose.yml` (L71–L98, port `5001`, SQLite + S3 artifact store) and wired into NestJS (`apps/backend/src/export/mlflow.service.ts`). | **KEEP & UPGRADE (`PRIMARY TRACKER`)** | Open-source, self-hosted, zero external PII leakage, already integrated with SeaweedFS S3, and directly aligned with academic reproducibility. Fixing its 3 gaps (named experiments, proper `runs/update` `FINISHED` status, and logging sync/benchmark/compare/RAG runs) delivers high showcase value with zero new dependencies. |

---

## 8. Target Architecture Diagrams

### 8.1 Target System & Experimentation Architecture

```mermaid
flowchart TD
    subgraph Studio["Next.js 14 Frontend Studio (Port 3000)"]
        HOME["Overview & Showcase Portal (/)"]
        EXP["Experimentation Lab (/datasets)\nExport • Training • RAG & Eval • Benchmarks"]
        SYN["Synthetic & Taxonomy (/synthetic, /taxonomy)"]
        GOV["Governance & Compliance (/quality, /consent, /resumes, /analytics)"]
    end

    subgraph CoreAPI["NestJS 10 Core Backend (Port 4000)"]
        AUTH["Global JWT + 6-Role RBAC"]
        DATA["Dataset & Governance Modules\n(Synthetic, Authentic M1-M4, DS01-DS06, Consent/PII Vault)"]
        TRAIN["Training, Benchmark & Registry Module\n(Supported Models, 8-Point Gate, Artifact Export)"]
        EXPTRK["Upgraded MlflowService\n(Named Experiments + FINISHED Lifecycle)"]
    end

    subgraph AISvc["FastAPI AI Service (Port 8000 — Option A, Zero LangChain)"]
        GW["Unified Option A LLM Gateway\n(PII Scrub • Circuit Breaker • Token/Latency Telemetry)"]
        EVAL["Evaluation, RAG Grounding & Benchmark Engine\n(Fail-Closed, Multi-Dimensional Rubric)"]
        TRUN["Training Runner & Dataset Zero-PII Validator"]
        PIPE["Parsers, 10-Domain Synthetic & Authentic Extractors"]
    end

    subgraph Compute["Optional Pluggable Compute & LLM Backends"]
        COLAB["Self-Hosted Colab GPU QLoRA Worker\n(Typhoon 2 / Gemma 2-3 / Llama 3.1 / Qwen 2.5)"]
        OLLAMA["Local Ollama / OpenAI-Compatible Endpoint"]
        CLOUD["Verified Cloud LLM / Tuning APIs (Human Gate G5)"]
    end

    subgraph Infra["Self-Hosted Persistence & Tracking"]
        PG[("PostgreSQL 16\n68 Models, 14 Migrations, Immutability Triggers")]
        S3[("SeaweedFS S3 (minio)\nExports, Adapters, Manifests, Dual-IAM Optional")]
        MLF[("MLflow v2.17.0 (Port 5001)\nDatasets • Fine-Tuning • Benchmarks • RAG")]
        REDIS[("Redis 7 / BullMQ (Optional Graceful Fallback)")]
    end

    HOME --> AUTH
    EXP --> AUTH
    SYN --> AUTH
    GOV --> AUTH
    AUTH --> DATA
    AUTH --> TRAIN
    TRAIN --> EXPTRK
    DATA --> EXPTRK

    DATA --> PG
    DATA --> S3
    DATA -.-> REDIS
    TRAIN --> PG
    TRAIN --> S3
    EXPTRK --> MLF
    MLF --> S3

    DATA -->|"Internal HTTP + Service Key"| PIPE
    TRAIN -->|"Internal HTTP + Service Key"| TRUN
    TRAIN -->|"Internal HTTP + Service Key"| EVAL
    EVAL --> GW
    TRUN --> S3
    TRUN -.->|"Approved REAL_TRAINING"| COLAB
    TRUN -.->|"Approved Cloud Tuning"| CLOUD
    GW -.-> OLLAMA
    GW -.-> CLOUD
    GW -.-> COLAB
```

### 8.2 End-to-End Experimentation, Benchmarking & Reproducibility Sequence

```mermaid
sequenceDiagram
    actor Researcher
    participant UI as Next.js Studio
    participant API as NestJS Backend
    participant AI as FastAPI AI Service
    participant S3 as SeaweedFS S3
    participant MLF as MLflow v2.17
    participant GPU as Colab GPU / Ollama (Optional)

    Researcher->>UI: 1. Export Zero-PII Dataset (ChatML / 5 AI Profiles)
    UI->>API: POST /api/v1/export
    API->>S3: Store JSONL + manifest.json (SHA-256)
    API->>MLF: Log run in "dataset-exports" + mark FINISHED
    API-->>UI: Export ID + SHA-256 Digest

    Researcher->>UI: 2. Create & Trigger Fine-Tuning Job (DRY_RUN or Approved REAL_TRAINING)
    UI->>API: POST /api/v1/training/jobs/:id/trigger
    API->>AI: POST /internal/v1/training/run-finetuning
    AI->>S3: Download & run Zero-PII JSONL Gate
    alt REAL_TRAINING (Gate G5 Approved)
        AI->>GPU: POST /v1/train (QLoRA + Validated Chat Template)
        GPU-->>AI: Job ID / Adapter Checkpoint + Loss Metrics
    else DRY_RUN (Default Safe Mode)
        AI-->>API: Validated PEFT Config (checkpoint_uri = null)
    end
    API->>MLF: Log run in "fine-tuning" (dataset SHA-256, HPs, metrics) + update status

    Researcher->>UI: 3. Run Benchmark / A-B Compare / RAG Grounding
    UI->>API: POST /api/v1/training/models/:id/benchmark (or /compare, /rag/playground)
    API->>AI: Invoke Unified Evaluation / RAG Engine
    AI->>GPU: Real Inference (or fail-closed NOT_EVALUATED)
    AI-->>API: Structured Rubric Scores + Latency + Zero-PII Status
    API->>MLF: Log run in "model-benchmarks" or "rag-grounding" + mark FINISHED
    API-->>UI: Leaderboard & Side-by-Side Scorecard (Exportable JSON/CSV)
```

---

## 9. Prioritized Implementation Roadmap & Task Division

All implementation work is divided into **independently reviewable, file-isolated tasks** on [TASK_BOARD.md](file:///D:/workspaces/interviewx-datahub/docs/agent-collaboration/TASK_BOARD.md), sequenced cleanly across 4 waves:

| Priority / Wave | Task ID | Owner | Reviewer | Scope Summary | Exclusive Write Paths |
|---|---|---|---|---|---|
| **Wave 0 (Now)** | `DH-AUD-001` | Antigravity | Codex | Comprehensive Architecture Audit & Rebaseline Design *(this report — `REVIEW_REQUIRED`)* | `docs/agent-collaboration/**` |
| **Wave 1 (P0)** | `DH-001` | Codex | Antigravity | Independent Technical Audit & Live Baseline Test Verification (Backend, Frontend, AI Service, Authentic, Colab CPU) | `docs/agent-collaboration/HANDOFF.md`, `REVIEW_LOG.md`, `DECISION_LOG.md`, `TASK_BOARD.md` |
| **Wave 1 (P1)** | `DH-002` | Antigravity | Codex | Reconcile `SYSTEM.md`, `docs/README.md`, `context/` against live codebase; remove macOS links | `SYSTEM.md`, `docs/README.md`, `context/**`, `docs/agent-collaboration/**` |
| **Wave 2 (P1)** | `DH-003` | Codex | Antigravity | Training, Base Model Registry & Colab Artifact Contract Hardening (verify Gemini IDs, allowlist parity, Colab URI vs. Gate 2) | `apps/backend/src/training/**`, `services/ai-service/src/routers/training.py`, `services/ai-service/src/services/training_runner.py`, `services/ai-service/src/schemas/**`, `services/ai-service/tests/test_training*`, `test_supported*`, `test_gpu*`, `infra/colab/**` |
| **Wave 2 (P1)** | `DH-004` | Codex | Antigravity | Unified Option A LLM Gateway, Ollama/GPU RAG Provider Support, Silent `catch {}` Cleanup & NestJS Eval Proxy | `services/ai-service/src/routers/interview_evaluation.py`, `rag_grounding.py`, `services/ai-service/src/services/llm_*.py`, `rag_grounding_service.py`, `multidimensional_evaluator.py`, related tests, `apps/backend/src/training/training.service.ts` (sequenced after `DH-003`) |
| **Wave 2 (P1)** | `DH-005` | Codex | Antigravity | MLflow Experiment Tracking Upgrade (Named Experiments, `FINISHED` lifecycle, Sync/Benchmark/RAG logging) & CI Expansion (`infra/colab` CPU tests) | `apps/backend/src/export/mlflow.service.ts`, `apps/backend/src/export/*.spec.ts`, `apps/backend/src/authentic/**`, `apps/backend/src/interview-datasets/**`, `.github/workflows/ci.yml` |
| **Wave 3 (P2)** | `DH-006` | Antigravity | Codex | Frontend Showcase Rebaseline & Modularization (`page.tsx` alignment, decompose 1,796-line `datasets/page.tsx`, unify nav, Benchmark Leaderboard & MLflow deep links) | `apps/frontend/src/**` |
| **Wave 3 (P2)** | `DH-007` | Antigravity | Codex | Frontend Automated Test Suite Expansion (`supported-models`, RBAC views, fail-closed badges, experimentation helpers) | `apps/frontend/src/**/*.test.ts`, `apps/frontend/src/**/*.test.tsx`, `apps/frontend/src/**/__tests__/**` |
| **Wave 4 (P1)** | `DH-008` | Codex | Antigravity | End-to-End Security, PDPA/PII Privacy, Track Isolation & System Independence Verification | `docs/agent-collaboration/REVIEW_LOG.md`, `HANDOFF.md` |
| **Wave 4 (P1)** | `DH-009` | Antigravity | Codex | Final Acceptance Testing, Browser Verification & Academic Showcase Runbook | `docs/agent-collaboration/**`, `USER_MANUAL.md`, `README.md` |

---

## 10. Unresolved Questions & Required Human Decisions

Recorded in [DECISION_LOG.md](file:///D:/workspaces/interviewx-datahub/docs/agent-collaboration/DECISION_LOG.md) for Codex verification and Human Development Team sign-off:
1. **`DEC-COL-002` (Git Base Commit):** Confirm creating `refactor/datahub-experimentation-rebaseline` from `feat/ollama-fineturne` (`4ceae54`) and reconciling the 2 divergent commits on `main` (`ebcb5ed`).
2. **`DEC-COL-005` (MLflow Upgrade vs. LangSmith Rejection):** Confirm keeping self-hosted MLflow `v2.17.0` as the sole experiment tracker and rejecting LangChain, LangGraph, and LangSmith.
3. **`DEC-COL-006` (Cloud Gemini Fine-Tuning Model Catalog Verification):** Confirm whether unverified `'models/gemini-3.8-flash'`, `'models/gemini-3.5-flash'`, `'models/gemini-3.5-flash-lite'` entries in `supported-models.ts` / `base_models.py` should be replaced with verified active Google AI tuning model IDs (or moved behind explicit feature config) after Codex checks API specs.
4. **`DEC-COL-007` (Production Terminology Reframing):** Confirm updating UI/docs to present DataHub's registry as an **Experimentation & Exportable Artifact Showcase** (while keeping existing `PRODUCTION` enum and `/training/models/active` API backward-compatible with zero DB migration).
5. **`DEC-COL-008` (Unified Option A LLM Gateway & Ollama RAG Support):** Confirm extending RAG Playground and structured answer evaluation to support local Ollama / OpenAI-compatible models through NestJS + FastAPI.
