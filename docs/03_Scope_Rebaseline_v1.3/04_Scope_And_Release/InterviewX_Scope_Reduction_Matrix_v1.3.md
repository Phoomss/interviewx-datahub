# ตารางวิเคราะห์การปรับลดและจัดกลุ่มขอบเขตโครงการ (Scope Reduction Matrix v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL** (3-Role Software/IT Proposal)  
> **หลักเกณฑ์การจัดสถานะ:** `KEEP` (คงใน Scope), `REDUCE` (คง Feature แต่ลดกรณีใช้งาน), `DEFER` (เลื่อน Release), `REMOVE` (เสนอตัดออกจาก R1–R2), `BONUS` (ทำเมื่อมีทรัพยากรเหลือ), `PENDING APPROVAL` (ยังไม่ถือเป็น Baseline จนกว่าจะอนุมัติ)

---

## 1. Scope Reduction Matrix (Original v1.2 → Proposed v1.3)

| มิติ / ความสามารถ | ขอบเขตเดิม (v1.2) | ขอบเขตที่เสนอใหม่ (v1.3) | การตัดสินใจ | หลักฐานจาก Survey (`n=102`) & ความเหมาะสมทีม/Dataset |
|---|---|---|---|---|
| **Target Domain** | Universal Job (งานทั่วไป 64.71%, ศึกษาต่อ 37.25%, ทุน 26.47%, วีซ่า 8.82%) | **Software Developer / IT Domain เท่านั้น** (R1–R2) | `REDUCE` | ป้องกัน Rubric กว้างเกินไปจนวัดผลไม่แม่นยำ; ทีมพัฒนาเป็นสาย Software Engineering ทั้งหมด |
| **Target Users & Experience** | ทุกระดับ (รวมพนักงานประจำ 7.84%, Career Switcher 3.92%) | **Internship, Fresh Graduate, Entry-level / Junior** | `REDUCE` | Survey: นักเรียน/นักศึกษา **66.67%** + บัณฑิตจบใหม่ **18.63%** = **85.30%** และ 67.65% มีประสบการณ์ 0–2 ครั้ง |
| **Initial Job Roles (R1)** | ไม่จำกัดตำแหน่งงาน | **3 ตำแหน่ง:** Frontend Developer, Backend Developer, QA / Software Tester | `REDUCE` | สอดคล้อง 100% กับความเชี่ยวชาญทีม (Frontend Lead, Backend Devs, BA/QA) ที่ตรวจสอบ Dataset ได้จริง |
| **Future Job Roles (R2)** | ไม่ระบุสายงานเฉพาะ | **3 ตำแหน่ง:** Full Stack Developer, IT Support, Data / IT Analyst | `DEFER` (R2) | รอขยาย Dataset และผู้เชี่ยวชาญเฉพาะทางใน R2 |
| **Non-IT Categories (Admission, Scholarship, Visa)** | รวมใน R1 Question Bank | เสนอตัดออกจาก R1–R2 (พิจารณาเป็น R3 Future Job Domain Expansion) | `REMOVE` (R1–R2) | ไม่มี Dataset และ Expert รองรับใน R1; บันทึกใน `OD-10` |
| **Native Mobile App (`FR15-M`)** | R1/R2 Mandatory (D-M01) | ย้ายเป็น **Bonus / Optional Extension** | `BONUS` / `DEFER` | Survey ต้องการ Web+Mobile 82.35% → ตอบสนองใน R1 ด้วย **Responsive Web** (Mobile Browser 360px+) โดยไม่บล็อก Main Roadmap |
| **Pressure Practice / Timer (`FR06`)** | R2 (`Could Have`) | ย้ายเข้า **R1 (`Should Have`)** | `KEEP` (Accelerated to R1) | Survey: **68.63%** ประหม่า/ตื่นเต้น และ **63.73%** เตรียมตัว ≤ 1 ชม. |
| **Thai / English Support (`FR09`)** | R2 (`Should Have`) | แยก **Basic TH/EN (R1)** และ **Advanced English Feedback (R2)** | `REDUCE` R1 + `DEFER` R2 | Survey: **48.04%** ใช้ภาษาอังกฤษไม่คล่อง; R1 รองรับ 2 ภาษาพื้นฐานก่อนเพิ่ม Grammar Scoring เชิงลึกใน R2 |
| **Progress Summary / Dashboard (`FR13`)** | R2 (`Should Have`) | แยก **Basic Progress Summary (R1)** และ **Advanced Dashboard (R2)** | `REDUCE` R1 + `DEFER` R2 | ให้ Candidate เห็นผลสรุปพื้นฐานใน R1 และเก็บ Analytics เชิงลึกไว้ R2 |
| **Voice / STT / WPM / Pause / Filler (`FR05-V, FR10`)** | R2 | คงไว้ใน **R2** | `DEFER` (Keep in R2) | Survey: Text+Voice 74.51%, Text-only 16.67%; R1 โฟกัส Text MVP เพื่อความเสถียรและคุมต้นทุน |
| **Billing & Research Portal (`FR18–FR32.1`)** | R3 (`FR18/18.1` ขัดแย้ง R2 ใน SRS) | คงทั้งหมดใน **R3** | `DEFER` (Keep in R3) | แก้ไขข้อขัดแย้ง `C-01`; แยก Database Billing/Research ออกจาก R1–R2 |
| **AI Token Usage & Cost Tracking (`FR38`)** | กล่าวถึงอ้อมใน `NFR06` | เพิ่มเป็น **R1 `Must Have`** | `KEEP` (Added to R1) | จำเป็นต่อการควบคุมงบประมาณ LLM จริงใน R1 Pilot |

---

## 2. การประเมินความเหมาะสมของ 3 ตำแหน่งงานเริ่มต้น (Role Feasibility & Expert Availability)

| ตำแหน่งงาน (R1) | ความสอดคล้องกับ Target Users | ความพร้อมในการสร้าง Dataset & Rubric | ผู้เชี่ยวชาญในทีมที่ตรวจสอบได้ (Internal Reviewer) | ข้อจำกัดที่ต้องระวัง |
|---|---|---|---|---|
| **1. Frontend Developer** | สูงมาก (HTML/CSS/JS/TS, React/Next.js, State, Accessibility) | สูง | นายสมหมาย สุภาวงค์ (UX/UI & Frontend Lead) | ต้องแยกน้ำหนักข้อเทคนิค Internship vs Entry-level ชัดเจน |
| **2. Backend Developer** | สูงมาก (REST API, SQL/NoSQL, Auth, Queue, Error Handling) | สูง | นายนรงศักดิ์ (Tech Lead), นายกิติกร & นายจิรเมธ (Backend Devs) | ต้องคุมความยากไม่ให้ลึกถึง Distributed Systems เกินระดับ Intern/Junior |
| **3. QA / Software Tester** | สูง (Test Design, Bug Lifecycle, API/E2E Testing, SDLC) | สูง | นายณัฐพล กลิ่นจุ่น (BA / QA / Tester) | ต้องเตรียมคำตอบตัวอย่างสำหรับ Bug Report & Edge Cases |
