# InterviewX — คู่มือจัดแนวทีม: R1 Core Scope & แผนซ่อนฟีเจอร์ไพ่ลับ (R1 Scope & Hidden Bonus Playbook v1.3 DRAFT)

> **สถานะเอกสาร:** `v1.3 DRAFT — Internal Team Alignment Playbook`  
> **วันที่จัดทำ:** 13 ธันวาคม 2026  
> **กลุ่มเป้าหมาย:** สมาชิกทีมพัฒนา InterviewX ทั้ง 5 คน (ใช้ทำความเข้าใจตรงกันทั้งทีมก่อนลงมือพัฒนา R1)  
> **เอกสารอ้างอิงหลัก:**
> - [InterviewX_Scope_Rebaseline_v1.3_DRAFT.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_Scope_Rebaseline_v1.3_DRAFT.md)
> - [InterviewX_Open_Decisions_v1.3_DRAFT.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_Open_Decisions_v1.3_DRAFT.md)
> - [InterviewX_SRS_Report_v1.3_DRAFT.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_SRS_Report_v1.3_DRAFT.md)
> - [InterviewX_Research_Proposal_Chapter1_v1.4_DRAFT.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_Research_Proposal_Chapter1_v1.4_DRAFT.md)
> - [INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.3_DRAFT.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.3_DRAFT.md)
> - [InterviewX_Architecture_Impact_v1.3_DRAFT.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_Architecture_Impact_v1.3_DRAFT.md)

---

## บทสรุปผู้บริหาร (Executive Summary — กลยุทธ์ Under-promise, Over-deliver)

เอกสารฉบับนี้จัดทำขึ้นเพื่อให้สมาชิกทีมพัฒนาทั้ง 5 คนเห็นภาพตรงกัน 100% ว่า **อะไรคือสิ่งที่ "ต้องส่งมอบให้เสร็จสมบูรณ์ใน R1 Core MVP"**, **อะไรที่ "ลดรูป UI ให้เบาที่สุดใน R1 โดยคง Backend/Data ไว้ครบ"**, และ **อะไรที่ "ซ่อนไว้เป็นไพ่ลับ (Hidden Bonus Waves)" เพื่อเปิดใช้งานพร้อมกันในวัน Demo / สอบจบ / เปิดตัวจริง**

### หลักคิดสำคัญ 3 ประการ
1. **สัญญาให้น้อยและคมที่สุดในเอกสารทางการ (Proposal v1.4 / SRS R1):** ประกาศส่งมอบเฉพาะแกนหลักที่จำเป็นต่อการตอบ **วัตถุประสงค์การวิจัย (`1.2.1–1.2.3`)** และ **คำถามวิจัย (`1.3.1–1.3.3`)** ของกลุ่มเป้าหมาย **Software Developer Internship Candidates เท่านั้น** เพื่อลดความเสี่ยงด้านเวลาและการตรวจรับงาน
2. **ลดรูปส่วนหน้าบ้านและ Workflow ที่หนักเกินความจำเป็นใน R1 (Backend-First / Script-Assisted):** ฟีเจอร์ฝั่ง Admin และ Ops ที่ซับซ้อน (เช่น CRUD CMS, Rollback UI, Appeal Queue UI, Auto DSR Export) ให้เก็บโครงสร้างข้อมูลและกลไกความปลอดภัยไว้หลังบ้านครบถ้วน แต่ยังไม่ต้องสร้างหน้าจอเต็มรูปแบบในรอบแรก
3. **เตรียมข้อมูลและ Feature Flags ไว้ตั้งแต่วันแรก (Dark-Launch Readiness):** ออกแบบฐานข้อมูลและ API ให้รองรับไพ่ลับตั้งแต่ต้น โดยซ่อนการแสดงผลและปิด Endpoint ไว้ด้วย Feature Flags (`false` เป็นค่าเริ่มต้น) เพื่อไม่ให้ต้องรื้อระบบเมื่อถึงเวลาปล่อย Wave เสริม

```mermaid
flowchart LR
    P0["P0: Discovery & Validation<br/>สำรวจ Intern + QBank >= 50 ข้อ + Rubric"] --> R1["R1 Core MVP (Public Commit)<br/>Web Intern Text + 5-Dim Rubric + Cost Ledger"]
    R1 --> WaveA["Wave A: Quick-Win Surprise Drop<br/>Radar Summary, Pressure Mode, Guest Trial, Cost Charts, TH/EN"]
    WaveA --> WaveB["Wave B: Full Ops & Admin UI<br/>CMS/Rollback UI, Appeal Queue, Auto DSR, Audit/Session UI"]
    WaveB --> WaveC["Wave C: Major Releases (R1.x / R2 / R3)<br/>Entry-level/Admission, Voice/STT, Billing & Research Portal"]
    WaveC --> WaveD["Wave D: Ultimate Bonus (FR15-M)<br/>React Native / Expo Native Mobile App"]
```

---

## 1. เส้นแดงของ R1 Core MVP (Non-Negotiable Public Scope — ห้ามตัด / ห้ามเลื่อน)

ฟีเจอร์และข้อกำหนดต่อไปนี้คือ **"กระดูกสันหลังของระบบและงานวิจัย"** ที่ทีมต้องพัฒนา ทดสอบ และส่งมอบให้ได้ 100% ใน R1 โดยห้ามตัดทอนหรือเลื่อนออกเด็ดขาด:

### 1.1 Core Interview & Reliability (ระบบสัมภาษณ์หลักและความเสถียร)
- **User Profile (`FR02`):** ลงทะเบียนและตั้งค่าโปรไฟล์เฉพาะกลุ่ม **Software Developer Internship Candidates** เท่านั้น
- **Interview Setup & QBank (`FR37`, `FR04`):** เลือกประเภทคำถาม 4 หมวด (`General`, `Behavioral`, `Situational`, `Fundamental Technical`) จากคลังคำถามที่ผ่าน Expert Review ในระยะ P0 อย่างน้อย 50 ข้อ (สัดส่วนวางแผน `10/15/10/15`) พร้อม `Reference Knowledge` และ `Expected Concepts`
- **Text-based Mock Interview (`FR05`, `FR33`):** พิมพ์ตอบแบบข้อความ, Draft Autosave ในเครื่องทุก 5 วินาที, บังคับใช้ `Idempotency-Key` (UUIDv4), **Transactional Outbox (`platform.outbox_events`)**, คิวงาน **BullMQ/Redis**, Exponential Backoff Retry, Dead-Letter Queue (DLQ) และการกู้คืนเซสชันเมื่อเครือข่ายขัดข้อง
- **Responsive Web Application (`FR15`):** รองรับ Desktop (`>=1024px`), Tablet (`768–1023px`) และ Mobile Browser (`360–767px`)

### 1.2 Core AI & Research Heart (หัวใจงานวิจัยและคุณภาพการประเมิน)
- **5-Dim Rubric Scoring (`FR08`):** ประเมินคะแนนสเกล **`0–100`** (`OD-05`) ครบ 5 มิติ:
  1. `Relevance` (ความตรงประเด็น)
  2. `Structure` (โครงสร้างคำตอบ)
  3. `Logic` (ตรรกะและเหตุผล)
  4. `Completeness` (ความครบถ้วนเทียบกับ `Expected Concepts`)
  5. `Technical Correctness` (ความถูกต้องเชิงเทคนิคอ้างอิง `Reference Knowledge`)
  - **กฎเหล็ก (`C-07`):** **ห้ามประเมินหรือกล่าวอ้างเรื่อง Personality, Confidence หรือ Body Language จาก Text Interview โดยเด็ดขาด**
- **Evidence-based Feedback & STAR Guidance (`FR11`):** แสดงจุดเด่น จุดควรพัฒนา ข้อเสนอแนะที่ทำตามได้จริง โดยอ้างอิงประโยคจากคำตอบจริงเท่านั้น (**Zero Hallucinated Citations**) และให้คำแนะนำ STAR เฉพาะคำถามที่เหมาะสม
- **AI Quality & Governance (`NFR02`, `NFR20`, `NFR21`):**
  - ผ่านการทดสอบเทียบกับผู้เชี่ยวชาญมนุษย์ (Blind Rating >= 2 คน) โดยมีเป้าหมาย **AI-Human Correlation >= 0.70** (`NFR02`)
  - ระบบป้องกัน Prompt Injection ฝั่งเซิร์ฟเวอร์ (`NFR20`) และตรวจสอบ Pydantic Schema
  - ตรึงเวอร์ชันของ Rubric, Prompt และ Model Identifier แบบแก้ไขย้อนหลังไม่ได้ (`NFR21`)

### 1.3 AI Cost & Security Governance (การควบคุมต้นทุนและความปลอดภัย)
- **Authentication & RBAC (`FR01`, `NFR19`):** Email/Password (Argon2id/bcrypt), JWT Access Token (15 นาที) + HTTP-only Refresh Cookie (7 วัน) + Refresh Rotation, ล็อกบัญชีเมื่อผิดเกิน 5 ครั้ง (15 นาที), บังคับใช้ **5 Canonical Security Roles** (`Guest`, `Registered User`, `Researcher`, `Payment/Finance Admin`, `System Admin`) และการตรวจ Ownership (`IDOR`) ที่ NestJS Backend 100%
- **PDPA Consent (`FR17`):** แยกฐานสัญญาหลัก (`service_core`) ออกจากความยินยอมเพิ่มเติม (Unchecked Opt-in) และบันทึกใน `privacy.consent_events` แบบ Append-only
- **Immutable Audit Backend (`FR32`):** บันทึกเหตุการณ์สำคัญของระบบและ Admin ลง `platform.audit_log` แบบ Append-only
- **AI Cost & Token Management (`FR38`, `NFR06` — ห้าม Defer):** ครบทั้ง 7 องค์ประกอบ:
  1. Token Usage Tracking (`prompt_tokens`, `completion_tokens`, `total_tokens`)
  2. AI Cost per Request
  3. AI Cost per Session
  4. AI Model and Provider Tracking
  5. Usage Limits / Daily Quota Enforcement (ป้องกัน Cost Abuse)
  6. Retry Cost Monitoring (นับรวมต้นทุนการ Retry ด้วย)
  7. Basic Admin Cost Monitoring (ตาราง/API สรุปยอดขั้นพื้นฐาน)

