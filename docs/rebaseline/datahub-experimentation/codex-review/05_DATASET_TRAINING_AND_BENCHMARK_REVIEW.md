# Codex Independent Technical Review

วันที่ 2026-12-20 | Branch `feat/ollama-fineturne` | HEAD `74bd87aded4b90fbccc91d7cdc1fd9e2a6e37709`

R09–R17 เป็นหลักฐาน/ข้อแก้ไขหลัก.

| Model | Exact configured repository ID | Evidence level |
|---|---|---|
| Typhoon2 8B | scb10x/llama3.1-typhoon2-8b-instruct | implemented selection/template routing; GPU compatibility unverified |
| Llama3.1 8B | unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit | implemented shared QLoRA path; GPU execution unverified |
| Qwen2.5 7B | unsloth/Qwen2.5-7B-Instruct-bnb-4bit | implemented shared path/alias; GPU execution unverified |
| Gemma2 9B | unsloth/gemma-2-9b-it-bnb-4bit | native tokenizer checks implemented; actual tokenizer/runtime unverified |

Evidence: base_models.py:7-28, gpu_training_worker.py:213-316,483-503. ไม่มี pinned revision ใน load call. Historical reported support ไม่ใช่ tested support. ไม่รัน GPU หรือ download model. Gemma3 มี catalog entry แต่เป็น optional scope ไม่ควรขยาย minimum acceptance โดยไม่อนุมัติ.

Worker default context2048, 4bit, 7 projection targets, seed42 และ dropout override ต้องเก็บ effective config; VRAM catalog16/24GB เป็น estimate. EOS/padding ตรวจตาม model-native termination ไม่ append EOS แบบเดียวทุก family. save_strategy=no มี final adapter และ optional GGUF ไม่มีหลักฐาน durable S3 upload/resume checkpoints ครบวงจร (R14).

Training callback รับ train_loss แต่ไม่รับ eval-only logs; ไม่มี eval_dataset (R13). ต้องใช้ frozen train/val/test artifacts แยกกันจริง พร้อม group/near-duplicate leakage audit; hash split ไม่รับรอง semantic independence. Corpus44,296 คือ original manifest claim ไม่ใช่ recount/live DB measurement.

Benchmark ต้องมี model+tokenizer revision, adapter hash, dataset/split hash, prompt/template versions, decoding/effective config, hardware/runtime, raw outputs/errors/token counts/timing definitions. แยก cold/warm, synchronize GPU timing, randomized/paired run order และ concurrency คงที่. N>=3 ใช้ smoke variability ได้ แต่ P95 ต้องกำหนด sample size/uncertainty. TTFT วัดผ่าน streaming event; throughput ต่าง tokenizer ไม่เทียบโดยตรงโดยไม่อธิบาย.

แยก question generation / Thai quality / technical correctness / evidence grounding / rubric agreement / schema compliance. training_runner.py:886-951 ให้ quality proxy ไม่ใช่ rubric accuracy. Expert metrics คำนวณเฉพาะ valid labeled pairs พร้อม rubric scale, reviewer provenance, sample count, missing labels, calibration/test separation; QWK ต้อง ordinal category definition. ห้ามใช้ generated labels เป็น expert truth.

Historical latency คง MANUALLY_REPORTED / incomplete provenance หรือซ่อน; ไม่ insert เป็น newly measured. Training duration/TTFT/TPS/P50/P95/resource ที่ไม่มีให้ UNAVAILABLE; json.loads success ไม่ใช่ full schema compliance; retrieved source count ไม่ใช่ grounding proof. สรุปผล scientific claims ต้องรอ measurement bundle ไม่ใช่แค่ dashboard.
