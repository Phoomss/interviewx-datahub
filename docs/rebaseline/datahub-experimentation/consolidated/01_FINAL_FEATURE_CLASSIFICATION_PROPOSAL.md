# 01 — Final Feature Classification Proposal (Consolidated)

> **สถานะ:** `CONSOLIDATED PROPOSAL — AWAITING EXPLICIT HUMAN APPROVAL`  
> **หลักการสำคัญ:** ผนวกผลการตรวจสอบ dependency ของ Codex (`R21`–`R24`, `03_FEATURE_CLASSIFICATION_REVIEW.md`, `04_ARCHITECTURE_AND_SCOPE_REVIEW.md`) เข้ากับ Feature Inventory 48 รายการเดิมของ Antigravity โดยรักษาหมายเลขฟีเจอร์ `#1`–`#48` แบบ 1:1 เพื่อความโปร่งใสในการตรวจสอบย้อนหลัง และ **ปฏิเสธการลบแบบไม่มีเงื่อนไข (Unconditional Removal) ทุกกรณี**

---

## 1. ตารางเปรียบเทียบจำนวนการจำแนก (Original Antigravity vs Consolidated Final)

| Classification | Original (15-Doc Proposal) | Consolidated Final Proposal | การเปลี่ยนแปลงสุทธิและเหตุผลหลัก |
|---|---:|---:|---|
| **KEEP** | 9 | **10** | `+1`: ย้าย `#25` (4 Export Implementations) มาเป็น `KEEP` (คงโค้ดที่มี schema/license แยกกัน ชัดเจนแค่ปรับ UI wording) |
| **IMPROVE** | 14 | **18** | `+4`: ย้าย `#24` (Integrity Gate fixes), `#27` (Security/PII first), `#28` (Compose/Infra hardening), และ `#35` (`AuthenticDatasetExport` audit-bearing `QUEUED` rows per `R23`) |
| **SIMPLIFY** | 5 | **2** | `-3`: ย้าย `#24, #25, #27, #28` ออก และย้าย `#31` (Bundle rollback wording only per `R24`) เข้ามา |
| **DEPRECATE** | 3 | **2** | `-1`: ย้าย `#31` ไป `SIMPLIFY`; คง `#29` (`KEEP` API + deprecate prod framing) และ `#30` (conditional pending parity/clients) |
| **REMOVE CANDIDATE** | 4 | **3** | `-1`: ย้าย `#35` ไป `IMPROVE` (`R23`); คง `#32, #33, #34` แบบ **Strictly Conditional** |
| **ADD CANDIDATE** | 7 | **7** | คง 7 รายการ แต่แบ่งชัดเป็น **5 Core Minimal** (`#36`–`#40`) + **1 Security P0 + Optional HF** (`#41`) + **1 Deferred/Optional** (`#42` `/settings`) |
| **OUT OF SCOPE** | 6 | **6** | ไม่เปลี่ยนแปลง (Automatic prod deploy/routing/retraining, shared DB, prod session ingestion, LangChain/LangGraph/LangSmith/K8s) |
| **รวมทั้งหมด** | **48** | **48** | 1:1 Traceability กับ `02_FEATURE_INVENTORY_AND_CLASSIFICATION.md` |

---

## 2. สรุปรายการที่ปรับการจำแนกตาม Codex Review (Classification Delta Table)

