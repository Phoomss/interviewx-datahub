# รายงานการตรวจสอบความสอดคล้องข้ามเอกสารฉบับละเอียด (Stage 9: Comprehensive Cross-Document Consistency Validation Report)

| รายการกำกับเอกสาร | รายละเอียด |
|---|---|
| **รหัสเอกสาร** | `IX-v1.4-CR001-VAL-S9` (Expanded Audit Edition) |
| **สถานะเอกสาร** | `TEAM APPROVED (2026-12-30) — PENDING ADVISOR SIGN-OFF` *(ผ่านการตรวจสอบข้ามเอกสารและการทวนซ้ำหลังทีมอนุมัติเมื่อ `2026-12-30`)* |
| **ขอบเขตการทวนล่าสุด** | เอกสาร 06–08 และไฟล์คู่เทียบใน 01–02 ผลในหัวข้อ 1–5 เป็นประวัติเดิมที่รวมเอกสารเสริมภายนอกชุดนี้ |
| **ผู้ควบคุมการตรวจสอบ** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (PM & Tech Lead) และสคริปต์ตรวจจับอัตโนมัติ (Python/openpyxl/difflib) |
| **วันที่ตรวจสอบ** | 2026-12-30 |

---

## ผลทวนหลังขยายรายละเอียดและทีมอนุมัติ ณ 30 ธ.ค. 2569

**สถานะปัจจุบัน** ทีมตรวจสอบและอนุมัติชุดแก้ไข `CR-001` ครบทั้ง 5 คนแล้วเมื่อ `2026-12-30` (`TEAM APPROVED — PENDING ADVISOR SIGN-OFF`) โดยซิงก์ชุด `09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/`, `Upload Mirror` และตรวจสอบความสอดคล้องซ้ำเรียบร้อยแล้ว (หัวข้อ 1–5 ด้านล่างบันทึกประวัติการตรวจ Stage 9 ตั้งต้น และข้อ 3 ในหัวข้อ 5 แก้สารบัญเฉพาะ SRS ฉบับ Candidate แล้ว)

| วิธีตรวจรอบนี้ | ผลและขอบเขต |
|---|---|
| เทียบคอลัมน์ A แถว 9 ถึงแถวสุดท้ายกับ Excel ใน 01_FINAL_TH ตามลำดับ | FR 43, NFR 24, RBAC 33 และ RTM 100 แถวตรงกัน ไม่พบรหัสซ้ำภายในแต่ละชีต การตรวจนี้ไม่ยืนยันว่าข้อความทุกคอลัมน์เหมือนกัน |
| นับค่า I9:I108 ใน REVISED_RTM_V1_4 | PLANNED ทั้ง 100 แถว ไม่มีผลรันจริงในคอลัมน์นี้ |
| คัดแถวที่คอลัมน์ D เป็น R2-01 แล้วตรวจ K | FR05-V, FR05.1, FR10, FR16 และ NFR18 มีสถานะ NOT ACTIVATED ให้ตรวจ Text แยกตาม Testing หัวข้อ 6 |
| ตรวจปลายทางลิงก์ไฟล์ใน Markdown ชุด 06–08 ยกเว้น Diff ประวัติ | เปลี่ยนลิงก์ชื่อเก่าเป็นชื่อ Candidate และใช้พาธสัมพัทธ์สำหรับเอกสารกำกับ ตรวจการมีอยู่ของไฟล์ในคลัง ไม่รวม URL ภายนอกและจุดยึดทุกหัวข้อ |

ก่อนรับรองซ้ำ ให้ผู้ตรวจทวนเกณฑ์เพิ่มเติมใน SRS และ Testing เทียบกับมติ ตรวจการแสดงผลแผนภาพ และเทียบสำเนาสำหรับเผยแพร่กับรุ่นล่าสุดอีกครั้ง การตรวจรอบนี้ไม่รวมการรันระบบหรือการอนุมัติแทนทีม

### ผลตรวจเพิ่มเติมก่อนส่งให้ทีมพิจารณา

