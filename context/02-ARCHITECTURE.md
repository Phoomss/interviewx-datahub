# 02. สถาปัตยกรรมระบบ (System Architecture)

เอกสารนี้ระบุการออกแบบสถาปัตยกรรมระบบ ขอบเขตความรับผิดชอบของแต่ละส่วนประกอบ (Separation of Concerns) และรูปแบบการสื่อสารระหว่างบริการของ **InterviewX DataHub** อ้างอิงข้อกำหนดจาก [`01-REQUIREMENTS.md`](file:///Users/mac/Desktop/interviewx-datahub/context/01-REQUIREMENTS.md)

---

## 1. ภาพรวมสถาปัตยกรรมระดับสูง (High-Level Architecture)

ระบบออกแบบตามสถาปัตยกรรมแบบแยกบริการ (Service-Oriented / Decoupled Architecture) โดยแบ่งออกเป็น 3 บริการหลัก และ 4 โครงสร้างพื้นฐานสนับสนุน (Infrastructure Services)

```mermaid
flowchart TD
    subgraph ClientLayer["ชั้นส่วนติดต่อผู้ใช้ (Client Layer)"]
        UserBrowser["Web Browser (User / Annotator / Admin)"]
    end

    subgraph PresentationLayer["ชั้นการแสดงผล (Presentation Layer)"]
        NextJS["Next.js Web App\n(TypeScript, Tailwind, shadcn/ui, TanStack Query)"]
    end

    subgraph CoreBackendLayer["ชั้นตรรกะธุรกิจหลัก (Core Business Layer)"]
        NestJS["NestJS Backend API\n(TypeScript, Prisma ORM, Swagger, BullMQ, 6-Role RBAC)"]
        AuthenticCore["Authentic DataHub Core\n(Registry, License Review, Sync Worker, Version Freeze)"]
    end

    subgraph AIServiceLayer["ชั้นบริการปัญญาประดิษฐ์ (AI & Processing Layer)"]
        FastAPI["FastAPI AI Service\n(Python, Pydantic v2, PyMuPDF, python-docx, openpyxl, python-pptx)"]
        ExtLLM["External LLM Providers\n(Gemini / OpenAI API — Optional)"]
    end

    subgraph InfrastructureLayer["ชั้นโครงสร้างพื้นฐานและข้อมูล (Data & Infrastructure)"]
        Postgres[("PostgreSQL 16\n(Metadata, Structured Data, Vault, Authentic, Audit)")]
        MinIO[("SeaweedFS / MinIO S3\n(Raw/Exports + 5 Dual-IAM Authentic Buckets)")]
        Redis[("Redis 7\n(BullMQ Queues, Cache)")]
        MLflowDVC[("MLflow 2.17 & DVC Hash\n(Dataset & Model Lineage)")]
    end

    UserBrowser -->|HTTPS / REST + JWT| NextJS
    NextJS -->|REST API / JSON| NestJS
    NestJS --> AuthenticCore
    NestJS -->|Prisma Client| Postgres
    NestJS -->|BullMQ Producer| Redis
    Redis -->|Job Worker| NestJS
    NestJS -->|Internal REST + Key| FastAPI
    FastAPI -->|Optional Extract / Enhance| ExtLLM
    FastAPI -->|Stream Read / Write| MinIO
    NestJS -->|Dual-IAM S3 / Presigned URL| MinIO
    NestJS -.->|Log Dataset / Training Run| MLflowDVC
```

---

## 2. ขอบเขตความรับผิดชอบของแต่ละบริการ (Service Boundaries)

อ้างอิงกฎสถาปัตยกรรมใน [`AGENTS.md`](file:///Users/mac/Desktop/interviewx-datahub/AGENTS.md):

### 2.1 Next.js Frontend
- **หน้าที่**: แสดงผลหน้าจอ UI/UX, การจัดการสถานะฝั่งหน้าบ้านด้วย TanStack Query, ฟอร์มกรอกและตรวจสอบความถูกต้องด้วย Zod
- **ข้อจำกัด**: ติดต่อสื่อสารผ่าน NestJS REST API เท่านั้น **ห้ามติดต่อสื่อสารโดยตรงกับ FastAPI, PostgreSQL หรือ MinIO**

### 2.2 NestJS Core Backend
- **หน้าที่**:
  - ศูนย์กลางของ Business Logic, Authentication (PBKDF2/SHA-512 + JWT), RBAC 6 บทบาท และ Data Governance
  - จัดการโมดูล `documents`, `consent` (พร้อม `PiiVaultService` และ `AuthorizationDecisionService`), `synthetic`, `taxonomy`, `export`, `training`, `analytics`, `queue`, `storage` และ **`authentic` (Authentic DataHub M1–M4)**
  - จัดการ Background Queue ผ่าน BullMQ โดยใช้ Redis (`document-processing`, `synthetic-generation`, `dataset-export`, `consent-storage-cleanup`)
  - บันทึกและดึงข้อมูลผ่าน Prisma ORM ไปยัง PostgreSQL (รวมถึง CHECK constraints และ immutability triggers ของ Authentic DataHub)
  - ออก Presigned URL และบริหาร Dual-IAM S3 clients (`AuthenticStorageService` และ `MinioService`)
  - ควบคุมการส่งออก Dataset, Zero PII Leakage Gate และ 8-Point Model Production Gate
- **ข้อจำกัด**: ไม่ทำงานหนักด้าน CPU เช่น การแปลงไฟล์ PDF/Office หรือการรัน Prompt AI ขนาดยาวด้วยตนเอง แต่จะส่งต่องานเหล่านั้นให้ FastAPI

### 2.3 FastAPI AI Service
- **หน้าที่**:
  - ประมวลผลเอกสารดิบ (`PyMuPDF`, `python-docx`, `openpyxl`, `python-pptx`, Tesseract OCR `tha+eng`, `/render-pdf`)
  - สกัดข้อมูลเชิงลึก (`LlmExtractor` + Heuristic fallback) และตรวจความสอดคล้อง (`ConsistencyEngine`)
  - ระบบสร้างข้อมูลสังเคราะห์ 10 มิติ (`UniversalGenerator` + `LlmSyntheticEnhancer` + `data_banks`)
  - **Authentic Ingestion & Validation (`/internal/v1/authentic/*`)**: สกัดและปรับมาตรฐานข้อมูลจาก `CSV`, `JSON`, `JSONL`, `PDF`, `HTML`, `XML`, `ZIP_CSV` แบบ Zero-AI พร้อมตรวจ SHA-256 และแยก Quarantine
  - **Quality Governance Analyzers (`/internal/v1/quality/*` — Stages 2–5)**: ตรวจความสอดคล้องภาษา (`th`/`en`/`mixed`), ตรวจความซ้ำซ้อน Exact/Lexical (Thai TCC + MinHash LSH), สร้าง Embedding + Semantic Similarity + Intent/Competency Analysis (Pluggable Gemini/OpenAI provider พร้อม PII pre-flight redaction), และวิเคราะห์ความหลากหลาย 8 มิติ (Shannon/Simpson/Gini + Coverage Gaps)
  - **Training & Evaluation Runner (`/internal/v1/training/*`)**: สร้าง PEFT LoRA/QLoRA config, จัดการ `DRY_RUN` vs `REAL_TRAINING` และรัน Evaluation Harness
  - ตรวจสอบความถูกต้องของเอาต์พุตทุกชนิดด้วย **Pydantic v2** ก่อนส่งกลับ
- **ข้อจำกัด**: ไม่มีสิทธิ์เข้าถึงฐานข้อมูล PostgreSQL โดยตรง และไม่มี Business Logic ด้านการจัดการสิทธิ์ผู้ใช้งานหรือวงจรชีวิตข้อมูล

### 2.4 Infrastructure Layer
- **PostgreSQL**: จัดเก็บข้อมูลโครงสร้าง ผู้ใช้งาน สิทธิ์ Metadata ของเอกสาร ข้อมูลที่สกัดแล้ว และ Audit Trail (ดูรายละเอียดใน [`03-DATABASE.md`](file:///Users/mac/Desktop/interviewx-datahub/context/03-DATABASE.md))
- **MinIO**: จัดเก็บไฟล์ต้นฉบับ (Raw Documents) และไฟล์ Dataset สำเร็จรูป (Artifacts)
- **Redis**: รองรับระบบคิว (BullMQ) สำหรับงานแบบ Asynchronous และแคชชั่วคราว
- **MLflow / DVC**: บันทึกประวัติการสร้าง Dataset, Metadata Metrics, และ Data Provenance

---

## 3. รูปแบบการสื่อสารระหว่างบริการ (Inter-Service Communication)

| เส้นทางการเชื่อมต่อ | โปรโตคอล | รูปแบบข้อมูล | วัตถุประสงค์ |
| :--- | :--- | :--- | :--- |
| **Next.js → NestJS** | HTTPS / REST | JSON, multipart/form-data | การเรียกใช้ API ทั่วไปและการอัปโหลดไฟล์ |
| **NestJS → FastAPI** | HTTP (Internal) | JSON | ส่งคำขอสกัดข้อมูล, ส่ง Prompt สังเคราะห์ข้อมูล |
| **NestJS ↔ Redis** | Redis Protocol (BullMQ) | Serialized Job Data | จัดคิวงานแปลงไฟล์ สกัดข้อมูล และ Export |
| **NestJS / FastAPI → MinIO**| S3 API | Binary Stream / Multipart | จัดเก็บและดึงไฟล์เอกสารและ Artifacts |
| **NestJS → PostgreSQL** | PostgreSQL TCP | SQL (via Prisma) | จัดการข้อมูลเชิงสัมพันธ์และ Audit Logs |

---

## 4. ความปลอดภัยของเครือข่ายและการแบ่งแยกสิทธิ์ (Network & Security Isolation)

1. **Internal Service Protection**: FastAPI, PostgreSQL, Redis และ MinIO Console จะทำงานอยู่บน Internal Docker Network ไม่เปิดเผยพอร์ตสู่เครือข่ายภายนอก (Public Internet)
2. **Gateway Pattern**: NestJS ทำหน้าที่เสมือน Gateway ในการตรวจสอบสิทธิ์ (AuthN/AuthZ) ก่อนที่จะอนุญาตให้เกิดการประมวลผลใดๆ
3. **No Direct Storage Exposure**: ไฟล์ใน MinIO เข้าถึงได้ผ่าน Presigned URL ที่มีอายุจำกัด (Time-limited Signed URLs) ที่ออกให้โดย NestJS เท่านั้น

---

## 5. ข้อสรุปทางสถาปัตยกรรมที่ดำเนินการแล้ว (Implemented Architecture Decisions)

1. **Docker Compose & Multi-Stage Builds**: บริการทั้งหมด (`postgres`, `redis`, `minio`/SeaweedFS, `mlflow`, `ai-service`, `backend`, `frontend`) รันร่วมกันได้ผ่าน `docker-compose.yml`
2. **Stateless Services & Rolling Telemetry**: ทั้ง NestJS และ FastAPI เป็น Stateless และมี `MetricsRecorderService` เก็บ Rolling p95 Latency ในหน่วยความจำสำหรับหน้า `/analytics`
3. **Job Queue Bridge (Resolved)**: ใช้ NestJS BullMQ 4 คิวเป็นผู้ควบคุม Worker แล้วเรียก FastAPI ผ่าน Internal HTTP REST (`x-internal-service-key`) เพื่อให้ Business Logic, Transaction และ Error Handling อยู่ที่ NestJS
4. **Dual-IAM S3 Storage Isolation**: รองรับการแยก Credential ระหว่าง Track A, Track B และ Governance (`S3_TRACK_A_*`, `S3_TRACK_B_*`, `S3_GOVERNANCE_*`) บน SeaweedFS S3 (`infra/seaweedfs/s3.production.example.json`)
5. **Quality Governance & 4-Target Readiness Layer (Stages 1–8)**: แยกตารางประเมินคุณภาพ (10 ตารางใหม่ใน PostgreSQL รวม 50 ตาราง), ผนึก `quality_evidence_snapshot` เข้าสู่ M4 Frozen Manifest, แยกการประเมินความพร้อมออกเป็น 4 เป้าหมายอิสระ (`AUTHENTIC_DATA_AVAILABILITY`, `RAG_READINESS`, `FINETUNING_READINESS`, `BENCHMARK_READINESS`), และให้บริการศูนย์ควบคุมคุณภาพบนหน้า `/quality` พร้อม Track-isolated RBAC ทั้ง 6 บทบาท
