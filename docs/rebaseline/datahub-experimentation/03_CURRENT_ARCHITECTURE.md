# 03 — Current Architecture (Verified As-Is Architecture)

> **สถานะการตรวจสอบ:** ยืนยันจากซอร์สโค้ดจริง ณ `feat/ollama-fineturne` @ `74bd87a` (ไม่ได้รัน live Docker stack ในรอบ Read-Only Audit)  
> **แผนภาพที่รวมในเอกสารนี้:** Diagram 1 (Current System Context) และ Diagram 3 (Current Component Architecture)

---

## 1. ภาพรวมสถาปัตยกรรมปัจจุบัน (As-Is Overview)

InterviewX DataHub พัฒนาในรูปแบบ **Decoupled Polyglot Monorepo** รันด้วย `docker-compose.yml` บนเครือข่าย `interviewx-network` ประกอบด้วย 7 containers หลัก และเชื่อมต่อแบบทางเลือกกับ Google Colab GPU Worker (ผ่าน ngrok), Local Ollama, และ Cloud LLM APIs (OpenAI / Gemini)

**ข้อค้นพบสำคัญด้านสถาปัตยกรรม:**
- **ความแยกขาดจาก InterviewX (Confirmed):** DataHub ไม่มีการเรียก HTTP ไปยัง InterviewX Core และไม่มีการเชื่อมต่อฐานข้อมูลร่วมกัน (`core-import-contract.ts:42` บังคับ `core_db_direct_write: false`) แต่ยังมีจุดอ้างอิงเชิงนามธรรม/เอกสารที่ระบุ `GET /api/v1/training/models/active` สำหรับ InterviewX Core Serving
- **Frontend → Backend Boundary (Confirmed):** `apps/frontend` เรียกเฉพาะ NestJS (`NEXT_PUBLIC_API_URL`, port `4000`) ไม่มีจุดใดเรียก FastAPI (`8000`) หรือ PostgreSQL โดยตรง
- **ความไม่สมดุลของ Queue & Storage:** BullMQ ประกาศ 4 คิว แต่ทำงานจริงเพียง 1 คิว (`consent-storage-cleanup`) อีก 3 คิวเป็น no-op stub; Container ชื่อ `minio` แท้จริงรัน SeaweedFS ในโหมด single-credential พร้อม healthcheck ที่คืน `exit 0` เสมอ; และ Colab GPU Worker เก็บ checkpoint ไว้บน local disk เท่านั้น ไม่ได้ส่งกลับขึ้น S3/MinIO

---

## 2. Diagram 1 — Current System Context

```mermaid
flowchart TB
    Team["Development Team & Researchers\n(ADMIN, ML_ENGINEER, ANNOTATOR,\nVIEWER, RESEARCHER, AUDITOR)"]

    subgraph DataHub["InterviewX DataHub (Current As-Is Platform)"]
        UI["Next.js 14 Studio\napps/frontend (:3000)\n10 Routes"]
        API["NestJS 10 Core Backend\napps/backend (:4000)\n14 Controllers, 168 Endpoints"]
        AI["FastAPI AI Service\nservices/ai-service (:8000)\n9 Routers, 22 Services (Zero LangChain)"]
        Infra[("PostgreSQL 16 (68 Models)\nRedis 7 / BullMQ (1 Active + 3 Stubs)\nSeaweedFS S3 (:9000)\nMLflow v2.17.0 SQLite (:5001)")]
    end

    Colab["Optional Google Colab GPU Worker\ninfra/colab/gpu_training_worker.py\n(via ngrok + shared INTERNAL_SERVICE_KEY)"]
    Cloud["External Cloud LLM APIs\nOpenAI / Google Gemini\n(Fine-Tuning, Embeddings, RAG, Extraction)"]
    Ollama["Optional Local Ollama\nOpenAI-Compatible (:11434/v1)\n(Interview Evaluation Only)"]
    HF["Hugging Face Hub\n(Public / Unsloth Model Downloads;\nNo HF_TOKEN or Revision Pinning)"]
    Core["InterviewX Main Project\n(Independent; Documented Pull via\n/training/models/active & Core Bundles,\nNo Active Runtime Coupling)"]

    Team -->|"HTTPS / REST + Bearer JWT"| UI
    UI -->|"REST /api/v1 + Bearer JWT"| API
    API <-->|"Internal HTTP + x-internal-service-key"| AI
    API --> Infra
    AI --> Infra
    AI -.->|"Optional /v1/train, /v1/generate, /v1/evaluate"| Colab
    Colab -.->|"Model Download (Unpinned)"| HF
    AI -.->|"HTTPS (API Key)"| Cloud
    AI -.->|"AsyncOpenAI"| Ollama
    Core -.->|"Documented Optional Pull Only\n(Zero Backend Outbound Calls)"| API
```

