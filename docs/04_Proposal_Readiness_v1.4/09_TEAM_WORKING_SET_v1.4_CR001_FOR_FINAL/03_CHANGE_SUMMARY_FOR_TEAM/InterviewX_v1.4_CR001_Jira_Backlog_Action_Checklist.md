# คู่มือปฏิบัติการปรับปรุง Jira Backlog สำหรับ `CR-001` (Detailed Non-Disruptive Jira Playbook)

| รายการกำกับเอกสาร | รายละเอียด |
|---|---|
| **รหัสเอกสาร** | `IX-v1.4-CR001-JIRA-GUIDE` (Expanded Operational Edition) |
| **ผู้ดำเนินการ** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`PM & Tech Lead`) |
| **หลักการ** | **ไม่ลบ Issue เดิม · ไม่รีเซ็ต Sprint 1–2 · ไม่เปลี่ยน Assignee · ใช้ Labels + Gate Blocker Link** |
| **หมายเหตุสำคัญ** | ใน Repository ไม่มีไฟล์ Jira Export และระบบไม่ได้แก้ไข Jira จริงโดยอัตโนมัติ แม่แบบนี้ใช้วางแผน ให้ตรวจรหัสโครงการ ประเภทงาน และฟิลด์ที่มีจริงก่อนนำเข้า |

---

## 1. มาตรฐาน Labels และ Components (ป้ายจำแนกงานส่งมอบ 5 รายการ)

| Label Name | สีแนะนำ | ความหมายและขอบเขตการใช้งาน |
|---|---|---|
| `R1-Core-Committed` | Blue (`#2563EB`) | ข้อกำหนดแกนหลัก 17 FRs ใน R1 (รวมโหมด Text ของ `FR05` และ `FR16 Text Fallback`) |
| `R2-Planned` | Green (`#10B981`) | ความสามารถต่อยอด R2 ที่อยู่ในแผนแน่นอน (`FR03, FR06, FR07[Adv], FR09, FR12, FR13, UC01, NFR07, FR34–36 UI, FR38 Cloud`) |
| `R2-Conditional-Voice` | Purple (`#7B1FA2`) | **เฉพาะงาน Voice R2** (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18, UC05, R2-01`) — *นำเข้า Sprint เฉพาะรายการที่มีมติ GO หรือ PARTIAL GO ครอบคลุม* |
| `R3-Planned-Sandbox` | Slate (`#475569`) | งาน R3 (`FR18, FR18.1, FR19–31` Payment Sandbox, `FR32.1`) |
| `Stretch-OD02` | Light Gray (`#94A3B8`) | งาน Stretch Bonus นอก 1 ปี (`FR15-M` Native Mobile) |

---

## 2. แม่แบบ Jira Ticket ใหม่ 2 ใบ (Governance Anchor — Copy & Paste ได้ทันที)

### Ticket 1: `[GATE] Voice Readiness Gate Evaluation (VG-01..VG-08)`
- **Project:** InterviewX (`IX`)
- **Issue Type:** Task (หรือ Milestone / Gate)
- **Priority:** Highest (Governance Blocker สำหรับ Conditional Voice Pool)
- **Assignee:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`PM & Tech Lead`)
- **Labels:** `CR-001`
- **Target Timing:** ปลายระยะ R1 / ต้นระยะ R2 (หลัง `Gate R1` ผ่าน)
- **Description (คัดลอกวางลง Jira):**
  ```markdown
  ### Objective
  ประเมินความพร้อมแบบ 2 ระดับตามคำขอเปลี่ยนแปลง CR-001 (Text-First, Voice-Ready) เพื่อตัดสินใจว่าจะนำ R2 Conditional Voice (FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18) เข้าสู่ R2 Development Sprint หรือเลื่อนไป Future Release

  ### Tier 1 — Development Authorization Gate (VG-01..VG-08 — Proposed Criteria)
  - [ ] VG-01: R1 Core Functional Requirements ผ่าน Acceptance Test (Gate R1 = GO)
  - [ ] VG-02: AI Evaluation ผ่านเกณฑ์คุณภาพที่ได้รับอนุมัติ
  - [ ] VG-03: มีหลักฐานการตรวจผลประเมินร่วมกับผู้เชี่ยวชาญตามแผนวิจัย
  - [ ] VG-04: ไม่มี Critical Defect (S1 = 0) ค้างในระบบหลัก
  - [ ] VG-05: STT PoC ผ่านการประเมินความเป็นไปได้ TH / EN / ศัพท์เทคนิค (ดู Spike Ticket ที่ผูกไว้)
  - [ ] VG-06: มาตรการ Security, Privacy (FR05.1), Audio Storage ACL/TTL (NFR18) และสิทธิ์จริยธรรม (AOD-07) พร้อม
  - [ ] VG-07: มีเวลา บุคลากร งบประมาณ และโครงสร้างพื้นฐาน R2 เพียงพอโดยไม่เบียดบัง R2 Planned / R3 / วิจัยหลัก
  - [ ] VG-08: ได้รับการอนุมัติอย่างเป็นทางการจากผู้มีอำนาจ (PM & Tech Lead, ทีม, อาจารย์)

  ### หลักฐานสำหรับการตรวจรับครั้งถัดไป (บันทึกแยกในงานเปิดใช้ ห้ามนำมาบล็อกการเริ่มพัฒนา)
  - [ ] R2-01 ผ่านทุกกรณีบวก/ลบตามขอบเขตที่ขอเปิด (รวม Transcript Confirmation & Text Fallback)
  - [ ] Audio ACL (ห้าม Public URL / ห้าม Researcher โหลดเสียงดิบ) & TTL Deletion ทำงานจริง
  - [ ] 100% R1 Text Regression Passed & FR38 Cloud Budget Guard Verified
  - [ ] Release Sign-off จาก PM & Deputy PM

  ### มติระดับพัฒนาเท่านั้น (บันทึกเมื่อปิด Ticket)
  - ( ) GO — นำงานเสียงที่อนุมัติเข้ารอบพัฒนา โดยยังปิดการใช้งานจริง
  - ( ) NO-GO — ย้าย Ticket กลุ่ม R2-Conditional-Voice ไป Deferred (Future Release) โดยไม่กระทบ Gate R2/R3 & RQ1–RQ3
  - ( ) PARTIAL GO — ระบุ Requirement IDs ที่เปิดใช้, Dependencies, Security และ Acceptance Criteria ครบถ้วนก่อนทำ
  ```
