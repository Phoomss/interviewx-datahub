# 05 — การประเมินความเหมาะสมของ LangChain และ LangGraph (Technology Assessment)

> **สถานะ:** `[PROPOSED]` / `[APPROVAL]`  
> **หลักการประเมิน:** ประเมินจาก Workflow จริงใน Repository ปัจจุบัน (`services/ai-service/` และ `apps/backend/`) ไม่ตัดสินใจจากกระแสความนิยม และห้ามติดตั้ง Dependency ใหม่ในระยะนี้

---

## 1. การตรวจสอบ AI / LLM Workflow ที่มีอยู่จริง (Existing AI/LLM Workflow Audit)

จากการตรวจสอบ `services/ai-service/requirements.txt` (12 dependencies) และโค้ดจริงทุกไฟล์ `[VERIFIED]`:

| ความสามารถ (Capability) | สถานะปัจจุบัน (`[VERIFIED]`) | กลไกที่ใช้จริงในโค้ด | หมายเหตุ |
|---|---|---|---|
| **LLM Integration** | Implemented (Direct REST) | `urllib.request` ยิงตรงไป `gemini-2.0-flash` และ `gpt-4o-mini` (`llm_extractor.py`, `llm_synthetic_enhancer.py`) | **ไม่มี LangChain**; ใช้ Synchronous HTTP |
| **Prompt Templates** | Implemented (Inline Strings) | String constants ในโค้ด (`EXTRACTION_SYSTEM_PROMPT`, `_build_prompt()`) | ยังไม่มี Prompt Versioning Registry |
| **Structured Output** | Implemented (Partial) | `responseMimeType: "application/json"` / `response_format: json_object` + Pydantic v2 validate หลังรับผล | `llm_synthetic_enhancer.py` ตรวจซ้ำด้วย `LanguageConsistencyValidator` |
| **Data Extraction** | Implemented | PyMuPDF, python-docx, openpyxl, python-pptx + `extractor.py` + `llm_extractor.py` + `authentic_extractor.py` | Authentic ingestion เป็น Zero-AI 100% |
| **Classification** | Implemented (Heuristic/Rule) | `parser.py` (`/classify`), `semantic_intent_analyzer.py` | ใช้ Keyword/Embedding cosine similarity |
| **Embedding** | Implemented | `embedding_provider.py` (`BaseEmbeddingProvider` ABC: Gemini `text-embedding-004`, OpenAI `text-embedding-3-*`) | มี PII scrub, retry, backoff, rate limit, fail-closed `503`/`502` |
| **Retrieval** | Not Implemented | — | ยังไม่มี Vector DB / RAG Retrieval pipeline |
| **Question Generation** | Implemented (Template + LLM) | `universal_generator.py` + `interview_banks.py` + `llm_synthetic_enhancer.py` | ยังไม่มี Software/IT technical question bank |
| **Rubric Generation** | Implemented (Template Only) | `interview_banks.py` (Generic rubric points) | ยังไม่ผูกกับ 4-Dimension Rubric (`001_core.sql`) |
| **Validation** | Implemented | Pydantic v2 + `language_validator.py` + `similarity_detector.py` + `diversity_analyzer.py` | ทำงานเชิงกำหนด (Deterministic) ได้ดีมาก |
| **Retry & Timeout** | Partial | มี Retry/Backoff/Rate-limit ใน `embedding_provider.py`; **ไม่มี** ใน `llm_extractor.py` และ `llm_synthetic_enhancer.py` | ต้องปรับให้มี Retry + Circuit Breaker ตาม D27 |
| **Human Review** | Implemented (NestJS + PG) | `AuthenticQualityAssessmentService` + `AuthenticQualityReviewHistory` + `/quality` UI | State Machine อยู่ใน NestJS/PostgreSQL แล้ว |
| **AI Evaluation** | Stub / Fail-closed (`training_runner.py`) | `evaluate_checkpoint()` ตรวจ format + zero-PII; **ยังไม่มี** Core Interview Answer Evaluator ใน DataHub | Core Evaluator อยู่ในแผน `internal-evaluation.openapi.yaml` |
| **Model Configuration** | Env Vars (`config.py`) | `GEMINI_API_KEY`, `OPENAI_API_KEY` | ยังไม่รองรับ Prompt/Model Config Version Registry |
| **Token Tracking** | Partial (Approx only) | `embedding_provider.py` ประมาณ `len(t)//3`; LLM calls **ไม่มี Token Tracking** | ควรเก็บ `usageMetadata` / `usage` จริงจาก API |

