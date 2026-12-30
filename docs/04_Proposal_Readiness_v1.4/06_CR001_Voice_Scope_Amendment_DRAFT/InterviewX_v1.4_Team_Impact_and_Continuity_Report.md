# รายงานผลกระทบต่อทีมและความต่อเนื่องในการดำเนินงาน (Team Impact and Continuity Report — `CR-001`)

| รายการกำกับเอกสาร | รายละเอียด |
|---|---|
| **รหัสเอกสาร** | `IX-v1.4-CR001-TEAM-F` (Deliverable F) |
| **สถานะเอกสาร** | `DRAFT — PENDING PROJECT OWNER REVIEW` |
| **อ้างอิงคำขอเปลี่ยนแปลง** | `CR-001` (`Text-First, Voice-Ready` / `R2 Conditional Enhancement`) |
| **เอกสารแผนงานอ้างอิง** | `InterviewX_Chapter_2_3_Sprint_Plan_TH.md`, `Proposal_Chapter_1 หัวข้อ 1.9`, `Delivery_Strategy หัวข้อ 4.2, 5` |
| **ผู้ประสานงาน** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (PM & Tech Lead) |
| **วันที่จัดทำ** | 2026-12-30 |

---

## 1. หลักการรักษาความต่อเนื่องของทีม (Team Continuity Principles)

1. **ไม่หยุดงานและไม่เริ่มใหม่ (Zero Restart):** สมาชิกทีมทั้ง 5 คนกำลังจัดทำบทที่ 2–3, Diagram, Wireframe/Figma Prototype, Database/API, Test Case และเตรียม Dataset/AI Model ตาม `Baseline v1.4` และ `InterviewX_Chapter_2_3_Sprint_Plan_TH.md` ซึ่งมุ่งเน้นเส้นทางข้อความ R1 เป็นหลักอยู่แล้ว จึง **สามารถทำงานต่อได้ทันทีโดยไม่ต้องรอผลแก้ไขเอกสาร**
2. **นำงานเดิมกลับมาใช้ได้สูงสุด (Maximum Reuse):** Diagram, ERD (`001_core.sql`), OpenAPI Contracts (`public-v1.openapi.yaml`, `internal-evaluation.openapi.yaml`), Test Cases (`TC-001`–`TC-025`, `R2-01`–`R3-04`) และ Prototype R1 **ไม่ต้องสร้างใหม่** เพียงเติมป้ายกำกับสถานะ `R2 Conditional` เมื่อ Stage 8 ได้รับอนุมัติ
3. **ไม่เปลี่ยน Assignee หรือความรับผิดชอบโดยพลการ:** คงโครงสร้าง Dual Leadership และผู้รับผิดชอบโมดูลเดิมทั้ง 5 คน

---

## 2. เมทริกซ์ผลกระทบและการดำเนินงานรายบุคคล (Role-by-Role Continuity Matrix)

