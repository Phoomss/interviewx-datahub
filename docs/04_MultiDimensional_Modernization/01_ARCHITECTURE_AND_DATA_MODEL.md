# InterviewX Data Hub — Multi-Dimensional Architecture, Data Model & ADR

**Status:** IMPLEMENTED & VERIFIED  
**Database Schema:** 69 PostgreSQL public tables (`apps/backend/prisma/schema.prisma`)  
**Migration:** `20261213150000_add_multidimensional_evaluation_and_governance` (100% additive; rollback script included)

---

## 1. System Architecture & Responsibility Boundaries

InterviewX Data Hub operates as a **Modular Monolith (NestJS + PostgreSQL + MinIO + Redis/BullMQ)** paired with a stateless **FastAPI AI Processing Service** (Python 3.12 + Pydantic v2), preserving strict architectural invariants:

| Boundary | Owner | Responsibilities | Invariant |
|---|---|---|---|
| **InterviewX Data Hub (NestJS)** | Core Metadata & Governance API (`/api/v1`) | Ingestion, normalization, multi-stage deduplication, configurable dimensions, competencies, evaluation frameworks (STAR + Non-STAR), flexible rubrics, SME review, coverage analysis, versioned exports | Sole owner of Data Hub PostgreSQL access; never writes directly to InterviewX Core DB |
| **AI Processing Service (FastAPI)** | Internal AI & Validation (`/internal/v1`) | Document parsing/OCR, bilingual language policy validation, NFR02 calibration, evidence-based signal extraction (strictly no absent-evidence inference), multi-stage dedup mirror | No direct PostgreSQL access; authenticated via `x-internal-service-key` |
| **InterviewX Core Platform** | Production Interview Runtime | User sessions, question delivery, candidate responses, evaluation reports | Consumes approved versioned bundles/AI profile exports via contract + SHA-256 manifest |
| **Object Storage (MinIO)** | Immutable Artifacts | Raw files, 7-File Core Bundles (`core-bundles/{ver}/`), 5 AI Profile Exports (`ai-exports/{profile}/{ver}/`) | Track A / Track B isolation; checksummed manifests |

---

## 2. Multi-Dimensional Evaluation Model (STAR + Non-STAR)

STAR is **one optional behavioral framework among 9 supported framework types** — never mandatory for all interview questions.

### 2.1 Configurable Evaluation Dimensions (`interview_evaluation_dimensions`)
Stored in PostgreSQL and extensible via `POST /api/v1/interview-governance/dimensions` without schema edits. Baseline seed includes **17 dimensions**:
1. Behavioral Competency (`BEHAVIORAL_COMPETENCY`)
2. Technical Competency (`TECHNICAL_COMPETENCY`)
3. Problem-solving (`PROBLEM_SOLVING`)
4. Critical Thinking (`CRITICAL_THINKING`)
5. Communication (`COMMUNICATION`)
6. Decision-making (`DECISION_MAKING`)
7. Adaptability (`ADAPTABILITY`)
8. Learning Agility (`LEARNING_AGILITY`)
9. Leadership (`LEADERSHIP`)
10. Collaboration (`COLLABORATION`)
11. Ethics & Professionalism (`ETHICS_PROFESSIONALISM`)
12. Role-specific Knowledge (`ROLE_SPECIFIC_KNOWLEDGE`)
13. Analytical Thinking (`ANALYTICAL_THINKING`)
14. Creativity & Innovation (`CREATIVITY_INNOVATION`)
15. Conflict Resolution (`CONFLICT_RESOLUTION`)
16. Time Management (`TIME_MANAGEMENT`)
17. Ownership & Accountability (`OWNERSHIP_ACCOUNTABILITY`)

### 2.2 Evaluation Framework Library (`interview_evaluation_frameworks`)
Supports **9 framework types** (`EvaluationFrameworkType`):
- `STAR_BEHAVIORAL` (optional, behavioral only)
- `COMPETENCY_BASED`
- `TECHNICAL`
- `PROBLEM_SOLVING`
- `SITUATIONAL_JUDGMENT`
- `CASE_BASED`
- `KNOWLEDGE_BASED`
- `COMMUNICATION`
- `CUSTOM`

