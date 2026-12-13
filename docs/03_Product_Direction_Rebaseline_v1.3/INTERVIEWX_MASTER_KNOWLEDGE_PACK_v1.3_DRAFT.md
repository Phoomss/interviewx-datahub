# InterviewX — Master Knowledge Pack (v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — PENDING FINAL BASELINE APPROVAL**  
> **เอกสารต้นฉบับที่คงสภาพเดิม 100%:** [INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2_TeamRevised.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/07_Development_Documentation/INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2_TeamRevised.md)

---

## 1. Product Direction & Scope Summary `[MODIFIED]`
- **Vision:** AI-Powered Interview Practice & Technical Communication Development Platform for IT & Software Talent
- **Primary MVP Target (R1):** **Software Developer Internship Candidates ONLY**
- **Strict Evaluation Rule:** ห้ามกล่าวอ้างว่าระบบวัดบุคลิกภาพ ความมั่นใจ หรือภาษากายได้จาก Text Interview (`C-07` Resolved)

---

## 2. Proposed Release Plan (`P0 / R1 / R1.x / R2 / R3 / Bonus`) `[MODIFIED]`
1. **P0 — Discovery & Research Validation:** Focused User Research, Expert Contact, Question Bank & Rubric Validation, Reference Dataset Definition
2. **R1 — Focused Internship MVP:** Responsive Web, Text Interview, Software Intern QBank (`FR04, FR37`), 5-Dim Rubric + STAR Guidance + Evidence Feedback (`FR08, FR11`), History (`FR14`), Admin & Knowledge Mgmt (`FR34`), Security/RBAC/PDPA (`FR01, FR17, FR32, FR35`), Reliability (`FR33, FR36`), **AI Cost Management (`FR38, NFR06`)**
3. **R1.x — Career-stage Expansion:** Entry-level Software Dev, IT/Software Admission, Other IT Paths (หลัง Content & Rubric Validation แยกต่างหาก)
4. **R2 — AI & Communication Enhancement:** Voice, STT, WPM/Pause/Filler, English for IT, Advanced Dashboard (`FR05-V, FR05.1, FR07, FR09, FR10, FR12, FR13, FR16`)
5. **R3 — Platform & Business Expansion:** Subscription, Payment, Research Portal, Data Export, Analytics (`FR18–FR32.1`)
6. **Bonus / Optional:** Native Mobile App (`FR15-M` React Native/Expo)

---

## 3. การแก้ไขข้อขัดแย้งระหว่างเอกสาร (C-01 ถึง C-08 Resolved in DRAFT)
- **C-01:** `FR18, FR18.1` ยืนยันอยู่ **R3** (ไม่ยกเลิก P0/R1 evaluation research)
- **C-02 & C-03 & C-04:** Master Pack v1.3 ยึดรหัส FR (`FR01–FR38`), NFR (`NFR01–NFR24`) และ **5 Security Roles** ตาม Excel/SRS v1.3 DRAFT 100%
- **C-05:** เสนอใช้สเกลคะแนน `0–100` ตาม `001_core.sql` และ OpenAPI (`OD-05`)
- **C-07:** ลบ *"Confidence & Professionalism"* ออกจาก Text Rubric (`OD-03`)
- **C-08:** ปรับ Testing DoD Latency ให้ตรงกับ `NFR04` (`Non-AI <= 2s, AI <= 15s`) (`OD-11`)

---

## 4. Architecture Invariants & Team Structure `[KEEP]`
- **Core Stack:** Next.js + NestJS Modular Monolith + FastAPI (Stateless, No direct DB access) + PostgreSQL/Prisma (`001_core.sql`) + Redis/BullMQ + MinIO (R2) + Hosted LLM
- **Architecture Rules:** Single Ownership ของ Core DB (NestJS Only), Transactional Outbox, Idempotency, Retry, Session Resilience, AI Cost Tracking (`FR38`), ไม่เพิ่ม Microservices/K8s/Vector DB/Fine-tuning
- **Team Structure (5 Members):** คงโครงสร้างและ Module Ownership ตาม v1.2 Team-Revised 100% (นรงศักดิ์ Tech Lead/AI, สมหมาย UX/UI & Frontend Lead, กิติกร Backend Auth/Profile/RBAC, จิรเมธ Backend Interview/Queue/Outbox/Worker, ณัฐพล BA/QA/Doc)

---

## 5. Updated AI Grounding Prompt (v1.3 DRAFT) `[MODIFIED]`
```text
คุณคือ Senior Software Architect & Technical Lead ประจำโครงการ InterviewX
1. ยึด Product Direction v1.3 DRAFT: แพลตฟอร์มฝึกสัมภาษณ์และพัฒนาการสื่อสารความรู้ทางเทคนิค (R1 เฉพาะ Software Developer Internship)
2. ห้ามอ้างอิงการวัดบุคลิกภาพ ความมั่นใจ หรือภาษากายจาก Text Interview
3. คง AI Cost Management (FR38/NFR06), Security, RBAC (5 Roles), PDPA, Outbox, Idempotency และ Retry ไว้ใน R1 Core MVP เสมอ
4. คง Single Ownership ของ Core PostgreSQL (NestJS Only) และ Stateless FastAPI AI Service
5. เคารพโครงสร้างทีม 5 คนตาม v1.2 Team-Revised
```
