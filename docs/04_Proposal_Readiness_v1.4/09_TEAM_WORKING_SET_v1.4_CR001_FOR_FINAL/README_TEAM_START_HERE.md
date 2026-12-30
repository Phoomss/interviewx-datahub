# คู่มือชุดเอกสารทำงานสำหรับทีม (`09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL`)

> **ประกาศถึงทีม InterviewX ทุกคน — โปรดใช้ชุดเอกสารในโฟลเดอร์ [`./01_UPDATED_USE_THIS_VERSION/`](./01_UPDATED_USE_THIS_VERSION/) เป็นเวอร์ชันอ้างอิงหลักสำหรับจัดทำเอกสาร Final**
>
> - **รุ่นเอกสาร (Version):** `v1.4 CR-001 CANDIDATE` (รอบขยายรายละเอียดล่าสุด `2026-12-30 09:11`, ยุทธศาสตร์ **`Text-First, Voice-Ready`**)
> - **สถานะธรรมาภิบาล (Governance Status):** **`TEAM APPROVED (30 ธ.ค. 2569 / 2026-12-30) · PENDING ADVISOR SIGN-OFF`** *(คณะผู้จัดทำตรวจสอบและอนุมัติครบทั้ง 5 คนแล้วเพื่อใช้เป็นฐานจัดทำเอกสาร Final; ยังคงรออนุมัติและลงนามจริงจากอาจารย์ที่ปรึกษาและยัง **ไม่ใช่** `v1.5`)*
> - **กฎคุ้มครอง Baseline:** **ห้ามแก้ไข ลบ หรือเขียนทับไฟล์ต้นฉบับใน [`../01_FINAL_TH/`](../01_FINAL_TH/) และ [`../02_Governance_and_Approval_TH/`](../02_Governance_and_Approval_TH/)** โดยเด็ดขาด

---

## 1. ตัวเลขและกฎมาตรฐานเดียวที่ทุกคนต้องใช้ตรงกันในเอกสาร Final

ก่อนเขียนบทที่ 2–3, ทำแผนภาพ, ปรับ Wireframe/Prototype, ออกแบบ API/DB, เขียน Test Case หรือเตรียมสไลด์ Final ให้ทุกคนยึดตัวเลขและเงื่อนไขชุดเดียวกันดังนี้:

| หัวข้อ | ค่ามาตรฐานที่ต้องใช้ตรงกัน (`v1.4 CR-001 CANDIDATE`) | อ้างอิง |
|---|---|---|
| **Total FR Inventory** | **43 FRs** (`42 FRs` ในแผน 1 ปี + `1 FR` Stretch Bonus คือ `FR15-M` ตามมติ `OD-02`) | `REVISED_FR_V1_4` |
| **การแบ่งจำนวนรายระยะ (First-Delivery Counting Rule)** | **R1 = 17 FRs** · **R2 = 9 FRs** (`5 Planned + 4 Conditional Voice`) · **R3 = 16 FRs** (`รวม 42 FRs`) | `REVISED_FR_V1_4`, `Proposal Ch.1` |
| **Planned Delivery (ส่งมอบตามแผนหลัก)** | **38 FRs** (`17 R1 Committed + 5 R2 Planned [FR03, FR06, FR09, FR12, FR13] + 16 R3 Planned`) | `Delivery Strategy หัวข้อ 1.1` |
| **R2 Conditional Voice (ทำเมื่อผ่าน Gate เท่านั้น)** | **4 FRs** (`FR05-V`, `FR05.1`, `FR10`, `FR16 [Voice/Mixed]`) + `NFR18` (Audio Storage Privacy Conditional) | `CR-001`, `SRS หัวข้อ 2.3` |
| **Maximum Delivery (เมื่อเปิดใช้ Voice)** | **42 FRs** (+ `FR15-M` Stretch Bonus = `43 FRs Inventory`) | `Proposal Ch.1 หัวข้อ 1.5` |
| **กฎแยกเงื่อนไข `FR16` (Split-Condition Rule)** | โหมด **Text** ยังเป็น **Core Committed (`FR05` / `Text Fallback`)**; เฉพาะการสลับเป็น **Voice / Mixed Mode** เป็น `Conditional` | `SRS`, `Excel FR16` |
| **สถานะ Test Case สำคัญ** | `TC-004` (RBAC ปิดกั้นเส้นทาง Voice) = **ACTIVE / MANDATORY**; `R2-01` (ทดสอบระบบเสียงเชิงบวก) = **`NOT ACTIVATED`** จนกว่า `Voice Readiness Gate` จะได้มติ `GO` | `Testing หัวข้อ 5–6` |
| **Voice Readiness Gate** | `VG-01` ถึง `VG-08` แบ่ง 2 ระดับ (`Development Authorization Gate` และ `Release Acceptance Gate`) ตัดสินแบบ `GO / NO-GO / PARTIAL GO` | `Delivery Strategy หัวข้อ 4.4` |
| **วัตถุประสงค์และคำถามวิจัย** | **หัวข้อ 1.2 วัตถุประสงค์** และ **หัวข้อ 1.3 คำถามวิจัย (`RQ1–RQ3`) คงเดิม 100%** — งานวิจัยหลักวัดผลจาก **Text-Based AI Evaluation** ไม่ผูกความสำเร็จกับ Voice/STT | `Proposal Ch.1 หัวข้อ 1.2–1.3` |

