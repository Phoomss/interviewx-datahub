# แผนเนื้อหาและพิมพ์เขียวการจัดทำสไลด์นำเสนอสอบข้อเสนอโครงงาน (Proposal Presentation Blueprint & Slide Deck Content)

## InterviewX — AI-Powered Text Interview Practice Platform (`v1.4 CR-001 CANDIDATE`)
**เวอร์ชันเอกสาร:** `v1.4 CR-001 CANDIDATE` (Comprehensive 24-Slide Blueprint — `Text-First, Voice-Ready`)  
**วันที่ปรับปรุงล่าสุด:** 30 ธันวาคม 2569 (2026-12-30)  
**สถานะ:** เอกสารพิมพ์เขียวสไลด์ที่ปรับให้สอดคล้อง 100% กับชุด `v1.4 FINAL` (`Team Signed-off: 27 ธ.ค. 2569`) และคำขอเปลี่ยนแปลง `CR-001` (**`TEAM APPROVED (30 ธ.ค. 2569 / 2026-12-30) · PENDING ADVISOR SIGN-OFF`**) · **คงไฟล์ `InterviewX_Proposal_Presentation_Content_v1.0.md` เดิมไว้ครบถ้วน**

---

### ข้อมูลโครงงาน (Project Identity — ตรงตามบทที่ 1 v1.4)
- **ชื่อโครงการ (ภาษาไทย):** การออกแบบและพัฒนาแพลตฟอร์มฝึกสัมภาษณ์แบบข้อความสำหรับผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ระดับพื้นฐาน ด้วยปัญญาประดิษฐ์และการประเมินคำตอบตามเกณฑ์ที่อธิบายผลได้ (InterviewX)
- **ชื่อโครงการ (ภาษาอังกฤษ):** Design and Development of an AI-Powered Text Interview Practice Platform with Explainable Rubric-Based Evaluation for Fundamental-Level Software Engineer Internship Candidates (InterviewX)
- **กลุ่มเป้าหมายหลัก (`OD-01`):** นักศึกษา/ผู้เตรียมสมัครฝึกงานวิศวกรซอฟต์แวร์ทั่วไป ระดับพื้นฐาน (*General Software Engineer Internship — Fundamental Level*)
- **หลักสูตร / สาขาวิชา:** สาขาวิชาวิศวกรรมซอฟต์แวร์ คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏนครปฐม (Nakhon Pathom Rajabhat University)
- **รหัสและชื่อรายวิชา:** โครงการวิจัยด้านวิศวกรรมซอฟต์แวร์ 1 (รหัสวิชา 7153103) · ภาคเรียนที่ 2 ปีการศึกษา 2569

---

### คณะผู้จัดทำและบทบาทหน้าที่ทางการ (Dual Leadership Team — 5 คน)
1. **นายนรงศ์ศักดิ์ ภูมิประเสริฐ (รหัสนักศึกษา: `674259009`)**  
   *Role:* **PM & Tech Lead** *(Architecture, FastAPI AI / Typhoon 2, DataHub Eval & DevOps)*  
   *ขอบเขตหลัก:* คุม Gate P0/R1/R2/R3 และ Voice Readiness Gate, สถาปัตยกรรม Backend/AI, ตรวจ PR Backend/AI, FastAPI + รูบริก 5 มิติ (`FR08/11`), Typhoon 2 (`Colab GPU + ngrok` → `Cloud GPU`), ทดลองเทียบโมเดลใน DataHub & A/B/C (`TC-025`, `AI-C01`), CI/CD & Runbook (`OPS-C01`, `PERF-C01`)
2. **นายสมหมาย สุภาวงค์ (รหัสนักศึกษา: `674259024`)**  
   *Role:* **Deputy PM & UX/UI / Frontend Lead** *(Product, Design System, Responsive Web & WCAG 2.2 AA)*  
   *ขอบเขตหลัก:* รองหัวหน้าโครงการ, ตรวจ PR Frontend, วิจัย UX, Design System, พัฒนา Responsive Web (`FR15`) หน้าหลัก, R2/R3 UI (`FR13` Skill Radar, Bilingual UI, Billing/Portal UI, และ Voice UI เฉพาะเมื่อผ่าน Gate), WCAG 2.2 AA (`TC-022`, `UX-C01`), และนำ Stretch Bonus `FR15-M` เฉพาะเมื่อเสร็จครบและเหลือเวลา
3. **นายกิติกร เทศธรรม (รหัสนักศึกษา: `674259003`)**  
   *Role:* **Fullstack Developer** *(Auth, 5-Role RBAC, PDPA/DSR, Audit, History, QBank & R3 Portal)*  
   *ขอบเขตหลัก:* R1 (8 FRs: `FR01/02/04/14/17/32/34/35`), R2 (`UC01`, `FR03`, `FR12`, Admin CMS/DSR UI backend และ `FR05.1/NFR18` เฉพาะเมื่อผ่าน Gate), R3 (`FR18/18.1/32.1`, `FR19/21/30`), Support Frontend ใต้ Deputy PM, และ Docker Backup
4. **นายจิรเมธ วงษ์กัณหา (รหัสนักศึกษา: `674259004`)**  
   *Role:* **Fullstack Developer** *(Interview Engine, Outbox/BullMQ, Quota Ledger & R3 Billing Sandbox)*  
   *ขอบเขตหลัก:* R1 (6 FRs: `FR05/07/33/36/37/38`), R2 (`FR06`, `FR07` ขั้นสูง, `FR36` Appeal Queue, `FR38` Cloud Budget และ `FR16` Voice/Mixed เฉพาะเมื่อผ่าน Gate), R3 (`FR20/22–29/31` ใน **Payment Gateway Sandbox Mode**), และ Support Frontend ใต้ Deputy PM
5. **นายณัฐพล กลิ่นจุ่น (รหัสนักศึกษา: `674259006`)**  
   *Role:* **BA, QA, Data Curator & Project Coordinator** *(FR/NFR/RBAC, RTM, P0 Survey, Dataset & QA)*  
   *ขอบเขตหลัก:* คุม `FR/NFR/RBAC` (43/24/33) และ `RTM` (100 แถว), ประสาน P0 และผู้เชี่ยวชาญ, เตรียมคลัง 50 คำถาม + Dataset ใน DataHub (`DATA-C01`), รัน Test Suite/Automation (`TC-001`–`025`, `R2-01`–`R3-04`), ประเมิน SUS, และดูแลเอกสาร

---

