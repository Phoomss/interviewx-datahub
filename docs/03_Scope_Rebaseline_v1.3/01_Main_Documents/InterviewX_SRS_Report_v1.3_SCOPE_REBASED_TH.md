# เอกสารแสดงความต้องการของระบบซอฟต์แวร์ฉบับปรับขอบเขต (Software Requirements Specification: SRS v1.3 — Scope Re-baselined)

> **โครงการ:** InterviewX — แพลตฟอร์มฝึกสัมภาษณ์งานอัจฉริยะด้วย AI สำหรับผู้สมัครสาย Software & IT (ระดับฝึกงาน จบใหม่ และเริ่มต้นทำงาน)  
> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL** (ยังไม่ถือเป็น Approved Baseline จนกว่าทีมจะลงนามอนุมัติ)  
> **เอกสารต้นฉบับที่คงสภาพเดิม 100%:** [InterviewX_SRS_Report_v1.2_TeamRevised_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/03_SRS_Requirements/InterviewX_SRS_Report_v1.2_TeamRevised_TH.md)  
> **Workbook ควบคุมการเปลี่ยนแปลง:** [InterviewX_FR_NFR_RBAC_v1.3_SCOPE_REBASED_TH.xlsx](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Scope_Rebaseline_v1.3/02_Excel_Requirements/InterviewX_FR_NFR_RBAC_v1.3_SCOPE_REBASED_TH.xlsx)  
> **วันที่จัดทำ:** 13 ธันวาคม 2026

---

## คำอธิบายสถานะการเปลี่ยนแปลง (Change Marking Legend)
- **KEEP:** คงเนื้อหาและข้อกำหนดเดิมจาก v1.2
- **MODIFIED:** ปรับปรุงขอบเขตหรือรายละเอียดจาก v1.2 ให้สอดคล้องกับสาย Software & IT
- **ADDED:** เพิ่มข้อกำหนดหรือเนื้อหาใหม่ใน v1.3 (`FR37`, `FR38`)
- **DEFERRED:** เลื่อนออกไป Release อื่น หรือปรับเป็น Bonus / Optional Extension (`FR15-M`)
- **REMOVED FROM SCOPE:** เสนอให้นำออกจากขอบเขต R1–R2 (คงประวัติไว้ใน Change Log / Scope Mapping)
- **PENDING APPROVAL:** รอการอนุมัติจากทีมพัฒนา

---

## 1. บทนำ ขอบเขตใหม่ และข้อมูลเชิงประจักษ์ `[MODIFIED]`

### 1.1 ทิศทางใหม่ของโครงการ (New Project Scope) `[MODIFIED]`
ปรับทิศทางจากแพลตฟอร์มสัมภาษณ์งานทั่วไป (Universal Job) เป็น:
**InterviewX — AI-Powered Mock Interview Platform for Software & IT Internship and Entry-level Candidates**

- **Target Domain:** Software Developer / IT
- **Target Users:**
  1. Internship Candidates (นักศึกษาฝึกงาน)
  2. Fresh Graduates (บัณฑิตจบใหม่)
  3. Entry-level / Junior Candidates (ผู้เริ่มต้นทำงานสาย IT)
- **Initial Job Roles (R1 Proposed):**
  1. Frontend Developer
  2. Backend Developer
  3. QA / Software Tester
- **Future Job Roles (R2 Expansion):**
  4. Full Stack Developer
  5. IT Support
  6. Data / IT Analyst
- **หมวดหมู่ที่เสนอตัดออกจาก R1–R2 (`REMOVED FROM SCOPE` สำหรับ R1–R2):** สัมภาษณ์งานทั่วไปนอกสาย IT, สัมภาษณ์เข้าศึกษาต่อ (University Admission), สัมภาษณ์ทุนการศึกษา (Scholarship), สัมภาษณ์วีซ่า/ต่างประเทศ (พิจารณาเป็น Future Job Domain Expansion ใน R3)

