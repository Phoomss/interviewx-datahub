# InterviewX DataHub

> **Universal Multi-Industry & Multi-Profession Interview Dataset Generator**  
> แพลตฟอร์มบริหารจัดการ สังเคราะห์ ตรวจสอบคุณภาพ และเตรียมชุดข้อมูลสัมภาษณ์ระดับสากล สำหรับการพัฒนาและฝึกสอนโมเดลภาษาขนาดใหญ่ (InterviewX LLM)

[![Pipeline Status](https://img.shields.io/badge/InterviewX%20LLM-Training%20Pipeline%20Ready-success?style=for-the-badge&logo=rocket)](https://github.com/Phoomss/interviewx-datahub)
[![Platform Design](https://img.shields.io/badge/Platform%20Design-Decoupled%20Microservices-indigo?style=for-the-badge&logo=docker)](https://github.com/Phoomss/interviewx-datahub)
[![Fintech & Industry](https://img.shields.io/badge/Fintech%20%26%20Industry-15%20Industries%20%E2%80%A2%2080%2B%20Professions-blue?style=for-the-badge&logo=cashapp)](https://github.com/Phoomss/interviewx-datahub)
[![AI/NLP](https://img.shields.io/badge/AI%2FNLP-FastAPI%20%E2%80%A2%20Pydantic%20v2%20%E2%80%A2%20PyMuPDF-purple?style=for-the-badge&logo=fastapi)](https://github.com/Phoomss/interviewx-datahub)
[![License](https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge)](LICENSE)

---

## สารบัญ (Table of Contents)
> 📖 **สำหรับทีมงานที่เริ่มต้นใช้งานระบบ**: อ่านคู่มือการใช้งานฉบับละเอียด (ระบบคืออะไร, แหล่งที่มาของชุดข้อมูล, ขั้นตอนการทำงานทีละหน้า) ได้ที่ [**`USER_MANUAL.md`**](USER_MANUAL.md)

1. [🎯 ภาพรวมและเป้าหมายการฝึกสอนโมเดล (Executive Summary & LLM Training Goals)](#1-ภาพรวมและเป้าหมายการฝึกสอนโมเดล-executive-summary--llm-training-goals)
2. [🏛️ Platform Design & System Architecture](#2-platform-design--system-architecture)
3. [💳 Fintech & Multi-Industry Domains](#3-fintech--multi-industry-domains)
4. [🧠 AI / NLP Intelligence & Parsing Engine](#4-ai--nlp-intelligence--parsing-engine)
5. [🔄 10 มิติชุดข้อมูลสังเคราะห์ (10 Universal Dataset Dimensions)](#5-10-มิติชุดข้อมูลสังเคราะห์-10-universal-dataset-dimensions)
6. [🔒 การกำกับดูแลความปลอดภัย, Authentic DataHub และ Zero PII Leakage Gate](#6-การกำกับดูแลความปลอดภัย-การป้องกัน-data-leakage-และ-cross-document-validation)
7. [🛠️ สแต็กเทคโนโลยี (Technology Stack)](#7-สแต็กเทคโนโลยี-technology-stack)
8. [🚀 คู่มือการติดตั้งและเปิดใช้งานระบบ (Deployment Guide)](#8-คู่มือการติดตั้งและเปิดใช้งานระบบ-deployment-guide)
9. [📡 ข้อมูลการเชื่อมต่อ API และพอร์ตบริการ (System Ports & APIs)](#9-ข้อมูลการเชื่อมต่อ-api-และพอร์ตบริการ-system-ports--apis)
10. [📜 License](#10-license)

---

## 1. 🎯 ภาพรวมและเป้าหมายการฝึกสอนโมเดล (Executive Summary & LLM Training Goals)

**InterviewX DataHub** เป็นระบบบริหารจัดการและจัดเตรียมชุดข้อมูลความเชี่ยวชาญสูง (High-Fidelity Interview & Career Dataset Pipeline) ซึ่งเป็นแกนกลางสำคัญในการพัฒนาและฝึกสอนโมเดลภาษาขนาดใหญ่ (LLM Fine-tuning & Alignment) สำหรับระบบ **InterviewX**

### 1.1 วัตถุประสงค์ในการฝึกสอนโมเดล (InterviewX LLM Training Objectives)
ชุดข้อมูลที่สังเคราะห์และจัดเตรียมผ่าน DataHub ถูกออกแบบมาเพื่อตอบโจทย์การเทรนโมเดล 4 มิติหลักของ InterviewX:
1. **AI Technical & Behavioral Interviewer**: โมเดลผู้สัมภาษณ์งานอัจฉริยะที่สามารถตั้งคำถามเชิงลึกตามสายงาน (Domain-specific Questions), วิเคราะห์คำตอบตามกรอบ STAR Method และสร้างคำถามสถานการณ์จำลอง (Scenario-based Dilemmas)
2. **Resume & Career Profile Intelligence**: โมเดลทำความเข้าใจ สกัดโครงสร้างประวัติการทำงาน วิเคราะห์ช่องว่างทางทักษะ (Skill Gap Analysis) และสรุปโปรไฟล์อย่างแม่นยำ
3. **Rubric-based Evaluation & Fair Assessment**: โมเดลประเมินผลการสัมภาษณ์อย่างเป็นกลางตามเกณฑ์ประเมินหลายมิติ (Rubrics) พร้อมให้คะแนนและระบุเหตุผลประกอบ
4. **Actionable Coaching & Feedback**: โมเดลโค้ชชิ่งและให้คำแนะนำเชิงพัฒนาการแก่ผู้สมัคร เพื่อเสริมสร้างทักษะและเตรียมความพร้อมในการสัมภาษณ์งานจริง

### 1.2 ปัญหาสำคัญที่ระบบแก้ไข (Problem Statement & Solutions)
1. **Data Scarcity for Multi-Domain LLM**: ขาดแคลนชุดข้อมูลสัมภาษณ์งานที่มีโครงสร้างมาตรฐานและความลึกเฉพาะทาง &rarr; แก้ไขด้วย **10-Dimension Universal Synthetic Engine** ที่ครอบคลุม 15 กลุ่มอุตสาหกรรม และ 80+ ตำแหน่งงาน ควบคู่กับ **Authentic DataHub** สำหรับนำเข้าข้อมูลมาตรฐานอาชีพและแนวสัมภาษณ์จริงที่ตรวจสอบลิขสิทธิ์แล้ว
2. **PII & Legal Risks (PDPA/GDPR Compliance)**: ความเสี่ยงข้อมูลส่วนบุคคลรั่วไหลสู่โมเดลฝึกสอน &rarr; สถาปัตยกรรม **PII Vault Separation (AES-256-GCM)**, **Purpose Limitation**, **Dual-Track Commercial/Research Isolation** และ **Zero PII Leakage Gate** พร้อม Regex Redaction ก่อนการ Export ข้อมูล 100%
3. **Eliminating Single-Domain Bias**: ระบบข้อมูลส่วนใหญ่มักจำกัดอยู่เพียงสาย IT &rarr; ขยายขอบเขตให้ครอบคลุมการเงิน (Fintech), การแพทย์และสาธารณสุข, วิศวกรรม, กฎหมาย, บริหารธุรกิจ และวิชาการ
4. **Data Verification Bottleneck**: ขาดกลไกตรวจสอบคุณภาพข้อมูล &rarr; พื้นที่ทำงาน **Human-in-the-Loop Side-by-side QA Review** ให้ผู้เชี่ยวชาญตรวจสอบและอนุมัติข้อมูลก่อนป้อนเข้ากระบวนการ Training

### 1.3 สถานะความพร้อมของระบบ (System Readiness)
- **Production-Grade Containerized Stack**: ทุกไมโครเซอร์วิสรันจริงและเชื่อมต่อกันสมบูรณ์ 100% ผ่าน Docker Compose
- **Data Lineage & Reproducibility**: มีระบบคำนวณ Cryptographic Hash (SHA-256) และบันทึกประวัติการ Export ทุกชุดข้อมูลลงใน **MLflow** เพื่อการติดตามการทดลองและฝึกสอนโมเดลอย่างเป็นระบบ

---

## 2. 🏛️ Platform Design & System Architecture

ระบบได้รับการออกแบบตามหลัก **Decoupled Microservice Architecture** แบ่งแยกความรับผิดชอบอย่างชัดเจนระหว่าง Core Business Logic, AI Processing และ Data Storage:

```mermaid
flowchart TD
    subgraph ClientLayer["🖥️ Frontend Client (Next.js 14 • Port 3000)"]
        UI["Universal Synthetic Studio<br/>Taxonomy Manager • Resume QA Workspace<br/>Datasets Multi-Format Export"]
    end

    subgraph APILayer["⚙️ Backend Core Gateway (NestJS 10 • Port 4000)"]
        Nest["NestJS REST API Gateway<br/>Prisma ORM • Swagger • DTO Validation"]
        Audit["Audit Logger & PII Vault Controller"]
        ExportEngine["Export Engine (JSON / CSV / XLSX / Alpaca)"]
    end

    subgraph AIEngine["🧠 AI & NLP Service (FastAPI • Port 8000)"]
        FastAPI["FastAPI Python 3.11<br/>Pydantic v2 Engine"]
        Parser["PyMuPDF & python-docx Parser"]
        Extractor["Intelligent Resume / Profile Extractor"]
        UniversalGen["7-Dimension Universal Synthetic Generator"]
    end

    subgraph DataStore["💾 Data & Artifact Storage"]
        PG[("PostgreSQL 16<br/>Structured Records, Taxonomy & Vault")]
        Redis[("Redis 7<br/>Queue & Cache")]
        MinIO[("MinIO S3<br/>Raw Documents & Export Artifacts")]
        MLflow[("MLflow 2.17<br/>Dataset Lineage & Run Tracking")]
    end

    UI -->|HTTPS / Bearer JWT| Nest
    Nest --> PG
    Nest --> Redis
    Nest --> MinIO
    Nest -->|Internal API| FastAPI
    FastAPI --> MinIO
    Nest --> MLflow
```

### แผนผังกระบวนการเตรียมและตรวจสอบข้อมูล (Data Pipeline Sequence)

```mermaid
sequenceDiagram
    autonumber
    actor User as ผู้ใช้ / Annotator
    participant Web as Next.js 14 Frontend
    participant Core as NestJS Gateway
    participant AI as FastAPI AI Engine
    participant S3 as MinIO S3 Storage
    participant DB as PostgreSQL 16
    participant ML as MLflow Tracking

    User->>Web: อัปโหลดเอกสาร PDF/DOCX หรือ สั่งสร้าง Synthetic Batch
    Web->>Core: ส่งคำขอไปยัง API Gateway
    alt Upload Real Document
        Core->>S3: จัดเก็บไฟล์ต้นฉบับใน bucket `raw-documents`
        Core->>AI: ส่งไฟล์ให้ถอดข้อความ (PyMuPDF / docx)
        AI-->>Core: ข้อมูลโครงสร้าง Profile + PII Offsets
        Core->>DB: แยกเก็บ PII ลง `pii_vault` และ Profile ลง `parsed_profiles`
    else Universal Synthetic Generation
        Core->>AI: สั่งผลิตข้อมูลสังเคราะห์ 10 มิติตาม Taxonomy
        AI-->>Core: ข้อมูลสังเคราะห์พร้อม SyntheticMetadata v2.0
        Core->>DB: บันทึกลงตาราง `dataset_records`
    end
    User->>Web: ตรวจสอบและอนุมัติแบบ Side-by-side Review
    Web->>Core: ยืนยันการรับรอง (Approve / Reject)
    User->>Web: สั่งส่งออก Dataset (JSON, CSV, XLSX, Alpaca)
    Core->>Core: ตรวจสอบผ่าน Zero PII Leakage Gate
    Core->>S3: จัดเก็บไฟล์ Dataset ใน `dataset-exports`
    Core->>ML: บันทึก SHA-256 Hash และ Lineage Run
    Core-->>Web: ดาวน์โหลดไฟล์ Dataset พร้อมใช้งาน
```

---

## 3. 💳 Multi-Industry Domains (15 กลุ่มอุตสาหกรรม)

ระบบรองรับกลุ่มอุตสาหกรรมและตำแหน่งงานอย่างครอบคลุม **15 กลุ่มอุตสาหกรรม** และ **80+ ตำแหน่งงาน** (พร้อมโครงสร้างความสัมพันธ์แบบ Many-to-Many) สามารถเพิ่มขยายตำแหน่งงานใหม่ได้แบบ Dynamic ผ่าน REST API และหน้าเว็บ `/taxonomy`:

1. **Technology & Information Technology**: Software Engineer, Frontend, Backend, Full-stack, Mobile, AI Engineer, ML Engineer, Data Scientist, Data Analyst, Data Engineer, Cybersecurity, Cloud, DevOps, System Administrator, UI/UX Designer, Product Manager, IT Project Manager, Software Architect
2. **Finance, Banking & Fintech**: Financial Analyst, Investment Analyst, Auditor, Accountant, Financial Controller, Risk Analyst, Banking Officer, Financial Advisor, FinTech Product Specialist
3. **Healthcare & Medical**: แพทย์เวชปฏิบัติ, พยาบาลวิชาชีพ, เภสัชกร, นักกายภาพบำบัด, นักเทคนิคการแพทย์, นักวิชาการสาธารณสุข, นักวิจัยการแพทย์, ผู้บริหารโรงพยาบาล
4. **Engineering & Industrial**: วิศวกรเครื่องกล, ไฟฟ้า, โยธา, อุตสาหการ, เคมี, ออโตเมชัน, QA/QC, ฝ่ายผลิต, วิศวกรโครงการ
5. **Business, Management & Marketing**: นักวิเคราะห์ธุรกิจ, พัฒนาธุรกิจ (BD), ผู้จัดการฝ่ายการตลาด, การตลาดดิจิทัล, ฝ่ายขาย, HR Business Partner, ผู้จัดการฝ่ายปฏิบัติการ, ที่ปรึกษาธุรกิจ
6. **Education & Academic**: อาจารย์มหาวิทยาลัย, นักวิจัยวิชาการ, ครูผู้สอน, ผู้บริหารสถานศึกษา, ผู้เชี่ยวชาญการออกแบบการเรียนรู้
7. **Legal, Compliance & Government**: ทนายความ, นิติกรองค์กร, เจ้าหน้าที่กำกับกฎเกณฑ์ (Compliance), นักวิเคราะห์นโยบายและแผน, ข้าราชการ, นักการทูต
8. **Creative, Design, Media & Communication**: นักออกแบบกราฟิก, UX/UI, คอนเทนต์ครีเอเตอร์, นักเขียน, นักตัดต่อวิดีโอ, ช่างภาพ, นักข่าว, ประชาสัมพันธ์ (PR), ครีเอทีฟไดเรกเตอร์
9. **Hospitality, Tourism & Service**: ผู้จัดการโรงแรม, พนักงานต้อนรับส่วนหน้า, พนักงานบริการลูกค้า, พนักงานต้อนรับบนเครื่องบิน, ผู้ประสานงานอีเวนต์, ผู้จัดการร้านอาหาร
10. **Science, Research & Biotech**: นักวิทยาศาสตร์วิจัย, นักเทคโนโลยีชีวภาพ, นักเคมีวิเคราะห์, นักวิทยาศาสตร์สิ่งแวดล้อมห้องปฏิบัติการ
11. **Agriculture, Food & Agrotech**: นักวิชาการเกษตร, นักวิทยาศาสตร์การอาหาร, วิศวกรเทคโนโลยีเกษตรอัจฉริยะ
12. **Logistics & Supply Chain**: ผู้เชี่ยวชาญโลจิสติกส์, ผู้จัดการซัพพลายเชน, นักวางแผนการจัดซื้อและการขนส่ง
13. **Architecture & Spatial Design**: สถาปนิก, มัณฑนากร, ภูมิสถาปนิก, นักออกแบบผังเมือง
14. **Environment, Energy & Sustainability**: ผู้เชี่ยวชาญสิ่งแวดล้อม, วิศวกรพลังงานสะอาด, ที่ปรึกษาความยั่งยืน (ESG)
15. **Social Development & Public Policy**: นักสังคมสงเคราะห์, นักพัฒนาชุมชน, ผู้เชี่ยวชาญโครงการเพื่อสังคม (NGO/Policy)

---

## 4. 🧠 AI / NLP Intelligence & Parsing Engine

### 4.1 Multi-Format Extraction & OCR (`PyMuPDF`, `python-docx`, `openpyxl`, `python-pptx`)
- ถอดข้อความจากเอกสารจริงทั้งไฟล์ `PDF`, `DOCX`, `XLSX`, `PPTX` และรูปภาพ `PNG`/`JPG` (รองรับ OCR ภาษาไทย+อังกฤษ `tha+eng` ผ่าน Tesseract) และสกัดข้อมูลมาตรฐานอาชีพภายนอก (`CSV`, `JSON`, `JSONL`, `PDF`, `HTML`, `XML`, `ZIP_CSV`) ในระบบ Authentic DataHub
- สกัดโครงสร้าง: ข้อมูลสรุป (Summary), ทักษะ 13 หมวดหมู่ (Skills), ประวัติการทำงาน (Experience), ประวัติการศึกษา (Education), โครงการ (Projects), ผลงานวิจัย (Academic Research), ประกาศนียบัตร (Certifications) และข้อมูลติดต่อ (แยกเก็บลง `pii_vault`)

### 4.2 Universal Pydantic v2 Schema Enforcement
- กำกับโครงสร้างข้อมูลสังเคราะห์ด้วย Pydantic v2 เพื่อป้องกันความผิดพลาดและควบคุม Provenance
- บรรจุ `SyntheticMetadata`: `is_synthetic: true`, `generation_version: "2.0.0"`, `industry`, `profession`, `interview_category`, `seniority_level`

### 4.3 Human-in-the-Loop Side-by-side Review
- พื้นที่ทำงานเปรียบเทียบเอกสารต้นฉบับกับข้อมูลที่ AI สกัดแบบสองฝั่งคู่ขนาน
- รองรับการไฮไลต์ข้อความต้นฉบับ (Provenance), การแก้ไขข้อมูลแบบ Interactive และคีย์ลัด (*Cmd+Enter เพื่ออนุมัติ, Cmd+J เพื่อปฏิเสธ*)

---

## 5. 🔄 10 มิติชุดข้อมูลสังเคราะห์ (10 Universal Dataset Dimensions)

| มิติชุดข้อมูล (Dimension) | รายละเอียดข้อมูล | ประโยชน์สำหรับการฝึกสอน LLM |
| :--- | :--- | :--- |
| **1. Professional Profile** | ประวัติบุคคลเชิงลึก การศึกษา ทักษะ ลำดับอาวุโส (*ไม่บังคับประสบการณ์งานสำหรับนักศึกษา/ผู้ขอรับทุน*) | เทรนโมเดลจับคู่โปรไฟล์และทำความเข้าใจภูมิหลัง |
| **2. Resume / CV** | เรซูเมมาตรฐาน 4 โครงสร้าง (Chronological, Functional, Combined, Executive) และแจกแจงทักษะ 4 ด้าน | เทรนโมเดลสกัดและวิเคราะห์เรซูเม |
| **3. Academic CV** | ประวัติวิชาการ ผลงานวิจัย ตีพิมพ์ ทุนการศึกษา การสอน และรางวัลวิชาการ | เทรนโมเดลสำหรับทุนการศึกษาและการสอบป้องกันวิทยานิพนธ์ |
| **4. Portfolio Case Study** | แฟ้มผลงานกรณีศึกษาเชิงลึก ปัญหา บริบท ข้อจำกัด โซลูชัน สถาปัตยกรรม และตัวเลขวัดผล (Metrics) | เทรนโมเดลสอบถามเจาะลึกผลงานจริง |
| **5. Supporting Document** | เอกสารประกอบสังเคราะห์ (ใบประกาศ, ใบประกอบวิชาชีพ, ทรานสคริปต์จำลอง) ลายน้ำสังเคราะห์ | เทรนโมเดลตรวจสอบหลักฐานอ้างอิง |
| **6. Interview Question** | คำถามสัมภาษณ์จำแนก 16 บริบท และ 15 รูปแบบ พร้อมวัตถุประสงค์ เกณฑ์ตรวจ และ Red Flags | เทรนโมเดลเป็นผู้สัมภาษณ์อัจฉริยะ (AI Interviewer) |
| **7. Interview Answer** | คำตอบจำลอง 6 ระดับคุณภาพ (*Excellent (STAR/Academic), Good, Average, Poor, Incomplete, Irrelevant*) | เทรนโมเดลจำแนกคุณภาพคำตอบและการใช้เหตุผล |
| **8. Rubric Evaluation** | เกณฑ์การให้คะแนนหลายมิติ คะแนนที่ได้ พร้อมเหตุผลประกอบและคำตัดสิน (Pass/Borderline/Fail) | เทรนโมเดลประเมินผลอย่างเป็นธรรมและโปร่งใส |
| **9. Feedback & Coaching** | รายงานสรุปจุดเด่น จุดที่ต้องพัฒนา และคำแนะนำเชิงปฏิบัติการ (Actionable Guidance) | เทรนโมเดลโค้ชชิ่งและพัฒนาศักยภาพผู้สมัคร |
| **10. Scenario Dilemma** | สถานการณ์จำลอง ข้อจำกัดขัดแย้ง และโจทย์จริยธรรมวิชาชีพข้าม 15 อุตสาหกรรม | เทรนโมเดลประเมินการแก้ปัญหาเฉพาะหน้าและจริยธรรม |

---

## 6. 🔒 การกำกับดูแลความปลอดภัย, การป้องกัน Data Leakage และ Cross-Document Validation

- **Candidate-Grouped Leakage-Free Splitting**: ป้องกันการปนเปื้อนของข้อมูลฝึกสอนและชุดทดสอบ (Train/Val/Test Contamination) โดยจัดกลุ่มระเบียนข้อมูลตาม Candidate ID / Job ID ไม่ให้ข้อมูลของบุคคลเดียวกันข้ามระหว่างชุดฝึกและชุดทดสอบ
- **Cross-Document Consistency Engine**: ระบบตรวจสอบความสอดคล้องข้ามเอกสาร 3 มิติ (ลำดับเวลาการศึกษา/งาน, ความสมจริงของทักษะเทียบกับตำแหน่ง, ความสอดคล้องระหว่างคำตอบสัมภาษณ์กับประวัติในเรซูเม)
- **PII Vault Architecture**: แยกตารางข้อมูลส่วนบุคคล (`pii_vault`) ออกจากตารางข้อมูลฝึกสอน (`parsed_profiles` และ `dataset_records`) อย่างเด็ดขาด
- **Pre-Export Safety Gate**: ก่อนการส่งออกไฟล์ข้อมูล ระบบจะตัดฟิลด์ชื่อ อีเมล เบอร์โทรศัพท์ และรัน Regex Redaction กรองข้อความส่วนบุคคลทิ้ง 100%
- **High-Fidelity Realistic Data Banks**: คลังข้อมูลชื่อไทยและสากลสมจริง (Thai First names, Surnames, Nicknames, International Banks), สถาบันและองค์กรหลายระดับ (Tier-1, Tier-2, Regional, Global), และ Persona Archetypes
- **Authentic DataHub (Dual-Track Commercial vs Research-Only Isolation)**: Subsystem แยกสำหรับข้อมูลมาตรฐานอาชีพและแนวสัมภาษณ์จากแหล่งจริงภายนอก (เช่น O*NET 31.0, ESCO v1.2.1, TPQI ไทย, OPM, UK Success Profiles ใน Track A และ AnthropicInterviewer ใน Track B) ควบคุมด้วย Dual-Flag License Verification, PostgreSQL Immutability Triggers, Dual-IAM S3 Buckets, Version Freeze (Merkle SHA-256) และบล็อก Class E (ข้อมูล Scrape/สังเคราะห์จากภายนอก) อย่างเด็ดขาด (ดูรายละเอียดใน [data/authentic/README.md](data/authentic/README.md))
- **Quality Governance, Human Review & 4-Target Readiness (`/quality` — Stages 1–8)**: ศูนย์ควบคุมคุณภาพข้อมูลแท้แบบครบวงจร ตรวจความสอดคล้องภาษา (`th`/`en`/`mixed`), ความซ้ำซ้อน (`EXACT_DUPLICATE`, `LEXICAL_SIMILARITY`, `SEMANTIC_SIMILARITY`, `INTENT_SIMILARITY`), ความหลากหลาย 8 มิติ (Shannon/Simpson/Gini), ระบบ Human Review พร้อม Assign Reviewer และประวัติ Append-Only, การผนึก `quality_evidence_snapshot` ใน Version Freeze และประเมินความพร้อมแยก 4 เป้าหมาย (`AUTHENTIC_DATA_AVAILABILITY`, `RAG_READINESS`, `FINETUNING_READINESS`, `BENCHMARK_READINESS`)
- **MLflow & DVC Lineage**: บันทึก SHA-256 Hash และประวัติการ Export ทุกครั้งลงใน MLflow เพื่อการทำซ้ำและการตรวจสอบย้อนกลับ

---

## 7. 🛠️ สแต็กเทคโนโลยี (Technology Stack)

| บริการ (Service) | เทคโนโลยีหลัก | บทบาทและหน้าที่ |
| :--- | :--- | :--- |
| **Frontend Web App** | Next.js, TypeScript, Tailwind CSS, TanStack Query | ส่วนต่อประสานผู้ใช้, Login/RBAC, Universal Studio, คลังเอกสาร, ตัวจัดการ Taxonomy |
| **Backend API Gateway** | NestJS 10, Prisma ORM, Swagger, BullMQ | ตรรกะทางธุรกิจ, REST API, RBAC 6 บทบาท, Authentic DataHub, ระบบ Training & Export |
| **AI & NLP Engine** | FastAPI, Python, Pydantic v2, PyMuPDF, python-docx | ถอดความ PDF/Office/OCR, สกัดโปรไฟล์เชิงลึก, สังเคราะห์ข้อมูล 10 มิติ, Authentic Ingestion |
| **Relational Database** | PostgreSQL 16 (Alpine) | เก็บข้อมูลโครงสร้าง, Taxonomy, PII Vault, Authentic DataHub, Model Registry |
| **Cache & Queue** | Redis 7 (Alpine) | แคชข้อมูล, คิว BullMQ (`document-processing`, `synthetic-generation`, `dataset-export`, `consent-storage-cleanup`) |
| **Object Storage** | SeaweedFS S3-Compatible (MinIO SDK) | จัดเก็บไฟล์ต้นฉบับ, Export Artifacts และ 5 Buckets แยก Track ของ Authentic DataHub |
| **Experiment Tracking** | MLflow 2.17.0 | ติดตามประวัติชุดข้อมูลและเวอร์ชันโมเดล |
| **Package Manager** | Bun 1.1+ (TypeScript) / Pip (Python) | รันสคริปต์และบริหารจัดการ Dependencies รวดเร็วสูง |

---

## 8. 🚀 คู่มือการติดตั้งและเปิดใช้งานระบบ (Deployment Guide)

### 8.1 การเริ่มรันระบบผ่าน Docker Compose (คำสั่งเดียว)
```bash
docker compose up -d --build
```

### 8.2 ตรวจสอบสถานะ Containers
```bash
docker compose ps
```
ทุกบริการจะต้องมีสถานะ `Up` หรือ `healthy`

### 8.3 การทดสอบชุดการทำงานอัตโนมัติ (Automated Tests)
```bash
# ทดสอบ Backend Core, Auth/RBAC, Authentic DataHub, Candidate-Grouped Export & Zero PII Gate
cd apps/backend && bun test src/

# ทดสอบ AI Service (Parser, Deep Extraction, Universal Generator, Training Runner & Authentic Pipeline)
cd services/ai-service && python -m pytest tests/

# ทดสอบ Authentic Pipeline Invariants (Track A / Track B isolation & Checksum)
PYTHONPATH=data/authentic/scripts python -m pytest -v data/authentic/scripts/test_pipeline_invariants.py

# ทดสอบ Frontend Unit Tests (Single Job Domain Scope & NFR02)
cd apps/frontend && bun test src/
```

---

## 8.5 🎯 Single Job Domain Rebaseline (`DS01–DS06`, Option A LLM Gateway & Core Integration)

ระบบได้รับการปรับขอบเขต Active Domain สู่ **Software & IT Internship / Entry-level Interview** (Wave 1 MVP: `Frontend Developer` & `Backend Developer`; Wave 1.5: `QA / Software Tester`) โดยยังคงรักษาข้อมูล Universal Job และ Authentic Raw Provenance เดิมทั้งหมดไว้แบบ Additive:

- **Logical Datasets (`DS01–DS06`)**: `interview_role_competencies` (DS01), `interview_technical_knowledge` (DS02), `interview_question_bank_items` (DS03), `interview_rubric_anchors` (DS04 — คง 4 มิติหลัก `0–100` ของ InterviewX Core), `interview_reference_answers` (DS05 — Multi-path + STAR), `interview_evaluation_cases` (DS06 — `NFR02` Calibration, บังคับห้ามตั้ง Gold Standard หากไม่มี Expert Review) และ `core_dataset_export_bundles` (7-File Versioned Core Bundle + Canonical SHA-256)
- **Option A AI Service (`services/ai-service/`)**: ใช้ Thin `BaseLlmProvider` ABC + `httpx` + Circuit Breaker (5 failures) + PII Pre-flight Scrubbing + Versioned Prompt Registry (`prompt_hash`) โดย **ไม่ติดตั้ง LangChain / LangGraph**
- **12-Dimension Quality Hub (`/quality`)**: แท็บ **"ชุดข้อมูลสัมภาษณ์ IT (DS01–DS06)"** รองรับเกณฑ์คุณภาพ `qual-policy-2.0.0` (12 มิติ), การตรวจสอบโดยผู้เชี่ยวชาญ 7 ข้อ และการส่งออก/ตรวจสอบ Core Bundle
- **CI/CD & Verified Test Matrix**: `.github/workflows/ci.yml` — Backend **161/161** (`30` ไฟล์), AI Service **91/91** (non-raw), Frontend **3/3**, Authentic Invariants **5/5**
- **เอกสาร Audit & Rebaseline**: [`docs/03_DataHub_Rebaseline_Audit/`](docs/03_DataHub_Rebaseline_Audit/) (12 รายงานภาษาไทย + 7 แผนภาพ Mermaid D01–D07, สถานะ `APPROVAL`)

---

## 9. 📡 ข้อมูลการเชื่อมต่อ API และพอร์ตบริการ (System Ports & APIs)

| บริการ (Service) | พอร์ต (Port) | หน้าต่างใช้งาน / URL |
| :--- | :---: | :--- |
| **Frontend Web App (Dashboard)** | `3000` | [http://localhost:3000](http://localhost:3000) (เข้าสู่ระบบ: `/login`) |
| **Taxonomy Manager (15 อุตสาหกรรม)** | `3000` | [http://localhost:3000/taxonomy](http://localhost:3000/taxonomy) |
| **Universal Synthetic Studio** | `3000` | [http://localhost:3000/synthetic](http://localhost:3000/synthetic) |
| **Resume Repository & QA Review** | `3000` | [http://localhost:3000/resumes](http://localhost:3000/resumes) |
| **Quality Governance & Readiness Studio** | `3000` | [http://localhost:3000/quality](http://localhost:3000/quality) |
| **Dataset Export, Training & Registry** | `3000` | [http://localhost:3000/datasets](http://localhost:3000/datasets) |
| **PDPA Consent & AES-256 PII Vault** | `3000` | [http://localhost:3000/consent](http://localhost:3000/consent) |
| **Diversity Analytics & Audit Logs** | `3000` | [http://localhost:3000/analytics](http://localhost:3000/analytics) |
| **Backend REST API** | `4000` | [http://localhost:4000/api/v1](http://localhost:4000/api/v1) |
| **Backend Swagger API Docs** | `4000` | [http://localhost:4000/docs](http://localhost:4000/docs) |
| **FastAPI AI Service OpenAPI Docs** | `8000` | [http://localhost:8000/docs](http://localhost:8000/docs) |
| **MinIO Web Console** | `9001` | [http://localhost:9001](http://localhost:9001) *(User: `minioadmin` / Pass: `minioadmin`)* |
| **MLflow Tracking Dashboard** | `5001` | [http://localhost:5001](http://localhost:5001) |

---

## 10. 📜 License

โปรเจกต์นี้เผยแพร่ภายใต้สัญญาอนุญาต **MIT License** สามารถนำไปประยุกต์ใช้และพัฒนาต่อยอดได้อย่างเสรี

```text
MIT License

Copyright (c) 2026 InterviewX DataHub Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```
