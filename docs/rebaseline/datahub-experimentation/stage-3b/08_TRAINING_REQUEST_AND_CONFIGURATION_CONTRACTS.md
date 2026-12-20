# 08 — Training Request & Configuration Contracts

> **อ้างอิง:** `R11`, `R13`, `services/ai-service/src/schemas/training.py`, `services/ai-service/src/services/training_runner.py`, `infra/colab/gpu_training_worker.py:450-585`, `apps/backend/src/training/training.service.ts:100-190`

---

## 1. การแยกชั้นของ Configuration (Strict 5-Layer Separation)

เพื่อป้องกันความสับสนระหว่างค่าทดลอง ค่าเฉพาะโมเดล และข้อมูลลับ Stage 3B บังคับแยกการตั้งค่าออกเป็น 5 ชั้นชัดเจน:
1. **Model-Independent Experiment Settings:** `experiment_id` / `job_id`, `dataset_id`, `dataset_version`, `dataset_manifest_sha256`, `train_split_path`, `val_split_path`, `single_job_profile_id` *(optional until Stage 3C)*, `seed` (`42` default).
2. **Model-Specific Compatibility Settings (Resolved via Doc `07`):** `base_model`, `model_revision`, `tokenizer_revision`, `model_family`, `chat_template`, `native_eot_marker`, `quantization`, `lora_target_modules`.
3. **Training Hyperparameters:** `lora_r`, `lora_alpha`, `lora_dropout` *(บันทึกทั้ง requested และ effective เช่น หาก Unsloth override `<=0.05` เป็น `0.0` ต้องบันทึกใน `effective_config`!)*, `learning_rate`, `per_device_train_batch_size`, `gradient_accumulation_steps`, `num_train_epochs`, `max_seq_length`, `optim`, `lr_scheduler_type`, `warmup_ratio`, `weight_decay`, `eval_strategy`.
4. **Environment Configuration:** `GPU_WORKER_OUTPUT_DIR`, `GPU_WORKER_MAX_SEQ_LENGTH`, `GPU_WORKER_EXPORT_GGUF`, `AI_SERVICE_URL`, `MLFLOW_TRACKING_URI`.
5. **Secret Configuration (NEVER in Manifests/Reports):** `INTERNAL_SERVICE_KEY`, `GPU_TRAINING_WORKER_TOKEN`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, `REDIS_PASSWORD`, `JWT_SECRET`, `PII_VAULT_MASTER_KEY` — **ห้าม serialize ลง `peft_config`, `effective_config`, `metadata.json`, หรือ `TrainingJob.hyperparameters` โดยเด็ดขาด**

---

## 2. Versioned Training Request Contract (`TrainWorkerRequest v1.1`)

ขยายจาก `RunFinetuningRequest` และ `TrainWorkerRequest` เดิมแบบ **backward-compatible** (ฟิลด์ใหม่ทั้งหมดมี default ปลอดภัย):

```json
{
  "contract_version": "1.1.0",
  "job_id": "job-...",
  "experiment_id": "exp-run-...",
  "dataset_id": "exp-...",
  "dataset_version": "v1",
  "dataset_manifest_sha256": "<sha256>",
  "single_job_profile_id": null,
  "base_model": "scb10x/llama3.1-typhoon2-8b-instruct",
  "model_revision": null,
  "tokenizer_revision": null,
  "method": "QLORA",
  "train_split_path": "dataset-exports/<id>/splits/train.jsonl",
  "val_split_path": "dataset-exports/<id>/splits/val.jsonl",
  "dataset_records": [],
  "eval_records": [],
  "peft_config": {
    "r": 16,
    "lora_alpha": 32,
    "lora_dropout": 0.0,
    "target_modules": ["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
    "quantization": "4bit",
    "training_args": {
      "learning_rate": 0.0002,
      "per_device_train_batch_size": 2,
      "gradient_accumulation_steps": 2,
      "num_train_epochs": 3,
      "max_seq_length": 2048,
      "warmup_ratio": 0.03,
      "weight_decay": 0.01,
      "optim": "adamw_8bit",
      "lr_scheduler_type": "cosine",
      "seed": 42,
      "eval_strategy": "epoch"
    }
  },
  "output_config": {
    "export_gguf": false,
    "generate_sha256_manifest": true
  }
}
```

