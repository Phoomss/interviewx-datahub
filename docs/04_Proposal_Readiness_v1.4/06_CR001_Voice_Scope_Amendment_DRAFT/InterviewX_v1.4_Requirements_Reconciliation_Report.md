# รายงานการกระทบยอดข้อกำหนดระบบ InterviewX v1.4 (Stage 2: Requirements Baseline Reconciliation Report)

| รายการกำกับเอกสาร | รายละเอียด |
|---|---|
| **รหัสเอกสาร** | `IX-v1.4-CR001-RECON-C` (Deliverable C) |
| **สถานะเอกสาร** | `DRAFT — STAGE 2 RECONCILIATION REPORT` |
| **แหล่งข้อมูลหลักในการตรวจนับ** | `InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx` (`REVISED_FR_V1_4` แถว 9–51, `REVISED_NFR_V1_4` แถว 9–32, `REVISED_RBAC_V1_4` แถว 9–41, `REVISED_RTM_V1_4` แถว 9–108) |
| **กติกาการตรวจนับ** | **First-Delivery Counting Rule** (นับ 1 รหัส FR เพียง 1 ครั้ง ณ ระยะแรกที่ส่งมอบจริง; ไม่นับซ้ำเมื่อขยายต่อใน R2) |
| **ผู้ประสานงาน** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (PM & Tech Lead) |
| **วันที่ตรวจสอบ** | 2026-12-30 |

---

## 1. การตรวจนับและเปรียบเทียบข้ามเอกสาร (Cross-Document Count Verification)

จากการตรวจนับ Requirement IDs รายแถวในสมุดงาน `REVISED_FR_V1_4` (ทั้งหมด 43 แถว) เทียบกับเอกสารหลักและเอกสารสนับสนุนทั้ง 8 ฉบับ พบผลดังนี้:

| เอกสาร | ยอด R1 | ยอด R2 | ยอด R3 | ยอดแผน 1 ปี | ยอด Stretch (`FR15-M`) | ยอดรวมทั้งหมด | ความสอดคล้องกับการตรวจนับจริง |
|---|---:|---:|---:|---:|---:|---:|---|
| **`REVISED_FR_V1_4` (Excel — แหล่งต้นทางจริง)** | **17** | **9** | **16** | **42** | **1** | **43** | **Source of Truth** *(หมายเหตุ: Col B แสดง R1=16 + `FR07`[R1/R2]=1 → First delivery R1=17)* |
| `REVISED_SCOPE_V1_4` (Excel `!A10:A12`) | 17 | 9 | 16 | 42 | 1 | 43 | ตรงกับ `REVISED_FR_V1_4` |
| `Delivery_Strategy_v1.4_CANDIDATE_TH.md` (หัวข้อ 1) | 17 | 9 | 16 | 42 | 1 | 43 | ตรงกับ `REVISED_FR_V1_4` |
| `Proposal_Chapter_1_v1.4_FINAL_TH.md` (หัวข้อ 1.5.1) | 17 | 9 | 16 | 42 | 1 | 43 | ตรงกับ `REVISED_FR_V1_4` |
| `SRS_v1.4_CANDIDATE_TH.md` (หัวข้อ 1.4.3, 2.2–2.4) | 17 | 9 | 16 | 42 | 1 | 43 | ตรงกับ `REVISED_FR_V1_4` |
| `Architecture_Diagrams_v1.4_CANDIDATE_TH.md` (หัวข้อ 5.1) | 17 | 9 | 16 | 42 | 1 | 43 | ตรงกับ `REVISED_FR_V1_4` |
| `MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE_TH.md` (หัวข้อ 1.2, 5) | 17 | 9 | 16 | 42 | 1 | 43 | ตรงกับ `REVISED_FR_V1_4` (และ หัวข้อ 5 L238 บันทึกเตือนเรื่องตัวเลข `17/10/15` เดิมไว้แล้ว) |
| `Thai_English_Glossary.md` (หัวข้อ 1 L022) | 17 | 9 | 16 | 42 | 1 | 43 | ตรงกับ `REVISED_FR_V1_4` |
| **`Decision_and_Approval_Pack_TH.md`** (L006) | 17 | **10** | **15** | 42 | 1 | 43 | **ไม่ตรง (Legacy Discrepancy)** — ยังใช้ตัวเลขเดิม `17/10/15` |
| **`Final_Validation_Report_TH.md`** (L006) | 17 | **10** | **15** | 42 | 1 | 43 | **ไม่ตรง (Legacy Discrepancy)** — ยังใช้ตัวเลขเดิม `17/10/15` |

