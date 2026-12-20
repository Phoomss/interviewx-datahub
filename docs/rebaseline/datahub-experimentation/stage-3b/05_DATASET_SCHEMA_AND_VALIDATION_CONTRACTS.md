# 05 — Dataset Schema & Validation Contracts

> **อ้างอิง:** `R09`, `interview_datasets.py:173`, `language_validator.py:237`, `schema.prisma` (`DS01`–`DS06`, `AuthenticDatasetRecord`, `DatasetRecord`, `Document`), `04_SINGLE_JOB_EXPERIMENT_PROFILE_CONTRACT.md`

---

## 1. การจำแนกประเภท Dataset สำหรับการทดลอง Single Job (11 Candidate Types)

| # | Candidate Dataset Type | Mapping ในโค้ดปัจจุบัน | Classification (Single Job Experiments) | เหตุผลและขอบเขต |
|---|---|---|---|---|
| 1 | **Interview Question** | `DS03` (`interview_question_bank_items`) + Synthetic QA | **`REQUIRED`** | แกนหลักของการสร้างคำถามสัมภาษณ์และการฝึก/ประเมินโมเดล Single Job (`Software Developer Internship`) |
| 2 | **Interview Answer** | `DS05` (`interview_reference_answers`) + Synthetic Answers | **`REQUIRED`** | แกนหลักสำหรับคู่คำถาม-คำตอบและตัวอย่างคำตอบอ้างอิง (ใช้ฝึกและทดสอบการประเมินคำตอบ) |
| 3 | **Rubric Evaluation** | `DS04` (`interview_rubric_anchors`) + `DS06` (`interview_evaluation_cases`) + `interview_flexible_rubrics` | **`REQUIRED`** | แกนหลักสำหรับเกณฑ์ประเมิน 5 มิติ (`v1.3`: `Relevance`, `Structure`, `Logic`, `Completeness`, `Technical Correctness`) |
| 4 | **Explainable Feedback** | `DS06` (`interview_evaluation_cases`) + `InterviewEvaluateResponse` | **`REQUIRED`** | เป้าหมายหลักของ DataHub (`Explainable rubric-based evaluation` ที่มี evidence อ้างอิง) |
| 5 | **Domain Knowledge** | `DS01` (`interview_role_competencies`), `DS02` (`interview_technical_knowledge`), Track A Authentic (`O*NET`, `ESCO`, `OPM`, `UK`, `TPQI`) | **`REQUIRED`** | แหล่ง grounding และโครงสร้างสมรรถนะ/ความรู้เทคนิคเชิงหลักฐาน (Zero-AI authentic + curated domain knowledge) |
| 6 | **Follow-up Question** | `DS03` (`sample_follow_ups`) / Synthetic follow-ups | **`OPTIONAL`** | มีประโยชน์สำหรับการทดลอง multi-turn แต่ไม่ใช่ข้อบังคับของ baseline Stage 3B |
| 7 | **Professional Profile** | `ParsedProfile` (`parsed_profiles`) + Synthetic Profile | **`OPTIONAL`** | ใช้เมื่อทดลองบริบท resume-conditioned interview; ต้องผ่าน PII scrubbing ก่อนใช้งาน |
| 8 | **Resume / CV** | `Document` (`classification=RESUME/CV`) + `PiiVault` | **`OPTIONAL`** | ใช้เป็น input บริบทเท่านั้น (ต้องมี active consent, PII vaulting, และ zero-PII export gate) |
| 9 | **Academic CV** | `Document` (`classification=ACADEMIC_CV`) | **`OPTIONAL`** | สอดคล้องกับกลุ่มเป้าหมายนักศึกษาฝึกงาน (`Internship`) แต่เป็นข้อมูลเสริม |
| 10 | **Portfolio Case Study** | `Document` (`classification=PORTFOLIO`) | **`DEFERRED`** | ยังไม่มี schema/rubric เฉพาะสำหรับ portfolio review ใน Stage 3B |
| 11 | **Supporting Document** | `Document` (`CERTIFICATE` / ทั่วไปใน Universal pipeline) | **`EXISTING_BUT_OUT_OF_SCOPE`** | คงไว้ในระบบเดิมโดยไม่ลบ แต่ไม่นำเข้า Single Job training pipeline |

---

## 2. รายละเอียด Contract สำหรับ Dataset Types ระดับ `REQUIRED`

