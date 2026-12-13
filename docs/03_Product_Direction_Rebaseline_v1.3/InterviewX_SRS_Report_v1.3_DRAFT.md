# เอกสารแสดงความต้องการของระบบซอฟต์แวร์ฉบับสมบูรณ์ (SRS v1.3 DRAFT — Software Developer Internship-first)

> **สถานะเอกสาร:** **DRAFT / PROPOSED (Stage 2 Direction Approved; Awaiting Final Team/Advisor Baseline Sign-off)**
> **เอกสารต้นฉบับที่คงสภาพเดิม 100%:** [InterviewX_SRS_Report_v1.2_TeamRevised_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/03_SRS_Requirements/InterviewX_SRS_Report_v1.2_TeamRevised_TH.md)  
> **Workbook ควบคุมการเปลี่ยนแปลง:** [InterviewX_FR_NFR_RBAC_v1.3_SCOPE_REBASED_DRAFT.xlsx](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_FR_NFR_RBAC_v1.3_SCOPE_REBASED_DRAFT.xlsx)  
> **แผนภาพสถาปัตยกรรม:** [ALL_DIAGRAMS_v1.2_SCOPE_REBASED_DRAFT.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/ALL_DIAGRAMS_v1.2_SCOPE_REBASED_DRAFT.md)  
> **วันที่จัดทำ:** 13 ธันวาคม 2026

---

# 1. บทนำ ขอบเขตใหม่ และโครงสร้างทีมพัฒนา

## 1.1 วิสัยทัศน์และขอบเขตใหม่ (Product Vision & New Scope) `[MODIFIED / REDUCED]`
- **Product Vision:** **InterviewX — AI-Powered Interview Practice & Technical Communication Development Platform for IT & Software Talent**
- **Primary MVP Target (R1):** **Software Developer Internship Candidates ONLY** (นักศึกษาสาย SE/CS/IT ที่เตรียมสมัครฝึกงานตำแหน่ง Software Developer Intern)
- **Future Career Expansion (R1.x):** Entry-level / Junior Software Developer, IT / Software Admission, Other IT-related Career Paths (เปิดใช้เมื่อผ่าน Content & Rubric Validation แยกแต่ละระยะ)
- **Strict Text Evaluation Boundary (`C-07` Resolved):** **ห้ามกล่าวอ้างว่าระบบวัดบุคลิกภาพ ความมั่นใจ หรือภาษากายได้จาก Text Interview**; ประเมินเฉพาะ Relevance, Structure, Logic, Completeness, Technical Correctness (อิง Reference Knowledge) + STAR Guidance
- **Non-IT Categories (`REMOVED FROM SCOPE`):** ตัดหมวดหมู่สัมภาษณ์งานทั่วไปนอกสาย IT, ทุนการศึกษา และวีซ่าออกจาก Product Scope ใหม่ (คงประวัติไว้ใน Change Log / Scope Mapping)

## 1.2 ข้อมูลสถิติจากการสำรวจความต้องการจริง (Survey Evidence Base — n=102) & ข้อจำกัด `[KEEP + CLARIFIED]`
อ้างอิงจาก [INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/02_Research_Analysis/survey/INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md):
- **Verified Existing Survey (`n=102`):** นักเรียน/นักศึกษา 66.67% (68 คน), บัณฑิตจบใหม่ 18.63% (19 คน); ความกังวล/ประหม่า 68.63%, ไม่มั่นใจในการตอบ 63.73%, ไม่เคยได้รับ Feedback หลังสัมภาษณ์ 62.75%, ใช้ภาษาอังกฤษไม่คล่อง 48.04%, เวลาเตรียมตัว ≤ 1 ชม. 63.73%
- **ข้อจำกัดสำคัญ (Strict Evidence Rule):** ผลสำรวจ `n=102` สนับสนุนความต้องการฝึกสัมภาษณ์ทั่วไปเท่านั้น **ไม่ได้พิสูจน์ความต้องการเฉพาะของ Software Developer Internship** และ **ไม่ได้พิสูจน์ว่าผู้สมัครสาย IT ทุกคนมีปัญหา Technical Communication** จึงต้องทำ Focused User Research เพิ่มในระยะ **P0**

### 1.4.3 ขอบเขตด้านระยะการส่งมอบ (Proposed Release Roadmap: P0 / R1 / R1.x / R2 / R3 / Bonus) `[MODIFIED]`
1. **P0 — Discovery & Research Validation (`ADDED`):** Focused User Research (SE/CS/IT Students, Intern Recruiters, Interviewers), Contact Experts, Validate Question Bank (Planning ≥ 50 ข้อ: General 10, Behavioral 15, Situational 10, Fundamental Technical 15) & Rubric, Define Reference Dataset
2. **R1 — Focused Internship MVP (`REDUCED / MODIFIED / ADDED`):** Responsive Web, Text Mock Interview, Software Intern QBank (`FR04, FR37`), 5-Dim Rubric + STAR Guidance + Evidence Feedback (`FR08, FR11`), History (`FR14`), Admin & Knowledge Management (`FR34`), Security/RBAC/PDPA (`FR01, FR17, FR32, FR35`), Reliability (`FR33, FR36`), **AI Cost Management (`FR38, NFR06` — ห้าม Defer)**
3. **R1.x — Career-stage Expansion (`DEFERRED`):** Entry-level Software Dev, IT/Software Admission, Difficulty Selection (`FR03`) หลังผ่าน Validation แยกต่างหาก
4. **R2 — AI & Communication Enhancement (`DEFERRED`):** Voice/STT (`FR05-V, FR05.1`), Speech Indicators (`FR10`), English for IT (`FR09`), Example Responses (`FR12`), Advanced Dashboard (`FR13`), Question Diversity (`FR07`), Practice Modes (`FR16`)
5. **R3 — Platform & Business Expansion (`DEFERRED`):** Subscription/Billing/Payment (`FR19–FR31`), Researcher Portal & Data Export (`FR18, FR18.1, FR32.1`) — การเลื่อน Portal ไม่ได้ยกเลิกงานวิจัยประเมินผลใน P0/R1
6. **Bonus — Native Mobile Application (`DEFERRED`):** React Native / Expo (`FR15-M`) เป็น Optional Extension ไม่บล็อก Main Roadmap

## 1.8 โครงสร้างทีมพัฒนา บทบาทหน้าที่ ความรับผิดชอบ และผู้รับผิดชอบระบบย่อย

เพื่อให้การออกแบบ พัฒนา ตรวจสอบคุณภาพ และส่งมอบระบบ InterviewX เป็นไปตามหลักธรรมาภิบาลทางวิศวกรรมซอฟต์แวร์ โครงการได้กำหนดโครงสร้างทีมพัฒนา บทบาทหน้าที่ และความเป็นเจ้าของระบบ (Technical Ownership) อย่างเป็นทางการดังต่อไปนี้:

### 1.8.1 สมาชิกทีมพัฒนาและตำแหน่งที่ได้รับอนุมัติ

| สมาชิก | รหัสนักศึกษา | ตำแหน่ง | บทบาทหลัก |
|---|:---:|---|---|
| **นายนรงศักดิ์ ภูมิประเสริฐ** | 674259009 | **Tech Lead** | System Architecture, Backend Technical Governance & AI Service Owner |
| **นายสมหมาย สุภาวงค์** | 674259024 | **UX/UI Lead & Frontend Lead** | UX/UI Design, Design System & Frontend Primary Owner |
| **นายกิติกร เทศธรรม** | 674259003 | **Fullstack Developer** | Backend Primary Developer & Frontend Supporting Developer |
| **นายจิรเมธ วงษ์กัณหา** | 674259004 | **Fullstack Developer** | Backend Primary Developer & Frontend Supporting Developer |
| **นายณัฐพล กลิ่นจุ่น** | 674259006 | **BA / QA / Tester / Documentation** | Requirement Analysis, Testing & Technical Documentation |

### 1.8.2 รายละเอียดความรับผิดชอบรายบุคคล

#### 1) Tech Lead — นายนรงศักดิ์ ภูมิประเสริฐ (674259009)
*บทบาท:* **System Architecture, Backend Technical Governance & AI Service Owner**  
1. ออกแบบและควบคุม System Architecture ของ InterviewX
2. กำหนดมาตรฐานการพัฒนา Backend ด้วย NestJS
3. กำกับดูแลโครงสร้าง Modular Monolith
4. ตรวจสอบ Backend Code และ Architecture อย่างต่อเนื่อง
5. ตรวจสอบ API Contract, Database Integration และ Security
6. ตรวจสอบ Code Quality และ Technical Implementation ของ Fullstack Developers
7. อนุมัติหรือทบทวนการเปลี่ยนแปลง Backend Architecture ตามกระบวนการทีม
8. พัฒนา AI Service ด้วย FastAPI / Python
9. พัฒนา LLM Integration
10. พัฒนา AI Evaluation Engine และ Rubric Engine
11. ดูแล Structured Output, Guardrails และ AI Evaluation Logic
12. ดูแล Docker, CI/CD, Deployment และ DevOps
13. ควบคุม System Integration ระหว่าง NestJS, Worker และ AI Service
> **ข้อกำหนด:** Tech Lead เป็นผู้ควบคุมมาตรฐานและตรวจสอบ Backend ทั้งระบบ ไม่ใช่เพียงผู้ให้คำปรึกษา และเป็น Primary Owner ของ AI Service

#### 2) UX/UI Lead & Frontend Lead — นายสมหมาย สุภาวงค์ (674259024)
*บทบาท:* **UX/UI Design, Design System & Frontend Primary Owner**  
1. วิเคราะห์ User Experience และ User Journey
2. ออกแบบ User Flow และ Information Architecture
3. จัดทำ Wireframe และ Prototype
4. ออกแบบ UX/UI ของระบบ
5. พัฒนาและดูแล Design System
6. กำหนด Reusable UI Components
7. กำหนด Design Tokens และ UI Standards
8. ออกแบบ Responsive Layout
9. พัฒนา Frontend Web ด้วย Next.js (และดูแล Native Mobile ด้วย React Native / Expo ตาม Roadmap Bonus / Optional Extension ใน v1.3 (เดิม R2))
10. จัดการ Frontend Architecture และ Component Structure
11. พัฒนา UI ตาม Functional Requirements
12. เชื่อมต่อ Frontend กับ REST API
13. ตรวจสอบ UI Consistency และ Accessibility
14. เป็น Frontend Primary Owner และประสานงานกับ Fullstack Developers
> **ข้อกำหนด:** สมหมายเป็นผู้รับผิดชอบ Frontend หลัก ทั้งด้านการออกแบบและการพัฒนา ไม่ใช่เพียงผู้ออกแบบ UX/UI

#### 3) Fullstack Developer — นายกิติกร เทศธรรม (674259003)
*บทบาท:* **Backend Primary Developer & Frontend Supporting Developer**  
- **ความรับผิดชอบด้าน Backend:** (1) Authentication & Authorization, (2) Registration / Login / Logout, (3) User Profile & Account Management, (4) Role-Based Access Control (RBAC), (5) REST API Development, (6) DTOs & Validation, (7) PostgreSQL & Prisma ORM, (8) Database Integration, (9) Backend Security, (10) API Documentation & OpenAPI
- **ความรับผิดชอบด้าน Frontend (Supporting):** (1) สนับสนุนการพัฒนา Frontend ร่วมกับ Frontend Lead, (2) ช่วยพัฒนา UI Components และหน้าเว็บตามที่ได้รับมอบหมาย, (3) เชื่อมต่อ UI กับ Authentication และ User APIs, (4) ช่วยจัดการ Frontend Form Validation, (5) ช่วยแก้ไขปัญหาการเชื่อมต่อระหว่าง Frontend และ Backend, (6) สนับสนุนการทดสอบ Frontend ใน Feature ที่ตนรับผิดชอบ
> **ข้อกำหนด:** Backend เป็นความรับผิดชอบหลัก ส่วน Frontend เป็นงานสนับสนุน ไม่ใช่ Frontend Primary Owner

#### 4) Fullstack Developer — นายจิรเมธ วงษ์กัณหา (674259004)
*บทบาท:* **Backend Primary Developer & Frontend Supporting Developer**  
- **ความรับผิดชอบด้าน Backend:** (1) Interview Session Management, (2) Interview Question Management, (3) Answer Submission API, (4) Session State Management, (5) BullMQ & Redis Queue, (6) Evaluation Job Integration, (7) Transactional Outbox Pattern, (8) Idempotency Mechanism, (9) Session Resilience, (10) NestJS Worker Integration กับ AI Service, (11) Backend Error Handling และ Integration
- **ความรับผิดชอบด้าน Frontend (Supporting):** (1) สนับสนุนการพัฒนา Interview Room UI, (2) ช่วยพัฒนา Interview Question และ Answer Components, (3) ช่วยเชื่อมต่อ Interview APIs กับ Frontend, (4) ช่วยพัฒนาการแสดงสถานะ Evaluation Processing, (5) ช่วยพัฒนาการแสดงข้อมูล Interview History และ Results, (6) สนับสนุนการทดสอบ Frontend ใน Feature ที่ตนรับผิดชอบ
> **ข้อกำหนด:** Backend เป็นความรับผิดชอบหลัก ส่วน Frontend เป็นงานสนับสนุนภายใต้แนวทางและมาตรฐานของ Frontend Lead

#### 5) BA / QA / Tester / Documentation — นายณัฐพล กลิ่นจุ่น (674259006)
1. Requirement Analysis
2. Functional / Non-Functional Requirements Review
3. Requirement Traceability Matrix (RTM)
4. Test Scenarios & Test Cases
5. Functional Testing
6. Frontend Testing
7. Backend API Testing
8. Integration Testing
9. System Testing
10. Defect Tracking
11. Test Reports
12. Technical Documentation
13. Acceptance Criteria Review

### 1.8.3 ตารางกำหนดความเป็นเจ้าของระบบและงาน (Ownership Matrix)

| ระบบ / งาน | Primary Owner | Supporting |
|---|---|---|
| System Architecture | Tech Lead (นายนรงศักดิ์) | Fullstack Developers |
| Backend Architecture & Standards | Tech Lead (นายนรงศักดิ์) | Fullstack Developers |
| Backend Code Review & Technical Governance | Tech Lead (นายนรงศักดิ์) | — |
| Authentication & Identity Backend | กิติกร | Tech Lead |
| User Profile & Account Backend | กิติกร | Tech Lead |
| Interview Session Backend | จิรเมธ | Tech Lead |
| Interview Question & Answer Backend | จิรเมธ | Tech Lead |
| BullMQ & Evaluation Queue | จิรเมธ | Tech Lead |
| NestJS Worker Integration | จิรเมธ | Tech Lead |
| AI Service & FastAPI | Tech Lead (นายนรงศักดิ์) | — |
| AI Evaluation & Rubric Engine | Tech Lead (นายนรงศักดิ์) | — |
| UX/UI Design | สมหมาย | — |
| Design System | สมหมาย | — |
| Frontend Architecture | สมหมาย | Tech Lead ให้คำปรึกษา |
| Frontend Web Development | สมหมาย | กิติกร / จิรเมธ |
| Frontend API Integration | สมหมาย | Fullstack Developers |
| QA & Testing | ณัฐพล | สมาชิกทุกคน |
| Requirements & Documentation | ณัฐพล | สมาชิกทุกคน |

