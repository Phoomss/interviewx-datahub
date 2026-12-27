# สารบัญชุดสำรองข้อมูลขึ้น Google Drive — InterviewX Project (`v1.4 FINAL`)

> **วันที่อัปเดตชุดสำรอง:** 27 ธันวาคม 2569 (`2026-12-27`)  
> **สถานะฐานอ้างอิง (`Baseline`):** `InterviewX v1.4 FINAL` (**Team Signed-off ครบ 5 คน: 27 ธ.ค. 2569** · รอลงนามอาจารย์ที่ปรึกษาและผลอนุมัติ IRB `AOD-07`)

ชุดสำรองข้อมูล `InterviewX_GoogleDrive_Backup` รวบรวมเอกสารโครงการวิจัยและแพลตฟอร์ม **InterviewX** ฉบับล่าสุด (`v1.4 FINAL`) ควบคู่กับคลังเอกสารอ้างอิงย้อนหลัง (`v1.1–v1.3`), สัญญา API/ฐานข้อมูล, เอกสารบริบทระบบ DataHub และไฟล์ Brand Assets เพื่อให้ทีมและอาจารย์ที่ปรึกษาอัปโหลดขึ้น Google Drive ได้ทันทีทั้งแบบโฟลเดอร์และไฟล์บีบอัด (`.zip`)

---

## 1. เริ่มอ่านที่ไหน? (Quick Start สำหรับทีมและอาจารย์ที่ปรึกษา)

| ลำดับ | โฟลเดอร์ / ไฟล์สำคัญ | วัตถุประสงค์การใช้งาน |
|---|---|---|
| **1** | [`00_v1.4_FINAL_เอกสารล่าสุด/01_FINAL_TH/`](00_v1.4_FINAL_เอกสารล่าสุด/01_FINAL_TH/) | **ชุดเอกสารหลักฉบับล่าสุดของทีม (8 ไฟล์ `.md` + 1 ไฟล์ `.xlsx` + `diagrams/`)** — ใช้สำหรับสอบข้อเสนอ, พัฒนา R1–R3 และตรวจรับ |
| **2** | [`00_v1.4_FINAL_เอกสารล่าสุด/01_FINAL_TH/InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md`](00_v1.4_FINAL_เอกสารล่าสุด/01_FINAL_TH/InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md) | บทที่ 1 บทนำ, คำถามวิจัย RQ1–RQ3, ขอบเขต 1 ปี (`R1–R3`) และโครงสร้างทีม 5 คน |
| **3** | [`00_v1.4_FINAL_เอกสารล่าสุด/01_FINAL_TH/InterviewX_SRS_v1.4_CANDIDATE_TH.md`](00_v1.4_FINAL_เอกสารล่าสุด/01_FINAL_TH/InterviewX_SRS_v1.4_CANDIDATE_TH.md) | ข้อกำหนดซอฟต์แวร์ (SRS) ฉบับสมบูรณ์ 43 FRs / 24 NFRs / 33 RBAC + Sequence Diagrams |
| **4** | [`00_v1.4_FINAL_เอกสารล่าสุด/01_FINAL_TH/InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx`](00_v1.4_FINAL_เอกสารล่าสุด/01_FINAL_TH/InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx) | สมุดงานใช้งานจริง 6 แผ่นงาน (`SCOPE / FR / NFR / RBAC / RTM / CHANGE_LOG`) |
| **5** | [`00_v1.4_FINAL_เอกสารล่าสุด/02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md`](00_v1.4_FINAL_เอกสารล่าสุด/02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md) | เอกสารสรุปมติ `OD/AOD` และตารางลงนามอนุมัติสำหรับอาจารย์ที่ปรึกษา |

---

## 2. สรุปทิศทางโครงการที่ตรึงใน `v1.4 FINAL`

