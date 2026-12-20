# 02 — Final Target Architecture Proposal (Consolidated)

> **สถานะ:** `CONSOLIDATED PROPOSAL — AWAITING EXPLICIT HUMAN APPROVAL`  
> **กลยุทธ์หลัก:** **Refine and Rebaseline, Not Rebuild** — ให้ความสำคัญกับ **Security Containment, Data Integrity, Reproducible Evidence และ Honest Showcase** ก่อนการเพิ่มโมดูลใหม่, การเปลี่ยนชื่อโมดูล, หรือการเขียน UI ใหม่

---

## 1. การปรับแก้สถาปัตยกรรมเป้าหมายหลังผสาน Codex Review

เอกสารนี้ปรับปรุงสถาปัตยกรรมเป้าหมายจาก `04_TARGET_SCOPE_AND_ARCHITECTURE.md` โดยนำข้อแก้ไขของ Codex (`R10`–`R18`, `R25`–`R29`, `R32`, และ `codex-review/04_ARCHITECTURE_AND_SCOPE_REVIEW.md`) มาใช้ครบถ้วน:

### 1.1 ขอบเขตความเป็นอิสระสองทิศทาง (Bidirectional Independence Boundary — `R32`)
- **ฝั่ง DataHub (ยืนยันจากโค้ด):** `docker-compose.yml` และ Backend ไม่มี outbound HTTP call หรือ shared DB write ไปยัง InterviewX Core (`core-import-contract.ts:42` บังคับ `core_db_direct_write: false`) — รองรับ AC-15
- **ฝั่ง InterviewX Main Project (ต้องให้เจ้าของโครงการยืนยัน):** การตรวจสอบโค้ด DataHub เพียงอย่างเดียว **ไม่สามารถพิสูจน์ reverse independence** ของ repository InterviewX ได้ — ดังนั้น **AC-16 ต้องได้รับเอกสารยืนยันหรือหลักฐานจาก InterviewX Main Project Owner** ว่า InterviewX production inference ไม่พึ่ง DataHub API หรือ shared DB
- **จุดเชื่อมต่อเดียวที่อนุญาต:** Optional Manual Transfer ของไฟล์ Dataset Bundles, Model Artifact Packages (+ SHA-256) และ Experiment Reports เท่านั้น

### 1.2 การบังคับโหมด Read-Only Showcase ระดับระบบ (`R18` & `R19`)
- **ข้อแก้ไขจากเดิม:** การซ่อนปุ่มบนหน้าจอ (`datasets/page.tsx:314-445`) ไม่เพียงพอเพราะ API mutating endpoints (`/training/jobs/:id/trigger`, `/benchmark`, `/compare`, `/promote`) ยังสามารถถูกเรียกได้
- **สถาปัตยกรรมที่เสนอ (ให้ทีมเลือกระหว่าง 2 แนวทางใน `05_UNRESOLVED_DECISIONS.md`):**
  - **Option A (Backend Read-Only Enforcement):** ใช้ `VIEWER` / dedicated `SHOWCASE_READONLY` RBAC guard (หรือ server-side `SHOWCASE_READONLY_MODE=true` middleware ที่ปฏิเสธ non-GET และ external compute/paid API triggers ด้วย `403 Forbidden`) + ตรวจสอบด้วย network-deny test ว่าไม่มี auto-sync หรือ outbound paid call
  - **Option B (Approved Static Snapshot Export):** ส่งออก persisted JSON/Markdown/HTML snapshot ที่ผ่านการอนุมัติแล้วมาแสดงใน Showcase View แบบ offline 100% โดยไม่เชื่อมต่อ live training/provider APIs เลย
- **การนำ UI เดิมมาใช้ซ้ำ (`R19`):** ใช้หน้า `/datasets`, `/quality`, `/analytics`, `/` และ Design System เดิมที่มี API จริงบางส่วนแล้ว ปรับปรุงแบบ incremental โดยไม่สร้าง frontend ใหม่

### 1.3 ความน่าเชื่อถือของข้อมูล Metadata: JSON-First vs Minimal Additive Migration (`R25` & `R26`)
- **ข้อแก้ไขจากเดิม:** แทนที่จะขออนุมัติ Migration M15 แบบเหมาเข่ง (4 คอลัมน์/ตารางใหม่พร้อมกัน):
  - **Pre-Implementation Mandatory Gate (`R26`):** ดำเนินการ Approved Read-Only Live DB & Object Storage Inventory ก่อนเปลี่ยนแปลง (migration ledger, applied constraints/triggers, live row/version counts, license/track mapping, artifact URIs/sizes/checksums, live Redis queue states) — ไม่ถือว่าตัวเลข `44,296` จาก manifest หรือไฟล์ SQL คือ live DB state
  - **ทางเลือก Transition (`JSON-First` vs `Minimal Additive Migration`):**
    - **Option 1 (JSON-First — Zero Schema Migration Risk):** ใช้ JSON fields ที่มีอยู่แล้วใน `TrainingJob` (`hyperparameters`, `metrics`) และ `ModelVersion` (`evaluationMetrics`) (`schema.prisma:531-579`) เก็บ versioned `effective_config`, `experiment_profile_snapshot`, `provenance_type` และ append-only array ของ `benchmark_runs[]` ในช่วงแรก
    - **Option 2 (Minimal Additive Migration — Scoped Approval):** เพิ่มเฉพาะตาราง/คอลัมน์ที่ผ่าน field-level justification, null compatibility, index, lock budget, backup/restore rehearsal และ **non-destructive rollback policy** (app rollback ต้องไม่ `DROP` ตารางที่มี experiment rows ใหม่!)

