# แInterviewX — Stage 2 Product Direction Alignment Report (v1.3 Proposal)

> **สถานะเอกสาร:** **PROPOSED / APPROVAL** — Stage 2 Checkpoint สำหรับให้ทีมและอาจารย์ที่ปรึกษาทบทวนและอนุมัติก่อนดำเนินการ Stage 3  
> **วันที่จัดทำ:** 13 ธันวาคม 2026  
> **คำเตือน:** เอกสารนี้เป็นข้อเสนอ Rebaseline เท่านั้น ยังไม่ถือเป็น Approved Baseline และยังไม่มีการสร้างเอกสาร Draft ของ Stage 3 จนกว่าจะได้รับอนุมัติ

---

## 1. Product Direction Comparison (v1.2 Universal vs v1.3 Proposed)

| มิติ (Dimension) | ขอบเขตเดิม (v1.2 Approved Baseline) | ทิศทางที่เสนอใหม่ (v1.3 Proposed Direction) | สถานะ |
|---|---|---|---|
| **Product Vision** | แพลตฟอร์มฝึกสัมภาษณ์งานทั่วไปทุกสายอาชีพ (รวมศึกษาต่อ ทุน วีซ่า) | **แพลตฟอร์มฝึกสัมภาษณ์และพัฒนาการสื่อสารความรู้ทางเทคนิค (Technical Communication Development Platform)** สำหรับสาย IT & Software | `MODIFIED` |
| **Evaluation Claim Boundary** | `08_AI_ML_Engineering/README.md` มีมิติ "Confidence & Professionalism" | **ห้ามกล่าวอ้างว่าระบบวัดบุคลิกภาพ ความมั่นใจ หรือภาษากายได้จาก Text Interview**; ประเมินเฉพาะ Relevance, Structure, Logic, Completeness, Technical Correctness, STAR Guidance | `MODIFIED` |
| **Primary MVP Target (R1)** | ผู้สมัครทุกสายอาชีพและทุกระดับประสบการณ์ | **Software Developer Internship Candidates เท่านั้น** (นักศึกษาสาย SE/CS/IT ที่เตรียมสมัครฝึกงานตำแหน่ง Software Developer Intern) | `REDUCED` |
| **Future Career Expansion** | ไม่แบ่ง Career Stage ชัดเจน | **R1.x:** (1) Entry-level / Junior Software Developer, (2) IT / Software Admission, (3) Other IT-related Career Paths (ต้องผ่าน Content & Rubric Validation แยกแต่ละระยะ) | `DEFERRED` (R1.x) |
| **Release Phasing** | R1 (Core Text), R2 (Voice + Mobile), R3 (Commercial + Research) | **P0 (Discovery & Validation)** → **R1 (Focused Internship MVP)** → **R1.x (Career-stage Expansion)** → **R2 (AI & Voice Enhancement)** → **R3 (Platform & Business Expansion)** → **Bonus (Native Mobile)** | `MODIFIED` |

---

## 2. Research & Survey Evidence Separation (Part 4)

### 2.1 การแยกแยะหลักฐานที่มีอยู่กับข้อสมมติฐาน (Strict Evidence Separation)
1. **Verified Existing Survey Evidence (`n=102`):**
   - สะท้อนความต้องการฝึกสัมภาษณ์ทั่วไป (Job Interview 64.71%, Admission 37.25%, Scholarship 26.47%), ปัญหาความประหม่า (68.63%), ไม่มั่นใจในการตอบ (63.73%), ไม่เคยได้ Feedback (62.75%), และเวลาเตรียมตัว ≤ 1 ชม. (63.73%)
   - **ข้อจำกัดสำคัญ:** ข้อมูล `n=102` **ไม่ได้พิสูจน์ความต้องการเฉพาะของ Software Developer Internship** และ **ไม่ได้พิสูจน์ว่าผู้สมัครสาย IT ทุกคนมีปัญหา Technical Communication**
2. **New Focused User Research Needed (`P0`):**
   - ต้องเก็บข้อมูลเพิ่มเติมเฉพาะกลุ่ม: นักศึกษา SE / CS / IT ที่เตรียมฝึกงาน, Internship Recruiters, และ Software Engineers ที่เคยสัมภาษณ์ Intern Candidates
