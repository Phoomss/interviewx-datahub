# คำขอเปลี่ยนแปลงขอบเขตโครงการ (Change Request): `CR-001` — Controlled Voice Scope Amendment

---

## 1. Change Request Metadata

| รายการ | ข้อมูลกำกับ |
|---|---|
| **Change Request ID** | `CR-001` *(ตรวจสอบแล้วไม่พบ CR-001 เดิมใน Repository)* |
| **Project Name** | InterviewX — แพลตฟอร์มฝึกสัมภาษณ์แบบข้อความสำหรับผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ระดับพื้นฐาน ด้วยปัญญาประดิษฐ์และการประเมินคำตอบตามเกณฑ์ที่อธิบายผลได้ |
| **Current Baseline** | InterviewX `v1.4 FINAL` (Team Signed-off: 27 ธ.ค. 2569 / 2026-12-27; รอลงนามอาจารย์ที่ปรึกษา/IRB) |
| **Proposed Strategy** | **Text-First, Voice-Ready** (Controlled Scope Amendment — ไม่ใช่ Full Rebaseline) |
| **Change Coordinator** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Project Manager & Tech Lead, `674259009`) |
| **Submission Date** | 2026-12-30 |
| **Approval Status** | **`TEAM APPROVED (2026-12-30) — PENDING ADVISOR SIGN-OFF`** |
| **Approving Authority** | นรงศ์ศักดิ์ ภูมิประเสริฐ (PM & Tech Lead), คณะผู้จัดทำ 5 คน และอาจารย์ที่ปรึกษาโครงงาน |

---

## 2. Change Title

**การปรับสถานะการส่งมอบขอบเขต Voice-Based Interview ในระยะ R2 ให้เป็น `R2 Conditional Enhancement` ภายใต้ยุทธศาสตร์ `Text-First, Voice-Ready` และการกำหนด `Voice Readiness Gate`**

---

## 3. Background

ใน Baseline `v1.4 FINAL` โครงการ InterviewX วางแผนส่งมอบ 3 ระยะใน 1 ปี (`R1 → R2 → R3 = 42 FRs` บน Responsive Web) โดยจัดวางความสามารถด้าน Voice-Based Interview (`FR05-V, FR05.1, FR10, FR16`, `NFR18`, `UC05`, `R2-01`) ไว้ในระยะ **R2** ในลักษณะแผนส่งมอบปกติ พร้อมกำหนดให้ `Gate R2` ตรวจสอบระบบเสียง/STT และการลบไฟล์เสียงอัตโนมัติเป็นเงื่อนไขผ่านด่าน อย่างไรก็ตาม สมาชิกทีมกำลังดำเนินงานตาม `v1.4` อยู่แล้ว (จัดทำบทที่ 2–3, Diagram, Wireframe/Prototype, ERD, API, Test Case และเตรียม Dataset/Model) จึงจำเป็นต้องมีกลไกควบคุมขอบเขตที่ปกป้องความสำเร็จของงานวิจัยหลัก (Text-Based AI Evaluation) และแกนกลางระบบ (`R1 Core`) ไม่ให้ถูกรั้งหรือล้มเหลวหากระบบ STT ภาษาไทย/ศัพท์เทคนิค, โครงสร้างพื้นฐานจัดเก็บเสียง หรือเวลาคงเหลือใน R2 ไม่พร้อมตามแผน

---

## 4. Current Baseline