### คำแนะนำสำหรับผู้จัดทำสไลด์และผู้นำเสนอ (Guide for Slide Designers & Presenters)
1. **การแบ่งสัดส่วนเนื้อหา:** 24 สไลด์ แบ่ง 6 ส่วน + ภาคผนวก (Q&A 10 ข้อ + Pre-flight Checklist) โดยทุกสไลด์ระบุ **Layout Specs**, **Box 1–3**, **Mermaid Diagram ที่ตรวจสอบแล้ว**, และ **Speaker Script ภาษาไทยพร้อมพูดจริง**
2. **การคุมโทนสีและสัญลักษณ์ (`v1.4 CR-001` Standard Palette):**
   - *Primary Tech Blue (`#2563EB`):* หัวข้อและแกนหลัก `R1 Core Committed`
   - *Success Green (`#10B981`):* หลักฐานยืนยัน เกณฑ์ผ่าน และ R2/R3 `Planned Enhancement`
   - *Warning Amber (`#F59E0B`):* จุดเสี่ยง ข้อจำกัด และประเด็นที่ยังรอการอนุมัติ (`PENDING APPROVAL`)
   - *Conditional Purple (`#7B1FA2` + เส้นประ):* ขอบเขต **`R2 Conditional Voice (CR-001)`** (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18, UC05`) — ใช้สีม่วงและกรอบเส้นประทุกจุดเพื่อสื่อว่าเป็นส่วนเสริมแบบมีเงื่อนไข ไม่ปะปนกับ Core Committed
3. **การบริหารเวลาบนเวที:** นำเสนอ 15–20 นาที (เฉลี่ย 40–50 วินาที/สไลด์) + Q&A 10–15 นาที

---

# สารบัญโครงสร้าง 24 สไลด์

- **ส่วนที่ 1: ภาพรวมโครงการ บริบท และข้อมูลสำรวจ (Slides 1–5)**
  - สไลด์ที่ 1: หน้าปกโครงงานและทีมบริหาร Dual Leadership 5 คน
  - สไลด์ที่ 2: ที่มาและความสำคัญของปัญหา (SWE Internship Gap & LLM Limitations)
  - สไลด์ที่ 3: ปัญหาเฉพาะด้านของการเตรียมสัมภาษณ์สายวิศวกรซอฟต์แวร์ระดับพื้นฐาน
  - สไลด์ที่ 4: ผลสำรวจเบื้องต้น (`n=102`) และความจำเป็นของการศึกษาเฉพาะกลุ่มในระยะ P0
  - สไลด์ที่ 5: ทิศทางแพลตฟอร์ม (`OD-02` Responsive Web) และยุทธศาสตร์ `Text-First, Voice-Ready` (`CR-001`)
- **ส่วนที่ 2: วัตถุประสงค์ คำถามวิจัย ขอบเขต และสิทธิ์ผู้ใช้ (Slides 6–8)**
  - สไลด์ที่ 6: วัตถุประสงค์ 3 ข้อ (`1.2.1–1.2.3`) และความสัมพันธ์กับคำถามวิจัย (`RQ1–RQ3`)
  - สไลด์ที่ 7: กลุ่มเป้าหมาย กรอบสมรรถนะ `C01–C15` คลัง 50 คำถาม และข้อห้าม/นอกขอบเขต
  - สไลด์ที่ 8: บทบาทผู้ใช้ 5 กลุ่ม (`RBAC 33 รายการ`) และขอบเขตออฟไลน์ของ `InterviewX DataHub`
- **ส่วนที่ 3: กลไกการทำงาน การประเมินรูบริก และความเป็นส่วนตัว (Slides 9–13)**
  - สไลด์ที่ 9: กระบวนงานฝึกข้อความ R1 และ Asynchronous Outbox/BullMQ (`FR05, FR33`)
  - สไลด์ที่ 10: ความเสถียรของเซสชัน Draft Recovery, Idempotency Key, Retry และอุทธรณ์ (`FR07, FR36`)
  - สไลด์ที่ 11: เครื่องมือประเมินตามรูบริก 5 มิติที่อธิบายผลได้ (`0–100`, `N/A`, `0 vs null`, STAR)
  - สไลด์ที่ 12: ตัวอย่างหน้าจอผลประเมิน การอ้างหลักฐาน และสถานะ `needs_review`/`failed`
  - สไลด์ที่ 13: ความเป็นส่วนตัว PDPA, การแยกความยินยอม, DSR, Audit Log และเงื่อนไข `AOD-07`
- **ส่วนที่ 4: สถาปัตยกรรม เทคโนโลยี โควตา และคุณภาพระบบ (Slides 14–16)**
  - สไลด์ที่ 14: สถาปัตยกรรม C4 Container (`Core vs FastAPI vs Typhoon 2 vs Offline DataHub`)
  - สไลด์ที่ 15: สแต็กเทคโนโลยี Inference Adapter (`Colab+ngrok → Cloud`) และ Ledger `FR38`
  - สไลด์ที่ 16: ข้อกำหนดด้านคุณภาพและความปลอดภัย (`24 NFRs` ตาม ISO/IEC 25010)
- **ส่วนที่ 5: การควบคุมขอบเขต `CR-001`, ด่านความพร้อม และแผน 12 เดือน (Slides 17–19)**
  - สไลด์ที่ 17: การจำแนกขอบเขต `CR-001` (`38` Planned + `4` Conditional Voice = `42` Max + `FR15-M`)
  - สไลด์ที่ 18: ด่านตรวจรับ `Gate P0 → R1 → R2 → R3` และ `Voice Readiness Gate (VG-01..VG-08)`
  - สไลด์ที่ 19: แผนการดำเนินงาน 12 เดือน และบันไดปรับลดความเสี่ยง 4 ขั้น (`Contingency Ladder`)
- **ส่วนที่ 6: ทีม ระเบียบวิธีวิจัย การทดสอบ และผลลัพธ์ (Slides 20–24)**
  - สไลด์ที่ 20: โครงสร้างทีม Dual Leadership เมทริกซ์โมดูล และกติกา Dual PR Review
  - สไลด์ที่ 21: ระเบียบวิธีวิจัย AI (`DataHub` Model Selection, Paired `A/B/C`, Blind Rating 2+1, SUS)
  - สไลด์ที่ 22: กลยุทธ์การทดสอบ `RTM` (`TC-001`–`025`, `R2-01` `NOT ACTIVATED` vs `TC-004` Deny)
  - สไลด์ที่ 23: ผลลัพธ์ที่คาดว่าจะได้รับ ประโยชน์ และเอกสารอ้างอิงวิชาการ
  - สไลด์ที่ 24: สรุปจุดยืน `v1.4 + CR-001` และประเด็นที่ขอรับความเห็นชอบจากอาจารย์/กรรมการ
- **ภาคผนวก:** คู่มือตอบคำถามคณะกรรมการเชิงลึก 10 ข้อ + Pre-flight Checklist

---

# รายละเอียดเนื้อหา แผนผังเลย์เอาต์ ไดอะแกรม และบทพูดรายสไลด์ (Slides 1–24)

---

## สไลด์ที่ 1 — หน้าปกโครงงานและทีมบริหาร Dual Leadership 5 คน
*ประเภทสไลด์: Title / Cover Slide · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* แบ่งซ้าย-ขวา (55/45) · ฝั่งซ้าย: ชื่อโครงการ TH/EN + Badge `v1.4 Text-First, Voice-Ready` · ฝั่งขวา: ข้อมูลรายวิชา + การ์ดสมาชิก 5 คนแบบ Dual Leadership

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> **InterviewX:** แพลตฟอร์มฝึกสัมภาษณ์แบบข้อความสำหรับผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ระดับพื้นฐาน ด้วยปัญญาประดิษฐ์และการประเมินตามรูบริกที่อธิบายผลได้

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (Project Identity):**
  - **TH:** การออกแบบและพัฒนาแพลตฟอร์มฝึกสัมภาษณ์แบบข้อความสำหรับผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ระดับพื้นฐาน ด้วยปัญญาประดิษฐ์และการประเมินคำตอบตามเกณฑ์ที่อธิบายผลได้ (InterviewX)
  - **EN:** Design and Development of an AI-Powered Text Interview Practice Platform with Explainable Rubric-Based Evaluation for Fundamental-Level Software Engineer Internship Candidates
  - **Strategy Tag:** `Text-First, Voice-Ready` (`v1.4 Baseline + CR-001 Candidate`)
- **กล่องที่ 2 (ข้อมูลวิชาการ):**
  - โครงการวิจัยด้านวิศวกรรมซอฟต์แวร์ 1 (`7153103`) · ภาคเรียนที่ 2/2569
  - สาขาวิชาวิศวกรรมซอฟต์แวร์ คณะวิทยาศาสตร์และเทคโนโลยี มรภ.นครปฐม
- **กล่องที่ 3 (คณะผู้จัดทำ Dual Leadership 5 คน):**
  1. นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`674259009`) — **PM & Tech Lead** *(Architecture, AI/Typhoon 2, DataHub, DevOps)*
  2. นายสมหมาย สุภาวงค์ (`674259024`) — **Deputy PM & UX/UI / Frontend Lead** *(Product, Design System, Web/WCAG)*
  3. นายกิติกร เทศธรรม (`674259003`) — **Fullstack Developer** *(Auth, RBAC, PDPA, History, Content & R3 Portal)*
  4. นายจิรเมธ วงษ์กัณหา (`674259004`) — **Fullstack Developer** *(Session, Outbox/BullMQ, Quota & R3 Billing Sandbox)*
  5. นายณัฐพล กลิ่นจุ่น (`674259006`) — **BA, QA, Data Curator & Coordinator** *(Requirements, RTM, P0, Dataset & QA)*

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  subgraph CoreID["InterviewX v1.4 (Text-First, Voice-Ready)"]
    T1["กลุ่มเป้าหมาย: SE Internship (Fundamental)"]
    T2["AI: Typhoon 2 + 5-Dimension Explainable Rubric"]
    T1 --- T2
  end
  subgraph Team["Dual Leadership (5 Members)"]
    L1["PM & Tech Lead (นรงศ์ศักดิ์)"]
    L2["Deputy PM & Frontend Lead (สมหมาย)"]
    D1["Fullstack x2 (กิติกร / จิรเมธ)"]
    Q1["BA / QA / Data (ณัฐพล)"]
  end
  CoreID --- Team
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "กราบเรียนอาจารย์ที่ปรึกษาและคณะกรรมการทุกท่าน พวกเรากลุ่มโครงงาน **InterviewX** ขอนำเสนอข้อเสนอโครงงานด้านวิศวกรรมซอฟต์แวร์เรื่อง *แพลตฟอร์มฝึกสัมภาษณ์แบบข้อความสำหรับผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ระดับพื้นฐาน ด้วยปัญญาประดิษฐ์และการประเมินคำตอบตามเกณฑ์ที่อธิบายผลได้* โครงงานนี้มุ่งแก้ปัญหาการขาดคำแนะนำที่ตรวจสอบย้อนกลับได้ในการเตรียมสัมภาษณ์ฝึกงานสายซอฟต์แวร์ ภายใต้แนวทาง **Text-First, Voice-Ready** ที่คุ้มครองทั้งคุณภาพซอฟต์แวร์และความเที่ยงตรงของงานวิจัยครับ"

---

## สไลด์ที่ 2 — ที่มาและความสำคัญของปัญหา (Background & LLM Limitations)
*ประเภทสไลด์: Context & Literature Gap · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* แบ่ง 2 คอลัมน์ (50/50) + กล่อง "ช่องว่างที่ตรวจสอบ" ด้านล่าง

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> นักศึกษาสายซอฟต์แวร์ขาดเครื่องมือฝึกอธิบายเหตุผลที่ตรวจย้อนกลับได้ ขณะที่การใช้ LLM ทั่วไปประเมินคำตอบยังเสี่ยงคะแนนคลาดเคลื่อนและสร้างข้อความอ้างอิงหลอก

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (บริบทการสัมภาษณ์ฝึกงานวิศวกรซอฟต์แวร์):**
  - การสัมภาษณ์ฝึกงานไม่ได้ถามเพียงนิยามคำสั่ง แต่ให้ผู้สมัครอธิบาย **การดีบักข้อผิดพลาด**, **Trade-offs ของโครงสร้างข้อมูล/REST API**, **การทดสอบซอฟต์แวร์**, **Git/SDLC** และ **บทบาทจริงในโครงงาน**
  - สื่อเตรียมสัมภาษณ์ทั่วไป (บทความ/วิดีโอ) เป็นการสื่อสารทางเดียว ผู้ฝึกไม่สามารถตรวจได้ว่าคำตอบของตน *ตรงประเด็น ครบถ้วน หรือถูกต้องทางวิศวกรรมเพียงใด*
- **กล่องที่ 2 (ข้อจำกัดทางวิชาการของ LLM ทั่วไป):**
  - **LLM-as-a-Judge Bias & Inconsistency** (`Zheng et al., 2023`): การใช้ Prompt ทั่วไปมักเกิดความไม่สม่ำเสมอของคะแนน, อคติ และข้อความอ้างอิงที่ไม่มีจริงในคำตอบ
  - **Thai + Technical Code-Switching:** ผู้ฝึกชาวไทยตอบด้วยภาษาไทยผสมศัพท์เทคนิคอังกฤษ จึงเลือกใช้ตระกูลโมเดลภาษาไทยแบบเปิด **Typhoon 2** (`Pipatanakul et al., 2024`)
- **กล่องที่ 3 (ช่องว่าง 2 ประการที่โครงงานตรวจสอบ):**
  1. ความสอดคล้องของคลังคำถามและรูบริกกับความต้องการฝึกงานจริง (ตรวจในระยะ P0)
  2. ความน่าเชื่อถือของคะแนนและการอ้างหลักฐานของ AI เทียบกับผู้เชี่ยวชาญอิสระ

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  G1["สื่อเตรียมตัวแบบเดิม<br/>(ไม่ตรวจคำตอบเฉพาะบุคคล)"] --> Gap["ช่องว่างการฝึก<br/>(ขาด Feedback อ้างหลักฐาน)"]
  G2["Prompt LLM ทั่วไป<br/>(คะแนนแกว่ง / Quote หลอก)"] --> Gap
  Gap --> Sol["InterviewX<br/>Typhoon 2 + 5-Dim Rubric<br/>+ Ref Knowledge + Verifier"]
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "ในการสัมภาษณ์ฝึกงานตำแหน่งวิศวกรซอฟต์แวร์ ผู้สมัครต้องอธิบายทั้งเหตุผลการแก้ปัญหาและบทบาทจริงในโครงงาน แต่สื่อทั่วไปไม่สามารถตรวจคำตอบรายบุคคลได้ ส่วนการโยนคำตอบให้ LLM ทั่วไปตรวจโดยตรงก็มีงานวิจัยของ Zheng และคณะชี้ให้เห็นว่าคะแนนแกว่งและอาจเกิด Hallucination โครงงานนี้จึงเสนอการใช้โมเดลภาษาไทย **Typhoon 2** ร่วมกับ **รูบริก 5 มิติ ความรู้อ้างอิง และตัวตรวจหลักฐานจากคำตอบจริง** เพื่อปิดช่องว่างทั้งฝั่งผู้ฝึกและฝั่งความน่าเชื่อถือของ AI ครับ"

---

## สไลด์ที่ 3 — ปัญหาเฉพาะด้านของผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ระดับพื้นฐาน
*ประเภทสไลด์: Problem Illustration · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* ด้านบนแสดง 4 ปัญหาหลัก (4 Cards) · ด้านล่างแสดงตัวอย่างกรณีจริงจากบทที่ 1 (API ช้า / การเพิ่ม Index)

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> ผู้ฝึกอาจจำคำตอบได้แต่ยังขาดการลำดับเหตุผลทางวิศวกรรมและการเชื่อมโยงหลักฐาน ทำให้ไม่รู้ว่าคำตอบของตนขาดสาระสำคัญจุดใด

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (สมมติฐานปัญหาเฉพาะกลุ่มที่จะตรวจยืนยันใน P0):**
  1. **อธิบายข้ามขั้นตอน (Missing Diagnostic Reasoning):** สรุปวิธีแก้ทันทีโดยไม่อธิบายการตั้งสมมติฐานหรือตรวจคอขวด
  2. **เล่าประสบการณ์ไม่เป็นระบบ (Unstructured Behavioral Answer):** ขาดลำดับ Situation–Task–Action–Result (`STAR`) และไม่ระบุบทบาทของตนเองชัดเจน
  3. **ความเข้าใจคลาดเคลื่อนทางเทคนิค (Technical Misconceptions):** สับสนหลักการพื้นฐาน เช่น SQL JOIN, HTTP Status/REST, หรือ Edge Cases
  4. **ไม่กล้าประเมินตนเอง:** ไม่รู้ว่าคำตอบระดับนักศึกษาฝึกงานควรครอบคลุมประเด็นใดบ้าง
- **กล่องที่ 2 (ตัวอย่างประกอบจากบทที่ 1):**
  - *โจทย์:* "จะตรวจหาสาเหตุของ API ที่ตอบช้าอย่างไร?"
  - *คำตอบผู้ฝึก:* "เพิ่มดัชนี (Index) ในฐานข้อมูลทันที"
  - *สิ่งที่ InterviewX ต้องทำ:* อ้างประโยคที่ผู้ฝึกพิมพ์จริง → ชี้สิ่งที่ยังขาด (การวัดเวลาแต่ละขั้นของคำขอ / Query Plan) → แนะนำวิธีตรวจสอบก่อนแก้ไข

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  Q["คำถาม: แก้ API ช้าอย่างไร?"] --> Ans["คำตอบผู้ฝึก:<br/>'เพิ่ม Index ฐานข้อมูลทันที'"]
  Ans --> Check["Explainable Feedback"]
  Check --> E1["Quote หลักฐานจริงจากคำตอบ"]
  Check --> E2["Missing: ขาดการวัด Latency<br/>และตรวจ Query Plan ก่อนแก้"]
  Check --> E3["Next Step: ระบุขั้น Profile<br/>ก่อนตัดสินใจสร้าง Index"]
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "ยกตัวอย่างชัดเจนจากบทที่ 1 ครับ เมื่อถูกถามว่าจะหาสาเหตุ API ช้าอย่างไร ผู้ฝึกอาจตอบสั้นๆ ว่าให้เพิ่ม Index ฐานข้อมูลทันที ซึ่งยังไม่ผิดทั้งหมดแต่ขาดขั้นตอนการวินิจฉัยคอขวด ระบบของเราจะไม่ออกมาแค่ตัวเลขคะแนน แต่จะดึงประโยคจริงที่ผู้ฝึกพิมพ์มาอ้างอิง ชี้จุดที่ขาดอย่างการวัดเวลาแต่ละขั้น และแนะนำแนวทางปรับคำตอบทีละขั้นครับ"

---

## สไลด์ที่ 4 — ผลสำรวจเบื้องต้น (`n=102`) และความจำเป็นของระยะ P0
*ประเภทสไลด์: Empirical Baseline & Caveat · เวลาที่แนะนำ: 50 วินาที*  
*Layout Specs:* ซ้าย: ตารางสถิติ `n=102` (ตารางที่ 1.1) · ขวา: กรอบเตือนทางวิชาการ (`Survey Scope Caveat`) และแผนศึกษา P0

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> ผลสำรวจเบื้องต้น (`n=102`) ชี้ว่า 62.75% ไม่เคยได้รับคำแนะนำหลังสัมภาษณ์ แต่เป็นข้อมูลกลุ่มกว้าง จึงกำหนดระยะ P0 เพื่อเก็บข้อมูลเฉพาะกลุ่มฝึกงาน SWE

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (ตารางที่ 1.1 ผลสำรวจปัญหาและความต้องการเบื้องต้น `n = 102`):**
  - กลุ่มผู้ตอบ: นักเรียน/นักศึกษา **68 คน (66.67%)**, บัณฑิตจบใหม่ **19 คน (18.63%)**, สนใจสัมภาษณ์งาน **66 คน (64.71%)**
  - ความกังวล/ตื่นเต้นเป็นปัญหา: **70 คน (68.63%)**
  - ความไม่มั่นใจในการตอบ: **65 คน (63.73%)**
  - **ไม่เคยได้รับข้อมูลป้อนกลับหลังสัมภาษณ์: 64 คน (62.75%)**
  - เตรียมตัวน้อยกว่า 1 ชั่วโมง: **65 คน (63.73%)**
  - ต้องการจำลองคำถาม: **94 คน (92.16%)** · ให้คะแนน/Feedback: **58 คน (56.86%)** · วิเคราะห์อัตโนมัติ: **55 คน (53.92%)**
- **กล่องที่ 2 (ความซื่อสัตย์ทางวิชาการและแผน P0):**
  - *หมายเหตุ:* ข้อ 2, 4, 11 เลือกได้หลายตัวเลือก (รวมเกิน 100% ได้) และแบบสอบถามเดิมไม่มีตัวแปรคัดเฉพาะผู้สมัครฝึกงาน SWE
  - *ระยะ P0 (`พ.ย. 69 – ม.ค. 70`):* สำรวจนักศึกษาที่เตรียมสมัครฝึกงาน SWE และสัมภาษณ์ผู้มีประสบการณ์สัมภาษณ์จริง **ภายใต้การอนุญาตของสถาบัน (`AOD-07`)** ก่อนตรึงคลังคำถามและรูบริก

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  S["ผลสำรวจเบื้องต้น (n=102)<br/>ข้อมูลบริบททั่วไป<br/>62.75% ขาด Feedback"] --> P0["ระยะ P0 (Targeted Study)<br/>สำรวจผู้สมัคร SWE + ผู้สัมภาษณ์<br/>(ต้องผ่าน IRB / AOD-07)"]
  P0 --> Asset["ปรับกรอบ C01–C15<br/>+ คลัง 50 คำถาม + รูบริก"]
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "จากข้อมูลสำรวจเบื้องต้น 102 คน พบว่า 62.75% ไม่เคยได้รับ Feedback หลังสัมภาษณ์ และ 92.16% ต้องการระบบจำลองคำถาม อย่างไรก็ตาม เรายอมรับอย่างตรงไปตรงมาว่าแบบสอบถามเดิมเป็นกลุ่มกว้าง ยังไม่คัดเฉพาะผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ จึงกำหนดระยะ **P0** เพื่อลงพื้นที่สำรวจเฉพาะนักศึกษาฝึกงาน SWE และสัมภาษณ์ผู้สัมภาษณ์จริงภายใต้การอนุญาตของสถาบันก่อนตรึงคลังคำถาม 50 ข้อครับ"

---

## สไลด์ที่ 5 — การเลือกแพลตฟอร์ม (`OD-02`) และยุทธศาสตร์ `Text-First, Voice-Ready` (`CR-001`)
*ประเภทสไลด์: Strategic Direction & Scope Control · เวลาที่แนะนำ: 50 วินาที*  
*Layout Specs:* แบ่ง 2 เสาหลัก: เสาซ้าย `OD-02 Responsive Web Only` vs เสาขวา `CR-001 Text-First, Voice-Ready`

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> โฟกัส `Responsive Web` ในแผนหลัก 1 ปี (`OD-02`) และบริหารระบบเสียงเป็น `R2 Conditional Enhancement` (`CR-001`) เพื่อปกป้องแกนหลักและงานวิจัย

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (มติแพลตฟอร์ม `OD-02` แทนที่ `D-M01`):**
  - แม้ผลสำรวจเดิมจะมีความต้องการ Web + Mobile (`84 คน = 82.35%`) แต่ทีมมีมติ `OD-02` (ลงนาม 27 ธ.ค. 2569) ให้ส่งมอบ **Responsive Web Only** (`≥360px` ครอบคลุมคอมพิวเตอร์ แท็บเล็ต และเบราว์เซอร์มือถือ) ครบทั้ง 3 ระยะใน 1 ปี
  - คงเฉพาะ **Native Mobile (`FR15-M`)** เป็น **Stretch Bonus** นอกข้อผูกพัน 1 ปี
- **กล่องที่ 2 (ยุทธศาสตร์ `Text-First, Voice-Ready` ตาม `CR-001`):**
  - **Text-First:** ระบบฝึกข้อความ (`FR05`) และงานวิจัยหลัก (`RQ1–RQ3`) เป็นแกนหลักที่สมบูรณ์โดยไม่พึ่งพา Speech-to-Text (STT)
  - **Voice-Ready:** สถาปัตยกรรม สัญญา API และสคีมา DB รองรับส่วนต่อขยายเสียงใน R2 (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`) แบบ **Conditional Enhancement** — เปิดทำและใช้งานเฉพาะเมื่อผ่าน **`Voice Readiness Gate`**

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart TB
  Plat["Platform: Responsive Web Only (R1–R3 = 42 FRs)"] --> Core["Text-First Core & Research<br/>(17 R1 + 5 R2 Planned + 16 R3 Planned = 38 FRs)"]
  Plat -.->|"ผ่าน Voice Readiness Gate"| Voice["R2 Conditional Voice<br/>(FR05-V/05.1/10/16 = 4 FRs)"]
  Plat -.->|"เสร็จครบ R1–R3 + วิจัย & เหลือเวลา"| Mob["Stretch Bonus: FR15-M (OD-02)"]
  style Voice stroke:#7b1fa2,stroke-dasharray: 6 4,fill:#faf4fc
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "ด้านทิศทางผลิตภัณฑ์ เรามี 2 กลไกสำคัญที่ช่วยให้โครงงานสำเร็จจริงใน 1 ปีครับ ข้อแรกคือมติ **OD-02** ที่มุ่งส่งมอบ **Responsive Web** ครอบคลุมมือถือผ่านเบราว์เซอร์ โดยแยก Native Mobile เป็น Stretch Bonus และข้อสองคือคำขอ **CR-001: Text-First, Voice-Ready** ที่ยึดคำตอบข้อความเป็นแกนหลักของระบบและงานวิจัย ส่วนระบบเสียงใน R2 ถูกจัดเป็น **Conditional Enhancement** ที่จะเปิดทำเมื่อผ่าน Gate ความพร้อมเท่านั้นครับ"