3. **Product Assumptions (รอการพิสูจน์ใน P0):**
   - นักศึกษาฝึกงานสาย Software มีปัญหาหลักในการอธิบายความรู้ทางเทคนิคเป็นโครงสร้าง (Logic & Technical Communication) และได้ประโยชน์จาก Rubric-based Text Feedback + STAR Guidance
4. **Research Questions Pending Validation:**
   - หัวข้อคำถาม Fundamental Technical ใดที่พบบ่อยที่สุดในการสัมภาษณ์ Software Developer Intern ในบริบทไทย?
   - Inter-rater Agreement ของ Rubric 5 มิติ (รวม Technical Correctness) มีค่าเป็นเท่าใดเมื่อประเมินโดยผู้เชี่ยวชาญจริง?

### 2.2 Proposed Question Bank & Knowledge Base (Planning Only — Not Verified Dataset)
- **Planning Numbers (อ้างอิงขั้นต่ำ ≥ 50 ข้อตาม `FR04` เดิม):**
  - General Questions: **10 ข้อ** | Behavioral Questions: **15 ข้อ** | Situational Questions: **10 ข้อ** | Fundamental Technical Questions: **15 ข้อ** (รวม **50 ข้อ** — *เป็นตัวเลขวางแผนเท่านั้น ยังไม่มีคลังข้อสอบที่ผ่าน Expert Review*)
- **Knowledge Base Metadata:** รองรับ Question ID, Version, Career Stage, Question Type, Competency, Learning Objective, Expected Concepts, Reference Knowledge, Source URL/Doc, Rubric Version, Score Anchors, Review Status, Reviewer Record
- **Data Separation:** แยกเด็ดขาดระหว่าง `Authentic Source Data`, `Expert-reviewed Data`, `Human-rated Reference Answers`, `AI-generated Outputs`, และ `Synthetic Test Data`
- **Expert Validation Target (`NFR02`):** คงเป้า **AI-Human Correlation ≥ 0.70** ตาม `SRS v1.2` (เกณฑ์เพิ่มเติมเช่น MAE, ICC, SUS หรือ 0.75 เป็น `Proposed / Pending Approval`)

---

## 3. Complete Requirement Classification (40 FRs + 24 NFRs + 31 RBAC + New Requirements)

### 3.1 Functional Requirements Classification (`FR01`–`FR36` + New `FR37`–`FR38`, `FR15-M`)

