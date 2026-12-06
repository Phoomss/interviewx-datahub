-- Rollback Procedure for 20261206120000_add_authentic_m2_governance
-- Safely reverts M2 governance columns and constraints without disturbing M1 tables.

BEGIN;

ALTER TABLE "authentic_dataset_records"
    DROP CONSTRAINT IF EXISTS "authentic_dataset_records_assigned_annotator_id_fkey";
DROP INDEX IF EXISTS "authentic_dataset_records_assigned_annotator_id_review_stat_idx";
ALTER TABLE "authentic_dataset_records"
    DROP COLUMN IF EXISTS "assigned_annotator_id";

ALTER TABLE "authentic_license_reviews"
    DROP COLUMN IF EXISTS "previous_license_allows_commercial",
    DROP COLUMN IF EXISTS "new_license_allows_commercial",
    DROP COLUMN IF EXISTS "previous_project_commercial_approved",
    DROP COLUMN IF EXISTS "new_project_commercial_approved";

ALTER TABLE "authentic_dataset_sources"
    DROP CONSTRAINT IF EXISTS "chk_auth_src_dual_commercial_flags",
    DROP COLUMN IF EXISTS "license_allows_commercial",
    DROP COLUMN IF EXISTS "project_commercial_approved";

COMMIT;