### 1.8.4 หลักการทำงานร่วมกันและข้อกำหนดด้าน Technical Architecture

- **หลักการทำงานร่วมกัน:**
  1. สมหมายเป็น Frontend Lead และ Frontend Primary Owner
  2. กิติกรและจิรเมธเป็น Backend Primary Developers ตามระบบย่อยที่รับผิดชอบ และสามารถสนับสนุน Frontend ได้ตาม Sprint Backlog และการมอบหมายจาก Frontend Lead
  3. Tech Lead เป็นผู้ควบคุมและตรวจสอบ Backend Architecture, API, Security และ Code Quality อย่างต่อเนื่อง โดยต้องดำเนินการ Backend Code Review ตามกระบวนการก่อน Merge หรือ Release
  4. Tech Lead เป็นผู้พัฒนาและดูแล AI Service โดยตรง ส่วน Fullstack Developers รับผิดชอบการเชื่อมต่อ NestJS Backend และ Worker กับ AI Service แต่ไม่รับผิดชอบการพัฒนา AI Evaluation Engine
  5. QA รับผิดชอบการทดสอบระบบทุกส่วนร่วมกับผู้พัฒนา
- **ข้อกำหนดด้านสถาปัตยกรรมที่คงไว้ทั้งหมด:** คง Technology Stack (Next.js, React Native/Expo ตาม Roadmap, NestJS Core Modular Monolith, PostgreSQL + Prisma ORM, Redis/BullMQ, NestJS Evaluation Worker, FastAPI/Python AI Service), Single Ownership ของ Core Database (NestJS Core เท่านั้นที่เข้าถึงและจัดการ Core DB; ห้าม AI Service เชื่อมต่อ Core PostgreSQL โดยตรง), และกลไก Transactional Outbox, Idempotency และ Session Resilience ตาม SRS เดิม


---

# 2. ข้อกำหนดเชิงหน้าที่ฉบับสมบูรณ์ (All 43 Functional Requirements: FR01–FR38 & FR15-M)

> **หมายเหตุการติดตาม (Traceability):** คงรหัส FR01–FR36 เดิมไว้ทั้งหมดไม่ลบหรือเปลี่ยนเลข ID พร้อมแยก `FR15-M` และเพิ่ม `FR37`, `FR38`

#### FR01 — การลงทะเบียน เข้าสู่ระบบ และความปลอดภัยของเซสชัน (Registration, Login and Session Security)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Identity Context`
- **คำอธิบายข้อกำหนด:** ระบบต้องรองรับการสมัครสมาชิกด้วยอีเมลและรหัสผ่าน, การยืนยันความถูกต้องของอีเมล (Email Verification), การเข้าสู่ระบบอย่างปลอดภัย, การออกจากระบบ, การรีเซ็ตรหัสผ่าน และการจัดการ Session โดยใช้ระบบบัญชีและโทเค็นชุดเดียวกันทั้งบน Web และ Native Mobile
- **ข้อมูลนำเข้า (Inputs):** อีเมล, รหัสผ่าน (ความยาว >= 8 ตัวอักษร มีตัวเลขและอักขระพิเศษ), ข้อมูลระบุอุปกรณ์ (Device Fingerprint)
- **ผลลัพธ์ (Outputs):** บัญชีผู้ใช้ใหม่, สถานะการยืนยันอีเมล, Access Token (JWT อายุ 15 นาที), Refresh Token (อายุ 7 วัน)
- **กฎเกณฑ์ทางธุรกิจและความปลอดภัย:** รหัสผ่านต้องเข้ารหัสด้วย Argon2id หรือ bcrypt (Work factor >= 12); บน Web จัดเก็บ Refresh Token ใน HTTP-only, Secure, SameSite Cookie; บน Mobile จัดเก็บในฮาร์ดแวร์ iOS Keychain / Android Keystore; รองรับการเพิกถอน Refresh Token ทันทีเมื่อผู้ใช้สั่ง Logout หรือ Reset Password
- **เกณฑ์การยอมรับ (Acceptance Criteria):** สามารถสมัครและล็อกอินผ่านทั้ง Web และ Mobile ด้วยบัญชีเดียวกัน; เมื่อเปลี่ยนรหัสผ่าน เซสชันที่ล็อกอินค้างไว้บนอุปกรณ์อื่นทั้งหมดจะถูกบังคับให้ออกจากระบบทันที
- **สถานะ Rebaseline v1.3:** `[KEEP]` • คงข้อกำหนดและเกณฑ์การยอมรับเดิม (ใช้ Responsive Web เป็นหลักใน R1)
#### FR02 — โปรไฟล์และสถานะของผู้ใช้งาน (User Status and Profile)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: User Context`
- **คำอธิบายข้อกำหนด:** ผู้ใช้สามารถระบุและแก้ไขสถานะปัจจุบันของตนเอง (เช่น นักศึกษา, บัณฑิตจบใหม่, ผู้เปลี่ยนสายงาน) และกำหนดเป้าหมายการฝึกสัมภาษณ์ รวมถึงสามารถข้ามขั้นตอน Onboarding ได้ตลอดเวลา
- **ข้อมูลนำเข้า (Inputs):** สถานะปัจจุบัน (`current_status`), ตำแหน่งงานเป้าหมาย (`target_role`), ระดับประสบการณ์
- **ผลลัพธ์ (Outputs):** ข้อมูลโปรไฟล์ที่ได้รับการปรับปรุง, การปรับบริบทคำถามสัมภาษณ์ (Persona Alignment) ให้ตรงกับสถานะ
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ข้อมูลโปรไฟล์ซิงก์ตรงกัน 100% ระหว่าง Web และ Mobile แบบเรียลไทม์; โครงสร้างข้อมูลได้รับการตรวจสอบด้วย Zod / Pydantic
- **สถานะ Rebaseline v1.3:** `[REDUCED]` • **Proposed Release:** `R1` • **Proposed Priority:** `Must`
- **การปรับปรุงใน v1.3:** จำกัด Career Context ใน R1 เหลือ **Software Developer Internship Candidates ONLY**; Entry-level/Admission ย้ายไป R1.x
#### FR04 — การส่งมอบคำถามและหมวดหมู่การสัมภาษณ์ (Interview Category/Question Delivery)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Question Bank Context`
- **คำอธิบายข้อกำหนด:** ระบบต้องอนุญาตให้ผู้ใช้เลือกหมวดหมู่การสัมภาษณ์ (เช่น งานวิศวกรรมซอฟต์แวร์, การตลาด, ภาษาอังกฤษ) และดึงคำถามจากคลังคำถามที่ผ่านการตรวจสอบแล้วมาจัดส่งให้ผู้ใช้ฝึกซ้อม
- **ข้อมูลนำเข้า (Inputs):** รหัสหมวดหมู่การสัมภาษณ์ที่เลือก (`category_id`)
- **ผลลัพธ์ (Outputs):** รายการคำถามสัมภาษณ์ที่สุ่มได้ พร้อมข้อมูลสมรรถนะที่ต้องการวัด (Expected Competencies)
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ดึงคำถามจาก Question Bank บนเซิร์ฟเวอร์กลางผ่าน REST API; ในรอบ R1 ต้องมีคำถามในคลังอย่างน้อย 1 หมวดหมู่หลัก (>= 50 คำถาม); โครงสร้างคำถามแสดงผลเหมือนกันทุกแพลตฟอร์ม
- **สถานะ Rebaseline v1.3:** `[REDUCED]` • **Proposed Release:** `R1` • **Proposed Priority:** `Must`
- **การปรับปรุงใน v1.3:** ลด Scope เหลือคลังคำถาม Software Developer Intern (4 ประเภทในแผน P0: General 10, Behavioral 15, Situational 10, Fundamental Technical 15 = ≥ 50 ข้อ) ที่มี Expert Review Status
#### FR05 — การส่งคำตอบในรูปแบบข้อความ (Text Answer Submission)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Interview Context`
- **คำอธิบายข้อกำหนด:** รองรับการพิมพ์และส่งคำตอบสัมภาษณ์แบบข้อความ พร้อมระบบบันทึกฉบับร่างอัตโนมัติ (Draft Autosave) และส่งข้อมูลไปยังคิวประเมินผล AI อย่างปลอดภัย
- **ข้อมูลนำเข้า (Inputs):** รหัสเซสชัน, รหัสคำถาม, ข้อความคำตอบ, ส่วนหัว `Idempotency-Key` (UUIDv4)
- **ผลลัพธ์ (Outputs):** รหัสงานประเมินผล (`jobId`), สถานะงาน (`pending`), การตอบรับ HTTP 202 Accepted
- **เกณฑ์การยอมรับ (Acceptance Criteria):** บังคับใช้ส่วนหัว `Idempotency-Key` ป้องกันการส่งคำตอบซ้ำกรณีเครือข่ายมือถือขัดข้อง; ไคลเอนต์บันทึกฉบับร่างในเครื่องทุก 5 วินาที; ป้องกันการส่งคำตอบว่าง; ส่งต่องานเข้าสู่ Transactional Outbox ทันที
- **สถานะ Rebaseline v1.3:** `[KEEP]` • คงข้อกำหนดและเกณฑ์การยอมรับเดิม (ใช้ Responsive Web เป็นหลักใน R1)
#### FR08 — การประเมินคะแนนด้วยเกณฑ์รูบริกของ AI (Rubric-Based AI Scoring)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Evaluation Context`
- **คำอธิบายข้อกำหนด:** ประเมินคำตอบของผู้ใช้ตามเกณฑ์รูบริกที่กำหนดไว้ล่วงหน้าอย่างโปร่งใส แสดงผลคะแนนรวม คะแนนย่อยรายมิติ และเหตุผลประกอบการให้คะแนน
- **ข้อมูลนำเข้า (Inputs):** ข้อความคำตอบ, เกณฑ์รูบริก 4 มิติที่ตรึงเวอร์ชัน (ความตรงประเด็น, โครงสร้าง, ตรรกะ, ความสมบูรณ์)
- **ผลลัพธ์ (Outputs):** คะแนนรวม (0–10), คะแนนย่อยรายมิติ, เหตุผลประกอบการประเมิน, สถานะผลการประเมิน (`completed`)
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ประมวลผลบนเซิร์ฟเวอร์กลางผ่าน FastAPI AI Service; เวลาประมวลผล P95 <= 15.0 วินาที; บันทึกผลลัพธ์แบบ Immutable ตรึงกับรหัสเวอร์ชันของรูบริกและโมเดล; มีความสอดคล้องกับผู้เชี่ยวชาญมนุษย์ (Correlation >= 0.70)
- **สถานะ Rebaseline v1.3:** `[MODIFIED]` • **Proposed Release:** `R1` • **Proposed Priority:** `Must`
- **การปรับปรุงใน v1.3:** ประเมินคำตอบด้วย Rubric 5 มิติ: Relevance, Structure, Logic, Completeness, **Technical Correctness** (อิง Reference Knowledge); **ตัด Confidence/Personality ออก (`C-07`)**; สเกล `0–100` (`OD-05`)
#### FR11 — ข้อเสนอแนะเชิงปฏิบัติการและแนวทางพัฒนา (Actionable Feedback)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Evaluation Context`
- **คำอธิบายข้อกำหนด:** จัดทำรายงานสรุปจุดเด่น จุดที่ควรปรับปรุง และคำแนะนำแนวทางการฝึกซ้อมในครั้งถัดไป โดยอ้างอิงหลักฐานข้อความจริงจากคำตอบของผู้ใช้
- **ข้อมูลนำเข้า (Inputs):** ข้อความคำตอบของผู้ใช้, เกณฑ์การประเมิน
- **ผลลัพธ์ (Outputs):** รายการจุดเด่น (Strengths) และจุดควรพัฒนา (Weaknesses) พร้อมข้อความคำตอบจริงที่ถูกไฮไลต์เป็นหลักฐานอ้างอิง (Evidence Citation)
- **เกณฑ์การยอมรับ (Acceptance Criteria):** แสดงจุดเด่นและจุดควรพัฒนาอย่างน้อย 1 รายการต่อเซสชัน พร้อมอ้างอิงข้อความคำตอบจริง ห้ามระบบสร้างหลักฐานเท็จขึ้นมาเอง (Zero Hallucinated Citations)
- **สถานะ Rebaseline v1.3:** `[MODIFIED]` • **Proposed Release:** `R1` • **Proposed Priority:** `Must`
- **การปรับปรุงใน v1.3:** แสดง Evidence-based Feedback (Zero Hallucinated Citations), Actionable Suggestions และ STAR Guidance เฉพาะคำถามที่เหมาะสม
#### FR14 — ประวัติการฝึกสัมภาษณ์ย้อนหลัง (Interview History)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Interview Context`
- **คำอธิบายข้อกำหนด:** บันทึกประวัติคำถาม คำตอบ คะแนน และข้อเสนอแนะของผู้ใช้ เพื่อให้สามารถเรียกดูย้อนหลัง คัดกรองตามหมวดหมู่ หรือขอลบประวัติรายครั้งได้
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ดึงข้อมูลแบบแบ่งหน้า (Pagination) แสดงผลถูกต้องรวดเร็ว; กรองตามหมวดหมู่และช่วงเวลาได้; การลบประวัติทำแบบ Soft Delete ทันทีและคำนวณสถิติใหม่ถูกต้อง
- **สถานะ Rebaseline v1.3:** `[KEEP]` • คงข้อกำหนดและเกณฑ์การยอมรับเดิม (ใช้ Responsive Web เป็นหลักใน R1)
#### FR15 — การเข้าถึงข้ามแพลตฟอร์มและความสอดคล้องของระบบ (Multi-Platform Access & Consistency)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Platform Core`
- **คำอธิบายข้อกำหนด:** ระบบต้องรองรับการใช้งานผ่าน Responsive Web Application (เดสก์ท็อป แท็บเล็ต และเว็บเบราว์เซอร์บนมือถือ) และ Native Mobile Application (iOS / Android) สำหรับกลุ่มผู้ใช้งานทั่วไป (Guest, Registered User) โดยใช้ระบบบัญชีและส่วนบริการหลังบ้านร่วมกัน พร้อมเชื่อมโยงและซิงก์ข้อมูล 100% และจำกัดฟังก์ชัน Admin/Researcher เฉพาะบน Web Application เท่านั้น
- **เกณฑ์การยอมรับ 7 ข้อ (Acceptance Criteria):**
  1. `AC-FR15-01 (Web Layout):` ผ่านการทดสอบ Responsive Layout ครอบคลุม Desktop (>=1024px), Tablet (768px-1023px) และ Mobile Browser (360px-767px)
  2. `AC-FR15-02 (Mobile OS):` Native Mobile App รองรับ iOS 16.0+ และ Android 13.0+ (API 33) ขึ้นไป
  3. `AC-FR15-03 (Auth Sync):` ใช้ Credentials และ JWT ร่วมกัน เมื่อเปลี่ยนรหัสผ่าน เซสชันบนอุปกรณ์อื่นจะถูกบังคับให้ยืนยันตัวตนใหม่
  4. `AC-FR15-04 (Data Integrity):` ข้อมูลโปรไฟล์ เซสชัน ประวัติ และคะแนน ซิงก์ตรงกัน 100% ระหว่าง Web และ Mobile
  5. `AC-FR15-05 (Role Gate):` ปฏิเสธการเข้าสู่ระบบผ่าน Native Mobile สำหรับบทบาท Admin, Finance และ Researcher โดยแจ้งเตือนให้เข้าใช้บนเว็บ
  6. `AC-FR15-06 (Central Quota):` หักยอดโควตาเซสชันจากบัญชีแยกประเภทส่วนกลาง (`usage_ledger`) แบบ Atomic ป้องกัน Race Condition
  7. `AC-FR15-07 (Network Resilience):` หากสัญญาณมือถือหลุด ไคลเอนต์เก็บคำตอบฉบับร่างไว้ในเครื่อง และส่งคำตอบพร้อม `Idempotency-Key` เดิมเมื่อออนไลน์
