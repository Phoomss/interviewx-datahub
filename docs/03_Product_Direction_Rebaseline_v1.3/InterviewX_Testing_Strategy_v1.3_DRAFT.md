# ผลกระทบต่อกลยุทธ์การทดสอบซอฟต์แวร์ (Testing Strategy Impact v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — PENDING APPROVAL**  
> **เอกสารอ้างอิงต้นฉบับ:** [09_Testing_QA/README.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/09_Testing_QA/README.md)

---

## 1. การปรับ Testing Pyramid & Scope สำหรับ R1 (Software Developer Intern Web MVP)

| ระดับการทดสอบ | แนวทางเดิม (v1.2) | แนวทางใหม่ (v1.3 DRAFT) | เหตุผล |
|---|---|---|---|
| **Unit Tests (Jest / Pytest)** | Coverage ≥ 80% | **คงเดิม Coverage ≥ 80%** + เพิ่ม Unit Tests สำหรับ AI Cost/Quota Calculator (`FR38`) และ 5-Dim Rubric Pydantic Validation (`FR08`) | คุมคุณภาพ Logic หลักและ Schema |
| **Integration & Contract Tests** | NestJS ↔ FastAPI, Outbox, BullMQ, Idempotency | **คงเดิม 100%** + ทดสอบ `token_usage` contract และ Retry Cost Monitoring (`FR38`) | ป้องกันข้อมูลตกหล่นและคิดต้นทุนซ้ำ |
| **Web E2E Tests (Playwright)** | Desktop/Tablet/Mobile Browser | **คงเดิม (เป็น Primary E2E Target ใน R1)** ครอบคลุม 360px, 768px, 1024px+ | R1 ส่งมอบผ่าน Responsive Web |
| **Native Mobile UI Tests (Maestro)** | R1/R2 Scope | **เลื่อนเป็น Bonus** (ไม่รันใน R1 CI/CD Gate) | Native Mobile ย้ายเป็น Bonus (`FR15-M`) |

---

## 2. การแก้ไขข้อขัดแย้งด้านเกณฑ์ประสิทธิภาพ (`C-08` & `OD-11`)

- **ปัญหาที่พบใน Stage 1:** [09_Testing_QA/README.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/09_Testing_QA/README.md#L50) ระบุ DoD Latency `Web p95 ≤ 800ms, Text AI p95 ≤ 5s` ซึ่งขัดแย้งกับ `Excel/SRS NFR04` (`Non-AI P95 ≤ 2.0s, AI Evaluation P95 ≤ 15.0s`)
- **ข้อเสนอแก้ไข (`OD-11`):** ปรับเกณฑ์ผ่านการทดสอบ (Pass Criteria) ใน Testing Strategy ให้ยึด **`NFR04` (`Non-AI P95 ≤ 2.0s, AI P95 ≤ 15.0s`)** เป็น Baseline กลางที่สอดคล้องกันทุกเอกสาร

---

## 3. การทดสอบเฉพาะทางเพิ่มเติมใน v1.3 DRAFT
1. **No Personality/Confidence Claim Check (`C-07`):** ทดสอบ Prompt & Output Guardrails ว่าผลประเมิน Text Interview ไม่มีคำกล่าวอ้างเรื่องบุคลิกภาพ ความมั่นใจ หรือภาษากาย
2. **AI Cost & Quota Enforcement (`FR38`):** ทดสอบการหัก Quota, การแจ้งเตือน Budget Threshold และการนับ Retry Cost อย่างแม่นยำ
3. **Expert Validation & Correlation (`NFR02`):** ทดสอบ AI-Human Correlation `>= 0.70` บน Gold Standard Dataset ในระยะ P0/R1
