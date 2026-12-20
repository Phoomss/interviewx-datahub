# Codex Independent Technical Review

วันที่ 2026-12-20 | Branch `feat/ollama-fineturne` | HEAD `74bd87aded4b90fbccc91d7cdc1fd9e2a6e37709`

ต้องตอบก่อนอนุมัติงานที่เกี่ยวข้อง ไม่ใช่ให้อนุมัติ Stages3–8 แบบรวม.

1. R02–R07/R31: ใคร revoke/rotate tokens และอนุมัติ security package? ห้ามใช้ exposed secret rollback.
2. R01: baseline branch/reconciliation และ worktree รองของใคร? ไม่ล้างงานที่ status ตรวจไม่ได้.
3. R29: exact Single Job role + rubric/version + default language/task; ไม่มี sign-off ที่ชี้ขาดใน accessible report set.
4. R25/R26: JSON-first หรือ minimal migration; live inventory, backup/restore/lock budget/retention policy. ห้าม destructive down migration.
5. R10–R17: model execution evidence ระดับใดที่ committee ยอมรับ? ขอ raw historical bundle หรือแสดง incomplete provenance/ซ่อน; expert label acquisition และ fair benchmark budget ต้องมนุษย์อนุมัติ.
6. R18: เลือก read-only backend role หรือ static approved snapshot; ข้อจำกัด PII/fixtures/export recipients.
7. R21–R24: per-feature dependency inventory/legacy client ownership; reject unconditional removal และ preserve queued export audit rows.
8. R28/R30: official provider verification และ offline corpus/network policy ก่อน rerun/cloud test; ไม่แก้ catalog จากความจำ.
9. R32: main InterviewX owner ให้ reverse-independence evidence. DataHub code อย่างเดียวรับรองไม่ได้.

Unresolved disagreements: rollback safety guarantee ไม่ถูกต้อง; QUEUED export ควร IMPROVE; UI hide-only ไม่พอ; CPU acceptance ไม่ certify GPU; N3 ไม่รับรอง P95; MLflow integration change ไม่ใช่ server upgrade; PR target filter ไม่จำเป็นต้องครอบคลุมชื่อ source branch. ทุกประเด็นตอบแยกตาม R-ID ได้.
