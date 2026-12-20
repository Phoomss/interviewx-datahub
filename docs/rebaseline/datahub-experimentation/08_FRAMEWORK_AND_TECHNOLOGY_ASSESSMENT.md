# 08 — Framework and Technology Assessment (Section 15 & Section 4.3)

> **หลักการประเมิน:** Evidence-Based Assessment — ไม่นำเข้าเฟรมเวิร์กใหม่โดยอัตโนมัติ และไม่เปลี่ยน Tech Stack เดิมหากไม่มีหลักฐานปัญหาจริงและผลประโยชน์ที่วัดได้ชัดเจน

---

## 1. การประเมิน Existing Tech Stack (Section 4.3 — No Unnecessary Migration)

| องค์ประกอบปัจจุบัน | สถานะและหลักฐานจาก Audit | คำแนะนำ | เหตุผลเชิงหลักฐาน |
|---|---|---|---|
| **Next.js 14 + React 18 + Tailwind CSS** (`apps/frontend`) | ทำงานได้ดี (`typecheck` & `lint` ผ่าน, 10 routes), ติดตั้ง `@tanstack/react-query` ไว้แล้วแต่ยังไม่ใช้งาน, ขาด charting library | **RETAIN & REFINE** | ไม่มีความจำเป็นต้องเปลี่ยน framework; แตกไฟล์ `datasets/page.tsx`, เปิดใช้ TanStack Query (หรือลบ unused deps), พิจารณา `recharts` สำหรับ Showcase |
| **NestJS 10 + TypeScript + Prisma 5.21** (`apps/backend`) | เสถียรสูง (`182/182` unit tests ผ่าน), มี RBAC 6 roles, PDPA Vault, และ business logic ครบ 14 โมดูล | **RETAIN & HARDEN** | ห้าม rewrite เป็น Rust หรือ Microservices; โฟกัสที่การแก้ `JwtAuthGuard` fail-open, Gate 2/4, 7 silent catches และเพิ่ม proxy สำหรับ `interview_evaluation` |
| **FastAPI + Python 3.12 + Pydantic v2** (`services/ai-service`) | 13 dependencies ที่เบาและโปร่งใส (Option A), 9 routers, 22 services, `153/156` tests ผ่าน | **RETAIN & HARDEN** | เหมาะสมกับ AI/ML ecosystem อยู่แล้ว; ซ่อม `interview_datasets.py:173`, รวม shared auth/PII scrubber และเพิ่ม Fair Benchmark runner |
| **PostgreSQL 16** (68 models, 14 migrations, 18 triggers) | รากฐานความถูกต้องของข้อมูล (37 `CHECK` constraints, immutability triggers, Track A/B isolation) | **RETAIN (ADDITIVE ONLY)** | ตอบโจทย์ ACID และ DB-level immutability ได้ครบถ้วน; ใช้เฉพาะ additive migrations ที่มี `rollback.sql` |
| **Redis 7 + BullMQ** (`QueueModule`) | ใช้งานจริงเฉพาะ 1 คิว (`consent-storage-cleanup`), อีก 3 คิวเป็น no-op stub, ไม่มี `requirepass` | **RETAIN & SIMPLIFY** | คง Redis/BullMQ ไว้สำหรับ reliable cleanup retry แต่ลบ 3 stub workers ที่ไม่ใช้ (หรือเปิดใช้งานจริงเฉพาะที่จำเป็น) และเพิ่ม `REDIS_PASSWORD` |
| **SeaweedFS S3 (container `minio`)** | เก็บ 7 buckets (Raw, Exports, Authentic Track A/B, Core Bundles, MLflow), healthcheck พัง (`|| exit 0`) | **RETAIN & FIX** | คง S3-compatible interface (MinIO SDK); แก้ healthcheck, เพิ่ม bucket `model-artifacts` สำหรับ Colab upload + SHA-256 และวางแผน Dual-IAM |
| **Google Colab GPU Worker (`infra/colab/`)** | รองรับ Unsloth QLoRA 5 โมเดล (Typhoon 2 / Gemma 2 / Gemma 3 / Llama 3.1 / Qwen 2.5) | **RETAIN & FIX (P0)** | ตอบโจทย์การทดลอง GPU ต้นทุนต่ำในระดับงานวิจัย; ต้องลบ hardcoded token, ซิงก์ SHA-256, ซ่อม 32 tests และเพิ่ม S3 artifact upload |

---

## 2. การประเมิน LangChain, LangGraph, LangSmith และ MLflow (Section 15)

### 2.1 ตารางเปรียบเทียบครบทั้ง 9 มิติตาม Section 15

