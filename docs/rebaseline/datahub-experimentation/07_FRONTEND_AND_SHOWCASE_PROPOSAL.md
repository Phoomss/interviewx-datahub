# 07 — Frontend and Academic Showcase Proposal

> **วัตถุประสงค์:** ปรับปรุง Frontend Studio (`apps/frontend/`) ให้สนับสนุนการทดลอง AI และการนำเสนอผลงานต่อคณะกรรมการและอาจารย์ที่ปรึกษา (Academic Showcase) โดยรักษา Design System เดิม, แก้ไขข้อมูลปลอม/fallback ที่คลาดเคลื่อน, แยกหน้า Monolith `/datasets` 1,796 บรรทัด, และเสนอ Read-Only Showcase Mode (Section 13)  
> **แผนภาพที่รวมในเอกสารนี้:** Diagram 10 (Showcase Mode Workflow)

---

## 1. สรุปประเด็นที่ต้องแก้ไขใน Frontend ปัจจุบัน (Confirmed from Stage 1 Audit)

| ปัญหาที่ยืนยัน | ไฟล์ & บรรทัด | ผลกระทบต่อผู้ทดลอง / คณะกรรมการ | แนวทางแก้ไขใน Stage 5 |
|---|---|---|---|
| หน้า `/` ติดป้าย `/datasets` ว่า `"Deferred MVP"` และเขียน `"Rubric 5 มิติ"` ขัดกับ `domain-scope.ts` (`4 มิติ`) | `apps/frontend/src/app/page.tsx:35,136-144` | สร้างความสับสนให้กรรมการว่าฟีเจอร์ทดลองยังไม่ได้ทำ | ปรับข้อความให้สอดคล้องกับ Target Scope และดึงนิยามจาก Single Job Experiment Profile |
| `datasets/page.tsx` เป็น Monolith 1,796 บรรทัด + 35 `useState` + บั๊กหลายจุด (`isSyntheticOnly` ล็อก `true`, split > 100%, แสดง `"sha256-verified"` ปลอม, ไม่มีลิงก์ MLflow, ขาด loss curves) | `apps/frontend/src/app/datasets/page.tsx:1-1796` | บำรุงรักษายาก แสดงข้อมูลไม่ครบสำหรับการสาธิตการฝึกสอนและ benchmark | แตกเป็นคอมโพเนนต์ย่อยภายใต้ `src/components/experimentation/` และแสดง loss curves + MLflow links + real hashes |
| Fake fallbacks ที่ทำให้เข้าใจผิดว่าเป็นข้อมูลจริง (`0.98` confidence, `"candidate_resume.pdf"`, Save Draft ไม่บันทึกจริง, mock PII state ใน `/consent`) | `resumes/page.tsx:627`, `resumes/[id]/review/page.tsx:89,200`, `consent/page.tsx:66-72,437` | ผิดหลัก Honesty & Zero Fabricated Metrics | ลบ fake fallbacks ทั้งหมด แสดง `N/A` / `UNAVAILABLE` / Error state จริง และเชื่อมต่อ Save Draft หรือเอาปุ่มหลอกออก |
| ลิงก์เปิดเอกสารต้นฉบับ `401 Unauthorized` | `resumes/page.tsx:801-809` | กดดูเอกสารจากหน้า vault ไม่ได้ | เปลี่ยนมาใช้ authenticated `apiFetch` + Blob URL เหมือน `DocumentViewer.tsx:64-70` |
| ไม่มี Charting Library เลย (ทุกกราฟเป็น Tailwind `div` progress bar) และ `/analytics` แฟลชค่า `0`/`NO_DATA` ระหว่างโหลด | `apps/frontend/package.json`, `analytics/page.tsx:15,96-105` | ไม่สามารถแสดงกราฟ Training/Validation Loss, Latency Bar Charts, หรือ Metric Comparison ต่อคณะกรรมการได้ | เสนอติดตั้ง lightweight chart library (เช่น `recharts` — ผ่าน Gate G3) หรือใช้ SVG chart components + เพิ่ม loading/error skeletons |
| RBAC UI ไม่ตรงกับ Backend (`RESEARCHER`/`AUDITOR` เห็นเมนูที่ยิง API แล้วได้ 403; `AuthContext` เรียก `/auth/me` ซ้ำทุก route) | `AuthContext.tsx:71-122`, `AppShell.tsx`, `navigation.ts` (259L dead code) | ผู้ใช้กดเข้าหน้าแล้วเจอ error 403 และเกิด network request เกินจำเป็น | ลบ dead code `NAVIGATION_CATEGORIES`, รวม Single Source of Truth สำหรับ Role Config, เพิ่ม route/action guards และแก้ `AuthContext` dependency array |
| Accessibility & Mobile overflow | Inline modals ขาด `role="dialog"` / Escape key; tables ขาด `overflow-x-auto` | ใช้งานยากบนจอเล็กและขาดมาตรฐาน a11y | ใช้ Shared Accessible Modal component + `overflow-x-auto` wrapper + ผูก `<label htmlFor>` |

