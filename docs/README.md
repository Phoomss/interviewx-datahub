# InterviewX Documentation Index (`docs/`)

> **คำแนะนำการใช้งาน:** เอกสารชุดหลักฉบับล่าสุดอยู่ที่ **`04_Proposal_Readiness_v1.4/`** (สถานะ **v1.4 FINAL — Ready for Sign-off**) ส่วนเอกสารร่างเดิม v1.3 (`03_*`) และเอกสารต้นฉบับ v1.0–v1.2 (`docs-interviex/`) ถูกเก็บรักษาไว้เป็นหลักฐานประวัติศาสตร์โดยไม่แก้ไข

---

## 1. Active v1.4 FINAL Package (`04_Proposal_Readiness_v1.4/`)
ชุดเอกสารหลักฉบับสมบูรณ์ล่าสุด (**Team Signed-off: `27 ธ.ค. 2569`**, รอลงนามอาจารย์ที่ปรึกษา) สำหรับ **Software Engineer Internship — Fundamental Level** ตามแผนส่งมอบครบ **3 ระยะใน 1 ปี (`R1 [17 FRs] → R2 [10 FRs + Cloud/STT/UI] → R3 [15 FRs Payment Sandbox + Researcher Portal]` = 42 FRs บน Responsive Web)** โมเดล **Typhoon 2** (`Colab+ngrok → Cloud`), **DataHub** เป็น Offline Model Evaluation Workbench, และคง `FR15-M` (Native Mobile) เป็น Stretch Bonus ตามมติ `OD-02` — จัดแบ่งเป็น **5 โฟลเดอร์ย่อย** ดูสารบัญรวมได้ที่ [04_Proposal_Readiness_v1.4/README.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/README.md):

- **01 — Proposal, SRS, Diagrams & Research (`01_FINAL_TH/`):**
  - [InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md) *(บทที่ 1 ฉบับรวม FINAL: รวมแผนดำเนินงาน หัวข้อ 1.8 + ขยาย FR/NFR + ต้นทุน/ทรัพยากร Typhoon 2 + เอกสารอ้างอิง + ทีม Dual Leadership)*
  - [InterviewX_SRS_v1.4_CANDIDATE_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/InterviewX_SRS_v1.4_CANDIDATE_TH.md) *(Software Requirements Specification v1.4 FINAL)*
  - [InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md) *(แผนภาพสถาปัตยกรรม 6 แผนภาพและสัญญา API)*
  - [InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md) *(ระเบียบวิธีวิจัย Typhoon 2 + DataHub Eval + A/B/C)*
  - [InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md)
  - [InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md)
  - [InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE_TH.md)
  - [InterviewX_v1.4_Thai_English_Glossary.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/InterviewX_v1.4_Thai_English_Glossary.md)
- **Requirements Workbooks:**
  - [InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/01_FINAL_TH/InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx) *(ฉบับใช้งานจริง `01_FINAL_TH/` — เฉพาะ 6 แผ่นงานล่าสุด เรียง `SCOPE → FR → NFR → RBAC → RTM → CHANGE_LOG`)*
  - [InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE_TH.xlsx](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/04_Archive_Superseded_and_Full_Workbook_TH/InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE_TH.xlsx) *(ฉบับคลังหลักฐานเต็ม `04_Archive_Superseded_and_Full_Workbook_TH/` — 23 แผ่นงาน)*
- **02 — Governance, Decisions & Validation (`02_Governance_and_Approval_TH/`):**
  - [InterviewX_v1.4_Decision_and_Approval_Pack_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md)
  - [InterviewX_v1.4_Open_Decision_Register_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/02_Governance_and_Approval_TH/InterviewX_v1.4_Open_Decision_Register_TH.md)
  - [InterviewX_v1.4_Remaining_Open_Decisions_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/02_Governance_and_Approval_TH/InterviewX_v1.4_Remaining_Open_Decisions_TH.md)
  - [InterviewX_v1.4_Final_Validation_Report_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/02_Governance_and_Approval_TH/InterviewX_v1.4_Final_Validation_Report_TH.md)
- **03–05 — Audit Reports, Archive & English Reference:**
  - `03_Audit_and_Review_Reports_TH/` *(รายงานตรวจสอบ Gate A–B 10 ไฟล์)* · `04_Archive_Superseded_and_Full_Workbook_TH/` *(ร่างบทที่ 1 เดิม 3 ไฟล์ + สมุดงาน 23 แผ่น)* · `05_English_Reference/` *(เอกสารภาษาอังกฤษ 20 ไฟล์)*

---

## 2. Superseded v1.3 Rebaseline Draft (`03_Product_Direction_Rebaseline_v1.3/`)
- ชุดร่างทำงาน v1.3 (**18 ไฟล์** — เช่น [InterviewX_R1_Scope_and_Hidden_Bonus_Playbook_v1.3_DRAFT.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_R1_Scope_and_Hidden_Bonus_Playbook_v1.3_DRAFT.md) และ [InterviewX_SRS_Report_v1.3_DRAFT.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_SRS_Report_v1.3_DRAFT.md)) เก็บไว้เพื่ออ้างอิงประวัติการทำงานและการออกแบบ Feature Flags ภายในทีม

## 3. Superseded Earlier Draft (`03_Scope_Rebaseline_v1.3/`)
- ชุดร่างแรก (**14 ไฟล์** — ข้อเสนอ 3 ตำแหน่ง IT: Frontend/Backend/QA) เก็บไว้เพื่ออ้างอิงประวัติการทำงานก่อนปรับขอบเขต

## 4. Untouched Original Baseline (`docs-interviex/`)
- เอกสารต้นฉบับ v1.0–v1.2 ทั้งหมด (ตรวจสอบ SHA-256 ครบ **20/20 ไฟล์**)
