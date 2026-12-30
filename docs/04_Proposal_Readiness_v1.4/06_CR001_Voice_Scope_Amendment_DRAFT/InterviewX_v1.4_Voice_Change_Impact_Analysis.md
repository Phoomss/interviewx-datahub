# รายงานการวิเคราะห์ผลกระทบการเปลี่ยนแปลงและเกณฑ์ความพร้อมระบบเสียง (Stage 3 & Stage 4: Change Impact Analysis & Voice Readiness Gate)

| รายการกำกับเอกสาร | รายละเอียด |
|---|---|
| **รหัสเอกสาร** | `IX-v1.4-CR001-IMPACT-B` (Deliverable B) |
| **สถานะเอกสาร** | `DRAFT — PENDING PROJECT OWNER REVIEW` |
| **อ้างอิงคำขอเปลี่ยนแปลง** | `CR-001`: ปรับสถานะ Voice-Based Interview เป็น `R2 Conditional Enhancement` ภายใต้ยุทธศาสตร์ `Text-First, Voice-Ready` |
| **ฐานอ้างอิง** | InterviewX Baseline `v1.4 FINAL` |
| **ผู้ประสานงาน** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (PM & Tech Lead) |
| **วันที่จัดทำ** | 2026-12-30 |

---

## 1. เกณฑ์การจัดระดับผลกระทบ (Impact Severity Rating Scale)

| ระดับผลกระทบ | นิยามเชิงการบริหารโครงการ |
|---|---|
| **None** | ไม่มีการเปลี่ยนแปลงและไม่มีผลกระทบต่อชิ้นงาน กระบวนการ หรือทรัพยากร |
| **Low** | กระทบเฉพาะถ้อยคำกำกับ ป้ายสถานะ หรือหมายเหตุประกอบ โดยไม่เปลี่ยนตรรกะ ข้อกำหนด หรือแผนงานหลัก |
| **Medium** | ต้องปรับเงื่อนไขการเปิดใช้งาน แผนทดสอบ หรือการรายงานบางส่วน โดยรักษาแกนสถาปัตยกรรมและงานวิจัยเดิมไว้ได้ |
| **High** | เปลี่ยนข้อผูกพันการส่งมอบ (Delivery Commitment) หรือเกณฑ์ผ่านด่าน (`Gate`) ข้ามเอกสารหลักหลายฉบับ |
| **Critical** | กระทบความสำเร็จของงานวิจัยหลัก ความปลอดภัยข้อมูล การรื้อสถาปัตยกรรม หรือบังคับให้ทีมต้องเริ่มทำใหม่ (Rebaseline) |

---

## 2. Stage 3 — การวิเคราะห์ผลกระทบทุกมิติ (Multi-Domain Change Impact Analysis)

### 2.1 ผลกระทบด้านงานวิจัย (Research Impact — Overall: **Low / Protective**)

หลักการสำคัญของ `CR-001` คือ **ปกป้องงานวิจัยหลัก (Text-Based AI Evaluation)** โดยไม่ให้ Voice และ STT กลายเป็นเงื่อนไขบังคับต่อความสำเร็จของโครงงานวิจัย