### 1.2 หลักฐานจากการสำรวจความต้องการ (Survey Evidence Base — n=102) `[KEEP + MODIFIED Alignment]`
อ้างอิงจาก [INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/02_Research_Analysis/survey/INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md):
- **กลุ่มเป้าหมายหลักตรงตาม Scope ใหม่:** นักเรียน/นักศึกษา **66.67% (68 คน)** + บัณฑิตจบใหม่ **18.63% (19 คน)** = **85.30%** ของกลุ่มตัวอย่างทั้งหมด
- **ประสบการณ์สัมภาษณ์น้อย:** 67.65% มีประสบการณ์สัมภาษณ์ 0–2 ครั้ง (1–2 ครั้ง 50.98%, ไม่เคยเลย 16.67%)
- **Pain Points ที่สนับสนุน R1 Features:**
  - ความกังวล/ประหม่า: **68.63%** → สนับสนุนการย้าย **FR06 (Pressure Practice / Timer)** เข้าสู่ **R1**
  - ไม่มั่นใจในการตอบ / ไม่เคยได้รับ Feedback: **63.73% / 62.75%** → สนับสนุน **FR08, FR11 (Explainable Rubric & STAR Analysis)**
  - ใช้ภาษาอังกฤษไม่คล่อง: **48.04%** → สนับสนุน **FR09 (Basic TH/EN ใน R1, Advanced EN ใน R2)**
  - เวลาเตรียมตัว ≤ 1 ชั่วโมง: **63.73%** → สนับสนุน Quick Text Practice Session ใน **R1**
- **Platform Preference:** ต้องการ Web + Mobile 82.35% และโต้ตอบได้ทั้ง Text + Voice 74.51% (Text-only 16.67%) → ใน v1.3 ตอบสนองผ่าน **Responsive Web (Desktop/Tablet/Mobile Browser)** ใน R1 และจัด **Native Mobile** เป็น **Bonus (`FR15-M`)** เพื่อลดความเสี่ยงการส่งมอบ R1

### 1.3 โครงสร้างทีมพัฒนา บทบาทหน้าที่ และ Ownership Matrix `[KEEP]`
คงโครงสร้างทีมพัฒนา 5 คนตามเอกสาร v1.2 Team-Revised 100%:
1. **นายนรงศักดิ์ ภูมิประเสริฐ (Tech Lead):** System Architecture, Backend Technical Governance & FastAPI AI Service / Rubric Engine Owner, DevOps/CI-CD
2. **นายสมหมาย สุภาวงค์ (UX/UI Lead & Frontend Lead):** UX/UI Design, Design System & Next.js Frontend Primary Owner (และ Native Mobile แนวทาง Bonus)
3. **นายกิติกร เทศธรรม (Fullstack Developer):** Backend Primary (Auth, Identity, User Profile, RBAC, REST API, Prisma) & Frontend Supporting
4. **นายจิรเมธ วงษ์กัณหา (Fullstack Developer):** Backend Primary (Interview Session, Question Bank, Answer API, BullMQ/Redis, Outbox, Idempotency, Worker Integration) & Frontend Supporting
5. **นายณัฐพล กลิ่นจุ่น (BA / QA / Tester / Documentation):** Requirement Analysis, RTM, Test Cases & Testing (Unit/API/Integration/System), Documentation

---

## 2. แผนการปล่อยระบบและข้อกำหนดเชิงหน้าที่ (Release Re-baselining & Functional Requirements)

### 2.1 สรุปการจัดกลุ่ม Release Roadmap ใหม่ `[MODIFIED]`
- **R1 — Focused Core MVP:** Text-based Software/IT Mock Interview (Frontend, Backend, QA × Internship/Fresh Grad/Entry-level), Rubric Scoring + STAR Analysis + Explainable Feedback, Basic TH/EN, Pressure Practice / Timer, Basic Progress Summary, Admin Question/Rubric/AI Config + Expert Validation, AI Failure/Appeal, PDPA/Consent, Security/Audit, **AI Token Usage / Cost Tracking (`FR38`)**.
- **R2 — AI Enhancement:** Voice Interview + STT (`FR05-V`, `FR05.1`), Speech Indicators: WPM/Pause/Filler (`FR10`), Advanced English Feedback (`FR09-R2`), Advanced Progress Dashboard (`FR13-R2`), Adaptive Difficulty & AI Question Adaptation (`FR03`), Question Diversity (`FR07`), Example Responses (`FR12`), Dataset Expansion & Additional IT Roles (`FR16`: Full Stack, IT Support, Data/IT Analyst).
- **R3 — Commercialization & Research:** Subscription, Package Catalog, Payment Gateway, Transaction History, Receipt, Renewal/Refund (`FR19–FR30`), Researcher Portal & Research Data Export (`FR18, FR18.1, FR32.1` — ยืนยันอยู่ R3 เพื่อแก้ข้อขัดแย้ง C-01), Business Metrics & Commercial Analytics (`FR31`), Future Job Domain Expansion.
- **Bonus — Native Mobile Application (`FR15-M`):** React Native / Expo (iOS/Android), Shared Backend REST API/Auth/User Data, Push Notifications, Biometric Auth, Deep Linking — **ไม่เป็นเงื่อนไขบังคับในการส่งมอบ Main Roadmap**

