# 12 — Testing Strategy and Acceptance Criteria (Sections 18 & 22)

> **กฎการทดสอบอัตโนมัติ:** ห้ามสั่งรัน GPU training หรือเรียก paid external LLM API ในชุดทดสอบอัตโนมัติโดยไม่ได้รับอนุมัติ ใช้ mocks, fixtures และ controlled CPU smoke tests โดยแยกออกจาก real model benchmarks อย่างชัดเจน

---

## 1. สถานะชุดทดสอบปัจจุบัน (Verified Baseline — Read-Only CPU Execution)

| ชุดทดสอบ | คำสั่งที่ตรวจสอบ | ผลลัพธ์จริง | สาเหตุของ Failures ทั้งหมด (36 Failures — ครบ 100%) |
|---|---|---|---|
| **Backend (`apps/backend`)** | `prisma validate`, `typecheck`, `lint`, `bun test src/` | **182 pass, 0 fail** (712 assertions, 32 files); `lint`: 9 warnings | ผ่านทั้งหมด (หมายเหตุ: 28/32 ไฟล์ mock `PrismaService` — ยังไม่มี real DB/HTTP integration tests) |
| **Frontend (`apps/frontend`)** | `typecheck`, `lint`, `bun test src/` | **6 pass, 0 fail** (19 assertions, 2 files); `lint`: 5 hook warnings | ผ่านทั้งหมด แต่ครอบคลุมเพียง 2 ไฟล์ (`domain-scope.test.ts`, `supported-models.test.ts`) — 0 tests สำหรับทั้ง 10 pages |
| **AI Service (`services/ai-service`)** | `pytest tests/ -p no:cacheprovider` | **153 pass, 3 fail** (156 total, 20 files) | (1–2) `test_authentic_pipeline_m3.py:321,532`: `FileNotFoundError` เพราะ `data/authentic/raw/track_b_research_only/creatives_transcripts.csv` ถูก `.gitignore` และไม่มีบนดิสก์<br>(3) `test_stage4_semantic_intent.py:99`: คืน `502` แทน `503` เพราะ `config.py` โหลด `.env` (`OPENAI_API_KEY`) ทำให้ยิง outbound HTTPS ไป OpenAI จริงแทน fail-closed! |
| **Authentic Invariants (`data/authentic`)** | `pytest data/authentic/scripts/test_pipeline_invariants.py` | **4 pass, 1 fail** (5 total) | `test_pipeline_invariants.py:108`: `KeyError: 'SRC-B-ANTHROPIC-AUX'` เพราะ `manifests/validation_results.json` (2026-12-13) ถูกรันใหม่โดยไม่ใส่ `--include-auxiliary-anthropic` ทำให้ `track_b_research_only.by_source == {}` |
| **Colab GPU Worker (`infra/colab`)** | `pytest infra/colab -p no:cacheprovider --basetemp=...` | **54 pass, 32 fail** (86 total, 2 files) | (a) **2 เคส** Gemma 2 mock tokenizer (`test_gpu_training_worker.py:188`, `test_gpu_generation.py:44-64`) คืน string ปลอมไม่ผ่าน strict `<start_of_turn>` check<br>(b) **1 เคส** Real SHA-256 mismatch (`test_gpu_training_worker.py:319`: worker `b71b58...` vs notebook `62abdd...`)<br>(c) **29 เคส** Cell 2 installer refactor `v3 -> v4` ทำลาย AST-exec tests (`14 ValueError`, `2 NameError: BASE_DIR`, `7 NameError: re`, `6 AttributeError: Popen`) |

### 1.1 ช่องว่างของ CI/CD (`.github/workflows/ci.yml`)
1. `ai-service` job จะ **fail บน GitHub Actions** เพราะรัน `test_authentic_pipeline_m3.py` โดยไม่มี raw files ที่ `.gitignore` ไว้
2. `authentic-invariants` job จะ **fail บน GitHub Actions** จาก `KeyError: 'SRC-B-ANTHROPIC-AUX'`
3. **`infra/colab/` CPU tests ยังไม่ถูกเพิ่มเข้า CI** ทำให้ 32 failures ไม่ถูกตรวจพบ
4. Triggers รันเฉพาะ `[main, develop]` ยังไม่ครอบคลุม `refactor/datahub-experimentation-rebaseline`
5. `bun install --frozen-lockfile || bun install` ซ่อน lockfile drift; Option A grep ตรวจเฉพาะ `requirements.txt` ไม่ตรวจ `requirements-dev.txt` หรือ Python imports; ไม่มี PostgreSQL service container สำหรับทดสอบ migrations/triggers