- เทียบ SRS หัวข้อ 8 กับฉบับ 01 ได้รหัสตรงกันตามลำดับ 100 แถว รวมแถว RBAC ที่ระบุเป็นช่วง FR19–FR21 และ FR22–FR29 ชุดใช้งานยังเป็น UC01–UC11 ส่วน UC12 เป็นประวัติจาก v1.2
- เทียบรหัสที่อ้างในเอกสาร Testing ได้ชุดเดิม 42 รหัส ได้แก่ TC-001 ถึง TC-025 กรณีเพิ่มเติม 8 รหัส และกรณี R2/R3 อีก 9 รหัส จำนวนนี้เป็นจำนวนรหัสที่ปรากฏในเอกสาร
- ผลตรวจข้อ 10 ในตารางเก่าด้านล่างใช้กับรุ่นก่อนเปลี่ยนลิงก์เท่านั้น ฉบับล่าสุดของบทที่ 1 หัวข้อ 1.2–1.3 ต่างจากฐานที่ชื่อไฟล์ปลายทางระเบียบวิธีวิจัยหนึ่งแห่ง เมื่อปรับชื่อไฟล์นั้นให้ตรงกัน เนื้อหาทั้งสองส่วนตรงกับต้นฉบับ

| ประเด็น | สิ่งที่พบและวิธีตรวจซ้ำ |
|---|---|
| ที่มาของไฟล์ | เทียบไฟล์คู่กันตามตารางใน หัวข้อ 17.1 ของสรุปส่งมอบและตรวจแยก Decision Pack จาก 02 |
| สิทธิ์และการอนุมัติ | ใน SRS หัวข้อ 2.3, 3.7.2 และ 4.3 ต้องแยกการพัฒนาใน E3 จากการเปิดใช้จริง สวิตช์ที่ยังปิดต้องปฏิเสธแม้ได้รับอนุมัติให้พัฒนาแล้ว |
| อายุเสียง | เทียบ SRS หัวข้อ 3.7.2 กับภาพ 7.1 และ Testing หัวข้อ 6 กรณีไม่เลือกเก็บแล้วปิดหน้าก่อนยืนยัน ต้องติดตามการลบโดยไม่สร้างงานประเมิน |
| ผลทดสอบ | ตรวจผลรายข้อกำหนดใน RTM โดยเฉพาะ FR10 ที่ยังปิดแม้อนุมัติ STT บางส่วน ผลปฏิเสธที่ผ่านไม่ใช่ผลการคำนวณตัวชี้วัด |
| Jira | ใช้ลำดับ Spike → มติพัฒนา → งานเสียงและการทดสอบ → มติเปิดใช้ ยังไม่ได้ทดสอบการนำเข้า CSV หรือ JQL ในโครงการจริง |

**ข้อจำกัดที่ต้องทวนก่อนเผยแพร่** สมุดงานเดิมใน 07 ใช้ข้อความรวมเรื่องสิทธิ์ในแถว RBAC 14, 15, 20, 26 ให้อ่านคู่กับ SRS หัวข้อ 4.3 เสมอ โดยเฉพาะกรณีอนุมัติเพียงบางส่วน หากจะแจกสมุดงานเดี่ยว ให้ทวนรายละเอียดสิทธิ์รายบทบาทและด่านเปิดใช้งานในสมุดงานก่อน ส่วนผลการทดสอบระบบและการลงนามยังต้องใช้หลักฐานจริง

## 1. ผลการตรวจสอบ 16 ประเด็นหลักตาม Stage 9 (หัวข้อ 16) พร้อมหลักฐานรายไฟล์