- **สถานะ Rebaseline v1.3:** `[REDUCED]` • **Proposed Release:** `R1 (Web Only)` • **Proposed Priority:** `Must`
- **การปรับปรุงใน v1.3:** R1 รองรับ Responsive Web (Desktop/Tablet/Mobile Browser) เท่านั้น; Native Mobile แยกเป็น `FR15-M` (Bonus)
#### FR17 — ประกาศความเป็นส่วนตัวและฐานการประมวลผลข้อมูล (Privacy Notice and Lawful Basis)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Privacy Context`
- **คำอธิบายข้อกำหนด:** ระบบต้องแสดงประกาศความเป็นส่วนตัว (Privacy Notice) แจ้งวัตถุประสงค์และฐานทางกฎหมายในการประมวลผลข้อมูลตาม PDPA พร้อมจัดการความยินยอมแยกตามวัตถุประสงค์อย่างชัดเจน
- **เกณฑ์การยอมรับ (Acceptance Criteria):** แยกความยินยอมการบริการหลัก (สัญญา) ออกจากความยินยอมเพื่องานวิจัยและเสียง; บันทึกประวัติการยินยอมลงในตาราง `consent_events` แบบไม่สามารถแก้ไขได้ (Append-only)
- **สถานะ Rebaseline v1.3:** `[KEEP]` • คงข้อกำหนดและเกณฑ์การยอมรับเดิม (ใช้ Responsive Web เป็นหลักใน R1)
#### FR32 — บันทึกประวัติการดำเนินงานของผู้ดูแลระบบ (Immutable Admin Audit)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: เฉพาะบนเว็บเท่านั้น (Admin Only) ]` • `บริบท: Platform Core`
- **คำอธิบายข้อกำหนด:** บันทึกประวัติการกระทำของผู้ดูแลระบบ เช่น การจัดการผู้ใช้, การแก้ไขคลังคำถาม, รูบริก, พรอมต์ และค่าคอนฟิกระบบ ลงในบันทึกที่แก้ไขไม่ได้
- **เกณฑ์การยอมรับ (Acceptance Criteria):** บันทึก Actor ID, Action, Resource, IP Address, Timestamp ในตาราง `audit_events` แบบ Append-only; หน้าจอ Audit Log Viewer สงวนไว้เฉพาะบน Web Application เท่านั้น
- **สถานะ Rebaseline v1.3:** `[KEEP]` • คงข้อกำหนดและเกณฑ์การยอมรับเดิม (ใช้ Responsive Web เป็นหลักใน R1)
#### FR33 — ความทนทานต่อการขัดข้องของเซสชัน (Session Resilience)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Platform Core`
- **คำอธิบายข้อกำหนด:** เก็บสถานะคำตอบและรองรับการทำงานต่อหรือยกเลิกเซสชันเมื่อเครือข่ายหรือบริการหลังบ้านขัดข้องชั่วคราว
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ไคลเอนต์เก็บแคชร่างคำตอบในเครื่อง หากสัญญาณขาดหายผู้ใช้สามารถกดส่งซ้ำได้เมื่อสัญญาณกลับมาโดยข้อมูลไม่สูญหาย; ป้องกันงานค้างด้วย Timeout และ Dead-Letter Queue
- **สถานะ Rebaseline v1.3:** `[KEEP]` • คงข้อกำหนดและเกณฑ์การยอมรับเดิม (ใช้ Responsive Web เป็นหลักใน R1)
#### FR34 — การตั้งค่า AI และการทบทวนโดยมนุษย์ (AI Configuration and Human Review)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: เฉพาะบนเว็บเท่านั้น (Admin Console) ]` • `บริบท: AI Governance Context`
- **คำอธิบายข้อกำหนด:** หน้าจอสำหรับผู้ดูแลระบบในการจัดการ Question Bank, เกณฑ์รูบริก, เวอร์ชันพรอมต์โมเดล AI รวมถึงฟังก์ชัน Rollback สู่เวอร์ชันก่อนหน้า และระบบทบทวนโดยมนุษย์ (Human Review)
- **เกณฑ์การยอมรับ (Acceptance Criteria):** การแก้ไขรูบริกหรือพรอมต์ต้องสร้างเวอร์ชันใหม่แบบตรึงค่า (Immutable Versioning); มีหน้าจอคัดกรองเคสผลประเมินที่มีการอุทธรณ์เพื่อให้ผู้เชี่ยวชาญตรวจสอบซ้ำ
- **สถานะ Rebaseline v1.3:** `[MODIFIED]` • **Proposed Release:** `R1` • **Proposed Priority:** `Must`
- **การปรับปรุงใน v1.3:** เพิ่ม Reference Knowledge, Expected Concepts, Question/Rubric Versioning, Expert Review Status, Source Attribution และ Human Review
#### FR35 — การยื่นคำขอใช้สิทธิตามกฎหมายคุ้มครองข้อมูล (Data Rights Request: DSR)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: ผู้ใช้ส่งคำขอ (Web/Mobile) / Admin ดำเนินการ (Web) ]` • `บริบท: Privacy Context`
- **คำอธิบายข้อกำหนด:** รองรับคำขอเข้าถึง รับสำเนาข้อมูล (Data Portability) หรือขอลบข้อมูลบัญชีและข้อมูลส่วนบุคคล (Right to Erasure) ตามกฎหมาย PDPA
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ภายใน Native Mobile App ต้องมีปุ่มขอลบข้อมูลบัญชีตามข้อกำหนดของ App Store; เจ้าหน้าที่ดำเนินการผ่าน Web ภายในกำหนดเวลา SLA (ไม่เกิน 30 วันตามกฎหมาย)
- **สถานะ Rebaseline v1.3:** `[KEEP]` • คงข้อกำหนดและเกณฑ์การยอมรับเดิม (ใช้ Responsive Web เป็นหลักใน R1)
#### FR36 — การจัดการข้อผิดพลาด AI และการยื่นอุทธรณ์ผล (AI Failure and Appeal)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: ผู้ใช้ยื่นอุทธรณ์ (Web/Mobile) / Admin ทบทวน (Web) ]` • `บริบท: Evaluation Context`
- **คำอธิบายข้อกำหนด:** รองรับกลไกแจ้งเตือนข้อผิดพลาด AI อย่างโปร่งใส (ห้ามสร้างคะแนนเท็จ) รองรับการ Retry และเปิดให้ผู้ใช้ยื่นคำร้องอุทธรณ์ผลการประเมินคะแนน
- **เกณฑ์การยอมรับ (Acceptance Criteria):** หาก AI ล้มเหลว ปรับสถานะเป็น `failed` และแจ้งผู้ใช้ให้กดลองใหม่; ผู้ใช้มีปุ่ม Flag / Appeal ส่งคำร้องพร้อมระบุเหตุผลเพื่อส่งเข้าคิวทบทวนของ Admin

---