- **Issue Links** ให้ [SPIKE] ส่งผลให้ [GATE] ก่อน แล้วจึงใช้ [GATE] กำกับเฉพาะงานพัฒนาเสียงและ R2-01 ห้ามผูก [GATE] ให้รอตัวเองหรือให้งานศึกษาต้องรออนุมัติพัฒนาก่อนเริ่ม
- **การตรวจรับหลังพัฒนา** แนบผล E3 และมติเปิดใช้กับงานส่งมอบรุ่นนั้น อ้างกลับไปที่ [GATE] เพื่อยืนยันขอบเขต มติอนุมัติพัฒนาเพียงอย่างเดียวไม่ให้สิทธิ์เปิดบริการ

---

### Ticket 2: `[SPIKE] VG-05 STT Feasibility Evaluation (TH / EN / SE Terminology)`
- **Issue Type:** Spike (Time-boxed: แนะนำ 3–5 วันช่วงปลาย R1)
- **Assignee:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`PM & Tech Lead`)
- **Labels:** `CR-001`
- **Issue Links:** `blocks` → `[GATE] Voice Readiness Gate Evaluation (VG-01..VG-08)`
- **Description:**
  ```markdown
  ### Goal
  ประเมินความเป็นไปได้เชิงเทคนิค (PoC) ของ Speech-to-Text (STT) สำหรับคำตอบสัมภาษณ์สาย Software Engineer Internship (ภาษาไทย, ภาษาอังกฤษ, และไทยผสมศัพท์เทคนิค เช่น REST API, JOIN, Outbox, Idempotency)

  ### Deliverables (ห้ามกำหนด WER/CER threshold เองโดยไม่มีหลักฐานและอนุมัติ)
  - [ ] ทดสอบถอดเสียงตัวอย่างสังเคราะห์ (TH / EN / Code-mixed) โดยระบุจำนวนและเหตุผลในการเลือกแต่ละกลุ่ม ตัวอย่างแผนเบื้องต้น 15–20 คลิปไม่ใช่ขั้นต่ำที่อนุมัติ
  - [ ] วัด Latency เฉลี่ย/P95, VRAM/Compute cost และรูปแบบ error ที่พบบ่อยบนศัพท์เทคนิค
  - [ ] สรุป PoC Feasibility Report แนบลง `[GATE] Voice Readiness Gate` เพื่อใช้ประกอบการตัดสินใจ VG-05
  ```

---

## 3. ตารางแมปการจัดการ Ticket ครบทั้ง 43 FRs + NFR18 + UC05 + QA (`All-Items Mapping`)

