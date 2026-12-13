# ทะเบียนประเด็นรอการตัดสินใจ (Open Decisions Register v1.3 DRAFT)

> **สถานะเอกสาร:** **Stage 2 Direction Approved (`OD-01`); แนวทางแนะนำ `OD-02`–`OD-12` บรรจุเป็นข้อเสนอใน v1.3 DRAFT แล้ว — Ready for Formal Team & Advisor Sign-off**

---

## 1. ตาราง Open Decisions พร้อมทางเลือกและ Trade-offs (`OD-01` ถึง `OD-12`)

| ID | Category | ประเด็นที่ต้องตัดสินใจ | ทางเลือก (Options & Trade-offs) | ข้อเสนอแนะที่บรรจุใน v1.3 | Owner | สถานะ |
|---|---|---|---|---|---|---|
| **OD-01** | Product Direction | Primary MVP Target = Software Developer Intern ONLY | A: Software Intern ONLY (R1) + Entry-level/Admission (R1.x)<br>B: รวมหลายตำแหน่งใน R1 | **Option A** (โฟกัสคุณภาพ Dataset & Rubric) | Team / Advisor | `DIRECTION APPROVED (DRAFT)` |
| **OD-02** | Platform / `D-M01` | ย้าย Native Mobile (`FR15-M`) ไป Bonus | A: Responsive Web (R1) + Mobile (Bonus)<br>B: คง Mobile ใน R2 Mandatory | **Option A** (ลดความเสี่ยง R1; Mobile Browser ใช้ได้แล้ว) | Tech Lead & Frontend Lead | `READY FOR SIGN-OFF` |
| **OD-03** | AI Ethics / `C-07` | ลบ Confidence & Professionalism ออกจาก Text Rubric | A: ลบออกทันทีตาม Part 1.1<br>B: คงไว้ (ขัดกฎวิชาการ) | **Option A (บังคับ)** เพื่อความถูกต้องทางวิชาการ | Tech Lead | `READY FOR SIGN-OFF` |
| **OD-04** | AI Quality (`NFR02`) | เกณฑ์ AI-Human Correlation | A: คง `>= 0.70` (SRS v1.2); MAE/ICC/SUS เป็น Proposed<br>B: เปลี่ยนเป็น `>= 0.75` ทันที | **Option A** (คงเกณฑ์เดิมตาม Part 4.5) | Tech Lead & QA | `READY FOR SIGN-OFF` |
| **OD-05** | DB / API / `C-05` | สเกลคะแนนรวม `FR08` | A: `0–100` (ตรง `001_core.sql` & OpenAPI)<br>B: `0–10` (SRS v1.2 ข้อความ) | **Option A (`0–100`)** รองรับ `MAE <= 15` | Tech Lead | `READY FOR SIGN-OFF` |
| **OD-06** | DB / API Schema | การเพิ่มฟิลด์ Knowledge Metadata & Token/Cost | A: Phase 2 Backward-compatible DDL/JSONB<br>B: เก็บใน `criteria`/`parameters` JSONB เดิม | **Option A** (รอ Tech Lead อนุมัติก่อนแก้ SQL จริง) | Tech Lead & Backend | `READY FOR SIGN-OFF` |
| **OD-07** | Part 2.2 Secondary | ตำแหน่งของ `FR06` (Timed Interview / Pressure Mode) | A: Simple Frontend Timer ใน R1<br>B: เลื่อนไป R1.x/R2 | **Option A** (Low Effort หากไม่กระทบ Critical Path) | Frontend Lead & BA/QA | `READY FOR SIGN-OFF` |
| **OD-08** | Part 2.2 Secondary | ตำแหน่งของ `FR03` (Difficulty Selection) | A: เลื่อนไป **R1.x / R2**<br>B: บังคับใน R1 | **Option A** (High Effort ด้าน Rubric Validation) | Tech Lead & BA/QA | `READY FOR SIGN-OFF` |
| **OD-09** | Part 2.2 Secondary | ตำแหน่งของ `FR13` (Basic Progress Summary) | A: Basic Summary ใน R1 หลัง `FR14` เสร็จ<br>B: เลื่อนทั้งหมดไป R2 | **Option A** (Low-Med Effort, Adv Dashboard คง R2) | Frontend Lead | `READY FOR SIGN-OFF` |
| **OD-10** | Part 2.2 Secondary | ตำแหน่งของ **Guest Trial** | A: จำกัด 1 ข้อ + Rate Limit หลังมี `FR38`<br>B: ปิด Guest Trial ใน R1 | **Option A** (ป้องกัน Token Cost Abuse) | Tech Lead & Backend | `READY FOR SIGN-OFF` |
| **OD-11** | Testing / `C-08` | เกณฑ์ DoD Latency (`09_Testing_QA` vs `NFR04`) | A: ยึด `NFR04` (`<= 2.0s / <= 15.0s`)<br>B: คง `800ms / 5s` เป็น Hard Gate | **Option A** (ตรงกันทุกเอกสาร) | BA/QA (ณัฐพล) | `READY FOR SIGN-OFF` |
| **OD-12** | P0 Research & QBank | อนุมัติแผนวิจัย P0 และ QBank Planning (`10/15/10/15`) | A: อนุมัติเริ่ม P0 User & Expert Research<br>B: ปรับสัดส่วนคำถาม | **Option A** (ปิดช่องว่าง Survey `n=102`) | Team / Advisor | `READY FOR SIGN-OFF` |

---

## 2. ตารางลงนามอนุมัติ Baseline v1.3 (Formal Sign-Off Block)

| บทบาท | ชื่อ-นามสกุล | สถานะการลงนาม | วันที่ลงนาม |
|---|---|---|---|
| **Tech Lead & AI Service Owner** | นายนรงศักดิ์ ภูมิประเสริฐ | `[ ] Approved` / `[ ] Revisions` | ____/____/2026 |
| **UX/UI Lead & Frontend Lead** | นายสมหมาย สุภาวงค์ | `[ ] Approved` / `[ ] Revisions` | ____/____/2026 |
| **Fullstack Developer (Auth/RBAC)** | นายกิติกร เทศธรรม | `[ ] Approved` / `[ ] Revisions` | ____/____/2026 |
| **Fullstack Developer (Interview/Worker)** | นายจิรเมธ วงษ์กัณหา | `[ ] Approved` / `[ ] Revisions` | ____/____/2026 |
| **BA / QA / Tester / Documentation** | นายณัฐพล กลิ่นจุ่น | `[ ] Approved` / `[ ] Revisions` | ____/____/2026 |
| **Project Advisor** | *(อาจารย์ที่ปรึกษา)* | `[ ] Approved` / `[ ] Revisions` | ____/____/2026 |
