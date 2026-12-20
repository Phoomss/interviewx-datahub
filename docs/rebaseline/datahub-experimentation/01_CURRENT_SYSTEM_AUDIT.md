# 01 — Current System Audit (Stage 1 Repository Audit)

> **ขอบเขตการตรวจสอบ:** Read-Only Comprehensive Audit ครอบคลุม Repository Structure, Frontend, Backend, AI Service, Colab GPU Worker, Database/Storage, Security และ Documentation  
> **Git State ที่ตรวจพบ:** Branch `feat/ollama-fineturne` @ commit `74bd87a` (`nothing to commit, working tree clean`), 2 commits ahead of `origin/feat/ollama-fineturne`, **84 commits ahead และ 2 commits behind `main`** (`ebcb5ed`), Active worktrees: `D:/workspaces/interviewx-datahub` และ `D:/workspaces/DH-001-worktree` (`d6264a8`, `[agent/codex/DH-001-baseline-technical-audit]`)

---

## 1. โครงสร้าง Repository (Section 5.1)

| องค์ประกอบ | เส้นทางหลัก | สถานะที่ยืนยัน (Confirmed) |
|---|---|---|
| **Frontend Studio** | `apps/frontend/` | Next.js `14.2.15`, React `18.3.1`, TypeScript `5.6.3`, Tailwind CSS `3.4.14`, 10 App Router pages + root layout, 2 unit test files |
| **Core Backend** | `apps/backend/` | NestJS `10.4.5`, Prisma `5.21.1`, TypeScript `5.6.3`, BullMQ `5.20.0`, MinIO SDK `8.0.2`, 14 modules, 14 controllers (168 handlers), 32 `*.spec.ts` files |
| **AI Service** | `services/ai-service/` | FastAPI `>=0.115.0`, Python `3.12`, Pydantic v2, 13 runtime deps (Zero LangChain/LangGraph), 9 routers, 22 service modules, 20 `test_*.py` files |
| **Colab GPU Worker** | `infra/colab/` | `gpu_training_worker.py` (839 บรรทัด), `interviewx_gpu_training_worker.py`, `InterviewX_GPU_Training_Worker.ipynb`, `README.md`, 2 CPU regression test files (86 cases) |
| **Authentic Data Pipeline** | `data/authentic/` | 19 inventoried sources, 44,296 Track A Commercial records, manifests/licenses/checksums/reports/scripts (`test_pipeline_invariants.py`); `raw/*` และ `processed/*` ถูก `.gitignore` |
| **Database & Migrations** | `apps/backend/prisma/` | `schema.prisma` (2,227 บรรทัด): **68 models, 52 enums, 14 committed migrations** (11 มี `rollback.sql`), 37 `CHECK` constraints, 18 triggers, 3 seed/import scripts |
| **Infrastructure & CI** | `docker-compose.yml`, `infra/seaweedfs/`, `.github/workflows/ci.yml` | 7 Docker services (`postgres`, `redis`, `minio`/SeaweedFS, `mlflow`, `ai-service`, `backend`, `frontend`), 4 CI jobs (`backend`, `frontend`, `ai-service`, `authentic-invariants`) |
| **Documentation & Archives** | `README.md`, `SYSTEM.md`, `USER_MANUAL.md`, `context/`, `docs/`, `docs-interviex/`, `InterviewX_GoogleDrive_Backup/` | เอกสารระบบและชุด Rebaseline เดิม (`docs/03_*`, `docs/04_*`) พร้อมเอกสาร baseline ดั้งเดิมของ InterviewX (`docs-interviex/` — ต้องคงไว้แบบ Read-Only) |
| **Workspace Config** | `package.json`, `.env.example` | Root `package.json` ระบุ `workspaces: ["apps/*", "packages/*"]` (หมายเหตุ: โฟลเดอร์ `packages/` ไม่มีอยู่จริง) |

---

## 2. ผลการตรวจสอบ Frontend (`apps/frontend/` — Section 5.2)

