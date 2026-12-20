# 09 — Evaluation Dataset & Benchmark Contracts (Design Specification — Implementation Deferred to Stage 4)

> **Workstream Classification:** **`DEFER_TO_STAGE_4`** *(ตาม Approved Roadmap `06_FINAL_APPROVAL_CHECKLIST.md:22`)*  
> **Approved Human Decisions Grounding (`06_FINAL_APPROVAL_CHECKLIST.md:14`):**
> - **`UD-03` = `APPROVED`:** Rubric Version = **`v1.3` — 5 Dimensions** (`Relevance`, `Structure`, `Logic`, `Completeness`, `Technical Correctness`)
> - **`UD-05` = `APPROVED (1a+2a+3a)`:** ยืนยัน model evidence levels, แสดง historical latency ด้วยป้าย `MANUALLY_REPORTED (Incomplete Provenance)`, และกำหนดกติกา Fair Benchmark + expert-label provenance
> - **Boundary Rule:** เอกสารนี้กำหนด contract ล่วงหน้าเพื่อไม่ให้ Stage 3B ออกแบบ dataset/training ขัดกับ Stage 4 — **ห้าม implement หรือรัน Stage 4 benchmarks ใน Stage 3B!**

---

## 1. Evaluation Dataset Contract (`EvaluationCaseContract v1.0`)

แยก **Evaluation Dataset** ออกจาก **Training Dataset** อย่างเด็ดขาด (ใช้ `splits/test.jsonl` หรือ `DS06` frozen evaluation cases เท่านั้น):

| Field | Type / Policy | Mandatory Rule |
|---|---|---|
| `eval_case_id` | `string` (stable UUID/slug) | Immutable identifier สำหรับ paired comparison ข้ามทุกโมเดล |
| `eval_dataset_version` | `string` + `sha256` | ต้องอ้างอิง frozen snapshot ที่ตรวจสอบแฮชได้ |
| `job_profile_id` | `string` (`prof-swe-intern-v1.3`) | ผูกกับ Single Job Profile ที่อนุมัติ |
| `interview_question` | `string` (TH/EN) | คำถามสัมภาษณ์ที่ไม่อยู่ใน `train` split |
| `candidate_answer` | `string` (TH/EN) | คำตอบผู้สมัคร (synthetic หรือ anonymized authorized) |
| `rubric_version` | `string` (`v1.3-5dim`) | ระบุเวอร์ชัน rubric ชัดเจน (`Relevance`, `Structure`, `Logic`, `Completeness`, `Technical Correctness`) |
| `expected_dimensions` | `string[5]` + `score_scale` (`1..5` หรือ `0..100`) | ต้องระบุ scale และนิยาม ordinal category ทุกครั้ง |
| `reference_labels` | `object \| null` | **Fail-Closed:** หากไม่มี human expert label ให้เป็น `null` — **ห้ามนำ LLM-generated labels มาสวมรอยเป็น `HUMAN_EXPERT` ground truth!** |
| `annotation_provenance` | `HUMAN_EXPERT \| RUBRIC_CURATED \| UNAVAILABLE` | ต้องระบุ reviewer ID/role (ไม่ใช่ creator ตาม SoD) และวันที่ตรวจ |
| `evidence_references` | `string[]` | ข้อความอ้างอิงจาก `candidate_answer` ที่ใช้ประกอบการให้คะแนน |
| `expected_output_schema` | JSON Schema version ref | ใช้ตรวจ full schema compliance (ไม่ใช่แค่ `json.loads()` ผ่าน) |
| `evaluation_eligibility` | `boolean` | `true` เฉพาะรายการที่ผ่าน Zero-PII check และ zero leakage กับ `train` split |

---

## 2. การแยก Metric Categories & Benchmark Contracts (`R15`, `R16`, `R17`)

### 2.1 การแยก Proxy Metric ออกจาก Expert Agreement (`R15`)
- **Heuristic Quality Proxy (Stage 4 rename จาก `training_runner.py:886-951` `sample_score`):** วัดเฉพาะความยาวคำตอบ, valid JSON syntax, และ Zero-PII — **ห้ามรายงานเป็น rubric accuracy**
- **Task-Specific Quality Dimensions (Stage 4):** Thai language quality, job relevance, technical correctness, rubric adherence, evidence grounding, full JSON/schema compliance, hallucination rate (ต้องมีนิยามวิธีตรวจชัดเจน)
- **Expert Agreement Statistical Metrics (`MAE`, `RMSE`, `Pearson r`, `Spearman rho`, `QWK`):**
  - คำนวณได้ **เฉพาะเมื่อมี valid `HUMAN_EXPERT` reference labels** + ระบุ `rubric_scale`, `sample_count`, `missing_label_count`, calibration/test separation และ ordinal categories (สำหรับ QWK)
  - หากไม่มี valid expert labels ต้องคืน **`NOT_EVALUATED` / `UNAVAILABLE`** แบบ fail-closed

### 2.2 Fair Benchmark Execution Contract (`R16`, `R17`)
- **Required Reproducibility Bundle Fields:** `model_id`, `model_revision`, `tokenizer_revision`, `adapter_sha256`, `dataset_version`, `split_sha256`, `prompt_template_version`, `effective_decoding_config`, `hardware_runtime`, `raw_outputs`, `errors`, `token_counts`, `timing_definitions`.
- **Execution Fairness Controls:** แยก `cold` vs `warm` runs, paired prompt set เดียวกันสำหรับ Base Model vs Fine-Tuned Model, randomized run order, fixed concurrency, GPU synchronization ก่อนจับเวลา.
- **Sample-Size Honesty:** `N >= 3` ใช้ได้เฉพาะ smoke variability — ห้ามรายงาน P95 หรือความมีนัยสำคัญทางสถิติโดยไม่มี sample-size specification และ uncertainty intervals.
- **Speed vs Quality Honesty:**
  - `TTFT` (Time to First Token) ต้องวัดผ่าน streaming event จริง (หากไม่มี streaming ให้แสดง `UNAVAILABLE`).
  - `Tokens/sec` ข้ามโมเดลที่ใช้ tokenizer ต่างกันต้องแนบ tokenizer fertility caveat.
  - **ห้ามกล่าวอ้างว่าการตอบเร็วกว่า (lower latency / higher TPS) พิสูจน์ว่าคุณภาพคำตอบสูงกว่า**
- **Provenance Badges (Mandatory UI & Report Tags):** `MEASURED`, `MANUALLY_REPORTED (Incomplete Provenance)`, `DEMONSTRATION`, `UNAVAILABLE`, `NOT_EVALUATED`.
