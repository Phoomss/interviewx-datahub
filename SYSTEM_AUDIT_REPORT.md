# รายงานการตรวจสอบระบบ InterviewX DataHub (System Audit & Change Recommendation Report)

> **วันที่ตรวจสอบ:** 5 ธันวาคม 2026  
> **ขอบเขตการตรวจสอบ:** Monorepo ทั้งระบบ (`apps/backend`, `apps/frontend`, `services/ai-service`, `prisma/schema.prisma`, `docker-compose.yml`, `Dockerfiles`)  
> **สถานะการดำเนินการ:** ✅ **ดำเนินการแก้ไขครบทั้ง 3 ระยะ (Phase 1 P0, Phase 2 P1, Phase 3 P2) และผ่านการตรวจสอบครบทุกเกณฑ์ (9/9 Verification Gates Passed)**

### บันทึกความคืบหน้าการแก้ไข (Remediation Progress)
- ✅ **ระยะที่ 1 (P0 — Completed & Verified):** แก้ไข `CRIT-01` ถึง `CRIT-11` ทั้งหมด — Global `APP_GUARD` (`JwtAuthGuard` + live DB `isActive`/role check + `RolesGuard`), RBAC ครบทุก Controller & Frontend UI, ตัด `Simulator`/Demo fallbacks ทั้งหมด, 2-Phase PDPA Revocation + MinIO 3x retry (`DELETION_PENDING` + `503`), และแยก `PII_VAULT_MASTER_KEY`
- ✅ **ระยะที่ 2 (P1 — Completed & Verified):** แก้ไข `HIGH-01` ถึง `HIGH-12` — FileValidator full-buffer EICAR & OOXML check, AI Parser (`pymupdf`, `openpyxl`, `python-pptx`, `/render-pdf` Thai Unicode, `tha+eng` OCR, `deep_data -> structured_data`), Export Safety Gate (400 on 0 eligible, `EMBEDDING`, candidate-grouped SHA-256 splits without `jobId`, real `storagePath` download, `AuditLog`), และ Training `DRY_RUN` vs `REAL_TRAINING` + 8-Point Production Integrity Gate
- ✅ **ระยะที่ 3 (P2 — Completed & Verified):** แก้ไข `MED-01` ถึง `MED-11` และ `LOW-01` ถึง `LOW-07` — BullMQ Workers + real Redis hit rate, Synthetic `where.AND` + failed status, Taxonomy `deletedAt: null` + DTOs, `llm_synthetic_enhancer.py` schema alignment + Pydantic validation, `mlflow.service.ts` (`null` when offline + `log-batch`), Analytics Shannon-Wiener + real p95 latency (`MetricsRecorderService`), Prisma migration `20261205000000_sync_enterprise_schema`, Production Multi-Stage Dockerfiles + `mlflowdata` volume + healthchecks, Frontend Tailwind v3 + Dead Nav removal + Training/Model Registry Governance UI + ESLint v8

### ผลการตรวจสอบหลังแก้ไขทั้งหมด (Post-Remediation Verification)
| ชุดตรวจสอบ | คำสั่ง | ผลลัพธ์ |
| :--- | :--- | :---: |
| Prisma Schema Validate | `cd apps/backend && bunx prisma validate` | ✅ ผ่าน |
| Backend Typecheck | `cd apps/backend && bun run typecheck` | ✅ ผ่าน (0 errors) |
| Backend ESLint | `cd apps/backend && bun run lint` | ✅ ผ่าน (0 errors) |
| Backend Production Build | `cd apps/backend && bun run build` | ✅ ผ่าน (`nest build`) |
| Backend Unit Tests | `cd apps/backend && bun test src/` | ✅ ผ่าน **95/95** (13 files, 268 assertions) |
| Frontend Typecheck | `cd apps/frontend && bun run typecheck` | ✅ ผ่าน (0 errors) |
| Frontend ESLint | `cd apps/frontend && bun run lint` | ✅ ผ่าน (0 errors) |
| Frontend Production Build | `cd apps/frontend && bun run build` | ✅ ผ่าน (**11/11 routes**) |
| AI Service Tests | `cd services/ai-service && .venv/bin/pytest -v` | ✅ ผ่าน **34/34** (6 files) |

---

## 1. บทสรุปผู้บริหาร (Executive Summary)

จากการตรวจสอบโค้ดต้นฉบับทุกโมดูลเปรียบเทียบกับข้อกำหนดใน [AGENTS.md](AGENTS.md) และ [SYSTEM.md](SYSTEM.md) พบว่าแม้ TypeScript Typecheck และ Unit Tests จะผ่านทั้งหมด แต่ระบบยังมี **ข้อผิดพลาดระดับวิกฤต (Critical Bugs)** และ **ช่องโหว่ด้านความปลอดภัย/PDPA** ที่ส่งผลกระทบโดยตรงต่อการใช้งานจริงและไม่สามารถนำขึ้น Production ได้ในสภาพปัจจุบัน

### สรุปจำนวนประเด็นที่พบตามระดับความรุนแรง

| ระดับความรุนแรง | จำนวน (รายการ) | ผลกระทบหลัก |
| :--- | :---: | :--- |
| 🔴 **Critical (วิกฤต — ต้องแก้ไขทันที)** | **11** | ยกระดับสิทธิ์เป็น ADMIN ได้ฟรี, Endpoint หลักไม่มี Auth, รั่วไหลข้อมูล PII Vault, ข้อมูล PII หายจาก Transaction bug, ระบบเทรนและประเมินโมเดลใช้ตัวเลขจำลอง, หน้าเว็บเรียก PII Vault/Training พัง 401 |
| 🟠 **High (สูง — กระทบการทำงานจริง)** | **12** | Human Approval ไม่เคยอัปเดต Training Eligibility, Export ลิงก์เสียและกรองข้อมูลผิด, Presigned URL MinIO ใช้ไม่ได้, ขาด Dependency `openpyxl`/`python-pptx`/`tesseract`, ไฟล์ PDF ภาษาไทยว่างเปล่า |
| 🟡 **Medium (ปานกลาง — ความถูกต้อง/ประสิทธิภาพ)** | **11** | Pagination ผิดพลาด, ตัวกรอง Industry+Profession ทับกัน, Soft Delete ยังแสดงผล, BullMQ ไม่ถูกใช้งานจริง, LLM Extractor ทิ้งผลลัพธ์, Schema Mismatch ใน Enhancer |
| 🔵 **Low / Tech Debt (ปรับปรุงโครงสร้าง)** | **7** | Lint ใช้งานไม่ได้ทั้ง Backend/Frontend, Prisma Migrations ไม่ตรง Schema, MLflow SQLite ไม่มี Volume, Dead Code และ Unused Dependencies ใน Frontend |

### ผลการตรวจสอบอัตโนมัติ (Automated Checks)

