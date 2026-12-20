# 04 — Target Scope and Architecture (Stage 2 Scope Rebaseline)

> **กลยุทธ์สถาปัตยกรรม:** **Refine and Rebaseline, Not Rebuild**  
> **แผนภาพที่รวมในเอกสารนี้:** Diagram 2 (Target System Context), Diagram 4 (Target Component Architecture), Diagram 9 (Model Artifact Export Workflow), และ Diagram 11 (Optional Manual Artifact Transfer Boundary)

---

## 1. นิยามขอบเขตระบบเป้าหมาย (Target System Definition — Section 3)

| มิติ | นิยามเป้าหมาย |
|---|---|
| **System Name** | InterviewX DataHub |
| **System Type** | Independent AI Experimentation Platform |
| **Subtitle** | AI Experimentation & Model Benchmarking |
| **Primary Purpose** | Experimentation, Evaluation, Benchmarking, and Showcase |
| **Primary Users** | Development Team |
| **Showcase Audience** | Project Committee and Academic Advisors |
| **Research System Scope** | อยู่นอกขอบเขต formal system development scope ของตัวแอปพลิเคชันหลัก InterviewX |
| **Runtime Dependency on InterviewX** | **None** — DataHub และ InterviewX ต้องรันและใช้งานได้อิสระต่อกัน 100% |
| **Integration Method** | Optional manual transfer ของ experiment reports, datasets, และ model artifacts เท่านั้น |

**ข้อจำกัดที่ไม่สามารถต่อรองได้ (Non-Negotiable Constraints — Section 4):**
1. **System Independence:** ห้ามพึ่งพา InterviewX production APIs, production DB, auth service, ข้อมูลผู้ใช้จริง หรือ interview session data และ InterviewX ต้องไม่จำเป็นต้องให้ DataHub ออนไลน์ระหว่าง production inference
2. **Preserve Existing Work:** ห้ามลบ/เขียนทับ authentic datasets, synthetic datasets, raw files, dataset versions, provenance, licenses, training/experiment history, benchmark results, checkpoints, LoRA adapters, evaluation reports หรือ `docs-interviex/`
3. **No Unnecessary Architecture Migration:** คง NestJS, FastAPI, PostgreSQL, Redis/BullMQ, SeaweedFS/MinIO, Next.js และ self-hosted MLflow — ไม่ย้ายเป็น Rust/Microservices/Kubernetes/Enterprise MLOps
4. **Data Integrity:** รักษา PostgreSQL immutability triggers (18), `CHECK` constraints (37), dataset lineage, checksums และ frozen versions; ใช้เฉพาะ additive, backward-compatible changes

---

## 2. การแมป 10 Target Functional Modules เข้ากับโมดูลเดิม (Section 7 — Reuse, No Duplication)