- **ขอบเขตและจำนวน FR:** แผนส่งมอบ 1 ปีรวม **42 FRs** (`17 R1 + 9 R2 + 16 R3`) บวก `FR15-M` (Native Mobile Stretch Bonus ตาม `OD-02`) = **43 FRs** ทั้งหมด *(หมายเหตุ: `Decision_and_Approval_Pack_TH.md` และ `Final_Validation_Report_TH.md` ยังระบุตัวเลขเดิม `17/10/15` ซึ่งต้องปรับให้ตรง `17/9/16`)*.
- **สถานะ Voice ปัจจุบัน:** `FR05-V, FR05.1, FR10, FR16` อยู่ใน R2 ของแผน 1 ปี แต่ในสมุดงาน `REVISED_FR_V1_4` คอลัมน์ C ยังติดป้าย `DEFERRED` และ `REVISED_RBAC_V1_4` ยังระบุ *"รออนุมัติในระยะอนาคตเท่านั้น"* ขณะที่เอกสาร Markdown (`SRS`, `Delivery Strategy`, `Testing`) กำหนด `R2-01` (STT/Audio TTL) เป็นเงื่อนไขผ่าน `Gate R2` โดยไม่มีเกณฑ์ตัดสินใจเปิดใช้งาน (`Voice Readiness Gate`) แยกต่างหาก.

---

## 5. Proposed Change

ปรับสถานะการบริหารขอบเขต Voice-Based Interview โดยใช้แนวทาง **Controlled Scope Amendment** (ไม่ Rebaseline เป็น `v1.5`) ดังนี้:
1. กำหนดยุทธศาสตร์ผลิตภัณฑ์และงานวิจัยเป็น **`Text-First, Voice-Ready`**.
2. ปรับการจัดประเภทของ Voice-Based Interview จาก R2 Planned ทั่วไปเป็น **`R2 Conditional Enhancement`** (ยังอยู่ในแผน R2 Roadmap แต่ **ไม่ผูกพันการส่งมอบโดยอัตโนมัติ**).
3. ใช้สองด่านตาม หัวข้อ 13 โดย `VG-01`–`VG-08` เป็นเกณฑ์อนุญาตพัฒนา ส่วนการเปิดใช้งานจริงต้องผ่าน Release Acceptance และได้รับการลงนามแยกต่างหาก
4. หากผล Gate เป็น `NO-GO` สามารถเลื่อน Voice ไปยัง **Future Release** ได้โดย **ไม่กระทบเกณฑ์สำเร็จของงานวิจัยหลัก, `Gate R2`, หรือ `Gate R3`**.
5. คง Requirement IDs เดิม, Core Architecture, Research Objectives (`1.2.1–1.2.3`), Research Questions (`RQ1–RQ3`), กลุ่มเป้าหมาย (`Software Engineer Internship — Fundamental Level`), และโครงสร้างทีม 5 คนไว้ทั้งหมด.

---

## 6. Business Justification

- ลดความเสี่ยงในการส่งมอบโครงงานในกรอบเวลา 1 ปี (`พ.ย. 2569 – ต.ค. 2570`) โดยให้ทีมโฟกัสคุณภาพของระบบแกนหลัก (`R1 Core`), ความเสถียรของ Cloud GPU (`R2`), พอร์ทัลวิจัยและ Payment Sandbox (`R3`) เป็นลำดับแรก
- ป้องกันภาวะ Scope Creep หรือการติดขัดที่ `Gate R2` จนทำให้ไม่สามารถเดินหน้าสู่ `R3` ได้ตามกำหนด
- มอบความโปร่งใสในการบริหารความคาดหวังแก่อาจารย์ที่ปรึกษาและคณะกรรมการสอบข้อเสนอ

---

## 7. Research Justification

- คำถามวิจัยหลัก `RQ1–RQ3` มุ่งศึกษาความพร้อมของแพลตฟอร์มฝึกสัมภาษณ์แบบข้อความและการประเมินตามรูบริกที่อธิบายผลได้ (Typhoon 2 แบบ A/B/C เทียบกับผู้เชี่ยวชาญ)
- การถอดเสียงจาก Speech-to-Text (STT) โดยเฉพาะคำตอบภาษาไทยผสมศัพท์เทคนิคอังกฤษ อาจเกิดความคลาดเคลื่อน (Insertion/Deletion/Substitution) ซึ่งเป็นตัวแปรกวน (Confounding Variable) ต่อการวัดความแม่นยำของการประเมินรูบริก
- การแยกขอบเขตเป็น **Text-First Research Boundary** ทำให้ความสำเร็จของการทดลองหลัก A/B/C และ SUS ไม่ต้องขึ้นกับความเสถียรของ STT และช่วยลดภาระการขออนุมัติจริยธรรม (`AOD-07`) ในรอบแรกกรณีไม่จัดเก็บไฟล์เสียงมนุษย์

