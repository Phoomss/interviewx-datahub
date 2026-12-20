# 00 — Executive Summary: InterviewX DataHub System Audit & Scope Rebaseline

> **สถานะเอกสาร:** `STAGE 1–2 AUDIT & REBASELINE PROPOSAL (AWAITING EXPLICIT TEAM APPROVAL)`  
> **วันที่จัดทำ:** 2026-12-20  
> **Git Reference ที่ตรวจสอบ:** Branch `feat/ollama-fineturne` @ commit `74bd87a` (working tree clean; 84 commits ahead และ 2 commits behind `main` @ `ebcb5ed`)  
> **หลักการสำคัญ:** **Refine and Rebaseline, Not Rebuild** — ปรับขอบเขตและยกระดับความน่าเชื่อถือของระบบที่มีอยู่เดิมโดยไม่ทำลายชุดข้อมูล, ประวัติการทดลอง, schema/triggers หรือผลงานที่พัฒนาไว้แล้ว

---

## 1. บทสรุปผู้บริหาร (Executive Summary)

จากการตรวจรับโค้ดเบสทั้งหมดแบบ Read-Only (Stage 1 Repository Audit) พบว่า **InterviewX DataHub** เป็นระบบที่มีความสมบูรณ์เชิงโครงสร้างสูงอยู่แล้ว ประกอบด้วยสถาปัตยกรรมแบบ Decoupled Polyglot Monorepo (`Next.js 14` + `NestJS 10` + `FastAPI` + `PostgreSQL 16 / Prisma` 68 models / 14 migrations + `Redis 7 / BullMQ` + `SeaweedFS S3` + `MLflow v2.17.0` + `Google Colab GPU QLoRA Worker`) และครอบคลุมชุดข้อมูลที่มีคุณค่าสูง ทั้ง Authentic Corpus (`data/authentic/` Track A Commercial 44,296 records), Synthetic 10-Type Generator, Software & IT Interview Datasets (`DS01–DS06`), Multi-Dimensional Evaluation Frameworks (17 dimensions, 9 frameworks), RAG Grounding Playground และ Multi-Model Training (Typhoon 2 8B, Gemma 2 9B, Gemma 3 12B, Llama 3.1 8B, Qwen 2.5 7B)

อย่างไรก็ตาม การตรวจสอบพบ **ช่องว่างเชิงขอบเขต (Scope Drift) และความเสี่ยงเชิงเทคนิคที่สำคัญ** ดังนี้:

1. **ความคลาดเคลื่อนของบทบาทระบบในเอกสารและ UI:** เอกสารหลักหลายฉบับ (`README.md`, `SYSTEM.md`, `USER_MANUAL.md`, `context/07-LLM-TRAINING.md`) และหน้าแรก (`/`) ยังระบุ DataHub ว่าเป็น *"Enterprise Production MLOps Platform"* หรือ *"Production Model Serving Registry สำหรับ InterviewX Core"* (`GET /api/v1/training/models/active`) และหน้า `/` (`apps/frontend/src/app/page.tsx:136-144`) ยังติดป้าย `/datasets` ว่า `"Deferred MVP"` ทั้งที่ความจริงเป็นศูนย์กลางการทดลองหลักแล้ว
2. **การแยกขาดจาก InterviewX (System Independence):** ผลการตรวจโค้ดยืนยันว่า **Backend ไม่มีการเรียก HTTP ไปยัง InterviewX Core และไม่มีการเขียนฐานข้อมูลร่วมกัน** (`core-import-contract.ts:42` บังคับ `core_db_direct_write: false`) ซึ่งสอดคล้องกับ Target Scope แต่ยังต้องปรับถ้อยคำใน UI/เอกสารและลดกรอบแนวคิดแบบ production serving
3. **ความเสี่ยงด้านความปลอดภัยระดับ CRITICAL/HIGH ที่ต้องแก้ไขทันทีเมื่อได้รับอนุมัติ:**
   - พบ **Hardcoded Ngrok Authtoken** ถูก commit อยู่ใน `infra/colab/interviewx_gpu_training_worker.py:1215` (และต้องตรวจสอบประวัติ Git/notebook Cell 3 เพื่อเพิกถอนและหมุนเวียน token)
   - Colab GPU Worker ใช้ `INTERNAL_SERVICE_KEY` ตัวเดียวกับ NestJS Backend (`jwt-auth.guard.ts:95-104` ที่ให้สิทธิ์ `ADMIN` เต็มระบบ) ผ่าน public ngrok tunnel โดยไม่มี token แยก
   - `docker-compose.yml:159-160` ตั้งค่า fallback สำหรับ `JWT_SECRET` (48 ตัวอักษร) และ `PII_VAULT_MASTER_KEY` (54 ตัวอักษร) ซึ่งข้ามเกณฑ์ตรวจความยาว 32 ตัวอักษรใน production mode
   - `JwtAuthGuard` (`apps/backend/src/auth/jwt-auth.guard.ts:64-83`) มีพฤติกรรม fail-open หากผู้ใช้ถูกลบหรือฐานข้อมูลขัดข้อง
   - `llm_extractor.py:118-141` ปิด `scrub_pii=False` เมื่อส่งข้อความเรซูเม่ไปยังภายนอก และ `llm_service.py` / `rag_grounding_service.py` ยังไม่มี pre-flight PII scrubbing
