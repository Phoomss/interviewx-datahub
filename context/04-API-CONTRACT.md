# 04. ข้อกำหนดและการเชื่อมต่อ API (API Contracts & Specifications)

เอกสารนี้ระบุข้อกำหนดของ API (API Contracts), โครงสร้าง Request/Response, การจัดการข้อผิดพลาด (Error Handling), และการสื่อสารระหว่างบริการของ **InterviewX DataHub** อ้างอิงสถาปัตยกรรมจาก [`02-ARCHITECTURE.md`](file:///Users/mac/Desktop/interviewx-datahub/context/02-ARCHITECTURE.md)

---

## 1. หลักการออกแบบ API (API Design Principles)

1. **สถาปัตยกรรมแบบ RESTful**: ใช้ HTTP Verbs (GET, POST, PUT, PATCH, DELETE) อย่างถูกต้องตามมาตรฐาน
2. **การตรวจสอบความถูกต้องของข้อมูล (Strict Schema Validation)**:
   - ฝั่ง Next.js ใช้ **Zod** ในการ Validate Form Input
   - ฝั่ง NestJS ใช้ **DTOs (Data Transfer Objects)** ร่วมกับ `class-validator` และ `class-transformer`
   - ฝั่ง FastAPI ใช้ **Pydantic v2 Models** สำหรับ Internal Endpoints
3. **โครงสร้าง Response มาตรฐาน (Standard Response Envelope)**:
   ```json
   {
     "success": true,
     "data": {},
     "meta": {
       "page": 1,
       "limit": 20,
       "total": 100
     }
   }
   ```
4. **โครงสร้างข้อผิดพลาดมาตรฐาน (Standard Error Response)**:
   ```json
   {
     "success": false,
     "error": {
       "code": "VALIDATION_FAILED",
       "message": "ข้อมูลนำเข้าไม่ถูกต้องตามรูปแบบที่กำหนด",
       "details": [
         {
           "field": "file_size",
           "message": "ขนาดไฟล์ต้องไม่เกิน 25MB"
         }
       ]
     },
     "timestamp": "2026-11-01T10:00:00.000Z"
   }
   ```

---

## 2. API ระหว่าง Next.js และ NestJS (Public / Client API)

ทุก Endpoint ขึ้นต้นด้วย `/api/v1` และต้องการ Header: `Authorization: Bearer <JWT_TOKEN>` (ยกเว้น Auth API)

### 2.1 การยืนยันตัวตน (Authentication)
- `POST /api/v1/auth/login`: ตรวจสอบอีเมล/รหัสผ่าน และคืนค่า Access Token (JWT)
- `POST /api/v1/auth/register`: ลงทะเบียนผู้ใช้ใหม่ (กำหนดสิทธิ์เริ่มต้นแบบ least-privilege เป็น `VIEWER`)
- `POST /api/v1/auth/dev/switch-role`: สลับบทบาทเฉพาะในโหมด Development (ถูกบล็อกเมื่อ `NODE_ENV=production`)
- `GET /api/v1/auth/me`: ข้อมูลโปรไฟล์ของผู้ใช้งานปัจจุบันและสิทธิ์ (Roles)
- `GET /api/v1/health`: ตรวจสอบสถานะระบบ (Public)

### 2.2 การจัดการความยินยอมและ PII Vault (`consent` / `consents`)
- `POST /api/v1/consent`, `GET /api/v1/consent`, `GET /api/v1/consent/:id`: สร้างและตรวจสอบ ConsentRecord
- `POST /api/v1/consent/onboard-real-cv`: นำเข้าเอกสารจริงพร้อม Subject และ Consent Verification
- `POST /api/v1/consent/:id/revoke`: เพิกถอนความยินยอมและสั่งลบข้อมูลแบบ 2-Phase Cascade
- `GET /api/v1/consent/pii-vault/:documentId`, `GET /api/v1/consent/pii-vault/access-logs`: ดูข้อมูล PII ที่ถอดรหัส (เฉพาะ `ADMIN`) และดู Access Logs
- `POST /api/v1/consent/authorization/check`, `GET /api/v1/consent/authorization/logs`: ตรวจสอบ Purpose Limitation และดูบันทึกการตัดสินใจ

### 2.3 การจัดการเอกสารเรซูเม (Document Management)
- `POST /api/v1/documents/upload`, `POST /api/v1/documents/upload-multiple`: อัปโหลดเอกสารเดี่ยวหรือหลายไฟล์ (`PDF`, `DOCX`, `XLSX`, `PPTX`, `PNG`, `JPG`)
- `GET /api/v1/documents`, `GET /api/v1/documents/:id`, `DELETE /api/v1/documents/:id`: ค้นหา ดูรายละเอียด และ Soft Delete เอกสาร
- `GET /api/v1/documents/:id/raw`: ดาวน์โหลด/ดูไฟล์ต้นฉบับ (หรือ Dynamic PDF สำหรับเอกสารสังเคราะห์)
- `GET /api/v1/documents/:id/provenance`, `GET /api/v1/documents/:id/quality`: ดู Provenance รายฟิลด์และผล Quality Validation 5 ระดับ
- `GET /api/v1/documents/:id/eligibility`, `POST /api/v1/documents/:id/eligibility`, `GET /api/v1/documents/training-eligibility/records`: ตรวจสอบและจัดการสิทธิ์การนำไปเทรน
- `POST /api/v1/documents/:id/reclassify`, `DELETE /api/v1/documents/synthetic/clear`: จัดประเภทเอกสารใหม่และล้างเอกสารสังเคราะห์

### 2.4 การตรวจสอบและรับรองข้อมูล (Annotation & QA)
- `POST /api/v1/documents/:id/review`: ส่งผลตรวจ (`APPROVED`, `REJECTED`, `NEEDS_CORRECTION`) พร้อม `corrections` และ `reviewNotes`

### 2.5 การสร้างข้อมูลสังเคราะห์และ Taxonomy (`synthetic` & `taxonomy`)
- `POST /api/v1/synthetic/universal/preview`, `POST /api/v1/synthetic/universal/jobs`, `POST /api/v1/synthetic/jobs`, `GET /api/v1/synthetic/jobs`, `GET /api/v1/synthetic/jobs/:id`: สร้างและติดตามงานสังเคราะห์ 10 มิติ
- `GET /api/v1/synthetic/records`, `GET /api/v1/synthetic/records/:id`, `PATCH /api/v1/synthetic/records/:id/review`, `DELETE /api/v1/synthetic/records/clear`: จัดการและ Review ระเบียนข้อมูลสังเคราะห์
- `GET/POST/DELETE /api/v1/taxonomy/...`: จัดการ `industries`, `professions`, `interview-categories`, `interview-formats`, `seniority-levels`, `skills` และความสัมพันธ์แบบ Many-to-Many (`/link/*`)

### 2.6 การส่งออกชุดข้อมูล การเทรน คิวงาน และสถิติ (`datasets`, `training`, `queues`, `analytics`)
- `POST /api/v1/datasets/export` (หรือ `/datasets/exports`), `GET /api/v1/datasets/exports`, `GET /api/v1/datasets/exports/:id/download`, `GET /api/v1/datasets/exports/:id/manifest`, `GET /api/v1/datasets/exports/:id/file`: ส่งออกชุดข้อมูล ดาวน์โหลด และดู Manifest
- `POST /api/v1/training/jobs`, `GET /api/v1/training/jobs`, `GET /api/v1/training/jobs/:id`, `POST /api/v1/training/jobs/:id/trigger`: สร้างและสั่งรันงาน Fine-tuning (`DRY_RUN` / `REAL_TRAINING`)
- `POST /api/v1/training/models`, `GET /api/v1/training/models`, `PATCH /api/v1/training/models/:id/promote`, `GET /api/v1/training/models/active`: จัดการทะเบียนโมเดลและ 8-Point Production Gate
- `GET /api/v1/queues/metrics`, `GET /api/v1/queues/:queueName/jobs/:jobId`: ติดตามสถานะ BullMQ และ Redis
- `GET /api/v1/analytics/bias-distribution`, `GET /api/v1/analytics/system-metrics`, `GET /api/v1/analytics/audit-logs`: ดูดัชนีความหลากหลาย สถิติ Latency และ Audit Logs

### 2.7 ระบบ Authentic DataHub (`/api/v1/authentic`)
- `GET/POST /api/v1/authentic/datasets`, `GET /api/v1/authentic/datasets/:id`: จัดการ Authentic Dataset แยกตาม Track RBAC
- `GET/POST /api/v1/authentic/sources`, `GET/POST /api/v1/authentic/sources/:sourceId/license-reviews`: ลงทะเบียนแหล่งข้อมูลจริงและพิจารณา Dual-Flag License Review (เฉพาะ `ADMIN`)
- `POST /api/v1/authentic/datasets/:id/versions/draft`, `POST /api/v1/authentic/versions/:versionId/sync`, `GET/POST /api/v1/authentic/sync-jobs/:jobId(/recover)`, `POST /api/v1/authentic/versions/:versionId/approve-for-freeze`, `POST /api/v1/authentic/versions/:versionId/freeze`, `GET /api/v1/authentic/versions/:versionId/manifest`: วงจร Sync, Checkpoint Recovery และ Version Freeze
- `GET /api/v1/authentic/records/commercial`, `GET /api/v1/authentic/records/research`, `POST /api/v1/authentic/records/:recordId/assign-annotator`, `PATCH /api/v1/authentic/records/:recordId/review`: ตรวจทานระเบียนข้อมูลจริงแยก Track A / Track B
- `POST /api/v1/authentic/exports/commercial/evaluate`, `POST /api/v1/authentic/exports/research/evaluate`: ประเมินสิทธิ์ก่อน Export แยก Track
- `GET /api/v1/authentic/governance/audit-logs`, `POST /api/v1/authentic/governance/roles`, `GET /api/v1/authentic/governance/storage-posture`: ตรวจสอบ Governance Audit Logs, สิทธิ์ Role และสถานะ Dual-IAM Storage Isolation

---

## 3. สัญญาระหว่างบริการ NestJS และ FastAPI (Internal Service API)

การเรียกใช้งานเป็นแบบ Internal Network เท่านั้น โดยมี Header: `X-Internal-Service-Key: <SECRET_KEY>`

### 3.1 การสกัดข้อความจากเอกสาร (Raw Text Parsing)
- `POST /internal/v1/parser/extract-text`:
  - **Request Body**:
    ```json
    {
      "storage_bucket": "raw-documents",
      "storage_key": "2026/11/abc-123.pdf",
      "file_type": "PDF"
    }
    ```
  - **Response 200 OK**:
    ```json
    {
      "raw_text": "John Doe\nSoftware Engineer...",
      "page_count": 2,
      "extracted_metadata": {
        "author": "John Doe",
        "created_date": "2026-01-10"
      }
    }
    ```

### 3.2 การแปลงข้อความเป็นโครงสร้างข้อมูลเรซูเม (Profile Structuring)
- `POST /internal/v1/parser/extract-profile`:
  - **Request Body**:
    ```json
    {
      "raw_text": "...",
      "document_id": "uuid-here"
    }
    ```
  - **Response 200 OK**:
    ```json
    {
      "structured_data": {
        "summary": "...",
        "skills": ["NestJS", "FastAPI"],
        "experiences": [],
        "educations": []
      },
      "pii_extracted": {
        "full_name": "John Doe",
        "email": "john@example.com",
        "phone": "+66812345678"
      },
      "provenance": {
        "skills": [{"term": "NestJS", "char_offset": [120, 126]}]
      },
      "confidence_score": 0.94,
      "extractor_version": "gemini-flash-extractor-v1.0"
    }
    ```

### 3.3 การสร้างข้อมูลสังเคราะห์และบริการเอกสาร (`synthetic` & `parser`)
- `POST /internal/v1/parser/render-pdf`: แปลงข้อมูลโปรไฟล์ JSON เป็นไฟล์ PDF Unicode (รองรับภาษาไทย)
- `POST /internal/v1/parser/classify`: จำแนกประเภทเอกสาร 13 หมวดหมู่
- `POST /internal/v1/synthetic/generate-batch`: สร้างโปรไฟล์สังเคราะห์แบบกลุ่ม
- `POST /internal/v1/synthetic/generate-universal-batch`: คืนค่ารายการข้อมูลสังเคราะห์ 10 มิติที่ผ่านการตรวจสอบ Pydantic Schema
- `POST /internal/v1/synthetic/validate-consistency`: ตรวจสอบความสอดคล้องข้ามเอกสาร (Timeline, Skill Alignment, Role Responsibility)

### 3.4 การนำเข้าและตรวจสอบข้อมูลจริง (`authentic`)
- `POST /internal/v1/authentic/ingest`: ตรวจสอบ SHA-256 และสกัด/ปรับมาตรฐานไฟล์จาก S3 (`CSV`, `JSON`, `JSONL`, `PDF`, `HTML`, `XML`, `ZIP_CSV`) โดยรักษา `original_text` ตามต้นฉบับและแยก Quarantine
- `POST /internal/v1/authentic/validate`: ตรวจสอบ Schema, Quarantine และ Track Isolation ของ Processed JSONL ใน S3
- `GET /internal/v1/authentic/jobs/{job_id}`: ตรวจสอบสถานะงาน Authentic Ingestion

### 3.5 การฝึกสอนและประเมินผลโมเดล (`training`)
- `POST /internal/v1/training/run-finetuning`: สร้าง PEFT LoRA/QLoRA config, ตรวจ Zero-PII JSONL และรันโหมด `DRY_RUN` หรือส่งต่อ `REAL_TRAINING` ไปยัง GPU worker / OpenAI
- `POST /internal/v1/training/evaluate-model`: ประเมินผลโมเดลแบบ Fail-Closed (รองรับ `GPU_TRAINING_WORKER_URL/v1/evaluate` หรือตรวจ `generated_outputs` จริง)
- `GET /health`: ตรวจสอบสถานะ FastAPI AI Service

### 3.6 ระบบวิเคราะห์คุณภาพข้อมูลแท้ (`quality` — Stages 2–5)
- **Language Consistency**:
  - `GET /internal/v1/quality/language-policies`
  - `POST /internal/v1/quality/validate-language` / `POST /internal/v1/quality/validate-record-language` / `POST /internal/v1/quality/validate-language-batch`
- **Exact & Lexical Similarity**:
  - `GET /internal/v1/quality/similarity-config`
  - `POST /internal/v1/quality/detect-similarity`
- **Semantic Similarity, Embeddings & Intent/Competency**:
  - `GET /internal/v1/quality/embedding-providers`
  - `POST /internal/v1/quality/embeddings/generate`
  - `POST /internal/v1/quality/semantic-similarity`
  - `POST /internal/v1/quality/analyze-intent-competency`
- **8-Dimension Diversity Analysis**:
  - `GET /internal/v1/quality/diversity-config`
  - `POST /internal/v1/quality/analyze-diversity`

### 3.7 Authentic Quality Governance & Readiness APIs (NestJS Public REST — Prefix `/api/v1/authentic`)
Endpoints ฝั่ง NestJS ที่ควบคุมด้วย 6-Role Track-Isolated RBAC (`AuthenticPermissionsGuard`):
- **Stage 2 — Language & Derived Records**:
  - `POST /authentic/quality/language/validate`, `GET /authentic/quality/language/flags`, `PATCH /authentic/quality/language/flags/:flagId/review`
  - `POST /authentic/records/:recordId/derived`, `GET /authentic/records/:recordId/derived`, `PATCH /authentic/derived-records/:derivedId/review`
  - `POST /authentic/quality/language/evaluate-synthetic` (Read-only `SYNTHETIC_DIAGNOSTIC_ONLY`)
- **Stage 3 & 4 — Similarity, Embeddings & Intent**:
  - `POST /authentic/quality/similarity/detect`, `GET /authentic/quality/similarity/pairs`, `PATCH /authentic/quality/similarity/pairs/:pairId/review`
  - `POST /authentic/quality/semantic/detect`, `GET /authentic/quality/embeddings/cache-summary`
  - `POST /authentic/quality/intent-competency/analyze`, `GET /authentic/quality/intent-competency`, `PATCH /authentic/quality/intent-competency/:analysisId/review`
- **Stage 5 — 8-Dimension Diversity**:
  - `POST /authentic/quality/diversity/analyze`, `GET /authentic/quality/diversity/assessments`, `GET /authentic/quality/diversity/assessments/:assessmentId/findings`, `PATCH /authentic/quality/diversity/findings/:findingId/review`
- **Stage 6 — Central Quality Assessment & Human Review**:
  - `POST /authentic/quality/assessments/run`, `GET /authentic/quality/assessments`, `GET /authentic/quality/assessments/:assessmentId`
  - `POST /authentic/quality/assessments/:assessmentId/assign-reviewer` (`ADMIN` only), `PATCH /authentic/quality/assessments/:assessmentId/review`
- **Stage 7 & M4 — Readiness & Frozen Manifest Audit**:
  - `POST /authentic/quality/readiness/evaluate`, `GET /authentic/quality/readiness`
  - `GET /authentic/versions/:versionId/manifest` (คืนค่า Frozen Manifest พร้อม `quality_evidence_snapshot` และผลตรวจ `manifest_integrity_hash`)
  - `GET /authentic/governance/audit-logs` (`ADMIN` / `AUDITOR` only)

---

## 4. รหัสสถานะ HTTP (Standard HTTP Status Codes)

- `200 OK`: คำขอสำเร็จ
- `201 Created`: สร้าง Resource สำเร็จ
- `202 Accepted`: รับคำขอเข้าคิวเพื่อประมวลผลเบื้องหลังเรียบร้อยแล้ว
- `400 Bad Request`: รูปแบบข้อมูลไม่ถูกต้อง หรือ Validation ล้มเหลว
- `401 Unauthorized`: ไม่ได้ส่ง Token หรือ Token หมดอายุ
- `403 Forbidden`: สิทธิ์การใช้งานไม่เพียงพอ (เช่น Annotator พยายาม Trigger Dataset Export)
- `404 Not Found`: ไม่พบ Resource ที่ต้องการ
- `422 Unprocessable Entity`: ข้อมูลถูกต้องตาม Schema แต่ไม่ผ่านเงื่อนไขทางธุรกิจ
- `500 Internal Server Error`: ข้อผิดพลาดภายในระบบ

---

## 5. ข้อสมมติฐานหลัก (Explicit Assumptions)

1. **Internal API Authentication**: สันนิษฐานว่าการสื่อสารระหว่าง NestJS และ FastAPI อยู่บนเครือข่ายปิด จึงใช้ Shared Secret Key ผ่าน HTTP Header ก่อนในระยะเริ่มต้น
2. **DTO Consistency**: โครงสร้างฟิลด์ของ Profile ต้องตรงกันระหว่าง Pydantic Model ใน FastAPI และ Zod/TypeScript Type ใน NestJS/Next.js

---

## 6. ประเด็นที่ยังค้างการตัดสินใจ (Unresolved Decisions)

1. **การดาวน์โหลดไฟล์ขนาดใหญ่ (Streaming vs Presigned URL)**: การดาวน์โหลด Dataset Export ขนาดใหญ่ ควรให้ดาวน์โหลดผ่าน NestJS Proxy Stream หรือให้ดาวน์โหลดตรงจาก MinIO ผ่าน Presigned URL
   - *ข้อเสนอแนะ*: ใช้ MinIO Presigned URL เพื่อไม่ให้ Memory ของ NestJS แบกรับภาระ
2. **gRPC Protocol**: ในอนาคตหากความถี่ในการเรียกงานระหว่าง NestJS และ FastAPI มีปริมาณมหาศาล ควรพิจารณาเปลี่ยนจาก Internal REST HTTP/1.1 เป็น gRPC หรือไม่

---

## 9. Single Job Domain Dataset Governance APIs (`DS01–DS06` & Core Bundles)

### 9.1 NestJS Public / Internal REST Endpoints (`/api/v1/interview-datasets`, Bearer JWT + RBAC)
| Method | Path | Permitted Roles | Description |
|---|---|---|---|
| `GET` | `/api/v1/interview-datasets/policy` | `ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `AUDITOR`, `VIEWER` | ดึง Active Domain Policy, `qual-policy-2.0.0` (12 มิติ) และสรุปจำนวน `DS01–DS06` |
| `GET` | `/api/v1/interview-datasets/:family` | `ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `AUDITOR` | ดึงรายการข้อมูลในกลุ่ม `DS01_ROLE_COMPETENCY` ถึง `DS06_EVALUATION_CASE` |
| `POST` | `/api/v1/interview-datasets/ds01`..`ds06` | `ADMIN`, `ML_ENGINEER`, `ANNOTATOR` (`ds04`: `ADMIN`/`ML_ENGINEER`) | สร้างรายการข้อมูลใหม่ (เริ่มที่ `NORMALIZED`, `DS06.isGoldStandard=false` เสมอ) |
| `POST` | `/api/v1/interview-datasets/:family/:id/validate` | `ADMIN`, `ML_ENGINEER`, `ANNOTATOR` | รัน Automated Validation Gate (`VALIDATED` / `NEEDS_REVISION`, ห้าม Auto-Approve) |
| `POST` | `/api/v1/interview-datasets/:family/:id/expert-review` | `ADMIN`, `ANNOTATOR` | ส่งผลการตรวจสอบโดยผู้เชี่ยวชาญ 7 ข้อ (`APPROVED` / `NEEDS_REVISION` / `REJECTED`) |
| `GET` | `/api/v1/interview-datasets/bundles` | `ADMIN`, `ML_ENGINEER`, `AUDITOR` | ดูรายการ 7-File Core Bundles ที่ส่งออกแล้ว |
| `POST` | `/api/v1/interview-datasets/bundles/export` | `ADMIN`, `ML_ENGINEER` | ส่งออก Fail-Closed 7-File Core Bundle + `dataset_manifest.json` (SHA-256) |
| `POST` | `/api/v1/interview-datasets/bundles/:id/verify` | `ADMIN`, `ML_ENGINEER`, `AUDITOR` | ตรวจสอบ Canonical `manifest_integrity_hash` |
| `POST` | `/api/v1/interview-datasets/bundles/:id/rollback` | `ADMIN` | Deprecate/Rollback Bundle พร้อมบันทึก `AuditLog` |

### 9.2 FastAPI Internal Endpoints (`/internal/v1/interview-datasets`, `x-internal-service-key`)
- `GET /internal/v1/interview-datasets/prompts` — แสดงรายการ Prompt Registry และ SHA-256 `prompt_hash`
- `POST /internal/v1/interview-datasets/validate-bundle` — ตรวจสอบความสอดคล้องของชุด `DS01–DS06` (Competency, 4-Dim Rubric, Duplicates, Leakage)
- `POST /internal/v1/interview-datasets/calibrate-nfr02` — คำนวณ Pearson `r` และ `MAE` บน `DS06` เทียบเกณฑ์ `NFR02` (`>= 0.70`, `<= 15`)
- `POST /internal/v1/interview-datasets/draft-item` — ช่วยร่าง `DS03`/`DS05` ผ่าน Option A `BaseLlmProvider` (บังคับ `review_status: "PENDING_REVIEW"` เสมอ)

---

## 10. Multi-Dimensional Evaluation, Ingestion, Dedup, Coverage & 5 AI Export Profile APIs

### 10.1 NestJS Public REST Endpoints (`/api/v1/interview-governance`, Bearer JWT + RBAC)
| Method | Path | Permitted Roles | Description |
|---|---|---|---|
| `GET` | `/api/v1/interview-governance/library` | `ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `AUDITOR`, `VIEWER` | ดึงคลังมิติ (17+), สมรรถนะ, กรอบการประเมิน (STAR + Non-STAR) และ Flexible Rubrics |
| `POST` | `/api/v1/interview-governance/library/seed-baseline` | `ADMIN`, `ML_ENGINEER` | สร้างชุดมาตรฐานเริ่มต้นแบบ Idempotent (17 มิติ, 9 กรอบ, 3 Flexible Rubrics, 6 สมรรถนะ) |
| `POST` | `/api/v1/interview-governance/dimensions` | `ADMIN`, `ML_ENGINEER` | เพิ่มมิติการประเมินใหม่โดยไม่ต้องแก้ Schema |
| `POST` | `/api/v1/interview-governance/competencies` | `ADMIN`, `ML_ENGINEER`, `ANNOTATOR` | เพิ่มสมรรถนะใหม่พร้อม Indicators และ Version |
| `POST` | `/api/v1/interview-governance/frameworks` | `ADMIN`, `ML_ENGINEER` | เพิ่ม Evaluation Framework (STAR หรือ Non-STAR) |
| `POST` | `/api/v1/interview-governance/rubrics` | `ADMIN`, `ML_ENGINEER` | สร้าง Flexible Rubric แยกสเกลคะแนน เกณฑ์ น้ำหนัก และเงื่อนไขผ่าน |
| `POST` | `/api/v1/interview-governance/questions/:id/evaluation-links` | `ADMIN`, `ML_ENGINEER`, `ANNOTATOR` | เชื่อมโยงคำถามกับ Competencies, Frameworks, Rubrics และ Expected Signals (6 ประเภท) |
| `POST` | `/api/v1/interview-governance/ingestion/batches` | `ADMIN`, `ML_ENGINEER`, `ANNOTATOR` | นำเข้าชุดคำถาม CSV/JSON/JSONL/XLSX/API พร้อม Normalization (NFC) และ Quarantine |
| `GET` | `/api/v1/interview-governance/ingestion/batches` | `ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `AUDITOR` | ดูประวัติรอบการนำเข้า |
| `GET` | `/api/v1/interview-governance/ingestion/quarantine` | `ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `AUDITOR` | ดูรายการแถวที่ถูกกักกันพร้อมเหตุผล Validation Errors |
| `POST` | `/api/v1/interview-governance/deduplication/scan` | `ADMIN`, `ML_ENGINEER` | รันสแกน Deduplication หลายระดับ + Role-Masked Generic Template Detection |
| `GET` | `/api/v1/interview-governance/deduplication/findings` | `ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `AUDITOR` | ดูผลการตรวจซ้ำและคำถามเทมเพลตทั่วไป |
| `POST` | `/api/v1/interview-governance/deduplication/findings/:id/review` | `ADMIN`, `ANNOTATOR` | บันทึกผลตรวจทาน Deduplication โดยผู้เชี่ยวชาญ |
| `GET` | `/api/v1/interview-governance/coverage` | `ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `AUDITOR`, `VIEWER` | วิเคราะห์ความครอบคลุมหลายมิติและ Actionable Coverage Gaps |
| `GET` | `/api/v1/interview-governance/reviews/export-csv` | `ADMIN`, `ANNOTATOR`, `ML_ENGINEER` | ส่งออกใบงานตรวจทาน SME แบบ CSV |
| `POST` | `/api/v1/interview-governance/reviews/import-csv` | `ADMIN`, `ANNOTATOR` | นำเข้าผลตรวจทาน CSV แบบตรวจสอบความถูกต้องและบังคับ Separation of Duties |
| `GET` | `/api/v1/interview-governance/ai-exports` | `ADMIN`, `ML_ENGINEER`, `AUDITOR` | ดูประวัติการส่งออก AI แยก 5 โปรไฟล์พร้อม Dataset Card |
| `POST` | `/api/v1/interview-governance/ai-exports` | `ADMIN`, `ML_ENGINEER` | ส่งออกชุดข้อมูล AI (`RAG_KNOWLEDGE`, `QUESTION_GENERATION`, `ANSWER_EVALUATION`, `FEEDBACK_GENERATION`, `FINE_TUNING`) เฉพาะ Approved + Zero-PII |

### 10.2 FastAPI Internal Endpoints (`/internal/v1/interview-datasets`, `x-internal-service-key`)
- `POST /internal/v1/interview-datasets/evaluate-evidence` — สกัดและจำแนก Evidence Signals (`POSITIVE`, `NEGATIVE`, `MISSING`, `WEAK`, `STRONG`, `UNSUPPORTED_CLAIM`) รองรับ STAR + Non-STAR และไม่เดาหลักฐานที่ไม่มีในคำตอบ
- `POST /internal/v1/interview-datasets/deduplicate` — ตรวจคำถามซ้ำหลายระดับ + Role-Masked Generic Template Detection ฝั่ง Python AI Service

## 11. Supported GPU base models

Authenticated `GET /api/v1/models/supported` returns
`{ default_base_model, models: [{ id, label, tag, min_vram, provider, method }] }`.
The five GPU model IDs are Typhoon 2 8B, Gemma 2 9B 4-bit, Gemma 3 12B,
Llama 3.1 8B 4-bit and Qwen 2.5 7B 4-bit. Display metadata lives in
`apps/backend/src/training/supported-models.ts`; FastAPI and the standalone GPU
worker validate their deployment-local ID lists, with a regression test checking
that those lists match. Registry membership describes supported configuration,
not live GPU availability; provider readiness remains at `/training/providers`.

`POST /api/v1/training/jobs` accepts `base_model`, defaulting to
`scb10x/llama3.1-typhoon2-8b-instruct`. The legacy `baseModel` field remains
accepted and takes precedence. Stored job/model responses keep `baseModel`.
Legacy `Qwen/Qwen2.5-7B-Instruct` and `meta-llama/Llama-3.1-8B-Instruct` inputs
normalize to their registered Unsloth 4-bit IDs. Existing explicitly listed
OpenAI/Gemini cloud models remain accepted on their separate provider paths.
Unsupported names fail validation (NestJS 400 / FastAPI and GPU worker 422).

The selected ID travels unchanged from NestJS to FastAPI and on to the GPU
worker's `/v1/train` and `/v1/generate`. FastAPI training, compare and benchmark
requests default to Typhoon when `base_model` is omitted. NestJS compare and
benchmark requests accept an optional `base_model`; omission uses the registered
model's stored base to preserve adapter identity, and a conflicting override is
rejected. GPU adapters are never evaluated against a different requested base.

The dataset page loads the registry for both training selectors, initializes the
selection from `default_base_model`, and shows the selected language tag and GPU
memory recommendation. Registry load failures show a retry action and block
job submission. VRAM values are configuration guidance, not a guarantee that a
particular dataset, context length or batch size will fit.
