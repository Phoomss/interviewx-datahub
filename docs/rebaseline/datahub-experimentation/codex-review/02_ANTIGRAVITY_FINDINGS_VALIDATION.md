# Codex Independent Technical Review

วันที่ 2026-12-20 | Branch `feat/ollama-fineturne` | HEAD `74bd87aded4b90fbccc91d7cdc1fd9e2a6e37709`

เลข document คือ prefix original report; Blocking YES ต้องตอบก่อนอนุมัติงานที่เกี่ยวข้อง ไม่ขวางการอนุมัติ security containment แยก.

## R01 — Original 00/01/11 Git

Status: **PARTIALLY_CONFIRMED** | Severity: **MEDIUM** | Blocking: **YES**

Evidence / line range: `docs/rebaseline/datahub-experimentation/01_CURRENT_SYSTEM_AUDIT.md:3-6`

Verification / impact: branch/HEAD และ divergence ตรง แต่ untracked docs ทำให้ไม่ใช่ working tree clean

Recommended correction: ใช้ tracked-clean; worktree รอง status ไม่ทราบ ห้าม cleanup

## R02 — Original 10/13/14 SEC-01

Status: **CONFIRMED** | Severity: **CRITICAL** | Blocking: **YES**

Evidence / line range: `infra/colab/interviewx_gpu_training_worker.py:1215`

Verification / impact: พบ hardcoded credential จริง ไม่ยืนยัน token active

Recommended correction: เจ้าของ revoke/rotate ตรวจ notebook/history; ไม่เผยค่า token

## R03 — Original 10 Shared key

Status: **CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `apps/backend/src/auth/jwt-auth.guard.ts:94-104`

Verification / impact: internal key ให้ ADMIN; worker ใช้ key ที่ gpu_training_worker.py:92-99

Recommended correction: แยก worker credential และ endpoint scope; ทดสอบ admin isolation

## R04 — Original 10 JWT

Status: **CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `apps/backend/src/auth/jwt-auth.guard.ts:63-91`

Verification / impact: DB error ถูกกลืน; missing user ยังใช้ claims เดิม; inactive user ถูก reject แล้ว

Recommended correction: fail closed เมื่อ lookup error/null และแยก dev principal policy

## R05 — Original 05/10 PII

Status: **CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `services/ai-service/src/services/llm_extractor.py:119-141`

Verification / impact: provider invoke ตั้ง scrub_pii=False เป็น egress path ไม่ใช่หลักฐาน leakage เกิดแล้ว

Recommended correction: ทดสอบ authorized outbound payload/redaction โดยรักษา extraction contract

## R06 — Original 10 Consent

Status: **CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `apps/backend/src/consent/consent.service.ts:315-345`

Verification / impact: ล้าง rawText/documentPage แต่ไม่ล้าง section/provenance/structured profile ใน transaction; ตรวจ export แค่ take:25

Recommended correction: inventory อนุพันธ์และ historical exports ทั้งหมด; retention policy ห้ามลบ audit โดยพลการ

## R07 — Original 05/10 Evaluate path

Status: **CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `infra/colab/gpu_training_worker.py:721-763`

Verification / impact: replace prefix และ exists ไม่มี canonical containment ก่อนโหลด adapter

Recommended correction: ใช้ scheme/path containment เช่น generate path; ไม่ต้องรัน exploit

## R08 — Original 05/12 Hash/tests

Status: **PARTIALLY_CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `infra/colab/interviewx_gpu_training_worker.py:1241-1300`

Verification / impact: expected 62abddb7544d8d8edf22ed11eebb80b081d49ef4708984af3fce5f62fb4c3d57 ต่างจาก measured worker b71b580c2de7c9d6989f08e8175e44bcd2895ca802a6a1c086d737beeef0d9f8

Recommended correction: แก้ sync หลัง approval; 32/86 failures เป็น historical report ไม่ใช่ rerun

## R09 — Original 05 Validator

Status: **CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `services/ai-service/src/routers/interview_datasets.py:169-176`

Verification / impact: ส่งสอง arguments แต่ language_validator.py:237 รับ request เดียว

Recommended correction: แก้ DTO call และ route regression หลัง approval

## R10 — Original 05 Models

Status: **PARTIALLY_CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `services/ai-service/src/schemas/base_models.py:7-28`

Verification / impact: allowlist/aliases มีจริง แต่ไม่พิสูจน์ GPU execution compatibility

Recommended correction: แยก implemented/configuration/tested/historical/unverified; CPU mock ไม่ certify GPU

## R11 — Original 05/08 Revisions

Status: **CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `infra/colab/gpu_training_worker.py:483-503`

Verification / impact: ไม่มี revision; 4bit และ dropout override/random_state=42 มีจริง

Recommended correction: บันทึก effective config/revision/runtime/VRAM; catalog memory ไม่ใช่ measurement