---

## 2. แผนยกระดับการทดสอบ (Proposed QA Strategy — Stages 3–8)

### 2.1 Backend Testing (`apps/backend/`)
- **Unit Tests:** เพิ่ม specs ที่ขาด (`MlflowService`, `MinioService`, `MetricsRecorderService`, `QualityValidationService`, `ExperimentProfileService`, `ReportExportService`)
- **Security & Auth Tests:** ทดสอบ `JwtAuthGuard` fail-closed (deleted user / DB error → `401`), แยก `GPU_TRAINING_WORKER_TOKEN` vs `INTERNAL_SERVICE_KEY`, `AUDITOR`/`RESEARCHER` RBAC matrix, Multer >25MB reject (`413`), และ `ConsentService.revokeConsent` ลบข้อมูลตารางลูกครบทุกฟิลด์
- **Training & Registry Tests:** ทดสอบ Gate 2 artifact SHA-256 verification, Gate 4 lineage-scoped consent check, ปิดช่องโหว่ manual `piiScanPassed=true`, `runRagPlayground()` คืน `corpusWarnings[]` แทน silent catch
- **Database Integrity & Contract Tests (Isolated Test DB):** ทดสอบรัน 14+1 migrations (`prisma migrate deploy` + `rollback.sql`), ทดสอบ immutability triggers (`authentic_raw_artifacts`, frozen versions, published `DS01–DS06`, `interview_expert_review_history`), และ HTTP contract tests สำหรับ key endpoints

### 2.2 AI Service & Colab Worker Testing (`services/ai-service/`, `infra/colab/`)
- **Dataset & Schema Validation:** แก้และเพิ่ม test สำหรับ `POST /internal/v1/interview-datasets/draft-item` (`interview_datasets.py:173`), ตรวจ candidate-grouped split leakage, ตรวจ 11 dataset types
- **Chat Template & Model Config Validation:** ซ่อมทั้ง 32 Colab CPU tests; เพิ่ม chat-template smoke tests สำหรับ **ทั้ง 5 รุ่น** (Typhoon 2 8B, Llama 3.1 8B, Qwen 2.5 7B, Gemma 2 9B, Gemma 3 12B); ทดสอบ SHA-256 sync และปิด path traversal บน `/v1/evaluate`
- **Evaluation & Benchmark Reproducibility:** ทดสอบสูตร `MAE`, `RMSE`, `Pearson r`, `Spearman rho`, `QWK` ด้วย deterministic fixtures; ทดสอบ fail-closed `NOT_EVALUATED` เมื่อไม่มี expert labels; ทดสอบ Fair Benchmark manifest (warm-up exclusion, P50/P95, tokens/sec, Condition Mismatch Warning); ทดสอบ pre-flight PII scrubbing & prompt-injection delimiting บน `llm_extractor`, `llm_service`, `rag_grounding_service`
- **Test Network Isolation:** แก้ `test_stage4_semantic_intent.py:99` ด้วย `monkeypatch.setattr(settings, "openai_api_key", "")` ให้ทุก unit test ตัดขาดจาก `.env` และเครือข่ายภายนอก 100%

### 2.3 Frontend Testing (`apps/frontend/`)
- ขยายจาก 2 ไฟล์เป็นชุดทดสอบครอบคลุม: Navigation & Role Visibility guards, API client error/401 handling, Dataset Export split validation (`train+val<=1.0`), Training Lab model/hyperparameter forms, Model Playground raw vs parsed rendering, Benchmark Leaderboard provenance badges (`MEASURED` vs `MANUALLY_REPORTED` vs `UNAVAILABLE`), Report Export serialization (MD/JSON/CSV), และ Read-Only Showcase Mode (ยืนยันว่าปุ่ม mutating/paid ถูกปิดทั้งหมด)

