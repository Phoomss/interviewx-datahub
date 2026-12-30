<a id="interviewx--master-knowledge-pack-v14-final"></a>
# InterviewX v1.4 CR-001 CANDIDATE — คู่มือองค์ความรู้หลัก (Master Knowledge Pack)

> **ฉบับปรับปรุงภายใต้การควบคุม (`CR-001 TEAM APPROVED — Text-First, Voice-Ready`)** ปรับแก้เฉพาะจุดจากฉบับ `v1.4 FINAL` ให้สอดคล้องกับเอกสารต้นทางฉบับ `CR001_CANDIDATE` ตามคำขอ `CR-001` ที่ได้รับอนุญาตจาก PM & Tech Lead (2026-12-30) **คงประวัติการลงนามฐาน `27 ธ.ค. 2569` ไว้ครบถ้วน · `TEAM APPROVED (30 ธ.ค. 2569 / 2026-12-30) · PENDING ADVISOR SIGN-OFF`** · ดู [มติและขอบเขตการอนุมัติ](./InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md)

คู่มือนี้รวบรวมองค์ความรู้แกนกลางของโครงงานวิจัย **InterviewX** ฉบับ **`v1.4 CR-001 CANDIDATE`** ไว้ในไฟล์เดียว โดยเชื่อมโยงขอบเขตที่เสนอในบทที่ 1 เข้ากับข้อกำหนดระบบ (SRS), สถาปัตยกรรม, ระเบียบวิธีวิจัย AI/DataHub, กลยุทธ์ส่งมอบ 12 เดือน, โครงสร้างทีม Dual Leadership, แผนทดสอบ และทะเบียนมติที่เกี่ยวข้อง เอกสารประวัติย้อนหลังอ้างอิงที่ [บัญชีเอกสาร Gate A](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Document_Inventory_TH.md)

---

## ภาพรวมโครงงานฉบับย่อ (Executive Snapshot)

| หัวข้อ | รายละเอียดฉบับ `v1.4 FINAL` |
|---|---|
| **ชื่อโครงงาน (TH)** | การออกแบบและพัฒนาแพลตฟอร์มฝึกสัมภาษณ์แบบข้อความสำหรับผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ระดับพื้นฐาน ด้วยปัญญาประดิษฐ์และการประเมินคำตอบตามเกณฑ์ที่อธิบายผลได้ (InterviewX) |
| **ชื่อโครงงาน (EN)** | Design and Development of an AI-Powered Text Interview Practice Platform with Explainable Rubric-Based Evaluation for Fundamental-Level Software Engineer Internship Candidates (InterviewX) |
| **รายวิชา / สถาบัน** | โครงการวิจัยด้านวิศวกรรมซอฟต์แวร์ 1 (7153103) สาขาวิชาวิศวกรรมซอฟต์แวร์ คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏนครปฐม (ภาคเรียนที่ 2 ปีการศึกษา 2569) |
| **กลุ่มเป้าหมายหลัก** | ผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ทั่วไป ระดับพื้นฐาน (**General Software Engineer Internship — Fundamental Level**, มติ `OD-01`) |
| **แผนส่งมอบ 12 เดือน (`Text-First, Voice-Ready`)** | พ.ย. 2569 – ต.ค. 2570 แผน 3 ระยะ (**`P0 → R1 → R2 → R3`**) = **42 FRs Inventory** บน Responsive Web (**`38` Planned Delivery [`17 R1 + 5 R2 Planned + 16 R3`] + `4` R2 Conditional Voice** ภายใต้ **`Voice Readiness Gate VG-01..VG-08`** = **42 FRs Max**) |
| **ส่วนเสริม (`OD-02`)** | คงเฉพาะ **Native Mobile (`FR15-M`)** เป็น Stretch Bonus นอกข้อผูกพันหลัก 1 ปี (แทนที่ `D-M01` เดิม) ทำต่อเฉพาะเมื่อ `R1–R3` และงานวิจัยผ่านครบและเหลือเวลา |
| **โมเดล AI & โครงสร้าง** | **Typhoon 2** (เทียบขนาด 8B กับรุ่นเบากว่า) แบบ Self-hosted บน **Google Colab GPU + ngrok** ใน R1 และย้ายสู่ **Cloud GPU** ผ่าน Inference Adapter ใน R2; **DataHub** ใช้เป็น Offline Model Evaluation & Dataset Workbench เท่านั้น |
| **ระบบชำระเงิน R3** | โมดูลแพ็กเกจและการชำระเงิน (`FR19–31`) พัฒนาและทดสอบ End-to-End ผ่าน **Payment Gateway Sandbox / Test Mode** (ไม่ต้องจดทะเบียนร้านค้าหรือรับเงินจริง) |
| **โครงสร้างทีม (5 คน)** | **Dual Leadership:** PM & Tech Lead (นรงศ์ศักดิ์), Deputy PM & UX/Frontend Lead (สมหมาย), Fullstack Auth/Governance/Portal (กิติกร), Fullstack Interview/Worker/Billing Sandbox (จิรเมธ), BA/QA/Data Curator (ณัฐพล) |
| **สถานะการลงนาม** | **ฝั่งทีมลงนามฐาน v1.4 ครบ 5 คนแล้ว (`27 ธ.ค. 2569`)** · **`CR-001 CANDIDATE` ปรับตามคำสั่ง PM (`2026-12-30`)** · รอลงนามรับรอง `CR-001`, อาจารย์ที่ปรึกษา, IRB/สถาบัน และผลทดสอบจริง (RTM บันทึกผลรันเป็น `PLANNED` และการบังคับใช้ R2-01 เป็น `NOT ACTIVATED`) |

---

<a id="1-product-direction-and-release"></a>
## 1. ทิศทางผลิตภัณฑ์ ขอบเขต 3 มิติ และแผนส่งมอบ 12 เดือน (Product Direction, Scope & 12-Month Delivery)

InterviewX เป็นแพลตฟอร์มฝึกสัมภาษณ์และเรียนรู้หลักที่ยึดแนวทาง **Software Engineer Internship-first** โดยแยกการทำงานวิจัยแบบออฟไลน์ใน **InterviewX DataHub** ออกจากระบบให้บริการหลัก (InterviewX Core) อย่างชัดเจน

### 1.1 กลุ่มเป้าหมาย กรอบสมรรถนะ C01–C15 และข้อห้าม/นอกขอบเขต

- **ระดับพื้นฐาน (Fundamental Level):** เน้นแนวคิดพื้นฐาน กระบวนการคิด เหตุผลและข้อแลกเปลี่ยนในการออกแบบเบื้องต้น การทดสอบ การดีบัก และประสบการณ์โครงงานเรียน/ส่วนตัว ไม่รวมสถาปัตยกรรมระบบกระจายระดับอาวุโส
- **คลังคำถามและสมรรถนะ (วางแผน `50 ข้อ` ใน P0):** รอผู้เชี่ยวชาญทบทวนก่อนตรึงรุ่น แบ่งเป็น 4 ประเภทคือ General (10), Behavioral (15), Situational (10), Fundamental Technical (15)

