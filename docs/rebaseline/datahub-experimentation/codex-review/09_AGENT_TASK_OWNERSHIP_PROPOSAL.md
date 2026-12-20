# Codex Independent Technical Review

วันที่ 2026-12-20 | Branch `feat/ollama-fineturne` | HEAD `74bd87aded4b90fbccc91d7cdc1fd9e2a6e37709`

ข้อเสนอนี้ไม่ใช่การมอบหมายงานที่เริ่มแล้ว และไม่ได้ spawn agents ใน review.

| Owner | Exclusive paths / package | Cross reviewer |
|---|---|---|
| Codex | apps/backend/src auth/consent/training/export/queue; services/ai-service; infra/colab; approved Prisma migrations/data integrity/tests | Antigravity |
| Antigravity | apps/frontend pages/components/navigation/dashboard/showcase/browser checks; approved architecture/runbook documents | Codex |
| Human lead | secrets rotation/external access/default role/rubric/schema approval/benchmark budget/merge | both agents provide evidence |

Shared contracts/schema/package manifests/compose/CI มีเจ้าของคนเดียวต่อ task; อีก agent review ห้ามแก้พร้อมกัน. ก่อน parallel implementation ให้สร้าง worktree แยกจาก agreed baseline หลังตรวจ existing worktree กับ owner. ห้ามลบ DH-001-worktree (R01).

Minimal collaboration: เสนอ root AGENTS.md + task board/decision log/handoff-review log เพียง 3–4 ไฟล์เมื่ออนุมัติ; ไม่เขียนในงานนี้. แต่ละ task ระบุ ID/owner/base SHA/paths/contracts/acceptance/status/reviewer/human gate. Handoff มี exact commit+diff+commands/results+limitations; agents ไม่ได้แชร์ conversation history อัตโนมัติ. Significant auth/schema/model/evaluation changes ต้อง cross-review และ human gate ก่อน merge. ไม่เพิ่ม documentation management system.