| Feature # | Feature Name | Original Classification | Consolidated Classification | Codex Finding | Dependency / Regression Gate (Mandatory Before Action) |
|---|---|---|---|---|---|
| **#24** | Model Registry & 8-Point Integrity Gate | `SIMPLIFY` | **`IMPROVE`** *(Integrity) + Wording Simplification* | `03` / `R14` | `training.service.ts:475-515` (manual `piiScanPassed` bypass) & `:1016-1075` (Gate 2/4); คง `ModelVersion`, `ModelStatus` enum, history และ API เดิม 100% |
| **#25** | 4 Overlapping Dataset Export Pipelines | `SIMPLIFY` | **`KEEP`** *(Implementations) + UI Clarification* | `03` / `R24` | `core-bundle-export.service.ts:164-262` และ export อื่นๆ มี schema/license semantics ต่างกันและมี spec/controller รองรับ — ห้ามรวม backend implementation |
| **#26** | Monolithic `/datasets` (1,796L) & Nav Config | `SIMPLIFY` | **`SIMPLIFY`** *(Incremental Only)* | `03` / `R19` | `datasets/page.tsx:208-445` มี state/API consumers จริง — ต้องทำ characterization tests & คง URL/tabs/API contracts ก่อนแยกคอมโพเนนต์ |
| **#27** | Option A LLM Clients & Duplicated Auth/PII Helpers | `SIMPLIFY` | **`IMPROVE`** *(Security First)* | `03` / `R03` / `R05` | ปิดช่องโหว่ PII/auth ก่อน (`llm_extractor.py:119-141`, `gpu_training_worker.py:92-99`, `jwt-auth.guard.ts:94-104`); **ห้ามรวม privilege ต่างระดับเป็น key เดียว** |
| **#28** | Docker Compose Infra & Queue Posture | `SIMPLIFY` | **`IMPROVE`** | `03` / `R21` | แก้ healthcheck, secret defaults, Redis auth (`compose:47-89`); การตัด 3 stub queues ไม่ใช่เหตุให้ถอด Redis (`consent-storage-cleanup` ใช้จริง) |
| **#29** | `GET /api/v1/training/models/active` | `DEPRECATE` | **`DEPRECATE`** *(Prod Framing Only; KEEP API)* | `03` / `R24` | `training.controller.ts:111-117` — ไม่มีหลักฐานว่ามีหรือไม่มี external caller จึงคง endpoint ไว้จนกว่า owner จะตรวจ caller inventory |
| **#30** | Legacy `POST /api/v1/synthetic/jobs` | `DEPRECATE` | **`DEPRECATE`** *(Conditional Pending Parity)* | `03` / `R24` | `synthetic.service.ts:545-699` & specs — คง `SyntheticJob` records และ route จนกว่าจะตรวจความต่างกับ `/universal/jobs` และ client inventory |
| **#31** | Core Bundle Rollback (`POST .../rollback`) | `DEPRECATE` | **`SIMPLIFY`** *(Wording Only)* | `03` / `R24` | `core-bundle-export.service.ts:227-262` แค่ตั้งสถานะ `DEPRECATED` — คงฟังก์ชัน archive/deprecate, spec และ history เดิมไว้ เปลี่ยนเฉพาะถ้อยคำ |
| **#32** | 3 No-Op BullMQ Stub Queues | `REMOVE CANDIDATE` | **`REMOVE CANDIDATE`** *(Strictly Conditional)* | `03` / `R21` | `queue.service.ts:118-143, 216-260`, `QueueController`, metrics, specs และ persisted Redis jobs/repeatables ต้อง inventory ก่อน; ห้ามแตะ `consent-storage-cleanup` |
| **#33** | Dead `NAVIGATION_CATEGORIES` & Mock PII State | `REMOVE CANDIDATE` | **`REMOVE CANDIDATE`** *(Symbol-Level Only)* | `03` / `R22` | ลบเฉพาะ unused state ใน `consent/page.tsx:66-72` (ไม่แตะ `vaultData:715-731`) และตรวจ `navigation.ts:59-317` แยกหลังตรวจ imports/tests |
| **#34** | Unused Frontend npm Deps | `REMOVE CANDIDATE` | **`REMOVE CANDIDATE`** *(Conditional)* | `03` | การ grep source imports ไม่พอรับรอง tool/config consumers ทั้งหมด — ต้อง human approval + full typecheck/lint/test/build gate |
| **#35** | `AuthenticDatasetExport` `QUEUED` Workflow | `REMOVE CANDIDATE` | **`IMPROVE`** *(Never Delete Table/Rows)* | `03` / `R23` | `authentic-export-eligibility.service.ts:205-245` & `schema.prisma:1157` เป็น audit-bearing `PERMITTED` record ที่มี FK — ปรับ workflow/status แทนการลบ |
| **#40** | Model Artifact Export & Checksum Package | `ADD CANDIDATE` | **`ADD CANDIDATE`** *(Core Min = Durable Adapter + SHA-256; Merged Safetensors = OPTIONAL/DEFER)* | `05` / `07` / `R14` | โฟกัส durable manual package + SHA-256 และแก้ Gate 2 ก่อน; เลื่อน `save_pretrained_merged` ออกเพราะเพิ่ม RAM/license workload |
| **#42** | Frontend `/settings` Page | `ADD CANDIDATE` | **`ADD CANDIDATE`** *(OPTIONAL / DEFER)* | `04` / `08` | ไม่ใช่ critical path; สามารถแสดงสถานะ provider แบบ masked ในหน้าเดิมก่อนและค่อยทำ `/settings` แยกหากทีมอนุมัติ |

