# InterviewX — Master Knowledge Pack (v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — Single Source of Truth (v1.3)**  
> **เอกสารต้นฉบับที่คงสภาพเดิม 100%:** [INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2_TeamRevised.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/07_Development_Documentation/INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2_TeamRevised.md)  
> **วัตถุประสงค์:** ใช้เป็น Knowledge Base หลักสำหรับทีมพัฒนาและ AI Assistant (ChatGPT / Claude / Antigravity) โดยแก้ไขข้อขัดแย้งระหว่างเอกสาร **C-01 ถึง C-09** ทั้งหมดแล้ว

---

## 1. ข้อมูลภาพรวมและทิศทางผลิตภัณฑ์ (Product Direction & Scope) `[MODIFIED]`
- **ชื่อโครงการ:** InterviewX — AI-Powered Interview Practice & Technical Communication Development Platform for IT & Software Talent
- **กลุ่มเป้าหมายหลัก (R1):** **Software Developer Internship Candidates ONLY** (Future Expansion R1.x: Entry-level Dev, IT/SW Admission, Other IT Paths)
- **เกณฑ์การประเมิน (Rubric & Guardrails):** 5 มิติ: Relevance, Structure, Logic, Completeness, Technical Correctness (อิง Reference Knowledge) + STAR Guidance; **ห้ามกล่าวอ้างเรื่องบุคลิกภาพ/ความมั่นใจ/ภาษากายจาก Text Interview (`C-07`)**
- **หมวดหมู่ที่ตัดออก (`REMOVED FROM SCOPE`):** งานทั่วไปนอกสาย IT, ทุนการศึกษา, วีซ่า

---

## 2. แผนการปล่อยระบบ (Proposed Release Plan) `[MODIFIED]`

| Release | ชื่อเฟส | ขอบเขตการทำงาน (Scope) | สถานะ |
|---|---|---|---|
| **P0** | Discovery & Validation | Focused Intern Research, Contact Experts, Validate QBank (Planning >= 50: 10/15/10/15) & Rubric, Define Reference Dataset | `ADDED` |
| **R1** | Focused Internship MVP | Responsive Web, Auth/Profile, Intern Setup (`FR37`), Text Interview (`FR05`), 5-Dim Rubric + STAR + Evidence Feedback (`FR08, FR11`), History (`FR14`), Knowledge/Admin/Human Review (`FR34`), Security/PDPA/Audit/Resilience (`FR01, FR17, FR32, FR33, FR35, FR36`), **AI Cost Management (`FR38, NFR06`)** | `Core Services Only` |
| **R1.x** | Career-stage Expansion | Entry-level Software Dev, IT/Software Admission, Difficulty Selection (`FR03`) หลังผ่าน Content & Rubric Validation แยกต่างหาก | `DEFERRED` |
| **R2** | AI & Comm. Enhancement | Voice/STT (`FR05-V, FR05.1`), WPM/Pause/Filler (`FR10`), English for IT (`FR09`), Example Responses (`FR12`), Adv Dashboard (`FR13`), Diversity (`FR07`), Modes (`FR16`) | `DEFERRED` |
| **R3** | Platform & Business | Subscription, Billing, Payment, Refunds (`FR19–FR31`), Researcher Portal & Data Export (`FR18, FR18.1, FR32.1`), Commercial Analytics | `DEFERRED (Isolated DBs)` |
| **Bonus** | Native Mobile App | React Native / Expo (`FR15-M`): Shared API/Auth/Data, Push, Biometric, Deep Linking (ไม่บล็อก Main Roadmap) | `DEFERRED (Optional)` |

---

