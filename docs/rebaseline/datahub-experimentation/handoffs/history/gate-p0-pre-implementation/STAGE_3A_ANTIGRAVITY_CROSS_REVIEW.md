# Stage 3A Independent Cross-Review

วันที่: 2026-12-20
Reviewer: Codex ในบทบาท independent technical reviewer ตามคำขอผู้ใช้ (ชื่อไฟล์ตามที่ร้องขอ ไม่ใช่การอ้างว่า Antigravity เป็นผู้ดำเนินการ)
Verdict: **BLOCKED_BY_MISSING_EVIDENCE**
Baseline: `7af583d6c1bec046cc5120a09eb8e0757cd79537`
Observed HEAD: baseline เดียวกัน; branch `refactor/datahub-experimentation-rebaseline`.

## Executive finding

ไม่พบ implementation delivery ใน checkout/refs/worktree ที่เข้าถึงได้ จึงไม่สามารถตรวจรับ Stage 3A ที่อ้างว่าส่งกลับแล้วได้ ไม่สรุปว่า implementation ไม่มีอยู่ในเครื่องอื่นหรือ repository อื่น ไม่ให้ READY_FOR_HUMAN_ACCEPTANCE และไม่แก้ implementation แทนเจ้าของงาน.

## Inputs / authorization

อ่าน outbound `handoffs/GATE_P0_AND_STAGE_3A_HANDOFF_TO_CODEX.md` โดยตรง รวม allowed/prohibited paths:57–67, acceptance:69–77 และ return-handoff requirements:81–89. อ่าน approval checklist ส่วน gates/sign-off. Gate P-0/P-3A มี recorded approval; revocation เป็น human attestation ใน outbound:42 ไม่ใช่การตรวจ ngrok dashboard ใหม่. Gate P-3B และ compute/publish/merge ยังไม่อนุมัติ.

Required `handoffs/STAGE_3A_CODEX_RETURN_HANDOFF.md` **MISSING**. พบ existing `reviews/STAGE_3A_ANTIGRAVITY_INDEPENDENT_REVIEW.md` ซึ่งรายงาน missing evidence เช่นกัน แต่ review นี้ตรวจ Git/files ใหม่โดยไม่ถือเอกสารนั้นเป็น proof และไม่แก้ไขเอกสารเดิม.

## Independent commands / observations

- `git status --short`: modified approval checklist/tech-lead briefing; untracked handoffs/ และ reviews/ เป็นงานเดิมก่อน review นี้.
- `git rev-parse HEAD`: exact baseline ข้างต้น.
- `git worktree list`: มีเพียง `D:/workspaces/interviewx-datahub` @7af583d และ `D:/workspaces/DH-001-worktree` @d6264a8.
- `Test-Path D:/workspaces/interviewx-3a-security`: False.
- `git branch --list '*3a*'`: ไม่มีผลลัพธ์.
- `git diff --name-only 7af583d`: มีเฉพาะ consolidated/06_FINAL_APPROVAL_CHECKLIST.md และ consolidated/07_TECH_LEAD_DECISION_BRIEFING.md. ไม่พิมพ์เนื้อหา diff ที่อาจมี secret.
- `git diff --cached --name-only`: ว่าง.
- เปรียบเทียบ source bytes กับ `git show <baseline>:<path>` ใน memory โดย normalize CRLF/LF: ผลรายไฟล์ด้านล่าง. ไม่เผย secret values.
- scoped boolean scan: legacy NGROK literal assignment ยังอยู่; worker ไม่มี GPU_TRAINING_WORKER_TOKEN. ไม่ทดสอบ credential validity และไม่เผยค่า.
- Git เตือน permission denied ที่ .pytest_cache สองแห่ง; ไม่ตรวจ cache หรืออ้าง exhaustive ignored-files inspection.

## Findings / required corrections

| ID | Severity / blocking | Evidence: exact file and lines | Observed impact / required correction |
|---|---|---|---|
| CR-3A-01 | HIGH / YES | handoffs/GATE_P0_AND_STAGE_3A_HANDOFF_TO_CODEX.md:24–27,81–89 | Required implementation worktree/branch/return handoff ไม่พบ. เจ้าของงานต้องส่ง actual location/base SHA/HEAD/dirty diff/untracked file list/commands/results; review ใหม่จาก implementation จริง |
| CR-3A-02 | HIGH / YES | infra/colab/interviewx_gpu_training_worker.py:1215; infra/colab/gpu_training_worker.py:92–99 | baseline ยังมี legacy literal และ shared internal credential path. ส่ง DH-3A-01 implementation พร้อม notebook/config/token separation tests. ไม่อ้าง token active: revocation มี human attestation แล้ว แต่ source hygiene ยังไม่ผ่าน |
| CR-3A-03 | HIGH / YES | apps/backend/src/auth/jwt-auth.guard.ts:63–104 | DB error/null path และ unconditional internal ADMIN ยังเป็น baseline. ส่ง fail-closed/scoped-auth/header-auth implementation และ negative tests; baseline behavior ไม่ถือเป็น regression ที่ implementation ใหม่สร้าง |
| CR-3A-04 | HIGH / YES | services/ai-service/src/services/llm_extractor.py:126,139; apps/backend/src/consent/consent.service.ts:328–345 | scrub_pii=False และ rawText-only purge / take:25 ยังอยู่. ส่ง preflight/redaction failure/delimiter และ complete scoped purge tests รวม >25, isolation, rollback/audit preservation |
| CR-3A-05 | HIGH / YES | infra/colab/gpu_training_worker.py:721–727; apps/backend/src/documents/documents.controller.ts:171,204 | evaluate ยังไม่มี canonical containment; upload interceptors ยังไม่มี explicit limits. ส่ง DH-3A-04 path/upload/XML/ZIP/Redis/Compose changes พร้อม safe tests และ policy limits |
| CR-3A-06 | HIGH / YES | handoffs/GATE_P0_AND_STAGE_3A_HANDOFF_TO_CODEX.md:69–77 | ไม่มี delivered implementation/test evidence ให้ independent rerun. Mandatory criteria ทั้งสี่ยัง BLOCKED; baseline test passes ต่อให้มี ก็รับรอง fixes ไม่ได้ |

