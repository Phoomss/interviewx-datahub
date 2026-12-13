# บันทึกการเปลี่ยนแปลงเอกสารโครงการฉบับรวม (Master Document Change Log v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL** (3-Role Software/IT Proposal)  
> **เอกสารต้นฉบับ:** ทุกไฟล์ใน `docs-interviex/` คงสภาพเดิม 100% (Verified via SHA-256: 18/18 Exact Matches)

---

## ตารางสรุปการเปลี่ยนแปลงข้ามเอกสาร (`CHG-001` ถึง `CHG-015`)

| รหัส | หัวข้อการเปลี่ยนแปลง | เอกสารที่ได้รับผลกระทบ | สถานะ | เหตุผลหลัก |
|---|---|---|---|---|
| **CHG-001** | ปรับ Domain จาก Universal Job เป็น Software / IT (Frontend, Backend, QA) | SRS v1.3, Excel v1.3, Master Pack v1.3, Diagrams v1.2, Scope Matrix | `MODIFIED` | โฟกัสคุณภาพ Dataset/Rubric และความเชี่ยวชาญทีม |
| **CHG-002** | ปรับ Target Users เป็น Internship, Fresh Graduate, Entry-level | SRS v1.3, Excel v1.3 (`FR02`), Master Pack v1.3 | `MODIFIED` | ตรงกับ Survey 85.30% (นักศึกษา + บัณฑิตจบใหม่) |
| **CHG-003** | แยก Native Mobile (`FR15-M`) จาก R1/R2 เป็น **Bonus**; คง Responsive Web (`FR15`) ใน R1 | SRS v1.3, Excel v1.3, Diagrams v1.2 (`D01,D02,D24,D25`), `OD-02` | `DEFERRED` | ไม่ให้ Mobile บล็อก Main Roadmap |
| **CHG-004** | ย้าย Pressure Practice / Timer (`FR06`) จาก R2 (`Could`) เข้า **R1 (`Should`)** | SRS v1.3, Excel v1.3, Diagrams v1.2 (`D07,D21`) | `RELEASE CHANGED` | Survey 68.63% มีความประหม่า |
| **CHG-005** | แยก `FR09` เป็น Basic TH/EN (**R1**) และ Advanced English Feedback (**R2**) | SRS v1.3, Excel v1.3, `OD-08` | `RELEASE CHANGED` | รองรับ 2 ภาษาพื้นฐานใน R1 และลดความซับซ้อน |
| **CHG-006** | แยก `FR13` เป็น Basic Progress Summary (**R1**) และ Advanced Dashboard (**R2**) | SRS v1.3, Excel v1.3, `OD-09` | `RELEASE CHANGED` | แสดงสรุปผลพื้นฐานให้ Candidate ใน R1 |
| **CHG-007** | เพิ่ม STAR Analysis และ Explainable Feedback ชัดเจนใน `FR08, FR11` | SRS v1.3, Excel v1.3, Diagrams v1.2 (`D07,D26`) | `MODIFIED` | สอดคล้องกับ Proposed R1 Core MVP |
| **CHG-008** | เพิ่ม Expert Validation Workflow ชัดเจนใน `FR34` | SRS v1.3, Excel v1.3, Dataset Plan v1.3 | `MODIFIED` | Human-in-the-loop ก่อน Publish คำถาม/Rubric |
| **CHG-009** | เพิ่ม `FR37` (Software/IT Interview Setup) ใน **R1** | SRS v1.3, Excel v1.3 (`REVISED_FR`, `REVISED_RBAC`), `OD-06` | `ADDED` | รองรับการเลือก IT Role & Experience Level |
| **CHG-010** | เพิ่ม `FR38` (AI Token Usage & Cost Tracking) ใน **R1** และขยาย `NFR06` | SRS v1.3, Excel v1.3, Cost Plan v1.3, `OD-07` | `ADDED` | ควบคุมต้นทุน LLM ใน R1 |
| **CHG-011** | แก้ไขข้อขัดแย้ง `C-01`: ยืนยัน `FR18, FR18.1` อยู่ **R3** ทุกเอกสาร | SRS v1.3, Excel v1.3, Master Pack v1.3 | `MODIFIED` | เอกภาพระหว่าง SRS และ Excel |
| **CHG-012** | แก้ไขข้อขัดแย้ง `C-02, C-03, C-04, C-09` ใน SRS & Master Knowledge Pack | SRS v1.3, Master Pack v1.3 | `MODIFIED` | ยึด Excel Canonical IDs (`FR01–FR38`, `NFR01–NFR24`) & 5 Security Roles |
| **CHG-013** | ปรับ `FR03, FR16` (R2 Dataset Expansion & Additional IT Roles) และ `FR31` (R3 Commercial Analytics & Future Domains) | SRS v1.3, Excel v1.3, Roadmap v1.3 | `MODIFIED` | สอดคล้องกับ Proposed R2/R3 Roadmap |
| **CHG-014** | แก้ไขข้อขัดแย้ง `C-08`: ปรับ Testing DoD Latency ให้ตรง `NFR04` | SRS v1.3, RTM v1.3 | `MODIFIED` | มาตรฐาน Latency เดียวกัน (`<=2s / <=15s`) |
| **CHG-015** | เสนอตัด Non-IT Categories (Admission, Scholarship, Visa) ออกจาก R1–R2 | Excel (`SCOPE_MAPPING`), Scope Matrix v1.3, `OD-10` | `REMOVED FROM SCOPE` | รอทีมอนุมัติใน `OD-10` |