### 1.1 หลักฐานการพิสูจน์ตัวเลข `17 / 9 / 16` เทียบกับสมมติฐานเดิม `17 / 10 / 15`

เหตุใดเอกสารยุคก่อนจึงเคยเขียนว่า `17 / 10 / 15` แต่การตรวจนับจริงตาม Requirement IDs เป็น **`17 / 9 / 16`**:
1. **R1 = 17 FRs (ยืนยันแน่นอน):** ประกอบด้วย 16 รหัสที่ Col B ระบุ `R1 — ขอบเขตหลักที่เสนอ` (`FR01, FR02, FR04, FR05, FR08, FR11, FR14, FR15, FR17, FR32, FR33, FR34, FR35, FR36, FR37, FR38`) **บวก 1 รหัสคือ `FR07` (แถว 27)** ซึ่ง Col B ระบุว่า `R1 (พื้นฐาน) / R2 (ขั้นสูง) — อยู่ในแผนส่งมอบ 1 ปี` ตามกติกา **First-Delivery Counting Rule** จึงนับ `FR07` ใน R1 เพียงครั้งเดียว = **17 FRs**.
2. **R2 = 9 FRs ใหม่ (ไม่ใช่ 10):** รหัสใหม่ที่เริ่มส่งมอบครั้งแรกใน R2 มีเพียง 9 แถวใน Excel ได้แก่ `FR03, FR05-V, FR05.1, FR06, FR09, FR10, FR12, FR13, FR16` (ส่วน `FR07` ขั้นสูง, `FR34/35/36` Admin UI, `FR38` Cloud Budget, `UC01`, `NFR07` Bilingual UI เป็นงานขยายของรหัสเดิมหรือ UC/NFR ไม่นับซ้ำเป็น FR ใหม่). ตัวเลข `10` ในรายงานเดิมเกิดจากการเผลอนับ `FR07` ซ้ำใน R2 หรือความสับสนระหว่าง `FR32.1` ก่อนจัดหมวด.
3. **R3 = 16 FRs ใหม่ (ไม่ใช่ 15):** รหัสใหม่ใน R3 มี 16 แถวใน Excel ได้แก่กลุ่มวิจัย 3 รหัส (`FR18, FR18.1, FR32.1`) บวกกลุ่มพาณิชย์ Sandbox 13 รหัส (`FR19, FR20, FR21, FR22, FR23, FR24, FR25, FR26, FR27, FR28, FR29, FR30, FR31`) = **16 FRs**.
4. **ผลรวมที่พิสูจน์แล้ว:** `17 (R1) + 9 (R2) + 16 (R3) = 42 FRs` ในแผน 1 ปี, และเมื่อรวม `FR15-M` (1 รหัส, Stretch Bonus นอกแผน 1 ปี) จะเท่ากับ **`43 FRs`** ตรงตามจำนวนแถวใน `REVISED_FR_V1_4` (แถว 9–51) ทุกประการ.

---

## 2. สรุปยอดการจำแนกขอบเขตตามข้อเสนอ CR-001 (Reconciled Classification & Commitment)

ยืนยันตัวเลขสมมติฐานจากข้อมูลจริงในเอกสารต้นฉบับครบถ้วน: **ข้อกำหนด Voice ทั้ง 4 รายการ (`FR05-V, FR05.1, FR10, FR16`) ถูกนับรวมอยู่ในยอด `42 FRs` จริง** จึงสรุปตารางจำแนกขอบเขตได้ดังนี้:

| Classification | Verified Count | รายการรหัสข้อกำหนด |
|---|---:|---|
| **Total FR Inventory in Workbook** | **43** | `R1 (17) + R2 (9) + R3 (16) + Stretch Bonus (1)` |
| **Total Requirements in 1-Year Roadmap** | **42** | แผนพัฒนาบน Responsive Web (`R1 + R2 + R3`) |
| **R1 Committed (Core)** | **17** | `FR01, FR02, FR04, FR05, FR07(พื้นฐาน), FR08, FR11, FR14, FR15, FR17, FR32, FR33, FR34, FR35, FR36, FR37, FR38(R1)` |
| **R2 Planned (Non-Voice)** | **5** | `FR03, FR06, FR09, FR12, FR13` *(+ การต่อยอด `FR07(ขั้นสูง), FR34/35/36 UI, FR38 Cloud, UC01, NFR07 UI`)* |
| **R2 Conditional Voice** | **4** | `FR05-V, FR05.1, FR10, FR16` *(หมายเหตุ: ส่วน Text ของ `FR16` อยู่กับ Core; Voice/Mixed เป็น Conditional)* |
| **R3 Planned (Sandbox & Research)** | **16** | `FR18, FR18.1, FR19, FR20, FR21, FR22, FR23, FR24, FR25, FR26, FR27, FR28, FR29, FR30, FR31, FR32.1` |
| **Future / Stretch Bonus (`OD-02`)** | **1** | `FR15-M` *(Native Mobile; นอกข้อผูกพันหลัก 1 ปี)* |

