# 05 — Dataset and Multi-Model Training Audit

> **ขอบเขตเอกสาร:** ตรวจรับ Dataset Generation & Quality Pipelines ทั้ง 11 ประเภท (Section 10), Authentic DataHub (`data/authentic/`), Multi-Model Training & `infra/colab/gpu_training_worker.py` (Section 9), และ Hugging Face Integration (Section 14)  
> **แผนภาพที่รวมในเอกสารนี้:** Diagram 5 (Dataset Lifecycle) และ Diagram 6 (Training Experiment Workflow)

---

## 1. การตรวจสอบ Dataset Types ทั้ง 11 ประเภท (Section 10 Audit)

| # | Dataset Type (Section 10) | สถานะจริงในโค้ด | Source File & Pydantic Schema | การตรวจสอบคุณภาพ, ภาษา, Provenance & ข้อสังเกต |
|---|---|---|---|---|
| 1 | **Professional Profile** | **Implemented** | `universal_generator.py:107-481` → `ProfessionalProfileData` (`schemas/synthetic_universal.py:22-43`) | แยก Student vs Experienced; ตรวจ `ConsistencyValidationEngine` (chronology/seniority); ระบุ `is_synthetic: true`; Export ผ่าน `ExportService` (8 formats) |
| 2 | **Resume / CV** | **Implemented** | `universal_generator.py:487-687` → `ResumeCVData` (`synthetic_universal.py:47-58`) + Parser `ResumeProfileData`/`DeepProfileData` (`schemas/profile.py`) | รองรับทั้ง Synthetic และ Real Authorized (PDPA + PII Vault AES-256-GCM); **พบช่องโหว่:** `llm_extractor.py:118-141` ตั้ง `scrub_pii=False` เมื่อส่งเรซูเม่จริงให้ external LLM |
| 3 | **Academic CV** | **Implemented** | `universal_generator.py` (`generate_academic_cv`) → `AcademicCVData` (`synthetic_universal.py:179-194`) | ใช้คลังมหาวิทยาลัยไทยและสากล (`data_banks/institution_banks.py`); ตรวจความสอดคล้อง GPA/ปีการศึกษา |
| 4 | **Portfolio Case Study** | **Implemented** | `universal_generator.py:1580-1662` → `PortfolioCaseStudyData` (`synthetic_universal.py:198-221`) | ตรวจ tool overlap ใน `consistency_engine.py`; ใช้ข้อมูลสังเคราะห์แยกชัดเจน |
| 5 | **Supporting Document** | **Implemented** | `universal_generator.py:1668-1752` → `SupportingDocumentData` (`synthetic_universal.py:225-240`) | ฝังลายน้ำบังคับ `SYNTHETIC_SIMULATED_NOT_OFFICIAL` และตรวจ `detect_prompt_injection` (`consistency_engine.py:198`) |
| 6 | **Interview Question** | **Implemented (2 Pipelines)** | `question_diversity_engine.py` + `universal_generator.py:1761-1787` (`InterviewQuestionData`) และ `DS03InterviewQuestion` (`interview_datasets.py:79-94`) | มี 5-level dedup + role-masked generic template detector + single-slot regeneration; **พบบั๊ก:** `routers/interview_datasets.py:173` เรียก `validate_text(text, lang)` ผิด signature (เกิด `TypeError`) |
| 7 | **Interview Answer** | **Implemented (2 Pipelines)** | `ten_domain_diversity.py:58-249` (`InterviewAnswerData`, 6 grades: Excellent→Irrelevant) และ `DS05ReferenceAnswer` / `DS06EvaluationCase` (`interview_datasets.py:116-162`) | ตรวจ DS06 gold-standard ต้องผ่าน expert review และกัน verbatim copy จาก DS05 (`interview_dataset_validator.py:109-125`) |
| 8 | **Rubric Evaluation** | **Implemented (2 Pipelines)** | `ten_domain_diversity.py:294-383` (`RubricEvaluationData`), `DS04RubricAnchor` (4-dim), และ `InterviewFlexibleRubric` (17-dim, 9 frameworks) | รองรับทั้ง STAR และ 8 Non-STAR frameworks โดยบังคับ `inferred_absent_evidence=False`; **ข้อควรปรับ:** ปรับคำอธิบาย 4-dim vs 5-dim ให้สอดคล้องกับ Experiment Profile |
| 9 | **Feedback** | **Implemented** | `ten_domain_diversity.py:386-470,512-553` → `FeedbackData` (`synthetic_universal.py:142-157`) | ตรวจ rubric↔feedback alignment ใน `consistency_engine.py` และ `test_ten_domains_end_to_end.py`; มี AI Export Profile `FEEDBACK_GENERATION` แยกต่างหาก |
| 10 | **Follow-up Question** | **Embedded Only (ยังไม่เป็น Standalone Type)** | ฝังใน `InterviewQuestionData.sample_follow_ups` (`L83`), `DS03InterviewQuestion.follow_up_questions` (`L90`), `InterviewEvaluationResult.follow_up_question` (`L98`) | ยังไม่มี generator/schema แยกเฉพาะสำหรับ multi-turn follow-up evaluation — แนะนำให้เพิ่มใน Stage 3/4 เพื่อประเมิน dynamic follow-up ได้ชัดเจน |
| 11 | **Domain Knowledge** | **Implemented ใน DS01/DS02 & Authentic เท่านั้น** | `DS01RoleCompetency` (`L49-60`), `DS02TechnicalKnowledge` (`L63-76`), `data/authentic/` Track A (44,296 records) | ไม่มีใน `UniversalSyntheticGenerator` (ซึ่งมี `scenario` แทน); DS02 บังคับ Track A Commercial-Safe เท่านั้น |

