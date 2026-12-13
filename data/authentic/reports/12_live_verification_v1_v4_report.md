# 12. Live Infrastructure Verification Report — V1, V2, V3 & V4 (M1–M3 Gate)

**Verification Date (UTC):** `2026-12-06`  
**Docker Environment:** Live `postgres:16-alpine` (mapped host port `55432` to avoid conflict with host local Postgres on `5432`), `redis:7-alpine` (`6379`), `chrislusf/seaweedfs@sha256:c2658820...` (`9000` local + isolated `19000` dual-IAM test instance), live NestJS `dist/main` (`4100`), live FastAPI `uvicorn` (`8100`) with `httpx==0.29.0`.  
**M4 Implementation Status:** **NOT STARTED** (strictly held awaiting user review of V1–V4 live evidence).

---

## Executive Summary — Individual Pass / Fail Results

| ID | Verification Scope | Result | Live Evidence Summary |
| :-: | :--- | :---: | :--- |
| **V1** | Live PostgreSQL 16 Migrations, CHECK Constraints, Immutability Triggers & Rollback (M1 + M2) | **PASS** | All `5/5` Prisma migrations applied cleanly; all `4/4` CHECK constraint rejections, `3/3` immutability trigger blocks, `1/1` review-status update, and both M2 + M1 `rollback.sql` scripts passed (`authentic_tables_remaining=0`, `existing_core_tables_intact=5`) followed by clean re-deploy. |
| **V2** | Live SeaweedFS Dual-IAM Credential Isolation (Real S3 `403 AccessDenied`) | **PASS** | Live `weed server -s3 -s3.config=/etc/seaweedfs/s3.json` passed `11/11` Python `minio` SDK checks (`HTTP 403 / AccessDenied` on every cross-track and anonymous probe) AND live NestJS `AuthenticStorageService` dual-IAM probes (`aReadA=true, aReadB=false, bReadB=true, bReadA=false`). |
| **V3** | Live NestJS HTTP E2E Smoke Tests with Real JWTs (All 6 Internal Roles) | **PASS** | `22/22` live TCP HTTP checks passed against running NestJS + live PostgreSQL 16 using real JWTs issued via `POST /api/v1/auth/login` for `ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `VIEWER`, `RESEARCHER`, and `AUDITOR` (+ unauthenticated `401`). |
| **V4** | Live FastAPI HTTP + `httpx` + SeaweedFS `MinioS3StorageAdapter` Round-Trip | **PASS** | `9/9` live TCP HTTP checks via `httpx==0.29.0` passed against running FastAPI + live SeaweedFS using real Stage 1 `TPQI CSV` (`3,556` valid + `50` exact-duplicate quarantine records verified in live S3 with SHA-256 parity) and real `AnthropicInterviewer` Track B (`125` records, cross-track `422` rejected). |

---

## Detailed Execution Evidence

### V1 — Live PostgreSQL 16 Migrations, Constraints, Triggers & Rollback (`PASS`)
- **Migrations Applied (`bunx prisma migrate deploy`):**
  - `20261101000000_init`
  - `20261103140000_add_many_to_many_taxonomy`
  - `20261205000000_sync_enterprise_schema`
  - `20261206000000_add_authentic_datahub_m1`
  - `20261206120000_add_authentic_m2_governance`
  - `prisma migrate status`: **`Database schema is up to date!`**
- **Enum & Constraint / Trigger Results (Live SQL `DO $$` block):**
  - `V1_ROLES`: `{ADMIN,ML_ENGINEER,ANNOTATOR,VIEWER,RESEARCHER,AUDITOR}` -> **PASS**
  - `CHECK_1_CLASS_E_BLOCKED`: Rejected with `violates check constraint "chk_auth_src_class_e_blocked"` -> **PASS**
  - `CHECK_2_DUAL_COMMERCIAL_FLAGS`: Rejected with `violates check constraint "chk_auth_src_dual_commercial_flags"` -> **PASS**
  - `CHECK_3_AUX_TRACK_B_ONLY`: Rejected with `violates check constraint "chk_auth_rec_aux_track_b_only"` -> **PASS**
  - `CHECK_4_EXPORT_BUCKET_ISOLATION`: Rejected with `violates check constraint "chk_auth_export_track_bucket_isolation"` -> **PASS**
  - `TRIGGER_1A_RAW_UPDATE_BLOCKED`: Rejected `UPDATE sha256` on `authentic_raw_artifacts` -> **PASS**
  - `TRIGGER_1B_RAW_DELETE_BLOCKED`: Rejected `DELETE` on `authentic_raw_artifacts` -> **PASS**
  - `TRIGGER_2A_ORIG_TEXT_IMMUTABLE`: Rejected `UPDATE original_text` on `authentic_dataset_records` -> **PASS**
  - `TRIGGER_2B_REVIEW_STATUS_UPDATE`: Permitted `UPDATE review_status = 'APPROVED'` -> **PASS**
- **Rollback Verification:**
  - Applied `20261206120000_add_authentic_m2_governance/rollback.sql` -> `COMMIT` (**PASS**)
  - Applied `20261206000000_add_authentic_datahub_m1/rollback.sql` -> `COMMIT` (**PASS**)
  - Post-rollback inspection: `authentic_tables_remaining=0`, `existing_core_tables_intact=5` (`users`, `documents`, `pii_vault`, `consent_records`, `audit_logs`) -> **PASS**
  - Re-deployed clean DB with all 5 migrations via `prisma migrate deploy` -> **PASS**

### V2 — Live SeaweedFS Dual-IAM Credential Isolation (`PASS`)
- **Configuration:** Rendered ephemeral test credentials into `infra/seaweedfs/s3.production.example.json` schema and mounted into `chrislusf/seaweedfs@sha256:c2658820...` (`weed server -s3 -s3.config=/etc/seaweedfs/s3.json -s3.port=8333`).
- **Live Python `minio` SDK Checks:**
  - `BUCKETS_CREATED=5` (`authentic-raw-commercial`, `authentic-processed-commercial`, `authentic-raw-research`, `authentic-processed-research`, `authentic-governance-artifacts`)
  - `TRACK_A_OWN_BUCKET_RW`: **PASS**
  - `TRACK_B_OWN_BUCKET_RW`: **PASS**
  - `GOV_BUCKET_WRITE_AND_SHARED_READ`: **PASS**
  - `TRACK_A_READ_TRACK_B_RAW`: **PASS (`HTTP 403 / S3Error code=AccessDenied`)**
  - `TRACK_A_WRITE_TRACK_B_PROC`: **PASS (`HTTP 403 / S3Error code=AccessDenied`)**
  - `TRACK_B_READ_TRACK_A_RAW`: **PASS (`HTTP 403 / S3Error code=AccessDenied`)**
  - `TRACK_B_WRITE_TRACK_A_PROC`: **PASS (`HTTP 403 / S3Error code=AccessDenied`)**
  - `TRACK_A_WRITE_GOV`: **PASS (`HTTP 403 / S3Error code=AccessDenied`)**
  - `GOV_READ_TRACK_A_RAW`: **PASS (`HTTP 403 / S3Error code=AccessDenied`)**
  - `GOV_READ_TRACK_B_RAW`: **PASS (`HTTP 403 / S3Error code=AccessDenied`)**
  - `ANON_PUBLIC_ACCESS_BLOCKED`: **PASS (`HTTP 403`)**
- **Live NestJS `AuthenticStorageService` Checks (with `S3_TRACK_A_*`, `S3_TRACK_B_*`, `S3_GOVERNANCE_*` env vars):**
  - `NESTJS_STORAGE_POSTURE=DUAL_IAM_CREDENTIAL_ISOLATED dualIam=true`
  - `NESTJS_LIVE_DUAL_IAM_PROBES`: `aReadA=true, aReadB=false, bReadB=true, bReadA=false` -> **PASS**

### V3 — Live NestJS HTTP E2E with Real JWTs Across All 6 Internal Roles (`PASS`)
- **Server:** Live compiled `node dist/main` (`http://127.0.0.1:4100/api/v1`) connected to live PostgreSQL 16, Redis 7, and SeaweedFS.
- **Verified Live HTTP Checks (`22/22 PASS`):**
  - `LIVE_JWT_LOGIN_6_ROLES`: All 6 roles authenticated via `POST /api/v1/auth/login` -> **PASS**
  - `UNAUTH_DATASETS`: `GET /authentic/datasets` -> **`HTTP 401`**
  - `MLE_CREATE_DATASET`: `POST /authentic/datasets` -> **`HTTP 201`** (verified fail-closed `PENDING_REVIEW`, `commercialAllowed=false`)
  - `MLE_REGISTER_SOURCE`: `POST /authentic/sources` -> **`HTTP 201`** (verified fail-closed dual flags `false/false/false`)
  - `MLE_LICENSE_OVERRIDE_BLOCKED`: `POST /authentic/sources/V3-SRC-ONET-31/license-reviews` -> **`HTTP 403`**
  - `MLE_TRACK_B_RECORDS_BLOCKED` & `MLE_TRACK_B_EXPORT_BLOCKED`: **`HTTP 403`** / **`HTTP 403`**
  - `ADMIN_APPROVE_DUAL_LICENSE`: `POST /authentic/sources/V3-SRC-ONET-31/license-reviews` (`APPROVE_COMMERCIAL`) -> **`HTTP 201`** (`commercialAllowed=true`, `TRACK_A_COMMERCIAL`)
  - `RESEARCHER_TRACK_B_RECORDS`: `GET /authentic/records/research` -> **`HTTP 200`**
  - `RESEARCHER_COMMERCIAL_EXPORT_BLOCKED` & `RESEARCHER_TRACK_A_RECORDS_BLOCKED`: **`HTTP 403`** / **`HTTP 403`**
  - `AUDITOR_READ_AUDIT_LOGS` (`>=3` governance entries) & `AUDITOR_STORAGE_POSTURE` (`SINGLE_CREDENTIAL_LOCAL_DEV_ONLY`, `productionGradeStorageIsolation=false`): **`HTTP 200`** / **`HTTP 200`**
  - `AUDITOR_CREATE_BLOCKED`, `AUDITOR_COMMERCIAL_EXPORT_BLOCKED`, `AUDITOR_RESEARCH_EXPORT_BLOCKED`: **`HTTP 403`** / **`HTTP 403`** / **`HTTP 403`**
  - `ANNOTATOR_TRACK_A_RECORDS` (`HTTP 200`), `ANNOTATOR_COMMERCIAL_EXPORT_BLOCKED` (`HTTP 403`), `ANNOTATOR_TRACK_B_BLOCKED` (`HTTP 403`)
  - `VIEWER_LIST_DATASETS` (`HTTP 200`), `VIEWER_CREATE_BLOCKED` (`HTTP 403`), `VIEWER_AUDIT_LOGS_BLOCKED` (`HTTP 403`)
  - `ADMIN_ROLE_CHANGE_AUDITED`: `POST /authentic/governance/roles` -> **`HTTP 201`**