| กลุ่มสมรรถนะ | ขอบเขตเนื้อหาระดับพื้นฐาน | รหัสสมรรถนะ |
|---|---|---|
| Programming / OOP | ตัวแปร ฟังก์ชัน เงื่อนไข การวนซ้ำ และแนวคิดเชิงวัตถุ | `C01–C02` |
| Data Structures / Algorithms & Problem Solving | โครงสร้างข้อมูลพื้นฐาน การเลือกวิธีแก้ปัญหา ข้อแลกเปลี่ยน และกรณีขอบ | `C03–C04` |
| Database / Web API | ฐานข้อมูลเชิงสัมพันธ์ SQL (`JOIN/Filter`), HTTP และหลักการ REST API | `C05–C06, C08–C09` |
| Software Engineering | SDLC, Git & Version Control, Software Testing และ Debugging | `C07, C10–C12` |
| Teamwork / Project & Technical Communication | ประสบการณ์โครงงาน บทบาทในทีม การประสานงาน และการอธิบายเหตุผลทางเทคนิค | `C13–C15` |

- **นอกขอบเขต (Out of Scope):** การฝึกทุกสายงานแบบครอบจักรวาล, การสัมภาษณ์เพื่อเข้าศึกษา/ทุน/วีซ่า, การประเมินผลการเรียน, การคัดเลือกบุคลากรอัตโนมัติ, การอนุมานบุคลิกภาพ/ความมั่นใจ/ภาษากาย, และการรับชำระเงินจริงเชิงพาณิชย์ (Production Live Merchant)

### 1.2 แผนส่งมอบแบบมีด่านตรวจรับ 12 เดือน (P0 → R1 → R2 → R3 + Stretch Bonus)

เอกสารชุดนี้วางแผนส่งมอบซอฟต์แวร์และงานวิจัยครบภายใน 1 ปี (`พ.ย. 2569 – ต.ค. 2570`) โดยใช้ **Staged Go/No-Go Gate (`Gate R1 → Gate R2 → Gate R3`)** เพื่อคุ้มครองคุณภาพแกนหลักและงานวิจัยไม่ให้เสียหายจากความซับซ้อนของระยะถัดไป:

| ระยะและกรอบเวลา | ขอบเขตที่ส่งมอบจริง | การเชื่อมโยงรหัส (`43 FRs` ทั้งหมด) | ด่านตรวจรับ |
|---|---|---|---|
| **P0 — วิจัยและปรับเทียบ**<br>*(พ.ย. 2569 – ม.ค. 2570)* | ศึกษากลุ่มเป้าหมาย, ยืนยันกรอบ `C01–C15`, ผู้เชี่ยวชาญทบทวนคลัง 50 คำถาม + ความรู้อ้างอิง + รูบริก 5 มิติ และคัดเลือกขนาดโมเดล Typhoon 2 ใน **DataHub** | `FR04/08/11/34/37` และหลักฐาน `NFR02` | IRB (`AOD-07`) & ตรวจเนื้อหา |
| **R1 — แกนหลัก Web + Text AI**<br>*(ม.ค. – พ.ค. 2570 · 17 รหัส)* | Responsive Web Only, บัญชี/5-Role RBAC/โพรไฟล์, ฝึกข้อความ + กันซ้ำพื้นฐาน (`FR07`), ประเมิน **Typhoon 2 (Colab GPU + ngrok)**, หลักฐาน + STAR, ประวัติของตน, Outbox/BullMQ, PDPA DSR & Audit, และ Daily/Session Quota Guard + Token/Latency Ledger (`FR38` R1) | `FR01, FR02, FR04, FR05, FR07(พื้นฐาน), FR08, FR11, FR14, FR15, FR17, FR32, FR33, FR34, FR35, FR36, FR37, FR38(R1)` *(17 รหัส)* | **`Gate R1`:** ผ่าน Test Core & วิจัยฐาน |
| **R2 — AI ขั้นสูง และ Cloud (`Planned`) + เสียง (`Conditional Voice`)**<br>*(พ.ค. – ก.ค. 2570 · 5 Planned + 4 Conditional Voice + ขยาย R1)* | **Planned:** ย้าย AI สู่ **Cloud GPU (`FR38` Monetary Budget)**, หลายระดับความยาก, จับเวลา, กันซ้ำขั้นสูง (`FR07`), ไวยากรณ์อังกฤษ, ตัวอย่างคำตอบ, Skill Radar & Analytics (`FR13`), `UC01` Guest Trial, UI 2 ภาษา (`NFR07`), Admin CMS/Auto DSR/Appeal UIs (`FR34/35/36`)<br>**Conditional Voice (`CR-001` — เปิดใช้เมื่อผ่าน Voice Readiness Gate):** เสียง/STT (`FR05-V`), ยินยอมเก็บเสียง (`FR05.1`), ตัวชี้วัดการพูด (`FR10`), สลับโหมด Voice/Mixed (`FR16` — *Text ยังเป็น Core Committed*) | **Planned (`5`):** `FR03, FR06, FR09, FR12, FR13` + ขยาย `FR07/34/35/36/38/UC01/NFR07`<br>**Conditional Voice (`4`):** `FR05-V, FR05.1, FR10, FR16(Voice/Mixed)` | **`Gate R2`:** Cloud Budget, WCAG & R1 Regression *(Voice ตรวจตาม **Voice Readiness Gate**)* |
| **R3 — เชิงพาณิชย์ Sandbox และพอร์ทัลวิจัย**<br>*(ก.ค. – ก.ย. 2570 · 16 รหัสใหม่)* | เปิดสิทธิ์ `Finance Admin` และ `Researcher`; ส่งมอบระบบแพ็กเกจ Free/Basic/Pro, Checkout, Webhook Idempotency, ใบเสร็จจำลอง, ต่ออายุ, คืนเงิน และตัวชี้วัดธุรกิจใน **Payment Gateway Sandbox Mode**; และพอร์ทัล Researcher พร้อมความยินยอมติดต่อ & Audit Log | **วิจัย (3):** `FR18, FR18.1, FR32.1`<br>**พาณิชย์ Sandbox (13):** `FR19–FR31` | **`Gate R3`:** ผ่าน Sandbox Webhook & Export Audit |
| **ส่วนเสริม Stretch Bonus (`OD-02`)**<br>*(ทำเฉพาะเมื่อ `R1–R3` + วิจัยเสร็จ)* | แอปพลิเคชันมือถือแบบเนทีฟ (**`FR15-M`**) เชื่อม Shared REST API สำหรับ Registered User *(บล็อก Admin บน Mobile; แทนที่ `D-M01`)* | `FR15-M` *(1 รหัส)* | พิจารณาเฉพาะเมื่อเหลือเวลา |

