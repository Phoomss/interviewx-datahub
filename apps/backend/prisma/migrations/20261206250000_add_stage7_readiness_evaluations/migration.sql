-- Data Quality Improvement Milestone — Stage 7
-- Independent Intended-Use Readiness Evaluations & M4 Frozen Manifest Evidence Binding
-- Strictly additive migration: zero modifications to existing production tables or frozen versions.

-- 1. Create Stage 7 Enums
CREATE TYPE "IntendedUseReadinessType" AS ENUM (
  'AUTHENTIC_DATA_AVAILABILITY',
  'RAG_READINESS',
  'FINETUNING_READINESS',
  'BENCHMARK_READINESS'
);

CREATE TYPE "ReadinessDecisionStatus" AS ENUM (
  'READY',
  'CONDITIONALLY_READY',
  'NOT_READY',
  'COVERAGE_GAP',
  'INSUFFICIENT_DATA',
  'PENDING_AUTHENTIC_DATA_VALIDATION',
  'PENDING_HUMAN_REVIEW',
  'FAIL'
);

-- 2. Create authentic_readiness_evaluations (Append-Only, Version-Bound, Track-Isolated)
CREATE TABLE "authentic_readiness_evaluations" (
  "id" TEXT NOT NULL,
  "dataset_id" TEXT,
  "dataset_version_id" TEXT,
  "track" "AuthenticTrack" NOT NULL,
  "intended_use" "IntendedUseReadinessType" NOT NULL,
  "decision_status" "ReadinessDecisionStatus" NOT NULL,
  "policy_version" TEXT NOT NULL,
  "validator_version" TEXT NOT NULL,
  "central_quality_assessment_id" TEXT,
  "evaluated_record_count" INTEGER NOT NULL DEFAULT 0,
  "criteria_results_json" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "blocking_gaps_json" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "evidence_references_json" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "reproducibility_hash" VARCHAR(64) NOT NULL,
  "evaluated_by_id" TEXT,
  "evaluated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "authentic_readiness_evaluations_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "chk_auth_ready_nonneg_count" CHECK ("evaluated_record_count" >= 0),
  CONSTRAINT "chk_auth_ready_repro_64" CHECK (char_length("reproducibility_hash") = 64)
);

CREATE INDEX "authentic_readiness_evaluations_track_intended_use_evaluat_idx"
  ON "authentic_readiness_evaluations"("track", "intended_use", "evaluated_at" DESC);

CREATE INDEX "authentic_readiness_evaluations_dataset_version_id_intende_idx"
  ON "authentic_readiness_evaluations"("dataset_version_id", "intended_use");

CREATE INDEX "authentic_readiness_evaluations_reproducibility_hash_idx"
  ON "authentic_readiness_evaluations"("reproducibility_hash");

ALTER TABLE "authentic_readiness_evaluations"
  ADD CONSTRAINT "authentic_readiness_evaluations_dataset_id_fkey"
  FOREIGN KEY ("dataset_id") REFERENCES "authentic_datasets"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_readiness_evaluations"
  ADD CONSTRAINT "authentic_readiness_evaluations_dataset_version_id_fkey"
  FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_readiness_evaluations"
  ADD CONSTRAINT "authentic_readiness_evaluations_central_quality_assessment_fkey"
  FOREIGN KEY ("central_quality_assessment_id") REFERENCES "authentic_quality_assessments"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_readiness_evaluations"
  ADD CONSTRAINT "authentic_readiness_evaluations_evaluated_by_id_fkey"
  FOREIGN KEY ("evaluated_by_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 3. Trigger Enforcing Track Isolation, M4 Frozen Immutability & Append-Only Readiness Evidence
CREATE OR REPLACE FUNCTION fn_enforce_readiness_evaluation_invariants()
RETURNS TRIGGER AS $$
DECLARE
  v_ds_track "AuthenticTrack";
  v_ver_track "AuthenticTrack";
  v_ver_frozen BOOLEAN;
  v_ver_status "AuthenticVersionStatus";
  v_qa_track "AuthenticTrack";
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: authentic_readiness_evaluations is strictly append-only and cannot be updated or deleted';
  END IF;

  IF NEW.dataset_id IS NOT NULL THEN
    SELECT "track" INTO v_ds_track FROM "authentic_datasets" WHERE "id" = NEW.dataset_id;
    IF v_ds_track IS DISTINCT FROM NEW.track THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Readiness evaluation track (%) does not match dataset track (%)', NEW.track, v_ds_track;
    END IF;
  END IF;

  IF NEW.dataset_version_id IS NOT NULL THEN
    SELECT "track", "is_frozen", "status" INTO v_ver_track, v_ver_frozen, v_ver_status
      FROM "authentic_dataset_versions" WHERE "id" = NEW.dataset_version_id;
    IF v_ver_track IS DISTINCT FROM NEW.track THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Readiness evaluation track (%) does not match version track (%)', NEW.track, v_ver_track;
    END IF;
    IF v_ver_frozen = true OR v_ver_status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
      RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Cannot attach new readiness evaluation to frozen/finalized dataset version (%)', NEW.dataset_version_id;
    END IF;
  END IF;

  IF NEW.central_quality_assessment_id IS NOT NULL THEN
    SELECT "track" INTO v_qa_track FROM "authentic_quality_assessments" WHERE "id" = NEW.central_quality_assessment_id;
    IF v_qa_track IS DISTINCT FROM NEW.track THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Readiness evaluation track (%) does not match central quality assessment track (%)', NEW.track, v_qa_track;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_authentic_readiness_evaluations_invariants
BEFORE INSERT OR UPDATE OR DELETE ON "authentic_readiness_evaluations"
FOR EACH ROW EXECUTE FUNCTION fn_enforce_readiness_evaluation_invariants();
