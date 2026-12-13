-- Additive Migration: Single Job Domain Rebaseline (DS01–DS06 & Core Export Bundles)
-- Zero destructive changes to existing 49 tables or universal taxonomy.

-- CreateEnum
CREATE TYPE "InterviewDatasetFamily" AS ENUM ('DS01_ROLE_COMPETENCY', 'DS02_TECHNICAL_KNOWLEDGE', 'DS03_QUESTION_BANK', 'DS04_RUBRIC_ANCHOR', 'DS05_REFERENCE_ANSWER', 'DS06_EVALUATION_CASE');

-- CreateEnum
CREATE TYPE "InterviewCareerStage" AS ENUM ('INTERNSHIP', 'ENTRY_LEVEL', 'FRESH_GRAD');

-- CreateEnum
CREATE TYPE "KnowledgeScopeType" AS ENUM ('SHARED_CORE', 'ROLE_SPECIFIC');

-- CreateEnum
CREATE TYPE "InterviewQuestionType" AS ENUM ('BEHAVIORAL', 'SITUATIONAL', 'FUNDAMENTAL_TECHNICAL', 'ROLE_SPECIFIC_TECHNICAL', 'PROBLEM_SOLVING');

-- CreateEnum
CREATE TYPE "InterviewDifficulty" AS ENUM ('BASIC', 'INTERMEDIATE', 'CHALLENGING');

