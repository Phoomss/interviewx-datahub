# Codex Independent Technical Review

วันที่ 2026-12-20 | Branch `feat/ollama-fineturne` | HEAD `74bd87aded4b90fbccc91d7cdc1fd9e2a6e37709`

Security blockers: R02–R07/R31. Source พบ credential แต่ไม่ทดสอบ validity; owner revoke/rotate นอกงานนี้. Internal ADMIN key ต้องแยก worker scope. JWT ต้อง fail closed. Upload signatures/EICAR ไม่รับรอง malware ทั้งหมด. PII policy ต้องครอบคลุม extraction/RAG/logs/exports ไม่ใช่ boolean เดียว.

Data blockers: R23/R25/R26. schema.prisma:531-579 มี TrainingJob JSON/ModelVersion metrics; ใช้เป็น transition option ได้. ห้ามตีความ SQL trigger declarations ว่าติดตั้งใน DB แล้ว. InterviewExpertReviewHistory อยู่ schema:2186 เป็นต้นไป และ migration governance:278-297 สร้าง table; append-only enforcement ต้องตรวจ complete applied SQL/catalog ก่อนรับรอง.

M15 ต้องมี field-level justification/null compatibility/index/backfill/lock analysis. App rollback ควรปล่อย additive data ไว้; DROP tables แม้เป็นของใหม่ก็สูญเสีย run history ใหม่. Snapshot restore ไม่ใช่ zero-loss rollback หากมี writes หลัง snapshot. ใช้ forward-fix หรือ export new data และ human-approved restore window. ห้ามแก้ migration เดิมหรือทำ destructive cleanup.

ก่อน implementation ขอ approved read-only inventory: migration ledger, constraints/triggers, row/version counts, license/track mapping, artifact URIs+sizes+checksums, references, queue states. หลังเปลี่ยนต้องเปรียบเทียบ counts และ bytes ไม่ใช่เฉพาะ schema. ไม่มี persistent verification ใน review นี้.

Regression gates: offline isolated auth/privacy/file/path tests; real isolated PostgreSQL migration+immutability+restore tests; legacy API/null payload contracts; artifact package verification; historical records read compatibility; UI raw-vs-parsed/provenance; showcase backend read-only/network-deny. ห้ามรัน full suite ที่อ่าน secrets/network ก่อน isolate (R30). No paid APIs/GPU/publication.