## R12 — Original 05 EOS

Status: **PARTIALLY_CONFIRMED** | Severity: **MEDIUM** | Blocking: **YES**

Evidence / line range: `infra/colab/gpu_training_worker.py:247-316`

Verification / impact: Gemma native template/fold system มีแล้ว; append EOS ทุก family อาจเปลี่ยน semantics

Recommended correction: ตรวจ EOT/EOS/roles ต่อ family; attention masks; ห้าม duplicate terminators

## R13 — Original 05/06 Val loss

Status: **CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `infra/colab/gpu_training_worker.py:519-549`

Verification / impact: ไม่มี eval_dataset; callback รับ eval_loss เฉพาะ log มี loss ด้วย

Recommended correction: ต่อ frozen train/val/test manifests และรับ eval-only logs; test leakage

## R14 — Original 05 Artifact

Status: **CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `infra/colab/gpu_training_worker.py:558-577`

Verification / impact: local adapter และ optional GGUF; promotion Gate2 training.service.ts:1016-1026 ตรวจ S3

Recommended correction: durable manual package+hash ก่อนก็ได้; merged Safetensors OPTIONAL

## R15 — Original 06 Rubric validity

Status: **CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `services/ai-service/src/services/training_runner.py:886-951`

Verification / impact: sample_score เป็น heuristic/schema/PII ไม่ใช่ expert rubric accuracy; อีก path:1163 ผสม fluency/JSON

Recommended correction: เปลี่ยนชื่อ proxy; expert agreement ต้องมี reference labels/scale/version ที่ถูกต้อง

## R16 — Original 06 Benchmark

Status: **PARTIALLY_CONFIRMED** | Severity: **MEDIUM** | Blocking: **YES**

Evidence / line range: `services/ai-service/src/services/training_runner.py:860-951`

Verification / impact: manifest proposal ดี แต่ N>=3 ไม่พอรับรอง P95/statistical significance

Recommended correction: กำหนด sample size, paired prompts, order, cold/warm, concurrency, uncertainty; TTFT instrument streaming

## R17 — Original 00/06 Historical

Status: **INSUFFICIENT_EVIDENCE** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `docs/rebaseline/datahub-experimentation/06_MODEL_EVALUATION_AND_BENCHMARK_PLAN.md:65-100`

Verification / impact: รายงานมี latency table แต่ยังไม่มี raw measurement bundle ที่ independent verify ในงานนี้

Recommended correction: MANUALLY_REPORTED หรือซ่อน; ไม่อ้าง exhaustive absence ทุก archive/history

## R18 — Original 07/13 Showcase

Status: **PARTIALLY_CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `apps/frontend/src/app/datasets/page.tsx:314-445`

Verification / impact: มี API trigger/benchmark/compare/promote จริง; UI toggle ไม่บังคับ backend read-only

Recommended correction: read-only authorization หรือ approved snapshot; network-deny verify ไม่มี auto-sync

## R19 — Original 07 Reuse

Status: **CONFIRMED** | Severity: **MEDIUM** | Blocking: **NO**

Evidence / line range: `apps/frontend/src/app/datasets/page.tsx:1288-1778`

Verification / impact: history/model cards/compare/sample results มีแล้ว; dashboard page.tsx:233-238 ใช้ API จริงบางส่วน

Recommended correction: reuse components; ไม่สร้าง app ใหม่หรือกล่าวว่าทั้ง dashboard เป็น mock

## R20 — Original 07 Fake hash

Status: **CONFIRMED** | Severity: **MEDIUM** | Blocking: **YES**

Evidence / line range: `apps/frontend/src/app/datasets/page.tsx:1184-1189`

Verification / impact: missing hash แสดง sha256-verified ไม่ใช่ integrity evidence

Recommended correction: แสดง UNAVAILABLE และ verify bytes/version

## R21 — Original 02 Feature32

Status: **PARTIALLY_CONFIRMED** | Severity: **MEDIUM** | Blocking: **YES**

Evidence / line range: `apps/backend/src/queue/queue.service.ts:118-143`

Verification / impact: 3 no-op worker จริง; enqueue:216-260 ยังมี metrics/API/spec dependencies

Recommended correction: REMOVE CANDIDATE หลัง inventory Redis jobs/repeatables/clients; KEEP consent cleanup

## R22 — Original 02 Feature33

Status: **CONFIRMED** | Severity: **LOW** | Blocking: **NO**

Evidence / line range: `apps/frontend/src/app/consent/page.tsx:66-72`

Verification / impact: sample state ไม่มี consumer; display ใช้ vaultData:715-731

Recommended correction: ลบเฉพาะ unused state; navigation export ตรวจแยก; ไม่ลบ consent/vault

## R23 — Original 02 Feature35

Status: **PARTIALLY_CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `apps/backend/src/authentic/authentic-export-eligibility.service.ts:205-245`

