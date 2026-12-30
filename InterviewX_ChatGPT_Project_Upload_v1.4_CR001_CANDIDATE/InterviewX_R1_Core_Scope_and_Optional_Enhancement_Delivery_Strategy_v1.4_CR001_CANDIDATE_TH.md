<a id="interviewx--r1-core-scope--optional-enhancement-delivery-strategy-v14-final"></a>
# InterviewX v1.4 CR-001 CANDIDATE — แผนส่งมอบ 3 ระยะใน 1 ปี (Text-First, Voice-Ready: R1 Core → R2 Planned Cloud/UX & Conditional Voice → R3 Commercial Sandbox & Research Portal)

> **ฉบับปรับปรุงภายใต้การควบคุม (`CR-001 TEAM APPROVED`)** ปรับแก้เฉพาะจุดจากฉบับ `v1.4 FINAL` ตามคำขอ `CR-001` ที่ได้รับอนุญาตจาก PM & Tech Lead (2026-12-30) **`TEAM APPROVED (30 ธ.ค. 2569 / 2026-12-30) · PENDING ADVISOR SIGN-OFF`** · คงประวัติการลงนามฐาน `27 ธ.ค. 2569` · ดู [มติและขอบเขตการอนุมัติ](./InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md) และ [CR-001](../06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md)

เอกสารฉบับนี้กำหนดกลยุทธ์การส่งมอบระบบ InterviewX บนทิศทาง **Software Engineer Internship-first** และกลุ่มเป้าหมาย **General Software Engineer Internship — Fundamental Level** (`OD-01`) ภายใต้ยุทธศาสตร์ **`Text-First, Voice-Ready` (`CR-001`)** โดยวางแผนส่งมอบ 3 ระยะหลักบน **Responsive Web** (**Inventory = 42 FRs: `38` Planned Delivery + `4` R2 Conditional Voice = `42` Max**) ภายในกรอบเวลา 12 เดือน (พ.ย. 2569 – ต.ค. 2570) ควบคู่ระบบด่านตรวจรับ **`Gate R1 → Gate R2 → Gate R3`** และ **`Voice Readiness Gate` (`VG-01`–`VG-08`)** ทั้งนี้คงเฉพาะ **`FR15-M` (แอปพลิเคชันมือถือแบบเนทีฟ)** เป็นส่วนเสริม Stretch Bonus นอกข้อผูกพันหลัก 1 ปีตามมติ `OD-02` ใช้ร่วมกับ [บทที่ 1](./InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md), [SRS](./InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md), [สถาปัตยกรรมและแผนภาพ](./InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md), [กลยุทธ์การทดสอบ](./InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) และ [สมุดงานใช้งานจริง](./InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx)

<a id="1-เส้นทางส่งมอบ-p0-และ-r1"></a>
## 1. เส้นทางส่งมอบ P0 และ R1–R3 ใน 1 ปี (12-Month Staged Delivery Path)

| ระยะและกรอบเวลา | ขอบเขตที่ส่งมอบ | รหัสข้อกำหนด (`43 FRs`: `38 Planned + 4 Conditional + 1 Stretch`) |
|---|---|---|
| **P0 — การวิจัยและตรวจสอบความเหมาะสม**<br>*(พ.ย. 2569 – ม.ค. 2570)* | ศึกษาผู้ใช้เฉพาะกลุ่ม, กรอบสมรรถนะ `C01–C15`, ทบทวนโดยผู้เชี่ยวชาญ, เตรียมคลัง 50 คำถาม (`10/15/10/15`) + ความรู้อ้างอิง + รูบริก 5 มิติ และคัดเลือกขนาดโมเดล Typhoon 2 ใน **DataHub** | `FR04/08/11/34/37` และหลักฐาน `NFR02` |
| **R1 — ระบบแกนหลัก Web + Text AI (`Core Committed`)**<br>*(ม.ค. – พ.ค. 2570 · 17 FRs)* | **Responsive Web Only**, บัญชี/5-Role RBAC/โพรไฟล์, ฝึกข้อความ + กันซ้ำพื้นฐาน (`FR07`), ประเมิน **Typhoon 2 (Colab GPU + ngrok)**, หลักฐาน + STAR, ประวัติของตน, Outbox/BullMQ, PDPA DSR & Audit, และ Daily/Session Quota Guard + Token/Latency Ledger (`FR38` R1) | `FR01/02/04/05/07(พื้นฐาน)/08/11/14/15/17/32/33/34/35/36/37/38(R1)` *(17 FRs)* |
| **R2 — AI ขั้นสูง และ Cloud (`Planned`) + เสียง (`Conditional`)**<br>*(พ.ค. – ก.ค. 2570 · 5 Planned + 4 Conditional Voice + ขยาย R1 & UI)* | **R2 Planned Enhancement (5 FRs ใหม่ + ขยาย):** ย้าย AI สู่ **Cloud GPU (`FR38` Monetary Budget)**, หลายระดับความยาก (`FR03`), จับเวลา (`FR06`), กันซ้ำขั้นสูง (`FR07`), ไวยากรณ์อังกฤษ (`FR09`), ตัวอย่างคำตอบ (`FR12`), Skill Radar & Analytics (`FR13`), Guest Trial (`UC01`), UI 2 ภาษา (`NFR07`), และ Admin CMS/Auto DSR/Appeal UIs (`FR34/35/36`)<br>**R2 Conditional Enhancement — Voice (4 FRs ใหม่ · เปิดใช้เมื่อผ่าน Voice Readiness Gate):** เสียง/STT (`FR05-V`), ยินยอมเก็บเสียง (`FR05.1`), ตัวชี้วัดการพูด (`FR10`), และสลับโหมด Voice/Mixed (`FR16` — *โหมด Text คงเป็น Core Committed*) | **Planned (5):** `FR03, FR06, FR09, FR12, FR13` + ขยาย `FR07/34/35/36/38/UC01/NFR07`<br>**Conditional Voice (4):** `FR05-V, FR05.1, FR10, FR16(Voice/Mixed)` *(เปิดใช้ตาม Voice Readiness Gate)* |
| **R3 — เชิงพาณิชย์ Sandbox และพอร์ทัลวิจัย (`Planned`)**<br>*(ก.ค. – ก.ย. 2570 · 16 FRs)* | ระบบสมาชิก/แพ็กเกจ/ชำระเงิน/Webhook/ใบเสร็จ/ต่ออายุ/คืนเงิน/ตัวชี้วัดธุรกิจ (**ทดสอบผ่าน Payment Gateway Sandbox / Test Mode** สำหรับ `Finance Admin`), และพอร์ทัล `Researcher` พร้อมความยินยอมติดต่อ & Audit Log การส่งออกข้อมูลลดการระบุตัวบุคคล | `FR18`, `FR18.1`, `FR19–FR31` (Sandbox), `FR32.1` *(16 FRs)* |
| **ส่วนเสริม Stretch Bonus (`OD-02`)**<br>*(ทำต่อเฉพาะเมื่อ R1–R3 + วิจัยเสร็จและเหลือเวลา)* | **แอปพลิเคชันมือถือแบบเนทีฟ (`FR15-M`)** เชื่อมต่อ Shared REST API เดิมสำหรับ Registered User เลื่อนออกจากข้อผูกพันหลัก 1 ปีตามมติ `OD-02` แทนที่ `D-M01` | `FR15-M` (1 รายการเท่านั้น) |
| **นอกขอบเขตและ Proposed Future Features** | งานทั่วไปที่ไม่เกี่ยวข้อง, สัมภาษณ์เข้าศึกษา/ทุน/วีซ่า, ประเมินเกรด, คัดเลือกบุคลากรอัตโนมัติ, อนุมานบุคลิกภาพ/ความมั่นใจ และรับชำระเงินจริง; *แนวคิดต่อยอดในอนาคต (Proposed Future Features — ยังไม่อนุมัติ): Real-Time AI Voice, Advanced Voice Interaction, Multimodal, Video, Multi-Job* | เก็บหลักฐานอ้างอิง Gate A เดิม + `CR-001` |

