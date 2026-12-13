# 06 — กรอบคุณภาพและธรรมาภิบาลข้อมูล (Data Quality & Governance)

> **สถานะ:** `[PROPOSED]` / `[APPROVAL]`  
> **ฐานอ้างอิงเดิม:** ต่อยอดจาก Stage 6 (`qual-policy-1.0.0`, 9 มิติ) และ Stage 7 (`ready-policy-1.0.0`, 4 Readiness Decisions) ที่ Verify แล้วใน `apps/backend/src/authentic/`

---

## 1. การขยายกรอบคุณภาพเป็น 12 มิติ (Proposed 12 Quality Dimensions)

ระบบเดิมมี 9 มิติใน `authentic-quality-policy.config.ts` (`[VERIFIED]`) สำหรับ Authentic Corpora; สำหรับ InterviewX Specialized Dataset (`DS01–DS06`) เสนอให้จัดวางเป็น **12 Quality Dimensions** ดังนี้:

| # | Quality Dimension | Definition | Validation Method | Metric | Threshold (`[PROPOSED]`) | Failure Conditions | Responsible Reviewer Role | Evidence Required |
|---|---|---|---|---|---|---|---|---|
| **1** | **Source Validity** | แหล่งที่มาต้องถูกต้องตามกฎหมายและ Class (ห้าม Class E) | License Matrix check + Dual-flag verification | `invalid_source_count` | `0` (`100%` valid) | พบ Class E หรือ License ไม่ชัดเจน | `ADMIN` (License Governance) | `AuthenticLicenseReview` + License Snapshot |
| **2** | **Source Traceability** | ทุก record สืบย้อนกลับไปยัง `source_id` / SHA-256 / SME ได้ | Schema check `source_refs[]` non-empty + SHA-256 link | `traceable_record_rate` | `100%` | record ไม่มี `source_refs` หรือ hash ขาด | `ML_ENGINEER` / Automated Gate | `raw_file_sha256` / `source_refs[]` |
| **3** | **Data Completeness** | ฟิลด์บังคับตาม Schema `DS01–DS06` ครบถ้วน | Pydantic v2 Schema Validation | `missing_required_field_rate` | `0%` (critical fields); `< 20%` optional metadata (สอดคล้อง `qual-policy-1.0.0`) | ขาด `question_text`, `expected_concepts`, `role_id` | Automated Gate + `ANNOTATOR` | Validation Report JSON |
| **4** | **Technical Accuracy** | เนื้อหาความรู้เทคนิค, `expected_concepts` และคำตอบอ้างอิงถูกต้องตามหลักวิศวกรรม | **Mandatory Expert Review** (SME ตรวจสอบเทียบ Official Docs) | `sme_accuracy_pass_rate` | `100%` ของรายการที่ Publish | มีข้อมูลเทคนิคผิดพลาดหรือล้าสมัย | `Tech Lead` / `Frontend Lead` / `SME` (ตาม Role) | Signed Expert Review Record |
| **5** | **Question Quality** | คำถามชัดเจน ไม่กำกวม เหมาะสมกับระดับ Internship/Entry-level และวัดผลได้ | Clarity checklist + Automated Language Check (`th`/`en`) + SME Review | `language_fail_rate` / `clarity_pass` | `<= 5%` language fail (เดิม); `100%` SME pass | คำถามกำกวม ยากเกิน Entry-level หรือภาษาปนเป | `ANNOTATOR` + `SME` | `AuthenticRecordQualityFlag` + Review Notes |
| **6** | **Question Duplication** | ไม่ซ้ำซ้อนทั้งแบบ Exact, Lexical (MinHash/TCC) และ Semantic | Stage 3 (`similarity_detector.py`) + Stage 4 (`semantic_intent_analyzer.py`) | `exact_dup_ratio` / `semantic_sim_ratio` | `<= 2%` exact; `<= 15%` lexical/semantic (สอดคล้อง `qual-policy-1.0.0`) | พบคำถามซ้ำเกินเกณฑ์โดยยังไม่ผ่านการคัดกรอง | `ML_ENGINEER` + `ANNOTATOR` | `AuthenticSimilarityPair` records |
| **7** | **Competency Alignment** | คำถามและเนื้อหาผูกกับ `competency_id` และ `role_id` ใน `DS01` ถูกต้อง | Cross-reference check (`DS03.competency_id` in `DS01`) + SME Review | `orphan_competency_count` | `0` | อ้างอิง `competency_id` ที่ไม่มีอยู่ หรือไม่ตรง Role | `ML_ENGINEER` + `SME` | Cross-table Integrity Report |
| **8** | **Rubric Consistency** | เกณฑ์คะแนน `DS04` ตรงกับ 4 มิติของ Core (`0–100`) และ Anchors ไม่ย้อนแย้ง | Schema check 4 dimensions + Inter-rater agreement check | `dimension_schema_match` / Anchor clarity | `100%` schema match | เพิ่ม/ลดมิติโดยไม่มี Change Approval หรือสเกลผิด | `Tech Lead` + `QA/BA` | `rubric.json` validation + Core contract check |
| **9** | **Reference Answer Quality** | คำตอบตัวอย่าง `DS05` ครบ `expected_concepts`, มี `acceptable_alternatives[]` และ STAR (ถ้าเป็น Behavioral) | Structural check + SME Review | `star_completeness` / `alternatives_present` | `>= 1` alternative สำหรับโจทย์เปิด; `100%` SME pass | บังคับคำตอบตายตัวรูปแบบเดียว หรือขาด STAR | `SME` + `ANNOTATOR` | `reference_answers` Review History |
| **10** | **Evaluation Dataset Quality** | ชุด `DS06` มี Human Score ครบ 4 มิติ, แยกจาก Train/Prompt examples เด็ดขาด (No Leakage) | Leakage check + `NFR02` Calibration (`Pearson r`, `MAE`) | `train_eval_overlap` / `r` & `MAE` | `0%` overlap; `r >= 0.70` (หรือ `0.75` รอ `C-01`), `MAE <= 15` | มีข้อสอบรั่วเข้า Prompt/Train หรือยังไม่ผ่าน Expert Score | `Tech Lead` + `QA` | `evaluation_cases` Audit + Calibration Report |
| **11** | **Version Integrity** | เวอร์ชันที่ Freeze/Publish ต้องไม่ถูกแก้ไขย้อนหลัง และมี Hash ตรวจสอบได้ | Merkle SHA-256 + `manifest_integrity_hash` + PG Freeze Trigger | `hash_verification_pass` | `100%` | Hash ไม่ตรง หรือแก้ข้อมูลหลัง Freeze | Automated Gate + `AUDITOR` | Frozen Manifest + `AuditLog` |
| **12** | **License / Usage Compliance** | เคารพขอบเขต Track A (Commercial) vs Track B (Research-Only) และ PDPA (กรณีข้อมูลจริง) | `AuthenticExportEligibilityService` + `AuthorizationDecisionService` | `track_violation_count` | `0` | Track B รั่วเข้า Commercial Export หรือขาด Consent | `ADMIN` + `AUDITOR` | `AuthenticDatasetExport` + `ProcessingAuthorizationLog` |