### 1.3 นโยบายภาษา (NFR07 / AOD-04)

- **ระยะ R1:** รองรับคำตอบภาษาไทย ภาษาอังกฤษ และแบบผสม (Code-switching) โดยคืนข้อมูลป้อนกลับเป็นภาษาไทยและคงศัพท์เทคนิคภาษาอังกฤษ (เช่น `Idempotency`, `ORM`, `JOIN`)
- **ระยะ R2:** เปิดใช้ส่วนติดต่อผู้ใช้ (UI) สองภาษาเต็มรูปแบบ และโมดูลแนะนำไวยากรณ์ภาษาอังกฤษแยกจากคะแนนเนื้อหา (`FR09`)

### 1.4 แผนที่ชุดเอกสาร v1.4 FINAL (5 โฟลเดอร์ย่อย)

| โฟลเดอร์ | บทบาทของชุดเอกสาร | เอกสารอ้างอิงหลัก |
|---|---|---|
| `07_CR001_CANDIDATE_TH/` | เอกสารรอรับรอง (9 Markdown และ 1 Excel) | [บทที่ 1 CR-001 Candidate](InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md) · [สมุดงาน 6 แผ่น CR-001 Candidate](InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) · [SRS](InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md) · [แผนภาพสถาปัตยกรรม](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md) · [ระเบียบวิธีวิจัย](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md) · [แผนส่งมอบ 3 ระยะ](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md) · [กลยุทธ์ทดสอบ](InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) · [อภิธานศัพท์](InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md) |
| `02_Governance_and_Approval_TH/` | มติ การลงนาม และรายงานตรวจสอบ (**4 ไฟล์**) | [ชุดเอกสารอนุมัติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md) · [ทะเบียนมติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Open_Decision_Register_TH.md) · [มติรออาจารย์](../02_Governance_and_Approval_TH/InterviewX_v1.4_Remaining_Open_Decisions_TH.md) · [รายงานตรวจสอบขั้นสุดท้าย](../02_Governance_and_Approval_TH/InterviewX_v1.4_Final_Validation_Report_TH.md) |
| `03_Audit_and_Review_Reports_TH/` | รายงานตรวจสอบย้อนหลัง Gate A–B (**10 ไฟล์**) | [บัญชีเอกสาร Gate A](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Document_Inventory_TH.md) และรายงาน Audit/Review |
| `04_Archive_Superseded_and_Full_Workbook_TH/` | ฉบับร่างเดิม & สมุดงานเต็ม 23 แผ่น (**4 ไฟล์**) | [สมุดงานคลังหลักฐาน 23 แผ่น](../04_Archive_Superseded_and_Full_Workbook_TH/InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE_TH.xlsx) และร่างบทที่ 1 เดิม 3 ฉบับ |
| `05_English_Reference/` | ชุดเอกสารภาษาอังกฤษอ้างอิง (**20 ไฟล์**) | รวมเอกสารภาษาอังกฤษ 19 ไฟล์ + `CANDIDATE.xlsx` |

---

<a id="2-evidence-and-research"></a>
## 2. หลักฐานเชิงประจักษ์ ระเบียบวิธีวิจัย AI และสัญญารูบริก (Evidence, AI Methodology & Rubric Contract)

### 2.1 ข้อมูลสำรวจเบื้องต้น (`n=102`) และขอบเขตการศึกษา P0

ผลสำรวจความต้องการเบื้องต้นก่อนปรับขอบเขตมีผู้ตอบ `102 ราย` (นักเรียน/นักศึกษา `68 ราย` = `66.67%`, บัณฑิตจบใหม่ `19 ราย` = `18.63%`, เลือกหลายตัวเลือกได้จึงรวมเกิน 100%) ใช้เป็นบริบทตั้งต้นเท่านั้น เพราะแบบสอบถามเดิมยังไม่มีตัวแปรคัดแยกกลุ่มฝึกงานวิศวกรซอฟต์แวร์:
- เลือกการจำลองคำถามสัมภาษณ์: `94 ราย` (`92.16%`)
- เลือกให้คะแนนและข้อเสนอแนะ (Feedback): `58 ราย` (`56.86%`)
- เลือกการวิเคราะห์คำตอบอัตโนมัติ: `55 ราย` (`53.92%`)
- เลือกใช้งานทั้งเว็บไซต์และแอปพลิเคชันมือถือ: `84 ราย` (`82.35%` — นำมาใช้ประกอบการวางแผนแพลตฟอร์มร่วมกับมติ `OD-02`)

**แผนระยะ P0:** ศึกษาผู้ใช้เฉพาะกลุ่มผู้เตรียมสมัครฝึกงานวิศวกรซอฟต์แวร์และผู้สัมภาษณ์ภายใต้การอนุมัติ IRB ก่อนตรึงคลัง 50 คำถาม

### 2.2 คำถามวิจัย (RQ1–RQ3) และแผนการทดลอง AI

| รหัส | ประเด็นวิจัย (ตรงกับวัตถุประสงค์ `1.2.1–1.2.3`) | วิธีทดลองและตัวชี้วัดตามแผน (`PLANNED`) |
|---|---|---|
| **RQ1** *(1.2.1)* | แพลตฟอร์มฝึกสัมภาษณ์บน Responsive Web ที่ออกแบบให้ผลด้านความสามารถในการใช้งานเพียงใด? | พัฒนาระบบตาม SRS/RTM, ทดสอบภารกิจ R1 กับกลุ่มเป้าหมาย และวัดด้วยแบบประเมิน **SUS (Brooke, 1996)** (แยกคะแนน SUS ออกจากความพึงพอใจ) |
| **RQ2** *(1.2.2)* | การเลือกขนาดโมเดล **Typhoon 2** และแนวทางพรอมต์/รูบริกแบบ **A/B/C** ให้คะแนนสอดคล้องกับผู้เชี่ยวชาญเพียงใด? | 1) คัดเลือกขนาดโมเดล (**8B vs รุ่นเบากว่า**) ใน **DataHub** บนชุดปรับเทียบ (วัด JSON Validity, Citation Validity, Latency)<br>2) รันเปรียบเทียบ **A/B/C** แบบจับคู่ (Paired Design) บน Held-out Set ที่ตรึงไว้ ด้วยโมเดล Typhoon 2 รุ่นเดียวกัน วัด **MAE**, **ICC (Koo & Li, 2016)** และสหสัมพันธ์รอง |
| **RQ3** *(1.2.3)* | ข้อมูลป้อนกลับและเหตุผลของระบบอ้างอิงหลักฐานจริงจากคำตอบและมีความถูกต้องทางเทคนิคเพียงใด? | ตรวจอัตราการอ้างช่วงข้อความจริงจากคำตอบ (Evidence Grounding Rate), อัตราผลหลอน (Hallucination Rate) และความถูกต้องทางเทคนิคโดยผู้เชี่ยวชาญ |

