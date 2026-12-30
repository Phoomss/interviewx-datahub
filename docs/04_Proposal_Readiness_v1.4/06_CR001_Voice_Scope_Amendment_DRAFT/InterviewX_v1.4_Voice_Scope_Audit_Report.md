# รายงานการตรวจสอบเอกสารโครงการ InterviewX v1.4 — ขอบเขต Voice-Based Interview (Stage 1: Complete Documentation Audit)

| รายการกำกับเอกสาร | รายละเอียด |
|---|---|
| **รหัสเอกสาร** | `IX-v1.4-CR001-AUDIT-A` (Deliverable A) |
| **สถานะเอกสาร** | `DRAFT — STAGE 1 AUDIT REPORT (READ-ONLY AUDIT)` |
| **อ้างอิงคำขอเปลี่ยนแปลง** | ข้อเสนอ `CR-001` (`Text-First, Voice-Ready` / `R2 Conditional Enhancement`) |
| **ฐานอ้างอิงที่ตรวจสอบ** | InterviewX Baseline `v1.4 FINAL` (`04_Proposal_Readiness_v1.4/`) |
| **ผู้ประสานงานและควบคุมการเปลี่ยนแปลง** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Project Manager & Tech Lead) |
| **วันที่ตรวจสอบ** | 2026-12-30 |
| **ขอบเขตการดำเนินการ** | ตรวจสอบแบบ Read-Only ทั้งข้อความ ตาราง แผนภาพ หมายเหตุ สูตร Excel และ Cross-reference **ไม่มีการแก้ไขไฟล์ต้นฉบับหรือ Source Code** |

---

## 1. บทสรุปผู้บริหารจากการตรวจสอบ (Audit Executive Summary)

การตรวจสอบเอกสารโครงการ InterviewX Baseline `v1.4` แบบ Read-Only ครอบคลุมเอกสารหลัก (Primary) 5 ฉบับ เอกสารสนับสนุน (Supporting) 5 ฉบับ และเอกสารเพิ่มเติมที่เกี่ยวข้องใน Repository พบว่า:

1. **ความพร้อมด้านสถาปัตยกรรม Text-First:** โครงสร้างหลักของระบบ `R1 Core` ออกแบบบน Text Evaluation Pipeline (`Next.js → NestJS Core → PostgreSQL/Outbox → Redis/BullMQ → Stateless FastAPI → Typhoon 2`) โดย **ไม่มีการพึ่งพา Voice หรือ STT** ในเส้นทางข้อความ (`internal-evaluation.openapi.yaml` ไม่มีการอ้างอิง Voice เลย; `001_core.sql` ใช้ `mode DEFAULT 'text'` และ `answer_type DEFAULT 'text'`).
2. **ประเด็นหลักที่ต้องแก้ไขเชิงควบคุม (Controlled Scope Amendment):** เอกสาร `v1.4` ชุดปัจจุบันจัดวาง Voice-Based Interview (`FR05-V, FR05.1, FR10, FR16` และ `NFR18`, `UC05`, `R2-01`) ไว้ในแผนส่งมอบ **R2 — อยู่ในแผนส่งมอบ 1 ปี** ในลักษณะ **Planned/Committed within 1 Year** พร้อมเงื่อนไข `Gate R2` ที่กำหนดให้ต้องผ่าน `R2-01`–`R2-05` และ Audio TTL Check โดยยังไม่ได้แยกสถานะเป็น **`Conditional Enhancement`** และยังไม่มี **`Voice Readiness Gate` (`VG-01`–`VG-08`)** ที่เป็นมาตรฐานเดียวกันข้ามเอกสาร
3. **ความคลาดเคลื่อนตกค้างในสมุดงาน Excel (`FINAL_TH.xlsx`):** แถวของ `FR05-V, FR05.1, FR10, FR16` ใน `REVISED_FR_V1_4` มีคอลัมน์ B ระบุ `R2 — อยู่ในแผนส่งมอบ 1 ปี` แต่คอลัมน์ C ยังคงป้าย `DEFERRED` ตกค้างจาก `v1.3` และข้อความใน `REVISED_RBAC_V1_4` ยังระบุว่า *"รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1"* รวมถึง `CHANGE_LOG_V1_4` ยังระบุ `PENDING TEAM APPROVAL` แม้ `REVISED_SCOPE_V1_4!D10:D15` จะบันทึก `TEAM SIGNED OFF (2026-12-27)` แล้ว
4. **ความคลาดเคลื่อนของจำนวน FR (`17/10/15` vs `17/9/16`):** พบการระบุตัวเลข `R2 = 10 FRs, R3 = 15 FRs` ใน `Decision_and_Approval_Pack_TH.md` และ `Final_Validation_Report_TH.md` ซึ่งไม่ตรงกับการนับจริงตาม First-Delivery Counting Rule (`17 + 9 + 16 = 42 FRs` + `FR15-M` = `43 FRs`) ที่ปรากฏใน `REVISED_FR_V1_4`, `Proposal Chapter 1`, `SRS`, `Delivery Strategy`, และ `Master Knowledge Pack`
5. **ความเสี่ยงข้อขัดแย้งของรหัสสี Excel (Color Legend Conflict):** ระบบสีเดิมใน `REVISED_SCOPE_V1_4!A3:C6` ใช้ Light Orange (`#FFE0B2`) = เลื่อน, Light Red (`#FFCDD2`) = นอกขอบเขต, Light Gray (`#E0E0E0`) = รอการตัดสินใจ ซึ่งชนกับความหมายสีที่เสนอใน Stage 8 (หัวข้อ 15.3) จึงต้องส่งให้ Project Manager พิจารณาเลือกแนวทางก่อนดำเนินการแก้ไข

---

## 2. ทะเบียนเอกสารที่ตรวจสอบและเอกสารที่ขาดหาย (Audited & Missing Document Register)

### 2.1 เอกสารหลัก (Primary Documents — พบครบ 5/5 ฉบับ)

