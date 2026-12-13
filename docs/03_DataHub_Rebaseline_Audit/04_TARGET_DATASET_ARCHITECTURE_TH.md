# 04 — สถาปัตยกรรมชุดข้อมูลเป้าหมาย (Target Dataset Architecture)

> **สถานะ:** `[PROPOSED]` / `[APPROVAL]`  
> **หลักการออกแบบ:** ออกแบบ Logical Dataset Architecture (`DS01–DS06`) ให้ตอบโจทย์ InterviewX Core โดยตรง และ **นำ Governance Backbone เดิม (M1–M4 + Stages 2–7) มาใช้ซ้ำ** เพื่อไม่ให้เกิดระบบซ้ำซ้อน

---

## 1. ภาพรวม Logical Datasets (DS01–DS06) และ Governance Backbone

| Dataset ID | ชื่อ Logical Dataset | วัตถุประสงค์หลักใน InterviewX | รูปแบบ Export | แหล่งที่มาหลัก (Provenance) |
|---|---|---|---|---|
| **DS01** | **Job Role & Competency Dataset** | นิยามตำแหน่งงาน (`Frontend`, `Backend`, `QA` Wave 1.5), ระดับประสบการณ์ และ Competency Matrix | JSON (`role_competencies.json`) | Curated from `Taxonomy` + ESCO/O*NET IT + SME Sign-off |
| **DS02** | **Technical Knowledge Dataset** | ฐานความรู้อ้างอิง แยกชัดเจนระหว่าง `SHARED_CORE` (ใช้ร่วมทุก Role) และ `ROLE_SPECIFIC` | JSONL (`technical_knowledge.jsonl`) | Official Technical Docs (MDN, RFC, OWASP, SQL) + SME Review |
| **DS03** | **Interview Question Bank** | คลังคำถาม 5 ประเภทพร้อม `expected_concepts` และ `follow_up_questions` | JSON (`question_bank.json`) | Curated / LLM-assisted Draft + Mandatory Expert Review |
| **DS04** | **Rubric & Score Anchor Dataset** | เกณฑ์การประเมิน 4 มิติของ InterviewX Core (`0–100`) พร้อม Score Anchors และตัวอย่างหลักฐาน | JSON (`rubric.json`) | InterviewX Core Approved Rubric (`001_core.sql`) + SME Anchors |
| **DS05** | **Reference Answer & STAR Dataset** | แนวทางคำตอบหลายรูปแบบ (`acceptable_alternatives[]`), STAR components และ `common_mistakes[]` | JSONL (`reference_answers.jsonl`) | SME-authored / LLM-drafted + Mandatory Expert Review |
| **DS06** | **AI Evaluation & Human Validation Dataset** | ชุดข้อมูลคำตอบจริง/จำลองที่มีคะแนนจาก Human Expert เพื่อทดสอบ `NFR02` (Correlation & MAE) | JSONL (`evaluation_cases.jsonl`) | Human-scored Evaluation Cases (ห้ามเรียก Gold Standard หากยังไม่ผ่าน Expert Review) |

### การออกแบบ Governance Data (ไม่ซ้ำซ้อนกับระบบเดิม `[PROPOSED]`)
DataHub ปัจจุบันมีตาราง Governance ครบแล้วใน PostgreSQL (`AuthenticDataset`, `AuthenticDatasetSource`, `AuthenticRawArtifact`, `AuthenticDatasetVersion`, `AuthenticQualityAssessment`, `AuthenticQualityReviewHistory`, `AuthenticReadinessEvaluation`, `AuditLog`) `[VERIFIED]`.  
ดังนั้น **เสนอให้ใช้ Governance Layer เดิมเป็น Metadata Backbone ร่วมกัน** โดยเพิ่ม Logical Binding (เช่น `dataset_family: DS01..DS06`) แทนการสร้างตาราง Registry หรือ Audit แยกซ้ำซ้อน.