---

## 3. Diagram 3 — Current Component Architecture

```mermaid
flowchart LR
    subgraph Frontend["apps/frontend (Next.js 14 — Port 3000)"]
        FE_Pages["10 App Pages\n/ /login /taxonomy /synthetic\n/resumes /resumes/[id]/review\n/quality /datasets (1796L) /consent /analytics"]
        FE_Auth["AuthContext + RoleContext\n(localStorage JWT; No Route RBAC Guard)"]
        FE_Api["src/lib/api.ts::apiFetch\n(Zero TanStack Query Usage)"]
        FE_Pages --> FE_Auth
        FE_Pages --> FE_Api
    end

    subgraph Backend["apps/backend (NestJS 10 — Port 4000)"]
        Guards["Global APP_GUARD\nJwtAuthGuard (Fail-Open Bug)\n+ RolesGuard + MetricsInterceptor"]
        M_Core["Auth / Consent / PII Vault\nDocuments / Taxonomy / Analytics"]
        M_Data["Synthetic / Export (8 formats)\nAuthentic (M1-M4 + Stages 2-7)\nInterviewDatasets (DS01-DS06 + MultiDim)"]
        M_Train["TrainingModule + SupportedModels\n(8-Point Gate, RAG Playground 7x catch{},\nCompare, Benchmark, /models/active)"]
        M_Infra["PrismaService | MinioService\nAuthenticStorageService | MlflowService (exp 0)\nQueueService (1 Real + 3 No-Op Stubs)"]

        Guards --> M_Core
        Guards --> M_Data
        Guards --> M_Train
        M_Core --> M_Infra
        M_Data --> M_Infra
        M_Train --> M_Infra
    end

    subgraph AIService["services/ai-service (FastAPI — Port 8000)"]
        R_Parse["parser.py / authentic.py"]
        R_Syn["synthetic.py / quality.py (Stages 2-5)"]
        R_Int["interview_datasets.py (L173 Bug)\ninterview_evaluation.py (/api/v1/interview)"]
        R_Train["training.py / rag_grounding.py"]
        S_LLM["3 Separate LLM Paths:\nllm_provider.py (httpx)\nllm_service.py (AsyncOpenAI)\ntraining_runner.py (urllib)"]
        S_Core["universal_generator / question_diversity_engine\nmultidimensional_evaluator / language_validator"]

        R_Parse --> S_LLM
        R_Syn --> S_Core
        R_Int --> S_LLM
        R_Int --> S_Core
        R_Train --> S_LLM
    end

    subgraph DataStores["Docker Compose Persistence Layer"]
        PG[("PostgreSQL 16\n68 Models, 52 Enums\n14 Migrations, 18 Triggers")]
        S3[("SeaweedFS S3 (container: minio)\n7 Buckets, Single-Cred Dev Mode\nBroken Healthcheck (|| exit 0)")]
        Redis[("Redis 7\nNo Password\nconsent-storage-cleanup")]
        MLF[("MLflow v2.17.0\nSQLite Backend\nNo Auth, Runs Stuck RUNNING")]
    end

    subgraph ExternalGPU["External Compute (Optional)"]
        ColabWorker["Colab GPU Worker\ngpu_training_worker.py (SHA Mismatch)\nLocal Disk Checkpoints Only"]
    end

    FE_Api -->|"Bearer JWT"| Guards
    M_Core -->|"x-internal-service-key"| R_Parse
    M_Data -->|"x-internal-service-key"| R_Syn
    M_Data -->|"x-internal-service-key"| R_Int
    M_Train -->|"x-internal-service-key"| R_Train
    M_Infra --> PG
    M_Infra --> S3
    M_Infra --> Redis
    M_Infra --> MLF
    R_Parse --> S3
    R_Train --> S3
    R_Train -.->|"Shared INTERNAL_SERVICE_KEY"| ColabWorker
```

---

## 4. รายละเอียดการเชื่อมต่อและขอบเขตความรับผิดชอบปัจจุบัน

