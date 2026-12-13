# แผนชุดข้อมูลและการทวนสอบโดยผู้เชี่ยวชาญ (Dataset and Expert Validation Plan v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL**  
> **หลักการสำคัญ:** ห้ามสร้างคะแนน Expert Score หรือผลการวัดความแม่นยำเท็จขึ้นมาเอง ตัวเลขเป้าหมาย (`NFR02`) คือเกณฑ์ที่ต้องทดสอบจริงในระยะ Validation

---

## 1. โครงสร้างชุดข้อมูลสาย Software & IT (3 Roles × 3 Experience Levels)

### 1.1 ตำแหน่งงานและระดับประสบการณ์ใน R1
- **Initial Job Roles (R1):**
  1. **Frontend Developer:** HTML/CSS, JavaScript/TypeScript, React/Next.js, State Management, Web Performance, Accessibility
  2. **Backend Developer:** REST API Design, Database/SQL, Auth/Security, Caching/Queue, Error Handling, System Basics
  3. **QA / Software Tester:** Test Design, Manual/Automated Testing, Bug Lifecycle, API Testing, Edge Cases, SDLC
- **Experience Levels (ปรับความยากและ Rubric ตามระดับ):**
  1. **Internship:** เน้นพื้นฐานทฤษฎี การเรียนรู้ ทัศนคติ โปรเจกต์ในชั้นเรียน
  2. **Fresh Graduate:** เน้นการประยุกต์ใช้ Senior Project การแก้ปัญหาเชิงตรรกะ และการทำงานเป็นทีม
  3. **Entry-level / Junior:** เน้นประสบการณ์ทำงานจริง Production Debugging, Code Quality และ Collaboration

### 1.2 ประเภทคำถาม (Question Bank Taxonomy)
1. **Technical Knowledge:** วัดความเข้าใจเชิงเทคนิคตรงตาม Role และ Level
2. **Behavioral Questions:** วัดพฤติกรรมและการทำงานร่วมกับผู้อื่น (ประเมินด้วย **STAR Method**: Situation, Task, Action, Result)
3. **Situational Questions:** วัดการตัดสินใจเมื่อเจอสถานการณ์จำลองในการทำงาน

---

## 2. Rubric, Sample Answers และ Gold Standard Dataset

- **Role & Level-Specific Rubrics (`FR08`, `FR34`):**
  - คง 4 มิติหลัก (Relevance, Structure/STAR, Logic/Technical Depth, Completeness) โดยปรับน้ำหนักและเกณฑ์คาดหวังตาม `Internship` / `Fresh Graduate` / `Entry-level`
  - ตรึงเวอร์ชันแบบ Immutable ใน `content.rubric_versions` (`NFR21`)
- **Sample Answers (`FR12` — R2):** เก็บตัวอย่างคำตอบอ้างอิงโครงสร้าง STAR สำหรับ R2 (และใช้เป็น Reference ภายในสำหรับ Expert Calibration)
- **Gold Standard Dataset:** สร้างชุดคำตอบตัวอย่างที่ครอบคลุมทั้งคำตอบระดับดี ปานกลาง และต้องปรับปรุง เพื่อใช้ทดสอบความแม่นยำของ AI เทียบกับมนุษย์

---

## 3. กระบวนการทวนสอบโดยมนุษย์ (Human-in-the-Loop & Expert Validation)

1. **Pre-Publish Question & Rubric Review (`FR34`):** คำถามและ Rubric ทุกชุดต้องผ่านการตรวจสอบโดย Expert/Lead ประจำสายงานก่อนเปลี่ยนสถานะจาก `draft` เป็น `published`
2. **Blind Expert Scoring Calibration (`NFR02`):** ให้ผู้เชี่ยวชาญประเมินคำตอบใน Gold Standard Dataset โดยไม่เห็นคะแนน AI แล้วคำนวณค่า Pearson/Spearman Correlation (เป้าหมาย `>= 0.70` หรือ `>= 0.75` ตามมติ `OD-04`) และ MAE (`<= 15` บนสเกล 0–100 ตาม `OD-05`)
3. **Post-Launch Appeal & Review (`FR36`):** คำร้องอุทธรณ์จากผู้ใช้ส่งเข้าคิว `needs_review` ให้ Admin/Expert ทบทวนและบันทึก Audit Trail
4. **หมายเหตุสถานะปัจจุบัน:** **ยังไม่มีผลคะแนน Expert Validation จริงในขั้นตอนนี้** (เป็นแผนการดำเนินงานสำหรับระยะพัฒนาและทดสอบ R1)
