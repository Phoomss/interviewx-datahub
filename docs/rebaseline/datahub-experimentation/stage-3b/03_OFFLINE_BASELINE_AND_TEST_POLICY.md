# 03 — Reproducible Offline Baseline & Test Execution Policy

> **อ้างอิง:** `R30`, `UD-08`, `Stage 3A stage3a_offline.py`, `.github/workflows/ci.yml`

---

## 1. ผลการตรวจสอบ Offline Execution Capabilities ปัจจุบัน (`03b77f0`)

| Layer | เครื่องมือ / Lockfile / Runtime | สถานะ Offline ปัจจุบัน | ช่องว่างที่ Stage 3B ต้องปิด |
|---|---|---|---|
| **Backend (`apps/backend`)** | Bun `1.4.5` (`bun.lock` / `package.json`), Prisma `5.21.1`, TypeScript `5.6.3` | `200 pass, 0 fail` (33 files), `typecheck` & `lint` exit `0` เมื่อ `NODE_ENV=test` | ลบ fallback internal key ใน 7 outbound services และให้ specs ใช้ fixture key ชัดเจน |
| **Frontend (`apps/frontend`)** | Bun / Next.js `14` | มี `typecheck`/`lint`/`build` (Stage 5 scope สำหรับ UI test suite) | คง untouched ใน Stage 3B |
| **AI Service (`services/ai-service`)** | Python `3.12.14`, `requirements.txt` + `requirements-dev.txt` (Zero LangChain/LangGraph) | ผ่าน `68 passed, 2 deselected` เมื่อใช้ `-p stage3a_offline` เท่านั้น | **ไม่มี global `tests/conftest.py` isolation**; `test_stage4_semantic_intent.py:99` อ่าน `.env` จริงและอาจยิง live OpenAI; Track B tests ไม่มี marker แยก; `interview_datasets.py:173` มี `TypeError` (`R09`) |
| **Authentic Invariants (`data/authentic/scripts`)** | Python `3.12`, `pydantic`, `pytest` | ผ่านใน CI job `authentic-invariants` | คง intact และไม่แก้ข้อมูล raw |
| **Colab CPU (`infra/colab`)** | Python `3.12`, `fastapi.testclient`, `pytest` | `test_stage3a_security.py` ผ่าน `12/12`; แต่ `test_gpu_training_worker.py` & `test_gpu_generation.py` พังเพราะ `worker.INTERNAL_SERVICE_KEY` + SHA-256 drift | ซ่อม legacy CPU tests + ซิงก์ SHA-256 + เพิ่ม per-family EOS/eval_loss tests + เพิ่ม CI job `colab-cpu` |

---

## 2. การแยก 7 หมวดหมู่การทดสอบ (7-Tier Test Execution Taxonomy)

ระบบและรายงานทุกฉบับต้องแยกผลลัพธ์ออกเป็น 7 หมวดหมู่ชัดเจน **ห้ามนำหมวดที่ไม่ได้รันไปรายงานเป็น `PASS`**:

| Tier | หมวดหมู่การทดสอบ | เงื่อนไขการรัน | Network / External | อยู่ใน CI Default? |
|---|---|---|---|---|
| **Tier 1** | **Deterministic Offline Unit Tests** (Backend `bun test src/`, AI Service `pytest -m "not requires_track_b_corpus and not requires_live_infra"`, Colab CPU `pytest infra/colab/`, Authentic Invariants) | รันได้ทุกเครื่องโดยไม่มี GPU, Docker, `.env` จริง, หรืออินเทอร์เน็ต | **DENIED** (socket guard + dotenv disabled) | **YES (Mandatory)** |
| **Tier 2** | **Mocked Service Integration Tests** (FastAPI `TestClient` + mocked `httpx`/`urllib`/S3/LLM providers) | ใช้ synthetic fixtures และ mock transport เท่านั้น | **DENIED** | **YES (Mandatory)** |
| **Tier 3** | **Optional Local Infrastructure Integration Tests** (Disposable Postgres/Redis/SeaweedFS เช่น `STAGE3A_REDIS_SMOKE_PORT`) | Opt-in เท่านั้นด้วย env flag + disposable tmpfs containers | Local `127.0.0.1` only | **NO (Opt-In Gate)** |
| **Tier 4** | **Authentic Corpus Integration Tests** (`@pytest.mark.requires_track_a_corpus` / `@pytest.mark.requires_track_b_corpus`) | อ่าน raw corpus แบบ read-only เฉพาะเมื่อมีไฟล์บนดิสก์ (Track A มี 25 ไฟล์; Track B ไม่อยู่ใน repo) | **DENIED** | Track A: **YES** / Track B: **Opt-In** |
| **Tier 5** | **GPU-Dependent Training Tests** (Colab T4/L4/A100 Unsloth QLoRA runs) | ต้องได้รับ **`Gate C-1`** แยกต่างหาก | Colab / HF download | **NO (`NOT AUTHORIZED`)** |
| **Tier 6** | **Paid-Provider Integration Tests** (Live OpenAI / Gemini APIs) | ต้องได้รับ **`Gate C-2`** แยกต่างหาก | External paid API | **NO (`NOT AUTHORIZED`)** |
| **Tier 7** | **Production Deployment & Image Smoke Tests** (Docker image build + live Compose rollout) | ต้องได้รับแยกต่างหากก่อน operational rollout | Local Docker build | **NO (`NOT AUTHORIZED`)** |

