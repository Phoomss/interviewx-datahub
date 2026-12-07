-- Rollback Procedure for 20261206180000_add_authentic_m4_sync_versioning
-- Cleanly reverts M4 columns, enums, constraints, and frozen immutability trigger.

BEGIN;

DROP TRIGGER IF EXISTS trg_authentic_dataset_versions_frozen_immutable ON "authentic_dataset_versions";
DROP FUNCTION IF EXISTS fn_prevent_frozen_version_mutation();

ALTER TABLE "authentic_dataset_versions"
    DROP CONSTRAINT IF EXISTS "chk_auth_ver_frozen_complete",
    DROP CONSTRAINT IF EXISTS "authentic_dataset_versions_approved_by_id_fkey",
    DROP CONSTRAINT IF EXISTS "authentic_dataset_versions_frozen_by_id_fkey";

DROP INDEX IF EXISTS "authentic_dataset_versions_dataset_id_status_idx";

ALTER TABLE "authentic_dataset_versions"
    DROP COLUMN IF EXISTS "status",
    DROP COLUMN IF EXISTS "schema_version",
    DROP COLUMN IF EXISTS "quarantined_record_count",
    DROP COLUMN IF EXISTS "critical_validation_errors",
    DROP COLUMN IF EXISTS "version_manifest_s3_uri",
    DROP COLUMN IF EXISTS "version_manifest_sha256",
    DROP COLUMN IF EXISTS "manifest_snapshot_json",
    DROP COLUMN IF EXISTS "license_snapshot_json",
    DROP COLUMN IF EXISTS "approved_by_id",
    DROP COLUMN IF EXISTS "approved_at",
    DROP COLUMN IF EXISTS "approval_audit_log_id",
    DROP COLUMN IF EXISTS "frozen_by_id",
    DROP COLUMN IF EXISTS "frozen_at",
    DROP COLUMN IF EXISTS "freeze_audit_log_id",
    DROP COLUMN IF EXISTS "created_at",
    DROP COLUMN IF EXISTS "updated_at";

ALTER TABLE "authentic_import_runs"
    DROP CONSTRAINT IF EXISTS "authentic_import_runs_dataset_id_fkey",
    DROP CONSTRAINT IF EXISTS "authentic_import_runs_dataset_version_id_fkey";

DROP INDEX IF EXISTS "authentic_import_runs_idempotency_key_key";
DROP INDEX IF EXISTS "authentic_import_runs_dataset_version_id_sync_status_idx";

ALTER TABLE "authentic_import_runs"
    DROP COLUMN IF EXISTS "dataset_id",
    DROP COLUMN IF EXISTS "dataset_version_id",
    DROP COLUMN IF EXISTS "idempotency_key",
    DROP COLUMN IF EXISTS "sync_status",
    DROP COLUMN IF EXISTS "attempt_count",
    DROP COLUMN IF EXISTS "max_attempts",
    DROP COLUMN IF EXISTS "quarantined_count",
    DROP COLUMN IF EXISTS "duplicate_count",
    DROP COLUMN IF EXISTS "last_error",
    DROP COLUMN IF EXISTS "checkpoint_json";

DROP TYPE IF EXISTS "AuthenticSyncJobStatus";
DROP TYPE IF EXISTS "AuthenticVersionStatus";

COMMIT;
