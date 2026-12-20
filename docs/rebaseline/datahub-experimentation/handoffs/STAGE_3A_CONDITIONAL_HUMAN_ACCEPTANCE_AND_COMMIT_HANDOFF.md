# InterviewX DataHub — Stage 3A Conditional Human Acceptance & Scoped Git Commit Handoff

> **Human Decision:** **`CONDITIONAL HUMAN ACCEPTANCE`**  
> **Decision Authority:** Tech Lead  
> **Decision Date:** 2026-12-20  
> **Independent Cross-Review Verdict:** **`READY_FOR_HUMAN_ACCEPTANCE`** (`STAGE_3A_ANTIGRAVITY_CROSS_REVIEW.md`, preserving prior `BLOCKED_BY_MISSING_EVIDENCE` history)  
> **Implementation Owner (Commit Owner):** Codex  
> **Documentation / Verification Recorder:** Antigravity *(zero implementation files modified; zero Git staging/commit executed by Antigravity)*  
> **Authorized Scope:** Recording Conditional Human Acceptance + Scoped Git Staging & Local Commit on `agent/codex/stage-3a-security-containment` (base `7af583d`) ONLY.  
> **Strict Gate Boundary:** **`Gate P-3B`–`P-8` = NOT AUTHORIZED** | **`Gate P-6` = DEFERRED** | **`Gate C-1`–`C-4` = NOT AUTHORIZED** | **Merge & Push = NOT AUTHORIZED**.

---

## 1. Acceptance Preconditions Verification (All Satisfied)

All five mandatory preconditions were independently verified before recording Conditional Human Acceptance:

| # | Precondition | Verification Result | Evidence |
|---|---|---|---|
| 1 | Latest independent cross-review verdict is `READY_FOR_HUMAN_ACCEPTANCE` | **VERIFIED** | `docs/rebaseline/datahub-experimentation/handoffs/STAGE_3A_ANTIGRAVITY_CROSS_REVIEW.md` (verdict: `READY_FOR_HUMAN_ACCEPTANCE`; historical `BLOCKED_BY_MISSING_EVIDENCE` preserved in Section 8) |
| 2 | All mandatory Stage 3A implementation acceptance criteria (`DH-3A-01`–`DH-3A-04`) are satisfied | **VERIFIED** | Independent code audit + independent test execution: Backend typecheck `0`, lint `0`, focused queue `10/10`, full backend `200/200`, isolated Redis 7 smoke `11/11`, AI offline pytest `68 passed / 2 deselected`, Colab & Compose pytest `12/12` |
| 3 | No unresolved critical or high-severity security findings remain | **VERIFIED** | `0` unresolved `CRITICAL` / `HIGH` findings across `DH-3A-01`–`DH-3A-04` and all prior `CR-3A-01`–`CR-3A-06` / `REV-3A-01`–`REV-3A-05` findings resolved |
| 4 | Redis password wiring amendment is implemented and independently reviewed | **VERIFIED** | `apps/backend/src/queue/queue.service.ts` and `apps/backend/src/queue/queue.service.spec.ts` audited and verified against both unit tests and a live disposable `redis:7-alpine` container (`COMPOSE_HEALTHCHECK_EQUIV: HC_OK`, `UNAUTH_REDIS_CLI_PING_CONTAINS_NOAUTH: True`, `PASSWORD_LEAK_DETECTED: False`) |
| 5 | No unauthorized implementation changes exist | **VERIFIED** | Exact diff against `7af583d`: `20` modified tracked files + `4` added test files, all strictly within the original Stage 3A allowlist plus the 2-file Human-approved DH-3A-04 amendment; `0` prohibited paths modified |

---

## 2. Approved Stage 3A Implementation Scope