### 1.1 คุณภาพข้อมูล, Data Leakage Prevention และ Provenance
- **Language Policy (`language_config.py`, `language_validator.py`):** รองรับ TH / EN / MIXED พร้อม NFC + Sara Am normalization (`\u0E4D\u0E32 → \u0E33`) และการ mask ศัพท์เทคนิค/URL/โค้ดก่อนตรวจความถูกต้องของภาษาไทย
- **Deduplication 3 ชั้น:** (1) Authentic M3 exact `record_id` + `original_text_sha256`, (2) Quality Stage 3 canonical SHA-256 + Thai TCC 3/4-grams + MinHash LSH + TF-IDF cosine + Stage 4 semantic embeddings, (3) Question Diversity Engine 5-level dedup + generic template detection
- **Train/Val/Test Leakage Prevention (`apps/backend/src/export/export.service.ts:220-310`):**
  - **จุดแข็ง:** `assignGroupedSplits` จัดกลุ่มตาม `subjectId`/`candidate_id`/`sourceDocumentId`/`id` และเรียงด้วย SHA-256 hash เพื่อสร้าง `splits/train.*`, `splits/val.*`, `splits/test.*` พร้อม per-split SHA-256 hashes (ไม่เกิด candidate leakage)
  - **ช่องว่างที่ตรวจพบ:** `training_runner.py` ยังส่งไฟล์ export หลัก (ไม่ใช่ `splits/train.jsonl`) ไปเทรน และ `gpu_training_worker.py` ไม่รับ `eval_dataset` (`splits/val.jsonl`) ทำให้ไม่สามารถวัด `eval_loss` ระหว่างการเทรนได้ และอาจเกิดการนำข้อมูล validation/test ปะปนเข้าไปในการเทรนหากไม่เลือกไฟล์ split ให้ถูกต้อง!
- **Synthetic vs Authentic Separation:** `AuthenticDerivedRecord` และ `AuthenticRecordIntentCompetency` ถูกบังคับด้วย PostgreSQL `CHECK` constraint ให้ `is_authentic_source = false` เสมอ และ `DatasetRecord` จาก `SyntheticService` แยกตาราง/flag ออกจากข้อมูลจริงชัดเจน (**ข้อควรระวัง:** `SyntheticService.createUniversalJob` บรรทัด `281` ตั้ง `qualityStatus: 'VERIFIED'` โดยอัตโนมัติ — ควรระบุให้ชัดเจนว่าเป็น `SYNTHETIC_AUTO_VERIFIED` เพื่อไม่ให้สับสนกับ expert-verified human records)

