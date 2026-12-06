-- Phase 2 Stage 2 (M4) — Stage 1 Sync Worker & Version Freezing Migration
-- Adds explicit Version Lifecycle enum, Sync Job idempotency/checkpoint columns,
-- immutable Frozen Version manifest/snapshot columns, CHECK constraints,
-- and PostgreSQL trigger enforcing frozen version immutability.
-- Zero modifications to existing InterviewX production tables.

-- 1. Create M4 Enums
CREATE TYPE "AuthenticVersionStatus" AS ENUM (
  'DRAFT',
  'SYNCING',
  'VALIDATING',
  'PENDING_APPROVAL',
  'READY_TO_FREEZE',
  'FROZEN',
  'FAILED',
  'QUARANTINED',
  'SUPERSEDED',
  'REVOKED'
);

CREATE TYPE "AuthenticSyncJobStatus" AS ENUM (
  'QUEUED',
  'RUNNING',
  'COMPLETED',
  'COMPLETED_WITH_QUARANTINE',
  'FAILED',
  'RECOVERING'
);

-- 2. Extend authentic_import_runs for idempotent sync jobs, retries & checkpoints
ALTER TABLE "authentic_import_runs"
    ADD COLUMN "dataset_id" TEXT,
    ADD COLUMN "dataset_version_id" TEXT,
    ADD COLUMN "idempotency_key" TEXT,
    ADD COLUMN "sync_status" "AuthenticSyncJobStatus" NOT NULL DEFAULT 'QUEUED',
    ADD COLUMN "attempt_count" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN "max_attempts" INTEGER NOT NULL DEFAULT 3,
    ADD COLUMN "quarantined_count" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN "duplicate_count" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN "last_error" TEXT,
    ADD COLUMN "checkpoint_json" JSONB;

CREATE UNIQUE INDEX "authentic_import_runs_idempotency_key_key"
    ON "authentic_import_runs"("idempotency_key");
CREATE INDEX "authentic_import_runs_dataset_version_id_sync_status_idx"
    ON "authentic_import_runs"("dataset_version_id", "sync_status");

-- 3. Extend authentic_dataset_versions for full lifecycle, snapshots & immutable manifests
ALTER TABLE "authentic_dataset_versions"
    ALTER COLUMN "record_count" SET DEFAULT 0,
    ALTER COLUMN "content_merkle_sha256" DROP NOT NULL,
    ALTER COLUMN "processed_s3_uri" DROP NOT NULL,
    ALTER COLUMN "checksum_manifest_s3_uri" DROP NOT NULL,
    ALTER COLUMN "attribution_s3_uri" DROP NOT NULL,
    ALTER COLUMN "is_frozen" SET DEFAULT false,
    ADD COLUMN "status" "AuthenticVersionStatus" NOT NULL DEFAULT 'DRAFT',
    ADD COLUMN "schema_version" TEXT NOT NULL DEFAULT '1.0.0',
    ADD COLUMN "quarantined_record_count" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN "critical_validation_errors" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN "version_manifest_s3_uri" TEXT,
    ADD COLUMN "version_manifest_sha256" VARCHAR(64),
    ADD COLUMN "manifest_snapshot_json" JSONB,
    ADD COLUMN "license_snapshot_json" JSONB,
    ADD COLUMN "approved_by_id" TEXT,
    ADD COLUMN "approved_at" TIMESTAMP(3),
    ADD COLUMN "approval_audit_log_id" TEXT,
    ADD COLUMN "frozen_by_id" TEXT,
    ADD COLUMN "frozen_at" TIMESTAMP(3),
    ADD COLUMN "freeze_audit_log_id" TEXT,
    ADD COLUMN "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX "authentic_dataset_versions_dataset_id_status_idx"
    ON "authentic_dataset_versions"("dataset_id", "status");