| สมาชิกทีมและบทบาท | งานปัจจุบันที่กำลังทำอยู่ | งานที่ใช้ต่อได้โดยไม่ต้องแก้ | ส่วนที่ต้องปรับเฉพาะจุด (เมื่ออนุมัติ CR-001) | ระดับผลกระทบ |
|---|---|---|---|---|
| **นายนรงศ์ศักดิ์ ภูมิประเสริฐ** (`674259009`)<br>*PM & Tech Lead (Architecture, AI & DevOps)* | • เขียนบทที่ 2 (`Sprint Plan`)<br>• คุมสถาปัตยกรรม FastAPI/Typhoon 2 & DataHub Eval<br>• คุมแผนส่งมอบและ Jira | • เนื้อหาบทที่ 2 (Text-based Rubric & Evidence)<br>• FastAPI Evaluation (`internal-evaluation.openapi.yaml`)<br>• DataHub 8B vs รุ่นเบากว่า & Colab/Cloud Adapter | • ทบทวนและพิจารณาอนุมัติ `CR-001` และเกณฑ์ `VG-01`–`VG-08`<br>• เลือก Excel Color Legend (`Option A/B`)<br>• ติด Tag `R2-Conditional-Voice` ใน Jira และเลื่อนการทำ PoC STT ไปทำเมื่อพร้อมเข้า Gate R2 | **Medium** *(งานบริหาร/กำกับ Change Control; งานเทคนิค Text AI ไม่กระทบ)* |
| **นายสมหมาย สุภาวงค์** (`674259024`)<br>*Deputy PM & UX/UI / Frontend Lead* | • ทำ User Flow, Wireframe, Figma Prototype เส้นทาง R1 (`Sprint Plan`)<br>• เตรียมหน้าจอ Responsive Web (`FR15`) | • User Flow และ Figma Prototype เส้นทาง R1 ทั้งหมด (Login → Setup → Text Interview → Waiting/Fail → Result → History)<br>• Design System & WCAG 2.2 AA | • **ไม่ต้องวาด Wireframe Voice เพิ่มในรอบนี้**; หากมีหน้าจอรวม R2 ในสไลด์/เล่มให้ติดป้าย `R2 Conditional (Subject to Approval)` บนปุ่ม/โหมดเสียง | **Low** *(ลดภาระเร่งทำ UI เสียงก่อนเวลา)* |
| **นายกิติกร เทศธรรม** (`674259003`)<br>*Fullstack Developer (Auth, RBAC, Governance & Portal)* | • ทำ Use Case Diagram & ตาราง `UC02`, `UC07` (`Sprint Plan`)<br>• พัฒนา R1 Auth/RBAC/PDPA/DSR/Audit/QBank (`8 FRs`) | • Use Case Diagram `UC02`, `UC07` และงาน R1 ทั้ง 8 FRs (`FR01/02/04/14/17/32/34/35`)<br>• R2 Planned (`FR03, FR12, UC01`) & R3 Portal | • เพิ่มกฎ **Deny-by-Default** สำหรับเส้นทางเสียง `/voice/*` ใน R1 และเมื่อ Voice ยัง `NOT ACTIVATED`<br>• ชะลอการลงโค้ด `FR05.1` (Audio Retention/TTL) และ `NFR18` (Audio ACL) จนกว่าจะผ่าน `VG-01`–`VG-08` | **Low** |
| **นายจิรเมธ วงษ์กัณหา** (`674259004`)<br>*Fullstack Developer (Interview Engine, Worker & Billing Sandbox)* | • ทำ To-be Swimlane & ตาราง `UC04`, `UC06` (`Sprint Plan`)<br>• พัฒนา R1 Engine/Outbox/BullMQ/Quota (`6 FRs`) | • To-be Swimlane, `UC04`, `UC06` และงาน R1 ทั้ง 6 FRs (`FR05/07/33/36/37/38`)<br>• R2 Planned (`FR06, FR07, FR38 Cloud`) & R3 Billing Sandbox | • คง `mode = 'text'` เป็นค่าเริ่มต้น (`FR05` Core Committed)<br>• ชะลอการเปิดสวิตช์ `FR16` (Voice/Mixed) จนกว่าจะผ่าน Gate (โดยไม่ต้องรื้อ `001_core.sql` หรือ BullMQ Worker) | **Low** |
| **นายณัฐพล กลิ่นจุ่น** (`674259006`)<br>*BA, QA, Data Curator & Docs* | • ทำ As-is Swimlane, ตาราง FR/NFR และรวมบทที่ 3 (`Sprint Plan`)<br>• เตรียมคลัง 50 ข้อ & DataHub (`DATA-C01`), คุม RTM | • As-is Swimlane, คลัง 50 ข้อ (`10/15/10/15`), DataHub Dataset, และแผนทดสอบ `TC-001`–`TC-025`<br>• ตาราง `UC02, UC04, UC06, UC07` | • ในบทที่ 3 ตาราง FR/NFR (ภาพรวม) ให้ใส่หมายเหตุระยะ/สถานะ `R2 Conditional` ที่ `FR05-V, FR05.1, FR10, FR16, NFR18`<br>• หลังอนุมัติ `CR-001` (Stage 8): ปรับชุดเอกสาร Candidate & Excel RTM แยกสถานะ `NOT ACTIVATED` สำหรับ `R2-01` | **Medium** *(งานจัดระเบียบเอกสาร/RTM ใน Stage 8 หลังอนุมัติ)* |

---

## 3. แนวทางปฏิบัติสำหรับชิ้นงานที่ทีมกำลังดำเนินการอยู่ในปัจจุบัน

1. **บทที่ 2 และ บทที่ 3 (`InterviewX_Chapter_2_3_Sprint_Plan_TH.md`):**
   - `Sprint Plan` ระบุไว้ถูกต้องแล้วว่า *"เริ่ม Prototype ที่เส้นทางฝึกข้อความ R1 ให้จบก่อน เสียงใน R2..."* จึง **ดำเนินการตาม Sprint 1–2 เดิมได้ 100%**
   - ในตาราง FR/NFR ของบทที่ 3 (ที่ณัฐพลกำลังรวบรวม): ใช้รหัสเดิม (`FR05-V, FR05.1, FR10, FR16, NFR18`) โดยใส่คำกำกับในคอลัมน์ระยะ/หมายเหตุว่า **`R2 Conditional (Subject to Voice Readiness Gate)`**