| กลุ่มรหัสใน Backlog | จำนวน | Label ที่ต้องติด | Sprint Pool / สถานะ | Owner เดิม (คงเดิม) | การจัดการเพิ่มเติมบน Jira |
|---|---:|---|---|---|---|
| **งานบทที่ 2–3 & R1 Prototype** (`Sprint 1–2`) | — | `R1-Core-Committed` | **Active Sprint 1–2** | ทั้ง 5 คน | **ไม่ต้องแก้ไข** — ทำงานตาม `Sprint Plan` เดิม 100% |
| **R1 Core FRs (17 FRs):** `FR01, FR02, FR04, FR05(Text), FR07(P), FR08, FR11, FR14, FR15, FR17, FR32–38(R1)` | 17 | `R1-Core-Committed` | **R1 Active Backlog** | กิติกร (8), จิรเมธ (6), นรงศ์ศักดิ์ (2), สมหมาย (1) | คงใน R1 Sprint ตามปกติ *(ย้ำ: `FR05` Text ห้ามติดป้าย Conditional)* |
| **R2 Planned FRs (5 ใหม่ + ต่อยอด):** `FR03, FR06, FR07(Adv), FR09, FR12, FR13, UC01, NFR07, FR34–36 UI, FR38 Cloud` | 5 (+ต่อยอด) | `R2-Planned` | **R2 Planned Backlog** | นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ | คงใน R2 Backlog หลัง `Gate R1`; ไม่ต้องรอ Voice Gate |
| **`FR05-V`** (Voice Recording, STT & Transcript Confirm) | 1 | `R2-Conditional-Voice` | **Conditional R2 Pool** | นรงศ์ศักดิ์ / สมหมาย | ย้ายออกจากการผูกมัด Sprint อัตโนมัติ + Link `is blocked by [GATE]` |
| **`FR05.1`** (Audio Retention Opt-in & TTL Deletion) | 1 | `R2-Conditional-Voice` | **Conditional R2 Pool** | กิติกร | Link `is blocked by [GATE]` |
| **`FR10`** (Speech Metrics: WPM, Pauses, Fillers) | 1 | `R2-Conditional-Voice` | **Conditional R2 Pool** | นรงศ์ศักดิ์ | **ห้ามลบ/ห้ามแก้รายละเอียด!** คงไว้ตาม `CR-001` + Link `is blocked by [GATE]` |
| **`FR16` — ส่วน Text Mode (`Text Fallback`)** | *(ส่วน Text)* | `R1-Core-Committed` | **Active (Always On)** | จิรเมธ | แยก Sub-task หรือระบุใน Description ว่าโหมด Text เปิดใช้เสมอ |
| **`FR16` — ส่วน Voice / Mixed Mode Switching** | 1 | `R2-Conditional-Voice` | **Conditional R2 Pool** | จิรเมธ | Link `is blocked by [GATE]` |
| **`NFR18`** (Private Object Storage & Block Researcher) | *(1 NFR)* | `R2-Conditional-Voice` | **Conditional R2 Pool** | กิติกร / นรงศ์ศักดิ์ | Link `is blocked by [GATE]` |
| **`UC05` & QA `R2-01`** (Voice End-to-End Test) | *(1 UC/TC)* | `R2-Conditional-Voice` | **Conditional QA Pool** | ณัฐพล / ทีม | บันทึกการบังคับใช้ R2-01 เป็น `NOT ACTIVATED` ในรายละเอียด + Link `is blocked by [GATE]` |
| **QA `TC-004` (Deny Voice Routes when Inactive)** | *(1 TC)* | `R1-Core-Committed` | **Active R1/R2 QA** | กิติกร / ณัฐพล | **ห้ามย้ายออก!** ตรวจว่าเส้นทางเสียงปฏิเสธตามสัญญาและไม่สร้างไฟล์หรืองาน STT เมื่อปิด |
| **R3 Planned FRs (16 FRs):** `FR18, FR18.1, FR19–31, FR32.1` | 16 | `R3-Planned-Sandbox` | **R3 Planned Backlog** | จิรเมธ, กิติกร, ณัฐพล | คงใน R3 หลัง `Gate R2` |
| **Stretch Bonus (`OD-02`):** `FR15-M` (Native Mobile) | 1 | `Stretch-OD02` | **Stretch / Post-1-Year** | สมหมาย | ทำเฉพาะหลังผ่าน R1–R3 และงานวิจัยครบ |

---

## 4. ตัวอย่าง JQL สำหรับตรวจรายการงาน

ใช้ทีละคำสั่ง เปลี่ยน IX และเลข Sprint ตัวอย่าง 123 ให้ตรงกับโครงการ ก่อนเริ่ม Sprint ให้เลือกหมายเลขรอบที่วางแผนไว้ หลังเริ่มแล้วจึงตรวจด้วย openSprints() ผลค้นหาต้องนำไปเทียบกับรายชื่อที่อนุมัติในมติด้วย

