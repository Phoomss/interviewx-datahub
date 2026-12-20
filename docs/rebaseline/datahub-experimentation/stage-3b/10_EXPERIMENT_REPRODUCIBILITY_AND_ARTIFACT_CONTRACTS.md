# 10 — Experiment Reproducibility & Artifact Contracts

> **อ้างอิง:** `R11`, `R14`, `#24`, `#40`, `UD-04` (`JSON-First`), `apps/backend/src/training/training.service.ts:475-515,990-1085`, `infra/colab/gpu_training_worker.py:555-605`

---

## 1. Experiment Manifest Contract (`ExperimentManifest v1.0` — JSON-First)

ใช้ความสามารถเดิมของ PostgreSQL JSON (`TrainingJob.hyperparameters`, `TrainingJob.evalMetrics`, `ModelVersion.evaluationMetrics`), SeaweedFS S3, และ `adapter_dir/metadata.json` โดย **ไม่เพิ่ม framework tracking ใหม่และไม่แก้ Prisma schema ใน Stage 3B**:

```json
{
  "manifest_version": "1.0.0",
  "experiment_id": "exp-run-...",
  "job_id": "job-...",
  "source_commit_sha": "<git_sha_or_UNAVAILABLE>",
  "worker_source_sha256": "<sha256_of_gpu_training_worker.py>",
  "notebook_revision": "InterviewX_GPU_Training_Worker.ipynb",
  "dataset": {
    "dataset_id": "exp-...",
    "dataset_version": "v1",
    "manifest_sha256": "<sha256>",
    "train_split_sha256": "<sha256>",
    "val_split_sha256": "<sha256>",
    "test_split_held_out": true
  },
  "single_job_profile_version": null,
  "model": {
    "base_model": "scb10x/llama3.1-typhoon2-8b-instruct",
    "hf_model_loaded": "scb10x/llama3.1-typhoon2-8b-instruct",
    "model_revision": null,
    "tokenizer_revision": null,
    "chat_template": "llama-3.1",
    "evidence_level": "CPU_CONTRACT_ONLY"
  },
  "effective_training_config": {
    "method": "QLORA",
    "quantization": "4bit",
    "lora_r": 16,
    "lora_alpha": 32,
    "requested_lora_dropout": 0.05,
    "effective_lora_dropout": 0.0,
    "max_seq_length": 2048,
    "effective_batch_size": 2,
    "gradient_accumulation_steps": 2,
    "epochs": 3,
    "learning_rate": 0.0002,
    "seed": 42,
    "precision": "fp16"
  },
  "execution_environment": {
    "runtime_versions": { "torch": null, "transformers": null, "trl": null, "peft": null, "unsloth": null },
    "hardware": { "gpu_name": null, "vram_gb": null, "cuda_version": null }
  },
  "training_status": "COMPLETED",
  "evaluation_config_ref": null,
  "artifacts": {
    "package_uri": "s3://dataset-exports/model-artifacts/<job_id>/artifact-manifest.json",
    "files": [],
    "manifest_sha256": "<sha256>"
  },
  "approval_status": "CANDIDATE"
}
```

---

## 2. Supported Model Artifact Formats & Durable Package Contract (`DH-3B-07` / `R14` / `#40`)

| Artifact Format | สถานะใน Stage 3B | นโยบายการจัดการ |
|---|---|---|
| **LoRA Adapters** (`adapter_model.safetensors`, `adapter_config.json`) | **SUPPORTED (Core Minimal)** | บันทึกพร้อม SHA-256 รายไฟล์ใน `artifact-manifest.json` และรองรับ durable S3 package |
| **Tokenizer Files** (`tokenizer.json`, `tokenizer_config.json`, `special_tokens_map.json`) | **SUPPORTED (Core Minimal)** | รวมอยู่ใน package เดียวกับ adapter เพื่อรับประกัน reproducible tokenization |
| **Training Configuration & Logs** (`metadata.json`, `artifact-manifest.json`, `training_steps`) | **SUPPORTED (Core Minimal)** | ปราศจาก secrets 100%; มี SHA-256 ครบทุกไฟล์ |
| **Evaluation Reports** (JSON/MD summary) | **SUPPORTED (Contract Only; Gen in Stage 4/5)** | อ้างอิงผ่าน `evaluation_config_ref` |
| **GGUF Exports** (`q4_k_m` เมื่อ `EXPORT_GGUF=true`) | **SUPPORTED (Optional Worker Flag)** | หากเปิดใช้ในอนาคต (`Gate C-1`) ต้องคำนวณ SHA-256 ลง `artifact-manifest.json` ด้วย |
| **Merged Safetensors (`save_pretrained_merged`)** | **`OPTIONAL / DEFERRED`** | เลื่อนออกตาม `01_FINAL_FEATURE_CLASSIFICATION_PROPOSAL.md` (`#40`) |
| **External HF Upload / Automated Prod Deploy** | **`NOT AUTHORIZED`** (`Gate C-3` / Out of Scope) | ห้ามอัปโหลดออกภายนอกและห้ามทำ automated production serving |