ไม่มี CRITICAL finding ใหม่ที่ยืนยันได้ใน review นี้: exposed literal ที่ revoke แล้วต้องลบ แต่ไม่ทราบ active credential หรือ live deployment state.

## Acceptance matrix

| Requirement | Actual evidence | Result / acceptance |
|---|---|---|
| DH-3A-01 secret removal, notebook, isolated credentials, missing/invalid/valid/cross-token tests | baseline source unchanged; return implementation absent | BLOCKED / NOT ACCEPTED |
| DH-3A-02 JWT missing/invalid/expired/valid, public route, internal route scope, Gemini header, config failure | baseline guard unchanged; test delivery absent | BLOCKED / NOT ACCEPTED |
| DH-3A-03 preflight/redaction failure/RAG/delimiter/Thai-English, zero/<25/=25/>25 purge, child scope, user isolation, audit/history, transaction/idempotence | baseline purge/extractor unchanged; test delivery absent | BLOCKED / NOT ACCEPTED |
| DH-3A-04 canonical path/links, 25MiB boundary/no partial persistence, XML/ZIP bounds, Compose/Redis/healthcheck/local MLflow | approved implementation absent; relevant files match baseline | BLOCKED / NOT ACCEPTED |
| Required typecheck/lint/unit/integration/config validation | ไม่รัน เพราะไม่มี delivered change และ test isolation ของ delivery ให้ตรวจ | NOT RUN / NOT ACCEPTED |
| No forbidden source/schema/dataset changes in current tracked checkout | diff names เทียบ baseline มีเฉพาะ approval docs; relevant security files match baseline | STATICALLY VERIFIED เฉพาะ tracked local checkout |
| Live DB/dataset/object/experiment preservation | ไม่เริ่ม containers/ไม่ query persistent stores; outbound inventory เป็น reported pre-change evidence | NOT RUN / ไม่รับรอง post-change parity |
| Mandatory worktree isolation | approved worktree absent; ไม่แตะ DH-001-worktree และไม่ตรวจซ้ำใน worktree นั้น | BLOCKED |

## Test execution and safety

ดำเนินการเฉพาะ read-only Git/filesystem/static comparisons. ไม่รัน application unit/integration/GPU/paid API/tests ที่อาจโหลด .env; ไม่ติดตั้ง dependencies; ไม่เริ่ม containers. ไม่มี test failure ที่ถูกแต่งเป็น execution result: runtime tests ทั้งหมด NOT RUN เนื่องจาก missing delivery. เมื่อมี delivery ให้ตรวจ offline harness/network denial/synthetic fixtures ก่อนรัน required commands และบันทึก PASS/FAIL/BLOCKED แยกกัน.

## Preservation / scope / handoff to implementation owner

สร้างเฉพาะไฟล์ review นี้. ไม่เปลี่ยน approval records, existing review, source, Prisma/migrations/datasets/artifacts หรือ Git branches/index. ไม่ merge/push/approve แทน Tech Lead และไม่เริ่ม Gate P-3B. ไม่ยืนยัน live counts/checksums โดยไม่มีการตรวจจริง.

Required return to Codex: ส่ง implementation worktree ที่เข้าถึงได้และ STAGE_3A_CODEX_RETURN_HANDOFF.md ตาม outbound:81–89; ระบุ four-task acceptance matrix, secret-safe diff inventory, exact executed tests/results, residual blockers, authorization/policy limits และ rollback ที่ไม่คืน exposed secret. ไม่ขออนุมัติ Stage 3A ซ้ำ: authorization มีแล้ว แต่ reviewable delivery ยังขาด. ถ้าเก็บ delivery ที่อื่นให้ระบุ path/commit ที่ถูกต้อง.

หยุดรอ implementation evidence และ independent re-review ก่อน Human Acceptance. รายงานนี้ไม่ใช่ human acceptance และไม่มีการส่งข้อความภายนอกให้ agent อื่น.

## Static file comparison against baseline

| Path | Normalized bytes match baseline |
|---|---|
| `infra/colab/interviewx_gpu_training_worker.py` | YES |
| `infra/colab/InterviewX_GPU_Training_Worker.ipynb` | YES |
| `infra/colab/gpu_training_worker.py` | YES |
| `services/ai-service/src/config.py` | YES |
| `services/ai-service/src/services/training_runner.py` | YES |
| `services/ai-service/src/services/llm_extractor.py` | YES |
| `services/ai-service/src/services/llm_service.py` | YES |
| `services/ai-service/src/services/rag_grounding_service.py` | YES |
| `services/ai-service/src/services/authentic_extractor.py` | YES |
| `apps/backend/src/auth/jwt-auth.guard.ts` | YES |
| `apps/backend/src/consent/consent.service.ts` | YES |
| `apps/backend/src/documents/documents.controller.ts` | YES |
| `apps/backend/src/queue/queue.service.ts` | YES |
| `docker-compose.yml` | YES |
| `.env.example` | YES |
