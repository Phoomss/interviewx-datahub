# แผนการปรับปรุงเอกสารแบบควบคุม (Stage 6: Controlled Document Revision Plan — `CR-001`)

| รายการกำกับเอกสาร | รายละเอียด |
|---|---|
| **รหัสเอกสาร** | `IX-v1.4-CR001-REVPLAN-E` (Deliverable E) |
| **สถานะเอกสาร** | `DRAFT — PENDING PROJECT OWNER APPROVAL` |
| **อ้างอิงคำขอเปลี่ยนแปลง** | `CR-001` (`Text-First, Voice-Ready` / `R2 Conditional Enhancement`) |
| **หลักการแก้ไข** | **Minimum Necessary Change** — รักษาไฟล์ต้นฉบับ 100% แก้ไขเฉพาะส่วนที่เกี่ยวข้องเมื่อได้รับอนุมัติเข้าสู่ Stage 8 เท่านั้น |
| **ผู้ควบคุมแผน** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (PM & Tech Lead) |
| **วันที่จัดทำ** | 2026-12-30 |

---

## 1. กติกาการควบคุมรุ่นและชื่อไฟล์ใน Stage 8 (Version Control & Candidate Naming Rules)

เมื่อได้รับอนุมัติให้ดำเนินการ Stage 8 แล้ว **ห้ามแก้ไขทับไฟล์ต้นฉบับใน `01_FINAL_TH/`, `02_Governance_and_Approval_TH/`, `04_Archive_Superseded_and_Full_Workbook_TH/`** และ **ห้ามเปลี่ยนรุ่นเป็น `v1.5` โดยไม่ได้รับอนุมัติ** ให้สร้างฉบับ Candidate ดังนี้:

- **ไฟล์ Markdown:** `[Original_Name_without_suffix]_v1.4_CR001_CANDIDATE_TH.md` (หรือคงรูปแบบที่มี `v1.4` แล้วเติม `_CR001_CANDIDATE_TH` ก่อนนามสกุลไฟล์)
- **ไฟล์ Excel ใช้งานจริง:** `InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` *(คัดลอกจาก `InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx` — คงไฟล์เดิม `FINAL_TH.xlsx` และ Archive 23 แผ่นงาน `CANDIDATE_TH.xlsx` ไว้โดยไม่แตะต้อง)*
- **บันทึกการแก้ไข:** จัดทำ Before/After Diff และ Change Log ครบทุกจุดที่แก้ไขใน Stage 8

---

## 2. แผนการแก้ไขเฉพาะจุดตามรายการเอกสาร (Targeted Revision Plan: หัวข้อ 13.1–13.10)

### 13.1 `InterviewX_v1.4_Decision_and_Approval_Pack_TH.md`

| ส่วนที่แก้ไข (ตำแหน่งจริง) | แนวทางการแก้ไข | ส่วนที่ต้องคงเดิม (ห้ามแก้) |
|---|---|---|
| บทนำ (L006) | ปรับตัวเลขจาก `R2 (10 FRs) → R3 (15 FRs)` เป็น `R2 (9 FRs: 5 Planned + 4 Conditional Voice) → R3 (16 FRs) = 42 FRs (38 Planned + 4 Conditional Voice)` และเพิ่ม Cross-reference ไปยัง `CR-001` | ลายมือชื่อทีม 5 คน วันที่ `27 ธ.ค. 2569` |
| ตารางหมวด 1 / ท้ายเอกสาร | เพิ่มหัวข้อ **"คำขอเปลี่ยนแปลงที่อยู่ระหว่างพิจารณา (Controlled Amendment: CR-001)"** ระบุ Classification, Voice Readiness Gate และช่องอนุมัติ `CR-001` แยกต่างหาก | แถวมติ `OD-02`, `OD-07`–`OD-11`, `AOD-04`–`AOD-10` เดิมทั้งหมด และหมวด 2–4 |

### 13.2 `InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md`

