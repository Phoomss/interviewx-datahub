# 07 — Multi-Model Compatibility Contract & Deterministic Resolver

> **อ้างอิง:** `R10`, `R12`, `R28`, `services/ai-service/src/schemas/base_models.py`, `apps/backend/src/training/supported-models.ts`, `infra/colab/gpu_training_worker.py:213-316,483-525`

---

## 1. สถานะจริงของโมเดลใน Repository (`03b77f0`) และ Model Support Evidence Levels

**กฎเหล็ก (`R10`):** ห้ามนำ allowlist หรือ CPU mock test ไปกล่าวอ้างว่าเป็น GPU-certified support; ปัจจุบันทุกโมเดลยังไม่มี pinned Hugging Face commit revision ใน `from_pretrained(...)` และยังไม่ได้ผ่าน live GPU verification (`Gate C-1` = `NOT AUTHORIZED`):

| Model Family | Exact Repo ID ในโค้ดปัจจุบัน | Priority | Chat Template | Native EOT / Stop Token | Current Evidence Level | Pinned Revision Status |
|---|---|---|---|---|---|---|
| **Typhoon 2 8B** *(Default)* | `scb10x/llama3.1-typhoon2-8b-instruct` | Core Experimental | `llama-3.1` | `<\|eot_id\|>` | `CONFIGURED` (template routing only; GPU unverified) | `UNPINNED` *(External HF lookup prerequisite)* |
| **Llama 3.1 8B** | `unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit` | Core Experimental | `llama-3.1` | `<\|eot_id\|>` | `CONFIGURED` (shared QLoRA path; GPU unverified) | `UNPINNED` *(External HF lookup prerequisite)* |
| **Qwen 2.5 7B** | `unsloth/Qwen2.5-7B-Instruct-bnb-4bit` *(alias `Qwen/Qwen2.5-7B-Instruct`)* | Core Experimental | `qwen-2.5` | `<\|im_end\|>` | `CONFIGURED` (shared path + alias; GPU unverified) | `UNPINNED` *(External HF lookup prerequisite)* |
| **Gemma 2 9B** | `unsloth/gemma-2-9b-it-bnb-4bit` | Core Experimental | `gemma` (native IT template, no SentencePiece rewrite) | `<end_of_turn>` | `CONFIGURED` (native template check in code; GPU unverified) | `UNPINNED` *(External HF lookup prerequisite)* |
| **Gemma 3 12B** | `unsloth/gemma-3-12b-it` | **OPTIONAL** | `gemma-3` | `<end_of_turn>` | `CONFIGURED` (catalog entry; GPU unverified; non-4bit repo ID!) | `UNPINNED` *(Optional — ไม่ขยาย min acceptance)* |
| **Cloud Gemini IDs** | `models/gemini-3.8-flash`, `3.5-flash`, `3.5-flash-lite`, `2.5-pro` | Optional Cloud | Provider API | Provider API | **`UNVERIFIED`** (`R28` — ต้องตรวจ official Google GenAI docs/entitlement ก่อนใช้จริง) | N/A |

---

## 2. การตรวจสอบ Dynamic `base_model` และข้อบกพร่องปัจจุบัน (`R12`)

จากการตรวจ `infra/colab/gpu_training_worker.py` (`03b77f0`) พบประเด็นที่ Stage 3B (`DH-3B-05`) ต้องแก้ไข:
1. **String-substring matching เปราะบาง (`gpu_training_worker.py:213-224`):** `resolve_chat_template` ใช้ substring (`"typhoon"`, `"llama-3"`, `"gemma"`, `"qwen"`) แทน exact allowlisted registry mapping ซึ่งเสี่ยง resolve ผิดหากมีชื่อโมเดลกำกวม
2. **ไม่มี per-family native EOT/EOS & `attention_mask` validation ครบทุก family (`R12`):** ปัจจุบันตรวจ format smoke test เฉพาะ `gemma` (`L283-305`) แต่ยังไม่ตรวจ native end-of-turn marker สำหรับ `llama-3.1` (`<|eot_id|>`) และ `qwen-2.5` (`<|im_end|>`) และต้องรับประกันว่า **ไม่มีการ blind-append `tokenizer.eos_token` ซ้ำซ้อนข้าม family** และตรวจ `attention_mask` + `pad_token_id != eos_token_id` (หรือ valid padding mask) บน CPU tests
3. **ไม่มี pinned `revision` parameter (`R11`):** `FastLanguageModel.from_pretrained(model_name=hf_model_name, ...)` (`L488-493`) ยังไม่รับ/ส่ง `revision` และยังไม่บันทึก `resolved_model_revision` / `resolved_tokenizer_revision` ลง `metadata.json`
4. **Cloud Gemini IDs (`R28` / `UD-08`):** `base_models.py:16` และ `supported-models.ts:14` ยังไม่ติด metadata flag `verification_status: "UNVERIFIED"` เพื่อเตือนผู้ใช้ก่อนเลือกใช้

---

## 3. Deterministic Model Compatibility Contract (`MODEL_REGISTRY_CONTRACT v1.0`)

ทุกโมเดลที่รองรับต้องถูกกำหนดด้วย **Exact-Key Contract Entry** (ปฏิเสธโมเดลที่ไม่อยู่ในตารางหรือกำกวมด้วย `422` ทันที — ห้าม fallback เงียบๆ):

