-- Phase 2 Stage 2 (M1) — Additive Authentic DataHub Subsystem Migration
-- Non-breaking extension of UserRole + strictly isolated authentic_* tables,
-- PostgreSQL CHECK constraints, and immutability triggers.
-- Zero modifications to existing candidate, consent, synthetic, or training tables.

-- 1. Non-breaking extension of UserRole enum (DataHub internal roles only)
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'RESEARCHER';
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'AUDITOR';

-- 2. Create Authentic DataHub Enums
CREATE TYPE "AuthenticClass" AS ENUM ('A', 'B', 'C', 'D', 'E');

CREATE TYPE "AuthenticTrack" AS ENUM (
  'TRACK_A_COMMERCIAL',
  'TRACK_B_RESEARCH_ONLY',
  'PENDING_REVIEW',
  'REJECTED_CLASS_E'
);

CREATE TYPE "AuthenticSourceVerificationStatus" AS ENUM (
  'VERIFIED_APPROVED',
  'VERIFIED_RESEARCH_ONLY_GATED',
  'VERIFIED_AUXILIARY_RESEARCH_ONLY',
  'PENDING_LICENSE_REVIEW',
  'BLOCKED_WAF_MANUAL_DOWNLOAD',
  'REJECTED_UNVERIFIED_OR_SYNTHETIC'
);

CREATE TYPE "AuthenticDomainCategory" AS ENUM (
  'OCCUPATIONAL',
  'ASSESSMENT',
  'AUXILIARY_WORKPLACE',
  'RESEARCH_INTERVIEW'
);

CREATE TYPE "AuthenticLicenseDecision" AS ENUM (
  'APPROVE_COMMERCIAL',
  'APPROVE_RESEARCH_ONLY',
  'KEEP_PENDING',
  'REJECT_CLASS_E',
  'REVOKE'
);

CREATE TYPE "AuthenticRecordReviewStatus" AS ENUM (
  'APPROVED',
  'PENDING_REVIEW',
  'REJECTED'
);

CREATE TYPE "AuthenticExportPurpose" AS ENUM (
  'RAG_PREPARATION',
  'FINETUNING_CHATML',
  'FINETUNING_ALPACA',
  'BENCHMARK_EVAL',
  'RAW_BUNDLE'
);

CREATE TYPE "AuthenticExportEligibilityDecision" AS ENUM (
  'PERMITTED',
  'DENIED_TRACK_MISMATCH',
  'DENIED_NOT_APPROVED',
  'DENIED_CLASS_E',
  'DENIED_UNFROZEN_VERSION',
  'DENIED_EMPTY_DATASET'
);

CREATE TYPE "AuthenticExportStatus" AS ENUM (
  'QUEUED',
  'RUNNING',
  'COMPLETED',
  'FAILED',
  'BLOCKED'
);

-- 3. CreateTable: authentic_datasets
CREATE TABLE "authentic_datasets" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "track" "AuthenticTrack" NOT NULL DEFAULT 'PENDING_REVIEW',
    "domain_category" "AuthenticDomainCategory" NOT NULL,
    "commercial_allowed" BOOLEAN NOT NULL DEFAULT false,
    "current_version" TEXT,
    "created_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "authentic_datasets_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_auth_dataset_track_commercial" CHECK (
        ("track" = 'TRACK_A_COMMERCIAL' AND "commercial_allowed" = true)
        OR ("track" <> 'TRACK_A_COMMERCIAL' AND "commercial_allowed" = false)
    )
);