4. **ความพร้อมของ Multi-Model Training, Reproducibility และ Test Suites:**
   - **Backend (`182/182` pass)** และ **Frontend (`6/6` pass)** ผ่านทั้งหมด แต่ **AI Service ล้มเหลว 3/156**, **Authentic Invariants ล้มเหลว 1/5**, และ **Colab CPU Regression Suite ล้มเหลว 32/86** (รวมถึง SHA-256 mismatch จริงระหว่าง `gpu_training_worker.py` กับ Notebook Cell 4 ที่ทำให้รันบน Colab ไม่ผ่านทันที)
   - Checkpoint จาก Colab ถูกบันทึกเฉพาะ local disk (`gpu-worker:///content/...`) ไม่ได้อัปโหลดขึ้น MinIO/SeaweedFS จึงไม่ผ่าน Gate 2 ของ `TrainingService.promoteModel()` (`training.service.ts:1017-1026`)
   - ยังขาดเมตadata ด้าน reproducibility ในฐานข้อมูล (HF commit revision SHA, random seed, hardware profile, chat template, software versions, multi-run benchmark table)
5. **สถานะผลลัพธ์ Historical Inference Latency (Section 12):** จากการค้นหาครบทั้ง 523 ไฟล์ใน repository, `InterviewX_GoogleDrive_Backup/`, Colab `.ipynb` outputs, binary checkpoints และ `git log` **ยืนยันว่าไม่พบไฟล์ log, CSV, JSON หรือ checkpoint ต้นฉบับของค่า latency (Typhoon 2: 15.6s→3.7s, Llama 3.1: 18.7s→3.5s, Qwen 2.5: 24.7s→24.7s, Gemma 2: 67.0s→65.6s) อยู่ใน repository** ดังนั้นต้องจัดประเภทเป็น **Historical Reported Results with Incomplete Provenance** และห้ามนำเข้าฐานข้อมูลเสมือนการทดลองใหม่

---

## 2. นิยามระบบเป้าหมาย (Target System Definition)

| คุณสมบัติ | นิยามเป้าหมายหลัง Rebaseline |
|---|---|
| **System Name** | InterviewX DataHub |
| **System Type** | Independent AI Experimentation Platform |
| **Subtitle** | AI Experimentation & Model Benchmarking |
| **Primary Purpose** | Experimentation, Evaluation, Benchmarking, and Showcase |
| **Primary Users** | Development Team |
| **Showcase Audience** | Project Committee and Academic Advisors |
| **Research System Scope** | อยู่นอกขอบเขต formal system development scope ของตัวแอปพลิเคชันหลัก InterviewX |
| **Runtime Dependency on InterviewX** | **None** (ทั้งสองระบบทำงานแยกกันได้อย่างสมบูรณ์) |
| **Integration Method** | Optional manual transfer ของ experiment reports, datasets และ model artifacts (LoRA / Merged Safetensors / GGUF / Manifest + SHA-256) |
| **Architecture Strategy** | **Refine and Rebaseline, Not Rebuild** |

---

## 3. สรุปผลการจำแนกฟีเจอร์ (Feature Classification Summary)

จากการตรวจสอบฟีเจอร์และองค์ประกอบทั้งหมด **48 รายการ** ใน `02_FEATURE_INVENTORY_AND_CLASSIFICATION.md`:

| Classification | จำนวน | แนวทางหลัก |
|---|---:|---|
| **KEEP** | **9** | คงไว้ตามเดิม (Authentic M1–M4, Quality Stages 2–7, DS01–DS06, Multi-Dimensional Frameworks, Taxonomy, Document Parser) |
| **IMPROVE** | **14** | ปรับปรุงคุณภาพ ความปลอดภัย ความแม่นยำ และความสามารถทำซ้ำ (Auth/RBAC, PII/Consent Purge, Training/Colab, Evaluation, Benchmark, RAG, MLflow, Dashboard/Analytics, CI) |
| **SIMPLIFY** | **5** | ลดความซับซ้อนที่ไม่จำเป็นโดยไม่ทำลายข้อมูลเดิม (Reframe 8-Point Gate เป็น Artifact Registry, แยก Monolith `/datasets` 1,796 บรรทัด, จัดระเบียบ 4 Export Pipelines, Option A LLM conventions, Docker/Queue posture) |
| **DEPRECATE** | **3** | ประกาศเลิกใช้ในบทบาทเดิมแต่คงความเข้ากันได้ชั่วคราว (`GET /training/models/active` prod serving semantics, legacy `POST /synthetic/jobs`, Core Bundle production rollback framing) |
| **REMOVE CANDIDATE** | **4** | เสนอพิจารณาตัดออกหลังยืนยัน dependency และได้รับอนุมัติ (3 no-op BullMQ stub queues, dead `NAVIGATION_CATEGORIES` 259 บรรทัด + mock PII state ใน `/consent`, unused frontend deps, orphaned `AuthenticDatasetExport` QUEUED stub) |
| **ADD CANDIDATE** | **7** | ส่วนเสริมที่จำเป็นต่อ Target Scope (Configurable Single Job Experiment Profile, Reproducible Benchmark Ledger + Provenance Tags, Read-Only Showcase Mode, Experiment Report Export, Model Artifact Package + SHA-256, Separate Colab Token + Optional HF Metadata, Settings Page) |
| **OUT OF SCOPE** | **6** | นอกขอบเขต DataHub อย่างชัดเจน (Auto Prod Deployment, Canary/Blue-Green Routing, Auto Retraining, Mandatory InterviewX Runtime/DB Sync, Prod User Session Ingestion, LangChain/LangGraph/LangSmith/K8s) |
| **รวมทั้งหมด** | **48** | ครอบคลุมทุกโมดูลใน Backend, Frontend, AI Service, Colab Worker, Database และ Infrastructure |

---

## 4. สรุปข้อค้นพบวิกฤต (Top Critical & High Findings)

| ลำดับ | ระดับ | ประเด็นที่ยืนยันจากโค้ด | หลักฐานอ้างอิง |
|---|---|---|---|
| **C1** | `CRITICAL` | Hardcoded `NGROK_AUTHTOKEN` ถูก commit ใน Git | `infra/colab/interviewx_gpu_training_worker.py:1215` |
| **C2** | `HIGH` | Colab Worker ใช้ `INTERNAL_SERVICE_KEY` ร่วมกับ NestJS `ADMIN` bypass | `infra/colab/gpu_training_worker.py:92-99`, `apps/backend/src/auth/jwt-auth.guard.ts:95-104` |
| **C3** | `HIGH` | Colab CPU Tests ล้มเหลว 32/86 รวม SHA-256 mismatch จริง (รัน Colab Cell 4 ไม่ผ่าน) | `infra/colab/gpu_training_worker.py` (`b71b58...`) vs `InterviewX_GPU_Training_Worker.ipynb` Cell 4 (`62abdd...`) |
| **C4** | `HIGH` | `interview_datasets.py:173` เรียก `validate_text()` ผิด signature (เกิด `TypeError` เมื่อรันจริง) | `services/ai-service/src/routers/interview_datasets.py:173` vs `language_validator.py:237` |
| **C5** | `HIGH` | Colab checkpoint (`gpu-worker://`) ไม่อัปโหลด MinIO และไม่ผ่าน `promoteModel()` Gate 2 + Gate 4 query global consents | `infra/colab/gpu_training_worker.py:558-577`, `apps/backend/src/training/training.service.ts:1017-1062` |
| **C6** | `HIGH` | ช่องโหว่ความปลอดภัย & PDPA: `JwtAuthGuard` fail-open, `docker-compose.yml` secret defaults ยาว >32 chars, `llm_extractor.py` `scrub_pii=False`, Multer ไร้ limit, `/v1/evaluate` path traversal, `revokeConsent` ลบไม่ครบตาราง | `jwt-auth.guard.ts:64-83`, `docker-compose.yml:159-160`, `llm_extractor.py:118-141`, `documents.controller.ts:171,204`, `gpu_training_worker.py:724-727`, `consent.service.ts:262-478` |
| **C7** | `HIGH` | Silent failures & dead code: 7 empty `catch {}` ใน `runRagPlayground()`, 3/4 BullMQ workers เป็น no-op stub, CI jobs `ai-service` & `authentic-invariants` จะล้มเหลวบน clean checkout | `training.service.ts:809-929`, `queue.service.ts:118-143`, `.github/workflows/ci.yml:40-67` |
| **C8** | `HIGH` | ความขัดแย้งของ Gemini model IDs (`gemini-3.8-flash` / `3.5-flash`) และไม่พบต้นฉบับ historical latency logs | `supported-models.ts:14`, `base_models.py:17`, ค้นหาครบ 523 ไฟล์พบ 0 artifact |

