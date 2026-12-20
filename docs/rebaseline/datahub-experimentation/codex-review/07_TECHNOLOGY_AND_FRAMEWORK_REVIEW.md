# Codex Independent Technical Review

วันที่ 2026-12-20 | Branch `feat/ollama-fineturne` | HEAD `74bd87aded4b90fbccc91d7cdc1fd9e2a6e37709`

เป็น repository-fit assessment ไม่ใช่ latest-version/CVE/provider availability certification; ไม่มี dependency installation.

| Technology | Decision | Evidence / benefit / cost / alternative |
|---|---|---|
| Next.js/NestJS/FastAPI | RETAIN | frontend pages, app.module.ts:24-40, main.py:5-55 มีแล้ว; rewrite เพิ่ม migration/security/regression cost |
| PostgreSQL/Prisma | RETAIN | schema:531-579 มี config/history; JSON-first เทียบ additive tables ก่อนเพิ่ม schema |
| Redis/BullMQ | RETAIN | queue.service.ts:118-197 มี cleanup จริง; ตัด stub ไม่ใช่เปลี่ยน queue stack |
| SeaweedFS S3/MinIO SDK | RETAIN | compose:47-59; ห้ามเข้าใจผิดว่าต้องย้าย server เป็น MinIO; durable package manual transfer เป็นทางเลือกง่าย |
| Unsloth/PyTorch/PEFT/QLoRA | RETAIN conditional | worker:483-549 ใช้แล้ว; pin/record compatible versions/revisions และ validate per family; ยังไม่ GPU-certified |
| Hugging Face | RETAIN download; OPTIONAL metadata/token | worker:483-493; gated access/token ต้อง server-side ไม่ log; metadata ไม่แทน license approval |
| Colab | OPTIONAL compute | launcher:31-32 Drive optional, worker:558-577 local artifacts; showcase ไม่ต้องพึ่ง live session |
| MLflow | RETAIN; integration improvement OPTIONAL | export/mlflow.service.ts:1-210, compose:72 มีแล้ว; DB เป็น source of truth; named experiments ไม่ใช่ server upgrade |
| LangChain/LangGraph/LangSmith | NOT REQUIRED | CI:50-65 guard/existing providers; ไม่มี demonstrated gap ที่คุ้ม integration/maintenance/egress cost |
| Rust/Kubernetes/new MLOps services | REJECT for this rebaseline | existing stack แยกบริการอยู่แล้ว; ไม่มี measured bottleneck รองรับ rewrite |
| Chart dependency | OPTIONAL | /datasets มี data/views แล้ว; prototype existing SVG ก่อน; ประเมิน accessibility/print/bundle/maintenance ก่อนอนุมัติ library |
| Merged Safetensors/HF publishing | DEFER / OPTIONAL | adapter/GGUF path worker:558-577 มีอยู่; เพิ่ม RAM/license/security workload; manual package เพียงพอ minimum |

Cloud Gemini IDs ยัง UNVERIFIED (R28) ไม่ฟันธงว่า invalid จากชื่อ. การตรวจ official provider docs/entitlement ต้องทำก่อนเปิดใช้จริง; review นี้ไม่ trigger API และไม่เสนอ replacement IDs.
