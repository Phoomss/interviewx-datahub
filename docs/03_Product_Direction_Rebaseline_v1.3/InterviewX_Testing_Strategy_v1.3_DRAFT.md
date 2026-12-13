# กลยุทธ์การทดสอบซอฟต์แวร์ฉบับปรับขอบเขต (Testing Strategy Impact v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — Ready for Formal Team & QA Sign-off**  
> **เอกสารอ้างอิงต้นฉบับ:** [09_Testing_QA/README.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/09_Testing_QA/README.md)

---

## 1. การปรับ Testing Pyramid สำหรับ R1 Focused Internship MVP

| ระดับการทดสอบ | เครื่องมือ | ขอบเขตใน v1.2 | ขอบเขตใน v1.3 DRAFT (R1) | เกณฑ์ผ่าน (Pass Criteria) |
|---|---|---|---|---|
| **1. Unit Tests** | Jest (NestJS), Vitest (Next.js), Pytest (FastAPI) | Coverage ≥ 80% | **คง Coverage ≥ 80%** + เพิ่ม Unit Tests สำหรับ 5-Dim Rubric Validator, Cost/Token Calculator (`FR38`), และ No-Confidence Text Guardrail | Coverage ≥ 80%, 0 Failed Tests |
| **2. Integration & Contract Tests** | Supertest, Pytest, OpenAPI/Pact | Outbox, BullMQ, Idempotency, FastAPI Contract | **คงเดิม 100%** + ตรวจ `token_usage` contract, Retry Cost Logging (`FR38`), RBAC/IDOR 5 Roles (`NFR19`) | 100% IDOR Blocked, 0 Duplicate Jobs, Schema 100% Valid |
| **3. Responsive Web E2E Tests** | Playwright | Desktop, Tablet, Mobile Browser (360px+) | **Primary E2E Target ใน R1:** ครอบคลุม User Journey ตั้งแต่ Signup → Intern Setup (`FR37`) → Text Answer → 5-Dim Feedback → History (`FR14`) → DSR (`FR35`) | 0 Horizontal Overflow, ผ่าน WCAG 2.2 AA Axe Scan |
| **4. Native Mobile E2E Tests** | Maestro / Emulator | R1/R2 Scope | **เลื่อนเป็น Bonus (`FR15-M`)** — ไม่รันใน R1 CI/CD Gate | ปฏิบัติเมื่อเปิด Bonus Phase |
| **5. Performance & Load Tests** | k6 / Artillery | 100 Concurrent Users | **100 Concurrent Active Sessions บน Responsive Web** (Error Rate < 1.0%) | **Non-AI P95 ≤ 2.0s, AI P95 ≤ 15.0s (`NFR04`, แก้ `C-08`)** |
| **6. AI Quality & Validation** | Python Evaluation Script | Correlation ≥ 0.70 | วัดบน Human-rated Reference Answers (P0/R1): Correlation ≥ 0.70 (`NFR02`), Hallucinated Citations = 0, Zero Personality Claims (`C-07`) | Pearson/Spearman `r ≥ 0.70`, 0 Hallucinations |

---

## 2. การแก้ไขข้อขัดแย้งด้านเกณฑ์เวลาตอบสนอง (`C-08` & `OD-11`)

- **ปัญหาที่ตรวจพบใน Stage 1:** [09_Testing_QA/README.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/09_Testing_QA/README.md#L50) กำหนด DoD `Web p95 ≤ 800ms, Text AI p95 ≤ 5s` ซึ่งไม่ตรงกับ `Excel / SRS NFR04` (`Non-AI P95 ≤ 2.0s, AI Evaluation P95 ≤ 15.0s`)
- **ข้อเสนอแก้ไขใน v1.3 (`OD-11`):** ยึด **`Non-AI P95 ≤ 2.0s` และ `AI Evaluation P95 ≤ 15.0s`** ตาม `NFR04` เป็นเกณฑ์ Pass Criteria กลางทุกเอกสาร (โดยใช้ `800ms / 5s` เป็น Internal Target ของทีมได้แต่ไม่ขัดกับ SLA สัญญาใน `NFR04`)

---

## 3. สภาพแวดล้อมการทดสอบและการแยกข้อมูล (Test Environment & Data Hygiene)

- **ห้ามใช้ Synthetic Data ปลอมผล Production:** ใช้ `Synthetic Test Data` และ `Mock LLM Stub` ใน Automated CI Pipeline เท่านั้น
- **การวัด AI Quality (`NFR02`):** ต้องแยกใช้ `Human-rated Reference Answers` ในสภาพแวดล้อม Validation แยกต่างหาก โดยห้ามนำผลทดสอบ Synthetic ไปอ้างเป็นผลประเมินความแม่นยำจริงของระบบ
- ดูรายละเอียดกรณีทดสอบรายข้อทั้ง 25 ข้อ (`TC-001`–`TC-025`) ใน [InterviewX_Detailed_Test_Cases_v1.3_DRAFT.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_Detailed_Test_Cases_v1.3_DRAFT.md)
