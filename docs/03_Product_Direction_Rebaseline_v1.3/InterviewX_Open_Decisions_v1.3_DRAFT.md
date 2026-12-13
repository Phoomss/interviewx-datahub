# ทะเบียนประเด็นรอการตัดสินใจ (Open Decisions Register v1.3 DRAFT)

> **สถานะเอกสาร:** **Stage 2 Direction Approved (`OD-01`); แนวทางแนะนำ `OD-02`–`OD-12` บรรจุเป็นข้อเสนอใน v1.3 DRAFT แล้ว — Ready for Formal Team & Advisor Sign-off**

---

## 1. ตาราง Open Decisions (`OD-01` ถึง `OD-12`)

| Decision ID | Category | ประเด็นที่ต้องตัดสินใจ | ข้อเสนอแนะที่บรรจุใน v1.3 DRAFT | Impact Scope | Owner | สถานะ |
|---|---|---|---|---|---|---|
| **OD-01** | Product Direction | R1 เฉพาะ Software Developer Internship ONLY; Entry-level/Admission ไป R1.x | ดำเนินการตาม Part 1 & Part 3 | `FR02, FR04, FR37` | Team / Advisor | `DIRECTION APPROVED (DRAFT)` |
| **OD-02** | Platform / `D-M01` | ย้าย Native Mobile (`FR15-M`) จาก R1/R2 ไป Bonus | Responsive Web R1 + Mobile Bonus | `FR15, FR15-M, D-M01` | Tech Lead & Frontend Lead | `READY FOR SIGN-OFF` |
| **OD-03** | AI Ethics / `C-07` | ลบ Confidence & Professionalism ออกจาก Text Rubric (`08_AI_ML_Engineering/README.md`) | **แก้ไขตาม Part 1.1 (Zero Confidence/Personality Claim)** | `FR08, AI README` | Tech Lead | `READY FOR SIGN-OFF` |
| **OD-04** | AI Quality (`NFR02`) | คง AI-Human Correlation `>= 0.70` (SRS v1.2); เกณฑ์ใหม่ (MAE, ICC, SUS) เป็น Proposed | คง `>= 0.70` Baseline | `NFR02`, Research Plan | Tech Lead & QA | `READY FOR SIGN-OFF` |
| **OD-05** | DB / API / `C-05` | ยืนยันสเกลคะแนนรวม `0–100` (`001_core.sql`/OpenAPI) vs `0–10` (SRS) | ใช้ **`0–100`** | `FR08, 001_core.sql`, OpenAPI | Tech Lead | `READY FOR SIGN-OFF` |
| **OD-06** | Database Schema | เพิ่มฟิลด์ Reference Knowledge, Expected Concepts, Review Status, Token Usage | Phase 2 Backward-compatible DDL | `001_core.sql, FR34, FR38` | Tech Lead & Backend Devs | `READY FOR SIGN-OFF` |
| **OD-07** | Part 2.2 Secondary | จัดตำแหน่ง `FR06` (Timed Interview / Pressure Mode): R1 vs R1.x | Simple Frontend Timer in R1 หาก Effort ต่ำ | `FR06`, Frontend | Frontend Lead & BA/QA | `READY FOR SIGN-OFF` |
| **OD-08** | Part 2.2 Secondary | จัดตำแหน่ง `FR03` (Difficulty Selection): R1 vs R1.x/R2 | Defer to **R1.x / R2** | `FR03, FR34` | Tech Lead & BA/QA | `READY FOR SIGN-OFF` |
| **OD-09** | Part 2.2 Secondary | จัดตำแหน่ง `FR13` (Basic Progress Summary): R1 vs R2 | Basic Summary in R1 หลัง `FR14` | `FR13, FR14` | Frontend Lead | `READY FOR SIGN-OFF` |
| **OD-10** | Part 2.2 Secondary | จัดตำแหน่ง Guest Trial: R1 (1 ข้อ + Rate Limit) vs ปิดเพื่อคุม Cost | Limit 1 Question หลัง `FR38` พร้อม | `FR38`, RBAC Guest | Tech Lead & Backend | `READY FOR SIGN-OFF` |
| **OD-11** | Testing / `C-08` | ปรับ DoD Latency ใน `09_Testing_QA/README.md` ให้ตรงกับ `NFR04` (`<=2s / <=15s`) | ยึด `NFR04` เป็นมาตรฐานกลาง | `09_Testing_QA/README.md` | BA/QA (ณัฐพล) | `READY FOR SIGN-OFF` |
| **OD-12** | P0 Research & QBank | อนุมัติแผนวิจัย P0 และ Planning Numbers (`>=50` ข้อ: 10/15/10/15) | อนุมัติเริ่ม P0 Research | `P0, FR04` | Team / Advisor | `READY FOR SIGN-OFF` |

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