---

## 8. Technical Justification

- การตรวจสอบสถาปัตยกรรม (`001_core.sql`, `physical-erd.md`, `public-v1.openapi.yaml`, `internal-evaluation.openapi.yaml`, `Architecture Diagrams`) ยืนยันว่า Text Evaluation Pipeline (`Next.js → NestJS Core → Outbox → BullMQ → FastAPI → Typhoon 2`) **ไม่พึ่งพา Voice หรือ STT**
- โครงสร้างข้อมูลและ API ออกแบบรองรับ Voice แบบ Optional/Additive (`mode DEFAULT 'text'`, `answer_type DEFAULT 'text'`, ตารางเสริม `privacy.audio_objects` และ `evaluation.speech_metrics`, endpoint `/voice/uploads` ภายใต้ tag `Voice-R2`) จึงสามารถคงความเป็น **Voice-Ready** ได้โดยไม่ต้องรื้อสถาปัตยกรรมและปิด/เปิดด้วย Feature Flag ได้อย่างปลอดภัย

---

## 9. Affected Requirements

| รหัส | ประเภท | การเปลี่ยนแปลงที่เสนอ | หมายเหตุสำคัญ |
|---|---|---|---|
| **`FR05-V`** | FR | จัดประเภทเป็น `R2 Conditional Enhancement (Voice)` | คงรหัสและความหมายเดิม (STT + **บังคับ Transcript Confirmation**) |
| **`FR05.1`** | FR | จัดประเภทเป็น `R2 Conditional Enhancement (Voice)` | คงรหัสและความหมายเดิม (Consent เก็บเสียง + TTL/ลบถาวร) |
| **`FR10`** | FR | จัดประเภทเป็น `R2 Conditional Enhancement (Voice)` | **คงรายละเอียด Speech Metrics (`WPM`, Pauses, Filler Words) ไว้ใน R2 Inventory** รอบนี้เพื่อลดผลกระทบต่อทีม; หากต้องการย้ายไป Future Feature ให้ทำ CR แยกต่างหาก |
| **`FR16`** | FR | **แยกเงื่อนไข (Split Condition):** Text = `Core Committed`; Voice/Mixed = `R2 Conditional Enhancement` | ห้ามทำให้ความสามารถด้าน Text กลายเป็น Optional ตาม Voice |
| **`NFR18`** | NFR | ระบุ Applicability = `R2 Conditional (Applicable when Voice Activated)` | คงข้อกำหนด Private Object Storage + ห้าม Researcher โหลดเสียงดิบ |
| **RBAC (4 แถว)** | RBAC | ปรับคำอธิบายแถว `FR05-V, FR05.1, FR10, FR16` ใน `REVISED_RBAC_V1_4` | ระบุ `Deny-by-Default` ใน R1 และเมื่อยังไม่ผ่าน `Voice Readiness Gate` |
| **`UC05` / `R2-01`** | UC / TC | ติดป้าย `R2 Conditional` และแยก Test Applicability (`NOT ACTIVATED`) | คง `TC-004` (ทดสอบปฏิเสธเส้นทาง Voice เมื่อปิดใช้งาน) เป็น Mandatory |

---

## 10. Unaffected Requirements

