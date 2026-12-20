# 02 — Deferred Stage 3A Technical Debt Resolution Plan

> **สถานะ:** `DESIGN_VERIFIED — IMPLEMENTATION_REQUIRED (Awaiting Scoped Scope Approval)`  
> **หลักการบังคับ:** ห้ามลดระดับความปลอดภัยของ Stage 3A, ห้ามนำ hardcoded credentials หรือ shared-secret fallbacks กลับมา, และห้ามเปิดเผยค่า secret ในซอร์สโค้ดหรือผลทดสอบ

---

## 1. Legacy Colab CPU Tests (`DH-3B-03`)

### 1.1 หลักฐานที่ตรวจพบในโค้ด (`03b77f0`)
- `infra/colab/test_gpu_generation.py:90`: `headers = {"x-internal-service-key": worker.INTERNAL_SERVICE_KEY}` — พังด้วย `AttributeError` เพราะ Stage 3A ลบ `INTERNAL_SERVICE_KEY` ออกจาก `gpu_training_worker.py` และแทนที่ด้วย `GPU_TRAINING_WORKER_TOKEN`
- `infra/colab/test_gpu_training_worker.py:226, 238, 301`: อ้าง `worker.INTERNAL_SERVICE_KEY` เช่นเดียวกัน
- `infra/colab/test_gpu_training_worker.py:319`: ตรวจว่า SHA-256 ของ `gpu_training_worker.py` ตรงกับ `EXPECTED_WORKER_SHA256` ใน `InterviewX_GPU_Training_Worker.ipynb` Cell 4 (`sources[4]`) ซึ่งปัจจุบันไม่ตรงเพราะ Stage 3A แก้ `gpu_training_worker.py`

### 1.2 แนวทางแก้ไขที่เสนอ
1. เพิ่ม fixture ใน `test_gpu_generation.py` และ `test_gpu_training_worker.py` ที่ `monkeypatch.setattr(worker, "GPU_TRAINING_WORKER_TOKEN", "colab-cpu-offline-test-token")` (ใช้ fixture token เฉพาะทดสอบ ไม่ใช่ production/shared key)
2. เปลี่ยน header ใน test ทั้ง 4 จุดเป็น `worker.GPU_TRAINING_WORKER_TOKEN` และคง negative tests (`wrong`, empty token, และ `INTERNAL_SERVICE_KEY` → `401`)
3. **ห้าม** เพิ่ม alias `INTERNAL_SERVICE_KEY = GPU_TRAINING_WORKER_TOKEN` กลับเข้าไปใน `gpu_training_worker.py`

---

## 2. Colab Worker SHA-256 Synchronization (`DH-3B-03`)

### 2.1 หลักฐานที่ตรวจพบในโค้ด (`03b77f0`)
- **Authoritative source:** `infra/colab/gpu_training_worker.py` (SHA-256 ปัจจุบันของ raw bytes = `ecc63b35293e5d330c2eef4388c037a6f2b1f43af76cfc0ce1d8edcf044e3e69`)
- **Consumers ที่ต้องซิงก์:**
  - `infra/colab/InterviewX_GPU_Training_Worker.ipynb` Cell 4 (`EXPECTED_WORKER_SHA256`)
  - `infra/colab/interviewx_gpu_training_worker.py` (`EXPECTED_WORKER_SHA256`, ใกล้ L1255–1300)
- **ความเสี่ยง CRLF vs LF บน Windows:** `test_gpu_training_worker.py:319` คำนวณ `hashlib.sha256((ROOT / "gpu_training_worker.py").read_text(encoding="utf-8").encode()).hexdigest()` (LF-normalized) ขณะที่ launcher อ่าน `worker_bytes` ดิบ — ใน Stage 3B ต้องยืนยัน line-ending normalization (`\n` LF เท่านั้นสำหรับ `gpu_training_worker.py` ตาม `.gitattributes` หรือ normalize ชัดเจนใน launcher/test) เพื่อให้ SHA-256 ตรงกันทั้ง Windows และ Linux CI!

### 2.2 Synchronization & Verification Policy (Zero GPU / Zero External Download)
- ทุกครั้งที่ `infra/colab/gpu_training_worker.py` เปลี่ยนแปลงใน Stage 3B (`DH-3B-05`/`06`/`07`) ต้องอัปเดต `EXPECTED_WORKER_SHA256` ใน **ทั้ง** `.ipynb` และ `interviewx_gpu_training_worker.py` ใน commit เดียวกัน
- เพิ่ม deterministic CPU test ตรวจว่า SHA-256 ของ `gpu_training_worker.py` ตรงกับค่าในทั้ง `.ipynb` และ `interviewx_gpu_training_worker.py` 100% (รันใน CI `colab-cpu` job โดยไม่ต้องต่อเน็ตหรือโหลด GPU)

---

## 3. Backend Outbound Internal-Key Fallbacks (`DH-3B-04`)

### 3.1 หลักฐานไฟล์ที่ได้รับผลกระทบ (7 ไฟล์, 10 จุด)
| ไฟล์ | บรรทัดที่พบ fallback `'interviewx_internal_service_secret_key_2026'` | ลักษณะการใช้งาน |
|---|---|---|
| `apps/backend/src/authentic/authentic-diversity.service.ts` | `L77` | Outbound header ไป AI Service |
| `apps/backend/src/authentic/authentic-language-quality.service.ts` | `L116` | Outbound header ไป AI Service |
| `apps/backend/src/authentic/authentic-semantic-quality.service.ts` | `L254` | Outbound header ไป AI Service |
| `apps/backend/src/authentic/authentic-similarity.service.ts` | `L105` | Outbound header ไป AI Service |
| `apps/backend/src/authentic/authentic-sync-worker.service.ts` | `L139` | Outbound header ไป AI Service |
| `apps/backend/src/documents/documents.service.ts` | `L264`, `L544` | Outbound header ไป AI Service |
| `apps/backend/src/synthetic/synthetic.service.ts` | `L49`, `L157`, `L574` | Outbound header ไป AI Service |