---

## 2. การตรวจสอบ Authentic DataHub (`data/authentic/`)

- **แหล่งข้อมูลที่ขึ้นทะเบียน (`source_inventory.json` & `LICENSE_VERIFICATION_MATRIX.json`):** 19 แหล่ง — 9 `TRACK_A_COMMERCIAL` (7 ดาวน์โหลดอัตโนมัติ, 2 WAF-blocked manual drop-in), 3 `TRACK_B_RESEARCH_ONLY`, 5 `PENDING_REVIEW`, 2 `REJECTED_CLASS_E`
- **สถานะล่าสุดที่ยืนยัน (`manifests/validation_results.json`, `2026-12-13T17:01:13Z`):**
  - `overall_pass: true`, `raw_files_checked: 17`, `checksum_failures: []`, `schema_errors: 0`, `duplicate_record_ids: 0`, `separation_violations: []`
  - **Track A Commercial:** **44,296 records** (O*NET 22,860 + ESCO 17,597 + TPQI ภาษาไทย 3,606 + OPM 112 + UK-SP 98 + VA-PBI 12 + ILR-SPK 11; ภาษาอังกฤษ 91.9%, ภาษาไทย 8.1%) + `processed/software_it_authentic_track_a.jsonl`
  - **Track B Research Only:** `total_records: 0`, `by_source: {}`
- **สาเหตุแท้จริงของ Failure ใน `test_pipeline_invariants.py:108`:**
  - ใน commit แรก `6aa8a5fc` (2026-12-06) รัน `run_pipeline.py --include-auxiliary-anthropic` ได้ 1,250 Track B records (`SRC-B-ANTHROPIC-AUX`)
  - ใน commit `52afb66d` (2026-12-14) รัน `run_pipeline.py` ใหม่โดย **ไม่ใส่** `--include-auxiliary-anthropic` ทำให้ `validation_results.json` อัปเดต `track_b_research_only.by_source` เป็น `{}` ส่งผลให้ `test_pipeline_invariants.py:108` เกิด `KeyError: 'SRC-B-ANTHROPIC-AUX'` และ `test_authentic_pipeline_m3.py:321,532` เกิด `FileNotFoundError` สำหรับ `creatives_transcripts.csv` (ไฟล์ raw ถูก `.gitignore`)
  - **ข้อปฏิบัติ:** ห้ามสร้างข้อมูลปลอมเพื่อทำให้ test ผ่าน — ต้องให้ทีมอนุมัตินโยบาย Track B fixture/manifest ก่อนปรับ test ใน Stage 3

---

## 3. Diagram 5 — Dataset Lifecycle

```mermaid
flowchart TD
    subgraph Sources["1. Data Sources (Strict Provenance Separation)"]
        S_AuthA["Authentic Track A\nCommercial-Safe\n(O*NET, ESCO, TPQI, OPM — 44,296 recs)"]
        S_AuthB["Authentic Track B\nResearch-Only\n(Isolated Bucket & DB Track)"]
        S_Real["Authorized Real CVs\n(PDPA Active Consent +\nAES-256-GCM PII Vault)"]
        S_Syn["Synthetic Studio\n(10 Types + 6 Answer Grades +\nWatermark + Diversity Engine)"]
        S_DS["Interview Domain Datasets\n(DS01-DS06 + MultiDim 17 Dims)"]
    end

    subgraph Ingest["2. Ingestion, Validation & Quality Stages"]
        Q_Parse["Extract & Normalize\n(SHA-256 Raw Immutable / OCR / Quarantine)"]
        Q_Stages["Quality Gates\nLanguage TH/EN (Stage 2) | Dedup 3-Layer (Stage 3) |\nSemantic Intent (Stage 4) | 8D Diversity (Stage 5)"]
        Q_Human["Human SME Review & SoD\n(Creator != Reviewer; Zero Auto-Approval;\nDS06 Gold Standard Expert Gate)"]
    end

    subgraph Freeze["3. Versioning & Leakage-Safe Splitting"]
        V_Freeze["Dataset Version Freeze\n(10-Point Check + SHA-256 Manifest +\nPostgreSQL Immutability Triggers)"]
        V_Split["Candidate-Grouped Deterministic Split\n(SHA-256 Subject Grouping:\ntrain / val / test + Per-Split Hashes)"]
        V_PII["Fail-Closed Zero-PII Export Gate\n(Strip PII + Active Consent Re-check)"]
    end

    subgraph Exports["4. Task-Specific Export Profiles (SeaweedFS S3)"]
        E_Train["Training Splits\n(ChatML / Alpaca / ShareGPT\nsplits/train.jsonl + val.jsonl + test.jsonl)"]
        E_AI["5 AI Export Profiles\n(RAG, Question Gen, Answer Eval,\nFeedback, Fine-Tuning + Dataset Card)"]
        E_Bundle["Optional 7-File Core Bundle\n(Manual Transfer Package + SHA-256)"]
    end

    Sources --> Q_Parse --> Q_Stages --> Q_Human --> V_Freeze --> V_Split --> V_PII
    V_PII --> E_Train
    V_PII --> E_AI
    V_PII --> E_Bundle
```