## 2.3 ข้อกำหนดเชิงหน้าที่กลุ่มรอบ R2: ระบบ AI ขั้นสูงและมือถือ (Enhanced AI & Mobile — 12 ข้อกำหนด)
- **สถานะ Rebaseline v1.3:** `[KEEP]` • คงข้อกำหนดและเกณฑ์การยอมรับเดิม (ใช้ Responsive Web เป็นหลักใน R1)
#### FR03 — การกำหนดค่าระดับความเชี่ยวชาญ (Skill Configuration)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R2 ]` • `[ ลำดับความสำคัญ: Should Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Interview Context`
- **คำอธิบายข้อกำหนด:** ผู้ใช้สามารถเลือกระดับความยากของคำถาม (Beginner, Intermediate, Advanced) หรือให้ระบบวิเคราะห์และเสนอแนะระดับความเชี่ยวชาญที่เหมาะสมตามประวัติ
- **เกณฑ์การยอมรับ (Acceptance Criteria):** เมนูเลือกระดับความยากและเกณฑ์รูบริกที่สัมพันธ์กันทำงานตรงกันทั้งบน Web และ Mobile
- **สถานะ Rebaseline v1.3:** `[PENDING APPROVAL]` • **Proposed Release:** `R1.x / R2` • **Proposed Priority:** `Should`
- **การปรับปรุงใน v1.3:** Part 2.2 Secondary Review (`OD-08`): ต้องมี Rubric แยกหลายระดับ จึงเสนอไว้ R1.x/R2
#### FR05-V — การส่งคำตอบด้วยเสียงและการแปลงเป็นข้อความ (Voice Answer and STT)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R2 ]` • `[ ลำดับความสำคัญ: Should Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Voice & STT Engine`
- **คำอธิบายข้อกำหนด:** รองรับการบันทึกเสียงตอบสัมภาษณ์ อัปโหลดไฟล์เสียงผ่าน Signed URL ไปยัง S3/MinIO และส่งถอดความเสียงเป็นข้อความ (STT) โดยผู้ใช้สามารถตรวจสอบและแก้ไขข้อความถอดเสียงก่อนส่งประเมิน
- **เกณฑ์การยอมรับ (Acceptance Criteria):** บนเว็บใช้ Web Audio API; บนมือถือใช้ Native Microphone Bridge; ล้างแคชไฟล์เสียงบนเครื่องมือถือทันทีเมื่ออัปโหลดเสร็จสิ้น; ผู้ใช้แก้ไขข้อความถอดเสียงได้
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR05.1 — การเลือกเก็บรักษาไฟล์เสียง (Voice-Retention Choice)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R2 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Privacy Context`
- **คำอธิบายข้อกำหนด:** แสดงกล่องข้อความขอความยินยอมแยกต่างหากอย่างชัดเจนก่อนการบันทึกเสียง เพื่อให้ผู้ใช้เลือกว่าจะลบไฟล์เสียงทิ้งทันที หรือยินยอมให้เก็บไฟล์เสียงไว้เพื่อการฟังย้อนหลัง
- **เกณฑ์การยอมรับ (Acceptance Criteria):** กรณีไม่ยินยอม ลบไฟล์เสียงทิ้งถาวรภายใน 24 ชม.; กรณียินยอม กำหนดอายุการเก็บรักษาไม่เกิน 90 วัน; บันทึก Consent Event แบบระบุเวลาชัดเจน
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR06 — โหมดจำลองการสัมภาษณ์แบบกดดัน (Pressure Practice Mode)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R2 ]` • `[ ลำดับความสำคัญ: Could Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Interview Context`
- **คำอธิบายข้อกำหนด:** โหมดฝึกซ้อมแบบจำกัดเวลาตอบสัมภาษณ์ที่สั้นลงและจำลองสถานการณ์กดดัน โดยเป็นไปตามความสมัครใจของผู้ใช้และสามารถกดออกจากโหมดได้ทันที
- **เกณฑ์การยอมรับ (Acceptance Criteria):** แสดงนาฬิกานับเวลาถอยหลัง; เมื่อหมดเวลาให้บันทึกคำตอบเท่าที่ตอบได้ทันที; มีปุ่มยกเลิกออกจากโหมดได้ตลอดเวลา
- **สถานะ Rebaseline v1.3:** `[PENDING APPROVAL]` • **Proposed Release:** `R1 (Conditional)` • **Proposed Priority:** `Should`
- **การปรับปรุงใน v1.3:** Part 2.2 Secondary Review (`OD-07`): พิจารณาใส่ Frontend Countdown Timer อย่างง่ายใน R1 หาก Effort ต่ำ
#### FR07 — ความหลากหลายของคำถามและการป้องกันคำถามซ้ำ (Question Diversity)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R2 ]` • `[ ลำดับความสำคัญ: Should Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Question Selector Engine`
- **คำอธิบายข้อกำหนด:** สลับสับเปลี่ยนคำถามและควบคุมไม่ให้ผู้ใช้พบคำถามเดิมซ้ำซ้อนในชุดฝึกซ้อมที่ใกล้เคียงกัน
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ระบบตรวจสอบประวัติเซสชันของบัญชีผู้ใช้ และป้องกันการสุ่มเจอคำถามเดิมซ้ำภายใน 5 เซสชันล่าสุด
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR09 — การวิเคราะห์และข้อเสนอแนะภาษาอังกฤษ (English Language Feedback)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R2 ]` • `[ ลำดับความสำคัญ: Should Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Evaluation Context`
- **คำอธิบายข้อกำหนด:** ตรวจสอบความถูกต้องของไวยากรณ์ภาษาอังกฤษ (Grammar), ความชัดเจนในการสื่อสาร (Clarity) และคำศัพท์ โดยแยกคะแนนภาษาออกจากคะแนนเนื้อหา
- **เกณฑ์การยอมรับ (Acceptance Criteria):** แสดงจุดที่ใช้ภาษาไม่ถูกต้องพร้อมเสนอแนะคำศัพท์หรือรูปประโยคที่เหมาะสมกว่า โดยไม่ส่งผลกระทบต่อคะแนนความตรงประเด็นของเนื้อหา
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR10 — ตัวชี้วัดพฤติกรรมการพูดที่สังเกตได้ (Observable Speech Indicators)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R2 ]` • `[ ลำดับความสำคัญ: Should Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Speech Analytics Service`
- **คำอธิบายข้อกำหนด:** วิเคราะห์ตัวชี้วัดการพูดเชิงพฤติกรรม ได้แก่ ความเร็วในการพูด (Words Per Minute: WPM), จุดหยุดพักที่นานเกินไป (Pause Duration) และการนับคำฟุ่มเฟือย (Filler Words เช่น อ่า, เอ่อ)
- **เกณฑ์การยอมรับ (Acceptance Criteria):** วิเคราะห์บนระบบหลังบ้าน; แสดงผลสถิติเป็นกราฟการ์ดพร้อมข้อความปฏิเสธความรับผิดชอบ (Disclaimer) ว่าเป็นตัวชี้วัดเพื่อการฝึกซ้อมเท่านั้น
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR12 — ตัวอย่างแนวทางการตอบที่ดี (Example Responses)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R2 ]` • `[ ลำดับความสำคัญ: Could Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Evaluation Context`
- **คำอธิบายข้อกำหนด:** แสดงตัวอย่างแนวทางการตอบคำถามที่ดีตามบริบทของโจทย์ข้อนั้นๆ ในรูปแบบ STAR Method (Situation, Task, Action, Result) เพื่อให้ผู้ใช้เห็นภาพการตอบที่เป็นรูปธรรม
- **เกณฑ์การยอมรับ (Acceptance Criteria):** แสดงตัวอย่างคำตอบที่ตรงกับหมวดหมู่และระดับความยากของคำถามในหน้ารายงานฟีดแบ็ก
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR13 — แดชบอร์ดติดตามพัฒนาการ (Progress Dashboard)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R2 ]` • `[ ลำดับความสำคัญ: Should Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Reporting Context`
- **คำอธิบายข้อกำหนด:** หน้าจอแดชบอร์ดสรุปสถิติจำนวนครั้งที่ฝึกซ้อม, ค่าเฉลี่ยคะแนนรูบริก, กราฟแนวโน้มพัฒนาการย้อนหลัง และจุดแข็งจุดอ่อนจำแนกตามหมวดหมู่
- **เกณฑ์การยอมรับ (Acceptance Criteria):** กราฟแสดงผลถูกต้องและสอดคล้องกันทั้งบน Web และหน้าจอ Native Mobile
- **สถานะ Rebaseline v1.3:** `[PENDING APPROVAL]` • **Proposed Release:** `R1 (Basic) / R2 (Adv)` • **Proposed Priority:** `Should`
- **การปรับปรุงใน v1.3:** Part 2.2 Secondary Review (`OD-09`): Basic Summary พิจารณา R1; Advanced Dashboard คง R2
#### FR16 — การเลือกรูปแบบการฝึกซ้อม (Practice Mode Selection)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R2 ]` • `[ ลำดับความสำคัญ: Should Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Interview Context`
- **คำอธิบายข้อกำหนด:** ผู้ใช้สามารถเลือกรูปแบบการฝึกซ้อมได้ระหว่าง แบบพิมพ์ข้อความ (Text), แบบเสียง (Voice) หรือแบบผสม (Mixed) รวมถึงเลือกฝึกเฉพาะคำถามที่เคยตอบได้คะแนนต่ำ
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ระบบปรับส่วนติดต่อผู้ใช้ให้สอดคล้องกับโหมดที่เลือกได้อย่างราบรื่น
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR18 — ความยินยอมติดต่อเพื่อการวิจัย (Contact Opt-in)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R2 ]` • `[ ลำดับความสำคัญ: Should Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Privacy Context`
- **คำอธิบายข้อกำหนด:** ให้ผู้ใช้มีตัวเลือกยินยอมแยกต่างหากในการอนุญาตให้ทีมวิจัยติดต่อกลับเพื่อการสัมภาษณ์เชิงลึกหรือการทดสอบระบบ
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ค่าเริ่มต้นต้องเป็น Unchecked (Opt-in เท่านั้น); ผู้ใช้สามารถเพิกถอนความยินยอมได้ตลอดเวลา
- **สถานะ Rebaseline v1.3:** `[MODIFIED]` • **Proposed Release:** `R3` • **Proposed Priority:** `Should`
- **การปรับปรุงใน v1.3:** ยืนยันอยู่ R3 ตาม Excel v1.2 (แก้ `C-01`); ไม่ยกเลิกงานวิจัยประเมินผลใน P0/R1
#### FR18.1 — การอนุญาตสิทธิ์เข้าถึงข้อมูลเพื่อการวิจัย (Research Access Authorization)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R2 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: เฉพาะบนเว็บเท่านั้น (Admin / Researcher) ]` • `บริบท: Research Governance Context`
- **คำอธิบายข้อกำหนด:** ควบคุมการเปิดเผยข้อมูลเพื่อการวิจัยตามวัตถุประสงค์และสิทธิที่ได้รับอนุญาต โดยอนุญาตให้เข้าถึงเฉพาะชุดข้อมูลรวมที่ผ่านการตัดข้อมูลระบุตัวตน (Anonymized Data)
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ตรวจสอบขนาดกลุ่มตัวอย่าง Cell Size >= 10 คน; ห้ามดาวน์โหลดไฟล์เสียงดิบหรือข้อความดิบเด็ดขาด; เข้าถึงได้เฉพาะบน Web Application

---

## 2.4 ข้อกำหนดเชิงหน้าที่กลุ่มรอบ R3: ระบบเชิงพาณิชย์และงานวิจัย (Commercial & Research — 14 ข้อกำหนด)
- **สถานะ Rebaseline v1.3:** `[MODIFIED]` • **Proposed Release:** `R3` • **Proposed Priority:** `Must`
- **การปรับปรุงใน v1.3:** ยืนยันอยู่ R3 Researcher Portal & Data Export ตาม Excel v1.2 (แก้ `C-01`)
#### FR19 — แคตตาล็อกแพ็กเกจสมาชิก (Package Catalog)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Billing Context`
- **คำอธิบายข้อกำหนด:** แสดงรายการแพ็กเกจสมาชิก (Free, Basic, Pro), ราคา, โควตาเซสชัน และรายละเอียดสิทธิประโยชน์ที่เปิดใช้งาน
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ดึงข้อมูลแคตตาล็อกที่เป็นเวอร์ชัน Published ล่าสุดจากหลังบ้าน แสดงผลตรงกันทุกแพลตฟอร์ม
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR20 — การบังคับใช้โควตาและสิทธิประโยชน์แพ็กเกจ (Quota and Entitlement Enforcement)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Billing Context`
- **คำอธิบายข้อกำหนด:** ตรวจสอบสิทธิ์การใช้งานฟีเจอร์และโควตาคงเหลือของผู้ใช้ตามระดับแพ็กเกจสมาชิกก่อนเริ่มสร้างเซสชันสัมภาษณ์
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ตรวจสอบและตัดยอดโควตาจากตาราง `usage_ledger` บนเซิร์ฟเวอร์แบบ Atomic ป้องกัน Race Condition; แจ้งเตือนเมื่อโควตาเต็ม
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR21 — การเปรียบเทียบแพ็กเกจสมาชิก (Package Comparison)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Should Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Billing Context`
- **คำอธิบายข้อกำหนด:** แสดงตารางเปรียบเทียบความแตกต่างของสิทธิประโยชน์ระหว่าง Free, Basic และ Pro เพื่อประกอบการตัดสินใจสมัครสมาชิก
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ตารางเปรียบเทียบชัดเจน แสดงโควตาเซสชัน ฟีเจอร์เสียง และระดับการวิเคราะห์อย่างโปร่งใส
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR22 — ช่องทางการชำระเงิน (Payment Methods)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Should Have ]` • `[ แพลตฟอร์ม: ใช้งานร่วมกันทั้ง Web และ Mobile (Web Checkout ตาม D-M04) ]` • `บริบท: Billing Context`
- **คำอธิบายข้อกำหนด:** เชื่อมต่อช่องทางการชำระเงินที่เกตเวย์รองรับ เช่น บัตรเครดิต/เดบิต, QR PromptPay และ Mobile Banking
- **เกณฑ์การยอมรับ (Acceptance Criteria):** บน Web ดำเนินการผ่าน Hosted Gateway; บน Mobile ส่งต่อผู้ใช้ไปจ่ายเงินผ่าน Web Checkout ในระยะแรกตามมติ D-M04 เพื่อลดค่าธรรมเนียมสโตร์ 15–30%
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR23 — การตรวจสอบเกตเวย์ชำระเงินและ Webhook (Payment Gateway Validation)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: ส่วนบริการหลังบ้านร่วมกัน (Shared Backend) ]` • `บริบท: Billing Context`
- **คำอธิบายข้อกำหนด:** ตรวจสอบความถูกต้องของ Webhook จาก Payment Gateway ด้วยลายเซ็น HMAC และป้องกันรายการซ้ำซ้อน (Anti-Replay)
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ยืนยัน Signature ทุกคำขอ Webhook; บันทึก Idempotency Key ของธุรกรรม ป้องกันการเปิดสิทธิ์ซ้ำซ้อน
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR24 — การออกหลักฐานการรับชำระเงิน (Receipt Issuance)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Billing Context`
- **คำอธิบายข้อกำหนด:** ออกหลักฐานการรับชำระเงินและใบเสร็จภาษีอิเล็กทรอนิกส์ ส่งให้ผู้ใช้ทางอีเมลและสามารถดาวน์โหลดได้ในระบบ
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ออกใบเสร็จที่มีข้อมูลภาษีถูกต้องตามกฎหมายภายใน 5 นาทีหลังการชำระเงินสำเร็จ
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR25 — การเปิดสิทธิประโยชน์หลังการชำระเงิน (Provisioning)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: ส่วนบริการหลังบ้านร่วมกัน (Shared Backend) ]` • `บริบท: Billing Context`
- **คำอธิบายข้อกำหนด:** ปรับปรุงสถานะแพ็กเกจสมาชิกและเติมยอดโควตาในระบบหลังบ้านทันทีที่ได้รับยืนยันการชำระเงินสำเร็จ
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ดำเนินการปรับปรุงสิทธิ์ผ่าน Database Transaction แบบ Atomic พร้อมส่ง Notification แจ้งผู้ใช้
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR26 — การต่ออายุแพ็กเกจสมาชิก (Renewal)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Should Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Billing Context`
- **คำอธิบายข้อกำหนด:** รองรับการต่ออายุแพ็กเกจสมาชิกทั้งแบบทำรายการเอง (Manual) และแบบตัดเงินอัตโนมัติ (Auto-renewal) ตามนโยบาย
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ผู้ใช้สามารถเปิด/ปิดการต่ออายุอัตโนมัติได้จากหน้าตั้งค่าบัญชีตลอดเวลา
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR27 — การยกเลิกและคำขอคืนเงิน (Cancellation/Refund Requests)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: ผู้ใช้ส่งคำขอ (Web/Mobile) / การเงินอนุมัติ (Web) ]` • `บริบท: Billing Context`
- **คำอธิบายข้อกำหนด:** รองรับการยื่นคำขอยกเลิกและขอคืนเงินตามเงื่อนไขนโยบาย พร้อมแยกขั้นตอนการตรวจสอบ อนุมัติ และดำเนินการทางบัญชี
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ยื่นคำขอได้ภายใน 7 วันหากยังไม่ได้เริ่มใช้งานเกิน 20% ของโควตา; การอนุมัติและปรับปรุงสถานะเงินคืนดำเนินการโดย Finance Admin บน Web
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR28 — การแจ้งเตือนการต่ออายุสมาชิก (Renewal Notifications)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Should Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Billing Context`
- **คำอธิบายข้อกำหนด:** ส่งข้อความแจ้งเตือนผู้ใช้ล่วงหน้า 3 วันก่อนถึงกำหนดตัดเงินต่ออายุสมาชิกผ่านทางอีเมลหรือการแจ้งเตือนในระบบ
- **เกณฑ์การยอมรับ (Acceptance Criteria):** มีบันทึก Notification Log และระบุลิงก์ให้ผู้ใช้จัดการแพ็กเกจได้สะดวก
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR29 — ประวัติการทำธุรกรรมทางการเงิน (Transaction History)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Web Application & Native Mobile ]` • `บริบท: Billing Context`
- **คำอธิบายข้อกำหนด:** จัดเก็บและแสดงประวัติรายการสั่งซื้อ การชำระเงิน และการต่ออายุแพ็กเกจทั้งหมดของผู้ใช้ในรูปแบบรายการเดินบัญชี (Statement)
- **เกณฑ์การยอมรับ (Acceptance Criteria):** แสดงวันที่, ยอดเงิน, ช่องทางชำระเงิน, สถานะ และปุ่มดาวน์โหลดใบเสร็จ
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR30 — การบริหารเวอร์ชันแพ็กเกจและราคาของผู้ดูแลระบบ (Admin Package Versioning)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: เฉพาะบนเว็บเท่านั้น (Admin Only) ]` • `บริบท: Billing Governance Context`
- **คำอธิบายข้อกำหนด:** หน้าจอสำหรับผู้ดูแลระบบและฝ่ายการเงินในการสร้าง แก้ไข และควบคุมเวอร์ชันของแพ็กเกจสมาชิกผ่านขั้นตอน Draft, Approve และ Publish
- **เกณฑ์การยอมรับ (Acceptance Criteria):** การแก้ไขแพ็กเกจเดิมจะไม่มีผลย้อนหลังต่อสมาชิกที่ยังอยู่ในรอบบิลเดิม (Grandfathering); จัดเก็บประวัติการอนุมัติราคาถาวร
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR31 — รายงานตัวชี้วัดทางธุรกิจ (Business Metrics)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Could Have ]` • `[ แพลตฟอร์ม: เฉพาะบนเว็บเท่านั้น (Admin Only) ]` • `บริบท: Finance & Analytics Context`
- **คำอธิบายข้อกำหนด:** แดชบอร์ดรายงานตัวชี้วัดทางธุรกิจที่สำคัญ ได้แก่ รายได้ประจำรายเดือน (MRR), อัตราการสูญเสียลูกค้า (Churn Rate) และปริมาณการใช้งานโควตา
- **เกณฑ์การยอมรับ (Acceptance Criteria):** คำนวณตัวเลขทางธุรกิจอย่างแม่นยำ; จำกัดการเข้าถึงเฉพาะบทบาท Finance Admin บน Web Application เท่านั้น
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR32.1 — บันทึกประวัติการเข้าถึงข้อมูลของนักวิจัย (Research Access Audit)
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R3 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: เฉพาะบนเว็บเท่านั้น (Admin / Researcher) ]` • `บริบท: Research Governance Context`
- **คำอธิบายข้อกำหนด:** บันทึกประวัติคำขอเข้าถึง การสืบค้น และการส่งออกข้อมูลวิจัยของผู้วิจัยทุกคนอย่างละเอียด รวมถึงบันทึกคำขอที่ถูกปฏิเสธเนื่องจากกลุ่มตัวอย่างไม่ถึงเกณฑ์
- **เกณฑ์การยอมรับ (Acceptance Criteria):** บันทึก Researcher ID, Query Parameters, Record Count, Timestamp ลงตารางถาวร `researcher_access_logs` เรียกดูได้เฉพาะบน Web


---
- **สถานะ Rebaseline v1.3:** `[DEFERRED]` • **การปรับปรุงใน v1.3:** คงรายละเอียดตาม v1.2 และเลื่อน/คงไว้ใน Release ภายหลัง
#### FR15-M — แอปพลิเคชันมือถือเนทีฟ (Native Mobile Application — Optional Extension) `[DEFERRED]`
- **ข้อมูลระบุข้อกำหนด:** `[ Bonus / Optional ]` • `[ ลำดับความสำคัญ: Could Have ]` • `[ แพลตฟอร์ม: iOS & Android (React Native / Expo) ]`
- **คำอธิบายข้อกำหนด:** แยกขอบเขต Native Mobile Application ออกจาก `FR15` (R1) เพื่อไม่ให้เป็นเงื่อนไขบังคับของ Main Roadmap; ใช้ Shared REST API, Unified JWT และ User Data ร่วมกับ Web พร้อม Push Notifications, Biometric Auth และ Deep Linking
- **เกณฑ์การยอมรับ (Acceptance Criteria):** พัฒนาเมื่อ Main Roadmap (R1–R2) เสถียรและมีทรัพยากรพร้อม; Role Admin/Researcher ยังถูกบล็อก 403 บน Mobile
#### FR37 — การตั้งค่าการสัมภาษณ์ตามบริบทใหม่ (Interview Setup) `[ADDED]`
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Responsive Web ]`
- **คำอธิบายข้อกำหนด:** ตั้งค่าเซสชันสัมภาษณ์เฉพาะตำแหน่ง Software Developer Intern (เลือกประเภทคำถาม General, Behavioral, Situational, Fundamental Technical)
- **เกณฑ์การยอมรับ (Acceptance Criteria):** บันทึกค่าที่เลือกลง Session Metadata (`interview.sessions`) และดึงคำถามที่ผ่าน Expert Review ตรงตามตัวเลือก
#### FR38 — การติดตามและบริหารจัดการต้นทุน AI (AI Cost & Token Management) `[ADDED]`
- **ข้อมูลระบุข้อกำหนด:** `[ รอบ R1 ]` • `[ ลำดับความสำคัญ: Must Have ]` • `[ แพลตฟอร์ม: Shared Backend / Admin Web Console ]`
- **คำอธิบายข้อกำหนด:** ติดตามปริมาณ Token Usage, AI Cost per Request, AI Cost per Session, Model & Provider Tracking, Usage Limits / Quota, Retry Cost Monitoring และ Basic Admin Cost Monitoring ใน R1 (ห้าม Defer ตาม Billing)
- **เกณฑ์การยอมรับ (Acceptance Criteria):** ทุก Evaluation Job (รวม Retry) บันทึก `model_identifier`, `prompt_tokens`, `completion_tokens`, `total_tokens`, `estimated_cost`; Admin ดูรายงานต้นทุนและตั้ง Quota/Alert บน Web Console ได้