- **`DH-3A-01` — Credential Separation & Revoked Secret Removal:** Removed legacy revoked `NGROK_AUTHTOKEN` literal from both `infra/colab/interviewx_gpu_training_worker.py` and `infra/colab/InterviewX_GPU_Training_Worker.ipynb`; split dedicated `GPU_TRAINING_WORKER_TOKEN` from `INTERNAL_SERVICE_KEY` across Colab worker, AI Service (`config.py`, `training_runner.py`), Backend (`jwt-auth.guard.ts`, `training.service.ts`), `.env.example`, and `docker-compose.yml`.
- **`DH-3A-02` — Authentication Fail-Closed & Header/Log Hygiene:** Hardened `JwtAuthGuard` to fail closed (`401`) on `dbUser === null`, DB errors, unavailable Prisma, and production `dev-` principals; assigned `INTERNAL_SERVICE` (no human RBAC / no unconditional `ADMIN`) to internal service keys; moved `GEMINI_API_KEY` from `?key=` query parameters to `x-goog-api-key` headers; sanitized upstream HTTP/LLM/RAG error diagnostics.
- **`DH-3A-03` — Pre-Flight PII Protection & Complete PDPA Purge:** Enabled `scrub_pii=True` in `llm_extractor.py` (retaining JSON contract), scrubbed prompts in `llm_service.py`, `rag_grounding_service.py` (plus `html.escape` against `</USER_INPUT>` breakout), and `training_runner.py` cloud inference; expanded transactional `ConsentService.revokeConsent` purge (`parsedProfile.{rawText,structuredData,originalExtractedData,humanCorrectedData}`, `fieldProvenanceRecord`, `documentSection`, `documentPage`), removed `take: 25` export cap, and preserved `AuditLog` & `ConsentHistory`.
- **`DH-3A-04` — Containment, Upload/Archive Bounds, Compose Hardening & Scoped Redis Amendment:** Enforced canonical `gpu-worker://` + `is_relative_to(OUTPUT_DIR)` containment on `/v1/evaluate`; enforced 25 MiB streaming Multer upload limits on `DocumentsController`; documented EICAR non-AV boundary in `file-validator.util.ts`; hardened XML (`lxml` with `resolve_entities=False, load_dtd=False, no_network=True`, rejecting DTDs) and bounded ZIP extraction (`10,000` members, `128 MiB` per member, `256 MiB` total, verified compatible with O*NET `db_31_0_csv.zip`); hardened `docker-compose.yml` required secrets (`:?`), MLflow `127.0.0.1` bind, SeaweedFS master API healthcheck, and Redis `--requirepass` / `REDISCLI_AUTH`; wired `REDIS_PASSWORD` end-to-end in `apps/backend/src/queue/queue.service.ts` and `apps/backend/src/queue/queue.service.spec.ts` under the Human-approved scoped amendment.

---

## 3. Deferred Legacy Items (Verified Technical Debt — Do Not Modify Under Stage 3A)

All listed deferred items were independently checked prior to accepting deferral to confirm they introduce **no active authentication bypass**, **no credential exposure**, and **no mandatory runtime regression** under Stage 3A:

| Deferred Item | Independent Risk Check (Auth Bypass / Credential Exposure / Mandatory Runtime Regression) | Disposition |
|---|---|---|
| `infra/colab/test_gpu_generation.py` (legacy `worker.INTERNAL_SERVICE_KEY` reference at L90) | Test-only file; not executed by runtime services and not in `.github/workflows/ci.yml`. `gpu_training_worker.py` itself has zero `INTERNAL_SERVICE_KEY` fallback and strictly enforces `GPU_TRAINING_WORKER_TOKEN`. **Bypass: NO. Exposure: NO. Runtime regression: NO.** | **DEFERRED TO STAGE 3B** (Colab CPU test & SHA sync) |
| `infra/colab/test_gpu_training_worker.py` (legacy `worker.INTERNAL_SERVICE_KEY` references at L226, L238, L301) | Test-only file; not executed by runtime services and not in `.github/workflows/ci.yml`. Worker enforces dedicated `GPU_TRAINING_WORKER_TOKEN`. **Bypass: NO. Exposure: NO. Runtime regression: NO.** | **DEFERRED TO STAGE 3B** (Colab CPU test & SHA sync) |
| `apps/backend/src/authentic/authentic-*.service.ts` (`diversity`, `language-quality`, `semantic-quality`, `similarity`, `sync-worker`) outbound `INTERNAL_SERVICE_KEY` fallbacks | Outbound Backend → AI Service client headers only (not inbound auth guards). Inbound `JwtAuthGuard` rejects the legacy placeholder with `401`, and `docker-compose.yml` requires non-empty `INTERNAL_SERVICE_KEY` (`:?`) for both `backend` and `ai-service`, overriding the fallback in Compose deployments. Placeholder is a pre-existing baseline literal, not a real secret. **Bypass: NO. Exposure: NO. Runtime regression: NO.** | **DEFERRED TO STAGE 3B** (remove outbound fallbacks & standalone AI default) |
| `apps/backend/src/documents/documents.service.ts` (L264, L544) outbound `INTERNAL_SERVICE_KEY` fallbacks | Same outbound Backend → AI Service client pattern; overridden by mandatory Compose `INTERNAL_SERVICE_KEY` (`:?`); inbound `JwtAuthGuard` fails closed. **Bypass: NO. Exposure: NO. Runtime regression: NO.** | **DEFERRED TO STAGE 3B** |
| `apps/backend/src/synthetic/synthetic.service.ts` (L49, L157, L574) outbound `INTERNAL_SERVICE_KEY` fallbacks | Same outbound Backend → AI Service client pattern; overridden by mandatory Compose `INTERNAL_SERVICE_KEY` (`:?`); inbound `JwtAuthGuard` fails closed. **Bypass: NO. Exposure: NO. Runtime regression: NO.** | **DEFERRED TO STAGE 3B** |