| # | Target Module (Section 7) | โมดูล/เส้นทางเดิมที่นำกลับมาใช้ (Reuse) | การปรับปรุงเป้าหมาย (Refinement Only) |
|---|---|---|---|
| **7.1** | **Overview Dashboard** | `/` (`apps/frontend/src/app/page.tsx`) + `AnalyticsModule` + `TrainingModule` | แสดงสถิติจริงจาก DB (Datasets Authentic/Synthetic/Versions, Experiments, Base/Fine-tuned Models, Completed/Failed Jobs, Latest Benchmarks, Candidates); ลบป้าย `"Deferred MVP"` และค่า hardcode; ไม่เมกตัวเลขที่ยังไม่มี |
| **7.2** | **Dataset Lab** | `/synthetic`, `/resumes`, `/quality`, `/taxonomy` + `AuthenticModule`, `SyntheticModule`, `DocumentsModule`, `InterviewDatasetsModule`, `ExportModule` | คงการแยก Authentic vs Synthetic และ Track A vs Track B; ล็อกไม่ให้รวม license ขัดแย้ง; แก้ UI Export (`isSyntheticOnly` toggle + split validation `train+val<=1.0`) และส่ง `splits/train.jsonl` + `val.jsonl` เข้า training |
| **7.3** | **Training Lab** | `/datasets` (แยกโมดูล Training Lab) + `TrainingModule`, `SupportedModelsController`, `training_runner.py`, `infra/colab/gpu_training_worker.py` | Dynamic multi-model selection (5 GPU + verified Cloud), แสดง hyperparameters + training/validation loss curves + training history + checkpoint/artifact export; ซ่อม Colab SHA-256 & 32 tests |
| **7.4** | **Model Playground** | `/datasets` Tab 1 (แยกโมดูล Playground) + `TrainingService.runRagPlayground` / `compareModelVersion`, `rag_grounding.py`, `llm_service.py` | ทดสอบ Base & Fine-tuned model, prompt template/system prompt/params, แสดง **raw response** ควบคู่ parsed output (ไม่แก้เงียบๆ), token usage, latency, side-by-side compare, รองรับ Ollama/GPU local |
| **7.5** | **Evaluation Lab** | `/quality` (DS01–DS06 & MultiDim) + NestJS proxy ใหม่ไปยัง `interview_evaluation.py` + `multidimensional_evaluator.py` + `interview_dataset_validator.py` | แยกการประเมินตามภารกิจชัดเจน (Question Gen ≠ Rubric Answer Eval ≠ Follow-up ≠ Explainability ≠ Structured Output); คำนวณ MAE/RMSE/Pearson/Spearman/QWK **เฉพาะเมื่อมี expert-labeled reference scores** |
| **7.6** | **Benchmark Lab** | `/datasets` Benchmark Modal (ยกระดับเป็นโมดูล) + `TrainingService.benchmarkModelVersion` + `ModelBenchmarkRun` (additive) | Multi-model & Base vs Fine-tuned benchmark พร้อม TTFT, tokens/sec, P50/P95, output tokens, VRAM, quality metrics, Fair Benchmarking Controls, ranking ตามเมตริกที่เลือกชัดเจน, ไม่ตัดสินด้วย latency อย่างเดียว |
| **7.7** | **Experiment History** | `TrainingJob` + `ModelVersion` + `MlflowService` (named experiments + `FINISHED` lifecycle) | เก็บและแสดง Experiment ID/Name, Base Model + Revision SHA, Dataset Version, Config, Hardware, Seed, Artifact, Eval Results, Timestamps, Notes, Status, Software Versions |
| **7.8** | **Model Artifacts** | `/datasets` Tab 4 (ปรับบทบาทจาก Production Registry) + `ModelVersion` + `MinioService` | Lightweight Artifact Registry รองรับ LoRA adapter, Merged Safetensors, GGUF (optional), Tokenizer, Config, SHA-256 checksum verification, Download, Manual Export, Model Card — ไม่มี mandatory production approval/deployment |
| **7.9** | **Experiment Reports** | ต่อยอดจาก Dataset Card MD ใน `CoverageAndExportService` + Report Builder ใหม่ | สร้างและส่งออกรายงาน (Markdown, JSON, CSV, Printable `@media print`) ครอบคลุม Objective, Model, Dataset, Methodology, Config, Hardware, Training/Eval Metrics, Base vs Fine-tuned, Sample Outputs, Limitations, Conclusions |
| **7.10** | **Settings** | Route `/settings` ใหม่ + `GET /api/v1/training/providers` + `GET /api/v1/health` | แสดงสถานะ Model Providers, Hugging Face, Colab Worker, Storage, Experiment/Training/Benchmark defaults — **ห้ามส่งค่า secret จริงกลับไปยัง Frontend** |

---

## 3. ข้อเสนอ Single Job Experiment Profile (Section 8)

จากการตรวจสอบเอกสารล่าสุดใน repository พบเอกสาร 2 ฉบับที่กำหนดขอบเขต Single Job ของ InterviewX ต่างกันเล็กน้อย (จึง **ต้องไม่ hardcode role เดียวลงในระบบ** และต้องรอทีมยืนยันค่าเริ่มต้น):

