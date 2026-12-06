-- Data Quality Improvement Milestone — Stage 3
-- Exact & Lexical Duplicate Detection + MinHash LSH Candidate Blocking
-- Strictly additive migration: zero modifications to existing production tables or frozen versions.

-- 1. Create Stage 3 Similarity Signal Enum (strictly separate from Semantic Similarity)
CREATE TYPE "SimilaritySignalType" AS ENUM (
  'EXACT_DUPLICATE',
  'LEXICAL_SIMILARITY',
  'REVIEW_REQUIRED'
);

-- 2. Create authentic_similarity_pairs
CREATE TABLE "authentic_similarity_pairs" (
  "id" TEXT NOT NULL,
  "record_a_ref_id" TEXT NOT NULL,
  "record_b_ref_id" TEXT NOT NULL,
  "record_a_id" TEXT NOT NULL,
  "record_b_id" TEXT NOT NULL,
  "dataset_version_id" TEXT,
  "track" "AuthenticTrack" NOT NULL,
  "signal_type" "SimilaritySignalType" NOT NULL,
  "comparison_method" TEXT NOT NULL,
  "algorithm_version" TEXT NOT NULL,
  "preprocessing_version" TEXT NOT NULL,
  "fingerprint_version" TEXT NOT NULL,
  "similarity_score" DOUBLE PRECISION NOT NULL,
  "jaccard_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "tfidf_cosine_score" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "context_divergence_detected" BOOLEAN NOT NULL DEFAULT false,
  "evidence_json" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "review_status" "QualityReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "reviewed_by_id" TEXT,
  "review_notes" TEXT,
  "reviewed_at" TIMESTAMP(3),
  "detected_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "authentic_similarity_pairs_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "chk_auth_sim_canonical_order" CHECK ("record_a_ref_id" < "record_b_ref_id"),
  CONSTRAINT "chk_auth_sim_score_bounds" CHECK (
    "similarity_score" >= 0.0 AND "similarity_score" <= 1.0
    AND "jaccard_score" >= 0.0 AND "jaccard_score" <= 1.0
    AND "tfidf_cosine_score" >= 0.0 AND "tfidf_cosine_score" <= 1.0
  )
);

CREATE UNIQUE INDEX "uq_auth_sim_pair_idempotent"
  ON "authentic_similarity_pairs"(
    "record_a_ref_id",
    "record_b_ref_id",
    "signal_type",
    "algorithm_version",
    "preprocessing_version"
  );

CREATE INDEX "authentic_similarity_pairs_track_signal_type_review_status_idx"
  ON "authentic_similarity_pairs"("track", "signal_type", "review_status");

CREATE INDEX "authentic_similarity_pairs_dataset_version_id_signal_type_idx"
  ON "authentic_similarity_pairs"("dataset_version_id", "signal_type");

CREATE INDEX "authentic_similarity_pairs_record_a_ref_id_idx"
  ON "authentic_similarity_pairs"("record_a_ref_id");

CREATE INDEX "authentic_similarity_pairs_record_b_ref_id_idx"
  ON "authentic_similarity_pairs"("record_b_ref_id");

ALTER TABLE "authentic_similarity_pairs"
  ADD CONSTRAINT "authentic_similarity_pairs_record_a_ref_id_fkey"
  FOREIGN KEY ("record_a_ref_id") REFERENCES "authentic_dataset_records"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "authentic_similarity_pairs"
  ADD CONSTRAINT "authentic_similarity_pairs_record_b_ref_id_fkey"
  FOREIGN KEY ("record_b_ref_id") REFERENCES "authentic_dataset_records"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "authentic_similarity_pairs"
  ADD CONSTRAINT "authentic_similarity_pairs_dataset_version_id_fkey"
  FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_similarity_pairs"
  ADD CONSTRAINT "authentic_similarity_pairs_reviewed_by_id_fkey"
  FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- 3. PostgreSQL Trigger Enforcing Track A/B Isolation & M4 Frozen Version Immutability