---

## 2. ตารางเอกสารที่อัปเดตแล้ว — ให้ทีมใช้ชุดนี้ (`./01_UPDATED_USE_THIS_VERSION/`)

ชุดนี้คัดลอกตรง (byte-for-byte) จากต้นทางล่าสุดรอบขยายรายละเอียด `2026-12-30 09:11` (`07_CR001_CANDIDATE_TH/` และ `docs-interviex/13_Present/`): **11 เอกสาร + 1 SVG ที่อัปเดต** *(และรวม SVG คู่เทียบอีก 2 ไฟล์ใน `./01_UPDATED_USE_THIS_VERSION/diagrams/` เพื่อให้ลิงก์รูปภาพในเอกสารสถาปัตยกรรมใช้งานได้สมบูรณ์)*

| # | เอกสารเวอร์ชันใหม่ที่ต้องใช้ (`01_UPDATED_USE_THIS_VERSION/`) | แทนที่ต้นฉบับเดิม | สรุปสิ่งที่ปรับและขยายรายละเอียด (`2026-12-30 09:11`) |
|---:|---|---|---|
| 1 | [InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md](./01_UPDATED_USE_THIS_VERSION/InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md) | [`01_FINAL_TH/InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md`](../01_FINAL_TH/InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md) | ปรับ หัวข้อ 1.1, 1.5–1.9 เป็น `38 Planned + 4 Conditional Voice`; **คง หัวข้อ 1.2–1.3 เดิม 100%**; รอบ `09:11` เพิ่มหัวข้อ `คำอธิบายขอบเขตผ่านสถานการณ์ใช้งาน` |
| 2 | [InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md](./01_UPDATED_USE_THIS_VERSION/InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md) | [`01_FINAL_TH/InterviewX_SRS_v1.4_CANDIDATE_TH.md`](../01_FINAL_TH/InterviewX_SRS_v1.4_CANDIDATE_TH.md) | แยก `R2 Planned` vs `R2 Conditional Voice` ใน หัวข้อ 1.4, 2.1, 2.3, `UC05`, หัวข้อ 3.7.2, `NFR18`, API/ERD, RTM, Roadmap; รอบ `09:11` เพิ่ม `รายละเอียดประกอบข้อกำหนด FR05 และ FR16 สำหรับตรวจรับรายโหมด` |
| 3 | [InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md](./01_UPDATED_USE_THIS_VERSION/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md) | [`01_FINAL_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md`](../01_FINAL_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md) | แยกตารางส่งมอบ `38 + 4`; เพิ่ม หัวข้อ 4.4 `Voice Readiness Gate (VG-01..VG-08)` 2 ระดับ; รอบ `09:11` เพิ่มหมวด 6 `วิธีจัดแผนส่งมอบตามมติของแต่ละด่าน` |
| 4 | [InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md](./01_UPDATED_USE_THIS_VERSION/InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md) | [`01_FINAL_TH/InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md`](../01_FINAL_TH/InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md) | คง Core Text Pipeline เดิม; ติดป้าย `R2 CONDITIONAL — SUBJECT TO APPROVAL` บนเส้นทางเสียง/STT/Audio Retention (หัวข้อ 1.2, 5.1, 7.1, 7.6, 9.1); รอบ `09:11` เพิ่ม `แนวทางตรวจเส้นทางข้อมูลเมื่อบริการเสียงขัดข้อง` |
| 5 | [InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md](./01_UPDATED_USE_THIS_VERSION/InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) | [`01_FINAL_TH/InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md`](../01_FINAL_TH/InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md) | คงรหัส `TC-001..TC-025` และ `R2-01..R3-04` ครบ; กำหนด `TC-004` Mandatory และ `R2-01` เป็น `NOT ACTIVATED`; รอบ `09:11` เพิ่มหมวด 6 ขั้นตอนทดสอบกรณี `PARTIAL GO`, `Voice ปิด`, และ `R2-01` ในสภาพแวดล้อมควบคุม |
| 6 | [InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md](./01_UPDATED_USE_THIS_VERSION/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md) | [`01_FINAL_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md`](../01_FINAL_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md) | เพิ่ม หัวข้อ 1.3 ขอบเขต `Text-First` และการแยกผลเสียงออกจาก `RQ1–RQ3`; รอบ `09:11` เพิ่ม `แนวทางบันทึกข้อผิดพลาดของ STT ในการศึกษาความเป็นไปได้แยกจาก RQ1–RQ3` |
| 7 | [InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx](./01_UPDATED_USE_THIS_VERSION/InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) | [`01_FINAL_TH/InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx`](../01_FINAL_TH/InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx) | คง 6 ชีตและทุก ID เดิม (`43 FR / 24 NFR / 33 RBAC / 100 RTM`); เพิ่มคอลัมน์ `Delivery Classification`, `Activation Condition`, `CR Reference` และสี Option A `#E1BEE7` (`Conditional`) ที่ `B6` |
| 8 | [InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md](./01_UPDATED_USE_THIS_VERSION/InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md) | [`01_FINAL_TH/InterviewX_v1.4_Thai_English_Glossary.md`](../01_FINAL_TH/InterviewX_v1.4_Thai_English_Glossary.md) | เพิ่มนิยามศัพท์ `CR-001` ครบ 11 คำ (`Text-First`, `Voice-Ready`, `Conditional Enhancement`, `Voice Readiness Gate`, `Text Fallback` ฯลฯ); รอบ `09:11` เพิ่มหมวด 10 `คำที่ต้องอ่านร่วมกันในรายงานตรวจรับ` |
| 9 | [InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md](./01_UPDATED_USE_THIS_VERSION/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md) | [`01_FINAL_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE_TH.md`](../01_FINAL_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE_TH.md) | ปรับ Snapshot, แผน 12 เดือน, ตาราง 43 FR/RBAC/RTM และ `OD/AOD` ให้สอดคล้องกับเอกสารต้นทางทั้งหมด; รอบ `09:11` เพิ่มหมวด 6 `คำถามสำหรับทวนขอบเขตก่อนนำเสนอ` |
| 10 | [InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md](./01_UPDATED_USE_THIS_VERSION/InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md) | [`02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md`](../02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md) | ปรับยอด `17/9/16 = 42 FRs`, คงบันทึกการลงนามเดิม 27 ธ.ค. 2569 ครบถ้วน, เพิ่มหมวด 5 ลงนาม `CR-001`; รอบ `09:11` เพิ่มหมวด 6 `วาระตัดสินใจและหลักฐานที่ต้องแยกเก็บ` |
| 11 | [InterviewX_Proposal_Presentation_Content_v1.4_CR001_CANDIDATE_TH.md](./01_UPDATED_USE_THIS_VERSION/InterviewX_Proposal_Presentation_Content_v1.4_CR001_CANDIDATE_TH.md) | [`docs-interviex/13_Present/InterviewX_Proposal_Presentation_Content_v1.0.md`](../../../docs-interviex/13_Present/InterviewX_Proposal_Presentation_Content_v1.0.md) | ปรับเนื้อหาสไลด์ให้เป็น `v1.4 CR-001 CANDIDATE` ครบทั้ง **24 สไลด์** พร้อมแผนภาพ Mermaid, บทพูดภาษาไทย และแนวทางตอบคำถาม 10 ข้อ |
| 12 | [diagrams/ix-usecase-practice_v1.4_CR001_CANDIDATE.svg](./01_UPDATED_USE_THIS_VERSION/diagrams/ix-usecase-practice_v1.4_CR001_CANDIDATE.svg) | [`01_FINAL_TH/diagrams/ix-usecase-practice.svg`](../01_FINAL_TH/diagrams/ix-usecase-practice.svg) | ปรับเส้นขอบ `UC05` เป็นเส้นประพร้อมป้าย `R2 CONDITIONAL` (อีก 2 SVG ใน `diagrams/` คือ `ix-usecase-review.svg` และ `ix-usecase-billing-research.svg` เหมือนเดิม 100%) |