### 1.4 ระดับหลักฐานการรองรับโมเดล (Model Support Evidence Levels — `R10`–`R14`)
ระบบและเอกสารทั้งหมดต้องแยกสถานะการรองรับโมเดลออกเป็น 5 ระดับอย่างเคร่งครัด ห้ามนำ allowlist หรือ CPU mock test ไปกล่าวอ้างว่าเป็น GPU-certified support:

| Model Family | Exact Configured Repo ID | Current Evidence Level (Verified 2026-12-20) | Scope Priority |
|---|---|---|---|
| **Typhoon 2 8B** | `scb10x/llama3.1-typhoon2-8b-instruct` | `CONFIGURED` (template routing `"llama-3.1"`; **GPU execution unverified**; unpinned revision) | Core Experimental |
| **Llama 3.1 8B** | `unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit` | `CONFIGURED` (shared QLoRA path; **GPU execution unverified**; unpinned revision) | Core Experimental |
| **Qwen 2.5 7B** | `unsloth/Qwen2.5-7B-Instruct-bnb-4bit` | `CONFIGURED` (shared path + alias; **GPU execution unverified**; unpinned revision) | Core Experimental |
| **Gemma 2 9B** | `unsloth/gemma-2-9b-it-bnb-4bit` | `CONFIGURED` (native template validation implemented; **GPU runtime unverified**; CPU mocks failing) | Core Experimental |
| **Gemma 3 12B** | `unsloth/gemma-3-12b-it` | `CONFIGURED` (catalog entry; **GPU runtime unverified**) | **OPTIONAL** (ไม่ขยาย minimum acceptance โดยไม่อนุมัติ) |
| **Cloud Gemini IDs** | `models/gemini-3.8-flash`, `3.5-flash`, `3.5-flash-lite`, `2.5-pro` | **`UNVERIFIED`** (`R28` — ต้องตรวจ official provider docs/entitlement ก่อนใช้งานจริง) | Optional Cloud |

### 1.5 การลด Scope ที่ไม่จำเป็นออกจาก Critical Path (Scope Trim — Codex `04` & `07`)
เพื่อลดความเสี่ยงและส่งมอบคุณค่าหลักได้เร็วขึ้น รายการต่อไปนี้ถูกจัดเป็น **`OPTIONAL / DEFER`** (ไม่อยู่บน Critical Path):
- Dedicated `/settings` page (`#42`) — ใช้ status indicator เดิมก่อน
- 4 MLflow Named Experiments (`#21`) — คง MLflow `v2.17.0` ที่มีอยู่แล้ว ปรับปรุงแค่ client lifecycle/timeout เมื่อสะดวก (PostgreSQL เป็น Source of Truth หลัก)
- Merged Safetensors Export (`#40`) & External HF Publishing — ขั้นต่ำใช้ durable LoRA/GGUF package + SHA-256 manifest ก็เพียงพอสำหรับ manual transfer
- Third-Party Charting Library — ทดลอง prototype ด้วย accessible SVG/existing components ก่อนประเมินความจำเป็นของ library ผ่าน Gate G3

---

## 2. แผนภาพสถาปัตยกรรมเป้าหมายฉบับรวม (Consolidated Target Component Architecture)

