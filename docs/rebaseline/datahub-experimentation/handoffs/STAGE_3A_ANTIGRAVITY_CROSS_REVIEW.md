# Stage 3A Independent Cross-Review (Resumed)

> **Current Verdict:** **`READY_FOR_HUMAN_ACCEPTANCE`**  
> **Previous Verdict (Preserved Historically Below):** `BLOCKED_BY_MISSING_EVIDENCE` (2026-12-20, prior to isolated worktree delivery)  
> **Review Date:** 2026-12-20  
> **Independent Reviewer:** Antigravity  
> **Implementation Owner Reviewed:** Codex (`DH-3A-01`, `DH-3A-02`, `DH-3A-03`, `DH-3A-04` + Scoped DH-3A-04 Redis Queue Amendment)  
> **Implementation Worktree:** `D:/workspaces/interviewx-3a-security`  
> **Branch:** `agent/codex/stage-3a-security-containment`  
> **Approved Baseline / Observed HEAD:** `7af583d6c1bec046cc5120a09eb8e0757cd79537` (`7af583d`) — implementation delivered as uncommitted working-tree changes + untracked test/handoff/evidence files  
> **Authorization Boundary:** `Gate P-0` (`COMPLETE`) & `Gate P-3A` (`AUTHORIZED`, with Human-approved scoped DH-3A-04 file boundary amendment). No merge, push, implementation edits, or `Gate P-3B` work performed.

---

## 1. Executive Summary & Verdict

**Verdict: `READY_FOR_HUMAN_ACCEPTANCE`**

Antigravity independently resumed the Stage 3A cross-review against the actual Codex implementation worktree (`D:/workspaces/interviewx-3a-security`) and baseline `7af583d`. All previously blocking missing-evidence findings (`CR-3A-01`–`CR-3A-06`, `REV-3A-01`–`REV-3A-05`) and the intermediate `BLOCKED_PENDING_REDIS_CLIENT_SCOPE` blocker have been resolved with verifiable implementation diffs and independently reproduced test results.

Key independent verification results:
- **File boundary compliance (100%):** Exactly `20` modified tracked files and `4` added test files (plus return handoff and `14` evidence files) — every source/test change falls strictly inside the original Stage 3A allowlist (`GATE_P0_AND_STAGE_3A_HANDOFF_TO_CODEX.md:57-62`) plus the Human-approved 2-file DH-3A-04 amendment (`apps/backend/src/queue/queue.service.ts` and `apps/backend/src/queue/queue.service.spec.ts`). Zero prohibited paths modified.
- **All 4 tasks independently audited & verified (`DH-3A-01`–`DH-3A-04`):** Credential separation and ngrok literal removal, fail-closed JWT/internal-key auth and Gemini header hygiene, pre-flight PII scrubbing + RAG delimiter escaping + complete PDPA revocation purge, and Colab path containment + 25 MiB streaming Multer limits + XML/ZIP bounds + Docker Compose hardening + Redis password wiring all satisfy acceptance criteria.
- **Independent runtime test execution (zero reliance on Codex logs alone):**
  - Backend `typecheck`: **PASS** (`EXIT 0`)
  - Backend `lint`: **PASS** (`EXIT 0`, 0 errors, 9 pre-existing unused-var warnings)
  - Backend focused queue suite (`queue.service.spec.ts`): **PASS** (`10 pass, 0 fail, 41 expect()`, `EXIT 0`)
  - Backend full suite (`bun test src/`): **PASS** (`200 pass, 0 fail, 778 expect()` across 33 files, `EXIT 0`)
  - Isolated real Redis 7 authentication & BullMQ smoke test (independently launched disposable `--pull never` / `--tmpfs /data` / `127.0.0.1` container): **PASS** (`11 pass, 0 fail, 79 expect()`, Compose healthcheck command verified `HC_OK`, unauthenticated `redis-cli ping` returned `NOAUTH`, `PASSWORD_LEAK_DETECTED: False`, container cleaned up)
  - AI Service offline isolated `pytest`: **PASS** (`68 passed, 2 deselected`, `EXIT 0`)
  - Colab CPU & Docker Compose config `pytest`: **PASS** (`12 passed`, `EXIT 0`)