> **Related Stage 3B Tracking Note:** When cleaning up the deferred outbound fallbacks above in Stage 3B, also remove the standalone (non-Compose) baseline default `internal_service_key` string in `services/ai-service/src/config.py:30` and ensure AI Service routers fail closed when `settings.internal_service_key` is empty (updating offline AI tests accordingly). In Docker Compose, `INTERNAL_SERVICE_KEY:?Set INTERNAL_SERVICE_KEY` already overrides that default.

**Strict Rule:** None of the deferred files above may be modified under the current Stage 3A authorization.

---

## 4. Accepted Limitations & Rollback Safety

- **PII Scrubber Scope:** Pre-flight PII redaction uses the established deterministic regex scrubber (emails, phone numbers, Thai national IDs, recognized secret tokens) and is not a general NER/address redactor.
- **Internal Service Principal RBAC Change:** Machine principals authenticating via `x-internal-service-key` receive role `INTERNAL_SERVICE` and are denied by `RolesGuard` on human/admin routes.
- **EICAR Scope:** `file-validator.util.ts` performs test-signature detection only, not a full antivirus scan.
- **ZIP Bounds:** Archives exceeding `10,000` members, `128 MiB` per member, or `256 MiB` total decompressed bytes are intentionally rejected.
- **Track B Raw Data Tests:** Two AI Service tests requiring absent Track B raw corpora remain deselected (`68 passed, 2 deselected`); Track B test policy is Stage 3B.
- **Rollback Constraint:** No Git history rewrite is authorized. Any future rollback or revert **must never** restore the revoked `NGROK_AUTHTOKEN` literal, a shared worker/internal credential, fail-open JWT authentication, or insecure Compose secret defaults.

---

## 5. Outstanding Runtime Verification (Explicitly `NOT RUN` — Required Before Final Integration)

Conditional Human Acceptance **does NOT certify** any of the following runtime behaviors. All items below remain **`NOT RUN`** and **MUST NOT** be represented as `PASS`:

| Verification Item | Current Status | Required Gate / Timing |
|---|---|---|
| Live post-change PostgreSQL database parity (vs. `DH-P0-02` baseline counts, 14 migrations, 69 tables) | **`NOT RUN`** | Required before final integration acceptance (`Gate P-8`) and before any DB-affecting subsequent Work Package |
| Live SeaweedFS S3 / object-storage parity (vs. `DH-P0-02`: 7 buckets, `dataset-exports` = 20 objects / 1,110,451 bytes) | **`NOT RUN`** | Required before final integration acceptance (`Gate P-8`) and before any storage-affecting subsequent Work Package |
| Live preserved Redis parity (vs. `DH-P0-02`: `DBSIZE = 4` BullMQ `:meta` keys; disposable smoke container did NOT touch preserved Redis) | **`NOT RUN`** | Required before final integration acceptance (`Gate P-8`) and before any queue-affecting subsequent Work Package |
| Live SeaweedFS container healthcheck (`wget -qO- http://localhost:9333/cluster/status >/dev/null || exit 1` inside running container) | **`NOT RUN`** | Required before final integration acceptance (`Gate P-8`) and before operational Compose rollout |
| Live end-to-end PostgreSQL PDPA revocation transaction & S3 object deletion / live GPU / live paid LLM API checks | **`NOT RUN`** | Live DB/S3 verification before `Gate P-8`; GPU (`Gate C-1`) & paid API (`Gate C-2`) remain `NOT AUTHORIZED` |

---

## 6. Scoped Git Commit Authorization & Handoff to Codex

The Tech Lead authorizes **Codex** (as exclusive Stage 3A implementation owner) to perform **explicit, scoped Git staging and a local commit** in the isolated Stage 3A worktree only.