### 2.1 โครงสร้างเส้นทาง (10 Routes + Root Layout)
1. `src/app/layout.tsx` (22L): Shell หลักพร้อม `AppShell`; `<title>` ยังใช้ข้อความ `"Universal Document Intelligence & Dataset Platform"` (L6)
2. `/` (`src/app/page.tsx`, 628L): Dashboard หน้าแรก, 4-step workflow, 7 module cards, 6 IT role quick-start cards, สถานะ service จริง
3. `/login` (`src/app/login/page.tsx`, 183L): JWT Login + 6 Dev Quick Login buttons (แสดงเฉพาะ `NODE_ENV !== 'production'`)
4. `/datasets` (`src/app/datasets/page.tsx`, **1,796L**): Monolithic 4-tab workbench — Tab 1 RAG Playground (default), Tab 2 Dataset Export, Tab 3 Fine-Tuning Jobs, Tab 4 Model Registry + 3 inline modals (Manifest, A/B Compare, Live Benchmark)
5. `/quality` (`src/app/quality/page.tsx`, 960L + 4 panels): 3-Mode Quality Hub (`interview_ds` DS01–DS06, `multidimensional`, `authentic_pipeline`)
6. `/synthetic` (`src/app/synthetic/page.tsx`, 1,208L): 10-Type Synthetic Generator Studio (default `tech` Single Domain พร้อม toggle 15 Universal industries)
7. `/resumes` (`src/app/resumes/page.tsx`, 1,267L): Document Intelligence Vault (Table/Grid), multi-file upload, JSON preview
8. `/resumes/[id]/review` (`src/app/resumes/[id]/review/page.tsx`, 341L + `DocumentViewer.tsx` 300L + `ProfileEditor.tsx` 1,028L): Human-in-the-loop review workspace
9. `/taxonomy` (`src/app/taxonomy/page.tsx`, 534L): 5-Tab Ontology Explorer (default `tech`, toggle 14 archived industries)
10. `/consent` (`src/app/consent/page.tsx`, 962L): 5-Tab PDPA & AES-256 PII Vault Console
11. `/analytics` (`src/app/analytics/page.tsx`, 310L): Diversity Index, Synthetic/Real split, Queue metrics, P95 latency, Top 10 skills, Audit logs

### 2.2 ข้อบกพร่องและจุดเสี่ยงที่ยืนยันใน Frontend
- **Dependencies ที่ติดตั้งไว้แต่ไม่ได้ใช้งานเลย (0 imports):** `@tanstack/react-query@^5.59.16`, `@tanstack/react-table@^8.20.5`, `react-hook-form@^7.53.1` (`apps/frontend/package.json`); ไม่มี `QueryClientProvider` ใน `AppShell.tsx`
- **ไม่มีไลบรารีกราฟ (Charting Library) เลย:** ไม่มี Recharts, Chart.js, ECharts หรือ D3 ทุกการแสดงผลใน `/analytics` ใช้ Tailwind progress bars และ tag pills
- **Zero Direct FastAPI Calls / Zero Exposed Secrets (CONFIRMED GOOD):** การเรียก API ทั้งหมดผ่าน `src/lib/api.ts::apiFetch` (L59–78) ไปยัง `NEXT_PUBLIC_API_URL` (NestJS เท่านั้น)
- **Fake/Fallback Data ที่ทำให้เข้าใจผิดว่าเป็นข้อมูลจริง:**
  - `/resumes/page.tsx:627,854,1236`: ถ้าไม่มี `confidenceScore` จะ fallback แสดงเป็น `0.98` (98%)
  - `/resumes/[id]/review/page.tsx:200-206,276`: ถ้าดึงเอกสารล้มเหลว (`document === null`) จะแสดงชื่อปลอม `"candidate_resume.pdf"` และ `confidenceScore: 0.95` แทนหน้า Error/404; ปุ่ม `"Save Draft"` (`L89-91,214,297`) แสดงแค่ toast โดยไม่ได้บันทึกข้อมูลจริง
  - `/datasets/page.tsx:1187,1190`: แสดง `"sha256-verified"` เมื่อ `dvcHash` เป็น null และ `"local-lineage"` เมื่อ `mlflowRunId` เป็น null
  - `/consent/page.tsx:66-72`: มี dead state เก็บ mock PII แบบ hardcode (`"นาย ดนัย วงศ์วิจิตร"` ฯลฯ); `L375,437` fallback `permittedPurposes` และจำนวนเอกสารเป็น `1 ฉบับ` แทน `0`
