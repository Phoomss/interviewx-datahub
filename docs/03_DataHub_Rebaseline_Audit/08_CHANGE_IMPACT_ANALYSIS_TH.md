# 08 — การวิเคราะห์ผลกระทบจากการเปลี่ยนแปลง (Change Impact Analysis)

> **สถานะ:** `[APPROVAL]` (อนุมัติแล้ว)  
> **หลักการ:** จำแนกสถานะทุก Component จาก Repository จริง และวิเคราะห์ผลกระทบครบทั้ง 18 ด้าน โดยไม่ทำลายงานเดิมที่ทีมพัฒนาไว้แล้ว

---

## 1. การจำแนกสถานะ Component ทั้งระบบ (Component Classification)

| Existing Component | Real Path | Proposed Direction | Status | Reason |
|---|---|---|---|---|
| **PostgreSQL 16 + Prisma** | `apps/backend/prisma/schema.prisma` | ใช้เป็น Metadata & Governance Registry ต่อ | `KEEP` | มี 49 models, 13 triggers, 24 CHECK constraints ที่แข็งแกร่ง `[VERIFIED]` |
| **SeaweedFS S3 (7 Buckets)** | `apps/backend/src/storage/`, `infra/seaweedfs/` | คง Dual-IAM Isolation และ 7 Buckets | `KEEP` | แยก Track A/B และ Write-once raw ได้ปลอดภัย `[VERIFIED]` |
| **Auth & 6-Role RBAC** | `apps/backend/src/auth/` | คงโครงสร้าง JWT + 6 Roles | `KEEP` | ควบคุมสิทธิ์ข้าม Track ได้ครบ `[VERIFIED]` |
| **Consent & PII Vault** | `apps/backend/src/consent/` | คงไว้สำหรับ Real Data Governance | `KEEP` | ปฏิบัติตาม PDPA (AES-256-GCM + 2-phase purge) `[VERIFIED]` |
| **Redis 7 + BullMQ (4 Queues)** | `apps/backend/src/queue/queue.service.ts` | คง Workers และ Retry/Backoff | `KEEP` | รองรับงาน async & cleanup `[VERIFIED]` |
| **Authentic DataHub (M1–M4)** | `apps/backend/src/authentic/` | ขยายให้รองรับ Dataset Family `DS01–DS06` | `MODIFY` | ไม่สร้าง Governance ซ้ำซ้อน `[VERIFIED]` |
| **Data Quality Hub (`/quality`)** | `apps/frontend/src/app/quality/`, `authentic-quality-*` | ขยายจาก 9 มิติ -> 12 มิติ + Record-level SME Review | `MODIFY` | รองรับ Technical Accuracy, Rubric & STAR `[VERIFIED]` |
| **Dataset Export & Manifest** | `apps/backend/src/export/`, `authentic-snapshot-freeze` | เพิ่ม Core 7-file Export Package + `dataset_manifest.json` | `MODIFY` | เชื่อมต่อ InterviewX Core อย่างปลอดภัย `[VERIFIED]` |
| **Universal Job Taxonomy** | `apps/backend/src/taxonomy/seed-data.ts` | คงข้อมูลเดิมใน DB แต่จำกัด Active Filter เฉพาะ IT + เพิ่ม `qa_software_tester` | `REDUCE` + `MODIFY` | Single Job Domain (`Frontend`, `Backend`, `QA` Wave 1.5) `[VERIFIED]` |
| **Synthetic Universal Generator** | `services/ai-service/src/services/universal_generator.py`, `interview_banks.py` | ปรับ `interview_banks.py` ให้โฟกัส Software & IT (`DS03`, `DS05`) | `MODIFY` | ลดการสร้างอาชีพอื่นที่ไม่ใช่มุมสัมภาษณ์ IT `[VERIFIED]` |
| **AI Service LLM Integration** | `services/ai-service/src/services/llm_*.py` | ปรับเป็น `BaseLlmProvider` ABC + `httpx` + Retry + Token Tracking | `MODIFY` | แทนที่ `urllib.request` ที่ไม่มี Retry `[VERIFIED]` |
| **DS01–DS06 Schema & Core Bridge** | (ใหม่ใน DataHub & Core Import) | เพิ่ม Logical Schema + Export Package Builder | `ADD` | ตอบโจทย์ InterviewX Core โดยตรง `[PROPOSED]` |
| **Real Resume/CV Bulk Ingestion** | `apps/backend/src/documents/` | คงโค้ดไว้ แต่ลดความสำคัญในระยะ MVP | `DEFER` | MVP โฟกัส `DS01–DS06` สำหรับสัมภาษณ์ ไม่ใช่ CV Parsing `[PROPOSED]` |
| **LoRA / QLoRA Fine-Tuning & Model Registry** | `apps/backend/src/training/`, `training_runner.py` | คงโค้ดไว้ (Dry-run) แต่ชะลอใช้งานจริง | `DEFER` | InterviewX Core R1 ใช้ Hosted LLM APIs `[DOCUMENTED]` |
| **Non-IT Industries (14 อุตสาหกรรม)** | `seed-data.ts`, `data/authentic/` Non-IT | เก็บไว้เป็น Future / Historical Data (ไม่ลบ) | `ARCHIVE` / `DEFER` | ไม่อยู่ใน Active Scope MVP `[PROPOSED]` |
| **Unverified Class E Sources** | `rejected_class_e_manifest.json` | คงการบล็อกถาวร | `REMOVE FROM ACTIVE SCOPE` | ห้ามใช้ข้อมูล Class E เด็ดขาด `[VERIFIED]` |
| **LangChain / LangGraph Adoption** | `services/ai-service/requirements.txt` | เสนอ **Option A (ไม่ติดตั้งใน MVP)** | `APPROVAL` | อนุมัติตามมติ `DEC-04` (`APPROVAL`) |