---

## 3. ตารางเอกสารที่ **ไม่ได้อัปเดต** — ใช้ฉบับเดิมต่อได้เลย (`./02_UNCHANGED_REUSE_FROM_V1_4/`)

ไฟล์ทั้ง 3 รายการนี้ไม่มีความขัดแย้งกับ `CR-001` จึง **ไม่ได้ปรับเนื้อหา** ทีมสามารถใช้งานต่อจากฉบับเดิมได้ทันที:

| # | ชื่อไฟล์ (`02_UNCHANGED_REUSE_FROM_V1_4/`) | ต้นทางใน `01_FINAL_TH/` | เหตุผลที่ใช้ต่อได้โดยไม่ต้องแก้ไข |
|---:|---|---|---|
| 1 | [InterviewX_Chapter_2_3_Sprint_Plan_TH.md](./02_UNCHANGED_REUSE_FROM_V1_4/InterviewX_Chapter_2_3_Sprint_Plan_TH.md) | [`01_FINAL_TH/InterviewX_Chapter_2_3_Sprint_Plan_TH.md`](../01_FINAL_TH/InterviewX_Chapter_2_3_Sprint_Plan_TH.md) | เป็นแผนแบ่งงานบทที่ 2–3 และ Prototype บนเส้นทางหลัก `Text-First` อยู่แล้ว (`2026-12-29`) |
| 2 | [diagrams/ix-usecase-review.svg](./02_UNCHANGED_REUSE_FROM_V1_4/diagrams/ix-usecase-review.svg) | [`01_FINAL_TH/diagrams/ix-usecase-review.svg`](../01_FINAL_TH/diagrams/ix-usecase-review.svg) | แผนภาพ Use Case ส่วนทบทวนผลประเมิน (`Text/Rubric`) ไม่เกี่ยวข้องกับสถานะ Voice |
| 3 | [diagrams/ix-usecase-billing-research.svg](./02_UNCHANGED_REUSE_FROM_V1_4/diagrams/ix-usecase-billing-research.svg) | [`01_FINAL_TH/diagrams/ix-usecase-billing-research.svg`](../01_FINAL_TH/diagrams/ix-usecase-billing-research.svg) | แผนภาพ Use Case ส่วน Billing Sandbox & Research Portal ไม่เกี่ยวข้องกับสถานะ Voice |

