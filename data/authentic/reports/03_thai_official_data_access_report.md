# 03. Thai Official Data Access Report & Formal Agency Request Checklists

**Report Date:** 2026-12-06  
**Scope:** Authentic Thai-language occupational standards, competency frameworks, interview assessment manuals, and higher education registries for **InterviewX DataHub**  
**Policy Rule:** Government publication in Thailand does **NOT** automatically imply unrestricted commercial reuse. Each dataset and document has been audited individually.

---

## 1. Live Verification Summary of Thai Official Sources

| Source ID | Agency | Dataset / Material | Format | Verified License / Legal Status (2026-12-06) | Commercial Eligibility | Pipeline Decision |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| `SRC-A-TPQI-DATAGO-QUAL` | สถาบันคุณวุฒิวิชาชีพ (องค์การมหาชน) — **TPQI** | มาตรฐานคุณวุฒิวิชาชีพ จำแนกตาม สาขาวิชาชีพ, สาขา/สายงาน, อาชีพ, ชั้นคุณวุฒิวิชาชีพ (`opendata_standards_20220524.csv`) | CSV (`data.go.th`) | **DGA Thailand G1: Creative Commons Attributions (`qualification`)** & **G0: Open Data Common (`qualification1`)**. Live CKAN metadata checked; zero PII verified. *(Note: `license_url` field is null in CKAN; governed by DGA Data Governance Standard G0/G1 definitions permitting reuse with attribution).* | **`true`** *(Attribution mandatory; confirm version on renewal)* | **APPROVED — Downloaded to Track A** |
| `SRC-A-TPQI-NET-PDF-API` | สถาบันคุณวุฒิวิชาชีพ (องค์การมหาชน) — **TPQI** | รายละเอียดหน่วยสมรรถนะ / เกณฑ์การปฏิบัติงานบน `tpqi-net.tpqi.go.th` (PDFs) และบริการเชื่อมโยงข้อมูล **TPQI API** | PDF / REST API | Website policy & agency copyright notice apply; API requires official Client Key/Token approval. Commercial LLM/RAG reuse **not** confirmed on public PDFs. | **`false`** *(Pending Review)* | **HELD — Do NOT download** |
| `SRC-C-OCSC-TH` | สำนักงาน ก.พ. — **OCSC** | *คู่มือการประเมินความเหมาะสมด้วยวิธีการสัมภาษณ์* และ *คู่มือสมรรถนะหลัก (Core Competencies)* (`ocsc.go.th`) | PDF | **Copyright © OCSC.** Under Thailand Copyright Act B.E. 2537 § 7(3), official regulations/announcements are exempt from copyright, **but authored assessment/training manuals** remain protected as literary works under § 14 and website Terms of Use restrict unauthorized commercial use. | **`false`** *(Pending Review)* | **HELD — Do NOT download** |
| `SRC-A-MHESI-UNIV` | กระทรวงการอุดมศึกษา วิทยาศาสตร์ วิจัยและนวัตกรรม — **MHESI (อว.)** | รายชื่อ/จำนวนสถาบันอุดมศึกษา และสถิตินักศึกษา (`univ_uni_11_03`, `univ_uni_11_05`, `univ_std_11_01` บน `data.mhesi.go.th` & `data.go.th`) | CSV / XLSX / API | Live CKAN API query confirmed **`license_id: "License not specified"`** and **`license_url: null`** across all inspected datasets. | **`false`** *(Pending Review)* | **HELD — Do NOT download** |
| `SRC-A-NSO-TSCO` | สำนักงานสถิติแห่งชาติ — **NSO** | *การจัดประเภทอาชีพตามมาตรฐานสากล ฉบับแปลจาก ISCO-08* (Thai ISCO-08 / TSCO) | PDF / Print | No machine-readable open-licensed CSV/XLSX table published on `data.go.th` as of 2026-12-06; book publication reuse terms unclear. | **`false`** *(Pending Review)* | **HELD — Do NOT download** |
| *(Excluded PII Tables)* | TPQI / OCSC on `data.go.th` | `examiner1` (รายชื่อเจ้าหน้าที่สอบ), `assessor1` (รายชื่อผู้ตรวจประเมิน), `ds01`/`ds02` (รายชื่อผู้สมัครสอบ) | CSV / PDF | Even where tagged `Open Data Common`, these contain **personal names of individuals (PII)** and are irrelevant to occupational/competency taxonomies. | **`false`** *(Privacy Exclusion)* | **EXCLUDED — PDPA/Zero-PII Gate** |

---

## 2. Unavailable Authentic Thai Interview Data (Honest Gap Report)

