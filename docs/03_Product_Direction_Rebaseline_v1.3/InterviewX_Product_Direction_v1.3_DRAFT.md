# InterviewX — Product Direction (v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED (Stage 2 Direction Approved; Ready for Formal Team & Advisor Baseline Sign-off)**  
> **วันที่จัดทำ:** 13 ธันวาคม 2026  
> **หลักการสำคัญ:** เอกสารนี้กำหนดทิศทางผลิตภัณฑ์ (Product Direction) เพื่อใช้ปรับขอบเขตเอกสาร v1.3 ให้สอดคล้องกันทั้งระบบ โดยไม่ลบ แก้ไข หรือเขียนทับเอกสารต้นฉบับ v1.2

---

## 1. Product Vision & Strategic Positioning `[MODIFIED]`

**InterviewX — AI-Powered Interview Practice & Technical Communication Development Platform for IT & Software Talent**

### 1.1 ปัญหาหลักและแนวทางแก้ไข
จากการทบทวนทิศทางโครงการ พบว่าแพลตฟอร์มฝึกสัมภาษณ์แบบกว้าง (Universal Job) มีความเสี่ยงสูงต่อความคลาดเคลื่อนของเกณฑ์ประเมิน (Rubric) และขาดความลึกของคลังความรู้ (Reference Knowledge) จึงปรับตำแหน่งผลิตภัณฑ์ (Product Positioning) มาสู่การพัฒนาทักษะเฉพาะทางด้าน **การสื่อสารความรู้ทางเทคนิค (Technical Communication Development)** สำหรับสายงาน IT & Software

ระบบมุ่งช่วยให้ผู้ใช้งานพัฒนาสมรรถนะ 5 ด้านหลัก:
1. **อธิบายความรู้ทางเทคนิคได้ชัดเจน:** ถ่ายทอดแนวคิดพื้นฐานทางวิศวกรรมซอฟต์แวร์ (เช่น Data Structures, OOP, REST API, Database, Testing) ด้วยภาษาที่เข้าใจง่ายและแม่นยำ
2. **ถ่ายทอดกระบวนการคิดและเหตุผล (Thought Process & Logic):** อธิบายลำดับขั้นในการแก้ปัญหาและเหตุผลเบื้องหลังการตัดสินใจ (Trade-offs)
3. **นำเสนอประสบการณ์และบทบาทของตนเอง:** เล่าถึงโปรเจกต์ในชั้นเรียน โปรเจกต์จบ หรือการทำงานร่วมกับทีมได้อย่างเป็นระบบ
4. **ตอบคำถามเชิงพฤติกรรมและสถานการณ์ (Behavioral & Situational):** ใช้โครงสร้าง **STAR (Situation, Task, Action, Result)** ในคำถามที่เหมาะสม
5. **พัฒนาคำตอบจาก Feedback และการฝึกซ้ำ:** ใช้ข้อเสนอแนะเชิงหลักฐาน (Evidence-based Feedback) เพื่อปรับปรุงคำตอบในรอบถัดไป

---

## 2. Explicit Evaluation Boundary (สิ่งที่ระบบวัดได้ vs ห้ามกล่าวอ้าง) `[CRITICAL C-07]`

| มิติการประเมิน | สถานะใน Text Interview (R1) | เหตุผลทางวิชาการและวิศวกรรม |
|---|:---:|---|
| **Relevance (ความตรงประเด็น)** | `IN SCOPE (วัดได้)` | ตรวจสอบได้จากข้อความคำตอบเทียบกับ Intent ของคำถาม |
| **Structure (โครงสร้างคำตอบ / STAR)** | `IN SCOPE (วัดได้)` | ตรวจสอบการจัดลำดับและการมีองค์ประกอบ STAR ในคำตอบข้อความ |
| **Logic (ตรรกะและเหตุผล)** | `IN SCOPE (วัดได้)` | ตรวจสอบความสมเหตุสมผลและลำดับการให้เหตุผลในคำตอบ |
| **Completeness (ความครบถ้วน)** | `IN SCOPE (วัดได้)` | ตรวจสอบเทียบกับ `Expected Concepts` ที่กำหนดไว้ใน Knowledge Base |
| **Technical Correctness (ความถูกต้องเชิงเทคนิค)** | `IN SCOPE (วัดได้)` | ตรวจสอบความถูกต้องของข้อความเทคนิคเทียบกับ `Reference Knowledge` |
| **Personality / Confidence / Body Language** | **`OUT OF SCOPE (ห้ามกล่าวอ้าง)`** | **ห้ามกล่าวอ้างว่าระบบวัดบุคลิกภาพ ความมั่นใจ หรือภาษากายได้จาก Text Interview** (แก้ไข `C-07` ใน `08_AI_ML_Engineering/README.md` บรรทัด 49) |

---

## 3. Primary MVP Target vs Future Career Expansion `[REDUCED / DEFERRED]`