2. **Use Case Diagram และ Description:**
   - `UC02`, `UC04`, `UC06`, `UC07` ไม่ได้รับผลกระทบใดๆ
   - ในภาพรวม Use Case (`ix-usecase-practice.svg` / บทที่ 3): คงวงรี `UC05 · R2 ฝึกตอบด้วยเสียง` ไว้ได้ เพียงเติมป้าย `(Conditional)` หรือเส้นขอบประ — **ห้ามลบ `UC05` และไม่ต้องวาดแผนภาพใหม่ทั้งชุด**
3. **Database ERD (`001_core.sql`, `physical-erd.md`) และ API (`public-v1.openapi.yaml`):**
   - ใช้งานต่อได้ทันที 100% ใน R1 (ตาราง `privacy.audio_objects` และ `evaluation.speech_metrics` เป็น Optional Extension และสามารถเลื่อนการ Run Migration หรือ Feature Flag ปิดเส้นทาง `/voice/uploads` ไว้ก่อนได้)
4. **Figma Prototype ของสมหมาย:**
   - โฟกัสเฉพาะ R1 Text Flow (ตาม `Sprint Plan`) จนผ่านเกณฑ์ตรวจ Sprint 2 ก่อน

---

## 4. ข้อเสนอการจัดการ Jira Backlog (Non-Disruptive Governance)

*(หมายเหตุ: ไม่พบไฟล์ Jira Export ใน Repository จึงเสนอแนวทางการจัดการแบบไม่รบกวน Backlog เดิม และ **ห้ามแก้ไข Jira จริงโดยไม่ได้รับอนุมัติจาก PM**)*

| ประเภท Issue ใน Jira | การดำเนินการที่เสนอ (รออนุมัติจาก นรงศ์ศักดิ์) | เหตุผล |
|---|---|---|
| **Epics / Stories ของ R1 Core (17 FRs)** | **No Change** — ดำเนินการตาม Sprint Plan ปัจจุบัน | ปกป้อง Velocity และกำหนดส่ง R1 (พ.ค. 2570) |
| **Epics / Stories ของ R2 Planned (5 FRs + Cloud/UI)** | **No Change** — ติด Label `R2-Planned` | ยืนยันความชัดเจนว่า `FR03, FR06, FR09, FR12, FR13` เดินหน้าตามแผน R2 |
| **Epics / Stories ของ R2 Voice (`FR05-V, FR05.1, FR10, FR16, NFR18`)** | • **ห้ามลบ Issue เดิม**<br>• ติด Label `R2-Conditional-Voice`<br>• เพิ่ม Blocked-by Link ไปยัง Gate Task `Voice Readiness Gate (VG-01..VG-08)`<br>• ย้ายจาก Committed R2 Sprint ไปยัง **Conditional R2 Pool** จนกว่า Gate จะได้ผล `GO` | รักษาประวัติการประเมินงาน (Estimation) และ Backlog เดิมไว้ครบ แต่กันไม่ให้ถูกดึงเข้า Sprint โดยพลการ |
| **Spike / PoC Task (`VG-05` STT Feasibility)** | สร้างเป็น 1 Time-boxed Spike Task ในช่วงท้าย R1/ต้น R2 เพื่อเก็บหลักฐานตัดสิน Gate (`GO / NO-GO / PARTIAL GO`) | ใช้ข้อมูลจริงตัดสินใจแทนการเดา |

---

## 5. ทางเลือกที่ลดผลกระทบต่อทีมมากที่สุดและประเด็นที่ต้องตัดสินใจ

### 5.1 เปรียบเทียบทางเลือกในการดำเนินงาน

