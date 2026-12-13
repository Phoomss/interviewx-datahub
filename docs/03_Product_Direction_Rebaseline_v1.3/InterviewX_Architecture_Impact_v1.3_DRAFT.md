# การวิเคราะห์ผลกระทบทางสถาปัตยกรรม 8 มิติ (Architecture Impact Analysis v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — PENDING APPROVAL**  
> **หลักการสำคัญ (Part 5):** คงสถาปัตยกรรมเดิม (Next.js + NestJS Modular Monolith + FastAPI Stateless + PostgreSQL/Prisma + Redis/BullMQ + MinIO + Hosted LLM) โดย **ห้ามเพิ่ม Microservices, Kubernetes, Vector Database หรือ Fine-tuning** และ **ห้ามแก้ไข Code/DB/API จริง**

---

## ตารางวิเคราะห์ผลกระทบ 8 มิติ (Part 5)

| มิติผลกระทบ | สถานะ | รายละเอียดผลกระทบและการคงหลักการเดิม |
|---|---|---|
| **1. Frontend Impact** | `Modified` | - Next.js Responsive Web เป็น Client เดียวใน R1 (รองรับ Desktop/Tablet/Mobile Browser)<br>- เพิ่มหน้า Setup สำหรับ Software Developer Intern (`FR37`) และ Basic Admin Cost View (`FR38`)<br>- เลื่อน Native Mobile (`FR15-M`) เป็น Bonus |
| **2. Backend Impact** | `Modified` | - NestJS Modular Monolith ยังเป็น **Single Owner ของ Core PostgreSQL**<br>- คง Transactional Outbox, Idempotency, Retry, Session State, RBAC 5 Roles<br>- เพิ่มการบันทึก AI Token/Cost Ledger (`FR38`) จาก Evaluation Worker |
| **3. AI Service Impact** | `Modified` | - FastAPI ยังเป็น **Stateless และห้ามเชื่อมต่อ Core PostgreSQL โดยตรง**<br>- ปรับ Rubric Prompt เป็น 5 มิติ (รวม Technical Correctness อิง Reference Knowledge) + STAR Guidance<br>- ลบมิติ Confidence/Personality ออก (`C-07`); คืนค่า `token_usage` ใน Response |
| **4. Database Impact** | `Pending Decision` | - โครงสร้าง `001_core.sql` (6 Schemas) และ `002_r3_services.sql` (R3 Isolated DBs) คงเดิม<br>- ประเด็นรอตัดสินใจ: สเกลคะแนน `0–100` vs `0–10` (`OD-05`) และการเพิ่ม Metadata/Token Usage (`OD-06`) — **ไม่แก้ DDL จริงในขั้นตอนนี้** |
| **5. API Contract Impact** | `Pending Decision` | - `public-v1.openapi.yaml` และ `internal-evaluation.openapi.yaml` คงโครงสร้าง Endpoint หลัก<br>- เสนอเพิ่ม `tokenUsage` และ Knowledge Metadata (`OD-06`) เมื่ออนุมัติ |
| **6. Security Impact** | `No Change` | - คง PDPA, Append-only `consent_events` & `audit_log`, RBAC/IDOR protection 100% ที่ Backend, Prompt Injection Guardrails |
| **7. Testing Impact** | `Modified` | - ลด E2E Matrix เหลือ Responsive Web (เลื่อน Maestro Mobile ไป Bonus)<br>- แก้ `C-08`: ปรับ Latency DoD ใน Testing README ให้ตรงกับ `NFR04` (`<= 2s / <= 15s`) |
| **8. Infrastructure Impact** | `No Change` | - คง Docker Compose / Managed Cloud Stack เดิม; MinIO Audio Pipeline เปิดใช้จริงใน R2 |