---

## สไลด์ที่ 6 — วัตถุประสงค์ 3 ข้อ (`1.2.1–1.2.3`) และคำถามวิจัย (`RQ1–RQ3`)
*ประเภทสไลด์: Objectives & Research Alignment · เวลาที่แนะนำ: 50 วินาที*  
*Layout Specs:* ตารางเชื่อมโยง 3 แถว (Objectives ↔ Research Questions ↔ Empirical Evidence)

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> วัตถุประสงค์ทั้ง 3 ข้อจับคู่ตรงกับคำถามวิจัย `RQ1–RQ3` และตัวชี้วัดเชิงประจักษ์โดยไม่ปะปนกับส่วนเสริมเสียงหรือพาณิชย์

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (ตารางที่ 1.2 ความสัมพันธ์วัตถุประสงค์ – คำถามวิจัย – ตัวชี้วัด):**
  1. **วัตถุประสงค์ 1.2.1 / `RQ1`:** ออกแบบและพัฒนาแพลตฟอร์มฝึกสัมภาษณ์แบบข้อความบน Responsive Web สำหรับผู้สมัครฝึกงาน SWE ระดับพื้นฐาน → วัดด้วย **ผลศึกษา P0, RTM, Task Completion และแบบประเมิน SUS (`Brooke, 1996`)**
  2. **วัตถุประสงค์ 1.2.2 / `RQ2`:** เปรียบเทียบขนาดโมเดล **Typhoon 2 (8B vs รุ่นที่เบากว่า)** ในขั้นปรับเทียบ DataHub และเทียบคะแนนแนวทาง **A / B / C** บนคำตอบชุดเดียวกันที่กันไว้ทดสอบ กับคะแนนอ้างอิงผู้เชี่ยวชาญอิสระ → วัดด้วย **MAE แบบจับคู่, ICC ความสอดคล้องสัมบูรณ์ (`Koo & Li, 2016`), สหสัมพันธ์รอง, Coverage, Failure Rate และ Latency**
  3. **วัตถุประสงค์ 1.2.3 / `RQ3`:** พัฒนากระบวนประเมินตามรูบริกที่อธิบายผลได้ → วัดด้วย **ความใช้ได้และความเกี่ยวข้องของหลักฐานที่อ้าง, ความถูกต้องทางเทคนิคของคำแนะนำ, และลักษณะข้อผิดพลาดตามภาษา/ประเภท**
- **กล่องที่ 2 (ขอบเขตการคุ้มครองงานวิจัย `CR-001`):**
  - การเลื่อน Voice (`NO-GO`) **ไม่กระทบความสำเร็จของวัตถุประสงค์ 1.2.1–1.2.3 และ RQ1–RQ3** (คงเดิม 100% บนข้อความ)

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  O1["1.2.1 แพลตฟอร์มฝึกข้อความ"] --> RQ1["RQ1: P0 + RTM + Task + SUS"]
  O2["1.2.2 เทียบ Typhoon 2 & A/B/C"] --> RQ2["RQ2: MAE + ICC + Coverage + Latency"]
  O3["1.2.3 อธิบายผล & หลักฐาน"] --> RQ3["RQ3: Evidence Validity + Tech Accuracy"]
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "วัตถุประสงค์ทั้ง 3 ข้อของเราออกแบบให้ตอบคำถามวิจัย RQ1 ถึง RQ3 แบบหนึ่งต่อหนึ่งครับ RQ1 ตรวจความพร้อมของระบบข้อความด้วย RTM และ SUS; RQ2 เทียบขนาด Typhoon 2 ใน DataHub แล้วเทียบแนวทาง A/B/C กับผู้เชี่ยวชาญด้วย MAE และ ICC; และ RQ3 ตรวจว่าหลักฐานที่ AI อ้างมีอยู่จริงและคำแนะนำถูกต้องทางเทคนิคเพียงใด ทั้งหมดนี้ตั้งอยู่บน Text-First Research Boundary จึงปลอดภัยจากการเปลี่ยนแปลงของฟีเจอร์เสียงครับ"

---

## สไลด์ที่ 7 — กลุ่มเป้าหมาย สมรรถนะ `C01–C15` คลัง 50 คำถาม และข้อห้าม/นอกขอบเขต
*ประเภทสไลด์: Domain Scope & Competency Framework · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* ซ้าย: ตารางสมรรถนะ `C01–C15` + สัดส่วน 50 ข้อ · ขวา: ข้อห้ามเด็ดขาดและ Out-of-Scope

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> จำกัดขอบเขตที่ระดับฝึกงานวิศวกรซอฟต์แวร์พื้นฐาน 15 สมรรถนะ 50 คำถาม เพื่อความแม่นยำทางเทคนิคและการตรวจรับโดยผู้เชี่ยวชาญ

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (กรอบสมรรถนะ `C01–C15` — ตารางที่ 1.5):**
  - `C01–C02`: Programming / OOP *(ตัวแปร ฟังก์ชัน เงื่อนไข ลูป แนวคิดเชิงวัตถุ)*
  - `C03–C04`: Data Structures / Algorithms & Problem Solving *(โครงสร้างข้อมูลพื้นฐาน Trade-offs Edge cases)*
  - `C05–C06, C08–C09`: Database / Web API *(SQL JOIN/Filter, HTTP, REST API)*
  - `C07, C10–C12`: Software Engineering *(SDLC, Git, Testing, Debugging)*
  - `C13–C15`: Teamwork / Project & Technical Communication *(ใช้ประสบการณ์โครงงานเรียน/ส่วนตัว/อาสาได้)*
- **กล่องที่ 2 (แผนคลังคำถาม 50 ข้อ — ตารางที่ 1.6):**
  - General **10 ข้อ** · Behavioral **15 ข้อ** · Situational **10 ข้อ** · Fundamental Technical **15 ข้อ** *(เป็นแผนวางแผนที่ต้องผ่านผู้เชี่ยวชาญทบทวนก่อนเผยแพร่)*
- **กล่องที่ 3 (นอกขอบเขตและข้อห้าม — Out of Scope):**
  - ไม่ทำ Universal Job / ระบบกระจายระดับอาวุโส / สอบเข้าเรียน ทุน วีซ่า / ประเมินเกรด
  - **ห้ามคัดเลือกบุคลากรอัตโนมัติ** และ **ห้ามอนุมานบุคลิกภาพ ความมั่นใจ อารมณ์ หรือภาษากาย** (`OD-03`)
  - **ไม่รับชำระเงินจริงเชิงพาณิชย์** (R3 ใช้ Sandbox เท่านั้น)

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart TB
  C["C01–C15 Fundamental SWE Competencies"] --> Q1["General (10)"]
  C --> Q2["Behavioral + STAR (15)"]
  C --> Q3["Situational (10)"]
  C --> Q4["Fundamental Tech (15)"]
  Q1 & Q2 & Q3 & Q4 --> Rev{"ผู้เชี่ยวชาญทบทวน & ตรึงรุ่น<br/>(FR04 / FR34)"}
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "เราจำกัดขอบเขตให้ชัดว่าเป็นระดับฝึกงานวิศวกรซอฟต์แวร์พื้นฐาน ครอบคลุม 15 สมรรถนะตั้งแต่ Programming, OOP, Data Structures, SQL, REST API, Git/Testing ไปจนถึงการทำงานเป็นทีม โดยวางแผนเตรียมคลัง 50 คำถามใน 4 ประเภทให้ผู้เชี่ยวชาญทบทวนก่อนเผยแพร่ และระบบมีกฎเหล็กคือใช้เพื่อฝึกเรียนรู้เท่านั้น ห้ามอนุมานบุคลิกภาพหรือตัดสินรับเข้าทำงานครับ"

---