- **Broken Flows & UI/UX Bugs:**
  - `/resumes/page.tsx:801-809`: ลิงก์ `<a href="${apiUrl}/documents/${doc.id}/raw">` ไม่ส่ง Bearer JWT → ได้ **401 Unauthorized**
  - `/datasets/page.tsx:46`: `isSyntheticOnly` ล็อกค่า `true` ไม่มี toggle ในฟอร์ม Export; `trainRatio + valRatio` (`L1000-1037`) รวมเกิน `1.0` ได้; หาก `GET /models/supported` ล้มเหลว (`L1206`) จะ disable ปุ่มเทรนแม้ Cloud models โหลดสำเร็จ; ข้อความ empty state (`L1276`) อ้างเลขแท็บผิด (`"แท็บ 1"` แทน `"แท็บ 2"`)
  - `src/context/AuthContext.tsx:71-122`: `useEffect` ใส่ `[pathname, router]` ทำให้ยิง `GET /auth/me` ซ้ำทุกครั้งที่เปลี่ยนหน้า
  - `src/config/navigation.ts:59-317`: `NAVIGATION_CATEGORIES` (259 บรรทัด) เป็น dead code ไม่ได้ถูก import ที่ใดเลย และ `L309` hardcode `http://localhost:4000/docs`
  - **RBAC Mismatches:** `AppShell.tsx` ไม่มี route-level role guard; `FloatingNavigationMenu` ให้ทุก role เห็น `/datasets` แต่ Backend (`training.controller.ts:15-112`) ปฏิเสธ `RESEARCHER` และ `AUDITOR`; `analytics.controller.ts:30` จำกัด `/audit-logs` เฉพาะ `ADMIN` ขัดกับ `ROLE_CONFIGS` ที่ระบุว่า `AUDITOR` อ่านได้
  - **ความสับสนของคำศัพท์ (Terminology Drift):** `/` (`page.tsx:136-144`) ติดป้าย `/datasets` ว่า `"Deferred MVP"`, `page.tsx:35` เขียน `"Rubric 5 มิติ"` ขณะที่ `domain-scope.ts:27` บังคับ `"4 มิติ"`, `/synthetic/page.tsx:1153` ยังมี placeholder `"Robotic Surgery Specialist"`

---

## 3. ผลการตรวจสอบ Backend (`apps/backend/` — Section 5.3)

### 3.1 โครงสร้างโมดูลและ Controllers
- `AppModule` (`apps/backend/src/app.module.ts:23-41`) โหลด 14 โมดูล (`ConfigModule`, `PrismaModule`, `StorageModule`, `AuthModule`, `QueueModule`, `DocumentsModule`, `ExportModule`, `ConsentModule`, `AnalyticsModule`, `SyntheticModule`, `TaxonomyModule`, `TrainingModule`, `AuthenticModule`, `InterviewDatasetsModule`)
- มี **14 Controllers / 168 Route Handlers** ภายใต้ global prefix `/api/v1` (`main.ts:9`), `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`), global `JwtAuthGuard` + `RolesGuard` (`app.module.ts:45-52`), และ global `MetricsInterceptor`
- Swagger UI เปิดไว้ที่ `/docs` (`main.ts:35-43`) โดยไม่มี `NODE_ENV` guard หรือ authentication

### 3.2 ข้อค้นพบเชิงโครงสร้างและจุดบกพร่องสำคัญใน Backend
1. **BullMQ 3 จาก 4 คิวเป็น No-Op Stubs (`apps/backend/src/queue/queue.service.ts`):**
   - Workers สำหรับ `document-processing` (L118–125), `synthetic-generation` (L127–134), และ `dataset-export` (L136–143) ทำแค่ log แล้วคืน `{ processed: true }`
   - เมธอด `enqueueDocumentJob` (L216), `enqueueSyntheticJob` (L232), `enqueueExportJob` (L247) **ไม่มีผู้เรียกใช้งานเลยในโค้ดเบส** มีเพียง `consent-storage-cleanup` (L156–198) ที่ทำงานจริง
   - `REDIS_PASSWORD` ใน `.env.example` ไม่ได้ถูกอ่านใน `initRedisAndQueues` (L63–79)