- **กลุ่มเป้าหมายหลัก (`OD-01`):** `General Software Engineer Internship — Fundamental Level` (วิศวกรซอฟต์แวร์ฝึกงาน ระดับพื้นฐาน · คลัง `50` ข้อ `10/15/10/15`)
- **แผนส่งมอบ 1 ปี 3 ระยะบน Responsive Web (`42 FRs`):**
  - **R1 Core (`17 FRs` · ม.ค.–พ.ค. 70):** Web + Text AI (`Typhoon 2` บน Colab GPU + `ngrok`), 5-Role RBAC, Outbox/BullMQ, PDPA DSR, Quota Guard
  - **R2 (`9` รหัสใหม่ + ขยาย R1 · พ.ค.–ก.ค. 70):** Cloud GPU Adapter (`FR38` Monetary Budget), เสียง/STT (`FR05-V/05.1/10/16`), Multi-difficulty, จับเวลา, ไวยากรณ์อังกฤษ, ตัวอย่างคำตอบ, Skill Radar, Guest Trial (`UC01`), UI 2 ภาษา และ Admin CMS
  - **R3 (`16` รหัสใหม่ · ก.ค.–ก.ย. 70):** เชิงพาณิชย์ทดสอบผ่าน **Payment Gateway Sandbox / Test Mode** (`FR19–FR31` ไม่รับชำระเงินจริง) และ Researcher Portal (`FR18, FR18.1, FR32.1`)
  - **Stretch Bonus นอกข้อผูกพันหลัก 1 ปี (`OD-02`):** `FR15-M` (Native Mobile) ทำต่อเฉพาะเมื่อ `R1–R3` และงานวิจัย `RQ1–RQ3` (A/B/C + SUS) เสร็จสมบูรณ์และมีเวลาเหลือ
- **AI & DataHub (`AOD-06`, `AOD-09`):** ใช้ **Typhoon 2** (เทียบขนาด 8B กับรุ่นเบากว่าแบบออฟไลน์ใน **InterviewX DataHub** ซึ่งไม่เป็น Runtime Dependency ของระบบหลัก)
- **โครงสร้างทีมแบบ Dual Leadership (5 คน):**
  1. `นายนรงศ์ศักดิ์ ภูมิประเสริฐ (674259009)` — PM & Tech Lead (Architecture, AI/FastAPI, Typhoon 2, DataHub Eval, DevOps)
  2. `นายสมหมาย สุภาวงค์ (674259024)` — Deputy PM & UX/UI / Frontend Lead (Next.js, WCAG 2.2 AA, Core/R2/R3 UI)
  3. `นายกิติกร เทศธรรม (674259003)` — Fullstack (Auth, RBAC, Governance, PDPA/DSR, Content, R2 CMS, R3 Portal/Packages + Frontend Support + Docker Backup)
  4. `นายจิรเมธ วงษ์กัณหา (674259004)` — Fullstack (Interview Engine, Outbox/BullMQ, Quota, R2 Timed/Cloud Budget, R3 Billing Sandbox + Frontend Support)
  5. `นายณัฐพล กลิ่นจุ่น (674259006)` — BA, QA, Data Curator, Project Coordinator & Documentation

---

## 3. โครงสร้างโฟลเดอร์ทั้งหมดในชุดสำรอง (`00`–`07`)

