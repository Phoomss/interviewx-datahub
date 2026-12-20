# 12 — Stage 3B Testing, Acceptance Criteria & Regression Plan

> **สถานะปัจจุบัน (Human Decisions Recorded — Implementation NOT YET AUTHORIZED):** Tech Lead อนุมัติ policy `HD-3B-01`–`HD-3B-06` (Option A) แล้ว แต่ยังไม่มีการรัน implementation หรือ tests ของ Stage 3B — ใช้สถานะมาตรฐาน `DESIGN_VERIFIED`, `IMPLEMENTATION_REQUIRED`, `TEST_REQUIRED`, `NOT_RUN`, `BLOCKED`, `REQUIRES_HUMAN_DECISION` เท่านั้น (ห้ามติดป้าย `PASS` ก่อนรันจริง)

---

## 1. Measurable Stage 3B Acceptance Criteria Matrix (`AC-3B-01` – `AC-3B-18`)

| ID | Acceptance Criterion | Task ID | Planning Status |
|---|---|---|---|
| **AC-3B-01** | Stage 3A security protections (`DH-3A-01`–`DH-3A-04` + Redis auth) remain 100% intact with zero regressions | All | `DESIGN_VERIFIED` / `TEST_REQUIRED` |
| **AC-3B-02** | `services/ai-service/tests/conftest.py` disables `.env` and denies external client sockets by default; `test_stage4_semantic_intent.py:99` passes deterministically offline | `DH-3B-01` | `IMPLEMENTATION_REQUIRED` |
| **AC-3B-03** | Track B raw-corpus tests are marked `@pytest.mark.requires_track_b_corpus`; mandatory dual-flag & `PENDING_REVIEW` schema checks run unconditionally in default offline pytest (zero fabricated Track B files) | `DH-3B-01` | `IMPLEMENTATION_REQUIRED` |
| **AC-3B-04** | `interview_datasets.py:173` passes `LanguageValidationRequest` to `LanguageConsistencyValidator.validate_text` with unit tests proving `PASS`, `422 FAIL`, and zero `TypeError` | `DH-3B-02` | `IMPLEMENTATION_REQUIRED` |
| **AC-3B-05** | Legacy Colab CPU tests (`test_gpu_generation.py`, `test_gpu_training_worker.py`) pass `100%` using `GPU_TRAINING_WORKER_TOKEN` fixtures (zero `INTERNAL_SERVICE_KEY` alias or fallback) | `DH-3B-03` | `IMPLEMENTATION_REQUIRED` |
| **AC-3B-06** | `EXPECTED_WORKER_SHA256` in both `InterviewX_GPU_Training_Worker.ipynb` and `interviewx_gpu_training_worker.py` matches `gpu_training_worker.py` identically and is verified by CPU unit test | `DH-3B-03` | `IMPLEMENTATION_REQUIRED` |
| **AC-3B-07** | Legacy `'interviewx_internal_service_secret_key_2026'` fallback removed from all 7 backend outbound services (`authentic-*.service.ts`, `documents.service.ts`, `synthetic.service.ts`) with fail-closed missing-key tests | `DH-3B-04` | `IMPLEMENTATION_REQUIRED` |
| **AC-3B-08** | `services/ai-service/src/config.py:30` defaults `internal_service_key = ""` and all AI routers fail closed (`401`) on empty configured key or worker-token reuse | `DH-3B-04` | `IMPLEMENTATION_REQUIRED` |
| **AC-3B-09** | Deterministic `MODEL_COMPATIBILITY_REGISTRY` resolves all 4+1 GPU models explicitly and rejects unsupported/ambiguous model IDs (`422`); Cloud Gemini IDs explicitly tagged `UNVERIFIED` | `DH-3B-05` | `IMPLEMENTATION_REQUIRED` *(`HD-3B-03` Opt A Approved)* |
| **AC-3B-10** | Per-family native EOT/EOS (`<\|eot_id\|>`, `<\|im_end\|>`, `<end_of_turn>`) and `attention_mask` checks pass on CPU mocks for Typhoon 2, Llama 3.1, Qwen 2.5, Gemma 2 without blind EOS append | `DH-3B-05` | `IMPLEMENTATION_REQUIRED` |
| **AC-3B-11** | Training runner loads frozen `splits/train.jsonl` + `splits/val.jsonl` from `manifest.json` (never `splits/test.jsonl`) and `_ProgressCallback` records both `train_loss` and eval-only `eval_loss` logs | `DH-3B-06` | `IMPLEMENTATION_REQUIRED` *(`HD-3B-02` Opt A Approved)* |
| **AC-3B-12** | `ExportService` rejects exact-hash cross-split leakage and emits per-split SHA-256 & `leakage_audit` in `manifest.json` without mutating frozen datasets | `DH-3B-06` | `IMPLEMENTATION_REQUIRED` |
| **AC-3B-13** | Worker records `effective_config`, `worker_source_sha256`, `seed`, `model_revision`, and `artifact-manifest.json` (SHA-256 per file) with zero secrets serialized | `DH-3B-07` | `IMPLEMENTATION_REQUIRED` |
| **AC-3B-14** | `registerModelVersion` defaults fail-closed `piiScanPassed: false`; `promoteModel` Gate 2 rejects ephemeral `gpu-worker://` URIs for `PRODUCTION` and verifies durable S3 artifact; Gate 4 scopes consent checks to linked export lineage | `DH-3B-07` | `IMPLEMENTATION_REQUIRED` |
| **AC-3B-15** | `.github/workflows/ci.yml` includes `colab-cpu` job and Track B marker filter while retaining Zero-LangChain guard | `DH-3B-08` | `IMPLEMENTATION_REQUIRED` *(`HD-3B-04` Opt A Approved)* |
| **AC-3B-16** | Zero unauthorized external network calls, GPU runs (`Gate C-1`), paid API calls (`Gate C-2`), or external publishing (`Gate C-3`) occur | All | `TEST_REQUIRED` |
| **AC-3B-17** | All protected paths (`apps/frontend`, `prisma/`, `data/`, `package.json`, `requirements*.txt`, baseline 35 reports, Stage 3A archives, `DH-001`, `interviewx-3a-security`) remain 100% preserved | All | `TEST_REQUIRED` |
| **AC-3B-18** | Exact Stage 3B file inventory (`34` MODIFY + `6` CREATE max) is respected with zero unauthorized file edits and zero secret-scan hits | All | `TEST_REQUIRED` |