---

## 4. การตรวจสอบ Multi-Model Training & Colab GPU Worker (Section 9)

### 4.1 Model Repository Identifiers ที่พบจริงในโค้ด (ไม่ปรุงแต่ง ID ใหม่)

| Model Family | Exact HF / Provider Identifier ในโค้ด | Legacy Alias Mapping | Min VRAM | Chat Template ที่กำหนด (`resolve_chat_template`) | สถานะการตรวจสอบ |
|---|---|---|---|---|---|
| **Typhoon 2 8B** *(Default)* | `scb10x/llama3.1-typhoon2-8b-instruct` | — | `16GB` | `"llama-3.1"` (`unsloth.get_chat_template`) | ตรงกันทั้ง NestJS/FastAPI/Colab; **ยังไม่ pin `revision`**; ต้องตรวจบน GPU จริงว่า `unsloth` mapping ตรงกับ tokenizer ของ `scb10x` 100% |
| **Llama 3.1 8B** | `unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit` | `meta-llama/Llama-3.1-8B-Instruct` | `16GB` | `"llama-3.1"` (`unsloth.get_chat_template`) | ตรงกันทุกชั้น; **ยังไม่ pin `revision`** |
| **Qwen 2.5 7B** | `unsloth/Qwen2.5-7B-Instruct-bnb-4bit` | `Qwen/Qwen2.5-7B-Instruct` | `16GB` | `"qwen-2.5"` (`unsloth.get_chat_template`) | ตรงกันทุกชั้น; **หมายเหตุ:** `UNSLOTH_4BIT_MODEL_MAP` มี `Qwen/Qwen2.5-3B-Instruct` ที่ไม่อยู่ใน allowlist (422) |
| **Gemma 2 9B** | `unsloth/gemma-2-9b-it-bnb-4bit` | — | `16GB` | `"gemma"` (**Native tokenizer template**, ข้าม `get_chat_template`, ตรวจ `<start_of_turn>`/`<end_of_turn>`, พับ system ลง user turn แรก) | โค้ด worker ปรับปรุงดีแล้วแต่ **CPU tests 2 เคสล้มเหลว** เพราะ mock tokenizer ยังคืน `"chat"` / `"Formatted ChatML"` |
| **Gemma 3 12B** | `unsloth/gemma-3-12b-it` | — | `24GB` | `"gemma-3"` (`unsloth.get_chat_template`, พับ system ลง user turn แรก) | ตรงกันทุกชั้น; ต้องใช้ GPU ≥24GB (L4/A100) ไม่เหมาะกับ T4 16GB |
| **OpenAI Cloud** | `gpt-4o-mini-2024-07-18`, `gpt-4.1-mini-2025-04-14`, `gpt-4.1-nano-2025-04-14` | — | Cloud | OpenAI ChatML JSONL | `training.service.ts:293` fallback list ขาด `gpt-4.1-nano-2025-04-14` |
| **Gemini Cloud** | `models/gemini-3.8-flash`, `models/gemini-3.5-flash`, `models/gemini-3.5-flash-lite`, `models/gemini-2.5-pro` | — | Cloud | Gemini `{text_input, output}` | **HIGH RISK:** ชื่อ `gemini-3.8-flash` / `3.5-flash` ต้องยืนยันกับ Google GenAI Tuning API จริงก่อนใช้งาน (และห้ามส่ง API key ใน URL query string `?key=...`) |