| ด้านที่ตรวจสอบ | ระดับผลกระทบ | ผลการวิเคราะห์และมาตรการควบคุม |
|---|---|---|
| **Research Objectives (`1.2.1–1.2.3`)** | **None** | วัตถุประสงค์ทั้ง 3 ข้อใน `Proposal Ch.1 หัวข้อ 1.2` มุ่งเน้นแพลตฟอร์มฝึกสัมภาษณ์แบบข้อความและการประเมินตามรูบริกที่อธิบายผลได้ (Typhoon 2 A/B/C) ไม่มีข้อผูกพันต่อ Voice จึง **คงเดิม 100%** |
| **Research Questions (`RQ1–RQ3`)** | **None** | `RQ1` (ความพร้อมและ SUS บนระบบข้อความ R1), `RQ2` (คัดเลือกขนาด Typhoon 2 และเทียบ A/B/C บนคำตอบข้อความ Held-out), `RQ3` (ความใช้ได้ของหลักฐานและความถูกต้องทางเทคนิค) **คงเดิม 100%** |
| **Research Methodology** | **Low** | ต้องเพิ่มบทนิยาม **Text-First Research Boundary** เพื่อระบุเป็นลายลักษณ์อักษรว่าผลตอบรับจาก Voice/STT (หากเปิดใช้ใน R2) จะไม่นำมาปะปนกับชุดทดลองข้อความของ `RQ1–RQ3` |
| **Dataset Specification (`DataHub`)** | **None** | ชุดข้อมูล 50 ข้อ (`10/15/10/15`), กรอบสมรรถนะ `C01–C15`, การแบ่ง `Dev / Calibration / Held-out` ใน `DataHub` ใช้ข้อความล้วน **ไม่ได้รับผลกระทบ** |
| **Rubric & Model Evaluation** | **None** | รูบริก 5 มิติ, สูตรคะแนน `0–100`, กติกา `N/A`/`0`/`null`, และการเทียบ Typhoon 2 (8B vs รุ่นเบากว่า) และ A/B/C **คงเดิม 100%** |
| **Expert Evaluation (Blind Rating)** | **None** | ผู้เชี่ยวชาญ 2+1 คนประเมินคำตอบข้อความแบบปกปิดตัวตน ไม่ต้องฟังไฟล์เสียงและไม่เพิ่มภาระการประเมิน Speech Metrics |
| **Research Ethics & Consent (`AOD-07`)** | **Low (Protective)** | การเลื่อน/กำหนดเงื่อนไข Voice ช่วยลดความซับซ้อนในการขออนุมัติ IRB รอบแรก (ไม่ต้องขอสิทธิ์จัดเก็บข้อมูลเสียงมนุษย์ Biometric/Audio ในกรอบ P0/R1); หากเปิด Voice ใน R2 ต้องแยกความยินยอม `FR05.1` และสิทธิ์ `AOD-07` เพิ่มเติมก่อนเก็บข้อมูลเสียงจริง |
| **Threats to Validity** | **Low** | เพิ่มการบันทึกหัวข้อ **STT-related Threats to Validity** ใน `Research Methodology` (เช่น ความคลาดเคลื่อนจากการถอดเสียงไทยผสมศัพท์เทคนิคอังกฤษอาจทำให้คำตอบเปลี่ยนความหมายก่อนส่งประเมิน ซึ่งบรรเทาด้วย Transcript Confirmation และแยกผลการทดลอง Voice ออกจาก Text เสมอ) |

---

### 2.2 ผลกระทบด้านข้อกำหนดระบบ (Requirements Impact — Overall: **Medium–High**)