---

## 2. Logical ERD & Dataset Relationship Design

```mermaid
erDiagram
    DS01_ROLE_COMPETENCY ||--o{ DS02_TECHNICAL_KNOWLEDGE : "maps_competency"
    DS01_ROLE_COMPETENCY ||--o{ DS03_QUESTION_BANK : "targets_role_competency"
    DS02_TECHNICAL_KNOWLEDGE ||--o{ DS03_QUESTION_BANK : "grounds_knowledge"
    DS03_QUESTION_BANK ||--o{ DS05_REFERENCE_ANSWER : "has_reference_answers"
    DS04_RUBRIC_ANCHOR ||--o{ DS03_QUESTION_BANK : "evaluates_with"
    DS03_QUESTION_BANK ||--o{ DS06_EVAL_VALIDATION : "tested_by"
    DS04_RUBRIC_ANCHOR ||--o{ DS06_EVAL_VALIDATION : "scored_under"
    GOVERNANCE_SOURCE_REGISTRY ||--o{ DS01_ROLE_COMPETENCY : "proves_provenance"
    GOVERNANCE_SOURCE_REGISTRY ||--o{ DS02_TECHNICAL_KNOWLEDGE : "proves_provenance"
    GOVERNANCE_VERSION_MANIFEST ||--o{ DS03_QUESTION_BANK : "freezes_version"
    GOVERNANCE_VERSION_MANIFEST ||--o{ DS04_RUBRIC_ANCHOR : "freezes_version"
```

---

## 3. Data Dictionary (DS01–DS06)

### DS01 — Job Role & Competency Dataset
| Field | Type | Required | Description |
|---|---|---|---|
| `role_id` | string | Yes | รหัสบทบาทมาตรฐาน เช่น `ROLE_FRONTEND_DEV`, `ROLE_BACKEND_DEV` |
| `role_name` | string | Yes | ชื่อตำแหน่งงาน |
| `career_stage` | enum | Yes | `INTERNSHIP`, `ENTRY_LEVEL`, `FRESH_GRAD` |
| `job_description` | string | Yes | ขอบเขตงานและความรับผิดชอบระดับเริ่มต้น |
| `competency_id` | string | Yes | รหัสสมรรถนะ เช่น `COMP_API_FUNDAMENTALS` |
| `knowledge_scope` | enum | Yes | `SHARED_CORE` หรือ `ROLE_SPECIFIC` |
| `required_skills` | string[] | Yes | ทักษะที่คาดหวัง |
| `skill_level` | enum | Yes | `FOUNDATIONAL`, `INTERMEDIATE` |
| `source_refs` | object[] | Yes | อ้างอิง `source_id`, URL/URI, SHA-256 |
| `review_status` | enum | Yes | `DRAFT`, `PENDING_REVIEW`, `APPROVED`, `REJECTED` |
| `version` | string | Yes | Semantic version เช่น `1.0.0` |

### DS02 — Technical Knowledge Dataset (`SHARED_CORE` vs `ROLE_SPECIFIC`)
- **หัวข้อ `SHARED_CORE` (ใช้ร่วมทุก Role):** Programming Fundamentals, Data Structures & Algorithms, Database Fundamentals, SQL, REST API, HTTP, Git, SDLC, Software Testing Basics, Debugging, Authentication & Authorization Basics, Web Development Fundamentals.
- **หัวข้อ `ROLE_SPECIFIC`:**
  - *Frontend:* HTML5/Semantic DOM, CSS/Responsive Layout, JavaScript/TypeScript Async, React/Next.js Component & State, Browser Security (XSS/CORS), Web Accessibility.
  - *Backend:* API Design & Validation, Relational Modeling & Indexing, Transactions & Concurrency, Password Hashing/JWT/RBAC, Error Handling & Logging, Queue/Async Jobs.
  - *QA (Wave 1.5):* Test Case Design (Boundary/Equivalence), API Testing, Bug Lifecycle & Triage, Regression & Smoke Testing.