- **Preservation verified:** All 3 read-only authorization records, all 25 Track A raw corpus files, all 35 baseline rebaseline reports, protected tracked paths, integration checkout `D:/workspaces/interviewx-datahub @ 7af583d`, and `D:/workspaces/DH-001-worktree @ d6264a8` remain untouched.

Zero blocking (`CRITICAL` / `HIGH`) findings remain. Five non-blocking operational/follow-up notes (including uncommitted worktree state prior to Human Acceptance and out-of-scope Stage 3B items) are recorded in Section 6.

---

## 2. Authorization & Scoped Amendment Verification

- **Original Stage 3A Authorization:** Verified read-only at `D:/workspaces/interviewx-datahub/docs/rebaseline/datahub-experimentation/handoffs/GATE_P0_AND_STAGE_3A_HANDOFF_TO_CODEX.md` (SHA-256 `60d006e5...23f46e9` unchanged) and `consolidated/06_FINAL_APPROVAL_CHECKLIST.md` (`eb94def8...255808c1` unchanged) + `consolidated/07_TECH_LEAD_DECISION_BRIEFING.md` (`4bd07e2c...fdfef8c6` unchanged).
- **Human-Approved Scoped DH-3A-04 Amendment (2026-12-20):** Confirmed authorized by the Human Tech Lead and recorded in `STAGE_3A_CODEX_RETURN_HANDOFF.md` and `stage3a-evidence/preservation.json`, adding **only**:
  1. `apps/backend/src/queue/queue.service.ts`
  2. `apps/backend/src/queue/queue.service.spec.ts`
  Purpose: Redis password wiring and focused verification under `DH-3A-04` only (no dependency additions, no schema changes, no scope expansion). Original read-only authorization records in `D:/workspaces/interviewx-datahub` were intentionally left unmodified to preserve their baseline SHA-256 hashes.
- **Worktree & Git State Inspection (`D:/workspaces/interviewx-3a-security`):**
  - `git worktree list`: confirmed 3 isolated worktrees (`interviewx-datahub @ 7af583d`, `DH-001-worktree @ d6264a8`, `interviewx-3a-security @ 7af583d [agent/codex/stage-3a-security-containment]`).
  - Committed diff vs `7af583d`: `0` commits (HEAD is `7af583d`).
  - Staged (`--cached`) diff: empty (`0` files).
  - Unstaged modified tracked files: `20` files (`426 insertions(+), 110 deletions(-)`).
  - Untracked files: `19` files (`4` test files + `STAGE_3A_CODEX_RETURN_HANDOFF.md` + `14` files under `stage3a-evidence/`).

---

## 3. Independent Task-by-Task Audit (`DH-3A-01` – `DH-3A-04`)

### 3.1 `DH-3A-01` — Credential Separation & Revoked Secret Removal (`PASS`)
- **Ngrok literal removal:** Verified via safe in-memory Python comparison against `7af583d` (zero secret values printed):
  - `secret_found_in_base_py: True`, `secret_in_base_ipynb: True`
  - `secret_in_curr_py: False`, `secret_in_curr_ipynb: False`
  - Both `infra/colab/interviewx_gpu_training_worker.py:1215` and `infra/colab/InterviewX_GPU_Training_Worker.ipynb` (Cell 3) now read `os.environ.get("NGROK_AUTHTOKEN", "")` and `os.environ.get("GPU_TRAINING_WORKER_TOKEN", "")`.
  - No legacy ngrok literal exists in `STAGE_3A_CODEX_RETURN_HANDOFF.md` or any file under `stage3a-evidence/` (`LEGACY_NGROK_IN_HANDOFF_OR_EVIDENCE: False`).
- **Dedicated `GPU_TRAINING_WORKER_TOKEN` separation:**
  - `infra/colab/gpu_training_worker.py:41-43,91-98`: Reads `GPU_TRAINING_WORKER_TOKEN` only (no fallback), raises `RuntimeError` if equal to `INTERNAL_SERVICE_KEY`, and `verify_internal_key` returns `401` if token is empty or mismatches (`hmac.compare_digest`). Preserves existing `x-internal-service-key` wire header.
  - `services/ai-service/src/config.py:39` & `training_runner.py:38-43,191,638,803,1201`: `_gpu_worker_token()` fails closed when empty or equal to `internal_service_key` and is used across all 4 outbound worker paths (train submit, status sync, generate, evaluate).
  - `apps/backend/src/auth/jwt-auth.guard.ts:30-39,106-116`: Rejects `GPU_TRAINING_WORKER_TOKEN` at guard check, throws on startup if `INTERNAL_SERVICE_KEY === GPU_TRAINING_WORKER_TOKEN`, removes the legacy fallback secret, and sets internal service principal role to `INTERNAL_SERVICE` (no human RBAC role; `RolesGuard` denies `@Roles(ADMIN)` with `403`).
  - `apps/backend/src/training/training.service.ts:28-31`: Removed hardcoded `INTERNAL_SERVICE_KEY` fallback.
  - `.env.example` & `docker-compose.yml`: Removed hardcoded secret defaults and documented/wired `GPU_TRAINING_WORKER_TOKEN`.