---

# 3. แบบจำลองกรณีการใช้งาน (Use Case Model & Actor Catalog) `[MODIFIED]`

- **5 Security Actors (ตาม Excel/SRS Canonical Roles):** `Guest`, `Registered User` (R1 Primary Target), `System Admin` (Web Only), `Payment/Finance Admin` (R3 Web Only), `Researcher` (R3 Web Only)
- **Use Cases (`UC01`–`UC11` — ดูรายละเอียดแผนภาพใน D20, D21, D22, D23):**
  - **R1 Core:** `UC01` Guest Trial (`OD-10`), `UC02` Register & Auth (`FR01`), `UC03` Profile (`FR02`), `UC04` Text Mock Interview (`FR04, FR05, FR37`), `UC06` Review AI Rubric & Evidence Feedback (`FR08, FR11`), `UC07` History (`FR14`), `UC08` PDPA Consent & DSR (`FR17, FR35`), `UC10` Admin QBank, Knowledge Base, AI Config & Cost Monitoring (`FR32, FR34, FR36, FR38`)
  - **R2 Deferred:** `UC05` Voice Interview (`FR05-V, FR05.1, FR10`)
  - **R3 Deferred:** `UC09` Billing & Subscriptions (`FR19–FR31`), `UC11` Researcher Portal & Data Export (`FR18, FR18.1, FR32.1`)

---

# 4. การควบคุมสิทธิ์การเข้าถึง (RBAC Matrix & 7 Core Rules) `[KEEP + FR15/FR37/FR38]`

### 4.5 กฎบัตรการควบคุมสิทธิ์ 7 ประการ (7 Core RBAC Enforcement Rules)

1. **กฎข้อที่ 1: การห้ามสิทธิ์ระดับผู้ดูแลระบบบนอุปกรณ์เคลื่อนที่อย่างเด็ดขาด (No mobile admin privileges):** หน้าที่และสิทธิ์ระดับ `System Admin`, `Finance Admin` และ `Researcher` จะไม่สามารถใช้งานได้บน Native Mobile โดยระบบหลังบ้านจะทำการตรวจสอบและปฏิเสธคำขอทันทีด้วยรหัสข้อผิดพลาด `403 Forbidden`
2. **กฎข้อที่ 2: บทบาทและสิทธิ์ต้องมีแหล่งข้อมูลเดียว (Role/permission single source of truth):** ตาราง `identity.roles`, `identity.permissions` และ `identity.role_permissions` ในฐานข้อมูล PostgreSQL ส่วนกลางเป็นแหล่งข้อมูลเดียวที่ถูกต้อง ห้ามฝังการตัดสินใจเชิงสิทธิ์ไว้บนฝั่ง Client
3. **กฎข้อที่ 3: สิทธิประโยชน์ของสมาชิกไม่ใช่บทบาทความปลอดภัย (Subscription entitlement is not a role):** การอัปเกรดเป็น `Basic` หรือ `Pro` มีผลเฉพาะการเติมยอดโควตาใน `billing.usage_ledger` เท่านั้น โดยผู้ใช้ยังคงมี Security Role เป็น `Registered User` เท่าเดิม
4. **กฎข้อที่ 4: ความเป็นเจ้าของข้อมูลและการแยกขาดอย่างสมบูรณ์ (Ownership and tenancy boundary):** ผู้ใช้งานทั่วไปสามารถเข้าถึงได้เฉพาะเซสชัน คำตอบ และผลการประเมินที่เป็นของตนเองเท่านั้น (`session.user_id == current_user.id`) โดยห้ามเข้าถึงข้อมูลของผู้ใช้อื่นโดยเด็ดขาด
5. **กฎข้อที่ 5: การบังคับใช้สิทธิ์ที่ระบบบริการหลังบ้าน (Backend-enforced entitlements):** ยอดโควตาและสิทธิประโยชน์ทั้งหมดต้องถูกตรวจสอบและตัดยอดแบบ Atomic Transaction บน Backend API เสมอ ข้อมูลโควตาบนหน้าจอเครื่องผู้ใช้เป็นเพียงข้อมูลแคชสำหรับแสดงผล ไม่มีอำนาจตัดสินใจ
6. **กฎข้อที่ 6: การตรวจสอบสิทธิ์ระดับ API อย่างครอบคลุมทุกจุด (Comprehensive API authorization):** ทุก API Endpoint ภายใต้ `/v1/*` และ `/internal/*` ต้องผ่านการตรวจสอบตัวตน (Authentication Guard), การตรวจสอบบทบาท (RBAC Guard), การตรวจสอบความเป็นเจ้าของ (Ownership Guard) และการตรวจสอบความยินยอม (Consent Guard)
7. **กฎข้อที่ 7: การป้องกันเชิงลึก - ความปลอดภัยไม่ได้อยู่ที่ UI (Defense in Depth - No UI-only security):** การซ่อนเมนู ปุ่ม หรือการปิดกั้นหน้าจอในระดับ UI ไม่ถือเป็นการรักษาความปลอดภัย API Gateway และ Controller ของ NestJS จะตรวจสอบ Payload และสิทธิ์อย่างเข้มงวดทุกคำขอ


- **สรุปการปรับ RBAC v1.3:** คงสิทธิ์ทั้ง 31 แถวเดิมของ 5 Security Roles; ปรับ `FR15` ให้ R1 ทำงานบน Responsive Web เท่านั้น (Native Mobile แยกเป็น `FR15-M` Bonus); เพิ่ม `FR37` (`Registered User` ทำได้ / `Guest` ทดลองตาม `OD-10`) และ `FR38` (`System Admin` ทำได้ / `Finance Admin` ตามขอบเขต / End-user ไม่ได้) — ดูตารางเต็มในชีต `REVISED_RBAC`

---

# 5. การออกแบบฐานข้อมูลและพจนานุกรมข้อมูล (Database Design & Complete Physical Data Dictionary)

> **ข้อกำหนดสำคัญ:** ไม่มีการแก้ไข `001_core.sql` หรือ `002_r3_services.sql` จริงในขั้นตอนนี้; ส่วนเพิ่มเติมสำหรับ `FR34` (Knowledge Metadata) และ `FR38` (Token/Cost Telemetry) ระบุเป็น `[PENDING APPROVAL OD-06]`

### 5.3 พจนานุกรมข้อมูลส่วนแกนหลัก (Core Physical Data Dictionary)

#### 1. ตาราง `identity.users` — บัญชีผู้ใช้งานระบบ
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำตัวผู้ใช้สากล สุ่มสร้างด้วย `gen_random_uuid()` |
| `email` | `CITEXT` | Unique, Not Null | ที่อยู่อีเมลของผู้ใช้ ตรวจสอบแบบไม่แยกตัวพิมพ์เล็ก-ใหญ่ |
| `display_name` | `TEXT` | Nullable | ชื่อที่ใช้แสดงผลในระบบ |
| `current_status` | `TEXT` | Nullable | สถานะการทำงานปัจจุบัน (เช่น กำลังหางาน, นักศึกษาจบใหม่) |
| `skill_level` | `TEXT` | Nullable | ระดับทักษะความเชี่ยวชาญ (Junior, Mid-level, Senior) |
| `account_status` | `TEXT` | Not Null | สถานะบัญชี: `'active'`, `'suspended'`, `'deleting'` (Default: 'active') |
| `created_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่สร้างบัญชีตามมาตรฐาน UTC (Default: `now()`) |
| `updated_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่มีการแก้ไขข้อมูลล่าสุด |
| `deleted_at` | `TIMESTAMPTZ` | Nullable | วันเวลาที่เริ่มกระบวนการลบบัญชี (Soft Delete) |

#### 2. ตาราง `identity.auth_identities` — ข้อมูลการพิสูจน์ตัวตน
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำรายการระบุตัวตน |
| `user_id` | `UUID` | FK, Not Null | เชื่อมโยงสู่ `identity.users(id)` แบบ Cascade Delete |
| `provider` | `TEXT` | Not Null | ผู้ให้บริการพิสูจน์ตัวตน: `'email'`, `'google'`, `'facebook'` |
| `provider_subject`| `TEXT` | Not Null | รหัสประจำตัวเฉพาะจาก Provider (เช่น Email Address หรือ Sub ID) |
| `password_hash` | `TEXT` | Nullable | รหัสผ่านที่เข้ารหัสด้วย Argon2id/Bcrypt (ต้องไม่เป็นค่าว่างหาก provider='email') |
| `verified_at` | `TIMESTAMPTZ` | Nullable | วันเวลาที่ผ่านการยืนยันอีเมลสำเร็จ |
| `created_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่เชื่อมโยงบัญชี |

#### 3. ตาราง `identity.refresh_sessions` — เซสชันการต่ออายุโทเค็น
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำเซสชัน Refresh Token |
| `user_id` | `UUID` | FK, Not Null | เจ้าของเซสชัน เชื่อมสู่ `identity.users(id)` |
| `token_hash` | `TEXT` | Unique, Not Null | ค่าแฮชของ Refresh Token (SHA-256) ป้องกันการนำกลับมาใช้ใหม่ |
| `expires_at` | `TIMESTAMPTZ` | Not Null | วันเวลาหมดอายุของเซสชัน (ปกติ 7-30 วัน) |
| `revoked_at` | `TIMESTAMPTZ` | Nullable | วันเวลาที่เซสชันถูกยกเลิก (Logout หรือ Revocation) |
| `created_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่สร้างเซสชัน |

#### 4. ตาราง `content.rubric_versions` — ประวัติและเวอร์ชันเกณฑ์รูบริก
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำเวอร์ชันรูบริก |
| `rubric_key` | `TEXT` | Not Null | รหัสอ้างอิงชุดเกณฑ์รูบริก เช่น `'rubric_star_v1'` |
| `version` | `TEXT` | Not Null | หมายเลขเวอร์ชันเชิงความหมาย (Semantic Versioning เช่น `'1.2.0'`) |
| `criteria` | `JSONB` | Not Null | โครงสร้างเกณฑ์ 4 มิติ ขอบเขตคะแนน และคำอธิบายเชิงพฤติกรรม |
| `lifecycle` | `TEXT` | Not Null | วงจรชีวิตเวอร์ชัน: `'draft'`, `'published'`, `'archived'` (Immutable เมื่อ published) |
| `published_at` | `TIMESTAMPTZ` | Nullable | วันเวลาที่อนุมัติและเผยแพร่ใช้งาน |
| `created_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่สร้างชุดเกณฑ์ |

#### 5. ตาราง `content.ai_config_versions` — ค่ากำหนดและการตั้งค่าโมเดล AI
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำเวอร์ชันการตั้งค่า AI |
| `config_key` | `TEXT` | Not Null | รหัสคีย์การตั้งค่า เช่น `'eval_feedback_prompt'` |
| `version` | `TEXT` | Not Null | หมายเลขเวอร์ชันของการตั้งค่า |
| `model_identifier`| `TEXT` | Not Null | รหัสโมเดลภาษา เช่น `'gemini-1.5-pro'`, `'gpt-4o'` |
| `prompt_hash` | `TEXT` | Not Null | ค่าแฮชของข้อความพรอมต์ระบบ ป้องกันการแอบแก้ไขย้อนหลัง |
| `parameters` | `JSONB` | Not Null | พารามิเตอร์การอนุมาน (Temperature, Top_P, Max Tokens) |
| `lifecycle` | `TEXT` | Not Null | สถานะ: `'draft'`, `'published'`, `'archived'` |
| `published_at` | `TIMESTAMPTZ` | Nullable | วันเวลาที่เผยแพร่ใช้งานจริง |
| `created_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่สร้าง |