- **Fields หลัก:** `knowledge_id`, `topic_domain`, `scope_type` (`SHARED_CORE` | `ROLE_SPECIFIC`), `applicable_roles[]`, `competency_id`, `summary`, `key_concepts[]`, `misconceptions[]`, `source_refs[]`, `license_track`, `review_status`, `version`.

### DS03 — Interview Question Bank
- **Question Types (`5` ประเภทบังคับ):** `BEHAVIORAL`, `SITUATIONAL`, `FUNDAMENTAL_TECHNICAL`, `ROLE_SPECIFIC_TECHNICAL`, `PROBLEM_SOLVING`.
- **Fields หลัก:** `question_id`, `role_id`, `career_stage`, `question_type`, `competency_id`, `knowledge_refs[]`, `difficulty` (`BASIC` | `INTERMEDIATE` | `CHALLENGING`), `locale` (`th` | `en`), `question_text`, `expected_concepts[]`, `follow_up_questions[]`, `rubric_id`, `source_refs[]`, `review_status`, `version`.

### DS04 — Rubric & Score Anchor Dataset
- **การสอดคล้องกับ InterviewX Core (`[VERIFIED]` จาก `001_core.sql` & `INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2`):**
  - คง **4 มิติหลัก** ของ Core ไว้ตามเดิม: `Relevance/Accuracy`, `Structure`, `Logic`, `Completeness` (สเกล `0–100` ต่อมิติ และคะแนนรวม `0–100`).
  - **ห้ามเพิ่มหรือลด Evaluation Dimensions** โดยไม่มี Change Impact Analysis และความเห็นชอบจาก Tech Lead (`[RULE]`).
- **Fields หลัก:** `rubric_id`, `rubric_version`, `evaluation_dimension`, `dimension_description`, `scoring_scale` (`0-100`), `score_anchors` (ช่วง `0-25`, `26-50`, `51-75`, `76-100`), `evidence_criteria[]`, `examples[]`, `expert_reviewer_role`, `approval_status`.

### DS05 — Reference Answer & STAR Dataset
- **หลักการสำคัญ:** ห้ามกำหนดให้คำตอบตัวอย่างเป็นคำตอบที่ถูกต้องเพียงรูปแบบเดียว — ต้องรองรับ `acceptable_alternatives[]` และแยก `star_components` สำหรับคำถาม Behavioral/Situational.
- **Fields หลัก:** `reference_id`, `question_id`, `locale`, `reference_answer`, `expected_concepts[]`, `key_points[]`, `answer_structure` (`STAR` | `CONCEPT_EXPLANATION` | `TRADEOFF_ANALYSIS`), `star_components` (`situation`, `task`, `action`, `result` — nullable สำหรับ Technical), `acceptable_alternatives[]`, `common_mistakes[]`, `source_refs[]`, `validation_status`, `version`.

### DS06 — AI Evaluation & Human Validation Dataset
- **หลักการสำคัญ:** ข้อมูลที่ยังไม่มี Expert Review **ห้าม** เรียกว่า Gold Standard; ต้องระบุ `validation_status` ชัดเจน (`UNVALIDATED` -> `EXPERT_SCORED` -> `CALIBRATED_BENCHMARK`).
- **Fields หลัก:** `evaluation_case_id`, `question_id`, `candidate_answer`, `rubric_version`, `human_score`, `human_dimension_scores`, `expert_feedback`, `ai_score`, `ai_dimension_scores`, `ai_feedback`, `agreement_metric` (Pearson `r`, MAE), `error_category`, `validation_status`, `evaluation_version`.

---

## 4. ตัวอย่าง Logical Schema (Schema Illustration Only)