### 4.2 ผลการตรวจเชิงลึก `infra/colab/gpu_training_worker.py` (839 บรรทัด)

| หัวข้อที่ตรวจสอบ (Section 9) | ข้อเท็จจริงจากโค้ด (`gpu_training_worker.py`) | ช่องว่าง / ข้อบกพร่องที่ต้องปรับปรุงใน Stage 3 |
|---|---|---|
| **Dynamic `base_model`** | ใช้ `SupportedBaseModel` validator (`L56-75, 102-127`) รับโมเดลแบบ dynamic จาก allowlist 5 รุ่น ไม่ได้ล็อก Qwen เท่านั้น | ลบ entry `Qwen/Qwen2.5-3B-Instruct` ที่ไม่อยู่ใน allowlist ออกจาก `UNSLOTH_4BIT_MODEL_MAP` หรือขึ้นทะเบียนอย่างเป็นทางการ |
| **`resolve_chat_template` & `_configure_chat_tokenizer`** | Fail-closed (`ValueError` ถ้าไม่รู้จัก model, `L224`); Gemma 2 ใช้ native tokenizer template พร้อม smoke check (`L277-316`); พับ leading `system` ลง `user` สำหรับ Gemma 2/3 (`L247-261`) | **ข้อควรระวัง:** Typhoon 2 8B (`scb10x/llama3.1-typhoon2-8b-instruct`) ถูกส่งเข้า `get_chat_template(..., "llama-3.1")` — ต้องตรวจสอบว่าไม่ไปทับ special tokens / chat_template เฉพาะของ Typhoon 2 (แนะนำให้เพิ่ม smoke-test validation คล้าย Gemma 2 สำหรับทุกตระกูลโมเดล!) |
| **Tokenizer EOS & Padding** | `_format_example` (`L507-513`) เรียก `apply_chat_template(..., add_generation_prompt=False)` โดยไม่ตรวจว่าลงท้ายด้วย `eos_token`; ไม่ได้ตั้ง `pad_token` / `padding_side`; `/v1/evaluate` (`L778-787`) ไม่ส่ง `attention_mask` | บังคับตรวจ `eos_token` ท้ายตัวอย่างเทรน, ตั้ง `pad_token` + `padding_side` ให้ชัดเจน, และส่ง `attention_mask` ใน `/v1/evaluate` |
| **Quantization & LoRA Target Modules** | บังคับ `load_in_4bit=True` เสมอ (`L159, 487, 758`); target modules 7 ชั้น (`q,k,v,o,gate,up,down_proj`); `use_gradient_checkpointing="unsloth"` | ปัจจุบัน **เพิกเฉย** `req.method` และ `quantization` จาก payload และบังคับ `lora_dropout = 0.0` เงียบๆ เมื่อ `<= 0.05` (`L500`) — ต้องบันทึกค่าที่ใช้จริง (`effective_config`) กลับไปยัง NestJS/MLflow ไม่ซ่อน override |
| **Context Length & Validation Split** | `MAX_SEQ_LENGTH` default `2048` (`L46`); `SFTTrainer` (`L541-549`) ไม่รับ `eval_dataset` และตั้ง `save_strategy="no"` (`L400`) | รองรับ `val` split เพื่อให้ได้ `eval_loss` จริง และบันทึก checkpoint metadata/peak VRAM/wall-clock duration |
| **GPU Memory & Concurrency** | `_GPU_EXECUTION_LOCK` (`L88`), ปิด BF16 บน T4 (`L379-381`), `finally:` เรียก `gc.collect()` + `torch.cuda.empty_cache()` | เพิ่มการรายงาน `torch.cuda.max_memory_allocated()` และตรวจสอบ VRAM ขั้นต่ำ (เช่น เตือนหากรัน Gemma 3 12B บน T4 16GB) |
| **Checkpoint & Artifact Export** | บันทึกเฉพาะ LoRA adapter บน local disk (`gpu-worker:///content/...`, `L558-577`); GGUF `q4_k_m` เป็น optional flag; **ไม่มี Merged Safetensors**; **ไม่อัปโหลด MinIO/S3** | เพิ่ม optional S3/MinIO presigned upload + SHA-256 + `save_pretrained_merged` เพื่อแก้ Gate 2 failure และป้องกันข้อมูลหายเมื่อ Colab disconnect |
| **Notebook Sync & Security** | **SHA-256 mismatch จริง** (`b71b58...` vs `62abdd...`); **32/86 tests fail**; **hardcoded `NGROK_AUTHTOKEN`** (`interviewx_gpu_training_worker.py:1215`); **`/v1/evaluate` path traversal** (`L724-727`) | ต้องเพิกถอน token ทันที (P0), แยก `GPU_TRAINING_WORKER_TOKEN`, อัปเดต SHA-256, ปิด path traversal, และซ่อม 32 CPU tests |