---

## 3. การแก้ไข 8-Point Integrity Gate & `piiScanPassed` Bypass (`DH-3B-07` / `#24` / `R14`)

ยืนยันจากโค้ดจริงใน `apps/backend/src/training/training.service.ts`:
1. **ปิด Manual `piiScanPassed` Bypass (`training.service.ts:492`):**
   - เดิม `registerModelVersion` ยอมรับ `piiScanPassed: dto.piiScanPassed === true` จาก request ของผู้เรียกโดยตรง ทำให้ข้าม Gate 6 ได้
   - **แก้ใน Stage 3B:** `registerModelVersion` ต้องตั้งค่าเริ่มต้น **`piiScanPassed: false`** แบบ fail-closed เสมอ (บันทึก `claimedPiiScanPassed` ใน audit log เท่านั้นหากจำเป็น); ค่า `piiScanPassed = true` ต้องมาจากผล real verification / benchmark scan ที่ระบบบันทึกเท่านั้น
2. **แก้ Gate 2 (`training.service.ts:1016-1026` — Durable Artifact + SHA-256):**
   - ปฏิเสธ ephemeral `gpu-worker://...` URI สำหรับการโปรโมตขึ้น `PRODUCTION` (เพราะหายเมื่อ Colab runtime ปิด); อนุญาตเฉพาะ durable S3 artifact URI ที่มีอยู่จริงใน SeaweedFS (`minio.artifactExists`) และตรวจ SHA-256 manifest เมื่อมี package metadata (หรือ verified external provider `ft:` / `tunedModels/`)
   - คง historical `ModelVersion` 7 รายการเดิมไว้ครบถ้วน 100% (ไม่ลบหรือแก้ย้อนหลัง)
3. **แก้ Gate 4 (`training.service.ts:1045-1060` — Lineage-Scoped PDPA Consent Check):**
   - เดิม Gate 4 นับ `consentRecord.count` แบบ global ทุกเอกสารที่ไม่ใช่ synthetic ในระบบ (ทำให้ consent withdrawal ของเอกสารอื่นที่ไม่เกี่ยวกับ `linkedExport` บล็อกการโปรโมตแบบ false positive หรือตรวจไม่ตรง lineage)
   - **แก้ใน Stage 3B:** Scope การตรวจ `withdrawn` / `inactive` consent ให้ผูกกับ document IDs / subject IDs ที่อ้างอิงใน `linkedExport.manifestSummary` / `filterCriteria` ก่อน (และ fail-closed fallback อย่างปลอดภัยเฉพาะเมื่อ export real-data ไม่มี lineage metadata)

---

## 4. Diagram 8 — Experiment Manifest & Artifact Relationships

```mermaid
flowchart LR
    subgraph PG["EXISTING VERIFIED (PostgreSQL JSON-First — No Schema Change)"]
        TJ["TrainingJob\n(hyperparameters + evalMetrics JSON)"]
        MV["ModelVersion\n(CANDIDATE / STAGING / PRODUCTION\n+ Gate 2/4/6 Hardened in 3B)"]
        DE["DatasetExport\n(manifestSummary + dvcHash)"]
    end

    subgraph S3["EXISTING + PROPOSED STAGE 3B (SeaweedFS S3 Durable Package)"]
        SPL["Frozen Splits\n(splits/train.jsonl, val.jsonl, test.jsonl)"]
        PKG["Durable Artifact Package\n(adapter_model.safetensors, tokenizer,\nmetadata.json, artifact-manifest.json + SHA-256)"]
    end

    subgraph Worker["PROPOSED STAGE 3B CONTRACT (Colab Worker — CPU Tested Only)"]
        GEN["SHA-256 Manifest Builder\n(Zero Secrets in metadata.json)"]
    end

    subgraph Unauth["UNAUTHORIZED (Gate C-3 / Out of Scope)"]
        HFP["HF Public Upload / Auto Prod Serving"]
    end

    DE --> SPL
    DE --> TJ
    TJ --> MV
    GEN -.->|"Durable Package Contract"| PKG
    PKG -->|"Gate 2: Exists + SHA-256"| MV
    PKG -.-x|"BLOCKED"| HFP
```