> **คำเตือน:** ตัวอย่าง JSON ด้านล่างเป็น **Schema Illustration (`[PROPOSED]`)** เท่านั้น ไม่ใช่ Authentic Dataset หรือ Expert-approved Record.

### ตัวอย่าง DS03 — Question Bank (`question_bank.json`)
```json
{
  "question_id": "SW-TECH-001",
  "role_id": "SHARED_SOFTWARE_ENTRY",
  "career_stage": "INTERNSHIP",
  "question_type": "FUNDAMENTAL_TECHNICAL",
  "competency_id": "COMP_API_FUNDAMENTALS",
  "difficulty": "BASIC",
  "locale": "en",
  "question_text": "Explain the difference between HTTP GET and POST.",
  "expected_concepts": [
    "HTTP method purpose",
    "Request payload vs query parameters",
    "Idempotency and safety semantics",
    "Typical use cases"
  ],
  "follow_up_questions": [
    "Why should sensitive credentials not be sent via GET query parameters?"
  ],
  "source_refs": [],
  "review_status": "PENDING_REVIEW",
  "version": "0.1.0"
}
```

### ตัวอย่าง DS04 — Rubric & Score Anchor (`rubric.json`)
```json
{
  "rubric_id": "RUBRIC-SW-ENTRY-V1",
  "rubric_version": "1.0.0",
  "evaluation_dimension": "Relevance_Accuracy",
  "dimension_description": "ความตรงประเด็นและความถูกต้องทางเทคนิคของคำตอบเทียบกับ Expected Concepts",
  "scoring_scale": "0-100",
  "score_anchors": {
    "0-25": "ตอบไม่ตรงคำถามหรือมีข้อเท็จจริงทางเทคนิคผิดพลาดร้ายแรง",
    "26-50": "เข้าใจแนวคิดบางส่วนแต่ขาดประเด็นหลักหรืออธิบายคลาดเคลื่อน",
    "51-75": "ตอบตรงประเด็นและถูกต้องเป็นส่วนใหญ่ แต่ขาดความลึกหรือกรณีขอบ",
    "76-100": "ตอบครบถ้วน ถูกต้องแม่นยำ ยกตัวอย่างและการใช้งานจริงได้อย่างชัดเจน"
  },
  "evidence_criteria": ["ระบุ quote คำตอบที่ตรง/ผิดกับ expected_concepts"],
  "approval_status": "PENDING_REVIEW"
}
```

---

## 5. Dataset Lifecycle, Versioning & Export Strategy

- **Lifecycle `[PROPOSED]`:** `RAW` -> `EXTRACTED` -> `NORMALIZED` -> `AUTOMATED_VALIDATION` -> `NEEDS_REVISION` / `VALIDATED` -> `EXPERT_REVIEW` -> `APPROVED` -> `PUBLISHED` (และ `REJECTED`, `PENDING_REVIEW`, `DEPRECATED`, `ARCHIVED`).
- **Versioning Strategy:** ใช้ Semantic Versioning (`MAJOR.MINOR.PATCH`) ผูกกับ `content_merkle_sha256` และ Canonical `manifest_integrity_hash` (ต่อยอดจาก `AuthenticSnapshotFreezeService` ที่มีอยู่แล้ว). Dataset ที่ `PUBLISHED` แล้วห้ามแก้ไขย้อนหลัง (Immutable).
- **Source Provenance Strategy:** ทุก Record ใน `DS01–DS05` ต้องมี `source_refs[]` ที่สืบย้อนกลับไปยัง `source_id` / URI / `raw_file_sha256` หรือ SME Author Record ได้เสมอ.
- **Export Format Proposal:** ส่งออกเป็น Bundle มาตรฐาน 7 ไฟล์ (`role_competencies.json`, `technical_knowledge.jsonl`, `question_bank.json`, `rubric.json`, `reference_answers.jsonl`, `evaluation_cases.jsonl`, `dataset_manifest.json`) สำหรับ Import เข้า InterviewX Core.