### สรุปการแบ่งระดับข้อผูกพันการส่งมอบ (Delivery Commitment Summary)

| ตัวชี้วัดการส่งมอบ (1-Year Roadmap Scope) | จำนวน (FRs) | สูตรอ้างอิง |
|---|---:|---|
| **Requirement Inventory (1-Year Roadmap)** | **42 FRs** | `17 + 9 + 16` *(ไม่นับซ้ำ FR ที่ขยายใน R2)* |
| **Planned Delivery (Non-Conditional Commitment)** | **38 FRs** | `17 (R1 Committed) + 5 (R2 Planned) + 16 (R3 Planned)` |
| **Conditional Voice Enhancement** | **4 FRs** | `FR05-V, FR05.1, FR10, FR16 (Voice/Mixed)` |
| **Maximum Delivery with Activated Voice** | **42 FRs** | `38 (Planned) + 4 (Activated Conditional Voice)` |
| **Grand Total Inventory incl. Stretch Bonus** | **43 FRs** | `42 (Roadmap) + 1 (FR15-M)` |

---

## 3. บัญชีรายการ Functional Requirements ครบทั้ง 43 รหัส (`REVISED_FR_V1_4` Rows 9–51)

| แถว Excel | รหัส FR | ระยะแรกที่ส่งมอบ (First Delivery) | งานต่อยอดใน R2 | Baseline v1.4 Col C (ปัจจุบัน) | สถานะที่เสนอใน CR-001 |
|---:|---|---|---|---|---|
| 9 | `FR01` | R1 | — | `UNCHANGED` | **Core Committed (R1)** |
| 10 | `FR02` | R1 | — | `MODIFIED` | **Core Committed (R1)** |
| 11 | `FR04` | R1 | — | `MODIFIED` | **Core Committed (R1)** |
| 12 | `FR05` | R1 | — | `UNCHANGED` | **Core Committed (R1 — Text Interview)** |
| 13 | `FR08` | R1 | — | `PENDING DECISION` | **Core Committed (R1)** |
| 14 | `FR11` | R1 | — | `MODIFIED` | **Core Committed (R1)** |
| 15 | `FR14` | R1 | — | `UNCHANGED` | **Core Committed (R1)** |
| 16 | `FR15` | R1 | — | `PENDING DECISION` | **Core Committed (R1 — Responsive Web)** |
| 17 | `FR17` | R1 | — | `MODIFIED` | **Core Committed (R1)** |
| 18 | `FR32` | R1 | — | `UNCHANGED` | **Core Committed (R1)** |
| 19 | `FR33` | R1 | — | `UNCHANGED` | **Core Committed (R1)** |
| 20 | `FR34` | R1 | Admin CMS UI | `PENDING DECISION` | **Core Committed (R1)** + **Planned Enhancement (R2 UI)** |
| 21 | `FR35` | R1 | Auto DSR UI | `PENDING DECISION` | **Core Committed (R1)** + **Planned Enhancement (R2 UI)** |
| 22 | `FR36` | R1 | Appeal Queue UI | `PENDING DECISION` | **Core Committed (R1)** + **Planned Enhancement (R2 UI)** |
| 23 | `FR03` | R2 | — | `PENDING DECISION` | **Planned Enhancement (R2)** |
| 24 | **`FR05-V`** | **R2** | — | `DEFERRED` *(ตกค้าง)* | **Conditional Enhancement (R2 Voice — Subject to Gate)** |
| 25 | **`FR05.1`** | **R2** | — | `DEFERRED` *(ตกค้าง)* | **Conditional Enhancement (R2 Voice — Subject to Gate)** |
| 26 | `FR06` | R2 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R2)** |
| 27 | `FR07` | R1 (พื้นฐาน) | R2 (ขั้นสูง) | `MODIFIED` | **Core Committed (R1)** + **Planned Enhancement (R2)** *(นับ 1 ครั้งที่ R1)* |
| 28 | `FR09` | R2 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R2)** |
| 29 | **`FR10`** | **R2** | — | `DEFERRED` *(ตกค้าง)* | **Conditional Enhancement (R2 Voice — Speech Metrics Retained)** |
| 30 | `FR12` | R2 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R2)** |
| 31 | `FR13` | R2 | — | `PENDING DECISION` | **Planned Enhancement (R2)** |
| 32 | **`FR16`** | **R2** | — | `DEFERRED` *(ตกค้าง)* | **Conditional Enhancement (R2 Voice/Mixed) / Core Text Preserved** |
| 33 | `FR18` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3)** |
| 34 | `FR18.1` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3)** |
| 35 | `FR19` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3 Sandbox)** |
| 36 | `FR20` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3 Sandbox)** |
| 37 | `FR21` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3 Sandbox)** |
| 38 | `FR22` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3 Sandbox)** |
| 39 | `FR23` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3 Sandbox)** |
| 40 | `FR24` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3 Sandbox)** |
| 41 | `FR25` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3 Sandbox)** |
| 42 | `FR26` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3 Sandbox)** |
| 43 | `FR27` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3 Sandbox)** |
| 44 | `FR28` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3 Sandbox)** |
| 45 | `FR29` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3 Sandbox)** |
| 46 | `FR30` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3 Sandbox)** |
| 47 | `FR31` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3 Sandbox)** |
| 48 | `FR32.1` | R3 | — | `DEFERRED` *(ตกค้างใน Col C)* | **Planned Enhancement (R3)** |
| 49 | `FR15-M` | Future / Stretch | — | `DEFERRED` | **Future / Stretch Bonus (`OD-02`)** |
| 50 | `FR37` | R1 | — | `CLARIFICATION` | **Core Committed (R1)** |
| 51 | `FR38` | R1 (Quota) | R2 (Cloud Budget) | `PENDING DECISION` | **Core Committed (R1)** + **Planned Enhancement (R2 Cloud)** |