## 3. หลักฐานการสำรวจเดิม (`n=102`) และข้อจำกัด (Survey Evidence & Limitations) `[KEEP + CLARIFIED]`
- **ข้อเท็จจริงจาก Survey (`n=102`):** นักเรียน/นักศึกษา 66.67%, บัณฑิตจบใหม่ 18.63%; ความกังวล/ประหม่า 68.63%; ไม่มั่นใจในการตอบ 63.73%; ไม่เคยได้รับ Feedback หลังสัมภาษณ์ 62.75%; ใช้ภาษาอังกฤษไม่คล่อง 48.04%; เวลาเตรียมตัว ≤ 1 ชม. 63.73%
- **ข้อจำกัดสำคัญ:** ผลสำรวจเดิมสะท้อนการฝึกสัมภาษณ์ทั่วไป **ไม่ได้พิสูจน์ความต้องการเฉพาะของ Software Developer Internship หรือปัญหา Technical Communication**; ข้อมูลคลาดเคลื่อนภายใน Survey (`C-06`) ถูกบันทึกแยกไว้โดยไม่ปั้นตัวเลขใหม่

---

## 4. บทบาทความปลอดภัยและตารางสิทธิ์ (5 Canonical Security Roles & RBAC) `[MODIFIED C-04 Resolved]`
1. **Guest** (ผู้เยี่ยมชม — ทดลองตามเงื่อนไข `OD-10`)
2. **Registered User** (ผู้ใช้งานทั่วไป — ไม่ใช่การแยก Free/Paid เป็น Security Role)
3. **Researcher** (ผู้วิจัย — R3 Web Only)
4. **Payment / Finance Admin** (ผู้ดูแลการเงิน — R3 Web Only)
5. **System Admin** (ผู้ดูแลระบบ & Expert Reviewer — Web Only)

*(หมายเหตุ: แพ็กเกจ `Free / Basic / Pro` ใน R3 คือ **Subscription Tier** ไม่ใช่ Security Role)*

---

## 5. ตารางข้อกำหนดเชิงหน้าที่และเชิงคุณภาพ (Canonical FR01–FR38 & NFR01–NFR24) `[MODIFIED C-01/C-02/C-03/C-09 Resolved]`
- **R1 Core FRs:** `FR01` (Auth), `FR02` (Profile), `FR04` (QBank), `FR05` (Text Answer + Outbox + Idempotency), `FR08` (Rubric Scoring), `FR11` (Evidence Feedback + STAR), `FR14` (History), `FR15` (Responsive Web), `FR17` (PDPA Consent), `FR32` (Admin Audit), `FR33` (Session Resilience), `FR34` (Knowledge Base, AI Config & Human Review), `FR35` (DSR), `FR36` (AI Failure & Appeal), `FR37` (Setup), **`FR38` (AI Cost Management)**
- **Secondary / Pending Review (Part 2.2):** `FR06` (Pressure Timer), `FR03` (Difficulty Selection), `FR13` (Basic Progress Summary) — ตรวจสอบ Effort & Dependencies ใน `OD-07`–`OD-09`
- **Deferred R2/R3/Bonus:** `FR05-V, FR05.1, FR07, FR09, FR10, FR12, FR16` (R2); `FR18, FR18.1, FR19–FR31, FR32.1` (R3); `FR15-M` (Bonus Mobile)
- **Canonical NFRs (`NFR01–NFR24`):** คงรหัสตาม Excel v1.3 (`NFR02` AI-Human Correlation `≥ 0.70`, `NFR04` Non-AI `P95 ≤ 2.0s` / AI `P95 ≤ 15.0s`, `NFR05` Availability `≥ 99.5%`, `NFR06` Unit Economics + AI Cost Management, `NFR12` Idempotency, `NFR19` RBAC/IDOR 100%, `NFR20` LLM Prompt Injection Safety)

---

