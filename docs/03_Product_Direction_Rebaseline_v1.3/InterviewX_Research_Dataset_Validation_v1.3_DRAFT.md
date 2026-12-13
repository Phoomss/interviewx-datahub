# แผนการวิจัย ชุดข้อมูล และการทวนสอบโดยผู้เชี่ยวชาญ (Research & Dataset Validation Plan v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — PENDING APPROVAL**  
> **หลักการสำคัญ (Strict Rules #3, #4):** ห้ามสร้างข้อมูลสำรวจ รายชื่อผู้เชี่ยวชาญ ผลการอนุมัติ หรือคะแนน Gold Standard ขึ้นมาเอง

---

## 1. การแยกแยะหลักฐานการสำรวจเดิมกับงานวิจัยใหม่ (Part 4.1)

| ประเภทข้อมูล | สถานะและขอบเขตข้อเท็จจริง | ข้อจำกัด / สิ่งที่ต้องทำต่อ |
|---|---|---|
| **1. Existing Survey Evidence (`n=102`)** | จาก `INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md`: สนับสนุนความต้องการฝึกสัมภาษณ์ทั่วไป (ประหม่า 68.63%, ไม่เคยได้ Feedback 62.75%) | **ไม่พิสูจน์ความต้องการเฉพาะ Software Developer Internship** และ **ไม่พิสูจน์ว่าผู้สมัคร IT ทุกคนมีปัญหา Technical Communication**; คงข้อมูลเดิมไว้ไม่แก้ไข |
| **2. New Focused User Research Needed (`P0`)** | ยังไม่ได้ดำเนินการ — เสนอเก็บข้อมูลกับ SE/CS/IT Students, Internship Candidates, Internship Recruiters, และ Software Engineers ที่สัมภาษณ์ Intern | ต้องทำในระยะ **P0** ก่อน Lock เนื้อหาคำถามและ Rubric R1 |
| **3. Product Assumptions** | นักศึกษาฝึกงานสาย Software ต้องการพัฒนาการอธิบายความรู้ทางเทคนิคเชิงโครงสร้างและได้ประโยชน์จาก Text Feedback + STAR | ต้องทดสอบสมมติฐานใน P0 |
| **4. Research Questions Pending Validation** | (1) หัวข้อ Fundamental Technical ใดสำคัญสุดสำหรับ Intern? (2) Inter-rater Agreement ของ Rubric 5 มิติเป็นเท่าใด? | รอผลวิจัย P0 |

---

## 2. แผนคลังคำถามและโครงสร้าง Knowledge Base (Part 4.3 & 4.4)

### 2.1 Proposed Question Bank Planning Numbers (`FR04` ≥ 50 ข้อ — Planning Only, Not Verified Dataset)
- **General Questions:** 10 ข้อ
- **Behavioral Questions:** 15 ข้อ
- **Situational Questions:** 10 ข้อ
- **Fundamental Technical Questions:** 15 ข้อ
- **รวม:** **50 ข้อ** *(ตัวเลขวางแผนเบื้องต้นเท่านั้น ยังไม่ได้สร้างหรือผ่าน Expert Review)*

### 2.2 โครงสร้าง Metadata ของ Knowledge Base (13 Fields)
ทุกคำถามต้องรองรับ: `Question ID`, `Version`, `Career Stage`, `Question Type`, `Competency`, `Learning Objective`, `Expected Concepts`, `Reference Knowledge`, `Source URL / Document`, `Rubric Version`, `Score Anchors`, `Review Status`, `Reviewer Record`

### 2.3 การแยกประเภทข้อมูลอย่างเคร่งครัด (5 Data Categories — ห้ามปะปนกัน)
1. **Authentic Source Data** (คำถาม/ความรู้จากแหล่งอ้างอิงจริง)
2. **Expert-reviewed Data** (ข้อมูลที่ผู้เชี่ยวชาญตรวจสอบแล้ว)
3. **Human-rated Reference Answers** (คำตอบอ้างอิงที่ให้คะแนนโดยมนุษย์)
4. **AI-generated Outputs** (ผลลัพธ์จาก LLM)
5. **Synthetic Test Data** (ข้อมูลสังเคราะห์สำหรับทดสอบระบบ)

---

## 3. แผนการทวนสอบโดยผู้เชี่ยวชาญ (Expert Validation Protocol — Part 4.5)

- **ขั้นตอนที่เสนอ:** Content Validation → Rubric Validation → Human Rating → Inter-rater Agreement → AI-Human Comparison → Error Analysis → Feedback Quality Evaluation
- **เกณฑ์เดิมที่คงไว้ (`NFR02` from SRS v1.2):** **AI-Human Correlation ≥ 0.70**
- **เกณฑ์ใหม่ที่เสนอ (`Proposed / Pending Approval`):** MAE (≤ 15 บนสเกล 0–100), ICC (Inter-rater Reliability), และ SUS (≥ 70 บน Web) — ทั้งหมดยังไม่มีผลการวัดจริงในขั้นตอนนี้
