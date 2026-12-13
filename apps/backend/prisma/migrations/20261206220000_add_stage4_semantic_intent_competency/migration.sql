-- Data Quality Improvement Milestone — Stage 4
-- Pluggable EmbeddingProvider Reproducible Cache, Semantic Similarity & Derived Intent/Competency Analysis
-- Strictly additive migration: zero modifications to existing production tables, Stage 3 rows, or frozen versions.

-- 1. Extend SimilaritySignalType enum additively for Stage 4 signals
ALTER TYPE "SimilaritySignalType" ADD VALUE IF NOT EXISTS 'SEMANTIC_SIMILARITY';
ALTER TYPE "SimilaritySignalType" ADD VALUE IF NOT EXISTS 'INTENT_SIMILARITY';

-- 2. Create authentic_embedding_cache (Write-Once, Track-Isolated, Reproducible)
CREATE TABLE "authentic_embedding_cache" (
  "id" TEXT NOT NULL,
  "record_ref_id" TEXT NOT NULL,
  "record_id" TEXT NOT NULL,
  "dataset_version_id" TEXT,
  "track" "AuthenticTrack" NOT NULL,
  "provider" TEXT NOT NULL,
  "model_name" TEXT NOT NULL,
  "model_version" TEXT NOT NULL,
  "embedding_dimension" INTEGER NOT NULL,
  "embedding_vector_json" JSONB NOT NULL,
  "embedding_hash" VARCHAR(64) NOT NULL,
  "input_content_hash" VARCHAR(64) NOT NULL,
  "preprocessing_version" TEXT NOT NULL,
  "normalization_method" TEXT NOT NULL,
  "distance_metric" TEXT NOT NULL,
  "cache_key" VARCHAR(64) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "authentic_embedding_cache_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "chk_auth_emb_dim_pos" CHECK ("embedding_dimension" > 0),
  CONSTRAINT "chk_auth_emb_hashes_64" CHECK (
    char_length("embedding_hash") = 64
    AND char_length("input_content_hash") = 64
    AND char_length("cache_key") = 64
  )
);

CREATE UNIQUE INDEX "authentic_embedding_cache_cache_key_key"
  ON "authentic_embedding_cache"("cache_key");

CREATE INDEX "authentic_embedding_cache_track_provider_model_name_model_v_idx"
  ON "authentic_embedding_cache"("track", "provider", "model_name", "model_version");

CREATE INDEX "authentic_embedding_cache_record_ref_id_created_at_idx"
  ON "authentic_embedding_cache"("record_ref_id", "created_at" DESC);

CREATE INDEX "authentic_embedding_cache_dataset_version_id_idx"
  ON "authentic_embedding_cache"("dataset_version_id");

ALTER TABLE "authentic_embedding_cache"
  ADD CONSTRAINT "authentic_embedding_cache_record_ref_id_fkey"
  FOREIGN KEY ("record_ref_id") REFERENCES "authentic_dataset_records"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "authentic_embedding_cache"
  ADD CONSTRAINT "authentic_embedding_cache_dataset_version_id_fkey"
  FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- Trigger enforcing Track A/B isolation & write-once immutability on authentic_embedding_cache
CREATE OR REPLACE FUNCTION fn_enforce_embedding_cache_invariants()
RETURNS TRIGGER AS $$
DECLARE
  v_parent_record_id TEXT;
  v_parent_track "AuthenticTrack";
  v_ver_track "AuthenticTrack";
BEGIN
  IF TG_OP = 'UPDATE' THEN
    RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: authentic_embedding_cache entries are write-once and cannot be updated in place';
  END IF;

  SELECT "record_id", "track" INTO v_parent_record_id, v_parent_track
    FROM "authentic_dataset_records" WHERE "id" = NEW.record_ref_id;

  IF v_parent_record_id IS NULL THEN
    RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Parent authentic_dataset_records row (%) not found', NEW.record_ref_id;
  END IF;

  IF NEW.record_id IS DISTINCT FROM v_parent_record_id THEN
    RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Embedding cache record_id (%) does not match parent (%)', NEW.record_id, v_parent_record_id;
  END IF;

  IF NEW.track IS DISTINCT FROM v_parent_track THEN
    RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Cross-track embedding cache write blocked (cache=%, parent=%)', NEW.track, v_parent_track;
  END IF;

  IF NEW.dataset_version_id IS NOT NULL THEN
    SELECT "track" INTO v_ver_track
      FROM "authentic_dataset_versions" WHERE "id" = NEW.dataset_version_id;
    IF v_ver_track IS DISTINCT FROM NEW.track THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Embedding cache track (%) does not match dataset version track (%)', NEW.track, v_ver_track;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_authentic_embedding_cache_invariants
BEFORE INSERT OR UPDATE ON "authentic_embedding_cache"
FOR EACH ROW EXECUTE FUNCTION fn_enforce_embedding_cache_invariants();