2. **7 Silent Empty `catch {}` Blocks ใน RAG Playground (`apps/backend/src/training/training.service.ts`):**
   - ใน `runRagPlayground()` (L693–983) การ query 6 ตารางและ rubric lookup (L809, L824, L838, L852, L866, L891, L929) ใช้ `catch {}` ว่างเปล่าทั้งหมด ทำให้หาก DB ผิดพลาด ระบบจะเงียบและส่ง corpus ว่างไปให้ LLM โดยไม่แจ้งเตือน
3. **บั๊กใน `TrainingService.promoteModel()` — 8-Point Gate (`training.service.ts:996-1160`):**
   - **Gate 2 (L1017–1026):** ตรวจ `minio.artifactExists(artifactUri)` เฉพาะ URI ที่ไม่ใช่ `ft:*` / `tunedModels/*` แต่ checkpoint จาก Colab มีรูปแบบ `gpu-worker://...` ซึ่งไม่ได้อัปโหลดขึ้น MinIO จึงล้มเหลวที่ Gate 2 และหาก `MinioService` เป็น null (`@Optional()`) จะข้ามการตรวจไปเลย อีกทั้งตรวจแค่ `statObject` ไม่ตรวจ SHA-256
   - **Gate 3 & 4 Bypass:** โมเดลที่ลงทะเบียนด้วยมือ (`POST /training/models`, `trainingJobId: null`) ข้าม Gate 3 & 4 และ `RegisterModelVersionDto` ยอมให้ผู้ส่งกำหนด `benchmarkScore` และ `piiScanPassed: true` เองได้โดยไม่ต้องผ่านการรัน benchmark จริง
   - **Gate 4 Global Consent Bug (L1046–1062):** ตรวจ `prisma.consentRecord.count` ของ consent ที่ถูกถอน **ทั้งฐานข้อมูล** แทนที่จะตรวจเฉพาะเอกสารที่อยู่ใน `linkedExport` ทำให้หากเคยมีการถอน consent แม้แต่ 1 รายการในประวัติศาสตร์ จะบล็อกการ promote โมเดลข้อมูลจริงทั้งหมดตลอดไป
4. **4 Export Pipelines ซ้อนทับกัน + Orphaned Queue:**
   - ระบบมี Export Pipeline แยกถึง 4 ชุด (`ExportService`, `CoreBundleExportService`, `CoverageAndExportService`, `AuthenticExportEligibilityService`) โดย `AuthenticExportEligibilityService` (`L218`) สร้างแถว `AuthenticDatasetExport` สถานะ `QUEUED` แต่ไม่มี worker/endpoint ใดมาประมวลผลต่อ
5. **`MlflowService` (`apps/backend/src/export/mlflow.service.ts:1-170`):**
   - บันทึกเฉพาะ `experiment_id: '0'` เสมอ, ไม่เคยเรียก `runs/update` เพื่อเปลี่ยนสถานะเป็น `FINISHED`, และบันทึกเฉพาะ `createExport` + `triggerTrainingJob` (ไม่ได้บันทึกผล `syncTrainingJob`, `benchmarkModelVersion`, `compareModelVersion`, หรือ `runRagPlayground`)
6. **`AnalyticsService` Memory Risk (`apps/backend/src/analytics/analytics.service.ts:55-65`):**
   - โหลดตาราง `Document` และ `DatasetRecord` ทั้งหมดเข้า memory เพื่อคำนวณ Shannon-Wiener diversity โดยไม่มี pagination/limit
7. **`ConsentService.revokeConsent` (`apps/backend/src/consent/consent.service.ts:262-478`):**
   - ลบ `piiVault`, เขียนทับ `parsedProfile.rawText`, ลบ `documentPage` และลบไฟล์ MinIO แต่ **ไม่ได้ล้าง** `documentSection`, `fieldProvenanceRecord`, หรือ `parsedProfile.{structuredData,originalExtractedData,humanCorrectedData}`

---

## 4. ผลการตรวจสอบ AI Service & Colab GPU Worker (`services/ai-service/`, `infra/colab/` — Section 5.4)

