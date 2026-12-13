# แผนความพร้อมและความเป็นไปได้สำหรับ R1 (R1 Readiness and Feasibility Plan v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL** (3-Role Software/IT Proposal)

---

## 1. การประเมินความพร้อมตามโครงสร้างทีม (Team Capacity Alignment — v1.2 Team)

| สมาชิกทีม | บทบาท (v1.2) | งานหลักใน R1 (Focused Core IT MVP) | ปริมาณงานและความเป็นไปได้ |
|---|---|---|---|
| **นายนรงศักดิ์ ภูมิประเสริฐ** | Tech Lead & AI Service Owner | System Architecture, NestJS Code Review, FastAPI AI Service (IT Rubric + STAR + Token Telemetry), DevOps/CI-CD | **สูง** (ลดภาระจาก Universal Rubric และตัด Voice/Mobile ออกจาก R1) |
| **นายสมหมาย สุภาวงค์** | UX/UI Lead & Frontend Lead | Design System, Next.js Responsive Web (Desktop/Tablet/Mobile Browser), IT Setup UI (`FR37`), Pressure Timer (`FR06`), Basic Progress UI (`FR13-R1`) | **สูง** (โฟกัส Next.js Web เดียว ไม่ต้องแบ่งกำลังทำ React Native) |
| **นายกิติกร เทศธรรม** | Fullstack Dev (Backend Primary) | Auth/JWT, Profile (`FR02`), RBAC 5 Roles, PDPA/Consent/DSR (`FR17, FR35`), Audit Log (`FR32`) | **สูง** (Scope ชัดเจนและไม่เปลี่ยนจาก Baseline เดิม) |
| **นายจิรเมธ วงษ์กัณหา** | Fullstack Dev (Backend Primary) | Interview Session, QBank Delivery, Answer API, BullMQ/Redis, Outbox, Idempotency, Worker + Token/Cost Ledger (`FR38`) | **สูง** (ใช้ Pattern เดิมใน `001_core.sql`) |
| **นายณัฐพล กลิ่นจุ่น** | BA / QA / Tester / Doc | RTM v1.3, Test Cases, API/Integration/E2E Testing (Playwright Web), Defect Tracking, ประสานงาน Expert Validation | **สูง** (ลด E2E เหลือ Web Responsive ไม่ต้องทดสอบ Maestro Mobile ใน R1) |

---

## 2. รายการตรวจสอบความพร้อมและเกณฑ์ Go/No-Go สำหรับ R1

| หมวดหมู่ | เกณฑ์ความพร้อม (Go/No-Go Gate) | สถานะปัจจุบัน |
|---|---|---|
| **1. Governance & Decisions** | ทีมอนุมัติ `OPEN_DECISIONS (OD-01 ถึง OD-10)` โดยเฉพาะ `OD-02` (Mobile → Bonus) และ `OD-05` (Score 0–100) | `PENDING APPROVAL` |
| **2. Dataset & Expert Validation** | คลังคำถาม 3 ตำแหน่ง (FE, BE, QA) × 3 ระดับ (Intern, Fresh Grad, Entry) ผ่าน Expert Validation (`FR34`) | `Not Yet Executed` |
| **3. AI Quality & Cost** | วัด Correlation บน Gold Standard (`NFR02 >= 0.70`) และเปิด Token/Cost Tracking (`FR38, NFR06`) พร้อม Budget Alerts | `Planned for R1` |
| **4. Security & PDPA** | ผ่าน IDOR & RBAC Tests (`NFR19`), Prompt Injection Guardrails (`NFR20`), Append-only `consent_events` & `audit_log` | `Planned for R1` |
| **5. Performance & Resilience** | ผ่าน Load Test 100 Concurrent Users (`NFR22`), Non-AI `P95 <= 2.0s` / AI `P95 <= 15.0s` (`NFR04`), Idempotency (`NFR12`) | `Planned for R1` |

---

## 3. แผนสำรองหากทรัพยากรตึงตัวใน R1 (Fallback Plan)
- **ข้อสังเกต:** การมี 3 ตำแหน่ง × 3 ระดับประสบการณ์ (9 Combinations) อาจสร้างภาระในการเตรียม Dataset และ Rubric มากเกินไปในระยะสั้น — **ข้อเสนอแนะ:** หากเวลาไม่พอ ให้โฟกัสตามแนวทาง `03_Product_Direction_Rebaseline_v1.3/` (เริ่มจาก **Software Developer Internship** เป็น Primary MVP ก่อน แล้วขยายตำแหน่ง/ระดับอื่นใน R1.x/R2)
