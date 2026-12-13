-- Data Quality Improvement Milestone — Stage 5
-- 8-Dimension Dataset Diversity Assessments & Coverage Gap Findings
-- Strictly additive migration: zero modifications to existing production tables or frozen versions.

-- 1. Create Stage 5 Enums
CREATE TYPE "DiversityDimension" AS ENUM (
  'LANGUAGE_DIVERSITY',
  'JOB_INDUSTRY_DIVERSITY',
  'COMPETENCY_DIVERSITY',
  'QUESTION_INTENT_DIVERSITY',
  'QUESTION_STRUCTURE_DIVERSITY',
  'DIFFICULTY_SENIORITY_DIVERSITY',
  'SOURCE_DIVERSITY',
  'SEMANTIC_DIVERSITY'
);

CREATE TYPE "DiversityFindingType" AS ENUM (
  'OVERREPRESENTED_CATEGORY',
  'UNDERREPRESENTED_CATEGORY',
  'MISSING_CATEGORY',
  'UNCLASSIFIED_RECORDS',
  'SOURCE_CONCENTRATION',
  'COMPETENCY_GAP',
  'INTENT_IMBALANCE',
  'LANGUAGE_IMBALANCE',
  'SEMANTIC_CONCENTRATION'
);

CREATE TYPE "DiversityFindingSeverity" AS ENUM (
  'LOW',
  'MEDIUM',
  'HIGH',
  'CRITICAL'
);

CREATE TYPE "DiversityAssessmentStatus" AS ENUM (
  'VERIFIED',
  'REVIEW_REQUIRED',
  'UNCLASSIFIED',
  'INSUFFICIENT_DATA',
  'PENDING_AUTHENTIC_DATA_VALIDATION'
);

-- 2. Create authentic_diversity_assessments
CREATE TABLE "authentic_diversity_assessments" (
  "id" TEXT NOT NULL,
  "dataset_id" TEXT,
  "dataset_version_id" TEXT,
  "track" "AuthenticTrack" NOT NULL,
  "assessment_status" "DiversityAssessmentStatus" NOT NULL,
  "total_records_evaluated" INTEGER NOT NULL DEFAULT 0,
  "algorithm_version" TEXT NOT NULL,
  "config_version" TEXT NOT NULL,
  "config_snapshot_json" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "dimension_metrics_json" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "summary_json" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "reproducibility_hash" VARCHAR(64) NOT NULL,
  "created_by_id" TEXT,
  "review_status" "QualityReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "reviewed_by_id" TEXT,
  "review_notes" TEXT,
  "reviewed_at" TIMESTAMP(3),
  "assessed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "authentic_diversity_assessments_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "chk_auth_div_nonneg_count" CHECK ("total_records_evaluated" >= 0),
  CONSTRAINT "chk_auth_div_repro_hash_64" CHECK (char_length("reproducibility_hash") = 64)
);

CREATE INDEX "authentic_diversity_assessments_track_assessed_at_idx"
  ON "authentic_diversity_assessments"("track", "assessed_at" DESC);

CREATE INDEX "authentic_diversity_assessments_dataset_version_id_assessme_idx"
  ON "authentic_diversity_assessments"("dataset_version_id", "assessment_status");

CREATE INDEX "authentic_diversity_assessments_reproducibility_hash_idx"
  ON "authentic_diversity_assessments"("reproducibility_hash");