## สไลด์ที่ 8 — บทบาทผู้ใช้ 5 กลุ่ม (`RBAC 33 รายการ`) และขอบเขต `DataHub`
*ประเภทสไลด์: Actors & Authorization Matrix · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* ตาราง 5 Roles × 3 Releases + กล่องแยก `InterviewX DataHub (Offline Workbench)`

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> ควบคุมสิทธิ์ 5 บทบาทด้วยหลัก `Deny-by-Default` ฝั่งเซิร์ฟเวอร์ และแยก `DataHub` ออกเป็นเครื่องมือออฟไลน์ 100%

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (5 บทบาทในระบบ — ตารางที่ 1.3 & SRS หัวข้อ 3.2):**
  1. **`Guest`:** R1 เข้าหน้าสาธารณะ/สมัครเท่านั้น; R2 เปิด `UC01` ทดลองฝึกแบบ Rate-limited (หลังย้าย Cloud เพื่อกันสแปม Colab GPU)
  2. **`Registered User`:** R1 โพรไฟล์, ฝึกข้อความ, ผล, ประวัติ, ความยินยอม, DSR/อุทธรณ์; R2 จับเวลา, หลายระดับ, ตัวอย่างคำตอบ, Skill Radar *(+ Voice เฉพาะเมื่อผ่าน Gate)*; R3 แพ็กเกจ Sandbox & ยินยอมติดต่อ (`FR18`)
  3. **`System Admin`:** แยกสิทธิ์ย่อย (Content Publish/Rollback, DSR, Appeal, Cost Read vs Quota Manage) — เข้าถึงคำตอบดิบเฉพาะกรณีส่งต่อที่อนุญาตมีวันหมดสิทธิ์
  4. **`Finance Admin`:** ปฏิเสธสิทธิ์ใน R1–R2; เปิดใน **R3 Sandbox Only** (`FR19–31`)
  5. **`Researcher`:** ปฏิเสธสิทธิ์ใน R1–R2; เปิดใน **R3** เพื่อส่งออกข้อมูลลดระบุตัวบุคคลพร้อม Audit (`FR18.1/32.1`) *(การวิจัย P0/R1 มอบหมายแยกนอกระบบจริง)*
- **กล่องที่ 2 (`InterviewX DataHub` — `AOD-09`):**
  - ไม่ใช่บทบาทผู้ใช้จริง · ใช้เป็น **Offline Model Evaluation & Dataset Workbench** ภายในทีมเท่านั้น · ห้ามต่อ Prod DB และไม่เป็น Runtime Dependency

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  G["Guest (UC01 in R2)"] --> Core["NestJS Core<br/>(Server-Side RBAC & Ownership)"]
  U["Registered User (R1–R3)"] --> Core
  SA["System Admin (Scoped R1–R2)"] --> Core
  FA["Finance Admin (R3 Sandbox Only)"] --> Core
  RS["Researcher (R3 De-identified Portal)"] --> Core
  DH["InterviewX DataHub (Offline Lab)"] -.->|"No Runtime / No Prod DB"| Core
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "ด้านการควบคุมสิทธิ์ ระบบใช้ 5 บทบาทและบังคับตรวจที่ฝั่ง NestJS Core ทุกคำขอแบบ Deny-by-Default ครับ ใน R1 เราปิด Guest Trial, Finance Admin และ Researcher Portal เพื่อจำกัดพื้นผิวความเสี่ยงของ Colab GPU ส่วน **InterviewX DataHub** ถูกแยกเป็น Offline Evaluation Workbench ภายในทีมเท่านั้น ไม่มีสิทธิ์เข้าถึงฐานข้อมูลผู้ใช้จริงและไม่เป็น Runtime Dependency ของระบบหลักครับ"

---

## สไลด์ที่ 9 — กระบวนงานฝึกข้อความ R1 และ Asynchronous Outbox/BullMQ (`FR05, FR33`)
*ประเภทสไลด์: Core Workflow & Reliability · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* ด้านซ้าย: Sequence Diagram การส่งคำตอบข้อความ · ด้านขวา: 3 กลไกรับประกันความเสถียร

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> ใช้ `Transactional Outbox + Redis/BullMQ` แยกการบันทึกคำตอบออกจากการประเมิน AI เพื่อไม่ให้คำตอบหายและไม่ค้างหน้าเว็บ

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (ลำดับการทำงาน R1 Text Pipeline):**
  1. ผู้ใช้เลือกคำถามที่ผ่านการทบทวนและกันซ้ำพื้นฐานแล้ว (`FR04, FR07, FR37`)
  2. พิมพ์คำตอบข้อความพร้อม Autosave Draft (`FR05`) และกดส่งพร้อม `X-Idempotency-Key`
  3. **NestJS Core** ตรวจสิทธิ์ Ownership + ปฏิเสธคำตอบว่าง (`HTTP 400`) + บันทึก `Answer + Job + Outbox` ใน DB Transaction เดียว (`FR33`)
  4. **Relay → Redis/BullMQ → Worker** ตรวจโควตา `FR38` แล้วส่งข้อมูลลดตัวตนให้ **FastAPI → Typhoon 2** ประเมิน
  5. ตรวจ Pydantic + Evidence Spans แล้วบันทึกผลตามรุ่นเพื่อให้เจ้าของเปิดดู
- **กล่องที่ 2 (ความอิสระจาก Voice):**
  - Pipeline ข้อความทำงานได้สมบูรณ์ 100% **โดยไม่มี STT Service บนเส้นทางหลัก**

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
sequenceDiagram
  participant W as Responsive Web
  participant C as NestJS Core
  participant P as PostgreSQL (Outbox)
  participant Q as BullMQ / Worker
  participant A as FastAPI + Typhoon 2
  W->>C: ส่งคำตอบ + Idempotency Key
  C->>P: บันทึก Answer + Job + Outbox (1 Tx)
  C-->>W: Job ID (queued)
  P-->>Q: เผยแพร่เหตุการณ์จาก Outbox
  Q->>A: ตรวจโควตา FR38 แล้วส่งประเมิน
  A-->>Q: คะแนน 0-100 / หลักฐาน (Pydantic Checked)
  Q->>P: บันทึกผลตามรุ่น (completed/needs_review/failed)
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "เมื่อผู้ฝึกกดส่งคำตอบข้อความ ระบบจะไม่เรียก AI แบบ Synchronous ที่เสี่ยงค้างหน้าจอครับ NestJS Core จะตรวจ Ownership และบันทึกคำตอบ งานประเมิน และ Outbox Event ลง PostgreSQL ในธุรกรรมเดียวกันทันที จากนั้น BullMQ Worker จึงทยอยหยิบงานไปตรวจโควตาและเรียก FastAPI + Typhoon 2 ซึ่งเส้นทางนี้เป็นอิสระจากระบบเสียงทั้งหมด 100% ครับ"

---

## สไลด์ที่ 10 — ความเสถียรของเซสชัน Draft Recovery, Idempotency และอุทธรณ์ (`FR05, FR33, FR36`)
*ประเภทสไลด์: Resilience & Error Handling · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* ซ้าย: State Diagram วงจรงานประเมิน · ขวา: 4 มาตรการป้องกันความผิดพลาด

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> กันกดส่งซ้ำด้วย `Idempotency Key` กู้ร่างอัตโนมัติ และคืนค่า `null` พร้อมช่องทางอุทธรณ์เมื่อ GPU หรือผลประเมินขัดข้อง

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (ความทนทานฝั่งผู้ใช้และเครือข่าย):**
  - **Autosave Draft & Recovery (`TC-007`):** ปิดแท็บหรือเน็ตหลุด กู้ร่างข้อความกลับมาส่งต่อได้
  - **Idempotency Key (`TC-008`, `NFR12`):** กดส่งซ้ำด้วยคีย์เดิม+เนื้อหาเดิม คืนงานเดิมไม่ตัดโควตาซ้ำ; คีย์เดิม+เนื้อหาต่าง คืน `409 Conflict`
- **กล่องที่ 2 (การลองใหม่และเส้นทางอุทธรณ์ `FR36`):**
  - หาก `Colab/ngrok` ขาดหรือสคีมาผิด ใช้ Exponential Backoff Retry ภายใต้เพดาน (`TC-016`)
  - ผลล่าช้า (Late Callback) **ห้ามเขียนทับผลสุดท้าย**
  - หากล้มเหลวขั้นสุดท้าย คืน **`failed` + `score = null`** (ไม่ปั้นคะแนนหลอก) และเปิดอุทธรณ์สร้างผลรุ่นใหม่แบบเพิ่มอย่างเดียว (`Append-only Versioning`, `OD-05/06`)

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
stateDiagram-v2
  [*] --> queued
  queued --> evaluating
  evaluating --> completed : ผลและหลักฐานครบ (0-100)
  evaluating --> needs_review : หลักฐานไม่พอ/น้ำหนัก 0 (null)
  evaluating --> queued : ขัดข้องชั่วคราว (ยังลองใหม่ได้)
  evaluating --> failed : ครบเพดาน Retry (null + เปิดอุทธรณ์ FR36)
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "กรณีที่ผู้ใช้เน็ตหลุดหรือเผลอกดส่งซ้ำ ระบบมี Draft Autosave และ Idempotency Key ป้องกันการสร้างงานหรือตัดโควตาซ้ำครับ และหาก GPU หลุดหรือโมเดลคืน JSON ผิดรูป ระบบจะลองใหม่ในเพดานที่กำหนด ถ้ายังไม่ผ่านจะจบด้วยสถานะ failed และคะแนนเป็น null พร้อมเปิดช่องทางอุทธรณ์ให้ตรวจสอบโดยไม่สร้างคะแนนปลอมขึ้นมาแทนครับ"

---

## สไลด์ที่ 11 — เครื่องมือประเมินตามรูบริก 5 มิติที่อธิบายผลได้ (`FR08, FR11`)
*ประเภทสไลด์: AI Core Innovation (Rubric Contract) · เวลาที่แนะนำ: 55 วินาที*  
*Layout Specs:* บน: สูตรคำนวณ + 5 มิติ · ล่างซ้าย: กติกา `N/A` & `0 vs null` · ล่างขวา: Evidence Grounding & STAR

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> ประเมิน 5 มิติแบบปรับใช้ตามประเภทคำถาม (`N/A` ไม่ถ่วงตัวหาร) แยกคะแนน `0` ออกจาก `null` และบังคับอ้างอิง Quote จริง

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (5 มิติและสูตรมาตรฐาน `0–100` — ตารางที่ 1.7):**
  - มิติ: `Relevance`, `Structure`, `Logic`, `Completeness`, `Technical Correctness`
  - **สูตร:** $S = \frac{\sum_{i \in A} w_i s_i}{\sum_{i \in A} w_i}$ *(เฉพาะมิติที่ใช้ได้ $i \in A$ และน้ำหนัก $w_i > 0$)*
  - ตัวอย่างสังเคราะห์ (`AI-C01`): ใช้ 2 มิติ คะแนน 90 (w=2) และ 60 (w=1), อีก 3 มิติเป็น `N/A` → รวมได้ **80.00**
- **กล่องที่ 2 (ความเที่ยงตรงของคะแนนและการอ้างหลักฐาน):**
  - **`N/A`:** ต้องระบุเหตุผลและ **ไม่นับในตัวเศษหรือตัวส่วน**
  - **แยก `0` กับ `null`:** `0` = ตอบผิด/ขาดแนวคิดตามหลักยึด; `null` = `N/A`, `needs_review` (ขาดหลักฐาน/น้ำหนักรวม 0), หรือ `failed`
  - **Evidence Verifier (`FR11`):** ทุกจุดแข็ง/ข้อแก้ไขต้องตรวจพบ **Exact Substring Quote** ในคำตอบจริง และใช้โครงสร้าง **STAR** เฉพาะคำถาม Behavioral

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  In["คำตอบ + คำถาม + รูบริก + ความรู้อ้างอิง"] --> LLM["Typhoon 2 (JSON Output)"]
  LLM --> P["Pydantic Schema & Exact Quote Verifier"]
  P -->|"หลักฐานครบ & Σwᵢ > 0"| Ok["completed · S = 0–100"]
  P -->|"Quote หลอก / ขาดหลักฐาน"| NR["needs_review · score = null"]
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "หัวใจของงานวิจัยอยู่ที่สัญญาการประเมิน 5 มิติครับ คะแนนรวมคำนวณเฉพาะมิติที่เกี่ยวข้องกับคำถามนั้น มิติที่ไม่ใช้จะติด N/A และไม่นำมาหาร ที่สำคัญเราแยกคะแนนศูนย์จริงออกจากค่า null อย่างเด็ดขาด และ FastAPI จะตรวจทุกข้อความอ้างอิงเทียบกับคำตอบจริงเพื่อสกัดปัญหา AI แต่งประโยคอ้างอิงหลอกครับ"

---

## สไลด์ที่ 12 — ตัวอย่างหน้าจอผลประเมิน การอ้างหลักฐาน และสถานะ `needs_review`
*ประเภทสไลด์: UI / UX Prototype Concept · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* จำลอง Wireframe Card ผลประเมิน (ฝั่งซ้าย: คะแนน + Radar/Bars 5 มิติ; ฝั่งขวา: Highlight Quote ในคำตอบ + จุดแข็ง/จุดแก้ไข/Next Step) + แถบสถานะ Fallback

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> ผู้ฝึกเห็นทั้งคะแนนรายมิติ ข้อความไฮไลต์จากคำตอบตนเอง แนวคิดทางเทคนิคที่ขาด และคำแนะนำที่นำไปฝึกซ้ำได้ทันที

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (องค์ประกอบหน้าผลประเมิน R1 — `FR08, FR11, FR15`):**
  - แถบหัวเรื่อง: รุ่นคำถาม, รุ่นรูบริก, รุ่นโมเดล Typhoon 2, ป้ายสถานะ (`completed` / `needs_review` / `failed`)
  - คะแนนรวม `0–100` (หรือ `—` พร้อมเหตุผลเมื่อเป็น `null`) + ตาราง 5 มิติ (แสดงเหตุผลสำหรับมิติ `N/A`)
  - **Evidence Highlight:** แสดง Quote จากคำตอบจริงคู่กับจุดแข็ง, แนวคิดที่ขาด, ข้อแก้ไขทางเทคนิค และข้อแนะนำถัดไป *(R1 ตอบกลับภาษาไทยคงศัพท์เทคนิคอังกฤษ)*
