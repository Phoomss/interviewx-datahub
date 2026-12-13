# InterviewX Data Hub — Pipeline, Governance, AI Export & Operational Runbook

**Status:** IMPLEMENTED & VERIFIED  
**API Prefix:** `/api/v1/interview-governance/*` (NestJS) & `/internal/v1/interview-datasets/*` (FastAPI)

---

## 1. Multi-Format Data Ingestion & Quarantine (`POST /api/v1/interview-governance/ingestion/batches`)

- **Supported Formats:** `CSV` (RFC-4180 + UTF-8 BOM + Thai/English quotes), `JSON`, `JSONL`, `XLSX` (parsed JSON), `API`.
- **Normalization Rules (`normalizeInterviewText`):**
  1. Strip UTF-8 BOM (`\uFEFF`) and zero-width characters (`\u200B–\u200D`).
  2. Apply Unicode `NFC` normalization (critical for consistent Thai combining tone/vowel marks).
  3. Normalize smart quotes and collapse whitespace.
  4. Compute canonical SHA-256 `normalized_content_hash`.
- **Quarantine Guarantee:** Invalid rows (short text `< 12` chars, missing `roleId`/`competencyId`, invalid enum, missing `expectedConcepts`, or DB unique constraint conflicts) are persisted in `interview_ingestion_quarantine` with exact row index and validation errors. Records are **never silently discarded** and **never auto-approved** (`lifecycleStatus = NORMALIZED`, `provenanceVerified = false`).

---

## 2. Multi-Stage Deduplication & Role-Masked Detection (`POST /api/v1/interview-governance/deduplication/scan`)

Combines 5 complementary stages (never relying on a single cosine threshold):
1. **Exact Normalized Content Hash** (`EXACT_DUPLICATE`)
2. **Bilingual Thai/English Tokenization** (`Intl.Segmenter('th')` + regex fallback) + **Token Jaccard Similarity**
3. **Corpus TF-IDF Cosine Similarity**
4. **Role & Competency Context Awareness** (`NEAR_DUPLICATE` for `>= 0.80` same role; `REQUIRES_HUMAN_REVIEW` / `SEMANTIC_SIMILARITY` for `>= 0.65`)
5. **Role-Masked Generic Template Detector** (`DUPLICATE_TEMPLATE` / `DOMAIN_INSUFFICIENT`): Flags generic clichés (e.g., `"What challenges have you faced in your job?"`) disguised as technical role questions while preserving domain-rich questions (e.g., `"How would you optimize database indexing for a high-throughput PostgreSQL service?"`).

All findings are persisted in `interview_deduplication_findings` for SME review via `POST /api/v1/interview-governance/deduplication/findings/:id/review`.

---

## 3. Expert Review Governance & Offline CSV Workflow

- **Separation of Duties:** `InterviewDatasetsService.submitExpertReview` and `CoverageAndExportService.importReviewCsv` block self-approval (`ForbiddenException` when `createdById === reviewerId` and `decision === 'APPROVED'`).
- **Immutable Review History:** Every SME decision writes to `interview_expert_review_history` and `audit_logs`.
- **Offline CSV Review:**
  - Export worksheet: `GET /api/v1/interview-governance/reviews/export-csv`
  - Controlled validated re-import: `POST /api/v1/interview-governance/reviews/import-csv` (validates decision enum, notes `>= 5` chars, immutability of `PUBLISHED` rows, and separation of duties).

---

## 4. Multi-Dimensional Coverage & Gap Analysis (`GET /api/v1/interview-governance/coverage`)

Reports real-time totals (`totalRecords`, `uniqueRecords`, `approvedRecords`, `pendingRecords`, `rejectedRecords`, `duplicateRecords`, `provenanceVerifiedRecords`, `completeEvaluationCriteriaRecords`), distributions across Role, Job Family, Experience Level, Question Type, Competency, Evaluation Framework, Rubric, Review Status, and Deduplication Class, plus severity-ranked `coverageGaps`.

---

## 5. Separated AI Export Profiles (`POST /api/v1/interview-governance/ai-exports`)

| Profile | Target AI Use Case | Eligibility & Governance Rules |
|---|---|---|
| `RAG_KNOWLEDGE` | Retrieval of questions, technical knowledge, competencies & rubrics | `APPROVED`/`PUBLISHED`, non-`EXACT_DUPLICATE`, Track A commercial knowledge |
| `QUESTION_GENERATION` | Job-specific interview question generation | `APPROVED`/`PUBLISHED`, non-`EXACT_DUPLICATE`, includes follow-ups & framework links |
| `ANSWER_EVALUATION` | Multi-framework answer scoring & evidence extraction | `APPROVED`/`PUBLISHED`, attaches frameworks, rubrics, signals & `DO_NOT_INFER_ABSENT_EVIDENCE` policy |
| `FEEDBACK_GENERATION` | Constructive candidate feedback | `APPROVED`/`PUBLISHED` questions paired with `APPROVED` DS05 reference answers |
| `FINE_TUNING` | Supervised fine-tuning (JSONL chat messages) | Requires `explicitFineTuningConsent=true`, `APPROVED` DS03+DS05, verified provenance/source refs |

Every export runs a fail-closed **PII Leakage Gate** (`email`, `thai_national_id`, `phone_number`), uploads `dataset.{format}`, `dataset_card.md`, `dataset_card.json`, and `export_manifest.json` to MinIO, and records SHA-256 checksums + `AuditLog`.

---

## 6. Security, Privacy & Limitations

- Global `JwtAuthGuard` + `RolesGuard` enforce least-privilege RBAC across every new endpoint (`ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `AUDITOR`, `VIEWER`).
- Operational candidate PII is isolated from reusable interview datasets; export payloads fail closed on PII detection.
- **Privacy Limitation:** Automated PII regex filtering and anonymization substantially reduce exposure risk but cannot guarantee zero indirect re-identification risk if free-text fields contain unique personal narratives; human SME review remains mandatory before approval.

---

## 7. Deployment & Operational Runbook

```powershell
# 1. Apply additive migration safely
Get-Content -Raw apps/backend/prisma/migrations/20261213150000_add_multidimensional_evaluation_and_governance/migration.sql |
  docker exec -i interviewx-postgres psql -U interviewx -d interviewx_datahub -v ON_ERROR_STOP=1

# 2. Rebuild and restart services
docker compose up -d --build backend ai-service frontend

# 3. Verify health & seed 17 dimensions / 9 frameworks / 3 flexible rubrics (idempotent)
docker compose ps
# POST /api/v1/interview-governance/library/seed-baseline (with ADMIN Bearer token)
```