---

## 4. เอกสารสรุปการเปลี่ยนแปลงและผลกระทบสำหรับทีม (`./03_CHANGE_SUMMARY_FOR_TEAM/`)

| # | เอกสาร (`03_CHANGE_SUMMARY_FOR_TEAM/`) | ใช้สำหรับดูอะไร |
|---:|---|---|
| 1 | [InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md](./03_CHANGE_SUMMARY_FOR_TEAM/InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md) | ใบคำขอเปลี่ยนแปลงขอบเขต `CR-001` ฉบับสมบูรณ์ (25 หัวข้อ + ช่องลงนามรออนุมัติ) |
| 2 | [InterviewX_v1.4_Team_Impact_and_Continuity_Report.md](./03_CHANGE_SUMMARY_FOR_TEAM/InterviewX_v1.4_Team_Impact_and_Continuity_Report.md) | สรุปผลกระทบรายบุคคลทั้ง 5 คน และสิ่งที่ทำต่อได้ทันทีโดยไม่เสียงานเดิม |
| 3 | [InterviewX_v1.4_CR001_Final_Delivery_Package_Summary_TH.md](./03_CHANGE_SUMMARY_FOR_TEAM/InterviewX_v1.4_CR001_Final_Delivery_Package_Summary_TH.md) | สรุปภาพรวม Stage 10, Before/After Matrix, Team Action Matrix และ Consistency Report |
| 4 | [InterviewX_v1.4_CR001_Jira_Backlog_Action_Checklist.md](./03_CHANGE_SUMMARY_FOR_TEAM/InterviewX_v1.4_CR001_Jira_Backlog_Action_Checklist.md) | แนวทางติด Label / Gate Blocker ใน Jira Backlog โดยไม่ลบ Issue เดิมของทีม |

> สำหรับตาราง Before/After Diff ระดับบรรทัดและ Change Log ครบทั้ง 17 รายการ ดูได้ที่ [`../08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Before_After_Diff_and_Change_Log.md`](../08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Before_After_Diff_and_Change_Log.md)

