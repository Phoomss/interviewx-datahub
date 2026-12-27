# รายงานการปรับเอกสาร InterviewX v1.4 เป็นภาษาไทย (Thai Localization Report)

**ขอบเขตงาน** จัดทำสำเนาภาษาไทยจากฉบับ CANDIDATE และรายงาน v1.4 ที่มีอยู่ในพื้นที่ทำงาน แปลคำอธิบาย หัวข้อ ตาราง ป้ายแผนภาพ และข้อความในแผ่นงานปัจจุบัน โดยรักษาสาระทางเทคนิคและสถานะอนุมัติ เอกสารวิธีวิจัย การประเมิน AI และข้อกำหนดชุดข้อมูลยังเป็นฉบับรวมตามต้นทาง ไม่มีการสร้างข้อกำหนดแยกใหม่หรือออกเอกสาร v1.5

## บัญชีไฟล์และการเชื่อมโยงต้นฉบับ (Localized File Inventory and Source Mapping)

ไฟล์แปลทั้ง 19 ฉบับ Markdown และสมุดงาน 1 ไฟล์ใช้ชื่อเดิมโดยเติม `_TH` ก่อนนามสกุล ตารางแสดงคู่ไฟล์ในไดเรกทอรี Gate B เดียวกัน

| เอกสารต้นฉบับ | สำเนาภาษาไทย |
|---|---|
| [InterviewX_Research_Proposal_Chapter1_v1.4_CANDIDATE.md](../05_English_Reference/InterviewX_Research_Proposal_Chapter1_v1.4_CANDIDATE.md) | [ข้อเสนอ บทที่ 1](../04_Archive_Superseded_and_Full_Workbook_TH/InterviewX_Research_Proposal_Chapter1_v1.4_CANDIDATE_TH.md) |
| [InterviewX_SRS_v1.4_CANDIDATE.md](../05_English_Reference/InterviewX_SRS_v1.4_CANDIDATE.md) | [ข้อกำหนดระบบซอฟต์แวร์](../01_FINAL_TH/InterviewX_SRS_v1.4_CANDIDATE_TH.md) |
| [InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE.xlsx](../05_English_Reference/InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE.xlsx) | [สมุดงาน FR/NFR/RBAC](../04_Archive_Superseded_and_Full_Workbook_TH/InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE_TH.xlsx) |
| [InterviewX_Architecture_Diagrams_v1.4_CANDIDATE.md](../05_English_Reference/InterviewX_Architecture_Diagrams_v1.4_CANDIDATE.md) | [แผนภาพสถาปัตยกรรมและสัญญาการเชื่อมต่อ](../01_FINAL_TH/InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md) |
| [InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE.md](../05_English_Reference/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE.md) | [คู่มือองค์ความรู้หลัก](../01_FINAL_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE_TH.md) |
| [InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE.md](../05_English_Reference/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE.md) | [ขอบเขตหลัก R1 และกลยุทธ์ส่งมอบส่วนเสริม](../01_FINAL_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md) |
| [InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE.md](../05_English_Reference/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE.md) | [ระเบียบวิธีวิจัย การประเมิน AI และข้อกำหนดชุดข้อมูล](../01_FINAL_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md) |
| [InterviewX_Testing_and_Traceability_v1.4_CANDIDATE.md](../05_English_Reference/InterviewX_Testing_and_Traceability_v1.4_CANDIDATE.md) | [การทดสอบและการตรวจสอบย้อนกลับ](../01_FINAL_TH/InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md) |
| [InterviewX_v1.4_Document_Inventory.md](../05_English_Reference/InterviewX_v1.4_Document_Inventory.md) | [บัญชีเอกสาร](./InterviewX_v1.4_Document_Inventory_TH.md) |
| [InterviewX_v1.4_Document_Impact_Matrix.md](../05_English_Reference/InterviewX_v1.4_Document_Impact_Matrix.md) | [เมทริกซ์ผลกระทบเอกสาร](./InterviewX_v1.4_Document_Impact_Matrix_TH.md) |
| [InterviewX_v1.4_Documentation_Audit.md](../05_English_Reference/InterviewX_v1.4_Documentation_Audit.md) | [รายงานตรวจสอบเอกสาร](./InterviewX_v1.4_Documentation_Audit_TH.md) |
| [InterviewX_v1.4_Open_Decision_Register.md](../05_English_Reference/InterviewX_v1.4_Open_Decision_Register.md) | [ทะเบียนประเด็นรอการตัดสินใจ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Open_Decision_Register_TH.md) |
| [InterviewX_v1.4_Proposed_Revision_Plan.md](../05_English_Reference/InterviewX_v1.4_Proposed_Revision_Plan.md) | [แผนแก้ไขเอกสารที่เสนอ](./InterviewX_v1.4_Proposed_Revision_Plan_TH.md) |
| [InterviewX_v1.4_Documentation_Revision_Report.md](../05_English_Reference/InterviewX_v1.4_Documentation_Revision_Report.md) | [รายงานการแก้ไขเอกสาร](./InterviewX_v1.4_Documentation_Revision_Report_TH.md) |
| [InterviewX_v1.4_Cross_Document_Validation_Report.md](../05_English_Reference/InterviewX_v1.4_Cross_Document_Validation_Report.md) | [รายงานตรวจสอบความสอดคล้องระหว่างเอกสาร](./InterviewX_v1.4_Cross_Document_Validation_Report_TH.md) |
| [InterviewX_v1.4_Independent_Documentation_Review.md](../05_English_Reference/InterviewX_v1.4_Independent_Documentation_Review.md) | [รายงานทบทวนเอกสารโดยอิสระ](./InterviewX_v1.4_Independent_Documentation_Review_TH.md) |
| [InterviewX_v1.4_Targeted_Remediation_Report.md](../05_English_Reference/InterviewX_v1.4_Targeted_Remediation_Report.md) | [รายงานการแก้ไขเฉพาะประเด็น](./InterviewX_v1.4_Targeted_Remediation_Report_TH.md) |
| [InterviewX_v1.4_Remaining_Open_Decisions.md](../05_English_Reference/InterviewX_v1.4_Remaining_Open_Decisions.md) | [ประเด็นที่ยังรอการตัดสินใจ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Remaining_Open_Decisions_TH.md) |
| [InterviewX_v1.4_Decision_and_Approval_Pack.md](../05_English_Reference/InterviewX_v1.4_Decision_and_Approval_Pack.md) | [ชุดเอกสารประกอบการตัดสินใจและอนุมัติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md) |
| [InterviewX_v1.4_Final_Validation_Report.md](../05_English_Reference/InterviewX_v1.4_Final_Validation_Report.md) | [รายงานตรวจสอบขั้นสุดท้าย](../02_Governance_and_Approval_TH/InterviewX_v1.4_Final_Validation_Report_TH.md) |