-- 4. CreateTable: authentic_dataset_sources
CREATE TABLE "authentic_dataset_sources" (
    "id" TEXT NOT NULL,
    "dataset_id" TEXT NOT NULL,
    "source_id" TEXT NOT NULL,
    "source_name" TEXT NOT NULL,
    "source_url" TEXT NOT NULL,
    "original_file_name" TEXT NOT NULL,
    "publication_or_update_date" TEXT NOT NULL,
    "collection_date" TIMESTAMP(3) NOT NULL,
    "license" TEXT NOT NULL,
    "license_url" TEXT,
    "code_license_if_separate" TEXT,
    "attribution_requirement" TEXT NOT NULL,
    "modification_requirement" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "data_collection_method" TEXT NOT NULL,
    "authenticity_type" "AuthenticClass" NOT NULL,
    "human_generated_or_official" TEXT NOT NULL,
    "verification_status" "AuthenticSourceVerificationStatus" NOT NULL DEFAULT 'PENDING_LICENSE_REVIEW',
    "track" "AuthenticTrack" NOT NULL DEFAULT 'PENDING_REVIEW',
    "commercial_allowed" BOOLEAN NOT NULL DEFAULT false,
    "domain_scope" TEXT NOT NULL,
    "interviewx_categories" JSONB NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "authentic_dataset_sources_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_auth_src_class_e_blocked" CHECK (
        NOT ("authenticity_type" = 'E' AND ("commercial_allowed" = true OR "track" <> 'REJECTED_CLASS_E'))
    ),
    CONSTRAINT "chk_auth_src_track_commercial_parity" CHECK (
        ("track" = 'TRACK_A_COMMERCIAL' AND "commercial_allowed" = true)
        OR ("track" <> 'TRACK_A_COMMERCIAL' AND "commercial_allowed" = false)
    )
);

-- 5. CreateTable: authentic_license_reviews
CREATE TABLE "authentic_license_reviews" (
    "id" TEXT NOT NULL,
    "source_ref_id" TEXT NOT NULL,
    "reviewer_id" TEXT NOT NULL,
    "decision" "AuthenticLicenseDecision" NOT NULL,
    "previous_commercial_allowed" BOOLEAN NOT NULL,
    "new_commercial_allowed" BOOLEAN NOT NULL,
    "previous_track" "AuthenticTrack" NOT NULL,
    "new_track" "AuthenticTrack" NOT NULL,
    "license_evidence_uri" TEXT,
    "review_notes" TEXT NOT NULL,
    "reviewed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "authentic_license_reviews_pkey" PRIMARY KEY ("id")
);

-- 6. CreateTable: authentic_import_runs
CREATE TABLE "authentic_import_runs" (
    "id" TEXT NOT NULL,
    "triggered_by_id" TEXT,
    "track" "AuthenticTrack" NOT NULL,
    "pipeline_version" TEXT NOT NULL,
    "status" "JobStatus" NOT NULL DEFAULT 'QUEUED',
    "files_processed" INTEGER NOT NULL DEFAULT 0,
    "records_indexed" INTEGER NOT NULL DEFAULT 0,
    "validation_errors" INTEGER NOT NULL DEFAULT 0,
    "manifest_s3_uri" TEXT,
    "summary_json" JSONB,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "authentic_import_runs_pkey" PRIMARY KEY ("id")
);

-- 7. CreateTable: authentic_raw_artifacts
CREATE TABLE "authentic_raw_artifacts" (
    "id" TEXT NOT NULL,
    "source_ref_id" TEXT NOT NULL,
    "import_run_id" TEXT,
    "original_file_name" TEXT NOT NULL,
    "s3_bucket" TEXT NOT NULL,
    "s3_object_key" TEXT NOT NULL,
    "size_bytes" BIGINT NOT NULL,
    "sha256" VARCHAR(64) NOT NULL,
    "is_immutable" BOOLEAN NOT NULL DEFAULT true,
    "http_receipt" JSONB,
    "ingested_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "authentic_raw_artifacts_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_auth_raw_immutable_flag" CHECK ("is_immutable" = true),
    CONSTRAINT "chk_auth_raw_sha256_len" CHECK (char_length("sha256") = 64),
    CONSTRAINT "chk_auth_raw_bucket_whitelist" CHECK (
        "s3_bucket" IN ('authentic-raw-commercial', 'authentic-raw-research')
    )
);