### 1.4 Basic User & Resilience Controls (การควบคุมพื้นฐานของผู้ใช้)
- **Basic Interview History (`FR14`):** ดูรายการประวัติสัมภาษณ์แบบแบ่งหน้า (Pagination), กรองตาม 4 หมวดคำถาม, เปิดดูผลประเมินย้อนหลัง และกด Soft Delete รายเซสชันได้
- **Basic PDPA DSR (`FR35`):** ปุ่มขอลบบัญชี (Account Soft Delete + Revoke Refresh Sessions ทันที) และหน้าฟอร์มส่งคำร้องขอเข้าถึง/ส่งออก/ลบข้อมูลบันทึกลง `privacy.data_rights_requests` เพื่อดำเนินการภายใน SLA 30 วัน
- **Transparent AI Failure & Retry (`FR36`):** เมื่อ AI ล้มเหลว ต้องแสดงสถานะ `failed` อย่างโปร่งใส (ห้ามปลอมคะแนนเด็ดขาด) และให้ผู้ใช้กด Retry ได้

---

## 2. ตารางแม่บท: Public R1 Scope vs. Slimmed-Down / Hidden Bonus / Deferred

ตารางนี้สรุปการแยกขบวนของฟีเจอร์ทั้งหมดที่ปรับรูปหรือซ่อนไว้ได้โดยไม่กระทบ R1 Core MVP และเป้าหมายงานวิจัย:

| รหัส / ฟีเจอร์ | สถานะในเอกสาร v1.3 ปัจจุบัน | สิ่งที่ทำจริงใน R1 (Public / Slimmed) | ส่วนที่ซ่อนไว้ปล่อยทีหลัง (Hidden / Deferred) | Wave ที่จัดวาง | Effort ที่ลดใน R1 / ความว้าวตอนเปิด |
|---|---|---|---|---|---|
| **OD-10 / UC01: Guest Trial** | R1 (จำกัด 1 ข้อ + Rate Limit) | Guest เข้าดู Landing, Privacy Notice และ Register/Login เท่านั้น | โหมดทดลองสัมภาษณ์ 1 ข้อแบบไม่ต้องสมัครสมาชิก + IP/Token Rate Limit | **Wave A** | ลดปานกลาง / ว้าวสูง |
| **FR06 (OD-07): Timed Interview / Pressure Mode** | R1 Conditional | ปิดโหมดจับเวลาใน R1; ให้ผู้ใช้พิมพ์ตอบได้อย่างอิสระ (มีแค่ Autosave 5 วิ) | ตัวจับเวลาถอยหลัง (Countdown Timer) + Auto-submit เมื่อหมดเวลา + ปุ่มออกจากโหมดกดดัน | **Wave A** | ลดปานกลาง (ตัด Edge Cases) / ว้าวสูง |
| **FR13-Basic (OD-09): Progress Summary** | R1 Basic / R2 Adv | ดูคะแนนรายเซสชันผ่านหน้า History (`FR14`) เท่านั้น | Summary Cards + 5-Dim Skill Radar Chart + Trend Graph เปรียบเทียบพัฒนาการ | **Wave A** | ลดปานกลาง / **ว้าวสูงมาก** |
| **FR38 (ส่วน UI): Advanced Cost Charts & Budget Alerts** | R1 Cost Monitoring | เก็บ Ledger ครบ 7 ข้อ + Quota + ตาราง Admin Cost พื้นฐาน | กราฟวิเคราะห์ต้นทุนรายวัน/รายโมเดล + ระบบแจ้งเตือน Budget Threshold (Email/Webhook) | **Wave A** | ลดต่ำ–กลาง / ว้าวสำหรับกรรมการ |
| **NFR07: Bilingual UI Switcher (TH/EN)** | รองรับภาษาไทย/อังกฤษ | ล็อก UI ภาษาไทยเป็นหลัก (คงศัพท์เทคนิคภาษาอังกฤษในคำถาม/รูบริก) | ปุ่มสลับภาษา TH/EN ทั่วทั้งแอป (Full i18n Dictionary) | **Wave A** | ลดปานกลาง / ว้าวปานกลาง |
| **FR34 (ส่วน UI): Admin CMS & One-Click Rollback UI** | R1 Admin Console | จัดการคลัง 50 ข้อและ Rubric/Prompt Version ผ่าน **Versioned Seed Script + Git PR** | หน้าเว็บ CRUD จัดการคำถาม/Reference Knowledge, Version Diff Viewer และปุ่ม Rollback UI | **Wave B** | **ลดสูงมาก** / ว้าวฝั่ง Ops |
| **FR36 (ส่วน Appeal): Evaluation Appeal Queue UI** | R1 Failure & Appeal | คง **AI Failure + Retry** + ปุ่มแจ้งปัญหาพื้นฐาน (บันทึกลง DB) | ระบบยื่นอุทธรณ์คะแนนเต็มรูปแบบ + หน้าคิว Human Review ของ System Admin (`evaluation.appeals`) | **Wave B** | ลดปานกลาง / ว้าวฝั่ง Governance |
| **FR35 (ส่วน Auto): Automated DSR Exporter & Ticket UI** | R1 DSR (SLA 30 วัน) | ปุ่ม Soft Delete บัญชี + ฟอร์มส่งคำขอ DSR ลง DB (Admin ดึงข้อมูลด้วย Script) | ระบบ Auto-generate JSON/CSV ZIP Download + Admin DSR Ticket Management Dashboard | **Wave B** | ลดสูง / ว้าวฝั่ง PDPA |
| **FR32 & FR14 (ส่วนค้นหา): Advanced Audit & History Filter** | R1 Audit & History | บันทึก Audit ครบใน DB; หน้า History แบ่งหน้า + กรอง 4 หมวด | Audit Log Search/Export UI ขั้นสูง + History Date Range Picker & Full-text Search | **Wave B** | ลดปานกลาง / ว้าวปานกลาง |
| **FR01 (ส่วนเสริม): Multi-device Session Manager UI** | R1 Session Security | เพิกถอนทุกเซสชันอัตโนมัติเมื่อ Logout หรือ Reset Password | หน้าแสดงรายการอุปกรณ์/IP ที่ล็อกอินค้างอยู่ และกด Revoke แยกทีละเครื่อง | **Wave B** | ลดต่ำ–กลาง / ว้าวปานกลาง |
| **NFR24 (Ops): Full OpenTelemetry Stack** | OTel Tracing | ส่งต่อ `x-correlation-id` และ Structured JSON Logs ทุก Service | ตั้งระบบ OpenTelemetry Collector + Tempo/Jaeger + Grafana Dashboards | **Wave B** | ลดสูง / ว้าวฝั่ง DevOps |
| **NFR08 (Audit): Formal WCAG 2.2 AA Certification** | WCAG 2.2 AA | ใช้มาตรฐาน Accessibility ของ `shadcn/ui` (Radix) เป็นพื้นฐาน | Screen Reader Audit เต็มรูปแบบ + รายงาน Compliance ครบทุกเกณฑ์ | **Wave B** | ลดปานกลาง / ว้าวฝั่ง UX |
| **R1.x & FR03: Career Expansion & Difficulty Selection** | Deferred (`R1.x`) | จำกัดเฉพาะ **Software Developer Intern** ระดับมาตรฐานเดียว | เปิดตำแหน่ง Entry-level Software Dev, IT/SW Admission และเลือกระดับความยาก (`FR03`) | **Wave C** | ลดสูงมาก / ขยายตลาด |
| **R2: Voice, STT & Deep AI Coaching** | Deferred (`R2`) | Text-based Interview เท่านั้น (ยังไม่เปิดใช้ MinIO Audio) | `FR05-V, FR05.1` (Voice/STT), `FR10` (WPM/Pause/Filler), `FR09` (EN), `FR12` (STAR Examples), `FR07`, `FR16`, `FR13-Adv` | **Wave C** | ลดสูงมาก / **Game Changer** |
| **R3: Commercial & Research Portal** | Deferred (`R3`) | ระบบฝึกซ้อมฟรี (Quota คุมต้นทุน) ยังไม่มีระบบจ่ายเงิน/พอร์ทัลวิจัย | Billing, Subscriptions, Payment Webhooks (`FR19–FR31`) และ Research Portal k-Anonymity (`FR18, FR18.1, FR32.1`) | **Wave C** | ลดสูงมาก / ขยายธุรกิจ |
| **FR15-M: Native Mobile App** | Deferred (`Bonus`) | Responsive Web รองรับ Mobile Browser `360–767px` | แอป **React Native / Expo (iOS/Android)** เชื่อมต่อ Shared REST API + Keychain/Keystore + Biometric | **Wave D** | ลดสูงมาก / **Ultimate Bonus** |