### 2.3 สัญญาการประเมินตามรูบริก 5 มิติ (FR08, FR11, OD-05/06)

ระบบประเมินคำตอบข้อความด้วย 5 มิติ ได้แก่ **Relevance** (ความตรงประเด็น), **Structure** (โครงสร้างและการเรียบเรียง), **Logic** (เหตุผลทางวิศวกรรม), **Completeness** (ความครบถ้วนเทียบความรู้อ้างอิง) และ **Technical Correctness** (ความถูกต้องทางเทคนิค)

- **สูตรคำนวณคะแนนรวม (`0–100`):** ให้ $A$ เป็นเซตมิติที่ใช้ได้กับคำถามนั้นและมีน้ำหนักบวก ($w_i > 0$), $s_i \in [0, 100]$:

$$
S = \frac{\sum_{i \in A} w_i s_i}{\sum_{i \in A} w_i}
$$

- **กติกา `N/A`, ศูนย์ตามหลักยึด (`0`), และ `null`:**
  1. มิติที่ไม่เกี่ยวข้อง (เช่น เทคนิคในคำถามทั่วไป หรือโครงสร้าง STAR ในคำถามนิยามสั้น) ให้ระบุ `N/A` พร้อมเหตุผล และ**ไม่นับรวมในตัวเศษหรือตัวส่วน**
  2. คำตอบที่มีสาระพอประเมินได้แต่ขาดแนวคิดสำคัญตามหลักยึด ได้คะแนน **`0` (ตัวเลข)** ซึ่งแตกต่างจาก `null`
  3. หากหลักฐานไม่เพียงพอ น้ำหนักรวมเป็นศูนย์ หรือกำหนดค่ารูบริกไม่สมบูรณ์ ให้คืนคะแนนรวม **`null`** พร้อมสถานะ **`needs_review`** (ห้ามตัดเกณฑ์เพื่อยกคะแนน)
  4. หากหมดเพดานการลองใหม่ (Timeout / Rate Limit / Invalid Schema) ให้คืนคะแนนรวม **`null`** พร้อมสถานะ **`failed`**
  5. **การจัดเก็บและความเข้ากันได้ (`OD-05/06`):** Worker บันทึกรุ่นคำถาม, รูบริก, พรอมต์, โมเดล, และข้อความหลักฐานอ้างอิงทุกครั้ง; เมื่อมีการอุทธรณ์ (`FR36`) ให้เพิ่มเวอร์ชันผลใหม่แบบไม่เขียนทับของเดิม และป้องกันผลล่าช้าเขียนทับสถานะสุดท้ายด้วย CAS/Idempotency
  6. **ความปลอดภัย AI:** ถือว่าข้อความคำตอบทั้งหมดเป็น *Untrusted Data* เพื่อป้องกัน Prompt Injection และตรวจ Pydantic Schema + ช่วงข้อความหลักฐานใน FastAPI ก่อนบันทึก

### 2.4 การให้คะแนนอ้างอิงโดยผู้เชี่ยวชาญและจริยธรรมวิจัย (AOD-03, AOD-07)

- **Blind Reference Rating:** ผู้เชี่ยวชาญอิสระอย่างน้อย **2 คน** ให้คะแนนแบบปกปิดตัวตนผู้ตอบและไม่เห็นคะแนนกัน พร้อมผู้ชี้ขาดคนที่ **3** เมื่อคะแนนต่างกันเกินเกณฑ์ที่อนุมัติ วัดความสอดคล้องระหว่างผู้ตรวจด้วย **ICC**
- **Zero Data Leakage:** ชุดปรับเทียบ/พัฒนาใน **DataHub** แยกเด็ดขาดจาก **Held-out Evaluation Set** ตามผู้เข้าร่วมและกลุ่มคำถาม
- **เงื่อนไขก่อนเก็บข้อมูลจริง (`AOD-07`):** ต้องได้รับอนุมัติจากสถาบัน/IRB, แยกความยินยอมบริการกับความยินยอมวิจัยเด็ดขาด (`FR17`), ถอนตัวได้โดยไม่กระทบสิทธิ์ฝึกซ้อม, และปกปิดตัวตนก่อนส่งให้ผู้ตรวจและก่อนรันทดลอง

---

<a id="3-requirements-security-and-traceability"></a>
## 3. ข้อกำหนดระบบ ความมั่นคงปลอดภัย สิทธิ์ผู้ใช้ และการทดสอบ (Requirements, Security & Traceability)

รายละเอียดฉบับเต็มอยู่ใน [SRS](InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md), [กลยุทธ์ทดสอบ](InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) และ [สมุดงานใช้งานจริง](InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx)

### 3.1 บัญชีข้อกำหนดเชิงหน้าที่ครบทั้ง 43 รหัส (`REVISED_FR_V1_4`)