## การเลือกคำศัพท์และการรักษาความหมาย (Terminology and Semantic Preservation)

- ใช้ [อภิธานศัพท์ไทย–อังกฤษ](../01_FINAL_TH/InterviewX_v1.4_Thai_English_Glossary.md) สำหรับคำที่ใช้ซ้ำ เช่น ข้อมูลป้อนกลับโดยอ้างอิงหลักฐาน หลักยึดคะแนน และชุดข้อมูลประเมินที่แยกออกจากชุดพัฒนา คงชื่อผลิตภัณฑ์ เทคโนโลยี รหัสบทบาท ชื่อตารางฐานข้อมูล ชื่อฟิลด์ API จุดเชื่อมต่อ เมธอด HTTP ค่า enum และข้อความคำสั่งตามที่ปรากฏในต้นทางเมื่อทำหน้าที่เป็นตัวระบุ
- เทียบส่วนสำคัญระหว่างข้อเสนอ SRS สถาปัตยกรรม ระเบียบวิธี สมุดงาน และ RTM โดยคง Software Developer Internship-first และขอบเขต General Software Developer Internship — Fundamental Level ที่เสนอ ข้อเสนอ 0–100 การใช้รูบริกรายคำถาม การแยก `null` จากคะแนนศูนย์ การศึกษา A/B/C สิทธิ์ตามความเป็นเจ้าของ และการแยกหลักฐานทดสอบซอฟต์แวร์จากผลวิจัยยังคงเดิม
- คงป้าย `CANDIDATE`, `PENDING`, `GO`, `CONDITIONAL GO` และ `NO-GO` ในบริบทสถานะตามต้นทาง ยืนยันว่างช่องลงนามในเอกสารฉบับเสนอทั้งเจ็ดและสมุดงาน และคงรหัส OD/AOD เดิม 23 รหัส D-M01 ยังคงกำหนด Native Mobile ใน R2 ไม่มีการรับรองหรือแทนที่มติ
- รายงานย้อนหลังกล่าวถึง Mobile ในข้อเสนอ Bonus ขณะที่ D-M01 ระบุ R2 จึงแปลทั้งสองตามบริบทหลักฐานเดิมโดยไม่รวมเป็นมติเดียว เช่นเดียวกับมาตรวัด 0–10 ย้อนหลังและข้อเสนอ 0–100 ในฉบับ CANDIDATE และค่า 800ms/5s ย้อนหลังเทียบกับค่าเป้าหมายที่ยังเสนออยู่ ค่าแฮชและตำแหน่งบรรทัดในรายงานย้อนหลังอ้างถึงไฟล์ที่รายงานเดิมตรวจ
- ปรับลิงก์ภายในไปยังสำเนา `_TH` เมื่อมีคู่เอกสาร ส่วนที่ชี้ไปยังหลักฐานย้อนหลังคงเส้นทางเดิม ใช้จุดอ้างอิงจากหัวข้อภาษาอังกฤษเดิมควบคู่กับหัวข้อไทย ตรวจปลายทางและจุดอ้างอิงในสำเนา Markdown 427 จุด และยืนยันรหัสแถวกับลิงก์หลักฐานในบัญชีเดิม 289 รายการ

