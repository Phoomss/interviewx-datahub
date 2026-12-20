# PROJECT_CONTEXT.md — InterviewX DataHub

> **Document Status:** `APPROVED` (Awaiting Human Development Team Approval)  
> **Last Updated:** 2026-12-20  
> **Prepared By:** Google Antigravity (Architecture, Planning & Verification Agent)  
> **Baseline Git Reference:** Branch `feat/ollama-fineturne` @ commit `4ceae54` (`Add native gemma 2 chat template validation`)

---

## 1. Strategic Positioning: InterviewX vs. InterviewX DataHub

- **InterviewX (Main Project):** The main research project and end-user AI interview simulation & rubric evaluation application. Its complete AI research and development scope must be preserved.
- **InterviewX DataHub (This Repository):** An **independent supplementary AI experimentation and showcase platform** that supports InterviewX research and academic demonstration.
- **Independence Invariant:**
  - DataHub is **NOT** a mandatory production runtime subsystem of InterviewX.
  - Both systems must remain independently operable (artifacts and versioned bundles are exchanged explicitly via approved export manifests, never via mandatory runtime DB or synchronous service coupling).

---

## 2. Supported Capabilities of InterviewX DataHub

InterviewX DataHub is an existing, actively developed brownfield platform (NOT greenfield — do not rebuild). It supports:

1. **Dataset Experimentation & Governance:**
   - Resume / CV / Candidate Profile ingestion, parsing, deep extraction, provenance tracking, consent-governed PII Vault (AES-256-GCM), and PDPA/GDPR revocation purge.
   - Authentic DataHub (M1–M4) with Track A (Commercial-Safe) vs. Track B (Research-Only) isolation, license verification, immutable raw artifacts, version freezing, and Stages 2–8 quality governance.
   - Software & IT Interview Domain Datasets (`DS01–DS06`) with multi-dimensional evaluation frameworks (17 dimensions, 9 frameworks including STAR + 8 non-STAR, heterogeneous rubrics, deduplication, and 5 separated AI export profiles).
2. **Dataset Generation:**
   - Synthetic candidate and multi-domain interview dataset synthesis (`ten_domain_diversity`, `question_diversity_engine`, `universal_generator`, Thai & Global accredited university banks).
3. **Multi-Model Training & Fine-Tuning:**
   - Explicit `DRY_RUN` vs. `REAL_TRAINING` modes for LoRA/QLoRA fine-tuning.
   - Supported Base Model Registry (`GET /api/v1/models/supported`) with `scb10x/llama3.1-typhoon2-8b-instruct` default plus Gemma 2, Gemma 3, Llama 3.1, and Qwen 2.5 support.
   - Self-hosted Google Colab GPU QLoRA Training Worker (`infra/colab/`), cloud fine-tuning integrations (OpenAI, Gemini), and local OpenAI-compatible inference (Ollama).
4. **AI Evaluation, RAG Grounding & Model Benchmarking:**
   - Fail-closed automated evaluation harness (`NOT_EVALUATED` when real outputs/GPU worker are absent), model comparison (`base` vs. fine-tuned adapter), cloud benchmarking, RAG & rubric grounding playground (`rag_grounding.py`), and `interview_evaluation.py`.
5. **Experiment Tracking & Model Artifact Export:**
   - MLflow `v2.17.0` run logging, DVC SHA-256 dataset hashing, SeaweedFS/MinIO S3 artifact storage, 8-point Production Model Registry integrity gate, 7-file Core Bundle export, and GGUF/LoRA adapter artifact packaging.
6. **Academic Demonstration & Showcase:**
   - Interactive Next.js 14 Studio across 10 routes (`/`, `/login`, `/taxonomy`, `/synthetic`, `/resumes`, `/resumes/[id]/review`, `/quality`, `/datasets`, `/consent`, `/analytics`) with 6-role RBAC.

---

## 3. Repository & Documentation Landscape

| Area | Location | Purpose | Status Observed |
|---|---|---|---|
| Shared Agent Rules | `AGENTS.md` | Single repository-level instruction source for all agents | Updated to integrate multi-agent workflow (preserves all legacy rules) |
| Collaboration Hub | `docs/agent-collaboration/` | Shared Codex × Antigravity planning, tasking, handoff, review & approval docs | Newly established (awaiting human approval) |
| Master System Manual | `SYSTEM.md` | High-level system architecture and operations manual | Partially lags latest commits (`56` models listed vs. `68` live Prisma models; lacks Colab/Ollama/10-domain updates) |
| Context Guides (00–11) | `context/` | Detailed subsystem context (`00-PROJECT-CONTEXT.md` .. `11-ROADMAP.md`) | Active reference; some links still use legacy macOS `file:///Users/mac/...` paths |
| Rebaseline Audits | `docs/03_DataHub_Rebaseline_Audit/`, `docs/03_Product_Direction_Rebaseline_v1.3/` | Prior domain rebaseline & v1.3 product direction packages | Preserved reference (`03_Scope_Rebaseline_v1.3/` is superseded draft) |
| Modernization Reports | `docs/04_MultiDimensional_Modernization/` | Multi-dimensional evaluation & 10-domain audit completion reports | Preserved reference |
| Original InterviewX Docs | `docs-interviex/` | Untouched original v1.0–v1.2 InterviewX Core specifications | Read-only baseline (never modify) |
| Authentic Data Pipeline | `data/authentic/` | Manifests, license matrix, checksums, reports, Python pipeline scripts | Active; `raw/*` and `processed/*` binaries are `.gitignore`d |
| Colab GPU Worker | `infra/colab/` | Self-hosted Colab QLoRA worker, notebook, CPU regression tests & README | Active on `feat/ollama-fineturne` |
| CI/CD Pipeline | `.github/workflows/ci.yml` | Backend, Frontend, AI Service (with Option A guard), Authentic invariants | Active (currently triggers on `main` and `develop` only) |

---

## 4. Non-Negotiable Preservation Commitments

Every task executed by Antigravity or Codex must preserve:
- Existing authentic datasets, Track A / Track B isolation, provenance, checksums, and license records.
- Existing synthetic datasets, versions, and frozen dataset records.
- PostgreSQL immutability triggers and `CHECK` constraints across all 14 committed migrations.
- Existing training history, model checkpoints, model artifacts, MLflow metadata, and benchmark results.
- Existing developer work and untouched `docs-interviex/` baseline files.