| ลำดับ | ชื่อไฟล์ | ตำแหน่งใน Repository | สถานะการตรวจสอบ |
|---|---|---|---|
| P1 | `InterviewX_v1.4_Decision_and_Approval_Pack_TH.md` | `docs/04_Proposal_Readiness_v1.4/02_Governance_and_Approval_TH/` | ตรวจสอบแล้ว (98 บรรทัด) |
| P2 | `InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md` | `docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/` | ตรวจสอบแล้ว (188 บรรทัด) |
| P3 | `InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx` | `docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/` | ตรวจสอบแล้ว (6 Sheets, 0 Formulas, 0 Comments, 0 Validations, 0 CF, 0 Named Ranges, 0 Hyperlinks) |
| P4 | `InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md` | `docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/` | ตรวจสอบแล้ว (635 บรรทัด) |
| P5 | `InterviewX_SRS_v1.4_CANDIDATE_TH.md` | `docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/` | ตรวจสอบแล้ว (954 บรรทัด) |

### 2.2 เอกสารสนับสนุน (Supporting Documents — พบครบ 5/5 ฉบับ + SVG)

| ลำดับ | ชื่อไฟล์ | ตำแหน่งใน Repository | สถานะการตรวจสอบ |
|---|---|---|---|
| S1 | `InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md` (+ `diagrams/ix-usecase-practice.svg`) | `docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/` | ตรวจสอบแล้ว (901 บรรทัด + SVG 58 บรรทัด) |
| S2 | `InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md` | `docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/` | ตรวจสอบแล้ว (151 บรรทัด) |
| S3 | `InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md` | `docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/` | ตรวจสอบแล้ว (241 บรรทัด) |
| S4 | `InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE_TH.md` | `docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/` | ตรวจสอบแล้ว (242 บรรทัด) |
| S5 | `InterviewX_v1.4_Thai_English_Glossary.md` | `docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/` | ตรวจสอบแล้ว (172 บรรทัด) |

### 2.3 เอกสารเพิ่มเติมที่เกี่ยวข้องที่ตรวจพบใน Repository

| ลำดับ | เอกสาร / กลุ่มเอกสาร | ตำแหน่งใน Repository | ผลการตรวจความเกี่ยวข้องกับ Voice / CR-001 |
|---|---|---|---|
| A1 | `README.md` | `docs/04_Proposal_Readiness_v1.4/README.md` | L003 ระบุ `R2 Voice/Cloud = 42 FRs`; ยังไม่รวมไฟล์ Sprint Plan และ SVG |
| A2 | `InterviewX_Chapter_2_3_Sprint_Plan_TH.md` | `docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/` | L032 ระบุให้เริ่ม Prototype ที่เส้นทางข้อความ R1 ก่อน และระบุระยะกำกับเสียงใน R2; สอดคล้อง Text-First แล้ว |
| A3 | `InterviewX_v1.4_Open_Decision_Register_TH.md`, `InterviewX_v1.4_Remaining_Open_Decisions_TH.md`, `InterviewX_v1.4_Final_Validation_Report_TH.md` | `docs/04_Proposal_Readiness_v1.4/02_Governance_and_Approval_TH/` | `Final_Validation_Report` L006 ใช้ตัวเลข `17/10/15`; `Open_Decision_Register` และ `Remaining_Open_Decisions` ยังมีสถานะ `FR13` และข้อมูลเดิมที่ต้องระวังไม่ปะปน |
| A4 | `InterviewX_ChatGPT_Project_Upload_v1.4/` (10 ไฟล์) | `/InterviewX_ChatGPT_Project_Upload_v1.4/` | ตรวจสอบแฮช/ไบต์แล้วตรงกับ 10 ไฟล์หลักใน `04_Proposal_Readiness_v1.4/` 100% (Mirror Copy) |
| A5 | `04_Archive_Superseded_and_Full_Workbook_TH/InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE_TH.xlsx` และ `05_English_Reference/` (20 ไฟล์) | `docs/04_Proposal_Readiness_v1.4/` | Archive 23 แผ่นงาน (36 สูตร) ต้องรักษาคงเดิมห้ามแก้; English Reference (20 ไฟล์) ต้องระบุแผนซิงก์ใน Stage 8 หากอนุมัติ |
| A6 | `001_core.sql` และ `physical-erd.md` | `docs-interviex/05_Database_Data_Governance/` | ออกแบบ `mode DEFAULT 'text'`, `answer_type DEFAULT 'text'`, แยกตาราง `privacy.audio_objects` และ `evaluation.speech_metrics` เป็นส่วนต่อขยาย (`attaches_R2` / `extracts_R2`) แล้ว |
| A7 | `public-v1.openapi.yaml` | `docs-interviex/04_System_Architecture/interviewx-design/contracts/` | มี tag `Voice-R2`, endpoint `/voice/uploads`, `voice_retention` enum แยกส่วนจาก Text flow ชัดเจน |
| A8 | `internal-evaluation.openapi.yaml` | `docs-interviex/08_AI_ML_Engineering/contracts/` | 0 hits — ไม่มี Voice/STT Dependency เลย |
| A9 | `InterviewX_Proposal_Presentation_Content_v1.0.md` | `docs-interviex/13_Present/` | เอกสาร v1.0 เดิม มี 57 hits ของ Text/Voice และตัวเลขสำรวจ (เช่น 74.51% ต้องการทั้ง Text และ Voice); ต้องอัปเดตให้ตรง `Text-First, Voice-Ready` หากนำกลับมาใช้สอบข้อเสนอ |
| A10 | `docs-interviex/10_Deployment_DevOps/README.md` | `docs-interviex/10_Deployment_DevOps/` | L022 กล่าวถึง S3 / Cloud Object Storage สำหรับเก็บไฟล์เสียง |
| A11 | `context/00-PROJECT-CONTEXT.md` ถึง `11-ROADMAP.md` | `/context/` | เอกสาร InterviewX DataHub Offline Workbench — 0 hits สำหรับ Voice/STT; ไม่ได้รับผลกระทบ |