- **R1 Core Committed (17 FRs):** `FR01, FR02, FR04, FR05 (Text), FR07 (พื้นฐาน), FR08, FR11, FR14, FR15 (Responsive Web), FR17, FR32, FR33, FR34, FR35, FR36, FR37, FR38 (R1 Quota)` — **ไม่เปลี่ยนแปลง 100%**
- **R2 Planned Enhancement (5 FRs ใหม่ + ต่อยอด):** `FR03, FR06, FR09, FR12, FR13` + `FR07 (ขั้นสูง), FR34/35/36 (Admin UI), FR38 (Cloud Budget), UC01, NFR07 (UI 2 ภาษา)` — **คงเป็น Planned Enhancement ใน R2 ตามเดิม**
- **R3 Planned Enhancement (16 FRs):** `FR18, FR18.1, FR19–FR31 (Payment Sandbox), FR32.1` — **ไม่เปลี่ยนแปลง 100%**
- **Stretch Bonus (`OD-02`):** `FR15-M` (Native Mobile) — **คงเดิม**
- **NFRs อื่นๆ (23 รหัส):** `NFR01–NFR17, NFR19–NFR24` — **คงเดิม** (มีเพียง cross-reference Applicability ของ `NFR09` ที่ระบุแยกข้อความ R1 จากเสียง R2 Conditional)

---

## 11. Scope Classification

| กลุ่มขอบเขต | คำจำกัดความ | รายการหลัก |
|---|---|---|
| **5.1 Core Committed Scope — R1** | ขอบเขตหลักที่ผูกพันต้องส่งมอบตาม Baseline | Text-Based Mock Interview (`FR05`), AI Rubric-Based Evaluation (`FR08`), Explainable Feedback (`FR11`), Question Bank (`FR04/07/34`), Session (`FR37`), History (`FR14`), บัญชีและโพรไฟล์ (`FR01/02`), Responsive Web (`FR15`), ความยินยอมและการใช้สิทธิ (`FR17/35`), บันทึกตรวจสอบและการกู้คืน (`FR32/33`), อุทธรณ์ (`FR36`), โควตา (`FR38`) — รวม **17 FRs** |
| **5.2 Planned Enhancement — R2 & R3** | ความสามารถต่อยอดตามแผน 1 ปีที่ไม่ใช่ Voice | R2 Planned **5 FRs** (`FR03, FR06, FR09, FR12, FR13` + R2 UI/Cloud) และ R3 Planned **16 FRs** (`FR18, FR18.1, FR19–31, FR32.1`) — รวม **21 FRs** |
| **5.3 Conditional Enhancement — R2 Voice** | อยู่ใน R2 Roadmap แต่เปิดทำ/ส่งมอบเมื่อผ่าน Gate และอนุมัติ | `FR05-V, FR05.1, FR10, FR16 (Voice/Mixed)` + `NFR18` + `UC05` + `R2-01` — รวม **4 FRs** |
| **5.4 Future Features** | นอกข้อผูกพันหลัก 1 ปี และแนวคิดต่อยอดในอนาคต | • **Approved Baseline Stretch (`OD-02`):** `FR15-M` (Native Mobile)<br>• **Proposed Future Features *(ยังไม่เป็นขอบเขตที่ได้รับอนุมัติ)*:** Real-Time AI Voice Conversation, Advanced Voice Interaction, Multimodal Interview, Video-Based Interview, Multi-Job Expansion |

---

## 12. Delivery Commitment

| Classification | Verified Count | สูตรการนับ (First-Delivery Counting Rule) |
|---|---:|---|
| **Requirement Inventory (1-Year Roadmap)** | **42 FRs** | `17 (R1) + 9 (R2) + 16 (R3)` |
| **Planned Delivery (Non-Conditional)** | **38 FRs** | `17 (R1 Committed) + 5 (R2 Planned) + 16 (R3 Planned)` |
| **Conditional Voice Enhancement** | **4 FRs** | `FR05-V, FR05.1, FR10, FR16 (Voice/Mixed)` |
| **Maximum Delivery with Activated Voice** | **42 FRs** | `38 (Planned) + 4 (Activated Conditional Voice)` |
| **Stretch Bonus (Outside 1-Year Commitment)** | **1 FR** | `FR15-M` *(รวมทั้งสมุดงาน = 43 FRs)* |