| ID | ชื่อข้อกำหนดเดิม | Orig Rel | Orig Prio | Proposed Rel | Proposed Prio | Change Status | เหตุผลและรายละเอียดการปรับ |
|---|---|:---:|:---:|:---:|:---:|---|---|
| **FR01** | Registration, Login & Session Security | R1 | Must | **R1** | Must | `KEEP` | คงเดิมสำหรับ Responsive Web |
| **FR02** | User Status & Profile | R1 | Must | **R1** | Must | `REDUCED` | จำกัด Career Context ใน R1 เหลือ Software Developer Internship |
| **FR03** | Skill Configuration (Difficulty Selection) | R2 | Should | **R1.x / R2** | Should | `KEEP` *(Review Effort)* | ตาม Part 2.2: ยังไม่บังคับใน R1 เพื่อลดความซับซ้อนของ Rubric Calibration ระยะแรก (`OD-08`) |
| **FR04** | Interview Category/Question Delivery | R1 | Must | **R1** | Must | `REDUCED` | ลดเหลือ Software Developer Intern 4 ประเภท (General, Behavioral, Situational, Fundamental Technical) ≥ 50 ข้อ |
| **FR05** | Text Answer Submission | R1 | Must | **R1** | Must | `KEEP` | คงเดิม (Text-based Mock Interview, Draft Autosave, Idempotency) |
| **FR05-V** | Voice Answer & STT | R2 | Should | **R2** | Should | `DEFERRED` | คงไว้ใน R2 |
| **FR05.1** | Voice-Retention Choice | R2 | Must | **R2** | Must | `DEFERRED` | คงไว้ใน R2 (ผูกกับ FR05-V) |
| **FR06** | Pressure Practice Mode (Timed Interview) | R2 | Could | **R1** *(Pending Effort)* | Could/Should | `APPROVAL` | Part 2.2 จัดเป็น Should/Secondary — แนะนำให้เป็น Frontend Countdown Timer อย่างง่ายใน R1 หรือเลื่อน R1.x (`OD-07`) |
| **FR07** | Question Diversity | R2 | Should | **R2** *(or R1 if simple)* | Should | `KEEP` | คง R2 (ป้องกันคำถามซ้ำใน 5 เซสชัน) |
| **FR08** | Rubric-Based AI Scoring | R1 | Must | **R1** | Must | `MODIFIED` | ปรับมิติเป็น Relevance, Structure, Logic, Completeness + **Technical Correctness** (อิง Reference Knowledge); **ตัด Confidence/Personality ออก** |
| **FR09** | English Language Feedback | R2 | Should | **R2** | Should | `DEFERRED` | คง Advanced English for IT ไว้ใน R2 |
| **FR10** | Observable Speech Indicators | R2 | Should | **R2** | Should | `DEFERRED` | WPM / Pause / Filler Words คงไว้ใน R2 |
| **FR11** | Actionable Feedback | R1 | Must | **R1** | Must | `MODIFIED` | เน้น Evidence-based Feedback + Actionable Improvement Suggestions + STAR Guidance (เฉพาะคำถามที่เหมาะสม) |
| **FR12** | Example Responses | R2 | Could | **R2** | Could | `DEFERRED` | คงไว้ใน R2 (รอ Human-rated Reference Answers) |
| **FR13** | Progress Dashboard | R2 | Should | **R1 (Basic) / R2 (Adv)** | Should | `APPROVAL` | Part 2.2: Basic Progress Summary พิจารณาใส่ R1 หาก Effort ต่ำ; Advanced Dashboard คง R2 (`OD-09`) |
| **FR14** | Interview History | R1 | Must | **R1** | Must | `KEEP` | คงเดิมบน Responsive Web |
| **FR15** | Multi-Platform Access (Web & Mobile) | R1 | Must | **R1 (Web Only)** | Must | `REDUCED` | R1 รองรับ Responsive Web เท่านั้น; แยก Native Mobile เป็น `FR15-M` |
| **FR15-M** | *(Split)* Native Mobile App | R1/R2 | Must | **Bonus** | Could | `DEFERRED` | ย้ายเป็น Bonus / Optional Extension (`PRIORITY CHANGED` & `RELEASE CHANGED`, แก้ D-M01) |
| **FR16** | Practice Mode Selection | R2 | Should | **R2** | Should | `DEFERRED` | Text/Voice/Mixed คงไว้ใน R2 |
| **FR17** | Privacy Notice & Lawful Basis | R1 | Must | **R1** | Must | `KEEP` | คง PDPA & Consent Management |
| **FR18** | Contact Opt-in | R3 (Excel) | Should | **R3** | Should | `KEEP` | ยืนยัน R3 (แก้ C-01) |
| **FR18.1** | Research Access Authorization | R3 (Excel) | Must | **R3** | Must | `KEEP` | ยืนยัน R3 Researcher Portal (การเลื่อน Portal ไม่ได้ยกเลิกการเก็บข้อมูลประเมินระบบใน P0/R1) |
| **FR19–FR30** | Commercial, Billing, Subscriptions, Refunds, Package Versioning | R3 | Must/Should | **R3** | Must/Should | `DEFERRED` (Keep in R3) | คงทั้งหมดใน R3 Platform & Business Expansion |
| **FR31** | Business Metrics | R3 | Could | **R3** | Could | `DEFERRED` (Keep in R3) | คง Business Analytics ใน R3 |
| **FR32** | Immutable Admin Audit | R1 | Must | **R1** | Must | `KEEP` | คงเดิม (Web Only) |
| **FR32.1** | Research Access Audit | R3 | Must | **R3** | Must | `KEEP` | คงไว้ใน R3 |
| **FR33** | Session Resilience | R1 | Must | **R1** | Must | `KEEP` | คง Retry / Idempotency / Session Recovery |
| **FR34** | AI Config & Human Review | R1 | Must | **R1** | Must | `MODIFIED` | เพิ่มการรองรับ Reference Knowledge, Expected Concepts, Source Attribution, Expert Review Status |
| **FR35** | Data Rights Request (DSR) | R1 | Must | **R1** | Must | `KEEP` | คงเดิม |
| **FR36** | AI Failure & Appeal | R1 | Must | **R1** | Must | `KEEP` | คงเดิม |
| **FR37** | *(New)* Software Intern Interview Setup | — | — | **R1** | Must | `ADDED` | ตั้งค่าสัมภาษณ์ Software Developer Intern (General, Behavioral, Situational, Fundamental Technical) |
| **FR38** | *(New)* AI Cost & Token Management | — | — | **R1** | Must | `ADDED` | Token Usage, AI Cost per Request/Session, Model/Provider Tracking, Quota/Limits, Retry Cost Monitoring, Basic Admin Cost Monitoring (ห้าม Defer) |
| *Non-IT* | *(Scope Item)* Admission/Scholarship/Visa | R1 | Must | **Removed (R1) / R1.x Admission** | — | `REMOVED FROM SCOPE` | ตัด Scholarship/Visa/General Jobs ออกจาก Scope ใหม่; IT/Software Admission ย้ายไป **R1.x** |