> **หมายเหตุเรื่อง Threshold:** ค่า `5%` language fail, `2%` exact duplicate, `15%` lexical/semantic similarity และ `20%` missing metadata อ้างอิงตรงจาก `DEFAULT_QUALITY_POLICY` (`qual-policy-1.0.0`) ที่มีอยู่จริงใน Repo `[VERIFIED]` ส่วนเกณฑ์ `r >= 0.70` / `MAE <= 15` อ้างอิง `FR_NFR_RBAC_v1.2` (`[CONFLICT]` กับ `0.75` ใน Survey Report รอตัดสินใจใน `C-01`).

---

## 2. Dataset Lifecycle & State Transition Rules

```text
RAW --> EXTRACTED --> NORMALIZED --> AUTOMATED_VALIDATION
                                          |
                          +---------------+---------------+
                          v                               v
                    NEEDS_REVISION                    VALIDATED
                          |                               |
                          +-----> (Re-normalize)          v
                                                    EXPERT_REVIEW
                                                          |
                                          +---------------+---------------+
                                          v               v               v
                                      REJECTED        APPROVED     PENDING_REVIEW
                                                          |
                                                          v
                                                      PUBLISHED
                                                          |
                                              +-----------+-----------+
                                              v                       v
                                          DEPRECATED              ARCHIVED
```

### กฎเหล็กของ Lifecycle (`[PROPOSED]` สอดคล้อง Stage 6/7)
1. **Automated Validation != Expert Approval:** ระบบอัตโนมัติเปลี่ยนสถานะได้สูงสุดเพียง `VALIDATED` / `REVIEW_REQUIRED` เท่านั้น ห้าม Auto-approve เป็น `APPROVED` หรือ `PUBLISHED`.
2. **Expert Review Accountability:** การอนุมัติ (`APPROVED`) ต้องมี `actorId`, `actorRole`, `comments` และบันทึกใน `AuthenticQualityReviewHistory` (Append-only).
3. **Quality Gate Enforcement:** Dataset ที่ไม่ผ่าน Gate ทั้ง 12 มิติ (หรือมี Blocking Gaps) ห้าม Publish ออกไปยัง InterviewX Core.
4. **Immutability After Publish:** Dataset ที่ `PUBLISHED` / `FROZEN` แล้วห้ามแก้ไขย้อนหลัง หากต้องแก้ต้องออก Version ใหม่ (`MAJOR`/`MINOR`/`PATCH`).

---

## 3. กรอบการตรวจสอบโดยผู้เชี่ยวชาญ (Human / Expert Review Framework)

ขยาย `AssessmentReviewPanel` ในหน้า `/quality` ให้รองรับการตรวจระดับ Record (`DS01–DS06`) ครอบคลุม **7 ประเด็นหลัก**:
1. **Technical Accuracy** — ความถูกต้องเชิงเทคนิค
2. **Question Clarity** — ความชัดเจนของคำถามและระดับความยาก
3. **Competency Alignment** — ความสอดคล้องกับ `role_id` และ `competency_id`
4. **Expected Concepts** — ความครบถ้วนของแนวคิดที่คาดหวัง
5. **Rubric Dimensions** — ความสอดคล้องกับ 4 มิติ (`0–100`)
6. **Score Anchors** — ความชัดเจนของเกณฑ์ให้คะแนนแต่ละช่วง
7. **Reference Answer** — คุณภาพคำตอบตัวอย่าง, STAR components และ `acceptable_alternatives[]`

> **หมายเหตุ:** ห้ามระบุชื่อหรือสถานะผู้เชี่ยวชาญภายนอกโดยไม่มีข้อมูลจริง (`[ASSUMPTION]` — ต้องแต่งตั้ง SMEs อย่างเป็นทางการก่อนเริ่ม Stage C/E).