| ชั้นระบบ | Service / Container | Port | โปรโตคอล & การยืนยันตัวตน | ความรับผิดชอบปัจจุบัน | ช่องว่าง/หนี้ทางเทคนิคที่ตรวจพบ |
|---|---|---|---|---|---|
| **Presentation** | `frontend` (Next.js 14) | `3000` | HTTP/REST + Bearer JWT (`localStorage`) | 10 หน้าเว็บสำหรับจัดการชุดข้อมูล, คุณภาพ, PDPA, RAG, Training และ Analytics | `datasets/page.tsx` ยาว 1,796 บรรทัด; ไม่มี charting library; ไม่มี route-level RBAC guard; `AuthContext` เรียก `/auth/me` ทุกการเปลี่ยนหน้า |
| **API & Business Logic** | `backend` (NestJS 10) | `4000` | Global `JwtAuthGuard` + `RolesGuard`; Swagger `/docs` (unauth) | 14 โมดูลธุรกิจ, RBAC 6 roles, PDPA/PII Vault, State machines, Export, Training orchestration | `JwtAuthGuard` fail-open (`L64-83`); `INTERNAL_SERVICE_KEY` ให้สิทธิ์ `ADMIN` ทั้งระบบ; 3/4 BullMQ workers เป็น no-op; 7 silent `catch {}` ใน `runRagPlayground` |
| **AI & Quality Engine** | `ai-service` (FastAPI) | `8000` | Header `x-internal-service-key` (ตรวจแยกใน 8 routers) | Parser/OCR, Synthetic 10 types, Quality Stages 2–5, DS01–DS06 validation, RAG, Training runner, Ollama evaluation | `interview_datasets.py:173` TypeError; 3 LLM clients แยกกัน; PII scrubbing ไม่สม่ำเสมอ; `interview_evaluation.py` ไม่มี NestJS proxy |
| **Relational DB** | `postgres` (`postgres:16-alpine`) | `5432` | TCP (`interviewx` / `interviewx_secret` default) | เก็บ 68 Prisma models, 37 `CHECK` constraints, 18 triggers | ไม่มีตาราง `ModelBenchmark` แยก; ขาดคอลัมน์ reproducibility บน `TrainingJob`/`ModelVersion`; `interview_expert_review_history` ขาด trigger |
| **Object Storage** | `minio` (`chrislusf/seaweedfs`) | `9000` (S3) / `9001` (Admin) | S3 API (`minioadmin/minioadmin` default, TLS off) | เก็บ raw documents, dataset exports, authentic Track A/B, core bundles, AI profiles, MLflow artifacts | รันในโหมด single-credential (ไม่ mount Dual-IAM JSON); healthcheck คืน `exit 0` เสมอ; Colab checkpoints ไม่ได้อัปโหลดมาที่นี่ |
| **Queue / Cache** | `redis` (`redis:7-alpine`) | `6379` | Unauthenticated TCP | BullMQ backend (ใช้งานจริงเฉพาะ `consent-storage-cleanup`) | ไม่มี `requirepass`; `REDIS_PASSWORD` ใน `.env.example` ไม่ถูกอ่านใน `QueueService` |
| **Experiment Tracking** | `mlflow` (`v2.17.0`) | `5001`→`5000` | Unauthenticated REST v2.0 + UI | เก็บ run metadata ใน SQLite + S3 artifacts | ทุก run อยู่ `experiment_id=0`, ค้าง `RUNNING` ตลอด, ไม่ได้บันทึก sync/benchmark/RAG/Colab loss curves |
| **GPU Training Worker** | `infra/colab/` (External) | ngrok HTTPS | Header `x-internal-service-key` (shared key!) | รัน Unsloth QLoRA 4-bit training, inference `/v1/generate`, evaluation `/v1/evaluate` | Hardcoded `NGROK_AUTHTOKEN` ใน Git; SHA-256 mismatch; 32/86 tests fail; local-only checkpoints; `/v1/evaluate` path traversal |

---

## 5. สรุปจุดแข็งที่ต้องรักษาไว้ในสถาปัตยกรรมปัจจุบัน

1. **Decoupled 3-Tier Architecture:** การแยก Next.js → NestJS → FastAPI ชัดเจน ไม่มี frontend ต่อตรงไปยัง AI Service หรือ Database
2. **Database-Enforced Governance:** PostgreSQL `CHECK` constraints (37) และ triggers (18) ป้องกันการปนเปื้อน Track A/B และป้องกันการแก้ไข raw/frozen/published data ได้จริงในระดับ database engine
3. **Option A Lean AI Stack:** `services/ai-service` ใช้เพียง 13 dependencies ไม่มี bloat จาก LangChain/LangGraph ทำให้ดีบักและควบคุม prompt/schema ได้โปร่งใส
4. **Zero Runtime Coupling to InterviewX:** ยืนยันแล้วว่าไม่มี outbound API call หรือ shared DB write ไปยัง InterviewX Core
