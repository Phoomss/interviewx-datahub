# 07 — สถาปัตยกรรมการเชื่อมต่อกับ InterviewX Core (Integration Architecture)

> **สถานะ:** `[PROPOSED]` / `[APPROVAL]`  
> **หลักฐานอ้างอิง Core:** `docs-interviex/05_Database_Data_Governance/database/001_core.sql`, `docs-interviex/08_AI_ML_Engineering/contracts/internal-evaluation.openapi.yaml`, `docs-interviex/04_System_Architecture/v1.1_diagrams/diagrams/D06_api_trust.mmd`

---

## 1. หลักการสถาปัตยกรรมการเชื่อมต่อ (9 Architecture Principles)

1. **DataHub Owns Dataset Governance:** DataHub เป็นเจ้าของคลังข้อมูลดิบ, การตรวจสอบคุณภาพ, Human Review, และการออก Versioned Dataset Package.
2. **InterviewX Core Owns Business Data:** Core NestJS (`001_core.sql`) เป็นเจ้าของข้อมูลผู้ใช้งาน, Session, Answers, Evaluations, Feedback และ Appeals.
3. **AI Service DB Isolation (`[VERIFIED]` Invariant):** FastAPI AI Service **ไม่มีสิทธิ์** เชื่อมต่อ Core PostgreSQL หรือ DataHub PostgreSQL โดยตรง รับ Payload ผ่าน HTTP เท่านั้น.
4. **No Direct Cross-DB Write:** DataHub **ไม่มีสิทธิ์** เขียนข้อมูลลง Core Production Database โดยตรง.
5. **Versioned Export / Approved Contract Only:** การส่งข้อมูลจาก DataHub ไปยัง Core ต้องทำผ่าน **Versioned Export Package** ที่มี Manifest + SHA-256 หรือ Approved Admin Import API.
6. **End-to-End Version Traceability:** ผลการประเมิน AI ทุกครั้งใน Core ต้องตรวจสอบย้อนกลับไปยัง Dataset, Question, Rubric, Model และ Prompt Version ได้.
7. **Zero Unapproved Breaking API Changes:** ห้ามเปลี่ยน `public-v1.openapi.yaml` หรือ `internal-evaluation.openapi.yaml` โดยไม่มี Change Approval.
8. **Preserve Core Outbox & Idempotency:** รักษา `platform.outbox_events`, `platform.idempotency_keys` และ Session Resilience ของ Core ตามเดิม 100%.
9. **Rollback Support:** รองรับการสลับกลับ (`published` <-> `archived`) หรือ Version Pinning ใน Core เมื่อพบปัญหาคุณภาพหลัง Release.

---

## 2. การไหลของข้อมูลแบบ End-to-End (Proposed Integration Flow)

```text
[INTERVIEWX DATAHUB]
  Raw Data / Curated Sources
         |
         v
  Data Processing & Normalization (FastAPI / Python)
         |
         v
  Automated Quality Validation (12 Dimensions)
         |
         v
  Expert Review & Approval (NestJS /quality + RBAC)
         |
         v
  Dataset Versioning & Freeze (Merkle SHA-256 + Manifest)
         |
         v
  Versioned Dataset Export Bundle (7 files + dataset_manifest.json)
         |
         +---> [TRUST BOUNDARY: Approved Admin Import API / Signed S3 Bundle] --->
                                                                                  |
[INTERVIEWX CORE]                                                                 v
                                                        Core Content Import / Management (NestJS Core)
                                                                                  |
                                                                                  v
                                                        content.question_bank + content.rubric_versions
                                                                                  |
                                                                                  v
                                                        Interview Session (interview.sessions / answers)
                                                                                  |
                                                                                  v
                                                        Transactional Outbox -> BullMQ Evaluation Worker
                                                                                  |
                                                                                  v
                                                        FastAPI AI Service (/internal/v1/evaluate)
                                                                                  |
                                                                                  v
                                                        Hosted LLM API -> Pydantic Validation -> Structured Evaluation
```

---

## 3. ข้อเสนอ Export Package & Manifest Specification

### ไฟล์ภายใน Export Bundle (`[PROPOSED]`)
| ไฟล์ | Dataset | Format | ปลายทางใน InterviewX Core |
|---|---|---|---|
| `role_competencies.json` | DS01 | JSON | Core Content Metadata / Role Catalog (`[APPROVAL]` ตาราง/ฟิลด์ใหม่ใน Core) |
| `technical_knowledge.jsonl` | DS02 | JSONL | Grounding Context สำหรับ AI Service / Reference Knowledge |
| `question_bank.json` | DS03 | JSON | `content.question_bank` (ใน `001_core.sql`) |
| `rubric.json` | DS04 | JSON | `content.rubric_versions` (ใน `001_core.sql`) |
| `reference_answers.jsonl` | DS05 | JSONL | Core Reference Answer / Sample STAR (`FR12`) & Evaluator Grounding |
| `evaluation_cases.jsonl` | DS06 | JSONL | Offline Benchmark Harness ใน DataHub / AI QA Calibration (ไม่ปะปนใน Production Session) |
| `dataset_manifest.json` | Governance | JSON | บันทึก Metadata ตรวจสอบความถูกต้องก่อน Import เข้า Core |