---

## 3. แผนการปล่อยไพ่ลับ 4 ระลอก (4-Wave Hidden Drop Blueprint)

### Wave A: Quick-Win Surprise Drop (เปิดสวิตช์ได้ทันทีในวัน Demo / สอบจบ / Launch)
เป็นฟีเจอร์ที่ใช้ **ข้อมูลที่มีอยู่แล้วใน R1** แทบทั้งหมด ไม่ต้องแก้โครงสร้างฐานข้อมูลหลัก และสร้างความประทับใจให้ผู้ใช้และกรรมการได้ทันทีเมื่อเปิดใช้งาน:
1. **`FR13-Basic` — Progress Summary & 5-Dim Skill Radar:**
   - **การทำงาน:** ดึงคะแนน 5 มิติจาก `evaluation.feedback` ของเซสชันที่สถานะ `completed` (และยังไม่ถูก Soft Delete) มาแสดงเป็น Radar Chart + กราฟแนวโน้มคะแนนรายครั้ง
   - **เหตุผลที่ซ่อน:** ไม่ใช่เกณฑ์บังคับของการวัด Correlation (`NFR02`) ใน R1 แต่พอเปิดในวัน Demo จะเห็นภาพพัฒนาการของผู้เรียนชัดเจนที่สุด
2. **`FR06` — Timed Interview / Pressure Mode:**
   - **การทำงาน:** สวิตช์เลือก "โหมดจับเวลา" ก่อนเริ่มสัมภาษณ์ พร้อม Countdown Timer และ Auto-submit เมื่อหมดเวลา (ต้องทดสอบ Edge Cases กับ Autosave 5 วินาที, Page Refresh และปุ่ม Exit ก่อนเปิดเสมอ)
3. **`OD-10` — Guest Trial (ทดลอง 1 ข้อโดยไม่ต้องสมัคร):**
   - **การทำงาน:** เปิดให้ผู้เยี่ยมชมลองตอบคำถามตัวอย่าง 1 ข้อเพื่อเห็นพลังของ 5-Dim Rubric + Evidence Citation ก่อนชวนสมัครสมาชิก (ต้องผูก Rate Limit ต่อ IP/Device และ Daily Global Cap เพื่อไม่ให้ Token รั่ว)
4. **`FR38` — Cost Analytics Charts & Automated Budget Alerts:**
   - **การทำงาน:** ต่อยอดจาก Token/Cost Ledger ที่เก็บตั้งแต่ R1 มาแสดงเป็นกราฟต้นทุนต่อวัน/ต่อโมเดล/ต่อ Retry และส่งแจ้งเตือนเมื่อใช้โควตาถึง 80% / 100%