#### 6. ตาราง `content.question_bank` — คลังคำถามสัมภาษณ์
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสเฉพาะของข้อคำถาม |
| `stable_key` | `TEXT` | Not Null | รหัสอ้างอิงคำถามที่ไม่เปลี่ยนแปลง เช่น `'q_swe_arch_01'` |
| `version` | `INT` | Not Null | ลำดับเวอร์ชันการปรับปรุงข้อคำถาม (Check: version > 0) |
| `category` | `TEXT` | Not Null | หมวดหมู่วิชาชีพ (เช่น Software Development, Marketing) |
| `locale` | `TEXT` | Not Null | ภาษาของคำถาม (`'th'`, `'en'`) |
| `question_text` | `TEXT` | Not Null | ข้อความโจทย์คำถามสัมภาษณ์ |
| `lifecycle` | `TEXT` | Not Null | สถานะ: `'draft'`, `'published'`, `'archived'` |
| `created_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่บันทึก |

#### 7. ตาราง `interview.sessions` — เซสชันการฝึกสัมภาษณ์
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำเซสชันการสัมภาษณ์ |
| `user_id` | `UUID` | FK, Not Null | ผู้ฝึกสัมภาษณ์ เชื่อมสู่ `identity.users(id)` |
| `interview_type` | `TEXT` | Not Null | ประเภทการสัมภาษณ์ (Technical, Behavioral, Situational) |
| `locale` | `TEXT` | Not Null | ภาษาที่ใช้ในการสัมภาษณ์ (Default: `'th'`) |
| `mode` | `TEXT` | Not Null | รูปแบบสัมภาษณ์: `'text'`, `'voice'`, `'mixed'` |
| `difficulty` | `TEXT` | Nullable | ระดับความยากง่าย (Easy, Medium, Hard) |
| `rubric_version_id` | `UUID` | FK, Not Null | ตรึงเวอร์ชันรูบริกที่ใช้ประเมิน เชื่อมสู่ `content.rubric_versions(id)` |
| `ai_config_version_id`| `UUID` | FK, Not Null | ตรึงเวอร์ชันการตั้งค่า AI ที่ใช้ เชื่อมสู่ `content.ai_config_versions(id)` |
| `status` | `TEXT` | Not Null | สถานะเซสชัน: `'active'`, `'completed'`, `'cancelled'`, `'deleting'` |
| `started_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่เริ่มเซสชัน |
| `completed_at` | `TIMESTAMPTZ` | Nullable | วันเวลาที่ทำสัมภาษณ์เสร็จสิ้นสมบูรณ์ |
| `deleted_at` | `TIMESTAMPTZ` | Nullable | วันเวลาที่ลบตามคำร้องขอ DSR |

#### 8. ตาราง `interview.session_questions` — รายการคำถามในเซสชัน
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำข้อคำถามในเซสชัน |
| `session_id` | `UUID` | FK, Not Null | เซสชันที่สังกัด เชื่อมสู่ `interview.sessions(id)` |
| `question_bank_id`| `UUID` | FK, Nullable | คำถามต้นทางจากคลัง (เชื่อมสู่ `content.question_bank(id)`) |
| `question_text` | `TEXT` | Not Null | ข้อความคำถามที่แสดงแก่ผู้ใช้ในเซสชันนั้น |
| `sequence_no` | `INT` | Not Null | ลำดับข้อของคำถามในเซสชัน (1, 2, 3...) |

#### 9. ตาราง `interview.answers` — คำตอบสัมภาษณ์ของผู้ใช้
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำคำตอบสัมภาษณ์ |
| `question_id` | `UUID` | FK, Not Null | คำถามที่ตอบ เชื่อมสู่ `interview.session_questions(id)` |
| `attempt_number`| `INT` | Not Null | ครั้งที่ส่งคำตอบ (Default: 1 ป้องกันการส่งซ้ำในข้อเดิม) |
| `answer_type` | `TEXT` | Not Null | ประเภทคำตอบ: `'text'`, `'voice'` |
| `answer_text` | `TEXT` | Not Null | เนื้อหาคำตอบข้อเขียน หรือข้อความที่ได้จากการถอดเสียง STT |
| `answered_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่บันทึกคำตอบ |

#### 10. ตาราง `evaluation.jobs` — คิวงานการประเมินผล AI
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำงานประเมินผล |
| `answer_id` | `UUID` | FK, Unique | คำตอบที่ต้องประเมิน เชื่อมสู่ `interview.answers(id)` |
| `state` | `TEXT` | Not Null | สถานะงาน: `'pending'`, `'running'`, `'completed'`, `'failed'`, `'needs_review'` |
| `attempts` | `INT` | Not Null | จำนวนครั้งที่พยายามประมวลผล (Default: 0) |
| `max_attempts` | `INT` | Not Null | จำนวนครั้งสูงสุดที่อนุญาตให้ลองใหม่ (Default: 3) |
| `next_attempt_at`| `TIMESTAMPTZ`| Nullable | วันเวลาที่นัดหมายลองประมวลผลครั้งถัดไป |
| `last_error_code`| `TEXT` | Nullable | รหัสข้อผิดพลาดล่าสุด (Timeout, RateLimit, SchemaViolation) |
| `created_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่สร้างงาน |
| `updated_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่ปรับปรุงสถานะล่าสุด |

#### 11. ตาราง `evaluation.feedback` — ผลการประเมินและคะแนนตามรูบริก
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำผลการประเมิน |
| `job_id` | `UUID` | FK, Unique | งานประเมินที่ผลิตผลลัพธ์ เชื่อมสู่ `evaluation.jobs(id)` |
| `answer_id` | `UUID` | FK, Unique | คำตอบที่ได้รับการประเมิน เชื่อมสู่ `interview.answers(id)` |
| `rubric_version_id`| `UUID` | FK, Not Null | เกณฑ์รูบริกที่ใช้คำนวณ เชื่อมสู่ `content.rubric_versions(id)` |
| `ai_config_version_id`| `UUID`| FK, Not Null | ค่าคอนฟิก AI ที่ใช้วิเคราะห์ เชื่อมสู่ `content.ai_config_versions(id)` |
| `score` | `NUMERIC(5,2)` | Nullable | คะแนนรวมสุทธิ (0.00 ถึง 100.00 บังคับมีค่าเมื่อ status='completed') |
| `dimension_scores`| `JSONB` | Not Null | คะแนนแจกแจง 4 มิติรูบริกในรูปแบบ JSON Object |
| `evidence` | `JSONB` | Not Null | ข้อความหลักฐานอ้างอิงและประโยคคำพูดที่นำมาคิดคะแนน |
| `comments` | `TEXT` | Nullable | ข้อเสนอแนะเชิงพฤติกรรมและจุดที่ควรปรับปรุง |
| `status` | `TEXT` | Not Null | สถานะผลประเมิน: `'completed'`, `'needs_review'` |
| `created_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่บันทึกผลสำเร็จ |

#### 12. ตาราง `evaluation.appeals` — คำร้องอุทธรณ์ผลการประเมิน
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำคำร้องอุทธรณ์ |
| `feedback_id` | `UUID` | FK, Not Null | ผลการประเมินที่มีข้อโต้แย้ง เชื่อมสู่ `evaluation.feedback(id)` |
| `user_id` | `UUID` | FK, Not Null | ผู้ยื่นคำร้อง เชื่อมสู่ `identity.users(id)` |
| `reason` | `TEXT` | Not Null | เหตุผลประกอบการยื่นอุทธรณ์และจุดที่ผู้ใช้มองว่าคลาดเคลื่อน |
| `status` | `TEXT` | Not Null | สถานะ: `'submitted'`, `'in_review'`, `'resolved'`, `'rejected'` |
| `created_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่ยื่นคำร้อง |
| `resolved_at` | `TIMESTAMPTZ` | Nullable | วันเวลาที่ผู้ดูแลระบบตัดสินข้ออุทธรณ์เสร็จสิ้น |

#### 13. ตาราง `privacy.consent_events` — บันทึกประวัติความยินยอม PDPA
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำเหตุการณ์ความยินยอม |
| `user_id` | `UUID` | FK, Not Null | เจ้าของข้อมูล เชื่อมสู่ `identity.users(id)` |
| `purpose_key` | `TEXT` | Not Null | วัตถุประสงค์: `'research_analysis'`, `'research_contact'`, `'voice_retention'`, `'marketing'` |
| `action` | `TEXT` | Not Null | การดำเนินการ: `'grant'` (ให้ความยินยอม), `'withdraw'` (เพิกถอน) |
| `notice_version`| `TEXT` | Not Null | หมายเลขเวอร์ชันของคำประกาศความเป็นส่วนตัวที่ผู้ใช้กดยอมรับ |
| `legal_basis` | `TEXT` | Not Null | ฐานทางกฎหมาย (Consent, Contract, Legitimate Interests) |
| `occurred_at` | `TIMESTAMPTZ` | Not Null | วันเวลาจริงที่เกิดเหตุการณ์ บันทึกแบบ Append-only ไม่สามารถแก้ไขได้ |

#### 14. ตาราง `privacy.data_rights_requests` — คำขอใช้สิทธิตามกฎหมาย PDPA (DSR)
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำคำขอใช้สิทธิ์ |
| `user_id` | `UUID` | FK, Not Null | ผู้ยื่นคำขอ เชื่อมสู่ `identity.users(id)` |
| `request_type` | `TEXT` | Not Null | ประเภทสิทธิ์: `'access'`, `'export'`, `'delete'` |
| `status` | `TEXT` | Not Null | สถานะคำขอ: `'submitted'`, `'verifying'`, `'processing'`, `'completed'`, `'rejected'` |
| `requested_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่ยื่นคำขอ (จุดเริ่มต้นนับ SLA 30 วัน) |
| `completed_at` | `TIMESTAMPTZ` | Nullable | วันเวลาที่ดำเนินการเสร็จสมบูรณ์ |

#### 15. ตาราง `platform.idempotency_keys` — กุญแจป้องกันการทำซ้ำ
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `scope` | `TEXT` | PK Component | ขอบเขตการทำงาน เช่น `'interview_answer_submit'` |
| `actor_id` | `UUID` | PK Component | ผู้ส่งคำขอ เชื่อมสู่ `identity.users(id)` |
| `key` | `TEXT` | PK Component | ค่า Idempotency Key สุ่มจากเครื่องผู้ใช้ (UUID v4) |
| `request_hash` | `TEXT` | Not Null | ค่าแฮชของ Payload ป้องกันการส่งคำขอต่างข้อมูลภายใต้คีย์เดียวกัน |
| `resource_type`| `TEXT` | Nullable | ชนิดทรัพยากรที่สร้างขึ้น |
| `resource_id` | `UUID` | Nullable | รหัสทรัพยากรที่สร้างขึ้นแล้ว |
| `created_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่บันทึกคีย์ |
| `expires_at` | `TIMESTAMPTZ` | Not Null | วันเวลาหมดอายุของคีย์ (ปกติ 24 ชั่วโมง) |

#### 16. ตาราง `platform.outbox_events` — คลังเหตุการณ์ขาออก (Transactional Outbox)
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสเฉพาะของเหตุการณ์ |
| `aggregate_type`| `TEXT` | Not Null | ชื่อกลุ่ม Aggregate เช่น `'interview_session'`, `'evaluation'` |
| `aggregate_id` | `UUID` | Not Null | รหัสประจำ Aggregate ต้นทาง |
| `event_type` | `TEXT` | Not Null | ประเภทเหตุการณ์ เช่น `'AnswerSubmitted'`, `'EvaluationCompleted'` |
| `event_version`| `INT` | Not Null | เวอร์ชันโครงสร้างเหตุการณ์ (Default: 1) |
| `payload` | `JSONB` | Not Null | ข้อมูลเหตุการณ์ฉบับเต็มในรูปแบบ JSON |
| `created_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่สร้างเหตุการณ์พร้อม Transaction หลัก |
| `published_at` | `TIMESTAMPTZ` | Nullable | วันเวลาที่ส่งเข้าสู่คิว Redis / Message Broker สำเร็จ |
| `attempts` | `INT` | Not Null | จำนวนครั้งที่พยายามส่ง (Default: 0) |

---

### 5.4 พจนานุกรมข้อมูลส่วนขยายรอบ R3 (R3 Extended Data Dictionary)

#### 1. ตาราง `billing.packages` — แคตตาล็อกแพ็กเกจสมาชิก
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำแพ็กเกจ |
| `tier` | `TEXT` | Not Null | ระดับสมาชิก: `'free'`, `'basic'`, `'pro'`, `'enterprise'` |
| `version` | `INT` | Not Null | เวอร์ชันราคา (Unique คู่กับ `tier`) รองรับ Grandfathering |
| `price_minor` | `BIGINT` | Not Null | ราคาหน่วยย่อย (สตางค์ เช่น 29900 = 299.00 บาท) |
| `currency` | `CHAR(3)` | Not Null | สกุลเงินตามมาตรฐาน ISO 4217 (เช่น `'THB'`) |
| `duration_days`| `INT` | Not Null | จำนวนวันที่มีผลใช้งาน (30 วัน, 365 วัน) |
| `state` | `TEXT` | Not Null | สถานะ: `'draft'`, `'published'`, `'archived'` |

#### 2. ตาราง `billing.package_entitlements` — ขีดจำกัดสิทธิประโยชน์ของแพ็กเกจ
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `package_id` | `UUID` | PK, FK | รหัสแพ็กเกจ เชื่อมสู่ `billing.packages(id)` |
| `feature_key` | `TEXT` | PK | รหัสฟีเจอร์: `'interview_quota_text'`, `'interview_quota_voice'`, `'export_pdf'` |
| `quota_limit` | `BIGINT` | Nullable | ขีดจำกัดโควตา (Null หมายถึงไม่จำกัด) |
| `unit` | `TEXT` | Not Null | หน่วยนับ (เช่น `'session'`, `'count'`) |

#### 3. ตาราง `billing.subscriptions` — การสมัครและสัญญาใช้งานของสมาชิก
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำรายการสมาชิก |
| `user_id` | `UUID` | Not Null | รหัสผู้ใช้เจ้าของสัญญา (จัดเก็บเป็นค่า UUID โดยไม่มี FK ข้าม DB) |
| `package_id` | `UUID` | FK, Not Null | แพ็กเกจที่สมัคร เชื่อมสู่ `billing.packages(id)` |
| `status` | `TEXT` | Not Null | สถานะสมาชิก: `'pending'`, `'active'`, `'cancelled'`, `'expired'` |
| `starts_at` | `TIMESTAMPTZ` | Not Null | วันเวลาเริ่มต้นสิทธิประโยชน์ |
| `ends_at` | `TIMESTAMPTZ` | Not Null | วันเวลาสิ้นสุดสิทธิประโยชน์ (Check: ends_at > starts_at) |
| `auto_renew` | `BOOLEAN` | Not Null | เปิดใช้งานการต่ออายุอัตโนมัติหรือไม่ (Default: false) |

