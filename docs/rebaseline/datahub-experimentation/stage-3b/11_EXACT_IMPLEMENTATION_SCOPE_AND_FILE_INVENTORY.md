# 11 — Exact Implementation Scope Matrix & File Inventory

> **สถานะ:** `HUMAN POLICY DECISIONS RESOLVED (HD-3B-01..HD-3B-06 OPTION A) — DOC CHECKPOINT AWAITING EXECUTION — IMPLEMENTATION EXECUTION NOT YET AUTHORIZED`  
> **Decision Record (`HD-3B-01`):** Tech Lead selected **Option A** (exact `34 MODIFY + 6 CREATE` = `40` files for `DH-3B-01`–`DH-3B-08`, zero DB schema changes, zero dependency changes). Actual Codex implementation remains subject to verified `HD-3B-06` documentation checkpoint and separate execution authorization.  
> **กฎเหล็ก:** ไม่มี wildcard authorization (`**`), ไม่มีไฟล์นอกรายการที่ไม่ได้รับอนุมัติ, ไม่มีการลบหรือย้ายไฟล์ (`DELETE` / `RELOCATE` = `0`), ไม่มีการแก้ Prisma schema (`0` migrations), และไม่มีการติดตั้ง/อัปเกรด dependency (`0` package changes)

---

## 1. Stage 3B Task-by-Task Implementation Scope Matrix (`DH-3B-01` – `DH-3B-08`)