| ชุดตรวจสอบ | คำสั่ง | ผลลัพธ์ | หมายเหตุ |
| :--- | :--- | :---: | :--- |
| Backend Typecheck | `cd apps/backend && bun run typecheck` | ✅ ผ่าน (0 errors) | — |
| Backend Unit Tests | `cd apps/backend && bun test src/` | ✅ ผ่าน 64/64 (10 files) | Mock Prisma ทั้งหมด จึงไม่เจอ Transaction/Guard bugs ([SYSTEM.md](SYSTEM.md#L362) ระบุ 71 tests ไม่ตรงกับปัจจุบัน) |
| Frontend Typecheck | `cd apps/frontend && bun run typecheck` | ✅ ผ่าน (0 errors) | — |
| AI Service Tests | `cd services/ai-service && pytest -v` | ✅ ผ่าน 30/30 (1 warning) | เตือน Pydantic V2 deprecated `class Config` ใน [config.py](services/ai-service/src/config.py#L3) |
| Backend Lint | `cd apps/backend && bun run lint` | ❌ ล้มเหลว (exit 127) | `eslint: command not found` — ไม่ได้ติดตั้ง ESLint |
| Frontend Lint | `cd apps/frontend && bun run lint` | ❌ ค้างที่ Interactive Setup | ไม่มีการตั้งค่า `.eslintrc` และไม่มี `eslint` ใน `devDependencies` |

---

## 2. ข้อผิดพลาดระดับวิกฤต (🔴 Critical Issues)

### CRIT-01: ช่องโหว่ยกระดับสิทธิ์เป็น ADMIN ผ่าน Public Registration
- **ตำแหน่ง:** [auth.controller.ts](apps/backend/src/auth/auth.controller.ts#L29-L35), [auth.service.ts](apps/backend/src/auth/auth.service.ts#L225-L243), [register.dto.ts](apps/backend/src/auth/dto/register.dto.ts#L21-L24)
- **รายละเอียด:** Endpoint `POST /api/v1/auth/register` ถูกติด `@Public()` และยอมรับฟิลด์ `role` จาก Request Body โดยตรง (`role: dto.role || UserRole.ANNOTATOR`) ทำให้ผู้ไม่หวังดีสามารถสมัครสมาชิกโดยส่ง `"role": "ADMIN"` เพื่อรับ JWT ของ `ADMIN` และเข้าถึง PII Vault รวมถึงสั่ง Promote โมเดลขึ้น Production ได้ทันที
- **ข้อเสนอแนะ:** ห้ามรับ `role` จาก Public Registration (บังคับเป็น `VIEWER` หรือ `ANNOTATOR`) หรือจำกัดการสร้างผู้ใช้ให้เฉพาะ `ADMIN` เท่านั้น

### CRIT-02: ระบบ Authentication & RBAC ไม่ถูกบังคับใช้กับเกือบทุก Controller
- **ตำแหน่ง:** [app.module.ts](apps/backend/src/app.module.ts#L17-L38), [documents.controller.ts](apps/backend/src/documents/documents.controller.ts#L27-L214), [consent.controller.ts](apps/backend/src/consent/consent.controller.ts#L25-L96), [export.controller.ts](apps/backend/src/export/export.controller.ts#L8-L67), [synthetic.controller.ts](apps/backend/src/synthetic/synthetic.controller.ts#L10-L101), [taxonomy.controller.ts](apps/backend/src/taxonomy/taxonomy.controller.ts#L16-L174), [analytics.controller.ts](apps/backend/src/analytics/analytics.controller.ts#L6-L31)
- **รายละเอียด:** `JwtAuthGuard` และ `RolesGuard` ไม่ได้ถูก Register เป็น Global `APP_GUARD` และมีเพียง 5 endpoints (1 endpoint ใน `ConsentController` และ 4 endpoints ใน `TrainingController`) ที่ใส่ `@UseGuards` ส่งผลให้ endpoint อันตรายทั้งหมดเปิดสาธารณะโดยไม่ต้องยืนยันตัวตน เช่น:
  - `DELETE /api/v1/documents/synthetic/clear?includeReal=true` (ลบเอกสารจริงทั้งหมดในฐานข้อมูลได้ทันที)
  - `POST /api/v1/consent/:id/revoke` (เพิกถอนความยินยอมและลบข้อมูลได้โดยไม่ล็อกอิน)
  - `POST /api/v1/documents/:id/eligibility` (บังคับเปลี่ยนสถานะเป็น `APPROVED_FOR_TRAINING` ได้อิสระ)
  - `GET /api/v1/documents/:id/raw` (ดาวน์โหลดไฟล์ CV ต้นฉบับที่มี PII ของผู้สมัครได้โดยไม่ต้อง Auth)
  - `GET /api/v1/analytics/audit-logs` และ `GET /api/v1/consent/pii-vault/access-logs` (ดูประวัติ Audit Trail ได้โดยไม่ต้อง Auth)
- **ข้อเสนอแนะ:** ลงทะเบียน `JwtAuthGuard` และ `RolesGuard` เป็น Global `APP_GUARD` ใน `AppModule` และติด `@Public()` เฉพาะ `health` และ `auth/login` พร้อมกำหนด `@Roles(...)` ให้ชัดเจนทุก Endpoint

### CRIT-03: ข้อมูล `PiiVault` รั่วไหลผ่าน `GET /api/v1/documents/:id` และ `sensitiveData` ไม่ถูกเข้ารหัส
- **ตำแหน่ง:** [documents.service.ts](apps/backend/src/documents/documents.service.ts#L179-L196), [pii-vault.service.ts](apps/backend/src/consent/pii-vault.service.ts#L101-L118)
- **รายละเอียด:**
  1. `DocumentsService.findOne()` ทำ `include: { piiVault: true }` แล้วส่ง object `piiVault` ทั้งก้อนกลับไปใน Response ของ `GET /api/v1/documents/:id` โดยไม่ผ่าน RBAC และไม่บันทึก `PiiAccessLog`
  2. `PiiVaultService.storePii()` บันทึก `sensitiveData` ลงคอลัมน์ JSON แบบ **Plaintext ไม่เข้ารหัส** ในตาราง `pii_vault` ซ้ำซ้อนกับ `encryptedPayload`
- **ข้อเสนอแนะ:** ลบ `piiVault: true` ออกจาก `DocumentsService.findOne()` (ส่งเฉพาะ `hasPiiVault: boolean` หรือ `subjectId`) และเก็บ `sensitiveData` ภายใน `encryptedPayload` เท่านั้น

### CRIT-04: บั๊ก Prisma `$transaction` ทำให้การบันทึก PII ลง `PiiVault` ล้มเหลวและข้อมูลหายเงียบ ๆ
- **ตำแหน่ง:** [consent.service.ts](apps/backend/src/consent/consent.service.ts#L341-L372), [documents.service.ts](apps/backend/src/documents/documents.service.ts#L753-L861), [pii-vault.service.ts](apps/backend/src/consent/pii-vault.service.ts#L100-L132)
- **รายละเอียด:** ทั้ง `ConsentService.onboardRealDocument()` และ `DocumentsService.uploadDocument()` เปิด `this.prisma.$transaction(async (tx) => { ... })` สร้างแถว `Document` ด้วย `tx` แต่กลับเรียก `this.piiVaultService.storePii(...)` และ `this.qualityService.persistQualityValidation(...)` ซึ่งใช้ `this.prisma` (**นอก Transaction**) เนื่องจาก `Document` ยังไม่ถูก Commit ทำให้ PostgreSQL โยน Foreign Key Violation (`pii_vault_document_id_fkey`) แต่ `storePii()` และ `persistQualityValidation()` ดัก `catch` แล้วคืนค่าจำลอง `success` ทำให้ **PII และผล Quality Validation ไม่เคยถูกบันทึกลงฐานข้อมูลจริง**
- **ข้อเสนอแนะ:** ส่ง `tx` (Prisma TransactionClient) เข้าไปใน `storePii`, `purgePii`, และ `persistQualityValidation` หรือเรียกหลัง Transaction commit พร้อมยกเลิกการกลืน Error ด้วย Simulator fallback

### CRIT-05: ละเมิดกฎ PDPA และ AGENTS.md ด้วยการกลืน Database Error แล้วรายงานผลสำเร็จปลอม (Simulator Fallback)
- **ตำแหน่ง:** [consent.service.ts](apps/backend/src/consent/consent.service.ts#L218-L231), [consent.service.ts](apps/backend/src/consent/consent.service.ts#L408-L421), [consent.service.ts](apps/backend/src/consent/consent.service.ts#L544-L557), [pii-vault.service.ts](apps/backend/src/consent/pii-vault.service.ts#L249-L252), [export.service.ts](apps/backend/src/export/export.service.ts#L327-L362), [minio.service.ts](apps/backend/src/storage/minio.service.ts#L64-L67)
- **รายละเอียด:** ขัดต่อ `AGENTS.md` (Development Rule #9: *"Never use fake data to simulate successful production operations"*) อย่างชัดเจน โดยเฉพาะใน `ConsentService.revokeConsent()`: หากฐานข้อมูลมีข้อผิดพลาด ระบบจะตอบ `{ success: true, piiPurged: true }` ทั้งที่ยังไม่ได้เพิกถอน Consent หรือทำลาย PII จริง และยังไม่มีการลบไฟล์ต้นฉบับออกจาก MinIO (แม้ [SYSTEM.md](SYSTEM.md#L156) ระบุว่าจะลบไฟล์จาก MinIO แต่ `MinioService` ไม่มีเมธอดลบไฟล์เลย)
- **ข้อเสนอแนะ:** ลบ Simulator Fallback ออกจากทุก Production Service ให้โยน HTTP 500/503 เมื่อ DB/MinIO ล้มเหลว และเพิ่มเมธอด `deleteRawDocument()` ใน `MinioService` เพื่อลบไฟล์จริงเมื่อเพิกถอน Consent

### CRIT-06: หน้า Frontend ไม่สามารถเข้าถึง PII Vault และสั่ง Fine-Tuning ได้จริง (พังด้วย 401 Unauthorized ทุกครั้ง)
- **ตำแหน่ง:** [consent/page.tsx](apps/frontend/src/app/consent/page.tsx#L184-L201), [datasets/page.tsx](apps/frontend/src/app/datasets/page.tsx#L112-L138), [RoleContext.tsx](apps/frontend/src/context/RoleContext.tsx#L60-L81)
- **รายละเอียด:**
  1. Frontend ไม่มีหน้า Login, ไม่มี Auth Token Management และไม่เคยส่ง Header `Authorization: Bearer <token>`
  2. หน้า `/consent` ส่งเพียง Header `x-user-role` ไปยัง `GET /api/v1/consent/pii-vault/:documentId` แต่ Backend บังคับ `JwtAuthGuard` จึงตอบ `401 Unauthorized` ตลอดเวลาแม้เลือก Role เป็น Admin
  3. หน้า `/datasets` ปุ่ม `QLoRA Train` เรียก `POST /api/v1/training/jobs` และ `/trigger` โดยไม่มี Bearer Token จึงพัง `401 Unauthorized` ตลอดเวลาเช่นกัน
- **ข้อเสนอแนะ:** พัฒนาระบบ Authentication เต็มรูปแบบบน Frontend (Login page, HttpOnly Cookie หรือ AuthContext + API Client wrapper ที่แนบ Bearer Token) และยกเลิก Client-side Role Switcher สำหรับ Production

### CRIT-07: ระบบ AI Fine-Tuning และ Automated Benchmark ใน AI Service เป็นการ "ปลอมแปลงตัวเลข" ทั้งหมด
- **ตำแหน่ง:** [training_runner.py](services/ai-service/src/services/training_runner.py#L49-L146)
- **รายละเอียด:** ขัดต่อ `AGENTS.md` (AI Data Rule #7: *"Never fabricate training or evaluation metrics"*) โดยตรง:
  - `execute_finetuning()` ไม่ได้ดาวน์โหลด Dataset และไม่ได้เทรนโมเดลจริง แต่ใช้สูตร `math.exp(-2.2 * progress) + random.uniform(-0.02, 0.02)` สร้างค่า `train_loss`/`eval_loss` และสร้าง `checkpoint_uri` ปลอมที่ไม่มีไฟล์จริงใน MinIO
  - `evaluate_checkpoint()` คืนค่าคะแนน Hardcoded (`0.89, 0.91, 0.88, 0.95` → `0.906`) และ `zero_pii_verified = True` เสมอโดยไม่มีการรัน Evaluation หรือสแกน PII จริง
- **ข้อเสนอแนะ:** ระบุสถานะให้ชัดเจนหากอยู่ในโหมด Dry-run/Stub หรือเชื่อมต่อไปยัง Training Backend จริง (เช่น HuggingFace PEFT/TRL + GPU Worker + Evaluation Suite จริง) และห้ามให้ Stub ผ่าน Integrity Gate ขึ้น Production

### CRIT-08: ช่องโหว่ข้าม Production Integrity Gate ใน `TrainingService`
- **ตำแหน่ง:** [training.service.ts](apps/backend/src/training/training.service.ts#L113-L115), [training.service.ts](apps/backend/src/training/training.service.ts#L148-L149), [training.service.ts](apps/backend/src/training/training.service.ts#L214-L215), [training.dto.ts](apps/backend/src/training/dto/training.dto.ts#L62-L64)
- **รายละเอียด:**
  1. เมื่อ `evaluate-model` ล้มเหลว (`evalResp === null`) โค้ดกลับกำหนดค่าเริ่มต้นที่ **ผ่านเกณฑ์อัตโนมัติ** (`benchmarkScore: evalResp?.rubric_score || 0.88`, `piiScanPassed: evalResp?.zero_pii_verified !== false` → `true`)
  2. ใน `registerModelVersion()`: หากส่ง `benchmarkScore: 0` ค่า `0 || 0.85` จะกลายเป็น `0.85` (ผ่านเกณฑ์!) และ `RegisterModelVersionDto.piiScanPassed` ขาด `@IsBoolean()` ทำให้ส่งสตริง `"false"` ผ่านได้และถูกตีความเป็น `true` (`"false" !== false`)
- **ข้อเสนอแนะ:** ใช้ Fail-Closed Default (`benchmarkScore: null` หรือ `0`, `piiScanPassed: false`), ใช้ Nullish Coalescing (`??`) แทน `||`, และเพิ่ม `@IsBoolean()` ใน DTO

### CRIT-09: `AuthorizationDecisionService` ทำงานแบบ Fail-Open เมื่อ `permittedPurposes` ว่าง และไม่ตรวจสถานะ `SUSPENDED`
- **ตำแหน่ง:** [authorization-decision.service.ts](apps/backend/src/consent/authorization-decision.service.ts#L103-L197)
- **รายละเอียด:**
  1. บรรทัด 136-138, 159-160, 182-183: ใช้เงื่อนไข `permittedPurposes.length === 0 || ...` หาก Consent Record มีอาร์เรย์ว่าง (`[]`) หรือ `null` ระบบจะ **อนุญาตทุกวัตถุประสงค์ (รวมถึง `AI_MODEL_TRAINING`)**
  2. ไม่ตรวจสอบสถานะ `SUSPENDED` และ `EXPIRED` ของ `ConsentStatus` enum รวมถึงไม่ตรวจสอบ `grantedAt <= now`
  3. มี Hardcoded Fallback ของ `consent-demo-9841` (บรรทัด 65-84) ที่อนุมัติอัตโนมัติแม้ไม่พบในฐานข้อมูล
- **ข้อเสนอแนะ:** เปลี่ยนเป็น Fail-Closed (ต้องมีรายการที่อนุญาตชัดเจนเท่านั้น), ตรวจสอบ `status === 'ACTIVE'` เท่านั้น, ตรวจ `grantedAt <= now`, และลบ demo fallback

### CRIT-10: ความลับ (Secrets) ถูก Hardcode และใช้ `JWT_SECRET` ซ้ำเป็น Master Key ของ PII Vault
- **ตำแหน่ง:** [auth.service.ts](apps/backend/src/auth/auth.service.ts#L34-L60), [jwt-auth.guard.ts](apps/backend/src/auth/jwt-auth.guard.ts#L48-L52), [pii-vault.service.ts](apps/backend/src/consent/pii-vault.service.ts#L35-L38), [main.ts](apps/backend/src/main.ts#L19-L22), [ai-service/src/main.py](services/ai-service/src/main.py#L12-L18)
- **รายละเอียด:**
  1. `PiiVaultService` ใช้ `JWT_SECRET` มาสร้าง Key เข้ารหัส AES-256-GCM ของ PII Vault — หาก Rotate `JWT_SECRET` ข้อมูล PII ที่เข้ารหัสไว้ทั้งหมดจะถอดรหัสไม่ได้ถาวร
  2. มี Fallback Secret และรหัสผ่าน Default Admin (`AdminPassword2026!`) ฝังในโค้ด และเปรียบเทียบ `INTERNAL_SERVICE_KEY` ด้วย `===` / `!=` (ไม่ใช้ `timingSafeEqual` / `hmac.compare_digest`)
  3. `TrainingService` ใช้ Default Key ผิดเป็น `'interviewx_internal_secret_key_2026'` ([training.service.ts](apps/backend/src/training/training.service.ts#L17)) ไม่ตรงกับบริการอื่น (`interviewx_internal_service_secret_key_2026`)
  4. ตั้งค่า CORS แบบ `origin: true` + `credentials: true` (NestJS) และ `allow_origins=["*"]` + `allow_credentials=True` (FastAPI) ซึ่งไม่ปลอดภัย
  5. [export.service.ts](apps/backend/src/export/export.service.ts#L530) และ [synthetic.service.ts](apps/backend/src/synthetic/synthetic.service.ts#L40) สร้าง Admin User ด้วย `passwordHash: 'seeded_admin_hash'` (ไม่ใช่ PBKDF2 hash)
- **ข้อเสนอแนะ:** แยก `PII_VAULT_MASTER_KEY` ออกมาเฉพาะ, บังคับ Fail-Fast เมื่อขาด Env Secrets ใน Production, ใช้ Constant-Time Comparison, และกำหนด `CORS_ALLOWED_ORIGINS` เป็น Allowlist

### CRIT-11: บั๊ก PDPA ใน Pre-Export Safety Gate — ส่งออกข้อมูลที่ถูก Reject และ Consent ที่หมดอายุ/ไม่ได้รับอนุญาต
- **ตำแหน่ง:** [export.service.ts](apps/backend/src/export/export.service.ts#L239-L324)
- **รายละเอียด:**
  1. เมื่อดึงข้อมูลจาก `DatasetRecord` ไม่ได้กรอง `qualityStatus: 'VERIFIED'` ทำให้รายการที่สถานะ `REJECTED`, `PENDING_REVIEW`, `NEEDS_REVISION` ถูกส่งออกเข้าชุดเทรนทั้งหมด และไม่ได้กรอง `isSynthetic` ตาม `dto.isSyntheticOnly`
  2. เมื่อดึงเอกสารจริงจาก `Document` ไม่ได้ตรวจสอบ `consent.expiresAt > now` และไม่ได้ตรวจสอบว่า `consent.permittedPurposes` มี `AI_MODEL_TRAINING` จริงหรือไม่
  3. หากมี `DatasetRecord` อย่างน้อย 1 แถว ระบบจะไม่ดึงข้อมูลจาก `Document` ที่ผ่านการอนุมัติมา Export เลย
- **ข้อเสนอแนะ:** บังคับกรอง `qualityStatus: 'VERIFIED'`, ตรวจวันหมดอายุและ `permittedPurposes` ของ Consent ผ่าน `TrainingEligibilityService`, และแยกแหล่งข้อมูล (`source: 'records' | 'documents' | 'both'`) ให้ชัดเจน

---

## 3. ข้อผิดพลาดระดับสูง (🟠 High Priority Bugs)

### HIGH-01: การอนุมัติเอกสารโดยมนุษย์ (`submitReview`) ไม่เคยอัปเดต `trainingEligibilityStatus` ในฐานข้อมูล
- **ตำแหน่ง:** [documents.service.ts](apps/backend/src/documents/documents.service.ts#L453-L454), [training-eligibility.service.ts](apps/backend/src/documents/training-eligibility.service.ts#L42-L188)
- **รายละเอียด:** `submitReview()` เรียก `await this.eligibilityService?.evaluateEligibility(id)` แต่เมธอด `evaluateEligibility()` ทำเพียงคำนวณและ return ค่าออกมา **ไม่ได้อัปเดตคอลัมน์ `trainingEligibilityStatus` ลงฐานข้อมูล** ส่งผลให้เอกสารจริงที่มนุษย์กด `APPROVED` แล้ว ค้างอยู่ที่ `EXTRACTION_COMPLETED` ตลอดไปและไม่สามารถ Export ได้
- **ข้อเสนอแนะ:** ให้ `submitReview()` นำผลลัพธ์จาก `evaluateEligibility()` ไปอัปเดตลง `Document.trainingEligibilityStatus` และ `trainingEligibilityReason` (และแก้ไขเงื่อนไขบรรทัด 139 ของ `TrainingEligibilityService` ที่ใช้ `||` ซึ่งทำให้เอกสารที่ถูก Reject ภายหลังยังผ่านการตรวจสอบได้)

### HIGH-02: Presigned Download URL ของ Export ชี้ไปผิด Path เสมอ และ URL Rewrite ทำลาย S3v4 Signature
- **ตำแหน่ง:** [export.service.ts](apps/backend/src/export/export.service.ts#L619-L629), [minio.service.ts](apps/backend/src/storage/minio.service.ts#L97-L126)
- **รายละเอียด:**
  1. `ExportService.getDownloadUrl(id)` Hardcode key เป็น `${id}/dataset.jsonl` แต่ตอนอัปโหลดจริง ([export.service.ts](apps/backend/src/export/export.service.ts#L420)) ใช้ชื่อ `${exportId}/${dto.exportName}.${fileExtension}` ทำให้ Presigned URL 404 ทุกไฟล์
  2. `MinioService` สร้าง Presigned URL ด้วย Host ภายใน (`minio:8333`) แล้วใช้ `.replace(/http:\/\/minio:8333/g, publicEndpoint)` เปลี่ยนเป็น `http://localhost:9000` ภายหลัง ซึ่ง **ทำลายลายเซ็น AWS S3v4 (`Host` เป็นส่วนหนึ่งของ Signed Headers)** ทำให้ S3/SeaweedFS ตอบ `403 SignatureDoesNotMatch`
- **ข้อเสนอแนะ:** ดึง `storagePath` จริงจาก Export record และสร้าง MinIO Client แยกสำหรับ Public Endpoint หรือใช้ Backend Streaming Proxy

### HIGH-03: ขาดไลบรารี `openpyxl`, `python-pptx` และ Binary `tesseract-ocr` ใน AI Service
- **ตำแหน่ง:** [requirements.txt](services/ai-service/requirements.txt#L1-L13), [pyproject.toml](services/ai-service/pyproject.toml#L7-L19), [services/ai-service/Dockerfile](services/ai-service/Dockerfile#L8-L15), [parser.py](services/ai-service/src/routers/parser.py#L81), [parser.py](services/ai-service/src/routers/parser.py#L154-L245)
- **รายละเอียด:**
  - `parser.py` เรียก `import openpyxl` (สำหรับ XLSX) และ `from pptx import Presentation` (สำหรับ PPTX) แต่ไม่ได้ระบุไว้ใน `requirements.txt` และ `pyproject.toml` เมื่ออัปโหลดไฟล์ดังกล่าวจะตกเข้า `except` แล้วคืนข้อความปลอม `"Extracted data from spreadsheet workbook."`
  - `Dockerfile` ไม่ได้ติดตั้ง `tesseract-ocr`, `tesseract-ocr-eng`, `tesseract-ocr-tha` ทำให้การทำ OCR บน PDF สแกนและภาพ PNG/JPG ล้มเหลวเสมอใน Docker
- **ข้อเสนอแนะ:** เพิ่ม `openpyxl`, `python-pptx` ใน dependencies, ติดตั้ง `tesseract-ocr` + language packs ใน Dockerfile, และยกเลิกการคืนข้อความปลอมเมื่อพาร์สไม่สำเร็จ

### HIGH-04: การสร้าง PDF สังเคราะห์ลบตัวอักษรภาษาไทยทั้งหมดออกจนกลายเป็นหน้าว่าง
- **ตำแหน่ง:** [documents.service.ts](apps/backend/src/documents/documents.service.ts#L229-L256)
- **รายละเอียด:** `generateSyntheticPdfBuffer()` ใช้ `.replace(/[^\x20-\x7E]/g, ' ')` และฟอนต์ `Helvetica` (ASCII เท่านั้น) ทำให้ข้อความภาษาไทย (`\u0E00-\u0E7F`) ถูกลบทิ้งทั้งหมด เอกสารเรซูเมภาษาไทยที่แสดงผลใน PDF Viewer จะกลายเป็นช่องว่าง
- **ข้อเสนอแนะ:** ใช้ PDF library ที่รองรับ Unicode/Thai font embedding (เช่น `pdfkit` / `pdf-lib` + font Sarabun/NotoSansThai) หรือให้ AI Service สร้าง PDF ผ่าน PyMuPDF ด้วยฟอนต์ไทย

### HIGH-05: ผลลัพธ์จากการสกัดด้วย LLM (`deep_structured_data`) ถูกโยนทิ้งไม่เคยถูกบันทึก
- **ตำแหน่ง:** [documents.service.ts](apps/backend/src/documents/documents.service.ts#L644-L675), [parser.py](services/ai-service/src/routers/parser.py#L301-L317), [llm_extractor.py](services/ai-service/src/services/llm_extractor.py#L178-L273)
- **รายละเอียด:** แม้ผู้ใช้จะตั้งค่า `GEMINI_API_KEY` หรือ `OPENAI_API_KEY` แล้ว แต่ `parser.py` ยังเรียก heuristic `parse_resume()` สำหรับฟิลด์ `structured_data` ส่วน `DocumentsService` รับ `deep_structured_data` มาเก็บในตัวแปร local แล้ว **ไม่เคยบันทึกหรือนำไปใช้** อีกทั้ง `_map_llm_json_to_deep_data()` ไม่สร้าง `provenances` และ Hardcode `detected_language="en"`
- **ข้อเสนอแนะ:** Map ผลลัพธ์จาก LLM เป็น `structured_data` (หรือเก็บ `deep_structured_data` ใน `ParsedProfile`) พร้อมสร้าง Provenance และตรวจภาษาจริง

### HIGH-06: Group-Based Train/Val/Test Split จับกลุ่มด้วย `jobId` ก่อน ทำให้ Val/Test เป็น 0
- **ตำแหน่ง:** [export.service.ts](apps/backend/src/export/export.service.ts#L168-L174)
- **รายละเอียด:** `assignGroupedSplits()` ใช้ `rec.jobId` เป็นลำดับแรกของ `groupKey` ส่งผลให้ข้อมูลผู้สมัครสังเคราะห์ทั้งหมดที่สร้างใน Job เดียวกัน (เช่น 100 คน) ถูกยุบเหลือแค่ 1 กลุ่มและลงไปที่ `train` ทั้งหมด ทำให้ `validation` และ `test` ว่างเปล่า (`0` รายการ)
- **ข้อเสนอแนะ:** ใช้ `subjectId` / `candidate_id` / `sourceDocumentId` เป็น `groupKey` แทน `jobId`

### HIGH-07: ช่องโหว่การตรวจสอบไฟล์และ Malware Scan ที่เป็น Dead Code ใน `FileValidatorUtil`
- **ตำแหน่ง:** [file-validator.util.ts](apps/backend/src/documents/file-validator.util.ts#L45-L105)
- **รายละเอียด:**
  1. ไฟล์ ZIP ใด ๆ (`PK\x03\x04` เช่น `.zip`, `.jar`) ผ่านการตรวจและถูกตีความเป็น `DOCX` โดยไม่ตรวจโครงสร้าง OOXML ภายใน
  2. เงื่อนไขตรวจ PE Executable (`MZ`) และ EICAR (บรรทัด 87, 93) เป็น **Dead Code** เพราะไฟล์ที่ขึ้นต้นด้วย `MZ` หรือ `X5O!` ถูกปฏิเสธไปแล้วที่บรรทัด 78 (`!isValidType`) และการสแกน EICAR ตรวจเพียง 100 ไบต์แรก
  3. `fileExtension` ใช้นามสกุลจากชื่อไฟล์ผู้ใช้แทนประเภทจริงจาก Magic Bytes
- **ข้อเสนอแนะ:** ตรวจ EICAR/Malware ก่อนหรือเชื่อมต่อ ClamAV, ตรวจสอบ Entry ภายใน OOXML (`[Content_Types].xml`), และกำหนด `fileExtension` จาก Magic Bytes

### HIGH-08: `stripAndSanitizePII` ใน Export ตัดฟิลด์ `name` ทั้งหมดทิ้ง แต่หลุดฟิลด์ PII อื่นและเลขบัตรประชาชนไทย
- **ตำแหน่ง:** [export.service.ts](apps/backend/src/export/export.service.ts#L23-L60)
- **รายละเอียด:**
  - ลบคีย์ `'name'` ในทุก Nested Object ซึ่งอาจทำลายชื่อบริษัท/ทักษะ/สถาบันในโครงสร้างย่อย
  - ลืมลบ `address`, `date_of_birth`, `passport_number`, `preferred_name` ใน Nested Objects
  - Regex ไม่จับเลขบัตรประชาชนไทย 13 หลัก (`\d-\d{4}-\d{5}-\d{2}-\d`) และเบอร์โทรศัพท์รูปแบบสากล
- **ข้อเสนอแนะ:** ปรับรายการ PII Keys ให้แม่นยำตาม Schema และเพิ่ม Regex ตรวจจับ Thai National ID / Passport / International Phone

### HIGH-09: ช่องโหว่ HTTP Header Injection, Path Traversal และ PII รั่วใน `subjectId`
- **ตำแหน่ง:** [documents.controller.ts](apps/backend/src/documents/documents.controller.ts#L124), [export.controller.ts](apps/backend/src/export/export.controller.ts#L61), [documents.service.ts](apps/backend/src/documents/documents.service.ts#L590), [documents.service.ts](apps/backend/src/documents/documents.service.ts#L696), [consent.service.ts](apps/backend/src/consent/consent.service.ts#L337)
- **รายละเอียด:**
  1. `Content-Disposition` นำ `doc.fileName` และ `exportName` มาต่อสตริงตรง ๆ โดยไม่ Sanitize (`"` / `\r\n`)
  2. `storageKey` ใช้ `originalFileName` โดยไม่ตัดอักขระ path (`../`)
  3. การสร้าง `subjectId` จาก `nationalId.slice(-4)` (`SUBJ-XXXX`) เปิดเผยเลขท้ายบัตรประชาชน 4 หลักใน Pseudonymous ID และเสี่ยงต่อการซ้ำกัน (Collision)
- **ข้อเสนอแนะ:** Sanitize ชื่อไฟล์ด้วย RFC 5987 / `path.basename()` และสร้าง `subjectId` ด้วย Random CSPRNG / HMAC เสมอ

### HIGH-10: `LlmSyntheticEnhancer` ใช้ชื่อฟิลด์ไม่ตรง Schema และไม่ Validate ด้วย Pydantic
- **ตำแหน่ง:** [llm_synthetic_enhancer.py](services/ai-service/src/services/llm_synthetic_enhancer.py#L101-L145), [synthetic_universal.py](services/ai-service/src/schemas/synthetic_universal.py#L62-L126)
- **รายละเอียด:**
  - `LlmSyntheticEnhancer` อ่าน `item.get('question_text')` (ซึ่งไม่มีอยู่จริง เพราะ Schema ใช้ `question`) และเขียนทับด้วยคีย์ `question_text`, `candidate_answer`, `scenario_description`, `dilemma` ซึ่ง **ไม่ตรงกับ Schema** (`question`, `answer_text`, `problem_statement`, `ethical_or_professional_dilemma`)
  - ประเภท `feedback` อยู่ใน Allowlist แต่ไม่มี Prompt ใน `_build_prompt()` ทำให้เสีย API call เปล่า ๆ แล้วคืน `{}`
  - ไม่ Re-validate ผลลัพธ์จาก LLM ด้วย Pydantic (ขัดต่อ `AGENTS.md` AI Data Rule #1)
  - ส่ง `GEMINI_API_KEY` ใน URL Query String (`?key=...`) เสี่ยงรั่วลง Log เมื่อเกิด HTTP Error (เป็นเหมือนกันใน [llm_extractor.py](services/ai-service/src/services/llm_extractor.py#L119))
- **ข้อเสนอแนะ:** แก้ชื่อคีย์ให้ตรง Pydantic Schema ทุกประเภท, Validate หลัง Patch, เพิ่ม Prompt ของ `feedback`, และส่ง Gemini key ผ่าน Header `x-goog-api-key`

### HIGH-11: Frontend Hardcode `http://localhost:4000` และมี UI ของ Training ที่ดึงข้อมูลมาแต่ไม่แสดงผล
- **ตำแหน่ง:** [DocumentViewer.tsx](apps/frontend/src/components/annotation/DocumentViewer.tsx#L49-L51), [IconNavigation.tsx](apps/frontend/src/components/navigation/IconNavigation.tsx#L133), [navigation.ts](apps/frontend/src/config/navigation.ts#L298), [datasets/page.tsx](apps/frontend/src/app/datasets/page.tsx#L49-L94)
- **รายละเอียด:**
  - `DocumentViewer` และ `IconNavigation` Hardcode `http://localhost:4000` ทำให้การดู PDF/ดาวน์โหลดพังทันทีเมื่อ Deploy บน Domain หรือ IP อื่น
  - หน้า `/datasets` ดึง `trainingJobs` และ `activeModels` จาก API มาใส่ State แต่ **ไม่เคย Render บนหน้าจอเลย** และไม่มี UI สำหรับ Model Registry / Promotion Gate
- **ข้อเสนอแนะ:** ใช้ `NEXT_PUBLIC_API_URL` แบบรวมศูนย์ผ่าน Config/Client helper และสร้างส่วนแสดงผล Training Jobs & Model Registry (พร้อมปุ่ม Promote สำหรับ ADMIN)

### HIGH-12: `apps/backend/Dockerfile` รัน `prisma db push --accept-data-loss` และ `start:dev` ทุกครั้งที่ Start Container
- **ตำแหน่ง:** [apps/backend/Dockerfile](apps/backend/Dockerfile#L19-L24), [apps/backend/package.json](apps/backend/package.json#L17)
- **รายละเอียด:** คำสั่ง `prisma db push --accept-data-loss` สามารถลบตาราง/คอลัมน์พร้อมข้อมูลจริงทิ้งโดยไม่ถามหาก Schema เปลี่ยนแปลง และ Container รันโหมด `development` (`nest start --watch`) ไม่ใช่ Production Build
- **ข้อเสนอแนะ:** สร้าง Prisma Migrations ให้ครบตาม `schema.prisma`, เปลี่ยนไปใช้ `prisma migrate deploy`, และทำ Multi-stage Production Dockerfile (`bun run build` + `bun run start:prod`)

---

## 4. ข้อผิดพลาดระดับปานกลาง (🟡 Medium Priority Bugs)

1. **Pagination ผิดพลาดใน `DocumentsService.findAll()` ([documents.service.ts](apps/backend/src/documents/documents.service.ts#L114-L172)):** Query Prisma ใช้แค่ `take: limit` ไม่มี `skip` แล้วนำมา `.slice((page - 1) * limit, page * limit)` ทำให้ `page >= 2` ว่างเปล่าและ `total` ผิดพลาด พร้อมทั้ง `inMemoryDocs` รั่วไหลหน่วยความจำ (Memory Leak) และปนข้อมูล Demo (`Sarah Conner`) ตลอดเวลา
2. **ตัวกรอง `industryId` ถูกเขียนทับด้วย `professionId` ใน `SyntheticService.listDatasetRecords()` ([synthetic.service.ts](apps/backend/src/synthetic/synthetic.service.ts#L447-L459)):** ใช้ `where.OR = ...` ซ้ำสองครั้ง ทำให้เมื่อเลือกกรองทั้ง Industry และ Profession ตัวกรอง Industry ถูกลบทิ้ง (ควรใช้ `where.AND`)
3. **Soft-Deleted Taxonomy ยังแสดงผลใน API ([taxonomy.service.ts](apps/backend/src/taxonomy/taxonomy.service.ts#L388-L532), [L774-L839](apps/backend/src/taxonomy/taxonomy.service.ts#L774-L839)):** มีเพียง `getIndustries()` และ `getSkillCategories()` ที่กรอง `deletedAt: null` ส่วน `getAllTaxonomy()`, `getProfessions()`, `getInterviewCategories()`, `getInterviewFormats()`, `getSeniorityLevels()` ไม่ได้กรองเลย
4. **DTO Validation บกพร่องในหลาย Controller:**
   - [taxonomy.controller.ts](apps/backend/src/taxonomy/taxonomy.controller.ts#L128): ใช้ inline object type แทน DTO class และบรรทัด 165 ใช้ `Partial<CreateProfessionDto>` แทน `PartialType(CreateProfessionDto)` ทำให้ `ValidationPipe` ไม่ตรวจข้อมูล
   - [documents.controller.ts](apps/backend/src/documents/documents.controller.ts#L81), [L149](apps/backend/src/documents/documents.controller.ts#L149): ไม่มี DTO สำหรับ `updateEligibility` และ `uploadDocument`
   - [create-export.dto.ts](apps/backend/src/export/dto/create-export.dto.ts#L8), [L110](apps/backend/src/export/dto/create-export.dto.ts#L110): ฟิลด์ `minConfidence` และรูปแบบ `EMBEDDING` มีใน DTO แต่ไม่ถูก Implement ใน `ExportService`
5. **BullMQ Queue ไม่ได้ถูกใช้งานจริงและไม่มี Worker ([queue.service.ts](apps/backend/src/queue/queue.service.ts#L93-L185)):** `enqueueDocumentJob()` และ `enqueueExportJob()` ไม่เคยถูกเรียกใช้เลย ทุกงานหนักรัน Synchronous บน HTTP request (เสี่ยง Timeout) ไม่มี BullMQ Worker และ Hardcode `hitRatePercentage: 99.1`
6. **Analytics & Quality Metrics เป็นค่า Hardcoded และจัดกลุ่มผิดสายอาชีพ:**
   - [analytics.service.ts](apps/backend/src/analytics/analytics.service.ts#L60-L103), [L190-L191](apps/backend/src/analytics/analytics.service.ts#L190-L191): Hardcode `diversityScore: 88`, `parsingLatencyP95Ms: 850`, `apiLatencyP95Ms: 45` และจับทุกอาชีพที่ไม่ใช่ IT (เช่น แพทย์, ทนาย) ไปรวมเป็น `'Fullstack Engineer'` ทั้งหมด
   - [documents.service.ts](apps/backend/src/documents/documents.service.ts#L682): Hardcode `ocrConfidenceAvg = 0.98` แทนค่าเฉลี่ย OCR จริงจาก `pagesData` ทำให้ Level 2 OCR Gate (`< 0.85`) ไม่เคยทำงาน
   - [analytics/page.tsx](apps/frontend/src/app/analytics/page.tsx#L101-L145), [L197](apps/frontend/src/app/analytics/page.tsx#L197): ใช้ `||` แทน `??` ทำให้ค่าจริงที่เป็น `0` แสดงเป็นตัวเลขหลอก (`24 jobs/min`, `420 รายการ`, `94.2%`) และข้อความสรุป `"ระดับ Senior และ Mid-level มีสัดส่วนรวม 78%"` เป็นข้อความตายตัว
7. **บั๊กใน `ConsistencyValidationEngine` ([consistency_engine.py](services/ai-service/src/services/consistency_engine.py#L67), [L98-L103](services/ai-service/src/services/consistency_engine.py#L98-L103), [L131-L134](services/ai-service/src/services/consistency_engine.py#L131-L134)):** บวก `passed_checks += 1` แม้ตรวจพบ `unaligned_projects > 0`, เปรียบเทียบวันที่แบบ String (`"Jan 2022" > "Dec 2021"`), และ Mutate อาร์เรย์ `profile["skills"]` ของ Input โดยตรง
8. **บั๊ก RegExp Search Highlight ใน `DocumentViewer.tsx` ([DocumentViewer.tsx](apps/frontend/src/components/annotation/DocumentViewer.tsx#L76-L80)):** ใช้ Global Regex (`"gi"`) ร่วมกับ `regex.test(part)` ในลูป `.map()` ทำให้ `lastIndex` เลื่อนและไฮไลต์คำค้นหาสลับตัว (หายไปครึ่งหนึ่ง)
9. **บั๊ก Model Version Collision & MLflow Fake Run ID ใน `TrainingService` ([training.service.ts](apps/backend/src/training/training.service.ts#L130-L151)):** สร้าง Version ซ้ำหากรันงานชื่อเดียวกันภายใน 100 วินาที (ติด Unique Constraint ทำให้ Job เป็น `FAILED`), ชื่อภาษาไทยล้วนกลายเป็น `"-----"`, ไม่ได้เรียก `MlflowService` จริง, และไม่ Archive โมเดล `PRODUCTION` ตัวเก่าเมื่อ Promote ตัวใหม่
10. **บั๊ก `SyntheticService` Status & Sync ([synthetic.service.ts](apps/backend/src/synthetic/synthetic.service.ts#L330), [L398-L418](apps/backend/src/synthetic/synthetic.service.ts#L398-L418)):** `createUniversalJob` ตั้งสถานะ `COMPLETED` แม้ `generatedCount === 0`, และ `syncProfileAsDocument` ไม่ตั้งค่า `trainingEligibilityStatus: 'APPROVED_FOR_TRAINING'` (ค้างเป็น `EXTRACTION_PENDING`)
11. **ฟิลด์ `flattenForTabular()` ใน `ExportService` ([export.service.ts](apps/backend/src/export/export.service.ts#L149)):** Hardcode `is_synthetic: true` แม้ตอนส่งออกข้อมูลจริง และ [resumes/page.tsx](apps/frontend/src/app/resumes/page.tsx#L80) เก็บข้อมูลโปรไฟล์ผู้สมัครทั้งหมดลง `localStorage` ซึ่งเสี่ยงต่อการรั่วไหลข้อมูลบนเครื่องคอมพิวเตอร์ที่ใช้ร่วมกัน

---

## 5. ประเด็นระดับต่ำและหนี้ทางเทคนิค (🔵 Low / Architecture & DevOps)

1. **Prisma Migrations ไม่ตรงกับ `schema.prisma`:** มีตารางใหม่ 10 ตาราง (เช่น `subjects`, `consent_history`, `processing_authorization_logs`, `pii_access_logs`, `document_pages`, `field_provenances`, `document_quality_validations`, `training_jobs`, `model_versions`) ที่อยู่ใน [schema.prisma](apps/backend/prisma/schema.prisma) แต่ไม่มีไฟล์ Migration ใน `apps/backend/prisma/migrations/`
2. **MLflow ไม่มี Persistent Volume ([docker-compose.yml](docker-compose.yml#L70-L90)):** ใช้ `--backend-store-uri sqlite:///mlflow.db` ใน Container โดยไม่ Mount Volume และไม่ใช้ PostgreSQL ทำให้ประวัติการทดลองหายหมดทุกครั้งที่ Recreate Container
3. **ESLint ไม่ถูกติดตั้ง/ตั้งค่าทั้ง Backend และ Frontend:** `bun run lint` ใช้งานไม่ได้ (ขัดต่อ Workflow ใน `AGENTS.md`)
4. **คลาส Tailwind CSS v4 ในโปรเจกต์ที่ใช้ Tailwind v3.4.14 ([apps/frontend/package.json](apps/frontend/package.json#L30), [tailwind.config.ts](apps/frontend/tailwind.config.ts)):** โค้ด Frontend ใช้คลาสที่ไม่มีใน Tailwind v3 เช่น `shadow-2xs`, `shadow-xs`, `backdrop-blur-xs`, `border-3`, `scale-102`, `xs:w-32`, `animate-in` (ไม่มี plugin `tailwindcss-animate`) ทำให้สไตล์และแอนิเมชันหลายจุดไม่แสดงผล
5. **ลิงก์ Navigation Query/Hash ไม่ทำงาน:** [navigation.ts](apps/frontend/src/config/navigation.ts#L152) ลิงก์ไป `/resumes?action=upload`, `/consent#vault`, `/taxonomy#add-profession`, `/datasets#splits` แต่หน้าปลายทางไม่ได้อ่าน Query/Hash เพื่อเปิด Modal หรือสลับ Tab
6. **Unused Dependencies & Dead Code ใน Frontend:** ติดตั้ง `@tanstack/react-query`, `@tanstack/react-table`, `react-hook-form`, `zod` แต่ไม่เคย Import ใช้งานเลย และมีคอมโพเนนต์ Navigation ที่ไม่ได้ใช้งาน 5 ไฟล์ (`AllModulesMegaMenu.tsx`, `NavigationPopover.tsx`, `NavigationTrigger.tsx`, `NavigationMenuGroup.tsx`, `NavigationMenuItem.tsx`)
7. **ความไม่สอดคล้องในเอกสารและโค้ดเล็กน้อย:**
   - [SYSTEM.md](SYSTEM.md#L155) ระบุ Enum ชื่อ `REVOKED` / `REVOKED_CONSENT_RESTRICTED` แต่ใน Schema จริงใช้ `WITHDRAWN` / `CONSENT_WITHDRAWN`
   - [synthetic.py](services/ai-service/src/routers/synthetic.py#L174), [L264](services/ai-service/src/routers/synthetic.py#L264) Hardcode `current_year = 2026` และใช้ `datetime.utcnow()` (deprecated), [config.py](services/ai-service/src/config.py#L15) ใช้ Pydantic V1 `class Config`, [llm_extractor.py](services/ai-service/src/services/llm_extractor.py#L102) ใช้ `logger.warn` (deprecated)
   - [taxonomy.service.ts](apps/backend/src/taxonomy/taxonomy.service.ts#L585), [L862](apps/backend/src/taxonomy/taxonomy.service.ts#L862) โยน `new Error(...)` (HTTP 500) แทน `NotFoundException` (HTTP 404)

---

## 6. แผนการปรับเปลี่ยนระบบที่แนะนำ (Prioritized Remediation Roadmap)

### ระยะที่ 1: ปิดช่องโหว่ความปลอดภัยและ PDPA (P0 — ทำก่อนทุกอย่าง)
1. ล็อก `POST /auth/register` (ห้ามรับ `role` จากสาธารณะ) และตั้งค่า Global `JwtAuthGuard` + `RolesGuard` (`APP_GUARD`) พร้อมระบุ `@Roles(...)` ทุก Controller
2. แยก `PII_VAULT_MASTER_KEY` ออกจาก `JWT_SECRET`, ห้ามคืน `piiVault` ใน `DocumentsService.findOne()`, เข้ารหัส `sensitiveData` ทั้งหมด, และแก้ Prisma `$transaction` ให้ส่ง `tx` เข้า `PiiVaultService` และ `QualityValidationService`
3. แก้ `AuthorizationDecisionService` เป็น Fail-Closed (ห้ามผ่านเมื่อ `permittedPurposes` ว่าง, ตรวจ `SUSPENDED`/`EXPIRED`/`grantedAt`), เพิ่ม `deleteRawDocument()` ใน `MinioService` เพื่อลบไฟล์จริงตอน Revoke, และยกเลิก Simulator Fallback ที่ปลอม `success: true`
4. สร้างระบบ Auth/Login บน Frontend และส่ง `Authorization: Bearer` เพื่อให้ `/consent` (PII Vault) และ `/datasets` (Training) ใช้งานได้จริง

### ระยะที่ 2: แก้ไขความถูกต้องของ Data Pipeline, Export และ AI Service (P1)
5. แก้ `DocumentsService.submitReview()` ให้บันทึกผล `evaluateEligibility()` ลงฐานข้อมูล และแก้ Export Safety Gate (กรอง `VERIFIED`, ตรวจ Consent Expiry/Purpose, แก้ `assignGroupedSplits` ไม่ให้ใช้ `jobId`, แก้ `getDownloadUrl` และ S3v4 Presigned URL)
6. เพิ่ม `openpyxl`, `python-pptx`, และ `tesseract-ocr` (`eng+tha`) ใน AI Service, แก้ `DocumentsService` ให้บันทึกผลจาก LLM Extractor และรองรับฟอนต์ไทยใน PDF
7. แก้ Schema Mismatch และเพิ่ม Pydantic Validation ใน `LlmSyntheticEnhancer`, แก้ `ConsistencyValidationEngine`, และเปลี่ยน `TrainingRunnerService` / `TrainingService` ให้ไม่ปลอมแปลงตัวเลข Metric หรือ Bypass Integrity Gate

### ระยะที่ 3: ปรับปรุงความเสถียร, Architecture และ DevOps (P2)
8. เชื่อมต่อ BullMQ Worker จริงสำหรับการประมวลผลเอกสาร/สังเคราะห์ข้อมูล/Export แบบ Asynchronous
9. สร้าง Prisma Migration ที่สมบูรณ์, เปลี่ยน `Dockerfile` ไปใช้ `prisma migrate deploy` + Production build, และเปลี่ยน MLflow Backend Store เป็น PostgreSQL หรือ Mount Volume
10. ติดตั้งและตั้งค่า ESLint ให้ `bun run lint` ผ่านทั้ง monorepo, แก้ Pagination / Soft-Delete / Filter bugs, ทำความสะอาด Dead Code & Tailwind classes ใน Frontend, และเพิ่ม Integration Tests แบบต่อ DB จริง (ไม่ Mock เพียงอย่างเดียว)
