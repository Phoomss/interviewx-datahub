# APPROVAL_GATES.md — Human Approval Gates & Safety Controls

> **Authority Statement:** The Human Development Team retains final authority over InterviewX DataHub. Neither **Google Antigravity** nor **OpenAI Codex** may bypass a gate, self-approve a change, or infer human approval from the other agent's recommendation.

---

## 1. Mandatory Human Approval Gate Matrix

| Gate ID | Gate Name | Triggering Actions | Required Artifacts Before Requesting Approval | Blocking Rule |
|---|---|---|---|---|
| **G1** | **Scope, Workflow & Architecture Gate** | Approving initial collaboration workflow (`DH-000`), changing project scope, approving new tasks to `READY`, changing service boundaries, or resolving Codex × Antigravity disagreements | Updated `TARGET_SCOPE.md` / `TASK_BOARD.md` / `DECISION_LOG.md` with repository evidence & trade-offs | Hard stop until human explicitly writes `APPROVED` |
| **G2** | **Database Schema & Migration Gate** | Any modification to `apps/backend/prisma/schema.prisma`, new Prisma migrations, seed/import data changes, or modifications to PostgreSQL triggers/`CHECK` constraints | Migration design + `rollback.sql` plan + impact assessment on existing 68 models and immutability triggers in `DECISION_LOG.md` | Hard stop before editing schema or running migrations; destructive DB commands are **permanently prohibited** without explicit override |
| **G3** | **Dependency & Infrastructure Gate** | Adding/removing/upgrading packages (`package.json`, `requirements.txt`, `requirements-dev.txt`), modifying `docker-compose.yml`, `.github/workflows/ci.yml`, or adding any AI framework (Option A policy blocks LangChain/LangGraph) | Justification, security/license check, size/maintenance impact in `DECISION_LOG.md` | Hard stop before installing or modifying dependency manifests |
| **G4** | **Destructive or High-Risk Change Gate** | Deleting files, deprecating/removing public API endpoints, altering RBAC/Auth/PII Vault/Consent Purge logic, or modifying `data/authentic/` governance configs | Explicit risk analysis, rollback plan, and cross-agent security review in `REVIEW_LOG.md` | Hard stop; preserved datasets, artifacts, and `docs-interviex/` may never be destructively altered |
| **G5** | **Model Selection, GPU Compute, Paid API & External Publishing Gate** | Changing default/supported base models, running Colab/cloud GPU fine-tuning (`REAL_TRAINING`), running paid cloud LLM/fine-tuning/embedding API calls, promoting models to `PRODUCTION`, or uploading datasets/artifacts externally | Cost/compute estimate, dataset eligibility & Zero-PII verification, and target model/destination spec | Hard stop; zero unapproved GPU runs, paid API invocations, or external uploads |
| **G6** | **Git Commit, Push & Branch Merge Gate** | Creating commits, pushing to `origin`, creating/merging `refactor/datahub-experimentation-rebaseline` or `agent/*` branches, or merging into `develop`/`main` | Clean `git diff`, completed `HANDOFF.md`, cross-agent `REVIEW_LOG.md` (`APPROVED` / `APPROVED_WITH_NOTES`), and passing automated checks | Hard stop; never auto-merge, never force-push, never commit/push without explicit authorization |
| **G7** | **Final Acceptance Gate** | Closing a milestone or marking the DataHub rebaseline ready for academic showcase / release | Completed `DH-009` acceptance report, full verification evidence, honest known-limitations list | Final sign-off exclusively by the Human Development Team |

---

## 2. Current Gate Status (2026-12-20)

| Gate | Item | Current Status | Action Required from Human Team |
|---|---|---|---|
| **G1** | Collaboration workflow & shared context (`DH-000`, `DEC-COL-001`) | `APPROVED` | Review and approve `AGENTS.md` and `docs/agent-collaboration/*.md` |
| **G1** | Comprehensive Architecture Audit & Rebaseline (`DH-AUD-001`) | `REVIEW_REQUIRED` | Awaiting Codex independent review in `REVIEW_LOG.md` + Human approval of `ARCHITECTURE_AUDIT_REPORT.md` |
| **G1 / G6** | Integration branch base commit (`DEC-COL-002`) | `APPROVED` | Confirm base commit (`feat/ollama-fineturne` @ `4ceae54` + reconcile 2 commits from `main`) and authorize creating `refactor/datahub-experimentation-rebaseline` + committing setup/audit docs |
| **G3** | CI expansion for `infra/colab` CPU tests (`DEC-COL-003`) | `APPROVED` | Approve or defer adding Colab CPU tests and integration branch triggers in `DH-005` |
| **G1** | Option A & MLflow Tooling Strategy (`DEC-COL-004`, `DEC-COL-005`) | `APPROVED` | Confirm zero LangChain/LangGraph/LangSmith and upgrading self-hosted MLflow `v2.17.0` |
| **G5** | Cloud Gemini Fine-Tuning Model Catalog (`DEC-COL-006`) | `APPROVED` | Approve reconciling unverified Gemini tuning model IDs after Codex verification |
| **G1** | Showcase Reframing & Unified Ollama/RAG Gateway (`DEC-COL-007`, `DEC-COL-008`) | `APPROVED` | Approve reframing UI/docs without DB changes and enabling Ollama/local models in RAG & Evaluation UI |
| **G1** | Initial Rebaseline Backlog (`DH-001`–`DH-009`) | `APPROVED` | Approve priority/assignments and authorize `DH-001` to move to `READY` |

---

## 3. Non-Negotiable Safety & Preservation Checklist

Before approving any task handoff or merge, verify all items below remain intact:
- [ ] Existing authentic datasets, Track A/B isolation, provenance, checksums, and licenses preserved.
- [ ] Existing synthetic datasets, dataset versions, and frozen records preserved.
- [ ] Database immutability triggers and `CHECK` constraints intact; zero destructive DB commands executed.
- [ ] Existing training history, model checkpoints, model artifacts, and benchmark results preserved.
- [ ] Existing developer work and untouched `docs-interviex/` baseline files preserved.
- [ ] Zero secrets exposed in diffs, logs, or documentation.
- [ ] Zero unapproved GPU training runs, paid API calls, or external uploads executed.
- [ ] Zero mandatory runtime coupling introduced between DataHub and InterviewX Core.
- [ ] No fabricated metrics, placeholder URIs, or unexecuted test claims present.