- **กล่องที่ 2 (R2 Planned Extensions — ไม่ปนกับ R1):**
  - กราฟ **Skill Radar (`FR13`)** ข้ามหลายรอบ *(ไม่แปลง `null` เป็น 0)*, ตัวอย่างคำตอบอ้างอิงหลังส่ง (`FR12`), และ UI สองภาษา (`NFR07`)

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart TB
  UI["Evaluation Result Screen (Responsive ≥360px / WCAG 2.2 AA)"] --> Top["คะแนนรวม 0-100 หรือ null + สถานะ + รุ่นอ้างอิง"]
  UI --> Left["คะแนน 5 มิติ (แสดง N/A พร้อมเหตุผล)"]
  UI --> Right["Evidence Spans + จุดแข็ง + จุดขาด + STAR + Next Step"]
  Top -.->|"กรณี failed/needs_review"| Btn["ปุ่มยื่นอุทธรณ์ / ทบทวน (FR36)"]
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "ในหน้าจอผลประเมินของ Responsive Web (ที่รองรับตั้งแต่หน้าจอมือถือ 360px และมาตรฐาน WCAG 2.2 AA) ผู้ฝึกจะเห็นคะแนน 5 มิติพร้อมเหตุผลถ้ามิติใดเป็น N/A ด้านข้างจะไฮไลต์ประโยคจริงที่ผู้ฝึกพิมพ์ เทียบกับแนวคิดที่ขาดและขั้นตอนถัดไป และถ้าผลเกิดความขัดข้องหรือเป็น null ก็จะมีปุ่มยื่นอุทธรณ์ในหน้าเดียวกันครับ"

---

## สไลด์ที่ 13 — ความเป็นส่วนตัว PDPA การแยกความยินยอม และเงื่อนไข `AOD-07`
*ประเภทสไลด์: Privacy, Security & Research Ethics · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* ซ้าย: เมทริกซ์แยกความยินยอม 4 วัตถุประสงค์ · ขวา: วงจร DSR ลบข้ามคลังเก็บ & `AOD-07`

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> แยกความยินยอมบริการออกจากงานวิจัยเด็ดขาด ถอนตัวได้โดยไม่เสียสิทธิ์ฝึก และบังคับผ่าน `IRB (AOD-07)` ก่อนเก็บข้อมูลจริง

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (การแยกความยินยอมตามวัตถุประสงค์ — `FR17`, `FR18`, `FR05.1`):**
  1. **ฝึกสัมภาษณ์ปกติ (`FR17`):** ใช้บริการฝึกและประวัติได้ปกติ
  2. **งานวิจัย A/B/C:** **Opt-in แยก** (ค่าปริยาย `false`) — ถอนตัวแล้ว *ต้องยังฝึกสัมภาษณ์ปกติได้* (`TC-019`)
  3. **ติดต่อวิจัย (`FR18` — R3):** Opt-in แยกต่างหาก
  4. **เก็บไฟล์เสียง (`FR05.1` — R2 Conditional):** Opt-in แยก; หากไม่ยินยอม ลบทันทีหลังถอดความ/ครบ TTL
- **กล่องที่ 2 (การคุ้มครองข้อมูล & `AOD-07`):**
  - ล้าง PII ออกจาก Prompt/Log (`NFR09, NFR24`), ใช้ `FR35` DSR ส่งออกและลบข้าม DB/Cache/Storage/Backup (`TC-020`), บันทึกเหตุการณ์ใน `FR32` Append-only Audit Log
  - **Research Execution Gate (`AOD-07`):** ห้ามเก็บข้อมูลผู้เข้าร่วมจริงจนกว่าสถาบัน/IRB จะอนุมัติ

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  User["คำตอบผู้ฝึก"] -->|"Opt-in = false"| AppOnly["ใช้ฝึกและประวัติส่วนตัวเท่านั้น"]
  User -->|"Opt-in วิจัย = true + ผ่าน IRB (AOD-07)"| DeID["ตัด PII & แยก Lookup Key"]
  DeID --> Raters["ซอง Blind Rating ผู้เชี่ยวชาญ"]
  User -->|"ขอใช้สิทธิ์ FR35 DSR"| Purge["ลบข้าม DB / Object Store / Backup Re-apply"]
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "ด้าน PDPA และจริยธรรมการวิจัย เราแยกความยินยอมตามวัตถุประสงค์ชัดเจนครับ การสมัครฝึกสัมภาษณ์ไม่เท่ากับการยินยอมเข้างานวิจัย ผู้ใช้สามารถถอนความยินยอมวิจัยได้ตลอดเวลาโดยยังฝึกซ้อมได้ตามปกติ และที่สำคัญ โครงการกำหนดเป็นกฎเหล็กตาม AOD-07 ว่าจะไม่เก็บข้อมูลมนุษย์จริงจนกว่าจะได้รับอนุมัติจากสถาบันและ IRB ครับ"

---

## สไลด์ที่ 14 — สถาปัตยกรรม C4 Container (`Core vs FastAPI vs Typhoon 2 vs DataHub`)
*ประเภทสไลด์: System Architecture · เวลาที่แนะนำ: 50 วินาที*  
*Layout Specs:* แผนภาพสถาปัตยกรรมเต็มกลางสไลด์ + แถบ 3 หลักการแยกขอบเขต (Boundary Rules) ด้านล่าง

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> สถาปัตยกรรม Modular Monolith แยกสิทธิ์และความรับผิดชอบชัดเจน โดย Text Pipeline เป็นอิสระจาก Voice และ DataHub แยกทำงานแบบออฟไลน์

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (4 ขอบเขตความรับผิดชอบ):**
  1. **Presentation (`Next.js`):** Responsive Web (Desktop/Tablet/Mobile Browser) + Zod/TanStack Query
  2. **Core Ownership (`NestJS + PostgreSQL/Prisma + Redis/BullMQ`):** ถือสิทธิ์ Auth/RBAC, ตรรกะธุรกิจ, Outbox, Quota/Budget Ledger, Billing Sandbox (R3), Research Portal (R3)
  3. **Stateless AI Service (`FastAPI + Pydantic`):** ไม่เข้าถึง DB ผู้ใช้โดยตรง; เชื่อม **Typhoon 2** ผ่าน `InferenceAdapter`
  4. **Offline Workbench (`InterviewX DataHub`):** ทดลอง 8B vs รุ่นเบากว่า + เตรียม Dataset — **ไม่ต่อ Prod DB และไม่เป็น Runtime Dependency**
- **กล่องที่ 2 (Voice-Ready Conditional Overlay):**
  - โมดูลเสียง (`Audio Upload → MinIO Private Bucket → STT`) แยกเป็นส่วนต่อขยายในกรอบเส้นประ `R2 CONDITIONAL`

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  W["Responsive Web (Next.js)"] -->|REST| C["NestJS Core"]
  subgraph Core["Core Ownership Boundary"]
    C --> D[("PostgreSQL + Outbox")]
    D --> Q[("Redis / BullMQ")]
    Q --> J["NestJS Worker (FR38 Quota)"]
  end
  J -->|Internal HTTP| A["Stateless FastAPI / Pydantic"]
  A -->|"Inference Adapter (R1: Colab+ngrok -> R2: Cloud)"| L["Typhoon 2"]
  DH["DataHub (Offline Eval Lab)"] -.->|"Selected Model/Assets Only"| A
  subgraph CondVoice["R2 CONDITIONAL — SUBJECT TO APPROVAL (CR-001)"]
    J -.->|เมื่อผ่าน Gate| STT["STT + MinIO Private (NFR18)"]
  end
  style CondVoice stroke:#7b1fa2,stroke-dasharray: 6 4,fill:#faf4fc
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "ในภาพรวมสถาปัตยกรรม C4 นี้ NestJS Core เป็นเจ้าของฐานข้อมูลและสิทธิ์ทั้งหมด ส่วน FastAPI ทำหน้าที่เป็นบริการ AI แบบ Stateless ที่เรียก Typhoon 2 ผ่าน Inference Adapter ข้อดีของการออกแบบนี้คือ Pipeline ข้อความทำงานได้โดยไม่ต้องรอ STT และ DataHub ก็แยกไปเป็น Offline Lab สำหรับคัดเลือกโมเดลโดยไม่ยุ่งกับฐานข้อมูลจริงของระบบครับ"

---

## สไลด์ที่ 15 — สแต็กเทคโนโลยี Inference Adapter (`Colab→Cloud`) และ Ledger `FR38`
*ประเภทสไลด์: Tech Stack & Resource Governance · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* ซ้าย: ตาราง Tech Stack (ตารางที่ 1.9) · ขวา: กลไก `FR38` 2 ระยะ (`R1 Colab Quota → R2 Cloud Budget`)

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> ใช้สแต็กมาตรฐาน TypeScript/Python ที่พร้อมย้ายจาก `Colab GPU + ngrok` ใน R1 สู่ `Cloud GPU` ใน R2 ด้วย `InferenceAdapter` และ `FR38`

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (Technology Stack หลัก — ตารางที่ 1.9 & SRS หัวข้อ 7.1):**
  - **Frontend:** Next.js, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zod *(Bun package manager)*
  - **Backend Core:** NestJS, TypeScript, Prisma ORM, PostgreSQL, Redis, BullMQ, OpenAPI/Swagger
  - **AI & LLM:** Python, FastAPI, Pydantic v2, **Typhoon 2** (เทียบ 8B vs เบากว่า; R1: Ollama/GPU บน Google Colab + ngrok → R2: Cloud GPU)
  - **QA & DevOps:** Vitest, Playwright, Pytest, k6, Docker Compose, GitHub Actions
- **กล่องที่ 2 (การบริหารทรัพยากร `FR38` & `NFR06`):**
  - **R1 (Colab + ngrok):** เน้น **Daily/Session Quota Guard + Token/Latency/Attempt Ledger** (รวม Retry/Failure) และยืนยันเงื่อนไขผู้ให้บริการก่อนเชื่อมเว็บ
  - **R2 (Cloud):** เปิดใช้ **Monetary Budget Reservation & Reconciliation** (`Reserve → Commit/Release/Unknown`)

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  Est["ประเมิน Token & ตรวจโควตา"] --> Res{"R1: จอง Colab Quota<br/>R2: จอง Cloud Budget"}
  Res -->|ไม่พอ| Rej["ปฏิเสธก่อนเรียกโมเดล"]
  Res -->|พอ| Call["FastAPI InferenceAdapter<br/>(Colab+ngrok -> Cloud GPU)"]
  Call --> Rec["บันทึก Token / Latency / Attempt<br/>และกระทบยอด Ledger (FR38)"]
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "สแต็กเทคโนโลยีของเราใช้ Next.js คู่กับ NestJS และ FastAPI ครับ จุดสำคัญคือการใช้ Inference Adapter ห่อการเรียก Typhoon 2 เพื่อรันแบบ Self-hosted บน Colab GPU ผ่าน ngrok ในระยะ R1 เพื่อประหยัดค่าใช้จ่าย โดยมีกลไก FR38 คุมโควตารายวันและบันทึกรายละเอียดทุกความพยายาม จากนั้นจึงสลับขึ้น Cloud GPU พร้อมเปิดระบบกันงบประมาณเป็นตัวเงินในระยะ R2 ได้โดยไม่ต้องรื้อโค้ดหลักครับ"

---

## สไลด์ที่ 16 — ข้อกำหนดด้านคุณภาพและความปลอดภัย (`24 NFRs` ตาม ISO/IEC 25010)
*ประเภทสไลด์: Non-Functional Requirements Summary · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* แบ่ง 4 กลุ่มคุณภาพ (`Security/Privacy`, `AI Quality/Reliability`, `Performance/Recovery`, `Usability/Conditional`)

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> กำหนดข้อกำหนดคุณภาพ 24 ข้อพร้อมวิธีตรวจวัดจริง โดยแยกโหลดแอปจำลองออกจากความหน่วง GPU และระบุสถานะค่าเสนออย่างโปร่งใส

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (Security, Privacy & Transaction Integrity):**
  - `NFR01/19`: HTTP-only Cookie, CSRF, Server-side RBAC & Ownership (`IDOR` Deny)
  - `NFR20/24`: Prompt Injection Defense ฝั่งเซิร์ฟเวอร์ + Correlation ID ไร้ PII ดิบ
  - `NFR10–17` *(R3)*: Payment Sandbox HMAC/Replay (`NFR11`), Tax Label (`NFR16`), Researcher DP (`NFR17`)
- **กล่องที่ 2 (AI Quality, Performance & Recovery):**
  - `NFR02/21`: คุณภาพ/ความสม่ำเสมอ AI (MAE, ICC, Evidence Coverage — เกณฑ์ตัวเลขรออนุมัติ)
  - `NFR04/22`: แยก REST P95 (`≤2s` ค่าเสนอ) จาก AI P95 บน Colab+ngrok (`≤15s` ค่าเสนอ) และโหลด k6 (`100 เซสชัน/<1%` ค่าเสนอ)
  - `NFR05/23`: แผนกู้คืน `RPO ≤24h / RTO ≤8h` (`OPS-C01`)