| Attribute | Interview Question (`DS03`) | Interview Answer (`DS05`) | Rubric Evaluation & Explainable Feedback (`DS04`/`DS06`) | Domain Knowledge (`DS01`/`DS02`/Track A) |
|---|---|---|---|---|
| **Purpose** | ฝึก/ประเมินการตั้งคำถามตรงบทบาทและระดับฝึกงาน | ฝึก/ประเมินคำตอบอ้างอิงและจุดสำคัญ | ฝึก/ประเมินการให้คะแนน 5 มิติพร้อมเหตุผลเชิงหลักฐาน | ใช้เป็น grounding context และโครงสร้าง competency |
| **Input / Output Schema** | `DS03QuestionBankItem` → ChatML/JSONL | `DS05ReferenceAnswer` → ChatML/JSONL | `DS04RubricAnchor`, `DS06EvaluationCase` → JSONL | `DS01RoleCompetency`, `DS02TechnicalKnowledge`, `AuthenticDatasetRecord` |
| **Required Fields** | `question_id`, `role_slug`, `question_text`, `locale`, `competency_tags`, `validation_status` | `reference_id`, `question_id`, `locale`, `reference_answer`, `expected_concepts`, `key_points` | `rubric_version`, `dimensions[5]`, `score_scale`, `evidence_quotes`, `explanation`, `reviewer_provenance` (สำหรับ expert truth) | `source_id`, `sha256`, `track`, `commercial_allowed`, `review_status`, `content` |
| **Validation Rules** | Language policy (`LanguageConsistencyValidator` — แก้ `R09`), dedup check, non-empty text | Language policy, linked `question_id`, non-empty `expected_concepts` | Valid JSON schema, score within declared scale, evidence grounded in answer | SHA-256 pre-parse verification, XML/ZIP Stage 3A bounds, Track A/B isolation |
| **Language** | `th` (หลัก) / `en` (allowlisted technical terms) | `th` / `en` technical terms | `th` / `en` technical terms | `en` (O*NET/ESCO/OPM/UK) + `th` (TPQI/DS01–02) |
| **Job-Profile Link** | `role_slug` / `competency_tags` ผูกกับ `prof-swe-intern-v1.3` (Stage 3C filter) | ผูกผ่าน `question_id` | ผูกผ่าน `rubric_version = v1.3-5dim` | ผูกผ่าน `industry`/`profession`/`skill` taxonomy |
| **Provenance & License** | `source_type` (`AUTHENTIC`/`SYNTHETIC`/`CURATED`), `creator_id != reviewer_id` (SoD) | `prompt_version`, `prompt_hash`, review status | แยกชัด `HUMAN_EXPERT` vs `SYNTHETIC` (ห้ามเอา generated label เป็น expert ground truth) | Immutable raw SHA-256 + `AuthenticLicenseReview` (`TRACK_A_COMMERCIAL` เท่านั้นสำหรับ commercial training) |
| **PII Handling** | Zero PII (`ExportService.stripAndSanitizePII` + `scan_text_for_pii`) | Zero PII | Zero PII | Zero personal PII |
| **Training / Eval Eligibility** | Training: `APPROVED`/`PUBLISHED` + Train split; Eval: Test split | Training: `APPROVED`/`PUBLISHED` + Train split; Eval: Test split | Eval Ground Truth: เฉพาะ `HUMAN_EXPERT` labeled pairs (`DS06`) เท่านั้น | Grounding/RAG context + Domain SFT (`TRACK_A_COMMERCIAL` only) |
| **Rejection Conditions** | `LanguageValidationOutcome.FAIL`, duplicate template, PII detected, `PENDING_REVIEW` | Missing `question_id`, empty answer, PII detected, `LanguageValidationOutcome.FAIL` | Out-of-range score, ungrounded fabricated label, missing rubric scale | SHA-256 mismatch, Track B leakage into Track A, `PENDING_LICENSE_REVIEW`, XML DTD / ZIP bomb |

---

## 3. การแก้ไข Bug สำคัญใน Dataset Validator (`DH-3B-02` / `R09`)

- **ตำแหน่งข้อบกพร่องที่ยืนยันจากโค้ด (`03b77f0`):**
  - `services/ai-service/src/routers/interview_datasets.py:173`: เรียก `LanguageConsistencyValidator.validate_text(text_to_check, target_lang)` (ส่ง 2 positional arguments)
  - `services/ai-service/src/services/language_validator.py:237`: นิยาม `def validate_text(cls, req: LanguageValidationRequest) -> LanguageValidationResult:` (รับ 1 Pydantic model `LanguageValidationRequest`)
  - ผลกระทบ: ทุกการเรียก `POST /internal/v1/interview-datasets/draft` พังด้วย `TypeError` ทันที!
- **แนวทางแก้ไข (`DH-3B-02`):**
  - สร้าง `LanguageValidationRequest(text=text_to_check, target_language=target_lang)` และส่งเข้า `LanguageConsistencyValidator.validate_text(...)`
  - เพิ่ม unit tests ครอบคลุมทั้งกรณี `PASS` (Thai + allowed IT technical terms), `FAIL` (HTTP `422`), และ regression guard ยืนยันไม่เกิด `TypeError`

---

## 4. Diagram 3 — Authentic vs. Synthetic Dataset Separation

```mermaid
flowchart TB
    subgraph Authentic["EXISTING VERIFIED (Zero-AI Authentic Pipeline — Preserved)"]
        RAW["25 Track A Raw Files\n(SHA-256 Verified, Read-Only)"]
        EXT["authentic_extractor.py\n(Stage 3A XML/ZIP Hardened)"]
        TRK_A["Track A Commercial\n(1,923 Records, license_allows_commercial=true)"]
        TRK_B["Track B Research-Only\n(Strictly Isolated; Absent from Repo)"]
        RAW --> EXT --> TRK_A
        EXT -.->|"Isolated Marker Only"| TRK_B
    end

    subgraph Synthetic["EXISTING + PROPOSED STAGE 3B (Synthetic & Domain Pipeline)"]
        SYN["Synthetic & Domain Curated\n(DS01-DS05, SyntheticJob, isSynthetic=true)"]
        VAL["Fixed Language & Schema Validator\n(DH-3B-02: interview_datasets.py:173 Fix)"]
        SYN --> VAL
    end

    subgraph Gate["PROPOSED STAGE 3B EXPORT & TRAINING BOUNDARY"]
        PII["Zero-PII & Consent Eligibility Gate\n(Strip PII + Reject Withdrawn Consents)"]
        TAG["Explicit Provenance Tagging\n(AUTHENTIC vs SYNTHETIC Never Conflated)"]
        SPLIT["Frozen Splits Manifest\n(train.jsonl / val.jsonl / test.jsonl + SHA-256)"]
        TRK_A --> PII
        VAL --> PII
        PII --> TAG --> SPLIT
    end

    TRK_B -.-x|"BLOCKED FROM COMMERCIAL TRAIN"| PII
```
