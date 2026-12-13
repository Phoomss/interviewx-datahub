-- Rollback Procedure for 20261206000000_add_authentic_datahub_m1
-- Safe rollback of all additive authentic_* tables, triggers, functions, and enums.
-- Does NOT modify or drop any existing candidate, consent, synthetic, or training tables.
--
-- Pre-flight safety check before rollback:
--   SELECT count(*) FROM "users" WHERE "role" IN ('RESEARCHER', 'AUDITOR');
--   (Ensure 0 users hold RESEARCHER/AUDITOR before removing those roles in a type rebuild.)

BEGIN;

-- 1. Drop immutability triggers & functions
DROP TRIGGER IF EXISTS trg_authentic_dataset_records_original_immutable ON "authentic_dataset_records";
DROP FUNCTION IF EXISTS fn_prevent_original_text_overwrite();

DROP TRIGGER IF EXISTS trg_authentic_raw_artifacts_immutable ON "authentic_raw_artifacts";
DROP FUNCTION IF EXISTS fn_prevent_raw_artifact_mutation();

-- 2. Drop tables in strict FK dependency order
DROP TABLE IF EXISTS "authentic_dataset_exports";
DROP TABLE IF EXISTS "authentic_dataset_versions";
DROP TABLE IF EXISTS "authentic_dataset_records";
DROP TABLE IF EXISTS "authentic_raw_artifacts";
DROP TABLE IF EXISTS "authentic_import_runs";
DROP TABLE IF EXISTS "authentic_license_reviews";
DROP TABLE IF EXISTS "authentic_dataset_sources";
DROP TABLE IF EXISTS "authentic_datasets";

-- 3. Drop Authentic DataHub enums
DROP TYPE IF EXISTS "AuthenticExportStatus";
DROP TYPE IF EXISTS "AuthenticExportEligibilityDecision";
DROP TYPE IF EXISTS "AuthenticExportPurpose";
DROP TYPE IF EXISTS "AuthenticRecordReviewStatus";
DROP TYPE IF EXISTS "AuthenticLicenseDecision";
DROP TYPE IF EXISTS "AuthenticDomainCategory";
DROP TYPE IF EXISTS "AuthenticSourceVerificationStatus";
DROP TYPE IF EXISTS "AuthenticTrack";
DROP TYPE IF EXISTS "AuthenticClass";

-- 4. Note on PostgreSQL ENUM values ('RESEARCHER', 'AUDITOR' on "UserRole"):
-- PostgreSQL does not support ALTER TYPE ... DROP VALUE natively.
-- Keeping unused enum values is non-breaking; if full enum removal is required,
-- verify zero rows reference RESEARCHER/AUDITOR, create a new enum type without them,
-- alter users.role USING role::text::"UserRole_old", and swap types inside a maintenance window.

COMMIT;
