# แผนการวิจัย ชุดข้อมูล และการทวนสอบโดยผู้เชี่ยวชาญ (Research & Dataset Validation Plan v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — Ready for Formal Team & Advisor Sign-off**  
> **หลักการสำคัญ (Strict Rules #3, #4):** ห้ามสร้างข้อมูลสำรวจ รายชื่อผู้เชี่ยวชาญ ผลคะแนน Gold Standard หรือผลการอนุมัติขึ้นมาเอง

---

## 1. การแยกแยะหลักฐานที่มีอยู่กับงานวิจัยใหม่ (Part 4.1)

### 1.1 Existing Survey Evidence (`n=102`) — Historical Context Only
อ้างอิงจาก [INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/02_Research_Analysis/survey/INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md):
- **สิ่งที่พิสูจน์แล้ว (ความต้องการทั่วไป):** นักเรียน/นักศึกษา 66.67%, บัณฑิตจบใหม่ 18.63%, ความกังวล/ประหม่า 68.63%, ไม่มั่นใจในการตอบ 63.73%, ไม่เคยได้รับ Feedback หลังสัมภาษณ์จริง 62.75%, เวลาเตรียมตัว ≤ 1 ชม. 63.73%
- **ข้อจำกัดที่ต้องยอมรับอย่างตรงไปตรงมา:**
  1. **ไม่พิสูจน์ความต้องการเฉพาะของ Software Developer Internship** (แบบสอบถามเดิมถามรวมทุกประเภท: งานทั่วไป 64.71%, ศึกษาต่อ 37.25%, ทุน 26.47%)
  2. **ไม่พิสูจน์ว่าผู้สมัครสาย Software/IT ทุกคนมีปัญหา Technical Communication**

### 1.2 New Focused User Research Needed (`P0` Plan)
| กลุ่มเป้าหมายในการเก็บข้อมูล P0 | วิธีเก็บข้อมูลที่เสนอ | ประเด็นวิจัยที่ต้องการคำตอบ |
|---|---|---|
| **1. SE / CS / IT Students & Intern Candidates** | แบบสอบถามเฉพาะกลุ่ม + Semi-structured Interview | ความยากลำบากในการอธิบายโปรเจกต์/โค้ด/Technical Concepts, ประเภทคำถามที่กังวลที่สุด |
| **2. Internship Recruiters / HR Tech** | Expert Interview | เกณฑ์คัดกรอง Software Intern รอบ HR & Behavioral, ความคาดหวังเรื่อง STAR และทัศนคติการเรียนรู้ |
| **3. Software Engineers (Intern Interviewers)** | Expert Interview + Rubric Co-design | หัวข้อ Fundamental Technical ที่ใช้ถาม Intern จริง และน้ำหนัก Rubric 5 มิติที่ยอมรับได้ |

### 1.3 Product Assumptions & Research Questions Pending Validation
- **Assumptions:** นักศึกษาสาย SE/CS/IT ที่เตรียมฝึกงานต้องการฝึกอธิบายความรู้ทางเทคนิคเป็นโครงสร้าง และสามารถปรับปรุงคำตอบได้จริงเมื่อได้รับ Evidence-based Text Feedback + STAR Guidance
- **Research Questions Pending Validation:**
  1. `RQ-1`: สัดส่วนและหัวข้อคำถาม Fundamental Technical ใดที่พบบ่อยที่สุดสำหรับ Software Developer Intern ในบริบทไทย?
  2. `RQ-2`: เมื่อผู้เชี่ยวชาญ 2 คนขึ้นไปให้คะแนนคำตอบด้วย Rubric 5 มิติ ค่า Inter-rater Agreement (ICC / Weighted Kappa) อยู่ในระดับใด?
  3. `RQ-3`: คะแนนจาก AI (FastAPI) มี Correlation กับคะแนนผู้เชี่ยวชาญมนุษย์ `≥ 0.70` ตาม `NFR02` หรือไม่?

---

## 2. แผนโครงสร้างคลังคำถาม R1 (Proposed Question Bank Planning — `FR04` ≥ 50 ข้อ)

> **คำเตือน:** ตัวเลขด้านล่างเป็น **Proposed Planning Numbers** เพื่อการวางแผนเท่านั้น ยังไม่ใช่คลังคำถามที่สร้างเสร็จหรือผ่านการตรวจสอบแล้ว

| ประเภทคำถาม (Question Type) | จำนวนวางแผน | สมรรถนะหลักที่วัด (Target Competencies) | ตัวอย่างหัวข้อ (Planning Scope) | รูปแบบการประเมิน |
|---|:---:|---|---|---|
| **1. General Questions** | **10 ข้อ** | Self-Introduction, Motivation, Learning Mindset, Career Goal | แนะนำตัว, ทำไมอยากฝึกตำแหน่ง Software Intern, โปรเจกต์ที่ภูมิใจที่สุด | Relevance, Structure, Logic, Completeness |
| **2. Behavioral Questions** | **15 ข้อ** | Teamwork, Conflict Resolution, Ownership, Time Management, Receiving Feedback | การทำงานกลุ่มเมื่อเห็นต่าง, การรับมือ Deadline, ข้อผิดพลาดในโปรเจกต์และการแก้ไข | Relevance, Structure (**STAR Guidance**), Logic, Completeness |
| **3. Situational Questions** | **10 ข้อ** | Problem Solving under Ambiguity, Bug Escalation, Requirement Clarification | เมื่อพบ Bug ใกล้ส่งงาน, เมื่อไม่เข้าใจ Requirement จาก Mentor, เมื่อโค้ดพังบน Staging | Relevance, Structure (**STAR/Stepwise**), Logic, Completeness |
| **4. Fundamental Technical** | **15 ข้อ** | Programming Basics, OOP, Data Structures, REST API, SQL/DB, Git, Testing/Debugging | ความต่าง Stack vs Queue, HTTP Methods & Status Codes, SQL JOIN / Index เบื้องต้น, REST vs Stateful, Unit Test คืออะไร | 5 มิติครบ (รวม **Technical Correctness** อิง Reference Knowledge) |
| **รวมทั้งหมด** | **50 ข้อ** | ครอบคลุม Software Developer Intern R1 | *(รอ Expert Validation ใน P0)* | Immutable Rubric Version |

---

## 3. โครงสร้าง Knowledge Base & การแยกประเภทข้อมูล (Part 4.4)

### 3.1 โครงสร้าง Metadata 13 ฟิลด์ต่อ 1 รายการคำถาม
```json
{
  "question_id": "q_intern_tech_001",
  "version": "1.0.0",
  "career_stage": "software_developer_intern",
  "question_type": "fundamental_technical",
  "competency": "REST API & HTTP Semantics",
  "learning_objective": "อธิบายความแตกต่างระหว่าง HTTP Methods (GET/POST/PUT/DELETE) และ Idempotency เบื้องต้นได้",
  "expected_concepts": ["GET safe/idempotent", "POST create non-idempotent", "PUT replace idempotent", "Status codes 200/201/400/404"],
  "reference_knowledge": "สรุปสาระสำคัญจาก RFC 9110 / MDN Web Docs (อ้างอิงที่ผ่าน Expert Review)",
  "source_url_or_document": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods",
  "rubric_version": "rubric_intern_tech_v1.0",
  "score_anchors": {
    "0-25": "ตอบผิดหลักการหรือสับสนความหมาย",
    "26-50": "ระบุชื่อได้บางส่วนแต่อธิบายการใช้งานผิด",
    "51-75": "อธิบายได้ถูกต้องตามหลักการพื้นฐานแต่ขาดตัวอย่างหรือ Edge case",
    "76-100": "อธิบายครบ Expected Concepts ชัดเจน มีตัวอย่างประกอบถูกต้อง"
  },
  "review_status": "pending_expert_review",
  "reviewer_record": { "reviewer_id": null, "reviewed_at": null, "notes": null }
}
```

### 3.2 การแยก 5 ประเภทข้อมูลอย่างเด็ดขาด (ห้ามปะปนกัน)
1. **`Authentic Source Data`:** เอกสารอ้างอิงทางเทคนิคและแนวคำถามจริงจากแหล่งที่น่าเชื่อถือ (เช่น MDN, Textbook, Recruiter input)
2. **`Expert-reviewed Data`:** คำถาม, Reference Knowledge, Expected Concepts และ Rubric ที่ผู้เชี่ยวชาญตรวจและอนุมัติแล้ว
3. **`Human-rated Reference Answers`:** ชุดคำตอบตัวอย่างที่ให้คะแนนโดยผู้เชี่ยวชาญมนุษย์แบบ Blind Rating
4. **`AI-generated Outputs`:** ผลการประเมินและคำแนะนำที่ FastAPI/LLM สร้างขึ้น
5. **`Synthetic Test Data`:** ข้อมูลสังเคราะห์สำหรับใช้รัน Automated Unit/Integration Tests และ K8s Showcase เท่านั้น

---

## 4. ขั้นตอน Expert Validation Protocol (Part 4.5)

1. **Content Validation:** ผู้เชี่ยวชาญตรวจสอบความถูกต้องของโจทย์, `Expected Concepts` และ `Reference Knowledge` (บันทึก `review_status` และ `reviewer_record`)
2. **Rubric Validation:** ทบทวน Score Anchors (0–100) ใน 5 มิติ (`Relevance`, `Structure`, `Logic`, `Completeness`, `Technical Correctness`) ว่าชัดเจนและไม่คลุมเครือ
3. **Blind Human Rating:** ให้ผู้เชี่ยวชาญอย่างน้อย 2 ท่านให้คะแนนชุด Reference Answers โดยไม่เห็นคะแนนจาก AI หรือคะแนนของอีกท่าน
4. **Inter-rater Agreement:** คำนวณความสอดคล้องระหว่างผู้เชี่ยวชาญ (ICC / Weighted Kappa — `Proposed / Pending Approval`)
5. **AI-Human Comparison:** รัน FastAPI AI Service บน Reference Answers ชุดเดียวกัน แล้ววัด **Pearson/Spearman Correlation ≥ 0.70** (เกณฑ์เดิมตาม `NFR02` ใน SRS v1.2); ส่วน MAE (`≤ 15`) เป็น `Proposed / Pending Approval`
6. **Error Analysis:** วิเคราะห์เคสที่ AI ให้คะแนนคลาดเคลื่อนจากมนุษย์เกินเกณฑ์เพื่อปรับ Prompt/Rubric (บันทึกเวอร์ชันใหม่แบบ Immutable)
7. **Feedback Quality Evaluation:** ประเมินว่า Evidence Citation ตรงคำตอบจริง (Zero Hallucination) และ Actionable Suggestions นำไปปรับปรุงคำตอบได้จริง (รวมถึง SUS `≥ 70` — `Proposed`)