| วัตถุประสงค์ | JQL |
|---|---|
| 1. งานหลัก R1 | `project = IX AND labels = "R1-Core-Committed" ORDER BY priority DESC` |
| 2. งาน R2 ตามแผน | `project = IX AND labels = "R2-Planned" ORDER BY rank ASC` |
| 3. งานพัฒนาเสียงคงค้าง | `project = IX AND labels = "R2-Conditional-Voice" AND statusCategory != Done` |
| 4ก. งานเสียงในรอบที่กำลังวางแผน | `project = IX AND labels = "R2-Conditional-Voice" AND sprint = 123` |
| 4ข. งานเสียงในรอบที่เริ่มแล้ว | `project = IX AND labels = "R2-Conditional-Voice" AND sprint in openSprints()` |
| 5. งาน R3 | `project = IX AND labels = "R3-Planned-Sandbox" ORDER BY rank ASC` |
| 6. งานตรวจสิทธิ์ | `project = IX AND text ~ "TC-004" ORDER BY updated DESC` |

## 5. แม่แบบ CSV สำหรับสองงานประกอบการตัดสินใจ

ตรวจหางานเดิมก่อนนำเข้า ใช้เฉพาะแถวที่ยังไม่มีงานในโครงการ ตรวจว่ามีประเภท Task และ Spike หรือเลือกประเภทที่ทีมใช้จริง ไม่ระบุรหัสนักศึกษาในช่องผู้รับงาน ให้ตรวจบัญชีผู้รับผิดชอบตาม หัวข้อ 2 แยกต่างหาก หลังนำเข้าให้เติมรายการตรวจและเชื่อมงานตาม หัวข้อ 2

```csv
Summary,Issue Type,Labels,Description
"[GATE] Voice Readiness Gate Evaluation (VG-01..VG-08)",Task,CR-001,"Record development decision and scope after reviewing VG-05. Release sign-off is separate."
"[SPIKE] VG-05 STT Feasibility Evaluation (TH / EN / SE Terminology)",Spike,CR-001,"Evaluate authorized synthetic samples and submit evidence to the development gate."
```

## 6. การวางแผนและการทบทวน Sprint

1. ก่อนเริ่มรอบ ใช้ข้อ 4ก ตรวจคีย์งานกับมติรายฟังก์ชัน ให้คงงาน Text และ TC-004 ไว้ในรอบปกติ
2. เมื่อมีผล VG-05 ให้ผู้พิจารณาตรวจหลักฐาน VG-01 ถึง VG-07 แล้วบันทึกการอนุมัติ VG-08 หรือระบุเหตุผลที่ไม่อนุมัติ
3. หาก GO ให้จัดงานที่อนุมัติเข้ารอบพัฒนา หาก PARTIAL GO ให้แยกงานที่ยังปิดและตรวจการปฏิเสธ หาก NO-GO ให้บันทึกการเลื่อนเฉพาะงานเสียง ดำเนิน R2 Planned ต่อและคงเงื่อนไขผ่าน Gate R2 ก่อนเข้า R3
4. หลังเริ่มรอบ ใช้ข้อ 4ข ทวนงานที่เพิ่มเข้ามา ก่อนเปิดใช้จริงให้ตรวจหลักฐานและมติระดับเปิดใช้ตาม หัวข้อ 2 อีกครั้ง

## 7. ตัวอย่างเกณฑ์ปิดงานและวิธีกระทบยอดหลังแก้ Backlog

1. ค้นหา Ticket เดิมด้วยรหัส FR และ UC ก่อนนำเข้า CSV หากพบงานเดียวกัน ให้บันทึกคีย์เดิมและตรวจผู้รับผิดชอบ Sprint และงานที่อ้างถึงก่อนแก้ ป้องกันการสร้างงานซ้ำ
2. ในงาน FR16 ระบุแยกว่าการพิมพ์ต้องทำงานต่อ ส่วน Voice/Mixed อยู่ภายใต้มติใด เชื่อม TC-004 กับงานหลัก และเชื่อม R2-01 กับส่วนตามเงื่อนไข
3. เมื่อเลื่อน Voice ให้ตรวจว่าตัวกรอง Sprint ยังแสดง TC-004 และงาน Text พร้อมคงประวัติการตัดสินใจใน Ticket ห้ามปิดงานทดสอบเป็นผ่านเพียงเพราะเลื่อนการเปิดใช้
4. หลังแก้ เปรียบเทียบรายการก่อนและหลังตามคีย์งาน ตรวจผู้รับผิดชอบที่เปลี่ยน งานที่หลุดจากตัวกรอง และงานซ้ำ หากเปลี่ยนผิดให้คืนเฉพาะฟิลด์ที่ได้รับผลกระทบตามประวัติ

**ตัวอย่างข้อความใน Ticket สำหรับ QA** เมื่อปิด Voice ให้แนบผลปฏิเสธแยกรายบทบาท ผลตรวจว่าไม่มีวัตถุเสียงใหม่ และผลส่งข้อความสำเร็จของ Registered User ระบุรุ่น สภาพแวดล้อม และลิงก์ผลรันก่อนส่งตรวจ ทั้งหมดเป็นแม่แบบสำหรับทีม ยังไม่มีการแก้ Jira จากเอกสารนี้