-- 3. Create authentic_record_intent_competencies (Derived Intent & Competency Analysis; is_authentic_source = false)
CREATE TABLE "authentic_record_intent_competencies" (
  "id" TEXT NOT NULL,
  "record_ref_id" TEXT NOT NULL,
  "record_id" TEXT NOT NULL,
  "dataset_version_id" TEXT,
  "track" "AuthenticTrack" NOT NULL,
  "is_authentic_source" BOOLEAN NOT NULL DEFAULT false,
  "primary_intent" TEXT NOT NULL,
  "secondary_intents_json" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "intent_confidence" DOUBLE PRECISION NOT NULL,
  "is_uncertain_or_ambiguous" BOOLEAN NOT NULL DEFAULT false,
  "source_competency_ids_json" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "matched_competencies_json" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "algorithm_version" TEXT NOT NULL,
  "preprocessing_version" TEXT NOT NULL,
  "evidence_json" JSONB NOT NULL DEFAULT '{}'::jsonb,
  "review_status" "QualityReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "reviewed_by_id" TEXT,
  "review_notes" TEXT,
  "reviewed_at" TIMESTAMP(3),
  "analyzed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "authentic_record_intent_competencies_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "chk_auth_intent_never_authentic" CHECK ("is_authentic_source" = false),
  CONSTRAINT "chk_auth_intent_conf_bounds" CHECK ("intent_confidence" >= 0.0 AND "intent_confidence" <= 1.0)
);

CREATE UNIQUE INDEX "uq_auth_intent_comp_idempotent"
  ON "authentic_record_intent_competencies"("record_ref_id", "algorithm_version", "preprocessing_version");

CREATE INDEX "authentic_record_intent_competencies_track_primary_intent_r_idx"
  ON "authentic_record_intent_competencies"("track", "primary_intent", "review_status");

CREATE INDEX "authentic_record_intent_competencies_dataset_version_id_pri_idx"
  ON "authentic_record_intent_competencies"("dataset_version_id", "primary_intent");

ALTER TABLE "authentic_record_intent_competencies"
  ADD CONSTRAINT "authentic_record_intent_competencies_record_ref_id_fkey"
  FOREIGN KEY ("record_ref_id") REFERENCES "authentic_dataset_records"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "authentic_record_intent_competencies"
  ADD CONSTRAINT "authentic_record_intent_competencies_dataset_version_id_fkey"
  FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_record_intent_competencies"
  ADD CONSTRAINT "authentic_record_intent_competencies_reviewed_by_id_fkey"
  FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

-- Trigger enforcing non-authenticity, Track A/B isolation & M4 frozen version immutability
CREATE OR REPLACE FUNCTION fn_enforce_intent_competency_invariants()
RETURNS TRIGGER AS $$
DECLARE
  v_parent_record_id TEXT;
  v_parent_track "AuthenticTrack";
  v_ver_track "AuthenticTrack";
  v_ver_frozen BOOLEAN;
  v_ver_status "AuthenticVersionStatus";
BEGIN
  IF NEW.is_authentic_source IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Derived intent/competency classifications can NEVER have is_authentic_source = true';
  END IF;

  IF TG_OP = 'INSERT' THEN
    SELECT "record_id", "track" INTO v_parent_record_id, v_parent_track
      FROM "authentic_dataset_records" WHERE "id" = NEW.record_ref_id;

    IF v_parent_record_id IS NULL THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Parent authentic_dataset_records row (%) not found', NEW.record_ref_id;
    END IF;

    IF NEW.record_id IS DISTINCT FROM v_parent_record_id THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: record_id (%) does not match parent (%)', NEW.record_id, v_parent_record_id;
    END IF;

    IF NEW.track IS DISTINCT FROM v_parent_track THEN
      RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Cross-track intent/competency write blocked (derived=%, parent=%)', NEW.track, v_parent_track;
    END IF;

    IF NEW.dataset_version_id IS NOT NULL THEN
      SELECT "track", "is_frozen", "status" INTO v_ver_track, v_ver_frozen, v_ver_status
        FROM "authentic_dataset_versions" WHERE "id" = NEW.dataset_version_id;
      IF v_ver_track IS DISTINCT FROM NEW.track THEN
        RAISE EXCEPTION 'GOVERNANCE_VIOLATION: Intent analysis track (%) does not match version track (%)', NEW.track, v_ver_track;
      END IF;
      IF v_ver_frozen = true OR v_ver_status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
        RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Cannot attach new intent/competency analysis to frozen dataset version (%)', NEW.dataset_version_id;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.record_ref_id IS DISTINCT FROM OLD.record_ref_id
       OR NEW.record_id IS DISTINCT FROM OLD.record_id
       OR NEW.track IS DISTINCT FROM OLD.track
       OR NEW.is_authentic_source IS DISTINCT FROM OLD.is_authentic_source
       OR NEW.primary_intent IS DISTINCT FROM OLD.primary_intent
       OR NEW.algorithm_version IS DISTINCT FROM OLD.algorithm_version
       OR NEW.preprocessing_version IS DISTINCT FROM OLD.preprocessing_version THEN
      RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Derived intent/competency fields are immutable; only human review columns may be updated';
    END IF;

    IF OLD.dataset_version_id IS NOT NULL THEN
      SELECT "is_frozen", "status" INTO v_ver_frozen, v_ver_status
        FROM "authentic_dataset_versions" WHERE "id" = OLD.dataset_version_id;
      IF v_ver_frozen = true OR v_ver_status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
        RAISE EXCEPTION 'IMMUTABILITY_VIOLATION: Cannot mutate intent/competency analysis bound to frozen dataset version (%)', OLD.dataset_version_id;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_authentic_intent_competency_invariants
BEFORE INSERT OR UPDATE ON "authentic_record_intent_competencies"
FOR EACH ROW EXECUTE FUNCTION fn_enforce_intent_competency_invariants();