### 3.2 Part 2.2 Should / Secondary Features — Effort & Dependency Assessment
- **STAR Guidance Enhancement:** Low-Medium Effort (ปรับ Prompt & UI Hints) — แนะนำทำเฉพาะโครงสร้างพื้นฐานใน R1 (`FR11`), ส่วนตัวอย่างคำตอบเต็ม (`FR12`) ไว้ R2
- **Timed Interview / Pressure Mode (`FR06`):** Low Effort (Frontend countdown + auto-submit) — ทำได้ใน R1 ถ้าไม่ติดงาน Core แต่ต้องไม่บล็อก R1 MVP (`OD-07`)
- **Difficulty Selection (`FR03`):** High Effort (ต้องสร้างและ Validate Rubric/คำถามแยกหลายระดับความยาก) — แนะนำไว้ **R1.x / R2** (`OD-08`)
- **Basic Progress Summary (`FR13`):** Low-Medium Effort (Query สรุปคะแนนจาก `interview.sessions`) — ทำได้หลัง History (`FR14`) เสร็จ (`OD-09`)
- **Guest Trial:** Medium Effort (ต้องจัดการ Abuse/Token Cost Protection) — แนะนำจำกัด 1 Trial Question หรือปิดไว้จนกว่า `FR38` Quota พร้อม (`OD-10`)
- **Additional Practice Modes (`FR16`):** Medium-High Effort — คงไว้ **R2**

### 3.3 NFRs (`NFR01`–`NFR24`) & RBAC (31 Rows) Classification Summary
- **NFRs (24 รายการ):**
  - `MODIFIED` (13 ข้อ: `NFR01, NFR03, NFR04, NFR06, NFR07, NFR08, NFR09, NFR10, NFR12, NFR13, NFR16, NFR22, NFR24`): ปรับ Platform Target เป็น **Responsive Web (R1)** และย้ายข้อกำหนด Native Mobile เป็น **Bonus**; ขยาย **`NFR06` (Unit Economics)** ให้ครอบคลุม R1 AI Cost Management ครบ 7 รายการ; คง **`NFR02`** AI-Human Correlation `>= 0.70`
  - `KEEP` (11 ข้อ: `NFR02, NFR05, NFR11, NFR14, NFR15, NFR17, NFR18, NFR19, NFR20, NFR21, NFR23`)
- **RBAC (31 แถวเดิม + 2 แถวใหม่ `FR37, FR38`):**
  - คง **5 Canonical Security Roles** (`Guest`, `Registered User`, `Researcher`, `Payment/Finance Admin`, `System Admin`) ตาม Excel/SRS v1.2 (แก้ C-04)
  - `FR15` = `REDUCED` (Web R1 / Mobile Bonus); `FR37, FR38` = `ADDED`; อีก 30 แถว = `KEEP`

---

## 4. Complete Release Mapping Table (Part 3)