### 3.2 `DH-3A-02` — Authentication Fail-Closed & Header/Log Hygiene (`PASS`)
- **`JwtAuthGuard` (`apps/backend/src/auth/jwt-auth.guard.ts:67-95`):**
  - Rejects empty/non-string `payload.sub` with `401`.
  - Rejects `dev-` principals when `NODE_ENV === 'production'` with `401`; preserves non-production dev-principal bypass.
  - Fails closed (`401`) when `this.prisma` is unavailable, `dbUser === null`, `!dbUser.isActive`, or `findUnique` throws.
  - Derives effective `role`, `email`, `fullName` from the live DB record.
- **Gemini API key header (`services/ai-service/src/services/training_runner.py:474-478,568-569,743,759`):**
  - All 3 Gemini endpoints (fine-tuning submit, operation sync, `generateContent` inference) send `"x-goog-api-key": settings.gemini_api_key` in HTTP headers with zero `?key=` query strings.
- **Sanitized upstream error diagnostics:**
  - `training_runner.py:361-363`: `_extract_http_error_detail` returns `f"HTTP {exc.code}"` only.
  - `llm_service.py:268-290`: Omits `base_url` and upstream `exc` / `exc.message` from error logs and raised exceptions.
  - `llm_extractor.py:102,108` & `rag_grounding_service.py:331`: Log/record `type(exc).__name__` only, preventing upstream response body or candidate-content echo.

### 3.3 `DH-3A-03` — Pre-Flight PII Scrubbing, Delimiter Escaping & Complete PDPA Purge (`PASS`)
- **Pre-flight PII scrubbing:**
  - `llm_extractor.py:126,139`: Sets `scrub_pii=True` for both Gemini and OpenAI extraction paths while preserving `json_mode=True` and the extraction schema (`llm_provider.py:161-162` applies `scrub_pii_before_external_embedding` prior to `_invoke_once`).
  - `llm_service.py:245-246`: Scrubs both `system_prompt` and `user_prompt` before `chat.completions.create`.
  - `rag_grounding_service.py:235-241`: Applies `html.escape` to `job_role`, `rubric_text`, `sources_text`, and `user_prompt` (preventing `</USER_INPUT>` tag breakout) and scrubs both `system_prompt` and `user_prompt`.
  - `training_runner.py:702-703`: Scrubs `prompt` and `system_prompt` before direct cloud model invocation.
- **PDPA consent revocation purge (`apps/backend/src/consent/consent.service.ts:329-349`):**
  - Inside `prisma.$transaction`: updates `parsedProfile` (`rawText: '[PURGED_UNDER_PDPA_CONSENT_REVOCATION]'`, required `structuredData: Prisma.JsonNull`, nullable `originalExtractedData: Prisma.DbNull`, `humanCorrectedData: Prisma.DbNull`), and unconditionally deletes `fieldProvenanceRecord`, `documentSection`, and `documentPage` for each revoked document (no optional-chaining silent skip).
  - Verified against `apps/backend/prisma/schema.prisma:456-458` (`structuredData` is non-nullable `Json`; `originalExtractedData` and `humanCorrectedData` are nullable `Json?`).
  - Failed DB purge aborts transaction and prevents MinIO deletion and completion audit logging (`consent.service.spec.ts:292-301`).
  - Removed `take: 25` cap on `tx.datasetExport.findMany` (tested with 40 historical exports).
  - `AuditLog` and `ConsentHistory` are preserved and appended to (zero deletion calls).