---

## 2. โครงสร้างหน้าจอเป้าหมาย (Reuse Existing Routes — ไม่รื้อทิ้ง)

| Route / Workspace | บทบาทเป้าหมาย (Target Module) | การปรับปรุงหลัก |
|---|---|---|
| `/` | **Overview Dashboard** | แสดง KPI จริงจาก DB (Total Datasets แยก Authentic/Synthetic/Versions, Total Experiments, Base/Fine-tuned Models, Completed/Failed Jobs, Latest Benchmark Summary, Selected Candidates, Resource/Duration ที่วัดจริง); ลบค่า hardcode `"BullMQ 4 คิวงาน"` และป้าย `"Deferred MVP"` |
| `/synthetic`, `/resumes`, `/quality`, `/taxonomy` | **Dataset Lab** | คง 4 หน้าเดิมที่ทำงานได้ดี; เพิ่ม Profile Banner แสดง Active Single Job Experiment Profile; เชื่อมปุ่ม export ให้เห็นขอบเขตชัดเจนระหว่าง Training Export vs 7-File Core Bundle vs 5 AI Profiles |
| `/datasets` *(Modular Tabs หรือ Sub-routes)* | **Training Lab, Model Playground, Benchmark Lab, Experiment History, Model Artifacts** | แยกไฟล์ 1,796 บรรทัดออกเป็น 5 โมดูลย่อยชัดเจน พร้อม: Training/Validation Loss Charts, Effective Hyperparameters, Side-by-Side Comparison, Benchmark Leaderboard + Provenance Badges, Artifact Checksum & Download |
| `/quality` *(+ Evaluation Lab Panel)* | **Evaluation Lab** | เพิ่มส่วน **Task-Specific Model Evaluation** เชื่อมกับ NestJS proxy ของ `/api/v1/interview/evaluate` และแสดงคะแนนแยกตามภารกิจ (Question Gen ≠ Rubric Scoring) พร้อม `NOT_EVALUATED` เมื่อไม่มี expert labels |
| `/analytics` | **Experiment & Dataset Analytics** | เพิ่มกราฟจริง (Dataset Composition, Diversity Trends, Latency/Throughput), แก้ loading/error state, เปิดสิทธิ์ `AUDITOR` ดู Audit Logs และทำให้ `"View Diff JSON"` เปิด modal ได้จริง |
| `/consent` | **PDPA & Privacy Governance** | ลบ dead mock PII state, แก้ fallback `1 ฉบับ`, เพิ่ม empty/loading states |
| `/settings` *(New — ADD CANDIDATE)* | **Settings & Experiment Defaults** | แสดงสถานะการเชื่อมต่อ Provider (OpenAI, Gemini, Ollama, Colab Worker, HF Hub, SeaweedFS, MLflow) เป็นสถานะ `Configured / Offline` เท่านั้น (**Zero Secrets**), พร้อมตั้งค่า Experiment Profile / Training / Benchmark defaults |
| `/showcase` *(หรือ Global Toggle)* | **Read-Only Academic Showcase Mode** | มุมมองนำเสนอกรรมการโดยเฉพาะ ตอบคำถามครบ 10 ข้อของ Section 13 โดยไม่ต้องรัน GPU/Colab/Paid APIs |

---

## 3. การออกแบบ 10 คำถามหลักสำหรับการนำเสนอต่อคณะกรรมการ (Committee Showcase Narrative — Section 13)