| ลำดับ | รายการที่ตรวจสอบ | ผล | หลักฐานยืนยันเชิงประจักษ์จากการตรวจสอบจริง |
|---:|---|---|---|
| 1 | **Requirement IDs** | **PASS** | `REVISED_FR_V1_4` มี `43` รหัส FR (`FR01`–`FR38` + `FR05-V, FR05.1, FR18.1, FR32.1, FR15-M`), `REVISED_NFR_V1_4` มี `24` รหัส NFR (`NFR01`–`NFR24`), `REVISED_RBAC_V1_4` มี `33` แถว, และ `REVISED_RTM_V1_4` มี `100` แถว ตรงตาม `FINAL_TH.xlsx` 100% |
| 2 | **Requirement Counts** | **PASS** | ทุกเอกสารใน `07_CR001_CANDIDATE_TH/` รวมถึง `EN Summary` และ `Presentation v1.4` ใช้ตัวเลขเดียวกัน: `17 (R1) + 9 (R2: 5 Planned + 4 Conditional Voice) + 16 (R3) = 42 FRs` (`38 Planned + 4 Conditional = 42 Max`, + `1 FR15-M` = `43`); สคริปต์ regex ตรวจพบ **`0` จุด** ที่ยังค้างตัวเลข `R2 (10 FRs) / R3 (15 FRs)` |
| 3 | **Release Mapping** | **PASS** | R1 Core (`17`), R2 Planned (`FR03, FR06, FR09, FR12, FR13` + ขยาย `FR07/34/35/36/38/UC01/NFR07`), R2 Conditional Voice (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed]`), R3 Planned (`FR18, FR18.1, FR19–FR31, FR32.1`), Stretch Bonus (`FR15-M`) สอดคล้องกันทุกไฟล์ |
| 4 | **Delivery Classification** | **PASS** | แยก 4 กลุ่มชัดเจนใน `CR-001`, `Delivery Strategy`, `Proposal Ch.1`, `SRS`, `Excel`, `Master Knowledge Pack`, `Glossary`, `EN Summary` และ `Presentation v1.4` |
| 5 | **FR/NFR Dependencies** | **PASS** | `FR05` (Text) และ `FR08/11` (Rubric) ไม่พึ่งพา Voice/STT; `FR16` ระบุ Split Rule แยก Text = Core Committed vs Voice/Mixed = Conditional; `FR10` คง Speech Metrics ใน R2 Conditional Inventory ตามเดิม |
| 6 | **RBAC Permissions** | **PASS** | `REVISED_RBAC_V1_4` แถว `14, 15, 20, 26` (`FR05-V, FR05.1, FR10, FR16`) และ `SRS หัวข้อ 4.3` ระบุ `Deny-by-Default` ใน R1 และเมื่อยังไม่ผ่าน Voice Readiness Gate; `FR16` Col `F26` คงสิทธิ์ Text Mode สำหรับ `Registered User` |
| 7 | **Use Case Mapping** | **PASS** | `UC01–UC11` ครบถ้วน; `UC05` กำกับ `R2 CONDITIONAL — SUBJECT TO APPROVAL (CR-001)` ทั้งใน `SRS หัวข้อ 3.5–3.6`, `Architecture Diagrams หัวข้อ 1.2`, และ `ix-usecase-practice_v1.4_CR001_CANDIDATE.svg` (กรอบเส้นประสีม่วง `#7b1fa2`) |
| 8 | **Test Case Mapping** | **PASS** | คง Test Case IDs เดิมครบ (`TC-001`–`TC-025`, `AI-C01`–`GOV-C01`, `R2-01`–`R3-04`); `R2-01` กำกับ `NOT ACTIVATED`; **`TC-004` (Deny Voice)** คงเป็น Active Mandatory; ไม่มีแถวใดใน `REVISED_RTM_V1_4` ถูกปรับเป็น `PASSED` (`0/100 PASSED`) |
| 9 | **Architecture References** | **PASS** | ลิงก์ `./diagrams/ix-usecase-practice_v1.4_CR001_CANDIDATE.svg` มีไฟล์อยู่จริง; `Fig 1.1`, `Fig 2.2`, `001_core.sql`, `public-v1.openapi.yaml` และ `internal-evaluation.openapi.yaml` ยืนยันว่า Text Pipeline ทำงานได้โดยไม่พึ่งพา STT |
| 10 | **Research Scope** | **PASS** | ตรวจเทียบ Byte-for-Byte ยืนยันว่า `Proposal Ch.1 หัวข้อ 1.2` (วัตถุประสงค์ 3 ข้อ) และ `หัวข้อ 1.3` (`RQ1–RQ3`) ไม่ถูกแก้ไขเลย; `Research Methodology หัวข้อ 1.3` กำหนด `Text-First Research Boundary` และห้ามปะปนผล Voice กับ Text |
| 11 | **Roadmap** | **PASS** | ไทม์ไลน์ 12 เดือน (`พ.ย. 2569 – ต.ค. 2570`) และ `Gate P0 → R1 → R2 → R3` สอดคล้องกันใน `Delivery Strategy หัวข้อ 4`, `Proposal Ch.1 หัวข้อ 1.8`, `SRS หัวข้อ 10.1`, `Master Pack หัวข้อ 4.4` และ `Presentation v1.4` สไลด์ 18–19 |
| 12 | **Team Responsibilities** | **PASS** | โครงสร้าง Dual Leadership 5 คน (`นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล`) และผู้รับผิดชอบโมดูลคงเดิม 100% ทุกฉบับ ไม่มีการเปลี่ยน Assignee |
| 13 | **Acceptance Criteria** | **PASS** | เกณฑ์ `Gate R2` และ `Gate R3` ไม่ให้ `R2-01` / Audio TTL เป็นตัวบล็อกหาก Voice ได้มติ `NO-GO`; `Voice Readiness Gate (VG-01..VG-08)` 2 ระดับตรงกันทุกฉบับและไม่กำหนดค่าตัวเลข MAE/ICC/WER/CER ที่ไม่ได้รับอนุมัติ |
| 14 | **Security Requirements** | **PASS** | `NFR18` (Private Object Storage + ห้าม Researcher โหลดเสียงดิบ), `TC-004` (Deny Voice when Inactive) และ `VG-06` สอดคล้องกัน |
| 15 | **Privacy Requirements** | **PASS** | `FR05.1` (Opt-in แยก/TTL), `NFR09` (แยกข้อความ R1 จากเสียง R2 Conditional), และ `AOD-07` IRB Gate ระบุชัดเจนใน `SRS หัวข้อ 6.6`, `Research Methodology หัวข้อ 1.3, 5.2` |
| 16 | **Approval Status** | **PASS** | คงประวัติลงนามฐาน `27 ธ.ค. 2569` ไว้ครบถ้วนใน `Decision Pack` และ `REVISED_SCOPE_V1_4!B15:D15`; ช่องลงนาม `CR-001` และอาจารย์ที่ปรึกษาคงว่างไว้รอลงนามจริง (`0` ลายเซ็นสมมติ) |