### 3.4 `DH-3A-04` — Containment, Upload/Archive Bounds, Compose Hardening & Scoped Redis Wiring (`PASS`)
- **Colab `/v1/evaluate` path containment (`infra/colab/gpu_training_worker.py:724-729`):** Requires `gpu-worker://` prefix, resolves canonical path (`Path(local_path).resolve()`), and enforces `adapter_path.is_relative_to(OUTPUT_DIR)` (`422`) before `.exists()` or `_load_training_runtime()`. Verified against relative traversal, absolute paths, non-`gpu-worker://` schemes, symlink/junction escapes, and in-bounds missing checkpoints.
- **Multer 25 MiB streaming upload bounds (`apps/backend/src/documents/documents.controller.ts:19,171,204`):** Both `FileInterceptor('file', { limits: { fileSize: 25 * 1024 * 1024 } })` and `FilesInterceptor('files', 20, { limits: { fileSize: 25 * 1024 * 1024 } })` enforce per-file limits; type-only `import type { Response } from 'express'` avoids runtime Express import; `upload-limits.spec.ts` streams 26 MiB multipart payloads and proves `PayloadTooLargeException` before controller execution or full buffering.
- **EICAR disclosure (`apps/backend/src/documents/file-validator.util.ts:14-15`):** Explicitly documents that EICAR is a test-signature check, not a full antivirus scan, and `CLEAN` does not certify malware absence.
- **XML & ZIP bounds (`services/ai-service/src/services/authentic_extractor.py:18,28-31,292-295,324-341`):**
  - XML uses existing `lxml.etree.XMLParser(resolve_entities=False, load_dtd=False, no_network=True)` and rejects any `docinfo.doctype` across UTF-8/16/32 while preserving valid XML extraction.
  - ZIP enforces `MAX_ZIP_MEMBERS = 10_000`, `MAX_ZIP_MEMBER_BYTES = 128 MiB`, `MAX_ZIP_DECOMPRESSED_BYTES = 256 MiB` on both archive directory metadata (including non-target entries) and bounded actual stream reads before CSV parsing.
  - Verified read-only compatibility with O*NET `db_31_0_csv.zip`: `47` members, `178,336,027` total decompressed bytes (`~170.1 MiB <= 256 MiB`), `52,928,020` max member bytes (`~50.5 MiB <= 128 MiB`).
- **Docker Compose hardening (`docker-compose.yml`):**
  - Requires `REDIS_PASSWORD`, `JWT_SECRET`, `PII_VAULT_MASTER_KEY`, and `INTERNAL_SERVICE_KEY` via `:?` (rejecting unset or empty values).
  - Binds MLflow to `127.0.0.1:5001:5000`.
  - Replaces masked SeaweedFS `|| exit 0` healthcheck with `wget -qO- http://localhost:9333/cluster/status >/dev/null || exit 1`.
  - Wires Redis server `--requirepass "$$REDIS_PASSWORD"`, password-aware healthcheck `REDISCLI_AUTH="$$REDIS_PASSWORD" redis-cli ping | grep -qx PONG`, and backend `REDIS_PASSWORD` env delivery.

---

## 4. Deep-Dive Audit of High-Priority Review Areas (Amended DH-3A-04 Redis Scope)