### 4.1 FastAPI AI Service
- **13 Dependencies Lean & Zero LangChain/LangGraph:** ยืนยันจาก `requirements.txt:1-13` และ `pyproject.toml:7-21`
- **9 Routers / 22 Service Modules:** ครอบคลุม parser, synthetic, training, authentic, quality (Stages 2–5), interview_datasets, interview_evaluation (`/api/v1/interview/evaluate`), rag_grounding, health
- **ข้อบกพร่องที่ยืนยัน:**
  1. **[CRITICAL RUNTIME BUG] `src/routers/interview_datasets.py:173`:** เรียก `LanguageConsistencyValidator.validate_text(text_to_check, target_lang)` แบบ 2 positional arguments ขณะที่ `language_validator.py:237` รับพารามิเตอร์เดียว `req: LanguageValidationRequest` → ทำให้ `/internal/v1/interview-datasets/draft-item` ล้มเหลวด้วย `TypeError`
  2. **Circuit Breaker Reset ทุก Request (`llm_provider.py:324-332`):** `LlmProviderGateway.from_settings()` สร้าง `CircuitBreakerState()` ใหม่ทุกคำขอ ทำให้ตัวนับความล้มเหลวไม่สะสมข้าม request
  3. **Prompt Hash Bug (`llm_provider.py:185`):** แฮช `system_prompt` สั้นๆ แทนเนื้อหา template จริงใน `PromptTemplateSpec`; และ 2 รายการใน `prompt_registry.py` เป็นเพียง placeholder string
  4. **3 LLM Client Paths แยกจากกัน:** `llm_provider.py` (`httpx`), `llm_service.py` (`AsyncOpenAI`/Ollama), และ `training_runner.py` (`urllib.request`) โดย `rag_grounding_service.py:32` รองรับเฉพาะ `auto|openai|gemini` (ยังไม่รองรับ `ollama`)
  5. **Hardcoded/Unverified Gemini Model IDs:** `supported-models.ts:14`, `base_models.py:17`, `training_runner.py:982`, `rag_grounding_service.py:253-262` ระบุ `models/gemini-3.8-flash`, `models/gemini-3.5-flash`, `models/gemini-3.5-flash-lite` ซึ่งต้องตรวจสอบความถูกต้องกับ live Google GenAI API

### 4.2 Colab GPU QLoRA Training Worker (`infra/colab/gpu_training_worker.py`)
- **Multi-Model Allowlist (5 GPU Models):** `scb10x/llama3.1-typhoon2-8b-instruct` (default), `unsloth/gemma-2-9b-it-bnb-4bit`, `unsloth/gemma-3-12b-it`, `unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit`, `unsloth/Qwen2.5-7B-Instruct-bnb-4bit` — ตรงกันทั้ง NestJS, FastAPI และ Colab
- **ข้อบกพร่องที่ยืนยัน:**
  1. **SHA-256 Sync Mismatch:** SHA-256 จริงของ `gpu_training_worker.py` คือ `b71b580c2de7c9d6989f08e8175e44bcd2895ca802a6a1c086d737beeef0d9f8` แต่ Notebook Cell 4 และ `interviewx_gpu_training_worker.py:1241-1243` ยังฝังค่าเก่า `62abddb7...` → รัน Colab Cell 4 จะ fail ทันที
  2. **Colab CPU Regression Suite ล้มเหลว 32/86:** (a) 2 เคส Gemma 2 mock tokenizer ไม่ผ่าน strict `<start_of_turn>` check (`gpu_training_worker.py:277-316`), (b) 1 เคส SHA-256 mismatch, (c) 29 เคสจาก Cell 2 installer refactor `v3 -> v4` ที่ทำให้ AST-exec tests เกิด `ValueError` (14), `NameError` (9), `AttributeError` (6)
  3. **Silent Config Overrides:** บังคับ 4-bit เสมอ (ไม่สน `method`/`quantization`), บังคับ `lora_dropout=0.0` เมื่อ `<=0.05`, `save_strategy="no"`, ไม่รับ `eval_dataset` (ทำให้ `eval_loss` เป็น `None` เสมอ), และ `UNSLOTH_4BIT_MODEL_MAP` มี `"Qwen/Qwen2.5-3B-Instruct"` ซึ่งไม่อยู่ใน allowlist (ถูกปฏิเสธ 422)
  4. **Local-Only Checkpoints & No Merged Safetensors:** บันทึกเฉพาะ LoRA adapter บน local disk (`gpu-worker://...`) ไม่อัปโหลด MinIO/S3 และไม่มี `save_pretrained_merged` (GGUF Q4_K_M เป็น optional flag)
  5. **Path Traversal ใน `/v1/evaluate` (`gpu_training_worker.py:724-727`):** ไม่ตรวจ `is_relative_to(OUTPUT_DIR)` ต่างจาก `/v1/generate` (`L134-138`)

