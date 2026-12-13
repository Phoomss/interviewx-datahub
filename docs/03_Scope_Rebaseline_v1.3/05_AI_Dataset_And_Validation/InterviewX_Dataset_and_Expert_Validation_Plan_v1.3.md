# แผนชุดข้อมูลและการทวนสอบโดยผู้เชี่ยวชาญ (Dataset and Expert Validation Plan v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL** (3-Role Software/IT Proposal)  
> **หลักการสำคัญ:** ห้ามสร้างคะแนน Expert Score หรือผลการวัดความแม่นยำเท็จขึ้นมาเอง ตัวเลขเป้าหมาย (`NFR02`) คือเกณฑ์ที่ต้องทดสอบจริงในระยะ Validation

---

## 1. เมทริกซ์ชุดข้อมูลสาย Software & IT (3 Roles × 3 Experience Levels)

| ตำแหน่งงาน (R1) | Internship (ฝึกงาน) | Fresh Graduate (จบใหม่) | Entry-level / Junior (0–2 ปี) |
|---|---|---|---|
| **1. Frontend Developer** | HTML/CSS, JS/TS Basics, React Components, Git Basics | State Management, Next.js Routing/SSR, API Fetching, Senior Project | Performance Optimization, Web Accessibility (WCAG), Automated Testing, Architecture |
| **2. Backend Developer** | HTTP/REST Basics, SQL SELECT/JOIN, OOP/Error Handling | Auth/JWT, Relational Schema Design, Transaction Basics, Validation | Concurrency/Idempotency, Caching/Queue, Query Optimization, Security (IDOR/SQLi) |
| **3. QA / Software Tester** | SDLC/STLC, Bug Report Structure, Test Case Basics | Equivalence Partitioning, Boundary Value, API Testing (Postman) | Test Automation (Playwright/Pytest), Regression Strategy, CI Quality Gates |

---

## 2. ประเภทคำถามและ Rubric ตามระดับประสบการณ์ (Question Taxonomy & Rubric)

1. **Technical Knowledge:** วัดความถูกต้องเชิงเทคนิคเทียบกับ Reference Knowledge ของตำแหน่งงานและระดับประสบการณ์
2. **Behavioral Questions:** วัดการทำงานร่วมกัน การรับมือความขัดแย้ง และทัศนคติการเรียนรู้ โดยใช้ **STAR Method (Situation, Task, Action, Result)**
3. **Situational Questions:** วัดการตัดสินใจเมื่อเจอปัญหาหน้างาน (เช่น Bug บน Staging, Requirement ไม่ชัดเจน, Deadline เร่งด่วน)
4. **Role & Level-Specific Rubrics (`FR08`, `FR34`):** 4 มิติหลัก (Relevance, Structure/STAR, Logic/Technical Depth, Completeness) ปรับ Weight ตาม Experience Level และตรึงเวอร์ชันแบบ Immutable ใน `content.rubric_versions` (`NFR21`)
5. **Sample Answers (`FR12` — R2):** เตรียมตัวอย่างคำตอบอ้างอิงโครงสร้าง STAR (ใช้ภายในสำหรับ Expert Calibration และเปิดให้ผู้ใช้ใน R2)

---

## 3. Gold Standard Dataset & Human-in-the-Loop Validation Protocol

1. **การแยกประเภทข้อมูลอย่างเคร่งครัด:** แยก `Authentic Source Data`, `Expert-reviewed Data`, `Human-rated Reference Answers`, `AI-generated Outputs`, และ `Synthetic Test Data` ออกจากกันเด็ดขาด
2. **Pre-Publish Expert Review (`FR34`):** คำถามและ Rubric ทุกชุดต้องผ่านการตรวจสอบโดยผู้เชี่ยวชาญประจำสายงานก่อนเปลี่ยนสถานะเป็น `published`
3. **Blind Expert Scoring Calibration (`NFR02`):** ให้ผู้เชี่ยวชาญอย่างน้อย 2 ท่านประเมินคำตอบใน Gold Standard Dataset โดยไม่เห็นคะแนน AI แล้วคำนวณ Pearson/Spearman Correlation (เป้าหมาย `>= 0.70` ตาม SRS/Excel v1.2; ประเด็น `0.75` รอตัดสินใจใน `OD-04`) และ MAE (`<= 15` บนสเกล `0–100` ตาม `OD-05`)
4. **Post-Launch Appeal & Human Review (`FR36`):** คำร้องอุทธรณ์ส่งเข้าคิว `needs_review` ให้ Admin/Expert ทบทวนและบันทึก Audit Log
5. **หมายเหตุสถานะปัจจุบัน:** **ยังไม่มีผลคะแนน Expert Validation จริงในขั้นตอนนี้**
