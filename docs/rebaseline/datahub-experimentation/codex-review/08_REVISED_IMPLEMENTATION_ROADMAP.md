# Codex Independent Technical Review

วันที่ 2026-12-20 | Branch `feat/ollama-fineturne` | HEAD `74bd87aded4b90fbccc91d7cdc1fd9e2a6e37709`

ทุกงานต่อไปนี้เป็น PROPOSAL ต้อง explicit human approval; ไม่เริ่มใน review นี้. ประมาณ effort เป็น planning range ไม่ใช่ commitment; original18–25 days ยังไม่มี validated execution baseline.

| Stage / package | Dependency | Acceptance / rollback | Estimate |
|---|---|---|---|
| 3A Security containment | owner approvals/key inventory; ไม่รอ M15 | R02–R07/R31 tests offline; credential rotation coordination; rollback ห้ามคืน exposed secret | 2–4 dev-days |
| 3B Offline baseline + dataset/training contracts | network isolation; approved corpus policy | repair hash/validator/splits/eval logs; per-model CPU checks; no GPU support overclaim | 3–6 |
| 3C Minimal experiment metadata | human role/rubric decision; contract design | JSON-first หรือ approved additive migration; isolated DB/restore rehearsal; preserve new rows on rollback | 2–4 |
| 4 Task-specific evaluation/benchmark persistence | 3B/3C contracts | raw outputs/provenance/missing labels fail closed; no GPU/paid execution without separate approval | 3–5 |
| 5 Showcase on existing UI | persisted API contracts; 3A | read-only backend/network-deny; existing history/raw outputs/report; rollback UI independently | 3–5 |
| 6 Optional simplification | dependency inventories + per-item approval | no queue/data/schema deletion; legacy contracts; defer if no user benefit | 1–3 optional |
| 7 Docs/runbook | actual accepted behavior | remove production framing; no changes to agent instructions without approval | 1–2 |
| 8 Cross-review/final acceptance | all approved packages | isolated integration/security/data preservation/browser/independence evidence; human merge gate | 2–4 |

3A ไม่ควรรอ schema/profile decision. Frontend wireframe/contract fixtures ทำขนานกับ backend หลัง ownership lock; fixtures ต้อง DEMONSTRATION ไม่บันทึกเป็น measurement. MLflow lifecycle/settings/HF metadata/merged exports เป็น optional ไม่ใช่ critical path. Test isolation มาก่อน rerun; CI PR target behavior ดู R30.

Rollback เป็น per-layer/application revert โดย preserve persistent additions; ไม่ใช้ drop-new-tables เป็น default. Full GPU smoke/paid API/production access/artifact publishing ต้อง separate human authorization.
