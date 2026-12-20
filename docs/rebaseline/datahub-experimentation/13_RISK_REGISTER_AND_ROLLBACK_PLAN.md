# 13 — Risk Register and Rollback Plan

> **วัตถุประสงค์:** รวบรวมความเสี่ยงเชิงเทคนิค ความปลอดภัย ข้อมูล และกระบวนการที่ตรวจพบจาก Stage 1–2 พร้อมมาตรการลดความเสี่ยง (Mitigation) และแผนย้อนกลับ (Rollback Plan) สำหรับทุกชั้นของระบบหากเกิดปัญหาระหว่างการดำเนินงาน Stages 3–8

---

## 1. Risk Register

| Risk ID | หมวดหมู่ | คำอธิบายความเสี่ยง & หลักฐานจาก Audit | โอกาสเกิด | ผลกระทบ | มาตรการลดความเสี่ยง (Mitigation) | แผนสำรอง (Contingency) |
|---|---|---|---|---|---|---|
| **RSK-01** | Security (`CRITICAL`) | **Hardcoded `NGROK_AUTHTOKEN` รั่วใน Git** (`infra/colab/interviewx_gpu_training_worker.py:1215`) และ Colab ใช้ `INTERNAL_SERVICE_KEY` ร่วมกับ NestJS `ADMIN` bypass (`jwt-auth.guard.ts:95-104`) | High | Critical | เพิกถอน token ทันทีใน ngrok dashboard, ลบออกจากโค้ด/notebook, แยก `GPU_TRAINING_WORKER_TOKEN` เป็นงาน P0 แรกสุดของ Stage 3 | หมุนเวียน `INTERNAL_SERVICE_KEY` และ `NGROK_AUTHTOKEN` ใหม่ทั้งระบบและปิด ngrok tunnel ชั่วคราว |
| **RSK-02** | Multi-Model / Colab (`HIGH`) | **Colab Worker รันไม่ผ่านจริง:** SHA-256 mismatch (`b71b58...` vs `62abdd...`), 32/86 CPU tests fail, และยังไม่มี GPU smoke test ยืนยัน template ของ Typhoon 2 / Gemma 2 / Llama 3.1 / Qwen 2.5 บนเวอร์ชัน Unsloth/TRL ปัจจุบัน | High | High | ซิงก์ SHA-256 และซ่อมทั้ง 32 CPU tests ใน Stage 3, เพิ่ม chat-template smoke checks ทุกตระกูลโมเดล, และขออนุมัติ controlled GPU smoke test 1 ครั้งหลังแก้เสร็จ | รายงานข้อจำกัดของรุ่นที่ไม่รองรับอย่างตรงไปตรงมาแทนการ fallback เงียบๆ |
| **RSK-03** | Data & Privacy (`HIGH`) | **PII รั่วไหลหรือถูกลบไม่ครบ:** `llm_extractor.py:118` ปิด `scrub_pii=False`; `llm_service.py` & `rag_grounding_service.py` ไม่ scrub PII; `ConsentService.revokeConsent` ไม่ลบตารางลูก 3 จุด | Medium | High | บังคับ pre-flight PII scrubbing เป็น default, ขยาย revocation transaction ให้ลบ `documentSection`/`fieldProvenanceRecord`/`parsedProfile.*Data`, เพิ่ม regression tests | ใช้ local Ollama เป็น default ในการทดสอบและปิด external API keys ใน environment ทดสอบ |
| **RSK-04** | Database Integrity (`HIGH`) | **ความเสียหายต่อ 68 Models / 18 Triggers / Historical Records** ระหว่างทำ Schema Migration M15 | Low | Critical | ใช้เฉพาะ Additive Migration (`ADD COLUMN ... NULL`, `CREATE TABLE`), ห้ามแก้ 14 migrations เดิม, เขียน `rollback.sql` และทดสอบบน isolated DB ก่อนเสมอ | รัน `rollback.sql` ที่เตรียมไว้และกู้คืนจาก PostgreSQL snapshot (`pg_dump`) ที่ทำไว้ก่อน migration |
| **RSK-05** | Git & Developer Work (`HIGH`) | **Branch Divergence:** `feat/ollama-fineturne` (`74bd87a`) นำหน้า `main` 84 commits และตามหลัง `main` 2 commits (`ebcb5ed`, `d7877bd`) พร้อม worktree `DH-001-worktree` ที่ค้างอยู่ | Medium | High | ห้ามแตกสาขาจาก `main` (จะเสีย 84 commits); แตก `refactor/datahub-experimentation-rebaseline` จาก `feat/ollama-fineturne` แล้วค่อย reconcile 2 commits จาก `main` ภายใต้การตรวจของทีม | หาก merge conflict รุนแรง ให้คง `feat/ollama-fineturne` ไว้ครบและ cherry-pick เฉพาะ 2 commits อย่างระมัดระวัง |
| **RSK-06** | Model Catalog (`MEDIUM`) | **Cloud Gemini Model IDs ไม่ถูกต้อง:** `models/gemini-3.8-flash` / `3.5-flash` (`supported-models.ts:14`) อาจคืน HTTP 400/404 เมื่อเรียก Google GenAI API จริง | High | Medium | ยืนยันรหัสรุ่นกับเอกสาร/API ล่าสุดของ Google ก่อนอัปเดต catalog โดยคงความสามารถอ่านแถว `TrainingJob`/`ModelVersion` เก่าใน DB ได้เสมอ | Fallback ไปใช้ local Ollama / Colab GPU สำหรับการทดลองและสาธิตโดยไม่พึ่ง Gemini |
| **RSK-07** | Evaluation Validity (`MEDIUM`) | **การอ้างผลเกินจริง (Overclaiming):** การนำ historical latency 4 รุ่น (ไม่มีต้นฉบับใน repo) หรือผล question generation ไปสรุปว่าเป็นความแม่นยำของ rubric evaluation | Medium | High | บังคับ 5 Data Provenance Tags (`MEASURED`, `IMPORTED_HISTORICAL`, `MANUALLY_REPORTED`, `DEMONSTRATION`, `UNAVAILABLE`) และ Task-Specific Evaluation gates | แสดงกล่อง Limitations & Incomplete Provenance Disclosure ชัดเจนใน Showcase Mode |
| **RSK-08** | Frontend Regression (`MEDIUM`) | **Regression จากการแยก Monolith `/datasets` 1,796 บรรทัด:** ปัจจุบัน Frontend มีแค่ 2 test files | Medium | Medium | เขียน characterization/unit tests ครอบคลุม API contracts และ state helpers ก่อนแตกไฟล์ และตรวจ `typecheck` + `lint` + `build` + browser walkthrough ทุกขั้นตอน | Revert เฉพาะ commit ของ frontend component refactoring บนสาขา feature โดยไม่กระทบ backend/DB |
| **RSK-09** | Authentic Invariants & CI (`MEDIUM`) | **CI ล้มเหลวจาก Track B raw files ที่ `.gitignore` และ `validation_results.json` ที่ Track B = 0** | High | Medium | ขอมติทีมเรื่อง Track B fixture policy (เช่น แยก integration test ที่ต้องใช้ local raw corpus ออกด้วย pytest marker `-m requires_raw_corpus` และไม่เมกข้อมูลปลอม) | รัน Track A invariant suite แยกจาก optional Track B local suite |
| **RSK-10** | Storage Persistence (`MEDIUM`) | **Colab Ephemeral Checkpoints หายเมื่อ session หมดอายุ** (`MOUNT_DRIVE=False`, ไม่อัปโหลด MinIO) | High | Medium | เพิ่ม optional S3/MinIO presigned upload + SHA-256 verification ใน `gpu_training_worker.py` (Stage 3) | บันทึกสำรองลง Google Drive (`MOUNT_DRIVE=True`) เป็น fallback ชั่วคราวก่อนอัปโหลด manual |