| โฟลเดอร์ | รายละเอียดเนื้อหา | สถานะ |
|---|---|---|
| [`00_v1.4_FINAL_เอกสารล่าสุด/`](00_v1.4_FINAL_เอกสารล่าสุด/) | คัดลอกครบชุดจาก `docs/04_Proposal_Readiness_v1.4/` แบ่ง 5 หมวดย่อย (`01_FINAL_TH`, `02_Governance_and_Approval_TH`, `03_Audit_and_Review_Reports_TH`, `04_Archive_Superseded_and_Full_Workbook_TH`, `05_English_Reference`) | **ACTIVE BASELINE (`v1.4 FINAL`)** |
| [`01_Official_Deliverables_เอกสารส่งมอบทางการ/`](01_Official_Deliverables_เอกสารส่งมอบทางการ/) | เอกสารส่งมอบย้อนหลังรุ่น v1.1–v1.2 (`.docx`, `.pdf`, `.xlsx`, `.md`) | Historical Archive (`v1.1–v1.2`) |
| [`02_Research_and_Survey_งานวิจัยและผลสำรวจ/`](02_Research_and_Survey_งานวิจัยและผลสำรวจ/) | เล่มข้อเสนอ v1.3 (`FINAL.docx/.pdf`), ข้อมูลแบบสำรวจ 102 คน (`.csv/.xlsx`) และผลวิเคราะห์ | Research Reference Archive |
| [`03_Architecture_and_Diagrams_สถาปัตยกรรมและไดอะแกรม/`](03_Architecture_and_Diagrams_สถาปัตยกรรมและไดอะแกรม/) | แผนภาพ `.mmd`, `.drawio`, `.svg`, `.png` และเอกสารรวมแผนภาพรุ่นก่อน | Architecture Archive |
| [`04_Contracts_and_Database_สัญญาAPIและฐานข้อมูล/`](04_Contracts_and_Database_สัญญาAPIและฐานข้อมูล/) | สัญญา `public-v1.openapi.yaml`, `internal-evaluation.openapi.yaml`, `001_core.sql`, `002_r3_services.sql`, `physical-erd.md` | API & Schema Contracts |
| [`05_Project_Management_การบริหารโครงการ/`](05_Project_Management_การบริหารโครงการ/) | เอกสารบริหารโครงการ, Sprint Alignment และ Role Ownership รุ่น v1.1–v1.2 | Management Archive |
| [`06_System_Context_and_Rules_บริบทระบบและกฎสถาปัตยกรรม/`](06_System_Context_and_Rules_บริบทระบบและกฎสถาปัตยกรรม/) | ชุดคู่มือล่าสุดจากรากโปรเจ็กต์ (`context/*.md`, `AGENTS.md`, `SYSTEM.md`, `USER_MANUAL.md`, `README.md`) — *ไม่รวมไฟล์ความลับ/.env* | Refreshed (`2026-12-27`) |
| [`07_Brand_Assets_อัตลักษณ์แบรนด์/`](07_Brand_Assets_อัตลักษณ์แบรนด์/) | ไฟล์โลโก้และอัตลักษณ์แบรนด์ InterviewX จาก `InterviewX_Brand_Assets/` | Refreshed (`2026-12-27`) |

---

## 4. ค่าตรวจสอบความถูกต้องไฟล์ Excel สำคัญ (`SHA-256`)

- `00_v1.4_FINAL_เอกสารล่าสุด/01_FINAL_TH/InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx`  
  `9386c62da5d3d571172da8affe579908edbf19ee99245614d89a2192a5693432`
- `00_v1.4_FINAL_เอกสารล่าสุด/04_Archive_Superseded_and_Full_Workbook_TH/InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE_TH.xlsx`  
  `3ecc11bc416311a21291c98760a8f5b9b78ece6c102f21b9c8d354fb44333451`

---

## 5. วิธีอัปโหลดขึ้น Google Drive

1. **อัปโหลดแบบโฟลเดอร์ (แนะนำสำหรับเปิดดูไฟล์ได้ทันทีบน Drive):** ลากโฟลเดอร์ `InterviewX_GoogleDrive_Backup/` ทั้งโฟลเดอร์ขึ้น Google Drive เพื่อให้เปิดอ่าน `.xlsx`, `.pdf`, `.md` และรูปภาพแผนภาพได้โดยตรง
2. **อัปโหลดแบบไฟล์เดียว (สำหรับสำรอง/ส่งมอบ):** อัปโหลดไฟล์ `InterviewX_GoogleDrive_Backup_20261227_v1.4.zip` ที่สร้างคู่กันไว้ที่รากโปรเจ็กต์ (คงไฟล์เดิม `InterviewX_GoogleDrive_Backup_20261124.zip` แยกไว้ต่างหาก)