### 2.4 รายการเอกสารที่ตรวจไม่พบใน Repository (Missing Documents — ห้ามสร้างข้อมูลสมมติ)

| ลำดับ | เอกสารที่ระบุในขอบเขตตรวจสอบ (หัวข้อ 7.3) | สถานะ | หมายเหตุจาก Repository จริง |
|---|---|---|---|
| M1 | Change Request Register / `CR-001` เดิม | **Missing Document** | ไม่พบไฟล์ Change Request Register หรือ `CR-001` ใน Repository; ดังนั้น `CR-001` จะเป็น Change Request ฉบับแรก |
| M2 | Jira Backlog Export (CSV / JSON / XLSX) | **Missing Document** | ไม่พบไฟล์ส่งออกจาก Jira ใน Repository (พบเฉพาะ `InterviewX_Chapter_2_3_Sprint_Plan_TH.md` และ Sprint 2 briefs รุ่น `v1.0–v1.2`) |
| M3 | Standalone Architecture Decision Records (ADRs) | **Missing Document** | ไม่พบโฟลเดอร์ ADR แยก (การตัดสินใจสถาปัตยกรรมบันทึกอยู่ใน `SRS หัวข้อ 9.1` และ `Open_Decision_Register_TH.md`) |
| M4 | Standalone Security and Privacy Document (v1.4) | **Missing Document** | พบเฉพาะฉบับร่าง `v1.3` (`03_Product_Direction_Rebaseline_v1.3/InterviewX_Security_Privacy_v1.3_DRAFT.md`); เนื้อหา v1.4 ถูกรวมไว้ใน `SRS บทที่ 4 และหัวข้อ 6.6` |
| M5 | Formal UI/UX Wireframes / Figma Prototype Export (v1.4) | **Missing Document** | อยู่ระหว่างจัดทำใน Sprint 1–2 ตาม `InterviewX_Chapter_2_3_Sprint_Plan_TH.md` (พบเพียงภาพ Dashboard PNG เดิมใน `docs-interviex/06_UI_UX_Design/`) |
| M6 | Proposal Chapters 2 & 3 (รายงานเล่มบทที่ 2–3) | **Missing Document** | อยู่ระหว่างจัดทำโดยนรงศ์ศักดิ์และณัฐพลตาม `InterviewX_Chapter_2_3_Sprint_Plan_TH.md` |

---

## 3. สรุปการค้นหาคำสำคัญและแนวคิด (Keyword & Concept Search Summary)

คำค้นที่ตรวจสอบครบทั้ง 27 รายการตาม Stage 1 (หัวข้อ 8):
- `Voice` / `Voice-Based Interview` / `Voice Recording` / `เสียง`: พบกระจายใน Primary/Supporting Docs ทั้ง 10 ฉบับ (ระบุเป็นฟีเจอร์ R2 ในแผน 1 ปี โดยยังไม่มีป้าย `Conditional Enhancement`)
- `Speech-to-Text` / `STT` / `Transcript` / `Transcript Confirmation`: พบใน Delivery Strategy หัวข้อ 2.3/3.2/หัวข้อ 4.3, Proposal Ch.1 หัวข้อ 1.5.1.13, SRS หัวข้อ 2.3/3.6/หัวข้อ 3.7.2/9.3, Architecture Diagrams หัวข้อ 7.1, Testing หัวข้อ 1/5.1, Master Knowledge Pack หัวข้อ 3.1/4.3, Glossary หัวข้อ 6
- `Audio`: พบใน Delivery Strategy หัวข้อ 2.3/3.2, SRS หัวข้อ 2.3/6.6/หัวข้อ 7.2 (`NFR18`), Architecture Diagrams หัวข้อ 7.1/9.1, Testing หัวข้อ 1.1/5.1/หัวข้อ 5.2, `001_core.sql`, `physical-erd.md`
- `Speech Metrics` / `WPM` / `Filler Words` / `Pauses` / `Mixed Mode`: พบใน `FR10`, `FR16`, Proposal Ch.1 หัวข้อ 1.5.1.13, SRS หัวข้อ 2.3/3.7.2, Testing หัวข้อ 5.1 (`R2-01`), Glossary หัวข้อ 6
- `FR05-V`, `FR05.1`, `FR10`, `FR16`: พบครบทั้งใน Excel (`REVISED_FR_V1_4` R24, R25, R29, R32; `REVISED_RBAC_V1_4` R14, R15, R20, R26; `REVISED_RTM_V1_4` R24, R25, R29, R32, R81, R82, R87, R93; `CHANGE_LOG_V1_4` R24, R25, R29, R32, R81, R82, R87, R93) และเอกสาร Markdown
- `Mandatory` / `Committed` / `Planned` / `Optional` / `Conditional` / `Deferred` / `Future`: พบ `DEFERRED` ตกค้างใน Excel Col C สำหรับ `FR05-V, FR05.1, FR10, FR16`; พบ `CONDITIONAL GO` สำหรับเกณฑ์ Gate แต่ยังไม่มี `Conditional Enhancement` สำหรับ R2 Voice
- `Release Gate` / `Gate R2` / `Acceptance Criteria`: พบ `Gate R1 → Gate R2 → Gate R3` แต่ยังไม่มี **Voice Readiness Gate (`VG-01`–`VG-08`)** แยกต่างหาก
- `42 FRs` / `First-Delivery Counting Rule`: พบสูตร `17 + 9 + 16 = 42` ใน Delivery Strategy, Ch.1, SRS, Master Knowledge Pack, Glossary และพบ `17 + 10 + 15 = 42` ใน Decision Pack & Final Validation Report

---

## 4. ตารางผลการตรวจสอบเอกสารฉบับสมบูรณ์ (Master Audit Findings Table)

> หมายเหตุ: ตารางด้านล่างระบุตำแหน่งจริงที่ตรวจสอบพบ (Section / Line / Sheet / Cell) โดยไม่คาดเดาเลขหัวข้อ