| ส่วนที่แก้ไข (ตำแหน่งจริง) | แนวทางการแก้ไข | ส่วนที่ต้องคงเดิม |
|---|---|---|
| หัวข้อ 1 ตารางเส้นทางส่งมอบ (L015, L020) | แยกกลุ่ม R2 (9 รหัสใหม่) เป็น **Planned (5 FRs: `FR03, FR06, FR09, FR12, FR13`)** และ **Conditional Enhancement (4 FRs: `FR05-V, FR05.1, FR10, FR16[Voice/Mixed]`)**; แสดงยอด `38 Planned + 4 Conditional Voice = 42 Max` ใต้ยุทธศาสตร์ `Text-First, Voice-Ready` | โครงสร้าง 3 ระยะ 12 เดือน, P0, R1 (17 FRs), R3 (16 FRs), `FR15-M` (`OD-02`) |
| หัวข้อ 1.1 ตารางแมป (L029–L030) และ หัวข้อ 2.3 (L058–L064) | แยก `R2-01` และ STT/Voice ออกจากเกณฑ์บังคับผ่าน `Gate R2` (ตรวจเฉพาะเมื่อ Voice ผ่าน Gate แล้ว) | เนื้อหา หัวข้อ 2.1 (P0), หัวข้อ 2.2 (R1), หัวข้อ 2.4 (R3), หัวข้อ 2.5 (`FR15-M`) |
| หัวข้อ 4 (L108, L128–L141, L150) และ หัวข้อ 5.1–5.2 (L168–L177) | ใส่ป้าย Conditional ใน Critical Path และแผนรายเดือน; ผสาน หัวข้อ 4.3 ขั้นที่ 3 เข้ากับ **Two-Tier Voice Readiness Gate (`VG-01`–`VG-08`, `GO / NO-GO / PARTIAL GO`)** | โครงสร้างทีม Dual Leadership 5 คน และ Dual PR Review Rules (หัวข้อ 5.3) |

### 13.3 `InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx` → `..._CR001_CANDIDATE_TH.xlsx`

**หลักการรักษาโครงสร้าง Workbook:**
- คงทั้ง 6 Worksheets (`REVISED_SCOPE_V1_4`, `REVISED_FR_V1_4`, `REVISED_NFR_V1_4`, `REVISED_RBAC_V1_4`, `REVISED_RTM_V1_4`, `CHANGE_LOG_V1_4`), Requirement IDs (43 FR / 24 NFR / 33 RBAC / 100 RTM), คอลัมน์เดิม และ Formatting เดิมทั้งหมด (จากการตรวจสอบจริง Workbook ฉบับ `FINAL_TH.xlsx` ไม่มี Formulas, Data Validation, Conditional Formatting, Named Ranges, Hyperlinks หรือ Comments จึงไม่มีความเสี่ยงทำลายสูตร).

**การวิเคราะห์การเพิ่มคอลัมน์ (หลีกเลี่ยงการซ้ำซ้อนกับข้อมูลเดิม):**
- ใน `REVISED_FR_V1_4`, `REVISED_NFR_V1_4`, `REVISED_RBAC_V1_4` มีคอลัมน์ D (`สถานะการอนุมัติ`) อยู่แล้ว จึง **ไม่ควรเพิ่มคอลัมน์ `Approval Status` ซ้ำ**
- **คอลัมน์ที่เสนอเพิ่ม (ต่อท้ายคอลัมน์เดิมเพื่อไม่กระทบตำแหน่งอ้างอิง A–H/K):**
  1. `Delivery Classification` (`Core Committed` / `Planned Enhancement` / `Conditional Enhancement` / `Future / Stretch`)
  2. `Activation Condition` (เช่น `Voice Readiness Gate (VG-01..VG-08)` สำหรับ Voice rows; `N/A — Always Active in Release` สำหรับกลุ่มอื่น)
  3. `CR Reference` (`CR-001` สำหรับแถวที่ปรับตาม CR-001)
  4. ใน `REVISED_RTM_V1_4` เพิ่ม `Execution Applicability` แยกจาก `สถานะการดำเนินการ` (`PLANNED`) เพื่อระบุ `NOT ACTIVATED` สำหรับ `R2-01` โดยไม่ลบ `PLANNED`

**ประเด็นสำคัญที่ต้องให้ PM ตัดสินใจก่อนลงสี (Color Legend Conflict Analysis):**
จากการตรวจ Workbook จริง พบว่าระบบสีเดิมใน `REVISED_SCOPE_V1_4!A3:C6` ใช้ความหมายต่างจากตารางสีใน Prompt หัวข้อ 15.3 ดังนี้:

| สี (RGB) | ความหมายเดิมใน `REVISED_SCOPE_V1_4!A3:C6` | ความหมายที่เสนอใน Prompt หัวข้อ 15.3 | สถานะ |
|---|---|---|---|
| Yellow (`#FFF9C4`) | แก้ไข (Modified) | Modified Cell | **ตรงกัน** |
| Light Green (`#C8E6C9`) | เพิ่ม (Added) | Added Content | **ตรงกัน** |
| **Light Orange (`#FFE0B2`)** | **เลื่อน (Deferred)** | **Conditional Classification** | **ชนกัน!** |
| **Light Gray (`#E0E0E0`)** | **รอการตัดสินใจ (Pending Decision)** | **Deferred or Future Classification** | **ชนกัน!** |
| **Light Red (`#FFCDD2`)** | **นอกขอบเขต (Out of Scope)** | **Proposed Conflict Requiring Review** | **ชนกัน!** |

**ทางเลือกที่เสนอให้ นรงศ์ศักดิ์ พิจารณา (ห้ามเลือกเองโดยไม่แจ้ง):**
- **Option A (แนะนำ — Zero Collision):** รักษา Color Legend เดิมใน `REVISED_SCOPE_V1_4!A3:C6` 100% เพื่อไม่ให้สับสนกับประวัติ `v1.3/v1.4` และเพิ่มสีใหม่ 1 สีที่ไม่ซ้ำเดิมคือ **Light Purple (`#E1BEE7`) = `Conditional Classification (CR-001)`** พร้อมป้ายข้อความชัดเจน และบันทึก Legend เพิ่มใน `CHANGE_LOG_V1_4`.
- **Option B:** ใช้สีตามตารางในหัวข้อ 15.3 (Yellow, Light Green, Light Orange, Light Gray, Light Red) เฉพาะในคอลัมน์ใหม่ของ `CR-001` และใน `CHANGE_LOG_V1_4` พร้อมเขียนหมายเหตุแยกระหว่าง Legend เดิมของ v1.3 กับ Legend ของ CR-001.

### 13.4 `InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md`

| ส่วนที่แก้ไข (ตำแหน่งจริง) | แนวทางการแก้ไข | ส่วนที่ต้องคงเดิม |
|---|---|---|
| หัวข้อ 1.5.1 ตารางที่ 1.4 (L171) & วิธีนับขอบเขต (L178) | แยก `R2` เป็น `5 Planned + 4 Conditional Voice (Subject to Voice Readiness Gate)` และระบุสูตร `38 Planned + 4 Conditional Voice = 42 Max` | ชื่อโครงงาน, หัวข้อ 1.1 (สถิติสำรวจ n=102), **หัวข้อ 1.2 วัตถุประสงค์**, **หัวข้อ 1.3 คำถามวิจัย RQ1–RQ3**, หัวข้อ 1.4 นิยามหลัก |
| หัวข้อ 1.5.1.13 (L322–L326) & หัวข้อ 1.5.2 (L365) | ปรับถ้อยคำเปิดหัวข้อ 1.5.1.13 ให้ชัดเจนว่าเงื่อนไขทั้งหมดด้าน Voice (`FR05-V/05.1/10/16`) และ `NFR18` ทำงาน **เฉพาะเมื่อผ่าน Voice Readiness Gate** และระบุ `FR16` Text Fallback | รายละเอียด `FR05-V/05.1/10/16` และ `FR03/06/09/12/13` ในแง่นิยามความสามารถ |
| หัวข้อ 1.5.6 ข้อจำกัด (L540–L546) | เพิ่มหมายเหตุข้อจำกัดด้าน Voice ว่าอยู่ในขอบเขต R2 Conditional และความสำเร็จของงานวิจัยหลักไม่ขึ้นกับ Voice/STT | ข้อจำกัด Colab/ngrok และการตีความผลวิจัย |
| หัวข้อ 1.6 (L549–L552), หัวข้อ 1.8 ตาราง 1.14 (L565), หัวข้อ 1.9 (L594–L609) | ปรับคำอธิบายประโยชน์จาก Voice และตาราง 1.14/1.9 ให้ระบุป้าย `(Conditional — ขึ้นกับ Voice Readiness Gate)` | ทีม 5 คน, Dual Leadership, เอกสารอ้างอิงวิชาการ |

