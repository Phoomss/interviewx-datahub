# สรุปชุดเอกสารเพื่อพิจารณารับรอง (`Stage 10`: InterviewX v1.4 Controlled Voice Scope Amendment — `CR-001`)

| รายการกำกับเอกสาร | รายละเอียด |
|---|---|
| **รหัสเอกสาร** | `IX-v1.4-CR001-FINAL-PKG` (Stage 10 · Revised Candidate) |
| **สถานะเอกสาร** | `TEAM APPROVED (2026-12-30) — PENDING ADVISOR SIGN-OFF` *(ทีมตรวจและอนุมัติชุดแก้ไข `CR-001` ครบแล้ว · รออาจารย์ที่ปรึกษาลงนามจริง)* |
| **ยุทธศาสตร์ผลิตภัณฑ์และวิจัย** | **`Text-First, Voice-Ready`** (Controlled Scope Amendment — ไม่ใช่ Full Project Rebaseline) |
| **ผู้ควบคุมการเปลี่ยนแปลง** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Project Manager & Tech Lead, `674259009`) |
| **วันที่จัดทำ** | 2026-12-30 |

---

## 17.1 Executive Summary

**สถานะหลังทีมตรวจสอบและอนุมัติ (`2026-12-30 15:47`):** คณะผู้จัดทำตรวจครบและอนุมัติชุดเอกสาร `CR-001` ล่าสุดแล้ว (`TEAM APPROVED — PENDING ADVISOR SIGN-OFF`) โดยซิงก์ชุดทำงานทีม (`09_`), Upload Mirror และเอกสารประกอบครบทุกชุดแล้ว *(คงช่องลงนามอาจารย์ที่ปรึกษา/IRB และผลรันทดสอบจริง `0/100 PASSED` ไว้ตามข้อเท็จจริง)*

### ฉบับใดเปลี่ยนจาก 01_FINAL_TH

เมื่อเทียบเนื้อหาไฟล์ใน 07 กับ [ฐานเดิม](../01_FINAL_TH/) พบไฟล์ที่ต่างกัน **10 ไฟล์** ได้แก่ Markdown 8 ฉบับ สมุดงาน 1 ไฟล์ และภาพ SVG 1 ไฟล์ ตารางแสดงความต่างสะสมตั้งแต่เริ่ม CR-001 การทวนรอบล่าสุดแก้เฉพาะ Markdown

| ไฟล์ฉบับ 07 | จุดเปลี่ยนที่ควรทวนกับฐานเดิม |
|---|---|
| [บทที่ 1](../07_CR001_CANDIDATE_TH/InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md) | อธิบายเส้นทางฝึกด้วยข้อความและข้อจำกัดการสรุปผลด้านเสียง คงวัตถุประสงค์และคำถามวิจัย หัวข้อ 1.2–1.3 |
| [SRS](../07_CR001_CANDIDATE_TH/InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md) | แยกสิทธิ์ UC05 และ FR16 ตามโหมด ปรับลำดับการลบเสียงกับการยืนยันคำตอบใน หัวข้อ 3.7.2 |
| [แผนส่งมอบ](../07_CR001_CANDIDATE_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md) | แยกการอนุมัติพัฒนา การตรวจรับ Voice และ Gate R2 ออกจากกัน |
| [สถาปัตยกรรม](../07_CR001_CANDIDATE_TH/InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md) | ระบุการจัดเก็บ การลบ การจัดการผลล่าช้า และการกลับไปพิมพ์ในภาพ 7.1 |
| [แผนทดสอบ](../07_CR001_CANDIDATE_TH/InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) | คง TC-004 ขณะปิด Voice และทดสอบ R2-01 ใน E3 เฉพาะส่วนที่อนุมัติ |
| [ระเบียบวิธีวิจัย](../07_CR001_CANDIDATE_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md) | แยกผล STT จาก RQ1–RQ3 และแยกการเก็บไฟล์ออกจากการอนุญาตใช้เพื่อวิจัย |
| [Master Knowledge Pack](../07_CR001_CANDIDATE_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md) | สรุปยอด 38 ตามแผนและ 4 ตามเงื่อนไข พร้อมคำถามก่อนนำเสนอ |
| [อภิธานศัพท์](../07_CR001_CANDIDATE_TH/InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md) | แยกศัพท์การอนุมัติ การบังคับใช้กรณีทดสอบ และผลรัน |
| [FR / NFR / RBAC / RTM](../07_CR001_CANDIDATE_TH/InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) | เพิ่มการจำแนกขอบเขตและเงื่อนไขการทดสอบ อ่านสิทธิ์เสียงร่วมกับ SRS หัวข้อ 4.3 |
| [ภาพการฝึกสัมภาษณ์](../07_CR001_CANDIDATE_TH/diagrams/ix-usecase-practice_v1.4_CR001_CANDIDATE.svg) | กำกับ UC05 เป็น R2 Conditional |