- **Authorized Worktree:** `D:/workspaces/interviewx-3a-security`
- **Authorized Branch:** `agent/codex/stage-3a-security-containment`
- **Approved Base Commit (Verified Current HEAD):** `7af583d6c1bec046cc5120a09eb8e0757cd79537` (`7af583d`)
- **Commit Owner:** **Codex** *(Antigravity has NOT modified implementation files and has NOT staged or committed)*

### 6.1 Pre-Commit Verification Completed by Antigravity (2026-12-20)
- `MODIFIED_COUNT = 20`, `STAGED_COUNT = 0`, `UNTRACKED_COUNT = 20` (plus this acceptance/commit handoff file = `21` untracked files total).
- Scoped secret scan across all `40` reviewed modified/untracked files: `ENV_FILES_IN_INVENTORY: []`, `SECRET_SCAN_HITS: []` (zero legacy ngrok literals, zero OpenAI/Gemini/Anthropic/AWS/GitHub/ngrok tokens, zero private keys).
- Protected paths & preservation verified unchanged: `apps/frontend`, `apps/backend/prisma`, `data/authentic`, `.github/workflows/ci.yml`, dependency manifests, `docs-interviex`, all 35 baseline reports, `D:/workspaces/interviewx-datahub @ 7af583d`, and `D:/workspaces/DH-001-worktree @ d6264a8`.

### 6.2 Mandatory Explicit File Staging List (DO NOT USE `git add -A` OR `git add .`)

Codex must re-verify `git status --short --untracked-files=all`, re-run a scoped secret check, and stage **ONLY** the explicit paths below:

**A. Modified Tracked Files (20 files — including the 2 approved Redis queue files):**
1. `.env.example`
2. `apps/backend/src/auth/guards.spec.ts`
3. `apps/backend/src/auth/jwt-auth.guard.ts`
4. `apps/backend/src/consent/consent.service.spec.ts`
5. `apps/backend/src/consent/consent.service.ts`
6. `apps/backend/src/documents/documents.controller.ts`
7. `apps/backend/src/documents/file-validator.util.ts`
8. `apps/backend/src/queue/queue.service.spec.ts` *(Human-approved DH-3A-04 amendment)*
9. `apps/backend/src/queue/queue.service.ts` *(Human-approved DH-3A-04 amendment)*
10. `apps/backend/src/training/training.service.ts`
11. `docker-compose.yml`
12. `infra/colab/InterviewX_GPU_Training_Worker.ipynb`
13. `infra/colab/gpu_training_worker.py`
14. `infra/colab/interviewx_gpu_training_worker.py`
15. `services/ai-service/src/config.py`
16. `services/ai-service/src/services/authentic_extractor.py`
17. `services/ai-service/src/services/llm_extractor.py`
18. `services/ai-service/src/services/llm_service.py`
19. `services/ai-service/src/services/rag_grounding_service.py`
20. `services/ai-service/src/services/training_runner.py`

**B. Added Stage 3A Test Files (4 files):**
21. `apps/backend/src/documents/upload-limits.spec.ts`
22. `infra/colab/test_stage3a_security.py`
23. `services/ai-service/tests/stage3a_offline.py`
24. `services/ai-service/tests/test_stage3a_security.py`

