# 03 — การปรับขอบเขตสู่ Single Job Domain (Single Job Domain Rebaseline)

> **สถานะ:** `[PROPOSED]` / `[APPROVAL]`  
> **เป้าหมาย:** ประเมินการเปลี่ยนผ่านจาก *Universal Job Data Collection Platform* ไปสู่ *Software & IT Internship / Entry-level Interview Dataset & Governance Platform* โดยไม่ทำลายข้อมูลและโครงสร้างเดิมที่ทีมพัฒนาไว้แล้ว

---

## 1. การเปรียบเทียบ Domain: Existing vs. Proposed

| เกณฑ์การประเมิน | Existing Domain: Universal Job (15 อุตสาหกรรม / 104 อาชีพ) | Proposed Domain: Software & IT Internship / Entry-level | หลักฐาน & ความเห็นทางสถาปัตยกรรม |
|---|---|---|---|
| **Data Availability** | มี Authentic Track A `44,296` records (`ESCO/O*NET/TPQI/OPM/UK/VA`) แต่เป็นระดับคำอธิบายอาชีพกว้างๆ | ไม่มี Authentic Interview Questions/STAR/Evaluation สำหรับ Software/IT ใน Repo ปัจจุบัน (`0` records) `[VERIFIED]` | `[VERIFIED]` ต้องจัดหา/สร้างชุดข้อมูลใหม่โดยยึดหลัก Authentic + Expert Review |
| **Source Reliability** | สูงมากสำหรับมาตรฐานอาชีพ (Class A/C) แต่ไม่ลงลึกเชิงเทคนิคระดับโค้ด/ระบบ | สามารถอ้างอิง Official Docs (MDN, RFC HTTP, OWASP, SQL/PostgreSQL, ISTQB) และ ESCO/O*NET IT subset | `[PROPOSED]` แหล่งเอกสารเทคนิคทางการมีความน่าเชื่อถือสูงและ License ชัดเจน |
| **Domain Coverage** | กว้างเกินไปสำหรับทีม 5 คน (ครอบคลุมแพทย์ วิศวกรโยธา การโรงแรม ฯลฯ) | โฟกัสเฉพาะกลุ่ม Software & IT ระดับฝึกงาน/จบใหม่ ตรงกับกลุ่มตัวอย่าง Survey 85.30% (นักศึกษา 66.67% + จบใหม่ 18.63%) | `[VERIFIED]` จาก `INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md` ข้อ 1 |
| **Technical Knowledge Coverage** | ตื้น (`interview_banks.py` ใช้ Template `{profession_name}` ซ้ำกันทุกอาชีพ) | ลึกและตรวจสอบได้ (HTTP, REST, SQL, Git, Testing, Debugging, Frontend/Backend Fundamentals) | `[VERIFIED]` จาก `interview_banks.py` (0 occurrences of software/frontend/backend/qa) |
| **Question Quality** | คำถามเชิง HR/พฤติกรรมทั่วไป ไม่สามารถวัดทักษะเขียนโปรแกรมหรือออกแบบระบบ | วัดทั้ง Behavioral/STAR, Fundamental Technical, Role-specific Technical และ Problem-solving | `[PROPOSED]` |
| **Expert Availability** | เป็นไปไม่ได้ที่จะหา SME ครบ 104 อาชีพ | ทีมพัฒนาปัจจุบัน (Tech Lead, Frontend Lead, Fullstack 2 คน, BA/QA) มีความเชี่ยวชาญสาย Software & IT โดยตรง | `[VERIFIED]` จาก `INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2_TeamRevised.md` §11 |
| **Rubric Validation Feasibility** | ยากมาก เพราะคำตอบต่างวิชาชีพมีเกณฑ์ความถูกต้องต่างกัน | ทำได้จริงโดยใช้ 4-Dimension Rubric (`Relevance/Accuracy`, `Structure`, `Logic`, `Completeness`) พร้อม Score Anchors เฉพาะ Software | `[DOCUMENTED]` / `[PROPOSED]` |
| **AI Evaluation Feasibility** | เสี่ยง Hallucination สูงในสาขาเฉพาะทางนอก IT (เช่น แพทย์/กฎหมาย) | สูง — Hosted LLM มีความแม่นยำสูงในโจทย์ Software/IT เมื่อมี Reference Answer & Expected Concepts | `[PROPOSED]` |
| **Implementation Complexity** | สูงมากหากต้อง Maintain 104 อาชีพและ 67 หมวดสัมภาษณ์ | ต่ำกว่าอย่างมีนัยสำคัญเมื่อจำกัด Active Scope เหลือ 2–3 บทบาทหลัก | `[PROPOSED]` |
| **Maintenance Cost** | สูง (ต้องอัปเดต Knowledge Bank กระจายหลายอุตสาหกรรม) | ต่ำและควบคุมได้ง่าย | `[PROPOSED]` |