- **กล่องที่ 3 (Usability & Conditional Voice):**
  - `NFR03/08`: SUS (`≥70` อ้างอิงรอผลจริง) + **WCAG 2.2 AA** · `NFR07`: ไทย/อังกฤษ/ผสม ใน R1 (UI 2 ภาษาใน R2)
  - **`NFR18` (`R2 Conditional`):** Private Audio Storage & ห้าม Researcher โหลดเสียงดิบ (บังคับใช้เมื่อเปิด Voice)

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart TB
  NFR["24 NFRs (ISO/IEC 25010)"] --> Sec["Security & PDPA (NFR01/09/19/20/24)"]
  NFR --> AI["AI Quality & Ledger (NFR02/06/21)"]
  NFR --> Perf["Perf & Recovery (NFR04/05/22/23)"]
  NFR --> UX["UX & Lang (NFR03/07/08)"]
  NFR -.->|"R2 Conditional (CR-001)"| N18["NFR18: Audio Storage Isolation"]
  NFR --> R3["R3 Sandbox & DP (NFR10-17)"]
  style N18 stroke:#7b1fa2,stroke-dasharray: 6 4,fill:#faf4fc
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "ด้านคุณภาพระบบเรามี NFR 24 ข้อครับ จุดที่เน้นความโปร่งใสคือใน NFR04 และ NFR22 เราแยกการวัดโหลดเว็บด้วย k6 ออกจากความหน่วงจริงของโมเดล Typhoon 2 บน Colab+ngrok เพื่อไม่ให้ตัวเลขบิดเบือน และระบุชัดเจนว่าตัวเลข 2 วินาที 15 วินาที หรือ SUS 70 เป็นค่าเป้าหมายที่เสนอไว้รอผลทดสอบจริง ส่วน NFR18 ด้านการจัดเก็บเสียงก็ผูกเงื่อนไขให้บังคับใช้เฉพาะเมื่อเปิด Voice ตาม CR-001 ครับ"

---

## สไลด์ที่ 17 — การควบคุมขอบเขต `CR-001` (`38` Planned + `4` Conditional Voice = `42` Max)
*ประเภทสไลด์: Controlled Scope Amendment & FR Reconciliation · เวลาที่แนะนำ: 50 วินาที*  
*Layout Specs:* บน: สูตร First-Delivery Counting Rule (`17 + 9 + 16 = 42`) · ล่างซ้าย: 4 กลุ่มขอบเขต `CR-001` · ล่างขวา: กฎ `FR16` Split Rule & `FR10` Retention

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> ปรับ Voice R2 (`4 FRs`) เป็น `Conditional Enhancement` ภายใต้ `CR-001` ทำให้ข้อผูกพันหลักชัดเจนที่ `38 Planned FRs` และขยายได้สูงสุด `42 FRs`

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (สรุปยอดข้อกำหนดจากการตรวจนับจริง `REVISED_FR_V1_4`):**
  - **Core Committed — R1 (`17 FRs`):** `FR01, FR02, FR04, FR05(Text), FR07(พื้นฐาน), FR08, FR11, FR14, FR15, FR17, FR32–FR38(R1)`
  - **Planned Enhancement — R2 (`5 FRs` ใหม่ + ขยาย R1):** `FR03, FR06, FR09, FR12, FR13` *(+ `FR07[ขั้นสูง], FR34–36 UI, FR38 Cloud, UC01, NFR07 UI`)*
  - **Planned Enhancement — R3 (`16 FRs`):** วิจัย (`FR18, FR18.1, FR32.1`) + พาณิชย์ **Payment Sandbox** (`FR19–FR31`)
  - **Conditional Enhancement — R2 Voice (`4 FRs`):** `FR05-V, FR05.1, FR10, FR16(Voice/Mixed)` + `NFR18`
  - **Stretch Bonus (`OD-02`):** `FR15-M` (`1 FR` Native Mobile → รวมทั้งสมุดงาน = `43 FRs`)
- **กล่องที่ 2 (กฎเฉพาะข้อกำหนดสำคัญ `CR-001`):**
  - **`FR16` Split-Condition Rule:** โหมด **Text** คงเป็น Core Committed (`FR05` + `Text Fallback`); เฉพาะ Voice/Mixed เป็น Conditional
  - **`FR10` Speech Metrics:** คงรายละเอียด `WPM`, Pauses, Filler Words ใน R2 Conditional Inventory เพื่อไม่กระทบงานออกแบบเดิม

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  Inv["Inventory 1 ปี: 42 FRs<br/>(43 FRs รวม FR15-M)"] --> Plan["Planned Delivery: 38 FRs<br/>(17 R1 + 5 R2 + 16 R3)"]
  Inv --> Cond["R2 Conditional Voice: 4 FRs<br/>(FR05-V, FR05.1, FR10, FR16-V/M)"]
  Plan & Cond --> Max["Max Delivery (Voice Activated): 42 FRs"]
  style Cond stroke:#7b1fa2,stroke-dasharray: 6 4,fill:#faf4fc
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "จากการตรวจนับตาม First-Delivery Counting Rule ในสมุดงาน Excel จริง เรามีข้อกำหนดในแผน 1 ปีรวม 42 FRs ครับ ภายใต้คำขอเปลี่ยนแปลง CR-001 เราแยกให้ชัดเจนว่า 38 FRs เป็น Planned Delivery ที่ทีมผูกพันส่งมอบแน่นอน ส่วน 4 FRs ด้านเสียงใน R2 เป็น Conditional Enhancement โดยที่โหมด Text ของ FR16 ยังคงเป็น Core Committed และ FR10 ด้าน Speech Metrics ยังคงรายละเอียดไว้ใน Inventory เดิมเพื่อไม่ให้งานทีมสะดุดครับ"

---

## สไลด์ที่ 18 — ด่านตรวจรับ `Gate P0 → R1 → R2 → R3` และ `Voice Readiness Gate`
*ประเภทสไลด์: Governance & Release Gate Architecture · เวลาที่แนะนำ: 50 วินาที*  
*Layout Specs:* แผนภาพ Gate Flow ด้านบน + ตารางเกณฑ์ `VG-01`–`VG-08` 2 ระดับด้านล่าง

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> ใช้ระบบ Gate ตรวจสอบก่อนขยายระยะ และกำหนด `Voice Readiness Gate` 2 ระดับ (`GO / NO-GO / PARTIAL GO`) เพื่อคุมความเสี่ยง

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (Release Gates หลัก 4 ด่าน):**
  - **`Gate P0`:** ผ่าน IRB (`AOD-07`), คลัง 50 คำถามผ่านผู้เชี่ยวชาญ, เลือกรุ่น Typhoon 2 ใน DataHub
  - **`Gate R1` (พ.ค. 70):** ผ่าน `TC-001`–`024`, IDOR/Outbox/Quota Colab เสถียร
  - **`Gate R2` (ก.ค. 70):** ผ่าน Cloud Adapter, Budget `FR38`, `R2-02`–`05`, Regression R1 100%, และ `TC-004` Deny Voice *(ถ้า Voice ยังไม่เปิด)*
  - **`Gate R3` (ก.ย. 70):** ผ่าน Sandbox Checkout/Webhook/Refund (`R3-01`–`04`), Researcher Audit (`FR32.1`) และผลวิจัย A/B/C & SUS
- **กล่องที่ 2 (Two-Tier `Voice Readiness Gate` — *Proposed Pending Sign-off*):**
  - **ระดับ 1 (Development Authorization):** `VG-01` R1 Acceptance ผ่าน · `VG-02` AI Eval ผ่านเกณฑ์ · `VG-03` มีหลักฐานตรวจผู้เชี่ยวชาญ · `VG-04` `S1 = 0` · `VG-05` STT PoC TH/EN/ศัพท์เทคนิคผ่าน · `VG-06` Security/ACL/TTL/`AOD-07` พร้อม · `VG-07` เวลา/งบ/คนพอ · `VG-08` อนุมัติทางการ
  - **ระดับ 2 (Release Acceptance):** `R2-01` ผ่าน, Audio TTL/ACL ผ่าน, 100% R1 Text Regression, Cloud Budget ผ่าน → ตัดสิน **`GO` / `NO-GO` / `PARTIAL GO`**

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  GR1{"Gate R1<br/>(พ.ค. 70)"} -->|ผ่าน| R2P["R2 Planned (Cloud/UX)"]
  GR1 -.-> VRG{"Voice Readiness Gate<br/>(VG-01..VG-08)"}
  VRG -.->|"GO / PARTIAL GO"| R2V["R2 Conditional Voice"]
  VRG -.->|"NO-GO"| DEF["Future Release<br/>(Text Fallback 100%)"]
  R2P --> GR2{"Gate R2 (ก.ค. 70)"}
  R2V -.->|เมื่อ Activated| GR2
  GR2 -->|ผ่าน| R3["R3 Sandbox & Research"]
  style VRG stroke:#7b1fa2,stroke-dasharray: 6 4,fill:#faf4fc
  style R2V stroke:#7b1fa2,stroke-dasharray: 6 4,fill:#faf4fc
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "ระบบการตรวจรับของเราแบ่งเป็นด่าน Gate P0 ถึง R3 ครับ และภายใต้ CR-001 เราเพิ่ม Voice Readiness Gate 2 ระดับคือ VG-01 ถึง VG-08 ก่อนเปิดพัฒนาใน R2 และ Release Gate ก่อนให้ผู้ใช้จริงใช้งาน ถ้าประเมินแล้วได้มติ NO-GO เราสามารถเลื่อนเสียงไป Future Release ได้ทันทีโดยไม่บล็อก Gate R2 ไม่บล็อก R3 และไม่กระทบงานวิจัยหลักครับ"

---

## สไลด์ที่ 19 — แผนการดำเนินงาน 12 เดือน และบันไดปรับลดความเสี่ยง (`AOD-08`)
*ประเภทสไลด์: Timeline & Risk Mitigation · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* ซ้าย: ไทม์ไลน์ 6 ช่วงเวลา (พ.ย. 69 – ต.ค. 70) · ขวา: บันไดปรับลดขอบเขต 4 ขั้น (`Contingency Ladder`)

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> แผน 12 เดือนดำเนินคู่ขนานระหว่างซอฟต์แวร์กับงานวิจัย พร้อมบันไดปรับลด 4 ขั้นที่คุ้มครอง R1 Core และ `RQ1–RQ3` เป็นแนวป้องกันสุดท้าย

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (12-Month Milestone Timeline — ตารางที่ 1.14):**
  - **พ.ย. 69 – ม.ค. 70 (`P0`):** สำรวจ P0, ยื่น IRB (`AOD-07`), ปิดฐาน 43 FRs / 24 NFRs / 33 RBAC
  - **ม.ค. – มี.ค. 70 (`Design & DataHub`):** UI/Design System, Core/FastAPI, เทียบ Typhoon 2 ใน DataHub, คลัง 50 ข้อ
  - **มี.ค. – พ.ค. 70 (`R1 Core`):** พัฒนาและทดสอบ 17 FRs + Colab/ngrok → **`Gate R1`**
  - **พ.ค. – ก.ค. 70 (`R2 Planned + Voice Gate`):** Cloud GPU, `FR03/06/07/09/12/13`, `UC01`, Bilingual/Admin UI *(+ Voice ถ้า Gate `GO`)* → **`Gate R2`**
  - **ก.ค. – ก.ย. 70 (`R3 + Experiments`):** Billing Sandbox (`FR19–31`), Researcher Portal (`FR18/18.1/32.1`), รัน **A/B/C & SUS** → **`Gate R3`**
  - **ก.ย. – ต.ค. 70 (`Closure`):** วิเคราะห์สถิติ MAE/ICC/Evidence, ปิดเล่ม/สอบจบ *(พิจารณา `FR15-M` เฉพาะถ้าเวลาเหลือ)*
- **กล่องที่ 2 (`AOD-08` 4-Step Contingency Ladder):**
  1. พัก `FR15-M` Stretch Bonus ทันที
  2. ให้ Voice Gate = `NO-GO` (เลื่อนไป Future, คง Text Fallback)
  3. ลดฟีเจอร์เสริม R2/R3 ที่ไม่กระทบคำถามวิจัย (เช่น Dashboard เสริม `FR31` / Bilingual UI)
  4. **Non-Negotiable Core:** ห้ามลด `R1 Core (17 FRs)`, PDPA/RBAC และ A/B/C + Blind Rating

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  M1["พ.ย.–ม.ค.<br/>P0 & IRB"] --> M2["ม.ค.–พ.ค.<br/>R1 Core (17 FRs)"]
  M2 --> M3["พ.ค.–ก.ค.<br/>R2 Planned & Voice Gate"]
  M3 --> M4["ก.ค.–ก.ย.<br/>R3 Sandbox + A/B/C + SUS"]
  M4 --> M5["ก.ย.–ต.ค.<br/>วิเคราะห์ผล & สอบจบ"]
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "ตลอด 12 เดือนตั้งแต่พฤศจิกายน 2569 ถึงตุลาคม 2570 เราวางแผนส่งมอบเป็นรอบๆ ครับ ช่วงพฤษภาคมจะปิด Gate R1 กรกฎาคมปิด Gate R2 และกันยายนปิด Gate R3 พร้อมผลทดลอง A/B/C และ SUS และถ้าเกิดข้อจำกัดด้านเวลาหรือกำลังคน เรามี Contingency Ladder 4 ขั้นที่พัก Stretch Bonus และ Conditional Voice ก่อนเสมอ เพื่อรักษางานวิจัยหลักไว้ครับ"