---

## 13. Voice Readiness Gate

การเปิดใช้งาน R2 Conditional Voice ต้องผ่าน Gate 2 ระดับ (รายละเอียดเต็มอยู่ใน `InterviewX_v1.4_Voice_Change_Impact_Analysis.md` หัวข้อ 3 — **เกณฑ์ทั้งหมดเป็น Proposed Criteria จนกว่าจะได้รับอนุมัติ**):
- **ระดับที่ 1 — Development Authorization Gate (ก่อนนำ Voice เข้า Sprint R2):** ตรวจ `VG-01` (R1 Core ผ่าน Acceptance Test), `VG-02` (AI Evaluation ผ่านเกณฑ์คุณภาพที่อนุมัติ), `VG-03` (มีหลักฐานตรวจผลร่วมกับผู้เชี่ยวชาญตามแผนวิจัย), `VG-04` (ไม่มี Critical Defect `S1`), `VG-05` (STT ผ่านการประเมินความเป็นไปได้ TH/EN/ศัพท์เทคนิค), `VG-06` (มีมาตรการ Security/Privacy/Audio Retention/Deletion), `VG-07` (มีเวลา บุคลากร งบ และโครงสร้างพื้นฐานพอ), `VG-08` (ได้รับอนุมัติอย่างเป็นทางการ).
- **ระดับที่ 2 — Release Acceptance Gate (ก่อนเปิดให้ผู้ใช้ใช้งาน Voice จริง):** ผ่าน `R2-01` ครบทุกกรณีที่ใช้กับขอบเขตที่ขอเปิด, ยืนยัน Audio ACL/TTL Deletion (`FR05.1`, `NFR18`), ผ่าน 100% R1 Text Regression, ผ่าน `FR38` Cloud Budget Guard และลงนาม Release Sign-off.
- **ผลตัดสินระดับพัฒนา** ระบุ `GO` เมื่ออนุมัติครบ หรือ `PARTIAL GO` พร้อมรายชื่อฟังก์ชันและส่วนพึ่งพาที่อนุมัติเป็นลายลักษณ์อักษร ทั้งสองกรณีทดสอบได้ในสภาพแวดล้อมควบคุมโดยยังปิดบริการจริง หาก `NO-GO` ให้เลื่อนงานเสียง คงการตรวจปฏิเสธ และพิจารณางานตามแผนด้วยเกณฑ์เดิม
- **ผลตัดสินระดับเปิดใช้** ระบุรุ่น สภาพแวดล้อม ผู้ลงนาม และขอบเขตที่ผ่านการตรวจรับ หากอนุมัติเพียงบางส่วน ให้ทดสอบการปฏิเสธส่วนที่เหลือด้วย การอนุมัติเอกสาร CR-001 แยกจากมติทั้งสองระดับ

---

## 14. Architecture Impact

- **ระดับผลกระทบ:** **Low** (Non-breaking).
- Text Evaluation Pipeline ไม่มี Dependency กับ STT Service.
- ฐานข้อมูล (`001_core.sql`), ERD (`physical-erd.md`) และ API (`public-v1.openapi.yaml`) รองรับแบบ Additive อยู่แล้ว; เอกสารแผนภาพเพียงเพิ่ม Annotation / Dashed Boundary `R2 CONDITIONAL — SUBJECT TO APPROVAL` โดยไม่วาด Diagram ใหม่ทั้งหมด.

---

## 15. Research Impact

- **ระดับผลกระทบ:** **Low (Protective)**.
- วัตถุประสงค์ (`1.2.1–1.2.3`), `RQ1–RQ3`, คลัง 50 ข้อ, รูบริก 5 มิติ, และแผน A/B/C ใน `DataHub` คงเดิม 100%.
- เพิ่ม **Text-First Research Boundary**, **STT-related Threats to Validity**, และกฎห้ามนำผลทดลอง Voice มาปะปนกับผล Text.

---

