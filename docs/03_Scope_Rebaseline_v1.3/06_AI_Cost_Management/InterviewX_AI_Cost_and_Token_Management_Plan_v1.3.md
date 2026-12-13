# แผนการบริหารจัดการต้นทุนและโทเค็น AI (AI Cost and Token Management Plan v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL**  
> **ความเชื่อมโยง:** รองรับข้อกำหนดใหม่ **`FR38` (AI Token Usage & Cost Tracking)** และ **`NFR06` (Unit Economics)** ใน R1

---

## 1. สถาปัตยกรรมการติดตาม Token และต้นทุน (Telemetry Architecture)

1. **FastAPI AI Service (Producer):**
   - ทุกครั้งที่เรียก LLM Provider ต้องดึงค่า `usage.prompt_tokens`, `usage.completion_tokens`, `usage.total_tokens`, `model_identifier` และ `latency_ms` ส่งกลับมาใน Evaluation Response (หรือ Internal Telemetry)
2. **NestJS Evaluation Worker & Core DB (Persistence):**
   - บันทึก Token Usage และ Estimated Cost (คำนวณจากตารางราคา Model ณ เวลานั้น) ผูกกับ `job_id`, `session_id`, `user_id` และ `ai_config_version_id`
3. **Admin / Finance Visibility (`FR38`):**
   - แสดงยอดใช้ Token รายวัน/รายเดือน และต้นทุนเฉลี่ยต่อเซสชันบน Admin Web Console เพื่อใช้กำหนดราคาแพ็กเกจใน R3 อย่างมีหลักฐาน

---

## 2. กลไกควบคุมงบประมาณและป้องกันต้นทุนรั่วไหล (Cost Safeguards)

| มาตรการควบคุม | รายละเอียดเชิงเทคนิค | ผลลัพธ์ที่คาดหวัง |
|---|---|---|
| **1. Input/Output Length Cap** | จำกัดความยาวคำตอบขาเข้า (เช่น max characters/tokens) และกำหนด `max_tokens` สำหรับ Structured Output | ป้องกัน Prompt ยาวผิดปกติและลด Output Token ส่วนเกิน |
| **2. Compact System Prompt & Rubric** | ส่งเฉพาะเกณฑ์ Rubric ของ Role/Level ที่เลือก (ไม่ส่งทั้ง Question Bank) | ลด Input Tokens ต่อ Evaluation Job |
| **3. Rate Limiting & Daily Quota** | จำกัดจำนวน Evaluation Requests ต่อผู้ใช้/ชั่วโมง และต่อวันในระดับ R1 Pilot | ป้องกัน Abuse และควบคุมเพดานค่าใช้จ่ายรายวัน |
| **4. Idempotency & Deduplication (`NFR12`)** | ใช้ `Idempotency-Key` ป้องกันการประมวลผลคำตอบเดิมซ้ำเมื่อเครือข่ายหลุด | ไม่เสียค่า LLM ซ้ำซ้อน |
| **5. Circuit Breaker & Budget Alerts** | แจ้งเตือนเมื่อต้นทุนรายวันถึง 80% / 100% ของงบประมาณ (`OD-07`) และสลับใช้ Fallback Model ที่ประหยัดกว่า | ป้องกันงบประมาณบานปลาย |

---

## 3. หมายเหตุเรื่องตัวเลขประมาณการต้นทุน

- ตารางราคาต่อ Token ขึ้นอยู่กับ Model Provider ที่ทีมเลือกใน `OD-07` (เช่น GPT-4o-mini / Gemini Flash / Claude Haiku สำหรับ R1 Pilot vs โมเดลขนาดใหญ่)
- เอกสารนี้ **ไม่ปั้นตัวเลขต้นทุนหรือ Metric ที่ยังไม่ได้วัดจริง** ทีมต้องรัน Benchmark บน Gold Standard Dataset เพื่อคำนวณ Average Tokens per Session จริงก่อนเปิด R1