```mermaid
flowchart LR
    subgraph Users["Users & Reviewers"]
        Dev["Development Team\n(Experimentation & Governance)"]
        Comm["Project Committee & Advisors\n(Read-Only Showcase Audience)"]
    end

    subgraph Frontend["apps/frontend (Next.js 14 — Reuse Existing 10 Routes)"]
        UI_Core["Existing Studio Pages\n/ | /datasets (Incremental Modularization)\n/quality | /synthetic | /resumes | /analytics | /consent | /taxonomy"]
        UI_Show["Showcase Presentation View\n(Provenance Badges: MEASURED / MANUALLY_REPORTED / UNAVAILABLE\n+ Printable/MD/JSON/CSV Report Export)"]
    end

    subgraph Backend["apps/backend (NestJS 10 — Hardened Security & Governance)"]
        B_Sec["Stage 3A Hardened Boundary\nFail-Closed JwtAuthGuard | 6-Role RBAC |\nBackend Read-Only Showcase Guard |\nBounded Multer Uploads | Complete PDPA Purge"]
        B_Domain["Preserved Governance & Experimentation\nAuthentic M1-M4 | Quality 2-7 | DS01-DS06 | MultiDim |\n4 Kept Export Pipelines | Experiment Profile Snapshot |\nArtifact Registry (Gate 2/4 Fixed) | Eval Proxy"]
        B_Data["Prisma | SeaweedFS S3 (SHA-256) |\nRedis (consent-storage-cleanup) |\nMLflow Client (Retained, Optional Lifecycle Fix)"]
    end

    subgraph AIService["services/ai-service (FastAPI — Option A, Zero LangChain)"]
        A_Guard["Unified Pre-Flight PII Policy &\nPrompt Injection Delimiting"]
        A_Core["Parser/OCR | Synthetic 10-Type |\nQuality Stages 2-5 | Fixed DS Validator (L173) |\nTask-Specific Eval (Proxy vs Expert Metrics) |\nFair Benchmark Runner (Smoke vs P95 Spec)"]
        A_Train["Multi-Model Training Runner\n(Frozen Train/Val Splits + Effective Config Capture)"]
    end

    subgraph Persistence["Independent Persistence Layer"]
        PG[("PostgreSQL 16\n68 Preserved Models + Applied Triggers Verified\nJSON-First or Scoped Additive Metadata")]
        S3[("SeaweedFS S3 (container: minio)\nDatasets, Exports, Durable Artifact Packages + SHA-256")]
        MLF[("Self-Hosted MLflow v2.17.0\n(Retained Companion — Non-Blocking)")]
    end

    subgraph OptionalCompute["Optional External Compute (Explicit Human Gate)"]
        Colab["Colab GPU Worker\n(Dedicated GPU_TRAINING_WORKER_TOKEN;\nSHA-256 Synced; Per-Family EOS/Template Checks;\nPath-Contained /v1/evaluate; eval_loss Fixed)"]
        Ollama["Optional Local Ollama\n(Zero-Cost Local Eval/RAG)"]
    end

    subgraph SeparateRepo["InterviewX Main Project (Separate Repo)"]
        IX["InterviewX Application & Inference\n(Zero Runtime Coupling;\nAC-16 Verified by Main Project Owner)"]
    end

    Dev -->|"JWT"| UI_Core
    Comm -->|"Read-Only Auth or\nApproved Static Snapshot"| UI_Show
    UI_Core -->|"REST /api/v1"| B_Sec
    UI_Show -->|"GET Only / Snapshot"| B_Sec
    B_Sec --> B_Domain --> B_Data
    B_Domain <-->|"Scoped x-internal-service-key"| A_Guard
    A_Guard --> A_Core
    A_Guard --> A_Train
    B_Data --> PG
    B_Data --> S3
    B_Data -.-> MLF
    A_Core --> S3
    A_Train -.->|"Dedicated GPU_TRAINING_WORKER_TOKEN"| Colab
    A_Core -.->|"Optional Local"| Ollama
    S3 -.->|"Optional Manual Artifact Transfer\n(Package + SHA-256 + Reports)"| IX
```

---

## 3. สรุปข้อกำหนดด้าน Evaluation & Benchmark ที่ปรับให้รัดกุมขึ้น (`R15`–`R17`)

1. **แยก Metric Proxy ออกจาก Expert Agreement (`R15`):**
   - เปลี่ยนชื่อ `sample_score` ใน `training_runner.py:886-951` เป็น `heuristic_quality_proxy` (วัดความยาว/JSON/Zero-PII ไม่ใช่ความแม่นยำของ rubric)
   - คำนวณ `Pearson r`, `Spearman rho`, `MAE`, `RMSE`, `QWK` **เฉพาะเมื่อมี valid expert-labeled reference pairs** พร้อมระบุ `rubric_scale`, `rubric_version`, `reviewer_provenance`, `sample_count`, `missing_label_count`, แยก calibration vs test split และนิยาม ordinal category สำหรับ QWK; **ห้ามใช้ LLM-generated labels เป็น expert ground truth**
2. **แยก Smoke Variability ออกจาก P95 & Statistical Claims (`R16`):**
   - `N >= 3` ใช้ตรวจ smoke variability ได้เท่านั้น — หากต้องการรายงาน P95 หรือความมีนัยสำคัญทางสถิติ ต้องกำหนด sample size, paired prompt set, randomized run order, cold vs warm separation, GPU synchronization, fixed concurrency และ uncertainty intervals
   - TTFT ต้องวัดผ่าน streaming event จริง (หากไม่มี streaming ให้แสดง `UNAVAILABLE`)
   - ห้ามเปรียบเทียบ `tokens/sec` ข้ามโมเดลที่ใช้ tokenizer ต่างกันโดยไม่ระบุความต่างของ tokenization fertility
3. **ความซื่อสัตย์ต่อ Historical Latency (`R17`):**
   - ตัวเลข latency 4 รุ่นเดิมคงสถานะ `MANUALLY_REPORTED (Incomplete Provenance)` หรือซ่อนตามมติทีม (ไม่ insert เป็นผลรันใหม่ใน DB) และไม่กล่าวอ้างผลสรุปเชิงวิทยาศาสตร์จนกว่าจะมี raw measurement bundle ที่ตรวจสอบได้