### 2.4 Regression & System Independence Verification
- ยืนยัน 100% ของ Existing Datasets (`data/authentic/` Track A 44,296 records + `DS01–DS06` + Synthetic), Training History, Checkpoints และ Benchmarks ยังเข้าถึงได้
- ยืนยัน **System Independence:** สตาร์ทและรัน DataHub end-to-end โดย **ไม่มี** InterviewX Core, ไม่มีการเชื่อมต่อ DB อื่น และไม่มี GPU/Paid API ในโหมด Showcase

---

## 3. Acceptance Criteria Checklist (Section 22 — Complete Traceability)

| # | Acceptance Criterion (Section 22) | วิธีการตรวจสอบ (Verification Method) | เกณฑ์ผ่าน (Pass Condition) |
|---|---|---|---|
| AC-01 | Existing datasets remain accessible | Query & UI walkthrough across Authentic Track A, Synthetic, Documents, DS01–DS06 | 0 records lost; 44,296 Track A manifest intact |
| AC-02 | Existing training history remains accessible | `GET /api/v1/training/jobs` & Experiment History UI | Historical rows readable with `UNAVAILABLE` for null new fields |
| AC-03 | Existing model artifacts remain accessible | `GET /api/v1/training/models` & MinIO/SeaweedFS checks | All existing `ModelVersion` rows & manifests intact |
| AC-04 | Existing benchmark results remain accessible | Legacy `evaluationMetrics` + new `model_benchmark_runs` | Historical metrics preserved without overwrite |
| AC-05 | Authentic and synthetic datasets remain distinguishable | DB constraints (`is_authentic_source`), API flags, UI badges | Clear visual & schema separation everywhere |
| AC-06 | Dataset provenance and licenses remain traceable | `AuthenticLicenseReview`, `FieldProvenanceRecord`, Dataset Cards | Track A/B isolation & SHA-256 intact |
| AC-07 | Multi-model training remains supported | Supported Base Model Registry + Colab CPU tests for all 5 models | Typhoon 2, Llama 3.1, Qwen 2.5, Gemma 2, Gemma 3 pass validation |
| AC-08 | Training configurations remain reproducible | `TrainingJob` effective config + HF revision + seed + hardware + MLflow | Reproducibility manifest recorded per run |
| AC-09 | Model comparisons use documented experimental conditions | Fair Benchmark Manifest + Condition Mismatch Warning tests | Mismatched conditions explicitly flagged |
| AC-10 | Historical and newly measured results remain distinguishable | Provenance badge tests (`MEASURED` vs `MANUALLY_REPORTED` vs `UNAVAILABLE`) | Historical latency table never stored as newly measured run |
| AC-11 | Dashboard metrics are based on real data | Inspect `/` and `/analytics` code & API payloads | Zero hardcoded counts or fake `0.98` / `"sha256-verified"` fallbacks |
| AC-12 | Missing metrics are clearly identified | Empty/null metric tests across UI & API | Displays `UNAVAILABLE` / `NOT_EVALUATED`, never `0` or fabricated score |
| AC-13 | System supports committee demonstrations | End-to-end Showcase walkthrough answering 10 committee questions | All 10 narrative points visible & exportable |
| AC-14 | Completed experiments can be inspected without live GPU training | Run Read-Only Showcase Mode with Colab/OpenAI/Gemini disconnected | 100% UI functional with zero outbound paid/GPU calls |
| AC-15 | DataHub remains independently operable | Boot DataHub Docker stack standalone without InterviewX | All health checks & showcase flows pass |
| AC-16 | InterviewX remains independently operable | Verify zero InterviewX runtime calls/DB deps in DataHub | Zero shared DB or mandatory API coupling |
| AC-17 | No mandatory production deployment integration is introduced | Code & architecture audit of Stages 3–8 diff | Artifact transfer remains manual & optional |
| AC-18 | No unnecessary infrastructure is introduced | Diff `docker-compose.yml` & dependency manifests | Zero LangChain/LangGraph/LangSmith/K8s/Microservices |
| AC-19 | No unapproved destructive changes are executed | `git diff` + DB migration review against `14_CHANGE_APPROVAL_CHECKLIST.md` | 100% additive & human-approved |
| AC-20 | Existing working functionality passes regression verification | Full CI run (`backend`, `frontend`, `ai-service`, `authentic-invariants`, `colab-cpu`) | 100% green across approved suites |