---

## สไลด์ที่ 20 — โครงสร้างทีม Dual Leadership และกติกา `Dual PR Review`
*ประเภทสไลด์: Team Organization & Engineering Governance · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* บน: ตารางเจ้าของโมดูล 5 คน · ล่าง: กติกา Dual PR Review 2 สาย + ความต่อเนื่อง Sprint 1–2

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> บริหารทีม 5 คนด้วยโครงสร้าง `Dual Leadership` แยกสายตรวจ PR ระหว่าง Backend/AI และ Frontend/UX พร้อม Backup Runbook

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (ความรับผิดชอบรายบุคคล — ตารางที่ 1.15–1.16):**
  - **นรงศ์ศักดิ์ (`674259009` — PM & Tech Lead):** Gate R1–R3 & Voice Gate, Architecture, FastAPI (`FR08/11`), Typhoon 2 (`Colab→Cloud`), Grammar (`FR09`), DataHub/A/B/C, DevOps *(Conditional: STT `FR05-V/10`)*
  - **สมหมาย (`674259024` — Deputy PM & UX/Frontend Lead):** Product/Demo, Design System, Responsive Web (`FR15`), Skill Radar (`FR13`), Bilingual/Billing/Portal UI, WCAG 2.2 AA *(Conditional: Voice UI; Stretch: `FR15-M`)*
  - **กิติกร (`674259003` — Fullstack):** Auth/RBAC/PDPA/DSR/Audit/History/QBank (`FR01/02/04/14/17/32/34/35`), R2 Admin CMS/`UC01/03/12`, R3 Portal/Packages (`FR18/18.1/19/21/30/32.1`), Backup Docker *(Conditional: `FR05.1/NFR18`)*
  - **จิรเมธ (`674259004` — Fullstack):** Session/Outbox/BullMQ/Quota (`FR05/07/33/36/37/38`), R2 Timed/`FR07`/Cloud Budget, R3 Billing Sandbox (`FR20/22–29/31`) *(Conditional: `FR16 Voice/Mixed`)*
  - **ณัฐพล (`674259006` — BA/QA/Data Curator):** `FR/NFR/RBAC` & `RTM`, P0 & ผู้เชี่ยวชาญ, 50 ข้อ + DataHub Dataset (`DATA-C01`), QA/Sandbox/SUS & เอกสาร
- **กล่องที่ 2 (Dual Code Review & Sprint Continuity):**
  - **สาย 1 (Backend/AI/Infra):** กิติกร ↔ จิรเมธ Peer Check → **นรงศ์ศักดิ์** ตรวจขั้นสุดท้าย
  - **สาย 2 (Frontend/UX/WCAG):** กิติกร/จิรเมธ Support UI → **สมหมาย** ตรวจขั้นสุดท้าย

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  FE["Frontend PRs (สมหมาย + Support)"] --> RFE["ตรวจโดย Deputy PM / Frontend Lead (สมหมาย)"]
  BE["Backend / AI PRs (นรงศ์ศักดิ์ / กิติกร / จิรเมธ)"] --> RBE["Peer Check + ตรวจโดย PM / Tech Lead (นรงศ์ศักดิ์)"]
  QA["RTM / Test Evidence (ณัฐพล)"] --> Gate{"Gate Review (PM + Deputy + BA/QA)"}
  RFE & RBE --> Gate
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "โครงสร้างทีมของเราเป็นแบบ Dual Leadership ครับ ผมในฐานะ PM & Tech Lead ดูแลฝั่งสถาปัตยกรรม Backend, AI และ DevOps ส่วนคุณสมหมายในฐานะ Deputy PM & Frontend Lead ดูแล Product, UX/UI และ WCAG คุณกิติกรกับคุณจิรเมธแบ่งความรับผิดชอบ Core Backend ชัดเจนและทำ Peer Review ร่วมกัน โดยมีคุณณัฐพลดูแลข้อกำหนด ชุดข้อมูล DataHub และ RTM เพื่อให้ทุก PR มีผู้ตรวจทานก่อน Merge ครับ"

---

## สไลด์ที่ 21 — ระเบียบวิธีวิจัย AI (`DataHub` Selection, Paired `A/B/C`, Blind Rating)
*ประเภทสไลด์: Research Methodology Deep Dive · เวลาที่แนะนำ: 50 วินาที*  
*Layout Specs:* แผนภาพ Data Split & Paired A/B/C ด้านบน + 3 เสาหลักคุมความเที่ยงตรงด้านล่าง

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> คัดเลือกขนาด `Typhoon 2` ใน `DataHub` แบบออฟไลน์ แล้วเปรียบเทียบ `A/B/C` แบบจับคู่บน `Held-out Set` เทียบคะแนน Blind Rating

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (การแยกชุดข้อมูล `Zero Data Leakage`):**
  - แยก `Dev / Calibration / Held-out` โดยล็อกทั้งระดับ **`participantId × questionFamilyId`** เพื่อกันผู้ตอบคนเดิมหรือโจทย์ตระกูลเดียวกันปะปนข้าม Split
  - คัดเลือกขนาด **Typhoon 2 (8B vs รุ่นเบากว่า)** เฉพาะบน Calibration Split ใน **DataHub** 4 ด่าน (VRAM/Runtime → JSON/Evidence → Calibration MAE/ICC → Latency Tie-Breaker)
- **กล่องที่ 2 (Paired `A/B/C` & Human Blind Rating):**
  - **A (Zero-shot Prompt)** vs **B (+ 5-Dim Rubric)** vs **C (+ Reference Knowledge + Anchors + Evidence Verifier)** บนคำตอบและโมเดล Typhoon 2 รุ่นเดียวกัน
  - **Blind Rating:** ผู้เชี่ยวชาญอิสระ ≥2 คน + ผู้ชี้ขาดคนที่ 3 วัด IRR ก่อนชี้ขาด (ICC & Weighted Kappa)
  - รายงาน Paired MAE (`C − B`), ICC, Coverage, Sensitivity Analysis (ไม่ตัดกรณีล้มเหลวทิ้งให้ดูแม่นยำเกินจริง) และ SUS แยกจากประโยชน์ที่รับรู้
- **กล่องที่ 3 (`Text-First Research Boundary` — `CR-001`):**
  - ห้ามนำผลตอบรับจาก STT/Voice มาปะปนกับชุดทดลองหลักแบบข้อความของ `RQ1–RQ3`

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  Split["Split Lock: participantId x questionFamilyId"] --> Cal["Calibration Split (DataHub)<br/>เทียบ Typhoon 2: 8B vs เบากว่า"]
  Cal --> Lock["ตรึงรุ่นโมเดล + พรอมต์ + รูบริก"]
  Split --> Hold["Held-out Evaluation Set"]
  Lock --> Run["รันจับคู่ A / B / C"]
  Hold --> Run
  Hold --> Hum["ผู้เชี่ยวชาญ 2+1 (Blind Rating)"]
  Run & Hum --> Stat["Paired MAE + ICC + Evidence Validity"]
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "ในด้านระเบียบวิธีวิจัย เราแยกข้อมูลเป็นชุดพัฒนา ชุดปรับเทียบ และชุด Held-out โดยล็อกไม่ให้ผู้สอบคนเดิมหรือคำถามตระกูลเดียวกันอยู่ข้ามชุดครับ ขั้นแรกรันเทียบขนาด Typhoon 2 ใน DataHub บนชุดปรับเทียบ เมื่อตรึงรุ่นได้แล้วจึงนำมารันเปรียบเทียบ A, B และ C แบบจับคู่บน Held-out Set เทียบกับผู้เชี่ยวชาญอิสระอย่างน้อย 2 คนแบบปกปิดตัวตน และวัดทั้ง MAE, ICC, รวมถึงอัตราล้มเหลวอย่างครบถ้วนครับ"

---

## สไลด์ที่ 22 — กลยุทธ์การทดสอบ `RTM` (`TC-001`–`025` & `CR-001` Status Taxonomy)
*ประเภทสไลด์: Testing & Traceability · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* ซ้าย: 5 สายการทดสอบ + 5 สภาพแวดล้อม (`E1–E5`) · ขวา: กติกาสถานะ `RTM` 100 แถว

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> ทดสอบครบ 25 กรณีมาตรฐาน + 8 กรณีขยาย + ชุด R2/R3 โดยแยก `Delivery Classification` จาก `Execution Status` และไม่รายงานผลเท็จ

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (5 สายการทดสอบ & 5 สภาพแวดล้อม `E1–E5`):**
  - `E1` CI Mock LLM (Unit/Contract/API/E2E) · `E2` Staging R1 (`Colab+ngrok`) · `E3` Staging R2 (`Cloud GPU` + `[Conditional STT/MinIO]`) · `E4` Staging R3 (`Payment Sandbox`) · `E5` `DataHub` Offline Workbench
  - กรณีสำคัญ: `TC-001`–`024`, `AI-C01`, `LANG-C01`, `PERF-C01`, `OPS-C01`, `PRIV-C01`, `UX-C01`, `DATA-C01`, `GOV-C01`, `TC-025` (A/B/C), `R2-01`–`05`, `R3-01`–`04`
- **กล่องที่ 2 (กติกา `CR-001` และความซื่อสัตย์ใน `RTM` 100 แถว):**
  - แยก Classification จากสถานะการรัน: **`NOT ACTIVATED`** (สำหรับ `R2-01` ก่อนผ่าน Gate), `NOT APPLICABLE`, `DEFERRED`, `NOT RUN / PLANNED`, `BLOCKED`, `FAILED`, `PASSED`
  - **`TC-004` (RBAC Deny Voice Routes):** บังคับรันและต้องผ่านเสมอเมื่อ Voice ปิดอยู่
  - **ทุกกรณีทดสอบปัจจุบันคงสถานะ `PLANNED` (`0/100 PASSED`)** จนกว่าจะรันจริง

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  PR["CI Fast Gate (ทุก PR)<br/>Typecheck + Unit + Mock E2E"] --> Int["Integration Gate<br/>IDOR + Outbox + WCAG"]
  Int --> GR1["Gate R1 (TC-001..024 + TC-004 Deny Voice)"]
  GR1 --> GR2["Gate R2 (R2-02..05 + Cloud Budget)"]
  GR2 --> GR3["Gate R3 (R3-01..04 Sandbox + A/B/C + SUS)"]
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "แผนการทดสอบของเราเชื่อมโยงข้อกำหนด 100 แถวใน RTM เข้ากับกรณีทดสอบ TC-001 ถึง TC-025 และกรณีเสริม R2/R3 ครบทุกตัวครับ ภายใต้ CR-001 เราคงรหัส R2-01 ไว้โดยระบุสถานะเป็น NOT ACTIVATED จนกว่าจะผ่าน Voice Readiness Gate ขณะที่ TC-004 ซึ่งตรวจการปฏิเสธสิทธิ์เส้นทางเสียงที่ปิดไว้ยังคงบังคับรันเสมอ และทุกแถวใน RTM คงสถานะ PLANNED อย่างตรงไปตรงมาจนกว่าจะรันทดสอบจริงครับ"

---

## สไลด์ที่ 23 — ผลลัพธ์ ประโยชน์ที่คาดว่าจะได้รับ และเอกสารอ้างอิงวิชาการ
*ประเภทสไลด์: Outcomes, Impact & References · เวลาที่แนะนำ: 40 วินาที*  
*Layout Specs:* บน: 3 ผลลัพธ์และประโยชน์หลัก · ล่าง: เอกสารอ้างอิงวิชาการ 4 ฉบับจากบทที่ 1

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> ส่งมอบทั้งแพลตฟอร์มฝึกสัมภาษณ์สาย SWE ที่พร้อมใช้งานจริง และองค์ความรู้การประเมินด้วย `Typhoon 2 + Explainable Rubric`

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (ผลลัพธ์และประโยชน์ที่คาดว่าจะได้รับ — บทที่ 1 หัวข้อ 1.6):**
  1. **ต่อนักศึกษา/ผู้สมัครฝึกงาน SWE:** ได้ฝึกตอบคำถาม 4 ประเภทอย่างเป็นระบบ พร้อม Feedback อ้างหลักฐาน จุดเด่น และแนวทางปรับปรุงเฉพาะบุคคล *(และทางเลือกฝึกเสียงใน R2 เมื่อผ่าน Gate)*
  2. **ต่อองค์ความรู้วิศวกรรมซอฟต์แวร์และ AI:** กรณีศึกษาเปรียบเทียบ **Typhoon 2 (8B vs เบากว่า)** ใน DataHub, ผลเทียบ A/B/C กับผู้เชี่ยวชาญ, และสถาปัตยกรรม Modular Monolith + Stateless AI + PDPA ที่คุมทรัพยากรได้จริง
  3. **การแยกหลักฐานจริง:** ปัจจุบันผลเชิงประจักษ์ที่ตรวจยืนยันแล้วคือข้อมูลสำรวจ `n=102`; ส่วนคะแนน SUS, MAE, ICC รอผลการทดลองจริงตามแผน