### ฟิลด์บังคับใน `dataset_manifest.json`
- `dataset_id`, `dataset_version` (SemVer), `schema_version`, `created_at_utc`
- `track` (ต้องเป็น `TRACK_A_COMMERCIAL` เท่านั้นสำหรับ Production Core), `commercial_allowed` (`true`)
- `source_references[]`, `record_counts` (แยกรายไฟล์ DS01–DS06)
- `file_checksums` (`sha256` ของทุกไฟล์ใน Bundle) + `manifest_integrity_hash`
- `validation_summary`, `approval_status` (`APPROVED` + `frozen_at_utc`), `compatibility` (`min_core_schema_version`, `rubric_version`)

---

## 4. การตรวจสอบความเข้ากันได้กับ Core Contracts & Schema (`[VERIFIED]` Gaps)

จากการตรวจสอบ `docs-interviex/05_Database_Data_Governance/database/001_core.sql` และ `internal-evaluation.openapi.yaml`:

1. **`content.question_bank` (`001_core.sql` L52–57):**
   - ปัจจุบันมีคอลัมน์เพียง: `id`, `stable_key`, `version`, `category`, `locale`, `question_text`, `lifecycle`, `created_at`.
   - **Gap `[CONFLICT]` (`C-07`):** ยัง **ไม่มี** `role_id`, `career_stage`, `question_type`, `competency_id`, `difficulty`, `expected_concepts`, `dataset_version` — ต้องขอ Change Approval เพิ่มคอลัมน์ (หรือ `metadata jsonb`) ใน Core ฝั่ง NestJS.
2. **`content.rubric_versions` (`001_core.sql` L40–45):**
   - มี `rubric_key`, `version`, `criteria jsonb`, `lifecycle` — **รองรับ** `DS04` ได้ทันทีโดยเก็บ Score Anchors ใน `criteria jsonb` โดยไม่เปลี่ยน Schema.
3. **`internal-evaluation.openapi.yaml` (`L26–58`):**
   - `EvaluationRequest` รับ `rubric: {id, criteria}` และ `aiConfig: {id, modelIdentifier, promptHash}` — หากต้องการส่ง `expected_concepts` หรือ `reference_answer` จาก `DS03/DS05` ให้ AI ประเมินแม่นยำขึ้น สามารถส่งแนบใน `rubric.criteria` หรือขอ Additive field ใน `EvaluationRequest` (`[APPROVAL]`).

---

## 5. Version Traceability (6-Key Traceability Matrix)

เพื่อให้ตรวจสอบย้อนหลังได้ทุกครั้งที่มีการอุทธรณ์คะแนน (`FR36`) หรือ Audit:

| Version Key | แหล่งที่มา | ที่จัดเก็บใน Core (`001_core.sql`) |
|---|---|---|
| `dataset_version` | `dataset_manifest.json` | เสนอเก็บใน `content.question_bank` / `import_audit` (`[PROPOSED]`) |
| `question_version` | `DS03` (`question_bank.json`) | `interview.session_questions.question_bank_id` -> `content.question_bank.version` `[VERIFIED]` |
| `rubric_version` | `DS04` (`rubric.json`) | `interview.sessions.rubric_version_id` & `evaluation.feedback.rubric_version_id` `[VERIFIED]` |
| `ai_model_version` | `EvaluationResult.modelIdentifier` | `content.ai_config_versions.model_identifier` & `evaluation.feedback.ai_config_version_id` `[VERIFIED]` |
| `prompt_version` | AI Service Prompt Registry | `content.ai_config_versions.prompt_hash` `[VERIFIED]` |
| `evaluation_version` | `DS06` Calibration Run | DataHub `AuthenticReadinessEvaluation` + MLflow Run ID `[PROPOSED]` |

---

## 6. Security Boundaries & Rollback Strategy

- **Security Boundaries:** Core DB และ DataHub DB แยกออกจากกัน; S3/SeaweedFS ใช้ Credential แยกตาม Track; Core Import API รับเฉพาะ Admin/Service Token และตรวจ `manifest_integrity_hash` + `sha256` ทุกไฟล์ก่อนเปิดใช้งาน.
- **Rollback Strategy:** เนื่องจาก `content.question_bank` และ `content.rubric_versions` มีคอลัมน์ `lifecycle ('draft' | 'published' | 'archived')` และ `UNIQUE(stable_key, version)` อยู่แล้ว Core สามารถสลับ `lifecycle` กลับไปยัง Version ก่อนหน้าได้ทันทีโดยไม่ลบข้อมูลประวัติ Session ที่ประเมินไปแล้ว.
