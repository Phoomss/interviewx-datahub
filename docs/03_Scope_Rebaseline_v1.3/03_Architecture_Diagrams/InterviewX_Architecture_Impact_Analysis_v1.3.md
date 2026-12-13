# การวิเคราะห์ผลกระทบทางสถาปัตยกรรม ฐานข้อมูล และ API (Architecture, Database & API Impact Analysis v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL**  
> **ข้อกำหนดสำคัญ:** **ไม่มีการแก้ไข Source Code, SQL DDL (`001_core.sql`, `002_r3_services.sql`) หรือ OpenAPI Contract จริง** ในขั้นตอนนี้ เอกสารนี้จัดทำเพื่อประเมินผลกระทบและระบุประเด็นที่ต้องตัดสินใจ (`OPEN_DECISIONS`)

---

## 1. ตารางสรุปผลกระทบรายองค์ประกอบ (Architecture Impact Matrix)

| องค์ประกอบ (Component) | สถานะผลกระทบ | รายละเอียดการเปลี่ยนแปลงจาก v1.2 → v1.3 | เหตุผลและข้อเสนอแนะ |
|---|---|---|---|
| **Frontend (Next.js Web)** | `Modified` | - เพิ่ม UI หน้า **Interview Setup (`FR37`)**: เลือก IT Role (FE/BE/QA) + Experience Level (Internship/Fresh Grad/Entry) + Interview Type<br>- ย้าย **Pressure Timer (`FR06`)** และ **Basic Progress Summary (`FR13-R1`)** มา R1<br>- คง Responsive Web (Desktop/Tablet/Mobile Browser) | โฟกัส Web MVP ให้เสร็จสมบูรณ์โดยไม่ติดบล็อก Native Mobile |
| **Native Mobile (React Native/Expo)** | `Deferred` | - ย้ายออกจาก R1/R2 Mandatory เป็น **Bonus (`FR15-M`)**<br>- ไม่ต้องตั้งค่า EAS Build / App Store / Biometric / Push ใน R1 | ลดภาระงาน Frontend Lead และ QA ใน R1 |
| **Backend (NestJS Modular Monolith)** | `Modified` | - ปรับ Question Selector ให้รองรับ IT Role + Experience Level (`FR04, FR37`)<br>- เพิ่มการบันทึก AI Token Usage & Cost (`FR38`) จาก Evaluation Worker<br>- คง Outbox, Idempotency, Session Resilience, RBAC 5 Roles | รองรับ Scope ใหม่และคุมต้นทุน AI ตั้งแต่วันแรก |
| **AI Service (FastAPI Python)** | `Modified` | - ปรับ Rubric & Prompt Templates ให้จำเพาะกับ Software/IT (FE, BE, QA × 3 Levels) + STAR Analysis<br>- คืนค่า `token_usage` (`prompt_tokens`, `completion_tokens`, `model_identifier`) ใน Response | จำเป็นต่อ `FR08, FR11, FR38` และ `NFR06` |
| **PostgreSQL Core (`001_core.sql`)** | `Pending Decision` | - **โครงสร้างหลัก `No Change`**: 6 Schemas (`identity`, `content`, `interview`, `evaluation`, `privacy`, `platform`) ใช้ได้ทันที<br>- **ส่วนที่เสนอพิจารณา (`OD-06`):** เพิ่มฟิลด์ `job_role`, `experience_level`, `question_type` (หรือเก็บใน `category` / `interview_type` เดิม) และฟิลด์/ตาราง `token_usage` | **ไม่จำเป็นต้องแก้ Schema ใหญ่** เพราะ `content.question_bank.category` และ `interview.sessions.difficulty` มีอยู่แล้ว แต่ควรตัดสินใจ `OD-06` เพื่อความชัดเจน |
| **PostgreSQL R3 (`002_r3_services.sql`)** | `Deferred` | - `billing` และ `research` schemas คงเดิม 100% ใน R3 | ไม่กระทบ R1–R2 |
| **Redis / BullMQ** | `No Change` | - คง Queue Architecture, Retry, Dead-Letter Queue และ Timeout เดิม | รองรับ R1 Text Evaluation ได้ทันที |
| **MinIO / Object Storage** | `Deferred` | - การเก็บไฟล์เสียง (Voice Audio Objects) เลื่อนใช้งานจริงใน **R2** (ตาม `FR05-V, FR05.1`) | R1 เป็น Text-only จึงไม่จำเป็นต้องเปิดใช้ Audio Storage Pipeline ใน R1 |
| **REST API (`public-v1.openapi.yaml`)** | `Pending Decision` | - `POST /v1/interviews`: อาจรับ `jobRole`, `experienceLevel`, `pressureMode` (`OD-06`)<br>- คง Endpoints หลัก (`/auth/*`, `/interviews/*`, `/evaluations/*`, `/privacy/*`) | Backward-compatible หากเพิ่มเป็น Optional/Required DTO ใน R1 |
| **Internal AI Contract (`internal-evaluation.openapi.yaml`)** | `Pending Decision` | - `EvaluationResult` ปัจจุบันใช้สเกล `0–100` (ตรง DB, ต่างจาก SRS v1.2 ที่เขียน `0–10` → ดู `OD-05`)<br>- เสนอเพิ่ม `tokenUsage` object และ `starAnalysis` ใน `EvaluationResult` | ต้องอัปเดต OpenAPI เมื่อทีมอนุมัติ `OD-05` และ `OD-06` |
| **Authentication & Authorization** | `No Change` | - คง Unified JWT, Refresh Rotation, Argon2id/bcrypt และ 5 Security Roles ที่ Backend 100% | สอดคล้องกับ `NFR01, NFR19` |
| **Background Jobs & AI Workflow** | `Modified` | - คง Outbox → BullMQ → Worker → FastAPI → Postgres; เพิ่ม Step บันทึก Token/Cost Telemetry (`FR38`) หลัง Worker ได้รับผลจาก FastAPI | ไม่เปลี่ยน Pattern หลัก แต่เพิ่ม Observability ด้านต้นทุน |