Verification / impact: PERMITTED audit-bearing decision สร้าง QUEUED row มี schema FK

Recommended correction: IMPROVE workflow/status; reject ลบ records/table; preserve eligibility logs

## R24 — Original 02 Feature24/25/29/30/31

Status: **PARTIALLY_CONFIRMED** | Severity: **MEDIUM** | Blocking: **YES**

Evidence / line range: `apps/backend/src/interview-datasets/core-bundle-export.service.ts:164-262`

Verification / impact: bundle export/deprecate มีจริงและ specs; metadata lookup ไม่พิสูจน์ runtime coupling

Recommended correction: KEEP exports/history; SIMPLIFY wording; legacy synthetic ต้อง parity/client inventory

## R25 — Original 09/13/14 Rollback

Status: **INCORRECT** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `docs/rebaseline/datahub-experimentation/13_RISK_REGISTER_AND_ROLLBACK_PLAN.md:40-85`

Verification / impact: รับประกันลบตารางใหม่ปลอดภัยละเลย experiment rows ใหม่; additive ยัง lock/เปลี่ยน writes ได้

Recommended correction: app rollback คง new data; backup/restore rehearsal/lock budget/forward fix; ไม่ blanket approve M15

## R26 — Original 09 Live DB

Status: **INSUFFICIENT_EVIDENCE** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `apps/backend/prisma/schema.prisma:531-579`

Verification / impact: JSON config/metrics มีจริง แต่ schema ไม่พิสูจน์ applied migrations/row counts/artifact bytes

Recommended correction: ขอ approved read-only DB/object evidence; 44,296 เป็น manifest report ไม่ใช่ live count

## R27 — Original 08/14 MLflow

Status: **PARTIALLY_CONFIRMED** | Severity: **LOW** | Blocking: **NO**

Evidence / line range: `apps/backend/src/export/mlflow.service.ts:1-210`

Verification / impact: REST fail-safe experiment0 มีอยู่; compose:72 ใช้ v2.17.0 แล้ว

Recommended correction: RETAIN deployment; improve lifecycle/timeouts; ไม่ต้อง server upgrade/บังคับ 4 experiments

## R28 — Original 08/14 Gemini IDs

Status: **INSUFFICIENT_EVIDENCE** | Severity: **MEDIUM** | Blocking: **YES**

Evidence / line range: `apps/backend/src/training/supported-models.ts:14-19`

Verification / impact: IDs มีใน backend; frontend lib เป็น schema; ไม่ได้ verify live provider entitlement

Recommended correction: mark UNVERIFIED; ตรวจ official docs ก่อน cloud execution; ไม่เปลี่ยนจากความจำ

## R29 — Original 04/14 Single Job

Status: **REQUIRES_HUMAN_DECISION** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `docs/rebaseline/datahub-experimentation/14_CHANGE_APPROVAL_CHECKLIST.md:10-30`

Verification / impact: DEC03 PENDING และ role/rubric มีหลายทางเลือก

Recommended correction: มนุษย์ยืนยัน default role/rubric version; preserve Universal/taxonomy; เริ่ม config ได้

## R30 — Original 12 CI

Status: **PARTIALLY_CONFIRMED** | Severity: **MEDIUM** | Blocking: **YES**

Evidence / line range: `.github/workflows/ci.yml:1-87`

Verification / impact: 4 jobs ไม่มี colab-cpu/DB service; frozen install fallback จริง; PR target main/develop ยังครอบคลุม refactor source branch

Recommended correction: ไม่ต้องเพิ่ม source branch trigger เสมอ; isolate network/lockfile; test counts เดิมไม่ใช่ rerun

## R31 — Original 10 Upload

Status: **CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `apps/backend/src/documents/documents.controller.ts:165-210`

Verification / impact: ไม่มี explicit fileSize interceptor limit; file-validator.util.ts:31-48 ตรวจ signatures/EICAR

Recommended correction: เพิ่ม ingress/memory/archive/parser bounds; EICAR check ไม่ใช่ full malware scanner

## R32 — Original 04/12 Independence

Status: **PARTIALLY_CONFIRMED** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `docker-compose.yml:1-213`

Verification / impact: stack DataHub แยกใน compose แต่ไม่พิสูจน์ InterviewX อีก repo รันเองได้

Recommended correction: AC16 ต้อง evidence จาก main project owner; ห้าม shared DB/mandatory pull

## R33 — Original 11/14 Roadmap

Status: **REQUIRES_HUMAN_DECISION** | Severity: **HIGH** | Blocking: **YES**

Evidence / line range: `docs/rebaseline/datahub-experimentation/11_IMPLEMENTATION_ROADMAP.md:40-150`

Verification / impact: security/schema/training/optional export รวม stage; 18-25 dev-days ไม่มี validated baseline

Recommended correction: แยก security ก่อน schema; approve work package; defer optional settings/infra