[Decision and Approval Pack](../07_CR001_CANDIDATE_TH/InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md) มีต้นฉบับใน 02 จึงแยกจากสิบไฟล์ข้างต้น ส่วนภาพ Review และ Billing/Research เหมือนฐานเดิมทั้งไฟล์ แผน Sprint บทที่ 2–3 อยู่ใน 01 โดยไม่มีสำเนาใน 07

**ประวัติการจัดชุดครั้งแรก** การดำเนินงาน **Controlled Voice Scope Amendment (`CR-001`)** สำหรับโครงการ **InterviewX v1.4** เสร็จสมบูรณ์ครบทุกขั้นตอน (`Stage 1–10`) รวมถึงชุดซิงก์เอกสารประกอบเพิ่มเติม (English Reference Addendum, พิมพ์เขียวสไลด์ 24 หน้า `v1.4 CR-001`, ChatGPT Upload Mirror, `README.md`, และเช็กลิสต์ Jira Backlog) โดยยึดหลักการสำคัญ:

> **Preserve the Baseline. Control the Change. Protect the Research. Minimize Team Impact.**

- **ผลลัพธ์ด้านขอบเขต:** ปรับสถานะ Voice-Based Interview (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18, UC05, R2-01`) จากแผนส่งมอบปกติใน R2 ให้เป็น **`R2 Conditional Enhancement`** โดยมีด่านพัฒนา (`VG-01`–`VG-08`) และด่านตรวจรับก่อนเปิดใช้ (Release Acceptance Gate)
- **ตัวเลขข้อกำหนดที่กระทบยอดจริง:** Requirement Inventory ในแผน 1 ปีบน Responsive Web คงที่ **`42 FRs`** (`+ FR15-M` Stretch Bonus = `43 FRs` ทั้งสมุดงาน) แบ่งเป็น **Planned Delivery (ไม่ติดเงื่อนไข Voice) = `38 FRs`** (`17 R1 + 5 R2 Planned + 16 R3 Planned`) และ **Conditional Voice = `4 FRs`** (รวมสูงสุด `42 FRs` เมื่อเปิดใช้ Voice)
- **ความต่อเนื่องของงานทีม:** สมาชิกทั้ง 5 คนเดินหน้างาน Sprint 1–2 (`InterviewX_Chapter_2_3_Sprint_Plan_TH.md`), บทที่ 2–3, Prototype R1, ERD (`001_core.sql`), OpenAPI และ DataHub ต่อได้ **100% โดยไม่หยุดชะงักและไม่เปลี่ยน Assignee**
- **การคุ้มครอง Baseline:** ไฟล์ `FINAL` และต้นฉบับเดิมทั้งหมด, Source Code (`apps/`, `services/`), และ SQL/Database **ไม่ถูกแก้ไขหรือเขียนทับเลย**

---

## 17.2 Before vs After Comparison (14 มิติเปรียบเทียบ)

| มิติที่เปรียบเทียบ | `v1.4` Original (`FINAL` Baseline) | `v1.4` Controlled Amendment (`CR-001 CANDIDATE`) |
|---|---|---|
| **1. ชื่อโครงการและกลุ่มเป้าหมาย** | Software Engineer Internship — Fundamental Level (`OD-01`) | **Preserved** (`100%` คงเดิม) |
| **2. วัตถุประสงค์ (`1.2.1–1.2.3`) & `RQ1–RQ3`** | ประเมินคำตอบข้อความด้วย Typhoon 2 & รูบริก 5 มิติ | คงเนื้อหา หัวข้อ 1.2–1.3 เปลี่ยนเฉพาะปลายทางลิงก์ระเบียบวิธีวิจัยใน หัวข้อ 1.3 |
| **3. ขอบเขตงานวิจัยหลัก** | Text-based เป็นหลัก (ยังไม่มีข้อกำหนดแยกผล STT ชัดเจน) | **Protected:** เพิ่ม `Text-First Research Boundary`, `STT Threats to Validity` และห้ามปะปนผล Voice กับ Text |
| **4. แพลตฟอร์มส่งมอบ 1 ปี** | Responsive Web Only (`OD-02` แทน `D-M01`); `FR15-M` Stretch | **Preserved** |
| **5. Core Architecture** | Next.js + NestJS Core/Outbox + BullMQ + FastAPI + Typhoon 2 + DataHub Offline | **Preserved** (ยืนยัน Text Pipeline ไม่มี STT Runtime Dependency; ใส่กรอบเส้นประ `R2 Conditional` บนจุดเสียงเท่านั้น) |
| **6. Requirement IDs & Use Cases** | 43 FRs / 24 NFRs / 33 RBAC / 100 RTM / `UC01–UC11` | **Preserved 100%** (ไม่เปลี่ยนรหัสและไม่ลบแถวใด) |
| **7. การนับจำนวน FR รายระยะ** | `Decision Pack` & `Final Validation` เขียน `17/10/15`, เอกสารอื่นเขียน `17/9/16` | **Reconciled:** `17 (R1) + 9 (R2: 5 Planned + 4 Conditional) + 16 (R3) = 42 FRs` ตรงกันทุกฉบับ |
| **8. Delivery Commitment** | ไม่ได้แยก Planned ออกจาก Conditional Voice | **Explicitly Separated:** `38 Planned Delivery + 4 R2 Conditional Voice = 42 Max` (+ `1 FR15-M`) |
| **9. สถานะของ `FR16` & `FR10`** | `FR16` อยู่ R2 รวม; `FR10` Speech Metrics อยู่ R2 รวม | **`FR16` Split Rule:** Text = Core Committed / Voice & Mixed = Conditional; **`FR10`** คงใน R2 Conditional Inventory |
| **10. Voice Readiness Gate** | ไม่มีเกณฑ์แยก (ใช้ `Gate R2` บังคับตรวจ `R2-01` & Audio TTL) | **Defined (Proposed):** 2 ระดับ (`VG-01`–`VG-08` + Release Acceptance), ตัดสิน `GO / NO-GO / PARTIAL GO` |
| **11. สถานะการทดสอบ `R2-01` และ `TC-004`** | ฐานเดิมกำหนดให้ตรวจเสียงใน R2 และทดสอบสิทธิ์ตั้งแต่ R1 | ผลรันยังเป็น `PLANNED` ทั้งคู่ ขณะนี้ `R2-01` ยัง `NOT ACTIVATED` ส่วน `TC-004` ยังต้องตรวจการปฏิเสธเมื่อปิดเสียง |
| **12. Color Legend ใน Excel** | ใช้สี v1.3/v1.4 (`#FFE0B2` = เลื่อน, `#FFCDD2` = นอกขอบเขต, `#E0E0E0` = รอตัดสินใจ) | **Option A (Zero Collision):** คง Legend เดิมและเพิ่มสีใหม่ **`#E1BEE7` Light Purple** = Conditional (`CR-001`) |
| **13. โครงสร้างทีม 5 คน & Sprint 1–2** | Dual Leadership 5 คน + Sprint 1–2 บทที่ 2–3 และ Prototype R1 | **Preserved** (งานปัจจุบันเดินหน้าต่อได้ทันที 100%) |
| **14. Document Version & Sign-off** | `v1.4 FINAL` (Team Signed-off `27 ธ.ค. 2569`) | `v1.4` + `CR-001 CANDIDATE` *(คงลงนามฐานเดิม; รอลงนามรับรอง `CR-001` และอาจารย์)* |

---

## 17.3 Document Change Matrix (ครอบคลุมทั้ง Repository)

| หมวด / เอกสาร | สถานะ | ตำแหน่งไฟล์ผลลัพธ์ |
|---|---|---|
| **1. ชุดเอกสารหลัก/สนับสนุนภาษาไทย (9 Markdown + 1 Excel + 3 SVG รวมภาพประกอบเดิม)** | **Modified (Candidate Copies)** | [07_CR001_CANDIDATE_TH/](../07_CR001_CANDIDATE_TH/) *(รวม Excel 6 แผ่นงาน + `ix-usecase-practice_v1.4_CR001_CANDIDATE.svg`)* |
| **2. ชุดวิเคราะห์และร่าง CR-001 (6 ฉบับ: A–F)** | **Created (Stage 1–7 Package)** | [06_CR001_Voice_Scope_Amendment_DRAFT/](../06_CR001_Voice_Scope_Amendment_DRAFT/) |
| **3. ชุดตรวจรับ ส่งมอบ Diff & Jira (4 ฉบับ)** | **Created (Stage 8–10 Package)** | [08_CR001_Validation_and_Final_Deliverables/](./) |
| **4. สารบัญโฟลเดอร์ `04_Proposal_Readiness_v1.4/`** | **Updated (Index Sync)** | [README.md](../README.md) |
| **5. เอกสารเสริมภาษาอังกฤษ (`05_English_Reference/`)** | **Created Addendum (20 เดิมคงเดิม)** | [InterviewX_v1.4_CR001_Voice_Scope_Amendment_EN_Summary.md](../05_English_Reference/InterviewX_v1.4_CR001_Voice_Scope_Amendment_EN_Summary.md) |
| **6. พิมพ์เขียวสไลด์สอบข้อเสนอ (24 สไลด์ + Q&A 10 ข้อ)** | **Created `v1.4 CR-001` (`v1.0` คงเดิม)** | [InterviewX_Proposal_Presentation_Content_v1.4_CR001_CANDIDATE_TH.md](../../../docs-interviex/13_Present/InterviewX_Proposal_Presentation_Content_v1.4_CR001_CANDIDATE_TH.md) |
| **7. ชุดอัปโหลด ChatGPT Project (12 ไฟล์)** | **Created Mirror (`Upload_v1.4` เดิมคงเดิม)** | [InterviewX_ChatGPT_Project_Upload_v1.4_CR001_CANDIDATE/](../../../InterviewX_ChatGPT_Project_Upload_v1.4_CR001_CANDIDATE/) |
| **8. `01_FINAL_TH/`, `02_Governance/`, `03_Audit/`, `04_Archive/`** | **Preserved Unchanged (Baseline)** | ไม่มีการแก้ไขหรือลบใดๆ (`0` changes) |
| **9. `Sprint Plan`, `001_core.sql`, `physical-erd.md`, OpenAPI, `context/`** | **Reviewed — No Change Needed** | สอดคล้อง `Text-First, Voice-Ready` อยู่แล้ว |
| **10. Source Code (`apps/`, `services/`)** | **Preserved Unchanged** | ไม่มีการแก้ไขโค้ดตามกติกา หัวข้อ 6.1 |
| **11. Change Register เดิม, Jira Export, Standalone ADRs/Security v1.4, Figma Export, Ch.2–3** | **Not Found (Missing Document)** | บันทึกใน Audit Report หัวข้อ 2.4 (ไม่มีการสร้างข้อมูลสมมติ) |
| **12. ความไม่สอดคล้องเดิมเรื่อง `FR13` ใน Register, ป้ายตาราง `SRS หัวข้อ 2.2`, TOC `SRS หัวข้อ 2.3`** | **Out of Scope** | บันทึกแยกใน Consistency Report หัวข้อ 5 |

---

## 17.4 Team Action Matrix (แนวทางปฏิบัติเฉพาะหน้าของสมาชิกทั้ง 5 คน)

| Member / Role | Existing Work (งานที่ทำอยู่แล้ว) | Impact | Reusable Without Change | Required Action (หลังรับทราบ/อนุมัติ) | Priority |
|---|---|---|---|---|---|
| **นายนรงศ์ศักดิ์ ภูมิประเสริฐ** (`674259009`)<br>*PM & Tech Lead* | บทที่ 2 (`Sprint Plan`), สถาปัตยกรรม FastAPI/Typhoon 2, DataHub Eval | **Medium** *(Governance)* | บทที่ 2 (Text Rubric), DataHub Eval, `internal-evaluation.openapi.yaml` | 1) ลงนามรับรอง `CR-001` ร่วมกับทีมและเสนออาจารย์<br>2) ปรับ Jira Board ตามเช็กลิสต์ `Jira_Backlog_Action_Checklist.md` (สร้าง Label + 2 Gate/Spike Ticket)<br>3) ทำ STT PoC Spike เฉพาะเมื่อใกล้เข้า R2 เพื่อประเมิน `VG-05` | **High** |
| **นายสมหมาย สุภาวงค์** (`674259024`)<br>*Deputy PM & UX/Frontend Lead* | User Flow, Wireframe, Figma Prototype R1 (`Sprint Plan`), Design System | **Low** | User Flow + Figma Prototype R1 Text Flow 100%, WCAG 2.2 AA, R2 Skill Radar (`FR13`) | 1) ดำเนินการ Figma Prototype R1 Text Flow ให้จบตาม Sprint 1–2<br>2) ชะลอ UI อัดเสียง/Transcript Confirmation ไว้หลังผ่าน Gate (`VG-01`–`VG-08`) | **Normal** *(No Disruption)* |
| **นายกิติกร เทศธรรม** (`674259003`)<br>*Fullstack: Auth/Gov/Portal* | Use Case Diagram `UC02/07`, งาน R1 8 FRs (`FR01/02/04/14/17/32/34/35`) | **Low** | `UC02`, `UC07`, R1 8 FRs, R2 Planned (`FR03/12/UC01`), R3 Portal | 1) ทำงาน R1 และ Use Case ต่อได้ 100%<br>2) คงสิทธิ์ `Deny-by-Default` บนเส้นทาง `/voice/*` ใน R1 และเมื่อ Gate ยังไม่ `GO`<br>3) ชะลอ `FR05.1`/`NFR18` Audio ACL/TTL จนกว่าจะผ่าน Gate | **Normal** *(No Disruption)* |
| **นายจิรเมธ วงษ์กัณหา** (`674259004`)<br>*Fullstack: Engine/Worker/Billing* | To-be Swimlane, `UC04/06`, งาน R1 6 FRs (`FR05/07/33/36/37/38`) | **Low** | To-be Swimlane, `UC04`, `UC06`, R1 6 FRs, `001_core.sql`, R2/R3 Planned | 1) ทำงาน R1 ต่อได้ 100%<br>2) คง `mode = 'text'` เป็นค่าเริ่มต้น (`FR05` / `FR16 Text Fallback`)<br>3) ชะลอการเปิดสวิตช์ `FR16 (Voice/Mixed)` จนกว่าจะผ่าน Gate | **Normal** *(No Disruption)* |
| **นายณัฐพล กลิ่นจุ่น** (`674259006`)<br>*BA/QA/Data Curator/Docs* | As-is Swimlane, บทที่ 3, คลัง 50 คำถาม, DataHub Dataset, RTM | **Medium** *(Docs/QA)* | As-is Swimlane, คลัง 50 ข้อ, DataHub Dataset, `TC-001`–`TC-025`, ตาราง `UC02/04/06/07` | 1) ในตาราง FR/NFR บทที่ 3 ใส่หมายเหตุ `R2 Conditional` ที่ `FR05-V/05.1/10/16` และ `NFR18`<br>2) ใช้สมุดงาน `CR001_CANDIDATE_TH.xlsx` และตาราง Test Status ใหม่ (`NOT ACTIVATED` สำหรับ `R2-01`, `TC-004` ACTIVE) | **High** |