| กลุ่มระยะ | รหัสข้อกำหนด (`43 รหัส`) | สรุปความสามารถหลัก |
|---|---|---|
| **R1 แกนหลัก** *(17 รหัส)* | `FR01, FR02, FR04, FR05, FR07(พื้นฐาน), FR08, FR11, FR14, FR15, FR17, FR32, FR33, FR34, FR35, FR36, FR37, FR38(R1)` | สมัคร/ยืนยันตัวตน/เซสชัน (`FR01`), โพรไฟล์ฝึกงานวิศวกรซอฟต์แวร์ (`FR02`), คลังคำถาม 50 ข้อ + กำกับรุ่น Seed/PR (`FR04/34`), กันซ้ำพื้นฐาน (`FR07`), ตั้งค่าเซสชัน (`FR37`), ส่งคำตอบ+Draft+Idempotency (`FR05`), Responsive Web (`FR15`), คะแนน 0–100/STAR/หลักฐาน (`FR08/11`), ประวัติของตน (`FR14`), Outbox/Recovery (`FR33`), Retry/อุทธรณ์ (`FR36`), แยกยินยอม & PDPA DSR (`FR17/35`), Audit Log แก้ไขไม่ได้ (`FR32`), และ Quota Guard + Token/Latency Ledger (`FR38` R1) |
| **R2 Planned AI & Cloud** *(5 รหัสใหม่ + ขยายจาก R1)* | `FR03, FR06, FR09, FR12, FR13` *(บวกขยาย `FR07`, `FR34/35/36 UI`, `FR38 Cloud`, `UC01`, `NFR07 UI`)* | ระดับความยากหลากหลาย (`FR03`), จับเวลาฝึก (`FR06`), กันซ้ำขั้นสูง (`FR07`), ไวยากรณ์อังกฤษ (`FR09`), ตัวอย่างคำตอบ (`FR12`), Skill Radar 5 มิติ & พัฒนาการ (`FR13`), ทดลองของ Guest (`UC01`), Cloud Budget (`FR38`), Admin CMS/Appeal UIs และ UI 2 ภาษา |
| **R2 Conditional Voice (`CR-001`)** *(4 รหัสใหม่ — Subject to Voice Readiness Gate)* | `FR05-V, FR05.1, FR10, FR16(Voice/Mixed)` *(โหมด Text ใน `FR16` คงเป็น Core Committed)* | บันทึกเสียง+STT แก้ข้อความ (`FR05-V`), ยินยอมเก็บไฟล์เสียง (`FR05.1`), ตัวชี้วัดการพูด/คำฟุ่มเฟือย (`FR10` คงใน Inventory), สลับโหมด Voice/Mixed (`FR16`) — *พัฒนาหลังผ่าน `VG-01`–`VG-08` เปิดจริงหลังผ่าน Release Acceptance* |
| **R3 วิจัย & พาณิชย์ Sandbox** *(16 รหัสใหม่)* | **วิจัย (3):** `FR18, FR18.1, FR32.1`<br>**พาณิชย์ Sandbox (13):** `FR19, FR20, FR21, FR22, FR23, FR24, FR25, FR26, FR27, FR28, FR29, FR30, FR31` | ยินยอมติดต่อวิจัย (`FR18`), พอร์ทัล Researcher & ส่งออกลดตัวตน (`FR18.1`), Audit Log เข้าถึงข้อมูลวิจัย (`FR32.1`); รายการและเปรียบเทียบแพ็กเกจ Free/Basic/Pro (`FR19/21`), บังคับโควตาแพ็กเกจ (`FR20`), ชำระเงิน/Webhook Idempotency/ใบเสร็จจำลอง/เปิดสิทธิ์/ต่ออายุ/คืนเงินแยกผู้ขอ–ผู้อนุมัติ/แจ้งเตือน/ประวัติ/รุ่นแพ็กเกจ/ตัวชี้วัดธุรกิจใน **Payment Gateway Sandbox Mode** (`FR22–31`) |
| **Stretch Bonus** *(1 รหัส)* | `FR15-M` | Native Mobile สำหรับ Registered User (ใช้ Shared REST API เดิม, เลื่อนตาม `OD-02` แทนที่ `D-M01`) |

### 3.2 ข้อกำหนดไม่เชิงหน้าที่หลัก (24 NFRs Crosswalk)

- **สมรรถนะและโหลด (`NFR04`, `NFR22`):** แยกทดสอบ k6 สำหรับแอปพลิเคชันจำลอง (เป้าหมายข้อเสนอ `P95 ≤ 2.0 s`, `100 เซสชันพร้อมกัน`, `Error < 1%`) ออกจากความหน่วงของ **Typhoon 2 บน Colab GPU + ngrok** (เป้าหมายข้อเสนอ `P95 ≤ 15.0 s` ใน R1 และวัดเทียบเมื่อย้ายขึ้น Cloud ใน R2 — คงตัวเลขเดิม `800 ms/5 s` เป็นอ้างอิงประวัติ)
- **ความมั่นคงปลอดภัยและ IDOR (`NFR19`):** ปฏิเสธสิทธิ์โดยปริยาย (Deny by Default), ตรวจ Ownership/RBAC ฝั่งเซิร์ฟเวอร์ทุกคำขอ, ป้องกัน CSRF/SSRF/Prompt Injection และปกป้อง ngrok auth token / TLS
- **ความเป็นส่วนตัวและการเข้าถึง (`NFR03`, `NFR08`, `NFR09`):** ความสามารถในการเข้าถึงตาม **WCAG 2.2 AA** บนทุกหน้าจอ Responsive Web, แยก PII จากข้อมูลส่ง AI/DataHub และรองรับการลบข้อมูลหลักและสำรองตาม DSR (`FR35`)
- **ความน่าเชื่อถือและคุณภาพ AI (`NFR02`, `NFR05`, `NFR06`, `NFR20`, `NFR21`, `NFR23`, `NFR24`):** Transactional Outbox + Idempotency + เพดาน Retry, นโยบายกู้คืน RPO/RTO ที่อนุมัติ, บัญชีทรัพยากร/ต้นทุน (`FR38`) เชื่อม `FR32`, และเกณฑ์คุณภาพ/ความเสถียร AI (`NFR02`, `NFR21`) ที่รออาจารย์อนุมัติ

### 3.3 เมทริกซ์สิทธิ์ 5 บทบาทตามระยะ (RBAC 33 รายการ)

| บทบาท | ระยะ R1 | ระยะ R2 | ระยะ R3 |
|---|---|---|---|
| **Guest** | หน้าสาธารณะ, สมัคร/เข้าสู่ระบบ | เปิดทดลองฝึก **`UC01`** (Rate-limited) | ตาม R2 + หน้าแนะนำแพ็กเกจ |
| **Registered User** | โพรไฟล์, ฝึกข้อความ, คะแนน/หลักฐาน, ประวัติ, ความยินยอม, DSR, อุทธรณ์ | + จับเวลา, หลายระดับ, ตัวอย่างคำตอบ, Skill Radar *(+ เสียง/STT เมื่อผ่าน Voice Readiness Gate)* | + สมัคร/จัดการแพ็กเกจ (**Sandbox**), ยินยอมติดต่อวิจัย (`FR18`) |
| **System Admin** | ทบทวน/เผยแพร่/ย้อนรุ่น (Seed/PR), อ่านต้นทุนแยกจากเปลี่ยนโควตา, DSR, อุทธรณ์, Audit Log (อ่านคำตอบดิบเฉพาะกรณีส่งต่อที่อนุญาต) | + Admin CMS, Auto DSR และ Appeal Queue UI เต็มรูปแบบ | ตาม R2 (ไม่ปะปนสิทธิ์คืนเงินของ Finance) |
| **Finance Admin** | *ถูกปฏิเสธ* | *ถูกปฏิเสธ* | **เปิดใช้งาน:** จัดการรุ่นแพ็กเกจ, อนุมัติคำขอคืนเงิน, ดูตัวชี้วัดธุรกิจ (Sandbox) |
| **Researcher** | *พอร์ทัลปิด* (ทบทวน P0/R1 แบบมอบหมายแยกที่ลดตัวตน) | *พอร์ทัลปิด* | **เปิดใช้งาน:** พอร์ทัลส่งออกข้อมูลวิจัยลดตัวตนพร้อม Audit Log (`FR18.1/32.1`) |
| **DataHub (ระบบภายใน)** | **ออฟไลน์เท่านั้น** — ไม่มีสิทธิ์เข้าถึง DB ผู้ใช้จริงหรือ Production API ตลอดทั้ง 3 ระยะ (`AOD-09`) | ออฟไลน์เท่านั้น | ออฟไลน์เท่านั้น |