5. **`NFR07` — Bilingual UI Switcher (TH/EN):**
   - **การทำงาน:** เปิดตัวเลือกสลับภาษาส่วนติดต่อผู้ใช้ (UI Chrome) ระหว่างภาษาไทยและภาษาอังกฤษ

### Wave B: Full Admin & Ops UI (R1 ทำแบบ Backend-First / Script-Assisted)
เป็นงานกลุ่ม Admin และ Compliance ที่ใช้เวลาทำ UI นานมากแต่ผู้ใช้งานทั่วไปมองไม่เห็นใน R1:
1. **`FR34` — Admin CMS, Version Diff & One-Click Rollback UI:**
   - ใน R1 ใช้ **Versioned Seed/Migration Script ผ่าน Git PR** (ปลอดภัย มี Code Review และไม่เปลืองเวลาสร้างฟอร์มจัดการ 10+ ฟิลด์); ใน Wave B ค่อยเปิดหน้าเว็บให้ Admin/ผู้เชี่ยวชาญแก้ไข ค้นหา เทียบ Diff และกด Rollback ผ่าน UI
2. **`FR36` — Evaluation Appeal Queue UI:**
   - ใน R1 คงเฉพาะการจัดการ **AI Failure + ปุ่ม Retry** และฟอร์มแจ้งปัญหาพื้นฐาน; ใน Wave B ค่อยเปิดหน้า Admin Appeal Queue สำหรับรับคำร้องอุทธรณ์คะแนน (`evaluation.appeals`) และบันทึกผลการทบทวนโดยมนุษย์
3. **`FR35` — Automated DSR Data Export & Ticket Dashboard:**
   - ใน R1 ผู้ใช้กด Soft Delete บัญชีเองได้ทันที และส่งคำร้อง DSR ลงตาราง `privacy.data_rights_requests` ให้ทีมใช้ Script ส่งออกให้ทันภายใน SLA 30 วัน; ใน Wave B ค่อยเปิดระบบสร้างไฟล์ JSON/CSV ZIP อัตโนมัติพร้อมหน้าจอ Admin DSR Dashboard
4. **`FR32` & `FR14` — Advanced Audit Viewer & History Full-Text Search:**
   - เปิดเครื่องมือค้นหา Audit Log แบบ Filter หลายมิติ/Export CSV และระบบค้นหาคำตอบเก่า/เลือกช่วงวันที่ในหน้า History
5. **`FR01` — Multi-device Session Manager UI + `NFR24` Full OTel + `NFR08` Formal WCAG Audit:**
   - เปิดหน้าจัดการอุปกรณ์ที่ล็อกอินอยู่, เชื่อมต่อ OTel Collector/Grafana เต็มระบบ และตรวจ Accessibility เชิงลึก

### Wave C: Major Expansion Waves (ตาม Roadmap v1.3)
- **R1.x (Career-stage Expansion):** ขยายจาก Intern ไปสู่ **Entry-level / Junior Software Developer**, **IT / Software Admission**, และ **Difficulty Selection (`FR03`)** — *เงื่อนไขห้ามข้าม: ต้องมี QBank, Reference Knowledge และ Rubric ที่ผ่าน Expert Validation แยกเฉพาะทางก่อนเปิด*
- **R2 (AI & Communication Enhancement):** เปิดใช้ MinIO Object Storage เต็มระบบสำหรับ **Voice Interview & STT (`FR05-V, FR05.1`)**, **Speech Indicators WPM/Pause/Filler (`FR10`)**, **English for IT (`FR09`)**, **Example Responses (`FR12`)**, **Question Diversity (`FR07`)**, **Practice Modes (`FR16`)**, และ **Advanced Dashboard (`FR13-Adv`)**
- **R3 (Platform & Business Expansion):** แยกฐานข้อมูลอิสระ (`billing` และ `research` ใน `002_r3_services.sql`) เพื่อเปิดระบบ **Subscription, Payment Webhook HMAC, Receipt, Refund (`FR19–FR31`)** และ **Researcher Portal (`FR18, FR18.1, FR32.1`)** ที่บังคับ `k-Anonymity >= 10`

### Wave D: Ultimate Bonus (`FR15-M` — Native Mobile App)
- พัฒนา **React Native / Expo (iOS 16.0+ / Android 13.0+)** โดยเชื่อมกับ **Shared REST API** เดิมของ NestJS 100% เพิ่มจุดขายด้าน iOS Keychain / Android Keystore, Biometric Auth, Push Notifications และ Deep Linking โดยยังคงกฎ **บล็อกบทบาท `System Admin`, `Finance Admin`, `Researcher` ด้วย `403 Forbidden` บน Mobile เสมอ**

---

## 4. กฎสถาปัตยกรรมและการเตรียมโค้ดเพื่อ "ซ่อนวันนี้ เปิดพรุ่งนี้ได้โดยไม่รื้อ"

การจะซ่อนฟีเจอร์ไว้แล้วปล่อยทีหลังให้สำเร็จโดยไม่พัง R1 ต้องปฏิบัติตามกฎทางวิศวกรรม 3 ข้อนี้ตั้งแต่วันแรก:

### 4.1 Data & Schema Readiness Checklist (ข้อมูลที่ต้องเก็บตั้งแต่วันแรกใน R1)
แม้จะยังไม่แสดงกราฟหรือ UI ของ Wave A/B ใน R1 แต่ **Backend และ Database ต้องบันทึกข้อมูลเหล่านี้ให้ครบทุกแถว**:
- **`evaluation.feedback`:** ต้องเก็บคะแนนแยกครบทั้ง 5 มิติ (`0–100`), `evidence_citations`, `star_guidance`, และผูกกับ `rubric_version_id` + `ai_config_version_id` เสมอ (เพื่อให้ `FR13-Basic` Radar Chart และ `FR36` Appeal ทำงานได้ทันทีโดยไม่ต้อง Backfill)
- **AI Cost & Token Ledger (`FR38`):** ทุกการเรียก LLM (รวมถึงงาน Retry และงานที่ Failed หลังเรียก API) ต้องบันทึก `model_identifier`, `provider`, `prompt_tokens`, `completion_tokens`, `total_tokens`, `estimated_cost`, `attempt_number`, และ `session_id` (เพื่อให้ Wave A Cost Charts อ่านข้อมูลย้อนหลังได้ครบ)
- **`content.question_bank`:** แม้ใน R1 จะ Seed ผ่าน Script แต่ต้องใส่ Metadata ให้ครบ (`question_type`, `career_stage = 'intern'`, `reference_knowledge`, `expected_concepts`, `source_attribution`, `expert_review_status`, `version`) เพื่อให้ Wave B Admin CMS เปิดขึ้นมาจัดการต่อได้ทันที
- **`platform.audit_log` & `privacy.consent_events`:** บันทึกแบบ Append-only ตั้งแต่วันแรกทุก Action สำคัญ (ห้าม App ทำ `UPDATE`/`DELETE`)
- **รักษากฎ Architecture Invariants 100%:** NestJS เป็น **Single Owner** ของ Core PostgreSQL เท่านั้น, FastAPI เป็น **Stateless** ห้ามต่อ DB โดยตรง, ไม่เพิ่ม Microservices, K8s, Vector DB หรือ Fine-tuning ใน R1

### 4.2 Feature Flag Registry (ทะเบียนสวิตช์ลับ — ค่าเริ่มต้นใน R1 = `false` ทั้งหมด)

| Feature Flag Name | ควบคุมฟีเจอร์ | Default (R1) | Wave เป้าหมาย | กฎบังคับฝั่ง Backend (Defense in Depth) |
|---|---|:---:|---|---|
| `FEATURE_GUEST_TRIAL` | Guest Trial 1 ข้อ (`OD-10`) | `false` | Wave A | ถ้า `false` ต้องคืน `404` / `403` ที่ Route ทดลอง และต้องมี Rate Limit + Global Cap ก่อนเปิด |
| `FEATURE_PRESSURE_MODE` | โหมดจับเวลา (`FR06`) | `false` | Wave A | บันทึก flag `is_timed` ใน session metadata; ถ้าปิดอยู่ห้ามเปิดใช้งาน mode timer |
| `FEATURE_PROGRESS_SUMMARY` | กราฟพัฒนาการพื้นฐาน (`FR13-Basic`) | `false` | Wave A | Endpoint สรุปสถิติต้องตรวจ Flag ก่อน Query (ห้ามซ่อนแค่ปุ่มหน้าเว็บ) |
| `FEATURE_COST_CHARTS_ALERTS` | กราฟต้นทุน & Alert (`FR38` Adv) | `false` | Wave A | ตาราง/API พื้นฐานเปิดใช้ตลอด; ปิดเฉพาะ Aggregation Chart & Alert Webhook |
| `FEATURE_BILINGUAL_UI` | สลับภาษา TH/EN (`NFR07`) | `false` | Wave A | Frontend ใช้ Dictionary Key เตรียมไว้ได้ แต่ซ่อน Language Switcher จนกว่าจะตรวจครบ |
| `FEATURE_ADMIN_CMS_UI` | Admin CMS & Rollback UI (`FR34`) | `false` | Wave B | Route CRUD/Rollback ของ CMS ปิดรับ Request จนกว่า Flag จะเปิดและผ่าน Admin Guard |
| `FEATURE_APPEAL_QUEUE_UI` | ระบบคิวอุทธรณ์คะแนน (`FR36`) | `false` | Wave B | Endpoint ยื่น/ตัดสิน Appeal ต้องคืน `404`/`403` เมื่อปิด Flag |
| `FEATURE_AUTO_DSR_EXPORT` | Auto DSR ZIP Exporter (`FR35`) | `false` | Wave B | ฟอร์มบันทึกคำขอ DSR ทำงานปกติ; ปิดเฉพาะ Async Export Generator & Ticket UI |
| `FEATURE_SESSION_MANAGER_UI` | จัดการอุปกรณ์รายเครื่อง (`FR01`) | `false` | Wave B | Logout/Reset Password ยังคงเพิกถอนทุกเซสชันปกติ |

> **กฎเหล็กด้านความปลอดภัย (อ้างอิง RBAC กฎข้อที่ 7 — Defense in Depth):**  
> การซ่อนฟีเจอร์ **ห้ามซ่อนแค่ปุ่มบน Frontend (UI-only hiding)** โดยเด็ดขาด ทุก Endpoint ของฟีเจอร์ที่ซ่อนอยู่ต้องถูกป้องกันด้วย Feature Flag Guard บน **NestJS Backend** ด้วยเสมอ หาก Flag เป็น `false` ระบบต้องปฏิเสธคำขอทันที

