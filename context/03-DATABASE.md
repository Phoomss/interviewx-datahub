# 03. โครงสร้างฐานข้อมูล (Database Schema & Design)

เอกสารนี้ระบุการออกแบบโครงสร้างฐานข้อมูลเชิงสัมพันธ์ (Relational Database) และโมเดลข้อมูลสำหรับ **InterviewX DataHub** โดยใช้ **PostgreSQL** ร่วมกับ **Prisma ORM** ตามสถาปัตยกรรมใน [`02-ARCHITECTURE.md`](file:///Users/mac/Desktop/interviewx-datahub/context/02-ARCHITECTURE.md)

---

## 1. ยุทธศาสตร์การออกแบบโมเดลข้อมูล (Data Modeling Strategy)

1. **Hybrid Relational & Document Model**:
   - ข้อมูลเชิงสถานะ, การควบคุมสิทธิ์, ความสัมพันธ์, และ Metadata ถูกจัดเก็บในรูปแบบ Normalized Relational Tables เพื่อความสมบูรณ์ของข้อมูล (ACID)
   - ข้อมูลโครงสร้างเรซูเมที่มีความยืดหยุ่นสูง (Dynamic CV Profile เช่น รายการทักษะ, รายละเอียดประสบการณ์การทำงาน, ข้อมูลการศึกษา) และประวัติการสกัด (Provenance Mapping) จัดเก็บในรูปแบบ **JSONB** เพื่อความยืดหยุ่นและรองรับการเปลี่ยนแปลงของโครงสร้างข้อมูล
2. **การแยกเก็บข้อมูลส่วนบุคคล (PII Segregation Pattern)**:
   - ตาราง `PiiVault` ถูกแยกออกจากตาราง `ParsedProfile` อย่างเด็ดขาด เพื่อป้องกันไม่ให้ข้อมูล PII หลุดรอดเข้าไปในกระบวนการเทรนโมเดล (ตามข้อกำหนดใน [`08-SECURITY-PRIVACY.md`](file:///Users/mac/Desktop/interviewx-datahub/context/08-SECURITY-PRIVACY.md))
3. **การแยกข้อมูลสังเคราะห์และข้อมูลจริง (Synthetic vs Real Isolation)**:
   - ตาราง `Document` มีฟิลด์ `is_synthetic` แบบ Boolean ชัดเจน มีดัชนี (Index) สำหรับคัดกรอง และไม่สามารถอัปเดตจาก `true` เป็น `false` ได้

---

## 2. แผนภาพความสัมพันธ์ของข้อมูล (Entity-Relationship Diagram)

```mermaid
erDiagram
    User ||--o{ Document : "uploads"
    User ||--o{ AnnotationReview : "conducts"
    User ||--o{ SyntheticJob : "triggers"
    User ||--o{ DatasetExport : "creates"
    User ||--o{ TrainingJob : "creates"
    User ||--o{ ModelVersion : "approves"
    User ||--o{ AuditLog : "initiates"

    Subject ||--o{ ConsentRecord : "grants"
    Subject ||--o{ Document : "owns"
    Subject ||--o{ PiiVault : "protected_in"

    ConsentRecord ||--o{ Document : "authorizes"
    ConsentRecord ||--o{ ConsentHistory : "tracks"
    ConsentRecord ||--o{ ProcessingAuthorizationLog : "evaluates"

    Document ||--|| ParsedProfile : "has"
    Document ||--o| PiiVault : "contains_pii_for_real_data"
    Document ||--o{ DocumentPage : "has_pages"
    Document ||--o{ DocumentSection : "has_sections"
    Document ||--o{ FieldProvenanceRecord : "tracks_provenance"
    Document ||--o| DocumentQualityValidation : "validated_by"
    Document ||--o{ AnnotationReview : "reviewed_by"
    DatasetExport ||--o{ TrainingJob : "feeds"
    TrainingJob ||--o{ ModelVersion : "produces"

    SyntheticJob ||--o{ Document : "produces"
    SyntheticJob ||--o{ DatasetRecord : "generates"

    User {
        uuid id PK
        string email UK
        string password_hash
        string full_name
        string role "ADMIN | ML_ENGINEER | ANNOTATOR | VIEWER | RESEARCHER | AUDITOR"
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    Subject {
        uuid id PK
        string pseudonymous_id UK "SUBJ-YYYY-XXXX"
        string status "ACTIVE | CONSENT_WITHDRAWN | DELETION_PENDING | DELETED"
        text notes
        timestamp created_at
    }

    ConsentRecord {
        uuid id PK
        string subject_identifier
        uuid subject_ref_id FK
        string consent_version
        string consent_type
        string legal_basis "CONSENT | CONTRACT | LEGAL_OBLIGATION | ..."
        string status "ACTIVE | WITHDRAWN | EXPIRED | SUSPENDED"
        json permitted_purposes
        json permitted_data_categories
        json permitted_processing_activities
        timestamp granted_at
        timestamp expires_at
        timestamp withdrawn_at
        boolean is_active
    }

    Document {
        uuid id PK
        string file_name
        string file_type "PDF | DOCX | PNG | JPG | XLSX | PPTX"
        string checksum_sha256
        int file_size_bytes
        string storage_path "MinIO Key"
        string source_type "SYNTHETIC | REAL_AUTHORIZED | PARTNER"
        boolean is_synthetic
        string status "UPLOADED | PARSING | PARSED | IN_REVIEW | APPROVED | REJECTED | ARCHIVED | PARSE_FAILED"
        string classification "RESUME | CV | ACADEMIC_CV | PORTFOLIO | ..."
        string training_eligibility_status "EXTRACTION_PENDING | AWAITING_REVIEW | APPROVED_FOR_TRAINING | CONSENT_WITHDRAWN | ..."
        uuid subject_ref_id FK
        uuid consent_id FK
        uuid uploaded_by_id FK
        uuid synthetic_job_id FK
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }

    PiiVault {
        uuid id PK
        uuid document_id FK,UK
        string subject_id
        uuid subject_ref_id FK
        json sensitive_data "classification metadata only"
        text encrypted_payload "AES-256-GCM ciphertext"
        string encryption_key_id "vault-master-k1"
        boolean is_purged
        timestamp retention_until
        timestamp created_at
        timestamp updated_at
    }

    ParsedProfile {
        uuid id PK
        uuid document_id FK,UK
        text raw_text
        jsonb structured_data
        jsonb original_extracted_data "immutable AI output"
        jsonb human_corrected_data "human edits"
        boolean is_human_verified
        timestamp verified_at
        uuid verified_by_id
        jsonb provenance
        float confidence_score
        string extractor_version
        timestamp created_at
        timestamp updated_at
    }

    AnnotationReview {
        uuid id PK
        uuid document_id FK
        uuid reviewer_id FK
        string status "APPROVED | REJECTED | NEEDS_CORRECTION"
        jsonb corrections "field diffs and manual edits"
        text review_notes
        timestamp created_at
        timestamp updated_at
    }

    SyntheticJob {
        uuid id PK
        string job_name
        uuid created_by_id FK
        string status "QUEUED | RUNNING | COMPLETED | FAILED"
        int target_count
        int generated_count
        jsonb generation_config "roles, seniority, industries, prompt_template"
        text failure_reason
        timestamp started_at
        timestamp completed_at
        timestamp created_at
    }

    DatasetExport {
        uuid id PK
        string export_name
        uuid created_by_id FK
        string export_format "ALPACA | SHAREGPT | CHATML | EMBEDDING"
        string status "PROCESSING | COMPLETED | FAILED"
        int record_count
        string storage_path "MinIO Export Key"
        jsonb filter_criteria "is_synthetic, skills, roles, min_confidence"
        string dvc_hash
        string mlflow_run_id
        timestamp created_at
        timestamp completed_at
    }

    InterviewFormat {
        uuid id PK
        string key UK
        string name
        string name_th
        text description
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    DatasetRecord {
        uuid id PK
        uuid job_id FK
        string dataset_type "profile | resume | academic_cv | portfolio | supporting_doc | interview_question | interview_answer | rubric_evaluation | feedback | scenario"
        uuid industry_id FK
        uuid profession_id FK
        string interview_category
        string interview_subcategory
        string seniority_level
        string language
        boolean is_synthetic
        jsonb content
        string quality_status "VERIFIED | APPROVED | REJECTED"
        jsonb validation_result
        jsonb metadata
        timestamp created_at
        timestamp updated_at
    }

    AuditLog {
        uuid id PK
        uuid user_id FK
        string action "CREATE | UPDATE | DELETE | EXPORT | CONSENT_REVOKE"
        string entity_name "Document | ParsedProfile | DatasetExport"
        uuid entity_id
        string ip_address
        jsonb payload_diff
        timestamp created_at
    }
```

---

## 3. รายละเอียดตารางและฟิลด์หลัก (Table Specifications)

### 3.1 ตาราง Document
- ทำหน้าที่เป็นตารางศูนย์กลางของประวัติเอกสารเรซูเม
- `storage_path`: ระบุ Bucket และ Object Key ใน MinIO (เช่น `raw-documents/2026/11/uuid.pdf`)
- `is_synthetic`: บังคับค่าเริ่มต้นตามกระบวนการนำเข้า และตั้ง Index เพื่อความรวดเร็วในการ Query แยกชุดข้อมูล
- `status`: รองรับ State Machine ตั้งแต่ `UPLOADED` จนถึง `APPROVED`

### 3.2 ตาราง PiiVault และ PiiAccessLog
- จัดเก็บข้อมูลส่วนบุคคลทั้งหมดในคอลัมน์ `encrypted_payload` ที่เข้ารหัสด้วย **AES-256-GCM** (ใช้ `PII_VAULT_MASTER_KEY` แยกจาก `JWT_SECRET`) ไม่เก็บ Plaintext PII ในฐานข้อมูล
- ทุกการเข้าถึงถูกบันทึกลง `pii_access_logs` (`GRANTED`, `DENIED_ROLE`, `DENIED_CONSENT`)

### 3.3 ตาราง ParsedProfile
- `raw_text`: ข้อความดิบทั้งหมดที่สกัดได้จาก PyMuPDF / python-docx / openpyxl / python-pptx / OCR
- `original_extracted_data` และ `human_corrected_data`: แยกเก็บผลสกัดต้นฉบับของ AI และผลแก้ไขของมนุษย์แบบไม่เขียนทับหลักฐานเดิม
- `structured_data`: โครงสร้าง JSONB มาตรฐานสำหรับโปรไฟล์ ทักษะ ประวัติงาน และการศึกษา
- `provenance`: เก็บตำแหน่งและที่มาของข้อมูล (ทำงานร่วมกับ `field_provenances`)

### 3.4 ตาราง Authentic DataHub Subsystem (M1–M4)
แยกต่างหากจากตารางเอกสารผู้สมัครและข้อมูลสังเคราะห์อย่างสมบูรณ์ (8 ตารางใน `schema.prisma`):
- `authentic_datasets` (`AuthenticDataset`): ทะเบียน Dataset จริงแยก Track (`TRACK_A_COMMERCIAL`, `TRACK_B_RESEARCH_ONLY`, `PENDING_REVIEW`, `REJECTED_CLASS_E`)
- `authentic_dataset_sources` (`AuthenticDatasetSource`): แหล่งข้อมูลภายนอกพร้อมฟิลด์ธรรมาภิบาล 12 ฟิลด์, `authenticity_type` (`A`–`E`), `license_allows_commercial` และ `project_commercial_approved`
- `authentic_license_reviews` (`AuthenticLicenseReview`): ประวัติการอนุมัติ/ปฏิเสธ/เพิกถอนสิทธิ์ลิขสิทธิ์โดย `ADMIN`
- `authentic_import_runs` (`AuthenticImportRun`): ประวัติและสถานะการ Sync (`QUEUED`, `RUNNING`, `COMPLETED`, `COMPLETED_WITH_QUARANTINE`, `FAILED`, `RECOVERING`) พร้อม `checkpoint_json`
- `authentic_raw_artifacts` (`AuthenticRawArtifact`): Metadata ไฟล์ดิบใน S3 พร้อม `sha256` (มี PostgreSQL Trigger ป้องกัน `UPDATE`/`DELETE`)
- `authentic_dataset_records` (`AuthenticDatasetRecord`): ระเบียนข้อมูลจริงที่ปรับมาตรฐานแล้ว รักษา `original_text` (Immutable Trigger) และ `review_status` (`APPROVED`, `PENDING_REVIEW`, `REJECTED`)
- `authentic_dataset_versions` (`AuthenticDatasetVersion`): Snapshot เวอร์ชันที่ Freeze แล้ว (`content_merkle_sha256`, `is_frozen`, S3 URIs ของ manifest/checksum/attribution)
- `authentic_dataset_exports` (`AuthenticDatasetExport`): คำขอส่งออกและผลตรวจ `AuthenticExportEligibilityDecision`

### 3.5 ตาราง Training & Model Registry (`training_jobs`, `model_versions`)
- `training_jobs`: เก็บ `base_model`, `method` (`LORA`, `QLORA`, `FULL`), `hyperparameters`, `dataset_export_id`, `checkpoint_uri`, `mlflow_run_id`, `eval_metrics`
- `model_versions`: เก็บสถานะ `CANDIDATE`, `STAGING`, `PRODUCTION`, `ARCHIVED` พร้อม `artifact_uri`, `benchmark_score`, `min_quality_score` และ `pii_scan_passed`

### 3.6 ตาราง Data Quality Governance & Readiness (Stages 2–7 — 10 ตารางเพิ่มเติม รวม 50 ตาราง)
เพิ่มผ่าน 6 Additive Migrations (`20261206200000`–`20261206250000`) เพื่อรองรับการตรวจคุณภาพข้อมูลแท้โดยไม่แก้ไข `original_text`:
- `authentic_record_quality_flags` (`AuthenticRecordQualityFlag`): บันทึกผลตรวจความสอดคล้องภาษา (`th`/`en`/`mixed`) และสถานะการตรวจทานรายระเบียน
- `authentic_derived_records` (`AuthenticDerivedRecord`): เก็บระเบียนอนุพันธ์ที่ผ่านการปรับแก้ภาษา/ทำความสะอาดโดยระบุ `is_authentic_source = false` เสมอ
- `authentic_similarity_pairs` (`AuthenticSimilarityPair`): เก็บคู่ระเบียนที่ซ้ำซ้อนแยกตาม `SimilaritySignalType` (`EXACT_DUPLICATE`, `LEXICAL_SIMILARITY`, `SEMANTIC_SIMILARITY`, `INTENT_SIMILARITY`) แยก Track เด็ดขาด
- `authentic_embedding_cache` (`AuthenticEmbeddingCache`): แคช Embedding แยกตาม Track และ Provider (`GEMINI` / `OPENAI`) โดยไม่คืนค่า Raw Vector ผ่าน REST API
- `authentic_record_intent_competencies` (`AuthenticRecordIntentCompetency`): ผลวิเคราะห์ Intent และ Competency ของระเบียนข้อมูลแท้
- `authentic_diversity_assessments` (`AuthenticDiversityAssessment`) และ `authentic_diversity_findings` (`AuthenticDiversityFinding`): ผลวิเคราะห์ความหลากหลาย 8 มิติ (Shannon, Simpson, Gini, Top-k) และรายการช่องว่างความครอบคลุม (Coverage Gaps)
- `authentic_quality_assessments` (`AuthenticQualityAssessment`) และ `authentic_quality_review_history` (`AuthenticQualityReviewHistory`): การประเมินคุณภาพกลางภายใต้ `qual-policy-1.0.0`, การ Assign Reviewer ตาม Track และประวัติ Human Review แบบ Append-Only
- `authentic_readiness_evaluations` (`AuthenticReadinessEvaluation`): ผลการประเมินความพร้อมแยก 4 เป้าหมายอิสระ (`AUTHENTIC_DATA_AVAILABILITY`, `RAG_READINESS`, `FINETUNING_READINESS`, `BENCHMARK_READINESS`) แบบ Append-Only

---

## 4. กลยุทธ์การทำดัชนีและประสิทธิภาพ (Indexing & Performance Strategy)

1. **B-Tree Indexes**:
   - `Document(status, is_synthetic)` สำหรับการกรองในหน้าแดชบอร์ดและหน้าค้นหา
   - `Document(created_at DESC)` สำหรับการแสดงผลรายการเอกสารล่าสุด
   - `AuditLog(entity_name, entity_id)` และ `AuditLog(user_id, created_at DESC)` สำหรับตรวจสอบย้อนกลับ
2. **GIN Index (Generalized Inverted Index)**:
   - `ParsedProfile USING GIN (structured_data)` เพื่อรองรับการค้นหาลึกระดับคีย์และค่าของ JSONB (เช่น ค้นหาเรซูเมที่มีสกิล "Python" หรือตำแหน่ง "Data Engineer")

---

## 5. นโยบายการลบข้อมูล (Deletion Policy: Soft vs Hard Delete)

- **ข้อมูลทั่วไปและ Synthetic Data**: ใช้ **Soft Delete** (`deleted_at IS NOT NULL`) เพื่อรักษาประวัติและการคำนวณสถิติ
- **ข้อมูลจริงเมื่อมีการถอนความยินยอม (Consent Revocation under PDPA)**:
  - ดำเนินการ **Hard Delete** ในตาราง `PiiVault` และลบไฟล์ต้นฉบับออกจาก MinIO ทันที
  - ข้อมูลใน `ParsedProfile` ที่หลงเหลืออยู่ (หากไม่สามารถระบุตัวตนบุคคลได้แล้ว หรือ Anonymized สมบูรณ์) อาจถูกพิจารณาเก็บเฉพาะสถิติ หรือถูกลบออกทั้งหมดตามนโยบายใน [`08-SECURITY-PRIVACY.md`](file:///Users/mac/Desktop/interviewx-datahub/context/08-SECURITY-PRIVACY.md)

---

## 6. การเข้ารหัสและการควบคุมระดับฐานข้อมูล (Implemented Controls)

1. **ฐานข้อมูลเดียว (Single PostgreSQL 16 Instance)**: NestJS เป็นผู้ถือสิทธิ์เชื่อมต่อและจัดการ Prisma Migrations ทั้งหมด (`apps/backend/prisma/migrations/`)
2. **Application-Layer AES-256-GCM Encryption**: ตาราง `pii_vault` เข้ารหัสในระดับ NestJS (`PiiVaultService`) ด้วย `PII_VAULT_MASTER_KEY` ก่อนบันทึกลง PostgreSQL
3. **Database CHECK Constraints & Immutability Triggers**: ระบบ Authentic DataHub มี PostgreSQL CHECK constraints (ป้องกัน Class E, บังคับ Dual-Flag, แยก Track A/B bucket) และ Triggers ป้องกันการแก้/ลบ `authentic_raw_artifacts` และการแก้ `original_text` ใน `authentic_dataset_records`

---

## 10. Single Job Domain Rebaseline Tables (`DS01–DS06` & Core Export Bundles — Migration `20261213000000`)

เพิ่ม 7 ตารางแบบ Strictly Additive (รวมเป็น **56 Prisma Models / 57 ตารางกายภาพรวม `_prisma_migrations`**) พร้อม `rollback.sql`:

| Table Name | Logical Dataset | หน้าที่หลัก | DB Constraints / Triggers |
|---|---|---|---|
| `interview_role_competencies` | **DS01** | ตำแหน่งงาน, ระดับประสบการณ์ (`INTERNSHIP`/`ENTRY_LEVEL`/`FRESH_GRAD`) และ Competency Matrix | `uq_ds01_role_comp_stage_ver`, `trg_ds01_published_immutable` |
| `interview_technical_knowledge` | **DS02** | ความรู้ทางเทคนิคแยก `SHARED_CORE` vs `ROLE_SPECIFIC` พร้อม `license_track` | `uq_ds02_knowledge_ver`, `trg_ds02_published_immutable` |
| `interview_question_bank_items` | **DS03** | คลังคำถาม 5 ประเภทพร้อม `expected_concepts` และ `follow_up_questions` | `uq_ds03_question_ver`, `trg_ds03_published_immutable` |
| `interview_rubric_anchors` | **DS04** | เกณฑ์ 4 มิติหลักของ Core (`Relevance_Accuracy`, `Structure`, `Logic`, `Completeness`) | `chk_ds04_scoring_scale` (`'0-100'`), `trg_ds04_published_immutable` |
| `interview_reference_answers` | **DS05** | แนวทางคำตอบหลายรูปแบบ (`acceptable_alternatives`), `star_components` และ `common_mistakes` | `uq_ds05_ref_ver`, `trg_ds05_published_immutable` |
| `interview_evaluation_cases` | **DS06** | ชุดทดสอบ Human vs AI Calibration (`NFR02`) | `chk_ds06_gold_standard_requires_expert`, `chk_ds06_score_bounds`, `trg_ds06_published_immutable` |
| `core_dataset_export_bundles` | **Core Export** | ประวัติการส่งออก 7-File Bundle, `file_checksums_json`, Canonical `manifest_integrity_hash` และสถานะ Rollback | `chk_core_bundle_track_a_only`, `chk_core_bundle_hash_64` |

---

### 3.8 ตาราง Multi-Dimensional Evaluation, Ingestion, Deduplication & AI Profile Exports (12 ตารางเพิ่มเติม — รวม 69 ตาราง)
เพิ่มผ่าน Additive Migration `20261213150000_add_multidimensional_evaluation_and_governance` (พร้อม `rollback.sql`) และเพิ่มคอลัมน์ใน `interview_question_bank_items` (`job_family`, `normalized_content_hash`, `expected_signals_json`, `provenance_verified`, `dedup_classification`, `created_by_id`):
- `interview_evaluation_dimensions`: มิติการประเมินที่ปรับแต่งได้ (Baseline 17 มิติ ขยายเพิ่มได้โดยไม่ต้องแก้ Schema)
- `interview_competencies`: คลังสมรรถนะที่เชื่อมโยงกับมิติและรองรับ Versioning
- `interview_evaluation_frameworks`: คลังกรอบการประเมิน 9 ประเภท (STAR + 8 Non-STAR Frameworks: Competency, Technical, Problem-solving, SJT, Case-based, Knowledge, Communication, Custom)
- `interview_flexible_rubrics`: เกณฑ์ให้คะแนนแบบยืดหยุ่น (รองรับสเกล 0–100, 1–5 Likert, 1–4 Band และน้ำหนักเกณฑ์แยกตาม Framework)
- `interview_question_competencies`, `interview_question_frameworks`, `interview_question_rubrics`: ตารางความสัมพันธ์ M:N ระหว่างคำถามกับสมรรถนะ/กรอบการประเมิน/Rubric
- `interview_ingestion_batches` และ `interview_ingestion_quarantine`: บันทึกรอบการนำเข้า JSON/JSONL/CSV/XLSX/API และกักกันแถวที่ไม่ผ่านการตรวจสอบ (ไม่ลบทิ้งเงียบๆ)
- `interview_deduplication_findings`: ผลการตรวจซ้ำหลายระดับ (SHA-256 + Jaccard + TF-IDF + Role Context + Role-Masked Generic Template Detector)
- `interview_expert_review_history`: ประวัติการตรวจทานของ SME แบบ Immutable พร้อมรองรับ Separation of Duties และการนำเข้า CSV Review
- `ai_profile_exports`: ประวัติการส่งออกชุดข้อมูล AI แยก 5 โปรไฟล์ (`RAG_KNOWLEDGE`, `QUESTION_GENERATION`, `ANSWER_EVALUATION`, `FEEDBACK_GENERATION`, `FINE_TUNING`) พร้อม Dataset Card (MD/JSON) และ SHA-256