CREATE OR REPLACE FUNCTION fn_enforce_similarity_pair_invariants()
RETURNS TRIGGER AS $$
DECLARE
  v_rec_a_id TEXT;
  v_rec_a_track "AuthenticTrack";
  v_rec_b_id TEXT;
  v_rec_b_track "AuthenticTrack";
  v_ver_track "AuthenticTrack";
  v_ver_frozen BOOLEAN;
  v_ver_status "AuthenticVersionStatus";
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT "record_id", "track" INTO v_rec_a_id, v_rec_a_track
      FROM "authentic_dataset_records" WHERE "id" = NEW.record_a_ref_id;
    SELECT "record_id", "track" INTO v_rec_b_id, v_rec_b_track
      FROM "authentic_dataset_records" WHERE "id" = NEW.record_b_ref_id;

    IF v_rec_a_id IS NULL OR v_rec_b_id IS NULL THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Both compared records must exist in authentic_dataset_records';
    END IF;

    IF NEW.record_a_id IS DISTINCT FROM v_rec_a_id OR NEW.record_b_id IS DISTINCT FROM v_rec_b_id THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: record_a_id/record_b_id must match authentic_dataset_records.record_id';
    END IF;

    IF v_rec_a_track IS DISTINCT FROM v_rec_b_track OR v_rec_a_track IS DISTINCT FROM NEW.track THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Cross-track similarity pair blocked (record_a=%, record_b=%, pair=%)',
        v_rec_a_track, v_rec_b_track, NEW.track;
    END IF;

    IF NEW.dataset_version_id IS NOT NULL THEN
      SELECT "track", "is_frozen", "status" INTO v_ver_track, v_ver_frozen, v_ver_status
        FROM "authentic_dataset_versions" WHERE "id" = NEW.dataset_version_id;
      IF v_ver_track IS DISTINCT FROM NEW.track THEN
        RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Similarity pair track (%) does not match dataset version track (%)',
          NEW.track, v_ver_track;
      END IF;
      IF v_ver_frozen = true OR v_ver_status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
        RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Cannot attach new similarity pairs to frozen/finalized dataset version (%)',
          NEW.dataset_version_id;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.record_a_ref_id IS DISTINCT FROM OLD.record_a_ref_id
       OR NEW.record_b_ref_id IS DISTINCT FROM OLD.record_b_ref_id
       OR NEW.record_a_id IS DISTINCT FROM OLD.record_a_id
       OR NEW.record_b_id IS DISTINCT FROM OLD.record_b_id
       OR NEW.track IS DISTINCT FROM OLD.track
       OR NEW.signal_type IS DISTINCT FROM OLD.signal_type
       OR NEW.comparison_method IS DISTINCT FROM OLD.comparison_method
       OR NEW.algorithm_version IS DISTINCT FROM OLD.algorithm_version
       OR NEW.preprocessing_version IS DISTINCT FROM OLD.preprocessing_version
       OR NEW.fingerprint_version IS DISTINCT FROM OLD.fingerprint_version
       OR NEW.similarity_score IS DISTINCT FROM OLD.similarity_score THEN
      RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Detection metadata and scores on authentic_similarity_pairs are immutable; only human review fields may be updated';
    END IF;

    IF OLD.dataset_version_id IS NOT NULL THEN
      SELECT "is_frozen", "status" INTO v_ver_frozen, v_ver_status
        FROM "authentic_dataset_versions" WHERE "id" = OLD.dataset_version_id;
      IF v_ver_frozen = true OR v_ver_status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
        RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Cannot mutate similarity pair bound to frozen/finalized dataset version (%)',
          OLD.dataset_version_id;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_authentic_similarity_pairs_invariants
BEFORE INSERT OR UPDATE ON "authentic_similarity_pairs"
FOR EACH ROW EXECUTE FUNCTION fn_enforce_similarity_pair_invariants();