## 6. สถาปัตยกรรมระบบ ฐานข้อมูล และ REST API Contracts `[KEEP]`
- **Core Stack:** Next.js (Responsive Web) + NestJS Modular Monolith + BullMQ/Redis + Evaluation Worker + FastAPI (Python Stateless AI Service) + PostgreSQL 16/Prisma (`001_core.sql`) + MinIO/S3 (R2) + Hosted LLM
- **Architecture Invariants (ห้ามละเมิด):**
  1. **Single Ownership ของ Core DB:** NestJS Core เท่านั้นที่เข้าถึง Core PostgreSQL; FastAPI ห้ามเชื่อมต่อ DB โดยตรง
  2. **Transactional Outbox, Idempotency & Session Resilience:** บันทึกคำตอบ + Job + Idempotency Key + Outbox Event ใน Transaction เดียวกัน
  3. **Database Isolation (R3):** `billing` และ `research` (`002_r3_services.sql`) แยก Database & Credentials จาก Core DB
  4. **No Over-Engineering:** ไม่เพิ่ม Microservices, Kubernetes, Vector Database หรือ Fine-tuning ใน R1
- **Core Schemas (`001_core.sql`):** `identity`, `content`, `interview`, `evaluation`, `privacy`, `platform`
- **Public REST API (`public-v1.openapi.yaml`):**
  - Auth: `POST /v1/auth/register`, `/login`, `/refresh`, `/logout`, `GET/PATCH /v1/me`
  - Interviews: `POST/GET /v1/interviews`, `GET/DELETE /v1/interviews/{id}`, `POST /v1/interviews/{id}/answers`, `POST /v1/interviews/{id}/complete`
  - Evaluation: `GET /v1/evaluations/{jobId}`, `POST /v1/feedback/{id}/appeals`
  - Privacy: `GET /v1/privacy/notices`, `GET/POST /v1/privacy/consents`, `GET/POST /v1/privacy/data-requests`
  - Admin: `POST /v1/admin/content/questions`, `POST /v1/admin/content/rubrics/{id}/publish`
- **Internal AI Contract (`internal-evaluation.openapi.yaml`):** `POST /internal/v1/evaluate` (Worker-only mTLS/Service Token; สเกล `0–100`)

---

## 7. โครงสร้างทีมพัฒนา บทบาทหน้าที่ และ Ownership Matrix `[KEEP]`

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

## 8. คำสั่งกำกับการทำงานของ AI (Updated AI Grounding Prompt for ChatGPT / Claude) `[MODIFIED]`

```text
คุณคือ Senior Software Architect & Technical Lead ประจำโครงการ InterviewX
ให้ปฏิบัติตามกฎเกณฑ์ต่อไปนี้อย่างเคร่งครัด:
1. ยึดเอกสาร v1.3 DRAFT (Master Knowledge Pack v1.3 + SRS v1.3 + Excel v1.3) เป็นกรอบอ้างอิงหลัก (สถานะ DRAFT จนกว่าทีมและอาจารย์จะลงนามอนุมัติ)
2. ขอบเขต R1: **Software Developer Internship Candidates ONLY** (Future Expansion R1.x: Entry-level Dev, IT/SW Admission, Other IT Paths)
3. เกณฑ์ประเมิน: 5 มิติ: Relevance, Structure, Logic, Completeness, Technical Correctness (อิง Reference Knowledge) + STAR Guidance; **ห้ามกล่าวอ้างเรื่องบุคลิกภาพ/ความมั่นใจ/ภาษากายจาก Text Interview (`C-07`)**
4. คง AI Cost Management (FR38/NFR06), Security, RBAC (5 Security Roles), PDPA, Outbox, Idempotency และ Retry ไว้ใน R1 Core MVP เสมอ ห้าม Defer Cost Tracking ตาม Billing
5. เคารพกฎสถาปัตยกรรม: NestJS Core เป็น Single Owner ของ Core PostgreSQL; FastAPI AI Service เป็น Stateless ห้ามเชื่อมต่อ DB โดยตรง; ไม่เพิ่ม Microservices, K8s, Vector DB หรือ Fine-tuning
6. ห้ามสร้างข้อมูลสำรวจ รายชื่อผู้เชี่ยวชาญ ผลคะแนน Validation หรือผลอนุมัติขึ้นมาเอง
7. เคารพโครงสร้างทีมพัฒนา 5 คนและ Ownership Matrix ตาม v1.2 Team-Revised
```