**หลักการนับตามรหัสที่ส่งมอบครั้งแรก (First-Delivery Counting Rule & CR-001 Commitment):** ทีมยึดการนับหนึ่งรหัสต่อหนึ่งระยะแรกที่ส่งมอบจริง (ไม่นับซ้ำเมื่อขยายต่อในระยะถัดไป) ได้แก่ R1 Core Committed **17 FRs**; R2 เพิ่ม **9 FRs ใหม่** แยกเป็น **Planned Enhancement 5 FRs** (`FR03, FR06, FR09, FR12, FR13`) และ **Conditional Enhancement (Voice) 4 FRs** (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed]`) ขณะที่ `FR07` (กันซ้ำขั้นสูง), `FR34/35/36` (Admin CMS/DSR/Appeal UI), `FR38` (Cloud Monetary Budget), `UC01` (Guest Trial) และ `NFR07` (UI 2 ภาษา) เป็นการต่อยอดรหัสจาก R1; R3 Planned **16 FRs** (`FR18, FR18.1, FR32.1` และ `FR19–FR31`) รวมยอด Requirement Inventory ในแผน 1 ปี = **`42 FRs`** แบ่งเป็น **Planned Delivery = `38 FRs` (`17 + 5 + 16`)**, **Conditional Voice = `4 FRs`**, **Maximum Delivery with Activated Voice = `42 FRs`** และรวม **`FR15-M` (1 รหัส)** เป็น **`43 FRs`**

### 1.1 ตารางแมปความครอบคลุมรายระยะ (FR / NFR / RBAC / Test Cases)

| มิติที่ส่งมอบ | R1 — Core Web & Text AI | R2 — Planned Cloud/UX & Conditional Voice (`CR-001`) | R3 — Commercial Sandbox & Research | Stretch Bonus (`OD-02`) |
|---|---|---|---|---|
| **รหัส FR ใหม่ / ขยาย** | `17` Core: `FR01/02/04/05/07(P)/08/11/14/15/17/32/33/34/35/36/37/38(R1)` | **Planned (`5`):** `FR03/06/09/12/13` + ขยาย `FR07/34/35/36/38/UC01`<br>**Conditional Voice (`4`):** `FR05-V/05.1/10/16(Voice/Mixed)` | `16` Planned (`FR18/18.1/19–31/32.1`) | `1` ใหม่ (`FR15-M` Native Mobile) |
| **ข้อกำหนด NFR ที่เปิดใช้** | `NFR01–09, NFR12, NFR19–24` (WCAG 2.2 AA, Prompt Security, Ledger, RPO/RTO) | ขยาย `NFR04/06` (Cloud SLA & Budget), `NFR07` (Bilingual UI); **Conditional:** `NFR18` (Audio Isolation — เฉพาะเมื่อเปิด Voice) | `NFR10/11/13/14/15/16` (Sandbox Security/Webhook/Audit) + `NFR17` (Research DP/Privacy) | การทดสอบ Native Mobile UX/Auth |
| **บทบาท RBAC ที่เปิดใช้งานจริง** | `Registered User`, `System Admin` (ปิด `UC01`, ปฏิเสธ `Finance`, `Researcher` และเส้นทาง Voice) | เปิด `Guest` (`UC01` ภายใต้ Rate Limit), ขยายสิทธิ์ Admin CMS/Appeal; สิทธิ์ Voice เปิดเฉพาะเมื่อผ่าน Voice Readiness Gate | เปิด `Finance Admin` (Sandbox Only) และ `Researcher` (พอร์ทัลลดระบุตัวบุคคล) | Registered User บนแอปเนทีฟ |
| **ชุดกรณีทดสอบที่ใช้อ้างอิง** | `TC-001`–`TC-024`, `AI-C01`, `LANG-C01`, `PERF-C01`, `OPS-C01`, `PRIV-C01`, `UX-C01`, `DATA-C01`, `GOV-C01` | `R2-02`–`R2-05` + **Regression R1 ครบชุด** + `TC-004` (Deny Voice เมื่อปิด); **`R2-01` Conditional (รันใน E3 ตามมติพัฒนา)** | `R3-01`–`R3-04` + `TC-025` (A/B/C) + SUS + **Regression R1 + R2 Planned** *(+ R2 Voice เฉพาะเมื่อเปิดใช้)* | E2E Native Mobile *(ถ้าเปิดทำ)* |
| **เกณฑ์ปิดระยะ (Gate Exit)** | **Gate R1 (พ.ค. 70):** ฝึกข้อความ + ประเมิน + ประวัติ + DSR + Quota Colab เสถียร | **Gate R2 (ก.ค. 70):** Cloud GPU Adapter + Skill Radar + Budget + R2 Planned ผ่านเกณฑ์; *(Voice ตรวจแยกตาม **Voice Readiness Gate** และไม่บล็อกการขึ้น R3 หาก `NO-GO`)* | **Gate R3 (ก.ย. 70):** Sandbox Checkout/Webhook/Refund + Researcher Portal + จบ A/B/C & SUS | ทำเฉพาะหลังผ่าน Gate R3 และอนุมัติ |

### 1.2 ขอบเขตเชิงปฏิบัติการของ DataHub (`AOD-09`), Payment Sandbox และ Stretch Bonus

1. **InterviewX DataHub (`AOD-09`):** ทำหน้าที่เป็น **Offline Model Evaluation & Dataset Workbench** ภายในทีมสำหรับเปรียบเทียบโมเดล **Typhoon 2 (8B เทียบกับรุ่นที่เบากว่า)** บนชุดพัฒนา/ปรับเทียบ ตรวจคุณภาพ JSON Schema และหลักฐาน รวมถึงรันการทดลอง A/B/C โดยห้ามเป็น Runtime Dependency ของ InterviewX Core และห้ามเชื่อมต่อฐานข้อมูลผู้ใช้จริงโดยตรง
2. **Payment Gateway Sandbox / Test Mode (R3):** ข้อกำหนดเชิงพาณิชย์ `FR19–FR31` พัฒนาและทดสอบ End-to-End ครบวงจรด้วยสภาพแวดล้อมจำลองของตัวกลางชำระเงิน (ทดสอบการสร้างรายการ, HMAC Webhook, Idempotency, Ledger, Entitlement, Auto-Renew และแยกสิทธิ์อนุมัติคืนเงิน) โดย **ไม่มีการเปิดรับชำระเงินจริงเชิงพาณิชย์** เพื่อคงความเป็นกลางของโครงการวิจัยและปฏิบัติตามกฎหมายพาณิชย์อิเล็กทรอนิกส์
3. **Native Mobile Stretch Bonus (`OD-02`):** คงเป็นรายการเดียวที่อยู่นอกข้อผูกพัน 1 ปี โดยต้องผ่านเงื่อนไข 3 ข้อพร้อมกัน ได้แก่ (ก) `R1–R3` ผ่านเกณฑ์ทดสอบจริงครบ 100%, (ข) งานวิจัย `RQ1–RQ3` (A/B/C + SUS) สรุปผลและตรวจสอบความถูกต้องเสร็จสมบูรณ์ และ (ค) ได้รับมติอนุมัติเป็นลายลักษณ์อักษรจาก PM, Deputy PM และอาจารย์ที่ปรึกษา

<a id="2-minimum-r1-delivery"></a>
## 2. ขอบเขตส่งมอบแต่ละระยะและการปิดความเสี่ยง (Staged Delivery Guarantees)

เพื่อให้แต่ละระยะสามารถทดสอบ สาธิต และหยุด/ปรับลดความเสี่ยงได้โดยไม่กระทบส่วนแกนหลัก จึงกำหนด **Entry Criteria**, **Mandatory Guarantees** และ **Exit Evidence** ประจำแต่ละระยะดังนี้

### 2.1 ระยะ P0 — ฐานวิจัยและข้อมูล (พ.ย. 2569 – ม.ค. 2570)
- **เงื่อนไขเข้าสู่ระยะ:** ยืนยันทิศทาง `General Software Engineer Internship — Fundamental Level` (`OD-01`) และเริ่มกระบวนการพิจารณาจริยธรรม/ความยินยอมสถาบัน (`AOD-07`)
- **หลักประกันส่งมอบ:** แผนการสำรวจนักศึกษาและผู้สัมภาษณ์ P0, กรอบสมรรถนะ `C01–C15`, คลัง 50 คำถาม (`10/15/10/15`) พร้อมความรู้อ้างอิงและรูบริก 5 มิติฉบับร่าง, รายงานผลคัดเลือกขนาดโมเดล **Typhoon 2 (8B vs รุ่นที่เบากว่า)** จาก DataHub และระเบียบวิธีวิจัยที่พร้อมตรึงก่อนเปิดชุดประเมิน
- **ข้อห้ามเด็ดขาด:** ห้ามนำข้อมูลนักศึกษาจริงมาใช้งานโดยไม่มีความยินยอมที่อนุมัติ และห้ามเปิด Held-out Evaluation Dataset เพื่อปรับพรอมต์หรือเลือกรุ่นโมเดล

### 2.2 ระยะ R1 — แกนหลัก Web + Text AI (ม.ค. – พ.ค. 2570 · 17 FRs)
- **เงื่อนไขเข้าสู่ระยะ:** ข้อกำหนด R1 17 FRs, สัญญา API และสคีมาฐานข้อมูลได้รับการทบทวนโดย PM & Tech Lead
- **หลักประกันส่งมอบ:**
  - บังคับใช้ Auth (`FR01`), โพรไฟล์สายฝึกงานวิศวกรซอฟต์แวร์ (`FR02`) และ **5-Role RBAC + Server-side Ownership (`IDOR` Deny-by-Default)** ครบทุก Endpoint
  - ปิด `UC01` (Guest Trial), ปิด `Finance Admin` และปิด `Researcher Portal` ในระยะ R1 เพื่อจำกัดพื้นผิวความเสี่ยงและป้องกันการสแปมโควตา **Colab GPU + ngrok**
  - ให้บริการเลือกคำถาม 4 ประเภท (`FR04/37`) พร้อมกันซ้ำพื้นฐาน (`FR07`) และร่างคำตอบ Autosave (`FR05`) พร้อม Idempotency Key
  - ส่งงานผ่าน **Transactional Outbox → Redis/BullMQ → FastAPI (`FR33`)** ประเมินด้วย **Typhoon 2 (Colab GPU + ngrok)** ตามรูบริก 5 มิติ (`FR08/11`) ปรับคะแนน `0–100` (ตัด `N/A`, แยก `0` ออกจาก `null`), อ้างข้อความหลักฐานจริงในคำตอบ และบังคับใช้ STAR เมื่อเหมาะสม
  - ป้องกันผลผิดพลาดด้วย Retry เพดานจำกัด, สถานะ `needs_review`/`failed` พร้อมเส้นทางอุทธรณ์ (`FR36`), `FR38` R1 Daily/Session Quota Guard + Attempt/Token/Latency Ledger, `FR14` ประวัติของตน, `FR32` Append-only Audit Log และ `FR17/35` PDPA DSR
- **เกณฑ์ผ่าน Gate R1 (พ.ค. 2570):** สาธิตวงจรฝึกข้อความครบตั้งแต่ต้นจนจบ, ผ่าน `TC-001`–`TC-024`, `AI-C01`, `PRIV-C01`, `GOV-C01`, `OPS-C01` ในสถานะทดสอบจริง และมีแผนตรึงรุ่นโมเดลสำหรับวิจัย

### 2.3 ระยะ R2 — Cloud GPU, UX ขั้นสูง (`Planned`) และระบบเสียง/STT (`Conditional Voice`) (พ.ค. – ก.ค. 2570)
- **เงื่อนไขเข้าสู่ระยะ:** **ผ่าน `Gate R1`** พร้อมผล Regression R1 และไม่มีข้อบกพร่องวิกฤต (S1) ค้างอยู่
- **หลักประกันส่งมอบ (R2 Planned Enhancement — 5 FRs ใหม่ + ขยาย R1):**
  - ย้ายการประมวลผลจาก Colab GPU สู่ **Cloud GPU ผ่าน Inference Adapter** และเปิดใช้ `FR38` **Monetary Budget Reservation & Reconciliation** (กันงบก่อนเรียก, ตัดยอดหลังจบ, สถานะ Unknown สำหรับงานค้าง)
  - เปิดระบบหลายระดับความยาก (`FR03`), จับเวลา (`FR06` รองรับคีย์บอร์ด WCAG 2.2 AA), กันซ้ำขั้นสูง (`FR07`), ตรวจไวยากรณ์อังกฤษพื้นฐานแยกจากคะแนนเนื้อหา (`FR09`), ตัวอย่างคำตอบอ้างอิงหลังส่ง (`FR12`), **Skill Radar & Analytics (`FR13`)**, Guest Trial ภายใต้ Rate Limit (`UC01`), UI 2 ภาษาเต็มรูปแบบ (`NFR07`) และ Admin CMS/DSR/Appeal UI (`FR34/35/36`)
- **ส่วนเสริมที่มีเงื่อนไข (R2 Conditional Enhancement — Voice: `FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`):**
  - เมื่อผ่าน `VG-01`–`VG-08` จึงเริ่มพัฒนาและทดสอบเฉพาะส่วนที่อนุมัติ เปิดบริการจริงได้หลังผ่าน Release Acceptance และลงนามตาม หัวข้อ 5 เท่านั้น
  - **กฎแยกเงื่อนไข `FR16`:** โหมด Text (`FR05` / Text Default) ยังคงเป็น Core Committed และพร้อมใช้งานเสมอ (Text Fallback) แม้ Voice ถูกปิดหรือเลื่อน
  - เมื่ออนุมัติครบทั้งสี่รายการ ผู้ใช้เลือก Text/Voice/Mixed (`FR16`), ตรวจสอบและยืนยันคำถอดเสียงก่อนประเมิน (`FR05-V`), นับ WPM/จังหวะหยุด/คำฟุ่มเฟือยโดย **ห้ามอนุมานบุคลิกภาพ** (`FR10` คงใน R2 Conditional Inventory ตามเดิม), และเก็บไฟล์เสียงใน **Private Object Storage (`NFR18`)** พร้อมสิทธิ์ปฏิเสธ/ลบอัตโนมัติตาม TTL (`FR05.1`)
- **เกณฑ์ผ่าน Gate R2 (ก.ค. 2570):** ผ่าน `R2-02`–`R2-05` + **Regression R1 100%** + หลักฐานการกันงบ Cloud ไม่เกินเพดาน *(ส่วน `R2-01` และ Audio TTL Check ทดสอบในสภาพแวดล้อมควบคุมตามขอบเขตที่ได้รับอนุมัติให้พัฒนา ก่อนเปิดบริการจริง; กรณี Voice `NO-GO` ให้คง `TC-004` Deny Check และเดินหน้าสู่ R3 ได้ตามปกติ)*

### 2.4 ระยะ R3 — เชิงพาณิชย์ Sandbox และพอร์ทัลวิจัย (ก.ค. – ก.ย. 2570 · 16 รหัสใหม่)
- **เงื่อนไขเข้าสู่ระยะ:** **ผ่าน `Gate R2`** และยืนยันข้อกำหนดบัญชีทดสอบ Payment Gateway Sandbox รวมถึงความพร้อมกระบวนการจริยธรรมข้อมูลวิจัย (`AOD-07`)
- **หลักประกันส่งมอบ:**
  - เปิดบทบาท `Finance Admin`: ส่งมอบระบบจัดการรุ่นแพ็กเกจ Draft/Approve/Publish (`FR19/21/30`), การผูกสิทธิ์ Entitlement (`FR20`), Checkout/Webhook HMAC verification/Replay defense/Receipt ป้ายจำลอง/Auto-Renew (`FR22–26, 28, 29`), การขอคืนเงินแบบ **แยกผู้อนุมัติออกจากผู้ขอ (`FR27`)**, และ Business Metrics บนข้อมูลจำลอง (`FR31`) ใน **Payment Gateway Sandbox Mode เท่านั้น**
  - เปิดบทบาท `Researcher`: ส่งมอบความยินยอมให้ติดต่อ (`FR18`) แยกจากสิทธิ์ใช้ข้อมูลวิจัยโดยชัดแจ้ง, พอร์ทัลและส่งออกข้อมูลลดการระบุตัวบุคคล (`FR18.1`, `NFR17`) และ Audit Log การเข้าถึง/ส่งออกวิจัยรวมกรณีถูกปฏิเสธ (`FR32.1`)
- **เกณฑ์ผ่าน Gate R3 (ก.ย. 2570):** ผ่าน `R3-01`–`R3-04` + **Regression R1–R2 100%**, กระทบยอด Webhook/Entitlement/Refund Sandbox ครบ, ตรวจไม่พบข้อมูลระบุตัวบุคคลหลุดในไฟล์ส่งออก Researcher

### 2.5 เงื่อนไขเปิดใช้ Stretch Bonus (`FR15-M` Native Mobile — `OD-02`)
เปิดพัฒนาและทดสอบต่อเฉพาะในช่วง ก.ย. – ต.ค. 2570 เมื่อ `Gate R1`, `Gate R2`, `Gate R3` และงานวิเคราะห์วิจัย `RQ1–RQ3` (A/B/C + SUS) เสร็จสมบูรณ์และมีเวลาสำรองจริงเท่านั้น หากเปิดทำ ต้องเชื่อม Shared REST API เดิมและคง RBAC/Ownership ฝั่งเซิร์ฟเวอร์เท่าเทียมเว็บ

<a id="3-architecture-and-optional-delivery-rules"></a>
## 3. สถาปัตยกรรมจุดต่อขยายจาก R1 สู่ R2–R3 และ Stretch Bonus

สถาปัตยกรรมหลักอ้างอิงตาม [สถาปัตยกรรมและแผนภาพ](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md) โดยออกแบบจุดต่อขยายล่วงหน้าใน NestJS Core + Prisma/PostgreSQL + Redis/BullMQ + FastAPI เพื่อป้องกันการรื้อฐานข้อมูลหรือทำลายสัญญา API เมื่อเดินหน้าจาก R1 สู่ R2 และ R3:

### 3.1 การสลับโมเดลผ่าน Inference Adapter (R1 Colab → R2 Cloud)
- NestJS Core และ BullMQ Worker สื่อสารกับ FastAPI ผ่าน **Versioned Evaluation Contract** เดียวกัน (`promptVersion`, `rubricVersion`, `modelId`, `inferenceProvider`, `attemptId`, `correlationId`)
- ฝั่ง FastAPI ห่อหุ้มการเรียกโมเดลด้วย `InferenceAdapter` (ใน R1 ใช้ `ColabNgrokTyphoon2Adapter` ที่ควบคุม Auth Token และ Timeout เข้มงวด; ใน R2 สลับเป็น `CloudGpuTyphoon2Adapter` ผ่าน Config/Feature Flag โดยไม่เปลี่ยนโค้ดคำนวณคะแนน, ตัวตรวจรูบริก, หรือสคีมาผลลัพธ์ของ NestJS)
- ข้อมูลจาก DataHub (`modelId`, quantization, prompt hash) ที่ผ่านการคัดเลือกใน P0 จะถูกนำมาตรึงเป็น Baseline Config เดียวกันระหว่างระบบหลักและชุดประเมินวิจัย

### 3.2 ส่วนขยาย R2: ระบบเสียง STT, Private Object Storage และ Quota/Budget Dual Mode
- **Speech Pipeline:** เพิ่มโมดูลจัดการอัปโหลด Presigned Upload/Streaming ไปยัง **Private Object Storage (MinIO/S3)** ที่ไม่มี Public URL (`NFR18`), ส่งต่อเข้า Speech-to-Text Worker (`FR05-V/10`), คืน Transcript ให้ผู้สอบตรวจสอบและยืนยันรุ่นข้อความก่อนส่งเข้าประเมิน (`FR05`), และตั้ง Cron ลบไฟล์เสียงเมื่อครบ TTL หรือทันทีเมื่อผู้ใช้ปฏิเสธการเก็บ (`FR05.1`)
- **Dual-Mode Ledger (`FR38`):** ออกแบบตาราง Usage Ledger ให้เก็บทั้งหน่วยนับ/โทเคน/เวลา (ใช้งานตั้งแต่ R1) และฟิลด์รุ่นราคา/สกุลเงิน/งบประมาณที่กันไว้ (Reserve/Commit/Release เปิดใช้เมื่อย้ายสู่ Cloud ใน R2) เพื่อลดการ Migrate ซ้ำ

### 3.3 ส่วนขยาย R3: แยกขอบเขต Billing Sandbox และ Researcher Export
- **Billing Sandbox Module (`FR19–FR31`):** วางไว้เป็นโมดูลแยกภายใน NestJS Modular Monolith โดยมีตารางเฉพาะสำหรับ Package Catalog, Subscription/Entitlement, Webhook Events (บังคับ Unique Index บน `providerEventId` เพื่อ Idempotency) และ Refund Requests (แยก Actor `requester` กับ `approver` ด้วย Guard ระดับโดเมน)
- **Researcher Portal Module (`FR18, FR18.1, FR32.1`):** เข้าถึงเฉพาะวิว/ท่อส่งออกที่ตัด PII (`Redacted/Pseudonymized Snapshot`) พร้อม Policy Interceptor บังคับตรวจ Project Approval + Purpose Consent ก่อนสร้างไฟล์ส่งออกและบันทึกเข้า `FR32.1` เสมอ (แม้กรณีถูกปฏิเสธ)

### 3.4 กฎความเข้ากันได้ย้อนหลัง (Backward Compatibility & Versioning)
1. ห้ามแก้ไขคะแนนย้อนหลังของคำตอบเดิมเมื่อปรับรุ่นคำถาม, รูบริก หรือเปลี่ยนผู้ให้บริการจาก Colab เป็น Cloud — ทุกผลประเมินต้องผูก `questionVersion`, `rubricVersion` และ `modelProfileId` ของขณะที่ประเมินจริง
2. การปรับ Contract API ระหว่าง R1 → R2 → R3 ต้องใช้วิธีเพิ่มฟิลด์แบบ Optional หรือขึ้น Prefix รุ่นใหม่ (`/api/v1/...`) โดยไม่ทำลายเส้นทางที่ `TC-001`–`TC-025` ใช้ทดสอบอยู่

<a id="4-feasibility-and-critical-path"></a>
## 4. ความเป็นไปได้และเส้นทางวิกฤต 12 เดือน (12-Month Feasibility and Critical Path)

แผนภาพด้านล่างแสดงเส้นทางวิกฤต 12 เดือนตั้งแต่ P0 จนถึงการปิดโครงงาน พร้อมจุดตัดสินใจ **`Gate R1 → Gate R2 → Gate R3`** และสาขา Stretch Bonus นอกข้อผูกพันหลัก:

```mermaid
flowchart LR
    P0["P0 วิจัยและเทียบโมเดล DataHub<br/>(พ.ย. 69 - ม.ค. 70)"] --> GP0{"Gate P0<br/>คลัง 50 ข้อ + รุ่น Typhoon 2"}
    GP0 --> R1["R1 แกนหลัก Web + Colab GPU<br/>(17 FRs · ม.ค. - พ.ค. 70)"]
    R1 --> GR1{"Gate R1<br/>พ.ค. 70"}
    GR1 -->|ผ่าน| R2["R2 Planned Cloud GPU + UX<br/>(5 ใหม่ + ขยาย · พ.ค. - ก.ค. 70)"]
    GR1 -->|ไม่ผ่าน| FIX1["แก้จุดบกพร่อง R1<br/>ก่อนเปิด R2"] --> GR1
    GR1 -.->|ผ่าน| VRG{"อนุมัติพัฒนา Voice<br/>(VG-01..VG-08)"}
    VRG -.->|"GO / PARTIAL GO"| R2V["R2 Conditional Voice<br/>(FR05-V/05.1/10/16 · NFR18)"]
    VRG -.->|"NO-GO"| DEFV["เลื่อน Voice ไป Future Release<br/>(ไม่กระทบ Gate R2/R3 & RQ)"]
    R2 --> GR2{"Gate R2<br/>ก.ค. 70"}
    R2V --> TESTV["ทดสอบ R2-01 ตามขอบเขตที่อนุมัติ"]
    TESTV --> RELEASE{"Release Acceptance<br/>และลงนามเปิดใช้"}
    RELEASE -->|ผ่าน| ENABLE["เปิดเฉพาะส่วนที่ตรวจรับ"]
    RELEASE -->|ไม่ผ่าน| HOLD["คงปิดและแก้ไข หรือขอมติเลื่อน"]
    TESTV -.->|"แนบผลตามขอบเขตที่ยังอยู่ในรอบ"| GR2
    GR2 -->|ผ่าน| R3["R3 Billing Sandbox + พอร์ทัลวิจัย<br/>(16 ใหม่ · ก.ค. - ก.ย. 70)"]
    GR2 -->|ปรับลด| TRIM["พักฟีเจอร์เสริมที่ไม่กระทบ RQ<br/>เพื่อรักษางานวิจัย"] --> R3
    R2 -. คู่ขนานหลังตรึงรุ่น .-> RES["ทดลองวิจัย A/B/C และ SUS<br/>(ก.ค. - ก.ย. 70)"]
    R3 --> GR3{"Gate R3<br/>ก.ย. 70"}
    GR3 --> FINAL["วิเคราะห์ผลและเล่มรายงาน<br/>(ก.ย. - ต.ค. 70)"]
    RES --> FINAL
    FINAL -. เฉพาะถ้าเวลาเหลือและครบ Gate .-> BONUS["Stretch Bonus FR15-M<br/>Native Mobile (OD-02)"]