| มิติการประเมิน | **LangChain** | **LangGraph** | **LangSmith** | **MLflow (Self-Hosted v2.17.0)** |
|---|---|---|---|---|
| **Current System Capability** | มี Option A native layer แล้ว: `BaseLlmProvider` (`llm_provider.py`), `LlmService` (`llm_service.py` + `AsyncOpenAI`), `PromptRegistry`, Pydantic v2, `RagGroundingService` (lexical + Thai 3-gram), และ CI guard ห้าม LangChain (`ci.yml:51-56`) | Workflow ปัจจุบันทั้งหมดเป็น deterministic linear pipelines (FastAPI routers + NestJS services + BullMQ `consent-storage-cleanup`) ไม่มีความต้องการ cyclic multi-agent state machine | มี `AuditLog` ใน PostgreSQL, `prompt_hash` + latency/token tracking ใน `llm_provider.py`, และ self-hosted `MLflow v2.17.0` (`docker-compose.yml:71-98`) | **ติดตั้งและรันอยู่แล้ว**ใน `docker-compose.yml` (`ghcr.io/mlflow/mlflow:v2.17.0`, port `5001`, SQLite + S3 `dataset-exports/mlflow-artifacts`) พร้อม `MlflowService` (`apps/backend/src/export/mlflow.service.ts:1-170`) |
| **Identified Problem** | มี 3 LLM client paths แยกกัน (`httpx`, `AsyncOpenAI`, `urllib`) และ PII scrubbing ไม่สม่ำเสมอ แต่เป็นปัญหาภายใน ~100 บรรทัด ไม่ใช่ข้อจำกัดของ native stack | ไม่มีปัญหา orchestration ที่ deterministic pipeline แก้ไม่ได้ (มีเพียง 3 stub queues ใน BullMQ ที่ยังไม่ได้ใช้) | ยังไม่มี UI ดู trace ของ prompt/output หลายรอบและยังไม่ได้เชื่อม benchmark run กับ MLflow UI | `MlflowService` บันทึกทุกอย่างลง `experiment_id='0'`, ไม่เคยเรียก `runs/update` ปิดเป็น `FINISHED`, ไม่ได้ log `syncTrainingJob`/`benchmark`/`compare`/`rag`, และ `gpu_training_worker.py` ตั้ง `report_to="none"` |
| **Proposed Benefit** | Abstraction provider/prompt สำเร็จรูป — **แต่ซ้ำซ้อน**กับโค้ด Option A ที่ทำงานอยู่แล้ว และลดความโปร่งใสในการควบคุม prompt & PII | Stateful checkpointed branching — **ไม่มี use case จริง**ใน DataHub experimentation workbench | Hosted prompt tracing & eval UI — แต่ส่ง prompt/outputs ออกไปยัง cloud SaaS ภายนอก | จัดระเบียบ named experiments (`dataset-exports`, `fine-tuning`, `model-benchmarks`, `rag-grounding`), บันทึก loss curves/hyperparams/metrics และเปิดดูผ่าน MLflow UI (`:5001`) ได้ทันทีโดยไม่ต้องลง infra ใหม่ |
| **Integration Effort** | **High** (ต้องรื้อ 3 LLM modules, แก้ CI Option A guard, แก้ `test_llm_provider_option_a.py`, และเขียน test ใหม่) | **High** (ต้องออกแบบ state graph ใหม่ทับ NestJS/FastAPI pipelines) | **Medium** (ต้องฝัง tracing hooks และจัดการ API key + redaction layer) | **Low** (อัปเกรด `MlflowService` ~120 บรรทัด + ส่งต่อ `training_steps` จาก `syncTrainingJob` โดยไม่ต้องติดตั้ง service ใหม่) |
| **Runtime Overhead** | **Medium–High** (dependency tree ขนาดใหญ่, latency abstraction, breaking version churn สูง) | **Medium–High** (state serialization + graph execution overhead) | **Medium** (outbound HTTPS tracing calls เพิ่ม latency/failure point) | **Low** (REST calls แบบ non-blocking fail-safe ที่ทำงานอยู่แล้วใน Docker network ภายใน) |
| **Infrastructure Impact** | เพิ่ม Python packages จำนวนมากใน `services/ai-service` (ปัจจุบันมีแค่ 13 packages) | เพิ่ม dependency และอาจต้องเพิ่ม checkpoint store | พึ่งพา external SaaS service + paid tier เมื่อปริมาณ trace เพิ่มขึ้น | **Zero New Infra** (ใช้ container `mlflow` เดิมที่มีอยู่แล้วใน `docker-compose.yml`; หมายเหตุ: คง SQLite สำหรับทีมเล็กหรือย้าย backend store ไป PostgreSQL เดิมภายหลังได้หาก concurrent writes สูง) |
| **Privacy Impact** | **Medium** (ซ่อน payload transformation ทำให้ audit PII ยากขึ้น) | **Low–Medium** | **HIGH RISK** (เสี่ยงส่งข้อมูลเรซูเม่/คำตอบ/PII ออกไปยัง third-party cloud ขัดกับ PDPA & local-first showcase) | **Low / Positive** (Self-hosted 100% บน local/private network; ต้อง bind localhost/internal network และไม่ log raw PII) |
| **Maintenance Impact** | **High** (LangChain API เปลี่ยนบ่อยและมี dependency conflicts สูง) | **High** (เพิ่ม learning curve และความซับซ้อนที่ไม่จำเป็น) | **Medium** (vendor lock-in & subscription management) | **Low** (REST v2.0 API เสถียร ไม่ต้องลง Python MLflow SDK ใน `ai-service`) |
| **Recommendation** | **`NOT REQUIRED`** | **`NOT REQUIRED`** | **`NOT REQUIRED`** | **`ADOPT` (เฉพาะการอัปเกรด Self-Hosted MLflow ที่มีอยู่เดิม — ไม่เพิ่ม Infra ซ้ำซ้อน)** |