| ด้านที่ตรวจสอบ | ระดับผลกระทบ | รายละเอียดผลกระทบ |
|---|---|---|
| **Functional Requirements (`FR`)** | **Medium** | • **คงเดิมใน Core Committed (17 FRs):** `FR01, FR02, FR04, FR05(Text), FR07(พื้นฐาน), FR08, FR11, FR14, FR15, FR17, FR32, FR33, FR34, FR35, FR36, FR37, FR38(R1)`<br>• **คงเดิมใน Planned R2/R3 (5 + 16 = 21 FRs):** `FR03, FR06, FR09, FR12, FR13`, `FR18, FR18.1, FR19–FR31, FR32.1`<br>• **เปลี่ยนการจำแนกเป็น Conditional Enhancement (4 FRs):** `FR05-V, FR05.1, FR10, FR16` (ห้ามเปลี่ยนรหัส FR เดิม)<br>• **กฎแยกเงื่อนไข `FR16`:** แยกชัดเจนว่า **Text Mode ยังคงเป็น Core Committed (ผ่าน `FR05` และ R1 Default)** ส่วนเฉพาะการเลือก/สลับสู่ **Voice และ Mixed Mode** ใน `FR16` เป็น `R2 Conditional Enhancement`<br>• **กฎคงรายละเอียด `FR10` (Speech Metrics):** คง `FR10` (WPM, Pauses, Filler Words โดยไม่อนุมานบุคลิกภาพ) ไว้ใน R2 Conditional Inventory ตามเดิมในรอบ `CR-001` เพื่อไม่ให้กระทบงานออกแบบที่ทีมทำไว้ หากต้องการย้ายไป Future Feature ต้องจัดทำเป็น CR แยกต่างหาก |
| **Non-Functional Requirements (`NFR`)** | **Low–Medium** | • **`NFR18` (Audio Isolation / Private Object Storage):** ยังอยู่ R2 แต่ระบุ Applicability Condition ว่าบังคับใช้เมื่อ Voice ถูก Activate เท่านั้น<br>• **`NFR09` (Data Retention), `NFR04` (Latency), `NFR06` (Cost), `NFR07` (Language):** คงเดิม 100% สำหรับ Text และ R2 Planned; ไม่ถูกดึงให้ลดระดับตาม Voice<br>• **23 NFRs อื่นๆ:** ไม่ได้รับผลกระทบ |
| **RBAC (`33` รายการ)** | **Medium** | • แถว `FR05-V, FR05.1, FR10, FR16` ใน `REVISED_RBAC_V1_4` (R14, R15, R20, R26) ต้องปรับข้อความจาก *"รออนุมัติในระยะอนาคตเท่านั้น"* เป็น *"R2 Conditional — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์เมื่อผ่าน Voice Readiness Gate"*<br>• สิทธิ์ `Deny-by-Default` ใน R1 ยังคงต้องบังคับใช้และทดสอบเหมือนเดิม |
| **Requirement Dependencies** | **Low** | • `FR05` (Text) และ `FR08/11` (Rubric Eval) **ไม่พึ่งพา** `FR05-V/FR05.1/FR10/FR16`<br>• `FR10` และ `FR05.1` พึ่งพา `FR05-V` และ `NFR18`<br>• `FR16` (Voice/Mixed) พึ่งพา `FR05-V` |
| **Use Cases (`UC01–UC11`)** | **Low** | คง `UC05` (ฝึกสัมภาษณ์ด้วยเสียง) ใน Catalog และแผนภาพ โดยกำกับป้าย `R2 Conditional — Subject to Voice Readiness Gate` แทนการตัดทิ้ง |
| **Acceptance Criteria & RTM (`100` แถว)** | **Medium** | แยกคอลัมน์ `Delivery Classification` ออกจาก `Test Execution Status` ใน RTM เพื่อให้แถว Voice ระบุสถานะ `NOT ACTIVATED` ได้โดยไม่ขัดกับ `PLANNED` |

---

### 2.3 ผลกระทบด้านสถาปัตยกรรม (Architecture Impact — Overall: **Low**)

การตรวจสอบสถาปัตยกรรมใน `Architecture_Diagrams_v1.4_CANDIDATE_TH.md`, `001_core.sql`, `physical-erd.md`, `public-v1.openapi.yaml`, และ `internal-evaluation.openapi.yaml` ยืนยันว่า **Text Evaluation Pipeline เป็นอิสระจาก Voice/STT 100%** และไม่มีความเสี่ยงทางสถาปัตยกรรมที่ทำให้ Text ต้องพึ่งพา STT:

| องค์ประกอบสถาปัตยกรรม | ระดับผลกระทบ | หลักฐานยืนยันจาก Baseline และแนวทางรองรับ |
|---|---|---|
| **System Context & C4 Containers (`Fig 1.1, SRS หัวข้อ 6.4–6.5`)** | **None** | เส้นทางหลัก `Web → NestJS Core → PostgreSQL/Outbox → BullMQ → Worker → FastAPI → Typhoon 2` ไม่มี STT Service อยู่บนแกนกลาง |
| **Component / Bounded Contexts (`Fig 1.3`)** | **Low** | โมดูล Voice เป็น Optional Input Adapter ก่อนเข้าสู่กระบวนการส่งคำตอบ (`transcript_edited` เข้าสู่ Pipeline ข้อความเดิม) |
| **Sequence Diagrams (`Fig 2.2 vs Fig 7.1, SRS หัวข้อ 3.7.1–3.7.2`)** | **Low** | `Fig 2.2` (Text) แยกขาดจาก `Fig 7.1` (Voice/STT); เพียงใส่ป้าย Annotation `[R2 CONDITIONAL — SUBJECT TO APPROVAL]` กำกับ `Fig 7.1` และ `SRS หัวข้อ 3.7.2` โดยไม่ต้องวาด Diagram ใหม่ |
| **Activity / State Diagrams (`Fig 2.3, Fig 2.6`)** | **None** | วงจรสถานะงาน (`queued → evaluating → completed/needs_review/failed`) และ Draft Recovery ใช้ได้กับข้อความล้วนโดยไม่เปลี่ยน |
| **ERD (`001_core.sql`, `physical-erd.md`, `Fig 3.2–3.3`)** | **None** | ตาราง `interview.sessions` มี `mode DEFAULT 'text'`, `answers` มี `answer_type DEFAULT 'text'`, และตาราง `privacy.audio_objects` กับ `evaluation.speech_metrics` แยกเป็นตารางเสริมแบบ Optional (`0..N` / `0..1`) จึงไม่ต้องรื้อ ERD |
| **API Contracts (`public-v1.openapi.yaml` & `internal-evaluation.openapi.yaml`)** | **None** | `internal-evaluation.openapi.yaml` ไม่มีฟิลด์ Voice; `public-v1.openapi.yaml` แยก `/voice/uploads` ไว้ภายใต้ tag `Voice-R2` ต่างหาก และสามารถปิด Route ด้วย Feature Flag เมื่อยังไม่ Activate |
| **Audio Storage (`MinIO / S3`, `NFR18`)** | **Low** | การจัดตั้ง Private Bucket และ TTL Deletion Worker (`FR05.1`) ไม่ต้องสร้างใน R1; เริ่มทำเฉพาะเมื่อ Voice ผ่าน Development Authorization Gate |
| **STT Adapter & Queue/Worker** | **Low** | FastAPI STT & Speech Metrics (`FR05-V/10`) ออกแบบแยกจาก Evaluation Endpoint (`POST /internal/v1/evaluate`); Queue/Outbox (`FR33`) ของ Text ทำงานได้ครบถ้วนโดยไม่ต้องรอ STT |
| **Deployment Diagram (`Fig 9.1`)** | **Low** | ใส่ Dashed Boundary และป้ายกำกับ `R2 CONDITIONAL` ที่ `คลังเสียงส่วนตัว R2` และ `บริการถอดเสียง` |

---

### 2.4 ผลกระทบด้านการทดสอบ (Testing Impact — Overall: **Medium**)

แนวทางการปรับการทดสอบยึดหลัก **คง Test Case IDs เดิมทั้งหมด (`TC-001`–`TC-025`, `AI-C01`–`GOV-C01`, `R2-01`–`R3-04`)** และแยก **Delivery Classification** ออกจาก **Execution Status**:

| ประเภทการทดสอบ | ระดับผลกระทบ | การเปลี่ยนแปลงที่ต้องดำเนินการ |
|---|---|---|
| **Unit Testing** | **Low** | Unit tests ของ Logic Text/Rubric/Quota/Outbox (`TC-001`–`TC-024`) รันปกติ; Unit tests เฉพาะ STT parser/WPM/Audio TTL (`R2-01`) ติดป้าย `NOT ACTIVATED` จนกว่าจะเปิดพัฒนา Voice |
| **Integration & System Testing** | **Medium** | • **`TC-004` (RBAC Negative / R1 Deny):** **บังคับรันและต้องผ่าน 100%** เพื่อยืนยันว่าเส้นทาง Voice (`FR05-V/05.1/10/16`) ถูกปฏิเสธเมื่อ `NOT ACTIVATED`<br>• **`R2-01` Positive Path:** เปลี่ยนเงื่อนไขใน `Testing หัวข้อ 5.2` จาก Mandatory Gate R2 เป็น **Conditional on Voice Activation** |
| **End-to-End (E2E) Testing** | **Low** | E2E ของ Responsive Web (`FR15`, `TC-022`) ทดสอบ Text Journey ครบชุดตามเดิม; Voice E2E (`R2-01`) รอเปิดใช้ |
| **Acceptance Testing (`Gate R1/R2/R3`)** | **Medium** | แก้ไข `Testing หัวข้อ 5.2` และ `Delivery Strategy หัวข้อ 1.1/2.3/หัวข้อ 5.1`: `Gate R2` ตรวจเฉพาะ R2 Planned (`R2-02`–`R2-05`) + Regression R1 100%; `R2-01` ตรวจเฉพาะเมื่อ Voice ผ่าน Development Authorization Gate แล้ว |
| **Security & Privacy Testing** | **Low** | `PRIV-C01`, `GOV-C01`, Negative Checklist (`หัวข้อ 4.2`) ของ Text/RBAC/PDPA คงเดิม; การตรวจ Private Audio ACL (`NFR18`) และ Audio TTL ลบเสียงบังคับใช้เมื่อเปิด Voice (ส่วนการปฏิเสธ endpoint เสียงในขณะปิดใช้ตรวจผ่าน `TC-004`) |
| **Performance Testing (`PERF-C01`)** | **None** | `TC-023` (k6 100 sessions) และ `PERF-C01` (Typhoon 2 Colab+ngrok / Cloud GPU) วัดเฉพาะ Text Pipeline จึงไม่กระทบ |
| **AI Evaluation & Research Validation (`TC-025`, `AI-C01`)** | **None** | การประเมิน Typhoon 2 A/B/C บน Held-out Set และ SUS (`UX-C01`) ใช้ Text-First จึงไม่กระทบ |