---

## 3. การออกแบบ Global Offline Isolation (`services/ai-service/tests/conftest.py`)

ยกระดับกลไกจาก `services/ai-service/tests/stage3a_offline.py` เป็น default test harness สำหรับ `services/ai-service/tests/conftest.py` (และ `infra/colab/conftest.py` สำหรับ CPU tests):
1. **Disable `.env` auto-loading before app imports:** Patch `DotEnvSettingsSource.__call__` คืน `{}` เว้นแต่จะตั้ง opt-in env flag ที่ได้รับอนุมัติ
2. **Clear external provider credentials:** บังคับ `GEMINI_API_KEY=""`, `OPENAI_API_KEY=""`, `GPU_TRAINING_WORKER_URL=""` และตั้ง fixture-only `INTERNAL_SERVICE_KEY` / `GPU_TRAINING_WORKER_TOKEN` ที่ต่างกันชัดเจน
3. **Socket network-deny guard:** ปฏิเสธ `socket.socket.connect` และ `connect_ex` ทั้งหมด (ยกเว้น private loopback `socket.socketpair` ของ Windows `asyncio` wake-up pipe) เพื่อรับประกันว่าไม่มี unit test ใดแอบยิง external API
4. **Registered Pytest Markers (`services/ai-service/pyproject.toml`):**
   - `requires_track_a_corpus`: อ่านไฟล์ Track A raw read-only
   - `requires_track_b_corpus`: อ่านไฟล์ Track B raw read-only (ไม่อยู่ใน repo; excluded by default)
   - `requires_gpu`: ต้องการ CUDA GPU (`Gate C-1`, excluded by default)
   - `requires_paid_api`: ต้องการ live cloud API (`Gate C-2`, excluded by default)

---

## 4. Diagram 9 — Offline Test Execution Boundaries

```mermaid
flowchart LR
    subgraph Allowed["EXISTING + PROPOSED STAGE 3B OFFLINE CI (Zero Network / Zero GPU)"]
        T1["Tier 1: Deterministic Unit Tests\n(Backend 200+ | AI Service | Colab 32+ CPU | Invariants)"]
        T2["Tier 2: Mocked Service Integration\n(TestClient + Mocked LLM/S3/Worker)"]
        T4A["Tier 4A: Track A Read-Only Corpus\n(25 Local Files, Zero Write)"]
        GUARD["conftest.py Isolation Guard\n(Disable .env + Deny Client Sockets +\nFixture-Only Credentials)"]
        GUARD --> T1
        GUARD --> T2
        GUARD --> T4A
    end

    subgraph OptIn["OPT-IN ONLY (Excluded from Default CI)"]
        T3["Tier 3: Disposable Local Infra\n(127.0.0.1 tmpfs Redis/PG/SeaweedFS)"]
        T4B["Tier 4B: Track B Raw Corpus\n(-m requires_track_b_corpus — Absent in Repo)"]
    end

    subgraph Blocked["UNAUTHORIZED EXTERNAL (Gate C-1 / C-2 / Deploy)"]
        T5["Tier 5: Colab GPU Training (Gate C-1)"]
        T6["Tier 6: Paid OpenAI/Gemini APIs (Gate C-2)"]
        T7["Tier 7: Prod Image Build & Deploy"]
    end

    GUARD -.-x|"BLOCKED"| T5
    GUARD -.-x|"BLOCKED"| T6
    GUARD -.-x|"BLOCKED"| T7
```

---

## 5. Reproducibility Evidence & Execution Prerequisites

- ทุก test run ของ Stage 3B ต้องบันทึก: exact command, working directory, Python/Bun versions, `NODE_ENV=test` / `PYTHONDONTWRITEBYTECODE=1`, raw pass/fail/deselected counts, exit code, และ zero-secret verification
- **หมายเหตุ:** การรันคำสั่งทดสอบจริงทั้งหมดใน Stage 3B ต้องรอรับ **Scoped Implementation Approval** ก่อน