---

### 2.2 ข้อกำหนดเชิงหน้าที่รอบ R1: Focused Core MVP (17 ข้อกำหนด)

1. **`FR01` — Registration, Login & Session Security** `[KEEP | Must | R1]`  
   สมัครสมาชิก ยืนยันอีเมล เข้าสู่ระบบ/ออกจากระบบ รีเซ็ตรหัสผ่าน และจัดการ JWT/Refresh Token (Argon2id/bcrypt) บน Responsive Web (และรองรับ Shared Auth เมื่อเปิด Bonus Mobile)
2. **`FR02` — User Status & Profile** `[MODIFIED | Must | R1]`  
   ระบุ/แก้ไขสถานะ (`Internship`, `Fresh Graduate`, `Entry-level`) และตำแหน่งงานเป้าหมายสาย Software/IT (`Frontend`, `Backend`, `QA`) พร้อมข้าม Onboarding ได้
3. **`FR37` — Software/IT Interview Setup** `[ADDED | Must | R1]`  
   เลือกตำแหน่งงานสาย IT, ระดับประสบการณ์ (`Internship`, `Fresh Graduate`, `Entry-level`) และประเภทคำถาม (`Technical`, `Behavioral`, `Situational`) ก่อนเริ่มเซสชันสัมภาษณ์
4. **`FR04` — Software/IT Question Delivery** `[MODIFIED | Must | R1]`  
   ดึงคำถาม Technical, Behavioral และ Situational จาก Question Bank ที่ผ่าน Expert Validation ตามตำแหน่งงานและระดับประสบการณ์ (ตัดหมวดหมู่ Non-IT ออกจากการส่งมอบ R1–R2)
5. **`FR05` — Text Answer Submission** `[KEEP | Must | R1]`  
   รับและบันทึกคำตอบข้อความอย่างปลอดภัย พร้อม Draft Autosave ทุก 5 วินาที, `Idempotency-Key` (UUIDv4) และ Transactional Outbox
6. **`FR06` — Pressure Practice / Timer** `[RELEASE CHANGED (R2→R1) & PRIORITY CHANGED (Could→Should) | Should | R1]`  
   โหมดจำลองสัมภาษณ์แบบจับเวลาถอยหลังโดยสมัครใจ บันทึกคำตอบอัตโนมัติเมื่อหมดเวลา และออกจากโหมดได้ทันที
7. **`FR08` — Rubric-Based AI Scoring & STAR Analysis** `[MODIFIED | Must | R1]`  
   ประเมินคำตอบบน FastAPI AI Service ตาม Rubric เฉพาะตำแหน่งสาย IT และระดับประสบการณ์ พร้อมวิเคราะห์โครงสร้าง **STAR (Situation, Task, Action, Result)** และเหตุผลประกอบ (หมายเหตุ: สเกลคะแนน 0–100 vs 0–10 อยู่ที่ `OD-05`)
8. **`FR09` (Part 1) — Basic Thai / English Support** `[RELEASE CHANGED (R2→R1 Split) | Should | R1]`  
   รองรับการสัมภาษณ์ คำถาม และ Explainable Feedback ทั้งภาษาไทยและภาษาอังกฤษพื้นฐานใน R1
9. **`FR11` — Explainable Feedback** `[MODIFIED | Must | R1]`  
   แสดงจุดเด่น จุดที่ควรปรับปรุง ผล STAR และแนวทางฝึกถัดไป โดยอ้างอิงข้อความจริงจากคำตอบของ Candidate (`Zero Hallucinated Citations`)
10. **`FR13` (Part 1) — Basic Progress Summary** `[RELEASE CHANGED (R2→R1 Split) | Should | R1]`  
    แสดงสรุปพัฒนาการพื้นฐานใน R1 (จำนวนเซสชัน คะแนนเฉลี่ยรายตำแหน่ง/หมวด) ก่อนขยายเป็น Advanced Dashboard ใน R2
11. **`FR14` — Interview History** `[KEEP | Must | R1]`  
    ดู คัดกรอง และลบประวัติคำถาม คำตอบ คะแนน และ Feedback ของตนเอง (Soft Delete)
12. **`FR15` — Responsive Web Access (Desktop / Tablet / Mobile Browser)** `[MODIFIED | Must | R1]`  
    รองรับ Responsive Web (`>=1024px`, `768–1023px`, `360–767px`) ครบทุกบทบาท; Admin/Researcher ใช้ Web Only; **Native Mobile แยกเป็น `FR15-M` (Bonus)**