### 2.3 Flexible Rubrics (`interview_flexible_rubrics`)
Supports heterogeneous scoring scales, criteria, performance levels, weights, passing thresholds, and role/experience-level applicability:
- `RUBRIC-TECH-100` (`FW-TECHNICAL`): Numeric `0–100` (Technical Correctness 35%, Problem-Solving Approach 25%, Code Quality 20%, Performance & Security 20%, pass ≥ 70)
- `RUBRIC-STAR-5PT` (`FW-STAR-BEHAVIORAL`): Likert `1–5` (Situation 15%, Task 20%, Action 40%, Result 25%, pass ≥ 3.5)
- `RUBRIC-COMM-4PT` (`FW-COMMUNICATION`): 4-Band `1–4` (Clarity, Structure, Relevance, Explanation Quality — 25% each, pass ≥ 3.0)

### 2.4 Expected Evidence Signals
Structured on `interview_question_bank_items.expected_signals_json` and enforced in `services/ai-service/src/services/multidimensional_evaluator.py`:
- Distinct classifications: `POSITIVE`, `NEGATIVE`, `MISSING`, `WEAK`, `STRONG`, `UNSUPPORTED_CLAIM`.
- **No-Inference Guarantee:** `inferred_absent_evidence = False`; expected concepts absent from a candidate response are explicitly classified as `MISSING`.

---

## 3. Logical ERD (Additive Tables in Migration `20261213150000`)

```mermaid
erDiagram
  InterviewEvaluationDimension ||--o{ InterviewCompetency : categorizes
  InterviewEvaluationFramework ||--o{ InterviewFlexibleRubric : governs
  InterviewQuestionBankItem ||--o{ InterviewQuestionCompetency : links
  InterviewCompetency ||--o{ InterviewQuestionCompetency : linked_to
  InterviewQuestionBankItem ||--o{ InterviewQuestionFramework : uses
  InterviewEvaluationFramework ||--o{ InterviewQuestionFramework : applied_to
  InterviewQuestionBankItem ||--o{ InterviewQuestionRubric : evaluated_by
  InterviewFlexibleRubric ||--o{ InterviewQuestionRubric : bound_to
  InterviewIngestionBatch ||--o{ InterviewIngestionQuarantine : quarantines
  InterviewQuestionBankItem ||--o{ InterviewDeduplicationFinding : source_or_target
  User ||--o{ InterviewExpertReviewHistory : reviews
  User ||--o{ AiProfileExport : exports
```

---

## 4. Database Migration & Rollback Procedure

- **Forward Migration:** `apps/backend/prisma/migrations/20261213150000_add_multidimensional_evaluation_and_governance/migration.sql`
  - Additive values on `InterviewCareerStage`: `JUNIOR`, `MID_LEVEL`, `SENIOR`, `LEAD`
  - Additive columns on `interview_question_bank_items`: `job_family`, `normalized_content_hash`, `expected_signals_json`, `provenance_verified`, `dedup_classification`, `created_by_id`
  - 12 new tables (`57 -> 69` public tables); 0 existing rows modified or deleted.
- **Safe Rollback:** `apps/backend/prisma/migrations/20261213150000_add_multidimensional_evaluation_and_governance/rollback.sql` drops only the 12 newly added tables, 6 additive columns, and 7 new enums while preserving all 57 baseline tables.

---

## 5. Architecture Decision Record (ADR-004): LangChain & LangGraph Re-Evaluation

- **Decision:** **Retain Option A (Direct Python Provider Gateway + Pydantic v2 + Deterministic NestJS/FastAPI Services; 0 LangChain / 0 LangGraph dependencies).**
- **Rationale:**
  - Data normalization, multi-stage deduplication, role-masked template detection, quarantine routing, separation-of-duties review, and 5-profile export gating are deterministic workflows where PostgreSQL state and explicit NestJS/FastAPI code provide lower latency, simpler debugging, higher test determinism, and zero framework churn.
  - LLM drafting/extraction in `services/ai-service` is cleanly encapsulated behind `BaseLlmProvider` (`llm_provider.py`) with `prompt_registry.py`, circuit breaker, token accounting, and Pydantic validation.
  - Revisit trigger: Only adopt LangGraph inside `services/ai-service` if multi-turn autonomous agentic interviewing requires persistent graph checkpointing beyond stateless evaluation APIs.
