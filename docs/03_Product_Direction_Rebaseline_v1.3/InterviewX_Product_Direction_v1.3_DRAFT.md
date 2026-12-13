# InterviewX — Product Direction (v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED (Stage 2 Direction Approved; Awaiting Final Team/Advisor Baseline Sign-off)**  
> **วันที่จัดทำ:** 13 ธันวาคม 2026  
> **หมายเหตุ:** เอกสารนี้กำหนดทิศทางผลิตภัณฑ์ (Product Direction) เพื่อใช้ปรับขอบเขตเอกสาร v1.3 โดยไม่ลบหรือแก้ไขเอกสารต้นฉบับ v1.2

---

## 1. Product Vision `[MODIFIED]`

**InterviewX — AI-Powered Interview Practice & Technical Communication Development Platform for IT & Software Talent**

InterviewX เป็นแพลตฟอร์มฝึกสัมภาษณ์และพัฒนาการสื่อสารความรู้ทางเทคนิค โดยใช้ AI ช่วยจำลองสถานการณ์สัมภาษณ์ ประเมินคำตอบตาม Rubric ที่กำหนด และให้ Feedback ที่อธิบายได้และนำไปปรับปรุงได้จริง

ระบบมุ่งช่วยให้ผู้ใช้:
- อธิบายความรู้ทางเทคนิคได้ชัดเจน
- ถ่ายทอดกระบวนการคิดและเหตุผล
- นำเสนอประสบการณ์และบทบาทของตนเอง
- ตอบคำถามเชิงพฤติกรรมและสถานการณ์
- พัฒนาคำตอบจาก Feedback และการฝึกซ้ำ

> **ขอบเขตจริยธรรมและข้อจำกัดของ Text Interview (Strict Boundary):**  
> **ห้ามกล่าวอ้างว่าระบบวัดบุคลิกภาพ ความมั่นใจ หรือภาษากายได้จาก Text Interview** (แก้ไขข้อขัดแย้ง `C-07` ที่พบใน `08_AI_ML_Engineering/README.md` บรรทัดที่ 49)

---

## 2. Primary MVP Target (R1) `[REDUCED]`

**Software Developer Internship Candidates ONLY**

กลุ่มเป้าหมายหลักในระยะแรก (MVP R1):
- นักศึกษาที่กำลังเตรียมสมัครฝึกงาน
- นักศึกษาสาย Software Engineering, Computer Science หรือสาขาที่เกี่ยวข้อง
- ผู้ที่ต้องการฝึกสัมภาษณ์ตำแหน่ง **Software Developer Intern**

> **หลักการสำคัญ (Strict Rule #12):** MVP ต้องเริ่มจากกลุ่ม **Software Developer Internship** เป็นหลัก ไม่ขยายไปทุกสายอาชีพหรือทุกตำแหน่ง IT ในระยะแรกโดยไม่มีการตัดสินใจและ Validate แยกต่างหาก

---

## 3. Future Career Expansion (Product Vision ระยะยาว — R1.x / Later) `[DEFERRED]`

1. **Entry-level / Junior Software Developer**
2. **IT / Software Admission Interview**
3. **Other IT-related Career Paths**

แต่ละ Career Stage ต้องมีคำถาม วัตถุประสงค์ และ Rubric ที่ผ่านการตรวจสอบความเหมาะสม (Content & Rubric Validation) ก่อนเปิดใช้งาน

---

## 4. Product Scope Classification Standard (9 Statuses)

- **`KEEP`** — คงข้อกำหนดเดิม
- **`MODIFIED`** — ปรับรายละเอียดหรือพฤติกรรม
- **`ADDED`** — เพิ่มข้อกำหนดใหม่
- **`REDUCED`** — ลดขอบเขตให้แคบลง
- **`DEFERRED`** — เลื่อนไป Release ภายหลัง
- **`REMOVED FROM SCOPE`** — ไม่อยู่ใน Product Scope ใหม่ แต่เก็บประวัติเดิมไว้ครบถ้วน
- **`RELEASE CHANGED`** — เปลี่ยน Release จากข้อกำหนดเดิม
- **`PRIORITY CHANGED`** — เปลี่ยนระดับความสำคัญ
- **`PENDING APPROVAL`** — รอการตัดสินใจจากทีม/อาจารย์