## 16. Testing Impact

- **ระดับผลกระทบ:** **Medium**.
- คง Test Case IDs เดิมทั้งหมด (`TC-001`–`TC-025`, `R2-01`–`R3-04`).
- บันทึกแยกกันทั้งมติส่งมอบ (เช่น `DEFERRED`) การบังคับใช้กรณีทดสอบ (เช่น `NOT ACTIVATED`) และผลการดำเนินงาน (เช่น `PLANNED`, `PASSED`, `FAILED`) การเลื่อนงานไม่ได้เปลี่ยนผลทดสอบ
- ปรับ `Gate R2/R3` ในเอกสารทดสอบให้ `R2-01` เป็นเงื่อนไขตามการเปิดใช้ Voice แต่คง **`TC-004` (Deny Voice routes when inactive)** เป็น Mandatory.

---

## 17. Security and Privacy Impact

- **ระดับผลกระทบ:** **Low–Medium (Protective)**.
- เมื่อ Voice อยู่ในสถานะ `NOT ACTIVATED`: Endpoint `/voice/uploads` ต้องถูกปิด/ปฏิเสธระดับเซิร์ฟเวอร์ (`Deny by Default`) และไม่มีการเก็บไฟล์เสียงชีวภาพของผู้ใช้ใน R1.
- เมื่อประมวลผลเสียง รวมถึงในระบบทดสอบ ให้บังคับใช้ `FR05.1` (Opt-in แยก, ลบอัตโนมัติตาม TTL), `NFR18` (Private Object Storage, ปิดกั้น Researcher จากเสียงดิบ) และต้องตรวจสอบความพร้อมด้านจริยธรรม (`AOD-07`) ก่อนเก็บเสียงมนุษย์จริง.

---

## 18. Cost and Resource Impact

- **ระดับผลกระทบ:** **Low (Saving / Risk-Controlled)**.
- ใน R1 ไม่เกิดค่าใช้จ่ายด้าน STT API/Audio Storage เพิ่มขึ้น.
- ใน R2 ค่าใช้จ่าย STT Inference และ Object Storage จะถูกจอง/เปิดใช้งานเฉพาะเมื่อผ่าน `VG-07` และอยู่ภายใต้ `FR38` Cloud Monetary Budget Guard.

---

## 19. Team Impact

- **ระดับผลกระทบ:** **None to Medium** (ขึ้นกับบทบาท — ดูรายละเอียดใน Deliverable F `InterviewX_v1.4_Team_Impact_and_Continuity_Report.md`).
- งานที่สมาชิกกำลังทำอยู่ (บทที่ 2–3, Prototype R1, Diagram, API, DataHub) **ดำเนินการต่อได้โดยไม่หยุดชะงักและไม่เปลี่ยน Assignee**.

---

## 20. Risk Assessment

| รหัสความเสี่ยง | คำอธิบายความเสี่ยง | โอกาส / ผลกระทบ | มาตรการควบคุม |
|---|---|---|---|
| `RSK-CR01-1` | ทีมหรือผู้อ่านเข้าใจผิดว่า Text ใน `FR16` ถูกเลื่อนเป็น Optional ไปด้วย | Low / High | ระบุ Split-Condition Rule ชัดเจนใน `FR16` และตาราง Scope |
| `RSK-CR01-2` | เอกสารหลายฉบับระบุตัวเลข FR ไม่ตรงกัน (`17/10/15` vs `17/9/16`) หรือสับสน `38` vs `42` | Medium / Medium | แสดงตาราง `38 Planned + 4 Conditional = 42 Max` และปรับแก้ `Decision Pack` |
| `RSK-CR01-3` | การลงสี Excel ตามแนวทางใหม่ชนกับ Color Legend เดิม (`Light Orange / Red / Gray`) | High / Medium | เสนอ **Option A** ใช้สีใหม่ไม่ซ้ำ Legend เดิมให้ PM ตัดสินใจก่อนแก้ไขจริง |
| `RSK-CR01-4` | สมาชิกทีมสร้างงาน Voice ล่วงหน้าโดยยังไม่ผ่าน `VG-01`–`VG-08` จนเบียดเวลา R1/R2 Planned | Medium / High | บังคับ `VG-01`–`VG-08` ก่อนดึง Task Voice เข้า Sprint R2 |