### 13.5 `InterviewX_SRS_v1.4_CANDIDATE_TH.md`

| ส่วนที่แก้ไข (ตำแหน่งจริง) | แนวทางการแก้ไข | ส่วนที่ต้องคงเดิม |
|---|---|---|
| ข้อมูลกำกับ (L029), หัวข้อ 1.4.3 (L147), หัวข้อ 1.6 (L165) | เพิ่ม `Text-First, Voice-Ready` และแยก `R2 Planned (5) + R2 Conditional Voice (4)` และ `Voice Readiness Gate` | ชื่อเรื่อง, สารบัญโครงสร้างหลัก, หัวข้อ 1.1–1.3 |
| หัวข้อ 2.3 (L264–L286) | ปรับ Classification ของ `FR05-V, FR05.1, FR10, FR16` เป็น `R2 Conditional Enhancement`; แยกเงื่อนไข Text vs Voice/Mixed ใน `FR16`; คง `FR10` Speech Metrics ตามเดิม | R1 Core (หัวข้อ 2.2), R3 Sandbox/Portal (หัวข้อ 2.4), `FR15-M` (`OD-02`) |
| หัวข้อ 3.2, 3.5–3.7.2 (`UC05`), หัวข้อ 4.3–4.4, 5.3, 6.2 | ติดป้าย `R2 Conditional (Subject to Voice Readiness Gate)` กำกับ `UC05`, Sequence 3.7.2, และช่อง Voice ในตารางสิทธิ์/ERD/UI | `UC01–UC04`, `UC06–UC11`, กฎบัตร 7 ประการ |
| หัวข้อ 7.2 (`NFR18` L741), หัวข้อ 8 RTM (L801–L880), หัวข้อ 9.3 (L930), หัวข้อ 10.1 (L943) | เพิ่ม Applicability Condition ใน `NFR18`, คอลัมน์/ป้าย Conditional ใน RTM หัวข้อ 8, ความเสี่ยง Gate ใน หัวข้อ 9.3, และ Roadmap หัวข้อ 10.1 | รหัส `FR/NFR/RBAC` ทั้ง 100 รายการ |

### 13.6 `InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md` (+ `diagrams/ix-usecase-practice.svg`)

| ส่วนที่แก้ไข (ตำแหน่งจริง) | แนวทางการแก้ไข | ส่วนที่ต้องคงเดิม |
|---|---|---|
| หัวข้อ 1.2 `ix-usecase-practice.svg` และ Mermaid (L107–L122) | เพิ่มป้ายข้อความ / Dashed Box `R2 CONDITIONAL — SUBJECT TO APPROVAL` บน `UC05 · R2` และ `ถอดเสียงเป็นข้อความ` (ไม่วาด Diagram ใหม่ทั้งหมด) | `UC01–UC04`, โครงสร้าง `Fig 1.1` Text Pipeline, `Fig 2.2`–`2.6`, `Fig 3.2`–`3.4` |
| หัวข้อ 5.1 (L577), หัวข้อ 7 & 7.1 (L635–L680), หัวข้อ 9.1 (L847) | ใส่ Note/Dashed Subgraph `R2 CONDITIONAL — SUBJECT TO APPROVAL` บน `Fig 7.1` และ `คลังเสียงส่วนตัว R2` ใน `Fig 9.1` | ERD และ Sequence ทั้งหมดที่ไม่ใช่ Voice |

### 13.7 `InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md`

| ส่วนที่แก้ไข (ตำแหน่งจริง) | แนวทางการแก้ไข | ส่วนที่ต้องคงเดิม |
|---|---|---|
| บทนำ, หัวข้อ 1 (L019), หัวข้อ 1.1 `E3` (L027) | แยกประเภทงาน (`Conditional`) มติเลื่อน (`DEFERRED`) การบังคับใช้ (`NOT ACTIVATED` หรือ `NOT APPLICABLE — CONDITION NOT MET`) และผลรัน (`PLANNED`, `NOT RUN`, `BLOCKED`, `PASSED`, `FAILED`) | สายทดสอบหลัก, `TC-001`–`TC-025`, `AI-C01`–`GOV-C01` |
| หัวข้อ 5.1 `R2-01` (L117) & หัวข้อ 5.2 `Gate R2/R3` (L133–L134) | คงรหัส `R2-01` เดิม; เพิ่มสถานะ `NOT ACTIVATED` จนกว่าจะผ่าน Gate; ปรับ Gate R2/R3 ให้ `R2-01` และ Audio TTL เป็น Conditional ในขณะที่ **`TC-004` (Deny Voice routes)** ยังคงเป็น Mandatory | รหัส `R2-02`–`R2-05`, `R3-01`–`R3-04`, Defect Severity `S1–S4`, หัวข้อ 5.3 |

