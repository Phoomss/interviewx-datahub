# InterviewX — Master Knowledge Pack (v1.3 — Scope Re-baselined)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL**  
> **เอกสารต้นฉบับที่คงสภาพเดิม 100%:** [INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2_TeamRevised.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/07_Development_Documentation/INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2_TeamRevised.md)  
> **วัตถุประสงค์:** Single Source of Truth Knowledge Base ฉบับปรับปรุงที่แก้ไขข้อขัดแย้งระหว่างเอกสาร (C-01 ถึง C-06) และปรับ Scope สู่ Software & IT Internship / Entry-level

---

## 1. ข้อมูลภาพรวมโครงการ (Project Overview & Revised Scope) `[MODIFIED]`

- **ชื่อโครงการ:** InterviewX — AI-Powered Mock Interview Platform for Software & IT Internship and Entry-level Candidates
- **Target Domain:** Software Developer / IT
- **Target Users:** Internship Candidates, Fresh Graduates, Entry-level / Junior Candidates
- **Initial Job Roles (R1):**
  1. Frontend Developer
  2. Backend Developer
  3. QA / Software Tester
- **Future Job Roles (R2):**
  4. Full Stack Developer
  5. IT Support
  6. Data / IT Analyst
- **หมวดหมู่ที่ตัดออกจาก R1–R2 (`REMOVED FROM SCOPE`):** สัมภาษณ์งานทั่วไปนอกสาย IT, ศึกษาต่อ, ทุนการศึกษา, วีซ่า (พิจารณาใหม่ใน R3 Future Domain Expansion)

---

## 2. แผนการปล่อยระบบ (Release Roadmap v1.3) `[MODIFIED]`

| Release | ชื่อเฟส | ขอบเขตการทำงาน (Scope) | สถานะทางสถาปัตยกรรม |
|---|---|---|---|
| **R1 (MVP)** | Focused Core MVP (Software & IT) | - Auth, Profile (IT Role & Experience Level), Interview Setup (`FR37`)<br>- Software/IT Question Bank (Frontend, Backend, QA × Internship/Fresh Grad/Entry-level)<br>- Text Interview, Pressure Practice / Timer (`FR06`)<br>- AI Evaluation, IT Rubric Scoring, STAR Analysis, Explainable Feedback (`FR08, FR11`)<br>- Basic Thai/English (`FR09-R1`), Interview History (`FR14`), Basic Progress Summary (`FR13-R1`)<br>- Responsive Web Desktop/Tablet/Mobile Browser (`FR15`)<br>- Admin Question Bank, Rubric, AI Config, Expert Validation (`FR34`), AI Failure/Appeal (`FR36`)<br>- PDPA/Consent (`FR17, FR35`), Immutable Audit (`FR32`), Session Resilience (`FR33`)<br>- **AI Token Usage & Cost Tracking (`FR38`, `NFR06`)** | **Core Services Only**<br>(Next.js Web + NestJS API + BullMQ/Redis + Evaluation Worker + FastAPI AI Service + Core PostgreSQL) |
| **R2** | AI Enhancement | - Voice Interview & STT (`FR05-V, FR05.1`)<br>- Speech Indicators: WPM, Pause, Filler Words (`FR10`)<br>- Advanced English Feedback (`FR09-R2`), Example Responses (`FR12`)<br>- Advanced Progress Dashboard (`FR13-R2`)<br>- Adaptive Difficulty & AI Question Adaptation (`FR03`)<br>- Question Diversity (`FR07`), Dataset Expansion & Additional IT Roles (`FR16`: Full Stack, IT Support, Data/IT Analyst) | ขยาย Worker + Speech Analytics + Private Object Storage (MinIO/S3) |
| **R3** | Commercialization & Research | - Subscription, Package Catalog, Payment Gateway, Transaction History, Receipt, Renewal/Refund (`FR19–FR30`)<br>- Researcher Portal & Research Data Export (`FR18, FR18.1, FR32.1`)<br>- Business Metrics, Commercial Analytics & Future Job Domain Expansion (`FR31`) | แยก `billing-service` และ `research-service` พร้อม DB แยกเด็ดขาด |
| **Bonus** | Native Mobile App *(Optional Extension)* | - React Native / Expo (iOS / Android) (`FR15-M`)<br>- Shared Backend REST API, Shared Auth, Shared User Data<br>- Push Notifications, Biometric Auth, Deep Linking | **ไม่เป็นเงื่อนไขบังคับของ Main Roadmap** |

---

## 3. การแก้ไขข้อขัดแย้งจาก v1.2 (Resolved Cross-Document Conflicts) `[MODIFIED]`