| ประเด็น | Approved DataHub Rebaseline (`docs/03_DataHub_Rebaseline_Audit/03_SINGLE_JOB_DOMAIN_REBASELINE_TH.md`, `[APPROVAL]`, ปัจจุบันใช้ในโค้ด) | Product Direction v1.3 (`docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_Product_Direction_v1.3_DRAFT.md`, `[DRAFT / Stage 2 Approved]`) |
|---|---|---|
| **Target Domain** | `Software & IT Internship / Entry-level` (`tech`) | `Software Developer Internship ONLY` (Technical Communication Development) |
| **Active Roles** | Wave 1: `frontend_developer`, `backend_developer`; Wave 1.5: `qa_software_tester` | R1: `Software Developer Intern` (CS/SE/IT undergraduates); เลื่อน Entry-level, QA, IT Support, Data Analyst, DevOps |
| **Rubric Dimensions** | **4 มิติ** (`Relevance_Accuracy`, `Structure`, `Logic`, `Completeness`) — ตรงกับ `domain-scope.config.ts:17-22` | **5 มิติ** (`Relevance`, `Structure`, `Logic`, `Completeness`, `Technical Correctness`; ห้าม Personality/Confidence/Body Language) — ตรงกับ `page.tsx:35` |

**โครงสร้างที่เสนอ: Configurable `ExperimentProfile` (ไม่ลบ Universal Job 14 อุตสาหกรรมและไม่ทำลาย Taxonomy เดิม):**
```json
{
  "profileId": "software-dev-internship-default",
  "profileName": "Software Developer Internship (Single Job Default)",
  "targetJobRole": "frontend_developer | backend_developer | software_developer_intern",
  "targetDomain": "tech (Software & IT)",
  "experienceLevel": ["INTERNSHIP", "ENTRY_LEVEL"],
  "requiredCompetencies": ["Programming Fundamentals", "Web/API Engineering", "Debugging", "Technical Communication"],
  "technicalTopics": ["HTTP/REST", "State Management", "Database Indexing", "Git & Testing"],
  "behavioralTopics": ["Team Collaboration", "Requirement Clarification", "Learning from Bugs"],
  "questionCategories": ["technical", "scenario", "behavioral", "follow_up"],
  "supportedLanguages": ["th", "en", "mixed"],
  "difficultyLevels": ["beginner", "intermediate"],
  "rubricConfig": { "dimensions": ["Relevance", "Structure", "Logic", "Completeness", "Technical Correctness"], "scale": "0-100" },
  "evaluationConfig": { "minHumanPairs": 5, "nfr02PearsonMin": 0.70, "nfr02MaeMax": 15.0 },
  "datasetSelectionRules": { "industryKey": "tech", "allowSynthetic": true, "authenticTrack": "TRACK_A_COMMERCIAL" },
  "promptTemplateRefs": ["ds03_question_draft", "ds05_reference_answer_draft", "interview_eval_v1"]
}
```
- **หลักประกัน:** ชุดข้อมูล Universal 14 อุตสาหกรรม (`DEFERRED_NON_IT`) และตาราง `Industry`/`Profession`/`Skill` เดิมยังคงอยู่ครบ 100% สามารถสร้างหรือสลับ Experiment Profile สำหรับโดเมนอื่นได้ตลอดเวลา

---

## 4. Diagram 2 — Target System Context