| Original Release | Proposed Release | Requirement IDs | Change Status | Reason | Impact | Approval Status |
|---|---|---|---|---|---|---|
| *(Pre-R1)* | **P0** (Discovery & Validation) | Survey Validation, Expert Contact, QBank/Rubric Validation | `ADDED` | ยืนยันความต้องการ Software Intern จริงก่อนสร้าง (แก้จุดอ่อน Survey `n=102`) | ป้องกันการสร้าง Question Bank/Rubric ผิดทิศทาง | `APPROVAL` |
| **R1** | **R1** (Focused Internship MVP) | `FR01, FR02, FR04, FR05, FR08, FR11, FR14, FR15(Web), FR17, FR32, FR33, FR34, FR35, FR36` + `FR37, FR38` + `NFR01–08,12,19–24` | `KEEP / MODIFIED / REDUCED / ADDED` | โฟกัส Software Developer Intern Text MVP + AI Cost Tracking | ลดความซับซ้อน R1 และคุมต้นทุน LLM | `APPROVAL` |
| **R1 / R2** | **R1.x** (Career-stage Expansion) | Entry-level Software Dev, IT/Software Admission, `FR03` | `DEFERRED` | ต้องผ่าน Content & Rubric Validation แยกต่างหากก่อนเปิด | ป้องกัน Scope Creep ใน R1 | `APPROVAL` |
| **R2** | **R2** (AI & Comm. Enhancement) | `FR05-V, FR05.1, FR07, FR09, FR10, FR12, FR13(Adv), FR16` + `NFR09,18` | `DEFERRED` (Keep in R2) | Voice, STT, Speech Indicators, Advanced EN/Dashboard | รอ R1 Text & Rubric เสถียรก่อน | `APPROVAL` |
| **R3** | **R3** (Platform & Business) | `FR18, FR18.1, FR19–FR31, FR32.1` + `NFR10–17` | `DEFERRED` (Keep in R3) | Billing, Subscriptions, Researcher Portal, Analytics | แยก Independent DBs ใน R3 | `APPROVAL` |
| **R1/R2** | **Bonus / Optional** | `FR15-M` (Native Mobile React Native/Expo) | `DEFERRED` | ไม่ให้ Native Mobile บล็อก Main Roadmap | Responsive Web ยังรองรับ Mobile Browser | `APPROVAL` |

---

## 5. 8-Dimensional Architecture & Technology Impact Assessment (Part 5)

คงสถาปัตยกรรมเดิม (Next.js + NestJS Modular Monolith + FastAPI AI Service + PostgreSQL/Prisma + Redis/BullMQ + MinIO/S3) โดย **ห้ามเพิ่ม Microservices, K8s, Vector DB, หรือ Fine-tuning**:

1. **Frontend Impact:** ปรับ UI Onboarding & Interview Setup (`FR37`) เฉพาะ Software Intern บน Next.js Responsive Web; เพิ่ม Admin Cost View (`FR38`); ตัดงาน Native Mobile ออกจาก R1
2. **Backend Impact:** NestJS Core ยังเป็น Single Owner ของ Core PostgreSQL; เพิ่ม Cost/Token Ledger Recording ใน Worker (`FR38`); คง Outbox, Idempotency, Retry, RBAC 5 Roles
3. **AI Service Impact:** FastAPI ยังเป็น Stateless และห้ามเข้าถึง DB โดยตรง; ปรับ Prompt/Rubric ให้ประเมิน Technical Correctness + STAR Guidance (ห้ามประเมิน Confidence/Personality ใน Text); คืนค่า `token_usage` กลับมาใน Response
4. **Database Impact:** โครงสร้าง `001_core.sql` (6 Schemas) ใช้ได้ทันที แต่ต้องตัดสินใจ `OD-05` (Score 0–100 vs 0–10) และ `OD-06` (เพิ่ม `reference_knowledge`, `expected_concepts`, `expert_review_status`, `token_usage`) — **ยังไม่แก้ DDL ในขั้นตอนนี้**
5. **API Contract Impact:** `public-v1.openapi.yaml` และ `internal-evaluation.openapi.yaml` คงโครงสร้างหลัก; อาจเพิ่ม `tokenUsage` และ Knowledge metadata (`APPROVAL`)
6. **Security Impact:** คง PDPA, Append-only Consent/Audit, RBAC/IDOR protection, Prompt Injection Guardrails
7. **Testing Impact:** ลด E2E Test Matrix เหลือ Responsive Web (ไม่ต้องรัน Maestro Mobile ใน R1); แก้ไข DoD Latency ใน `09_Testing_QA/README.md` ให้ตรง `NFR04` (`C-08`)
8. **Infrastructure Impact:** ไม่เปลี่ยน Stack; MinIO Audio pipeline พักไว้ใช้จริงใน R2

