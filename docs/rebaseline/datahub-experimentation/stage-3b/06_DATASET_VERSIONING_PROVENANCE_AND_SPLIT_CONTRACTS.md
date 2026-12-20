# 06 — Dataset Versioning, Provenance & Split Contracts

> **อ้างอิง:** `R13`, `apps/backend/src/export/export.service.ts:214-240`, `services/ai-service/src/services/training_runner.py:152-200`, `apps/backend/prisma/schema.prisma` (`DatasetExport`, `AuthenticDatasetVersion`)

---

## 1. สภาพปัจจุบันของระบบ Versioning & Splits (`03b77f0`)

1. **Authentic Dataset Versioning (M4 — `EXISTING VERIFIED`):** มี `AuthenticDatasetVersion` พร้อม 10-point freeze check, SHA-256 manifests, และ DB immutability triggers (ห้ามแก้ไข frozen versions เดิม)
2. **Export Splitting (`ExportService.assignGroupedSplits` — `apps/backend/src/export/export.service.ts:214`):**
   - จัดกลุ่มด้วย candidate/subject identity (ไม่จัดกลุ่มด้วย `jobId`) และเรียงแบบ deterministic ด้วย SHA-256
   - Default ratio ปัจจุบันในโค้ดคือ `trainRatio = 0.8`, `valRatio = 0.1`, `test = 0.1` (`80/10/10`)
   - สร้างไฟล์แยกบน SeaweedFS: `<exportId>/<name>.jsonl`, `<exportId>/manifest.json`, และ `<exportId>/splits/{train,val,test}.jsonl`
3. **ช่องว่างที่ Stage 3B (`DH-3B-06` / `R13`) ต้องปิด:**
   - ปัจจุบัน `TrainingService.triggerTrainingJob` (`training.service.ts:138`) ส่ง `dataset_storage_path: job.datasetExport.storagePath` (ไฟล์รวมทั้งก้อน รวม train+val+test!) ไปให้ `TrainingRunnerService._submit_to_gpu_worker` ทำให้เกิด **Train/Val/Test Leakage** และไม่มี `eval_dataset` จริงส่งเข้า `SFTTrainer`!
   - `assignGroupedSplits` ตรวจ exact group identity แต่ยังไม่มีรายงาน **exact/near-duplicate leakage check** ข้าม splits ใน export manifest

---

## 2. Dataset Version & Export Manifest Contract (`v1.1` — JSON-First)

โครงสร้าง `manifest.json` ที่บันทึกใน SeaweedFS และอ้างอิงผ่าน `DatasetExport.manifestSummary` (ไม่แก้ Prisma schema):

```json
{
  "manifest_schema_version": "1.1.0",
  "dataset_id": "exp-...",
  "dataset_version": "v1",
  "freeze_status": "FROZEN",
  "source_provenance": {
    "authentic_dataset_version_ids": ["..."],
    "raw_source_sha256_refs": ["..."],
    "authentic_record_count": 0,
    "synthetic_record_count": 36,
    "license_tracks": ["TRACK_A_COMMERCIAL"],
    "commercial_use_eligible": true,
    "research_use_eligible": true
  },
  "transformation": {
    "schema_version": "chatml-v1",
    "transformation_version": "stage3b-export-v1",
    "pii_scrub_policy": "stripAndSanitizePII+scan_text_for_pii",
    "zero_pii_verified": true
  },
  "single_job_eligibility": {
    "profile_id": "prof-swe-intern-v1.3",
    "applied": false,
    "note": "Runtime profile filtering activates in Stage 3C"
  },
  "splits": {
    "policy_id": "CANDIDATE_GROUPED_SHA256_V1",
    "ratios": { "train": 0.8, "val": 0.1, "test": 0.1 },
    "train": { "storage_path": "dataset-exports/<id>/splits/train.jsonl", "record_count": 28, "sha256": "<sha256>" },
    "val":   { "storage_path": "dataset-exports/<id>/splits/val.jsonl",   "record_count": 4,  "sha256": "<sha256>" },
    "test":  { "storage_path": "dataset-exports/<id>/splits/test.jsonl",  "record_count": 4,  "sha256": "<sha256>" }
  },
  "leakage_audit": {
    "grouping_keys": ["subject_id", "document_id", "question_id", "source_lineage_id"],
    "cross_split_group_overlap": 0,
    "cross_split_exact_text_hash_overlap": 0,
    "cross_split_near_duplicate_warnings": 0,
    "derived_synthetic_parent_isolated": true
  },
  "approval_history_ref": "audit_logs"
}
```

---

## 3. Split Policy & Leakage Prevention Rules (`HD-3B-02` — Candidate Policies for Tech Lead Confirmation)