### ข้อเสนอ Active Domain `[PROPOSED]`
เสนอให้กำหนด **Software & IT Internship / Entry-level Interview** เป็น Active Domain หลักของ DataHub ระยะ MVP โดย **คง Universal Taxonomy และข้อมูล Authentic เดิมไว้แบบ Non-Active (`DEFER`/`HISTORICAL`)** และ **รอการอนุมัติเปลี่ยนขอบเขต R1** จากทีม (`C-04` / `DEC-01`) เนื่องจาก Approved SRS v1.2 เดิมยังระบุหมวดสัมภาษณ์หลายประเภท (งานทั่วไป, ศึกษาต่อ, ทุน, ภาษาอังกฤษ).

---

## 2. การประเมิน Role Scope (Role Scope Assessment)

การประเมินตำแหน่งงานที่เสนอ 3 ตำแหน่ง (`Frontend Developer`, `Backend Developer`, `QA / Software Tester`) อ้างอิงหลักฐานจริงจาก Repository และโครงสร้างทีม:

| Criteria | Frontend Developer | Backend Developer | QA / Software Tester |
|---|---|---|---|
| **Authentic Sources** | `INSUFFICIENT EVIDENCE` ใน Repo (มี Taxonomy `frontend_developer` ใน `seed-data.ts` แต่ยังไม่มี Question/STAR dataset; สามารถอ้างอิง Official Web/HTML/CSS/JS/React docs ได้) | `INSUFFICIENT EVIDENCE` ใน Repo (มี Taxonomy `backend_developer` ใน `seed-data.ts` แต่ยังไม่มี Question/STAR dataset; สามารถอ้างอิง HTTP/REST/SQL/Auth docs ได้) | `INSUFFICIENT EVIDENCE` ใน Repo (**ไม่พบ `qa_software_tester` ใน `seed-data.ts`** — มีเฉพาะ `qa_engineer_mfg` ในกลุ่มโรงงาน/การผลิต) `[VERIFIED]` |
| **Technical Dataset Availability** | `0` curated technical records ใน Repo `[VERIFIED]` | `0` curated technical records ใน Repo `[VERIFIED]` | `0` curated technical records ใน Repo `[VERIFIED]` |
| **Interview Question Availability** | `0` role-specific questions ใน `interview_banks.py` `[VERIFIED]` | `0` role-specific questions ใน `interview_banks.py` `[VERIFIED]` | `0` role-specific questions ใน `interview_banks.py` `[VERIFIED]` |
| **Expert Availability** | **มีพร้อมในทีม** (Frontend Lead: สมหมาย + Fullstack: กิติกร, จิรเมธ) `[VERIFIED]` | **มีพร้อมในทีม** (Tech Lead: นรงศักดิ์ + Fullstack: กิติกร, จิรเมธ) `[VERIFIED]` | **มีบางส่วนในทีม** (BA/QA/Tester: ณัฐพล) `[VERIFIED]` แต่ยังไม่มี SME Rubric Sign-off สำหรับ Software QA Automation |
| **Rubric Feasibility** | **สูง** (วัด UI/State/Browser/Accessibility/STAR ได้ชัดเจน) `[PROPOSED]` | **สูง** (วัด API/DB/Auth/Error Handling/Logic ได้ชัดเจน) `[PROPOSED]` | **ปานกลาง-สูง** (วัด Test Case Design, Bug Triage, Edge Cases ได้ดี ต้องสร้าง Rubric Anchors ใหม่) `[PROPOSED]` |
| **Evaluation Feasibility** | **สูง** (Text-based R1 เหมาะกับการอธิบาย Component, Async, HTTP, State) `[PROPOSED]` | **สูง** (Text-based R1 เหมาะกับการอธิบาย REST, SQL, Transaction, Security) `[PROPOSED]` | **สูง** (Text-based R1 เหมาะกับการเขียน Test Scenarios & Root Cause Analysis) `[PROPOSED]` |
| **MVP Complexity** | ต่ำ-ปานกลาง | ต่ำ-ปานกลาง | ปานกลาง (ต้องเพิ่ม Taxonomy `qa_software_tester` + เตรียม SME Calibration) |
| **Recommendation** | **INCLUDE IN MVP (Wave 1)** | **INCLUDE IN MVP (Wave 1)** | **DEFER TO WAVE 1.5 (หลังเพิ่ม Taxonomy & SME Sign-off)** |