### 3.2 แนวทางแก้ไขที่เสนอ
1. แทนที่ fallback `'interviewx_internal_service_secret_key_2026'` ด้วย `this.config.get<string>('INTERNAL_SERVICE_KEY', '').trim()` (สอดคล้องกับ `training.service.ts:28-30` ที่ Stage 3A แก้แล้ว)
2. หาก `internalKey` ว่างเปล่าเมื่อจะยิง outbound call ไปยัง AI Service ให้ fail closed ชัดเจน (หรือโยน `ServiceUnavailableException('INTERNAL_SERVICE_KEY is not configured')` ใน production / non-test) แทนการส่ง hardcoded literal หรือ empty header เงียบๆ
3. ตรวจ unit tests ของ `authentic`, `documents`, `synthetic` ให้ `mockConfig` คืน fixture key เฉพาะ test (ไม่พึ่ง fallback literal)
4. **ไม่ลดทอน** `JwtAuthGuard` inbound fail-closed ที่ Stage 3A รับรองแล้ว

---

## 4. Standalone AI Service Configuration (`DH-3B-04`)

### 4.1 หลักฐานใน `services/ai-service/src/config.py:30`
- ปัจจุบัน `internal_service_key: str = "interviewx_internal_service_secret_key_2026"` — หากเปิด `ai-service` นอก Docker Compose โดยไม่ตั้ง `INTERNAL_SERVICE_KEY`, routers ทุกตัว (`authentic.py`, `interview_datasets.py`, `interview_evaluation.py`, `parser.py`, `quality.py`, `rag_grounding.py`, `synthetic.py`, `training.py`) จะยอมรับค่า default เดิมนี้ได้
- นอกจากนี้ `parser.py:39`, `rag_grounding.py:15`, `synthetic.py:28`, `training.py:23` เรียก `hmac.compare_digest(x_internal_service_key, settings.internal_service_key)` โดยไม่ได้ตรวจ `if not settings.internal_service_key:` ก่อน (ถ้าทั้งคู่ว่างจะเทียบเท่ากัน!)

### 4.2 แนวทางแก้ไขที่เสนอ
1. เปลี่ยน `config.py:30` เป็น `internal_service_key: str = ""` (ไม่ใส่ hardcoded secret)
2. สร้าง/ใช้ shared helper `verify_internal_service_key` (หรือเพิ่ม guard ใน router verifier ทั้งหมด) ที่ปฏิเสธด้วย `401` ทันทีเมื่อ `not settings.internal_service_key.strip()` หรือ `not x_internal_service_key` หรือ `x_internal_service_key == settings.gpu_training_worker_token` หรือ `!hmac.compare_digest(...)`
3. คงความเข้ากันได้ 100% กับ `docker-compose.yml` (ซึ่งส่ง `INTERNAL_SERVICE_KEY: ${INTERNAL_SERVICE_KEY:?Set INTERNAL_SERVICE_KEY}` อยู่แล้ว — ไม่ต้อง recreate container ใดๆ ในระหว่าง Stage 3B)
4. อัปเดต `services/ai-service/tests/conftest.py` ให้ตั้ง fixture `INTERNAL_SERVICE_KEY` ชัดเจนสำหรับ offline unit tests

---

## 5. Absent Track B Corpus Cases (`DH-3B-01`)

### 5.1 หลักฐานที่ตรวจพบ (`services/ai-service/tests/test_authentic_pipeline_m3.py`)
1. `test_real_anthropic_auxiliary_strictly_isolated_in_track_b` (`L319`): อ่านไฟล์ `data/authentic/raw/track_b_research_only/auxiliary_anthropic_interviewer/creatives_transcripts.csv` ซึ่งไม่อยู่ใน repo เนื่องจากข้อจำกัด license Track B (Research-Only)
2. `test_license_dual_flags_pending_class_e_and_corpus_validator` (`L468`): **ผสม 2 อย่างไว้ใน test เดียว** — ส่วนที่ 1–2 เป็น **mandatory schema/security validation** (dual commercial flag + `PENDING_REVIEW` block, ใช้ inline bytes ไม่ต้องพึ่ง Track B) แต่ส่วนที่ 3 อ่านไฟล์ corpus จริง ทำให้เวลา deselect test นี้ไป การตรวจ dual-flag & `PENDING_REVIEW` ถูกข้ามไปด้วย!

### 5.2 แนวทางแก้ไขตาม `UD-08` (Approved Recommended)
1. **แยกส่วน mandatory schema/license validation** (dual commercial flag, `PENDING_REVIEW` rejection, และ Track B leakage detection ด้วย synthetic in-memory CSV fixture) ออกเป็น unit test ที่รัน **เสมอในทุก offline/CI run** (ห้าม skip!)
2. ติด pytest marker `@pytest.mark.requires_track_b_corpus` (ลงทะเบียนใน `services/ai-service/pyproject.toml` / `pytest.ini`) บน test ที่อ่านไฟล์ raw Track B บนดิสก์จริง
3. Default CI และ offline command รัน `pytest -m "not requires_track_b_corpus"` โดย **ไม่สร้าง/เมกไฟล์ Track B ปลอม** และ **ไม่ดาวน์โหลดชุดข้อมูลต้องห้าม**