### 3.4 กลยุทธ์การทดสอบและ RTM (100 แถว — สถานะ `PLANNED`)

ทุกกรณีทดสอบคงสถานะ `PLANNED` จนกว่าจะพัฒนาและรันทดสอบจริง แบ่งสายทดสอบออกเป็น:
1. **Unit & Contract:** กติการูบริก/null/น้ำหนัก, คำนวณโควตา/ต้นทุน, Pydantic & OpenAPI Schema
2. **Integration & E2E (`TC-001`–`024`):** Auth/IDOR (`TC-001–004`), Profile/QBank (`TC-005–006`), Draft/Idempotency/Outbox (`TC-007–010`), Rubric/Feedback (`TC-011–013`), Cost/Quota (`TC-014–015`), Retry/Appeal (`TC-016–017`), History/Privacy/DSR (`TC-018–020`), Audit/Responsive/Load/PII (`TC-021–024`)
3. **Extended Cases (8 รายการ):** `AI-C01` (รูบริก/Typhoon 2), `LANG-C01` (3 ภาษา), `PERF-C01` (วัด Colab+ngrok), `OPS-C01` (RPO/RTO & Colab Disconnect Recovery), `PRIV-C01` (PDPA & Token), `UX-C01` (SUS & WCAG 2.2 AA), `DATA-C01` (Zero Leakage ใน DataHub), `GOV-C01` (RBAC & Cost Separation)
4. **R2/R3 Functional & Sandbox Lane:** ทดสอบ R2 Planned (`R2-02`–`05`), Cloud Budget (`FR38` R2), Payment Gateway Sandbox Webhook/Idempotency/Refund (`FR19–31`), และ Audit การส่งออกของ Researcher (`FR18.1/32.1`) *(ส่วน `R2-01` STT/Speech Metrics/Audio TTL อยู่ในสถานะ `NOT ACTIVATED` จนกว่าจะผ่าน Voice Readiness Gate ขณะที่ `TC-004` ตรวจปฏิเสธโหมดที่ยังปิดอยู่เสมอ)*
5. **Research Evaluation (`TC-025`):** รัน A/B/C แบบจับคู่บน Held-out Set หลังได้สิทธิ์ IRB/อาจารย์

---

<a id="4-architecture-and-technical-ownership"></a>
## 4. สถาปัตยกรรมระบบ โครงสร้างพื้นฐาน AI และโครงสร้างทีมพัฒนา (Architecture & Team Governance)

### 4.1 สถาปัตยกรรมและชุดเทคโนโลยี (Tech Stack & System Boundaries)

- **Frontend:** Next.js, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zod (Responsive Web ครอบคลุมเดสก์ท็อป/แท็บเล็ต/เบราว์เซอร์มือถือ)
- **Core & Worker:** NestJS, TypeScript, Prisma ORM, PostgreSQL, Redis, BullMQ, Swagger (Modular Monolith; ถือสิทธิ์ธุรกรรมและ DB หลักทั้งหมด)
- **Stateless AI Service:** Python, FastAPI, Pydantic (แยกจาก Core; ไม่ถือ DB ผู้ใช้; รองรับการสลับโมเดลผ่าน Inference Adapter)
- **AI Inference & Eval:** **Typhoon 2** (R1: Google Colab GPU + ngrok HTTPS TLS/Auth Token → R2: Cloud GPU + STT Pipeline); **InterviewX DataHub** ใช้แบบออฟไลน์ภายในทีมสำหรับ Benchmark 8B vs รุ่นเบากว่า

```mermaid
flowchart LR
  G[Guest] -->|สาธารณะ สมัคร และ UC01 ใน R2| W[Responsive Web / Next.js]
  U["Registered User (Software Engineer Intern)"] -->|ฝึกข้อความ เสียง R2 ประวัติ และแพ็กเกจ R3| W
  AD[System / Finance / Researcher Admins ตามสิทธิ์ระยะ] -->|กำกับเนื้อหา โควตา Sandbox และวิจัย R3| W
  W -->|REST และตรวจสิทธิ์ฝั่งเซิร์ฟเวอร์| C[NestJS Core]
  subgraph Core["ขอบเขตความรับผิดชอบของ Core"]
    C --> PG[(Core PostgreSQL)]
    PG -->|Transactional Outbox| J[Redis / BullMQ]
    J --> B[NestJS Evaluation Worker]
    B -->|"สถานะ, FR38 Quota / Cloud Budget & Ledger"| PG
  end
  B -->|HTTP ภายในและข้อมูลขั้นต่ำ| A[Stateless FastAPI / Pydantic]
  A -->|"HTTPS via ngrok tunnel (R1) / Cloud Adapter (R2)"| L["Typhoon 2 Inference (R1: Colab GPU -> R2: Cloud GPU)"]
  DH["InterviewX DataHub (Offline Model Eval & Dataset Workbench)"] -.->|"Offline Benchmark & Selected Model/Assets (No Runtime DB)"| A
```

### 4.2 การบริหารทรัพยากร โควตา และต้นทุน AI (`FR38` 2 ระยะ + `R3` Billing Sandbox)

1. **ระยะ R1 (Colab GPU + ngrok):** มุ่งเน้น **Daily/Session Quota Guard + Token/Latency/Attempt Ledger** (รวมการลองใหม่และคำขอที่ล้มเหลว) เพื่อป้องกัน Colab GPU ล้นภาระ โดยยังไม่คิดค่า API รายโทเคน
2. **ระยะ R2 (Cloud Production):** สลับผ่าน Inference Adapter เปิดใช้ **Monetary Budget Reservation & Cloud Billing Reconciliation** จากจำนวน Input/Output Units คูณอัตราค่าบริการ Cloud และตั้งค่า Soft/Hard Cap
3. **ระยะ R3 (Commercial Sandbox):** เปิดโมดูลแพ็กเกจและการชำระเงิน (`FR19–31`) เฉพาะใน **Payment Gateway Sandbox / Test Mode** สำหรับบทบาท `Finance Admin` โดยแยกออกจากบัญชีต้นทุน AI ภายใน

### 4.3 โครงสร้างทีม 5 คนแบบ Dual Leadership และการตรวจทานโค้ด (Dual Code Review)

