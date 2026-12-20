# 09 — Database and Storage Impact Assessment

> **หลักการสำคัญ (Section 4.4):** รักษา PostgreSQL immutability triggers, `CHECK` constraints, dataset lineage, checksums และ frozen dataset versions ทั้งหมด 100% — **ห้ามแก้ไข migration เดิม, ห้ามทำ destructive migration, และห้าม reset database** การเปลี่ยนแปลงใดๆ ในอนาคตต้องเป็น **Additive & Backward-Compatible** พร้อม `rollback.sql` และผ่านการอนุมัติก่อนดำเนินการ

---

## 1. สถานะปัจจุบันของฐานข้อมูล PostgreSQL & Prisma (Verified Inventory)

- **Schema (`apps/backend/prisma/schema.prisma`, 2,227 บรรทัด):** **68 Prisma Models** และ **52 Enums** (69 ตารางกายภาพรวม `_prisma_migrations`)
- **Committed Migrations:** **14 migrations** (`20261101000000_init` ถึง `20261213150000_add_multidimensional_evaluation_and_governance`) โดย 11 migrations ล่าสุดมี `rollback.sql` กำกับ
- **Database-Level Protections ที่ต้องรักษาไว้ครบถ้วน:**
  - **37 `CHECK` constraints** ครอบคลุม Track A/B isolation, Class E blocking, SHA-256 length=64, `is_authentic_source=false` บน derived records, `DS04` 0–100 scale, `DS06` Gold Standard expert requirement, และ `CoreDatasetExportBundle` Track A only
  - **13 Trigger Functions / 18 Triggers** ป้องกันการลบ/แก้ไข `authentic_raw_artifacts`, `authentic_dataset_records.original_text`, frozen `authentic_dataset_versions`, derived/similarity/embedding/intent/diversity/quality/readiness invariants, append-only `authentic_quality_review_history`, และ published `DS01–DS06`

### 1.1 ช่องว่างของฐานข้อมูลที่พบใน Stage 1 Audit
1. **ขาดตารางประวัติ Benchmark หลายรอบ:** ไม่มีตาราง `ModelBenchmark` แยก — `TrainingService.benchmarkModelVersion` (`training.service.ts:569-641`) เขียนทับ `ModelVersion.benchmarkScore` และ `ModelVersion.evaluationMetrics.live_benchmark` ลงในแถวเดิมทุกครั้ง ทำให้สูญเสียประวัติการเปรียบเทียบหลายรอบ
2. **ขาดคอลัมน์ Experiment Reproducibility บน `TrainingJob` (L531–553) และ `ModelVersion` (L555–581):** ไม่มีคอลัมน์เฉพาะสำหรับ `baseModelRevision` (HF commit SHA), `randomSeed`, `hardwareProfile`, `chatTemplate`, `softwareVersions`, `promptVersion`, `artifactSha256`, `artifactFormat`, `provenanceType` (`MEASURED` / `IMPORTED_HISTORICAL` / `MANUALLY_REPORTED`)
3. **Trigger ที่ขาดหายบนตาราง Immutable:** Migration 14 (`20261213150000_add_multidimensional_evaluation_and_governance/migration.sql:277`) มีคอมเมนต์ระบุ `interview_expert_review_history` ว่าเป็น `"Immutable Expert Review History"` แต่ **ยังไม่มี PostgreSQL trigger** บังคับ append-only (รวมถึง `audit_logs`, `consent_history`, `pii_access_logs`, `processing_authorization_logs`)
4. **Retention Policy ที่ยังไม่มีตัวบังคับใช้:** คอลัมน์ `PiiVault.retentionUntil` (`schema.prisma:343`) มีอยู่แต่ยังไม่มี scheduled retention check หรือ purge job
5. **การล้างข้อมูลเมื่อถอน Consent ไม่ครบตารางลูก:** `ConsentService.revokeConsent` (`consent.service.ts:262-478`) ยังไม่ล้าง `document_sections`, `field_provenance_records` และ JSON fields ของ `parsed_profiles` (`structuredData`, `originalExtractedData`, `humanCorrectedData`)

---

## 2. แผนการเปลี่ยนแปลงฐานข้อมูลแบบ Additive-Only (Proposed for Stages 3–4 — Awaiting Gate Approval)

> **สถานะ:** ยัง **ไม่มีการแก้ไข** `schema.prisma` หรือสร้าง migration ใดๆ ใน Stage 1–2 ทั้งหมดด้านล่างเป็นข้อเสนอสำหรับขออนุมัติก่อนดำเนินการ

