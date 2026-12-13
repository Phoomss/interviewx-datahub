# บันทึกการเปลี่ยนแปลงเอกสารโครงการฉบับสมบูรณ์ (Change Log v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — Ready for Formal Team & Advisor Sign-off**  
> **เอกสารต้นฉบับ:** เอกสาร v1.0–v1.2 ทั้งหมดใน `docs-interviex/` คงสภาพเดิม 100% (Verified via SHA-256: 20/20 Exact Matches)

---

## 1. บันทึกการเปลี่ยนแปลงระดับข้อกำหนดและขอบเขต (`CHG-001` ถึง `CHG-015`)

| Change ID | Req / Scope | เอกสารที่ได้รับผลกระทบ | Change Type | Original Value (v1.2) | Revised Value (v1.3 DRAFT) | Reason & Impact |
|---|---|---|---|---|---|---|
| **CHG-001** | `FR02` | SRS, Excel, Scope, Master Pack | `REDUCED` | All Statuses (นักศึกษา/บัณฑิต/เปลี่ยนสายงาน) | Software Developer Internship Candidates ONLY (R1) | โฟกัส Primary MVP Target (Part 1.2); Entry-level/Admission ไป R1.x |
| **CHG-002** | `FR04` | SRS, Excel, Research Plan | `REDUCED` | Universal Job Categories | Software Developer Intern (Planning: 10/15/10/15 = ≥ 50 ข้อ) | จำกัด Domain ให้ตรง Reference Knowledge & Expert Validation |
| **CHG-003** | `FR08` | SRS, Excel, Diagrams, AI README, Master Pack | `MODIFIED` | 4-Dim Rubric + Confidence (AI README) | Relevance, Structure, Logic, Completeness, Technical Correctness (**ตัด Confidence ออก**) | **แก้ C-07:** ห้ามเคลมบุคลิกภาพ/ความมั่นใจจาก Text (Part 1.1) |
| **CHG-004** | `FR11` | SRS, Excel, Master Pack | `MODIFIED` | Actionable Feedback | Evidence-based Feedback + Actionable Suggestions + STAR Guidance | เน้น Quote หลักฐานจริง + STAR เฉพาะข้อที่เหมาะสม (Part 2.1) |
| **CHG-005** | `FR34` | SRS, Excel, Research Plan | `MODIFIED` | Question/Rubric/Prompt/Human Review | เพิ่ม Reference Knowledge, Expected Concepts, Expert Review Status, Source Attribution | ยกระดับ Knowledge Governance (Part 4.4) |
| **CHG-006** | `FR15 / FR15-M` | SRS, Excel, Diagrams, Scope | `DEFERRED` | Web & Native Mobile Mandatory | `FR15` = Responsive Web (R1); `FR15-M` = Native Mobile (Bonus) | ไม่ให้ Native Mobile บล็อก Main Roadmap (`OD-02`) |
| **CHG-007** | `FR37` | SRS, Excel (`REVISED_FR`, `REVISED_RBAC`) | `ADDED` | *(ไม่มีใน v1.2)* | Software Developer Intern Interview Setup (R1 Must) | รองรับการตั้งค่าสัมภาษณ์ Software Intern (4 ประเภทคำถาม) |
| **CHG-008** | `FR38 / NFR06` | SRS, Excel, Arch, Testing, Diagrams | `ADDED` | *(กล่าวถึงอ้อมใน NFR06)* | AI Cost Management ครบ 7 ด้านใน R1 Must Have | Part 2.1: ห้าม Defer AI Cost Tracking ตาม Billing |
| **CHG-009** | `FR06, FR03, FR13` | Excel, Scope Rebaseline | `PENDING APPROVAL` | R2 (`Could` / `Should`) | Should/Secondary Review (`OD-07, OD-08, OD-09`) | Part 2.2 ต้องตรวจ Effort & Dependencies ก่อนจัดลง R1 |
| **CHG-010** | `FR18, FR18.1` | SRS, Excel, Master Pack | `MODIFIED` | R2 (SRS v1.2) vs R3 (Excel v1.2) | ยืนยัน R3 (ไม่ยกเลิก P0/R1 evaluation research) | แก้ไขข้อขัดแย้ง `C-01` |
| **CHG-011** | `NFR04` | Excel, Testing Strategy, Test Cases | `MODIFIED` | Testing README (`800ms/5s`) vs `NFR04` (`2s/15s`) | ยึด `NFR04` (`Non-AI <=2s, AI <=15s` บน Web) | แก้ไขข้อขัดแย้ง `C-08` (`OD-11`) |
| **CHG-012** | `NFR01–NFR24` | SRS v1.3, Master Pack v1.3 | `MODIFIED` | SRS Sec 7.2/8 ไม่ตรงกับ Excel NFR | ยึดลำดับรหัส `NFR01–NFR24` ตาม Excel v1.3 100% | แก้ไขข้อขัดแย้งภายใน `C-09` & `C-03` |
| **CHG-013** | `RBAC Roles` | Master Pack v1.3 | `MODIFIED` | Master Pack v1.2 ปน Tier กับ Role | ยึด **5 Canonical Security Roles** ตาม Excel/SRS | แก้ไขข้อขัดแย้ง `C-04` |
| **CHG-014** | `P0 Phase` | Scope, Roadmap, Research Plan, Diagrams | `ADDED` | *(เริ่มที่ R1 โดยอ้าง Survey n=102)* | เพิ่ม **P0 (Discovery & Research Validation)** | แก้จุดอ่อน Survey เดิมที่ไม่ได้เจาะกลุ่ม Software Intern |
| **CHG-015** | Non-IT Scope | Excel (`SCOPE_MAPPING`), Scope | `REMOVED FROM SCOPE` | General Jobs, Scholarship, Visa, Admission | ตัด Scholarship/Visa/General ออกจาก Scope; Admission ย้ายไป R1.x | โฟกัส IT & Software Talent (คงประวัติเดิมไว้ 100%) |