| สมาชิก (รหัส) | ตำแหน่ง | ความรับผิดชอบหลัก (`P0 → R1 → R2 → R3`) | สายตรวจงาน & Backup |
|---|---|---|---|
| **นายนรงศ์ศักดิ์ ภูมิประเสริฐ** (`674259009`) | **PM & Tech Lead** *(Architecture, AI & DevOps)* | **หัวหน้าโครงการ** (`Gate R1–R3` & **Voice Readiness Gate**), สถาปัตยกรรม, FastAPI AI + รูบริก (`FR08/11`), Typhoon 2 (`Colab→Cloud`), Grammar (`FR09`), *(Conditional R2 STT/Voice `FR05-V/10` เมื่อผ่าน Gate)*, ทดลองเทียบโมเดลใน DataHub & A/B/C (`TC-025`, `AI-C01`), และ DevOps/CI/CD/Runbook (`OPS-C01`, `PERF-C01`) | **ตรวจ PR ฝั่ง Backend/AI/Infra**; รับช่วงตรวจสัญญา FastAPI คู่กับจิรเมธ |
| **นายสมหมาย สุภาวงค์** (`674259024`) | **Deputy PM & UX/UI / Frontend Lead** *(Product & Responsive Web)* | **รองหัวหน้าโครงการ** (ช่วยคุมแผน/เดโมและตัดสินใจแทน PM ได้), วิจัย UX, Design System, หน้าหลัก Next.js ที่ซับซ้อน (ห้องสัมภาษณ์/Autosave, ผลประเมิน 5 มิติ, Dashboard), R2/R3 UI หลัก (Skill Radar `FR13`, Bilingual, Billing/Portal UI, *Voice UI เมื่อผ่าน Gate*), WCAG 2.2 AA (`TC-022`, `UX-C01`) และนำ `FR15-M` หากเวลาเหลือ | **ตรวจ PR ฝั่ง Frontend (Next.js)** ทุกหน้า; ส่ง Shared Components ให้ทีมต่อยอด |
| **นายกิติกร เทศธรรม** (`674259003`) | **Fullstack Developer** *(Auth, RBAC, Content & R3 Portal)* | **R1 (8 FRs):** `FR01` Auth, `FR02` Profile, 5-Role RBAC/IDOR, `FR17` Consent, `FR35` DSR, `FR32` Audit, `FR14` History, `FR04/34` API คลัง 50 ข้อ/Seed; **R2:** Admin CMS/DSR UI backend, `UC01`, `FR03`, `FR12` *(+ `FR05.1/NFR18` เมื่อผ่าน Gate)*; **R3:** Researcher Portal (`FR18/18.1/32.1`), Package Catalog (`FR19/21/30`) | **Support Frontend** หน้าฟอร์ม/พอร์ทัลใต้สมหมาย; **Peer Check ↔ จิรเมธ**; **Backup DevOps** ตาม Runbook |
| **นายจิรเมธ วงษ์กัณหา** (`674259004`) | **Fullstack Developer** *(Interview Engine, Worker & Billing Sandbox)* | **R1 (6 FRs):** `FR37` Session, `FR07` กันซ้ำพื้นฐาน, `FR05` Answer/Idempotency, `FR33` Outbox/BullMQ/Worker, `FR36` Retry/Appeal, `FR38` R1 Quota Guard; **R2:** `FR06` จับเวลา, `FR07` ขั้นสูง, `FR36` Queue UI, `FR38` Cloud Budget *(+ `FR16` Voice/Mixed เมื่อผ่าน Gate)*; **R3:** Billing Sandbox/Entitlement/Webhook/Refund/Metrics (`FR20/22–29/31`) | **Support Frontend** หน้า Session/Interview/Sandbox ใต้สมหมาย; **Peer Check ↔ กิติกร** |
| **นายณัฐพล กลิ่นจุ่น** (`674259006`) | **BA, QA, Data Curator & Coordinator** | วิเคราะห์ `FR/NFR/RBAC` & `RTM` (`R1–R3`), ช่วย PM/Deputy PM ตาม `Gate R1–R3` & Risk Log, ประสาน P0 & ผู้เชี่ยวชาญ, จัดทำคลัง 50 ข้อ + เตรียม Dataset ใน DataHub (`DATA-C01`), รัน Test/Automation ครบ R1–R3 & Payment Sandbox, ประเมิน SUS และดูแลเอกสารทั้งหมด | ประสานงานหลักฐานตรวจรับร่วมกับเจ้าของระบบย่อยทั้ง 4 คน |

### 4.4 แผนดำเนินงาน 12 เดือน (พ.ย. 2569 – ต.ค. 2570)

1. **พ.ย. 2569 – ม.ค. 2570 (P0 & SRS Baseline):** ศึกษาวรรณกรรม/P0, ขอ IRB, ปิดฐาน `FR/NFR/RBAC/RTM` และคลัง 50 ข้อ
2. **ม.ค. – มี.ค. 2570 (Architecture & DataHub Prep):** ออกแบบ UX/UI, สถาปัตยกรรม Core/FastAPI และเตรียมชุดปรับเทียบ DataHub
3. **มี.ค. – พ.ค. 2570 (`R1 Core` + `Gate R1`):** พัฒนาและทดสอบ 17 FRs บน Responsive Web + Typhoon 2 (Colab+ngrok) จนผ่าน `Gate R1`
4. **พ.ค. – ก.ค. 2570 (`R2 Planned` + `Gate R2` & `Voice Readiness Gate`):** ย้ายสู่ Cloud GPU, พัฒนา `FR03/06/07/09/12/13`, `UC01`, Bilingual/Admin UIs จนผ่าน `Gate R2` *(และพัฒนา Conditional Voice `FR05-V/05.1/10/16` เฉพาะเมื่อผ่าน `VG-01`–`VG-08`)*
5. **ก.ค. – ก.ย. 2570 (`R3 Sandbox/Research` + `Gate R3` & AI Exp):** พัฒนา Billing Sandbox (`FR19–31`) และ Researcher Portal (`FR18/18.1/32.1`) ควบคู่กับการรัน A/B/C บน Held-out Set, ผู้เชี่ยวชาญ Blind Rating และประเมิน SUS
6. **ก.ย. – ต.ค. 2570 (สรุปผล, Stretch Bonus & สอบจบ):** วิเคราะห์ MAE/ICC/Evidence Validity, พิจารณา `FR15-M` เฉพาะถ้าเวลาเหลือ, จัดทำเล่มสมบูรณ์และเตรียมสอบ

---

<a id="5-pre-defense-traceability-and-decisions"></a>
## 5. การตรวจสอบย้อนกลับก่อนนำเสนอ สรุปมติ และจุดกระทบยอด