---

## 2. ตารางวิเคราะห์ผลกระทบ 18 ด้าน (18-Area Impact Matrix)

| # | ด้านที่ได้รับผลกระทบ | ระดับผลกระทบ | รายละเอียดผลกระทบและสิ่งที่ต้องปรับ | ผู้รับผิดชอบหลัก (ตามทีม v1.2) |
|---|---|---|---|---|
| 1 | **Frontend** | ปานกลาง | เพิ่ม/ปรับ UI ใน `/quality` และ `/synthetic` ให้รองรับการตรวจ `DS01–DS06` (Rubric 4 มิติ, STAR, Expected Concepts) และ Filter เฉพาะ Active Domain | สมหมาย (UX/UI & Frontend Lead) |
| 2 | **Backend (NestJS)** | ปานกลาง | ขยาย `AuthenticModule` & `ExportModule` รองรับ `DS01–DS06` Export Bundle, Quality 12 มิติ และ Taxonomy Active Filter | กิติกร, จิรเมธ (ภายใต้ Tech Lead) |
| 3 | **Database (DataHub PG)** | ปานกลาง | เพิ่มฟิลด์/ตารางรองรับ `DS01–DS06` (หรือ Schema Mapping) โดยห้ามแก้ Migration เก่าที่ Freeze แล้ว | กิติกร + Tech Lead (นรงศักดิ์) |
| 4 | **Object Storage (SeaweedFS)** | ต่ำ | ใช้ Buckets เดิม; เพิ่ม Prefix/Folder สำหรับ `DS01–DS06` Exports และกำหนด Bucket Lifecycle/Backup policy | Tech Lead (นรงศักดิ์) |
| 5 | **Data Pipeline** | ปานกลาง | เพิ่ม Normalizer & Validator สำหรับ `DS01–DS06`; รักษา Zero-AI Authentic Pipeline เดิม 100% | Tech Lead (นรงศักดิ์) |
| 6 | **Data Quality Hub** | สูง (เชิงบวก) | ขยายจาก 9 -> 12 มิติ (เพิ่ม Technical Accuracy, Rubric Consistency, Evaluation Quality) | Tech Lead + ณัฐพล (QA) |
| 7 | **Dataset Registry** | ปานกลาง | ลงทะเบียน Logical Dataset Families `DS01–DS06` และเชื่อม Canonical Manifest Hash | กิติกร + จิรเมธ |
| 8 | **AI Service (FastAPI)** | ปานกลาง | Refactor `llm_extractor`/`llm_synthetic_enhancer` เป็น `BaseLlmProvider` + `httpx` + Retry + Token tracking; **ไม่ลง LangChain/LangGraph** | Tech Lead (นรงศักดิ์) |
| 9 | **Core Integration** | สูง | ออกแบบ Versioned Bundle Import เข้า `content.question_bank` / `content.rubric_versions` ของ InterviewX Core (`001_core.sql`) | จิรเมธ + Tech Lead |
| 10 | **API Contracts** | ต่ำ-ปานกลาง | คง API เดิมของ Core; เสนอ Additive fields ใน `content.question_bank` & `internal-evaluation.openapi.yaml` (`APPROVAL`) | Tech Lead + กิติกร + จิรเมธ |
| 11 | **Auth / Authorization** | ต่ำ | คง 6-Role RBAC เดิม; เพิ่มบทบาท/สิทธิ์การตรวจ SME Review ให้ชัดเจนใน `AuthenticRbacPolicyService` | กิติกร |
| 12 | **Testing** | สูง | ต้องเพิ่ม Frontend Unit/Component tests (ปัจจุบัน `0`), Contract tests สำหรับ 7-file Export, และ `DS06` Calibration tests (`NFR02`) | ณัฐพล (QA) + ทุกคน |
| 13 | **Deployment** | ต่ำ | ไม่มี Container ใหม่ (คง 7 containers ใน `docker-compose.yml`); เพิ่ม CI/CD workflow (`.github/`) | Tech Lead (นรงศักดิ์) |
| 14 | **Monitoring** | ปานกลาง | เพิ่มการบันทึก Token Usage, LLM Latency/Retry Metrics และ Quality Gate Pass Rates | Tech Lead (นรงศักดิ์) |
| 15 | **Security** | ต่ำ-ปานกลาง | คง Dual-IAM S3, PII Scrubbing ก่อนส่ง External LLM และ Timing-safe Internal Service Key | Tech Lead + กิติกร |
| 16 | **PDPA** | ต่ำ (คงความเข้มงวด) | Dataset `DS01–DS06` เป็น Technical/Curated Zero-PII; คง Consent & PII Vault เดิมสำหรับ Real Data | กิติกร + ณัฐพล (Audit) |
| 17 | **Documentation** | ปานกลาง | อัปเดต `SYSTEM.md`, `context/03-DATABASE.md`, `04-API-CONTRACT.md` เมื่อทีมอนุมัติ Rebaseline แล้ว | ณัฐพล (Documentation) |
| 18 | **Team Responsibilities** | ต่ำ | สอดคล้อง 100% กับโครงสร้างทีม 5 คนใน `INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2_TeamRevised.md` | ทั้งทีม |