### 3.1 กฎป้องกัน Leakage ข้าม Splits (Mandatory)
1. **Group-Atomic Assignment:** ทุก record ที่แชร์ `subject_id`, `document_id`, `conversation_id`, `question_id` (สำหรับ answer/rubric pairs), หรือ `source_lineage_id` (สำหรับ derived synthetic records) **ต้องอยู่ split เดียวกันเสมอ**
2. **Exact-Hash Deduplication Gate:** คำนวณ normalized text SHA-256 ของทุก record หากพบ hash ซ้ำข้าม `train` ↔ `val`/`test` ให้ **reject export** (fail-closed)
3. **Near-Duplicate Audit:** ใช้ deterministic token/Jaccard overlap check ข้าม `train` ↔ `test`; บันทึกจำนวน warnings ลง `leakage_audit` (และ fail-closed หากเกิน threshold ที่อนุมัติ)
4. **Strict Training Input Rule (`DH-3B-06`):** `TrainingRunnerService` ต้องโหลด **`splits/train.jsonl`** สำหรับ `train_dataset` และ **`splits/val.jsonl`** สำหรับ `eval_dataset` เท่านั้น — **ห้ามโหลด `splits/test.jsonl` หรือไฟล์รวมเข้าสู่ training job!**

### 3.2 Candidate Split Ratios สำหรับ Tech Lead ยืนยัน (`HD-3B-02`)
*(Dataset ที่มีอยู่จริงใน live DB ปัจจุบัน: `DS01=14`, `DS02=30`, `DS03=54`, `DS04=12`, `DS05=36`, `dataset_records=36` — ขนาดชุดข้อมูลมีขนาดเล็กถึงกลาง)*

| Option | Split Ratio (`Train / Val / Test`) | ข้อดี / ข้อจำกัด | คำแนะนำ |
|---|---|---|---|
| **Option A (Recommended — Retain Existing Code Default)** | **`80% / 10% / 10%`** (พร้อม minimum floor: `val >= 1` และ `test >= 1` เมื่อ `groups >= 3`) | ตรงกับ `ExportService.assignGroupedSplits(0.8, 0.1)` ที่มีอยู่แล้วและไม่ทำให้ existing exports/tests แตก | **(Recommended)** คง `80/10/10` เป็น default และบังคับ `min_val_groups >= 1` |
| **Option B (Evaluation-Heavy Small Corpus)** | **`70% / 15% / 15%`** | ให้ชุด `val` และ `test` ใหญ่ขึ้นเล็กน้อยสำหรับชุดข้อมูลเล็ก (`N ≈ 36–100`) แต่ลดตัวอย่างฝึก | เหมาะสำหรับ Stage 4 benchmark ถ้ารวมชุดข้อมูลใหม่ |
| **Option C (Configurable per Export)** | **`80/10/10` default + อนุญาตกำหนด ratio ผ่าน DTO** (บังคับ `train + val < 1.0` เพื่อให้ `test > 0` เสมอ) | ยืดหยุ่นโดยคง reproducibility ผ่าน `manifest.json` | ผสานได้กับ Option A |

### 3.3 บันทึกการตัดสินใจของ Tech Lead (`HD-3B-02`)
- **Decision Authority:** Tech Lead (`2026-12-20`)
- **Decision:** **`HD-3B-02: APPROVED — OPTION A`** *(Consolidates Option A default + Option C DTO override)*
- **Approved Split & Small-Corpus Policy:**
  - คงค่า default **Train 80% / Validation 10% / Test 10%** พร้อมรองรับ configurable DTO override ด้วย finite ratios ที่ถูกต้องและเงื่อนไข `train + val < 1.0`
  - คงกฎ exact-hash cross-split leakage rejection, deterministic split, และ candidate-grouping ตามสัญญาที่อนุมัติ
  - Small-corpus rules: `REAL_TRAINING` ต้อง **reject** เมื่อ `train` ว่าง; หาก `val` ว่างต้องออก explicit warning; ห้ามรายงาน `test` ที่ว่างว่าเป็น benchmark evaluation ที่สำเร็จ; **ห้าม fabricate หรือ duplicate ข้อมูลเพื่อเติม split ที่ว่าง**
  - ห้ามแก้ไข existing datasets หรือ frozen dataset versions; หากมีความต้องการเพิ่มเติมเกิน `DH-3B-06`/`DH-3B-07` ให้เสนอขออนุมัติแยกต่างหาก
- **Execution Status:** Policy approved; Stage 3B implementation execution remains **`NOT YET AUTHORIZED`**.

---

## 4. Diagram 4 & Diagram 5 — Versioning, Validation & Leakage-Free Split Flow

```mermaid
flowchart LR
    subgraph Input["EXISTING VERIFIED (Source Records)"]
        REC["Approved Records\n(Track A / DS01-DS05 / Synthetic)"]
    end

    subgraph Stage3B_Ver["PROPOSED STAGE 3B (Validation & Manifest Contract)"]
        DEDUP["Group & Exact-Hash\nLeakage Audit"]
        SPLIT["Candidate-Grouped SHA-256 Split\n(train / val / test)"]
        MAN["Immutable manifest.json\n(Per-Split SHA-256 + Leakage Stats)"]
    end

    subgraph Training["PROPOSED STAGE 3B TRAINING CONTRACT (DH-3B-06)"]
        TR["splits/train.jsonl\n-> SFTTrainer.train_dataset"]
        VL["splits/val.jsonl\n-> SFTTrainer.eval_dataset"]
    end

    subgraph EvalOnly["DEFERRED STAGE 4 BENCHMARK (Strictly Held Out)"]
        TS["splits/test.jsonl\n-> NEVER Passed to SFTTrainer"]
    end

    REC --> DEDUP --> SPLIT --> MAN
    MAN --> TR
    MAN --> VL
    MAN -.->|"Held Out for Stage 4"| TS
    TS -.-x|"LEAKAGE BLOCKED"| TR
```