-- 8. CreateTable: authentic_dataset_records
CREATE TABLE "authentic_dataset_records" (
    "id" TEXT NOT NULL,
    "record_id" TEXT NOT NULL,
    "source_ref_id" TEXT NOT NULL,
    "raw_artifact_id" TEXT NOT NULL,
    "import_run_id" TEXT,
    "record_type" TEXT NOT NULL,
    "track" "AuthenticTrack" NOT NULL,
    "commercial_allowed" BOOLEAN NOT NULL DEFAULT false,
    "domain_scope" TEXT NOT NULL,
    "original_language" TEXT NOT NULL,
    "original_title" TEXT,
    "original_text" TEXT NOT NULL,
    "original_record_ref" TEXT NOT NULL,
    "raw_file_sha256" VARCHAR(64) NOT NULL,
    "normalized_fields" JSONB NOT NULL,
    "review_status" "AuthenticRecordReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "authentic_dataset_records_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_auth_rec_original_text_nonempty" CHECK (length(btrim("original_text")) > 0),
    CONSTRAINT "chk_auth_rec_sha256_len" CHECK (char_length("raw_file_sha256") = 64),
    CONSTRAINT "chk_auth_rec_track_commercial_parity" CHECK (
        ("track" = 'TRACK_A_COMMERCIAL' AND "commercial_allowed" = true)
        OR ("track" <> 'TRACK_A_COMMERCIAL' AND "commercial_allowed" = false)
    ),
    CONSTRAINT "chk_auth_rec_aux_track_b_only" CHECK (
        NOT ("record_type" = 'auxiliary_workplace_interview_transcript' AND "track" <> 'TRACK_B_RESEARCH_ONLY')
    )
);

-- 9. CreateTable: authentic_dataset_versions
CREATE TABLE "authentic_dataset_versions" (
    "id" TEXT NOT NULL,
    "dataset_id" TEXT NOT NULL,
    "version_tag" TEXT NOT NULL,
    "track" "AuthenticTrack" NOT NULL,
    "commercial_allowed" BOOLEAN NOT NULL DEFAULT false,
    "record_count" INTEGER NOT NULL,
    "content_merkle_sha256" VARCHAR(64) NOT NULL,
    "processed_s3_uri" TEXT NOT NULL,
    "checksum_manifest_s3_uri" TEXT NOT NULL,
    "attribution_s3_uri" TEXT NOT NULL,
    "is_frozen" BOOLEAN NOT NULL DEFAULT true,
    "published_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "authentic_dataset_versions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_auth_ver_track_commercial_parity" CHECK (
        ("track" = 'TRACK_A_COMMERCIAL' AND "commercial_allowed" = true)
        OR ("track" <> 'TRACK_A_COMMERCIAL' AND "commercial_allowed" = false)
    )
);

-- 10. CreateTable: authentic_dataset_exports
CREATE TABLE "authentic_dataset_exports" (
    "id" TEXT NOT NULL,
    "dataset_version_id" TEXT NOT NULL,
    "requested_by_id" TEXT NOT NULL,
    "export_track" "AuthenticTrack" NOT NULL,
    "export_purpose" "AuthenticExportPurpose" NOT NULL,
    "eligibility_decision" "AuthenticExportEligibilityDecision" NOT NULL,
    "eligibility_reason" TEXT NOT NULL,
    "filter_criteria" JSONB,
    "exported_record_count" INTEGER NOT NULL DEFAULT 0,
    "artifact_s3_bucket" TEXT,
    "artifact_s3_key" TEXT,
    "artifact_sha256" VARCHAR(64),
    "mlflow_run_id" TEXT,
    "status" "AuthenticExportStatus" NOT NULL DEFAULT 'QUEUED',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "authentic_dataset_exports_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "chk_auth_export_track_bucket_isolation" CHECK (
        NOT ("export_track" = 'TRACK_A_COMMERCIAL' AND "artifact_s3_bucket" = 'authentic-processed-research')
        AND NOT ("export_track" = 'TRACK_B_RESEARCH_ONLY' AND "artifact_s3_bucket" = 'authentic-processed-commercial')
    ),
    CONSTRAINT "chk_auth_export_blocked_no_artifact" CHECK (
        NOT ("eligibility_decision" <> 'PERMITTED' AND "artifact_s3_key" IS NOT NULL)
    )
);

