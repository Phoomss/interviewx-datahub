# InterviewX — Stage 1 Source Audit Report (v1.3 Product Direction Rebaseline)

> **สถานะเอกสาร:** Stage 1 Audit Complete — **Awaiting Team Review (Before Stage 3)**  
> **วันที่ตรวจสอบ:** 13 ธันวาคม 2026  
> **หลักการสำคัญ:** เอกสารต้นฉบับทุกฉบับใน `docs-interviex/` ถูกเก็บรักษาไว้ครบถ้วน 100% ไม่มีการแก้ไข เขียนทับ ย้าย หรือลบ และไม่มีการแก้ไข Source Code, Database, Migration หรือ API Implementation

---

## 1. Audited Source Documents & SHA-256 Baseline (Verified Existing Facts)

ตรวจสอบเอกสารต้นฉบับจำนวน **20 ไฟล์** (เอกสารหลัก 5 ฉบับ + เอกสารทางเทคนิค/บริหารโครงการที่เกี่ยวข้อง 15 ฉบับ) โดยบันทึกขนาดไฟล์ และค่า SHA-256 ดังนี้:

| # | ชื่อไฟล์ | พาธใน Repository | ขนาด (Bytes) | ระดับการตรวจสอบ (Audit Coverage) | SHA-256 Hash |
|:---:|---|---|---:|---|---|
| 1 | `InterviewX_SRS_Report_v1.2_TeamRevised_TH.md` | `docs-interviex/03_SRS_Requirements/InterviewX_SRS_Report_v1.2_TeamRevised_TH.md` | 360,708 | Partial-section audit (สารบัญโครงสร้างทั้งหมด + หมวด FR/NFR R1–R3 ฉบับเต็ม; ยังไม่ได้อ่านบทที่ 4–10 ทุกบรรทัด) | `310e6ec24ced8af7bd57b6173d7b91fd643b83cc9c7658258d9d70798dd8857c` |
| 2 | `ALL_DIAGRAMS_v1.1_FINAL_TH.md` | `docs-interviex/04_System_Architecture/v1.1_diagrams/ALL_DIAGRAMS_v1.1_FINAL_TH.md` | 102,880 | Heading & Index audit (`D01`–`D27` ครบทุกหัวข้อ; รายละเอียด Mermaid อ้างอิงจาก `08_AI_ML_Engineering/README.md` และ `ALL_DIAGRAMS` index) | `2617a0dae91012def46a5c14f3fef3b0ad5f5e66369263938cec053de5516662` |
| 3 | `InterviewX_FR_NFR_RBAC_v1.2_TeamRevised_TH.xlsx` | `docs-interviex/03_SRS_Requirements/v1.1_approved/InterviewX_FR_NFR_RBAC_v1.2_TeamRevised_TH.xlsx` | 84,135 | **Full Audit** (อ่านครบทั้ง 9 Worksheets, ทุกแถว ทุกคอลัมน์, Formulas, Data Validations, Merged Cells, Freeze Panes) | `4381b90c56071fb3b2fa633dfaeb734a2a8cad444cbd681bc78e7e9329df3518` |
| 4 | `INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md` | `docs-interviex/02_Research_Analysis/survey/INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md` | 30,079 | **Full Audit** (อ่านครบทั้ง 224 บรรทัด) | `d4fc4834ea3a0f04160ffe96cb83601014bd62cf7952075e3e7c09bd83f3d365` |
| 5 | `INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2_TeamRevised.md` | `docs-interviex/07_Development_Documentation/INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2_TeamRevised.md` | 35,466 | **Full Audit** (อ่านครบทั้ง 327 บรรทัด) | `6a192b282d96d6e0d7666bdc29aa273dfe9700cf7fcdcf9077befd5092a7a998` |
| 6 | `InterviewX_Phase1_Decision_Register_TH.xlsx` | `docs-interviex/03_SRS_Requirements/v1.1_approved/InterviewX_Phase1_Decision_Register_TH.xlsx` | 11,212 | Baseline Hash Verified (ข้อมูล D-M01..D-M11 ตรวจสอบผ่านชีต `ทะเบียนการตัดสินใจ` ใน Excel v1.2) | `bcd978a694d1727d9be9fd06cbe196827688c55389c7294ce8e6610415ac73c4` |
| 7 | `InterviewX_Phase1_Requirement_Traceability_TH.xlsx` | `docs-interviex/03_SRS_Requirements/v1.1_approved/InterviewX_Phase1_Requirement_Traceability_TH.xlsx` | 25,980 | Baseline Hash Verified (อ้างอิงโครงสร้าง 40 FR / 24 NFR) | `7844bbdef5649611086a83fec660b9e67462d700451397923996ecff8f6d7542` |
| 8 | `CONSISTENCY_REVIEW_REPORT_v1.2.md` | `docs-interviex/01_Project_Management/CONSISTENCY_REVIEW_REPORT_v1.2.md` | 11,971 | Baseline Hash Verified | `b66067f50d3cb6da804cabb758e7f9e982f5af4cf1cb23bcf7fb40bad394b382` |
| 9 | `InterviewX_Development_Team_Roles_and_Module_Ownership_v1.2_TeamRevised.md` | `docs-interviex/01_Project_Management/InterviewX_Development_Team_Roles_and_Module_Ownership_v1.2_TeamRevised.md` | 15,973 | Baseline Hash Verified (เนื้อหาตรงกับ SRS 1.8 & Master Pack 11) | `cdec1ac352cf5fe6772f6ebc582e205672ed01f83225fe8c0f8dbbda367d5041` |
| 10 | `InterviewX_Sprint2_Team_Alignment_Brief_v1.2_TeamRevised.md` | `docs-interviex/01_Project_Management/InterviewX_Sprint2_Team_Alignment_Brief_v1.2_TeamRevised.md` | 10,449 | Baseline Hash Verified | `a185df4bb14133af3fd6362df9225f3910403ea2af8e498de52eeb9a028e0626` |
| 11 | `001_core.sql` | `docs-interviex/05_Database_Data_Governance/database/001_core.sql` | 10,819 | **Full Audit** (อ่านครบทั้ง 167 บรรทัด) | `adce23b49132a141d1079dd649c20e751eb46c87ca6194bdd8d90c8ed0ab5438` |
| 12 | `002_r3_services.sql` | `docs-interviex/05_Database_Data_Governance/database/002_r3_services.sql` | 4,019 | **Full Audit** (อ่านครบทั้ง 66 บรรทัด) | `65c61fd266a5c24ac79883d5099d7da5ce5f7efb93e2fa072c49d2599bcc89be` |
| 13 | `physical-erd.md` | `docs-interviex/05_Database_Data_Governance/docs/physical-erd.md` | 7,180 | Baseline Hash Verified | `2f8ccee54df6d7480b30c614422f4d145c79a9ae59265713a6747abd98c5c7c6` |
| 14 | `05_Database_Data_Governance/README.md` | `docs-interviex/05_Database_Data_Governance/README.md` | 4,028 | **Full Audit** (อ่านครบทั้ง 41 บรรทัด) | `4ebb6fbf7ec23e294012d1611e744754e4a443f06a9cf62c0c8e7a539ac21b7e` |
| 15 | `public-v1.openapi.yaml` | `docs-interviex/04_System_Architecture/interviewx-design/contracts/public-v1.openapi.yaml` | 16,648 | Partial Audit (บรรทัด 1–250 ของ 355 บรรทัด: ครอบคลุม Paths ทั้งหมดของ R1/R2/R3) | `4e08fd89b64ee1c53d73b690f720541af76e3b90328bd07fdbc2907e6919f67e` |
| 16 | `internal-evaluation.openapi.yaml` | `docs-interviex/08_AI_ML_Engineering/contracts/internal-evaluation.openapi.yaml` | 2,456 | **Full Audit** (อ่านครบทั้ง 58 บรรทัด) | `b9f94385b3289db4508bdf4670ad6c00f1a135a699bac3ca1f866eb4713573f1` |
| 17 | `08_AI_ML_Engineering/README.md` | `docs-interviex/08_AI_ML_Engineering/README.md` | 6,960 | **Full Audit** (อ่านครบทั้ง 51 บรรทัด) | `f9bb140b4218e35ca977a0d2410c6d64e1a4732c5684ed7e859e2f684ba84914` |
| 18 | `09_Testing_QA/README.md` | `docs-interviex/09_Testing_QA/README.md` | 4,416 | **Full Audit** (อ่านครบทั้ง 50 บรรทัด) | `faf0cbf158c54e43cead05841d434970ed72ef5ce5ea8c9f7145c5402da3f78e` |
| 19 | `10_Deployment_DevOps/README.md` | `docs-interviex/10_Deployment_DevOps/README.md` | 4,200 | **Full Audit** (อ่านครบทั้ง 44 บรรทัด) | `4ab7b4bcf5c769b144b1a6a360b40cd21048e996b91a7cfdd851c1c2c60940b0` |
| 20 | `InterviewX_Survey_Validated_Aggregates.xlsx` | `docs-interviex/02_Research_Analysis/survey/InterviewX_Survey_Validated_Aggregates.xlsx` | 14,073 | Baseline Hash Verified (สถิติอ้างอิงจาก `INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md`) | `37ce540ec4f31f02c80b4872cdfd6e24c562bc5d14b5ee36e915a0b391eb7af7` |