13. **`FR17` — Privacy Notice & PDPA Consent** `[KEEP | Must | R1]`  
    แสดง Privacy Notice แยกฐานสัญญาบริการออกจาก Consent เสริม พร้อมบันทึกใน `consent_events` แบบ Append-only
14. **`FR32` — Immutable Admin Audit** `[KEEP | Must | R1 | Web Only]`  
    บันทึกการกระทำของ Admin ใน `audit_log` แบบ Append-only
15. **`FR33` — Session Resilience** `[KEEP | Must | R1]`  
    เก็บแคชคำตอบบนเครื่องเมื่อเครือข่ายขัดข้อง ส่งซ้ำด้วย `Idempotency-Key` เดิม และมี Timeout/DLQ
16. **`FR34` — Admin Question Bank, Rubric, AI Config & Expert Validation** `[MODIFIED | Must | R1 | Web Only]`  
    จัดการ Question Bank สาย IT, Rubric ตามระดับประสบการณ์, Prompt Version (Immutable + Rollback) และ **Human Review / Expert Validation Workflow** ก่อนเผยแพร่
17. **`FR35` — Data Rights Request (DSR)** `[KEEP | Must | R1]`  
    รองรับคำขอเข้าถึง Export และลบข้อมูลส่วนบุคคลตาม PDPA ภายใน SLA 30 วัน
18. **`FR36` — AI Failure Handling & Appeal** `[KEEP | Must | R1]`  
    แจ้งข้อผิดพลาด AI อย่างโปร่งใส (ห้ามสร้างคะแนนเท็จ) รองรับ Retry และยื่นอุทธรณ์ผลคะแนนเข้าคิว Human Review
19. **`FR38` — AI Token Usage & Cost Tracking** `[ADDED | Must | R1]`  
    ติดตาม `prompt_tokens`, `completion_tokens`, `total_tokens` และต้นทุนประมาณการต่อคำขอ/เซสชัน พร้อม Budget Threshold Alerts

---

### 2.3 ข้อกำหนดเชิงหน้าที่รอบ R2: AI Enhancement (9 ข้อกำหนด)

- **`FR03` — Adaptive Difficulty & AI Question Adaptation** `[MODIFIED | Should | R2]`: ปรับระดับความยากและคำถามตามผลการฝึกย้อนหลังของ Candidate สาย IT
- **`FR05-V` — Voice Answer & Speech-to-Text (STT)** `[KEEP | Should | R2]`: บันทึกเสียง อัปโหลดผ่าน Signed URL แปลงเป็นข้อความ และให้ผู้ใช้ตรวจสอบ/แก้ไข Transcript
- **`FR05.1` — Voice-Retention Choice** `[KEEP | Must | R2]`: ขอ Consent แยกว่าจะลบไฟล์เสียงทันทีหลังประมวลผล (<= 24 ชม.) หรือเก็บเพื่อฟังย้อนหลัง (<= 90 วัน)
- **`FR07` — Question Diversity** `[KEEP | Should | R2]`: ป้องกันการสุ่มคำถามซ้ำภายใน 5 เซสชันล่าสุด
- **`FR09` (Part 2) — Advanced English Feedback** `[MODIFIED | Should | R2]`: วิเคราะห์ Grammar, Vocabulary และ Clarity ภาษาอังกฤษเชิงลึกโดยแยกจากคะแนนเนื้อหา
- **`FR10` — Speech Indicators (WPM, Pause, Filler Words)** `[KEEP | Should | R2]`: วิเคราะห์ความเร็วในการพูด การหยุดพัก และคำฟุ่มเฟือย พร้อม Disclaimer เพื่อการฝึกซ้อม
- **`FR12` — Example Responses (STAR)** `[KEEP | Could | R2]`: แสดงตัวอย่างแนวทางคำตอบที่ดีตามตำแหน่งงานและระดับประสบการณ์
- **`FR13` (Part 2) — Advanced Progress Dashboard** `[MODIFIED | Should | R2]`: แดชบอร์ดกราฟแนวโน้มพัฒนาการเชิงลึกและ Skill Gap ตาม Rubric
- **`FR16` — Dataset Expansion, Practice Mode & Additional IT Roles** `[MODIFIED | Should | R2]`: เลือกรูปแบบฝึก Text/Voice/Mixed และขยายชุดข้อมูลสู่ตำแหน่ง **Full Stack Developer, IT Support, Data / IT Analyst**

---

### 2.4 ข้อกำหนดเชิงหน้าที่รอบ R3: Commercialization & Research (16 ข้อกำหนด)