| Document | Section / Sheet / Cell | Current Statement | Issue | Impact | Proposed Change |
|---|---|---|---|---|---|
| `Decision_and_Approval_Pack_TH.md` | บทนำ (L006) | `ส่งมอบครบ R1 (17 FRs) → R2 (10 FRs) → R3 (15 FRs) = 42 FRs` | 1) นับจำนวน FR เป็น `17/10/15` ขัดกับ `17/9/16` ใน Excel/SRS/Strategy<br>2) ไม่ได้ระบุว่า Voice R2 เป็น `Conditional Enhancement` | High — ตัวเลข Baseline ขัดกันและทำให้เข้าใจว่า Voice R2 ผูกพันส่งมอบอัตโนมัติ | ปรับเป็น `17 + 9 (5 Planned + 4 Conditional Voice) + 16 = 42 FRs` พร้อมระบุสถานะ `R2 Conditional Enhancement` ใต้ `CR-001` โดยคงประวัติลงนาม 27 ธ.ค. 2569 เดิมไว้ |
| `Decision_and_Approval_Pack_TH.md` | หัวข้อ 1–3 (L015–L053) | บันทึกมติ `OD-02`, `OD-07`, `OD-08`, `OD-10`, `AOD-04/05/06/09` โดยไม่มีรายการ Voice Scope Amendment | ขาดจุดบันทึกการพิจารณาอนุมัติ `CR-001` และ `Voice Readiness Gate` | Medium — ไม่มีกลไกอนุมัติ Controlled Change บน Decision Pack | เพิ่มส่วนอ้างอิง `CR-001` (`PENDING APPROVAL`) ในส่วนProposed Decision / Change History โดยไม่แก้แถวมติ 27 ธ.ค. 2569 เดิม |
| `Delivery_Strategy_v1.4_CANDIDATE_TH.md` | หัวข้อ 1 ตารางเส้นทางส่งมอบ (L015) และข้อความนับรหัส (L020) | `R2 — AI ขั้นสูง, เสียง และ Cloud (พ.ค. – ก.ค. 2570 · 9 รหัสใหม่ + ขยาย R1 & Cloud/Admin UI)` รวม `FR05-V, FR05.1, FR10, FR16` เข้าด้วยกันโดยไม่แยกชั้น | ไม่แยก R2 Planned (5 รหัสใหม่) ออกจาก R2 Conditional Voice (4 รหัสใหม่) | High — Voice ถูกตีความว่าเป็นข้อผูกพันส่งมอบอัตโนมัติใน R2 | แยก 9 รหัสใหม่ใน R2 เป็น **Planned (5 FRs: FR03, FR06, FR09, FR12, FR13)** และ **Conditional Enhancement (4 FRs: FR05-V, FR05.1, FR10, FR16)** ภายใต้ยุทธศาสตร์ `Text-First, Voice-Ready` |
| `Delivery_Strategy_v1.4_CANDIDATE_TH.md` | หัวข้อ 1.1 ตารางแมป (L024–L030) | `Gate R2 (ก.ค. 70): Cloud GPU Adapter + STT/Voice + Skill Radar + Budget ผ่านเกณฑ์` และ `R2-01–R2-05` | กำหนดให้ STT/Voice (`R2-01`) เป็นเงื่อนไขผ่าน Gate R2 แบบไม่มีเงื่อนไข | High — หาก Voice ไม่ผ่านเกณฑ์ความพร้อม จะบล็อกการปิด R2 และการขึ้น R3 | แยกเกณฑ์ STT/Voice ออกจาก R2 Core Mandatory Exit Criteria และอ้างอิง `Voice Readiness Gate` (`GO / NO-GO / PARTIAL GO`) |
| `Delivery_Strategy_v1.4_CANDIDATE_TH.md` | หัวข้อ 2.3 (L058–L064) | ระบุ `หลักประกันส่งมอบ` ของ R2 รวม STT (`FR05-V/05.1/10/16`) และกำหนด `Gate R2` ให้ผ่าน `R2-01–R2-05` | ใช้คำว่า "หลักประกันส่งมอบ" และ "ผ่าน Gate R2" รวม Voice ซึ่งขัดกับสถานะ Conditional | High — ผูกมัดการส่งมอบ Voice โดยอัตโนมัติ | ปรับหัวข้อ 2.3 แยกกลุ่ม `R2 Planned Guarantees` ออกจาก `R2 Conditional Voice (เมื่อผ่าน VG-01–VG-08 และได้รับอนุมัติ)` |
| `Delivery_Strategy_v1.4_CANDIDATE_TH.md` | หัวข้อ 4 แผนภาพ Critical Path & 4.1–4.2 (L108, L128–L129, L138–L141) | แสดง `R2 Cloud GPU + เสียง STT + UX` บน Critical Path หลัก (L108) และมอบหมายงาน Voice R2 ในตาราง 4.1–4.2 | ทำให้อาจเข้าใจว่า STT อยู่บน Critical Path หลักของการผ่านไป R3 | Medium — เสี่ยงต่อการบริหารเวลาและ Critical Path | ใส่หมายเหตุกำกับในแผนภาพและตารางว่า Voice/STT เป็นสาย Conditional ภายใต้ `Voice Readiness Gate` และไม่บล็อก Critical Path ของ R2 Planned/R3/Research |
| `Delivery_Strategy_v1.4_CANDIDATE_TH.md` | หัวข้อ 4.3 ขั้นที่ 3 (L150) และ 5.1 ตาราง Gate R2 (L168) | ขั้นที่ 3 ระบุ "ปิด Feature Flag ส่วนขยาย R2...หาก STT ไม่เสถียร" และ 5.1 บังคับตรวจวงจรเสียง STT ใน Gate R2 | มีแนวคิด Contingency อยู่แล้วใน 4.3 แต่ขัดกับ 5.1 ที่บังคับตรวจ STT เป็น Gate Exit | Medium — เกณฑ์ Gate ขัดกับแผนรับมือความเสี่ยงภายในเอกสารเดียวกัน | ผสานขั้นที่ 3 เข้ากับ **Two-Tier Voice Readiness Gate** (`VG-01`–`VG-08`) และกำหนดใน 5.1 ว่า Gate R2 ตรวจ Voice เฉพาะเมื่อได้รับอนุมัติ Activate แล้ว |
| `FR_NFR_RBAC_v1.4_FINAL_TH.xlsx` | `REVISED_SCOPE_V1_4!B11:D11` | `R2 — AI ขั้นสูง เสียง และ Cloud (9 รหัสใหม่...)` ระบุคำตอบเสียง/STT เป็นส่วนหนึ่งของ R2 รวมกับ Cloud/UI โดยไม่แยกสถานะ Conditional | ไม่มีข้อความระบุว่า Voice 4 FRs เป็น `R2 Conditional Enhancement` | High — ตารางสรุปขอบเขตระดับผู้บริหารไม่สะท้อนสถานะ Conditional | ปรับข้อความใน `B11` แยก `R2 Planned (5 FRs + Cloud/UI)` และ `R2 Conditional Voice (4 FRs: FR05-V/05.1/10/16 — Subject to Voice Readiness Gate)` |
| `FR_NFR_RBAC_v1.4_FINAL_TH.xlsx` | `REVISED_FR_V1_4!A24:H25`, `A29:H29`, `A32:H32` (`FR05-V, FR05.1, FR10, FR16`) | Col B = `R2 — อยู่ในแผนส่งมอบ 1 ปี` แต่ Col C (สถานะการเปลี่ยนแปลง) = `DEFERRED` (สีส้มอ่อน `#FFE0B2`) | Col B กับ Col C ขัดแย้งกัน (อยู่ในแผน 1 ปี แต่ติดป้าย `DEFERRED`) และไม่มีการแยกส่วน Text ของ `FR16` ออกจาก Voice/Mixed | High — ความกำกวมระดับ Requirement Inventory และทำให้ `FR16` เสี่ยงกระทบโหมด Text | 1) เปลี่ยน Classification เป็น `R2 Conditional Enhancement (Voice)`<br>2) เพิ่มคอลัมน์กำกับ (`Delivery Classification`, `Activation Condition`, `CR Reference`)<br>3) แยกเงื่อนไขใน `FR16` ให้ Text เป็น Core Committed และ Voice/Mixed เป็น Conditional |
| `FR_NFR_RBAC_v1.4_FINAL_TH.xlsx` | `REVISED_FR_V1_4!A12:H12` (`FR05`) | `[การส่งคำตอบข้อความ] รับและบันทึกคำตอบข้อความอย่างปลอดภัยก่อนส่งให้ AI ประเมิน` | ถูกต้อง แต่ควรยืนยัน Explicit Classification ว่าเป็น `R1 Core Committed` | Low — ยืนยันการไม่ถูกดึงเป็น Optional ตาม Voice | คงเนื้อหา `FR05` เดิม 100% และระบุคอลัมน์ `Delivery Classification = Core Committed (R1)` |
| `FR_NFR_RBAC_v1.4_FINAL_TH.xlsx` | `REVISED_NFR_V1_4!A12:H12` (`NFR18`) | `B12 = R2 — อยู่ในแผนส่งมอบ 1 ปี`, `C12 = MODIFIED`, Private Object Storage สำหรับเสียง | ไม่ได้ระบุ Applicability Condition ว่าบังคับใช้เมื่อ Voice ถูก Activate เท่านั้น | Medium — อาจเข้าใจว่าต้องสร้างและทดสอบ Audio Storage แม้ไม่เปิดใช้ Voice | เพิ่ม Classification/Applicability เป็น `R2 Conditional (Applicable when Voice Activated)` |
| `FR_NFR_RBAC_v1.4_FINAL_TH.xlsx` | `REVISED_NFR_V1_4!A10:H10` (`NFR09`), `A17:H17` (`NFR04`), `A25:H25` (`NFR07`), `A27:H27` (`NFR06`) | `NFR09` แยกเสียงในอนาคต; `NFR04/06/07` ระบุ R1 และ R2 | ข้อความสอดคล้องดี แต่ควรคงความชัดเจนว่า `NFR04/06/07` ใช้กับ R2 Planned ส่วนเสียงอยู่ภายใต้เงื่อนไข R2 Conditional | Low — ป้องกันการตีความข้ามกลุ่ม | คงเนื้อหาเดิมและเพิ่มการอ้างอิง Applicability ตาม CR-001 เฉพาะจุดที่จำเป็น |
| `FR_NFR_RBAC_v1.4_FINAL_TH.xlsx` | `REVISED_RBAC_V1_4!A14:K15`, `A20:K20`, `A26:K26` (`FR05-V, FR05.1, FR10, FR16`) | Col B = `R2 — อยู่ในแผนส่งมอบ 1 ปี`, Col C = `DEFERRED`, Col E–I = `รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1` | ถ้อยคำ *"ระยะอนาคตเท่านั้น"* ขัดกับ Col B (`R2 ในแผน 1 ปี`) และไม่ระบุเงื่อนไข `Voice Readiness Gate` | High — สิทธิ์ RBAC ใน R2 ไม่สะท้อนเงื่อนไข Activation Gate | ปรับเป็น *"R2 Conditional — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์เมื่อผ่าน Voice Readiness Gate"* |
| `FR_NFR_RBAC_v1.4_FINAL_TH.xlsx` | `REVISED_RTM_V1_4!A24:I25`, `A29:I29`, `A32:I32`, `A55:I55`, `A81:I82`, `A87:I87`, `A93:I93` | Col B = `R2 — แผนส่งมอบ 1 ปี`, Col D = `R2-01` (+ `TC-004`), Col I = `PLANNED` | ไม่แยก Delivery Classification ออกจาก Test Execution Applicability (`NOT ACTIVATED` vs `PLANNED`) | Medium — เสี่ยงทำให้ R2-01 ดูเหมือน Blocked/Incomplete หากไม่เปิด Voice | แยกคอลัมน์ Classification/Applicability กำกับแถว Voice ใน RTM ว่า `NOT ACTIVATED` จนกว่าจะผ่าน Gate (คง `TC-004` Deny check เป็น Active) |
| `FR_NFR_RBAC_v1.4_FINAL_TH.xlsx` | `REVISED_SCOPE_V1_4!A3:C6` & `CHANGE_LOG_V1_4!G24:J32` | สีเดิม: `#FFE0B2` = เลื่อน, `#FFCDD2` = นอกขอบเขต, `#E0E0E0` = รอการตัดสินใจ; `CHANGE_LOG` ระบุ `PENDING TEAM APPROVAL` | 1) สีตาม Prompt หัวข้อ 15.3 ชนกับ Legend เดิมของ workbook<br>2) `CHANGE_LOG_V1_4` ยังไม่ซิงก์กับมติ 27 ธ.ค. 2569 | High — หากลงสีโดยไม่แก้ Legend จะสับสนทั้งเล่ม | เสนอ **Option A (แนะนำ)**: คง Legend สีเดิมและใช้สีใหม่ไม่ซ้ำ (เช่น `#E1BEE7` Light Purple) สำหรับ Conditional ใน Workbook ฉบับ `CR001_CANDIDATE` |
| `Proposal_Chapter_1_v1.4_FINAL_TH.md` | หัวข้อ 1.5.1 ตาราง 1.4 (L171), วิธีนับขอบเขต (L178), หัวข้อ 1.5.1.13 (L322–L326), หัวข้อ 1.8 ตาราง 1.14 (L565), หัวข้อ 1.9.2–1.9.3 (L594–L609) | ระบุ `R2 (9 รหัสใหม่)` รวมเสียง/STT โดยไม่มีสถานะ Conditional; หัวข้อ 1.5.1.13 อธิบายเสียงใน R2 แบบประโยคบังคับ (`ผู้ใช้เลือกโหมดข้อความ เสียง หรือผสม`) | ผู้อ่าน/กรรมการสอบข้อเสนออาจเข้าใจว่าต้องส่งมอบระบบเสียงครบใน R2 เพื่อจบโครงงาน | High — กระทบความคาดหวังการตรวจรับและสอบข้อเสนอ | คงวัตถุประสงค์ 1.2 และ RQ1–RQ3 เดิมทั้งหมด; ปรับเฉพาะข้อความในตาราง 1.4, L178, หัวข้อ 1.5.1.13, ตาราง 1.14 และ 1.9 ให้ระบุ `38 Planned + 4 Conditional Voice (Subject to Voice Readiness Gate)` และยุทธศาสตร์ `Text-First, Voice-Ready` |
| `Proposal_Chapter_1_v1.4_FINAL_TH.md` | หัวข้อ 1.5.2 (L365) | `ระยะ R2 ให้ตรวจการแยกเก็บและการลบเสียง (NFR18)` | ไม่ได้ระบุเงื่อนไขการบังคับใช้เมื่อเปิดใช้งาน Voice | Low — ขาด Applicability Condition | ระบุ `(บังคับใช้เมื่ออนุมัติเปิดใช้งาน R2 Voice ตาม Voice Readiness Gate)` |
| `SRS_v1.4_CANDIDATE_TH.md` | หัวข้อ 1.4.3 (L147), หัวข้อ 1.6 (L165), หัวข้อ 2.3 (L264–L286), หัวข้อ 3.2–3.6 (L340–L392), หัวข้อ 3.7.2 (L429–L451) | จัด `FR05-V, FR05.1, FR10, FR16, UC05` เป็น R2 ในแผน 1 ปีและกำหนด `Gate R2` ให้ตรวจความถูกต้อง pipeline STT แบบไม่มีเงื่อนไข | ขาดการจัดกลุ่ม `R2 Conditional Enhancement`, ขาด `FR16` Text vs Voice split rule, และขาด Voice Readiness Gate | High — SRS เป็นสัญญาข้อกำหนดหลักของทีมพัฒนา | ปรับเฉพาะ หัวข้อ 1.4.3, 1.6, 2.3, 3.5–3.6 (`UC05`), หัวข้อ 3.7.2 ให้ระบุ `R2 Conditional Enhancement` และ `FR16` Split Rule อย่างชัดเจน |
| `SRS_v1.4_CANDIDATE_TH.md` | หัวข้อ 4.3–4.4 (L528, L542), หัวข้อ 5.3 (L602), หัวข้อ 6.2 (L634–L635), หัวข้อ 7.2 `NFR18` (L741), หัวข้อ 8 RTM (L801–L880), หัวข้อ 9.3 (L930), หัวข้อ 10.1 (L943) | `NFR18` ระบุ R2 โดยไม่ระบุ Conditional Applicability; RTM ระบุ `R2` รวมกับ R2 Planned; ตาราง 9.3 มีความเสี่ยง STT แต่ยังไม่มีความเสี่ยง Gate / Scope Creep | การตรวจสอบย้อนกลับระหว่าง Text-First กับ Conditional Voice ยังไม่แยกชั้น | Medium — ต้องปรับข้อความกำกับเฉพาะจุดโดยคงโครงสร้างตารางและ ID เดิม | เพิ่มป้าย `R2 Conditional (Voice)` ใน หัวข้อ 4.3, 4.4, 5.3, 6.2, `NFR18`, RTM หัวข้อ 8, Risk หัวข้อ 9.3 และ Roadmap หัวข้อ 10.1 |
| `Architecture_Diagrams_v1.4_CANDIDATE_TH.md` | หัวข้อ 1.2 `ix-usecase-practice.svg` + Mermaid (L107–L122), หัวข้อ 5.1 (L577), หัวข้อ 7 & 7.1 (L635–L680), หัวข้อ 9.1 (L847) | แสดง `UC05 · R2`, `R2 เสียง Cloud และ UI · เพิ่ม 9 รหัส`, Sequence 7.1 และ `คลังเสียงส่วนตัว R2` โดยไม่มีขอบเขต Conditional | อาจสื่อว่าเส้นทางเสียงถูกเปิดใช้งานโดยอัตโนมัติพร้อม R2 Cloud | Medium — ต้องแสดง Optional/Conditional Boundary โดยไม่วาด Diagram ใหม่ทั้งหมด | ใส่ Annotation / Dashed Boundary (`R2 CONDITIONAL — SUBJECT TO APPROVAL`) ใน Mermaid/SVG และคำอธิบายหัวข้อ 1.2, 5.1, 7, 7.1, 9.1 โดยคงโครงสร้าง Diagram เดิม |
| `Testing_and_Traceability_v1.4_CANDIDATE_TH.md` | หัวข้อ 1 (L019), หัวข้อ 1.1 `E3` (L027), หัวข้อ 5.1 `R2-01` (L117), หัวข้อ 5.2 `Gate R2/R3` (L133–L134) | `Gate R2` บังคับผ่าน `R2-01`–`R2-05` + `Audio TTL Check` และ `Gate R3` บังคับ `Regression R1 & R2 100%` | ทำให้ไม่สามารถผ่าน Gate R2/R3 ได้หาก Voice ถูก NO-GO หรือ Deferred | High — ขัดต่อหลักการไม่กระทบ Core และ R3 | แยก Test Applicability (`NOT ACTIVATED` / `NOT APPLICABLE — CONDITION NOT MET` / `DEFERRED` / `NOT RUN` / `PASSED` / `FAILED`), คงรหัส `R2-01` เดิม และปรับ Gate R2/R3 ให้ตรวจ `R2-01` เฉพาะเมื่อเปิดใช้งาน Voice (คงการตรวจ Deny ใน `TC-004` เสมอ) |
| `Research_Methodology_v1.4_CANDIDATE_TH.md` | หัวข้อ 1–2 (L008–L135), หัวข้อ 5 (L225–L241) | เน้นการทดลอง Text A/B/C และมีคำอธิบายความตรงทั่วไป | ยังไม่ระบุ **Text-First Research Boundary** ที่ป้องกันไม่ให้ STT/Voice เข้ามาเป็นเงื่อนไขบังคับของ RQ1–RQ3 และยังไม่มีหัวข้อ STT-related Threats to Validity แยกชัด | Medium — ควรล็อกขอบเขตวิจัยหลักให้ปลอดภัยจากการเปลี่ยนแปลงของ Voice | เพิ่มข้อย่อย `Text-First Research Boundary`, `STT-related Threats to Validity`, `Conditional Voice Validation & Separation of Evaluation Results`, และ `Audio Consent & Privacy` |
| `MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE_TH.md` | Snapshot (L018), หัวข้อ 1.2 (L055), หัวข้อ 3.1 (L133), หัวข้อ 3.3 (L149), หัวข้อ 3.4 (L161), หัวข้อ 4.1–4.4 (L174–L214), หัวข้อ 5 (L233–L238) | สรุปแผน R2 รวมเสียง/STT เป็น 9 รหัสใหม่ในกลุ่มเดียว | ต้องปรับตามเอกสารต้นทางภายหลังเพื่อให้ข้อมูลสอดคล้องกันทั้งชุด | Medium — Master Pack เป็นเอกสารอ้างอิงรวม | ปรับหลังเอกสารต้นทางได้รับอนุมัติ ให้สะท้อน `38 Planned + 4 Conditional Voice` และ `Text-First, Voice-Ready` |
| `Thai_English_Glossary.md` | หัวข้อ 1 (L019–L023), หัวข้อ 6 (L103–L111) | มีคำศัพท์ R2 Voice/STT (`FR05-V, FR05.1, FR10, NFR18`) และ `First delivery` แต่ยังขาดคำศัพท์ Governance ของการควบคุมขอบเขต 11 คำ | ขาดนิยามมาตรฐานของ `Text-First`, `Voice-Ready`, `Conditional Enhancement`, `Planned Enhancement`, `Committed Scope`, `Future Feature`, `Change Request`, `Controlled Scope Amendment`, `Voice Readiness Gate`, `Activation Condition`, `Text Fallback` | Medium — ทำให้การตีความคำศัพท์ข้ามเอกสารไม่เป็นเอกภาพ | เพิ่มคำศัพท์ทั้ง 11 คำและปรับคำอธิบาย `First delivery` (38 Planned + 4 Conditional) ใน หัวข้อ 1, 2, 6 |
| `README.md` (`04_Proposal_Readiness_v1.4/`) | บทนำ (L003) | `R1 Core → R2 Voice/Cloud → R3 ... = 42 FRs` | ยังไม่ได้ระบุสถานะ Conditional ของ Voice | Low — เอกสารสารบัญ | ปรับป้ายกำกับเป็น `R2 Conditional Voice & Planned Cloud/UX` หลังอนุมัติ CR-001 |
| `InterviewX_Proposal_Presentation_Content_v1.0.md` | สไลด์นำเสนอ (57 hits เช่น L180, L310, L320) | เน้นฝึกทั้ง Text และ Voice ร่วมกัน (อ้าง v1.0) | ล้าสมัยจาก v1.4 และอาจทำให้กรรมการสอบข้อเสนอเข้าใจผิดว่า Voice เป็น Core Scope | Medium — กระทบการนำเสนอสอบข้อเสนอ | บันทึกเป็นเอกสารอ้างอิงประวัติศาสตร์หรือปรับสไลด์ให้สอดคล้อง `Text-First, Voice-Ready` ก่อนสอบ |

