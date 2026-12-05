-- Sync Enterprise Schema Migration (from 20261101000000_init to current schema.prisma)
-- Removes legacy plaintext PII columns from pii_vault and adds PDPA governance,
-- deep document intelligence, M:N taxonomy ontology, and training/model registry tables.

-- CreateEnum
CREATE TYPE "DocumentClassification" AS ENUM (
  'RESUME', 'CV', 'ACADEMIC_CV', 'PORTFOLIO', 'TRANSCRIPT', 'CERTIFICATE',
  'RECOMMENDATION_LETTER', 'RESEARCH_PAPER', 'PROJECT_REPORT',
  'EMPLOYMENT_DOCUMENT', 'SCHOLARSHIP_DOCUMENT', 'TRAINING_RECORD', 'OTHER'
);

-- CreateEnum
CREATE TYPE "TrainingEligibilityStatus" AS ENUM (
  'EXTRACTION_PENDING', 'EXTRACTION_COMPLETED', 'AWAITING_REVIEW', 'REVIEWED',
  'APPROVED_FOR_PROFILE_MANAGEMENT', 'APPROVED_FOR_DATASET_PREPARATION',
  'APPROVED_FOR_TRAINING', 'RESTRICTED', 'CONSENT_WITHDRAWN', 'REJECTED',
  'DELETION_PENDING', 'DELETED'
);

-- CreateEnum
CREATE TYPE "SubjectStatus" AS ENUM ('ACTIVE', 'CONSENT_WITHDRAWN', 'DELETION_PENDING', 'DELETED');