- **`FR18` — Contact Opt-in** `[MODIFIED (C-01 Resolved → R3) | Should | R3]`
- **`FR18.1` — Research Access Authorization (Researcher Portal & Data Export)** `[MODIFIED (C-01 Resolved → R3) | Must | R3]`
- **`FR19`–`FR30` — Subscription, Package Catalog, Payment Gateway, Receipt, Renewal, Refund, Transaction History, Admin Package Versioning** `[KEEP | Must/Should | R3]`
- **`FR31` — Business Metrics, Commercial Analytics & Future Job Domain Expansion** `[MODIFIED | Could | R3]`
- **`FR32.1` — Research Access Audit** `[KEEP | Must | R3]`

---

### 2.5 ข้อกำหนดโบนัส: Bonus — Native Mobile Application (`FR15-M`) `[DEFERRED]`
- **`FR15-M` — Native Mobile Application (React Native / Expo: iOS & Android)** `[DEFERRED | Could | Bonus]`
  - ใช้ Shared Backend REST API, Shared Authentication (Unified JWT) และ Shared User Data ร่วมกับ Web
  - รองรับ Push Notifications, Biometric Authentication และ Deep Linking
  - **เงื่อนไข:** ไม่เป็นเงื่อนไขบังคับในการส่งมอบ R1–R3

---

## 3. ข้อกำหนดไม่ใช่เชิงหน้าที่ (Non-Functional Requirements: NFR01–NFR24) `[MODIFIED]`

คงรหัส **NFR01–NFR24** ครบทั้ง 24 ข้อตาม Excel Baseline โดยมีรายละเอียดการปรับปรุงหลักใน v1.3 ดังนี้:
- **Security & Privacy (`NFR01, NFR09, NFR17, NFR18, NFR19, NFR20`):** `NFR01` และ `NFR09` ปรับหมายเหตุให้ Mobile Keychain/Keystore และ Mobile Audio Cache มีผลเมื่อเปิดใช้ R2/Bonus ส่วน R1 บังคับ HTTP-only Cookies, RBAC 100% ที่ Backend (`NFR19`), และ Server-side Prompt Injection Guardrails (`NFR20`)
- **AI Quality (`NFR02, NFR21`):** `NFR02` Correlation `>= 0.70` และ MAE `<= 15` (ประเด็น `0.70` vs `0.75` บันทึกใน `OD-04`); `NFR21` Immutable Rubric/Prompt/Model Versioning
- **Performance & Availability (`NFR04, NFR05, NFR13, NFR14, NFR22, NFR23, NFR24`):** R1 Non-AI P95 `<= 2.0s`, AI Evaluation P95 `<= 15.0s`, Availability `>= 99.5%`, Load Test 100 Concurrent Users บน Web (`NFR22`), RPO `<= 24h` / RTO `<= 8h` (`NFR23`)
- **Usability & Accessibility (`NFR03, NFR07, NFR08`):** `SUS >= 70` บน Responsive Web (`NFR03`), Basic Thai/English ใน R1 (`NFR07`), WCAG 2.2 AA บน Web (`NFR08`, ส่วน Mobile Accessibility เลื่อนไป Bonus)
- **Business & Transaction Integrity (`NFR06, NFR10, NFR11, NFR12, NFR15, NFR16`):** **`NFR06` (Unit Economics)** ขยายให้ครอบคลุมการติดตาม AI Token Usage & Cost ต่อเซสชันใน R1 (`FR38`)

---

## 4. ตารางสิทธิ์การใช้งาน (RBAC Matrix — 5 Canonical Security Roles) `[KEEP + MODIFIED FR15 + ADDED FR37/FR38]`

ยึด 5 บทบาทความปลอดภัยมาตรฐาน (แยกออกจาก Subscription Tier):
1. **Guest** (Web R1 / Mobile Bonus)
2. **Registered User** (Web R1 / Mobile Bonus)
3. **Researcher** (Web Only — R3)
4. **Payment / Finance Admin** (Web Only — R3)
5. **System Admin** (Web Only — R1/R2/R3)

---

## 5. ประเด็นเปิดรอการตัดสินใจ (Open Decisions Summary) `[PENDING APPROVAL]`
ดูรายละเอียดครบทั้ง 10 รายการ (`OD-01` ถึง `OD-10`) ในชีต `OPEN_DECISIONS` ของ [InterviewX_FR_NFR_RBAC_v1.3_SCOPE_REBASED_TH.xlsx](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Scope_Rebaseline_v1.3/02_Excel_Requirements/InterviewX_FR_NFR_RBAC_v1.3_SCOPE_REBASED_TH.xlsx)