### 4.3 ลำดับการทำงานและวินัยการแตก Branch (Sequencing & Branching Discipline)
1. **Hard Gate — ห้ามเริ่มทำ Wave A/B จนกว่า R1 Core จะเขียวทั้งหมด:** สมาชิกทุกคนต้องโฟกัสให้ **R1 Core Critical Path**, ชุดทดสอบ **`TC-001`–`TC-025`**, การทดสอบ Load/Latency (**`NFR04`, `NFR22`**) และ **Expert Validation (`NFR02 >= 0.70`)** ผ่านเรียบร้อยก่อน
2. **ห้ามเอาโค้ดครึ่งๆ กลางๆ ของ Wave A/B มาปะปนใน `main` / R1 Release:** หากทำฟีเจอร์ลับหลังปิด R1 Core ให้แยก Branch เฉพาะ (`feat/bonus-*`) หรือครอบด้วย Feature Flag ที่ผ่าน QA แล้วเท่านั้น

---

## 5. การแบ่งความรับผิดชอบรายบุคคล (5-Person Team Alignment Matrix)

สอดคล้องตามโครงสร้างทีมและ Ownership Matrix ใน [`INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.3_DRAFT.md`](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.3_DRAFT.md) และ [`InterviewX_Research_Proposal_Chapter1_v1.4_DRAFT.md`](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_Research_Proposal_Chapter1_v1.4_DRAFT.md):

| สมาชิกทีม | Priority 1: งาน R1 Core ที่ต้องปิดให้จบก่อน 100% | Data/Hook Prep ใน R1 (เตรียมทางให้ไพ่ลับ) | Priority 2: งานไพ่ลับ (ทำเฉพาะหลัง R1 Freeze) |
|---|---|---|---|
| **1. นายนรงศักดิ์ ภูมิประเสริฐ** (`674259009`)<br>*Tech Lead, Architecture, AI Service Owner, DevOps* | - คุม Modular Monolith & Code Review ก่อน Merge<br>- พัฒนา **FastAPI 5-Dim Rubric Engine** (`Technical Correctness` + `STAR` + `Evidence Citation` + No-Confidence `C-07` + Prompt Safety `NFR20`)<br>- Token Counter ใน AI Response & Docker/CI | - บังคับให้ FastAPI ส่ง `token_usage` + `model_identifier` + 5-Dim Breakdown กลับมาครบทุก Response<br>- ใส่ `x-correlation-id` และ JSON Logging | - **Wave A:** Budget Alert Rules (`FR38`), Guest Trial AI Quota Safeguard<br>- **Wave B:** Full OpenTelemetry Stack (`NFR24`)<br>- **Wave C (R2):** Voice/STT & Speech Pipeline |
| **2. นายสมหมาย สุภาวงค์** (`674259024`)<br>*UX/UI Lead & Frontend Primary Owner* | - พัฒนา **Next.js Responsive Web** (`360px–4K`): Landing, Auth, Intern Setup (`FR37`), Interview Room (`FR05` + Autosave 5 วิ), 5-Dim Feedback & Evidence View (`FR11`), Basic History (`FR14`), Basic Admin Cost Table (`FR38`) | - วาง Design System & Component Tokens ให้รองรับกราฟและ Timer ได้สะอาด<br>- แยก Text Strings เป็น Key (เตรียมรองรับ `NFR07` แต่ยังไม่เปิดปุ่มสลับภาษา) | - **Wave A:** Skill Radar & Summary UI (`FR13-Basic`), Countdown Timer UI (`FR06`), Cost Charts (`FR38`), TH/EN Switcher<br>- **Wave B:** Admin CMS/Appeal/Audit UI<br>- **Wave D:** React Native / Expo (`FR15-M`) |
| **3. นายกิติกร เทศธรรม** (`674259003`)<br>*Fullstack Dev (Backend Primary: Auth/Profile/RBAC/PDPA)* | - พัฒนา Auth (`Argon2id/bcrypt`, JWT 15m, HTTP-only Refresh Cookie 7d, Rotation, Lockout)<br>- Intern Profile (`FR02`), **5-Role RBAC & IDOR Guards** (`NFR19`), Append-only Consent (`FR17`) & Basic DSR (`FR35`)<br>- ช่วย Frontend เชื่อม Auth/Profile | - สร้างตาราง `privacy.data_rights_requests` และ `platform.audit_log` ตั้งแต่ R1<br>- สร้าง Feature Flag Guard กลางใน NestJS | - **Wave A:** Guest Trial Anonymous Token & Rate Guard (`OD-10`)<br>- **Wave B:** Auto DSR ZIP Exporter (`FR35`), Multi-device Session Manager (`FR01`), Audit Search API (`FR32`) |
| **4. นายจิรเมธ วงษ์กัณหา** (`674259004`)<br>*Fullstack Dev (Backend Primary: Interview/Queue/Outbox/Cost Ledger)* | - พัฒนา Session & QBank API (`FR04, FR37`), Answer API + `Idempotency-Key` (`FR05`)<br>- **Transactional Outbox + BullMQ/Redis + Worker Integration + DLQ (`FR33`)**<br>- **Token & Cost Ledger + Daily Quota (`FR38`)**, Basic History (`FR14`), AI Failure/Retry (`FR36`)<br>- ช่วย Frontend เชื่อม Room/History | - ออกแบบ Seed Script สำหรับ 50 ข้อ + `Reference Knowledge` + `Expected Concepts` แบบ Immutable Version (`NFR21`)<br>- เก็บคะแนนย่อย 5 มิติครบใน DB | - **Wave A:** Progress Summary Aggregation API (`FR13-Basic`), Pressure Mode `auto_submit` & Time-limit Validation (`FR06`)<br>- **Wave B:** Admin CMS CRUD/Rollback API (`FR34`), Appeal Queue API (`FR36`), History Search API |
| **5. นายณัฐพล กลิ่นจุ่น** (`674259006`)<br>*BA / QA / Tester / Documentation* | - คุม **RTM v1.3** และ Test Plan (`TC-001`–`TC-025`)<br>- ทดสอบ Unit/API/Integration/Playwright Responsive Web/IDOR/Prompt Injection/Cost Ledger/Load 100 Concurrent (`NFR04, NFR22`)<br>- ประสานงานวิจัย P0 & **Expert Validation (`NFR02 >= 0.70`)** | - แยก Test Suite ของ R1 Core ออกจาก Optional/Bonus ให้ชัดเจน<br>- จัดทำ Checklist ตรวจ "No Confidence Claim (`C-07`)" | - **Wave A–D:** ออกแบบและรัน Regression + Feature Flag Security Tests ก่อนปล่อยแต่ละ Wave (รวมตรวจ Guest Trial Abuse & Timer Race Conditions) |

