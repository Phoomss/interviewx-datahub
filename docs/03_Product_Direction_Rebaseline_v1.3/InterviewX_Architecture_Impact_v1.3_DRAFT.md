# การวิเคราะห์ผลกระทบทางสถาปัตยกรรม 8 มิติ (Architecture Impact Analysis v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — Ready for Formal Team & Advisor Sign-off**  
> **หลักการสำคัญ (Part 5):** คงสถาปัตยกรรมเดิม 100% (`Next.js + NestJS Modular Monolith + FastAPI Stateless + PostgreSQL/Prisma + Redis/BullMQ + MinIO (R2) + Hosted LLM`) โดย **ห้ามเพิ่ม Microservices, Kubernetes, Vector Database หรือ Fine-tuning** และ **ห้ามแก้ไข Code, SQL DDL, Migration หรือ OpenAPI Contract จริง**

---

## 1. ตารางวิเคราะห์ผลกระทบ 8 มิติ (Part 5 Complete Matrix)

| มิติ (Dimension) | สถานะผลกระทบ | องค์ประกอบที่ได้รับผลกระทบ | รายละเอียดผลกระทบและแนวทางจัดการ |
|---|---|---|---|
| **1. Frontend Impact** | `Modified` | `apps/web` (Next.js) / `apps/mobile` (`Bonus`) | - R1 ส่งมอบเฉพาะ **Responsive Web** (`Desktop >=1024px`, `Tablet 768–1023px`, `Mobile Browser 360–767px`)<br>- ปรับ Onboarding/Profile (`FR02`) และ Interview Setup (`FR37`) เฉพาะ **Software Developer Intern** (4 ประเภทคำถาม)<br>- เพิ่ม Admin Cost Monitoring Dashboard (`FR38`) บน Web Console<br>- เลื่อนงาน `apps/mobile` (React Native/Expo) ไป **Bonus (`FR15-M`)** |
| **2. Backend Impact** | `Modified` | `apps/api` (NestJS) + `evaluation-worker` | - คง **Single Ownership ของ Core PostgreSQL** (NestJS Only)<br>- คง Transactional Outbox (`platform.outbox_events`), Idempotency (`platform.idempotency_keys`), Retry และ Session State Management<br>- เพิ่มการตรวจสอบ Daily Quota/Usage Limits (`FR38`) ก่อนสร้าง Evaluation Job<br>- เพิ่ม Cost & Token Ledger Writer ใน Evaluation Worker เพื่อบันทึกต้นทุนทุก Request/Retry |
| **3. AI Service Impact** | `Modified` | `apps/ai-service` (FastAPI Python) | - คงความเป้น **Stateless** 100% (รับ Payload ผ่าน HTTP เท่านั้น ห้ามต่อ PostgreSQL โดยตรง)<br>- ปรับ Prompt Template & Pydantic Output Schema ให้ประเมิน **5 มิติ** (Relevance, Structure, Logic, Completeness, **Technical Correctness** อิง `reference_knowledge` & `expected_concepts`) + STAR Guidance<br>- **ลบมิติ Confidence/Personality ออกเด็ดขาด (`C-07`)**<br>- คืนค่า `token_usage` (`prompt_tokens`, `completion_tokens`, `total_tokens`, `model_identifier`) ใน Response |
| **4. Database Impact** | `Pending Decision` | `001_core.sql` (6 Schemas) & `002_r3_services.sql` | - **โครงสร้างหลัก `No Change`:** 6 Schemas เดิมรองรับ R1 ได้ทันที<br>- **สิ่งที่รอตัดสินใจ (`OD-05`, `OD-06`):** (1) สเกล `evaluation.feedback.score` ใช้ `0–100` ตาม `CHECK (score BETWEEN 0 AND 100)` เดิม; (2) เสนอเพิ่มฟิลด์ใน Phase 2 สำหรับ Knowledge Metadata (`reference_knowledge`, `expected_concepts`, `expert_review_status`, `source_attribution`) ใน `content.question_bank` และฟิลด์/ตาราง `token_usage / estimated_cost` (`FR38`) — **ไม่แก้ SQL จริงในขั้นตอนนี้** |
| **5. API Contract Impact** | `Pending Decision` | `public-v1.openapi.yaml` & `internal-evaluation.openapi.yaml` | - คง Endpoints หลักทั้งหมดใน `public-v1.openapi.yaml`<br>- `internal-evaluation.openapi.yaml` (`POST /internal/v1/evaluate`): คงสเกล `0–100`; ใน Phase 2 เสนอเพิ่ม `referenceKnowledge`, `expectedConcepts` ใน `EvaluationRequest` และ `tokenUsage`, `starGuidance` ใน `EvaluationResult` (`OD-06`)<br>- เสนอ Admin Cost Endpoint (`GET /v1/admin/ai-costs`) เป็น `[PENDING APPROVAL]` |
| **6. Security Impact** | `No Change` | Auth, RBAC, PDPA, Guardrails | - คง Argon2id/bcrypt, JWT + HTTP-only Cookie, 5 Canonical Security Roles (`NFR19`), IDOR prevention, Append-only `consent_events` & `audit_log`, Prompt Injection Sanitizer (`NFR20`), และ Quota Abuse Protection |
| **7. Testing Impact** | `Modified` | `09_Testing_QA` & CI Quality Gates | - ลด E2E Test Matrix ใน R1 เหลือ Playwright Responsive Web (พัก Maestro Native Mobile ไป Bonus)<br>- แก้ไข `C-08`: ปรับ Latency DoD ใน Testing README จาก `800ms / 5s` เป็น **`NFR04` (`Non-AI P95 <= 2.0s / AI P95 <= 15.0s`)**<br>- เพิ่ม Contract Tests สำหรับ No-Confidence Guardrail (`C-07`) และ Cost/Quota Accounting (`FR38`) |
| **8. Infrastructure Impact** | `No Change` | Docker Compose & Managed Cloud | - คง Docker Compose (PostgreSQL 16+, Redis 7+, FastAPI, NestJS, Next.js) — **ไม่เพิ่ม K8s, Vector DB หรือ Fine-tuning Infrastructure**<br>- MinIO/S3 Audio pipeline พักไว้เปิดใช้งานจริงใน **R2** (Voice Interview) |