| Focus Area | Independent Verification Finding | Status |
|---|---|---|
| **Redis password configuration** | `QueueService.initRedisAndQueues()` (`queue.service.ts:65-68`) reads `REDIS_PASSWORD` via `ConfigService`, rejects `undefined`, `''`, whitespace-only (`'   '`), `null`, and non-strings before constructing/connecting `ioredis` (outside `NODE_ENV === 'test'`), and supplies zero hardcoded/fallback passwords. Passes the exact configured string to `new Redis({ password })` and `workerConnection = { host, port, password, maxRetriesPerRequest: null }`. | **PASS** |
| **Redis client & server compatibility** | Compose renders identical `REDIS_PASSWORD` for `redis` (`--requirepass "$$REDIS_PASSWORD"` and `REDISCLI_AUTH="$$REDIS_PASSWORD"`) and `backend`. Independently tested against a live disposable `redis:7-alpine` (`sha256:7f7d30b7...`) container: unauthenticated `redis-cli ping` returned `NOAUTH`; Compose-equivalent healthcheck returned `HC_OK`; unauthenticated & wrong-password `ioredis` clients were rejected; valid credential authenticated main client, all 4 BullMQ `Queue` clients, all 4 `Worker` command clients, and all 4 `Worker` `blockingConnection` clients (`status === 'ready'`), completing a real `document-processing` job end-to-end. | **PASS** |
| **Queue regression safety** | Lazy connect + explicit authenticated `PING` prevents TCP-only `connect` from falsely reporting readiness or spawning workers on auth failure. Reconnect `ready` handler re-verifies `PING` before marking `isConnected = true` (only if `queues` exist); `error`/`close` clear `isConnected`; rejected startup client is cleanly disconnected (`disconnect()`) and `onModuleDestroy()` guards `status === 'end'` to avoid `QUIT` on closed clients. Existing queue names (`document-processing`, `synthetic-generation`, `dataset-export`, `consent-storage-cleanup`), public APIs, retry/backoff, concurrencies, `parseRedisHitRate`, offline zeroed metrics, and `processConsentStorageCleanup` remain intact (`200/200` backend tests pass). | **PASS** |
| **Credential leakage prevention** | `error` event and startup `catch` emit static sanitized diagnostics without upstream error messages (`queue.service.ts:96-99,119-122`); worker `failed`, shutdown `closeConnections`, and `getQueueMetrics` catch handlers apply `redactRedisCredential()` (`split(password).join('[REDACTED]')`). Smoke test verified `PASSWORD_LEAK_DETECTED: False` across all runtime logs and test output; zero credentials stored in source or evidence. | **PASS** |
| **Amended file boundary compliance** | Verified `git status --short --untracked-files=all` and `git diff --name-only 7af583d`: `20` modified tracked files + `4` new test files match the original allowlist + the 2-file DH-3A-04 amendment (`queue.service.ts`, `queue.service.spec.ts`) exactly. Zero unauthorized files touched. | **PASS** |
| **Actual runtime verification evidence** | Independently executed all backend static/unit suites, AI offline pytest, Colab/Compose pytest, and a separate disposable Redis 7 auth/BullMQ smoke run (Section 5). | **PASS** |
| **Preservation of protected files & datasets** | Verified SHA-256 parity for all 3 authorization docs and all 25 Track A raw files, `0` diff across all 35 baseline reports and all protected tracked paths (`apps/frontend`, `apps/backend/prisma`, `data/authentic`, `.github/workflows/ci.yml`, manifests, `docs-interviex`), clean `DH-001-worktree @ d6264a8`, and unmodified `interviewx-datahub @ 7af583d`. | **PASS** |

---

## 5. Independent Test & Verification Execution Log (Antigravity)

All commands were executed independently by Antigravity in `D:/workspaces/interviewx-3a-security` without modifying implementation code, without starting any preserved service/volume, and without pulling images or making paid/live external API calls.

| Verification Command / Check | Exact Result | Exit |
|---|---|---|
| `apps/backend`: `$env:NODE_ENV='test'; bun.cmd run typecheck` | `tsc --noEmit` — clean, 0 errors | `0` |
| `apps/backend`: `bun.cmd run lint` | `eslint` — 0 errors, 9 pre-existing unused-var warnings | `0` |
| `apps/backend`: `bun.cmd test src/queue/queue.service.spec.ts` | `10 pass, 0 fail, 41 expect() calls` (868 ms) | `0` |
| `apps/backend`: `bun.cmd test src/` | `200 pass, 0 fail, 778 expect() calls` across 33 files (4.45 s) | `0` |
| Independent disposable `redis:7-alpine` (`--pull never`, `--rm`, `127.0.0.1::6379`, `--tmpfs /data:rw,noexec,nosuid,size=64m`, `--save "" --appendonly no`) + `bun.cmd test src/queue/queue.service.spec.ts` (`STAGE3A_REDIS_SMOKE_PORT`/`PASSWORD`) | `COMPOSE_HEALTHCHECK_EQUIV: HC_OK`; `UNAUTH_REDIS_CLI_PING_CONTAINS_NOAUTH: True`; `PASSWORD_LEAK_DETECTED: False`; `11 pass, 0 fail, 79 expect() calls` (1.37 s; smoke 671 ms); `AFTER_SMOKE_REMAINING: ''`; `AFTER_RUNNING_CONTAINERS: ''` | `0` |
| `services/ai-service`: `python -m pytest -p stage3a_offline tests/test_stage3a_security.py ... tests/test_authentic_pipeline_m3.py -k 'not real_anthropic and not license_dual_flags'` (`STAGE3A_AUTHENTIC_RAW_ROOT=D:\workspaces\interviewx-datahub\data\authentic\raw`) | `68 passed, 2 deselected` in 5.98 s (Track B raw-data tests deselected as documented) | `0` |
| Repo root: `python -m pytest -p stage3a_offline infra/colab/test_stage3a_security.py -v` (with scratch `--basetemp` due to host Windows Temp ACL on prior pytest dir) | `12 passed` in 1.65 s (includes `docker compose --env-file .env.example config --format json` validation) | `0` |
| Preservation & hygiene script (read-only) | `AUTH_RECORDS_MATCH: True (3 files)`; `RAW_CORPUS_HASHES_MATCH: True (25 files)`; `ONET_MEMBERS: 47 TOTAL_BYTES: 178336027 MAX_MEMBER_BYTES: 52928020`; `PROTECTED_PATHS_DIFF_EMPTY: True`; `BASELINE_REBASELINE_DOCS_COUNT: 35 DIFF_EMPTY: True`; `DH001_HEAD: d6264a84bcde708da32d8c921deee85efce72fff CLEAN: True`; `LEGACY_NGROK_IN_HANDOFF_OR_EVIDENCE: False` | `0` |

