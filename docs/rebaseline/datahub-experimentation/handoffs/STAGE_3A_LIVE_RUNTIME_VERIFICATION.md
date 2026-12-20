# InterviewX DataHub — Stage 3A Live Runtime Verification & Final Integration Readiness

> **Final Integration Readiness Verdict:** **`READY_FOR_FINAL_INTEGRATION_ACCEPTANCE`**  
> **Verification Date:** 2026-12-20  
> **Independent Verification Agent:** Antigravity  
> **Implementation Owner:** Codex (`DH-3A-01`, `DH-3A-02`, `DH-3A-03`, `DH-3A-04` + Scoped DH-3A-04 Redis Queue Amendment)  
> **Verified Worktree:** `D:/workspaces/interviewx-3a-security`  
> **Implementation Branch / HEAD:** `agent/codex/stage-3a-security-containment` @ `1f20736110219197736681002295b9996bb3b6c6` (doc-only follow-up on implementation checkpoint `7cb5729c641c25b926c42c1065dd7f531365abf7`, base `7af583d6c1bec046cc5120a09eb8e0757cd79537`)  
> **Authorization Boundary:** Authorized live runtime verification (`RV-01`–`RV-06`) & report preparation ONLY. Zero source edits, zero schema changes, zero preserved data mutations, zero merge/push, zero `Gate P-3B`–`P-8` / `Gate P-6` / `Gate C-1`–`C-4` execution.

---

## 1. Executive Summary

Antigravity independently executed live runtime verification (`RV-01` through `RV-06`) against the committed Stage 3A checkpoint (`7cb5729` / doc-only HEAD `1f20736`) to close every `NOT RUN` live operational gap previously recorded in [STAGE_3A_CONDITIONAL_HUMAN_ACCEPTANCE_AND_COMMIT_HANDOFF.md](STAGE_3A_CONDITIONAL_HUMAN_ACCEPTANCE_AND_COMMIT_HANDOFF.md).

All six runtime verification suites (`RV-01`–`RV-06`) achieved **`PASS`** with zero preserved-data mutation and zero leaked credentials:
- **`RV-01` (PostgreSQL Live Read-Only Parity): `PASS`** — Live `interviewx-postgres` (`PostgreSQL 16.16`, `default_transaction_read_only = on`) matches the `DH-P0-02` baseline 100% identically (`14/14` clean Prisma migrations, `69` public tables, `18` triggers, `38` CHECK constraints, `118` FK constraints with `0` invalid FKs, exact row-count parity across all 26+ baseline tables and `DS01–DS06`).
- **`RV-02` (S3 / Object Storage Live Read-Only Parity): `PASS`** — Live `interviewx-minio` (SeaweedFS S3) matches `DH-P0-02` down to the exact byte (`7` buckets, `dataset-exports` = `20` objects / `1,110,451` bytes, 6 other buckets = `0` objects / `0` bytes; all 4 PostgreSQL `dataset_exports` storage & manifest references verified present in S3).
- **`RV-03` (Redis Authentication & Parity): `PASS`** — Preserved `interviewx-redis` matches `DH-P0-02` identically (`DBSIZE = 4`, 4 BullMQ `:meta` hashes only, `0` jobs); isolated Stage 3A `redis:7-alpine` verified native Docker healthcheck (`healthy`), unauthenticated rejection (`NOAUTH`), NestJS + BullMQ authenticated connectivity (`isConnected: true`, all 4 queues, `9` clients), and zero credential leakage in logs.
- **`RV-04` (SeaweedFS Live Healthcheck): `PASS`** — Isolated `chrislusf/seaweedfs@sha256:c2658820...` using the exact Stage 3A Compose healthcheck (`wget -qO- http://localhost:9333/cluster/status >/dev/null || exit 1`) transitioned to Docker native **`healthy`** (`ExitCode: 0`), returned `exit 1` on closed/unavailable port, transitioned a master-less container to Docker native **`unhealthy`**, and passed full S3 bucket/object roundtrip testing.
- **`RV-05` (Isolated PDPA Consent Revocation Workflow): `PASS`** — End-to-end live execution against isolated PostgreSQL 16 (14 migrations deployed) + isolated SeaweedFS S3 + isolated authenticated Redis + running NestJS Backend (`NODE_ENV=production`) verified synthetic consent creation, pre-flight PII scrubbing, live revocation purging `pii_vault`, `parsed_profiles` (`structured_data = JsonNull`, `original/human = SQL NULL`, `raw_text` marker), `30` `document_sections` (>25), `30` `field_provenances` (>25), `30` `document_pages` (>25), `30` inspected `dataset_exports` (>25), and S3 raw object deletion, while preserving Subject B cross-user data, `AuditLog`, `ConsentHistory`, FK integrity, and atomic rollback on DB purge failure.
- **`RV-06` (Cross-Service Integration Smoke Test): `PASS`** — Verified NestJS (`NODE_ENV=production`), FastAPI, PostgreSQL, authenticated Redis, BullMQ, SeaweedFS S3, MLflow (`127.0.0.1` localhost bind), NestJS→FastAPI live call (`200`), FastAPI & GPU worker token isolation (`401`/`200`/`422`), NestJS fail-closed boundaries (`401` unauth/worker-token/prod-`dev-`/ghost-user, `403` `INTERNAL_SERVICE` on `@Roles(ADMIN)`), and zero secret leakage in service logs.

