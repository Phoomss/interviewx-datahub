# เอกสารแสดงความต้องการของระบบซอฟต์แวร์ (Software Requirements Specification: SRS v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — PENDING FINAL TEAM/ADVISOR APPROVAL**  
> **เอกสารต้นฉบับที่คงสภาพเดิม 100%:** [InterviewX_SRS_Report_v1.2_TeamRevised_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/03_SRS_Requirements/InterviewX_SRS_Report_v1.2_TeamRevised_TH.md)  
> **Workbook อ้างอิง:** [InterviewX_FR_NFR_RBAC_v1.3_SCOPE_REBASED_DRAFT.xlsx](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_FR_NFR_RBAC_v1.3_SCOPE_REBASED_DRAFT.xlsx)

---

## 1. บทนำ ขอบเขต และโครงสร้างทีมพัฒนา

### 1.1 Product Vision & Primary MVP Target `[MODIFIED / REDUCED]`
- **ทิศทางใหม่:** InterviewX — AI-Powered Interview Practice & Technical Communication Development Platform for IT & Software Talent
- **Primary MVP Target (R1):** **Software Developer Internship Candidates ONLY** (นักศึกษา SE/CS/IT เตรียมสมัครฝึกงานตำแหน่ง Software Developer Intern)
- **Future Career Expansion (R1.x):** Entry-level / Junior Software Developer, IT / Software Admission, Other IT-related Career Paths (เปิดใช้งานเมื่อผ่าน Content & Rubric Validation แยกแต่ละระยะ)
- **ขอบเขตการประเมิน AI:** ห้ามกล่าวอ้างว่าระบบวัดบุคลิกภาพ ความมั่นใจ หรือภาษากายได้จาก Text Interview (`C-07` Resolved)

### 1.2 หลักฐานจากการสำรวจเดิม (`n=102`) และข้อจำกัด `[KEEP + CLARIFIED]`
- อ้างอิง [INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/02_Research_Analysis/survey/INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md): ผลสำรวจเดิมสะท้อนความต้องการฝึกสัมภาษณ์ทั่วไป (68.63% ประหม่า, 62.75% ไม่เคยได้ Feedback) แต่**ไม่ได้พิสูจน์ความต้องการเฉพาะของ Software Developer Internship** จึงต้องทำ Focused User Research เพิ่มเติมในระยะ **P0**

### 1.3 โครงสร้างทีมพัฒนา บทบาทหน้าที่ และ Ownership Matrix `[KEEP]`
คงโครงสร้างทีม 5 คนตาม v1.2 Team-Revised 100%:
1. **นายนรงศักดิ์ ภูมิประเสริฐ (Tech Lead):** System Architecture, Backend Governance, FastAPI AI Service & Rubric Engine Owner, DevOps/CI-CD
2. **นายสมหมาย สุภาวงค์ (UX/UI Lead & Frontend Lead):** UX/UI, Design System & Next.js Frontend Primary Owner
3. **นายกิติกร เทศธรรม (Fullstack Developer):** Backend Primary (Auth, Identity, Profile, RBAC, REST API, Prisma) & Frontend Supporting
4. **นายจิรเมธ วงษ์กัณหา (Fullstack Developer):** Backend Primary (Interview Session, Question Bank, Answer API, BullMQ/Redis, Outbox, Idempotency, Worker) & Frontend Supporting
5. **นายณัฐพล กลิ่นจุ่น (BA / QA / Tester / Documentation):** Requirement Analysis, RTM, Testing, Defect Tracking, Technical Documentation

---

## 2. ข้อกำหนดเชิงหน้าที่ (Functional Requirements — Preserving All Original IDs)

### 2.1 R1 — Focused Internship MVP