---

## 5. การตรวจสอบ Hugging Face Integration (Section 14)

- **สถานะปัจจุบัน:** **ยังไม่มี** `HF_TOKEN` / `HUGGINGFACE_HUB_TOKEN` ใน `.env.example`, `docker-compose.yml`, `config.py` หรือ `infra/colab/`; ไม่มี `revision` pinning; ไม่มี model card / license lookup; ไม่มี `push_to_hub`
- **ข้อเสนอสำหรับ Stage 3 (Experimentation-First, No Auto-Publishing):**
  1. รองรับ `HF_TOKEN` แบบ **optional environment variable** (สำหรับ gated models เช่น Meta Llama 3.1 หากผู้ใช้มีสิทธิ์) โดยไม่ส่งค่า token กลับ Frontend
  2. บันทึก **exact HF commit SHA (`revision`)** และ **upstream license** ของ base model ลงใน `TrainingJob` และ `ModelVersion` เพื่อความสามารถทำซ้ำ
  3. คงให้การอัปโหลด artifact ขึ้น Hugging Face เป็น **Manual-Only + License Verification + Explicit Approval Gate** เท่านั้น ห้ามอัปโหลดอัตโนมัติโดยเด็ดขาด

---

## 6. Diagram 6 — Training Experiment Workflow

```mermaid
flowchart TD
    UI["1. Training Lab UI\nSelect Experiment Profile, Base Model,\nDataset Version (Train/Val Splits), Hyperparams"]
    API["2. NestJS TrainingService\nValidate Supported Model & Zero-PII Export\nCreate TrainingJob (QUEUED) + Record Config"]
    Mode{"Execution Mode?"}
    Dry["DRY_RUN Mode\nGenerate Verified PEFT Config Only\n(Null Checkpoint, Zero Fake Metrics)"]
    Real["REAL_TRAINING Mode\n(Explicit Human/Compute Approval)"]
    AI["3. FastAPI TrainingRunnerService\nLoad splits/train.jsonl + splits/val.jsonl\nRun Zero-PII Gate"]
    Target{"Compute Backend?"}
    Colab["Colab GPU Worker (Dedicated Token)\nPin Revision -> Validate Chat Template ->\n4-bit QLoRA SFT + Eval Loss + Peak VRAM"]
    Cloud["Cloud Fine-Tuning API\n(OpenAI / Verified Gemini)\nHeader Auth Only"]
    Persist["4. Artifact & Tracking Persistence\nUpload LoRA/Merged/GGUF + SHA-256 to S3\nLog Named MLflow Run + Close FINISHED"]
    Reg["5. Register CANDIDATE ModelVersion\nRecord Effective Hyperparams, Hardware,\nSoftware Versions, Revision & Checksum"]

    UI --> API --> Mode
    Mode -->|"DRY_RUN"| Dry
    Mode -->|"REAL_TRAINING"| Real --> AI --> Target
    Target -->|"GPU QLoRA"| Colab --> Persist
    Target -->|"Cloud"| Cloud --> Persist
    Persist --> Reg
```