-- 4. Foreign Keys
ALTER TABLE "authentic_import_runs"
    ADD CONSTRAINT "authentic_import_runs_dataset_id_fkey"
    FOREIGN KEY ("dataset_id") REFERENCES "authentic_datasets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "authentic_import_runs"
    ADD CONSTRAINT "authentic_import_runs_dataset_version_id_fkey"
    FOREIGN KEY ("dataset_version_id") REFERENCES "authentic_dataset_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "authentic_dataset_versions"
    ADD CONSTRAINT "authentic_dataset_versions_approved_by_id_fkey"
    FOREIGN KEY ("approved_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "authentic_dataset_versions"
    ADD CONSTRAINT "authentic_dataset_versions_frozen_by_id_fkey"
    FOREIGN KEY ("frozen_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- 5. PostgreSQL CHECK Constraints on Frozen Versions
ALTER TABLE "authentic_dataset_versions"
    ADD CONSTRAINT "chk_auth_ver_frozen_complete" CHECK (
        ("status" NOT IN ('FROZEN', 'SUPERSEDED', 'REVOKED') AND "is_frozen" = false)
        OR (
            "status" IN ('FROZEN', 'SUPERSEDED', 'REVOKED')
            AND "is_frozen" = true
            AND "record_count" > 0
            AND "critical_validation_errors" = 0
            AND "content_merkle_sha256" IS NOT NULL
            AND "version_manifest_s3_uri" IS NOT NULL
            AND "version_manifest_sha256" IS NOT NULL
            AND char_length("version_manifest_sha256") = 64
            AND "manifest_snapshot_json" IS NOT NULL
            AND "license_snapshot_json" IS NOT NULL
            AND "approved_by_id" IS NOT NULL
            AND "approved_at" IS NOT NULL
            AND "approval_audit_log_id" IS NOT NULL
            AND "frozen_by_id" IS NOT NULL
            AND "frozen_at" IS NOT NULL
            AND "freeze_audit_log_id" IS NOT NULL
        )
    );

-- 6. Immutability Trigger: Frozen Dataset Versions can NEVER be modified in place or deleted
CREATE OR REPLACE FUNCTION fn_prevent_frozen_version_mutation()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.is_frozen = true OR OLD.status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
      RAISE EXCEPTION 'Policy violation: frozen authentic_dataset_versions row cannot be deleted (id=%, tag=%)', OLD.id, OLD.version_tag;
    END IF;
    RETURN OLD;
  END IF;

  IF OLD.is_frozen = true OR OLD.status IN ('FROZEN', 'SUPERSEDED', 'REVOKED') THEN
    -- Only allow terminal archival transition FROZEN -> SUPERSEDED or FROZEN -> REVOKED
    IF NEW.status NOT IN ('FROZEN', 'SUPERSEDED', 'REVOKED')
       OR NEW.is_frozen IS DISTINCT FROM OLD.is_frozen
       OR NEW.dataset_id IS DISTINCT FROM OLD.dataset_id
       OR NEW.version_tag IS DISTINCT FROM OLD.version_tag
       OR NEW.schema_version IS DISTINCT FROM OLD.schema_version
       OR NEW.track IS DISTINCT FROM OLD.track
       OR NEW.commercial_allowed IS DISTINCT FROM OLD.commercial_allowed
       OR NEW.record_count IS DISTINCT FROM OLD.record_count
       OR NEW.quarantined_record_count IS DISTINCT FROM OLD.quarantined_record_count
       OR NEW.content_merkle_sha256 IS DISTINCT FROM OLD.content_merkle_sha256
       OR NEW.processed_s3_uri IS DISTINCT FROM OLD.processed_s3_uri
       OR NEW.checksum_manifest_s3_uri IS DISTINCT FROM OLD.checksum_manifest_s3_uri
       OR NEW.attribution_s3_uri IS DISTINCT FROM OLD.attribution_s3_uri
       OR NEW.version_manifest_s3_uri IS DISTINCT FROM OLD.version_manifest_s3_uri
       OR NEW.version_manifest_sha256 IS DISTINCT FROM OLD.version_manifest_sha256
       OR NEW.manifest_snapshot_json IS DISTINCT FROM OLD.manifest_snapshot_json
       OR NEW.license_snapshot_json IS DISTINCT FROM OLD.license_snapshot_json
       OR NEW.approved_by_id IS DISTINCT FROM OLD.approved_by_id
       OR NEW.approved_at IS DISTINCT FROM OLD.approved_at
       OR NEW.approval_audit_log_id IS DISTINCT FROM OLD.approval_audit_log_id
       OR NEW.frozen_by_id IS DISTINCT FROM OLD.frozen_by_id
       OR NEW.frozen_at IS DISTINCT FROM OLD.frozen_at
       OR NEW.freeze_audit_log_id IS DISTINCT FROM OLD.freeze_audit_log_id THEN
      RAISE EXCEPTION 'Policy violation: frozen dataset version % (%) is immutable; create a new version instead.', OLD.id, OLD.version_tag;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_authentic_dataset_versions_frozen_immutable
BEFORE UPDATE OR DELETE ON "authentic_dataset_versions"
FOR EACH ROW EXECUTE FUNCTION fn_prevent_frozen_version_mutation();