ALTER TABLE "authentic_diversity_assessments"
  ADD CONSTRAINT "authentic_diversity_assessments_dataset_id_fkey"
  FOREIGN KEY ("dataset_id") REFERENCES "authentic_datasets"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_diversity_assessments"
  ADD CONSTRAINT "authentic_diversity_assessments_dataset_version_id_fkey"
  FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_diversity_assessments"
  ADD CONSTRAINT "authentic_diversity_assessments_created_by_id_fkey"
  FOREIGN KEY ("created_by_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_diversity_assessments"
  ADD CONSTRAINT "authentic_diversity_assessments_reviewed_by_id_fkey"
  FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 3. Create authentic_diversity_findings
CREATE TABLE "authentic_diversity_findings" (
  "id" TEXT NOT NULL,
  "assessment_id" TEXT NOT NULL,
  "dataset_version_id" TEXT,
  "track" "AuthenticTrack" NOT NULL,
  "finding_code" TEXT NOT NULL,
  "dimension" "DiversityDimension" NOT NULL,
  "finding_type" "DiversityFindingType" NOT NULL,
  "severity" "DiversityFindingSeverity" NOT NULL,
  "affected_record_count" INTEGER NOT NULL DEFAULT 0,
  "relevant_taxonomy_ids_json" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "evidence_references_json" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "recommendation_text" TEXT NOT NULL,
  "depends_on_unverified_stage4" BOOLEAN NOT NULL DEFAULT false,
  "algorithm_version" TEXT NOT NULL,
  "review_status" "QualityReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "reviewed_by_id" TEXT,
  "review_notes" TEXT,
  "reviewed_at" TIMESTAMP(3),
  "assessed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "authentic_diversity_findings_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "chk_auth_div_finding_nonneg" CHECK ("affected_record_count" >= 0)
);

CREATE INDEX "authentic_diversity_findings_assessment_id_dimension_idx"
  ON "authentic_diversity_findings"("assessment_id", "dimension");

CREATE INDEX "authentic_diversity_findings_track_severity_review_status_idx"
  ON "authentic_diversity_findings"("track", "severity", "review_status");

CREATE INDEX "authentic_diversity_findings_dataset_version_id_dimension_idx"
  ON "authentic_diversity_findings"("dataset_version_id", "dimension");

ALTER TABLE "authentic_diversity_findings"
  ADD CONSTRAINT "authentic_diversity_findings_assessment_id_fkey"
  FOREIGN KEY ("assessment_id") REFERENCES "authentic_diversity_assessments"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "authentic_diversity_findings"
  ADD CONSTRAINT "authentic_diversity_findings_dataset_version_id_fkey"
  FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_diversity_findings"
  ADD CONSTRAINT "authentic_diversity_findings_reviewed_by_id_fkey"
  FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 4. Triggers Enforcing Track Isolation & M4 Frozen Version Immutability
CREATE OR REPLACE FUNCTION fn_enforce_diversity_assessment_invariants()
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
        RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Diversity assessment track (%) does not match dataset track (%)', NEW.track, v_ds_track;
      END IF;
    END IF;

    IF NEW.dataset_version_id IS NOT NULL THEN
      SELECT "track", "is_frozen", "status" INTO v_ver_track, v_ver_frozen, v_ver_status
        FROM "authentic_dataset_versions" WHERE "id" = NEW.dataset_version_id;
      IF v_ver_track IS DISTINCT FROM NEW.track THEN
        RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Diversity assessment track (%) does not match version track (%)', NEW.track, v_ver_track;
      END IF;
      IF v_ver_frozen = true OR v_ver_status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
        RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Cannot attach new diversity assessment to frozen/finalized dataset version (%)', NEW.dataset_version_id;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.track IS DISTINCT FROM OLD.track
       OR NEW.dataset_id IS DISTINCT FROM OLD.dataset_id
       OR NEW.dataset_version_id IS DISTINCT FROM OLD.dataset_version_id
       OR NEW.reproducibility_hash IS DISTINCT FROM OLD.reproducibility_hash
       OR NEW.algorithm_version IS DISTINCT FROM OLD.algorithm_version
       OR NEW.total_records_evaluated IS DISTINCT FROM OLD.total_records_evaluated THEN
      RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Diversity assessment metrics and provenance are immutable; only human review columns may be updated';
    END IF;

    IF OLD.dataset_version_id IS NOT NULL THEN
      SELECT "is_frozen", "status" INTO v_ver_frozen, v_ver_status
        FROM "authentic_dataset_versions" WHERE "id" = OLD.dataset_version_id;
      IF v_ver_frozen = true OR v_ver_status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
        RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Cannot mutate diversity assessment bound to frozen dataset version (%)', OLD.dataset_version_id;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_authentic_diversity_assessments_invariants
BEFORE INSERT OR UPDATE ON "authentic_diversity_assessments"
FOR EACH ROW EXECUTE FUNCTION fn_enforce_diversity_assessment_invariants();

CREATE OR REPLACE FUNCTION fn_enforce_diversity_finding_invariants()
RETURNS TRIGGER AS $$
DECLARE
  v_ass_track "AuthenticTrack";
  v_ver_frozen BOOLEAN;
  v_ver_status "AuthenticVersionStatus";
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT "track" INTO v_ass_track FROM "authentic_diversity_assessments" WHERE "id" = NEW.assessment_id;
    IF v_ass_track IS NULL THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Parent diversity assessment (%) not found', NEW.assessment_id;
    END IF;
    IF NEW.track IS DISTINCT FROM v_ass_track THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Cross-track diversity finding blocked (finding=%, assessment=%)', NEW.track, v_ass_track;
    END IF;

    IF NEW.dataset_version_id IS NOT NULL THEN
      SELECT "is_frozen", "status" INTO v_ver_frozen, v_ver_status
        FROM "authentic_dataset_versions" WHERE "id" = NEW.dataset_version_id;
      IF v_ver_frozen = true OR v_ver_status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
        RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Cannot attach diversity finding to frozen dataset version (%)', NEW.dataset_version_id;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.assessment_id IS DISTINCT FROM OLD.assessment_id
       OR NEW.track IS DISTINCT FROM OLD.track
       OR NEW.dimension IS DISTINCT FROM OLD.dimension
       OR NEW.finding_type IS DISTINCT FROM OLD.finding_type
       OR NEW.affected_record_count IS DISTINCT FROM OLD.affected_record_count THEN
      RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Diversity finding metrics and evidence are immutable; only human review columns may be updated';
    END IF;

    IF OLD.dataset_version_id IS NOT NULL THEN
      SELECT "is_frozen", "status" INTO v_ver_frozen, v_ver_status
        FROM "authentic_dataset_versions" WHERE "id" = OLD.dataset_version_id;
      IF v_ver_frozen = true OR v_ver_status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
        RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Cannot mutate diversity finding bound to frozen dataset version (%)', OLD.dataset_version_id;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_authentic_diversity_findings_invariants
BEFORE INSERT OR UPDATE ON "authentic_diversity_findings"
FOR EACH ROW EXECUTE FUNCTION fn_enforce_diversity_finding_invariants();