| คำถามที่ต้องตอบ | เริ่มตรวจจาก | หลักฐานที่จะใช้ยืนยัน |
|---|---|---|
| ผู้สมัครฝึกงานใช้ระบบได้เพียงใด | RQ1 และ `TC-005/006`, `UX-C01` | ความต้องการเฉพาะกลุ่ม ภารกิจที่ทำสำเร็จ ปัญหาที่พบ และ SUS ระบุจำนวนผู้ตอบแต่ละส่วน |
| แนวทางใดให้คะแนนใกล้ผู้เชี่ยวชาญ | RQ2 และ `TC-025`, `DATA-C01` | ผลคัดเลือกโมเดลจากชุดปรับเทียบ บัญชีชุดประเมินที่ตรึงแล้ว และผลต่าง MAE แบบจับคู่พร้อมความครอบคลุม |
| ผู้ฝึกตรวจสอบคำแนะนำได้หรือไม่ | RQ3 และ `TC-013`, `AI-C01` | ข้อความจากคำตอบที่ตรวจย้อนกลับได้และผลตรวจความถูกต้องทางเทคนิคจากผู้ทบทวน |
| สิทธิ์ใดเปิดได้ในแต่ละระยะ | SRS หัวข้อ 4.3 และ 8 | ผลทดสอบอนุญาตและปฏิเสธตามบทบาท เจ้าของข้อมูล และวัตถุประสงค์ รวมถึงการหมดสิทธิ์ |
| ขยายระบบได้เมื่อใด | แผนส่งมอบหัวข้อ 5 และแผนทดสอบหัวข้อ 5 | ผลทดสอบของรุ่นที่ส่งมอบ ข้อบกพร่องคงค้าง เจ้าของงานแก้ไข และมติของผู้ตรวจรับ (`Gate R1 → R2 → R3`) |

### สรุปสถานะมติสำคัญ (`OD / AOD`)

| สถานะ | รายการมติ |
|---|---|
| **`TEAM SIGNED OFF (27 ธ.ค. 2569)`** *(หมวด 1 ของ Approval Pack)* | `OD-02` (แทนที่ `D-M01` คง `FR15-M` เป็น Stretch Bonus นอก 1 ปี), `OD-09/AOD-05` (R1 ส่งออกผ่าน FR35; R2 เปิด Skill Radar & Admin UI), `OD-10` (`UC01` เปิดใน R2 หลังย้าย Cloud), `OD-07` (`FR06` จับเวลาใน R2), `OD-08` (R1 ระดับเดียว; `FR03` ใน R2), `AOD-04` (R1 ตอบกลับไทย; R2 เปิด UI 2 ภาษา/`FR09`), `OD-05/06` (ตัวปรับสัญญา 0–100 + `null`), `AOD-06` (`Typhoon 2 Colab R1 → Cloud R2 → Payment Sandbox R3`), `OD-11/AOD-10` (นิยามวัด NFR ฝั่งซอฟต์แวร์), `AOD-09` (`DataHub` Offline Eval Lab) |
| **ฝั่งทีมลงนามแล้ว / รออาจารย์ & สถาบัน** *(หมวด 2–3)* | `AOD-01` (ชื่อ/ชุดส่ง), `OD-04/AOD-03` (เกณฑ์ MAE/ICC & Blind Rating), `AOD-04/10` (มาตรวัดวิจัย), `OD-01/03/AOD-11` (ขอบเขต Software Engineer), `AOD-02` (น้ำหนักและหลักยึดรูบริก), `OD-12/AOD-08` (ความพร้อมผู้เชี่ยวชาญ/กำลังคน), `AOD-07` (**IRB/การอนุญาตสถาบัน — บล็อกการเก็บข้อมูลจริง**) |

**ประเด็นที่กระทบยอดแล้วใน `CR-001`:** รายงานเดิมสรุปจำนวน FR เป็น `17/10/15` ฉบับนี้นับรหัสตาม First-Delivery Counting Rule จริงเป็น **`17/9/16`** (`38` Planned Delivery + `4` R2 Conditional Voice = **`42 FRs`** ในแผน 1 ปี, บวก `FR15-M` Stretch Bonus เป็น `43 FRs` ทั้งสมุดงาน) และปรับตัวเลขใน `Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md` ให้ตรงกันแล้ว ทั้งนี้ข้อสังเกตเดิมเรื่อง `FR13` ใน `Open_Decision_Register` คงแยกบันทึกเป็น Out-of-Scope Pre-Existing Finding เพื่อรอการพิจารณาเพิ่มเติมจาก PM & Tech Lead

| การลงนามของทีมในฉบับเดิม | การลงนามของอาจารย์ที่ปรึกษา | วันที่ |
|---|---|---|
| รับรองแล้วโดยทีมครบ 5 คน: นรงศ์ศักดิ์ ภูมิประเสริฐ (674259009 · PM & Tech Lead), สมหมาย สุภาวงค์ (674259024 · Deputy PM & Frontend Lead), กิติกร เทศธรรม (674259003), จิรเมธ วงษ์กัณหา (674259004), ณัฐพล กลิ่นจุ่น (674259006) | *(รอการอนุมัติและลงนามจริงจากอาจารย์ที่ปรึกษา)* | ฝั่งทีม: 27 ธ.ค. 2569 (2026-12-27) · อาจารย์: ___ |

## 6. คำถามสำหรับทวนขอบเขตก่อนนำเสนอ

| คำถาม | คำตอบและจุดเปิดหลักฐาน |
|---|---|
| ถ้าปิดเสียงแล้วระบบหลักยังทำอะไรได้ | สาธิตการกู้ร่าง การส่งคำตอบ และการประเมินข้อความ เปิด Testing หัวข้อ 6 เพื่ออธิบายการตรวจว่าไม่มีงาน STT แฝง |
| ทำไมมี 43 รหัสแต่มี 38 รายการในแผนที่ไม่ขึ้นกับ Voice | เปิดชีต FR แยก FR15-M ออกก่อน จากนั้นแยก 4 รายการ Voice อธิบาย FR16 Text ตามรายละเอียดก่อน SRS หัวข้อ 8 |
| ทีมรับรอง CR แล้วเปิดเสียงได้เลยหรือไม่ | แสดงมติรับรองเอกสารแยกจากหลักฐาน VG-01 ถึง VG-08 และผลตรวจรับก่อนเปิดใช้งาน |
| ถ้าไม่มีผล STT จะตอบคำถามวิจัยอย่างไร | แสดงแผนเปรียบเทียบการประเมินข้อความกับผู้เชี่ยวชาญ ระบุขอบเขตข้อมูลและงดสรุปผลด้านการพูด |

ก่อนอ้างว่าผ่าน ให้เปิดหลักฐานของรุ่นที่นำเสนอเสมอ หากมีเพียงแผน ให้ใช้ถ้อยคำว่า “กำหนดวิธีตรวจไว้แล้วและรอผลการดำเนินงาน”

