-- Phase 2 Stage 2 (M2) — Governance Extension Migration
-- 1. Separates license_allows_commercial from project_commercial_approved
--    with strict fail-closed PostgreSQL CHECK constraints.
-- 2. Adds annotator assignment scoping (assigned_annotator_id) on authentic_dataset_records.
-- 3. Extends authentic_license_reviews to audit both commercial flags atomically.
-- Zero modifications to existing InterviewX candidate, consent, synthetic, or training tables.

-- 1. Separate external license permission from internal project commercial approval
ALTER TABLE "authentic_dataset_sources"
    ADD COLUMN "license_allows_commercial" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "project_commercial_approved" BOOLEAN NOT NULL DEFAULT false;

-- Enforce: commercial_allowed=true REQUIRES BOTH license_allows_commercial=true AND project_commercial_approved=true;
-- project_commercial_approved=true is impossible if license_allows_commercial=false.
ALTER TABLE "authentic_dataset_sources"
    ADD CONSTRAINT "chk_auth_src_dual_commercial_flags" CHECK (
        ("commercial_allowed" = ("license_allows_commercial" AND "project_commercial_approved"))
        AND NOT ("project_commercial_approved" = true AND "license_allows_commercial" = false)
    );

-- 2. Audit both flags inside authentic_license_reviews
ALTER TABLE "authentic_license_reviews"
    ADD COLUMN "previous_license_allows_commercial" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "new_license_allows_commercial" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "previous_project_commercial_approved" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "new_project_commercial_approved" BOOLEAN NOT NULL DEFAULT false;

-- 3. Add annotator assignment scope on authentic_dataset_records
ALTER TABLE "authentic_dataset_records"
    ADD COLUMN "assigned_annotator_id" TEXT;

CREATE INDEX "authentic_dataset_records_assigned_annotator_id_review_stat_idx"
    ON "authentic_dataset_records"("assigned_annotator_id", "review_status");

ALTER TABLE "authentic_dataset_records"
    ADD CONSTRAINT "authentic_dataset_records_assigned_annotator_id_fkey"
    FOREIGN KEY ("assigned_annotator_id") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