| ทางเลือก | ข้อดี | ข้อเสีย / ความเสี่ยง | คำแนะนำ |
|---|---|---|---|
| **ทางเลือกที่ 1: Controlled Scope Amendment (`CR-001` — เสนอในรอบนี้)** | • รักษา Baseline v1.4 และประวัติลงนาม 27 ธ.ค. 2569<br>• ไม่ต้องวาด Diagram/ERD/Wireframe ใหม่<br>• ปกป้อง Text-First & งานวิจัย `RQ1–RQ3`<br>• งานบทที่ 2–3 เดินหน้าต่อได้ 100% | ต้องอัปเดตเอกสาร Candidate (`CR001_CANDIDATE`) ใน Stage 8 เฉพาะจุดที่เกี่ยวข้อง | **แนะนำอย่างยิ่ง (Lowest Team Impact)** |
| **ทางเลือกที่ 2: Full Project Rebaseline เป็น v1.5** | ปรับโครงสร้างเอกสารใหม่หมด | ขัดคำสั่ง Governance, ต้องลงนามใหม่ทั้งระบบ, ทำให้ทีมเสียเวลาแก้เอกสารซ้ำซ้อนและหยุดชะงัก | **ไม่แนะนำ (ขัดข้อกำหนด หัวข้อ 6.1)** |
| **ทางเลือกที่ 3: คงเดิมโดยไม่มี `CR-001`** | ไม่ต้องแก้เอกสารใดๆ | `Gate R2` บังคับผ่าน `R2-01` (STT/Audio TTL) โดยอัตโนมัติ เสี่ยงกระทบกำหนดส่ง R3 และงานวิจัยหาก STT ไม่พร้อม | **ไม่แนะนำ (High Delivery Risk)** |

### 5.2 สรุปประเด็นที่ต้องรอการตัดสินใจ (Pending Decisions)

1. **สำหรับ นรงศ์ศักดิ์ (PM & Tech Lead):**
   - พิจารณาอนุมัติ/ปรับปรุงร่าง `CR-001` (`Text-First, Voice-Ready` และยอด `38 Planned + 4 Conditional Voice = 42 Max`)
   - เลือกรูปแบบสีในสมุดงาน Excel (`Option A` สีใหม่ Light Purple `#E1BEE7` ไม่ชน Legend เดิม vs `Option B` สีตาม หัวข้อ 15.3 เฉพาะคอลัมน์ใหม่)
   - ยืนยันการแก้ตัวเลข `17/10/15` → `17/9/16` ใน `Decision_and_Approval_Pack_TH.md`
   - ตัดสินใจว่าจะซิงก์ `InterviewX_ChatGPT_Project_Upload_v1.4/` และ `05_English_Reference/` ใน Stage 8 ด้วยหรือไม่
   - อนุมัติการติด Label/Gate Blocker ใน Jira Backlog จริง
2. **สำหรับคณะผู้จัดทำทั้ง 5 คน:**
   - ทบทวนเกณฑ์ระดับพัฒนา `VG-01`–`VG-08` และเกณฑ์ตรวจรับก่อนเปิดใช้แยกต่างหาก และกำหนดความชัดเจนของ `FR10` (คงไว้ R2 Conditional ตามที่เสนอใน `CR-001` หรือประสงค์จะเปิด CR แยกเพื่อย้ายไป Future)
3. **สำหรับอาจารย์ที่ปรึกษาโครงงาน:**
   - รับทราบยุทธศาสตร์ `Text-First, Voice-Ready` และเกณฑ์ `Voice Readiness Gate` เพื่อยืนยันว่าการเลื่อน Voice (กรณี `NO-GO`) ไม่กระทบเกณฑ์สำเร็จของโครงงานวิจัย `RQ1–RQ3` (ควบคู่กับการรออนุมัติกรอบข้อเสนอและ `AOD-07` IRB เดิม)

## 6. การส่งต่องานเมื่อเปลี่ยนมติระหว่าง Sprint

- **ก่อนประชุม** ผู้ดูแลระบบรวบรวมรายการที่กำลังทำ แยกงาน Text ที่ส่งต่อได้ทันทีออกจากงานที่เรียก STT พร้อมระบุงานที่ใช้ส่วนประกอบร่วมกัน เช่น หน้าส่งคำตอบและคิวประเมิน
- **เมื่อเลื่อน Voice** ฝั่งหน้าจอส่งต้นแบบเส้นทางพิมพ์ให้ QA ฝั่งบริการส่งรายการสิทธิ์และสถานะสวิตช์ ฝั่ง QA ทดสอบการปฏิเสธพร้อมยืนยันว่าผู้ใช้เดิมยังส่งข้อความได้ หากพบปัญหา Text ให้ติดตามในงานหลักต่อไป
- **เมื่อกลับมาพิจารณา** PM เทียบเวลาที่เหลือกับงานตามแผน ตรวจรุ่นของหลักฐานเดิม และยืนยันขอบเขตใหม่กับผู้รับผิดชอบเดิมก่อนจัด Sprint

ตัวอย่างบันทึกส่งต่อที่เสนอให้ใช้ใน Ticket เดิม ได้แก่ รุ่นงาน / ส่วนที่เสร็จ / ส่วนที่พัก / ข้อมูลที่ยังต้องลบ / ผลตรวจ Text / ผู้รับช่วง / ลิงก์มติ / วันที่ทบทวนครั้งถัดไป

