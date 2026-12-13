# การวิเคราะห์ผลกระทบทางสถาปัตยกรรม ฐานข้อมูล และ API (Architecture, Database & API Impact Analysis v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL** (3-Role Software/IT Proposal)  
> **ข้อกำหนดสำคัญ:** **ไม่มีการแก้ไข Source Code, SQL DDL (`001_core.sql`, `002_r3_services.sql`) หรือ OpenAPI Contract จริง** ในขั้นตอนนี้

---

## 1. ตารางสรุปผลกระทบ 12 องค์ประกอบ (Architecture Impact Matrix)

| องค์ประกอบ | สถานะผลกระทบ | รายละเอียดการเปลี่ยนแปลงจาก v1.2 → v1.3 | เหตุผลและข้อเสนอแนะ |
|---|---|---|---|
| **1. Frontend (`apps/web`)** | `Modified` | - เพิ่ม UI หน้า **Interview Setup (`FR37`)**: เลือก IT Role (Frontend, Backend, QA) + Experience Level (Internship, Fresh Grad, Entry-level) + Question Type<br>- ย้าย **Pressure Practice Timer (`FR06`)** และ **Basic Progress Summary (`FR13-R1`)** มา R1<br>- คง Responsive Web (Desktop ≥1024px, Tablet 768–1023px, Mobile Browser 360–767px) | โฟกัส Web MVP ให้ส่งมอบได้ตรงเวลาโดยไม่ติดบล็อก Native Mobile |
| **2. Native Mobile (`apps/mobile`)** | `Deferred` | - ย้ายออกจาก R1/R2 Mandatory เป็น **Bonus (`FR15-M`)**; ไม่ตั้งค่า EAS Build / App Store / Biometric / Push ใน R1–R2 | ลดภาระงาน Frontend Lead (สมหมาย) และ QA (ณัฐพล) ใน R1 |
| **3. Backend (`apps/api`)** | `Modified` | - ปรับ Question Selector กรองตาม `job_role` + `experience_level` (`FR04, FR37`)<br>- คง **Single Ownership ของ Core DB**, Outbox, Idempotency, Session Resilience, และ RBAC 5 Roles 100% | รักษา Architecture Invariants เดิมทั้งหมด |
| **4. Evaluation Worker** | `Modified` | - เพิ่มการบันทึก **AI Token Usage & Estimated Cost (`FR38`)** ลง Core DB หลังรับผลจาก FastAPI (รวม Retry Attempts) | จำเป็นต่อ NFR06 Unit Economics |
| **5. AI Service (`apps/ai-service`)** | `Modified` | - คง **Stateless** (No direct DB access)<br>- ปรับ Prompt & Pydantic Schema ให้ประเมิน IT Role/Level Rubric + STAR Analysis + Explainable Feedback + Basic TH/EN<br>- คืนค่า `token_usage` (`prompt_tokens`, `completion_tokens`, `total_tokens`, `model_identifier`) | รองรับ `FR08, FR11, FR38` |
| **6. PostgreSQL Core (`001_core.sql`)** | `Pending Decision` | - **โครงสร้างหลัก `No Change`**: 6 Schemas (`identity`, `content`, `interview`, `evaluation`, `privacy`, `platform`) ใช้งานได้ทันที<br>- **ส่วนที่เสนอพิจารณา (`OD-06`):** เพิ่มฟิลด์ `job_role`, `experience_level`, `question_type` (หรือใช้ `category` / `difficulty` เดิม) และคอลัมน์/ตาราง `token_usage` | **ไม่จำเป็นต้องรื้อ Schema ใหญ่** รอทีมอนุมัติ `OD-06` และสเกล `0–100` (`OD-05`) |
| **7. PostgreSQL R3 (`002_r3_services.sql`)** | `Deferred` | - `billing` และ `research` schemas คงเดิม 100% ใน R3 | แยก DB อิสระตามเดิม ไม่กระทบ R1–R2 |
| **8. Redis / BullMQ** | `No Change` | - คง Queue, Retry Exponential Backoff, Dead-Letter Queue และ Timeout เดิม | รองรับ R1 Text Evaluation ได้ทันที |
| **9. MinIO / Object Storage** | `Deferred` | - การเก็บไฟล์เสียง (Voice Audio Objects) เลื่อนใช้งานจริงใน **R2** (`FR05-V, FR05.1`) | R1 เป็น Text-only ไม่ต้องรัน Audio Pipeline |
| **10. Public REST API (`public-v1.openapi.yaml`)** | `Pending Decision` | - คง Routes หลัก (`/auth/*`, `/interviews/*`, `/evaluations/*`, `/privacy/*`, `/admin/*`)<br>- `POST /v1/interviews`: อาจรับ `jobRole`, `experienceLevel`, `pressureMode` (`OD-06`) | Backward-compatible หากเพิ่มเป็น DTO Fields |
| **11. Internal AI Contract (`internal-evaluation.openapi.yaml`)** | `Pending Decision` | - คง `0–100` scale (แก้ข้อขัดแย้ง `C-05` กับ SRS v1.2); เสนอเพิ่ม `tokenUsage` และ `starAnalysis` ใน `EvaluationResult` | ต้องอัปเดต OpenAPI เมื่ออนุมัติ `OD-05, OD-06` |
| **12. Auth & Authorization** | `No Change` | - คง JWT (15m) + HTTP-only Refresh Cookie (7d), Argon2id/bcrypt, 5 Security Roles, IDOR Guard 100% | สอดคล้องกับ `NFR01, NFR19` |

---

## 2. คำอธิบายความจำเป็นในการปรับ Database Schema (Schema Change Rationale)

1. **เหตุใดโครงสร้างหลักของ `001_core.sql` จึงไม่จำเป็นต้องเปลี่ยน:**
   - `identity.users` มี `current_status` และ `skill_level` รองรับ Internship / Fresh Grad / Entry-level ได้ทันที
   - `content.question_bank` มี `category` และ `locale` รองรับรูปแบบค่าเช่น `it:frontend`, `it:backend`, `it:qa` ได้ทันที
   - `interview.sessions` มี `interview_type` และ `difficulty` อยู่แล้ว
   - `evaluation.feedback` มี `dimension_scores (jsonb)` และ `evidence (jsonb)` เก็บคะแนนย่อย STAR Analysis ได้ทันที
2. **ส่วนที่ขาดอยู่จริง (`Pending Decision: OD-06`):** ยังไม่มีคอลัมน์เฉพาะสำหรับ **AI Token Usage & Cost (`FR38`)** และฟิลด์ `expert_review_status` สำหรับการอนุมัติคลังคำถามก่อนเผยแพร่