---

## 2. การตรวจสอบการละเมิด Architecture Invariants (Zero-Regression Checklist)

| Architecture Invariant (Part 5) | สถานะใน v1.3 DRAFT | หลักฐานยืนยัน |
|---|---|---|
| 1. Core PostgreSQL ownership remains with Core Backend | **PRESERVED (100%)** | NestJS Core & Worker เท่านั้นที่เชื่อมต่อ Core DB |
| 2. FastAPI AI Service does not directly access Core PostgreSQL | **PRESERVED (100%)** | ใช้ Stateless HTTP Contract (`/internal/v1/evaluate`) |
| 3. Preserve current DB ownership & service boundaries | **PRESERVED (100%)** | R3 `billing` & `research` ยังแยก Database อิสระ |
| 4. Preserve Transactional Outbox | **PRESERVED (100%)** | `platform.outbox_events` ยังอยู่ใน R1 Critical Path |
| 5. Preserve Idempotency & Retry mechanisms | **PRESERVED (100%)** | `Idempotency-Key` + Exponential Backoff + DLQ |
| 6. Preserve Session State & Background Job Reliability | **PRESERVED (100%)** | `evaluation.jobs` state machine (`D08`) ไม่เปลี่ยน |
| 7. Preserve AI Usage / Token / Cost Tracking | **ENHANCED (`FR38`)** | ยกระดับเป็น R1 Must Have ครบ 7 ด้าน |
| 8. No Microservices, K8s, Vector DB, or Fine-tuning added | **VERIFIED (0 Added)** | คง Modular Monolith + Hosted LLM API |