| Task ID | Work Package | Problem Statement & Evidence | Proposed Change | Dep / DB / Data / Artifact / Security Impact | Assigned Agent & Gate |
|---|---|---|---|---|---|
| **`DH-3B-01`** | Offline Baseline & Track B Policy (`R30`, `UD-08`) | `test_stage4_semantic_intent.py:99` reads real `.env`; `test_authentic_pipeline_m3.py:319,468` mixes mandatory schema tests with absent Track B raw files; no global `conftest.py` isolation. | Add `services/ai-service/tests/conftest.py` (dotenv disable + socket deny + fixture keys); register pytest markers in `services/ai-service/pyproject.toml`; split mandatory dual-flag/`PENDING_REVIEW` tests from `@pytest.mark.requires_track_b_corpus`; fix `test_stage4_semantic_intent.py` isolation. | Dep: None \| DB: None \| Data: None (read-only) \| Artifact: None \| Sec: Strengthens offline zero-network guarantee. | Codex (Review: Antigravity) — `HD-3B-01` Opt A Selected *(Exec Not Yet Authorized)* |
| **`DH-3B-02`** | Dataset Validator Bug Fix (`R09`) | `services/ai-service/src/routers/interview_datasets.py:173` calls `LanguageConsistencyValidator.validate_text(text_to_check, target_lang)` causing `TypeError` against `language_validator.py:237`. | Pass `LanguageValidationRequest(text=text_to_check, target_language=target_lang)` and add unit tests for `PASS`, `FAIL` (`422`), and no `TypeError`. | Dep: None \| DB: None \| Data: None \| Artifact: None \| Sec: None (preserves `_verify_internal_key`). | Codex (Review: Antigravity) — `HD-3B-01` Opt A Selected *(Exec Not Yet Authorized)* |
| **`DH-3B-03`** | Legacy Colab CPU Tests & SHA-256 Sync (`R08`, Deferred 7.1 & 7.2) | `test_gpu_generation.py:90` and `test_gpu_training_worker.py:226,238,301` reference removed `worker.INTERNAL_SERVICE_KEY`; `EXPECTED_WORKER_SHA256` in `.ipynb` & `interviewx_gpu_training_worker.py` is stale. | Update legacy tests to use monkeypatched `worker.GPU_TRAINING_WORKER_TOKEN` fixture; synchronize `EXPECTED_WORKER_SHA256` in both `.ipynb` and `interviewx_gpu_training_worker.py` with `gpu_training_worker.py` (LF-consistent); add `infra/colab/conftest.py` offline guard. | Dep: None \| DB: None \| Data: None \| Artifact: None \| Sec: Preserves Stage 3A worker token isolation (no fallback). | Codex (Review: Antigravity) — `HD-3B-01` Opt A Selected *(Exec Not Yet Authorized)* |
| **`DH-3B-04`** | Backend Outbound Key Fallbacks & Standalone AI Config (`Deferred 7.3 & 7.4`) | 7 backend services (`authentic-*.service.ts`, `documents.service.ts`, `synthetic.service.ts`) contain legacy `'interviewx_internal_service_secret_key_2026'` fallback; `services/ai-service/src/config.py:30` keeps default literal; 4 AI routers lack empty-key guard. | Replace fallback literal in the 7 backend services with `''` + fail-closed guard on missing key; set `config.py:30` default to `""` and enforce non-empty + worker-token rejection in AI routers; update affected specs with test-only fixture keys. | Dep: None \| DB: None \| Data: None \| Artifact: None \| Sec: Closes deferred Stage 3A technical debt without weakening inbound `JwtAuthGuard`. | Codex (Review: Antigravity) — `HD-3B-01` Opt A Selected *(Exec Not Yet Authorized)* |
| **`DH-3B-05`** | Multi-Model Compatibility & Per-Family Native EOT/EOS (`R10`, `R12`, `R28`) | `resolve_chat_template` uses substring matching; only Gemma 2 checks native format; no explicit `UNVERIFIED` metadata on Cloud Gemini IDs; no optional `model_revision` field. | Add deterministic `MODEL_COMPATIBILITY_REGISTRY` in `gpu_training_worker.py` + `base_models.py` + `supported-models.ts`; validate per-family native EOT (`<\|eot_id\|>`, `<\|im_end\|>`, `<end_of_turn>`) & `attention_mask` without blind EOS append; mark Cloud Gemini IDs `UNVERIFIED`; accept optional `model_revision`/`tokenizer_revision`. | Dep: None \| DB: None \| Data: None \| Artifact: None \| Sec: Fail-closed `422` on unsupported/ambiguous models. | Codex (Review: Antigravity) — `HD-3B-01`/`03` Opt A Approved *(Exec Not Yet Authorized)* |
| **`DH-3B-06`** | Frozen `train`/`val` Splits & `_ProgressCallback` `eval_loss` (`R13`) | `training_runner.py` submits full export instead of `splits/train.jsonl` + `val.jsonl`; `gpu_training_worker.py:528-555` drops eval-only logs and omits `eval_dataset`. | Wire frozen `splits/train.jsonl` + `splits/val.jsonl` (never `splits/test.jsonl`) from `manifest.json` in `training_runner.py` & `training.service.ts`; add `eval_records` / `eval_dataset` to `gpu_training_worker.py`; fix `_ProgressCallback.on_log` to record `eval_loss`; add exact-hash cross-split leakage guard in `export.service.ts`. | Dep: None \| DB: None \| Data: None (non-destructive) \| Artifact: None \| Sec: Prevents train/test leakage. | Codex (Review: Antigravity) — `HD-3B-01`/`02` Opt A Approved *(Exec Not Yet Authorized)* |
| **`DH-3B-07`** | `effective_config`, Durable Artifact Manifest + SHA-256 & Gate 2/4/6 Fixes (`R11`, `R14`, `#24`, `#40`) | `metadata.json` omits `effective_config`/runtime/SHA-256; `registerModelVersion` accepts manual `piiScanPassed=true`; `promoteModel` Gate 2 accepts ephemeral URIs & Gate 4 queries global consents. | Emit `effective_config` + `artifact-manifest.json` (SHA-256, zero secrets) in `gpu_training_worker.py`; default `registerModelVersion` `piiScanPassed: false`; harden `promoteModel` Gate 2 (reject ephemeral `gpu-worker://` for `PRODUCTION`, check durable S3 artifact + manifest SHA-256 when present) and scope Gate 4 to linked export lineage. | Dep: None \| DB: None (`JSON-First`) \| Data: None \| Artifact: Preserves all 7 existing `ModelVersion` rows \| Sec: Closes manual `piiScanPassed` bypass. | Codex (Review: Antigravity) — `HD-3B-01`/`03` Opt A Approved *(Exec Not Yet Authorized)* |
| **`DH-3B-08`** | CI Workflow Update (`R30`, `UD-08`) | `.github/workflows/ci.yml` lacks `colab-cpu` job and Track B marker filter (`-m "not requires_track_b_corpus"`). | Add `colab-cpu` job running `pytest -v infra/colab/`; update `ai-service` job to run `pytest -v -m "not requires_track_b_corpus"` and add `refactor/datahub-experimentation-rebaseline` to `push`/`pull_request` triggers (`HD-3B-04` Option A) while preserving `main` & `develop`. | Dep: None \| DB: None \| Data: None \| Artifact: None \| Sec: Enforces automated regression gate on Colab security/CPU tests. | Codex (Review: Antigravity) — `HD-3B-01`/`04` Opt A Approved *(Exec Not Yet Authorized)* |