> **ข้อสังเกตสำคัญ:** ใน `REVISED_FR_V1_4` คอลัมน์ C (`สถานะการเปลี่ยนแปลง`) เดิมบันทึกประวัติการเทียบกับรุ่น v1.3 ทำให้แถว R2 และ R3 ยังมีป้าย `DEFERRED` ติดอยู่ ทั้งที่คอลัมน์ B (`ระยะที่เสนอ`) ได้ปรับเป็น `R2/R3 — อยู่ในแผนส่งมอบ 1 ปี` แล้ว; การเพิ่มคอลัมน์ **`Delivery Classification`** ใหม่ใน Stage 8 (หากได้รับอนุมัติ) จะช่วยแยก "สถานะการส่งมอบปัจจุบัน" ออกจาก "ประวัติการเปลี่ยนแปลงเทียบ v1.3" ได้อย่างชัดเจน

---

## 4. ข้อกำหนดแยกเงื่อนไขและการตรวจสอบ NFR / RBAC / RTM

### 4.1 กฎแยกเงื่อนไขของ `FR16` (Text vs Voice/Mixed)
- **Text Mode (Core Committed):** ระบบรองรับการฝึกสัมภาษณ์แบบข้อความเป็นค่าเริ่มต้นถาวร (ผ่าน `FR05` ใน R1 และเป็นโหมดหลักต่อเนื่องใน R2–R3) **ไม่ขึ้นอยู่กับ Voice Readiness Gate**
- **Voice Mode และ Mixed Mode (`FR16` R2 Conditional):** เฉพาะตัวเลือกและการสลับไปใช้ Voice หรือ Mixed Mode เท่านั้นที่อยู่ภายใต้ `R2 Conditional Enhancement` และต้องปิดตัวเลือกที่ยังไม่ได้รับอนุญาตและปฏิเสธคำขอที่ฝั่งเซิร์ฟเวอร์จนกว่าจะผ่านการตรวจรับในขอบเขตนั้น

### 4.2 กฎคงรายละเอียด `FR10` (Speech Metrics)
- `FR10` (การวิเคราะห์ความเร็วในการพูด WPM, จังหวะหยุดพูด Pauses และคำฟุ่มเฟือย Filler Words โดยไม่อนุมานบุคลิกภาพ) **คงไว้ใน Requirement Inventory และอยู่ในกลุ่ม R2 Conditional Enhancement** ในรอบ `CR-001` เพื่อไม่รบกวนงานออกแบบและโครงสร้างตาราง `evaluation.speech_metrics` ของทีม
- หากในอนาคตผู้รับผิดชอบโครงการต้องการย้าย `FR10` ออกจาก R2 ไปเป็น Future Feature ต้องจัดทำเป็น **Change Request แยกต่างหาก** (เช่น `CR-002`) และขออนุมัติจาก Project Owner

