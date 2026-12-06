-- Data Quality Improvement Milestone — Stage 2
-- Language Consistency Validation Flags & Non-Destructive Derived Records
-- Strictly additive migration: zero modifications to existing production tables or frozen version records.

-- 1. Create Stage 2 Quality Enums
CREATE TYPE "QualityValidationOutcome" AS ENUM (
  'PASS',
  'WARNING',
  'FAIL',
  'NOT_APPLICABLE',
  'NEEDS_HUMAN_REVIEW'
);

CREATE TYPE "QualityReviewStatus" AS ENUM (
  'PENDING_REVIEW',
  'APPROVED',
  'REJECTED',
  'OVERRIDDEN'
);

CREATE TYPE "DerivedTransformationType" AS ENUM (
  'LANGUAGE_TRANSLATION',
  'LANGUAGE_NORMALIZATION',
  'TERMINOLOGY_STANDARDIZATION'
);

-- 2. Create authentic_record_quality_flags
CREATE TABLE "authentic_record_quality_flags" (
  "id" TEXT NOT NULL,
  "record_ref_id" TEXT NOT NULL,
  "dataset_version_id" TEXT,
  "track" "AuthenticTrack" NOT NULL,
  "target_language" TEXT NOT NULL,
  "detected_language" TEXT NOT NULL,
  "outcome" "QualityValidationOutcome" NOT NULL,
  "reason_code" TEXT NOT NULL,
  "explanation" TEXT NOT NULL,
  "thai_proportion" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "english_unmasked_proportion" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "suspicious_segments_json" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "allowed_terms_json" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "policy_version" TEXT NOT NULL,
  "validator_version" TEXT NOT NULL,
  "review_status" "QualityReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "reviewed_by_id" TEXT,
  "review_notes" TEXT,
  "reviewed_at" TIMESTAMP(3),
  "validated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "authentic_record_quality_flags_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "chk_auth_qual_flag_proportions" CHECK (
    "thai_proportion" >= 0.0 AND "thai_proportion" <= 1.0
    AND "english_unmasked_proportion" >= 0.0 AND "english_unmasked_proportion" <= 1.0
  )
);

CREATE INDEX "authentic_record_quality_flags_record_ref_id_validated_at_idx"
  ON "authentic_record_quality_flags"("record_ref_id", "validated_at" DESC);

CREATE INDEX "authentic_record_quality_flags_dataset_version_id_outcome_idx"
  ON "authentic_record_quality_flags"("dataset_version_id", "outcome");

CREATE INDEX "authentic_record_quality_flags_track_outcome_review_status_idx"
  ON "authentic_record_quality_flags"("track", "outcome", "review_status");

ALTER TABLE "authentic_record_quality_flags"
  ADD CONSTRAINT "authentic_record_quality_flags_record_ref_id_fkey"
  FOREIGN KEY ("record_ref_id") REFERENCES "authentic_dataset_records"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "authentic_record_quality_flags"
  ADD CONSTRAINT "authentic_record_quality_flags_dataset_version_id_fkey"
  FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_record_quality_flags"
  ADD CONSTRAINT "authentic_record_quality_flags_reviewed_by_id_fkey"
  FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 3. Create authentic_derived_records (Non-Destructive Derived/Translated Storage)
CREATE TABLE "authentic_derived_records" (
  "id" TEXT NOT NULL,
  "source_record_ref_id" TEXT NOT NULL,
  "source_record_id" TEXT NOT NULL,
  "source_content_sha256" VARCHAR(64) NOT NULL,
  "track" "AuthenticTrack" NOT NULL,
  "is_authentic_source" BOOLEAN NOT NULL DEFAULT false,
  "transformation_type" "DerivedTransformationType" NOT NULL,
  "target_language" TEXT NOT NULL,
  "derived_title" TEXT,
  "derived_text" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "model_name" TEXT,
  "policy_version" TEXT NOT NULL,
  "review_status" "QualityReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "review_notes" TEXT,
  "created_by_id" TEXT,
  "reviewed_by_id" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "reviewed_at" TIMESTAMP(3),

  CONSTRAINT "authentic_derived_records_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "chk_auth_derived_never_authentic" CHECK ("is_authentic_source" = false),
  CONSTRAINT "chk_auth_derived_nonempty" CHECK (length(btrim("derived_text")) > 0),
  CONSTRAINT "chk_auth_derived_sha256_len" CHECK (char_length("source_content_sha256") = 64)
);

CREATE INDEX "authentic_derived_records_source_record_ref_id_created_at_idx"
  ON "authentic_derived_records"("source_record_ref_id", "created_at" DESC);

CREATE INDEX "authentic_derived_records_track_target_language_review_stat_idx"
  ON "authentic_derived_records"("track", "target_language", "review_status");

ALTER TABLE "authentic_derived_records"
  ADD CONSTRAINT "authentic_derived_records_source_record_ref_id_fkey"
  FOREIGN KEY ("source_record_ref_id") REFERENCES "authentic_dataset_records"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "authentic_derived_records"
  ADD CONSTRAINT "authentic_derived_records_created_by_id_fkey"
  FOREIGN KEY ("created_by_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_derived_records"
  ADD CONSTRAINT "authentic_derived_records_reviewed_by_id_fkey"
  FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 4. Database Trigger Enforcing Derived Record Lineage, Non-Authenticity & Track Isolation
CREATE OR REPLACE FUNCTION fn_enforce_derived_record_invariants()
RETURNS TRIGGER AS $$
DECLARE
  v_parent_record_id TEXT;
  v_parent_track "AuthenticTrack";
BEGIN
  IF NEW.is_authentic_source IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Derived or translated records can NEVER have is_authentic_source = true';
  END IF;

  IF TG_OP = 'INSERT' THEN
    SELECT "record_id", "track"
      INTO v_parent_record_id, v_parent_track
      FROM "authentic_dataset_records"
     WHERE "id" = NEW.source_record_ref_id;

    IF v_parent_record_id IS NULL THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Parent authentic_dataset_records row (%) not found', NEW.source_record_ref_id;
    END IF;

    IF NEW.source_record_id IS DISTINCT FROM v_parent_record_id THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: source_record_id (%) does not match parent record_id (%)', NEW.source_record_id, v_parent_record_id;
    END IF;

    IF NEW.track IS DISTINCT FROM v_parent_track THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Derived record track (%) must match parent source track (%) to preserve Track A/B isolation', NEW.track, v_parent_track;
    END IF;

    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.source_record_ref_id IS DISTINCT FROM OLD.source_record_ref_id
       OR NEW.source_record_id IS DISTINCT FROM OLD.source_record_id
       OR NEW.source_content_sha256 IS DISTINCT FROM OLD.source_content_sha256
       OR NEW.track IS DISTINCT FROM OLD.track
       OR NEW.is_authentic_source IS DISTINCT FROM OLD.is_authentic_source THEN
      RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Source traceability, track, and non-authentic classification on authentic_derived_records are immutable';
    END IF;

    IF OLD.review_status = 'APPROVED' AND NEW.derived_text IS DISTINCT FROM OLD.derived_text THEN
      RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Approved derived_text cannot be mutated in place; create a new derived record instead';
    END IF;

    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_authentic_derived_records_invariants
BEFORE INSERT OR UPDATE ON "authentic_derived_records"
FOR EACH ROW EXECUTE FUNCTION fn_enforce_derived_record_invariants();