-- CreateEnum
CREATE TYPE "InterviewDatasetLifecycle" AS ENUM ('RAW', 'EXTRACTED', 'NORMALIZED', 'AUTOMATED_VALIDATION', 'NEEDS_REVISION', 'VALIDATED', 'EXPERT_REVIEW', 'APPROVED', 'PUBLISHED', 'REJECTED', 'PENDING_REVIEW', 'DEPRECATED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CoreRubricDimension" AS ENUM ('Relevance_Accuracy', 'Structure', 'Logic', 'Completeness');

-- CreateEnum
CREATE TYPE "CoreBundleStatus" AS ENUM ('DRAFT', 'EXPORTED', 'PUBLISHED', 'DEPRECATED', 'ARCHIVED');

-- CreateTable: DS01
CREATE TABLE "interview_role_competencies" (
    "id" TEXT NOT NULL,
    "role_id" TEXT NOT NULL,
    "role_name" TEXT NOT NULL,
    "career_stage" "InterviewCareerStage" NOT NULL,
    "job_description" TEXT NOT NULL,
    "competency_id" TEXT NOT NULL,
    "knowledge_scope" "KnowledgeScopeType" NOT NULL DEFAULT 'ROLE_SPECIFIC',
    "required_skills_json" JSONB NOT NULL DEFAULT '[]',
    "skill_level" TEXT NOT NULL DEFAULT 'FOUNDATIONAL',
    "source_refs_json" JSONB NOT NULL DEFAULT '[]',
    "lifecycle_status" "InterviewDatasetLifecycle" NOT NULL DEFAULT 'NORMALIZED',
    "version" TEXT NOT NULL DEFAULT '0.1.0',
    "dataset_version_id" TEXT,
    "expert_reviewer_id" TEXT,
    "expert_review_notes" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "interview_role_competencies_pkey" PRIMARY KEY ("id")
);

-- CreateTable: DS02
CREATE TABLE "interview_technical_knowledge" (
    "id" TEXT NOT NULL,
    "knowledge_id" TEXT NOT NULL,
    "topic_domain" TEXT NOT NULL,
    "scope_type" "KnowledgeScopeType" NOT NULL,
    "applicable_roles_json" JSONB NOT NULL DEFAULT '[]',
    "competency_id" TEXT NOT NULL,
    "locale" TEXT NOT NULL DEFAULT 'en',
    "summary" TEXT NOT NULL,
    "key_concepts_json" JSONB NOT NULL DEFAULT '[]',
    "misconceptions_json" JSONB NOT NULL DEFAULT '[]',
    "source_refs_json" JSONB NOT NULL DEFAULT '[]',
    "license_track" "AuthenticTrack" NOT NULL DEFAULT 'TRACK_A_COMMERCIAL',
    "lifecycle_status" "InterviewDatasetLifecycle" NOT NULL DEFAULT 'NORMALIZED',
    "version" TEXT NOT NULL DEFAULT '0.1.0',
    "dataset_version_id" TEXT,
    "expert_reviewer_id" TEXT,
    "expert_review_notes" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "interview_technical_knowledge_pkey" PRIMARY KEY ("id")
);

-- CreateTable: DS03
CREATE TABLE "interview_question_bank_items" (
    "id" TEXT NOT NULL,
    "question_id" TEXT NOT NULL,
    "role_id" TEXT NOT NULL,
    "career_stage" "InterviewCareerStage" NOT NULL,
    "question_type" "InterviewQuestionType" NOT NULL,
    "competency_id" TEXT NOT NULL,
    "knowledge_refs_json" JSONB NOT NULL DEFAULT '[]',
    "difficulty" "InterviewDifficulty" NOT NULL DEFAULT 'BASIC',
    "locale" TEXT NOT NULL DEFAULT 'en',
    "question_text" TEXT NOT NULL,
    "expected_concepts_json" JSONB NOT NULL DEFAULT '[]',
    "follow_up_questions_json" JSONB NOT NULL DEFAULT '[]',
    "rubric_id" TEXT NOT NULL,
    "source_refs_json" JSONB NOT NULL DEFAULT '[]',
    "lifecycle_status" "InterviewDatasetLifecycle" NOT NULL DEFAULT 'NORMALIZED',
    "version" TEXT NOT NULL DEFAULT '0.1.0',
    "dataset_version_id" TEXT,
    "expert_reviewer_id" TEXT,
    "expert_review_notes" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "interview_question_bank_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable: DS04
CREATE TABLE "interview_rubric_anchors" (
    "id" TEXT NOT NULL,
    "rubric_id" TEXT NOT NULL,
    "rubric_version" TEXT NOT NULL,
    "evaluation_dimension" "CoreRubricDimension" NOT NULL,
    "dimension_description" TEXT NOT NULL,
    "scoring_scale" TEXT NOT NULL DEFAULT '0-100',
    "score_anchors_json" JSONB NOT NULL,
    "evidence_criteria_json" JSONB NOT NULL DEFAULT '[]',
    "examples_json" JSONB NOT NULL DEFAULT '[]',
    "lifecycle_status" "InterviewDatasetLifecycle" NOT NULL DEFAULT 'NORMALIZED',
    "dataset_version_id" TEXT,
    "expert_reviewer_id" TEXT,
    "expert_review_notes" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "interview_rubric_anchors_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_ds04_scoring_scale" CHECK ("scoring_scale" = '0-100')
);

-- CreateTable: DS05
CREATE TABLE "interview_reference_answers" (
    "id" TEXT NOT NULL,
    "reference_id" TEXT NOT NULL,
    "question_id" TEXT NOT NULL,
    "locale" TEXT NOT NULL DEFAULT 'en',
    "reference_answer" TEXT NOT NULL,
    "expected_concepts_json" JSONB NOT NULL DEFAULT '[]',
    "key_points_json" JSONB NOT NULL DEFAULT '[]',
    "answer_structure" TEXT NOT NULL DEFAULT 'CONCEPT_EXPLANATION',
    "star_components_json" JSONB,
    "acceptable_alternatives_json" JSONB NOT NULL DEFAULT '[]',
    "common_mistakes_json" JSONB NOT NULL DEFAULT '[]',
    "source_refs_json" JSONB NOT NULL DEFAULT '[]',
    "lifecycle_status" "InterviewDatasetLifecycle" NOT NULL DEFAULT 'NORMALIZED',
    "version" TEXT NOT NULL DEFAULT '0.1.0',
    "dataset_version_id" TEXT,
    "expert_reviewer_id" TEXT,
    "expert_review_notes" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "interview_reference_answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable: DS06
CREATE TABLE "interview_evaluation_cases" (
    "id" TEXT NOT NULL,
    "evaluation_case_id" TEXT NOT NULL,
    "question_id" TEXT NOT NULL,
    "candidate_answer" TEXT NOT NULL,
    "rubric_version" TEXT NOT NULL,
    "human_score" DOUBLE PRECISION,
    "human_dimension_scores_json" JSONB,
    "expert_feedback" TEXT,
    "ai_score" DOUBLE PRECISION,
    "ai_dimension_scores_json" JSONB,
    "ai_feedback" TEXT,
    "agreement_metric_json" JSONB,
    "error_category" TEXT,
    "is_gold_standard" BOOLEAN NOT NULL DEFAULT false,
    "lifecycle_status" "InterviewDatasetLifecycle" NOT NULL DEFAULT 'NORMALIZED',
    "evaluation_version" TEXT NOT NULL DEFAULT '0.1.0',
    "dataset_version_id" TEXT,
    "expert_reviewer_id" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "interview_evaluation_cases_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_ds06_gold_standard_requires_expert" CHECK ("is_gold_standard" = false OR ("lifecycle_status" IN ('APPROVED', 'PUBLISHED') AND "expert_reviewer_id" IS NOT NULL)),
    CONSTRAINT "chk_ds06_score_bounds" CHECK (("human_score" IS NULL OR ("human_score" >= 0 AND "human_score" <= 100)) AND ("ai_score" IS NULL OR ("ai_score" >= 0 AND "ai_score" <= 100)))
);

-- CreateTable: Core Bundle Exports
CREATE TABLE "core_dataset_export_bundles" (
    "id" TEXT NOT NULL,
    "bundle_version" TEXT NOT NULL,
    "schema_version" TEXT NOT NULL DEFAULT '1.0.0',
    "track" "AuthenticTrack" NOT NULL DEFAULT 'TRACK_A_COMMERCIAL',
    "status" "CoreBundleStatus" NOT NULL DEFAULT 'EXPORTED',
    "record_counts_json" JSONB NOT NULL,
    "file_checksums_json" JSONB NOT NULL,
    "manifest_json" JSONB NOT NULL,
    "manifest_integrity_hash" VARCHAR(64) NOT NULL,
    "storage_prefix" TEXT NOT NULL,
    "compatibility_json" JSONB NOT NULL,
    "traceability_json" JSONB NOT NULL,
    "exported_by_id" TEXT NOT NULL,
    "exported_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deprecated_at" TIMESTAMP(3),
    "rolled_back_from_id" TEXT,
    CONSTRAINT "core_dataset_export_bundles_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_core_bundle_track_a_only" CHECK ("track" = 'TRACK_A_COMMERCIAL'),
    CONSTRAINT "chk_core_bundle_hash_64" CHECK (char_length("manifest_integrity_hash") = 64)
);

-- CreateIndex
CREATE UNIQUE INDEX "uq_ds01_role_comp_stage_ver" ON "interview_role_competencies"("role_id", "competency_id", "career_stage", "version");
CREATE INDEX "interview_role_competencies_role_id_lifecycle_status_idx" ON "interview_role_competencies"("role_id", "lifecycle_status");

CREATE UNIQUE INDEX "uq_ds02_knowledge_ver" ON "interview_technical_knowledge"("knowledge_id", "version");
CREATE INDEX "interview_technical_knowledge_scope_type_lifecycle_status_idx" ON "interview_technical_knowledge"("scope_type", "lifecycle_status");
CREATE INDEX "interview_technical_knowledge_competency_id_idx" ON "interview_technical_knowledge"("competency_id");

CREATE UNIQUE INDEX "uq_ds03_question_ver" ON "interview_question_bank_items"("question_id", "version");
CREATE INDEX "interview_question_bank_items_role_id_career_stage_lifecycle_status_idx" ON "interview_question_bank_items"("role_id", "career_stage", "lifecycle_status");
CREATE INDEX "interview_question_bank_items_competency_id_locale_idx" ON "interview_question_bank_items"("competency_id", "locale");

CREATE UNIQUE INDEX "uq_ds04_rubric_ver_dim" ON "interview_rubric_anchors"("rubric_id", "rubric_version", "evaluation_dimension");
CREATE INDEX "interview_rubric_anchors_rubric_id_lifecycle_status_idx" ON "interview_rubric_anchors"("rubric_id", "lifecycle_status");

CREATE UNIQUE INDEX "uq_ds05_ref_ver" ON "interview_reference_answers"("reference_id", "version");
CREATE INDEX "interview_reference_answers_question_id_lifecycle_status_idx" ON "interview_reference_answers"("question_id", "lifecycle_status");

CREATE UNIQUE INDEX "uq_ds06_eval_ver" ON "interview_evaluation_cases"("evaluation_case_id", "evaluation_version");
CREATE INDEX "interview_evaluation_cases_question_id_lifecycle_status_idx" ON "interview_evaluation_cases"("question_id", "lifecycle_status");
CREATE INDEX "interview_evaluation_cases_is_gold_standard_idx" ON "interview_evaluation_cases"("is_gold_standard");

CREATE UNIQUE INDEX "core_dataset_export_bundles_bundle_version_key" ON "core_dataset_export_bundles"("bundle_version");
CREATE INDEX "core_dataset_export_bundles_status_exported_at_idx" ON "core_dataset_export_bundles"("status", "exported_at" DESC);

-- AddForeignKey
ALTER TABLE "interview_role_competencies" ADD CONSTRAINT "interview_role_competencies_dataset_version_id_fkey" FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "interview_role_competencies" ADD CONSTRAINT "interview_role_competencies_expert_reviewer_id_fkey" FOREIGN KEY ("expert_reviewer_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "interview_technical_knowledge" ADD CONSTRAINT "interview_technical_knowledge_dataset_version_id_fkey" FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "interview_technical_knowledge" ADD CONSTRAINT "interview_technical_knowledge_expert_reviewer_id_fkey" FOREIGN KEY ("expert_reviewer_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "interview_question_bank_items" ADD CONSTRAINT "interview_question_bank_items_dataset_version_id_fkey" FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "interview_question_bank_items" ADD CONSTRAINT "interview_question_bank_items_expert_reviewer_id_fkey" FOREIGN KEY ("expert_reviewer_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "interview_rubric_anchors" ADD CONSTRAINT "interview_rubric_anchors_dataset_version_id_fkey" FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "interview_rubric_anchors" ADD CONSTRAINT "interview_rubric_anchors_expert_reviewer_id_fkey" FOREIGN KEY ("expert_reviewer_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "interview_reference_answers" ADD CONSTRAINT "interview_reference_answers_dataset_version_id_fkey" FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "interview_reference_answers" ADD CONSTRAINT "interview_reference_answers_expert_reviewer_id_fkey" FOREIGN KEY ("expert_reviewer_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "interview_evaluation_cases" ADD CONSTRAINT "interview_evaluation_cases_dataset_version_id_fkey" FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "interview_evaluation_cases" ADD CONSTRAINT "interview_evaluation_cases_expert_reviewer_id_fkey" FOREIGN KEY ("expert_reviewer_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "core_dataset_export_bundles" ADD CONSTRAINT "core_dataset_export_bundles_exported_by_id_fkey" FOREIGN KEY ("exported_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Immutability Trigger: Published interview dataset records cannot be mutated in place
-- (only lifecycle_status transition to DEPRECATED or ARCHIVED is permitted).
CREATE OR REPLACE FUNCTION fn_prevent_published_interview_record_mutation()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.lifecycle_status = 'PUBLISHED' THEN
      RAISE EXCEPTION 'Cannot DELETE PUBLISHED interview dataset record %', OLD.id;
    END IF;
    RETURN OLD;
  END IF;

  IF OLD.lifecycle_status = 'PUBLISHED' THEN
    IF NEW.lifecycle_status NOT IN ('PUBLISHED', 'DEPRECATED', 'ARCHIVED') THEN
      RAISE EXCEPTION 'Invalid lifecycle transition from PUBLISHED to %', NEW.lifecycle_status;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_ds01_published_immutable BEFORE UPDATE OR DELETE ON "interview_role_competencies" FOR EACH ROW EXECUTE FUNCTION fn_prevent_published_interview_record_mutation();
CREATE TRIGGER trg_ds02_published_immutable BEFORE UPDATE OR DELETE ON "interview_technical_knowledge" FOR EACH ROW EXECUTE FUNCTION fn_prevent_published_interview_record_mutation();
CREATE TRIGGER trg_ds03_published_immutable BEFORE UPDATE OR DELETE ON "interview_question_bank_items" FOR EACH ROW EXECUTE FUNCTION fn_prevent_published_interview_record_mutation();
CREATE TRIGGER trg_ds04_published_immutable BEFORE UPDATE OR DELETE ON "interview_rubric_anchors" FOR EACH ROW EXECUTE FUNCTION fn_prevent_published_interview_record_mutation();
CREATE TRIGGER trg_ds05_published_immutable BEFORE UPDATE OR DELETE ON "interview_reference_answers" FOR EACH ROW EXECUTE FUNCTION fn_prevent_published_interview_record_mutation();
CREATE TRIGGER trg_ds06_published_immutable BEFORE UPDATE OR DELETE ON "interview_evaluation_cases" FOR EACH ROW EXECUTE FUNCTION fn_prevent_published_interview_record_mutation();