### 13.8 `InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md`

| ส่วนที่แก้ไข | แนวทางการแก้ไข | ส่วนที่ต้องคงเดิม |
|---|---|---|
| หัวข้อ 1–2 (เพิ่มข้อย่อยใหม่เฉพาะจุด) | เพิ่ม 1) **Text-First Research Boundary** (RQ1–RQ3 ใช้ Text ล้วน; Voice ไม่ใช่เงื่อนไขความสำเร็จงานวิจัยหลัก), 2) **STT-related Threats to Validity**, 3) **Conditional Voice Validation & Separation of Evaluation Results** (ห้ามปะปนผล Voice กับ Text) | หัวข้อ 1.1–1.2, 2.1–2.5, หัวข้อ 3 (`C01–C15`), หัวข้อ 4 (Rubric 5 มิติ) |
| หัวข้อ 5 (L228–L241) | เพิ่มข้อความกำกับความยินยอมไฟล์เสียง (`FR05.1`) และสิทธิ์ `AOD-07` แยกเฉพาะกรณีที่ Voice ผ่าน Gate แล้ว | เมทริกซ์ความยินยอม 4 ข้อและ Withdrawal Runbook |

### 13.9 `InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE_TH.md`

- **ลำดับการแก้ไข:** ปรับ **เป็นลำดับท้ายๆ หลังจากเอกสารต้นทาง (หัวข้อ 13.1–13.8) ได้รับการตรวจสอบและแก้ไขแล้ว** เพื่อให้ Master Knowledge Pack สะท้อนข้อมูลจริงจากต้นทาง (Snapshot L018, หัวข้อ 1.2, 3.1, 3.3, 3.4, 4.1–4.4, 5).

### 13.10 `InterviewX_v1.4_Thai_English_Glossary.md`

- เพิ่มคำศัพท์ทั้ง **11 คำ** ที่กำหนดใน หัวข้อ 13.10 ลงใน หัวข้อ 1, 2, และ หัวข้อ 6 ได้แก่:
  1. `Text-First` (เน้นข้อความเป็นแกนหลักก่อน)
  2. `Voice-Ready` (โครงสร้างพร้อมต่อยอดเสียงเมื่อผ่านเกณฑ์)
  3. `Conditional Enhancement` (ส่วนเสริมที่มีเงื่อนไขการเปิดใช้)
  4. `Planned Enhancement` (ส่วนเสริมตามแผนที่วางไว้)
  5. `Committed Scope` (ขอบเขตที่ผูกพันต้องส่งมอบ)
  6. `Future Feature` (ความสามารถในระยะอนาคต)
  7. `Change Request` (คำขอเปลี่ยนแปลงภายใต้การควบคุม)
  8. `Controlled Scope Amendment` (การปรับขอบเขตแบบควบคุมโดยไม่รื้อ Baseline)
  9. `Voice Readiness Gate` (ด่านตรวจความพร้อมก่อนเปิดใช้ระบบเสียง)
  10. `Activation Condition` (เงื่อนไขการเปิดใช้งาน)
  11. `Text Fallback` (การสำรองกลับสู่โหมดพิมพ์ข้อความเมื่อ STT ขัดข้องหรือไม่ได้เปิดใช้เสียง)

---

## 3. แนวทางจัดการเอกสารเพิ่มเติมและสำเนาคู่ขนาน (Additional & Mirror Documents)

