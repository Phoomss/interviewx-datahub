# แผนความพร้อมและความเป็นไปได้สำหรับ R1 (R1 Readiness and Feasibility Plan v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL**

---

## 1. การประเมินความพร้อมตามโครงสร้างทีม (Team Capacity Alignment — v1.2 Team)

| สมาชิกทีม | บทบาท (v1.2) | งานหลักใน R1 (Focused Core MVP) | ความเป็นไปได้ |
|---|---|---|---|
| **นายนรงศักดิ์ ภูมิประเสริฐ** | Tech Lead & AI Service Owner | System Architecture, Backend Code Review, FastAPI AI Service (IT Rubric + STAR + Token Tracking), DevOps/CI-CD | **สูง** (ไม่ต้องดูแล Native Mobile/Voice ใน R1) |
| **นายสมหมาย สุภาวงค์** | UX/UI Lead & Frontend Lead | Design System, Next.js Responsive Web (Desktop/Tablet/Mobile Browser), IT Setup UI, Pressure Timer, Basic Progress UI | **สูง** (โฟกัส Web เดียว ไม่ต้องแบ่งเวลาทำ React Native) |
| **นายกิติกร เทศธรรม** | Fullstack Dev (Backend Primary) | Auth/JWT, Profile (IT Role & Experience Level), RBAC 5 Roles, PDPA/Consent/DSR, Audit Log | **สูง** (Scope ชัดเจน) |
| **นายจิรเมธ วงษ์กัณหา** | Fullstack Dev (Backend Primary) | Interview Session, Question Bank Delivery, Answer API, BullMQ/Redis, Transactional Outbox, Idempotency, Worker + Token Ledger | **สูง** (ใช้ Pattern เดิมใน `001_core.sql`) |
| **นายณัฐพล กลิ่นจุ่น** | BA / QA / Tester / Doc | RTM v1.3, Test Cases, API/Integration/System Testing, Defect Tracking, ประสานงาน Expert Validation | **สูง** (ลด Test Matrix เหลือ Web Responsive) |

---

## 2. รายการตรวจสอบความพร้อมก่อนเปิดใช้งาน R1 (R1 Go/No-Go Checklist)

1. **Scope & Decisions:** ทีมอนุมัติ `OPEN_DECISIONS (OD-01 ถึง OD-10)` โดยเฉพาะ `OD-02` (Mobile → Bonus) และ `OD-05` (สเกลคะแนน 0–100)
2. **Dataset & Expert Validation:** คลังคำถาม 3 ตำแหน่ง (Frontend, Backend, QA) × 3 ระดับ (Internship, Fresh Grad, Entry-level) ผ่านการทบทวนจากผู้เชี่ยวชาญ (`FR34`)
3. **AI Quality & Cost:** วัด Baseline Correlation (`NFR02` ≥ 0.70) และเปิดใช้งาน Token/Cost Telemetry (`FR38`, `NFR06`) พร้อม Budget Cap
4. **Security & PDPA:** ทดสอบ RBAC/IDOR (`NFR19`), Prompt Injection Guardrails (`NFR20`), Append-only `consent_events` & `audit_log`
5. **Performance & Resilience:** ผ่าน Load Test 100 concurrent users (`NFR22`), AI P95 ≤ 15s (`NFR04`), และ Idempotency/Session Resilience (`FR33`, `NFR12`)
