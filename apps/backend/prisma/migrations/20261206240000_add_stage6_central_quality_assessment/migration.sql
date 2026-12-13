-- Data Quality Improvement Milestone — Stage 6
-- Centralized Dataset Quality Assessments & Immutable Human Review History
-- Strictly additive migration: zero modifications to existing production tables or frozen versions.

-- 1. Create Stage 6 Enums
CREATE TYPE "DatasetQualityAssessmentStatus" AS ENUM (
  'IMPLEMENTATION_VERIFIED',
  'REVIEW_REQUIRED',
  'APPROVED',
  'REJECTED',
  'NEEDS_REVISION',
  'INSUFFICIENT_DATA',
  'PENDING_AUTHENTIC_DATA_VALIDATION',
  'PENDING_SOURCE_GOVERNANCE'
);

CREATE TYPE "HumanReviewWorkflowState" AS ENUM (
  'PENDING_REVIEW',
  'IN_REVIEW',
  'APPROVED',
  'REJECTED',
  'NEEDS_REVISION',
  'OVERRIDDEN'
);

-- 2. Create authentic_quality_assessments
CREATE TABLE "authentic_quality_assessments" (
  "id" TEXT NOT NULL,
  "dataset_id" TEXT,
  "dataset_version_id" TEXT,
  "track" "AuthenticTrack" NOT NULL,
  "policy_version" TEXT NOT NULL,
  "policy_snapshot_json" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "assessment_status" "DatasetQualityAssessmentStatus" NOT NULL,
  "review_workflow_state" "HumanReviewWorkflowState" NOT NULL DEFAULT 'PENDING_REVIEW',
  "assigned_reviewer_id" TEXT,
  "total_records_evaluated" INTEGER NOT NULL DEFAULT 0,
  "dimension_results_json" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "upstream_evidence_refs_json" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "blocking_issues_json" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "reproducibility_hash" VARCHAR(64) NOT NULL,
  "created_by_id" TEXT,
  "final_reviewed_by_id" TEXT,
  "final_review_notes" TEXT,
  "rejection_reason" TEXT,
  "is_admin_override" BOOLEAN NOT NULL DEFAULT false,
  "reviewed_at" TIMESTAMP(3),
  "assessed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "authentic_quality_assessments_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "chk_auth_qa_nonneg_count" CHECK ("total_records_evaluated" >= 0),
  CONSTRAINT "chk_auth_qa_repro_hash_64" CHECK (char_length("reproducibility_hash") = 64)
);

CREATE INDEX "authentic_quality_assessments_track_assessed_at_idx"
  ON "authentic_quality_assessments"("track", "assessed_at" DESC);

CREATE INDEX "authentic_quality_assessments_dataset_version_id_assessme_idx"
  ON "authentic_quality_assessments"("dataset_version_id", "assessment_status");

CREATE INDEX "authentic_quality_assessments_assigned_reviewer_id_review_idx"
  ON "authentic_quality_assessments"("assigned_reviewer_id", "review_workflow_state");

CREATE INDEX "authentic_quality_assessments_reproducibility_hash_idx"
  ON "authentic_quality_assessments"("reproducibility_hash");