---

## 2. Exact File Operation Inventory (Zero Wildcards)

### 2.1 Existing Files to `MODIFY` (`34` Exact Files)

| # | Exact Repository Path | Operation | Task ID |
|---|---|---|---|
| 1 | `apps/backend/src/authentic/authentic-diversity.service.ts` | `MODIFY` | `DH-3B-04` |
| 2 | `apps/backend/src/authentic/authentic-language-quality.service.ts` | `MODIFY` | `DH-3B-04` |
| 3 | `apps/backend/src/authentic/authentic-semantic-quality.service.ts` | `MODIFY` | `DH-3B-04` |
| 4 | `apps/backend/src/authentic/authentic-similarity.service.ts` | `MODIFY` | `DH-3B-04` |
| 5 | `apps/backend/src/authentic/authentic-sync-worker.service.ts` | `MODIFY` | `DH-3B-04` |
| 6 | `apps/backend/src/documents/documents.service.ts` | `MODIFY` | `DH-3B-04` |
| 7 | `apps/backend/src/synthetic/synthetic.service.ts` | `MODIFY` | `DH-3B-04` |
| 8 | `apps/backend/src/export/export.service.ts` | `MODIFY` | `DH-3B-06` |
| 9 | `apps/backend/src/export/export.service.spec.ts` | `MODIFY` | `DH-3B-06` |
| 10 | `apps/backend/src/training/supported-models.ts` | `MODIFY` | `DH-3B-05` |
| 11 | `apps/backend/src/training/supported-models.spec.ts` | `MODIFY` | `DH-3B-05` |
| 12 | `apps/backend/src/training/training.service.ts` | `MODIFY` | `DH-3B-06`, `DH-3B-07` |
| 13 | `apps/backend/src/training/training.service.spec.ts` | `MODIFY` | `DH-3B-06`, `DH-3B-07` |
| 14 | `services/ai-service/pyproject.toml` | `MODIFY` | `DH-3B-01` |
| 15 | `services/ai-service/src/config.py` | `MODIFY` | `DH-3B-04` |
| 16 | `services/ai-service/src/routers/authentic.py` | `MODIFY` | `DH-3B-04` |
| 17 | `services/ai-service/src/routers/interview_datasets.py` | `MODIFY` | `DH-3B-02`, `DH-3B-04` |
| 18 | `services/ai-service/src/routers/interview_evaluation.py` | `MODIFY` | `DH-3B-04` |
| 19 | `services/ai-service/src/routers/parser.py` | `MODIFY` | `DH-3B-04` |
| 20 | `services/ai-service/src/routers/quality.py` | `MODIFY` | `DH-3B-04` |
| 21 | `services/ai-service/src/routers/rag_grounding.py` | `MODIFY` | `DH-3B-04` |
| 22 | `services/ai-service/src/routers/synthetic.py` | `MODIFY` | `DH-3B-04` |
| 23 | `services/ai-service/src/routers/training.py` | `MODIFY` | `DH-3B-04` |
| 24 | `services/ai-service/src/schemas/base_models.py` | `MODIFY` | `DH-3B-05` |
| 25 | `services/ai-service/src/schemas/training.py` | `MODIFY` | `DH-3B-06`, `DH-3B-07` |
| 26 | `services/ai-service/src/services/training_runner.py` | `MODIFY` | `DH-3B-06`, `DH-3B-07` |
| 27 | `services/ai-service/tests/test_stage4_semantic_intent.py` | `MODIFY` | `DH-3B-01` |
| 28 | `services/ai-service/tests/test_authentic_pipeline_m3.py` | `MODIFY` | `DH-3B-01` |
| 29 | `infra/colab/gpu_training_worker.py` | `MODIFY` | `DH-3B-05`, `DH-3B-06`, `DH-3B-07` |
| 30 | `infra/colab/interviewx_gpu_training_worker.py` | `MODIFY` | `DH-3B-03` |
| 31 | `infra/colab/InterviewX_GPU_Training_Worker.ipynb` | `MODIFY` | `DH-3B-03` |
| 32 | `.github/workflows/ci.yml` | `MODIFY` | `DH-3B-08` |
| 33 | `infra/colab/test_gpu_generation.py` | `MODIFY` | `DH-3B-03` |
| 34 | `infra/colab/test_gpu_training_worker.py` | `MODIFY` | `DH-3B-03`, `DH-3B-05`, `DH-3B-06`, `DH-3B-07` |