### เปรียบเทียบทางเลือกขอบเขต MVP (Role MVP Options)

| ทางเลือก | ขอบเขตตำแหน่งงาน | ข้อดี (Pros) | ข้อเสีย / ความเสี่ยง (Cons / Risks) | คำแนะนำ |
|---|---|---|---|---|
| **Option 1: Single Role MVP** | เฉพาะ `Backend Developer` (หรือ `Frontend Developer`) | โฟกัสสูงสุด, ปริมาณข้อมูลที่ต้อง Review น้อยที่สุด, ทดสอบ `NFR02` ได้เร็วที่สุด | แคบเกินไปสำหรับการสาธิตหรือใช้งานจริงของนักศึกษาฝึกงานสาย Tech ที่แบ่งเป็น Front/Back ชัดเจน | ไม่แนะนำเป็นเป้าหมายหลัก (ใช้เป็น Pilot Slice ภายใน Sprint ได้) |
| **Option 2: Two-role MVP (Recommended)** | **`Frontend Developer` + `Backend Developer`** + Shared Core CS Fundamentals | ตรงกับความเชี่ยวชาญหลักของทีมพัฒนา 100%, ใช้ `DS02` Shared Core (HTTP, Git, SQL, Debugging, SDLC) ร่วมกันได้, มี Taxonomy อยู่แล้วใน `seed-data.ts` | ต้องเตรียม Expert-reviewed Questions/STAR/Eval Cases สำหรับ 2 บทบาท และยังไม่ครอบคลุมสาย QA ในวันแรก | **`RECOMMENDED`** (`[PROPOSED]`) |
| **Option 3: Three-role MVP** | `Frontend Developer` + `Backend Developer` + `QA / Software Tester` | ครอบคลุมวงจร SDLC ครบ 3 บทบาทตั้งแต่วันแรก | ต้องแก้ `seed-data.ts` เพิ่ม `qa_software_tester` และเพิ่มภาระ Expert Review + Benchmark Calibration ขึ้น ~50% จาก Option 2 | แนะนำเป็น **Wave 1.5** หลัง Wave 1 ผ่าน Gate `NFR02` |

> **หมายเหตุสำหรับตำแหน่งอนาคต (`Future Roles`):** `Full Stack Developer` (มีใน `seed-data.ts`), `Data / IT Analyst` (`data_analyst` มีใน `seed-data.ts`), และ `IT Support` (**ยังไม่มีใน `seed-data.ts`**) ให้จัดอยู่ในสถานะ `FUTURE DOMAIN / DEFER` จนกว่า Two-role MVP จะผ่านเกณฑ์คุณภาพ.

---

## 3. กลยุทธ์การรักษาข้อมูล Universal Job เดิม (Universal Job Data Preservation Strategy)

**กฎเหล็ก:** ห้ามลบ Raw Dataset, Original Source Files, Authentic Records, หรือตาราง Taxonomy ที่มีอยู่เดิม `[VERIFIED]`

### การจำแนกกลุ่มข้อมูลเดิมเป็น 6 สถานะ