| Contract Field | Typhoon 2 8B | Llama 3.1 8B | Qwen 2.5 7B | Gemma 2 9B |
|---|---|---|---|---|
| `model_id` | `scb10x/llama3.1-typhoon2-8b-instruct` | `unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit` | `unsloth/Qwen2.5-7B-Instruct-bnb-4bit` | `unsloth/gemma-2-9b-it-bnb-4bit` |
| `model_revision` | `PINNED_BEFORE_GPU_RUN` *(field supported in 3B; value requires HF check `HD-3B-03`)* | `PINNED_BEFORE_GPU_RUN` | `PINNED_BEFORE_GPU_RUN` | `PINNED_BEFORE_GPU_RUN` |
| `model_family` | `llama-3.1` | `llama-3.1` | `qwen-2.5` | `gemma-2` |
| `tokenizer_id` / `revision` | Same as `model_id` / pinned | Same as `model_id` / pinned | Same as `model_id` / pinned | Native Gemma 2 IT tokenizer (no SentencePiece rewrite) |
| `chat_template` | `llama-3.1` | `llama-3.1` | `qwen-2.5` | `gemma` (native) |
| `system_role_supported` | `true` | `true` | `true` | `false` *(fold into first `user` turn via `_template_messages`)* |
| `native_eot_marker` | `<\|eot_id\|>` | `<\|eot_id\|>` | `<\|im_end\|>` | `<end_of_turn>` |
| `blind_append_eos` | **`false` (PROHIBITED)** | **`false` (PROHIBITED)** | **`false` (PROHIBITED)** | **`false` (PROHIBITED)** |
| `max_context_length` | `2048` (worker default; configurable `<= 8192`) | `2048` | `2048` | `2048` |
| `quantization` / `qlora` | `4bit` (bnb-nf4) / `true` | `4bit` / `true` | `4bit` / `true` | `4bit` / `true` |
| `lora_target_modules` | `["q_proj","k_proj","v_proj","o_proj","gate_proj","up_proj","down_proj"]` | Same 7 projections | Same 7 projections | Same 7 projections |
| `export_formats` | LoRA adapter (+ optional GGUF `q4_k_m`) | LoRA adapter (+ optional GGUF) | LoRA adapter (+ optional GGUF) | LoRA adapter (+ optional GGUF) |
| `license_note` | Llama 3.1 Community License + Typhoon 2 terms | Llama 3.1 Community License | Apache 2.0 | Gemma Terms of Use |
| `validation_status` | `CPU_CONTRACT_ONLY` *(until `Gate C-1`)* | `CPU_CONTRACT_ONLY` | `CPU_CONTRACT_ONLY` | `CPU_CONTRACT_ONLY` |

### 3.1 บันทึกการตัดสินใจของ Tech Lead (`HD-3B-03`)
- **Decision Authority:** Tech Lead (`2026-12-20`)
- **Decision:** **`HD-3B-03: APPROVED — OPTION A`**
- **Approved Revision Pinning Policy:**
  - อนุญาตให้ใช้ nullable offline contract fields (`model_revision`, `tokenizer_revision`) และ `from_pretrained(..., revision=...)` wiring ใน Stage 3B โดยติดป้าย unresolved revisions ว่า **`UNPINNED`**
  - บังคับให้มี verified pinned `model_revision` และ `tokenizer_revision` จริงก่อนการรัน GPU training ใน **`Gate C-1`** ในอนาคต (ห้ามตีความ nullable offline contract ว่าเป็นการอนุญาต unpinned real training)
  - ห้าม fabricate revision SHAs; ห้ามดาวน์โหลดโมเดล, ห้ามเข้าถึง Hugging Face ภายนอก, และห้ามรัน GPU training ใน Stage 3B
- **Execution Status:** Policy approved; Stage 3B implementation execution remains **`NOT YET AUTHORIZED`**.

---

## 4. Diagram 6 — Deterministic Multi-Model Compatibility Resolution

```mermaid
flowchart TD
    REQ["Incoming Training / Generation Request\n(base_model, optional model_revision)"]
    NORM["Exact Alias Normalization\n(LEGACY_BASE_MODEL_ALIASES)"]
    LOOK{"Exact Key Match in\nMODEL_COMPATIBILITY_REGISTRY?"}
    REJ["FAIL CLOSED: HTTP 422\nUnsupported / Ambiguous Model"]
    RES["Resolve Deterministic Profile\n(model_family, chat_template, native_eot_marker,\nsystem_role_supported, target_modules)"]
    TPL["Apply Family Role Rules\n(e.g., Gemma folds system -> user)"]
    CHECK["Verify Native EOT Marker &\nattention_mask Without Blind EOS Append"]
    FAIL_CHK["FAIL CLOSED: RuntimeError\nTemplate/Tokenizer Mismatch"]
    READY["Ready for SFT / CPU Contract Test\n(Evidence Level Tagged: CPU_CONTRACT_ONLY)"]

    REQ --> NORM --> LOOK
    LOOK -->|"No"| REJ
    LOOK -->|"Yes"| RES --> TPL --> CHECK
    CHECK -->|"Mismatch"| FAIL_CHK
    CHECK -->|"Valid"| READY
```