```

### 4.1 ไทม์ไลน์จุดตรวจรายเดือน (12-Month Sprint & Milestone Cadence)

| ช่วงเวลา | เป้าหมายหลัก | ผลผลิตบังคับที่ต้องส่งมอบ |
|---|---|---|
| **พ.ย. – ธ.ค. 2569** | ปิดฐานเอกสาร v1.4 + สำรวจ P0 | ฐานข้อกำหนด 43 FRs / 24 NFRs / 33 RBAC, ยื่นเอกสารจริยธรรม (`AOD-07`), แบบสำรวจและสัมภาษณ์ P0 |
| **ม.ค. 2570** | DataHub Eval + ออกแบบฐานข้อมูล/UI | ผลเปรียบเทียบ **Typhoon 2 (8B vs เบากว่า)** ใน DataHub, คลัง 50 ข้อทบทวนโดยผู้เชี่ยวชาญ, Design System |
| **ก.พ. – มี.ค. 2570** | สร้างโครง R1 Core & AI Worker | Auth/RBAC, โพรไฟล์, Session/Outbox/BullMQ, FastAPI + Typhoon 2 (Colab+ngrok), Quota Guard, Audit/DSR |
| **เม.ย. – พ.ค. 2570** | บูรณาการ R1 + **Gate R1** | ผ่านชุดทดสอบ R1 (`TC-001`–`024` + Extended Cases), พร้อมใช้งานทดสอบ Usability / วิจัย |
| **พ.ค. – มิ.ย. 2570** | พัฒนา R2 Cloud & Analytics + ประเมิน **Voice Readiness Gate** | Inference Adapter (Cloud GPU), `FR38` Monetary Budget, Skill Radar (`FR13`), `FR03/06/09/12`, UI 2 ภาษา *(+ STT `FR05-V/10` เฉพาะเมื่อผ่าน `VG-01`–`VG-08` และได้รับอนุมัติ)* |
| **ก.ค. 2570** | บูรณาการ R2 + **Gate R2** + เริ่มวิจัย | ผ่าน `R2-02`–`05` (`+ R2-01` ตามขอบเขตที่อนุมัติให้พัฒนา) + Regression R1; ตรึงชุดประเมิน Held-out และเริ่มเก็บ Blind Rating + SUS |
| **ก.ค. – ส.ค. 2570** | พัฒนา R3 Sandbox & พอร์ทัลวิจัย | แพ็กเกจ (`FR19–21/30`), Checkout/Webhook/Refund Sandbox (`FR22–29/31`), Researcher Portal (`FR18/18.1/32.1`), รัน A/B/C (`TC-025`) |
| **ก.ย. 2570** | บูรณาการ R3 + **Gate R3** + ปิดงานวิจัย | ผ่าน `R3-01`–`04` + Regression R1–R2, ปิดวิเคราะห์สถิติ RQ1–RQ3 และ SUS *(พิจารณา `FR15-M` เฉพาะถ้างานทั้งหมดเสร็จก่อนกำหนด)* |
| **ต.ค. 2570** | ปิดเล่มและสอบจบ | รายงานโครงงานฉบับสมบูรณ์, ภาคผนวกหลักฐานทดสอบ/RTM, และสไลด์นำเสนอสอบจบ |

### 4.2 เมทริกซ์การจัดสรรงานคู่ขนาน 5 คนตลอด 12 เดือน

| สมาชิกทีมและบทบาท | โฟกัสระยะ P0 & R1 | โฟกัสระยะ R2 | โฟกัสระยะ R3 & วิจัยจบ |
|---|---|---|---|
| **นรงศ์ศักดิ์ (`674259009`)**<br>*PM & Tech Lead (AI & DevOps)* | คุม Gate P0/R1, สถาปัตยกรรม Backend/AI PR Review, FastAPI + 5-Dim Rubric (`FR08/11`), Typhoon 2 (Colab+ngrok), DataHub Eval, DevOps (`OPS-C01/PERF-C01`) | คุม Gate R2 & **Voice Readiness Gate**, ย้าย Inference Adapter สู่ Cloud GPU, พัฒนา `FR09` *(และ STT/Speech Metrics `FR05-V/10` เฉพาะเมื่อ Gate `GO`)* | คุม Gate R3, รันการทดลองเทียบผล A/B/C (`TC-025`) บน Held-out, สรุปผลสถาปัตยกรรมและต้นทุน Cloud |
| **สมหมาย (`674259024`)**<br>*Deputy PM & UX/UI / Frontend Lead* | Deputy PM ฝั่ง Product, Frontend PR Review, Design System, Responsive Web หน้าหลัก (`FR15`), WCAG 2.2 AA (`TC-022/UX-C01`) | Skill Radar & Analytics (`FR13`), Bilingual UI (`NFR07`), Timed UI (`FR06`) *(และ Voice/Transcript Confirmation UI เฉพาะเมื่อ Gate `GO`)* | หน้าแพ็กเกจ/ชำระเงิน Sandbox, หน้า Researcher Portal, ปรับแก้ UX จากผล SUS *(และนำ `FR15-M` ถ้าเวลาเหลือ)* |
| **กิติกร (`674259003`)**<br>*Fullstack: Auth, Governance & Portal* | Auth/RBAC/IDOR, Profile (`FR01/02`), PDPA DSR (`FR17/35`), Audit (`FR32`), History (`FR14`), QBank 50 ข้อ (`FR04/34`) + UI Support + Docker Backup | Admin CMS & DSR/Appeal UI Backend (`FR34/35/36`), Guest Trial (`UC01`), Multi-difficulty (`FR03`), Sample Answer (`FR12`) *(และ Audio Retention `FR05.1` เฉพาะเมื่อ Gate `GO`)* | Researcher Portal & Contact Consent (`FR18/18.1`), Audit ส่งออกข้อมูลวิจัย (`FR32.1`), Package Catalog & Versioning (`FR19/21/30`) + UI Support |
| **จิรเมธ (`674259004`)**<br>*Fullstack: Interview Engine & Sandbox Billing* | Session Config (`FR37`), Basic Anti-dup (`FR07`), Answer & Idempotency (`FR05`), Outbox/BullMQ (`FR33`), Retry/Appeal (`FR36`), R1 Quota Guard (`FR38`) + UI Support | Timed Mode (`FR06`), Advanced Anti-dup (`FR07`), Appeal Queue (`FR36`), Cloud Monetary Budget & Reconciliation (`FR38` R2) *(และ `FR16` Voice/Mixed เฉพาะเมื่อ Gate `GO`)* | Package Entitlement (`FR20`), Checkout/Webhook HMAC/Receipt/Auto-Renew/Refund Separation/Metrics ใน Payment Sandbox (`FR22–29/31`) + UI Support |
| **ณัฐพล (`674259006`)**<br>*BA, QA, Data Curator & Docs* | คุม `FR/NFR/RBAC` & `RTM`, ประสานสำรวจ P0 และผู้เชี่ยวชาญ, เตรียม QBank 50 ข้อ & DataHub Dataset (`DATA-C01`), QA R1 (`TC-001`–`024`) | ดูแล Risk Log & Gate R2, รัน Regression R1 + ทดสอบ R2 (`R2-02`–`05` + `R2-01` เมื่อ Gate `GO`), เตรียมซองข้อสอบปกปิดตัวตนให้ผู้เชี่ยวชาญ Blind Rating | รัน Regression R1–R2 + ทดสอบ Payment Sandbox & Researcher Portal (`R3-01`–`04`), เก็บผล SUS, ปิดหลักฐาน `RTM` และจัดทำเล่มเอกสาร |

### 4.3 บันไดปรับลดขอบเขตเมื่อทรัพยากรหรือเวลาไม่เพียงพอ (`AOD-08` Contingency Ladder)

หากเกิดความล่าช้าด้านผู้เชี่ยวชาญ, ข้อจำกัด GPU/งบ Cloud หรือปัญหาเทคนิคระหว่างทาง ทีมจะใช้ลำดับการปรับลด 4 ขั้นต่อไปนี้เพื่อ **คุ้มครองแกนหลัก R1 และคุณภาพงานวิจัย `RQ1–RQ3`** เป็นอันดับสูงสุด:

1. **ขั้นที่ 1 — พัก Stretch Bonus ทันที:** ระงับ `FR15-M` (Native Mobile) โดยอัตโนมัติโดยไม่ถือเป็นการผิดแผน 1 ปี (`OD-02`)
2. **ขั้นที่ 2 — คง Voice เป็น `NO-GO` ตาม Voice Readiness Gate (`CR-001`):** หากไม่ผ่านเกณฑ์ `VG-01`–`VG-08` หรือ STT ยังไม่เสถียรพอสำหรับบริบทไทย/ศัพท์เทคนิค ให้เลื่อน `FR05-V, FR05.1, FR10, FR16(Voice/Mixed), NFR18` ไป Future Release โดยปิด Feature Flag และคงโหมดข้อความ (`Text Fallback`) ไว้ 100% เพื่อไม่กระทบ `Gate R2`, `R3` และงานวิจัย A/B/C
3. **ขั้นที่ 3 — ลดความซับซ้อนส่วนเสริมที่ไม่กระทบคำถามวิจัยใน R2/R3:** คงแกน Payment Sandbox (`FR19–25, 27`) และ Researcher Audit (`FR18, 18.1, 32.1`) แต่ปรับลดรายงาน Dashboard เสริม (`FR31`), Auto-Renew UI เชิงลึก หรือ Bilingual UI เต็มรูปแบบเป็น Flow มาตรฐานเพื่อคุ้มครองกำหนดเวลาวิจัย
4. **ขั้นที่ 4 — แนวป้องกันสุดท้าย (Non-Negotiable Core):** ห้ามลดทอน `P0 + R1 Core (17 FRs)`, ระบบ PDPA/RBAC/Audit, การตรวจ Blind Rating ของผู้เชี่ยวชาญ, และการเปรียบเทียบ A/B/C (`TC-025`)

### 4.4 เกณฑ์ความพร้อมระบบเสียง 2 ระดับ (`Voice Readiness Gate` — `PROPOSED CRITERIA`)

ภายใต้ `CR-001` การนำ Conditional Voice (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`) เข้าสู่การพัฒนาและเปิดใช้งานจริงต้องผ่านด่าน 2 ระดับ (เกณฑ์ทั้งหมดเป็น `PROPOSED — PENDING APPROVAL` โดยไม่กำหนดค่า MAE/ICC/WER/CER ใหม่โดยไม่มีหลักฐานและการอนุมัติ):
1. **Development Authorization Gate (ก่อนนำ Voice เข้า R2 Sprint):** ตรวจ 8 เกณฑ์ (`VG-01` R1 Core ผ่าน Acceptance Test, `VG-02` AI Eval ผ่านเกณฑ์คุณภาพที่อนุมัติ, `VG-03` มีหลักฐานตรวจร่วมกับผู้เชี่ยวชาญตามแผนวิจัย, `VG-04` ไม่มี Critical Defect `S1` บนระบบหลัก, `VG-05` STT ผ่านการประเมินความเป็นไปได้ TH/EN/ศัพท์เทคนิค, `VG-06` มีมาตรการ Security/Privacy/Audio Retention/Deletion, `VG-07` มีเวลา บุคลากร งบ และโครงสร้างพื้นฐานพอ, `VG-08` ได้รับอนุมัติอย่างเป็นทางการ)
2. **Release Acceptance Gate (ก่อนเปิดให้ผู้ใช้ใช้งาน Voice จริง):** ผ่าน `R2-01` ครบตามขอบเขตที่ขอเปิดและตรวจการปฏิเสธส่วนที่ปิด, ยืนยัน Audio ACL/TTL Deletion (`FR05.1`, `NFR18`), ผ่าน 100% R1 Text Regression, ผ่าน `FR38` Cloud Budget Guard และได้รับ Release Sign-off
- **ผลตัดสิน Gate:** **`GO`** (เข้าพัฒนา R2) · **`NO-GO`** (เลื่อน Voice ไป Future Release โดยดำเนินงานหลักต่อ) · **`PARTIAL GO`** (เปิดเฉพาะส่วนย่อยพร้อมระบุ Requirements, Dependencies, Security และ Acceptance Criteria ครบถ้วนและได้รับอนุมัติ)