### 2.2 New Files to `CREATE` During Stage 3B Implementation (`6` Exact Files)

| # | Exact New Repository Path | Operation | Task ID |
|---|---|---|---|
| 1 | `services/ai-service/tests/conftest.py` | `CREATE` | `DH-3B-01` |
| 2 | `services/ai-service/tests/test_stage3b_contracts.py` | `CREATE` | `DH-3B-02`, `DH-3B-04`, `DH-3B-05`, `DH-3B-06`, `DH-3B-07` |
| 3 | `infra/colab/conftest.py` | `CREATE` | `DH-3B-03` |
| 4 | `apps/backend/src/training/training-stage3b.spec.ts` | `CREATE` | `DH-3B-06`, `DH-3B-07` |
| 5 | `apps/backend/src/authentic/outbound-internal-key.spec.ts` | `CREATE` | `DH-3B-04` |
| 6 | `docs/rebaseline/datahub-experimentation/handoffs/STAGE_3B_CODEX_RETURN_HANDOFF.md` | `CREATE` | Return Handoff |

### 2.3 Protected / `NOT_AUTHORIZED` Paths (`READ_ONLY` / Zero Changes)
- `apps/frontend/**` (`NOT_AUTHORIZED` — Stage 5)
- `apps/backend/prisma/**` (`NOT_AUTHORIZED` — zero migrations in Stage 3B)
- `data/authentic/**`, `data/**` (`READ_ONLY` — zero edits to 72 data files / 25 raw files)
- `package.json`, `bun.lock`, `apps/backend/package.json`, `services/ai-service/requirements.txt`, `services/ai-service/requirements-dev.txt` (`NOT_AUTHORIZED` — zero dependency installs/upgrades)
- `docker-compose.yml`, `.env.example`, `apps/backend/src/auth/**`, `apps/backend/src/consent/**`, `apps/backend/src/queue/**` (`READ_ONLY` — Stage 3A verified protections remain untouched)
- `AGENTS.md` (`Gate C-4` `NOT_AUTHORIZED`), `docs-interviex/**`, all 35 baseline reports, all Stage 3A handoffs/reviews/archives (`READ_ONLY`)
- `D:/workspaces/interviewx-3a-security` and `D:/workspaces/DH-001-worktree` (`NOT_AUTHORIZED`)
- `DELETE`: **0 files** | `RELOCATE`: **0 files**

---

## 3. Rollback Strategy (Per-Task Non-Destructive)

- ทุก task ใน Stage 3B เป็น pure code/test/CI contract changes โดยไม่มี DB migration หรือ data mutation — สามารถ `git revert` แยกตาม commit ได้อย่างปลอดภัย
- **ข้อห้ามเด็ดขาด:** ห้าม rollback ที่นำ legacy fallback literal (`'interviewx_internal_service_secret_key_2026'`), revoked ngrok literal, หรือ manual `piiScanPassed` bypass กลับมา
