# 06 — Model Evaluation and Benchmark Plan

> **วัตถุประสงค์:** วางมาตรฐานการประเมินโมเดลและการทำ Benchmark ที่ทำซ้ำได้ (Reproducible), แยกภารกิจอย่างชัดเจน (Task-Specific), ไม่ปรุงแต่งตัวเลขที่ขาดหาย, และกำหนดแนวทางการเก็บรักษาผลลัพธ์ Historical Inference Latency อย่างซื่อสัตย์ (Sections 11 & 12)  
> **แผนภาพที่รวมในเอกสารนี้:** Diagram 7 (Model Evaluation Workflow) และ Diagram 8 (Benchmark Execution Workflow)

---

## 1. สถานะเมตริกการประเมินปัจจุบัน vs สิ่งที่ต้องเพิ่มเติม (Section 11.1–11.6)

| หมวดหมู่เมตริก | สิ่งที่ระบบคำนวณได้แล้ววันนี้ (พร้อมหลักฐานโค้ด) | สิ่งที่ยังขาด / ต้องเพิ่มใน Stage 4 |
|---|---|---|
| **11.1 Training Metrics** | `train_loss`, `step`, `epoch`, `learning_rate`, `examples_trained` (`gpu_training_worker.py:524-530,585-594`); `trained_tokens` จาก OpenAI (`training_runner.py:549`) | `eval_loss` (ฟิลด์มีแต่เป็น `None` เสมอเพราะไม่ส่ง `val` split), `perplexity` (`None` เสมอ), `training_duration_sec`, `effective_batch_size`, `peak_vram_mb`, `checkpoint_size_bytes`, GPU utilization |
| **11.2 Inference Metrics** | Per-prompt end-to-end `latency_ms` (`gpu_training_worker.py:185`, `training_runner.py:729,763`, `llm_service.py:292`); `avg_latency_ms` (`training_runner.py:938`); token counts เฉพาะใน `llm_provider.py` & `llm_service.py` | **TTFT (Time to First Token)**, **tokens/sec**, **input/output token counts บน GPU worker & benchmark/compare**, **P50 & P95 latency**, **failure rate**, **timeout rate**, **peak inference VRAM** |
| **11.3 Question Generation Metrics** | `GenerationQualityMetrics` (`question_diversity_engine.py:134-154`): exact/near/semantic duplicate rate, intent/scenario diversity, subskill/competency/dimension coverage, role/skill relevance, blueprint compliance; 8D diversity (`diversity_analyzer.py`) | Thai language naturalness score (นอกเหนือจาก script-mixing rule), difficulty alignment check, technical correctness rubric, required field completeness rate |
| **11.4 Answer Evaluation Metrics** | `compute_nfr02_calibration` (`interview_dataset_validator.py:137-183`): **Pearson `r`** และ **MAE** เทียบ DS06 human scores (ต้องมี `>=5` pairs; gate `r>=0.70`, `MAE<=15`); Evidence coverage ratio (`multidimensional_evaluator.py:249-268`) | **RMSE**, **Spearman correlation (`rho`)**, **Quadratic Weighted Kappa (QWK)**, per-rubric-dimension agreement, score consistency (repeat-run variance) — **กฎเหล็ก: คำนวณเฉพาะเมื่อมี expert-labeled reference scores จริงเท่านั้น ห้ามเมกค่า!** |
| **11.5 Explainability Metrics** | โครงสร้างฟิลด์ `reasoning`, `matched_excerpt`, `rationale`, `retrieved_sources`, `grounding_verified` (`rag_grounding_service.py:59,62` — ปัจจุบันตรวจแค่ `len(retrieved) > 0`!) | **Citation precision/recall** (ตรวจว่า `[SOURCE_ID]` ที่อ้างมีจริงและรองรับคำกล่าวอ้าง), **evidence grounding accuracy**, **unsupported claim / hallucination rate**, **rubric-to-feedback consistency**, **feedback actionability** |
| **11.6 Structured Output Metrics** | `json_format_adherence` (`json.loads` dict/list ใน `training_runner.py:902-913` & `gpu_training_worker.py:793-801`); Pydantic reject ใน `llm_service.py:332-345` | **JSON Schema compliance rate** (ตรวจครบ keys/types/score bounds), **missing required field rate**, **invalid value rate**, **parsing failure rate** (แยก raw valid vs post-fence-strip) |