### 2.2 ข้อสรุปเรื่อง Experiment Tracking: PostgreSQL vs MLflow
- **PostgreSQL** เป็น **Source of Truth หลัก** สำหรับ Dataset Lineage, `TrainingJob`, `ModelVersion`, `ModelBenchmarkRun` (additive), `ExperimentProfile`, RBAC และ Showcase Mode (เพื่อให้ DataHub ทำงานได้แม้ MLflow container ถูกปิด)
- **Self-Hosted MLflow v2.17.0** ทำหน้าที่เป็น **Supplementary Experiment Tracking & Visualization Companion** โดยรับข้อมูลจาก `MlflowService` แบบ fail-safe (หาก MLflow ออฟไลน์ งานหลักไม่ล่ม) แยก 4 named experiments (`dataset-exports`, `fine-tuning`, `model-benchmarks`, `rag-grounding`), ปิดสถานะเป็น `FINISHED`, และเชื่อมลิงก์จาก Frontend ไปยัง MLflow run เพื่อให้กรรมการตรวจดู training loss/hyperparameters เชิงลึกได้โดยไม่ต้องสร้างระบบ tracking ซ้ำซ้อน

---

## 3. การประเมิน Hugging Face Integration (Section 14)

| ความสามารถ | สถานะปัจจุบัน | คำแนะนำ | เงื่อนไขความปลอดภัย / ลิขสิทธิ์ |
|---|---|---|---|
| **Base Model Discovery & Metadata** | Hardcoded allowlist 5 GPU models | **IMPROVE (Optional Metadata Fetch)** | อ่าน metadata/license/model card จาก HF API แบบ read-only เมื่อออนไลน์ พร้อม fallback ไปยัง local catalog เมื่อออฟไลน์ |
| **Model Revision Tracking** | **ไม่มี** (unpinned `from_pretrained`) | **ADOPT (High Priority)** | บันทึก exact HF commit SHA (`revision`) ลง `TrainingJob` & `ModelVersion` ทุกครั้งเพื่อให้ทดลองซ้ำได้จริง |
| **Model Download (Public + Gated)** | Public/Unsloth เท่านั้น (ไม่มี `HF_TOKEN`) | **OPTIONAL (`HF_TOKEN`)** | อ่าน `HF_TOKEN` จาก environment variable เฉพาะฝั่ง worker/backend ไม่ส่งกลับ Frontend |
| **Dataset Import & License Inspection** | Authentic pipeline มี license matrix เอง | **KEEP EXISTING + OPTIONAL HF CHECK** | ตรวจสอบ license compatibility เสมอก่อนใช้หรือส่งออก |
| **Local vs Optional Hosted Inference** | Local Ollama + Colab GPU + Cloud APIs | **KEEP LOCAL-FIRST** | ใช้ Ollama / Colab GPU สำหรับการทดลองโดยไม่สร้าง production dependency ต่อ HF Inference Endpoints |
| **Optional Manual Artifact Publishing** | ไม่มี | **OPTIONAL (Manual-Only + Gate)** | **ห้ามอัปโหลดอัตโนมัติ** ต้องผ่าน License Verification + Explicit Human Approval ก่อน publish แบบ private เท่านั้น |