---

## 5. ข้อค้นพบความไม่สอดคล้องเดิมที่ไม่เกี่ยวกับ Voice (Out-of-Scope Pre-Existing Inconsistencies)

ตามกติกา Controlled Scope Amendment (หัวข้อ 6.2 & 16) ข้อค้นพบต่อไปนี้เป็นความไม่สอดคล้องที่มีอยู่เดิมใน Baseline v1.4 **ห้ามแก้ไขโดยพลการใน CR-001** ให้รายงานแยกให้ผู้รับผิดชอบโครงการพิจารณา:

1. **ความไม่สอดคล้องของตัวเลข `17/10/15` vs `17/9/16`:** `Decision_and_Approval_Pack_TH.md` (L006) และ `Final_Validation_Report_TH.md` (L006) ระบุ `R1 (17) → R2 (10) → R3 (15)` ขณะที่ `REVISED_FR_V1_4`, `Proposal Ch.1`, `SRS`, `Delivery Strategy`, และ `Master Knowledge Pack หัวข้อ 5` พิสูจน์แล้วว่าเป็น `17 / 9 / 16` (เนื่องจากการนับ `FR07` ครั้งแรกที่ R1 และ `FR32.1` ที่ R3). *(เสนอให้แก้ไขเฉพาะตัวเลขใน Decision Pack เมื่ออนุมัติ CR-001 เพื่อไม่ให้ขัดแย้งในตารางสรุปเดียวกับ 38+4)*
2. **สถานะของ `FR13` ใน Open Decision Register:** `Open_Decision_Register_TH.md` (`OD-09`, `AOD-11`) และ `Remaining_Open_Decisions_TH.md` ยังระบุข้อความเดิมว่า `FR13` เป็น "ส่วนเสริม #1" ขณะที่เอกสาร FINAL ทุกฉบับ (`REVISED_FR_V1_4` R31, `SRS`, `Delivery Strategy`) ย้าย `FR13` มาอยู่ใน R2 Planned แล้ว (รายงานแล้วใน `Master Knowledge Pack` L238).
3. **ป้ายสถานะอนุมัติในตาราง `SRS หัวข้อ 2.2–2.3`:** คอลัมน์ "สถานะการอนุมัติ" ใน `SRS` ยังมีป้าย `PENDING TEAM APPROVAL` และ `TEAM DECIDED / READY FOR SIGN-OFF` ทั้งที่ทีมลงนามรับรองแล้วเมื่อ 27 ธ.ค. 2569.
4. **สารบัญ `SRS` vs ชื่อหัวข้อ 2.3:** `SRS` สารบัญ (L053) เขียนว่า `2.3 ข้อกำหนดเชิงหน้าที่กลุ่มรอบ R2: ระบบ AI ขั้นสูงและมือถือ` แต่หัวข้อจริง (L264) เขียนว่า `2.3 ข้อกำหนดเชิงหน้าที่กลุ่มรอบ R2: ระบบ AI ขั้นสูง เสียง และ Cloud`.
5. **สารบัญ `README.md`:** ไม่ได้ลิสต์ `InterviewX_Chapter_2_3_Sprint_Plan_TH.md` และโฟลเดอร์ `diagrams/*.svg` ที่อยู่ใน `01_FINAL_TH/`.
6. **สำเนา Mirror (`InterviewX_ChatGPT_Project_Upload_v1.4/`):** มีไฟล์ที่เหมือนกันทุกไบต์ 10 ไฟล์ ต้องกำหนดนโยบายว่าจะซิงก์พร้อม Stage 8 หรือคงเป็น Baseline Snapshot.