#### 4. ตาราง `billing.usage_ledger` — บัญชีแยกประเภทการใช้โควตา
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำรายการบัญชีเดินโควตา |
| `user_id` | `UUID` | Not Null | รหัสผู้ใช้งาน |
| `feature_key` | `TEXT` | Not Null | ฟีเจอร์ที่ใช้โควตา |
| `amount` | `INT` | Not Null | จำนวนที่ตัดยอด (ปกติคือ 1, Check: amount > 0) |
| `period_key` | `TEXT` | Not Null | รอบบิลการใช้งาน เช่น `'2026-11'` |
| `request_key` | `TEXT` | Unique, Not Null | รหัสอ้างอิงคำขอตัดโควตา ป้องกันการหักโควตาซ้ำซ้อน |
| `created_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่ตัดยอด |

#### 5. ตาราง `billing.transactions` — ธุรกรรมการชำระเงิน
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำธุรกรรม |
| `subscription_id`| `UUID` | FK, Not Null | รายการสมาชิกที่ผูกพัน เชื่อมสู่ `billing.subscriptions(id)` |
| `gateway_ref` | `TEXT` | Unique, Nullable| รหัสอ้างอิงธุรกรรมจากเกตเวย์ชำระเงินภายนอก |
| `amount_minor` | `BIGINT` | Not Null | ยอดเงินที่ทำรายการในหน่วยสตางค์ |
| `currency` | `CHAR(3)` | Not Null | สกุลเงิน (เช่น `'THB'`) |
| `status` | `TEXT` | Not Null | สถานะธุรกรรม: `'initiated'`, `'pending'`, `'confirmed'`, `'failed'`, `'refunded'` |
| `paid_at` | `TIMESTAMPTZ` | Nullable | วันเวลาที่ชำระเงินสำเร็จสมบูรณ์ |

#### 6. ตาราง `billing.refund_requests` — คำขอและประวัติการคืนเงิน
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำคำขอคืนเงิน |
| `transaction_id`| `UUID` | FK, Not Null | ธุรกรรมเดิมที่ต้องการคืนเงิน เชื่อมสู่ `billing.transactions(id)` |
| `user_id` | `UUID` | Not Null | ผู้ยื่นคำขอคืนเงิน |
| `policy_version`| `TEXT` | Nullable | เวอร์ชันนโยบายการคืนเงินที่ใช้บังคับขณะทำรายการ |
| `status` | `TEXT` | Not Null | สถานะ: `'requested'`, `'approved'`, `'rejected'`, `'processing'`, `'refunded'`, `'failed'` |
| `requested_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่ยื่นคำขอ |
| `decided_by` | `UUID` | Nullable | รหัสผู้ดูแลการเงิน (Finance Admin) ที่พิจารณาอนุมัติ/ปฏิเสธ |