---

## 3. รายการจำแนกฉบับสมบูรณ์ทั้ง 48 ฟีเจอร์ (Consolidated Master Index)

### 3.1 KEEP (10 รายการ)
| # | Feature Name | Scope & Preservation Commitment |
|---|---|---|
| 1 | Taxonomy & Multi-Domain Ontology Preservation | คง 15 อุตสาหกรรม + 80+ ตำแหน่งเดิมทั้งหมด (ไม่ลบ Universal taxonomy) |
| 2 | Authentic DataHub Ingestion & Provenance (M1–M3) | คง Zero-AI ingestion, SHA-256 และ quarantine (เสริม XML/ZIP bounds ใน Security) |
| 3 | Authentic Track A/B Storage & License Governance | คงการแยก Track A Commercial vs Track B Research และ license matrix |
| 4 | Authentic Dataset Version Freezing & Manifests (M4) | คง 10-point freeze check, SHA-256 manifests และ DB immutability triggers |
| 5 | Quality Stages 2–5 Algorithms | คง Language, Similarity, Semantic Intent, 8D Diversity |
| 6 | Quality Stages 6–7 Central Assessment & Readiness Gate | คง 9-dim assessment, 4-target readiness และ append-only review history |
| 7 | Software & IT Interview Datasets (`DS01–DS06`) & SoD | คง `DS01–DS06` lifecycle, published triggers และ creator != reviewer SoD |
| 8 | Multi-Dimensional Frameworks & 5 AI Export Profiles | คง 17 dims, 9 STAR+Non-STAR frameworks, CSV review, 5 AI export profiles |
| 9 | Universal Document Parser & OCR Pipeline | คง PyMuPDF/DOCX/XLSX/PPTX/Image + Tesseract TH/EN OCR |
| **25** | **4 Dataset Export Pipelines (Implementations)** | **KEEP** backend implementations ทั้ง 4 ชุดที่มี schema/license แตกต่างกัน; ปรับเฉพาะ UI cross-links & คำอธิบายไม่ให้สับสน |