---

## 5. ผลการตรวจสอบ Database, Storage & Infrastructure (Section 5.5)

- **Prisma Schema:** ยืนยัน **68 models, 52 enums, 14 migrations** (37 `CHECK` constraints, 13 trigger functions / 18 triggers) ป้องกัน Track A/B isolation, Class E rejection, immutable raw artifacts/original_text/frozen versions, และ published `DS01–DS06`
- **ช่องว่าง Database:**
  - `interview_expert_review_history` (migration 14, L277) มีคอมเมนต์ระบุว่าเป็น immutable แต่ **ไม่มี PostgreSQL trigger** บังคับจริง (รวมถึง `audit_logs`, `consent_history`, `pii_access_logs`, `processing_authorization_logs`)
  - ไม่มีตาราง `ModelBenchmark` แยก (เขียนทับ `ModelVersion.evaluationMetrics.live_benchmark` ในแถวเดิม)
  - `TrainingJob` / `ModelVersion` ขาดคอลัมน์ reproducibility (`baseModelRevision`, `randomSeed`, `hardwareProfile`, `chatTemplate`, `softwareVersions`, `promptVersion`, `artifactSha256`)
- **Storage & Docker (`docker-compose.yml`):**
  - Container ชื่อ `minio` แท้จริงรัน **SeaweedFS** (`chrislusf/seaweedfs`) ในโหมด single-credential dev (ไม่ mount `infra/seaweedfs/s3.production.example.json`)
  - Healthcheck ของ `minio` (`docker-compose.yml:61`) ใช้ `wget -qO- http://localhost:8333/ || exit 0` ซึ่ง **คืน exit 0 เสมอ** ปิดบังสถานะ service ล่ม
  - `mlflow` ใช้ SQLite backend (`sqlite:////mlflow/mlflow.db`) และไม่มี authentication; `redis` ไม่มี `requirepass`

---

## 6. ผลการตรวจสอบ Documentation (Section 5.7)