---

## 2. การประเมิน LangChain (9 Use Cases)

| Use Case | Current Implementation | Proposed LangChain Component | Expected Benefit | Complexity | Performance Impact | Token / Cost Impact | Dependency Impact | Alternative Without LangChain | Recommendation |
|---|---|---|---|---|---|---|---|---|---|
| **1. LLM Provider Integration** | `urllib.request` แยกใน 2 ไฟล์ | `langchain-google-genai`, `langchain-openai` | Swap provider ได้มาตรฐานเดียว | ต่ำ-ปานกลาง | Overhead เล็กน้อย | เท่าเดิม (ค่า API) | เพิ่ม 4–8 packages | สร้าง `BaseLlmProvider` ABC + `httpx` (เหมือน `BaseEmbeddingProvider`) | **NOT NEEDED NOW** (ใช้ Thin ABC) |
| **2. Prompt Template Management** | Inline f-strings | `ChatPromptTemplate` | จัดโครงสร้าง template เป็นระบบ | ต่ำ | ไม่มี | ไม่มี | ผูกกับ `langchain-core` | YAML/JSON Prompt Registry + `prompt_hash` | **NOT NEEDED** (Python/YAML ง่ายกว่า) |
| **3. Structured Output / Validation** | JSON mode + Pydantic v2 | `.with_structured_output(Schema)` | บังคับ schema อัตโนมัติ | ต่ำ | เหมือนเดิม | อาจเพิ่ม system tokens เล็กน้อย | `langchain-core` | `httpx` + `response_format` + `Pydantic.model_validate()` | **NOT NEEDED** (Pydantic v2 เพียงพอ) |
| **4. Information Extraction** | `authentic_extractor.py` (Zero-AI) + `llm_extractor.py` | DocumentLoaders + Extraction chains | รองรับเอกสารหลากหลาย | ปานกลาง | ช้ากว่า PyMuPDF ตรง | สูงขึ้นหากใช้ LLM เกินจำเป็น | เพิ่มหนัก | คง PyMuPDF + `authentic_extractor.py` (Zero-AI) | **REJECT** (Zero-AI ชัดเจนกว่า) |
| **5. Content Classification** | `semantic_intent_analyzer.py` + rules | `RunnableBranch` / LLM classifier | จัดหมวดข้อความที่กำกวม | ปานกลาง | ช้าลง (เรียก LLM) | เพิ่มต้นทุน token | `langchain-core` | Rule-based + `BaseEmbeddingProvider` + SME review | **NOT NEEDED** |
| **6. AI-assisted Question Generation** | `universal_generator.py` + `llm_synthetic_enhancer.py` | `LCEL` chain + structured output | Pipeline สั้นลงสำหรับ batch draft | ต่ำ-ปานกลาง | ใกล้เคียงกัน | เท่าเดิม | เพิ่ม `langchain` | `BaseLlmProvider` + Pydantic `DS03` validator | **OPTIONAL / DEFER** |
| **7. Reference Answer Drafting** | ยังไม่มี (`DS05` ใหม่) | `LCEL` chain + STAR schema | ช่วยร่าง STAR & alternatives | ต่ำ-ปานกลาง | ใกล้เคียงกัน | เท่าเดิม | เพิ่ม `langchain` | `BaseLlmProvider` + Pydantic `DS05` validator | **OPTIONAL / DEFER** |
| **8. Retrieval / Knowledge Grounding** | ยังไม่มี (มีแค่ Embedding Cache) | `VectorStore` / `Retriever` | Ground คำถามจาก `DS02` | ปานกลาง | เพิ่ม latency ค้นหา | ลด hallucination | ต้องเพิ่ม Vector store | PG `pgvector` / Cosine similarity ใน Python (`DS02` มีขนาดเล็ก) | **NOT NEEDED** (`DS02` ขนาดเล็กมาก) |
| **9. Tool Integration** | ไม่มี | `@tool` / Tool calling | เรียก external tools | ปานกลาง | เพิ่ม round-trip | เพิ่ม token จาก tool schema | `langchain-core` | Python function calls ตรง | **NOT NEEDED** |