---

## 2. Missing / Not Standalone Documents (ข้อจำกัดของเอกสารใน Repository)

1. **Standalone Security & Privacy Documentation:** ไม่มีไฟล์ Markdown แยกต่างหากสำหรับ Security & Privacy ใน `docs-interviex/` (ข้อกำหนดด้านความปลอดภัยและ PDPA กระจายอยู่ใน `SRS v1.2`, `05_Database_Data_Governance/README.md`, `001_core.sql` สกีมา `privacy`, และแผนภาพ `D10, D22`)
2. **Standalone Product Direction & Scope Proposal:** ไม่มีไฟล์ข้อเสนอ Product Direction ฉบับแยกใน Repository (ทิศทางใหม่ได้มาจากคำสั่งในรอบนี้โดยตรง)
3. **Detailed Test Cases Suite:** ไม่มีเอกสาร Test Cases ระดับกรณีทดสอบรายข้อใน `09_Testing_QA/` (มีเพียง `09_Testing_QA/README.md` ที่สรุป Testing Pyramid และ DoD)

---

## 3. Original Excel Workbook Audit (`InterviewX_FR_NFR_RBAC_v1.2_TeamRevised_TH.xlsx`)

| # | ชื่อ Worksheet ต้นฉบับ | ขนาด | จำนวนรายการ | Formulas | Data Validations | Merged Cells | Freeze Panes |
|:---:|---|:---:|---|:---:|:---:|:---:|:---:|
| 1 | `FR - ข้อกำหนดเชิงหน้าที่` | 70 × 5 | **40 FRs** (R1=14, R2=10, R3=16) | 0 | 6 | 3 | None |
| 2 | `NFR - ข้อกำหนดไม่ใช่เชิงหน้าที่` | 47 × 4 | **24 NFRs** (`NFR01`–`NFR24`) | 0 | 0 | 5 | `A37` |
| 3 | `RBAC - การกำหนดสิทธิ์ผู้ใช้` | 32 × 8 | **31 แถว** × 5 Security Roles | 0 | 5 | 0 | `B4` |
| 4 | `ตารางการเข้าถึงแพลตฟอร์ม` | 8 × 5 | 5 Roles (Web vs Mobile) | 0 | — | — | — |
| 5 | `ตารางสิทธิ์ตามแพ็กเกจ` | 15 × 5 | 3 Tiers (`Free, Basic, Pro`) | 0 | — | — | — |
| 6 | `ขอบเขตแอปพลิเคชันมือถือ` | 30+ × ~5 | 30 โมดูล (17 In, 7 Out, 6 Resolved) | 0 | — | — | — |
| 7 | `การเชื่อมโยงและประสานข้อมูล` | 8+ หมวด | 8 หมวดข้อมูลหลัก | 0 | — | — | — |
| 8 | `ทะเบียนการตัดสินใจ` | 14 × 8 | 11 Decisions (`D-M01`–`D-M11`) | 0 | — | — | — |
| 9 | `บันทึกการเปลี่ยนแปลง` | 17 × 5 | ประวัติ v1.0 → v1.2 Team-Revised | 0 | 2 | 1 | `A4` |