Showcase Mode และหน้า Experiment Detail จะถูกออกแบบให้ตอบคำถามทั้ง 10 ข้อได้ตามลำดับอย่างเป็นธรรมชาติ:
1. **What data was used?** → แสดง Dataset Version, Authentic vs Synthetic composition chart, Track A license badges, Split sizes (train/val/test) และ SHA-256 hash
2. **Which model was selected?** → แสดง Model Card ของผู้สมัคร (เช่น Typhoon 2 8B) พร้อม HF Repo ID, Revision SHA และเหตุผลการคัดเลือก
3. **How was the model trained?** → แสดง Method (4-bit QLoRA / Unsloth), Target Modules, Chat Template ที่ใช้จริง, และ Hardware Environment
4. **Which hyperparameters were used?** → ตาราง Effective Hyperparameters (`lr`, `epochs`, `batch_size`, `grad_accum`, `lora_r`, `lora_alpha`, `lora_dropout`, `max_seq_length`, `seed`)
5. **How did training progress?** → กราฟ **Training Loss** และ **Validation Loss** ตาม step/epoch พร้อม Training Duration และ Peak VRAM (หรือแสดง `UNAVAILABLE` หาก run เก่าไม่มีข้อมูล)
6. **How did the base model perform?** → ผลลัพธ์และเมตริกของ Base Model (Raw Output + Parsed Output + Latency + Output Tokens + Quality/Schema Metrics)
7. **How did the fine-tuned model perform?** → ผลลัพธ์และเมตริกของ Fine-Tuned Model ภายใต้ prompt และ decoding parameters เดียวกัน
8. **How do different models compare?** → **Multi-Model Comparison Table & Charts** (Typhoon 2 8B, Llama 3.1 8B, Qwen 2.5 7B, Gemma 2 9B) แยกแท็บ/ป้ายชัดเจนระหว่าง `MEASURED` กับ `MANUALLY_REPORTED (Historical)`
9. **Why was a model selected?** → สรุป trade-off แบบโปร่งใส (คุณภาพภาษาไทย + Structured Output Compliance + Throughput + Latency — ไม่ตัดสินด้วย latency อย่างเดียว)
10. **What limitations remain?** → กล่อง **Known Limitations & Threats to Validity** (เช่น จำนวน expert-labeled pairs, เงื่อนไข hardware, ช่องว่าง historical provenance)

---

## 4. ข้อเสนอ Side-by-Side Comparison & Dashboard Visualization (Section 13.1–13.2)

### 4.1 Dashboard Visualization
- **กราฟที่เสนอ:** Training Loss Line Chart, Validation Loss Line Chart, Base vs Fine-Tuned Latency & Throughput (Tokens/sec) Grouped Bar Chart, Dataset Composition Donut/Bar Chart (Authentic Track A vs Synthetic vs DS01–DS06), Evaluation Metric Radar/Bar Comparison, Experiment Timeline
- **การตัดสินใจเรื่อง Chart Library (ต้องขออนุมัติ Gate G3):**
  - **ตัวเลือก A (แนะนำ):** เพิ่ม `recharts` (React-native, lightweight, responsive, รองรับ SVG print export ได้ดี) ควบคู่การลบ unused deps (`@tanstack/react-table`, `react-hook-form`) เพื่อไม่ให้ bundle โตเกินจำเป็น
  - **ตัวเลือก B (Zero New Deps):** สร้าง Custom Responsive SVG Chart Components ภายใน `apps/frontend/src/components/charts/` (ไม่เพิ่ม dependency เลย แต่พัฒนาและดูแลกราฟซับซ้อนยากกว่า)

### 4.2 Side-by-Side Model Comparison View
ให้ผู้ทดลองส่ง Test Input เดียวกันไปยังโมเดลที่เลือก (2–4 รุ่นพร้อมกัน หรือ Base vs Fine-tuned) และแสดงการ์ดเคียงข้างกันพร้อมฟิลด์บังคับครบทั้ง 11 รายการตาม Section 13.2:
- `Model Name` & `Model Version` / `Revision`
- `Base` vs `Fine-Tuned` Badge
- `Prompt` (System + User Prompt)
- `Raw Response` (แสดงดิบไม่แก้เงียบๆ) + Toggle ดู `Parsed Structured Response`
- `Response Latency (ms)` + `TTFT` + `Tokens/sec`
- `Input / Output Token Count`
- `Evaluation Result` (Schema Compliance, Rubric/Evidence Check หรือ `NOT_EVALUATED`)
- `Error Status` (Explicit error banner หาก fail)
- `Experiment Configuration` (Temp, Top-P, Max Tokens, Quantization, Chat Template)