-- 11. Unique Constraints & Targeted Query Indexes (No unused speculative indexes)
CREATE UNIQUE INDEX "authentic_datasets_slug_key" ON "authentic_datasets"("slug");
CREATE INDEX "authentic_datasets_track_commercial_allowed_idx" ON "authentic_datasets"("track", "commercial_allowed");

CREATE UNIQUE INDEX "authentic_dataset_sources_source_id_key" ON "authentic_dataset_sources"("source_id");
CREATE INDEX "authentic_dataset_sources_track_commercial_allowed_idx" ON "authentic_dataset_sources"("track", "commercial_allowed");
CREATE INDEX "authentic_dataset_sources_authenticity_type_verification_st_idx" ON "authentic_dataset_sources"("authenticity_type", "verification_status");

CREATE INDEX "authentic_license_reviews_source_ref_id_reviewed_at_idx" ON "authentic_license_reviews"("source_ref_id", "reviewed_at" DESC);

CREATE INDEX "authentic_import_runs_track_status_idx" ON "authentic_import_runs"("track", "status");

CREATE UNIQUE INDEX "authentic_raw_artifacts_s3_object_key_key" ON "authentic_raw_artifacts"("s3_object_key");
CREATE INDEX "authentic_raw_artifacts_source_ref_id_idx" ON "authentic_raw_artifacts"("source_ref_id");
CREATE INDEX "authentic_raw_artifacts_sha256_idx" ON "authentic_raw_artifacts"("sha256");

CREATE UNIQUE INDEX "authentic_dataset_records_record_id_key" ON "authentic_dataset_records"("record_id");
CREATE INDEX "authentic_dataset_records_track_commercial_allowed_review_s_idx" ON "authentic_dataset_records"("track", "commercial_allowed", "review_status");
CREATE INDEX "authentic_dataset_records_source_ref_id_record_type_idx" ON "authentic_dataset_records"("source_ref_id", "record_type");
CREATE INDEX "authentic_dataset_records_original_language_idx" ON "authentic_dataset_records"("original_language");
CREATE INDEX "authentic_dataset_records_raw_file_sha256_idx" ON "authentic_dataset_records"("raw_file_sha256");
CREATE INDEX "authentic_dataset_records_domain_scope_idx" ON "authentic_dataset_records"("domain_scope");

CREATE UNIQUE INDEX "authentic_dataset_versions_dataset_id_version_tag_key" ON "authentic_dataset_versions"("dataset_id", "version_tag");
CREATE INDEX "authentic_dataset_versions_track_commercial_allowed_is_froz_idx" ON "authentic_dataset_versions"("track", "commercial_allowed", "is_frozen");

CREATE INDEX "authentic_dataset_exports_export_track_eligibility_decision_idx" ON "authentic_dataset_exports"("export_track", "eligibility_decision", "status");
CREATE INDEX "authentic_dataset_exports_dataset_version_id_idx" ON "authentic_dataset_exports"("dataset_version_id");