### 3.2 IMPROVE (18 รายการ)
| # | Feature Name | Core Improvement Scope (Aligned with Codex Review) |
|---|---|---|
| 10 | Overview Dashboard & System Health Metrics | ลบป้าย `"Deferred MVP"` และค่า hardcode; แสดงเฉพาะ persisted metrics + `UNAVAILABLE` (ไม่เหมารวมว่าหน้าเดิมเป็น mock ทั้งหมด per `R19`) |
| 11 | Authentication, JWT Guard & 6-Role RBAC | แก้ `JwtAuthGuard` fail-closed (`R04`), แยก `INTERNAL_SERVICE_KEY` scope (`R03`), ซิงก์ Backend/Frontend RBAC, แก้ `AuthContext` re-fetch (`Stage 3A/5`) |
| 12 | PDPA Consent, PII Vault & Revocation Purge | ล้างตารางลูกครบ (`documentSection`/`fieldProvenanceRecord`/`parsedProfile.*Data`) และแก้ขีดจำกัด `take: 25` export check โดยคง audit logs (`R06`, `Stage 3A`) |
| 13 | Document Ingestion, Upload Validation & Review Studio | เพิ่ม Multer/archive/parser bounds + ระบุข้อจำกัด EICAR (`R31`), แก้ `llm_extractor.py` `scrub_pii=False` (`R05`), แก้ 401 raw link และลบ fake `0.98`/Save Draft |
| 14 | Synthetic Dataset Generation Studio | ผูกค่าเริ่มต้นกับ Experiment Profile ที่ทีมอนุมัติ, ลบ Healthcare placeholders, คง watermark & provenance |
| 15 | Universal Dataset Export & Candidate-Grouped Splits | แก้ UI `isSyntheticOnly` toggle + split `<=1.0`, เชื่อม frozen `splits/train.jsonl` + `val.jsonl` เข้า training, ตรวจ near-duplicate leakage (`R13`) |
| 16 | Multi-Model Training Orchestration & Model Registry | แยก model evidence levels (`R10`), ติดป้าย Gemini IDs `UNVERIFIED` จนตรวจ official docs (`R28`), บันทึก `effective_config`/revision/runtime (`R11`), ซ่อม `interview_datasets.py:173` (`R09`) |
| 17 | Self-Hosted Google Colab GPU QLoRA Worker | P0: ลบ hardcoded ngrok token (`R02`), แยก worker token (`R03`), ปิด `/v1/evaluate` path traversal (`R07`); 3B: ซิงก์ SHA-256 (`R08`), ตรวจ native EOT/EOS ต่อ family (`R12`), แก้ `_ProgressCallback` `eval_loss` (`R13`), ซ่อม CPU tests |
| 18 | RAG & Rubric Grounding Playground | แทนที่ 7 silent `catch {}` ด้วย `corpusWarnings[]`, เพิ่ม pre-flight PII scrubbing + tag-breakout protection, เพิ่ม optional `ollama` provider |
| 19 | Model Comparison & Live Benchmarking | เปลี่ยนชื่อ heuristic `sample_score` เป็น proxy (`R15`), แยก smoke (`N>=3`) กับ P95/statistical spec + streaming TTFT + tokenizer caveats (`R16`) |
| 20 | Structured Interview Answer Evaluation & Ollama Service | เพิ่ม NestJS RBAC proxy, pre-flight PII scrubbing + injection delimiting, fix circuit breaker persistence, fail-closed expert metrics (`RMSE`/`Spearman`/`QWK`) |
| 21 | Self-Hosted MLflow v2.17.0 Client Integration *(OPTIONAL)* | `RETAIN` server เดิม; ปรับปรุง `MlflowService` lifecycle (`FINISHED`) & timeouts แบบ optional ไม่บังคับ 4 named experiments บน critical path (`R27`) |
| 22 | Analytics & Diversity Dashboard | เปลี่ยนเป็น SQL aggregation (ไม่โหลดทั้งตารางเข้า RAM), เพิ่ม loading/error states, เปิด `AUDITOR` ดู audit logs |
| 23 | CI/CD Pipeline & Automated Verification Suites | Isolate `.env`/network ใน unit tests ก่อน rerun (`R30`), กำหนดนโยบาย Track B offline fixtures, เพิ่ม Colab CPU job (เพิ่ม branch trigger เฉพาะเมื่อใช้ integration branch) |
| **24** | **Model Registry & 8-Point Integrity Gate** | ปิด manual `piiScanPassed` bypass, แก้ Gate 2 (durable artifact/SHA-256) & Gate 4 (lineage-scoped), คง `ModelVersion`/enum/API พร้อมปรับถ้อยคำใน UI (`R14`, `03`) |
| **27** | **Option A LLM Clients & Auth/PII Helpers** | แก้ความปลอดภัยและ PII ก่อน; ห้ามรวม privilege ต่างระดับเป็น key เดียว; ปรับโครงสร้าง helper ภายหลังเมื่อ contracts นิ่ง (`03`) |
| **28** | **Docker Compose Infra & Storage/Queue Posture** | แก้ SeaweedFS healthcheck (`|| exit 1`), บังคับ secrets, เพิ่ม Redis auth & localhost bind สำหรับ MLflow; คง Redis ไว้ (`03`) |
| **35** | **`AuthenticDatasetExport` `QUEUED` Workflow** | **Reclassified from REMOVE CANDIDATE (`R23`):** คงตารางและ audit-bearing `PERMITTED` rows ครบถ้วน และปรับปรุง workflow/status semantics ให้ซื่อสัตย์ |

### 3.3 SIMPLIFY (2 รายการ)
| # | Feature Name | Controlled Simplification Scope |
|---|---|---|
| 26 | Monolithic `/datasets` (1,796L) & Duplicate Nav Config | แตกคอมโพเนนต์แบบ incremental หลังมี characterization tests โดยคง URL/tabs/API contracts (`R19`, `03`) |
| **31** | **Core Bundle Rollback Wording** | **Reclassified from DEPRECATE (`R24`):** คงฟังก์ชัน archive/deprecate bundle, route และ specs เดิมไว้ ปรับเฉพาะคำว่า `"rollback"` เป็น `"archive/deprecate bundle"` |

