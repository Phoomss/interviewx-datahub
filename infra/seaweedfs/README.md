# SeaweedFS / S3 Dual-Credential Production Isolation Guide

> **CRITICAL SECURITY NOTICE:**  
> The default local `docker-compose.yml` configuration uses a **single credential** (`MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD`) for local development convenience.  
> **Single-credential local development is NOT production-grade storage isolation.**

## Production Dual-Credential Architecture

In staging and production deployments, mount a real secret-managed copy of [`s3.production.example.json`](./s3.production.example.json) into SeaweedFS (`-s3.config=/etc/seaweedfs/s3.json`) and provide distinct scoped credentials via your Secret Manager:

| Service Identity | Environment Variables | Permitted Buckets | Explicitly Denied |
| :--- | :--- | :--- | :--- |
| `interviewx_track_a_commercial_svc` | `S3_TRACK_A_ACCESS_KEY`, `S3_TRACK_A_SECRET_KEY` | `authentic-raw-commercial`, `authentic-processed-commercial`, read-only `authentic-governance-artifacts` | **ALL** `authentic-*-research` buckets & `raw-documents` |
| `interviewx_track_b_research_svc` | `S3_TRACK_B_ACCESS_KEY`, `S3_TRACK_B_SECRET_KEY` | `authentic-raw-research`, `authentic-processed-research`, read-only `authentic-governance-artifacts` | **ALL** `authentic-*-commercial` buckets & `raw-documents` |
| `interviewx_governance_svc` | `S3_GOVERNANCE_ACCESS_KEY`, `S3_GOVERNANCE_SECRET_KEY` | `authentic-governance-artifacts` | Commercial & research raw/processed buckets |

## Zero Business-Logic Change Switchover

`AuthenticStorageService` automatically detects distinct `S3_TRACK_A_ACCESS_KEY` and `S3_TRACK_B_ACCESS_KEY` values from environment variables and switches `getSecurityPosture().isolationMode` from `SINGLE_CREDENTIAL_LOCAL_DEV_ONLY` to `DUAL_IAM_CREDENTIAL_ISOLATED` without changing any application code.

## Additional Production Hardening Requirements

1. Never configure public bucket ACLs (`public-read` prohibited on all 5 `authentic-*` buckets).
2. Enable S3 access logging and TLS (`MINIO_USE_SSL=true`).
3. Rotate S3 credentials via Secret Manager (never commit real keys to git).
4. Keep raw bucket write-once enforcement active both in `AuthenticStorageService` (`statObject` -> `409 Conflict`) and PostgreSQL immutability triggers (`trg_authentic_raw_artifacts_immutable`).
