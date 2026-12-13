# ชุดกรณีทดสอบเชิงลึกสำหรับ R1 Focused Internship MVP (Detailed Test Cases v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — Ready for Team & QA Sign-off**  
> **อ้างอิง:** [Testing Strategy Impact v1.3 DRAFT](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_Testing_Strategy_v1.3_DRAFT.md) และ [RTM / SRS v1.3 DRAFT](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_SRS_Report_v1.3_DRAFT.md)

---

## ตารางกรณีทดสอบหลัก (TC-001 ถึง TC-020 — R1 Core MVP)

| Test ID | Req ID | ประเภทการทดสอบ | เงื่อนไขตั้งต้น & ขั้นตอนการทดสอบ | ผลลัพธ์ที่คาดหวัง (Expected Result) |
|---|---|---|---|---|
| **TC-001** | `FR01` | Integration / Security | สมัครสมาชิก, ยืนยันอีเมล, Login ด้วย Web แล้วเปลี่ยนรหัสผ่าน | ออก JWT + HTTP-only Refresh Cookie; Refresh Sessions เดิมทั้งหมดถูกเพิกถอนทันที |
| **TC-002** | `NFR19` | Security (IDOR) | Registered User A เรียก `GET /v1/interviews/{id_of_User_B}` | Backend ปฏิเสธด้วย `HTTP 403/404` 100% |
| **TC-003** | `NFR19` | RBAC (Web Only) | Registered User พยายามเรียก `POST /v1/admin/content/questions` | ปฏิเสธ `HTTP 403 Forbidden`; สงวนสิทธิ์เฉพาะ `System Admin` |
| **TC-004** | `FR02, FR37` | E2E (Web) | ผู้ใช้ตั้งค่า Profile และเริ่ม Interview Setup | แสดงเฉพาะบริบท **Software Developer Internship** และ 4 ประเภทคำถาม (General, Behavioral, Situational, Fundamental Technical) |
| **TC-005** | `FR04, FR34` | Integration | ดึงคำถามเข้า Session (`POST /v1/interviews`) | ดึงเฉพาะคำถามที่มี `lifecycle='published'` และผ่าน `Expert Review Status` แล้วเท่านั้น (ไม่ดึง `draft` หรือ Non-IT) |
| **TC-006** | `FR05` | E2E (Web) | พิมพ์คำตอบข้อความแล้วรอ 5 วินาที จากนั้นส่งคำตอบว่าง | Draft Autosave ทำงานทุก 5 วินาที; คำตอบว่างถูกปฏิเสธ (`HTTP 422`) |
| **TC-007** | `FR05, NFR12` | Integration (Idempotency) | ส่ง `POST /v1/interviews/{id}/answers` ซ้ำ 2 ครั้งด้วย `Idempotency-Key` เดิม | คืนค่า Job เดิม (`HTTP 202`) โดยไม่สร้าง `answer` / `evaluation.job` ซ้ำ และไม่คิด AI Cost ซ้ำ |
| **TC-008** | `FR33` | Integration (Outbox) | ตรวจสอบ DB Transaction ขณะส่งคำตอบ | `interview.answers`, `evaluation.jobs`, `platform.idempotency_keys`, และ `platform.outbox_events` ถูกบันทึกใน Transaction เดียวกัน |
| **TC-009** | `FR08` | Contract (Pydantic) | FastAPI ประเมินคำตอบผ่าน `/internal/v1/evaluate` | คืนค่าคะแนน 5 มิติ (`Relevance, Structure, Logic, Completeness, Technical Correctness`) ตรงตาม Pydantic Schema; สเกล `0–100` (`OD-05`) |
| **TC-010** | `FR08, C-07` | AI Guardrail | ตรวจสอบ Output ข้อความ Feedback จากคำตอบ Text ทุกประเภท | **ห้ามมีคำกล่าวอ้างเรื่องบุคลิกภาพ ความมั่นใจ หรือภาษากาย** (`C-07` Zero Tolerance) |
| **TC-011** | `FR11` | AI Quality | ตรวจสอบ Evidence Citation และ STAR Guidance ใน Feedback | มี Quote จากคำตอบจริงของ Candidate (Zero Hallucinated Citations) และแสดง STAR Guidance เฉพาะ Behavioral/Situational |
| **TC-012** | `FR38, NFR06` | Integration (Cost) | จบ Evaluation Job (รวมกรณี Retry 1 ครั้ง) | บันทึก `model_identifier`, `prompt_tokens`, `completion_tokens`, `total_tokens`, `estimated_cost` และ Retry Cost ครบถ้วน |
| **TC-013** | `FR38` | Integration (Quota) | ผู้ใช้ส่งคำขอเกิน Daily Quota / Budget Threshold | ระบบบล็อกคำขอส่วนเกินและแจ้งเตือน Admin Cost Monitoring |
| **TC-014** | `FR36` | Resilience / Circuit Breaker | จำลอง LLM Provider ตอบกลับ `503` เกินเกณฑ์ | ระบบเข้าสู่ `failed` / `needs_review` โดย**ไม่สร้างคะแนนเท็จ**; ผู้ใช้กด Retry หรือยื่น Appeal ได้ |
| **TC-015** | `FR14` | E2E / Integration | ดูประวัติสัมภาษณ์แบบแบ่งหน้าและกดลบรายการ (`DELETE /v1/interviews/{id}`) | ทำ Soft Delete (`deleted_at` ถูกตั้งค่า) และรายการหายจากหน้าประวัติ |
| **TC-016** | `FR17` | Integration (PDPA) | ผู้ใช้บันทึก Consent หลายวัตถุประสงค์ | บันทึกแบบ Append-only ลง `privacy.consent_events`; ถอน Consent วิจัยได้โดยไม่กระทบการใช้บริการหลัก |
| **TC-017** | `FR35` | Integration (DSR) | ผู้ใช้ส่งคำขอ Export / Delete ข้อมูล (`POST /v1/privacy/data-requests`) | สร้างคำขอสถานะ `submitted` และ Admin ตรวจสอบ/ดำเนินการผ่าน Web Console ได้ |
| **TC-018** | `FR32` | Security (Audit) | Admin เผยแพร่ Rubric เวอร์ชันใหม่ | บันทึกลง `platform.audit_log` แบบ Append-only (App Runtime ไม่มีสิทธิ์ UPDATE/DELETE) |
| **TC-019** | `FR15, NFR08` | E2E (Responsive) | เปิดหน้าเว็บทดสอบที่ `1280px` (Desktop), `768px` (Tablet), `360px` (Mobile Browser) | ไม่มี Horizontal Overflow หรือ Element ทับซ้อน และผ่านเกณฑ์ WCAG 2.2 AA หลัก |
| **TC-020** | `NFR04, NFR22` | Performance / Load | ทดสอบ 100 Concurrent Users บน Web API | Non-AI API `P95 <= 2.0s`, AI Evaluation `P95 <= 15.0s` (ตรง `NFR04`, แก้ `C-08`) |