-- 12. Foreign Keys
ALTER TABLE "authentic_datasets" ADD CONSTRAINT "authentic_datasets_created_by_id_fkey"
    FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_dataset_sources" ADD CONSTRAINT "authentic_dataset_sources_dataset_id_fkey"
    FOREIGN KEY ("dataset_id") REFERENCES "authentic_datasets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "authentic_license_reviews" ADD CONSTRAINT "authentic_license_reviews_source_ref_id_fkey"
    FOREIGN KEY ("source_ref_id") REFERENCES "authentic_dataset_sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "authentic_license_reviews" ADD CONSTRAINT "authentic_license_reviews_reviewer_id_fkey"
    FOREIGN KEY ("reviewer_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "authentic_import_runs" ADD CONSTRAINT "authentic_import_runs_triggered_by_id_fkey"
    FOREIGN KEY ("triggered_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_raw_artifacts" ADD CONSTRAINT "authentic_raw_artifacts_source_ref_id_fkey"
    FOREIGN KEY ("source_ref_id") REFERENCES "authentic_dataset_sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "authentic_raw_artifacts" ADD CONSTRAINT "authentic_raw_artifacts_import_run_id_fkey"
    FOREIGN KEY ("import_run_id") REFERENCES "authentic_import_runs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_dataset_records" ADD CONSTRAINT "authentic_dataset_records_source_ref_id_fkey"
    FOREIGN KEY ("source_ref_id") REFERENCES "authentic_dataset_sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "authentic_dataset_records" ADD CONSTRAINT "authentic_dataset_records_raw_artifact_id_fkey"
    FOREIGN KEY ("raw_artifact_id") REFERENCES "authentic_raw_artifacts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "authentic_dataset_records" ADD CONSTRAINT "authentic_dataset_records_import_run_id_fkey"
    FOREIGN KEY ("import_run_id") REFERENCES "authentic_import_runs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_dataset_versions" ADD CONSTRAINT "authentic_dataset_versions_dataset_id_fkey"
    FOREIGN KEY ("dataset_id") REFERENCES "authentic_datasets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "authentic_dataset_exports" ADD CONSTRAINT "authentic_dataset_exports_dataset_version_id_fkey"
    FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "authentic_dataset_exports" ADD CONSTRAINT "authentic_dataset_exports_requested_by_id_fkey"
    FOREIGN KEY ("requested_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- 13. Immutability Triggers (Raw Artifact & Original Source Text Protection)
CREATE OR REPLACE FUNCTION fn_prevent_raw_artifact_mutation()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'Policy violation: authentic_raw_artifacts rows are immutable and cannot be deleted (id=%)', OLD.id;
  END IF;
  IF NEW.sha256 IS DISTINCT FROM OLD.sha256
     OR NEW.s3_bucket IS DISTINCT FROM OLD.s3_bucket
     OR NEW.s3_object_key IS DISTINCT FROM OLD.s3_object_key
     OR NEW.original_file_name IS DISTINCT FROM OLD.original_file_name
     OR NEW.size_bytes IS DISTINCT FROM OLD.size_bytes
     OR NEW.is_immutable IS DISTINCT FROM OLD.is_immutable THEN
    RAISE EXCEPTION 'Policy violation: immutable fields on authentic_raw_artifacts cannot be modified (id=%)', OLD.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_authentic_raw_artifacts_immutable
BEFORE UPDATE OR DELETE ON "authentic_raw_artifacts"
FOR EACH ROW EXECUTE FUNCTION fn_prevent_raw_artifact_mutation();

CREATE OR REPLACE FUNCTION fn_prevent_original_text_overwrite()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.original_text IS DISTINCT FROM OLD.original_text
     OR NEW.original_language IS DISTINCT FROM OLD.original_language
     OR NEW.original_record_ref IS DISTINCT FROM OLD.original_record_ref
     OR NEW.raw_file_sha256 IS DISTINCT FROM OLD.raw_file_sha256
     OR NEW.source_ref_id IS DISTINCT FROM OLD.source_ref_id
     OR NEW.raw_artifact_id IS DISTINCT FROM OLD.raw_artifact_id THEN
    RAISE EXCEPTION 'Policy violation: verbatim original_text, original_language, and raw provenance on authentic_dataset_records are immutable (record_id=%)', OLD.record_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_authentic_dataset_records_original_immutable
BEFORE UPDATE ON "authentic_dataset_records"
FOR EACH ROW EXECUTE FUNCTION fn_prevent_original_text_overwrite();