### 4.3 ความแตกต่างระหว่าง Approved Future Features กับ Proposed Future Features

| ประเภท | รายการ | สถานะใน Baseline |
|---|---|---|
| **Approved Stretch Bonus / Future in Baseline (`OD-02`)** | `FR15-M` (Native Mobile Application) | ได้รับการบันทึกใน Baseline v1.4 แล้ว (`REVISED_FR_V1_4` R49) |
| **Proposed Future Features (ไม่ปรากฏใน Baseline เดิม)** | Real-Time AI Voice Conversation, Advanced Voice Interaction, Multimodal Interview, Video-Based Interview, Multi-Job Expansion *(การขยายสายงานนอก Software Engineer Internship)* | **`PROPOSED FUTURE FEATURE ONLY`** — ห้ามถือเป็นขอบเขตที่ได้รับอนุมัติใน Baseline v1.4 |

### 4.4 การกระทบยอด NFR (24), RBAC (33) และ RTM (100 แถว)

| ทะเบียน | ยอดรวมใน Excel | ส่วนที่ไม่เกี่ยวข้องกับ Voice (คงเดิม) | ส่วนที่ได้รับผลกระทบจาก CR-001 (Conditional Voice) |
|---|---:|---:|---:|
| **`REVISED_NFR_V1_4`** | **24** | 23 (`NFR01–NFR17, NFR19–NFR24`) | **1** (`NFR18` — แยกเก็บเสียงใน Private Object Storage; เพิ่ม Applicability Condition) |
| **`REVISED_RBAC_V1_4`** | **33** | 29 | **4** (`FR05-V, FR05.1, FR10, FR16` แถว 14, 15, 20, 26; ปรับถ้อยคำให้ตรง R2 Conditional Gate) |
| **`REVISED_RTM_V1_4`** | **100** | 91 *(43 FR + 24 NFR + 33 RBAC ลบส่วน Voice)* | **9** *(แถว `FR05-V, FR05.1, FR10, FR16` ใน FR = 4, `NFR18` = 1, `FR05-V, FR05.1, FR10, FR16` ใน RBAC = 4)* |

ใน RTM ทั้ง 9 แถวที่เกี่ยวข้องกับ Voice ให้แยก 5 แถว FR/NFR ที่อ้าง `R2-01` โดยตรงออกจาก 4 แถว RBAC ที่ยังต้องตรวจ `TC-004` ขณะปิด Voice ส่วน 91 แถวที่เหลือเป็นจำนวนแถวที่ไม่เกี่ยวกับ Voice การนับนี้ไม่ใช้บอกจำนวนกรณีทดสอบที่ต้องรันใน R1

## 5. วิธีนับซ้ำและตีความกรณีที่หนึ่งรหัสมีหลายโหมด

1. อ่านคอลัมน์ A ตั้งแต่แถว 9 ของชีต FR แล้วตรวจรหัสซ้ำก่อนรวมยอด รหัสฐาน FR01–FR38 มี 38 รหัส ส่วน FR05-V, FR05.1, FR18.1, FR32.1 และ FR15-M เป็นอีก 5 รหัส จำนวนรหัสฐาน 38 บังเอิญเท่ากับจำนวนงานตามแผน แต่สมาชิกต่างกัน
2. ตัด FR15-M ออกจากยอดหนึ่งปี แล้วแยก FR05-V, FR05.1, FR10 และ FR16 เฉพาะส่วน Voice/Mixed ออกจากยอดในแผนที่ไม่ขึ้นกับ Voice จึงเหลือ 17 + 5 + 16 = 38 รายการ การคง Text ใน FR16 เป็นพฤติกรรมที่ต้องตรวจใน R1 อยู่แล้ว ห้ามเพิ่มยอดเป็น 39
3. ตรวจยอด RTM แยกตามแหล่งที่มา 43 FR + 24 NFR + 33 RBAC = 100 แถว การพบ R2-01 หลายแถวแสดงว่ากรณีทดสอบเดียวครอบคลุมหลายข้อกำหนด จึงห้ามใช้จำนวนแถวแทนจำนวนครั้งที่รัน
4. หากยอดเท่าเดิมแต่รายชื่อเปลี่ยน ให้เทียบผลต่างของรหัสทั้งสองทิศทาง แล้วตรวจสิทธิ์และกรณีทดสอบของรหัสที่หายหรือเพิ่มก่อนสรุปผล