**สถานะมาตรฐานของการทดสอบใน RTM (Test Execution Applicability Matrix):**

| สถานะของ Voice Feature Flag | `TC-004` (Deny Voice Routes) | `R2-01` (Positive Voice/STT/TTL) |
|---|---|---|
| **ก่อนอนุมัติ / `NOT ACTIVATED`** | `PLANNED` → `PASSED`/`FAILED` (ต้องรันจริง) | `NOT ACTIVATED` / `NOT APPLICABLE — CONDITION NOT MET` |
| **ผล Gate = `NO-GO` (เลื่อนไป Future)** | `PLANNED` → `PASSED`/`FAILED` (ต้องคงการปิดกั้น) | `DEFERRED` |
| **ผล Gate = `GO` (เปิดพัฒนาใน R2)** | ตรวจเฉพาะบทบาทไม่มีสิทธิ์ | `NOT RUN` (`PLANNED`) → `PASSED`/`FAILED` |

---

### 2.5 ผลกระทบต่อทีมและแผนงานโครงการ (Team & Project Impact)

| บทบาท / ส่วนงาน | ระดับผลกระทบ | งานเดิมที่ใช้ต่อได้ทันที vs สิ่งที่ต้องปรับ (เฉพาะจุด) |
|---|---|---|
| **PM & Tech Lead (นรงศ์ศักดิ์)** | **Medium** | • *ใช้ต่อได้:* สถาปัตยกรรม FastAPI/Typhoon 2, DataHub Eval, บทที่ 1, บทที่ 2 (`Sprint Plan`)<br>• *ต้องปรับ/อนุมัติ:* ควบคุมกระบวนการ `CR-001`, พิจารณา `Voice Readiness Gate` (`VG-01`–`VG-08`), จัดการ Jira Tagging และเสนอขออนุมัติจากทีม/อาจารย์ *(ไม่เปลี่ยนหน้าที่เจ้าของงาน)* |
| **Deputy PM & UX/UI / Frontend Lead (สมหมาย)** | **Low** | • *ใช้ต่อได้:* Design System, Figma Prototype เส้นทางข้อความ R1 (ตาม `Sprint Plan` สัปดาห์ 1–4 ทำงานต่อได้ 100%)<br>• *ต้องปรับ:* ชะลอการลงรายละเอียด UI อัดเสียง/Transcript Confirmation ไว้หลังผ่าน Gate (หรือติดป้าย `R2 Conditional` ในภาพรวม) |
| **Fullstack — Auth/Governance/Portal (กิติกร)** | **Low** | • *ใช้ต่อได้:* งาน R1 ทั้ง 8 FRs (`FR01/02/04/14/17/32/34/35`), Use Case Diagram `UC02/UC07` (ตาม `Sprint Plan`), และ R2 Planned (`FR03/12/UC01`)<br>• *ต้องปรับ:* งาน `FR05.1` (Audio Retention/Deletion) และ `NFR18` (Audio ACL) รอการเปิดใช้งานตาม Gate; คงสิทธิ์ Deny-by-Default สำหรับเส้นทางเสียง |
| **Fullstack — Interview Engine/Worker (จิรเมธ)** | **Low** | • *ใช้ต่อได้:* งาน R1 ทั้ง 6 FRs (`FR05/07/33/36/37/38`), To-be Swimlane & `UC04/UC06` (ตาม `Sprint Plan`), และ R2/R3 Planned (`FR06/07/20/22–29/31`)<br>• *ต้องปรับ:* งาน `FR16` (Voice/Mixed switching) รอ Gate; คง Text Default (`FR05`) |
| **BA / QA / Data Curator (ณัฐพล)** | **Medium** | • *ใช้ต่อได้:* บทที่ 3 As-is Swimlane, คลัง 50 คำถาม, DataHub Dataset, แผนทดสอบ `TC-001`–`TC-025`<br>• *ต้องปรับ (หลังอนุมัติ CR-001):* อัปเดต RTM / Excel Candidate ฉบับใหม่ (`CR001_CANDIDATE`), ซิงก์ Cross-reference, และแยกสถานะการทดสอบ R2-01 |
| **Sprint Planning (Ch.2–3 & R1)** | **None** | `InterviewX_Chapter_2_3_Sprint_Plan_TH.md` ระบุให้ทำ Prototype เส้นทางข้อความ R1 ก่อนอยู่แล้ว จึง **ไม่สะดุดเลย** |
| **Jira Backlog** | **Low–Medium** | ไม่ต้องลบ Issue เก่า; เพียงติด Label `R2-Conditional-Voice` และผูก Gate Blocker `VG-01..VG-08` (รอไฟล์ Jira จริงจากทีมและอนุมัติจาก PM) |
| **Milestones & Critical Path** | **Low (Positive)** | ลดความเสี่ยง Critical Path ในเดือน พ.ค.–ก.ค. 2570; ปกป้อง `Gate R2`, `Gate R3`, และตารางเก็บข้อมูลวิจัย A/B/C & SUS |

