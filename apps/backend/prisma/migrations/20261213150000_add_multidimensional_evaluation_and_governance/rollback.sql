-- Safe Rollback for 20261213150000_add_multidimensional_evaluation_and_governance
-- Drops only the newly introduced tables and additive columns; preserves all prior 57 tables & data.

DROP TABLE IF EXISTS "ai_profile_exports";
DROP TABLE IF EXISTS "interview_expert_review_history";
DROP TABLE IF EXISTS "interview_deduplication_findings";
DROP TABLE IF EXISTS "interview_ingestion_quarantine";
DROP TABLE IF EXISTS "interview_ingestion_batches";
DROP TABLE IF EXISTS "interview_question_rubrics";
DROP TABLE IF EXISTS "interview_question_frameworks";
DROP TABLE IF EXISTS "interview_question_competencies";
DROP TABLE IF EXISTS "interview_flexible_rubrics";
DROP TABLE IF EXISTS "interview_evaluation_frameworks";
DROP TABLE IF EXISTS "interview_competencies";
DROP TABLE IF EXISTS "interview_evaluation_dimensions";

ALTER TABLE "interview_question_bank_items"
  DROP CONSTRAINT IF EXISTS "interview_question_bank_items_created_by_id_fkey",
  DROP COLUMN IF EXISTS "job_family",
  DROP COLUMN IF EXISTS "normalized_content_hash",
  DROP COLUMN IF EXISTS "expected_signals_json",
  DROP COLUMN IF EXISTS "provenance_verified",
  DROP COLUMN IF EXISTS "dedup_classification",
  DROP COLUMN IF EXISTS "created_by_id";

DROP TYPE IF EXISTS "AiExportProfileType";
DROP TYPE IF EXISTS "DeduplicationClassification";
DROP TYPE IF EXISTS "IngestionBatchStatus";
DROP TYPE IF EXISTS "IngestionSourceFormat";
DROP TYPE IF EXISTS "EvidenceSignalType";
DROP TYPE IF EXISTS "EvaluationFrameworkType";
DROP TYPE IF EXISTS "EvaluationDimensionCategory";