-- CreateEnum
CREATE TYPE "ConsentStatus" AS ENUM ('ACTIVE', 'WITHDRAWN', 'EXPIRED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "LegalBasis" AS ENUM ('CONSENT', 'CONTRACT', 'LEGAL_OBLIGATION', 'VITAL_INTERESTS', 'PUBLIC_TASK', 'LEGITIMATE_INTERESTS');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('PENDING_REVIEW', 'HUMAN_VERIFIED', 'AI_INFERRED', 'CORRECTED', 'REJECTED');

-- CreateEnum
CREATE TYPE "MalwareScanStatus" AS ENUM ('CLEAN', 'INFECTED', 'SUSPICIOUS', 'PENDING', 'SKIPPED');

-- CreateEnum
CREATE TYPE "TrainingMethod" AS ENUM ('LORA', 'QLORA', 'FULL');

-- CreateEnum
CREATE TYPE "ModelStatus" AS ENUM ('CANDIDATE', 'STAGING', 'PRODUCTION', 'ARCHIVED');

-- CreateTable: subjects
CREATE TABLE "subjects" (
    "id" TEXT NOT NULL,
    "pseudonymous_id" TEXT NOT NULL,
    "status" "SubjectStatus" NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable: consent_history
CREATE TABLE "consent_history" (
    "id" TEXT NOT NULL,
    "consent_id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "previous_state" JSONB,
    "new_state" JSONB,
    "reason" TEXT,
    "actor_id" TEXT,
    "actor_ip" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "consent_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable: processing_authorization_logs
CREATE TABLE "processing_authorization_logs" (
    "id" TEXT NOT NULL,
    "consent_id" TEXT,
    "document_id" TEXT,
    "subject_id" TEXT,
    "purpose" TEXT NOT NULL,
    "activity" TEXT NOT NULL,
    "data_category" TEXT,
    "is_authorized" BOOLEAN NOT NULL,
    "decision_code" TEXT NOT NULL,
    "decision_reason" TEXT NOT NULL,
    "evaluated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ip_address" TEXT,
    "actor_id" TEXT,
    CONSTRAINT "processing_authorization_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable: pii_access_logs
CREATE TABLE "pii_access_logs" (
    "id" TEXT NOT NULL,
    "vault_id" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,
    "actor_id" TEXT,
    "actor_role" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "fields_requested" JSONB NOT NULL,
    "access_decision" TEXT NOT NULL,
    "ip_address" TEXT,
    "accessed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "pii_access_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable: document_pages
CREATE TABLE "document_pages" (
    "id" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,
    "page_number" INTEGER NOT NULL,
    "page_text" TEXT NOT NULL,
    "ocr_applied" BOOLEAN NOT NULL DEFAULT false,
    "ocr_confidence" DOUBLE PRECISION,
    "tables_json" JSONB,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "document_pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable: document_sections
CREATE TABLE "document_sections" (
    "id" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,
    "section_name" TEXT NOT NULL,
    "raw_content" TEXT NOT NULL,
    "start_page" INTEGER NOT NULL DEFAULT 1,
    "end_page" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "document_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable: field_provenances
CREATE TABLE "field_provenances" (
    "id" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,
    "field_path" TEXT NOT NULL,
    "extracted_value" TEXT NOT NULL,
    "normalized_value" TEXT,
    "page_number" INTEGER,
    "section_name" TEXT,
    "paragraph_ref" TEXT,
    "text_start_offset" INTEGER,
    "text_end_offset" INTEGER,
    "source_text" TEXT,
    "extraction_method" TEXT NOT NULL DEFAULT 'text_segmentation',
    "confidence_score" DOUBLE PRECISION NOT NULL DEFAULT 0.9,
    "verification_status" "VerificationStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "is_ai_inferred" BOOLEAN NOT NULL DEFAULT false,
    "is_incomplete" BOOLEAN NOT NULL DEFAULT false,
    "reviewer_id" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "field_provenances_pkey" PRIMARY KEY ("id")
);

-- CreateTable: document_quality_validations
CREATE TABLE "document_quality_validations" (
    "id" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,
    "overall_score" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "file_integrity_valid" BOOLEAN NOT NULL DEFAULT true,
    "extraction_completeness" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "ocr_confidence_avg" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "timeline_consistency" BOOLEAN NOT NULL DEFAULT true,
    "cross_document_consistency" BOOLEAN NOT NULL DEFAULT true,
    "validation_issues" JSONB,
    "validated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "document_quality_validations_pkey" PRIMARY KEY ("id")
);

-- CreateTable: training_jobs
CREATE TABLE "training_jobs" (
    "id" TEXT NOT NULL,
    "job_name" TEXT NOT NULL,
    "base_model" TEXT NOT NULL,
    "method" "TrainingMethod" NOT NULL DEFAULT 'QLORA',
    "hyperparameters" JSONB NOT NULL,
    "status" "JobStatus" NOT NULL DEFAULT 'QUEUED',
    "dataset_export_id" TEXT,
    "checkpoint_uri" TEXT,
    "mlflow_run_id" TEXT,
    "eval_metrics" JSONB,
    "created_by_id" TEXT,
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "training_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable: model_versions
CREATE TABLE "model_versions" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "training_job_id" TEXT,
    "base_model" TEXT NOT NULL,
    "architecture" TEXT NOT NULL DEFAULT 'Transformer-Decoder',
    "artifact_uri" TEXT NOT NULL,
    "status" "ModelStatus" NOT NULL DEFAULT 'CANDIDATE',
    "evaluation_metrics" JSONB,
    "benchmark_score" DOUBLE PRECISION,
    "min_quality_score" DOUBLE PRECISION NOT NULL DEFAULT 0.80,
    "pii_scan_passed" BOOLEAN NOT NULL DEFAULT true,
    "approved_by_id" TEXT,
    "approved_at" TIMESTAMP(3),
    "published_at" TIMESTAMP(3),
    "deployment_endpoint" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "model_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable: M:N taxonomy join tables
CREATE TABLE "industry_professions" (
    "id" TEXT NOT NULL,
    "industry_id" TEXT NOT NULL,
    "profession_id" TEXT NOT NULL,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "industry_professions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "profession_skills" (
    "id" TEXT NOT NULL,
    "profession_id" TEXT NOT NULL,
    "skill_id" TEXT NOT NULL,
    "is_core" BOOLEAN NOT NULL DEFAULT true,
    "relevance" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "profession_skills_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "profession_interview_categories" (
    "id" TEXT NOT NULL,
    "profession_id" TEXT NOT NULL,
    "interview_category_id" TEXT NOT NULL,
    "relevance" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "profession_interview_categories_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "interview_category_formats" (
    "id" TEXT NOT NULL,
    "interview_category_id" TEXT NOT NULL,
    "interview_format_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "interview_category_formats_pkey" PRIMARY KEY ("id")
);

-- AlterTable: consent_records
ALTER TABLE "consent_records"
  ADD COLUMN "subject_ref_id" TEXT,
  ADD COLUMN "consent_version" TEXT NOT NULL DEFAULT '1.0',
  ADD COLUMN "legal_basis" "LegalBasis" NOT NULL DEFAULT 'CONSENT',
  ADD COLUMN "status" "ConsentStatus" NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN "permitted_purposes" JSONB,
  ADD COLUMN "permitted_data_categories" JSONB,
  ADD COLUMN "permitted_processing_activities" JSONB,
  ADD COLUMN "evidence_reference" TEXT,
  ADD COLUMN "collection_method" TEXT,
  ADD COLUMN "expires_at" TIMESTAMP(3),
  ADD COLUMN "withdrawn_at" TIMESTAMP(3),
  ADD COLUMN "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable: documents
ALTER TABLE "documents"
  ADD COLUMN "original_filename" TEXT,
  ADD COLUMN "detected_mime_type" TEXT,
  ADD COLUMN "file_extension" TEXT,
  ADD COLUMN "checksum_sha256" TEXT,
  ADD COLUMN "classification" "DocumentClassification" NOT NULL DEFAULT 'RESUME',
  ADD COLUMN "classification_confidence" DOUBLE PRECISION,
  ADD COLUMN "language" TEXT DEFAULT 'en',
  ADD COLUMN "page_count" INTEGER DEFAULT 1,
  ADD COLUMN "malware_scan_status" "MalwareScanStatus" NOT NULL DEFAULT 'CLEAN',
  ADD COLUMN "training_eligibility_status" "TrainingEligibilityStatus" NOT NULL DEFAULT 'EXTRACTION_PENDING',
  ADD COLUMN "training_eligibility_reason" TEXT,
  ADD COLUMN "subject_id" TEXT,
  ADD COLUMN "subject_ref_id" TEXT;

-- AlterTable: pii_vault (PDPA hardening: drop legacy plaintext columns, add AES-256-GCM vault fields)
ALTER TABLE "pii_vault"
  DROP COLUMN IF EXISTS "full_name",
  DROP COLUMN IF EXISTS "email",
  DROP COLUMN IF EXISTS "phone_number",
  DROP COLUMN IF EXISTS "address",
  DROP COLUMN IF EXISTS "national_id",
  DROP COLUMN IF EXISTS "date_of_birth",
  ADD COLUMN "subject_id" TEXT,
  ADD COLUMN "subject_ref_id" TEXT,
  ADD COLUMN "sensitive_data" JSONB,
  ADD COLUMN "encrypted_payload" TEXT,
  ADD COLUMN "encryption_key_id" TEXT DEFAULT 'vault-master-k1',
  ADD COLUMN "is_purged" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "retention_until" TIMESTAMP(3);

-- AlterTable: parsed_profiles
ALTER TABLE "parsed_profiles"
  ADD COLUMN "original_extracted_data" JSONB,
  ADD COLUMN "human_corrected_data" JSONB,
  ADD COLUMN "is_human_verified" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "verified_at" TIMESTAMP(3),
  ADD COLUMN "verified_by_id" TEXT;

-- AlterTable: dataset_exports
ALTER TABLE "dataset_exports"
  ADD COLUMN "manifest_storage_path" TEXT,
  ADD COLUMN "manifest_summary" JSONB;

-- AlterTable: taxonomy versioning & soft delete
ALTER TABLE "industries" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1, ADD COLUMN "deleted_at" TIMESTAMP(3);
ALTER TABLE "interview_categories" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1, ADD COLUMN "deleted_at" TIMESTAMP(3);
ALTER TABLE "interview_formats" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1, ADD COLUMN "deleted_at" TIMESTAMP(3);
ALTER TABLE "seniority_levels" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1, ADD COLUMN "deleted_at" TIMESTAMP(3);
ALTER TABLE "skill_categories" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1, ADD COLUMN "deleted_at" TIMESTAMP(3);
ALTER TABLE "skills" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1, ADD COLUMN "deleted_at" TIMESTAMP(3);

-- AlterTable: professions (optional primary industry + unique key + versioning/soft-delete)
ALTER TABLE "professions" DROP CONSTRAINT IF EXISTS "professions_industry_id_fkey";
DROP INDEX IF EXISTS "professions_industry_id_key_key";
ALTER TABLE "professions"
  ALTER COLUMN "industry_id" DROP NOT NULL,
  ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN "deleted_at" TIMESTAMP(3);

-- Indexes
CREATE UNIQUE INDEX "subjects_pseudonymous_id_key" ON "subjects"("pseudonymous_id");
CREATE INDEX "subjects_pseudonymous_id_idx" ON "subjects"("pseudonymous_id");
CREATE INDEX "subjects_status_idx" ON "subjects"("status");

CREATE INDEX "consent_records_subject_identifier_idx" ON "consent_records"("subject_identifier");
CREATE INDEX "consent_records_subject_ref_id_idx" ON "consent_records"("subject_ref_id");
CREATE INDEX "consent_records_status_is_active_idx" ON "consent_records"("status", "is_active");

CREATE INDEX "consent_history_consent_id_created_at_idx" ON "consent_history"("consent_id", "created_at" DESC);

CREATE INDEX "processing_authorization_logs_consent_id_idx" ON "processing_authorization_logs"("consent_id");
CREATE INDEX "processing_authorization_logs_document_id_idx" ON "processing_authorization_logs"("document_id");
CREATE INDEX "processing_authorization_logs_evaluated_at_idx" ON "processing_authorization_logs"("evaluated_at" DESC);

CREATE INDEX "documents_classification_idx" ON "documents"("classification");
CREATE INDEX "documents_training_eligibility_status_idx" ON "documents"("training_eligibility_status");
CREATE INDEX "documents_subject_id_idx" ON "documents"("subject_id");

CREATE INDEX "pii_vault_subject_id_idx" ON "pii_vault"("subject_id");
CREATE INDEX "pii_vault_subject_ref_id_idx" ON "pii_vault"("subject_ref_id");

CREATE INDEX "pii_access_logs_vault_id_accessed_at_idx" ON "pii_access_logs"("vault_id", "accessed_at" DESC);
CREATE INDEX "pii_access_logs_document_id_idx" ON "pii_access_logs"("document_id");

CREATE UNIQUE INDEX "document_pages_document_id_page_number_key" ON "document_pages"("document_id", "page_number");
CREATE INDEX "document_pages_document_id_idx" ON "document_pages"("document_id");
CREATE INDEX "document_sections_document_id_idx" ON "document_sections"("document_id");
CREATE INDEX "field_provenances_document_id_field_path_idx" ON "field_provenances"("document_id", "field_path");
CREATE UNIQUE INDEX "document_quality_validations_document_id_key" ON "document_quality_validations"("document_id");

CREATE UNIQUE INDEX "model_versions_name_version_key" ON "model_versions"("name", "version");
CREATE INDEX "model_versions_status_idx" ON "model_versions"("status");

CREATE UNIQUE INDEX "professions_key_key" ON "professions"("key");
CREATE UNIQUE INDEX "industry_professions_industry_id_profession_id_key" ON "industry_professions"("industry_id", "profession_id");
CREATE INDEX "industry_professions_profession_id_idx" ON "industry_professions"("profession_id");
CREATE UNIQUE INDEX "profession_skills_profession_id_skill_id_key" ON "profession_skills"("profession_id", "skill_id");
CREATE INDEX "profession_skills_skill_id_idx" ON "profession_skills"("skill_id");
CREATE UNIQUE INDEX "profession_interview_categories_profession_id_interview_cat_key" ON "profession_interview_categories"("profession_id", "interview_category_id");
CREATE INDEX "profession_interview_categories_interview_category_id_idx" ON "profession_interview_categories"("interview_category_id");
CREATE UNIQUE INDEX "interview_category_formats_interview_category_id_interview__key" ON "interview_category_formats"("interview_category_id", "interview_format_id");
CREATE INDEX "interview_category_formats_interview_format_id_idx" ON "interview_category_formats"("interview_format_id");

-- Foreign Keys
ALTER TABLE "consent_records" ADD CONSTRAINT "consent_records_subject_ref_id_fkey" FOREIGN KEY ("subject_ref_id") REFERENCES "subjects"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "consent_history" ADD CONSTRAINT "consent_history_consent_id_fkey" FOREIGN KEY ("consent_id") REFERENCES "consent_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "processing_authorization_logs" ADD CONSTRAINT "processing_authorization_logs_consent_id_fkey" FOREIGN KEY ("consent_id") REFERENCES "consent_records"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "processing_authorization_logs" ADD CONSTRAINT "processing_authorization_logs_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "documents" ADD CONSTRAINT "documents_subject_ref_id_fkey" FOREIGN KEY ("subject_ref_id") REFERENCES "subjects"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "pii_vault" ADD CONSTRAINT "pii_vault_subject_ref_id_fkey" FOREIGN KEY ("subject_ref_id") REFERENCES "subjects"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "pii_access_logs" ADD CONSTRAINT "pii_access_logs_vault_id_fkey" FOREIGN KEY ("vault_id") REFERENCES "pii_vault"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "document_pages" ADD CONSTRAINT "document_pages_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "document_sections" ADD CONSTRAINT "document_sections_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "field_provenances" ADD CONSTRAINT "field_provenances_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "document_quality_validations" ADD CONSTRAINT "document_quality_validations_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "training_jobs" ADD CONSTRAINT "training_jobs_dataset_export_id_fkey" FOREIGN KEY ("dataset_export_id") REFERENCES "dataset_exports"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "training_jobs" ADD CONSTRAINT "training_jobs_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "model_versions" ADD CONSTRAINT "model_versions_training_job_id_fkey" FOREIGN KEY ("training_job_id") REFERENCES "training_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "model_versions" ADD CONSTRAINT "model_versions_approved_by_id_fkey" FOREIGN KEY ("approved_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "professions" ADD CONSTRAINT "professions_industry_id_fkey" FOREIGN KEY ("industry_id") REFERENCES "industries"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "industry_professions" ADD CONSTRAINT "industry_professions_industry_id_fkey" FOREIGN KEY ("industry_id") REFERENCES "industries"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "industry_professions" ADD CONSTRAINT "industry_professions_profession_id_fkey" FOREIGN KEY ("profession_id") REFERENCES "professions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "profession_skills" ADD CONSTRAINT "profession_skills_profession_id_fkey" FOREIGN KEY ("profession_id") REFERENCES "professions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "profession_skills" ADD CONSTRAINT "profession_skills_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "profession_interview_categories" ADD CONSTRAINT "profession_interview_categories_profession_id_fkey" FOREIGN KEY ("profession_id") REFERENCES "professions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "profession_interview_categories" ADD CONSTRAINT "profession_interview_categories_interview_category_id_fkey" FOREIGN KEY ("interview_category_id") REFERENCES "interview_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "interview_category_formats" ADD CONSTRAINT "interview_category_formats_interview_category_id_fkey" FOREIGN KEY ("interview_category_id") REFERENCES "interview_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "interview_category_formats" ADD CONSTRAINT "interview_category_formats_interview_format_id_fkey" FOREIGN KEY ("interview_format_id") REFERENCES "interview_formats"("id") ON DELETE CASCADE ON UPDATE CASCADE;