---

## 3. การประเมิน LangGraph (4 Workflows)

| Workflow | LangGraph Necessary? | Existing Pipeline Sufficient? | Simple State Machine Sufficient? | State Persistence Req. | Human Approval Req. | Retry / Recovery Req. | Operational Complexity | Recommendation |
|---|---|---|---|---|---|---|---|---|
| **A. Dataset Preparation** (`Source -> Extract -> Normalize -> Classify -> Validate`) | **No** | **Yes** (`authentic_normalizer.py` + `quality-validation` + BullMQ) | **Yes** (Linear ETL) | ทำผ่าน `AuthenticImportRun` (`checkpointJson`) ใน PG | ไม่ใช้กลาง ETL (ไปทำหลัง Validate) | มี BullMQ retry (2–3x) + idempotency key | ต่ำ | **DO NOT USE LangGraph** (Linear pipeline) |
| **B. Question Generation** (`Knowledge -> Competency -> Draft -> Validate -> Human Review`) | **No (MVP)** | **Mostly Yes** (ปรับ `synthetic` + `DS03` validator) | **Yes** (ใช้ `reviewWorkflowState` ใน PG) | `PostgreSQL` + `DatasetRecord` / `AuthenticQualityAssessment` | **Yes** (ทำใน NestJS `/quality` UI) | Retry ระดับ LLM HTTP call (`httpx` + backoff) | ต่ำ | **DO NOT USE LangGraph** (ใช้ PG State Machine เดิม) |
| **C. Rubric Review** (`Draft -> Consistency Check -> Revision -> Expert Approval`) | **No** | **Yes** (`AuthenticQualityAssessment` + `AuthenticQualityReviewHistory`) | **Yes** (`ALLOWED_WORKFLOW_TRANSITIONS` มีอยู่แล้ว) | `PostgreSQL` (Append-only history) | **Yes** (RBAC `ADMIN` / `ANNOTATOR` / `RESEARCHER`) | ไม่ใช่ LLM loop — เป็น Human workflow | ต่ำ | **DO NOT USE LangGraph** (ซ้ำซ้อนกับ NestJS) |
| **D. Dataset Publishing** (`Quality Gate -> Approval -> Versioning -> Manifest -> Export`) | **No** | **Yes** (`AuthenticSnapshotFreezeService` + `AuthenticExportEligibilityService`) | **Yes** (Deterministic Gates) | `PostgreSQL` + SeaweedFS S3 | **Yes** (Freeze & Approval Audit) | Deterministic & Idempotent | ต่ำ | **DO NOT USE LangGraph** (Deterministic gate) |

---

## 4. ตารางเปรียบเทียบเทคโนโลยี (Technology Comparison — 13 Criteria)