- **กล่องที่ 2 (เอกสารอ้างอิงหลักจากบทที่ 1):**
  - Brooke, J. (1996). *SUS: A "quick and dirty" usability scale.*
  - Koo, T. K., & Li, M. Y. (2016). *Guideline of Selecting and Reporting ICC.*
  - Pipatanakul, K., et al. (2024). *Typhoon 2: Open Text and Multimodal Thai LLMs.* (`arXiv:2412.13702`)
  - Zheng, L., et al. (2023). *Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena.* (`NeurIPS 2023`)

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  Out1["ซอฟต์แวร์: InterviewX Web (R1–R3 = 38+4 FRs)"] --> Ben1["นักศึกษาฝึกงาน SWE พร้อมสัมภาษณ์"]
  Out2["งานวิจัย: DataHub + A/B/C MAE/ICC/Evidence"] --> Ben2["องค์ความรู้ Explainable Thai LLM Eval"]
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "ผลลัพธ์ที่คาดว่าจะได้รับจากโครงงานนี้มีทั้งส่วนของแพลตฟอร์มซอฟต์แวร์สำหรับนักศึกษาเตรียมฝึกงาน และส่วนองค์ความรู้ทางวิชาการจากการเปรียบเทียบโมเดล Typhoon 2 ร่วมกับรูบริกและการอ้างอิงหลักฐาน โดยอ้างอิงกรอบมาตรฐาน SUS ของ Brooke, ICC ของ Koo & Li, งาน Typhoon 2 และงานวิจัย LLM-as-a-Judge ของ Zheng และคณะครับ"

---

## สไลด์ที่ 24 — สรุปจุดยืน `v1.4 + CR-001` และประเด็นขอรับความเห็นชอบ
*ประเภทสไลด์: Conclusion & Committee Sign-off · เวลาที่แนะนำ: 45 วินาที*  
*Layout Specs:* ซ้าย: สรุป 4 แกนหลักที่ทีมลงนามฐานแล้ว · ขวา: 4 รายการที่ขออนุมัติจากอาจารย์/คณะกรรมการ

### 1. ข้อความพาดหัวหลักบนสไลด์ (Headline & Key Message)
> **Preserve the Baseline. Control the Change. Protect the Research. Minimize Team Impact.** — พร้อมรับความเห็นชอบเพื่อเริ่ม `P0 & R1`

### 2. เนื้อหาสำหรับจัดวางบนสไลด์ (Slide Content Blueprint)
- **กล่องที่ 1 (จุดยืนทีมที่ลงนามฐาน v1.4 แล้วเมื่อ 27 ธ.ค. 2569 + `CR-001`):**
  1. **ขอบเขต (`OD-01`):** General Software Engineer Internship — Fundamental Level (`50 คำถาม`, `C01–C15`)
  2. **แพลตฟอร์ม (`OD-02`):** Responsive Web Only ตลอดแผน 1 ปี (`FR15-M` เป็น Stretch Bonus)
  3. **ยุทธศาสตร์ (`CR-001`):** `Text-First, Voice-Ready` (`38` Planned + `4` R2 Conditional Voice ภายใต้ `VG-01`–`VG-08`)
  4. **AI & Data (`AOD-06/09`):** Typhoon 2 (`Colab+ngrok → Cloud`) และ DataHub Offline Eval Lab
- **กล่องที่ 2 (ประเด็นที่ขอรับความเห็นชอบจากอาจารย์ที่ปรึกษา/กรรมการ):**
  1. รับรองชื่อโครงงาน ขอบเขต และชุดเอกสารเสนอสอบ (`AOD-01`)
  2. รับรองกรอบ **`Text-First, Voice-Ready` (`CR-001`)** และเกณฑ์ **`Voice Readiness Gate`**
  3. พิจารณาเกณฑ์วิจัย `A/B/C`, รูบริก, ขนาดตัวอย่างและผู้เชี่ยวชาญ (`OD-04/12`, `AOD-02/03`)
  4. เดินหน้ากระบวนการขออนุญาตจริยธรรมสถาบัน (`AOD-07`) ก่อนเก็บข้อมูลผู้เข้าร่วมจริง

### 3. แผนภาพประกอบสไลด์ (Diagram for Slide)
```mermaid
flowchart LR
  Team["Team Signed-off v1.4 (27 ธ.ค. 69)<br/>+ CR-001 Candidate"] --> Adv{"อาจารย์ที่ปรึกษา / คณะกรรมการ / IRB"}
  Adv -->|อนุมัติ| Go["เริ่ม P0 (IRB & 50 Qs) + R1 Core (17 FRs)"]
```

### 4. แนวทางการนำเสนอและบทพูด (Speaker Notes & Script)
- **บทพูดนำเสนอ:** "โดยสรุปครับ โครงการ InterviewX รุ่น v1.4 ภายใต้คำขอ CR-001 ยึดหลักรักษา Baseline ควบคุมการเปลี่ยนแปลง และคุ้มครองงานวิจัยหลักแบบ Text-First ครับ วันนี้กลุ่มของพวกเราขอรับความเห็นชอบในชื่อโครงงาน ขอบเขตระดับฝึกงานวิศวกรซอฟต์แวร์ กรอบ Text-First, Voice-Ready พร้อม Voice Readiness Gate รวมถึงระเบียบวิธี A/B/C เพื่อเดินหน้าขออนุญาต IRB และเริ่มพัฒนา R1 Core ต่อไปครับ ขอบคุณครับ และขอเชิญคณะกรรมการซักถามได้เลยครับ"

---

# ภาคผนวก (Appendix): คู่มือตอบคำถามคณะกรรมการเชิงลึก 10 ประเด็น (Key Q&A Defense Guide)

1. **Q: ทำไมถึงปรับ Voice ใน R2 ให้เป็น `Conditional Enhancement` แทนที่จะผูกพันส่งมอบแน่นอน?**
   - **A:** เพื่อใช้ยุทธศาสตร์ `Text-First, Voice-Ready` (`CR-001`): เรายังคง Voice ไว้ใน R2 Roadmap และออกแบบ DB/API รองรับไว้แล้ว แต่ไม่ผูกพันให้เป็นคอขวดของ `Gate R2`, `R3` และงานวิจัย `RQ1–RQ3` เพราะการถอดเสียงไทยผสมศัพท์เทคนิคอาจมี STT Errors ที่เป็นตัวแปรแทรกซ้อนต่อรูบริก หากผ่าน `Voice Readiness Gate (VG-01..VG-08)` จึงเปิดพัฒนา หากไม่พร้อมสามารถเลื่อนไป Future Release ได้โดยไม่กระทบความสำเร็จของโครงงานวิจัยหลัก
2. **Q: ใน `FR16` (เลือก Text/Voice/Mixed) ถ้า Voice ถูกเลื่อน โหมด Text จะถูกเลื่อนไปด้วยหรือไม่?**
   - **A:** ไม่ครับ เรามี **Split-Condition Rule** ระบุชัดว่าโหมด **Text** (`FR05` / `FR16 Text Fallback`) ยังคงเป็น **Core Committed** ที่ต้องใช้งานได้ 100% เสมอ เฉพาะการสลับสู่ Voice และ Mixed Mode เท่านั้นที่เป็น Conditional
3. **Q: ทำไมผลสำรวจเดิมระบุว่า 82.35% ต้องการ Web + Mobile แต่ทีมเลือกทำ Responsive Web Only (`OD-02`)?**
   - **A:** มติ `OD-02` (แทนที่ `D-M01`) คำนึงถึงกำลังคน 5 คนใน 12 เดือน เพื่อให้คุณภาพของ Web Core, AI Rubric, Cloud Adapter (`R2`), Sandbox & Researcher Portal (`R3`), และงานวิจัย A/B/C สมบูรณ์ 100% โดยเบราว์เซอร์มือถือ (`≥360px`, WCAG 2.2 AA) ยังใช้งานได้ผ่าน Responsive Web และคง `FR15-M` เป็น Stretch Bonus หากมีเวลาเหลือหลังผ่าน Gate R3
4. **Q: ข้อมูลสำรวจ `n=102` ที่นำมาอ้างอิงมีจุดอ่อนหรือไม่?**
   - **A:** เรารายงานอย่างตรงไปตรงมาว่าเป็นข้อมูลกลุ่มกว้างที่ยังไม่มีตัวแปรคัดเฉพาะผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ จึงใช้เพียงเป็นบริบทตั้งต้น และกำหนดระยะ **P0** เพื่อเก็บข้อมูลเฉพาะนักศึกษาฝึกงาน SWE และสัมภาษณ์ผู้สัมภาษณ์จริงภายใต้ IRB (`AOD-07`)
5. **Q: เหตุใดจึงไม่ใช้โมเดล LLM Cloud API เชิงพาณิชย์ตั้งแต่ R1 แต่ใช้ Typhoon 2 บน Colab + ngrok?**
   - **A:** เพื่อควบคุมค่าใช้จ่ายในระยะวิจัย, รองรับคำตอบภาษาไทยผสมศัพท์เทคนิคได้ดี (`Pipatanakul et al., 2024`), ลดความเสี่ยงส่งคำตอบผู้ฝึกไปยังผู้ให้บริการภายนอก, และได้ออกแบบ `InferenceAdapter` แยกไว้แล้วเพื่อย้ายสู่ Cloud GPU ใน R2 โดยไม่แก้ตรรกะ Core (พร้อมตรวจสอบข้อกำหนดการให้บริการของ Colab ก่อนเชื่อมเว็บจริง)
6. **Q: `InterviewX DataHub` กับระบบ `InterviewX` หลักมีความสัมพันธ์กันอย่างไร? ข้อมูลผู้ใช้จะรั่วเข้า DataHub หรือไม่?**
   - **A:** `DataHub` เป็น **Offline Model Evaluation & Dataset Workbench** (`AOD-09`) ใช้ภายในทีมเพื่อเทียบขนาดโมเดล Typhoon 2 (8B vs เบากว่า) และเตรียมชุดปรับเทียบเท่านั้น ไม่ต่อฐานข้อมูลผู้ใช้จริง ไม่เป็น Runtime Dependency และล็อกสิทธิ์ `Held-out Set` ด้วย `participantId × questionFamilyId` เพื่อป้องกัน Data Leakage 100%
7. **Q: ทำไม R3 มีระบบชำระเงิน (`FR19–FR31`) ทั้งที่เป็นโครงงานนักศึกษา?**
   - **A:** เพื่อสาธิตสถาปัตยกรรมเชิงวิศวกรรมซอฟต์แวร์ครบวงจร (Package Versioning, Webhook HMAC, Idempotency, Separation of Duties ในการคืนเงิน `FR27`) โดย **พัฒนาและทดสอบใน Payment Gateway Sandbox / Test Mode เท่านั้น ไม่เปิดรับเงินจริงเชิงพาณิชย์** เพื่อคงความเป็นกลางทางวิชาการ
8. **Q: ระบบป้องกันปัญหา AI ประเมินมั่ว (Hallucination) หรือให้คะแนน `0` มั่วกับงานที่ล้มเหลวอย่างไร?**
   - **A:** 1) ใช้ `Pydantic Schema` + **Exact Substring Quote Verifier** ตรวจว่าหลักฐานที่ AI อ้างมีอยู่จริงในคำตอบ; 2) แยกคะแนน **`0`** (ตอบผิดตามหลักยึด) ออกจาก **`null`** (`N/A`, `needs_review`, หรือ `failed`) ห้ามแปลงความล้มเหลวเป็น 0 และไม่ตัดเกณฑ์เพื่อยกคะแนน
9. **Q: กลุ่ม `FR10` (Speech Metrics เช่น WPM, Filler Words) ทำไมไม่ตัดออกถาวรตั้งแต่รอบนี้?**
   - **A:** เพื่อรักษางานออกแบบของทีม (`001_core.sql` มี `evaluation.speech_metrics` อยู่แล้ว) จึงคง `FR10` ไว้ใน R2 Conditional Inventory ตามเดิมใน `CR-001` (โดยห้ามอนุมานบุคลิกภาพเด็ดขาด) หากในอนาคต Project Owner ต้องการย้ายไป Future Release จะทำเป็น Change Request แยกต่างหาก
10. **Q: การที่เอกสารหลายจุดระบุค่า P95 2s/15s, 100 เซสชัน หรือ SUS ≥70 ถือเป็นผลที่ทดสอบได้แล้วหรือไม่?**
    - **A:** ยังครับ ตัวเลขเหล่านั้นระบุไว้ชัดว่าเป็น **ค่าเสนอตั้งต้น (Proposed Targets)** เพื่อการวางแผนและออกแบบโหลดเทสต์ ทุกกรณีทดสอบใน `RTM` ยังคงสถานะ **`PLANNED`** (`NOT ACTIVATED` สำหรับ `R2-01`) และจะรายงานเป็นผลจริงเมื่อผ่านการรันทดสอบและเก็บรวบรวมหลักฐานหลังได้รับอนุมัติแล้วเท่านั้น

---

## รายการตรวจสอบความพร้อมก่อนขึ้นเวทีนำเสนอจริง (Pre-flight Checklist)

- [ ] แปลงโค้ด Mermaid ทั้ง 24 สไลด์เป็นภาพ SVG/PNG ความละเอียดสูง (โดยใช้สีม่วง `#7B1FA2` + เส้นประตรงตามสเปกสำหรับส่วน `R2 Conditional Voice`)
- [ ] ตรวจสอบเลขหน้า, ชื่อรหัสนักศึกษาทั้ง 5 คน, และเลข `38 Planned + 4 Conditional Voice = 42 Max` ให้ตรงกันทุกสไลด์
- [ ] เตรียมเอกสารแนบ 3 ฉบับเผื่อกรรมการขอดูรายละเอียด: `บทที่ 1 (CR001_CANDIDATE)`, `CR-001 Draft`, และ `สมุดงาน Excel (CR001_CANDIDATE_TH.xlsx)`
- [ ] ซ้อมจับเวลานำเสนอให้อยู่ในช่วง 16–18 นาที (เผื่อเวลา Q&A 10–15 นาที)