As of `2026-12-06`, the following Thai-language authentic datasets are **publicly unavailable** and will **NOT** be fabricated with AI:
- Authentic Thai human job interview transcripts with human rubric scores
- Authentic Thai STAR-method behavioral interview answers annotated by HR assessors
- Authentic Thai university admissions and scholarship interview transcripts & official scoring sheets

---

## 3. Formal Official Data-Request Checklists

### 3.1 Checklist A — TPQI API & Occupational Standards Detailed Competency Clearance (สคช.)

**Target Agency:** สถาบันคุณวุฒิวิชาชีพ (องค์การมหาชน) — Thailand Professional Qualification Institute (TPQI)  
**Official Contact Channels:**
- Official correspondence / agency API integration: `saraban@tpqi.go.th`
- General inquiries / Open Data clarification: `info@tpqi.go.th`
- Phone: `02-035-4900` / Call Center `063-373-3926`
- Address: 1177 อาคารเพิร์ล แบงก์ค็อก ชั้น 14 ถนนพหลโยธิน แขวงพญาไท เขตพญาไท กรุงเทพฯ 10400

**Pre-Submission Checklist:**
- [ ] Prepare formal institutional/company letterhead request stating project scope (**InterviewX DataHub** — authentic Thai occupational competency alignment for career interview preparation).
- [ ] Request **updated post-2022 CSV/JSON export** of `opendata_standards` (current `data.go.th` file is dated `2022-05-24`) AND explicit written confirmation of exact license version (e.g., `CC BY 4.0` or `ODC-BY`) for commercial RAG/search and ML usage.
- [ ] Request **TPQI-NET / EWE API Client Key & API Manual** for structured Units of Competency (`หน่วยสมรรถนะ`), Elements of Competency (`สมรรถนะย่อย`), and Performance Criteria (`เกณฑ์การปฏิบัติงาน`).
- [ ] Confirm permitted usage scope in writing:
  - [ ] Internal storage in MinIO & PostgreSQL
  - [ ] Display/attribution in InterviewX user interface
  - [ ] Use in commercial RAG retrieval and/or LLM fine-tuning
  - [ ] Required Thai/English attribution string
- [ ] Log signed approval letter / API Terms of Service in `data/authentic/licenses/approvals/tpqi_approval.pdf` before flipping `commercial_allowed` to `true`.

---

### 3.2 Checklist B — OCSC Interview Assessment & Core Competency Manuals Clearance (สำนักงาน ก.พ.)

**Target Agency:** สำนักงานคณะกรรมการข้าราชการพลเรือน (สำนักงาน ก.พ.) — Office of the Civil Service Commission (OCSC)  
**Target Division:** ศูนย์สรรหาและเลือกสรร (กลุ่มงานเครื่องมือประเมินบุคคล) / สำนักมาตรฐานวินัยและสมรรถนะ  
**Portal:** `https://www.ocsc.go.th`

**Pre-Submission Checklist:**
- [ ] Specify exact documents requested:
  1. *คู่มือการประเมินความเหมาะสมด้วยวิธีการสัมภาษณ์*
  2. *คู่มือสมรรถนะหลัก (Core Competencies)* และ *คู่มือสมรรถนะทางการบริหาร / เฉพาะสายงาน*
- [ ] Request explicit written copyright permission clarifying:
  - [ ] Whether InterviewX may archive the verbatim PDFs and index competency definitions/rubric criteria for **non-commercial research** (`Track B`) and/or **commercial InterviewX SaaS** (`Track A`).
  - [ ] Exact attribution wording and non-endorsement disclaimer required by OCSC.
  - [ ] Confirmation that no active/confidential civil service exam question items are requested (only public published assessment framework & competency guidelines).
- [ ] Store written reply in `data/authentic/licenses/approvals/ocsc_approval.pdf` prior to any download or ingestion.

---

### 3.3 Checklist C — MHESI (`data.mhesi.go.th`) & NSO (`nso.go.th`) License Clarification

- [ ] **MHESI (สำนักงานปลัดกระทรวง อว.):** Contact Open Data administrator via `data.mhesi.go.th` to clarify why `univ_uni_11_03` (*รายชื่อสถาบันอุดมศึกษา*) carries `License not specified` and request confirmation of DGA `G0 Open Data Common` or `CC BY 4.0` status.
- [ ] **NSO (สำนักงานสถิติแห่งชาติ):** Request machine-readable CSV/XLSX table of the official Thai ISCO-08 occupational classification (*การจัดประเภทอาชีพตามมาตรฐานสากล*) along with explicit open-data license terms (DGA G0/G1 or CC BY 4.0).