#### 7. ตาราง `research.datasets` — ทะเบียนชุดข้อมูลวิจัยที่ได้รับอนุมัติ
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำชุดข้อมูลวิจัย |
| `purpose_key` | `TEXT` | Not Null | วัตถุประสงค์การวิจัยที่ได้รับการอนุญาต เช่น `'academic_nlp_eval'` |
| `approved_by` | `UUID` | Not Null | รหัสเจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (DPO) ผู้อนุมัติชุดข้อมูล |
| `schema_version`| `TEXT` | Not Null | เวอร์ชันโครงสร้างข้อมูลวิจัย |
| `state` | `TEXT` | Not Null | สถานะ: `'draft'`, `'approved'`, `'released'`, `'revoked'` |
| `created_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่สร้างชุดข้อมูล |

#### 8. ตาราง `research.aggregate_rows` — ข้อมูลแถวผลลัพธ์การวิเคราะห์รวมกลุ่ม
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสเฉพาะของแถวข้อมูลวิจัย |
| `dataset_id` | `UUID` | FK, Not Null | ชุดข้อมูลที่สังกัด เชื่อมสู่ `research.datasets(id)` |
| `dimensions` | `JSONB` | Not Null | มิติการจัดกลุ่ม (เช่น หมวดหมู่วิชาชีพ, ระดับความยาก, ช่วงประสบการณ์) |
| `measures` | `JSONB` | Not Null | ค่าสถิติวัดผลรวม (เช่น คะแนนเฉลี่ย, มัธยฐาน, ส่วนเบี่ยงเบนมาตรฐาน) |
| `distinct_users`| `INT` | Not Null | จำนวนผู้ใช้ที่ไม่ซ้ำกันในกลุ่ม (บังคับ Constraint: `distinct_users >= 10`) |
| `suppressed` | `BOOLEAN` | Not Null | สถานะการตัดข้อมูลทิ้งกรณีกลุ่มตัวอย่างไม่ถึงเกณฑ์ความปลอดภัย (Default: false) |

#### 9. ตาราง `research.access_log` — บันทึกประวัติการเข้าถึงข้อมูลของนักวิจัย
| ชื่อคอลัมน์ | ชนิดข้อมูล | คุณสมบัติ | คำอธิบายและเงื่อนไขทางธุรกิจ |
|---|---|:---:|---|
| `id` | `UUID` | PK, Not Null | รหัสประจำรายการเข้าถึง |
| `researcher_id` | `UUID` | Not Null | รหัสประจำตัวของผู้วิจัยที่ส่งคำขอสืบค้น |
| `dataset_id` | `UUID` | FK, Nullable | รหัสชุดข้อมูลที่เข้าถึง เชื่อมสู่ `research.datasets(id)` |
| `action` | `TEXT` | Not Null | การกระทำ: `'query'`, `'export_csv'`, `'export_json'` |
| `decision` | `TEXT` | Not Null | ผลการตัดสินใจของเกตเวย์: `'allow'`, `'deny'` |
| `query_hash` | `TEXT` | Nullable | ค่าแฮชของคำสั่งสืบค้น (SQL / Parameters Hash) |
| `records_returned`| `INT` | Not Null | จำนวนแถวข้อมูลที่ส่งมอบให้แก่นักวิจัย |
| `accessed_at` | `TIMESTAMPTZ` | Not Null | วันเวลาที่เข้าถึงข้อมูล |


---

# 6. สภาพแวดล้อมทางเทคโนโลยีและข้อกำหนดไม่ใช่เชิงหน้าที่ (Technology Stack & 24 NFRs)

### 7.1 สภาพแวดล้อมทางเทคโนโลยีและเทคโนโลยีสแตก (Technology Stack & Environment)

| องค์ประกอบสถาปัตยกรรม | เทคโนโลยีที่เลือกใช้ | เวอร์ชัน / รายละเอียด | เหตุผลความเหมาะสมเชิงวิศวกรรมซอฟต์แวร์ |
|---|---|---|---|
| **เว็บแอปพลิเคชัน (Frontend Web)** | Next.js, React, TypeScript | Next.js 14+ (App Router), TypeScript 5.x | รองรับการเรนเดอร์แบบผสมผสาน (SSR/SSG), ประสิทธิภาพ SEO ดีเยี่ยม, ระบบ Type-Safe ตลอดวงจร |
| **ส่วนติดต่อผู้ใช้ (UI Components)** | Tailwind CSS, shadcn/ui, Radix UI | Tailwind v3.4+, Radix Primitives | เข้าถึงได้ง่ายตามมาตรฐาน WCAG 2.2 AA, โค้ดคอมโพเนนต์ยืดหยุ่นสูง ปราศจาก Dependency ที่ซับซ้อน |
| **แอปพลิเคชันมือถือ (Mobile)** | React Native, Expo | Expo SDK 51+, React Native 0.74+ | พัฒนาแอปพลิเคชันข้ามระบบ (iOS 16+ และ Android 13+) จาก Codebase เดียว สามารถแชร์ DTOs ร่วมกับ Web |
| **บริการหลังบ้านหลัก (Core Backend)** | NestJS, TypeScript, Node.js | NestJS 10+, Node.js 20 LTS | สถาปัตยกรรม Modular Monolith แยก Bounded Context ชัดเจน, รองรับ Dependency Injection และ DTO Validation |
| **บริการปัญญาประดิษฐ์ (AI Service)** | FastAPI, Python, Pydantic | Python 3.11+, FastAPI 0.110+, Pydantic v2 | ประสิทธิภาพสูงแบบ Asynchronous, ตรวจสอบโครงสร้างข้อมูลผลการประเมินรูบริกของ AI ด้วย Pydantic อย่างเข้มงวด |
| **ฐานข้อมูลหลัก (Core Database)** | PostgreSQL, Prisma ORM | PostgreSQL 16+, Prisma 5.x | รองรับ JSONB, Row-Level Security, Strict Foreign Keys, Transactions แบบ ACID สำหรับการหักโควตา |
| **ระบบแคชและคิวงาน (Cache & Queue)**| Redis, BullMQ | Redis 7.x, BullMQ 5.x | จัดการคิวงานประเมินผล AI แบบอะซิงโครนัส, ป้องกัน Race Condition, รองรับ Real-time SSE / WebSockets |
| **พื้นที่จัดเก็บอ็อบเจกต์ (Object Storage)**| MinIO / Amazon S3 | S3 API Compatible | จัดเก็บไฟล์เสียงสัมภาษณ์และรายงาน PDF พร้อมการเข้ารหัสแบบ Server-Side Encryption (AES-256) |
| **ระบบสังเกตการณ์ (Observability)** | OpenTelemetry, Prometheus, Grafana| OpenTelemetry SDK v1.x | ติดตามร่องรอยการทำงานข้ามบริการ (Distributed Tracing), บันทึกสถิติ P95 และคัดกรอง PII Masking ใน Log |
| **การทดสอบระบบ (Automated Testing)** | Vitest, Playwright, Jest, Pytest | ล่าสุด | รองรับ Unit Test, Component Test, E2E Integration Test ข้ามแพลตฟอร์มอย่างครอบคลุม |



### 7.2 ข้อกำหนดที่ไม่ใช่เชิงฟังก์ชัน 24 ข้อ (NFR01–NFR24 — แก้ไขข้อขัดแย้ง C-03 & C-09 ให้ตรงกับ Excel v1.3 100%)

> [!NOTE]
> **การแก้ไขความคลาดเคลื่อนภายในเอกสาร (C-09 Resolved):** ใน SRS v1.2 หมวด 7.2 มีลำดับรหัส NFR06, NFR10–NFR12, NFR15–NFR21 ไม่ตรงกับแผ่นงาน `NFR - ข้อกำหนดไม่ใช่เชิงหน้าที่` ใน Excel v1.2; ในเอกสาร v1.3 นี้ได้ปรับรหัส NFR01–NFR24 ให้ตรงกับ Excel Baseline 100%

#### กลุ่มที่ 1: Security & Privacy
- **NFR01 (Security):** `[MODIFIED]` เข้ารหัสข้อมูล TLS 1.3 (In Transit) และ AES-256 / Argon2id (At Rest); ใน R1 ใช้ **HTTP-only, Secure, SameSite Cookie** บน Responsive Web; ส่วนการจัดเก็บบน Mobile Secure Hardware (iOS Keychain / Android Keystore) เลื่อนเป็น **Bonus (`FR15-M`)**
- **NFR09 (Data Retention):** `[MODIFIED]` กำหนดระยะเวลาเก็บรักษาและทำลายข้อมูล: ไฟล์เสียง R2 ใน MinIO/S3 ลบภายใน 24 ชม. เมื่อไม่ยินยอม หรือไม่เกิน 90 วันเมื่อยินยอม; การล้างแคชมือถือมีผลใน R2/Bonus
- **NFR17 (Research Privacy):** `[KEEP | R3]` สกัดชุดข้อมูลวิจัยเฉพาะบน Web ด้วย Differential Privacy และบังคับ Minimum Cell Size Suppression (`distinct_users >= 10`)
- **NFR18 (Voice Isolation):** `[KEEP | R2]` Private Object Storage (MinIO/S3) บล็อกการดาวน์โหลดไฟล์เสียงดิบสำหรับผู้วิจัยและเข้าถึงผ่าน Signed URL TTL ≤ 15 นาที
- **NFR19 (Authorization):** `[KEEP | R1]` บังคับใช้ RBAC 5 บทบาทความปลอดภัย และป้องกัน IDOR ที่ฝั่ง NestJS Backend API 100% ไม่เชื่อถือ Client
- **NFR20 (LLM Safety):** `[KEEP | R1]` สกัดกั้นและตรวจสอบ Prompt Injection ที่ฝั่งเซิร์ฟเวอร์ก่อนส่งต่อไปยังโมเดล LLM

#### กลุ่มที่ 2: AI Quality & Evaluation
- **NFR02 (AI Accuracy):** `[KEEP | R1]` เกณฑ์ความแม่นยำ AI เทียบกับผู้เชี่ยวชาญมนุษย์: **AI-Human Correlation ≥ 0.70** (คงเกณฑ์เดิมจาก v1.2; MAE ≤ 15 บนสเกล 0–100 และตัวชี้วัดใหม่อื่นเป็น `Proposed / Pending Approval`), Zero Hallucinated Citations
- **NFR21 (Model Governance):** `[KEEP | R1]` ตรึงเวอร์ชันของ Rubric, Prompt และ Model Identifier บนเซิร์ฟเวอร์แบบ Immutable (`content.rubric_versions`, `content.ai_config_versions`) เพื่อการตรวจสอบย้อนหลัง

#### กลุ่มที่ 3: Performance & Availability
- **NFR04 (Performance):** `[MODIFIED | R1]` Non-AI REST API `P95 ≤ 2.0s` บน Web; AI Evaluation `P95 ≤ 15.0s` (แก้ข้อขัดแย้ง C-08 กับ `09_Testing_QA/README.md`); Mobile Network `P95 ≤ 2.5s` เลื่อนเป็น Bonus
- **NFR05 (Availability):** `[KEEP | R1]` ความพร้อมใช้งานของ Core Unified API Gateway และฐานข้อมูลหลัก `≥ 99.5%`
- **NFR13 (Payment Processing):** `[MODIFIED | R3]` การเปลี่ยนเส้นทางไปยัง Payment Gateway `P95 ≤ 5.0s` บน Web R3 (Mobile checkout เลื่อนเป็น Bonus)
- **NFR14 (Payment Availability):** `[KEEP | R3]` ความพร้อมใช้งานและระบบ Failover ของ Payment Gateway บริหารจัดการจากศูนย์กลาง
- **NFR22 (Scalability):** `[MODIFIED | R1]` ผ่าน Concurrency Load Test อย่างน้อย **100 Concurrent Users/Sessions** บน Responsive Web (Error Rate < 1.0%)
- **NFR23 (Recovery):** `[KEEP | R1]` Disaster Recovery: `RPO ≤ 24 ชม.` และ `RTO ≤ 8 ชม.`
- **NFR24 (Monitoring):** `[MODIFIED | R1]` ส่งผ่าน `x-correlation-id` จาก Web Client เข้าสู่ NestJS → BullMQ → Worker → FastAPI พร้อม PII Masking 100%

#### กลุ่มที่ 4: Usability & Accessibility
- **NFR03 (Usability):** `[MODIFIED | R1]` คะแนนความพึงพอใจ **SUS ≥ 70** บน Responsive Web (Desktop/Tablet/Mobile Browser)
- **NFR07 (Localization):** `[MODIFIED | R1/R2]` รองรับภาษาไทยและภาษาอังกฤษพื้นฐานบน Responsive Web ใน R1 และขยาย Advanced English ใน R2
- **NFR08 (Accessibility & Cross-Platform Consistency):** `[MODIFIED | R1]` ผ่านมาตรฐาน **WCAG 2.2 AA** บน Responsive Web ใน R1; ส่วน iOS VoiceOver / Android TalkBack และ Cross-Platform Mobile Sync เลื่อนเป็น Bonus

#### กลุ่มที่ 5: Business, Cost & Transaction Integrity
- **NFR06 (Unit Economics & AI Cost Management):** `[MODIFIED | R1]` ขยายความจาก Unit Economics เดิมให้ครอบคลุม **R1 AI Cost Management (`FR38`)**: Token Usage Tracking, Cost per Request, Cost per Session, Model/Provider Tracking, Usage Limits/Quota, Retry Cost Monitoring และ Admin Cost View
- **NFR10 (Payment Security):** `[MODIFIED | R3]` ประมวลผลผ่าน Hosted Gateway บน Web R3 ไม่จัดเก็บ PAN/CVV บน Client; In-App Purchase เลื่อนเป็น Bonus
- **NFR11 (Transaction Security):** `[KEEP | R3]` ตรวจสอบ HMAC Signature Webhook และป้องกัน Replay Attack บนเซิร์ฟเวอร์
- **NFR12 (Idempotency):** `[MODIFIED | R1/R3]` บังคับใช้ `Idempotency-Key` (UUIDv4) สำหรับการส่งคำตอบข้อความใน R1 (`FR05`) และธุรกรรม R3
- **NFR15 (Auditability):** `[KEEP | R1/R3]` หน้าจอ Audit Trail Viewer สงวนไว้เฉพาะบน Web Application เท่านั้น
- **NFR16 (Tax Compliance):** `[MODIFIED | R3]` ออกใบเสร็จภาษีอิเล็กทรอนิกส์ที่หลังบ้าน R3; กฎ App Store บังคับเฉพาะเมื่อเปิด Bonus Mobile


---

# 7. บันทึกการตัดสินใจและการบริหารความเสี่ยง (Decisions & Risk Mitigation)

### 9.1 ทะเบียนการตัดสินใจด้านสถาปัตยกรรมและแอปพลิเคชันมือถือ (Decision Register: D-M01 ถึง D-M11)

*(หมายเหตุ: การกำหนดผู้ถือครองตำแหน่งทางวิศวกรรม อ้างอิงตาม [หมวดที่ 1.8 โครงสร้างทีมพัฒนา บทบาทหน้าที่ ความรับผิดชอบ และผู้รับผิดชอบระบบย่อย](#18-โครงสร้างทีมพัฒนา-บทบาทหน้าที่-ความรับผิดชอบ-และผู้รับผิดชอบระบบย่อย))*:

| รหัสการตัดสินใจ | หมวดหมู่ | ประเด็นการตัดสินใจเชิงสถาปัตยกรรม | ทางเลือกและข้อสรุปที่ได้รับอนุมัติ (Approved Option) | ผู้รับผิดชอบหลัก (Approved Role) | สถานะ |
|:---:|---|---|---|---|:---:|
| **D-M01** | กำหนดการส่งมอบ | รอบการเปิดตัว Native Mobile Application | **ทางเลือก A:** เปิดตัวแอปพลิเคชันมือถือเนทีฟในรอบ **R2** ควบคู่กับการสัมภาษณ์ด้วยเสียงพูด (รอบ R1 มุ่งเน้นพัฒนา Web Baseline และ Mobile-Ready REST API) | Tech Lead / UX/UI Lead & Frontend Lead / BA & QA | ยืนยันแล้ว |
| **D-M02** | สแตกเทคโนโลยี | เฟรมเวิร์กการพัฒนาแอปพลิเคชันมือถือ | **ทางเลือก A:** เลือกใช้ **React Native ร่วมกับ Expo** เพื่อให้สามารถแชร์สัญญาสื่อสาร (DTOs), Zod Schemas และ Design Tokens ร่วมกับ Web ใน Monorepo เดียวกัน | Tech Lead / UX/UI Lead & Frontend Lead | ยืนยันแล้ว |
| **D-M03** | ความเข้ากันได้ OS | เวอร์ชันระบบปฏิบัติการขั้นต่ำที่รองรับ | **ทางเลือก A:** รองรับ **iOS 16.0+** และ **Android 13.0+ (API 33)** เพื่อการันตีการใช้ฟีเจอร์ความปลอดภัยระดับฮาร์ดแวร์ (Keychain/Keystore) | BA & QA / UX/UI Lead & Frontend Lead | ยืนยันแล้ว |
| **D-M04** | ระบบการเงิน | สถาปัตยกรรมการชำระเงินและค่าธรรมเนียม Store | **ทางเลือก A:** แสดงรายการแพ็กเกจบนแอป และส่งต่อผู้ใช้ไปชำระเงินผ่าน **Web Checkout** ในระยะแรก เพื่อลดภาระค่าธรรมเนียม In-App Purchase 15–30% | Tech Lead / Fullstack Developer (Backend Primary) / BA & QA | ยืนยันแล้ว |
| **D-M05** | การมีส่วนร่วม | สถาปัตยกรรมการแจ้งเตือนแบบพุช | **ทางเลือก A:** ติดตั้งระบบ Push Notifications ผ่านบริการมาตรฐาน **APNs (Apple) และ FCM (Google)** ในรอบ R2 สำหรับแจ้งเตือนการฝึกซ้อมและผล AI | Fullstack Developer (จิรเมธ: Backend Primary) / UX/UI Lead & Frontend Lead / Tech Lead | ยืนยันแล้ว |
| **D-M06** | ความปลอดภัย | การยืนยันตัวตนด้วยไบโอเมตริกซ์บนอุปกรณ์ | **ทางเลือก A:** รองรับการปลดล็อกด้วย Face ID / Touch ID / BiometricPrompt เพื่อเข้าถึง Refresh Token ใน Secure Storage ในรอบ R2 | Fullstack Developer (กิติกร: Backend Primary) / UX/UI Lead & Frontend Lead / Tech Lead | ยืนยันแล้ว |
| **D-M07** | การนำทาง | การรองรับ Universal Links และ Deep Linking | **ทางเลือก A:** กำหนดค่า Universal Links (iOS) และ App Links (Android) สำหรับการยืนยันอีเมลและการนำทางตรงเข้าสู่ห้องสัมภาษณ์ | UX/UI Lead & Frontend Lead / Fullstack Developer (Backend Primary) / Tech Lead | ยืนยันแล้ว |
| **D-M08** | ขอบเขตออฟไลน์ | ขอบเขตการทำงานออฟไลน์และการรันโมเดล AI | **ทางเลือก A:** **Online-Required** สำหรับการประเมินผล AI; ไคลเอนต์ทำหน้าที่แคชฉบับร่างคำตอบในเครื่องเพื่อป้องกันสัญญาณขาดหาย แต่ไม่รันโมเดล AI บนอุปกรณ์ | Tech Lead (Architecture & AI Service Owner) | ยืนยันแล้ว |
| **D-M09** | แผนงานผลิตภัณฑ์ | ความเท่าเทียมกันของฟังก์ชัน Web vs Mobile | **ทางเลือก A:** ผู้ใช้งานทั่วไป (Registered User) ได้รับฟังก์ชันการฝึกสัมภาษณ์เท่าเทียมกัน 100%; ส่วนฟังก์ชัน Admin/Research สงวนไว้เฉพาะบน Web | BA & QA / UX/UI Lead & Frontend Lead | ยืนยันแล้ว |
| **D-M10** | กฎระเบียบสโตร์ | การปฏิบัติตามแนวทางของ App Store / Google Play | **ทางเลือก A:** ติดตั้งปุ่มขอลบข้อมูลบัญชีภายในแอป (FR35), หน้าต่างขอสิทธิ์ไมโครโฟน และจัดทำ Privacy Nutrition Labels ครบถ้วนตามกฎ | Fullstack Developer (กิติกร: Backend Primary) / Tech Lead / BA & QA | ยืนยันแล้ว |
| **D-M11** | ระบบเสียง | โพรโทคอลการรับส่งไฟล์เสียงสัมภาษณ์ในรอบ R2 | **ทางเลือก A:** อัปโหลดไฟล์เสียงแบบแบ่งชิ้น (Chunked HTTPS Upload) ผ่าน Pre-signed URL ตรงไปยัง MinIO/S3 เพื่อลดภาระของ API Gateway | Tech Lead (AI Service Owner) / Fullstack Developer (จิรเมธ: Backend Primary) | ยืนยันแล้ว |


*(หมายเหตุ: `D-M01` เสนอปรับจาก R2 เป็น **Bonus / Optional Extension** ใน `OD-02` เพื่อไม่ให้ Native Mobile บล็อก Main Roadmap)*

### 9.3 เมทริกซ์การประเมินและการบรรเทาความเสี่ยง (Risk Assessment & Mitigation Matrix: R-01 ถึง R-08)

| รหัสความเสี่ยง | เหตุการณ์ความเสี่ยง (Risk Event) | ระดับผลกระทบ | โอกาสเกิด | ระดับความเสี่ยง | แผนและมาตรการบรรเทาความเสี่ยงเชิงสถาปัตยกรรม (Mitigation Strategy) |
|:---:|---|:---:|:---:|:---:|---|
| **R-01** | โมเดล AI สร้างคำตอบหลอน (Hallucination) หรือคะแนนผิดเพี้ยน | สูง | ปานกลาง | **ปานกลาง** | ติดตั้ง Pydantic Validator ตรวจสอบ JSON Schema อย่างเข้มงวด, บังคับ Evidence Citation, ตรึงเวอร์ชันรูบริก (Immutable Rubric) และส่งต่อให้มนุษย์ตรวจสอบ (Human Review) หากไม่ผ่านเกณฑ์ |
| **R-02** | ข้อมูลส่วนบุคคล (PII) รั่วไหลสู่สาธารณะ ละเมิด พ.ร.บ. PDPA | วิกฤต | ต่ำ | **สูง** | เข้ารหัสข้อมูลด้วย TLS 1.3 / AES-256, จัดเก็บโทเค็นใน HTTP-Only Cookie และ Secure Keystore, แยก PII ออกจากข้อมูลฝึกสัมภาษณ์ และติดตั้งระบบทำลายไฟล์เสียงอัตโนมัติ 24 ชม. |
| **R-03** | สัญญาณมือถือขาดหายขณะส่งคำตอบ (Network Flakiness) | ปานกลาง | สูง | **ปานกลาง** | ติดตั้งระบบ Autosave บันทึกฉบับร่างลงใน Local SQLite ของเครื่องทุก 5 วินาที และแนบ Idempotency Key ทุกครั้งที่ส่งคำตอบ เพื่อให้สามารถกดส่งซ้ำได้โดยข้อมูลไม่ซ้ำซ้อน |
| **R-04** | เกตเวย์ชำระเงินภายนอกขัดข้อง ธุรกรรมทางการเงินค้างคา | สูง | ต่ำ | **ปานกลาง** | ติดตั้งระบบตรวจสอบสถานะ Webhook พร้อมลายเซ็น HMAC, มีระบบ Reconciliation ตรวจสอบยอดเงินย้อนหลัง และมีระบบ Circuit Breaker สลับไปยังช่องทางชำระเงินสำรอง |
| **R-05** | แอปพลิเคชันมือถือถูกปฏิเสธการเผยแพร่บน App Store / Google Play | สูง | ปานกลาง | **ปานกลาง** | ปฏิบัติตาม App Store Review Guidelines อย่างเคร่งครัด: มีปุ่มขอลบข้อมูลบัญชีภายในแอป (FR35), ขอสิทธิ์ไมโครโฟนอย่างโปร่งใส และใช้ Web Checkout ในระยะแรก |
| **R-06** | ปัญหาความปลอดภัยและการดักฟังไฟล์เสียงสัมภาษณ์ | สูง | ต่ำ | **ปานกลาง** | อัปโหลดไฟล์เสียงผ่าน Pre-signed URL ที่มีอายุจำกัดตรงไปยัง S3/MinIO แบบเข้ารหัส Server-Side Encryption และล้างแคชไฟล์เสียงบนเครื่องมือถือทันทีที่อัปโหลดเสร็จ |
| **R-07** | การพยายามระบุตัวตนย้อนกลับในชุดข้อมูลงานวิจัย (Re-identification) | วิกฤต | ต่ำ | **ปานกลาง** | บังคับใช้เกณฑ์ Cell Size Suppression (กลุ่มตัวอย่างต้องมีผู้ใช้ไม่ซ้ำกันอย่างน้อย 10 คน) ร่วมกับกลไก Differential Privacy และแยกฐานข้อมูลวิจัยออกจากระบบหลักโดยเด็ดขาด |
| **R-08** | คิวงานประเมินผล AI ล้นในช่วงที่มีการใช้งานหนาแน่น (Queue Saturation) | ปานกลาง | ปานกลาง | **ปานกลาง** | ใช้สถาปัตยกรรมคิวงานอะซิงโครนัส Redis / BullMQ ร่วมกับ Auto-scaling Worker Pods, จัดลำดับความสำคัญของงาน (Priority Queues) และมีโมเดล AI สำรอง |


- **ความเสี่ยงเพิ่มเติมใน v1.3 (`R-09`–`R-10`):**
  - **`R-09` (ขาดหลักฐานความต้องการเฉพาะ Software Intern จาก Survey เดิม):** บรรเทาด้วยการทำ Focused User Research และ Expert Validation ในระยะ **P0** ก่อน Lock คลังคำถาม R1
  - **`R-10` (AI Cost Overrun ใน R1 Pilot):** บรรเทาด้วย **`FR38` / `NFR06`** (Token/Cost Tracking, Daily Quota, Retry Cost Monitoring และ Budget Alerts)