---

## 2. คำอธิบายความจำเป็นในการปรับ Database Schema (Schema Change Rationale)

1. **เหตุใดจึงยังไม่จำเป็นต้องรื้อ `001_core.sql`:**
   - `identity.users` มี `current_status` และ `skill_level` อยู่แล้ว (รองรับ `Internship / Fresh Grad / Entry-level`)
   - `content.question_bank` มี `category` และ `locale` อยู่แล้ว (สามารถใช้ค่าเช่น `software_it:frontend`, `software_it:backend`, `software_it:qa` ได้โดยไม่ต้องเปลี่ยนโครงสร้างตาราง)
   - `interview.sessions` มี `interview_type` และ `difficulty` อยู่แล้ว
   - `evaluation.feedback` มี `dimension_scores (jsonb)` และ `evidence (jsonb)` อยู่แล้ว (สามารถเก็บคะแนนย่อย STAR Analysis ได้ทันที)
2. **สิ่งที่ขาดอยู่จริงใน `001_core.sql` (`Pending Decision: OD-06`):**
   - ยังไม่มีคอลัมน์เฉพาะสำหรับ **AI Token Usage & Cost (`FR38`)** ใน `evaluation.jobs` หรือ `evaluation.feedback` (หากทีมอนุมัติ `FR38` แนะนำให้เพิ่ม `token_usage jsonb` หรือตาราง `evaluation.token_ledger` ใน Phase 2)
   - สเกลคะแนน `score numeric(5,2) CHECK(score BETWEEN 0 AND 100)` ใน `001_core.sql` ขัดแย้งกับข้อความ `0–10` ใน SRS v1.2 (`OD-05`)