| รายการเสนอเพิ่ม (Additive Migration) | ตาราง / คอลัมน์ที่เพิ่ม | ผลกระทบต่อข้อมูลเดิม (68 Models) | แนวทาง `rollback.sql` |
|---|---|---|---|
| **M15-A: Experiment Reproducibility Metadata** | เพิ่ม nullable columns บน `training_jobs`: `base_model_revision TEXT`, `random_seed INT`, `chat_template TEXT`, `hardware_profile JSONB`, `software_versions JSONB`, `dataset_split_used TEXT`, `training_duration_sec DOUBLE PRECISION`, `peak_vram_mb DOUBLE PRECISION`, `notes TEXT` | **Zero Breaking Change** — แถวเดิมทั้งหมดยังคงอยู่โดยค่าคอลัมน์ใหม่เป็น `NULL` (UI แสดงเป็น `UNAVAILABLE` ไม่เมกค่า) | `ALTER TABLE training_jobs DROP COLUMN ...` |
| **M15-B: Model Artifact Checksum & Packaging Metadata** | เพิ่ม nullable columns บน `model_versions`: `base_model_revision TEXT`, `artifact_sha256 CHAR(64)`, `artifact_format TEXT`, `artifact_manifest_json JSONB`, `model_card_md TEXT`, `upstream_license TEXT` | **Zero Breaking Change** — คง `ModelStatus` enum (`CANDIDATE`, `STAGING`, `PRODUCTION`, `ARCHIVED`) เดิม 100% เพื่อไม่ทำลาย query/tests เดิม | `ALTER TABLE model_versions DROP COLUMN ...` |
| **M15-C: Dedicated `model_benchmark_runs` Table** | ตารางใหม่ `model_benchmark_runs` (`id`, `model_version_id` FK, `experiment_profile_id`, `task_type`, `provenance_type` enum `[MEASURED, IMPORTED_HISTORICAL, MANUALLY_REPORTED, DEMONSTRATION]`, `dataset_version_ref`, `prompt_version`, `prompt_sha256`, `hardware_profile`, `decoding_config_json`, `warmup_runs`, `repeated_runs`, `metrics_json` (TTFT/TPS/P50/P95/tokens/quality/schema/VRAM), `condition_warnings_json`, `mlflow_run_id`, `created_at`) | **Zero Breaking Change** — ข้อมูลเดิมใน `ModelVersion.evaluationMetrics` ยังอ่านได้ตามปกติ | `DROP TABLE model_benchmark_runs; DROP TYPE ...` |
| **M15-D: Configurable `experiment_profiles` Table** | ตารางใหม่ `experiment_profiles` (`id`, `profile_key` unique, `profile_name`, `target_job_role`, `target_domain`, `experience_levels_json`, `competencies_json`, `topics_json`, `rubric_config_json`, `evaluation_config_json`, `dataset_selection_rules_json`, `prompt_templates_json`, `is_default`, `created_at`, `updated_at`) | **Zero Breaking Change** — ไม่ลบ 14 Universal industries หรือ taxonomy ใดๆ | `DROP TABLE experiment_profiles;` |
| **M15-E: Missing Append-Only Immutability Trigger** | เพิ่ม PostgreSQL trigger `trg_interview_expert_review_history_immutable` บน `interview_expert_review_history` ให้ตรงกับเจตนาของ Migration 14 | **Additive Integrity Protection** — ป้องกัน UPDATE/DELETE บนประวัติการตรวจโดยผู้เชี่ยวชาญ | `DROP TRIGGER ...; DROP FUNCTION ...;` |

---

## 3. การตรวจสอบและผลกระทบต่อ Object Storage (SeaweedFS / MinIO)

### 3.1 Inventory 7 Buckets ปัจจุบัน
1. `raw-documents` — เอกสารต้นฉบับ (auto-created โดย `MinioService`)
2. `dataset-exports` — Universal exports (`splits/{train,val,test}.*`, `manifest.json`), `mlflow-artifacts/`, `core-bundles/`, `ai-exports/` (auto-created โดย `MinioService`)
3. `authentic-raw-commercial` — Track A immutable raw files (`AuthenticStorageService`)
4. `authentic-processed-commercial` — Track A normalized datasets
5. `authentic-raw-research` — Track B immutable raw files (strictly isolated)
6. `authentic-processed-research` — Track B normalized datasets
7. `authentic-governance-artifacts` — Immutable governance manifests & review artifacts

*(หมายเหตุ: `MinioService.artifactExists` ใน `apps/backend/src/storage/minio.service.ts:151-182` อ้างถึง bucket `model-artifacts` และ `checkpoints` ด้วย แต่ยังไม่ถูก auto-create ใน constructor)*

### 3.2 ช่องว่าง Storage และแผนปรับปรุง (Stage 3 & Stage 6)
1. **Colab Checkpoint Persistence Gap (HIGH):** ปัจจุบัน `gpu_training_worker.py:558-577` บันทึกเฉพาะบน local Colab disk (`gpu-worker:///content/interviewx-checkpoints/<job_id>/lora-adapter`) ซึ่งหายเมื่อ Colab session ปิด และทำให้ `TrainingService.promoteModel()` Gate 2 (`training.service.ts:1017-1026`) ล้มเหลว
   - **แผนแก้ไข:** เพิ่ม bucket `model-artifacts` ใน `MinioService` และเพิ่ม optional presigned-URL upload + SHA-256 verification จาก Colab Worker ไปยัง `model-artifacts/{jobId}/{version}/` (รองรับ LoRA adapter, Merged Safetensors, GGUF, tokenizer, config, model card)
2. **Broken SeaweedFS Healthcheck (`docker-compose.yml:61`):** ปัจจุบันใช้ `wget -qO- http://localhost:8333/ || exit 0` ซึ่งคืน exit code `0` เสมอ
   - **แผนแก้ไข:** เปลี่ยนเป็น healthcheck ที่ตรวจ HTTP status จริง (เช่น `wget --spider -q http://localhost:8333/ || exit 1` หรือเช็ค port/endpoint ที่คืน 200/403 จาก S3 gateway)
3. **Dual-IAM Bucket Isolation:** `infra/seaweedfs/s3.production.example.json` ออกแบบไว้ดีแล้ว (แยก 4 IAM identities สำหรับ Admin, Track A, Track B, Governance) แต่ยังไม่ได้ mount ใน `docker-compose.yml` — คงการรายงาน honest posture (`SINGLE_CREDENTIAL_LOCAL_DEV_ONLY`) ใน local dev และเตรียม optional compose override สำหรับ Dual-IAM mode
4. **Data Preservation Guarantee:** ไม่ลบ, ไม่ rename bucket เดิม, และไม่เขียนทับวัตถุเดิมใน `authentic-raw-*`, `authentic-governance-artifacts`, หรือ `dataset-exports`