ALTER TABLE "authentic_quality_assessments"
  ADD CONSTRAINT "authentic_quality_assessments_dataset_id_fkey"
  FOREIGN KEY ("dataset_id") REFERENCES "authentic_datasets"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_quality_assessments"
  ADD CONSTRAINT "authentic_quality_assessments_dataset_version_id_fkey"
  FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_quality_assessments"
  ADD CONSTRAINT "authentic_quality_assessments_created_by_id_fkey"
  FOREIGN KEY ("created_by_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_quality_assessments"
  ADD CONSTRAINT "authentic_quality_assessments_assigned_reviewer_id_fkey"
  FOREIGN KEY ("assigned_reviewer_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_quality_assessments"
  ADD CONSTRAINT "authentic_quality_assessments_final_reviewed_by_id_fkey"
  FOREIGN KEY ("final_reviewed_by_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 3. Create authentic_quality_review_history (Append-Only Human Review Trail)
CREATE TABLE "authentic_quality_review_history" (
  "id" TEXT NOT NULL,
  "assessment_id" TEXT NOT NULL,
  "track" "AuthenticTrack" NOT NULL,
  "actor_id" TEXT NOT NULL,
  "actor_role" "UserRole" NOT NULL,
  "previous_state" "HumanReviewWorkflowState" NOT NULL,
  "new_state" "HumanReviewWorkflowState" NOT NULL,
  "is_admin_override" BOOLEAN NOT NULL DEFAULT false,
  "comments" TEXT NOT NULL,
  "rejection_reason" TEXT,
  "evidence_refs_json" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "authentic_quality_review_history_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "chk_auth_qrh_nonempty_comment" CHECK (length(btrim("comments")) >= 5)
);

CREATE INDEX "authentic_quality_review_history_assessment_id_created_at_idx"
  ON "authentic_quality_review_history"("assessment_id", "created_at" ASC);

CREATE INDEX "authentic_quality_review_history_track_created_at_idx"
  ON "authentic_quality_review_history"("track", "created_at" DESC);

ALTER TABLE "authentic_quality_review_history"
  ADD CONSTRAINT "authentic_quality_review_history_assessment_id_fkey"
  FOREIGN KEY ("assessment_id") REFERENCES "authentic_quality_assessments"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "authentic_quality_review_history"
  ADD CONSTRAINT "authentic_quality_review_history_actor_id_fkey"
  FOREIGN KEY ("actor_id") REFERENCES "users"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- 4. Triggers Enforcing Track Isolation, M4 Immutability & Append-Only Review History
CREATE OR REPLACE FUNCTION fn_enforce_quality_assessment_invariants()
RETURNS TRIGGER AS $$
DECLARE
  v_ds_track "AuthenticTrack";
  v_ver_track "AuthenticTrack";
  v_ver_frozen BOOLEAN;
  v_ver_status "AuthenticVersionStatus";
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.dataset_id IS NOT NULL THEN
      SELECT "track" INTO v_ds_track FROM "authentic_datasets" WHERE "id" = NEW.dataset_id;
      IF v_ds_track IS DISTINCT FROM NEW.track THEN
        RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Quality assessment track (%) does not match dataset track (%)', NEW.track, v_ds_track;
      END IF;
    END IF;

    IF NEW.dataset_version_id IS NOT NULL THEN
      SELECT "track", "is_frozen", "status" INTO v_ver_track, v_ver_frozen, v_ver_status
        FROM "authentic_dataset_versions" WHERE "id" = NEW.dataset_version_id;
      IF v_ver_track IS DISTINCT FROM NEW.track THEN
        RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Quality assessment track (%) does not match version track (%)', NEW.track, v_ver_track;
      END IF;
      IF v_ver_frozen = true OR v_ver_status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
        RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Cannot attach new quality assessment to frozen/finalized dataset version (%)', NEW.dataset_version_id;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    -- Automated assessment evidence is strictly immutable; only human review & assignment columns may change
    IF NEW.track IS DISTINCT FROM OLD.track
       OR NEW.dataset_id IS DISTINCT FROM OLD.dataset_id
       OR NEW.dataset_version_id IS DISTINCT FROM OLD.dataset_version_id
       OR NEW.policy_version IS DISTINCT FROM OLD.policy_version
       OR NEW.reproducibility_hash IS DISTINCT FROM OLD.reproducibility_hash
       OR NEW.total_records_evaluated IS DISTINCT FROM OLD.total_records_evaluated
       OR NEW.dimension_results_json IS DISTINCT FROM OLD.dimension_results_json
       OR NEW.upstream_evidence_refs_json IS DISTINCT FROM OLD.upstream_evidence_refs_json THEN
      RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Automated quality assessment evidence is immutable; human decisions must remain separate';
    END IF;

    IF OLD.dataset_version_id IS NOT NULL THEN
      SELECT "is_frozen", "status" INTO v_ver_frozen, v_ver_status
        FROM "authentic_dataset_versions" WHERE "id" = OLD.dataset_version_id;
      IF v_ver_frozen = true OR v_ver_status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
        RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Cannot mutate quality assessment bound to frozen dataset version (%)', OLD.dataset_version_id;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_authentic_quality_assessments_invariants
BEFORE INSERT OR UPDATE ON "authentic_quality_assessments"
FOR EACH ROW EXECUTE FUNCTION fn_enforce_quality_assessment_invariants();

CREATE OR REPLACE FUNCTION fn_enforce_quality_review_history_immutable()
RETURNS TRIGGER AS $$
DECLARE
  v_ass_track "AuthenticTrack";
  v_ver_id TEXT;
  v_ver_frozen BOOLEAN;
  v_ver_status "AuthenticVersionStatus";
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: authentic_quality_review_history is strictly append-only and cannot be updated or deleted';
  END IF;

  SELECT "track", "dataset_version_id" INTO v_ass_track, v_ver_id
    FROM "authentic_quality_assessments" WHERE "id" = NEW.assessment_id;

  IF v_ass_track IS NULL THEN
    RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Parent authentic_quality_assessments row (%) not found', NEW.assessment_id;
  END IF;

  IF NEW.track IS DISTINCT FROM v_ass_track THEN
    RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Cross-track review history insert blocked (history=%, assessment=%)', NEW.track, v_ass_track;
  END IF;

  IF v_ver_id IS NOT NULL THEN
    SELECT "is_frozen", "status" INTO v_ver_frozen, v_ver_status
      FROM "authentic_dataset_versions" WHERE "id" = v_ver_id;
    IF v_ver_frozen = true OR v_ver_status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
      RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Cannot append review history to frozen dataset version (%)', v_ver_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_authentic_quality_review_history_immutable
BEFORE INSERT OR UPDATE OR DELETE ON "authentic_quality_review_history"
FOR EACH ROW EXECUTE FUNCTION fn_enforce_quality_review_history_immutable();