1. **แก้ C-01:** จัด `FR18` และ `FR18.1` ให้อยู่ใน **R3** ตรงกันทุกเอกสาร (SRS, Excel, Diagrams, Master Pack)
2. **แก้ C-02:** ปรับตาราง FR ใน Master Pack ให้ตรงกับ Excel/SRS Canonical IDs 100%:
   - `FR03` = Adaptive Difficulty (R2), `FR06` = Pressure Practice (R1), `FR07` = Question Diversity (R2), `FR09` = Basic TH/EN (R1) + Advanced EN (R2), `FR12` = Example Responses (R2), `FR13` = Basic Summary (R1) + Advanced Dashboard (R2), `FR15` = Responsive Web Access (R1) + `FR15-M` Mobile (Bonus), `FR16` = Practice Mode & IT Expansion (R2)
3. **แก้ C-03:** ยึดรหัส `NFR01–NFR24` ตาม Excel v1.3 (`NFR04` Non-AI P95 ≤ 2s / AI P95 ≤ 15s, `NFR05` ≥ 99.5%, `NFR06` Unit Economics + Token Cost, `NFR12` Idempotency)
4. **แก้ C-04:** แยก **5 Security Roles** (`Guest`, `Registered User`, `Researcher`, `Payment/Finance Admin`, `System Admin`) ออกจาก **Subscription Tiers** (`Free`, `Basic`, `Pro`)

---

## 4. สถาปัตยกรรมและกฎเหล็ก (Architecture & Invariants) `[KEEP]`

คง Architecture Invariants 4 ข้อจาก v1.2 100%:
1. **Single Ownership ของ Core Database:** มีเพียง NestJS Core เท่านั้นที่เข้าถึง Core PostgreSQL ห้าม FastAPI AI Service เชื่อมต่อ DB โดยตรง
2. **Transactional Outbox, Idempotency & Session Resilience:** บันทึกคำตอบ + Job + Idempotency Key + Outbox Event ใน Transaction เดียวกัน
3. **Database Isolation (R3):** Billing และ Research แยก DB และ Credentials จาก Core DB
4. **Privacy & Consent Separation:** แยก Lawful Basis ของบริการหลักออกจาก Research/Voice Consent

---

## 5. โครงสร้างทีมพัฒนาและ Ownership Matrix `[KEEP]`

คงโครงสร้างทีมพัฒนา 5 คนตาม v1.2 Team-Revised 100%:
- **นายนรงศักดิ์ ภูมิประเสริฐ (Tech Lead):** System Architecture, Backend Technical Governance, FastAPI AI Service & Rubric Engine Owner, DevOps
- **นายสมหมาย สุภาวงค์ (UX/UI Lead & Frontend Lead):** UX/UI, Design System & Next.js Frontend Primary Owner
- **นายกิติกร เทศธรรม (Fullstack Developer):** Backend Primary (Auth, Identity, Profile, RBAC, API, Prisma) & Frontend Supporting
- **นายจิรเมธ วงษ์กัณหา (Fullstack Developer):** Backend Primary (Interview, Question Bank, Answer, BullMQ/Redis, Outbox, Idempotency, Worker) & Frontend Supporting
- **นายณัฐพล กลิ่นจุ่น (BA / QA / Tester / Documentation):** Requirements, RTM, Testing, Defect Tracking, Documentation

---

## 6. AI System Grounding Prompt (Updated for v1.3) `[MODIFIED]`

```text
คุณคือ Senior Software Architect & Technical Lead ประจำโครงการ InterviewX
ให้ปฏิบัติตามกฎเกณฑ์ต่อไปนี้อย่างเคร่งครัด:
1. ยึดข้อมูลใน InterviewX v1.3 Scope Re-baseline (SRS v1.3 + Excel v1.3 + Master Knowledge Pack v1.3) เป็นกรอบอ้างอิง (สถานะ Proposed จนกว่าจะอนุมัติ)
2. โฟกัสเฉพาะ Software & IT Domain (R1: Frontend, Backend, QA × Internship, Fresh Graduate, Entry-level)
3. แยกขอบเขตตาม Release อย่างเคร่งครัด:
   - R1 = Focused Core Text MVP (Web Responsive) + Pressure Timer + Basic TH/EN + STAR/Explainable Feedback + Basic Progress + Expert Validation + AI Token/Cost Tracking
   - R2 = Voice/STT + Speech Indicators + Advanced EN + Adaptive Difficulty + Dataset Expansion (Full Stack, IT Support, Data Analyst)
   - R3 = Billing/Subscriptions + Researcher Portal/Export + Commercial Analytics
   - Bonus = Native Mobile App (React Native/Expo) ไม่เป็น Blocker ของ Main Roadmap
4. เคารพโครงสร้างทีม 5 คนและ Ownership Matrix ตาม v1.2 Team-Revised
5. คง Single Ownership ของ Core PostgreSQL (NestJS Only), Transactional Outbox, Idempotency, Session Resilience และ PDPA ในทุกจุด
```
