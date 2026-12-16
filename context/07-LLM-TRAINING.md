# 07. การจัดเตรียมและส่งออกชุดข้อมูลสำหรับฝึกสอน LLM (LLM Training Data Preparation & Export)

เอกสารนี้ระบุข้อกำหนด กระบวนการแปลงรูปแบบ (Data Formatting), การแบ่งชุดข้อมูล (Dataset Splitting), และการติดตามเวอร์ชัน (Versioning & Lineage) สำหรับการฝึกสอนและประเมินผลโมเดลภาษาขนาดใหญ่ (LLM) ในระบบ **InterviewX** อ้างอิงสถาปัตยกรรมจาก [`02-ARCHITECTURE.md`](file:///Users/mac/Desktop/interviewx-datahub/context/02-ARCHITECTURE.md) และความปลอดภัยจาก [`08-SECURITY-PRIVACY.md`](file:///Users/mac/Desktop/interviewx-datahub/context/08-SECURITY-PRIVACY.md)

---

## 1. กรณีการใช้งาน LLM ในระบบ InterviewX (LLM Use Cases)

ชุดข้อมูลที่ส่งออกจาก DataHub จะถูกนำไปใช้ใน 4 ภารกิจหลักของระบบ InterviewX:
1. **การสร้างคำถามสัมภาษณ์งานแบบเฉพาะบุคคล (Interview Question Generation)**: สร้างคำถามเชิงลึกตามทักษะและประสบการณ์จริงในเรซูเม
2. **การจับคู่ผู้สมัครกับตำแหน่งงาน (Resume-to-Job Matching & Skill Gap Analysis)**: วิเคราะห์ความเหมาะสมและระบุทักษะที่ยังขาด
3. **การสรุปและสังเคราะห์ประวัติการทำงาน (Profile Summarization)**: สรุปจุดเด่น ผลงานสำคัญ และภาพรวมของผู้สมัคร
4. **การจำลองบทบาทผู้สมัครเพื่อฝึกซ้อมสัมภาษณ์ (Candidate Persona Simulation)**: สร้าง AI Persona ให้มีบุคลิก ประสบการณ์ และความรู้ตรงตามเรซูเม

---

## 2. รูปแบบชุดข้อมูลที่รองรับ (Export Formats)

ระบบรองรับการส่งออกข้อมูลตาม enum `ExportFormat` ครบ 8 รูปแบบ ได้แก่ `ALPACA`, `SHAREGPT`, `CHATML`, `EMBEDDING`, `JSON`, `JSONL`, `CSV` และ `XLSX`:

### 2.1 รูปแบบ Alpaca Instruction Format
เหมาะสำหรับการทำ Instruction Fine-tuning แบบคำสั่งตรงไปตรงมา:
```json
{
  "instruction": "วิเคราะห์ทักษะและสรุปประสบการณ์การทำงานของผู้สมัครนี้",
  "input": "Summary: Senior Backend Developer...\nSkills: [NestJS, PostgreSQL, Redis]...",
  "output": "ผู้สมัครมีความเชี่ยวชาญระดับ Senior ด้าน Backend Development ด้วย Node.js และ NestJS..."
}
```

### 2.2 รูปแบบ OpenAI ChatML / ShareGPT Format
เหมาะสำหรับโมเดลรูปแบบสนทนาหลายรอบ (Multi-turn Conversation):
```json
{
  "messages": [
    {
      "role": "system",
      "content": "คุณคือ AI ผู้ช่วยสัมภาษณ์งานที่มีความเชี่ยวชาญด้านเทคนิคระดับสูง"
    },
    {
      "role": "user",
      "content": "นี่คือประวัติการทำงานของผู้สมัคร:\n[Candidate Profile JSON]\nช่วยตั้งคำถามสัมภาษณ์เชิงเทคนิคเกี่ยวกับ NestJS และการออกแบบ Microservices จำนวน 3 ข้อ"
    },
    {
      "role": "assistant",
      "content": "คำถามสัมภาษณ์สำหรับผู้สมัครรายนี้ได้แก่:\n1. จากประสบการณ์การใช้ NestJS..."
    }
  ]
}
```

### 2.3 รูปแบบ RAG / Knowledge Chunking Format
จัดเตรียมท่อนข้อมูล (Chunks) พร้อม Metadata สำหรับนำไปคำนวณ Embedding และจัดเก็บลง Vector Database

---

## 3. ด่านตรวจความปลอดภัยและคุณภาพก่อน Export (Pre-Export Quality & Safety Gate)

ก่อนที่ข้อมูลจะถูกรวบรวมเป็นไฟล์ Dataset ระบบ NestJS จะบังคับใช้กฎ 4 ข้ออย่างเคร่งครัด:

```mermaid
flowchart LR
    CandidateData["ข้อมูล Profile ที่เลือก"] --> Gate1{"1. สถานะ = APPROVED?"}
    Gate1 -- ไม่ผ่าน --> Drop1["ตัดทิ้งจาก Export"]
    Gate1 -- ผ่าน --> Gate2{"2. กรอง PII ทั้งหมดออก?<br/>(Zero PII Leakage)"}
    Gate2 -- ไม่ผ่าน --> Drop2["บล็อกการ Export ทันที"]
    Gate2 -- ผ่าน --> Gate3{"3. ตรวจสอบความสมบูรณ์<br/>(Completeness & Sanity)"}
    Gate3 -- ไม่ผ่าน --> Drop3["ตัดทิ้งจาก Export"]
    Gate3 -- ผ่าน --> Formatter["4. แปลงเป็น JSONL<br/>(Alpaca / ShareGPT)"]
    Formatter --> ExportArtifact["สร้าง Dataset Artifact<br/>บันทึกลง MinIO + MLflow"]
```

1. **Rule 1 (Training Eligibility Gate)**: เฉพาะเอกสารที่มี `trainingEligibilityStatus = APPROVED_FOR_TRAINING` (`isSynthetic = true` หรือข้อมูลจริงที่มี Consent Active และผ่าน Human Review แล้ว) หรือ `DatasetRecord` ที่ผ่านเกณฑ์เท่านั้นจึงจะถูกคัดเลือก
2. **Rule 2 (PII Stripping & Regex Sanitization)**: ข้อมูลส่วนบุคคล (`full_name`, `email`, `phone_number`, `address`, `national_id`, `passport_number`, `date_of_birth`) จะถูกตัดทิ้งและรัน Regex Redaction ซ้ำอีกรอบก่อนส่งออก
3. **Rule 3 (Empty Dataset Rejection)**: หากมี 0 รายการที่ผ่านเกณฑ์ ระบบจะปฏิเสธการ Export ด้วย HTTP `400 Bad Request`
4. **Rule 4 (No Metric Fabrication)**: บันทึกเฉพาะจำนวนระเบียนจริง และค่า SHA-256 Hash จริง ห้ามสร้างตัวเลขสถิติหลอก

---

## 4. กลยุทธ์การแบ่งชุดข้อมูล (Dataset Splitting Strategy)

- **สัดส่วนการแบ่ง**: แบ่งแบบ Train (80%), Validation (10%), Test (10%)
- **การป้องกันข้อมูลรั่วไหล (Candidate-Grouped SHA-256 Deterministic Split)**:
  - จัดกลุ่มระเบียนตาม Candidate / Subject / Document ID (ไม่จัดกลุ่มตาม Batch `jobId`) เพื่อให้มั่นใจว่าข้อมูลของบุคคลเดียวกันจะไม่กระจายข้าม Train และ Test
  - คำนวณตำแหน่ง Split ด้วย SHA-256 แบบ Deterministic เพื่อให้การ Export ซ้ำได้ผลลัพธ์เดิมทุกครั้ง

---

## 5. การจัดการเวอร์ชันและการเชื่อมโยงย้อนกลับ (Versioning & Lineage: MLflow, DVC & Manifest)

1. **การจัดเก็บ Artifact & Manifest**:
   - ไฟล์ชุดข้อมูลแยกตาม Split (`train.jsonl`, `val.jsonl`, `test.jsonl`) จะถูกจัดเก็บใน MinIO
   - มีการสร้างไฟล์ **`manifest.json`** บันทึกค่า Cryptographic SHA-256 Hash ของแต่ละ Split, สถิติการแบ่งกลุ่ม (Leakage Stats), และ Lineage Trace ย้อนกลับไปยัง Source Document ID และ Consent ID
2. **DVC Hash**: คำนวณค่า **SHA-256** ของชุดข้อมูลทั้งหมด และบันทึกลงในคอลัมน์ `dvc_hash` ของตาราง `DatasetExport`
3. **MLflow Tracking Integration**:
   - บันทึก Parameters: Filter criteria, Format, Split ratios, Model target
   - บันทึก Metrics: Total records, Vocabulary size, Distribution per role
   - บันทึก Artifact URI และ Manifest Path เพื่อให้กระบวนการฝึกสอนโมเดลสามารถดึงไปใช้งานได้อย่างอัตโนมัติ

---

## 6. ท่อประมวลผลการฝึกสอนโมเดล (Fine-Tuning Pipeline: LoRA & QLoRA)

DataHub พัฒนาระบบ Fine-Tuning Orchestrator (`apps/backend/src/training` และ `services/ai-service/src/routers/training.py` / `training_runner.py`):
1. **PEFT Configuration Generator**: รองรับการสร้างคอนฟิก `LORA`, `QLORA` (4-bit), และ `FULL` ตามมาตรฐาน Hugging Face PEFT
2. **โหมด `DRY_RUN` vs `REAL_TRAINING`**:
   - `DRY_RUN` (ค่าเริ่มต้น): ตรวจสอบ Hyperparameters และ Target Modules โดยไม่สร้าง Loss ปลอม, ไม่สร้าง `checkpoint_uri` ปลอม (`null`), และไม่สร้าง `ModelVersion` อัตโนมัติ
   - `REAL_TRAINING`: ต้องระบุ `datasetExportId` ที่มีไฟล์จริงใน MinIO, ตรวจ Zero-PII ทุกบรรทัด และส่งต่อไปยัง `GPU_TRAINING_WORKER_URL` หรือ OpenAI Fine-Tuning API (กรณีไม่ตั้งค่า Backend จริง ระบบคืน HTTP `503 Service Unavailable`)
3. **MLflow Experiment Lineage**: บันทึกลง MLflow REST API (คืน `null` เมื่อ MLflow ออฟไลน์ ไม่ปลอม Run ID)

---

## 7. ระบบทดสอบวัดผลอัตโนมัติ (Fail-Closed Evaluation Harness)

- ปฏิเสธ placeholder URIs (`pending://`, `simulated://`)
- ประเมินจาก `generated_outputs` จริง (JSON format adherence, structured completeness, `scan_text_for_pii`) หรือส่งต่อไปยัง `GPU_TRAINING_WORKER_URL/v1/evaluate`
- หากไม่มีทั้ง GPU Evaluator และ `generated_outputs` จริง จะคืนสถานะ `NOT_EVALUATED` (`rubric_score = null`, `zero_pii_verified = false`, `overall_quality_pass = false`)

---

## 8. ทะเบียนโมเดลและด่านตรวจความปลอดภัย (Model Registry & 8-Point Production Gate)

1. **วงจรชีวิตโมเดล**: จัดเก็บในตาราง `model_versions` (`ModelVersion`) ผ่าน 4 สถานะ: `CANDIDATE` ➔ `STAGING` ➔ `PRODUCTION` ➔ `ARCHIVED`
2. **8-Point Production Integrity Gate** (เฉพาะ `ADMIN`):
   - `artifactUri` ต้องไม่ใช่ `pending://` หรือ `simulated://` และมีไฟล์จริงใน Object Storage (`MinioService.artifactExists()`) หรือเป็นโมเดล `ft:*`
   - `TrainingJob` ต้นทางต้องมีสถานะ `COMPLETED` และไม่ใช่ `DRY_RUN`
   - `DatasetExport` ต้นทางต้องไม่มี Consent ที่ถูกเพิกถอนหรือหมดอายุ
   - `benchmarkScore >= minQualityScore` (ค่าเริ่มต้น `0.80`) และ `piiScanPassed === true`
   - Archive เวอร์ชัน `PRODUCTION` เดิมแบบ Atomic และบันทึก `AuditLog` (`MODEL_PROMOTED_TO_PRODUCTION`)
3. **การเชื่อมโยงสู่ InterviewX Core**: ให้บริการ Endpoint `GET /api/v1/training/models/active`

---

## 9. การส่งออกข้อมูลจาก Authentic DataHub (Track-Isolated Export Gate)

- รองรับการประเมินสิทธิ์ก่อน Export แยกตาม Track (`/api/v1/authentic/exports/commercial/evaluate` และ `/api/v1/authentic/exports/research/evaluate`)
- รูปแบบปลายทาง (`AuthenticExportPurpose`): `RAG_PREPARATION`, `FINETUNING_CHATML`, `FINETUNING_ALPACA`, `BENCHMARK_EVAL`, `RAW_BUNDLE`
- บังคับใช้ `AuthenticExportEligibilityService`: เวอร์ชันต้องอยู่ในสถานะ `FROZEN`, ห้าม Class E, ห้ามข้าม Track A/B และต้องมีระเบียนที่ผ่านการตรวจทาน (`APPROVED`) > 0 รายการ


### GPU adapter Benchmark and Compare

For `gpu-worker://` checkpoints, `/training/models/:id/compare` and
`/training/models/:id/benchmark` route inference through AI Service to the configured
`GPU_TRAINING_WORKER_URL` at authenticated `POST /v1/generate`. Cloud models keep
using their existing provider APIs. The worker only generates outputs; AI Service
validates the response with Pydantic and computes existing comparison/benchmark metrics.

Worker request: `base_model`, optional `model_checkpoint_uri` (null for base),
`prompts` (1?10), `system_prompt`, and `temperature`. Response: `outputs`, one
`{text, latency_ms}` per prompt in order. Benchmark batches up to 10 prompts in one
model load. Compare loads base and adapter sequentially. GPU execution is serialized
with training; generation returns 503 when busy. Adapter paths must resolve within
`GPU_WORKER_OUTPUT_DIR`, contain `adapter_config.json`, and match the requested base.

Upgrade both AI Service and `infra/colab/gpu_training_worker.py`; use the matching
notebook checksum. Back up `/content/interviewx-checkpoints` before replacing or
restarting a Colab runtime. Stop the worker server, update its Python source, then
rerun notebook cells 4 and 5 without rerunning training. Existing adapters remain
usable if their paths and base models match; worker job history is in memory.
An old worker without `/v1/generate` produces an explicit upgrade error. No inference
response, missing checkpoint, malformed response, or inference failure must produce
a successful benchmark or synthetic comparison output.

Scores remain heuristic checks of length, requested JSON syntax, and PII patterns.
They do not measure factual correctness or replace held-out evaluation and human review.
GPU latency excludes loading the model; Compare loads models twice and can take minutes.