---

## 3. การแก้ไข Frozen Splits & `_ProgressCallback` `eval_loss` (`DH-3B-06` / `R13`)

1. **Frozen Train/Val Split Wiring:**
   - ใน `apps/backend/src/training/training.service.ts` (`triggerTrainingJob`) และ `services/ai-service/src/services/training_runner.py` (`_submit_to_gpu_worker`):
     - อ่าน `manifest.json` ของ `DatasetExport` (หากมี `splits.train` / `splits.val` ที่ frozen บน SeaweedFS) แล้วโหลด `splits/train.jsonl` เป็น `dataset_records` และ `splits/val.jsonl` เป็น `eval_records`
     - **ห้าม** โหลด `splits/test.jsonl` หรือไฟล์รวมเข้า training payload เมื่อมี split manifest
     - หาก export เก่าไม่มี `splits/` (backward compatibility สำหรับ historical exports) ให้บันทึก warning ชัดเจนใน `final_metrics.split_warning` และไม่แอบอ้างว่ามี held-out validation split
2. **`SFTTrainer` `eval_dataset` & `_ProgressCallback` Fix (`gpu_training_worker.py:528-555`):**
   - เมื่อ `eval_records` ไม่ว่าง ให้สร้าง `eval_dataset = Dataset.from_list(eval_records).map(_format_example, remove_columns=["messages"])` ส่งเข้า `SFTTrainer(..., eval_dataset=eval_dataset)` พร้อมตั้ง `eval_strategy="epoch"` (ตรวจ signature ผ่าน `_sft_api` เช่นเดียวกับ `length_key`)
   - แก้ `_ProgressCallback.on_log`: เปลี่ยนจาก `if "loss" in logs:` เป็น `if "loss" in logs or "eval_loss" in logs:` เพื่อบันทึกทั้ง training-step logs และ **eval-only logs** (`train_loss: None`, `eval_loss: round(float(logs["eval_loss"]), 5)`) และคืน `final_eval_loss` ใน `final_metrics`!
3. **`effective_config` Capture (`DH-3B-07` / `R11`):**
   - บันทึกค่าที่รันจริงทั้งหมด (`effective_batch_size`, `effective_lora_dropout`, `precision` fp16/bf16, `max_seq_length`, `seed`, `chat_template`, `hf_model_loaded`, `model_revision`, `tokenizer_revision`, `worker_sha256`, `runtime_versions`) ลงในทั้ง `adapter_dir/metadata.json` และ `final_metrics.effective_config` — ห้ามใส่ค่า secret ใดๆ

---

## 4. Diagram 7 — Training Request Validation & Split Wiring Flow

```mermaid
flowchart LR
    subgraph Caller["EXISTING VERIFIED (NestJS TrainingService)"]
        JOB["TrainingJob (PG16)\n+ Linked DatasetExport"]
    end

    subgraph AI_Val["PROPOSED STAGE 3B (AI Service TrainingRunner)"]
        MAN["Read manifest.json\nLoad splits/train.jsonl + splits/val.jsonl\n(NEVER splits/test.jsonl)"]
        SCHEMA["Validate TrainWorkerRequest v1.1\n(Reject Bad Model/Hyperparams/Secrets)"]
        TOK["Attach Dedicated\nGPU_TRAINING_WORKER_TOKEN"]
    end

    subgraph Worker["PROPOSED STAGE 3B (Colab Worker Contract — CPU Tested Only)"]
        RES["Model Compatibility Resolver\n(Per-Family EOT/EOS Check)"]
        CB["_ProgressCallback\n(Captures train_loss AND eval_loss)"]
        EFF["Record effective_config +\nSHA-256 Artifact Manifest"]
    end

    subgraph Blocked["UNAUTHORIZED (Gate C-1)"]
        GPU["Actual Colab GPU Training Run"]
    end

    JOB --> MAN --> SCHEMA --> TOK --> RES --> CB --> EFF
    RES -.-x|"BLOCKED UNTIL GATE C-1"| GPU
```