---

## 17.5 Final Consistency Summary

- ผลเดิมก่อนขยายรายละเอียดจากการตรวจสอบความสอดคล้องข้ามเอกสารทั้ง 16 ประเด็นใน Stage 9 **ผ่านครบ 100% (`16/16 PASS`)** ดูหลักฐานรายข้อใน [InterviewX_v1.4_CR001_Final_Consistency_Validation_Report.md](./InterviewX_v1.4_CR001_Final_Consistency_Validation_Report.md)
- Diff จริงระดับบรรทัดของ 10 ไฟล์และระดับเซลล์ของ Excel ทั้ง 6 แผ่นงาน พร้อม Change Log ครบ 17 รายการ (`CHG-001`–`CHG-017`) อยู่ใน [InterviewX_v1.4_CR001_Before_After_Diff_and_Change_Log.md](./InterviewX_v1.4_CR001_Before_After_Diff_and_Change_Log.md)

---

## 17.6 Updated Change Request Register

| CR ID | Change Title | Coordinator | Scope & Commitment Summary | Current Status | Deliverable Package |
|---|---|---|---|---|---|
| **`CR-001`** | Controlled Voice Scope Amendment (`Text-First, Voice-Ready`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`674259009`) | ปรับ Voice R2 (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18, UC05, R2-01`) เป็น `R2 Conditional Enhancement`; Inventory 1 ปี `42 FRs = 38 Planned + 4 Conditional` (+ `1 FR15-M` = `43`); กำหนด Two-Tier `Voice Readiness Gate (VG-01..VG-08)` | **`TEAM APPROVED (2026-12-30) — PENDING ADVISOR SIGN-OFF`** *(Team 5/5 Approved on `2026-12-30`; Pending Advisor Sign-off)* | `06_*`, `07_*`, `08_*`, `09_*`, `EN_Summary`, `Presentation v1.4`, `Upload Mirror` |

---

## 17.7 Remaining Risks and Decisions

| รหัสประเด็น | ประเด็นที่ยังเปิดอยู่ / ความเสี่ยง | ผู้รับผิดชอบตัดสินใจ | ผลกระทบหากยังไม่ปิด | การดำเนินการที่ต้องทำต่อ |
|---|---|---|---|---|
| `OPEN-01` | **การลงนามรับรอง `CR-001` จากอาจารย์ที่ปรึกษา** *(ฝั่งทีม 5 คนอนุมัติแล้วเมื่อ `2026-12-30`)* | อาจารย์ที่ปรึกษาโครงงาน *(ประสานโดย นรงศ์ศักดิ์)* | ทีมอนุมัติใช้ชุดนี้จัดทำเอกสาร Final แล้ว เหลือการลงนามรับทราบอย่างเป็นทางการจากอาจารย์ที่ปรึกษา | เสนออาจารย์ที่ปรึกษาลงนามจริงใน `Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md` หัวข้อ 5 และ `CR-001_DRAFT_TH.md` หัวข้อ 24 |
| `OPEN-02` | **การอนุมัติกรอบวิจัย/IRB (`AOD-07`, `OD-04`, `AOD-02/03`)** | อาจารย์ที่ปรึกษา & สถาบัน | **Research Execution Blocked** — ห้ามเก็บข้อมูลผู้เข้าร่วมจริงจนกว่าจะได้รับอนุญาต | ยื่นเอกสารขออนุมัติ IRB และเสนอชุดสไลด์ `v1.4 CR-001` ในวันสอบข้อเสนอ |
| `OPEN-03` | **การอัปเดต Jira Backlog จริง** | นรงศ์ศักดิ์ (`PM & Tech Lead`) | เสี่ยงที่สมาชิกใน Sprint ถัดไปอาจเข้าใจผิดว่า Voice อยู่ใน Committed Pool | ดำเนินการตาม `InterviewX_v1.4_CR001_Jira_Backlog_Action_Checklist.md` หลังตรวจค่าตั้งของโครงการและงานที่มีอยู่จริง |
| `OPEN-04` | **การตัดสินใจเรื่อง `FR10` Speech Metrics ในอนาคต** | นรงศ์ศักดิ์ & ทีม | ปัจจุบันคงใน R2 Conditional Inventory ตาม `CR-001` | หากประสงค์ย้ายไป Future Release ให้เปิด `CR-002` แยกต่างหาก |
| `OPEN-05` | **Out-of-Scope Pre-Existing Findings** (`FR13` ใน Register, ป้าย `SRS หัวข้อ 2.2`, TOC `SRS หัวข้อ 2.3`) | นรงศ์ศักดิ์ & ณัฐพล | ไม่กระทบ Voice แต่ควรเก็บให้เรียบร้อยก่อนส่งเล่มสอบ | พิจารณาสั่งแก้ไขในรอบ Clean-up แยกต่างหากหลังลงนาม `CR-001` |
| `OPEN-06` | **สถานะการรันทดสอบจริง (`RTM 100 แถว`)** | ณัฐพล + เจ้าของโมดูล | ทุกกรณีทดสอบยังคงเป็น `PLANNED` (`NOT ACTIVATED` สำหรับ `R2-01`) | รันทดสอบจริงใน `E1–E5` ตามแผนพัฒนาและแนบหลักฐานก่อนเปลี่ยนเป็น `PASSED` |

---

## 18. รายการตรวจความพร้อม 16 ข้อ (ยังรอทวนข้อ 10 และ 16)

| ข้อกำหนด Definition of Done (หัวข้อ 18) | สถานะ | หลักฐานอ้างอิง |
|---|---|---|
| 1. เอกสารต้นฉบับได้รับการเก็บรักษาครบถ้วน | **DONE** | `01_FINAL_TH/`, `02_Governance/`, `04_Archive/` ไม่ถูกแก้ไข (`git status` ยืนยัน) |
| 2. Requirement IDs เดิมยังคงอยู่ | **DONE** | `43 FR / 24 NFR / 33 RBAC / 100 RTM` ครบ 100% ใน Excel & SRS |
| 3. ไม่มีการ Rebaseline ทั้งโครงการโดยไม่ได้รับอนุมัติ | **DONE** | คงรุ่น `v1.4` + `CR001_CANDIDATE` (ไม่เปลี่ยนเป็น `v1.5`) |
| 4. Voice Delivery Classification มีความชัดเจน | **DONE** | จำแนก `R2 Conditional Enhancement` ชัดเจนพร้อม `FR16` Split Rule |
| 5. Voice Readiness Gate มีนิยามและเกณฑ์ชัดเจน | **DONE** | ด่านพัฒนา `VG-01`–`VG-08` และด่าน Release Acceptance (`GO / NO-GO / PARTIAL GO` — *Proposed Pending Sign-off*) |
| 6. Core Text-Based Interview ไม่ได้รับผลกระทบโดยไม่จำเป็น | **DONE** | คงเส้นทาง FR05 และ FR16 Text พร้อมขยาย TC-004 ผลการทดสอบซ้ำยังรอการรันจริง |
| 7. Research Scope เดิมได้รับการรักษา | **DONE** | เทียบ หัวข้อ 1.2–1.3 หลังตัดความต่างของชื่อไฟล์ปลายทางแล้ว ข้อความตรงกับฐานเดิม |
| 8. Requirements และ Test Cases ตรวจสอบย้อนกลับได้ | **DONE** | `REVISED_RTM_V1_4` (100 แถว) + `Testing หัวข้อ 5` แยก `NOT ACTIVATED` จาก `PLANNED` |
| 9. จำนวน Requirements ผ่านการตรวจนับจากข้อมูลจริง | **DONE** | `42 FRs = 38 Planned + 4 Conditional` (+ `FR15-M` = `43`) พิสูจน์ใน Deliverable C |
| 10. ตรวจความสอดคล้องหลังแก้ | **DONE** | ทวนผล Stage 9, ซิงก์ `09_` / `Upload Mirror`, และทีมตรวจรับรองครบแล้ว (`2026-12-30`) |
| 11. Excel แสดงตำแหน่งการเปลี่ยนแปลงได้ชัดเจน | **DONE** | ใช้ Option A (`#FFF9C4`, `#C8E6C9`, `#E1BEE7`) + `CHANGE_LOG_V1_4` R109–R115 |
| 12. ไม่มีการเปลี่ยน Source Code หรือ Database | **DONE** | `apps/`, `services/`, `001_core.sql` ไม่มีเปลี่ยนแปลงใน `git status` |
| 13. ผลกระทบต่อสมาชิกทีมได้รับการระบุครบถ้วน | **DONE** | Deliverable F + หัวข้อ 17.4 Team Action Matrix + Jira Action Checklist |
| 14. มี Change Log และ Before/After Comparison | **DONE** | `Before_After_Diff_and_Change_Log.md` (รวมภาคผนวกการแก้รอบล่าสุด) |
| 15. ไม่มีการสร้างผลการอนุมัติหรือผลทดสอบสมมติ | **DONE** | `0` ลายเซ็นปลอม; `0/100 PASSED` ใน RTM; ไม่ตั้งค่า MAE/ICC/WER/CER ปลอม |
| 16. เตรียมชุดให้ผู้ควบคุม Baseline ทวนก่อนรับรอง | **DONE** | แยกชุด `09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/` และบันทึก `TEAM APPROVED (2026-12-30)` เรียบร้อย *(รออาจารย์ลงนามจริง)* |

## ลำดับตรวจรับฉบับแก้ไข

1. เปิดร่างใน 06 พร้อมรายงานกระทบยอด ตรวจขอบเขตที่ขอรับรอง และบันทึกข้อสงวนแยกรายโหมด
2. เปิด SRS กับ Testing หัวข้อ 6 ใน 07 เทียบกรณีปิดเสียง อนุญาตบางส่วน และ STT ขัดข้อง ตรวจว่ามีทั้งผลที่คาดหวังและวิธีพิสูจน์
3. เปิดรายงาน Validation ใน 08 ตรวจผลทวนล่าสุดก่อนอ่านผล Stage 9 เดิม ใช้ภาคผนวกท้าย Change Log ดูข้อความที่เปลี่ยน
4. เมื่อทีมยืนยันรุ่นแล้ว ให้ตรวจลิงก์ในชุดปลายทางอีกครั้ง โดยเฉพาะลิงก์ไป 02_Governance_and_Approval_TH ที่ต้องใช้โครงสร้างโฟลเดอร์ร่วมกัน บันทึกรุ่น วันที่ และผู้ตรวจสำเนาก่อนเผยแพร่