---

## 2. หลักการประเมินแบบแยกภารกิจ (Task-Specific Evaluation Policy)

**ข้อกำหนดสำคัญ:** ห้ามกล่าวอ้างว่าโมเดลสามารถทำ Rubric Answer Evaluation ได้แม่นยำเพียงเพราะโมเดลนั้นสร้างคำถามสัมภาษณ์ได้ดีหรือมี latency ต่ำ ทุกภารกิจต้องมี Evaluation Configuration, Reference Dataset และ Acceptance Criteria แยกกัน:

| Task ID | ภารกิจการประเมิน | Dataset ที่ใช้ | Primary Metrics | Guardrail / Fail-Closed Rule |
|---|---|---|---|---|
| **EVAL-T1** | Interview Question Generation | `DS01–DS03` + Profile Prompt Set | Relevance, Domain Alignment, Diversity, Duplicate Rate, Thai Naturalness, Schema Compliance | ต้องระบุภาษา (TH/EN/MIXED) และระดับประสบการณ์ชัดเจน |
| **EVAL-T2** | Dynamic Follow-up Generation | Multi-turn Context Cases | Context Grounding, Non-Repetition, Probing Depth, Thai Quality | แยกคะแนนออกจาก initial question generation |
| **EVAL-T3** | Domain Knowledge & Technical Correctness | `DS02` Track A + SME Verified Set | Technical Accuracy, Hallucination Rate, Grounding Precision | ใช้ `grounding_verified` จริง ไม่ใช่แค่ `len(retrieved) > 0` |
| **EVAL-T4** | Answer Evaluation & Rubric Scoring | `DS06` Gold Standard (**Expert-Labeled Only**) | Pearson `r`, Spearman `rho`, MAE, RMSE, QWK, Per-Dimension Agreement, Score Consistency | หากไม่มี expert reference labels → แสดงสถานะ `NOT_EVALUATED (Missing Expert Reference)` เสมอ |
| **EVAL-T5** | Evidence Extraction & Explainable Feedback | `DS05–DS06` + `multidimensional_evaluator` | Evidence Grounding, Unsupported Claim Rate, Rubric↔Feedback Consistency, Actionability | บังคับ `inferred_absent_evidence = false` |
| **EVAL-T6** | Structured Output Compliance | All JSON-Output Tasks | JSON Validity, Schema Compliance, Missing Field Rate, Invalid Value Rate, Parse Failure Rate | รายงานทั้ง Raw Output และ Parsed Output โดยไม่แก้เงียบๆ |

---

## 3. มาตรฐานการควบคุมความยุติธรรมของ Benchmark (Fair Benchmarking Controls — Section 11.7)

จากการตรวจสอบพบว่า `training_runner.py:885-945` (`run_real_cloud_benchmark`) จำกัดที่ 10 prompts, ไม่มีการ warm-up, ไม่กำหนด inference seed, ไม่บันทึก hardware/revision/quantization/chat_template/prompt_version, และไม่วัด output token count ทำให้ยังไม่สามารถเปรียบเทียบความเร็วหรือคุณภาพข้ามรุ่นอย่างยุติธรรมได้