---

## 6. Non-Blocking Observations, Limitations & Rollback Safety

None of the items below block `READY_FOR_HUMAN_ACCEPTANCE` for Stage 3A; they are documented transparently for Human Acceptance and Stage 3B planning:

1. **Uncommitted working-tree state (Expected pre-acceptance):** Changes in `D:/workspaces/interviewx-3a-security` are currently unstaged/untracked on `agent/codex/stage-3a-security-containment @ 7af583d` due to sandboxed Git-metadata write restrictions recorded in Codex's handoff. Staging/committing should be performed only after Human Acceptance in an authorized Git session (never pushing/merging unapproved).
2. **Existing out-of-scope Colab CPU tests (`Stage 3B`):** `infra/colab/test_gpu_generation.py:90` and `infra/colab/test_gpu_training_worker.py:226,238,301` still reference the removed `worker.INTERNAL_SERVICE_KEY` attribute; synchronizing those broader Colab CPU tests and notebook worker SHA-256 is explicitly scoped to **Stage 3B**.
3. **Out-of-scope backend outbound internal-key fallbacks (`Stage 3B` cleanup):** Backend services outside the Stage 3A file allowlist (`authentic-*.service.ts`, `documents.service.ts`, `synthetic.service.ts`) still retain legacy `ConfigService.get('INTERNAL_SERVICE_KEY', 'interviewx_internal_service_secret_key_2026')` fallbacks on outbound AI Service calls. Because `docker-compose.yml` now requires `INTERNAL_SERVICE_KEY` (`:?`) and `JwtAuthGuard` rejects that fallback, inbound auth is fail-closed; remove those outbound fallbacks in Stage 3B.
4. **Live preservation parity & SeaweedFS runtime caveat:** Preserved PostgreSQL/SeaweedFS/Redis containers were intentionally NOT started during Stage 3A verification; post-change live row/object/queue parity against the `DH-P0-02` inventory and live SeaweedFS container healthcheck behavior remain separate operational checks (Gate P-8 / live verification).
5. **Minor defensive notes for future hardening:** `QueueService`'s `ready` listener calls `this.redisClient.ping()` inside `try/catch` (safe even if `this.redisClient` becomes `null`, though capturing a local reference is cleaner); `parsedProfile.provenance` and `AnnotationReview.corrections` were outside the DH-3A-03 required fields list and may be reviewed in future PDPA reviews; rollback **must never** restore the revoked ngrok literal, shared worker/internal keys, or insecure secret fallbacks.

---

## 7. Next Required Gate

**STOP.** Implementation is not modified, no commit/merge/push was executed, and `Gate P-3B` has **not** begun.  
Stage 3A (`DH-3A-01` – `DH-3A-04` including the scoped DH-3A-04 Redis queue amendment) is **`READY_FOR_HUMAN_ACCEPTANCE`** and awaits explicit **Human Tech Lead Acceptance**.

---

## 8. Historical Evidence — Previous `BLOCKED_BY_MISSING_EVIDENCE` Cross-Review (2026-12-20)

