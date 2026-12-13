# 10. กลยุทธ์การทดสอบและการประกันคุณภาพ (Testing & Quality Assurance Strategy)

เอกสารนี้ระบุมาตรฐาน กลยุทธ์การทดสอบ (Testing Strategy), เครื่องมือ และเกณฑ์การผ่านคุณภาพ (Quality Gates) สำหรับทุกส่วนประกอบของ **InterviewX DataHub** อ้างอิงสถาปัตยกรรมจาก [`02-ARCHITECTURE.md`](file:///Users/mac/Desktop/interviewx-datahub/context/02-ARCHITECTURE.md) และความปลอดภัยจาก [`08-SECURITY-PRIVACY.md`](file:///Users/mac/Desktop/interviewx-datahub/context/08-SECURITY-PRIVACY.md)

---

## 1. พีระมิดการทดสอบ (Testing Pyramid & Scope)

```mermaid
flowchart TD
    E2E["1. End-to-End Tests (Playwright)<br/>การทดสอบโฟลว์ผู้ใช้: Upload -> Review -> Export"]
    Integration["2. Integration Tests (Supertest, Pytest, Testcontainers)<br/>ทดสอบการเชื่อมต่อระหว่าง Service, DB, Redis, MinIO"]
    DataQuality["3. Data Quality & Pipeline Tests (Pydantic, Assertion Suites)<br/>ทดสอบ Zero PII Leakage, ความถูกต้องของ Schema, ความสอดคล้องของช่วงเวลา"]
    Unit["4. Unit Tests (Vitest / Jest, Pytest)<br/>ทดสอบฟังก์ชันย่อย, ตรรกะคำนวณ, DTO Validation, Text Parsing"]

    Unit --> DataQuality --> Integration --> E2E
```

---

## 2. เครื่องมือและกรอบการทดสอบ (Testing Frameworks)

| ส่วนประกอบ (Component) | เครื่องมือทดสอบหลัก | ขอบเขตการทดสอบ |
| :--- | :--- | :--- |
| **Frontend (Next.js)** | TypeScript (`tsc --noEmit`), ESLint (`next lint`), Production Build (`next build`) | Type Safety, Linting และ App Router Route Compilation |
| **Backend (NestJS)** | **Bun Test (`bun test src/`)**, `tsc --noEmit`, ESLint | 22 test files: Auth/RBAC Guards, PII Vault, Consent Revocation, File Validator, Export Gate, Training & Model Registry, Authentic DataHub (M1–M4) |
| **AI Service (FastAPI)** | **Pytest (`pytest`)**, HTTPX | 7 test files: Parser/Unicode PDF, Deep Extraction, Consistency Engine, Universal Generator, Training Runner, Authentic Pipeline M3 |
| **Authentic Pipeline Scripts** | **Pytest (`test_pipeline_invariants.py`)** | Track A vs Track B isolation, Class E blocking, SHA-256 verification |
| **ฐานข้อมูลและคลังไฟล์ (Live Verification)** | Dockerized PostgreSQL 16, Redis 7, SeaweedFS S3 (Dual-IAM) | Prisma Migrations, CHECK Constraints, Immutability Triggers, S3 `403 AccessDenied` Isolation, E2E HTTP Smoke (V1–V4) |

---

## 3. กรณีทดสอบวิกฤต (Critical Test Scenarios)

เพื่อตอบสนองกฎใน [`AGENTS.md`](file:///Users/mac/Desktop/interviewx-datahub/AGENTS.md) ต้องมีชุดการทดสอบอัตโนมัติสำหรับกรณีสำคัญดังนี้:

### 3.1 การทดสอบป้องกัน PII รั่วไหล (Zero PII Leakage Test)
- **วัตถุประสงค์**: รับประกันว่าไม่มีข้อมูลส่วนบุคคลหลุดรอดไปยัง Dataset สำหรับเทรนโมเดล
- **วิธีการ**:
  - เตรียมชุดข้อมูลทดสอบที่มีข้อมูลจำลองใน `PiiVault` (ชื่อจริง, เบอร์โทร, อีเมล)
  - สั่งรันฟังก์ชัน Export Dataset
  - ตรวจสอบไฟล์ `.jsonl` ผลลัพธ์ด้วย Regex และ Assertion ให้มั่นใจว่าไม่พบคีย์หรือค่าของ PII ใดๆ ปรากฏในไฟล์

### 3.2 ความคงทนของการระบุข้อมูลสังเคราะห์ (Synthetic Tagging Immutability Test)
- **วัตถุประสงค์**: รับประกันว่าข้อมูลสังเคราะห์จะไม่ถูกดัดแปลงเป็นข้อมูลจริง
- **วิธีการ**:
  - ส่งคำขอ PATCH/PUT ไปยัง NestJS API เพื่อพยายามแก้ `is_synthetic` จาก `true` เป็น `false`
  - ยืนยันว่าระบบต้องตอบกลับด้วย HTTP 400 หรือ 403 และค่าในฐานข้อมูลยังคงเป็น `true`

### 3.3 การถอนความยินยอมและการลบข้อมูลจริง (Consent Revocation Flow Test)
- **วัตถุประสงค์**: ตรวจสอบกระบวนการทำลายข้อมูลตามสิทธิ์ PDPA
- **วิธีการ**:
  - สร้าง `Document` และ `PiiVault` พร้อมอัปโหลดไฟล์จำลองลง MinIO
  - เรียกใช้ฟังก์ชันเพิกถอนความยินยอม (`revokeConsent`)
  - ยืนยันว่าระเบียนใน `PiiVault` ถูกลบ (Hard Deleted), ไฟล์ใน MinIO ถูกทำลาย, และสถานะถูกปรับเป็นเพิกถอนแล้ว

### 3.4 การทดสอบความทนทานของไปป์ไลน์และการลองซ้ำ (Idempotency & Retry Test)
- **วัตถุประสงค์**: ทดสอบว่าคิวงานสามารถรับมือกับความล้มเหลวชั่วคราวได้
- **วิธีการ**:
  - จำลองความล้มเหลวของ External LLM API (ส่งคืน HTTP 429 หรือ 500)
  - ตรวจสอบว่าระบบมี Exponential Backoff Retry ตามจำนวนที่กำหนด
  - หากเกินจำนวนครั้ง งานต้องถูกส่งเข้า Dead Letter Queue (DLQ) โดยไม่มีข้อมูลขยะค้างในระบบ

### 3.5 การทดสอบ Authentic DataHub & Track Isolation
- **วัตถุประสงค์**: ยืนยันว่า Class E ถูกบล็อกถาวร, Track A (`TRACK_A_COMMERCIAL`) และ Track B (`TRACK_B_RESEARCH_ONLY`) แยกขาดจากกันทั้ง DB/RBAC/S3 และข้อมูลดิบไม่ถูกแก้ไข
- **ชุดทดสอบที่มีอยู่**:
  - Backend: `authentic-rbac.policy.spec.ts`, `authentic-permissions.guard.spec.ts`, `authentic-registry.service.spec.ts`, `authentic-license-review.service.spec.ts`, `authentic-record.repository.spec.ts`, `authentic-export-eligibility.service.spec.ts`, `authentic-sync-worker.service.spec.ts`, `authentic-version-freeze.service.spec.ts`, `authentic-storage.service.spec.ts`
  - AI Service & Pipeline: `test_authentic_pipeline_m3.py`, `data/authentic/scripts/test_pipeline_invariants.py`
  - Live Infrastructure Verification Report (V1–V4): [`12_live_verification_v1_v4_report.md`](../data/authentic/reports/12_live_verification_v1_v4_report.md)

---

## 4. ประตูตรวจสอบคุณภาพในกระบวนการ CI/CD (Quality Gates)

1. **Database Schema**: `cd apps/backend && bunx prisma validate`
2. **Linting & Type Checking**:
   - Backend: `cd apps/backend && bun run typecheck` และ `bun run lint`
   - Frontend: `cd apps/frontend && bun run typecheck` และ `bun run lint`
3. **Automated Tests**:
   - Backend: `cd apps/backend && bun test src/` (28 `*.spec.ts` files, 154 tests)
   - AI Service: `cd services/ai-service && python -m pytest -v` (80 tests across core + Stage 2–5 quality suites)
   - Authentic Pipeline Invariants: `PYTHONPATH=data/authentic/scripts python -m pytest -v data/authentic/scripts/test_pipeline_invariants.py`

### 4.1 บัญชีทดสอบครบทั้ง 6 บทบาท (Local / QA RBAC Test Accounts)
ใช้สำหรับทดสอบการทำงานจริงบน `http://localhost:3000/login` และทดสอบสิทธิ์ RBAC / Track A-B Isolation / Human Review บนหน้า `/quality` (**เฉพาะ Local / QA เท่านั้น ห้ามใช้ใน Production**):

| Role | Email | Password | User ID (สำหรับ Assign Reviewer) | ขอบเขตการทดสอบ |
| :--- | :--- | :--- | :--- | :--- |
| **ADMIN** | `qa-admin@interviewx.internal` | `InterviewX#Admin2026` | `8fd20148-f3fc-4566-a92a-307c243b5898` | สิทธิ์เต็ม Track A & B, PII Vault, Assign Reviewer, Admin Override, Audit Logs |
| **ML_ENGINEER** | `qa-ml@interviewx.internal` | `InterviewX#ML2026` | `e0fd9a47-cf26-417e-b3c6-f2063ae53b8a` | เฉพาะ Track A (Commercial), รันประเมิน/ส่งออก (ถูกบล็อก Track B & Audit Logs `403`) |
| **ANNOTATOR** | `qa-annotator@interviewx.internal` | `InterviewX#Anno2026` | `cc29a527-41c7-4554-a11f-a660a46c156c` | เฉพาะ Track A ที่ได้รับมอบหมาย, Human Review (ถูกบล็อก Track B & Override `403`) |
| **RESEARCHER** | `qa-researcher@interviewx.internal` | `InterviewX#Res2026` | `be867515-52b8-4dc1-8086-4ea90a6c5599` | เฉพาะ Track B (Research Only), รัน/ตรวจทาน Track B (ถูกบล็อก Track A `403`) |
| **AUDITOR** | `qa-auditor@interviewx.internal` | `InterviewX#Audit2026` | `ac1a96ac-4080-4f07-9154-03d611f9c180` | อ่านอย่างเดียว Track A & B, ตรวจ Frozen Manifest, ดู Audit Logs (ถูกบล็อก Write `403`) |
| **VIEWER** | `qa-viewer@interviewx.internal` | `InterviewX#View2026` | `4bf52032-13a9-40f7-8e13-137f5afaa039` | อ่านหน้าทั่วไป (ถูกบล็อก `/quality` และ Authentic Governance APIs `403`) |

---

## 5. ข้อสมมติฐานหลัก (Explicit Assumptions)

1. **Mocking External LLM ใน Unit/Integration Test**: ในการรัน Test อัตโนมัติบน CI จะทำการจำลองคำตอบของ LLM (Mock API Responses) เสมอ เพื่อประหยัดค่าใช้จ่ายและป้องกันความผันผวนของผลลัพธ์
2. **Local Test Containers**: การรัน Integration Test ในเครื่องนักพัฒนาจะใช้ Docker ในการรัน PostgreSQL, MinIO และ Redis ชั่วคราว

---

## 6. ประเด็นที่ยังค้างการตัดสินใจ (Unresolved Decisions)

1. **การทดสอบความถูกต้องของ LLM Extraction (LLM Output Evaluation)**: ควรใช้เกณฑ์ใดในการวัดผลการสกัดของ AI ในระดับ CI (เช่น การวัด Exact Match บน Benchmark Dataset 50 ตัวอย่าง หรือใช้ LLM-as-a-Judge)
2. **End-to-End Test Frequency**: ควรให้ Playwright E2E Tests รันในทุก Pull Request หรือรันเฉพาะก่อน Release รอบประจำสัปดาห์เนื่องจากใช้เวลาทำงานนาน