---

## 4. Original Architecture, Database & API Baseline (Verified Existing Facts)

- **Stack:** Next.js (Frontend Web), React Native/Expo (Mobile D-M02), NestJS Modular Monolith + Evaluation Worker, FastAPI (Python Stateless AI Service), PostgreSQL/Prisma, Redis + BullMQ, MinIO/S3, Hosted LLM
- **Core PostgreSQL (`001_core.sql`):** 6 Schemas (`identity`, `content`, `interview`, `evaluation`, `privacy`, `platform`) — **Single Ownership by NestJS Core**; FastAPI AI Service ห้ามเชื่อมต่อ DB โดยตรง
- **R3 Services (`002_r3_services.sql`):** แยก `billing` และ `research` เป็นคนละ Database/Credentials
- **Core Patterns:** Transactional Outbox (`platform.outbox_events`), Idempotency (`platform.idempotency_keys`), Append-only Audit (`platform.audit_log`) & Consent (`privacy.consent_events`)

---

## 5. Cross-Document Conflicts & Gaps (`C-01` ถึง `C-08`)

| รหัส | เอกสารที่ขัดแย้งกัน | รายละเอียดข้อขัดแย้งที่ตรวจพบ | ความสำคัญ |
|:---:|---|---|---|
| **C-01** | `SRS v1.2` vs `Excel v1.2` | `FR18` และ `FR18.1` อยู่ใน **R2** ใน `SRS v1.2` (R2=12, R3=14) แต่อยู่ใน **R3** ใน `Excel v1.2` (R2=10, R3=16) | สูง |
| **C-02** | `Master Knowledge Pack v1.2` vs `Excel / SRS v1.2` | Master Pack ระบุ `FR03, FR06, FR07, FR09, FR12` เป็น R1 (Excel/SRS เป็น R2) และนิยาม `FR15` = PDF Export (R2), `FR16` = Custom Job Questions (R2) ขัดแย้งกับ Excel/SRS (`FR15` = Multi-Platform Access R1, `FR16` = Practice Mode R2) | สูง |
| **C-03** | `Master Pack v1.2` & `Survey` vs `Excel / SRS v1.2` | `NFR02` (0.70 vs Survey 0.75); `NFR04` (Excel `<=2s / <=15s` vs Master Pack `<500ms / 3-5s`); `NFR05` (`99.5%` vs `99.9%`); Master Pack ใช้ `NFR06`=PDPA, `NFR07`=Idempotency และข้าม `NFR08–NFR24` | สูง |
| **C-04** | `Master Pack v1.2` vs `Excel / SRS v1.2` | Excel/SRS ใช้ 5 Security Roles (`Guest`, `Registered User`, `Researcher`, `Payment/Finance Admin`, `System Admin`) แต่ Master Pack ปน Subscription Tier กับ Role (`Free User`, `Paid User`, `Auditor`) | ปานกลาง |
| **C-05** | `SRS v1.2 (FR08)` vs `001_core.sql` & `internal-evaluation.openapi.yaml` | SRS FR08 ระบุสเกลคะแนน `0–10` แต่ DB `CHECK(score BETWEEN 0 AND 100)` และ OpenAPI ใช้ `0–100` | สูง |
| **C-06** | `Survey Detailed Analysis` (Q11 vs Sec 9) & `Master Pack` | Q11 ระบุ `Sample Answer = 1 (0.98%)`, `Voice = 38 (37.25%)` แต่ Sec 9 ระบุ `Sample Answer = 74.50%` และ Master Pack Sec 3 ระบุ `AI Feedback = 82.4%`, `Sample Answers = 74.5%`, `Voice = 58.8%` | ปานกลาง |
| **C-07** | `08_AI_ML_Engineering/README.md` vs **New Product Direction (Part 1.1)** | บรรทัดที่ 49 ของ `08_AI_ML_Engineering/README.md` ระบุ Rubric มิติที่ 4 ว่า *"ความมั่นใจและทัศนคติเชิงบวก (Confidence & Professionalism)"* ซึ่งขัดแย้งโดยตรงกับกฎ Part 1.1 ที่ **ห้ามกล่าวอ้างว่าระบบวัดบุคลิกภาพ ความมั่นใจ หรือภาษากายได้จาก Text Interview** | **วิกฤต (Critical)** |
| **C-08** | `09_Testing_QA/README.md` vs `Excel/SRS NFR04` | DoD บรรทัดที่ 50 ระบุ `Web p95 <= 800ms, Text AI p95 <= 5s` ขัดแย้งกับ `Excel/SRS NFR04` (`Non-AI <= 2s, AI <= 15s`) | ปานกลาง |
