-- Migration: 20261213150000_add_multidimensional_evaluation_and_governance
-- Strictly additive migration: adds multi-dimensional evaluation dimensions, competencies,
-- non-STAR + STAR evaluation frameworks, flexible rubrics, M:N links, structured ingestion
-- batches & quarantine, multi-stage deduplication findings, immutable expert review history,
-- and 5 separated AI export profiles with Dataset Cards.
-- Preserves all 57 existing tables and all existing data untouched.

-- 1. Additive values on existing InterviewCareerStage enum
ALTER TYPE "InterviewCareerStage" ADD VALUE IF NOT EXISTS 'JUNIOR';
ALTER TYPE "InterviewCareerStage" ADD VALUE IF NOT EXISTS 'MID_LEVEL';
ALTER TYPE "InterviewCareerStage" ADD VALUE IF NOT EXISTS 'SENIOR';
ALTER TYPE "InterviewCareerStage" ADD VALUE IF NOT EXISTS 'LEAD';

-- 2. New Enums (idempotent DO blocks)
DO $$ BEGIN
  CREATE TYPE "EvaluationDimensionCategory" AS ENUM (
    'BEHAVIORAL', 'TECHNICAL', 'COGNITIVE', 'COMMUNICATION',
    'LEADERSHIP', 'PROFESSIONALISM', 'DOMAIN_SPECIFIC', 'CUSTOM'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "EvaluationFrameworkType" AS ENUM (
    'STAR_BEHAVIORAL', 'COMPETENCY_BASED', 'TECHNICAL', 'PROBLEM_SOLVING',
    'SITUATIONAL_JUDGMENT', 'CASE_BASED', 'KNOWLEDGE_BASED', 'COMMUNICATION', 'CUSTOM'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "EvidenceSignalType" AS ENUM (
    'POSITIVE', 'NEGATIVE', 'MISSING', 'WEAK', 'STRONG', 'UNSUPPORTED_CLAIM'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "IngestionSourceFormat" AS ENUM ('CSV', 'XLSX', 'JSON', 'JSONL', 'API');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "IngestionBatchStatus" AS ENUM (
    'RECEIVED', 'PROCESSING', 'COMPLETED', 'COMPLETED_WITH_QUARANTINE', 'FAILED'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "DeduplicationClassification" AS ENUM (
    'EXACT_DUPLICATE', 'NEAR_DUPLICATE', 'DUPLICATE_TEMPLATE', 'SEMANTIC_SIMILARITY',
    'DOMAIN_INSUFFICIENT', 'UNIQUE', 'REQUIRES_HUMAN_REVIEW'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "AiExportProfileType" AS ENUM (
    'RAG_KNOWLEDGE', 'QUESTION_GENERATION', 'ANSWER_EVALUATION', 'FEEDBACK_GENERATION', 'FINE_TUNING'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 3. Additive columns on interview_question_bank_items
ALTER TABLE "interview_question_bank_items"
  ADD COLUMN IF NOT EXISTS "job_family" TEXT,
  ADD COLUMN IF NOT EXISTS "normalized_content_hash" VARCHAR(64),
  ADD COLUMN IF NOT EXISTS "expected_signals_json" JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS "provenance_verified" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "dedup_classification" "DeduplicationClassification" NOT NULL DEFAULT 'UNIQUE',
  ADD COLUMN IF NOT EXISTS "created_by_id" TEXT;

DO $$ BEGIN
  ALTER TABLE "interview_question_bank_items"
    ADD CONSTRAINT "interview_question_bank_items_created_by_id_fkey"
    FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS "interview_question_bank_items_normalized_content_hash_idx"
  ON "interview_question_bank_items"("normalized_content_hash");
CREATE INDEX IF NOT EXISTS "interview_question_bank_items_dedup_classification_idx"
  ON "interview_question_bank_items"("dedup_classification");

-- 4. Configurable Evaluation Dimensions
CREATE TABLE IF NOT EXISTS "interview_evaluation_dimensions" (
  "id" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "name_th" TEXT,
  "description" TEXT NOT NULL,
  "category" "EvaluationDimensionCategory" NOT NULL DEFAULT 'CUSTOM',
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "version" TEXT NOT NULL DEFAULT '1.0.0',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "interview_evaluation_dimensions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "interview_evaluation_dimensions_code_key" UNIQUE ("code")
);
CREATE INDEX IF NOT EXISTS "interview_evaluation_dimensions_category_is_active_idx"
  ON "interview_evaluation_dimensions"("category", "is_active");

-- 5. Competency Catalog
CREATE TABLE IF NOT EXISTS "interview_competencies" (
  "id" TEXT NOT NULL,
  "competency_code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "name_th" TEXT,
  "description" TEXT NOT NULL,
  "category" "EvaluationDimensionCategory" NOT NULL DEFAULT 'TECHNICAL',
  "dimension_id" TEXT,
  "indicators_json" JSONB NOT NULL DEFAULT '[]',
  "status" "InterviewDatasetLifecycle" NOT NULL DEFAULT 'VALIDATED',
  "version" TEXT NOT NULL DEFAULT '1.0.0',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "interview_competencies_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "interview_competencies_competency_code_key" UNIQUE ("competency_code"),
  CONSTRAINT "interview_competencies_dimension_id_fkey"
    FOREIGN KEY ("dimension_id") REFERENCES "interview_evaluation_dimensions"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "interview_competencies_category_status_idx"
  ON "interview_competencies"("category", "status");

-- 6. Evaluation Framework Library (STAR + Non-STAR)
CREATE TABLE IF NOT EXISTS "interview_evaluation_frameworks" (
  "id" TEXT NOT NULL,
  "framework_code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "name_th" TEXT,
  "description" TEXT NOT NULL,
  "framework_type" "EvaluationFrameworkType" NOT NULL,
  "configuration_json" JSONB NOT NULL DEFAULT '{}',
  "status" "InterviewDatasetLifecycle" NOT NULL DEFAULT 'VALIDATED',
  "version" TEXT NOT NULL DEFAULT '1.0.0',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "interview_evaluation_frameworks_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "interview_evaluation_frameworks_framework_code_key" UNIQUE ("framework_code")
);
CREATE INDEX IF NOT EXISTS "interview_evaluation_frameworks_framework_type_status_idx"
  ON "interview_evaluation_frameworks"("framework_type", "status");

-- 7. Flexible Rubrics (Different Scoring Scales, Criteria, Weights per Framework)
CREATE TABLE IF NOT EXISTS "interview_flexible_rubrics" (
  "id" TEXT NOT NULL,
  "rubric_code" TEXT NOT NULL,
  "framework_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "scoring_scale_json" JSONB NOT NULL DEFAULT '{"min":0,"max":100,"type":"numeric"}',
  "criteria_json" JSONB NOT NULL DEFAULT '[]',
  "performance_levels_json" JSONB NOT NULL DEFAULT '[]',
  "weights_json" JSONB NOT NULL DEFAULT '{}',
  "passing_threshold" DOUBLE PRECISION,
  "applicability_json" JSONB NOT NULL DEFAULT '{}',
  "status" "InterviewDatasetLifecycle" NOT NULL DEFAULT 'VALIDATED',
  "version" TEXT NOT NULL DEFAULT '1.0.0',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "interview_flexible_rubrics_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "uq_flex_rubric_code_ver" UNIQUE ("rubric_code", "version"),
  CONSTRAINT "interview_flexible_rubrics_framework_id_fkey"
    FOREIGN KEY ("framework_id") REFERENCES "interview_evaluation_frameworks"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "interview_flexible_rubrics_framework_id_status_idx"
  ON "interview_flexible_rubrics"("framework_id", "status");

-- 8. M:N Link Tables
CREATE TABLE IF NOT EXISTS "interview_question_competencies" (
  "id" TEXT NOT NULL,
  "question_id" TEXT NOT NULL,
  "competency_id" TEXT NOT NULL,
  "weight" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "interview_question_competencies_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "uq_q_comp" UNIQUE ("question_id", "competency_id"),
  CONSTRAINT "interview_question_competencies_question_id_fkey"
    FOREIGN KEY ("question_id") REFERENCES "interview_question_bank_items"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "interview_question_competencies_competency_id_fkey"
    FOREIGN KEY ("competency_id") REFERENCES "interview_competencies"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "interview_question_frameworks" (
  "id" TEXT NOT NULL,
  "question_id" TEXT NOT NULL,
  "framework_id" TEXT NOT NULL,
  "is_primary" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "interview_question_frameworks_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "uq_q_fw" UNIQUE ("question_id", "framework_id"),
  CONSTRAINT "interview_question_frameworks_question_id_fkey"
    FOREIGN KEY ("question_id") REFERENCES "interview_question_bank_items"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "interview_question_frameworks_framework_id_fkey"
    FOREIGN KEY ("framework_id") REFERENCES "interview_evaluation_frameworks"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "interview_question_rubrics" (
  "id" TEXT NOT NULL,
  "question_id" TEXT NOT NULL,
  "rubric_id" TEXT NOT NULL,
  "rubric_version" TEXT NOT NULL DEFAULT '1.0.0',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "interview_question_rubrics_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "uq_q_rubric" UNIQUE ("question_id", "rubric_id"),
  CONSTRAINT "interview_question_rubrics_question_id_fkey"
    FOREIGN KEY ("question_id") REFERENCES "interview_question_bank_items"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "interview_question_rubrics_rubric_id_fkey"
    FOREIGN KEY ("rubric_id") REFERENCES "interview_flexible_rubrics"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- 9. Ingestion Batches & Invalid Record Quarantine
CREATE TABLE IF NOT EXISTS "interview_ingestion_batches" (
  "id" TEXT NOT NULL,
  "batch_code" TEXT NOT NULL,
  "source_format" "IngestionSourceFormat" NOT NULL,
  "source_name" TEXT NOT NULL,
  "source_checksum" VARCHAR(64),
  "total_rows" INTEGER NOT NULL DEFAULT 0,
  "accepted_count" INTEGER NOT NULL DEFAULT 0,
  "quarantined_count" INTEGER NOT NULL DEFAULT 0,
  "duplicate_flagged_count" INTEGER NOT NULL DEFAULT 0,
  "status" "IngestionBatchStatus" NOT NULL DEFAULT 'RECEIVED',
  "summary_json" JSONB NOT NULL DEFAULT '{}',
  "triggered_by_id" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completed_at" TIMESTAMP(3),
  CONSTRAINT "interview_ingestion_batches_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "interview_ingestion_batches_batch_code_key" UNIQUE ("batch_code"),
  CONSTRAINT "interview_ingestion_batches_triggered_by_id_fkey"
    FOREIGN KEY ("triggered_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "interview_ingestion_batches_status_created_at_idx"
  ON "interview_ingestion_batches"("status", "created_at" DESC);

CREATE TABLE IF NOT EXISTS "interview_ingestion_quarantine" (
  "id" TEXT NOT NULL,
  "batch_id" TEXT NOT NULL,
  "row_index" INTEGER NOT NULL,
  "raw_payload_json" JSONB NOT NULL,
  "validation_errors_json" JSONB NOT NULL,
  "resolved" BOOLEAN NOT NULL DEFAULT false,
  "resolution_note" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "interview_ingestion_quarantine_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "interview_ingestion_quarantine_batch_id_fkey"
    FOREIGN KEY ("batch_id") REFERENCES "interview_ingestion_batches"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "interview_ingestion_quarantine_batch_id_resolved_idx"
  ON "interview_ingestion_quarantine"("batch_id", "resolved");

-- 10. Multi-Stage Deduplication & Role-Masked Generic Template Findings
CREATE TABLE IF NOT EXISTS "interview_deduplication_findings" (
  "id" TEXT NOT NULL,
  "source_question_id" TEXT NOT NULL,
  "target_question_id" TEXT,
  "classification" "DeduplicationClassification" NOT NULL,
  "detection_method" TEXT NOT NULL,
  "exact_hash_match" BOOLEAN NOT NULL DEFAULT false,
  "lexical_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "tfidf_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "embedding_score" DOUBLE PRECISION,
  "role_specificity_score" DOUBLE PRECISION NOT NULL DEFAULT 1,
  "is_generic_template" BOOLEAN NOT NULL DEFAULT false,
  "rationale" TEXT NOT NULL,
  "review_status" "QualityReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "reviewed_by_id" TEXT,
  "review_notes" TEXT,
  "reviewed_at" TIMESTAMP(3),
  "detected_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "interview_deduplication_findings_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "interview_deduplication_findings_source_question_id_fkey"
    FOREIGN KEY ("source_question_id") REFERENCES "interview_question_bank_items"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "interview_deduplication_findings_target_question_id_fkey"
    FOREIGN KEY ("target_question_id") REFERENCES "interview_question_bank_items"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "interview_deduplication_findings_reviewed_by_id_fkey"
    FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "interview_deduplication_findings_classification_review_status_idx"
  ON "interview_deduplication_findings"("classification", "review_status");
CREATE INDEX IF NOT EXISTS "interview_deduplication_findings_source_question_id_idx"
  ON "interview_deduplication_findings"("source_question_id");

-- 11. Immutable Expert Review History
CREATE TABLE IF NOT EXISTS "interview_expert_review_history" (
  "id" TEXT NOT NULL,
  "dataset_family" "InterviewDatasetFamily" NOT NULL,
  "record_id" TEXT NOT NULL,
  "reviewer_id" TEXT NOT NULL,
  "previous_status" "InterviewDatasetLifecycle" NOT NULL,
  "new_status" "InterviewDatasetLifecycle" NOT NULL,
  "review_notes" TEXT NOT NULL,
  "rejection_reason" TEXT,
  "criteria_json" JSONB NOT NULL DEFAULT '{}',
  "import_batch_ref" TEXT,
  "reviewed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "interview_expert_review_history_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "interview_expert_review_history_reviewer_id_fkey"
    FOREIGN KEY ("reviewer_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "interview_expert_review_history_family_record_reviewed_idx"
  ON "interview_expert_review_history"("dataset_family", "record_id", "reviewed_at" DESC);
CREATE INDEX IF NOT EXISTS "interview_expert_review_history_reviewer_id_reviewed_at_idx"
  ON "interview_expert_review_history"("reviewer_id", "reviewed_at" DESC);

-- 12. 5 Separated AI Export Profiles + Dataset Cards
CREATE TABLE IF NOT EXISTS "ai_profile_exports" (
  "id" TEXT NOT NULL,
  "profile" "AiExportProfileType" NOT NULL,
  "export_version" TEXT NOT NULL,
  "format" TEXT NOT NULL DEFAULT 'jsonl',
  "record_count" INTEGER NOT NULL DEFAULT 0,
  "eligible_only" BOOLEAN NOT NULL DEFAULT true,
  "pii_verified" BOOLEAN NOT NULL DEFAULT true,
  "checksum_sha256" VARCHAR(64) NOT NULL,
  "manifest_json" JSONB NOT NULL,
  "dataset_card_json" JSONB NOT NULL,
  "dataset_card_md" TEXT NOT NULL,
  "storage_prefix" TEXT NOT NULL,
  "exported_by_id" TEXT NOT NULL,
  "exported_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ai_profile_exports_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "uq_ai_profile_export_ver" UNIQUE ("profile", "export_version"),
  CONSTRAINT "ai_profile_exports_exported_by_id_fkey"
    FOREIGN KEY ("exported_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "ai_profile_exports_profile_exported_at_idx"
  ON "ai_profile_exports"("profile", "exported_at" DESC);