---

## 5. แนวทางปฏิบัติรายบุคคลสำหรับทีม 5 คน (อ้างอิงชุด `01_UPDATED_USE_THIS_VERSION/` เพื่อทำเอกสาร Final)

| สมาชิกทีม | บทบาทหลัก | งานเดิมที่ทำต่อได้ทันที (ไม่ต้องรื้อใหม่) | ไฟล์หลักใน `01_UPDATED_USE_THIS_VERSION/` ที่ต้องหยิบไปอ้างอิงในเอกสาร Final |
|---|---|---|---|
| **นายนรงศ์ศักดิ์ ภูมิประเสริฐ** (`674259009`) | PM & Tech Lead (Architecture, AI & DevOps) | เขียนบทที่ 2 (`Sprint Plan`), คุม FastAPI/Typhoon 2 (Text Evaluation) และ Text Evaluation Pipeline | • `Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md` (เสนอลงนาม `CR-001`)<br>• `Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md` (หัวข้อ 4.4, 6)<br>• `Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md`<br>• `Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md` (หัวข้อ 1.3 + STT separation) |
| **นายสมหมาย สุภาวงค์** (`674259024`) | Deputy PM & UX/UI / Frontend Lead | ทำ User Flow, Wireframe, Figma Prototype เส้นทาง R1 และ Text Flow ใน R2 | • `Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md` (หัวข้อ 1.5.1.13 + สถานการณ์ใช้งาน)<br>• `SRS_v1.4_CR001_CANDIDATE_TH.md` (`FR05`, `FR16` Split-Condition, หัวข้อ 6.2 Screen Flow)<br>• `InterviewX_Proposal_Presentation_Content_v1.4_CR001_CANDIDATE_TH.md` (24 สไลด์) |
| **นายกิติกร เทศธรรม** (`674259003`) | Fullstack Developer (Auth, RBAC, Governance & Portal) | ทำ Use Case Diagram & ตาราง `UC02`, `UC07`, Auth/RBAC R1 และ Research Portal | • `diagrams/ix-usecase-practice_v1.4_CR001_CANDIDATE.svg` (ตัวอย่างเส้นประ `UC05 R2 CONDITIONAL`)<br>• `SRS_v1.4_CR001_CANDIDATE_TH.md` (หัวข้อ 3.3–3.7, 4.3–4.4, `NFR18`)<br>• `InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` (ชีต `RBAC` + `NFR`) |
| **นายจิรเมธ วงษ์กัณหา** (`674259004`) | Fullstack Developer (Interview Engine, Worker & Billing Sandbox) | ทำ To-be Swimlane & ตาราง `UC04`, `UC08`, Session/Worker/Outbox และ Billing Sandbox | • `SRS_v1.4_CR001_CANDIDATE_TH.md` (หัวข้อ 3.7.2, 5.1/5.3 Core ERD, หัวข้อ 6.7 API & Recovery)<br>• `Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md` (หัวข้อ 7.1, แนวทางตรวจเส้นทางเมื่อเสียงขัดข้อง)<br>• `Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md` (Text Fallback & R3 Sandbox) |
| **นายณัฐพล กลิ่นจุ่น** (`674259006`) | BA, QA, Data Curator & Docs | ทำ As-is Swimlane, ตาราง FR/NFR และรวมบทที่ 3 (`Sprint Plan`) + ตรวจ Test/RTM | • `InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` (`38 Planned + 4 Conditional`)<br>• `Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md` (`TC-004` Active, `R2-01` `NOT ACTIVATED`, หมวด 6)<br>• `Thai_English_Glossary_CR001_CANDIDATE.md` & `MASTER_KNOWLEDGE_PACK_CR001_CANDIDATE_TH.md` |

---

## 6. ข้อความประกาศส่งเข้าแชททีม (พร้อมคัดลอกส่งได้ทันที)