---

## 2. เมทริกซ์ตรวจสอบความสอดคล้องรายเอกสาร (10-Document × 8-Criterion Matrix)

| เอกสารใน `07_CR001_CANDIDATE_TH/` | ยอด `38+4=42` | `Text-First, Voice-Ready` | `VG-01..VG-08` & `GO/NO-GO` | `FR16` Split Rule | `FR10` Retained | คง ID เดิมครบ | คงลงนาม 27 ธ.ค. 69 | ไม่มีผล/ลายเซ็นปลอม |
|---|---|---|---|---|---|---|---|---|
| 1. `Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md` | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 2. `Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md` | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 3. `FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 4. `Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md` | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 5. `SRS_v1.4_CR001_CANDIDATE_TH.md` | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 6. `Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md` + SVG | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 7. `Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md` | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 8. `Research_Methodology_v1.4_CR001_CANDIDATE_TH.md` | PASS* | PASS | PASS | PASS | PASS* | PASS | PASS | PASS |
| 9. `Thai_English_Glossary_CR001_CANDIDATE.md` | PASS | PASS | PASS | PASS* | PASS | PASS | PASS | PASS |
| 10. `MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md` | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |

*(หมายเหตุ: `PASS*` = เอกสารเฉพาะทางที่ไม่ได้อ้างครบทุก FR รายตัว แต่เนื้อหาสอดคล้องและไม่มีข้อความขัดแย้งกับกติกาดังกล่าว)*

---

## 3. รายงานตรวจสอบโครงสร้างสมุดงาน Excel (`CR001_CANDIDATE_TH.xlsx`)

| แผ่นงาน | แถวข้อมูลจริง | คอลัมน์ | Merged Cells | สี Option A ที่ตรวจพบ (RGB) | สถานะ |
|---|---|---|---|---|---|
| `REVISED_SCOPE_V1_4` | `R9–R17` (9 แถว รวมแถวสรุป CR-001) | `A–D` (4) | `A1:D1, A2:D2, A3:D3, A7:D7` | Legend เดิม + `B6` Light Purple `#E1BEE7` | **PASS** |
| `REVISED_FR_V1_4` | `R9–R51` (**43 FRs**) | `A–K` (11) | `A1:K1, A2:K2, A3:K3, A7:K7` | `#FFF9C4` (แก้), `#C8E6C9` (เพิ่ม), `#E1BEE7` (Conditional 4 แถว) | **PASS** |
| `REVISED_NFR_V1_4` | `R9–R32` (**24 NFRs**) | `A–K` (11) | `A1:K1, A2:K2, A3:K3, A7:K7` | `#E1BEE7` บน `NFR18` (`R12`), `#C8E6C9` บน `NFR09` cross-ref | **PASS** |
| `REVISED_RBAC_V1_4` | `R9–R41` (**33 แถว**) | `A–N` (14) | `A1:N1, A2:N2, A3:N3, A7:N7` | `#FFF9C4` + `#E1BEE7` บน `FR05-V, FR05.1, FR10, FR16` | **PASS** |
| `REVISED_RTM_V1_4` | `R9–R108` (**100 แถว**) | `A–L` (12) | `A1:L1, A2:L2, A3:L3, A7:L7` | `#E1BEE7` บน 9 แถว Voice; **`0/100` `PASSED`** | **PASS** |
| `CHANGE_LOG_V1_4` | `R9–R108` (เดิม) + `R109–R115` (`CR-001`) | `A–J` (10) | `A1:J1, A2:J2, A3:J3, A7:J7` | คงประวัติเดิมครบ 100 แถว + บันทึก `CR-001` 7 แถว | **PASS** |