| Criteria | Existing Python Pipeline (+ Thin `BaseLlmProvider`) | LangChain | LangGraph |
|---|---|---|---|
| **1. ETL** | **ดีมาก** (`PyMuPDF`, `authentic_normalizer.py` Zero-AI) | พอใช้ (Overkill สำหรับ ETL) | ไม่เหมาะ (Overhead สูง) |
| **2. Deterministic Validation** | **ดีมาก** (Pydantic v2 + `language_validator.py`) | ปานกลาง (อิง Pydantic ผ่าน wrapper) | ปานกลาง |
| **3. LLM Integration** | **ดี** (เมื่อปรับเป็น `BaseLlmProvider` + `httpx`) | **ดีมาก** (Multi-provider built-in) | อิง LangChain |
| **4. Structured Output** | **ดีมาก** (Pydantic v2 ตรง ไม่ผ่าน layer ซ้อน) | **ดีมาก** | อิง LangChain |
| **5. Multi-step Workflow** | **ดี** (Python functions + NestJS BullMQ) | **ดี** (LCEL) | **ดีมาก** (Graph nodes) |
| **6. Conditional Routing** | **ดี** (Python `if/else` + NestJS state checks) | ปานกลาง (`RunnableBranch`) | **ดีมาก** |
| **7. Human Approval** | **ดีมาก** (มี `/quality` UI + RBAC + PG Audit อยู่แล้ว) | ไม่มีในตัว | **ดี** (Interrupt/Checkpointer — แต่ซ้ำกับ NestJS) |
| **8. State Persistence** | **ดีมาก** (PostgreSQL + `AuthenticImportRun.checkpointJson`) | ไม่มีในตัว | **ดีมาก** (PostgresSaver — ต้องดูแล DB แยกหรือชน Core Ownership) |
| **9. Retry / Recovery** | **ดีมาก** (BullMQ 2–5x + `httpx` retry) | **ดี** (`.with_retry()`) | **ดีมาก** |
| **10. Debugging** | **ดีมาก** (Stack trace ตรง, Pydantic error ชัด) | ปานกลาง (Abstraction ซ้อนหลายชั้น) | ปานกลาง-ยาก |
| **11. Testing** | **ดีมาก** (79 pytest functions ที่รันได้แบบ Offline/Mock) | ปานกลาง | ยากกว่า (ต้อง mock graph state/checkpointer) |
| **12. Maintenance** | **ดีมาก** (12 deps คงตัว, ทีม 5 คนดูแลง่าย) | ปานกลาง (API เปลี่ยนบ่อย) | ปานกลาง-สูง |
| **13. Operational Cost** | **ต่ำสุด** (Zero extra runtime/deps) | สูงขึ้นเล็กน้อย (Memory/Build size) | สูงขึ้น (Checkpointer DB + Observability) |

---

## 5. การตัดสินใจทางเทคโนโลยีที่เสนอ (Required Technology Decision)

### ตัวเลือกที่พิจารณา
- **Option A — Existing Pipeline Only (`RECOMMENDED` `[PROPOSED]`):** ไม่ติดตั้ง LangChain หรือ LangGraph ในระยะ MVP; ปรับปรุงภายใน `services/ai-service/` ด้วย Thin `BaseLlmProvider` ABC + Async `httpx` + Retry/Timeout/Circuit Breaker + Prompt Registry + Token Usage Logging และใช้ NestJS/PostgreSQL/BullMQ เป็น Workflow & Human Review State Machine.
- **Option B — Selective LangChain:** ใช้ `langchain-core` + provider packages เฉพาะงาน LLM Drafting/Classification.
- **Option C — LangChain + LangGraph:** ใช้ทั้งคู่ใน FastAPI.
- **Option D — Existing Pipeline + Selective LangGraph:** คง Python Pipeline และเพิ่ม LangGraph เฉพาะ Stateful Agentic Workflow.

### เหตุผลที่เลือก **Option A** และปฏิเสธ Option C
1. **สอดคล้อง `AGENTS.md` Rule #5:** หลีกเลี่ยง Dependency ที่ไม่จำเป็น.
2. **ไม่สร้าง State Machine ซ้ำซ้อน:** NestJS + PostgreSQL มี Human Review Workflow, RBAC, Immutability Triggers และ Audit Logs สมบูรณ์อยู่แล้ว (`AuthenticQualityAssessment`, `AuthenticQualityReviewHistory`, `AuthenticVersionManagerService`).
3. **สอดคล้องขนาดทีม (5 คน):** Tech Lead 1 คนดูแลทั้ง Architecture และ FastAPI AI Service การลด Framework ซ้อนช่วยให้ Debug ไวและ Test ง่าย.

### เงื่อนไขการยกระดับในอนาคต (Conditional Escalation Triggers)
- ยกระดับเป็น **Option B** เฉพาะเมื่อระบบต้องรองรับ >3 LLM/Vector providers พร้อม Tool-calling ที่ซับซ้อน.
- ยกระดับเป็น **Option D** เฉพาะใน Phase 2+ หากมี Agentic Multi-turn Self-Critique / Autonomous Question Calibration Loop ที่ต้องการ Graph Checkpointing ภายใน FastAPI เอง.