---

## 3. Stage 4 — ข้อเสนอเกณฑ์ความพร้อมระบบเสียง (Proposed Voice Readiness Gate)

เกณฑ์ทั้งหมดด้านล่างเป็น **`PROPOSED CRITERIA — PENDING APPROVAL`** จนกว่าจะได้รับการพิจารณาและอนุมัติจากนรงศ์ศักดิ์ คณะผู้จัดทำ และอาจารย์ที่ปรึกษาตามกระบวนการโครงการ โดย **ไม่กำหนดค่าตัวเลข MAE, ICC, WER, CER หรือ Threshold ใหม่โดยไม่มีหลักฐานและการอนุมัติ**

### 3.1 ด่านพัฒนา 8 ข้อ (`VG-01` ถึง `VG-08`) และด่านตรวจรับก่อนเปิดใช้ 5 ข้อ

#### ระดับที่ 1: Development Authorization Gate (ก่อนนำ Voice เข้าสู่ Sprint ที่ผูกพันการส่งมอบใน R2)

ต้องประเมินและผ่านเกณฑ์ทั้ง 8 ข้อก่อนอนุมัติให้นักพัฒนาเริ่มลงมือสร้าง Feature Voice (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`) บนสายหลักของ R2:

| รหัสเกณฑ์ | เกณฑ์ที่เสนอ (Proposed Criteria — Pending Approval) | หลักฐานอ้างอิงที่ใช้ตรวจ | ผู้ตรวจทานที่เสนอ |
|---|---|---|---|
| **VG-01** | **R1 Core Functional Requirements ผ่าน Acceptance Test** ครบทุกกรณีสำคัญ (`TC-001`–`TC-024`, `AI/PRIV/GOV/OPS/UX-C01`) และผ่าน `Gate R1` | รายงานผลทดสอบ RTM ฝั่ง R1 (`PASSED`) | BA/QA + PM & Tech Lead |
| **VG-02** | **AI Evaluation ผ่านเกณฑ์คุณภาพที่ได้รับอนุมัติ** (ระบบประเมินข้อความด้วย Typhoon 2 ทำงานเสถียรและพร้อมหรือผ่านเกณฑ์รูบริกตามแผนที่อนุมัติ) | บันทึกผลประเมินโมเดลใน DataHub / Staging | PM & Tech Lead (AI) + อาจารย์ |
| **VG-03** | **มีหลักฐานการตรวจสอบผลประเมินร่วมกับผู้เชี่ยวชาญตามแผนวิจัย** (ยืนยันความก้าวหน้าหรือความพร้อมของ Blind Rating / การปรับเทียบผู้เชี่ยวชาญโดยไม่ถูกเบี่ยงเบนทรัพยากร) | บันทึกการปรับเทียบ/ตรวจผลผู้เชี่ยวชาญ (ลดการระบุตัวบุคคล) | BA/QA + อาจารย์ที่ปรึกษา |
| **VG-04** | **ไม่มี Critical Defect (`S1`) ที่ขัดขวางการทำงานของระบบหลัก** ค้างอยู่ใน Production/Staging ของ R1 | Defect Log ยืนยัน `Open S1 = 0` | BA/QA + Deputy PM |
| **VG-05** | **STT ผ่านการประเมินความเป็นไปได้ (Feasibility Study) ด้านภาษาไทย ภาษาอังกฤษ และศัพท์เทคนิค** (Code-switching ในบริบทวิศวกรซอฟต์แวร์) บนชุดทดสอบย่อย *โดยยังไม่มีการกำหนดค่า WER/CER คงที่จนกว่าจะมีหลักฐานนำร่องและอนุมัติ* | รายงานผลศึกษาความเป็นไปได้ของ STT (PoC Report) | PM & Tech Lead (AI) |
| **VG-06** | **มีมาตรการ Security, Privacy, Audio Retention และ Data Deletion** ออกแบบและทบทวนครบ (`FR05.1` Opt-in/Opt-out, `NFR18` Private Storage ห้าม Public URL, ห้าม Researcher โหลดเสียงดิบ, นโยบาย TTL และ DSR ลบไฟล์เสียง, และพิจารณาขอบเขตจริยธรรม `AOD-07` กรณีเก็บเสียงจริง) | เอกสารออกแบบ Privacy/ACL/TTL + ผลตรวจความสอดคล้อง `AOD-07` | Fullstack (Auth/PDPA) + PM |
| **VG-07** | **มีเวลา บุคลากร งบประมาณ และโครงสร้างพื้นฐานเพียงพอ** (วันทำงานคงเหลือใน R2, GPU/STT Compute Budget, Object Storage) โดยไม่เบียดบัง R2 Planned, R3 และงานวิจัยหลัก | ตารางกำลังคน/วันคงเหลือ และประมาณการทรัพยากร R2 | PM + Deputy PM |
| **VG-08** | **ได้รับการอนุมัติอย่างเป็นทางการจากผู้มีอำนาจตามกระบวนการโครงการ** (PM & Tech Lead, ทีม และอาจารย์ที่ปรึกษาตามขอบเขตที่เกี่ยวข้อง) | บันทึกการตัดสินใจ Gate ที่มีลายมือชื่อ/หลักฐานจริง | นรงศ์ศักดิ์ + ทีม + อาจารย์ |

#### ระดับที่ 2: Release Acceptance Gate (ก่อนเปิดใช้งาน Voice จริงแก่ผู้ใช้ใน R2)

เมื่อผ่านระดับที่ 1 และพัฒนาเสร็จสิ้น ก่อนเปิด Feature Flag ให้ผู้ใช้จริงใช้งานโหมด Voice/Mixed ต้องผ่านเงื่อนไขเพิ่มเติมดังนี้:
1. **`R2-01` ผ่านการทดสอบจริงครบทุกข้อบวกและลบที่ใช้กับขอบเขตที่ขอเปิด:** ยืนยันการอัปโหลดเสียง, STT, **การตรวจแก้และยืนยัน Transcript ก่อนประเมิน (`FR05-V`)**, การคำนวณ Speech Metrics โดยไม่อนุมานบุคลิกภาพ (`FR10`), การสลับโหมด Text/Voice/Mixed (`FR16`) และ **Text Fallback** เมื่อถอดเสียงล้มเหลว
2. **Audio Privacy & Deletion Verification (`FR05.1`, `NFR18`):** ทดสอบยืนยันว่าไม่มี Public URL สำหรับไฟล์เสียง, ปฏิเสธการดาวน์โหลดเสียงดิบโดย `Researcher`, และ Cron ลบไฟล์เสียงเมื่อไม่ Opt-in หรือครบ TTL ทำงานได้จริง
3. **100% R1 Text Regression Pass:** ยืนยันว่าการเปิดใช้ Voice ไม่ทำให้ระบบฝึกสัมภาษณ์ข้อความ (`FR05`, `FR08`, `FR11`, `FR33`, `FR38`) ถดถอยหรือเกิด `S1 Defect`
4. **Cloud Cost / Quota Guard Verification (`FR38` R2):** ยืนยันการกันงบประมาณ STT + LLM Inference ไม่ให้เกินเพดานที่กำหนด
5. **Release Sign-off:** ได้รับอนุมัติเปิด Feature Flag จาก PM & Tech Lead (นรงศ์ศักดิ์) และ Deputy PM (สมหมาย)

กรณีเปิดเพียงบางส่วน ให้ผูกผลกับรหัสข้อกำหนดและรุ่นที่ทดสอบ เช่น หากทดสอบ STT โดยยังปิด FR10 ต้องยืนยันว่าไม่มีการคำนวณหรือส่งคืนตัวชี้วัด และคงผลทดสอบเชิงบวกของ FR10 ไว้เป็นงานที่ยังไม่ได้รัน ห้ามสรุปว่าผ่านทั้งชุดจากผลเฉพาะส่วน

### 3.2 รูปแบบการตัดสินใจของ Gate (`Gate Decision Outcomes`)

| ผลการตัดสินใจ | เงื่อนไขและผลดำเนินการ |
|---|---|
| **`GO`** | ผ่าน `VG-01`–`VG-08` ครบถ้วน → อนุญาตให้นำ Conditional Voice Enhancement (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`) เข้าสู่แผนพัฒนา R2 ตามขอบเขตและงบประมาณที่อนุมัติ |
| **`NO-GO`** | ไม่ผ่านเกณฑ์สำคัญ (เช่น เวลา/งบไม่พอ, R1 หรือวิจัยหลักยังต้องคุ้มครอง, หรือ STT/Privacy ยังไม่พร้อม) → **เลื่อน Voice ไปยัง Future Release**; ปิด Feature Flag ฝั่ง UI/API, คงการทดสอบ `TC-004` (Deny Voice routes), และดำเนินงานตาม R2 Planned, R3 และงานวิจัยหลักต่อไปโดยไม่กระทบเกณฑ์สำเร็จโครงงาน |
| **`PARTIAL GO`** | อนุมัติเปิดเฉพาะส่วนย่อยของ Voice (เช่น อนุญาตเฉพาะ `FR05-V` + `FR05.1` ลบเสียงทันทีหลังถอดความ โดยยังไม่เปิด `FR10` Speech Metrics หรือยังไม่เปิด Mixed Mode) → **ต้องระบุ Requirements ที่เปิดใช้, Dependencies, Security/Privacy Requirements, และ Acceptance Criteria เฉพาะส่วนนั้นให้ครบถ้วน และต้องได้รับอนุมัติเป็นลายลักษณ์อักษรก่อนเปลี่ยนขอบเขต** |