```mermaid
flowchart TB
    Team["Development Team\n(Experimenters, ML Engineers,\nAnnotators, Auditors)"]
    Committee["Project Committee &\nAcademic Advisors\n(Read-Only Showcase Audience)"]

    subgraph DataHub["InterviewX DataHub (Independent AI Experimentation Platform)"]
        Studio["Next.js 14 Experimentation &\nShowcase Studio (:3000)\n(+ Read-Only Showcase Mode)"]
        API["NestJS 10 Experimentation Backend (:4000)\nRBAC, Governance, Lineage,\nArtifact Registry, Reports"]
        AI["FastAPI AI Service (:8000)\nOption A Native Stack (Zero LangChain)\nDatasets, Training, Eval, Benchmark, RAG"]
        Stores[("PostgreSQL 16 (68+ Additive Models)\nSeaweedFS S3 (Artifact + Dataset Store)\nRedis 7 (Active Cleanup Queue)\nMLflow v2.17.0 (Named Experiments)")]
    end

    Colab["Optional Google Colab GPU Worker\n(Dedicated GPU_TRAINING_WORKER_TOKEN;\nQLoRA + Inference + S3 Artifact Upload)"]
    Ollama["Optional Local Ollama\n(Zero-Cost Local Eval & Playground)"]
    Cloud["Optional Cloud LLM Providers\nOpenAI / Verified Gemini\n(Explicitly Triggered Experiments Only)"]
    HF["Hugging Face Hub\n(Optional HF_TOKEN; Revision-Pinned Pulls;\nManual-Only Gated Publishing)"]
    InterviewX["InterviewX Main Research Project\n(100% Independently Operable;\nZero Runtime Dependency on DataHub)"]

    Team -->|"HTTPS + Bearer JWT"| Studio
    Committee -->|"Read-Only Showcase Mode\n(No Live GPU / No Paid APIs)"| Studio
    Studio -->|"REST /api/v1"| API
    API <-->|"x-internal-service-key"| AI
    API --> Stores
    AI --> Stores
    AI -.->|"Dedicated Worker Token"| Colab
    Colab -.->|"Revision-Pinned Pull"| HF
    Colab -.->|"Signed Upload + SHA-256"| Stores
    AI -.->|"Optional Local Inference"| Ollama
    AI -.->|"Explicitly Approved Runs"| Cloud
    DataHub -.->|"Optional Manual Transfer Only\n(Exported Artifacts, Datasets & Reports)"| InterviewX
```

---

## 5. Diagram 4 — Target Component Architecture

```mermaid
flowchart LR
    subgraph Frontend["apps/frontend (Next.js 14 Studio)"]
        UI_Dash["Overview Dashboard & Showcase Mode\n(Real Persisted Metrics + Provenance Badges)"]
        UI_Data["Dataset Lab\n(/synthetic, /resumes, /quality, /taxonomy)"]
        UI_Exp["Experimentation Workbench (Modular)\nTraining Lab | Model Playground |\nEvaluation Lab | Benchmark Lab |\nExperiment History | Model Artifacts"]
        UI_Rep["Experiment Reports (MD/JSON/CSV/Print)\n& Settings (Masked Provider Status)"]
    end

    subgraph Backend["apps/backend (NestJS 10)"]
        B_Auth["Hardened Auth & RBAC\n(Fail-Closed JwtAuthGuard + 6 Roles)"]
        B_Gov["Preserved Governance Modules\nAuthentic M1-M4 | Quality 2-7 |\nDS01-DS06 | MultiDim | Consent/PII"]
        B_Exp["Experimentation & Profile Modules\nExperimentProfile | Training & Registry |\nBenchmark Ledger | Evaluation Proxy |\nReport Exporter"]
        B_Infra["Prisma | Minio/SeaweedFS (SHA-256) |\nMlflowService (Named Exps + FINISHED) |\nQueueService (Active Cleanup Only)"]
    end

    subgraph AIService["services/ai-service (FastAPI — Option A)"]
        A_Auth["Shared Internal Auth &\nUnified PII Scrubber + Injection Guard"]
        A_Data["Parser/OCR | Synthetic 10-Type |\nQuality Stages 2-5 | DS Validator"]
        A_Eval["Evaluation Engine (Task-Specific) |\nFair Benchmark Runner (TTFT/TPS/P95) |\nRAG Playground (Ollama + Cloud + GPU)"]
        A_Train["Multi-Model Training Runner\n(Dedicated Colab Token + Split-Aware)"]
    end

    subgraph Persistence["Persistence & Optional Compute"]
        PG[("PostgreSQL 16\n68 Existing Models + 18 Triggers\n+ Additive Benchmark/Profile Tables")]
        S3[("SeaweedFS S3\nDatasets, Exports, MLflow,\nModel Artifacts + SHA-256")]
        MLF[("MLflow v2.17.0\nNamed Experiments:\ndataset-exports, fine-tuning,\nmodel-benchmarks, rag-grounding")]
        GPU["Optional Colab GPU Worker\n(SHA-256 Synced, Merged/LoRA/GGUF)"]
    end

    Frontend -->|"REST + JWT"| B_Auth
    B_Auth --> B_Gov
    B_Auth --> B_Exp
    B_Gov --> B_Infra
    B_Exp --> B_Infra
    B_Gov -->|"x-internal-service-key"| A_Auth
    B_Exp -->|"x-internal-service-key"| A_Auth
    A_Auth --> A_Data
    A_Auth --> A_Eval
    A_Auth --> A_Train
    B_Infra --> PG
    B_Infra --> S3
    B_Infra --> MLF
    A_Data --> S3
    A_Train -.->|"GPU_TRAINING_WORKER_TOKEN"| GPU
    GPU -.->|"Artifact + SHA-256"| S3
```