| ID | ชื่อข้อกำหนด | สถานะ v1.3 | Priority | สรุปข้อกำหนดและเกณฑ์การยอมรับ |
|---|---|---|---|---|
| **FR01** | Registration, Login & Session Security | `KEEP` | Must | Email/Password (Argon2id/bcrypt), Email Verification, JWT (15m) + Refresh Token (7d) ใน HTTP-only Cookie |
| **FR02** | User Status & Profile | `REDUCED` | Must | จำกัด Career Context ใน R1 เฉพาะ Software Developer Internship; Career Stages อื่นย้ายไป R1.x |
| **FR37** | Software Developer Intern Interview Setup | `ADDED` | Must | ตั้งค่าสัมภาษณ์สำหรับ Software Developer Intern (General, Behavioral, Situational, Fundamental Technical) |
| **FR04** | Question Bank Delivery | `REDUCED` | Must | ดึงคำถาม Software Developer Intern จากคลัง (Planning Target ≥ 50 ข้อ: 10/15/10/15) ที่มี Expert Review Status |
| **FR05** | Text Answer Submission | `KEEP` | Must | บันทึกคำตอบข้อความ, Draft Autosave (5s), `Idempotency-Key`, Transactional Outbox |
| **FR08** | Rubric-Based AI Scoring | `MODIFIED` | Must | ประเมิน 5 มิติ: Relevance, Structure, Logic, Completeness, **Technical Correctness** (อิง Reference Knowledge); ตัด Confidence ออก (`C-07`); ตรึง Model/Prompt/Rubric Version |
| **FR11** | Evidence-based Feedback & STAR Guidance | `MODIFIED` | Must | แสดง Feedback อ้างอิงหลักฐานข้อความจริง (Zero Hallucinated Citations), Actionable Suggestions และ STAR Guidance เฉพาะคำถามที่เหมาะสม |
| **FR14** | Interview History | `KEEP` | Must | ดู คัดกรอง และ Soft-delete ประวัติการฝึกของตนเอง |
| **FR15** | Responsive Web Access | `REDUCED` | Must | รองรับ Desktop, Tablet, Mobile Browser (แยก Native Mobile เป็น `FR15-M` Bonus) |
| **FR17** | Privacy Notice & PDPA Consent | `KEEP` | Must | แยก Lawful Basis สัญญาบริการออกจาก Consent เสริม; บันทึก `consent_events` แบบ Append-only |
| **FR32** | Immutable Admin Audit | `KEEP` | Must | บันทึกกิจกรรม Admin ใน `audit_log` แบบ Append-only (Web Only) |
| **FR33** | Session Resilience | `KEEP` | Must | แคชคำตอบเมื่อเน็ตหลุด ส่งซ้ำด้วย `Idempotency-Key` เดิม, Timeout & DLQ |
| **FR34** | Question, Knowledge & AI Config Management | `MODIFIED` | Must | จัดการ Question Bank, **Reference Knowledge, Expected Concepts, Question/Rubric Versioning, Expert Review Status, Source Attribution**, AI Config & Human Review |
| **FR35** | Data Rights Request (DSR) | `KEEP` | Must | รองรับ Access, Export, Delete ตาม PDPA ภายใน 30 วัน |
| **FR36** | AI Failure Handling & Appeal | `KEEP` | Must | แจ้ง Error โปร่งใส (ไม่สร้างคะแนนเท็จ), Retry และ Appeal เข้าคิว Human Review |
| **FR38** | AI Cost Management | `ADDED` | Must | Token Usage Tracking, Cost/Request, Cost/Session, Model/Provider Tracking, Quota/Limits, Retry Cost Monitoring, Basic Admin Cost View (ห้าม Defer) |

### 2.2 Part 2.2 Should / Secondary Features (`PENDING APPROVAL` for R1 vs R1.x/R2)
- **`FR06` (Timed Interview / Pressure Mode):** `PENDING APPROVAL` (`OD-07`) — พิจารณาใส่ Frontend Timer ใน R1 หาก Effort ต่ำ
- **`FR03` (Difficulty Selection):** `PENDING APPROVAL` (`OD-08`) — แนะนำไว้ **R1.x / R2** เนื่องจากต้อง Validate Rubric แยกหลายระดับ
- **`FR13` (Basic Progress Summary / Adv Dashboard):** `PENDING APPROVAL` (`OD-09`) — Basic Summary พิจารณา R1; Advanced Dashboard คง R2

### 2.3 Deferred Releases (`R1.x`, `R2`, `R3`, `Bonus`)
- **R1.x:** Career-stage Expansion (Entry-level Software Dev, IT/SW Admission, Other IT Paths)
- **R2 (`DEFERRED`):** `FR05-V` (Voice/STT), `FR05.1` (Voice Retention), `FR07` (Diversity), `FR09` (Advanced English for IT), `FR10` (WPM/Pause/Filler), `FR12` (Example Responses), `FR13` (Adv Dashboard), `FR16` (Practice Modes)
- **R3 (`DEFERRED`):** `FR18, FR18.1, FR32.1` (Researcher Portal & Data Export — ยืนยันอยู่ R3 แก้ `C-01`), `FR19–FR31` (Subscription, Payment, Billing, Analytics)
- **Bonus (`DEFERRED`):** `FR15-M` (Native Mobile React Native/Expo)

---

## 3. ข้อกำหนดไม่ใช่เชิงหน้าที่ (NFR01–NFR24) & RBAC

- **NFR01–NFR24:** คงรหัสเดิมครบ 24 ข้อ (11 `KEEP`, 13 `MODIFIED` เพื่อปรับ Platform Target เป็น Responsive Web R1 / Mobile Bonus และขยาย `NFR06` รองรับ `FR38` ครบ 7 ด้าน); คง **`NFR02`** AI-Human Correlation `>= 0.70` และ **`NFR04`** Non-AI P95 `<= 2.0s` / AI P95 `<= 15.0s` (แก้ `C-08`)
- **RBAC:** คง 5 Canonical Security Roles (`Guest`, `Registered User`, `Researcher`, `Payment/Finance Admin`, `System Admin`) ตาม Excel/SRS v1.2 (แก้ `C-04`)