**เงื่อนไขควบคุมบังคับ (Fair Benchmark Run Manifest) ที่เสนอใน Stage 4:**
1. **Model & Environment Identity:** `base_model`, `base_model_revision` (HF commit SHA), `adapter_version` / `artifact_sha256`, `quantization` (`4bit`/`8bit`/`fp16`/`gguf-q4_k_m`), `chat_template`, `hardware_profile` (GPU model, VRAM, driver, CUDA), `runtime_versions` (`torch`, `transformers`, `peft`, `unsloth`, `bitsandbytes`, `ollama`).
2. **Input & Decoding Parity:** `dataset_version_id` & `split` (`test`), `prompt_version` & `prompt_sha256`, `temperature`, `top_p`, `max_new_tokens`, `context_length`, `random_seed` (เมื่อ provider รองรับ).
3. **Measurement Protocol:** `warmup_runs` (เช่น 1–2 ครั้งที่ไม่นับรวมสถิติ), `repeated_runs` (เช่น N≥3 รอบเพื่อรายงาน mean, std, P50, P95), บันทึก `input_tokens`, `output_tokens`, `ttft_ms`, `e2e_latency_ms`, `tokens_per_second`, `peak_vram_mb`, `failure_rate`, `timeout_rate`.
4. **Fair Comparison Rules:**
   - ระบบต้องแสดงคำเตือน **Condition Mismatch Warning** ทันทีหากเปรียบเทียบ 2 การทดลองที่ต่าง Hardware, Quantization, Dataset Version, Prompt Version หรือ `max_new_tokens`
   - **ห้ามตีความว่า latency ที่สั้นลงหมายถึงประสิทธิภาพที่ดีขึ้น** โดยไม่พิจารณา `output_tokens` และ `tokens_per_second` ควบคู่กัน
   - **ห้ามจัดอันดับ "Best Model" จาก latency เพียงอย่างเดียว** — ต้องให้ผู้ทดลองเลือกเมตริกหลัก (เช่น Quality + Schema Compliance + Throughput) อย่างโปร่งใส

---

## 4. การตรวจสอบและการเก็บรักษาผลลัพธ์ประวัติย้อนหลัง (Historical Results — Section 12)

### 4.1 ตารางผลลัพธ์ที่ทีมเคยรายงานไว้ (Historical Reported Inference Latency)

| Model | Base Model | Fine-tuned Model | หมายเหตุเชิงข้อเท็จจริง |
|---|---:|---:|---|
| Typhoon 2 8B | 15.6 seconds | 3.7 seconds | ได้รับเลือกเป็น preliminary candidate จากสมดุลคุณภาพภาษาไทยและเวลาตอบสนอง (แต่ไม่ใช่ fine-tuned model ที่เร็วที่สุดในตารางนี้) |
| Llama 3.1 8B | 18.7 seconds | 3.5 seconds | เร็วที่สุดในกลุ่ม fine-tuned ตามตัวเลขที่รายงาน |
| Qwen 2.5 7B | 24.7 seconds | 24.7 seconds | ไม่มีรายงาน output token count หรือสาเหตุที่เวลาไม่ลดลง |
| Gemma 2 9B | 67.0 seconds | 65.6 seconds | ช้าที่สุดในตารางที่รายงาน |

### 4.2 ผลการสืบค้นต้นฉบับใน Repository (Confirmed Absence)
จากการตรวจค้นแบบ Read-Only ครบ **523 ไฟล์** (`apps/`, `services/`, `infra/`, `data/`, `docs/`, `docs-interviex/`, `context/`, `InterviewX_GoogleDrive_Backup/`, root docs), ตรวจสอบ binary model checkpoints (`.safetensors`, `.gguf`, `.pt`, `.bin`, `.ckpt`), ตรวจสอบเซลล์ output ใน `infra/colab/InterviewX_GPU_Training_Worker.ipynb` (ทุกเซลล์มี `"outputs": []`), และตรวจ `git log`:
- ตัวเลข `15.6`, `18.7`, `24.7`, `67.0`, `65.6`: **พบ 0 รายการ** ทั่วทั้ง repository
- ตัวเลข `3.7` และ `3.5`: พบเฉพาะ false positives (เลขหัวข้อเอกสาร, รหัสอาชีพ ESCO, คลาส Tailwind, `gemini-3.5-*`, เกณฑ์ผ่าน)
- ไฟล์ผล benchmark, training logs, loss curves หรือ model checkpoints: **พบ 0 ไฟล์** ใน repository

### 4.3 การจัดประเภทและนโยบายการแสดงผล (Mandatory Provenance Taxonomy)
- **การจัดประเภท:** จัดให้ตัวเลขทั้ง 4 รุ่นข้างต้นเป็น **`HISTORICAL_REPORTED (Incomplete Provenance)`**
- **ข้อห้ามเด็ดขาด:**
  1. ห้ามสร้าง/เมก metadata ที่ขาดหาย (เช่น GPU, token count, dataset version, seed)
  2. ห้ามนำตัวเลขเหล่านี้ไปแทรกในฐานข้อมูลเสมือนเป็นการทดลองที่รันใหม่ใน DataHub
  3. ห้ามกล่าวอ้างว่าตัวเลขนี้พิสูจน์ความแม่นยำของ Rubric Answer Evaluation หรือมีนัยสำคัญทางสถิติ หรือกล่าวอ้างว่า Typhoon 2 เร็วที่สุด (Llama 3.1 8B รายงาน 3.5s < 3.7s)
