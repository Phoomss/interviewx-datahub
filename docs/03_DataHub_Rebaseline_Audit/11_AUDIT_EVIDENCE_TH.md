# 11 — หลักฐานการตรวจสอบและข้อจำกัด (Audit Evidence & Verification)

> **วัตถุประสงค์:** บันทึกหลักฐานจริงที่ตรวจสอบได้จาก Repository, คำสั่ง Read-only ที่ใช้, ผลลัพธ์ที่พบ และรายการที่ยังไม่สามารถยืนยันได้ (`[NOT VERIFIED]`) เพื่อความโปร่งใสสูงสุด

---

## 1. File Paths & Source Code References ที่ตรวจสอบจริง

### Repository Root & Infrastructure
- [package.json](file:///D:/workspaces/interviewx-datahub/package.json) — Bun workspaces (`apps/*`, `packages/*`)
- [docker-compose.yml](file:///D:/workspaces/interviewx-datahub/docker-compose.yml) — 7 services (`postgres:16-alpine`, `redis:7-alpine`, `chrislusf/seaweedfs@sha256:c2658820...`, `mlflow:v2.17.0`, `ai-service`, `backend`, `frontend`)
- [infra/seaweedfs/README.md](file:///D:/workspaces/interviewx-datahub/infra/seaweedfs/README.md) & [s3.production.example.json](file:///D:/workspaces/interviewx-datahub/infra/seaweedfs/s3.production.example.json) — Dual-IAM S3 policy template
- [SYSTEM.md](file:///D:/workspaces/interviewx-datahub/SYSTEM.md) & [SYSTEM_AUDIT_REPORT.md](file:///D:/workspaces/interviewx-datahub/SYSTEM_AUDIT_REPORT.md)

### Backend (`apps/backend/`)
- [schema.prisma](file:///D:/workspaces/interviewx-datahub/apps/backend/prisma/schema.prisma) — 49 models, 37 enums (L1–1609)
- `apps/backend/prisma/migrations/*/migration.sql` — 12 migrations (+ 9 `rollback.sql`), 13 trigger functions/triggers, 24 `CHECK` constraints
- [seed-data.ts](file:///D:/workspaces/interviewx-datahub/apps/backend/src/taxonomy/seed-data.ts) — 15 industries, 104 professions, 29 seniority levels, 15 formats, 15 skill categories, 67 interview category keys
- [queue.service.ts](file:///D:/workspaces/interviewx-datahub/apps/backend/src/queue/queue.service.ts) — 4 BullMQ queues (`document-processing`, `synthetic-generation`, `dataset-export`, `consent-storage-cleanup`)
- [minio.service.ts](file:///D:/workspaces/interviewx-datahub/apps/backend/src/storage/minio.service.ts) & [authentic-storage.service.ts](file:///D:/workspaces/interviewx-datahub/apps/backend/src/storage/authentic-storage.service.ts) — 7 buckets total
- [authentic-quality-policy.config.ts](file:///D:/workspaces/interviewx-datahub/apps/backend/src/authentic/authentic-quality-policy.config.ts) — `qual-policy-1.0.0`, 9 dimensions
- [authentic-quality-assessment.service.ts](file:///D:/workspaces/interviewx-datahub/apps/backend/src/authentic/authentic-quality-assessment.service.ts), [authentic-readiness.service.ts](file:///D:/workspaces/interviewx-datahub/apps/backend/src/authentic/authentic-readiness.service.ts), [authentic-snapshot-freeze.service.ts](file:///D:/workspaces/interviewx-datahub/apps/backend/src/authentic/authentic-snapshot-freeze.service.ts), [authentic-export-eligibility.service.ts](file:///D:/workspaces/interviewx-datahub/apps/backend/src/authentic/authentic-export-eligibility.service.ts)

### AI Service (`services/ai-service/`)
- [requirements.txt](file:///D:/workspaces/interviewx-datahub/services/ai-service/requirements.txt) & [pyproject.toml](file:///D:/workspaces/interviewx-datahub/services/ai-service/pyproject.toml) — 12 dependencies; 0 LangChain/LangGraph packages
- Routers (6 files / 25 endpoints): `authentic.py` (3), `parser.py` (4), `quality.py` (12), `synthetic.py` (3), `training.py` (2), `health.py` (1)
- [llm_extractor.py](file:///D:/workspaces/interviewx-datahub/services/ai-service/src/services/llm_extractor.py) & [llm_synthetic_enhancer.py](file:///D:/workspaces/interviewx-datahub/services/ai-service/src/services/llm_synthetic_enhancer.py) — Direct `urllib.request` to Gemini/OpenAI
- [embedding_provider.py](file:///D:/workspaces/interviewx-datahub/services/ai-service/src/services/embedding_provider.py) — `BaseEmbeddingProvider` ABC with PII scrub, retry, rate limit
- [interview_banks.py](file:///D:/workspaces/interviewx-datahub/services/ai-service/src/services/data_banks/interview_banks.py) — 0 occurrences of `frontend`, `backend`, `qa`, `tester`, `software`, `intern`

### Frontend (`apps/frontend/`)
- [package.json](file:///D:/workspaces/interviewx-datahub/apps/frontend/package.json) — Next.js `14.2.15`, React `18.3.1`, TanStack Query/Table, Zod
- [quality/page.tsx](file:///D:/workspaces/interviewx-datahub/apps/frontend/src/app/quality/page.tsx), `AssessmentReviewPanel.tsx`, `VersionFreezeAuditPanel.tsx`

### Authentic Dataset & InterviewX Core Reference Docs
- `data/authentic/manifests/*.json`, [SHA256SUMS.txt](file:///D:/workspaces/interviewx-datahub/data/authentic/checksums/SHA256SUMS.txt), [09_data_quality_report.md](file:///D:/workspaces/interviewx-datahub/data/authentic/reports/09_data_quality_report.md), [12_live_verification_v1_v4_report.md](file:///D:/workspaces/interviewx-datahub/data/authentic/reports/12_live_verification_v1_v4_report.md)
- [INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2_TeamRevised.md](file:///D:/workspaces/interviewx-datahub/docs-interviex/07_Development_Documentation/INTERVIEWX_MASTER_KNOWLEDGE_PACK_v1.2_TeamRevised.md)
- [INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md](file:///D:/workspaces/interviewx-datahub/docs-interviex/02_Research_Analysis/survey/INTERVIEWX_SURVEY_DETAILED_ANALYSIS.md)
- [001_core.sql](file:///D:/workspaces/interviewx-datahub/docs-interviex/05_Database_Data_Governance/database/001_core.sql) & [internal-evaluation.openapi.yaml](file:///D:/workspaces/interviewx-datahub/docs-interviex/08_AI_ML_Engineering/contracts/internal-evaluation.openapi.yaml)
- [D26_ai_data_pipeline.mmd](file:///D:/workspaces/interviewx-datahub/docs-interviex/04_System_Architecture/v1.1_diagrams/diagrams/D26_ai_data_pipeline.mmd) & [D27_ai_fallback_circuit_breaker.mmd](file:///D:/workspaces/interviewx-datahub/docs-interviex/04_System_Architecture/v1.1_diagrams/diagrams/D27_ai_fallback_circuit_breaker.mmd)

---

## 2. Read-Only Commands Executed & Observed Outputs

| คำสั่งที่รัน | ผลลัพธ์ที่สังเกตได้จริง (`[VERIFIED]`) |
|---|---|
| `git status --short` & `git log -n 10 --oneline` | Working tree สะอาดก่อนเริ่มงาน; commit ล่าสุด `ebcb5ed` |
| `docker ps` | Docker daemon ไม่ได้เปิดทำงาน (`npipe:////./pipe/dockerDesktopLinuxEngine` not found) |
| Runtime & Port Check (`bun`, `node`, `python`, `psql`, `Get-NetTCPConnection`) | `bun` NOT FOUND, `psql` NOT FOUND, `node` และ `python 3.12.14` พบในเครื่อง; พอร์ต `5432, 6379, 9000, 8333, 4000, 8000, 3000, 5001` ไม่มี service เปิดฟัง |
| Check `node_modules` / `.venv` | `False` ทั้งหมด; Global Python ไม่มี `pytest`, `pydantic`, `fastapi`, `httpx`, `fitz`, `docx`, `openpyxl`, `pptx`, `minio` |
| Python Read-only Test & Schema Counter | Backend: 28 spec files / 154 `it/test` cases; Frontend: 0 test files; AI Service: 11 test files / 79 `test_` functions; Authentic Pipeline: 1 file / 5 `test_` functions; Prisma: 49 models, 37 enums |
| Python Read-only SHA-256 Check (`SHA256SUMS.txt`) | 21 entries; **0/21 present on disk** (ทั้งหมดอยู่ใน `data/authentic/raw/` ที่ `.gitignore` ไว้ — เหลือเฉพาะ `.gitkeep`) |
| Migration SQL Trigger & Constraint Scan | พบ 13 custom trigger functions/triggers และ 24 `CHECK` constraints |

---

## 3. Verification Limitations & Unverified Items (`[NOT VERIFIED]`)

1. **Test Execution Runtime `[NOT VERIFIED]`:** ไม่สามารถรัน `bun test`, `pytest`, `tsc --noEmit`, หรือ `eslint` ได้ในรอบนี้ เนื่องจากเครื่องไม่มี `bun`, `node_modules`, `.venv`, `pytest` และข้อกำหนดห้ามติดตั้ง Dependencies ใหม่.
2. **Live PostgreSQL Row Counts & Constraints `[NOT VERIFIED]`:** ฐานข้อมูล PostgreSQL 16 ไม่ได้รันอยู่ในเครื่อง (ข้อมูล V1–V4 เป็น `[DOCUMENTED]` จาก `12_live_verification_v1_v4_report.md` วันที่ `2026-12-06`).
3. **Live SeaweedFS / MinIO Buckets & Objects `[NOT VERIFIED]`:** SeaweedFS ไม่ได้รันอยู่บนพอร์ต `9000`/`8333` ในรอบนี้.
4. **Raw Authentic Files SHA-256 Verification `[NOT VERIFIED]`:** ไฟล์ดิบทั้ง 21 ไฟล์ใน `SHA256SUMS.txt` ไม่อยู่บนดิสก์ (`.gitignore`) จึงไม่สามารถคำนวณแฮชเทียบไฟล์จริงได้ในรอบนี้.
5. **External LLM API Latency & `NFR02` Calibration `[NOT VERIFIED]`:** ยังไม่มีชุดข้อมูล `DS06` และยังไม่ได้ทดสอบเรียก Gemini/OpenAI API จริง.