---

## 6. Open Decisions Register (`OD-01` ถึง `OD-12`) สำหรับการอนุมัติ (Checkpoint)

| ID | ประเด็นที่ต้องตัดสินใจ | ทางเลือก / ข้อเสนอแนะ | สถานะ |
|---|---|---|---|
| **OD-01** | อนุมัติ Product Direction ใหม่: **Software Developer Internship ONLY** ใน R1 และย้าย Entry-level/Admission ไป R1.x | อนุมัติตาม Part 1 & Part 3 | `APPROVAL` |
| **OD-02** | อนุมัติการย้าย **Native Mobile (`FR15-M`)** จาก R1/R2 (D-M01) ไปเป็น **Bonus / Optional** | อนุมัติ (Responsive Web รองรับ Mobile Browser) | `APPROVAL` |
| **OD-03** | แก้ไข `C-07`: ลบเกณฑ์ **"Confidence & Professionalism"** ออกจาก Text Rubric ใน `08_AI_ML_Engineering/README.md` | **ต้องแก้ไขทันที** เพื่อตรงตาม Part 1.1 | `APPROVAL` |
| **OD-04** | ยืนยันเกณฑ์ AI-Human Correlation `>= 0.70` (SRS v1.2) vs `0.75` (Survey) และเกณฑ์ใหม่ (MAE, ICC, SUS) | คง `>= 0.70` เป็นเกณฑ์เดิม; อื่นๆ เป็น Proposed | `APPROVAL` |
| **OD-05** | แก้ไข `C-05`: ยืนยันสเกลคะแนนรวม **0–100** (DB/OpenAPI) vs **0–10** (SRS v1.2) | แนะนำ **0–100** ตาม `001_core.sql` | `APPROVAL` |
| **OD-06** | ยืนยันการเพิ่มฟิลด์ใน DB/API สำหรับ Reference Knowledge, Expert Review Status และ Token/Cost Tracking (`FR38`) | แนะนำเพิ่มใน Phase 2 DDL | `APPROVAL` |
| **OD-07** | จัดตำแหน่ง `FR06` (Timed Interview / Pressure Mode): R1 vs R1.x | แนะนำทำเป็น Simple Frontend Timer ใน R1 หาก Effort ต่ำ | `APPROVAL` |
| **OD-08** | จัดตำแหน่ง `FR03` (Difficulty Selection): R1 vs R1.x/R2 | แนะนำไว้ **R1.x/R2** เพื่อลดภาระ Rubric Calibration ใน R1 | `APPROVAL` |
| **OD-09** | จัดตำแหน่ง `FR13` (Basic Progress Summary): R1 vs R2 | แนะนำทำ Basic Summary ใน R1 หลัง `FR14` เสร็จ | `APPROVAL` |
| **OD-10** | จัดตำแหน่ง **Guest Trial**: เปิดใน R1 (จำกัด 1 ข้อ) หรือปิดเพื่อคุม AI Cost | แนะนำจำกัด 1 ข้อพร้อม Rate Limit หลังมี `FR38` | `APPROVAL` |
| **OD-11** | แก้ไข `C-08`: ปรับ Latency DoD (`09_Testing_QA/README.md`) ให้ตรงกับ `NFR04` (`<= 2s / <= 15s`) | แนะนำยึด `NFR04` เป็นมาตรฐานกลาง | `APPROVAL` |
| **OD-12** | อนุมัติแผนวิจัย `P0` และ Planning Numbers ของ Question Bank (≥ 50 ข้อ: 10/15/10/15) | อนุมัติเพื่อเริ่ม P0 Research & Content Validation | `APPROVAL` |