> Preserved verbatim as audit trail from the initial blocked cross-review recorded in `D:/workspaces/interviewx-datahub/docs/rebaseline/datahub-experimentation/handoffs/STAGE_3A_ANTIGRAVITY_CROSS_REVIEW.md` (2026-12-20T14:09:04) and `reviews/STAGE_3A_ANTIGRAVITY_INDEPENDENT_REVIEW.md` (2026-12-20T14:06:26), prior to creation of `D:/workspaces/interviewx-3a-security`. All findings below (`CR-3A-01`–`CR-3A-06` and `REV-3A-01`–`REV-3A-05`) are now **RESOLVED** by the verified implementation in Sections 1–5 above.

### 8.1 Prior Blocked Summary
- **Prior Date:** `2026-12-20` (prior to `14:14:20` worktree creation)
- **Prior Verdict:** **`BLOCKED_BY_MISSING_EVIDENCE`**
- **Prior Observed State:** Checked out at `D:/workspaces/interviewx-datahub` on `refactor/datahub-experimentation-rebaseline` @ `7af583d6c1bec046cc5120a09eb8e0757cd79537`; `Test-Path D:/workspaces/interviewx-3a-security` was `False`; `git branch --list '*3a*'` was empty; `STAGE_3A_CODEX_RETURN_HANDOFF.md` was absent; all 15 target security/config files matched baseline `7af583d` byte-for-byte; legacy `NGROK_AUTHTOKEN` literal assignment remained present; runtime tests were `NOT RUN`.

### 8.2 Prior Blocking Findings & Resolution Traceability

| Prior Finding IDs | Prior Severity | Prior Observed Issue (at 2026-12-20T14:06–14:09) | Current Resolution (2026-12-20 Resumed Review) |
|---|---|---|---|
| `CR-3A-01` / `REV-3A-01` | CRITICAL / HIGH (Blocking) | Isolated Stage 3A worktree (`D:/workspaces/interviewx-3a-security`), branch (`agent/codex/stage-3a-security-containment`), and `STAGE_3A_CODEX_RETURN_HANDOFF.md` were absent. | **RESOLVED** — Isolated worktree created from `7af583d`; complete return handoff and `stage3a-evidence/` delivered and independently audited. |
| `CR-3A-02` / `REV-3A-02` | CRITICAL / HIGH (Blocking) | Legacy `NGROK_AUTHTOKEN` literal at `infra/colab/interviewx_gpu_training_worker.py:1215` and shared internal credential path remained at baseline. | **RESOLVED** — Legacy literal removed from both `.py` and `.ipynb`; dedicated `GPU_TRAINING_WORKER_TOKEN` wired and verified (`DH-3A-01`). |
| `CR-3A-03` / `REV-3A-03` | HIGH (Blocking) | `JwtAuthGuard` fail-open DB path, production `dev-` bypass, unconditional internal `ADMIN`, and Gemini `?key=` query string remained at baseline. | **RESOLVED** — Fail-closed `JwtAuthGuard`, `INTERNAL_SERVICE` principal isolation, Gemini `x-goog-api-key` headers, and sanitized errors verified (`DH-3A-02`). |
| `CR-3A-04` / `REV-3A-04` | HIGH (Blocking) | `scrub_pii=False`, unescaped RAG `</USER_INPUT>`, rawText-only consent purge, and `take: 25` export cap remained at baseline. | **RESOLVED** — Pre-flight PII scrubbing enabled across LLM/RAG/inference paths, `html.escape` applied, full transactional PDPA purge + uncapped export inspection verified (`DH-3A-03`). |
| `CR-3A-05` / `REV-3A-05` | HIGH (Blocking) | `/v1/evaluate` lacked canonical path containment; Multer lacked 25 MiB limits; XML/ZIP bounds, Compose secret/healthcheck hardening, and Redis password wiring were absent. | **RESOLVED** — Canonical containment, 25 MiB streaming Multer limits, `lxml` DTD/entity blocking, bounded ZIP decompression, Compose hardening, and Human-amended `QueueService` Redis password wiring independently verified (`DH-3A-04`). |
| `CR-3A-06` | HIGH (Blocking) | No delivered implementation or test evidence available for independent re-execution. | **RESOLVED** — All offline suites and real disposable Redis 7 auth/BullMQ smoke tests independently re-executed and passed. |