---

## 21. Contingency Plan

- หากผล `Voice Readiness Gate` เป็น **`NO-GO`**: คงฟีเจอร์ Voice ไว้ที่สถานะ `DEFERRED (Future Release)`, คง Feature Flag ปิด, คงผล `TC-004` Deny Check, ส่งมอบ R2 Planned (5 FRs + Cloud/UI) และ R3 Planned (16 FRs) รวม **38 FRs** + งานวิจัย `RQ1–RQ3` ให้ครบสมบูรณ์ 100%.
- หากผล Gate เป็น **`PARTIAL GO`**: จำกัดเฉพาะขอบเขตย่อยที่ได้รับอนุมัติเป็นลายลักษณ์อักษร และปิดส่วนที่เหลือด้วย Feature Flag.

---

## 22. Implementation Plan

1. **Stage 7 (ปัจจุบัน):** ส่งรายงาน Audit, Impact Analysis, Reconciliation, CR-001 Draft, Document Revision Plan และ Team Impact Report ให้นรงศ์ศักดิ์ ทีม และอาจารย์ที่ปรึกษาพิจารณา (`PENDING PROJECT OWNER REVIEW`).
2. **Gate Decision on CR-001:** นรงศ์ศักดิ์ตรวจสอบข้อค้นพบ, เลือกแนวทาง Excel Color Legend (`Option A` vs `B`), และดำเนินการขออนุมัติ.
3. **Stage 8 (หลังได้รับอนุญาตอย่างเป็นทางการเท่านั้น):** สร้างไฟล์ฉบับแก้ไขในรูปแบบ Candidate (`[Original_Name]_v1.4_CR001_CANDIDATE_TH.md` และ `InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx`) โดยรักษาไฟล์ `FINAL` เดิมไว้ครบถ้วน.
4. **Stage 9–10:** ตรวจสอบ Cross-Document Consistency และจัดทำรายงานสรุปผลเปรียบเทียบ Before vs After เพื่อลงนามรับรองต่อไป.

---

## 23. Document Revision Plan

การแก้ไขเอกสารเฉพาะจุด (Minimum Necessary Change) ครอบคลุมเอกสารหลัก 5 ฉบับ, เอกสารสนับสนุน 5 ฉบับ และเอกสารประกอบที่เกี่ยวข้อง โดยรายละเอียดระดับตำแหน่งและข้อความดูได้ใน `InterviewX_v1.4_Controlled_Document_Revision_Plan.md` (Deliverable E).

---

## แบบบันทึกขอบเขตมติแนบท้ายร่าง

ให้บันทึกแยกครั้งสำหรับการรับรอง CR-001 การอนุญาตให้เริ่มพัฒนา และการอนุญาตให้เปิดใช้จริง เพื่อให้ตรวจได้ว่ามติแต่ละครั้งมีผลเพียงใด

| รายการ | สิ่งที่ผู้เสนอต้องเตรียม | คำตอบของที่ประชุม |
|---|---|---|
| วาระและรุ่น | ระบุด่าน วันที่ รุ่นเอกสารหรือรุ่นระบบ และลิงก์หลักฐาน | รอกรอก |
| ขอบเขตที่อนุญาต | แยกการรับเสียง การจัดเก็บ การถอดความ การวัดการพูด และ Mixed Mode | รอกรอก |
| ขอบเขตที่ยังปิด | ระบุรหัสที่เลื่อน สิทธิ์ที่ต้องปฏิเสธ และวิธีทดสอบ | รอกรอก |
| เงื่อนไขทบทวน | ระบุข้อค้าง ผู้รับผิดชอบ วันทบทวน และเหตุให้หยุดใช้งาน | รอกรอก |
| มติและการรับรอง | ระบุเหตุผล ข้อยกเว้น และอ้างถึงบันทึกลงนามจริง | ยังไม่มีมติในแบบฟอร์มนี้ |