```text
[อัปเดตเอกสาร InterviewX — เวอร์ชันสำหรับใช้อ้างอิงทำเอกสาร Final]

ทุกคนครับ ตอนนี้มีชุดเอกสารปรับปรุงล่าสุด (รุ่น v1.4 CR-001 CANDIDATE — Text-First, Voice-Ready รอบขยายรายละเอียด 30 ธ.ค. 2569 09:11 น.) แยกไว้ให้ชัดเจนแล้วในโฟลเดอร์:
docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/

1) ไฟล์ที่อัปเดตและให้ทุกคนใช้เวอร์ชันนี้ทำเอกสาร Final (11 เอกสาร + 1 SVG):
อยู่ใน 01_UPDATED_USE_THIS_VERSION/ (เช่น Proposal บทที่ 1, SRS, Delivery Strategy, Architecture Diagrams, Testing & RTM, Research Methodology, Excel FR/NFR/RBAC 6 ชีต, Glossary, Master Knowledge Pack, Decision Pack, สไลด์ 24 หน้า และ ix-usecase-practice SVG)

2) ไฟล์ที่ไม่ได้ปรับและใช้ต่อจากเดิมได้เลย (3 ไฟล์):
อยู่ใน 02_UNCHANGED_REUSE_FROM_V1_4/ (Chapter_2_3_Sprint_Plan_TH.md, ix-usecase-review.svg, ix-usecase-billing-research.svg)

3) กฎและตัวเลขกลางที่ทุกคนต้องเขียนให้ตรงกันในบทที่ 2–3, แผนภาพ, Test และสไลด์:
- รวม Inventory = 43 FRs (42 ในแผน 1 ปี + FR15-M Stretch Bonus)
- Planned Delivery = 38 FRs (17 R1 + 5 R2 Planned + 16 R3 Planned)
- Conditional Voice R2 = 4 FRs (FR05-V, FR05.1, FR10, FR16 [Voice/Mixed]) + NFR18 ทำเมื่อผ่าน Voice Readiness Gate (VG-01..VG-08) เท่านั้น
- FR16 โหมด Text ยังเป็น Core Committed เสมอ; TC-004 Active; R2-01 = NOT ACTIVATED
- วัตถุประสงค์ หัวข้อ 1.2 และคำถามวิจัย RQ1–RQ3 คงเดิม 100%

4) ข้อห้าม: ห้ามแก้ไขไฟล์เดิมใน 01_FINAL_TH/ และ 02_Governance_and_Approval_TH/ (เก็บเป็น Baseline 27 ธ.ค.) และอย่าเพิ่งเปลี่ยนชื่อเป็น FINAL หรือ v1.5 จนกว่าทีมและอาจารย์จะลงนามรับรอง CR-001 ร่วมกันครับ

อ่านสรุปรายละเอียดเพิ่มเติมได้ใน README_TEAM_START_HERE.md และโฟลเดอร์ 03_CHANGE_SUMMARY_FOR_TEAM/
```

---

## 7. เช็กลิสต์ก่อนเลื่อนสถานะชุดนี้เป็น `FINAL` (หลังลงนามรับรอง `CR-001`)

- [x] คณะผู้จัดทำครบ 5 คนตรวจสอบและอนุมัติชุดเอกสาร `CR-001` ครบถ้วนแล้ว (`30 ธ.ค. 2569 / 2026-12-30` — บันทึกแล้วใน [Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md](./01_UPDATED_USE_THIS_VERSION/InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md) หัวข้อ 5 และ [CR-001_DRAFT_TH.md](./03_CHANGE_SUMMARY_FOR_TEAM/InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md) หัวข้อ 24)
- [ ] อาจารย์ที่ปรึกษาโครงงานทบทวนและลงนามจริงในหมวด 5 ของ `Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md` และ หัวข้อ 24 ของ `CR-001_DRAFT_TH.md`
- [ ] ยืนยันการตั้งค่า Label / Blocker ใน Jira Backlog ตาม [Jira_Backlog_Action_Checklist.md](./03_CHANGE_SUMMARY_FOR_TEAM/InterviewX_v1.4_CR001_Jira_Backlog_Action_Checklist.md)
- [ ] ตรวจเทียบตัวเลข `38 Planned + 4 Conditional Voice = 42 FRs Max (+ FR15-M = 43 Inventory)` ในบทที่ 2–3, แผนภาพ, Prototype และสไลด์ที่จะส่ง Final
- [ ] เมื่ออาจารย์ที่ปรึกษาลงนามครบถ้วนแล้วจึงบันทึกวันที่/ผู้ลงนามจริง และค่อยดำเนินการอนุมัติเลื่อนป้ายสถานะจาก `CR001_CANDIDATE` เป็น `FINAL` ตาม Change Control (โดยยังคงเก็บ Baseline เดิม `01_FINAL_TH/` ไว้ตรวจสอบย้อนกลับ)