### V4 — Live FastAPI HTTP + `httpx` + SeaweedFS `MinioS3StorageAdapter` Round-Trip (`PASS`)
- **Server:** Live `uvicorn src.main:app --host 127.0.0.1 --port 8100` connected to live SeaweedFS `127.0.0.1:9000` via real `MinioS3StorageAdapter` (NO `InMemoryS3Stub`, NO `inline_base64_content`, real `httpx==0.29.0` TCP HTTP transport).
- **Verified Live HTTP + S3 Round-Trip Checks (`9/9 PASS`):**
  - `V4_FASTAPI_HEALTH`: `GET /health` -> **`HTTP 200`**
  - `V4_INVALID_INTERNAL_KEY`: `POST /internal/v1/authentic/validate` -> **`HTTP 401`**
  - `V4_TPQI_LIVE_S3_INGEST`: Real `opendata_standards_20220524.csv` read from live SeaweedFS `authentic-raw-commercial` -> **`HTTP 200`** (`COMPLETED_WITH_QUARANTINE`, `valid=3556`, `quarantined=50`, `duplicate=50`, `th=3556`)
  - `V4_S3_PROCESSED_AND_QUARANTINE_SHA256`: Re-downloaded `v4/tpqi.jsonl` (`3,556` lines, exact `processed_sha256` match, verbatim Thai preserved) and `v4/tpqi.jsonl.quarantine.jsonl` (`50` lines with `source_row_number`, `duplicate_record_id`, `duplicate_of_record_id`, `exact_match_only=true`, `raw_file_sha256`, full verbatim `original_raw_text`) directly from live SeaweedFS -> **PASS**
  - `V4_JOB_STATUS_HTTP`: `GET /internal/v1/authentic/jobs/v4-live-tpqi-001` -> **`HTTP 200`**
  - `V4_ANTHROPIC_TRACK_B_LIVE_S3`: Real `creatives_transcripts.csv` read from live SeaweedFS `authentic-raw-research` -> **`HTTP 200`** (`COMPLETED`, `valid=125`, `TRACK_B_RESEARCH_ONLY`, `commercial_allowed=false`)
  - `V4_CROSS_TRACK_BUCKET_REJECTED`: Track B metadata targeting `authentic-raw-commercial` -> **`HTTP 422`** (`"Track isolation violation"`)
  - `V4_VALIDATE_TRACK_A_LIVE_JSONL`: `POST /internal/v1/authentic/validate` on live S3 `tpqi.jsonl` slice -> **`HTTP 200`** (`overall_pass=true`, `valid_count=20`)
  - `V4_VALIDATE_TRACK_B_LEAK_BLOCKED`: `POST /internal/v1/authentic/validate` submitting live S3 `anthropic_creatives.jsonl` against `expected_track=TRACK_A_COMMERCIAL` -> **`HTTP 200`** (`overall_pass=false`, `track_violation_count=125`)