---

## 4. การตรวจสอบข้อห้ามเฉพาะ (หัวข้อ 16 Anti-Pattern Checklist)

- [x] **ไม่มีเอกสารใด** ระบุ Voice เป็น Mandatory โดยขัดกับ `CR-001`
- [x] **ไม่มีเอกสารใด** นับ Conditional Requirement (`4 FRs`) เป็น Committed Requirement โดยไม่แยกประเภท (`38 Planned + 4 Conditional`)
- [x] **ไม่มีเอกสารใด** กำหนด Voice เป็นเงื่อนไขผ่าน `R1` หรือเงื่อนไขความสำเร็จงานวิจัยหลัก `RQ1–RQ3`
- [x] **ไม่มีเอกสารใด** ลบ Requirement IDs เดิมหรือทำให้ Text Pipeline ต้องพึ่งพา STT
- [x] **ไม่มีเอกสารใด** อ้างอิงรหัสที่ไม่มีอยู่จริง, กำหนดค่าตัวเลข MAE/ICC/WER/CER โดยไม่มีหลักฐาน, หรือเปลี่ยนขอบเขตอื่นที่ไม่เกี่ยวข้อง
- [x] **ไม่พบการแก้ไขไฟล์ฐานเดิม/FINAL/Source Code/Database:** ตรวจ `git status` พบแก้ไขเฉพาะ `README.md` (ตามคำสั่งอัปเดตสารบัญของ PM) และสร้างไฟล์ใหม่เฉพาะในโฟลเดอร์เพิ่มใหม่เท่านั้น

---

## 5. รายการความไม่สอดคล้องเดิมนอกขอบเขต `CR-001` (Out-of-Scope Pre-Existing Findings)

ความไม่สอดคล้องต่อไปนี้มีอยู่เดิมใน Baseline `v1.4` และไม่เกี่ยวกับการปรับสถานะ Voice จึง **บันทึกแยกไว้โดยไม่แก้ไขโดยพลการ** เพื่อให้ PM พิจารณาในรอบถัดไป:
1. `Open_Decision_Register_TH.md` (`OD-09`, `AOD-11`) และ `Remaining_Open_Decisions_TH.md` ยังระบุคำอธิบายเดิมว่า `FR13` เป็น "ส่วนเสริม #1" ขณะที่เอกสาร FINAL จัด `FR13` อยู่ใน R2 Planned แล้ว
2. `SRS_v1.4` ตารางในหัวข้อ 2.2 และแถว R2 Planned ใน หัวข้อ 2.3 คอลัมน์ "สถานะการอนุมัติ" ยังมีข้อความ `PENDING TEAM APPROVAL` / `TEAM DECIDED / READY FOR SIGN-OFF` (ยกเว้น 4 แถว Voice และ `NFR18` ที่ปรับเป็น `CR-001 CANDIDATE`) แม้ทีมลงนามฐาน v1.4 แล้วเมื่อ `27 ธ.ค. 2569`
3. `SRS_v1.4` สารบัญบรรทัด 53 ยังใช้ชื่อหัวข้อ `2.3 ข้อกำหนดเชิงหน้าที่กลุ่มรอบ R2: ระบบ AI ขั้นสูงและมือถือ` ขณะที่หัวข้อจริงใน หัวข้อ 2.3 เป็น `ระบบ AI ขั้นสูง และ Cloud + ระบบเสียง`
4. ไฟล์ `05_English_Reference/` เดิม 20 ไฟล์ และ `InterviewX_ChatGPT_Project_Upload_v1.4/` (ชุดฐาน) รวมถึง `InterviewX_Proposal_Presentation_Content_v1.0.md` ยังคงข้อความ `v1.4` / `v1.0` เดิมไว้เป็น Baseline Snapshot โดยสร้างเอกสารใหม่คู่ขนานแทน (`EN_Summary.md`, `Upload_v1.4_CR001_CANDIDATE/`, และ `Presentation_Content_v1.4_CR001_CANDIDATE_TH.md`)