### 3.1 Primary MVP Target (R1): **Software Developer Internship Candidates ONLY**
- **Persona หลัก:** นักศึกษาระดับปริญญาตรีชั้นปีที่ 2–4 สาขา Software Engineering (SE), Computer Science (CS), Information Technology (IT) หรือสาขาที่เกี่ยวข้อง ที่กำลังเตรียมตัวสมัคร **ฝึกงาน / สหกิจศึกษาตำแหน่ง Software Developer Intern**
- **เหตุผลเชิงกลยุทธ์:**
  1. จำกัดขอบเขตคลังความรู้ (`Reference Knowledge`) และ Rubric ให้อยู่ในระดับพื้นฐานที่ทีมพัฒนาและผู้เชี่ยวชาญสามารถตรวจสอบความถูกต้องได้จริง 100%
  2. สอดคล้องกับกลุ่มตัวอย่างส่วนใหญ่ใน Survey เดิม (นักเรียน/นักศึกษา 66.67%) แต่ต้องทำ Focused User Research เพิ่มเติมในระยะ **P0** เพื่อยืนยันความต้องการเฉพาะของกลุ่ม Intern จริง

### 3.2 Future Career Expansion (Product Vision ระยะยาว — **R1.x / Later**, ไม่ใช่ MVP)
1. **Entry-level / Junior Software Developer:** ขยายระดับความลึกด้าน Production System, Concurrency, Code Review และ Architecture Basics
2. **IT / Software Admission Interview:** ปรับวัตถุประสงค์เป็นการประเมินแรงจูงใจ พื้นฐานคณิตศาสตร์/ตรรกะ และ Portfolio สำหรับผู้สมัครเข้าศึกษาต่อสาย IT
3. **Other IT-related Career Paths:** เช่น QA / Software Tester, IT Support, Data / IT Analyst, DevOps

> **เงื่อนไขการเปิดใช้แต่ละ Career Stage (Stage Gate):** ห้ามเปิด Career Stage ใหม่จนกว่าจะมี Question Bank, Learning Objective, Reference Knowledge และ Rubric ที่ผ่าน Expert Validation แยกสำหรับระยะนั้นๆ

---

## 4. Product Scope Classification Standard (9 Statuses)

1. **`KEEP`** — คงข้อกำหนดเดิม
2. **`MODIFIED`** — ปรับรายละเอียดหรือพฤติกรรม
3. **`ADDED`** — เพิ่มข้อกำหนดใหม่
4. **`REDUCED`** — ลดขอบเขตให้แคบลง
5. **`DEFERRED`** — เลื่อนไป Release ภายหลัง
6. **`REMOVED FROM SCOPE`** — ไม่อยู่ใน Product Scope ใหม่ แต่เก็บประวัติเดิมไว้ครบถ้วน
7. **`RELEASE CHANGED`** — เปลี่ยน Release จากข้อกำหนดเดิม
8. **`PRIORITY CHANGED`** — เปลี่ยนระดับความสำคัญ
9. **`PENDING APPROVAL`** — รอการตัดสินใจ/ลงนามอนุมัติจากทีมและอาจารย์

---

## 5. ประเด็นเตรียมความพร้อมสำหรับนำเสนอกรรมการ (Committee Defense Q&A)

1. **Q: ทำไมถึงลด Scope จาก Universal Job (หรือ 3 ตำแหน่ง) เหลือ Software Developer Internship เพียงตำแหน่งเดียวใน R1?**  
   **A:** เพื่อป้องกันความเสี่ยงเรื่อง Rubric กว้างเกินไปจนวัดผลไม่แม่นยำ และการมี Reference Knowledge + Expert Validation ที่ตรวจสอบได้จริงสำหรับงานวิจัยระดับปริญญาตรี
2. **Q: Survey เดิม (`n=102`) เพียงพอที่จะสนับสนุน Scope ใหม่หรือไม่?**  
   **A:** ไม่เพียงพอในเชิงเฉพาะทาง Survey เดิมสนับสนุนความต้องการฝึกสัมภาษณ์ทั่วไปเท่านั้น เราจึงเพิ่มระยะ **P0 (Discovery & Research Validation)** เพื่อเก็บข้อมูลเฉพาะกลุ่ม Software Intern, Recruiters และผู้สัมภาษณ์จริงก่อนพัฒนา R1
3. **Q: ทำไมไม่รวม AI Cost Tracking ไปไว้ R3 พร้อม Billing?**  
   **A:** เพราะ R1 มีการเรียก Hosted LLM จริงตั้งแต่ MVP หากไม่ติดตาม Token Usage, Cost/Session, Quota และ Retry Cost ตั้งแต่วันแรกจะไม่สามารถควบคุมงบประมาณโครงการและวิเคราะห์ Unit Economics เพื่อออกแบบแพ็กเกจ R3 ได้