| เอกสาร | ความขัดแย้งกับ Target System Definition | ความคลาดเคลื่อนเชิงเทคนิค (Drift) |
|---|---|---|
| `README.md` | L3–4, 42, 128–146 ระบุเป็น `"Universal Multi-Industry (15 Industries, 80+ Professions)"`; L32, 48 ระบุเป็น `"แกนกลางหลักของ InterviewX"` และ `"Production-Grade Containerized Stack"` | L73 Mermaid เขียน `"7-Dimension"` ขัดกับ L166 `"10 มิติ"`; L248 รายงานจำนวน test เก่า (`161/161`, `91/91`); ไม่มีเอกสาร Colab/Typhoon 2/RAG/Ollama |
| `SYSTEM.md` | L3–4, 12, 321–360 ระบุเป็น `"Enterprise Fine-Tuning & Model Registry Infrastructure"` พร้อมแผนภาพ `Admin Promotion -> InterviewX Core Serving (/training/models/active)` | L384 เขียน `"50 tables"`, L489 เขียน `"56 models / 13 migrations"` (จริง 68 models / 14 migrations); L32 เขียน `"Python 3.14"`; ขาด Multi-Dimensional, Colab, Typhoon 2, RAG, Ollama |
| `USER_MANUAL.md` | L34–41, 410–421 ระบุ 15 อุตสาหกรรมและ `"InterviewX Core จะดึงโมเดลที่ใช้งานอยู่ผ่าน GET /api/v1/training/models/active"` | L54 เขียน `"50 ตาราง"`; L129 อ้างว่ามี `AnthropicInterviewer (1,250)` ทั้งที่ `validation_results.json` ปัจจุบันเป็น `0`; เลขหัวข้อกระโดด §7→§10 |
| `context/00–11` | `07-LLM-TRAINING.md:121-130` & `11-ROADMAP.md:48-56` วาง DataHub เป็น Production Model Registry ของ InterviewX Core; `06-SYNTHETIC-DATA.md:25` ใช้ Universal 15 อุตสาหกรรม | มีลิงก์ macOS พัง **`file:///Users/mac/...` 31 จุด** across all 12 files; `03-DATABASE.md` ขัดแย้งในตัว (`50` vs `56` vs `69` ตาราง); อ้างถึง `AGENTS.md` ที่ถูกลบไปแล้วใน commit `74bd87a` |
| `docs/README.md` | อ้างอิง `docs/03_Product_Direction_Rebaseline_v1.3` เป็น v1.3 active แต่ยังไม่สะท้อน DataHub Experimentation Platform scope | มีลิงก์ `file:///Users/mac/...` **18 จุด** (ทั้ง repo พบ **77+ จุด** ใน 27 ไฟล์ + 13 Windows path ใน `01_EXECUTIVE_SUMMARY_TH.md`) |
| `docs/03_DataHub_Rebaseline_Audit/` | `07_INTERVIEWX_INTEGRATION_ARCHITECTURE_TH.md` วาง DataHub เป็น upstream dataset authority สำหรับ InterviewX Core และ `DEFER` QLoRA | สถานะยังค้าง `"49 models / 12 migrations / NOT STARTED"` ทั้งที่ระบบนำไปใช้จริงแล้วถึง 68 models + Colab QLoRA |
| `docs/03_Product_Direction_Rebaseline_v1.3/` | ยืนยันว่า **InterviewX Core R1 ไม่ใช้ Fine-tuning / Vector DB / K8s** (`InterviewX_Architecture_Impact_v1.3_DRAFT.md:4,19,34`) ซึ่งสนับสนุนความเป็นอิสระของ DataHub | เป็น `DRAFT` ที่แคบกว่า DataHub Rebaseline (`Software Developer Internship ONLY`, 5-dim rubric vs 2+1 roles, 4-dim rubric) |
| `docs-interviex/` | ต้นฉบับ InterviewX v1.0–v1.2 (13 โฟลเดอร์ + 2 READMEs) | ยืนยันว่ายังอยู่ครบและต้อง **ห้ามแก้ไขโดยเด็ดขาด** |

---

## 7. การแยกแยะข้อเท็จจริงที่ยืนยัน vs สมมติฐาน vs ข้อเสนอแนะ

| ประเภท | รายการหลัก |
|---|---|
| **Confirmed Findings (ยืนยันด้วยโค้ด/การรัน CPU tests)** | โครงสร้าง 68 models / 14 migrations / 168 endpoints / 10 routes; Zero LangChain; Zero InterviewX runtime HTTP/DB calls; Test counts (Backend 182/182, Frontend 6/6, AI 153/156, Authentic 4/5, Colab 54/86); ช่องโหว่ C1–C8; การไม่พบต้นฉบับ historical latency logs ใน repo |
| **Unverified / Runtime-Dependent** | พฤติกรรม live Docker stack (`docker ps` ไม่ได้รัน container ในรอบ audit), ความสามารถในการโหลดโมเดลจริงและ VRAM ของ 5 โมเดลบน GPU จริง (T4/L4/A100), และความถูกต้องของ `models/gemini-3.8-flash` / `3.5-flash` ต่อ Google GenAI API จริง (ต้องทดสอบเมื่อได้รับอนุมัติ Gate) |
| **Recommendations (ข้อเสนอแนะสำหรับ Stages 3–8)** | ปรับขอบเขตเป็น Independent AI Experimentation Platform, ปิดช่องโหว่ C1–C8, ซ่อม 36 baseline test failures, เพิ่ม Experiment Reproducibility & Read-Only Showcase Mode, และคง Tech Stack เดิมไว้ทั้งหมด |