<a id="5-gono-go-and-ownership"></a>
## 5. เกณฑ์ Go/No-Go และผู้รับผิดชอบ (Staged Go/No-Go and Ownership)

คงโครงสร้าง 5 คนแบบ **หัวหน้า–รองหัวหน้า (Dual Leadership)** ตาม [บทที่ 1 หัวข้อ 1.9](InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md#19-โครงสร้างและความรับผิดชอบของทีมพัฒนา):
- **สายบริหารและสถาปัตยกรรม Backend/AI (`PM & Tech Lead` — นรงศ์ศักดิ์):** อนุมัติ Gate P0/R1/R2/R3, ตรวจทาน PR และสัญญา API ฝั่ง Backend/AI/DevOps, กำกับ DataHub และโมเดล Typhoon 2
- **สายบริหารผลิตภัณฑ์และ UX/Frontend (`Deputy PM & Frontend Lead` — สมหมาย):** ร่วมกำกับแผนส่งมอบและนำเสนอ, ตรวจทาน PR ฝั่ง Frontend, คุม Design System และมาตรฐานการเข้าถึง WCAG 2.2 AA
- **สายพัฒนา Fullstack (`กิติกร` & `จิรเมธ`):** รับผิดชอบ Backend ตามกลุ่มโมดูลหลักและสนับสนุน Frontend ภายใต้ Deputy PM/Frontend Lead โดยประสาน Contract ข้ามโมดูลผ่าน PM & Tech Lead
- **สายวิเคราะห์คุณภาพและข้อมูล (`BA/QA & Data Curator` — ณัฐพล):** กำกับความสอดคล้องของ RTM, ความสมบูรณ์ของชุดข้อมูล DataHub, การรันชุดทดสอบจริง (ห้ามปรับสถานะจาก `PLANNED` โดยไม่มีหลักฐาน) และประสานการทดลอง P0/SUS/ผู้เชี่ยวชาญ

### 5.1 หลักฐานที่ใช้ตัดสินในแต่ละช่วง (Gate Verification Checklist)

| จุดตรวจ | หลักฐานที่ผู้รับผิดชอบต้องนำเสนอ | มาตรการเมื่อหลักฐานยังไม่ครบ |
|---|---|---|
| **สิ้น P0 (Gate P0)** | BA/QA ส่งตารางสมรรถนะต่อตัวคำถาม 50 ข้อและสถานะทบทวน; PM ส่งผลคัดเลือกขนาดโมเดล Typhoon 2 จาก DataHub พร้อมเอกสาร IRB/ความยินยอม (`AOD-07`) | ห้ามเผยแพร่คำถามที่ยังไม่ผ่านผู้เชี่ยวชาญ; หากยังขาดสิทธิ์วิจัย ใช้เฉพาะข้อมูลสังเคราะห์ทดสอบระบบ |
| **Gate R1 (พ.ค. 2570)** | ทีมสาธิตการส่งคำตอบจนเห็นผลและประวัติ, แสดงผลการทดสอบ `TC-001`–`TC-024`, การกันข้ามบัญชี (IDOR), การกู้คืนเมื่อ Colab/ngrok ขัดข้อง และแผนตรึงรุ่นวิจัย | **NO-GO / CONDITIONAL:** คงการทดสอบในวงจำกัด แก้เส้นทางที่ล้มเหลว (S1/S2) และรันซ้ำก่อนเริ่ม R2 |
| **Gate R2 (ก.ค. 2570)** | ตรวจการกันงบ Cloud (`FR38` R2), การแยก Guest ออกจากสมาชิก (`UC01`), ผล R2 Planned (`R2-02`–`05`) และ **Regression R1 100%** *(รวมตรวจ `R2-01` และระบบลบเสียง `FR05.1/NFR18` เฉพาะเมื่อผ่าน **Voice Readiness Gate** แล้ว; มิฉะนั้นให้คงหลักฐาน `TC-004` ปิดกั้นเส้นทางเสียง)* | ปิด Feature Flag ฟังก์ชันที่ยังควบคุมสิทธิ์หรืองบไม่ได้; กรณี Voice ไม่พร้อมให้มีมติ `NO-GO` เลื่อนไป Future Release โดยไม่บล็อก R3 |
| **Gate R3 (ก.ย. 2570)** | กระทบยอด Webhook จำลองกับสิทธิ์แพ็กเกจ, ตรวจแยกผู้อนุมัติคืนเงิน (`FR27`), ตรวจไฟล์ส่งออก Researcher ไม่หลุด PII พร้อมบันทึก `FR32.1`, และผล **Regression R1–R2 100%** | ระงับการส่งออกหรือธุรกรรม Sandbox ที่มีข้อบกพร่อง คงหลักฐาน Audit และเปิดรายการแก้ไขทันที |
| **ปิดงานวิจัยและสอบจบ** | อาจารย์และทีมตรวจผล RQ1–RQ3 (`TC-025` A/B/C, ICC, MAE, Evidence Validity), ผล SUS, จำนวนที่คัดออก และข้อจำกัดตามรุ่นโมเดล | ระบุคำถามที่ยังสรุปไม่ได้อย่างตรงไปตรงมา เลื่อน Stretch Bonus (`FR15-M`) ก่อนลดทอนงานวิจัย |

### 5.2 เกณฑ์การตัดสิน `GO / CONDITIONAL GO / NO-GO` และระบบควบคุมการเปลี่ยนแปลง (Change Control)
1. **`GO`:** หลักฐานทดสอบบังคับทั้งหมดของด่านนั้นเปลี่ยนเป็น `PASSED`, ไม่มีข้อบกพร่องระดับวิกฤต (S1) หรือความปลอดภัย/PDPA ค้างอยู่, และความก้าวหน้างานวิจัยสอดคล้องกับกำหนดการ
2. **`CONDITIONAL GO`:** แกนหลักของระยะทำงานถูกต้องและปลอดภัยแต่อาจมีข้อบกพร่องระดับรอง (S3) ที่ไม่กระทบข้อมูล/สิทธิ์/งานวิจัย โดยต้องระบุกำหนดเวลาปิดงานและ Feature Flag ชัดเจนก่อนเข้าสู่ระยะถัดไป
3. **`NO-GO`:** พบช่องโหว่ IDOR/RBAC/PDPA รั่วไหล, การควบคุมโควตา/งบประมาณผิดพลาด (`FR38`), Regression R1 ล้มเหลว หรือข้อมูลชุดประเมิน Held-out เสียหาย ต้องหยุดการขยายขอบเขตและแก้ไขให้ผ่านก่อนจึงจะขอประเมินด่านใหม่ได้
4. **กติกาเปลี่ยนแปลงแผนก่อนประชุม:** ก่อนประชุมทุกด่าน ให้ผู้รับผิดชอบบันทึกวันทำงานคงเหลือ, งานค้างรายบทบาท, เวลาตรวจต่อคำตอบ และจำนวนงานซ้ำ หากภาระเกินกำลัง ให้ทำ **Change Request** ระบุผลกระทบต่อ `FR/NFR` และ `RQ1–RQ3` เพื่อขออนุมัติจาก PM, Deputy PM และอาจารย์ที่ปรึกษาก่อนปรับแผน

### 5.3 ธรรมาภิบาลการตรวจทานผลงานคู่ขนาน (Dual PR Review Rules)

| ประเภทการเปลี่ยนแปลง (PR / Artifact) | ผู้ตรวจทานบังคับ | เกณฑ์อนุมัติก่อน Merge |
|---|---|---|
| **Backend API, Database Migration, Queue/Outbox, AI/FastAPI, Docker/CI** | **นรงศ์ศักดิ์** (PM & Tech Lead) ร่วมกับเจ้าของโมดูลคู่ขนาน | ผ่าน Unit/Integration Test, คง Idempotency/Ownership Guard, ไม่เปลี่ยนสัญญาคะแนนย้อนหลัง |
| **Frontend Next.js, Design System Component, Responsive & WCAG UI** | **สมหมาย** (Deputy PM & Frontend Lead) | ตรงตาม Design System, รองรับขนาดหน้าจอและคีย์บอร์ด (WCAG 2.2 AA), ไม่ฮาร์ดโค้ดสิทธิ์ฝั่ง Client |
| **คำถาม, รูบริก, Dataset DataHub, Test Cases, เอกสารและ RTM** | **ณัฐพล** (BA/QA) + **PM** (ส่วน AI/เกณฑ์) หรือ **ผู้เชี่ยวชาญ** (ส่วนเนื้อหา) | ครบ Metadata แหล่งที่มา, ไม่มี PII จริงในชุดทดสอบซอฟต์แวร์, คงสถานะ `PLANNED` จนกว่าจะรันทดสอบจริง |

| การลงนามของทีมในฉบับเดิม | การลงนามของอาจารย์ที่ปรึกษา | วันที่ |
|---|---|---|
| รับรองแล้วโดยทีมครบ 5 คน: นรงศ์ศักดิ์ ภูมิประเสริฐ (674259009 · PM & Tech Lead), สมหมาย สุภาวงค์ (674259024 · Deputy PM & Frontend Lead), กิติกร เทศธรรม (674259003), จิรเมธ วงษ์กัณหา (674259004), ณัฐพล กลิ่นจุ่น (674259006) | *(รอการอนุมัติและลงนามจริงจากอาจารย์ที่ปรึกษา)* | ฝั่งทีม: 27 ธ.ค. 2569 (2026-12-27) · อาจารย์: ___ |

## 6. วิธีจัดแผนส่งมอบตามมติของแต่ละด่าน

| มติ | งานที่เดินหน้าต่อได้ | สิ่งที่ต้องคงไว้ก่อนปิดรอบ |
|---|---|---|
| ยังไม่มีมติ | R1 และ R2 Planned ตามแผนเดิม พร้อมรวบรวมหลักฐานความพร้อม | คงสวิตช์ปิดและ TC-004 บันทึกข้อที่ยังขาดโดยไม่ตีความว่าผ่าน |
| NO-GO | ย้ายเฉพาะงานเสียงไปพิจารณารอบถัดไป | ทวนการส่ง Text และงานลบข้อมูลตกค้าง ถ้ามี ระบุเหตุผลที่ R2-01 ยังไม่ถูกเปิดใช้ |
| PARTIAL GO | จัดงานเฉพาะส่วนที่ระบุในมติเป็นลายลักษณ์อักษร | ตรวจทั้งส่วนที่เปิดและสิทธิ์ของส่วนที่ยังปิด เช่น เปิด STT แต่ปิด Speech Metrics |
| GO ระดับพัฒนา | วางงานพัฒนาและทดสอบ R2-01 ในสภาพแวดล้อมควบคุม | รอผลตรวจสิทธิ์ อายุข้อมูล ค่าใช้จ่าย และการทดสอบ Text ซ้ำก่อนขอเปิดใช้จริง |

หากพบข้อผิดพลาดหลังเปิดใช้ ให้ระงับส่วนที่ได้รับผลกระทบ ตรวจคำขอที่ค้างและการลบข้อมูล ทดสอบ Text ซ้ำ แล้วแนบหลักฐานการแก้ไขให้ผู้มีอำนาจพิจารณาก่อนเปิดอีกครั้ง