---

## 2. Planned Offline Verification Commands (For Codex & Antigravity AFTER Implementation Approval — Currently `NOT_RUN`)

1. **Backend (`apps/backend`, `NODE_ENV=test`):**
   - `bun.cmd run typecheck`
   - `bun.cmd run lint`
   - `bun.cmd test src/`
2. **AI Service (`services/ai-service`, `PYTHONDONTWRITEBYTECODE=1`):**
   - `pytest -v -m "not requires_track_b_corpus and not requires_gpu and not requires_paid_api"` *(default conftest.py isolation active — zero `.env`, zero outbound sockets)*
3. **Colab CPU (`repo root`, `PYTHONDONTWRITEBYTECODE=1`):**
   - `pytest -v infra/colab/` *(covers `test_stage3a_security.py`, `test_gpu_generation.py`, `test_gpu_training_worker.py` — zero GPU loaded)*
4. **Authentic Invariants (`repo root`, `PYTHONDONTWRITEBYTECODE=1`):**
   - `PYTHONPATH=data/authentic/scripts pytest -v data/authentic/scripts/test_pipeline_invariants.py`
5. **Preservation & Secret Hygiene Check:**
   - Re-verify all 25 Track A raw hashes, 72 `data/` files, `prisma/` zero diff, `apps/frontend/` zero diff, `package.json`/`requirements*.txt` zero diff, zero legacy `'interviewx_internal_service_secret_key_2026'` in runtime source, and zero secret-scan hits.