**C. Stage 3A Handoff, Cross-Review, Acceptance & Verification Evidence Files (17 files):**
25. `docs/rebaseline/datahub-experimentation/handoffs/STAGE_3A_CODEX_RETURN_HANDOFF.md`
26. `docs/rebaseline/datahub-experimentation/handoffs/STAGE_3A_ANTIGRAVITY_CROSS_REVIEW.md`
27. `docs/rebaseline/datahub-experimentation/handoffs/STAGE_3A_CONDITIONAL_HUMAN_ACCEPTANCE_AND_COMMIT_HANDOFF.md`
28. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/ai-tests.txt`
29. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/backend-lint.txt`
30. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/backend-static-results.json`
31. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/backend-test-results.json`
32. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/backend-tests.txt`
33. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/backend-typecheck.txt`
34. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/changed-files.txt`
35. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/colab-tests.txt`
36. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/diff-stat.txt`
37. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/preservation.json`
38. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/queue-tests.txt`
39. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/redis-smoke-results.json`
40. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/redis-smoke.txt`
41. `docs/rebaseline/datahub-experimentation/handoffs/stage3a-evidence/run-redis-smoke.py`

**Explicit Exclusions (MUST NEVER BE STAGED OR COMMITTED):**
- Any `.env`, `.env.local`, `.env.production`, or credential files
- `node_modules/`, `apps/backend/node_modules/`, `apps/backend/dist/`, `.pytest_cache/`, `services/ai-service/.pytest_cache/`
- Any generated model artifacts, datasets, or unrelated developer files
- Any edits to `D:/workspaces/interviewx-datahub` or `D:/workspaces/DH-001-worktree`

### 6.3 Required Post-Commit Stop Criteria for Codex
After staging the explicit file list, verifying `git diff --cached --stat` and `git diff --cached --name-only` match the 41 files above (with zero secrets), and creating the local commit on `agent/codex/stage-3a-security-containment`:
1. Report the resulting commit SHA, `git show --stat --oneline HEAD`, and clean `git status --short`.
2. **STOP immediately.** Do **NOT** push, do **NOT** merge, and do **NOT** begin Stage 3B.

---

## 7. Final Integration Prerequisites & Remaining Approval Boundaries

### 7.1 Prerequisites Before Any Integration Merge (`refactor/datahub-experimentation-rebaseline`) or `Gate P-8`
1. Scoped local Stage 3A commit completed by Codex on `agent/codex/stage-3a-security-containment` and verified clean.
2. Execution and independent verification of all `NOT RUN` live runtime checks in Section 5 (live post-change PostgreSQL parity, SeaweedFS S3 parity, preserved Redis parity, and live SeaweedFS container healthcheck).
3. Explicit separate Human Tech Lead authorization for merge/push and for any subsequent Work Package.

### 7.2 Current Authorization Matrix

| Action / Gate | Current Status |
|---|---|
| Recording Conditional Human Acceptance (`Stage 3A`) | **AUTHORIZED (RECORDED)** |
| Preparing Git Commit Handoff for Codex | **AUTHORIZED (RECORDED)** |
| Scoped Git Staging & Local Commit by Codex on `agent/codex/stage-3a-security-containment` | **AUTHORIZED (PENDING CODEX EXECUTION)** |
| Integration Merge (`refactor/datahub-experimentation-rebaseline` / `main` / `develop`) | **NOT AUTHORIZED** |
| `git push` to any remote | **NOT AUTHORIZED** |
| Database schema / migration changes (`apps/backend/prisma/**`) | **NOT AUTHORIZED** |
| Destructive data / artifact operations | **NOT AUTHORIZED** |
| `Gate P-3B`, `Gate P-3C`, `Gate P-4`, `Gate P-5`, `Gate P-7`, `Gate P-8` | **NOT AUTHORIZED** |
| `Gate P-6` (Optional Simplification) | **DEFERRED** |
| `Gate C-1` (GPU), `Gate C-2` (Paid APIs), `Gate C-3` (External Publish), `Gate C-4` (`AGENTS.md`) | **NOT AUTHORIZED** |

---

## 8. Preserved Historical Evidence References

All prior authorization, blocked-review, recovery, and resumed-review records remain intact and unmodified:
- Outbound Stage 3A Authorization: `D:/workspaces/interviewx-datahub/docs/rebaseline/datahub-experimentation/handoffs/GATE_P0_AND_STAGE_3A_HANDOFF_TO_CODEX.md`
- Approval Checklist & Tech Lead Briefing: `D:/workspaces/interviewx-datahub/docs/rebaseline/datahub-experimentation/consolidated/06_FINAL_APPROVAL_CHECKLIST.md` & `07_TECH_LEAD_DECISION_BRIEFING.md`
- Initial Blocked Reviews (`BLOCKED_BY_MISSING_EVIDENCE`): `D:/workspaces/interviewx-datahub/docs/rebaseline/datahub-experimentation/handoffs/STAGE_3A_ANTIGRAVITY_CROSS_REVIEW.md` & `reviews/STAGE_3A_ANTIGRAVITY_INDEPENDENT_REVIEW.md`
- Codex Return Handoff: `D:/workspaces/interviewx-3a-security/docs/rebaseline/datahub-experimentation/handoffs/STAGE_3A_CODEX_RETURN_HANDOFF.md`
- Resumed Cross-Review (`READY_FOR_HUMAN_ACCEPTANCE` + preserved `BLOCKED_BY_MISSING_EVIDENCE` history): `D:/workspaces/interviewx-3a-security/docs/rebaseline/datahub-experimentation/handoffs/STAGE_3A_ANTIGRAVITY_CROSS_REVIEW.md`
