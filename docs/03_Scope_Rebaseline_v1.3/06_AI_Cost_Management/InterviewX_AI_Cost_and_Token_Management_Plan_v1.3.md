# แผนการบริหารจัดการต้นทุนและโทเค็น AI (AI Cost and Token Management Plan v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL**  
> **ความเชื่อมโยง:** รองรับ **`FR38` (AI Token Usage & Cost Tracking)** และ **`NFR06` (Unit Economics)** ใน R1

---

## 1. สถาปัตยกรรมการติดตาม Token และต้นทุน (7 Core Capabilities)

1. **Token Usage Tracking:** ดึง `prompt_tokens`, `completion_tokens`, `total_tokens` จาก Response ของ Hosted LLM ผ่าน FastAPI AI Service
2. **AI Cost per Request:** คำนวณต้นทุนประมาณการต่อ 1 Evaluation Request ผูกกับ `ai_config_version_id` และตารางราคา Model ณ เวลานั้น
3. **AI Cost per Session:** รวมต้นทุนทุกคำตอบภายใน 1 Interview Session (`interview.sessions.id`) เพื่อคำนวณ Unit Economics จริง
4. **AI Model & Provider Tracking:** บันทึก `model_identifier` และ `provider` ในทุก Job เพื่อเปรียบเทียบต้นทุนระหว่าง Primary LLM กับ Fallback LLM
5. **Usage Limits / Quota:** บังคับใช้ Daily / Session Rate Limits ที่ NestJS Backend เพื่อป้องกัน Cost Abuse
6. **Retry Cost Monitoring:** บันทึกต้นทุนที่เกิดขึ้นจากการ Retry เมื่อเกิด Timeout หรือ Schema Violation (`evaluation.jobs.attempts > 1`)
7. **Basic Admin Cost Monitoring:** แสดงยอดใช้ Token และต้นทุนสะสมรายวัน/รายสัปดาห์บน Admin Web Console (`System Admin` & `Finance Admin`)

---

## 2. กลไกควบคุมงบประมาณและป้องกันต้นทุนรั่วไหล (Cost Safeguards)

| มาตรการควบคุม | รายละเอียดเชิงเทคนิค | ผลลัพธ์ |
|---|---|---|
| **1. Input/Output Length Cap** | จำกัดความยาวคำตอบขาเข้าและกำหนด `max_tokens` สำหรับ Structured Output | ป้องกัน Prompt ยาวผิดปกติและคุม Output Token |
| **2. Scoped Prompt & Rubric** | ส่งเฉพาะเกณฑ์ Rubric ของ Role/Level ที่เลือก (ไม่ส่งทั้ง Question Bank) | ลด Input Tokens ต่อคำขอ |
| **3. Idempotency (`NFR12`)** | ป้องกันการส่งคำตอบซ้ำเมื่อเครือข่ายขัดข้องด้วย `Idempotency-Key` | ไม่เรียก LLM ซ้ำซ้อน |
| **4. Circuit Breaker & Budget Alerts** | แจ้งเตือนเมื่อต้นทุนถึง 80% / 100% ของงบประมาณ (`OD-07`) และสลับใช้ Fallback Model ที่ประหยัดกว่า | ป้องกันงบประมาณบานปลาย |

---

## 3. หมายเหตุเรื่องตัวเลขประมาณการต้นทุน
- เอกสารนี้ **ไม่ปั้นตัวเลขต้นทุนหรือ Metric ที่ยังไม่ได้วัดจริง** ทีมต้องเลือก Model Provider ใน `OD-07` และรัน Benchmark บน Gold Standard Dataset เพื่อคำนวณ Average Tokens per Session จริงก่อนเปิดใช้งาน R1