## การตรวจสมุดงาน แผนภาพ และหลักฐานย้อนหลัง (Workbook, Diagram and Historical Verification)

| รายการ | ผลตรวจ |
|---|---|
| สมุดงานภาษาไทย | XLSX มี 23 แผ่นงานตามลำดับเดิม แปลข้อความ 1,446 เซลล์ในหกแผ่นงานฉบับเสนอ โดยเปลี่ยนเฉพาะข้อความใน XML ของแผ่นงานเหล่านั้น คงแผ่นงานย้อนหลังทั้ง 17 แผ่นแบบตรงทุกไบต์ |
| รหัสและสูตร | ลำดับ 43 FR, 24 NFR และ 33 RBAC ตรงกัน RTM คง 100 แถวเป็น `PLANNED` และรหัสกรณีทดสอบตรงกัน นิยามสูตร 36 สูตรตรงกับต้นฉบับ สูตรการถ่วงน้ำหนักใน Markdown คงเดิม ตัวเลขในข้อความแปลคงค่าเดิม โดยบางประโยคสลับลำดับการกล่าวถึงรหัสหรือระยะตามภาษาไทย |
| โครงสร้างและการแสดงผล | แพ็กเกจผ่านการตรวจ CRC ชื่อแผ่นงานและพิกัดเซลล์เดิม ส่วนรูปแบบ สี กฎตรวจข้อมูล ตัวกรอง การตรึง การผสาน ช่วงที่ตั้งชื่อ ลิงก์ และรูปแบบตามเงื่อนไขคงเดิมตามโครงสร้างแพ็กเกจ |
| แผนภาพ | เทียบ Mermaid 4 แผนภาพโดยไม่นับข้อความป้าย ตรวจตรงกันด้านรหัสส่วนประกอบ ขอบเขต ลูกศร และลำดับ ไม่มีการปรับแบบระบบ |
| หลักฐานย้อนหลังและ Git | ค่า SHA-256 ตามบัญชีเดิม `/private/tmp/interviewx-audit-original-hashes.txt` ตรงครบ 280 รายการก่อนและหลังแปล ไฟล์ต้นทาง Gate B ทั้ง 20 ไฟล์มีแฮชตรงกับก่อนเริ่ม HEAD อยู่ที่ `236becc` รายการแก้ไขเดิมของผู้ใช้คงอยู่ งานนี้เพิ่มไฟล์ยังไม่ติดตาม 22 ไฟล์ (สำเนา 20 ไฟล์ อภิธานศัพท์ และรายงานนี้) โดยไม่มีการแก้ staging หรือตั้ง commit ใหม่ |

## ข้อจำกัด (Limitations)

- ไม่ได้คำนวณสูตรซ้ำใน Excel หรือตรวจแผ่นงานด้วยสายตา แก้เฉพาะข้อความโดยคงความกว้างและความสูงเดิม ดังนั้นการจัดบรรทัดของข้อความไทยที่ยาวขึ้นยังไม่ได้ยืนยัน
- ตรวจไวยากรณ์ส่วนที่คงโครงสร้างของ Mermaid ด้วยการเทียบต้นทาง โดยไม่ได้แสดงผลภาพ แผนภาพย้อนหลังที่ถูกอ้างถึงเท่านั้นยังอยู่ฉบับเดิม
- การตรวจรหัส ตัวเลข สูตร ตาราง และลิงก์เป็นการตรวจเชิงโครงสร้าง ร่วมกับการเทียบความหมายในส่วนสำคัญของฉบับเสนอ รายงานย้อนหลังยังบรรยายข้อค้นพบและเงื่อนไข ณ เวลาของต้นทาง จึงอาจไม่ตรงกับสถานะหลังการแก้ไขในรายงานรุ่นถัดมา
- ไม่ได้ดำเนินการทดสอบระบบ วิจัย ลงมือสร้างระบบ หรือนำมติที่ยังไม่อนุมัติไปใช้ ผลประเมินความพร้อมและข้อจำกัดการวิจัยคงตามรายงานต้นทาง