**ขอบเขตของข้อค้นพบข้างต้น** ตำแหน่งบรรทัดและถ้อยคำในตารางเป็นหลักฐานจากไฟล์ฐาน ณ เวลาตรวจ เมื่อตรวจฉบับแก้ไขให้ค้นตามรหัสข้อกำหนดหรือหัวข้อ เนื่องจากเลขบรรทัดเปลี่ยนได้ ดู [รายการไฟล์ที่มีคู่เทียบและผลทวน](../08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Final_Delivery_Package_Summary_TH.md)

## 6. วิธีตรวจข้อค้นพบซ้ำเมื่อเปลี่ยนรุ่นเอกสาร

เริ่มจากข้อความที่มีผลต่อการตัดสินใจ เช่น “ต้องผ่าน R2-01 ก่อนปิด R2” แล้วอ่านหัวตารางและเงื่อนไขในย่อหน้าข้างเคียงด้วย หากเป็นคำอธิบายฐานเดิมให้เก็บไว้ในประวัติ หากเป็นเกณฑ์ตรวจรับปัจจุบัน ให้ตรวจว่าระบุกรณีที่ได้รับอนุมัติให้พัฒนา Voice แล้วหรือยัง

| จุดสุ่มตรวจ | ความคลาดเคลื่อนที่ต้องเปิดประเด็น | หลักฐานสำหรับปิดประเด็น |
|---|---|---|
| UC05 ในภาพและคำบรรยาย | ภาพแสดงทางเลือกบังคับแม้ผู้ใช้พิมพ์ข้อความ | ภาพรุ่นเดียวกับเอกสารและเส้นทางส่งข้อความที่ไม่ผ่าน UC05 |
| FR16 ในรายการสิทธิ์และ RTM | อ่านสถานะปิดของ Voice เป็นการปิด Text ด้วย | ค่า F26 ในชีต RBAC เทียบกับผลทดสอบผู้ใช้ที่ลงทะเบียน |
| รายงานสรุปกับทะเบียนทดสอบ | นับการทบทวนเอกสารเป็นผลทดสอบระบบ | แยกรุ่นเอกสาร วันที่รันทดสอบ และลิงก์หลักฐานจริงออกจากกัน |

บันทึกชื่อไฟล์ หัวข้อ ข้อความเดิม ข้อเสนอแก้ ผู้ตรวจ และผลตรวจซ้ำต่อข้อ หากยังระบุรุ่นที่ตรวจไม่ได้ ให้คงประเด็นไว้เพื่อขอหลักฐานเพิ่มเติม