- **5 ป้ายกำกับแหล่งที่มาของข้อมูลที่ระบบต้องแยกให้ชัดเจน (Data Provenance Tags):**
  1. `MEASURED` — วัดจริงโดย Benchmark Runner ของ DataHub พร้อม Fair Benchmark Manifest ครบถ้วน
  2. `IMPORTED_HISTORICAL` — นำเข้าจากไฟล์ log/artifact ต้นฉบับในอดีตที่มีหลักฐานตรวจสอบได้
  3. `MANUALLY_REPORTED` — ตัวเลขที่ทีมรายงานด้วยตนเองโดยมี provenance ไม่สมบูรณ์ (เช่น ตาราง latency 4 รุ่นข้างต้น)
  4. `DEMONSTRATION` — ข้อมูลตัวอย่างเพื่อสาธิต UI เท่านั้น
  5. `UNAVAILABLE` — เมตริกที่ยังไม่ได้วัดหรือขาด reference labels (ห้ามแสดงเป็น `0` หรือค่าปลอม)

---

## 5. Diagram 7 — Model Evaluation Workflow

```mermaid
flowchart TD
    Select["1. Select Model Artifact (Base or Fine-Tuned)\n& Target Evaluation Task (EVAL-T1..T6)"]
    CheckRef{"Requires Expert\nReference Labels\n(e.g., EVAL-T4 Rubric)?"}
    NoRef["Return NOT_EVALUATED\n(Tag: UNAVAILABLE — Never Fabricate Metrics)"]
    LoadDS["2. Load Frozen Test Split / DS06 Gold Standard\n+ Versioned Prompt Template (SHA-256)"]
    RunInf["3. Execute Inference (Colab GPU / Ollama / Cloud)\nCapture Raw Output + Token Counts + Latency"]
    Parse["4. Structured Output Validator\nCheck Raw JSON, Schema Compliance,\nMissing Fields & Invalid Values (Keep Raw Output)"]
    Score["5. Task-Specific Scorers\nT1: Diversity/Thai | T4: Pearson/Spearman/MAE/RMSE/QWK |\nT5: Evidence Grounding & Unsupported Claim Rate"]
    Save["6. Persist Evaluation Report\n(PostgreSQL + MLflow Named Experiment)\nTag: MEASURED"]

    Select --> CheckRef
    CheckRef -->|"Yes & Missing"| NoRef
    CheckRef -->|"No or Present"| LoadDS --> RunInf --> Parse --> Score --> Save
```

---

## 6. Diagram 8 — Benchmark Execution Workflow

```mermaid
flowchart TD
    Setup["1. Configure Benchmark Suite\nSelect Candidate Models (Base vs Fine-Tuned)\nLock Test Split, Prompt Version, Temp/Top-P/MaxTokens, Seed"]
    Env["2. Capture Execution Environment\nRecord Hardware (GPU/VRAM), HF Revision SHA,\nQuantization, Chat Template, Runtime Versions"]
    Warmup["3. Warm-Up Phase\nRun 1-2 Warm-Up Prompts (Excluded from Metrics)"]
    Loop["4. Repeated Measurement Runs (N >= 3)\nPer Prompt: TTFT, E2E Latency, Input/Output Tokens,\nTokens/sec, Peak VRAM, Error/Timeout Status"]
    Quality["5. Compute Quality & Compliance Metrics\nSchema Compliance, Zero-PII, Task Quality Scores"]
    Agg["6. Aggregate Statistics\nMean, Std, P50, P95, Failure Rate, Throughput"]
    Parity{"Conditions Match\nAcross Compared Models?"}
    Warn["Attach Explicit Condition Mismatch Warning"]
    Store["7. Persist to ModelBenchmarkRun Ledger +\nMLflow (model-benchmarks) + Export Report\nTag: MEASURED"]

    Setup --> Env --> Warmup --> Loop --> Quality --> Agg --> Parity
    Parity -->|"No"| Warn --> Store
    Parity -->|"Yes"| Store
```