---

## 6. กฎการสื่อสาร เงื่อนไข Go/No-Go และเช็กลิสต์ลงนามทีม

### 6.1 ขอบเขตการสื่อสารภายนอก (Communication Boundary)
1. **สิ่งที่เขียนลงใน Proposal / SRS / สไลด์นำเสนอ R1:** พูดเฉพาะฟีเจอร์ใน **Section 1 (R1 Core MVP)** เท่านั้น เพื่อให้กรรมการและอาจารย์เห็นความคมชัด ความเป็นไปได้จริง และสอดคล้องกับงานวิจัย 100%
2. **สิ่งที่เก็บไว้ภายในทีมจนกว่าจะผ่าน Gate:** ฟีเจอร์ใน **Wave A, B, C, D** ห้ามนำไปสัญญาเป็น KPI บังคับใน R1 และห้ามรายงานตัวเลขความแม่นยำหรือผลการทดสอบที่ยังไม่ได้ทดลองจริง
3. **ยึดขอบเขตวิชาการ (`C-07`) เสมอ:** ไม่ว่าใน R1 หรือ Wave ใดๆ ที่เป็นการตอบแบบข้อความ ห้ามอ้างว่า AI วัดบุคลิกภาพ ความมั่นใจ หรือภาษากาย

### 6.2 เงื่อนไข Go/No-Go ก่อนเปิดสวิตช์ไพ่ลับแต่ละ Wave
ก่อนจะสลับ Feature Flag จาก `false` เป็น `true` เพื่อเปิดตัว Wave A หรือ Wave B ต้องผ่านครบทั้ง 5 ข้อ:
1. **Zero R1 Regression:** ชุดทดสอบ R1 Core (`TC-001`–`TC-025`, Unit, Integration, Playwright Web E2E) ต้องผ่าน **100%**
2. **Backend Security Verified:** ตรวจสอบแล้วว่า Role Boundaries (5 Roles), IDOR Guards และ Feature Flag Guards ทำงานจริงบน Server
3. **AI Cost & Quota Verified (`FR38`):** กรณีเปิด `FEATURE_GUEST_TRIAL` หรือ `FEATURE_PRESSURE_MODE` ต้องยืนยันแล้วว่า Token/Cost ถูกบันทึกลง Ledger และ Quota/Rate Limit กันสแปมได้จริง
4. **Latency Within `NFR04`:** การเพิ่ม Summary Query หรือ UI ใหม่ต้องไม่ทำให้ Non-AI API เกิน `P95 <= 2.0s` หรือ AI Evaluation เกิน `P95 <= 15.0s`
5. **Formal Sign-off:** ผ่านการตรวจ Test Report จาก **BA/QA (นายณัฐพล)** และ Code Review จาก **Tech Lead (นายนรงศักดิ์)** / **Frontend Lead (นายสมหมาย)**

---

### 6.3 เช็กลิสต์ลงนามรับทราบแนวทางร่วมกันภายในทีม (Internal Alignment Sign-Off)

| ลำดับ | ชื่อ-นามสกุล | ตำแหน่งหลัก | รับทราบ R1 Core & Wave Plan | วันที่ลงนาม |
|:---:|---|---|---|:---:|
| 1 | **นายนรงศักดิ์ ภูมิประเสริฐ** (674259009) | Tech Lead & AI Service Owner | `[ ] Confirmed` | ____/____/2026 |
| 2 | **นายสมหมาย สุภาวงค์** (674259024) | UX/UI Lead & Frontend Lead | `[ ] Confirmed` | ____/____/2026 |
| 3 | **นายกิติกร เทศธรรม** (674259003) | Fullstack Dev (Auth/RBAC/PDPA) | `[ ] Confirmed` | ____/____/2026 |
| 4 | **นายจิรเมธ วงษ์กัณหา** (674259004) | Fullstack Dev (Interview/Queue/Ledger) | `[ ] Confirmed` | ____/____/2026 |
| 5 | **นายณัฐพล กลิ่นจุ่น** (674259006) | BA / QA / Tester / Documentation | `[ ] Confirmed` | ____/____/2026 |