---

## 5. ข้อเสนอ Read-Only Showcase Mode & Experiment Reports (Section 13.3 & 7.9)

### 5.1 Read-Only Showcase Mode
- **เงื่อนไขการทำงาน:** ทำงานได้ 100% จากข้อมูลที่บันทึกอยู่ใน PostgreSQL + SeaweedFS/MinIO **โดยไม่ต้องเปิด GPU, ไม่ต้องต่อ Google Colab, ไม่ต้องรัน training job ใหม่, ไม่ต้องยิง paid API, และไม่ต้องต่อ InterviewX**
- **ความซื่อสัตย์ของข้อมูล:**
  - แสดงแบนเนอร์ชัดเจน: `"READ-ONLY SHOWCASE MODE — Displaying Persisted Experiment Records (No Live GPU / Paid API Execution)"`
  - ปิดซ่อนปุ่ม mutating/costly ทั้งหมด (`Trigger Training`, `Run Live Benchmark`, `Delete`, `Clear`, `Promote`)
  - ทุกการ์ดผลลัพธ์ต้องติด Data Provenance Badge (`MEASURED`, `IMPORTED_HISTORICAL`, `MANUALLY_REPORTED`, `UNAVAILABLE`)
  - **ห้ามจำลอง animation "กำลังรัน inference/training" ปลอม** เพื่อหลอกว่ากำลังรันจริง

### 5.2 Experiment Reports Export (Section 7.9)
- ต่อยอดแนวทาง Markdown Dataset Card ที่มีอยู่แล้วใน `CoverageAndExportService` (`MultidimensionalHubPanel.tsx:882`)
- รองรับ **4 รูปแบบ:**
  1. **Markdown (`.md`)** — สำหรับแนบใน Git/เอกสารวิจัย
  2. **JSON (`.json`)** — machine-readable พร้อม manifest & SHA-256
  3. **CSV (`.csv`)** — ตารางผลเปรียบเทียบ benchmark สำหรับวิเคราะห์ต่อใน Excel/Python
  4. **Printable Report (`window.print()` + `@media print` CSS)** — สำหรับพิมพ์เป็น PDF ส่งคณะกรรมการโดยไม่ต้องติดตั้ง headless browser หนักๆ บน server

---

## 6. Diagram 10 — Showcase Mode Workflow

```mermaid
flowchart TD
    User["Committee / Advisor / Team Presenter"]
    Toggle["Activate Read-Only Showcase Mode\n(Header Toggle or /showcase Route)"]
    Guard["UI Read-Only Lock\nDisable All Training, Paid API,\nMutation & Delete Triggers"]
    Fetch["Fetch Persisted Snapshots from NestJS\n(PostgreSQL + SeaweedFS Artifacts Only;\nZero Colab / Zero OpenAI-Gemini Calls)"]
    Tag{"Inspect Record\nProvenance Tag"}
    Measured["Display MEASURED Badge\n(Full Fair Benchmark Manifest &\nTraining/Validation Loss Curves)"]
    Historical["Display MANUALLY_REPORTED Badge\n(Incomplete Provenance Disclosure\nfor Historical Latency Table)"]
    Missing["Display UNAVAILABLE Badge\n(Explicit Gap — Never Fabricate 0 or Fake Data)"]
    Story["10-Step Committee Narrative View\nData -> Model -> Training -> Base vs Fine-Tuned ->\nComparison -> Selection Rationale -> Limitations"]
    Export["Export Printable / Markdown / JSON / CSV\nExperiment Report"]

    User --> Toggle --> Guard --> Fetch --> Tag
    Tag -->|"Verified Run"| Measured --> Story
    Tag -->|"Historical Reported"| Historical --> Story
    Tag -->|"Not Recorded"| Missing --> Story
    Story --> Export
```