---

## 3. Breaking Change Analysis & Risk Assessment

- **Breaking Change Policy:** ไม่มี Breaking Change ต่อ Core Public API (`public-v1.openapi.yaml`) หรือ DataHub M1–M4 Frozen Manifest Schema เดิม. การเพิ่มฟิลด์ใน Core `content.question_bank` (`C-07`) เป็น **Additive Migration** เท่านั้น.
- **ความเสี่ยงหลัก (Key Risks):**
  1. *ขาดข้อมูล Authentic & SME Calibration (`High`):* หากไม่มี SME ตรวจ `DS03–DS06` จะไม่สามารถพิสูจน์ `NFR02` (`r >= 0.70`) ได้ — *Mitigation:* ใช้ Two-role MVP (Frontend + Backend) ที่ทีมมีความเชี่ยวชาญตรงและกำหนด Approval Gate ก่อน Publish.
  2. *Scope Creep กลับไปทำ Universal Job / QLoRA (`Medium`):* — *Mitigation:* ล็อก Active Domain ใน `DEC-01` และ `DEFER` QLoRA Training (`DEC-02`).
  3. *LLM API Cost / Latency Spike (`Medium`):* — *Mitigation:* ใช้ Thin `BaseLlmProvider` + Token Tracking + Timeout/Retry/Circuit Breaker (D27).