---

## 2. แผนย้อนกลับแยกตามชั้นของระบบ (Layered Rollback Plan)

### 2.1 Git & Application Code Rollback
- **หลักการแยกสาขา:** งานทุก Stage ทำบน `refactor/datahub-experimentation-rebaseline` (หรือ sub-branch ต่อ Stage) โดย **ไม่แตะ `main` หรือ `feat/ollama-fineturne` โดยตรง**
- **ขั้นตอน Rollback:**
  1. หากพบ regression ใน Stage ใด ใช้ `git revert <commit-sha>` (ห้ามใช้ `git reset --hard` หรือ `git push --force`) เพื่อรักษาประวัติการตรวจสอบย้อนหลัง
  2. หากต้องการกลับสู่สถานะก่อนเริ่ม rebaseline ทั้งหมด สามารถ checkout กลับไปที่ tag/commit baseline (`feat/ollama-fineturne` @ `74bd87a`) ได้ทันทีโดยข้อมูลและเอกสาร audit ยังอยู่ครบ

### 2.2 Database Rollback (Additive Migrations Only)
- **Pre-Migration Mandatory Step:** สำรองข้อมูล PostgreSQL ด้วย `pg_dump` ก่อนรัน migration M15 ทุกครั้ง
- **Migration Rollback:** Migration M15 ออกแบบเป็น additive 100% (`ADD COLUMN ... NULL`, `CREATE TABLE`, `CREATE TRIGGER` บนตารางประวัติใหม่) พร้อมไฟล์ `apps/backend/prisma/migrations/<timestamp>_.../rollback.sql` ที่ทดสอบแล้วบน staging/local DB
- **รับประกันความปลอดภัย:** การรัน `rollback.sql` จะลบเฉพาะคอลัมน์/ตารางใหม่ของ M15 โดย **ไม่แตะต้อง 68 models เดิม, 14 migrations เดิม, 37 `CHECK` constraints เดิม หรือ 18 triggers เดิม**

### 2.3 Object Storage & Model Artifacts Rollback
- Object storage ใช้รูปแบบ **append-only / versioned paths** (`model-artifacts/{modelId}/{version}/`, `dataset-exports/{exportId}/`) ไม่เขียนทับ artifact เวอร์ชันเก่า
- หากการอัปโหลด artifact เวอร์ชันใหม่ล้มเหลวหรือ SHA-256 ไม่ตรง ระบบจะปฏิเสธการลงทะเบียน (`fail-closed`) และคง artifact เวอร์ชันก่อนหน้าไว้ครบถ้วน

### 2.4 Frontend & Showcase Mode Rollback
- Read-Only Showcase Mode ทำงานผ่าน client-side toggle/route แยกต่างหาก ไม่เปลี่ยน schema ของ API เดิม หากมีปัญหาสามารถปิด feature flag ของ Showcase Mode ได้ทันทีโดยหน้า `/`, `/datasets`, `/quality`, `/analytics` ยังใช้งานได้ตามปกติ

### 2.5 Documentation Rollback
- เอกสาร Rebaseline ชุดใหม่อยู่แยกใน `docs/rebaseline/datahub-experimentation/` โดยไม่เขียนทับ `docs/03_*`, `docs/04_*` หรือ `docs-interviex/` การปรับแก้เอกสารเดิมใน Stage 7 จะทำใน commit แยกที่ revert ได้อิสระ