| สถานะจำแนก (Classification) | ข้อมูลเดิมในระบบ | การดำเนินการ |
|---|---|---|
| **1. ACTIVE DOMAIN** | `tech` industry + `frontend_developer`, `backend_developer`, `software_engineer` + `career_student`, `career_entry`, `career_junior`, `acad_freshgrad` + `interview_formats` (`behavioral`, `technical`, `situational`, `problem_solving`, `competency_based`) + Authentic subset ที่เกี่ยวกับ Software/IT (`ESCO/O*NET` IT occupations & skills) | `KEEP` / `MODIFY` เพื่อใช้เป็นฐานใน `DS01–DS03` |
| **2. FUTURE DOMAIN** | `fullstack_developer`, `data_analyst`, `devops_engineer`, `cloud_engineer`, `cybersecurity_engineer`, `mobile_developer`, `qa_software_tester` (หลังเพิ่ม), `it_support` (หลังเพิ่ม) | `DEFER` — คงไว้ใน Taxonomy แต่ยังไม่เปิด Active Export ใน Wave 1 |
| **3. HISTORICAL DATA** | `data/authentic/raw/*`, `data/authentic/manifests/*`, `data/authentic/checksums/*`, `authentic_raw_artifacts`, `authentic_dataset_versions` ที่ Freeze แล้ว | `KEEP` — รักษาความสมบูรณ์ของ Provenance และ Audit Trail 100% |
| **4. ARCHIVED DATA** | ข้อมูล Synthetic ตัวอย่างเดิม (`DatasetRecord` ที่สร้างแบบ Universal/Generic) และ `ModelVersion` / `TrainingJob` เก่า (หากมี) | `ARCHIVE` — คงอยู่ใน DB เพื่ออ้างอิง แต่ไม่ส่งออกเข้า InterviewX Core Production |
| **5. NEEDS RECLASSIFICATION** | `SRC-C-OPM-SI-MOSAIC`, `SRC-C-UK-SP`, `SRC-C-VA-PBI` (Structured Interview & Competency Guides) และ `qa_engineer_mfg` (ต้องแยกชัดเจนว่าเป็น Manufacturing ไม่ใช่ Software QA) | `MODIFY` — คัดกรองเฉพาะหลักการ Structured Interview / Behavioral Competencies ที่นำมาปรับใช้กับ IT ได้ |
| **6. NOT RELEVANT TO CURRENT MVP** | อีก 14 อุตสาหกรรมที่ไม่ใช่ Tech (เช่น Healthcare, Agriculture, Construction, Hospitality) และ Real Candidate CVs นอกขอบเขต | `DEFER` / `REMOVE FROM ACTIVE SCOPE` (ไม่ลบออกจาก DB) |

### ตาราง Mapping ระหว่าง Taxonomy เดิม กับ Taxonomy ใหม่

| Existing Category (`seed-data.ts` / `schema.prisma`) | Proposed Category (`DS01–DS04`) | Action | Reason |
|---|---|---|---|
| Universal Job Taxonomy (`15 industries`, `104 professions`) | Software & IT Role Taxonomy (`Active: Frontend, Backend`) | `REDUCE` (Active Filter) | จำกัด Active Domain ให้ลึกและตรวจคุณภาพได้จริง |
| `qa_engineer_mfg` (Manufacturing) | `qa_software_tester` (Tech — Wave 1.5) | `ADD` (ไม่ทับของเดิม) | ป้องกันความสับสนระหว่าง Manufacturing QA กับ Software QA |
| `SeniorityLevel` (`career_student`, `career_entry`, `acad_freshgrad`) | `CareerStage` (`INTERNSHIP`, `ENTRY_LEVEL`, `FRESH_GRAD`) | `MODIFY` (Map/Alias) | ให้ตรงกับกลุ่มเป้าหมาย Internship & Entry-level ของ InterviewX |
| `SkillCategory` (15 หมวด) & `Skill` | `SoftwareCompetency` (`DS01` + `DS02`) | `MODIFY` | จัดกลุ่มใหม่เป็น Core CS/Engineering vs Role-specific Competencies |
| `InterviewFormat` (15 รูปแบบ) | `QuestionType` (`DS03`: Behavioral, Situational, Fundamental Tech, Role-specific Tech, Problem-solving) | `REDUCE` / `MODIFY` | สอดคล้องกับ Text-based Interview R1 ของ InterviewX Core |
| Non-IT Job Data & `SRC-A-TPQI-DATAGO-QUAL` (Non-IT rows) | Future / Historical Domain | `DEFER` | ไม่อยู่ในขอบเขต MVP แต่ต้องเก็บไว้เพื่อความครบถ้วนของ Provenance |
| Original Raw Files & `AuthenticRawArtifact` | Historical / Raw Archive | `KEEP` | รักษาที่มาของข้อมูลและ SHA-256 Auditability |