### 3.4 DEPRECATE (2 รายการ — Preserve Backward Compatibility)
| # | Feature Name | Deprecation Condition |
|---|---|---|
| 29 | `GET /api/v1/training/models/active` (Prod Serving Framing) | คง API ไว้ 100% จนกว่า owner จะตรวจ external caller inventory; ประกาศ deprecate เฉพาะ framing ว่าเป็น production serving ของ InterviewX Core (`R24`) |
| 30 | Legacy `POST /api/v1/synthetic/jobs` | Conditional deprecation: คง route และ `SyntheticJob` history จนกว่าจะตรวจความต่างกับ `/universal/jobs` และ client inventory (`R24`) |

### 3.5 REMOVE CANDIDATE (3 รายการ — Strictly Conditional, Zero Unconditional Removal)
| # | Feature Name | Mandatory Pre-Removal Gate |
|---|---|---|
| 32 | 3 No-Op BullMQ Stub Queues (`document-processing`, `synthetic-generation`, `dataset-export`) | ต้อง inventory live Redis jobs/repeatables, `QueueController`, metrics, และ specs ก่อน; ห้ามแตะ `consent-storage-cleanup` และ Redis (`R21`) |
| 33 | Dead `NAVIGATION_CATEGORIES` (259L) & Unused Mock PII State (`/consent:66-72`) | ลบเฉพาะ unused symbols หลังตรวจ imports/tests; ห้ามแตะ `vaultData` หรือ consent/vault workflows (`R22`) |
| 34 | Unused Frontend npm Deps (`@tanstack/react-table`, `react-hook-form`) | ต้องตรวจ tool/config consumers ทั้งหมด + Human Gate + `typecheck`/`lint`/`test`/`build` ผ่าน |

### 3.6 ADD CANDIDATE (7 รายการ — แยก Core Minimal vs Optional/Defer)
| # | Feature Name | Priority Tier | Consolidated Minimal Design |
|---|---|---|---|
| 36 | Configurable Single Job Experiment Profile | **Core Minimal (`3C`)** | รอ human sign-off (`R29`); ใช้ config/JSON-first + per-run snapshot ได้โดยไม่บังคับตารางใหม่ทันที; คง Universal/taxonomy |
| 37 | Reproducible Experiment & Minimal Persisted Benchmark Ledger + Provenance Tags | **Core Minimal (`3C`/`4`)** | เปรียบเทียบ JSON-first (`TrainingJob`/`ModelVersion` JSON เดิม) กับ minimal additive table ก่อนตัดสินใจ; แยก 5 provenance tags |
| 38 | Read-Only Academic Showcase Mode | **Core Minimal (`5`)** | Reuse `/datasets`; บังคับ read-only ผ่าน backend authorization หรือ static approved snapshot + network-deny verification (`R18`) |
| 39 | Experiment Report Generator & Export (MD/JSON/CSV/Print) | **Core Minimal (`5`)** | สร้างรายงานจาก persisted records + provenance badges + limitations |
| 40 | Durable Model Artifact Package & SHA-256 Checksum | **Core Minimal (`3B`/`4`)** | ขั้นต่ำ: durable LoRA/GGUF package + SHA-256 manifest + Gate 2 fix; **Merged Safetensors = `OPTIONAL / DEFER`** (`R14`) |
| 41 | Dedicated `GPU_TRAINING_WORKER_TOKEN` + Optional HF Metadata/Token | **Token Split = `P0 (3A)`; HF Metadata = `OPTIONAL`** | แยก worker credential ออกจาก `INTERNAL_SERVICE_KEY` ทันทีใน `3A`; HF metadata/token เป็น optional server-side only |
| 42 | Dedicated Frontend `/settings` Page | **`OPTIONAL / DEFER`** | ไม่ใช่ critical path; แสดงสถานะ provider แบบ masked ในหน้าเดิมก่อนจนกว่าทีมจะอนุมัติแยกหน้า (`04`) |

### 3.7 OUT OF SCOPE (6 รายการ — Unchanged)
- `#43` Automatic Production Model Deployment & Serving Gateways
- `#44` Canary / Blue-Green Deployment & Production Traffic Routing
- `#45` Automatic Scheduled Retraining & Drift Triggers
- `#46` Mandatory Runtime Integration / Shared DB Sync with InterviewX Production
- `#47` Production User Interview Session Data Ingestion from InterviewX
- `#48` LangChain / LangGraph / LangSmith Adoption & Microservices / Kubernetes / Rust Migration