## 4. ตัวอย่างการใช้เกณฑ์เมื่อหลักฐานให้ผลต่างกัน

| สถานการณ์สมมติ | ข้อเสนอให้ผู้มีอำนาจพิจารณา | สิ่งที่ต้องตรวจอีกครั้ง |
|---|---|---|
| ตัวอย่างภาษาไทยทั่วไปถอดได้ดี แต่ชื่อเทคโนโลยีในประโยคผสมผิดจนความหมายเปลี่ยน | คง VG-05 ไว้ระหว่างทบทวน แยกตัวอย่างตามภาษาและชนิดข้อผิดพลาด | เทียบข้อความอ้างอิงกับผลก่อนผู้ใช้แก้ และรายงานจำนวนตัวอย่างแต่ละกลุ่ม |
| ประเมิน STT ได้แล้ว แต่ยังยืนยันการลบสำเนาเสียงไม่ได้ | ชะลอส่วนรับเสียงตาม VG-06 แม้มีงบเหลือ | ตรวจวงจรข้อมูลตั้งแต่รับไฟล์จนถึงงานลบและสำเนาชั่วคราว |
| ผ่านด่านพัฒนาแล้ว แต่การทดสอบซ้ำพบว่าข้อความถูกส่งสองครั้ง | ระงับการเปิดใช้จริงและตรวจผลกระทบต่อ R1 แยกต่างหาก | ทวน TC-008 และตรวจจำนวนงานประเมินกับโควตาก่อนเสนอเปิดใหม่ |

การลดขอบเขตเป็น PARTIAL GO ใช้ได้เฉพาะส่วนที่แยกการทำงานได้จริง หากส่วนที่ขอเปิดยังใช้ที่เก็บเสียงร่วมกัน การตัด FR10 ออกเพียงอย่างเดียวไม่แก้ข้อบกพร่องด้านการลบข้อมูล