| เอกสาร | การดำเนินการที่เสนอหลังอนุมัติ `CR-001` |
|---|---|
| `InterviewX_v1.4_Open_Decision_Register_TH.md` & `Remaining_Open_Decisions_TH.md` | เพิ่มแถวอ้างอิง `CR-001` (และบันทึกข้อสังเกต Out-of-scope เดิมเรื่อง `FR13` แยกต่างหากหาก PM อนุมัติให้ซิงก์) |
| `InterviewX_v1.4_Final_Validation_Report_TH.md` | บันทึกใน Stage 9–10 หลังเสร็จสิ้นการแก้ไข Candidate Docs |
| `docs/04_Proposal_Readiness_v1.4/README.md` | อัปเดตสารบัญเมื่อฉบับ Candidate พร้อมให้ทีมใช้อ้างอิง |
| `InterviewX_ChatGPT_Project_Upload_v1.4/` (10 ไฟล์) | รอคำสั่งจาก PM ว่าจะอัปเดตสำเนา Upload พร้อม Stage 8 หรือคงเป็น Baseline Snapshot เดิม |
| `05_English_Reference/` (20 ไฟล์) | ไม่แก้ไขในรอบไทย `CR-001` เว้นแต่ PM สั่งซิงก์ฉบับภาษาอังกฤษเพิ่มเติม |
| `InterviewX_Proposal_Presentation_Content_v1.0.md` | แนะนำให้ทีมปรับสไลด์ให้สอดคล้อง `Text-First, Voice-Ready` ก่อนวันสอบข้อเสนอ |
| `001_core.sql`, `physical-erd.md`, `public-v1.openapi.yaml` | **ไม่ต้องแก้ไข** (ออกแบบ Additive/Optional สอดคล้อง `Voice-Ready` อยู่แล้ว) |

---

## 4. ลำดับการดำเนินการใน Stage 8 และรายการตรวจ Stage 9 (หากได้รับอนุมัติ)

1. **ลำดับแก้ไข Stage 8:** (1) `CR-001` Status → (2) `FR_NFR_RBAC Excel Candidate` → (3) `Decision Pack` + `Delivery Strategy` → (4) `Proposal Ch.1` + `SRS` + `Testing` + `Research Methodology` + `Architecture Diagrams` + `Glossary` → (5) `Master Knowledge Pack` (ซิงก์หลังสุด).
2. **Stage 9 Consistency Validation:** ตรวจสอบ 16 หัวข้อตาม หัวข้อ 16 (ไม่ระบุ Voice เป็น Mandatory, ไม่นับ Conditional เป็น Committed, Text Pipeline ไม่พึ่งพา STT, คง ID เดิมทั้งหมด, ไม่มีข้อมูลอนุมัติหรือผลทดสอบสมมติ).

## เกณฑ์ทบทวนก่อนเผยแพร่สำเนารอบถัดไป

| ลำดับ | วิธีตรวจ | กรณีที่ต้องส่งกลับแก้ |
|---|---|---|
| 1. ตรึงต้นทาง | บันทึกรุ่นและรายชื่อไฟล์ฐาน เก็บ Diff ครั้งก่อนพร้อมวันที่ | ไม่ทราบว่าเทียบกับฐานใด หรือแก้ใน FINAL โดยตรง |
| 2. ตรวจการอ้างข้ามไฟล์ | เปิดลิงก์จาก Master ไป SRS จาก SRS ไป Testing และจาก Architecture ไป SVG หลังคัดลอกทั้งชุด | ปลายทางเป็นไฟล์คนละรุ่น หรือต้องอาศัยพาธเครื่องผู้จัดทำ |
| 3. กระทบยอด | ตรวจรายการรหัสกับ Excel และทวนข้อความ GO ทั้งด่านพัฒนาและด่านเปิดใช้ | ยอดเท่ากันแต่รหัสต่างกัน หรืออนุมานว่าผ่านด่านหนึ่งแล้วเปิดใช้ได้ |
| 4. ส่งต่อ | ทำสำเนาจากรุ่นที่ตรวจแล้ว เปรียบเทียบเนื้อหาอีกครั้งหลังจัดชุด | สำเนาภายนอกยังเป็นฉบับก่อนแก้ หรือขาดไฟล์ที่ลิงก์ไปถึง |

หากพบความคลาดเคลื่อนหลังส่งต่อ ให้ระบุชื่อสำเนาที่ได้รับผลกระทบ แจ้งรุ่นที่ควรใช้ในบันทึกการแก้ไข และตรวจซ้ำเฉพาะจุดที่เปลี่ยนพร้อมเส้นทางอ้างอิงที่เกี่ยวข้อง

