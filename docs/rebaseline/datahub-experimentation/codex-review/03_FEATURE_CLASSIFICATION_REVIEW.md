# Codex Independent Technical Review

วันที่ 2026-12-20 | Branch `feat/ollama-fineturne` | HEAD `74bd87aded4b90fbccc91d7cdc1fd9e2a6e37709`

ใช้ R21–R24 เป็น dependency findings; ไม่อนุมัติ removal อัตโนมัติ.

| Original feature | Revised classification | Dependency / regression gate |
|---|---|---|
| 24 Model registry/gates | SIMPLIFY wording + IMPROVE integrity | training.service.ts:475-515 รับ manual piiScanPassed; :1016-1075 artifact/consent gates; คง ModelVersion/enum/history/API |
| 25 Four exports | KEEP implementations; SIMPLIFY UI | core-bundle-export.service.ts:164-262 และ spec/module/controller มีผู้ใช้; export แต่ละชนิดมี schema/license semantics ต่างกัน |
| 26 datasets/navigation | SIMPLIFY incrementally | datasets/page.tsx:208-445 API/state consumers; เก็บ tabs/URL/API และ browser characterization ก่อนแยก |
| 27 LLM/auth helpers | IMPROVE security; SIMPLIFY หลัง contracts | llm_extractor.py:119-141 / worker:92-99 / jwt guard:94-104; ห้ามรวม privilege ต่างชนิดเป็น key เดียว |
| 28 Compose/queues | IMPROVE | compose:47-89 storage/MLflow/credentials; queue.service.ts:118-143 ไม่ใช่เหตุให้ถอด Redis ทั้งตัว |
| 29 models/active | KEEP API; DEPRECATE production framing | training.controller.ts:111-117; ไม่มี proof ว่ามี external caller หรือไม่มี ต้อง owner inventory |
| 30 legacy synthetic/jobs | DEPRECATE candidate pending parity | synthetic.service.ts:545-699 และ specs; คง SyntheticJob records/routes จนตรวจ clients/export/data differences |
| 31 bundle rollback | SIMPLIFY wording | core-bundle-export.service.ts:227-262 ตั้ง DEPRECATED; คง export/archive function/spec/history |
| 32 stub queues | REMOVE CANDIDATE conditional | enqueue methods:216-260, QueueController/metrics/spec และ persisted jobs ต้อง inventory; ห้ามแตะ consent cleanup |
| 33 dead nav/sample state | REMOVE CANDIDATE เฉพาะ symbol | navigation.ts:59 เป็นต้นไป; consent:66-72 unused แยกจาก vaultData:715-731; ตรวจ imports/tests ก่อนลบ |
| 34 unused frontend deps | REMOVE CANDIDATE conditional | package.json และ source import search ยังไม่พอรับรอง tool/config consumers ทั้งหมด; human approval + build gate |
| 35 QUEUED export stub | IMPROVE | authentic-export-eligibility.service.ts:205-245, schema.prisma:1157 เป็นต้นไป audit/FK/history; ไม่ลบตาราง/แถว |

KEEP dataset/license/consent/taxonomy/existing training/export. IMPROVE provenance/evaluation/security. ADD CANDIDATE เฉพาะ minimal persisted benchmark record/profile/showcase/report. OUT OF SCOPE automatic production serving/deployment/shared DB/retraining infrastructure. ไม่สร้างโมดูลใหม่เพียงเพื่อให้ชื่อเหมือน target diagram.

ยังขาด live queue inventory, unknown external consumers, historical DB rows และ regression execution จึง reject unconditional removal ทุกข้อ. Source tests เป็น dependency evidence ไม่ใช่ runtime pass proof.