---

## 6. Diagram 9 — Model Artifact Export Workflow

```mermaid
flowchart TD
    Start["Completed Fine-Tuning Experiment\n(TrainingJob COMPLETED + Verified Eval)"]
    Select["Select Artifact Format(s)\nLoRA Adapter | Merged Safetensors |\nGGUF (Optional) + Tokenizer + Config"]
    Save["Colab Worker / Training Runner\nPackages Files + Generates Model Card MD"]
    Hash["Compute SHA-256 Checksum\nfor Every File & Canonical Manifest"]
    Upload["Upload Artifact Bundle to SeaweedFS S3\n(bucket: model-artifacts/{modelId}/{version}/)"]
    Verify["NestJS Artifact Registry\nVerifies S3 Object Existence + SHA-256 Match\nRecords ModelVersion.artifactSha256 & Manifest"]
    Ready["Artifact Ready in Model Artifacts UI\n(Status: CANDIDATE / SELECTED_FOR_EXPORT)"]
    Download["Manual Download by Development Team\n(ZIP / Tarball + Manifest + Evaluation Report)"]
    External{"Optional External\nHugging Face Upload?"}
    Gate["Explicit License Check &\nHuman Approval Gate Required\n(Never Automatic)"]

    Start --> Select --> Save --> Hash --> Upload --> Verify --> Ready
    Ready --> Download
    Ready --> External
    External -->|"Yes (Manual Only)"| Gate
    External -->|"No (Default)"| Download
```

---

## 7. Diagram 11 — Optional Manual Artifact Transfer Boundary

```mermaid
flowchart LR
    subgraph DataHubBoundary["InterviewX DataHub (Independent Experimentation Platform)"]
        DH_Data["Frozen Dataset Versions &\nLineage Manifests"]
        DH_Model["Model Artifact Package\n(LoRA / Merged Safetensors / GGUF,\nTokenizer, Config, Model Card)"]
        DH_Eval["Experiment & Benchmark Reports\n(MD / JSON / CSV + SHA-256 Checksums)"]
        DH_Export["Manual Export Bundle\n(Offline Download Only)"]

        DH_Data --> DH_Export
        DH_Model --> DH_Export
        DH_Eval --> DH_Export
    end

    subgraph TransferBoundary["Strict Isolation Boundary (NO Runtime Coupling)"]
        Manual["Human Development Team\nManual Review, Checksum Verification\n& Optional File Transfer"]
        Prohibited["PROHIBITED:\n- No Shared Database\n- No Mandatory API Calls\n- No Auto-Deployment Pipeline\n- No Prod User Data Sync"]
    end

    subgraph InterviewXBoundary["InterviewX Main Project (Independent Research & Production System)"]
        IX_Review["InterviewX Team Evaluates\nReports & Artifact Compatibility"]
        IX_Infer["Independently Managed\nInference Environment\n(Operates Even When DataHub Is Offline)"]
        IX_App["InterviewX Application\n(Questions, Follow-ups, Rubric Eval,\nExplainable Scoring & Feedback)"]

        IX_Review --> IX_Infer --> IX_App
    end

    DH_Export -.->|"Optional Manual Transfer"| Manual
    Manual -.->|"Manual Import If Selected"| IX_Review
```