ตัวอย่างสำหรับอภิปราย หากอนุญาตเพียงการศึกษาความเป็นไปได้ของ STT ให้ระบุชุดข้อมูลที่ใช้ได้และผู้เข้าถึง พร้อมคงการรับเสียงจากผู้ใช้จริงไว้ในสถานะปิด

## 24. Approval and Sign-off

> **สถานะปัจจุบัน: `TEAM APPROVED (30 ธ.ค. 2569 / 2026-12-30) — PENDING ADVISOR SIGN-OFF`**
> *(บันทึกมติอนุมัติฝั่งทีมครบ 5 คนตามคำยืนยันของ PM & Tech Lead หลังทีมตรวจครบแล้ว; คงช่องอาจารย์ที่ปรึกษาว่างไว้รอลงนามจริง)*

| บทบาท | ชื่อ–นามสกุล | มติการพิจารณา (`Approve` / `Revise` / `Reject`) | เงื่อนไขเพิ่มเติม (ถ้ามี) | ลายมือชื่อ | วันที่ |
|---|---|---|---|---|---|
| **PM & Tech Lead (Change Coordinator)** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`674259009`) | Approve | - | รับรองแล้ว (Team Approved) | 30 ธ.ค. 2569 (2026-12-30) |
| **Deputy PM & UX/UI / Frontend Lead** | นายสมหมาย สุภาวงค์ (`674259024`) | Approve | - | รับรองแล้ว (Team Approved) | 30 ธ.ค. 2569 (2026-12-30) |
| **Fullstack Developer (Auth/Gov/Portal)** | นายกิติกร เทศธรรม (`674259003`) | Approve | - | รับรองแล้ว (Team Approved) | 30 ธ.ค. 2569 (2026-12-30) |
| **Fullstack Developer (Engine/Worker/Billing)** | นายจิรเมธ วงษ์กัณหา (`674259004`) | Approve | - | รับรองแล้ว (Team Approved) | 30 ธ.ค. 2569 (2026-12-30) |
| **BA / QA / Data Curator / Docs** | นายณัฐพล กลิ่นจุ่น (`674259006`) | Approve | - | รับรองแล้ว (Team Approved) | 30 ธ.ค. 2569 (2026-12-30) |
| **อาจารย์ที่ปรึกษาโครงงาน** *(กรณีกระทบกรอบข้อเสนอ)* |  |  |  | *(รอการอนุมัติและลงนามจริง)* |  |

---

## 25. Change History

| Version | Date | Author / Coordinator | Description | Approval Status |
|---|---|---|---|---|
| `0.1 (DRAFT)` | 2026-12-30 | จัดทำร่างภายใต้การกำกับของ นายนรงศ์ศักดิ์ ภูมิประเสริฐ | จัดทำร่าง `CR-001` จากผล Audit Stage 1–4 เพื่อปรับ Voice เป็น `R2 Conditional Enhancement` (`Text-First, Voice-Ready`) และกำหนด `Voice Readiness Gate` | `DRAFT — PENDING APPROVAL` |
| `1.0 (TEAM APPROVED)` | 2026-12-30 | คณะผู้จัดทำครบ 5 คน (ประสานโดย นายนรงศ์ศักดิ์ ภูมิประเสริฐ) | ทีมตรวจสอบและอนุมัติชุดเอกสาร `CR-001` ฉบับขยายรายละเอียดครบทั้งชุดเพื่อใช้เป็นฐานจัดทำเอกสาร Final (คงช่องอาจารย์ที่ปรึกษาและ IRB รอลงนามจริง) | `TEAM APPROVED (2026-12-30) — PENDING ADVISOR SIGN-OFF` |