**Verdict:** **`READY_FOR_FINAL_INTEGRATION_ACCEPTANCE`** (awaiting explicit Human Final Integration Acceptance and separate Git merge/push authorization).

---

## 2. Authorization and Environment Safety Preflight

### 2.1 Authorization Sources Verified
- [GATE_P0_AND_STAGE_3A_HANDOFF_TO_CODEX.md](file:///D:/workspaces/interviewx-datahub/docs/rebaseline/datahub-experimentation/handoffs/GATE_P0_AND_STAGE_3A_HANDOFF_TO_CODEX.md) *(read-only, SHA-256 `60d006e5...23f46e9` unchanged)*
- [STAGE_3A_CODEX_RETURN_HANDOFF.md](STAGE_3A_CODEX_RETURN_HANDOFF.md)
- [STAGE_3A_ANTIGRAVITY_CROSS_REVIEW.md](STAGE_3A_ANTIGRAVITY_CROSS_REVIEW.md) *(verdict `READY_FOR_HUMAN_ACCEPTANCE`, historical `BLOCKED_BY_MISSING_EVIDENCE` preserved)*
- [STAGE_3A_CONDITIONAL_HUMAN_ACCEPTANCE_AND_COMMIT_HANDOFF.md](STAGE_3A_CONDITIONAL_HUMAN_ACCEPTANCE_AND_COMMIT_HANDOFF.md) *(Tech Lead Conditional Human Acceptance & scoped Redis amendment)*

### 2.2 Safety Preflight Inspection (Before Starting Any Container)
1. **Docker inventory before verification:** `docker ps` = `0` running containers. Stopped preserved containers: `interviewx-postgres`, `interviewx-redis`, `interviewx-minio`, `interviewx-mlflow`, `interviewx-ai-service`, `interviewx-backend`, `interviewx-frontend`. Preserved local volumes: `interviewx-datahub_pgdata`, `interviewx-datahub_redisdata`, `interviewx-datahub_miniodata`, `interviewx-datahub_mlflowdata`.
2. **Startup side-effect analysis (`docker-compose.yml`, Dockerfiles, NestJS/FastAPI modules):**
   - `apps/backend/Dockerfile` runs `bun run prisma:migrate:deploy && bun run start:prod`; `AuthService.onModuleInit()` seeds a default admin if `users` has zero ADMINs; `MinioService.onModuleInit()` auto-creates default S3 buckets; `QueueService.onModuleInit()` connects BullMQ queues/workers. **Therefore, `interviewx-backend`, `interviewx-ai-service`, `interviewx-mlflow`, and `interviewx-frontend` were NEVER started against preserved volumes.**
   - `interviewx-postgres` (`postgres:16-alpine`, `CMD: ['postgres']`), `interviewx-redis` (`redis:7-alpine`, `CMD: ['redis-server']`), and `interviewx-minio` (`chrislusf/seaweedfs@sha256:c2658820...`, `CMD: ['mini', '-dir=/data', ...]`) have zero auto-migrations, zero seeders, and zero background workers. They were started briefly ONLY for strictly read-only inspection (`SET default_transaction_read_only = on`, S3 `list_buckets`/`list_objects`, Redis `DBSIZE`/`--scan`/`TYPE`) and stopped immediately in `finally:`.
3. **Isolated verification environment:** All write/auth/healthcheck/E2E/integration tests (`RV-03` auth, `RV-04`, `RV-05`, `RV-06`) ran in completely separate disposable containers (`--rm --pull never`, `--tmpfs`, `127.0.0.1` ephemeral ports, runtime-generated random credentials, zero preserved volumes) and isolated scratch-compiled NestJS/uvicorn processes (`cwd` in scratch so no workspace `.env` was loaded, `GEMINI_API_KEY=""`, `OPENAI_API_KEY=""`, `LLM_BASE_URL="http://127.0.0.1:1/v1"`). Zero paid API calls, zero GPU training, zero external publishing, and zero secrets emitted in stdout or reports.

---

## 3. Git Checkpoint Verification

| Reference | Expected | Independently Observed | Result |
|---|---|---|---|
| Worktree path | `D:/workspaces/interviewx-3a-security` | `D:/workspaces/interviewx-3a-security` (clean working tree prior to this report) | **PASS** |
| Integration branch `refactor/datahub-experimentation-rebaseline` | `7af583d` | `7af583d6c1bec046cc5120a09eb8e0757cd79537` | **PASS** |
| Approved baseline / merge-base | `7af583d` | `7af583d6c1bec046cc5120a09eb8e0757cd79537` | **PASS** |
| Implementation branch | `agent/codex/stage-3a-security-containment` | `agent/codex/stage-3a-security-containment` | **PASS** |
| Implementation checkpoint | `7cb5729c641c25b926c42c1065dd7f531365abf7` | `7cb5729c641c25b926c42c1065dd7f531365abf7` (`41 files changed, 2071 insertions(+), 110 deletions(-)`) | **PASS** |
| Documentation-only follow-up HEAD | `1f20736110219197736681002295b9996bb3b6c6` | `1f20736110219197736681002295b9996bb3b6c6` — **1 file changed ONLY**: `docs/rebaseline/datahub-experimentation/handoffs/STAGE_3A_CODEX_RETURN_HANDOFF.md` (`+76 / -6`); zero code/config changes | **PASS** |

---

## 4. `RV-01` — PostgreSQL Parity (`PASS`)

- **Verification ID:** `RV-01`
- **Requirement / Acceptance Criterion:** Live read-only PostgreSQL connectivity, schema parity against baseline `7af583d`, zero unauthorized migrations or schema edits, table & row-count parity vs. `DH-P0-02`, protected dataset/experiment-history preservation, and referential integrity.
- **Environment:** Preserved `interviewx-postgres` (`postgres:16-alpine` / PostgreSQL `16.16`, volume `interviewx-datahub_pgdata`), started solely for read-only inspection and stopped immediately afterward.
- **Preconditions:** `docker ps` = `0`; no application/backend container started; `SET default_transaction_read_only = on;` enforced on every SQL query.
- **Command / Procedure:** `docker start interviewx-postgres` → `pg_isready` → `docker exec interviewx-postgres psql -U interviewx -d interviewx_datahub` executing read-only schema, constraint, FK-validation, migration, and row-count queries → `docker stop interviewx-postgres`.
- **Expected Behavior:** `14/14` clean Prisma migrations matching `apps/backend/prisma/migrations/`, `69` public tables, `18` non-internal triggers, `38` CHECK constraints, `0` invalid FKs, and exact match on all `DH-P0-02` row counts.
- **Actual Behavior & Evidence (Live vs. `DH-P0-02` Baseline):**
  - **Connectivity & Engine:** PostgreSQL `16.16`, `pg_isready` exit `0`.
  - **Migrations (Live):** `14/14` applied cleanly (`finished_at IS NOT NULL AND rolled_back_at IS NULL`), matching the 14 repository migration folders (`20261101000000_init` through `20261213150000_add_multidimensional_evaluation_and_governance`) 1-for-1.
  - **Schema & Referential Integrity (Live):** `69` public base tables, `18` non-internal triggers, `38` CHECK constraints, `118` FK constraints (`0` unvalidated/invalid FKs).
  - **Exact Row-Count Parity (Live Observed == `DH-P0-02` Baseline):**
    - Core/Auth/PDPA: `users=7`, `audit_logs=61`, `consent_records=0`, `pii_vault=0`, `documents=9`, `parsed_profiles=9`, `synthetic_jobs=38`, `dataset_records=36`
    - Authentic DataHub: `authentic_datasets=1`, `authentic_dataset_sources=7`, `authentic_dataset_versions=1`, `authentic_raw_artifacts=17` (`17/17` non-empty `sha256`), `authentic_dataset_records=1,923` (`1,923 TRACK_A_COMMERCIAL`, `1,923 PENDING_REVIEW`, `0` Track B), `authentic_dataset_exports=0`
    - Domain Datasets & Evaluation: `DS01=14`, `DS02=30`, `DS03=54`, `DS04=12`, `DS05=36`, `DS06=0`, `dimensions=17`, `frameworks=9`, `flexible_rubrics=5`, `competencies=6`, `industries=15`, `professions=106`, `skills=76`
    - Exports & Experiments: `dataset_exports=4` (all 4 retain `dvc_hash`, `storage_path`, `manifest_storage_path`), `training_jobs=22` (`COMPLETED=11`, `RUNNING=7`, `FAILED=4`), `model_versions=7` (`CANDIDATE=6`, `STAGING=1`, `PRODUCTION=0`; `7/7` `gpu-worker://...`)
  - **Static Schema Check (Distinct from Live):** `git diff 7af583d HEAD -- apps/backend/prisma` is empty (`0` changes); fresh isolated `prisma migrate deploy` in `RV-06` applied all `14` migrations cleanly.
- **Preservation Impact:** Zero writes (`default_transaction_read_only = on`); `interviewx-postgres` cleanly stopped afterward (`docker ps` empty).
- **Known Limitations:** Live parity reflects the state at `2026-12-20`; preserved database remains untouched by Stage 3A application containers until deployment.
- **Result:** **`PASS`**

---

## 5. `RV-02` — S3 / Object Storage Parity (`PASS`)

- **Verification ID:** `RV-02`
- **Requirement / Acceptance Criterion:** Live SeaweedFS S3 connectivity, bucket inventory, object counts and byte parity vs. `DH-P0-02`, protected dataset objects, model artifacts, storage reference consistency, ETags/checksums, and zero unauthorized deletion/replacement.
- **Environment:** Preserved `interviewx-minio` (SeaweedFS S3 on `127.0.0.1:9000`, volume `interviewx-datahub_miniodata`), read-only inspection only; write-related S3 smoke tests ran separately on isolated disposable SeaweedFS (`RV-04` / `RV-05`).
- **Preconditions:** `docker ps` = `0`; container credentials read in memory only and never printed; zero PUT/DELETE operations against `interviewx-minio`.
- **Command / Procedure:** `docker start interviewx-minio` → Python `Minio.list_buckets()` + `list_objects(..., recursive=True)` + cross-check against `dataset_exports` DB references → `docker stop interviewx-minio`.
- **Expected Behavior:** `7` buckets; `dataset-exports` = `20` objects / `1,110,451` bytes; 6 other buckets = `0` objects / `0` bytes; all DB export references present.
- **Actual Behavior & Evidence:**
  - **Bucket Inventory (Exact Parity):** `7` buckets:
    - `dataset-exports`: **`20` objects / `1,110,451` bytes** (ETags recorded for all 20 objects across `exp-mxm0mgo4-84903e`, `exp-mxm1cw8t-b24e61`, `exp-mxm1zmqk-dc51b6`, `exp-mxrrshxj-d36372`, each containing its main `.json`/`.jsonl`, `manifest.json`, and `splits/{train,val,test}.*`).
    - `authentic-governance-artifacts`, `authentic-processed-commercial`, `authentic-processed-research`, `authentic-raw-commercial`, `authentic-raw-research`, `raw-documents`: **`0` objects / `0` bytes** each.
  - **DB ↔ S3 Reference Parity:** All 4 `dataset_exports` records in PostgreSQL have both their primary `storage_path` and `manifest_storage_path` verified present in `dataset-exports` (`8/8` referenced objects exist; `4/4` have `dvc_hash`). All 7 `model_versions` retain their baseline `gpu-worker:///content/interviewx-checkpoints/...` URIs (no S3 model artifacts exist in baseline or post-3A).
  - **Isolated Write/Read/Delete S3 Smoke (`RV-04` / `RV-05`):** Verified on disposable SeaweedFS container (`RV04_ISOLATED_S3_ROUNDTRIP: PASS`, plus live NestJS `MinioService` bucket creation and PDPA object deletion in `RV-05`).
- **Preservation Impact:** Zero writes to preserved `interviewx-minio`; container cleanly stopped afterward.
- **Known Limitations:** Baseline `model_versions` point to ephemeral Colab worker URIs (known pre-existing limitation addressed in Stage 3B).
- **Result:** **`PASS`**

---

## 6. `RV-03` — Redis Authentication and Parity (`PASS`)

- **Verification ID:** `RV-03`
- **Requirement / Acceptance Criterion:** Preserved Redis read-only key parity; isolated Stage 3A Redis password enforcement, authorized client authentication, unauthorized rejection, NestJS/BullMQ compatibility, queue execution, authenticated Docker healthcheck, and zero credential exposure in logs.
- **Environment:** (A) Preserved `interviewx-redis` (read-only parity only); (B) Isolated disposable `redis:7-alpine` (`--pull never`, `--rm`, `--tmpfs /data`, `127.0.0.1` ephemeral port, runtime-generated password) running exact Stage 3A Compose command and healthcheck.
- **Preconditions:** Zero `FLUSH`, zero key deletion, zero job consumption on preserved Redis.
- **Command / Procedure:**
  1. Preserved parity: `docker start interviewx-redis` → `redis-cli DBSIZE`, `redis-cli --scan`, `redis-cli TYPE <key>` → `docker stop interviewx-redis`.
  2. Isolated auth & healthcheck (`RV-06` harness + focused `queue.service.spec.ts` smoke): launched disposable `redis:7-alpine` with `exec redis-server --save "" --appendonly no --requirepass "$REDIS_PASSWORD"` and `--health-cmd 'REDISCLI_AUTH="$REDIS_PASSWORD" redis-cli ping | grep -qx PONG'`; verified Docker native `Health.Status`, unauthenticated `redis-cli ping`, live NestJS `QueueService` + BullMQ metrics (`GET /api/v1/queues/metrics`), and log secret-leak scan.
- **Expected Behavior:** Preserved `DBSIZE = 4` (4 BullMQ `:meta` hashes); isolated Redis Docker healthcheck = `healthy`, unauth = `NOAUTH`, NestJS + all 4 BullMQ queues/workers authenticate with zero credential leaks.
- **Actual Behavior & Evidence:**
  - **Preserved Redis Read-Only Parity:** `DBSIZE = 4`, keys = `bull:consent-storage-cleanup:meta`, `bull:dataset-export:meta`, `bull:document-processing:meta`, `bull:synthetic-generation:meta` (all type `hash`, `0` waiting/active/delayed/failed/repeatable jobs — 100% parity with `DH-P0-02`).
  - **Isolated Stage 3A Redis Authentication & Healthcheck:**
    - `RV03_REDIS_DOCKER_HEALTH: healthy` (native Docker healthcheck using exact Stage 3A `REDISCLI_AUTH` command).
    - `RV03_ISOLATED_REDIS_UNAUTH_NOAUTH: True` (unauthenticated `redis-cli ping` rejected with `NOAUTH`).
    - Live NestJS `QueueService` connected to isolated authenticated Redis in `NODE_ENV=production`: `GET /api/v1/queues/metrics` returned `HTTP 200`, `isConnected: true`, all 4 queues (`consent-storage-cleanup`, `dataset-export`, `document-processing`, `synthetic-generation`), `connectedClients: 9`.
    - Prior independent isolated BullMQ smoke (`queue.service.spec.ts` against disposable `redis:7-alpine`) also verified `11/11 pass` (`79` expectations), wrong-password rejection, all 4 queue/worker/blocking connections authenticated, and synthetic `document-processing` job completion.
    - `RV06_SECRET_LEAK_IN_SERVICE_LOGS: False`.
- **Preservation Impact:** Zero mutations on preserved `interviewx-redis`; both preserved and disposable containers stopped cleanly.
- **Known Limitations:** The stopped pre-Stage-3A `interviewx-redis` container retains its old pre-3A `CMD: ['redis-server']` until recreated via `docker compose up` with `REDIS_PASSWORD` set during deployment (expected Docker container lifecycle behavior; Stage 3A Compose enforces `--requirepass` on recreation).
- **Result:** **`PASS`**

---

## 7. `RV-04` — SeaweedFS Live Healthcheck (`PASS`)

- **Verification ID:** `RV-04`
- **Requirement / Acceptance Criterion:** Live SeaweedFS container startup, actual service readiness, real Docker healthcheck execution (`healthy` when available, `unhealthy` / non-zero exit when unavailable — never masked `|| exit 0`), S3-compatible connectivity, and NestJS internal dependency compatibility.
- **Environment:** Isolated disposable `chrislusf/seaweedfs@sha256:c2658820e763294a9e9de7b36c81e59b879e3459148351aee4e31a126ca64860` (`--rm --pull never`, `--tmpfs /data:rw,size=128m`, `127.0.0.1` ephemeral ports) with the exact Stage 3A Compose command and healthcheck.
- **Preconditions:** Zero preserved volumes mounted; no static-only substitution.
- **Command / Procedure:**
  1. Launched SeaweedFS with `mini -dir=/data -admin.password=...` and `--health-cmd "wget -qO- http://localhost:9333/cluster/status >/dev/null || exit 1"`.
  2. Polled native Docker `State.Health.Status` and `ExitCode`; queried `http://localhost:9333/cluster/status`.
  3. Tested negative probe against closed port `19333` AND launched a second SeaweedFS image container running `sleep 20` (no master process) with the exact same `--health-cmd` to observe Docker's actual `unhealthy` transition.
  4. Verified S3 bucket/object roundtrip (`make_bucket`, `put_object`, `get_object`, `remove_object`, `remove_bucket`) and NestJS `MinioService` compatibility (`RV-06`).
- **Expected Behavior:** Running SeaweedFS reaches Docker `healthy` (`ExitCode: 0`); unavailable master reaches Docker `unhealthy` (`ExitCode: 1`); S3 roundtrip passes.
- **Actual Behavior & Evidence:**
  - `RV04_DOCKER_HEALTH_STATUS: healthy` (`RV04_DOCKER_HEALTH_LAST_EXIT: 0`)
  - `RV04_MASTER_CLUSTER_STATUS: {"IsLeader":true,"Leader":"172.17.0.2:9333.19333"}`
  - `RV04_UNAVAILABLE_PROBE_EXIT_CODE: 1`
  - `RV04_DEAD_SERVICE_DOCKER_HEALTH_STATUS: unhealthy`
  - `RV04_ISOLATED_S3_ROUNDTRIP: PASS`
  - NestJS `MinioService` compatibility verified in `RV-06` (auto-created `raw-documents` & `dataset-exports` and executed live uploads/deletions).
  - `RV04_CLEANUP_REMAINING: ''`.
- **Preservation Impact:** Zero impact on preserved `interviewx-minio` or `interviewx-datahub_miniodata`.
- **Known Limitations:** Healthcheck probes the local SeaweedFS master API (`localhost:9333/cluster/status`) rather than an authenticated S3 gateway request; S3 gateway availability was independently confirmed via live S3 roundtrip in `RV-04`/`RV-05`/`RV-06`.
- **Result:** **`PASS`**

---

## 8. `RV-05` — Isolated PDPA Consent Revocation Workflow (`PASS`)

- **Verification ID:** `RV-05`
- **Requirement / Acceptance Criterion:** Isolated end-to-end synthetic PDPA workflow verifying consent creation, consent-dependent data creation, pre-flight PII scrubbing, consent revocation, complete child-record purge (`>25` child rows & `>25` exports), cross-user isolation, `AuditLog` & `ConsentHistory` preservation, referential integrity, atomic failure rollback, and S3 storage deletion.
- **Environment:** Isolated PostgreSQL 16 (all 14 Prisma migrations applied) + isolated SeaweedFS S3 + isolated authenticated Redis + live NestJS Backend (`NODE_ENV=production`) + AI Service `scrub_pii_before_external_embedding`. Synthetic data ONLY (`SUBJ-RV05-REVOKE-A`, `SUBJ-RV05-CONTROL-B`, `SUBJ-RV05-TXFAIL-C`).
- **Preconditions:** Zero real users, zero preserved live data.
- **Command / Procedure:**
  1. Verified pre-flight PII scrubbing on synthetic Thai/English PII (`somchai.rv05@example.invalid`, `0891234567`, `1-1007-00123-45-6`).
  2. Created Consents A, B, C via live `POST /api/v1/consent`.
  3. Uploaded synthetic PDFs to isolated SeaweedFS `raw-documents/rv05/doc-{a,b,c}.pdf` and seeded full consent-dependent records in isolated PostgreSQL including **`30` `document_sections`**, **`30` `field_provenances`**, **`30` `document_pages`**, and **`30` `dataset_exports`** (`>25`) for Subject A, plus control records (`3` each) for Subject B.
  4. Called live `POST /api/v1/consent/<consent_a>/revoke` and inspected live PostgreSQL + SeaweedFS for both Subject A and Subject B.
  5. Injected a temporary `BEFORE DELETE` trigger raising an exception on `document_sections` for Subject C, called `POST /api/v1/consent/<consent_c>/revoke`, removed the trigger, and verified full transactional rollback and S3 object preservation.
- **Expected Behavior:** All synthetic PII scrubbed; Subject A fully purged across all required tables (`>25` rows & `30` exports returned) and S3 object deleted; Subject B completely untouched; `AuditLog` & `ConsentHistory` preserved; `0` invalid FKs; Subject C DB failure rolls back cleanly without deleting S3 object.
- **Actual Behavior & Evidence:**
  - **Pre-flight PII Scrubbing:** `RV05_PREFLIGHT_PII_SCRUB: {'redactions': 3, 'all_pii_removed': True}`.
  - **Subject A Revocation (`HTTP 201`):**
    - `consent_a_status: "WITHDRAWN"`, `consent_a_active: false`, `subject_a_status: "CONSENT_WITHDRAWN"`
    - `vault_a_purged: true`, `vault_a_payload: null`
    - `prof_a_raw_text: "[PURGED_UNDER_PDPA_CONSENT_REVOCATION]"`, `prof_a_structured_is_json_null: true`, `prof_a_orig_is_sql_null: true`, `prof_a_human_is_sql_null: true`
    - `sec_a_remaining: 0` (30/30 deleted), `prov_a_remaining: 0` (30/30 deleted), `page_a_remaining: 0` (30/30 deleted)
    - `exports_returned_count: 30` (`>25` cap removed)
    - `s3_doc_a_exists: false` (deleted from isolated SeaweedFS)
  - **Cross-User Isolation (Subject B Control):** `consent_b_status: "ACTIVE"`, `vault_b_purged: false`, `prof_b_raw_intact: true`, `sec_b_remaining: 3`, `prov_b_remaining: 3`, `page_b_remaining: 3`, `s3_doc_b_exists: true`.
  - **Audit, History & Referential Integrity:** `consent_a_history_actions: ["GRANTED", "WITHDRAWN"]`, `audit_logs_count: 4`, `invalid_fk_count: 0`.
  - **Failure Handling & Rollback (Subject C):** `revoke_c_http_status: 500`, `consent_c_still_active: true`, `prof_c_still_intact: true`, `sec_c_still_present: 1`, `s3_doc_c_preserved_on_db_fail: true`.
- **Preservation Impact:** Zero impact on preserved live database or S3; all isolated containers/processes terminated cleanly.
- **Known Limitations / Legal Disclaimer:** Passing this technical workflow test verifies the Stage 3A engineering controls only and **does NOT constitute legal or regulatory PDPA compliance certification**. `parsed_profiles.provenance` and `annotation_reviews.corrections` were outside DH-3A-03's required purge list and remain candidates for future PDPA hardening.
- **Result:** **`PASS`**

---

## 9. `RV-06` — Cross-Service Integration Smoke Test (`PASS`)

- **Verification ID:** `RV-06`
- **Requirement / Acceptance Criterion:** Live startup and cross-service verification of NestJS (`NODE_ENV=production`), FastAPI, PostgreSQL, authenticated Redis, BullMQ, SeaweedFS S3 & healthcheck, MLflow localhost binding, GPU worker auth config, internal service auth boundaries, and fail-closed behavior, with zero paid API calls or GPU execution.
- **Environment:** Isolated disposable stack (`postgres:16-alpine`, `redis:7-alpine`, `chrislusf/seaweedfs@sha256:c2658820...`, `ghcr.io/mlflow/mlflow:v2.17.0`, local FastAPI `uvicorn`, scratch-compiled NestJS `node`, CPU-only `TestClient` for `gpu_training_worker.py`).
- **Preconditions:** `GEMINI_API_KEY=""`, `OPENAI_API_KEY=""`, `GPU_TRAINING_WORKER_URL=""`, `LLM_BASE_URL="http://127.0.0.1:1/v1"`; scratch `cwd` preventing `.env` loading.
- **Command / Procedure:** Started all 4 isolated containers + FastAPI + NestJS (`NODE_ENV=production`), verified health endpoints, exercised auth/RBAC/cross-service HTTP calls, checked S3 auto-created buckets, checked MLflow `HostIp`, verified GPU worker token separation, and scanned all service logs for any ephemeral secret.
- **Expected Behavior:** All services healthy; authenticated Redis/BullMQ connected; MLflow bound to `127.0.0.1`; cross-service calls succeed with `INTERNAL_SERVICE_KEY`; fail-closed boundaries return `401`/`403`/`422`; zero secret leaks.
- **Actual Behavior & Evidence:**
  - `RV06_ISOLATED_PRISMA_MIGRATIONS_APPLIED: 14`
  - `RV06_FASTAPI_HEALTH: 200 healthy`
  - `RV06_NESTJS_HEALTH: 200 healthy`
  - `RV03_REDIS_DOCKER_HEALTH: healthy` & `RV04_SEAWEED_DOCKER_HEALTH: healthy`
  - `RV06_MLFLOW_HOST_IP: 127.0.0.1 HEALTH_STATUS: 200`
  - NestJS → BullMQ/Redis (`GET /api/v1/queues/metrics`): `200`, `isConnected: true`, 4 queues, `redis_connected_clients: 9`
  - NestJS → FastAPI live authenticated call (`GET /api/v1/training/providers`): **`200`**
  - FastAPI `/internal/v1/training/providers` auth boundary: missing header `422`, `GPU_TRAINING_WORKER_TOKEN` **`401`**, `INTERNAL_SERVICE_KEY` **`200`**
  - NestJS fail-closed & RBAC boundaries (`NODE_ENV=production`): unauth **`401`**, `GPU_TRAINING_WORKER_TOKEN` **`401`**, `INTERNAL_SERVICE_KEY` on `@Roles(ADMIN)` `/api/v1/consent/pii-vault/access-logs` **`403`**, production `dev-admin` JWT **`401`**, ghost user JWT **`401`**, real seeded ADMIN login **`201`**
  - SeaweedFS S3 buckets ready: `["authentic-governance-artifacts", "authentic-processed-commercial", "authentic-processed-research", "authentic-raw-commercial", "authentic-raw-research", "dataset-exports", "raw-documents"]`
  - GPU worker auth & containment (`gpu_training_worker.py` CPU-only): rejects `INTERNAL_SERVICE_KEY` **`401`**, accepts `GPU_TRAINING_WORKER_TOKEN` (`404` on missing job), rejects `/v1/evaluate` escape **`422`**
  - `RV06_SECRET_LEAK_IN_SERVICE_LOGS: False`; `AFTER_RV05_RV06_RUNNING_CONTAINERS: ''`.
- **Preservation Impact:** Zero impact on preserved containers, volumes, or repository working tree.
- **Known Limitations:** NestJS and FastAPI were executed directly against isolated containers rather than rebuilding Docker images; Docker image build/Compose runtime parity can be re-checked during operational deployment. External LLM/GPU endpoints were intentionally unconfigured/mocked (`Gate C-1`/`C-2` unauthorized).
- **Result:** **`PASS`**

---

## 10. Deferred Security Compatibility Findings

Re-verified under live `RV-06` runtime conditions without modifying any deferred file:
- `infra/colab/test_gpu_generation.py` & `infra/colab/test_gpu_training_worker.py` (legacy `worker.INTERNAL_SERVICE_KEY`): Test-only files not executed at runtime or by `.github/workflows/ci.yml`; `gpu_training_worker.py` rejects `INTERNAL_SERVICE_KEY` with `401`. **No active security bypass; no Stage 3A runtime regression.**
- Out-of-scope backend outbound fallbacks in `apps/backend/src/authentic/authentic-*.service.ts`, `apps/backend/src/documents/documents.service.ts`, and `apps/backend/src/synthetic/synthetic.service.ts`: Outbound Backend → AI Service client headers only. Under live `NODE_ENV=production` (`RV-06`) and Stage 3A `docker-compose.yml` (`INTERNAL_SERVICE_KEY:?`), inbound NestJS `JwtAuthGuard` rejects unconfigured/fallback keys (`401`) and Compose injects the required key into both `backend` and `ai-service`. **No active security bypass; no Stage 3A runtime regression.**
- **Disposition:** Remain cleanly deferred to **Stage 3B** (alongside removing the standalone non-Compose default in `services/ai-service/src/config.py:30`). No `CHANGES_REQUIRED` amendment needed for Stage 3A.

---

## 11. Preservation Verification

| Protected Asset | Verification Result | Evidence |
|---|---|---|
| 35 baseline rebaseline reports (`00..14`, `codex-review`, `consolidated`) | **PASS (UNCHANGED)** | `BASELINE_35_COUNT=35`, `BASELINE_35_DIFF_COUNT=0` vs. `7af583d` |
| 3 read-only authorization records in `D:/workspaces/interviewx-datahub` | **PASS (UNCHANGED)** | `AUTH_RECORDS_MATCH: True (3 files)` SHA-256 verified |
| 25 Track A authentic raw corpus files | **PASS (UNCHANGED)** | `RAW_CORPUS_HASHES_MATCH: True (25 files)` SHA-256 verified |
| Protected tracked paths (`apps/frontend`, `apps/backend/prisma`, `data/authentic`, `.github/workflows/ci.yml`, manifests, `docs-interviex`) | **PASS (UNCHANGED)** | `PROTECTED_PATHS_DIFF_EMPTY: True` |
| `D:/workspaces/DH-001-worktree` | **PASS (CLEAN)** | `HEAD: d6264a84bcde708da32d8c921deee85efce72fff`, `CLEAN: True` |
| `D:/workspaces/interviewx-datahub` (`refactor/datahub-experimentation-rebaseline`) | **PASS (UNCHANGED)** | `HEAD: 7af583d6c1bec046cc5120a09eb8e0757cd79537` |
| Preserved live Docker volumes (`pgdata`, `miniodata`, `redisdata`) & container cleanup | **PASS (EXACT PARITY / STOPPED)** | `RV-01`/`RV-02`/`RV-03` exact parity; `docker ps` = `0` running containers after teardown |

---

## 12. Runtime Acceptance Matrix

| Verification ID | Scope | Environment | Result |
|---|---|---|---|
| **GIT-CHECK** | Git references, checkpoint `7cb5729`, doc-only follow-up `1f20736` | `D:/workspaces/interviewx-3a-security` | **`PASS`** |
| **PREFLIGHT** | Compose, Dockerfiles, startup side effects, volumes, ports, secret hygiene | Local Docker + repo read-only | **`PASS`** |
| **RV-01** | PostgreSQL live read-only schema, migration, FK & row-count parity | Preserved `interviewx-postgres` (read-only) | **`PASS`** |
| **RV-02** | SeaweedFS S3 live read-only bucket, object, byte & DB-ref parity | Preserved `interviewx-minio` (read-only) | **`PASS`** |
| **RV-03** | Preserved Redis parity + isolated Redis password auth, healthcheck & BullMQ | Preserved `interviewx-redis` (RO) + isolated `redis:7-alpine` | **`PASS`** |
| **RV-04** | SeaweedFS live Docker healthcheck (`healthy` + `unhealthy` negative proof + S3) | Isolated `chrislusf/seaweedfs@sha256:c2658820...` | **`PASS`** |
| **RV-05** | Isolated PDPA consent revocation E2E (`>25` child/exports, isolation, rollback, S3) | Isolated PG16 + SeaweedFS + Auth Redis + NestJS (`prod`) | **`PASS`** |
| **RV-06** | Cross-service integration smoke (NestJS, FastAPI, PG, Redis, BullMQ, S3, MLflow, auth) | Isolated full stack (`NODE_ENV=production`) | **`PASS`** |
| **DEFERRED** | Legacy Colab tests & backend outbound internal-key fallbacks | Static + live `RV-06` runtime verification | **`PASS`** *(deferred to Stage 3B)* |

---

## 13. Outstanding Risks & Operational Notes

1. **Preserved Redis Container Recreation on Rollout:** The stopped pre-Stage-3A `interviewx-redis` container still has the old pre-Stage-3A container definition (`CMD: ['redis-server']`). When Stage 3A is deployed with `docker compose up -d`, `REDIS_PASSWORD` must be set in `.env` so Docker Compose recreates `interviewx-redis` with `--requirepass` and delivers matching `REDIS_PASSWORD` to `backend`.
2. **Deferred Stage 3B Technical Debt:** Legacy Colab CPU tests (`test_gpu_generation.py`, `test_gpu_training_worker.py`), backend outbound internal-key fallbacks (`authentic-*.service.ts`, `documents.service.ts`, `synthetic.service.ts`), and standalone non-Compose `services/ai-service/src/config.py:30` default remain scheduled for Stage 3B.
3. **Not Covered by Stage 3A Authorization:** GPU training (`Gate C-1`), paid cloud LLM API calls (`Gate C-2`), external publishing (`Gate C-3`), and Docker production image rebuild smoke remain outside Stage 3A scope (`NOT RUN` by policy).
4. **PDPA Scope Clarification:** `RV-05` proves technical enforcement of Stage 3A purge requirements only, not formal legal/regulatory certification.

---

## 14. Final Integration Readiness Verdict

**Verdict: `READY_FOR_FINAL_INTEGRATION_ACCEPTANCE`**

All mandatory Stage 3A implementation criteria (`DH-3A-01`–`DH-3A-04` + scoped DH-3A-04 Redis amendment), Git checkpoint verification (`7cb5729` / `1f20736`), static preservation checks, and live runtime verifications (`RV-01`–`RV-06`) have independently passed with zero unresolved blocking defects and zero preserved-data mutation.

---

## 15. Required Human Decisions

**STOP.** Antigravity has made zero source edits, zero commits, zero merges, zero pushes, and has not started `Gate P-3B` or any subsequent Work Package.

Explicit Human Tech Lead decisions are now required for:
1. **Final Integration Acceptance of Stage 3A (`Gate P-3A` Closure)** — acknowledging this live runtime verification report and the deferred Stage 3B items.
2. **Separate Git Checkpoint & Integration Merge Authorization** — authorizing whether to commit this verification report onto `agent/codex/stage-3a-security-containment` and whether/how to merge `agent/codex/stage-3a-security-containment` into `refactor/datahub-experimentation-rebaseline` (and separately whether `git push` is authorized).
3. **Separate Gate Authorization for `Gate P-3B`** — Stage 3B remains **`NOT AUTHORIZED`** until explicitly approved after Stage 3A closure.