---

## 5. ข้อเสนอเชิงสถาปัตยกรรมและเทคโนโลยี

- **คง Tech Stack เดิมทั้งหมด (No Unnecessary Migration):** คง `Next.js 14`, `NestJS 10`, `FastAPI`, `PostgreSQL 16 / Prisma`, `Redis 7 / BullMQ` (ปรับให้ใช้งานจริงหรือตัด stub ที่ไม่ใช้), และ `SeaweedFS / MinIO`
- **Framework Assessment (Section 15):**
  - **LangChain:** `NOT REQUIRED` (ขัดกับ Option A policy และ CI guard; ระบบมี `BaseLlmProvider` + Pydantic v2 อยู่แล้ว)
  - **LangGraph:** `NOT REQUIRED` (ไม่มีความจำเป็นสำหรับ cyclic stateful agent graph)
  - **LangSmith:** `NOT REQUIRED` (ความเสี่ยงด้าน PII/PDPA data egress และค่าใช้จ่าย SaaS)
  - **MLflow:** `KEEP / IMPROVE EXISTING` (ระบบรัน self-hosted `MLflow v2.17.0` บนพอร์ต `5001` อยู่แล้ว แนะนำอัปเกรด `MlflowService` ให้แยก named experiments, ปิดสถานะ run เป็น `FINISHED`, และ log sync/benchmark/RAG runs แทนการติดตั้งระบบใหม่)

---

## 6. การตัดสินใจที่รอทีมอนุมัติก่อนเข้าสู่ Stages 3–8

ดูรายละเอียดครบถ้วนและช่องลงนามอนุมัติใน `14_CHANGE_APPROVAL_CHECKLIST.md` โดยประเด็นเร่งด่วน ได้แก่:
1. การเพิกถอนและหมุนเวียน `NGROK_AUTHTOKEN` และแยก `GPU_TRAINING_WORKER_TOKEN` ออกจาก `INTERNAL_SERVICE_KEY`
2. กลยุทธ์สาขา Git (`refactor/datahub-experimentation-rebaseline` แยกจาก `feat/ollama-fineturne` @ `74bd87a` และแนวทางจัดการ 2 commits บน `main`)
3. การเลือกค่าเริ่มต้นของ **Single Job Experiment Profile** (ระหว่าง `docs/03_DataHub_Rebaseline_Audit` [APPROVAL]: Software & IT Internship/Entry-level 2+1 roles, 4-dim rubric กับ `docs/03_Product_Direction_Rebaseline_v1.3` [DRAFT]: Software Developer Internship ONLY, 5-dim rubric)
4. การอนุมัติ Additive DB Schema Extensions สำหรับ Experiment Reproducibility & Benchmark History
5. การอนุมัติรายการ `DEPRECATE` / `REMOVE CANDIDATE` / `ADD CANDIDATE` และไลบรารีกราฟสำหรับ Showcase Dashboard

---

## 7. สถานะการเปลี่ยนแปลงปัจจุบัน (Audit Gate Compliance)

- **Application Source Code:** ไม่มีการแก้ไข (`0` files modified)
- **Database Schema & Migrations:** ไม่มีการแก้ไข (`0` files modified)
- **Datasets & Model Artifacts:** ไม่มีการแก้ไขหรือลบ
- **Dependencies:** ไม่มีการติดตั้งเพิ่ม
- **GPU Training / Paid APIs / External Publishing:** ไม่มีการรันหรือเผยแพร่
- **เอกสารที่สร้าง:** เฉพาะเอกสาร Audit & Proposal 15 ฉบับภายใต้ `docs/rebaseline/datahub-experimentation/` เท่านั้น
