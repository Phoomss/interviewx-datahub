# คู่มือการใช้งานระบบ InterviewX DataHub ฉบับสมบูรณ์ (Complete Team User Manual)

> **เอกสารสำหรับ**: ทีมพัฒนา, ML Engineer, Data Annotator, Researcher, Auditor และผู้ดูแลระบบ (Admin / DPO)  
> **เวอร์ชันระบบ**: InterviewX DataHub 3.0 (Core Platform + Authentic DataHub M1–M4 + Quality Governance Stages 1–8)  
> **อ้างอิงเชิงเทคนิค**: [`SYSTEM.md`](SYSTEM.md) | [`README.md`](README.md) | [`AGENTS.md`](AGENTS.md) | [`data/authentic/README.md`](data/authentic/README.md)

---

## สารบัญ (Table of Contents)

1. [ระบบ InterviewX DataHub คืออะไร?](#1-ระบบ-interviewx-datahub-คืออะไร)
2. [โครงสร้างระบบและช่องทางเข้าใช้งานทั้งหมด](#2-โครงสร้างระบบและช่องทางเข้าใช้งานทั้งหมด)
3. [บทบาทและสิทธิ์ผู้ใช้งาน (6 Internal Roles & RBAC Matrix)](#3-บทบาทและสิทธิ์ผู้ใช้งาน-6-internal-roles--rbac-matrix)
4. [ชุดข้อมูลในระบบมาจากไหน? (3 แหล่งข้อมูลหลัก)](#4-ชุดข้อมูลในระบบมาจากไหน-3-แหล่งข้อมูลหลัก)
5. [คู่มือการใช้งานทุกขั้นตอนทีละขั้น (Complete Step-by-Step Workflows)](#5-คู่มือการใช้งานทุกขั้นตอนทีละขั้น-complete-step-by-step-workflows)
   - [ขั้นตอนที่ 0: การเปิดใช้งานระบบและตรวจสอบสุขภาพบริการ](#ขั้นตอนที่-0-การเปิดใช้งานระบบและตรวจสอบสุขภาพบริการ)
   - [ขั้นตอนที่ 1: การเข้าสู่ระบบและการใช้งานแถบนำทาง (`/login` & Navbar)](#ขั้นตอนที่-1-การเข้าสู่ระบบและการใช้งานแถบนำทาง-login--navbar)
   - [ขั้นตอนที่ 2: การดูภาพรวมระบบจากหน้าแรก (`/`)](#ขั้นตอนที่-2-การดูภาพรวมระบบจากหน้าแรก-)
   - [ขั้นตอนที่ 3: การจัดการหมวดหมู่อาชีพและทักษะ (`/taxonomy`)](#ขั้นตอนที่-3-การจัดการหมวดหมู่อาชีพและทักษะ-taxonomy)
   - [ขั้นตอนที่ 4: การสร้างและตรวจสอบข้อมูลจำลอง (`/synthetic`)](#ขั้นตอนที่-4-การสร้างและตรวจสอบข้อมูลจำลอง-synthetic)
   - [ขั้นตอนที่ 5: การจัดการความยินยอม PDPA และ PII Vault (`/consent`)](#ขั้นตอนที่-5-การจัดการความยินยอม-pdpa-และ-pii-vault-consent)
   - [ขั้นตอนที่ 6: การอัปโหลด สกัดข้อมูล และตรวจทานเอกสาร (`/resumes` & `/resumes/[id]/review`)](#ขั้นตอนที่-6-การอัปโหลด-สกัดข้อมูล-และตรวจทานเอกสาร-resumes--resumesidreview)
   - [ขั้นตอนที่ 7: การนำเข้าและจัดการข้อมูลแท้จากภายนอก (Authentic DataHub M1–M4)](#ขั้นตอนที่-7-การนำเข้าและจัดการข้อมูลแท้จากภายนอก-authentic-datahub-m1m4)
   - [ขั้นตอนที่ 8: ศูนย์ควบคุมคุณภาพ ความพร้อม 4 ด้าน, Human Review และ Version Freeze Audit (`/quality`)](#ขั้นตอนที่-8-ศูนย์ควบคุมคุณภาพ-ความพร้อม-4-ด้าน-human-review-และ-version-freeze-audit-quality)
   - [ขั้นตอนที่ 9: การส่งออกชุดข้อมูล สั่ง Fine-Tuning และ Promote โมเดล (`/datasets`)](#ขั้นตอนที่-9-การส่งออกชุดข้อมูล-สั่ง-fine-tuning-และ-promote-โมเดล-datasets)
   - [ขั้นตอนที่ 10: การติดตามสมดุลข้อมูล สุขภาพระบบ และ Audit Logs (`/analytics`)](#ขั้นตอนที่-10-การติดตามสมดุลข้อมูล-สุขภาพระบบ-และ-audit-logs-analytics)
6. [กฎเหล็กด้านความปลอดภัย PDPA และธรรมาภิบาลข้อมูล](#6-กฎเหล็กด้านความปลอดภัย-pdpa-และธรรมาภิบาลข้อมูล)
7. [การตรวจสอบระบบ ชุดทดสอบอัตโนมัติ และคำถามที่พบบ่อย (Verification & FAQ)](#7-การตรวจสอบระบบ-ชุดทดสอบอัตโนมัติ-และคำถามที่พบบ่อย-verification--faq)

---

## 1. ระบบ InterviewX DataHub คืออะไร?

**InterviewX DataHub** คือ **แพลตฟอร์มบริหารจัดการชุดข้อมูลและกำกับดูแลโมเดลภายในองค์กร (Internal Data Management, Quality Governance & Model Registry Platform)** สำหรับรวบรวม สกัด ตรวจสอบคุณภาพ จัดหมวดหมู่ ส่งออกชุดข้อมูล และกำกับดูแลการฝึกสอนโมเดลภาษาขนาดใหญ่ (**InterviewX LLM**)

### ปัญหา 5 ด้านที่ระบบออกแบบมาเพื่อแก้ไข
1. **ขาดแคลนข้อมูลสัมภาษณ์งานที่ครอบคลุมหลายสายอาชีพ**: แก้ด้วย **Universal Synthetic Studio** ที่สร้างข้อมูลสังเคราะห์ได้ 10 มิติ ครอบคลุม 15 อุตสาหกรรม 80+ ตำแหน่งงาน และ **Authentic DataHub** ที่นำเข้าข้อมูลมาตรฐานอาชีพและแนวสัมภาษณ์จริงที่ตรวจสอบลิขสิทธิ์แล้ว
2. **ความเสี่ยงด้านข้อมูลส่วนบุคคล (PDPA / GDPR)**: แยกข้อมูลระบุตัวตน (PII) ออกจากข้อมูลเทรนด้วย **PII Vault (AES-256-GCM)**, ระบบความยินยอม (Consent & Purpose Limitation), การเพิกถอนสิทธิ์พร้อมลบไฟล์ 2 ระยะ และ **Zero PII Leakage Gate** ก่อน Export ทุกครั้ง
3. **คุณภาพและความถูกต้องของข้อมูลก่อนเทรน**: มีระบบตรวจคุณภาพอัตโนมัติ 5 ระดับสำหรับเอกสารผู้สมัคร, พื้นที่ทำงาน **Human-in-the-Loop Side-by-Side Review**, และ **Quality Governance Studio (`/quality`)** สำหรับตรวจภาษา, ความซ้ำซ้อน (Exact/Lexical/Semantic/Intent), ความหลากหลาย 8 มิติ และ Human Review บนข้อมูลแท้
4. **การประเมินความพร้อมตามวัตถุประสงค์ใช้งานจริง**: แยกเกณฑ์ประเมินความพร้อมอย่างอิสระเป็น **4 เป้าหมาย** (`AUTHENTIC_DATA_AVAILABILITY`, `RAG_READINESS`, `FINETUNING_READINESS`, `BENCHMARK_READINESS`) แบบ Fail-Closed ไม่ปนข้อมูลจำลองกับข้อมูลแท้
5. **ความสามารถในการตรวจสอบย้อนกลับ (Lineage & Reproducibility)**: ทุกชุด Export มี SHA-256 Hash (`manifest.json` + DVC Hash), เวอร์ชันข้อมูลแท้ที่ Freeze แล้วผนึก Merkle SHA-256 + `quality_evidence_snapshot`, บันทึกประวัติลง **MLflow**, และควบคุมการนำโมเดลขึ้น Production ด้วย **8-Point Production Integrity Gate**

---

## 2. โครงสร้างระบบและช่องทางเข้าใช้งานทั้งหมด

ระบบใช้สถาปัตยกรรมแบบ **Decoupled Microservices** แยกส่วนการทำงานชัดเจน:

```mermaid
flowchart LR
    User["ทีมงาน\n(Browser)"] -->|HTTPS + JWT| FE["Frontend Studio\n(Next.js :3000)"]
    FE -->|REST API /api/v1| BE["Backend Core\n(NestJS 10 :4000)"]
    BE -->|Internal API /internal/v1| AI["AI Service\n(FastAPI :8000)"]
    BE --> PG[("PostgreSQL 16\n50 ตาราง, Vault, Quality, Audit")]
    BE --> RD[("Redis 7\nBullMQ 4 คิวงาน")]
    BE & AI --> S3[("SeaweedFS / MinIO S3\nRaw/Exports + 5 Buckets Track A/B")]
    BE --> ML[("MLflow 2.17 :5001\nLineage & Experiments")]
```

### ตาราง URL และพอร์ตบริการทั้งหมด

| บริการ / หน้าจอ | URL (Local / Docker) | หน้าที่หลัก |
| :--- | :--- | :--- |
| **เข้าสู่ระบบ (Login)** | `http://localhost:3000/login` | ยืนยันตัวตนด้วยอีเมลและรหัสผ่าน (JWT) |
| **หน้าแรก (Dashboard)** | `http://localhost:3000/` | ภาพรวมระบบ สถิติ และทางลัดเข้าโมดูล |
| **หมวดหมู่อาชีพและทักษะ** | `http://localhost:3000/taxonomy` | จัดการ 15 อุตสาหกรรม, 80+ ตำแหน่งงาน และคลังทักษะ |
| **สร้างข้อมูลจำลอง (Synthetic)** | `http://localhost:3000/synthetic` | สตูดิโอสุ่มสร้างข้อมูลสังเคราะห์ 10 มิติ ปลอด PII |
| **คลังเอกสาร & ตรวจทาน** | `http://localhost:3000/resumes` | อัปโหลดเอกสารจริง 6 รูปแบบ + OCR และเข้าหน้า `/resumes/[id]/review` |
| **ศูนย์ควบคุมคุณภาพ & ความพร้อม** | `http://localhost:3000/quality` | ตรวจภาษา, ความซ้ำซ้อน, ความหลากหลาย 8 มิติ, Human Review, Version Freeze และความพร้อม 4 เป้าหมาย |
| **ส่งออกชุดข้อมูล & เทรน AI** | `http://localhost:3000/datasets` | Export 8 รูปแบบ ปลอด PII, สั่ง Fine-Tuning และ Promote โมเดล |
| **ความยินยอม PDPA & PII Vault** | `http://localhost:3000/consent` | บันทึก/เพิกถอน Consent, ทดสอบสิทธิ์ และห้องนิรภัย AES-256-GCM |
| **รายงานสมดุล & Audit Logs** | `http://localhost:3000/analytics` | ดูความหลากหลายข้อมูล, สุขภาพคิว Redis/BullMQ และ Audit Logs |
| **Backend REST API & Swagger** | `http://localhost:4000/docs` | เอกสารและหน้าทดสอบ REST API ทั้งหมด (Prefix `/api/v1`) |
| **AI Service OpenAPI Docs** | `http://localhost:8000/docs` | เอกสาร Internal API ของ FastAPI (เรียกผ่าน Backend เท่านั้น) |
| **SeaweedFS / MinIO Console** | `http://localhost:9001` | จัดการ Object Storage Buckets (Dev: `minioadmin` / `minioadmin`) |
| **MLflow Tracking UI** | `http://localhost:5001` | ดูประวัติ Dataset Export, DVC Hash และ Training Runs |

---

## 3. บทบาทและสิทธิ์ผู้ใช้งาน (6 Internal Roles & RBAC Matrix)

ระบบใช้การยืนยันตัวตนด้วย **JWT** และบังคับใช้สิทธิ์ฝั่งเซิร์ฟเวอร์ทุก Endpoint (`RolesGuard` + `AuthenticPermissionsGuard`) แบ่งเป็น **6 บทบาท**:

| บทบาท (Role) | หน้าที่หลัก | สิทธิ์ใน Core Platform (`/taxonomy`, `/synthetic`, `/resumes`, `/datasets`, `/consent`, `/analytics`) | สิทธิ์ใน Authentic DataHub & `/quality` |
| :--- | :--- | :--- | :--- |
| **`ADMIN`** | ผู้ดูแลระบบ / DPO | ทำได้ทุกอย่าง: จัดการ Consent, ถอดรหัสดู `PiiVault`, Export, สั่งเทรน, Promote โมเดลขึ้น `PRODUCTION`, ดู Audit Logs | เข้าถึงทั้ง **Track A & Track B**, อนุมัติลิขสิทธิ์, รัน Quality/Readiness, **Assign Reviewer**, **Admin Override**, Freeze เวอร์ชัน, ดู Governance Audit Logs |
| **`ML_ENGINEER`** | วิศวกร AI / ML | จัดการ Taxonomy, สร้าง Synthetic, ตรวจทานเอกสาร, Export Dataset, สร้าง/รัน Training Job *(ห้ามดู `PiiVault`, ห้าม Promote `PRODUCTION`)* | เข้าถึง **Track A (Commercial)** เท่านั้น — ขึ้นทะเบียน/Sync, รัน Quality/Readiness, ตรวจทาน Track A, ประเมิน Export Track A *(ห้ามอนุมัติลิขสิทธิ์, ห้ามเข้า Track B -> `403`)* |
| **`ANNOTATOR`** | ผู้ตรวจสอบคุณภาพข้อมูล | ตรวจทานและอนุมัติ/ปฏิเสธเอกสารใน `/resumes/[id]/review` *(ห้ามดู `PiiVault`, ห้าม Export, ห้ามสั่งเทรน)* | เข้าถึง **Track A** — ตรวจทานระเบียนและส่งผล Human Review ใน `/quality` *(ห้าม Admin Override, ห้ามเข้า Track B -> `403`)* |
| **`RESEARCHER`** | นักวิจัย | ดูข้อมูลทั่วไป *(ห้ามดู `PiiVault`, ห้าม Export Track A)* | เข้าถึง **Track B (`TRACK_B_RESEARCH_ONLY`)** เท่านั้น — รัน Quality/Readiness, ส่งผล Human Review Track B, ประเมิน Export Track B *(ห้ามเข้า Track A & Audit Logs -> `403`)* |
| **`AUDITOR`** | ผู้ตรวจสอบธรรมาภิบาล | อ่านรายงานความหลากหลายและ Audit Logs *(Read-Only 100%)* | อ่านข้อมูล **Track A & Track B**, ตรวจสอบ Frozen Manifest + Integrity Hash และดู Governance Audit Logs *(ห้ามสร้าง/แก้ไข/อนุมัติ -> `403`)* |
| **`VIEWER`** | ผู้ดูข้อมูลทั่วไป | ดูแดชบอร์ดและ Metadata พื้นฐาน (บทบาทเริ่มต้นเมื่อสมัครใหม่) | ถูกจำกัดสิทธิ์เข้าถึง `/quality` Authentic Governance และ Audit Logs (`403`) |

---

## 4. ชุดข้อมูลในระบบมาจากไหน? (3 แหล่งข้อมูลหลัก)

ระบบบังคับแยกแหล่งที่มาของข้อมูลออกเป็น **3 ประเภทอย่างเด็ดขาด** เพื่อป้องกันการปนเปื้อนทางกฎหมาย ลิขสิทธิ์ และการประเมินผล:

### แหล่งที่ 1: ข้อมูลจำลอง (Synthetic Data) — *พร้อมใช้งานเร็ว ไร้ PII 100%*
- **ที่มา**: สร้างโดย **AI Service** (`services/ai-service`) จาก Data Banks ภายในโค้ด:
  - **Name Banks**: ชื่อ-นามสกุลไทย (พร้อมคำอ่านโรมันและชื่อเล่น) และชื่อสากลหลากหลายภูมิภาค
  - **Institution Banks**: คลังมหาวิทยาลัยไทย 120+ แห่ง (ม.วิจัยแห่งชาติ, ม.รัฐ, มรภ. 38 แห่ง, มทร. 9 แห่ง, เอกชน) และมหาวิทยาลัยชั้นนำโลก 50+ แห่ง
  - **Profile Dimensions & Interview Banks**: บุคลิกผู้สมัคร (Persona Archetypes), ใบรับรองวิชาชีพ, คลังคำถามสัมภาษณ์, คำตอบ 6 ระดับคุณภาพ, เกณฑ์ประเมิน (Rubrics) และสถานการณ์จริยธรรม
  - **LLM Enhancer (Optional)**: หากตั้งค่า `GEMINI_API_KEY` หรือ `OPENAI_API_KEY` ระบบจะใช้ LLM ช่วยเพิ่มความหลากหลายของภาษา
- **โครงสร้าง**: ครอบคลุม **15 อุตสาหกรรม 80+ ตำแหน่งงาน** และสร้างได้ **10 มิติ**:
  1. `profile` (โปรไฟล์บุคคล)
  2. `resume` (เรซูเม / CV)
  3. `academic_cv` (ประวัติวิชาการ/วิจัย)
  4. `portfolio` (กรณีศึกษาผลงาน)
  5. `supporting_doc` (เอกสารประกอบจำลองที่มีลายน้ำสังเคราะห์)
  6. `interview_question` (คำถามสัมภาษณ์ + เกณฑ์ตรวจ + Red flags)
  7. `interview_answer` (คำตอบจำลอง 6 ระดับคุณภาพ)
  8. `rubric_evaluation` (ผลประเมินตามเกณฑ์คะแนน)
  9. `feedback` (คำแนะนำและโค้ชชิ่ง)
  10. `scenario` (โจทย์สถานการณ์จำลองและจริยธรรม)
- **การจัดเก็บ**: บันทึกลงตาราง `dataset_records` (`isSynthetic = true`, `qualityStatus = 'VERIFIED'`) และสำหรับ `profile`, `resume`, `academic_cv` จะถูกซิงก์ไปหน้า `/resumes` (`documents` + `parsed_profiles`) ด้วย

### แหล่งที่ 2: ข้อมูลเอกสารผู้สมัครจริงที่ได้รับความยินยอม (Real Authorized Candidate Data)
- **ที่มา**: ไฟล์เอกสารจริงที่อัปโหลดเข้าสู่ระบบ 6 รูปแบบ (`PDF`, `DOCX`, `XLSX`, `PPTX`, `PNG`, `JPG`) ครอบคลุม **13 ประเภทเอกสาร** (`RESUME`, `CV`, `ACADEMIC_CV`, `PORTFOLIO`, `TRANSCRIPT`, `CERTIFICATE`, `RECOMMENDATION_LETTER`, `RESEARCH_PAPER`, `PROJECT_REPORT`, `EMPLOYMENT_DOCUMENT`, `SCHOLARSHIP_DOCUMENT`, `TRAINING_RECORD`, `OTHER`)
- **เงื่อนไขบังคับ**:
  - ต้องผูกกับเจ้าของข้อมูล (`Subject` รหัส `SUBJ-YYYY-XXXX`) และหนังสือยินยอม (`ConsentRecord`) สถานะ `ACTIVE`
  - ข้อมูลระบุตัวตน (ชื่อ, อีเมล, เบอร์โทร, ที่อยู่, เลขบัตรประชาชน, พาสปอร์ต, วันเกิด) ถูกแยกเข้ารหัส **AES-256-GCM** ลง `pii_vault` ทันที
  - ต้องผ่านการตรวจคุณภาพ 5 ระดับ + มนุษย์กด **Approve** จึงจะได้สถานะ `APPROVED_FOR_TRAINING`

### แหล่งที่ 3: ข้อมูลแท้จากแหล่งภายนอกที่ตรวจสอบลิขสิทธิ์แล้ว (Authentic DataHub)
- **ที่มา**: แหล่งข้อมูลสาธารณะ/ภาครัฐ/วิชาการด้านมาตรฐานอาชีพ ทักษะ และแนวการสัมภาษณ์ที่ขึ้นทะเบียนใน `data/authentic/` (**19 แหล่ง**) แยกเป็น 4 กลุ่ม:
  - **Track A — Commercial-Safe (ใช้เชิงพาณิชย์ได้หลังผ่าน Dual-Flag Approval)**:
    - `O*NET 31.0` (USDOL/ETA — `22,860` records), `ESCO v1.2.1` (EU — `17,597` records), `TPQI` (สถาบันคุณวุฒิวิชาชีพ ผ่าน `data.go.th` — `3,606` records), `U.S. OPM Structured Interviews & MOSAIC` (`112`), `UK Civil Service Success Profiles` (`98`), `U.S. VA PBI` (`12`), `U.S. ILR Speaking Scale` (`11`) *(BLS OOH XML และ ILO ISCO-08 Direct ติด WAF 403 ต้องดาวน์โหลดผ่านเบราว์เซอร์มาวางเอง)*
  - **Track B — Research-Only (`commercial_allowed = false`)**: `AnthropicInterviewer` (`1,250` transcripts), `MIT Interview Dataset` และ `RecruitView` (ติด DUA)
  - **Pending Review (5 แหล่ง)**: TPQI-NET PDF/API, สำนักงาน ก.พ., MHESI, NSO TSCO, CEFR
  - **Rejected Class E (2 แหล่ง — ห้ามนำเข้าเด็ดขาด)**: ข้อมูล Scrape ไร้ Consent (เช่น LiveCareer) และข้อมูลสังเคราะห์จาก LLM ภายนอก
- **การจัดเก็บ**: แยกตารางฐานข้อมูลเฉพาะ (`authentic_*` รวม 18 ตารางทั้ง M1–M4 และ Quality Stages 2–7) และแยก **5 Buckets** ใน S3/SeaweedFS แบบ Dual-IAM

---

## 5. คู่มือการใช้งานทุกขั้นตอนทีละขั้น (Complete Step-by-Step Workflows)

```mermaid
flowchart TD
    S0["ขั้นตอน 0: เปิดระบบ\n(Docker Compose / Local Dev)"] --> S1["ขั้นตอน 1: เข้าสู่ระบบ & Navbar\n(/login)"]
    S1 --> S2["ขั้นตอน 2: ดูภาพรวม\n(/)"]
    S2 --> S3["ขั้นตอน 3: ตั้งค่าอาชีพ & ทักษะ\n(/taxonomy)"]
    S3 --> S4["ขั้นตอน 4 (สายจำลอง):\nสร้างข้อมูลสังเคราะห์ (/synthetic)"]
    S3 --> S5["ขั้นตอน 5 (สายเอกสารจริง):\nบันทึก Consent & PII Vault (/consent)"]
    S5 --> S6["ขั้นตอน 6: อัปโหลด & ตรวจทาน\n(/resumes ➔ /resumes/:id/review)"]
    S3 --> S7["ขั้นตอน 7 (สายข้อมูลแท้):\nAuthentic DataHub M1–M4 (API / CLI)"]
    S7 --> S8["ขั้นตอน 8: ศูนย์ควบคุมคุณภาพ\nความพร้อม 4 ด้าน, Human Review & Freeze (/quality)"]
    S4 --> S9["ขั้นตอน 9: ส่งออก Dataset, เทรน AI\n& Promote โมเดล (/datasets)"]
    S6 --> S9
    S8 --> S9
    S9 --> S10["ขั้นตอน 10: ติดตามสมดุลข้อมูล\n& Audit Logs (/analytics)"]
```

---

### ขั้นตอนที่ 0: การเปิดใช้งานระบบและตรวจสอบสุขภาพบริการ

#### วิธีที่ 1: รันทุกบริการพร้อมกันด้วย Docker Compose (แนะนำ)
1. ตรวจสอบไฟล์ `.env` ที่รากโปรเจกต์ (สามารถคัดลอกจาก `.env.example` และตั้งค่า Secrets ที่จำเป็น เช่น `JWT_SECRET`, `PII_VAULT_MASTER_KEY`, `INTERNAL_SERVICE_KEY`)
2. เปิดทุก Container ด้วยคำสั่ง:
   ```bash
   docker compose up -d --build
   ```
3. ตรวจสอบว่าทุกบริการทำงานปกติ (`Up` / `healthy`):
   ```bash
   docker compose ps
   ```
4. ทดสอบ Health Check:
   - Backend: `http://localhost:4000/api/v1/health` (หรือดูหน้า Swagger ที่ `http://localhost:4000/docs`)
   - AI Service: `http://localhost:8000/health`
   - Frontend: `http://localhost:3000/login`

#### วิธีที่ 2: รันแบบ Local Development (แยกแต่ละบริการ)
```bash
# 1. เปิด Infrastructure (PostgreSQL, MinIO/SeaweedFS, Redis, MLflow)
docker compose up -d postgres minio redis mlflow

# 2. รัน Prisma Migration และ Generate Client
cd apps/backend
bun run prisma:migrate:deploy
bun run prisma:generate
bun run start:dev          # Backend รันบนพอร์ต 4000

# 3. เปิด FastAPI AI Service (พอร์ต 8000)
cd services/ai-service
uvicorn src.main:app --host 0.0.0.0 --port 8000 --reload

# 4. เปิด Next.js Frontend Studio (พอร์ต 3000)
cd apps/frontend
bun run dev
```

---

### ขั้นตอนที่ 1: การเข้าสู่ระบบและการใช้งานแถบนำทาง (`/login` & Navbar)

1. เปิดเบราว์เซอร์ไปที่ **`http://localhost:3000/login`**
2. กรอกอีเมลและรหัสผ่านแล้วกดปุ่มเข้าสู่ระบบ
   - *หมายเหตุ (Local/Dev)*: หากฐานข้อมูลยังไม่มีผู้ดูแลระบบ ระบบจะสร้างบัญชีเริ่มต้น `admin@interviewx.internal` ให้อัตโนมัติ

#### บัญชีทดสอบสำหรับ Local Development / QA (ครบทั้ง 6 บทบาท)
> **คำเตือนความปลอดภัย**: บัญชีด้านล่างใช้สำหรับสภาพแวดล้อม **Local / Internal QA** เท่านั้น ห้ามใช้ใน Production

| Role | Email | Password | User ID (ใช้สำหรับ Assign Reviewer) | ขอบเขตการทดสอบหลัก |
| :--- | :--- | :--- | :--- | :--- |
| **`ADMIN`** | `qa-admin@interviewx.internal` | `InterviewX#Admin2026` | `8fd20148-f3fc-4566-a92a-307c243b5898` | ทำได้ทุกอย่าง (Track A & B, PII Vault, Assign Reviewer, Admin Override, Audit Logs) |
| **`ML_ENGINEER`** | `qa-ml@interviewx.internal` | `InterviewX#ML2026` | `e0fd9a47-cf26-417e-b3c6-f2063ae53b8a` | Track A Commercial, Synthetic, Export, Training *(Track B & PII Vault ถูกบล็อก `403`)* |
| **`ANNOTATOR`** | `qa-annotator@interviewx.internal` | `InterviewX#Anno2026` | `cc29a527-41c7-4554-a11f-a660a46c156c` | Review เอกสาร และ Human Review Track A *(Track B & Override ถูกบล็อก `403`)* |
| **`RESEARCHER`** | `qa-researcher@interviewx.internal` | `InterviewX#Res2026` | `be867515-52b8-4dc1-8086-4ea90a6c5599` | Track B Research Only — รันและตรวจประเมิน Track B *(Track A & Audit Logs `403`)* |
| **`AUDITOR`** | `qa-auditor@interviewx.internal` | `InterviewX#Audit2026` | `ac1a96ac-4080-4f07-9154-03d611f9c180` | อ่านอย่างเดียวทั้ง Track A & B, ตรวจ Frozen Manifest, ดู Audit Logs *(แก้ไขไม่ได้ `403`)* |
| **`VIEWER`** | `qa-viewer@interviewx.internal` | `InterviewX#View2026` | `4bf52032-13a9-40f7-8e13-137f5afaa039` | ดูแดชบอร์ดพื้นฐาน *(`/quality` Authentic Governance & Audit Logs `403`)* |

#### การใช้งานแถบนำทางลอยตัว (Floating Capsule Navbar)
- **ด้านซ้าย**: โลโก้ `InterviewX DataHub` กดเพื่อกลับหน้าแรก (`/`)
- **ตรงกลาง**: ปุ่ม **`เมนูทั้งหมด`** แสดงชื่อหน้าปัจจุบัน เมื่อวางเมาส์หรือคลิกจะเปิดการ์ดรวม **8 โมดูล แบ่ง 4 กลุ่มงาน**:
  - **ภาพรวมระบบ**: หน้าแรก (`/`)
  - **1. เตรียมและจัดโครงสร้างข้อมูล**: หมวดหมู่อาชีพและทักษะ (`/taxonomy`), สร้างข้อมูลจำลอง (`/synthetic`), คลังเอกสาร & ตรวจทาน (`/resumes`)
  - **2. ส่งออกชุดข้อมูล & เทรน AI**: ศูนย์ควบคุมคุณภาพ & ความพร้อมข้อมูล (`/quality`), ส่งออกชุดข้อมูล & เทรน AI (`/datasets`)
  - **3. ความปลอดภัย PDPA & รายงาน**: ความยินยอม PDPA & ข้อมูลส่วนบุคคล (`/consent`), รายงานสมดุลข้อมูล & บันทึกการใช้งาน (`/analytics`)
  - ด้านล่างสุดของการ์ดมีทางลัดเปิด **Swagger REST API (`:4000/docs`)**
- **ด้านขวา**: ป้ายแสดงบทบาทปัจจุบัน, ปุ่มคัดลอก URL ของ Backend API (ขึ้น **`Copied ✅`**), และปุ่มออกจากระบบ (`LogOut`)
- **ข้อสังเกต**: แถบนำทางจะซ่อนอัตโนมัติในหน้า `/login` และ `/resumes/[id]/review` เพื่อให้มีพื้นที่ทำงานเต็มจอ

---

### ขั้นตอนที่ 2: การดูภาพรวมระบบจากหน้าแรก (`/`)
*เหมาะสำหรับ: ทุกบทบาท*

1. หลังล็อกอิน ระบบจะพามาที่หน้า **`/`**
2. ตรวจสอบการ์ดสรุปสถิติสำคัญ: จำนวนเอกสาร/โปรไฟล์ทั้งหมด, สัดส่วนข้อมูลสังเคราะห์เทียบกับข้อมูลจริง, รายการที่รอตรวจทาน (Pending Review) และรายการที่พร้อมส่งออกเทรนโมเดล
3. ใช้ทางลัดขั้นตอนการทำงาน (Quick Start Cards) เพื่อเข้าสู่โมดูลที่รับผิดชอบได้ทันที

---

### ขั้นตอนที่ 3: การจัดการหมวดหมู่อาชีพและทักษะ (`/taxonomy`)
*เหมาะสำหรับ: `ADMIN`, `ML_ENGINEER`*

1. เปิดหน้า **`/taxonomy`** เพื่อดูโครงสร้าง **15 อุตสาหกรรม**, **80+ ตำแหน่งงาน**, หมวดหมู่/รูปแบบการสัมภาษณ์, ระดับอาวุโส และคลังทักษะ
2. **เพิ่มรายการใหม่**: กดเพิ่มอุตสาหกรรม อาชีพ หรือทักษะใหม่ (หรือเรียกผ่าน `/api/v1/taxonomy/*`) ระบบจะจัดเก็บพร้อมเลข `version` และนำไปแสดงในตัวเลือกของหน้า `/synthetic` และ `/datasets` ทันที
3. **การลบแบบปลอดภัย (Soft Delete)**: การลบรายการ Taxonomy จะบันทึก `deletedAt` โดยไม่ทำลายความสัมพันธ์ของข้อมูลเก่าที่เคยอ้างอิงไว้

---

### ขั้นตอนที่ 4: การสร้างและตรวจสอบข้อมูลจำลอง (`/synthetic`)
*เหมาะสำหรับ: `ADMIN`, `ML_ENGINEER`*

1. เปิดหน้า **`/synthetic`** (*Universal Synthetic Dataset Studio*)
2. **ตั้งค่าชุดข้อมูลที่ต้องการสร้าง**:
   - เลือก **ประเภทชุดข้อมูล (1 ใน 10 มิติ)** เช่น `profile`, `resume`, `academic_cv`, `portfolio`, `supporting_doc`, `interview_question`, `interview_answer`, `rubric_evaluation`, `feedback`, `scenario`
   - เลือก **อุตสาหกรรม** และ **ตำแหน่งงาน** (เลือกได้หลายตำแหน่งพร้อมกัน)
   - เลือก **หมวดหมู่การสัมภาษณ์**, **ระดับอาวุโส**, **ภาษา** (`th`, `en`, `mixed`), **ระดับความยาก** และ **จำนวนต่อตำแหน่ง (Batch Size)**
3. **ดูตัวอย่างก่อนผลิตจริง**: กดปุ่ม **`ดูตัวอย่างสด (Live Preview)`** เพื่อตรวจโครงสร้างและภาษาของข้อมูล 1 ตัวอย่าง
4. **สั่งสร้างชุดข้อมูล**: กดปุ่ม **`สั่งสร้างชุดข้อมูล`** ระบบจะส่งคำขอไป FastAPI ตรวจสอบด้วย Pydantic v2 และบันทึกลงตาราง **`คลังข้อมูลสังเคราะห์ล่าสุด (Universal Dataset Records)`** ด้านล่างด้วยสถานะ `VERIFIED`
5. **ตรวจสอบและใช้งานต่อ**:
   - กด **`ตรวจสอบ`** ที่แถวข้อมูลเพื่อเปิดดู JSON ใน Modal
   - ข้อมูลประเภท `profile`, `resume`, `academic_cv` จะถูกซิงก์ไปที่ **`/resumes`** อัตโนมัติ
   - สามารถนำชุดข้อมูลจำลองไปตรวจคุณภาพภาษาแบบอ่านอย่างเดียวได้ที่หน้า `/quality` (แท็บภาษา -> `SYNTHETIC_DIAGNOSTIC_ONLY`) และส่งออกเพื่อเทรนได้ที่หน้า **`/datasets`**

---

### ขั้นตอนที่ 5: การจัดการความยินยอม PDPA และ PII Vault (`/consent`)
*เหมาะสำหรับ: `ADMIN` (DPO)*

> **กฎบังคับ**: ห้ามอัปโหลดเอกสารจริงของผู้สมัครโดยไม่มี `ConsentRecord` ที่มีสถานะ `ACTIVE`

1. **บันทึกความยินยอมใหม่**:
   - เปิดหน้า **`/consent`** กรอกรหัสเจ้าของข้อมูล (`subjectIdentifier`), ฐานทางกฎหมาย (`LegalBasis`), ประเภทความยินยอม, ช่วงเวลาที่มีผล, หมวดเอกสารที่อนุญาต (`permittedDataCategories`) และวัตถุประสงค์ที่อนุญาต (`permittedPurposes`)
   - หากต้องการนำเอกสารไปเทรนโมเดล **ต้องระบุ `AI_MODEL_TRAINING`** ใน `permittedPurposes` (มิฉะนั้นระบบจะจำกัดสิทธิ์ไว้เพียง `APPROVED_FOR_PROFILE_MANAGEMENT`)
2. **ทดสอบการประเมินสิทธิ์ (Authorization Decision Tester)**:
   - กรอก `Consent ID`, หมวดเอกสาร และวัตถุประสงค์ที่ต้องการทดสอบ ระบบจะประเมินผ่าน `AuthorizationDecisionService` และบันทึกผลลง `ProcessingAuthorizationLog`
3. **การถอดรหัสดู PII Vault (เฉพาะ `ADMIN`)**:
   - กรอก `Document ID` เพื่อขอถอดรหัสข้อมูลส่วนบุคคลที่เข้ารหัส AES-256-GCM ไว้
   - ทุกครั้งที่ขอเปิดดู ระบบจะบันทึกหลักฐานลง `PiiAccessLog` ถาวร (บทบาทอื่นที่ไม่ใช่ `ADMIN` จะถูกปฏิเสธ `403 Forbidden`)
4. **การเพิกถอนความยินยอม (Right to be Forgotten — 2-Phase Storage Purge)**:
   - กดปุ่มเพิกถอนที่รายการ Consent (`POST /api/v1/consent/:id/revoke`)
   - ระบบจะเปลี่ยน Consent เป็น `WITHDRAWN`, บันทึก `ConsentHistory`, ล้างข้อมูลใน `PiiVault` (`isPurged = true`), ลบไฟล์ดิบจาก MinIO/SeaweedFS (ลองซ้ำ 3 ครั้ง หาก Storage ขัดข้องจะตั้งเป็น `DELETION_PENDING` และส่งงานเข้าคิว BullMQ `consent-storage-cleanup` ตามลบจนสำเร็จ), และตัดเอกสารออกจากสิทธิ์การเทรนถาวรพร้อมแจ้งเตือน Audit หากเคยถูก Export ไปในอดีต

---

### ขั้นตอนที่ 6: การอัปโหลด สกัดข้อมูล และตรวจทานเอกสาร (`/resumes` & `/resumes/[id]/review`)
*เหมาะสำหรับ: `ADMIN` (อัปโหลดข้อมูลจริง), `ANNOTATOR` / `ML_ENGINEER` (ตรวจทาน)*

#### ส่วนที่ 1: อัปโหลดและสกัดข้อมูลอัตโนมัติ (`/resumes`)
1. เปิดหน้า **`/resumes`** กดปุ่มอัปโหลดไฟล์เดี่ยวหรือหลายไฟล์ รองรับ `PDF`, `DOCX`, `XLSX`, `PPTX`, `PNG`, `JPG` (ขนาดไม่เกิน 25MB) พร้อมระบุ `Consent ID` (สำหรับข้อมูลจริง)
2. ระบบจะทำงานอัตโนมัติตามลำดับ:
   - ตรวจ **Magic Bytes** จริงของไฟล์, บล็อกไฟล์ Executable/มัลแวร์ และคำนวณ SHA-256
   - เก็บไฟล์ดิบลง S3 Bucket `raw-documents`
   - FastAPI ถอดข้อความ (ใช้ PyMuPDF / python-docx / openpyxl / python-pptx และ Tesseract OCR `tha+eng` สำหรับไฟล์สแกน/รูปภาพ), จำแนก 13 ประเภทเอกสาร, สกัดโครงสร้าง Profile + ทักษะ 13 หมวด + Provenance
   - แยก PII เข้ารหัสลง `PiiVault` และรัน **Quality Validation 5 ระดับ** (File Integrity → Completeness & OCR → Field Validation → Timeline Consistency → Human Review)
3. ใช้ช่องค้นหาและตัวกรอง (สถานะ, Synthetic/Real, ประเภทเอกสาร) เพื่อเลือกเอกสารที่ต้องการตรวจทาน

#### ส่วนที่ 2: ตรวจทานแบบ Side-by-Side (`/resumes/[id]/review`)
1. คลิกเข้าหน้า Review ของเอกสาร (Navbar ด้านบนจะซ่อนอัตโนมัติ; บนมือถือ/แท็บเล็ตจะมีปุ่มสลับแท็บระหว่างเอกสารกับฟอร์มแก้ไข)
2. **ฝั่งซ้าย (Document Viewer)**: แสดงเอกสารต้นฉบับ (หรือ PDF ที่ระบบเรนเดอร์จากข้อมูลสังเคราะห์) พร้อมไฮไลต์ข้อความอ้างอิง (Provenance)
3. **ฝั่งขวา (Profile Editor)**: แสดงข้อมูลโครงสร้างที่ AI สกัดได้, คะแนนความมั่นใจ และผลตรวจคุณภาพ 5 ระดับ
4. **แก้ไขแบบไม่ทำลายต้นฉบับ (Non-Destructive)**: เมื่อแก้ไขข้อมูล ระบบจะบันทึกลง `humanCorrectedData` โดยยังคง `originalExtractedData` เดิมของ AI ไว้ตรวจสอบย้อนหลัง
5. **ตัดสินและอนุมัติ**:
   - กด **`Approve`** (หรือคีย์ลัด `Cmd/Ctrl + Enter`) เพื่ออนุมัติ → ระบบจะคำนวณ `TrainingEligibilityStatus` อัตโนมัติ (หากเป็น Real Data ที่มี `AI_MODEL_TRAINING` + ผ่าน Quality Level 1–4 + Approved จะเปลี่ยนเป็น `APPROVED_FOR_TRAINING`)
   - กด **`Reject`** (หรือคีย์ลัด `Cmd + J`) เพื่อปฏิเสธเอกสารที่ไม่ผ่านเกณฑ์

---

### ขั้นตอนที่ 7: การนำเข้าและจัดการข้อมูลแท้จากภายนอก (Authentic DataHub M1–M4)
*เหมาะสำหรับ: `ADMIN`, `ML_ENGINEER` (Track A), `ANNOTATOR` (ตรวจระเบียน Track A), `RESEARCHER` (Track B), `AUDITOR` (อ่านอย่างเดียว)*

> ดูรายละเอียดสคริปต์ดาวน์โหลดไฟล์ต้นทางจากแหล่งภายนอกได้ที่ [`data/authentic/README.md`](data/authentic/README.md) และทดสอบ REST API ทั้งหมดได้ที่ Swagger `http://localhost:4000/docs`

วงจรการทำงานมาตรฐานมี **6 ขั้นตอน**:
1. **ขึ้นทะเบียน Dataset และ Source** (`ML_ENGINEER` / `ADMIN`):
   - `POST /api/v1/authentic/datasets` และ `POST /api/v1/authentic/sources`
   - สถานะเริ่มต้นเป็น `PENDING_REVIEW` และ `commercialAllowed = false` เสมอ (Fail-Closed)
2. **พิจารณาสิทธิ์ลิขสิทธิ์แบบ Dual-Flag** (`ADMIN` เท่านั้น):
   - `POST /api/v1/authentic/sources/:sourceId/license-reviews`
   - เลือก `APPROVE_COMMERCIAL` (เข้า `TRACK_A_COMMERCIAL` โดยต้องผ่านทั้ง `license_allows_commercial` และ `project_commercial_approved`), `APPROVE_RESEARCH_ONLY` (เข้า `TRACK_B_RESEARCH_ONLY`), หรือ `REJECT_CLASS_E` (บล็อกถาวร)
3. **สร้าง Draft Version และ Sync ข้อมูล** (`ML_ENGINEER` / `ADMIN`):
   - สร้าง Draft: `POST /api/v1/authentic/datasets/:id/versions/draft`
   - สั่ง Sync: `POST /api/v1/authentic/versions/:versionId/sync` (เรียก FastAPI `/internal/v1/authentic/ingest` ตรวจ SHA-256 ก่อนสกัด, รักษา `original_text` ตามต้นฉบับแบบ Zero-AI โดยมี PostgreSQL Trigger ป้องกันการแก้ไข, และแยกข้อมูลผิดพลาด/ซ้ำลงไฟล์ Quarantine JSONL)
   - กู้คืนเมื่อหยุดกลางทาง: `POST /api/v1/authentic/sync-jobs/:jobId/recover`
4. **ตรวจทานระเบียนข้อมูลแท้** (`ANNOTATOR` / `ADMIN` สำหรับ Track A):
   - ดูรายการ: `GET /api/v1/authentic/records/commercial` (หรือ `/records/research` สำหรับ Track B)
   - บันทึกผลตรวจ: `PATCH /api/v1/authentic/records/:recordId/review`
5. **อนุมัติและล็อกเวอร์ชันถาวร (Version Freeze)**:
   - อนุมัติเตรียม Freeze (`ADMIN`): `POST /api/v1/authentic/versions/:versionId/approve-for-freeze`
   - สั่ง Freeze: `POST /api/v1/authentic/versions/:versionId/freeze` → คำนวณ Merkle SHA-256, ผนึก `quality_evidence_snapshot` (Stage 7) ลงใน `manifest_snapshot_json` และล็อก `manifest_integrity_hash` ถาวร
   - ตรวจสอบ Manifest ย้อนหลังได้ทั้งผ่าน `GET /api/v1/authentic/versions/:versionId/manifest` และหน้า UI `/quality` (ดูขั้นตอนที่ 8.4)
6. **ประเมินสิทธิ์ก่อนส่งออก (Export Eligibility Gate)**:
   - Track A Commercial (`ML_ENGINEER` / `ADMIN`): `POST /api/v1/authentic/exports/commercial/evaluate`
   - Track B Research-Only (`RESEARCHER` / `ADMIN`): `POST /api/v1/authentic/exports/research/evaluate`
   - บังคับว่าเวอร์ชันต้องมีสถานะ `FROZEN` และตรง Track เท่านั้น

---

### ขั้นตอนที่ 8: ศูนย์ควบคุมคุณภาพ ความพร้อม 4 ด้าน, Human Review และ Version Freeze Audit (`/quality`)
*เหมาะสำหรับ: `ADMIN`, `ML_ENGINEER` (Track A), `ANNOTATOR` (Track A Review), `RESEARCHER` (Track B), `AUDITOR` (Read-Only ทั้ง 2 Track)*

เปิดหน้า **`http://localhost:3000/quality`** เพื่อควบคุมคุณภาพข้อมูลแท้ทั้งระบบ (Stages 2–8)

#### 8.1 การเลือก Track และเข้าใจการแสดงสถานะตามจริง
1. ที่แถบด้านบน เลือก Track ที่ต้องการตรวจสอบตามสิทธิ์ของคุณ:
   - **`Track A • เชิงพาณิชย์ (Commercial)`**: เห็นโดย `ADMIN`, `AUDITOR`, `ML_ENGINEER`, `ANNOTATOR`
   - **`Track B • วิจัยเท่านั้น (Research)`**: เห็นโดย `ADMIN`, `AUDITOR`, `RESEARCHER`
2. หากในเครื่องยังไม่มีข้อมูลแท้ (`0 รายการ`) ระบบจะแสดงกล่องแจ้งเตือนอย่างตรงไปตรงมาว่าสถานะความพร้อมจะยังไม่เปลี่ยนเป็น **พร้อมใช้งาน** จนกว่าจะนำเข้าและอนุมัติข้อมูลแท้จริง (ไม่นำข้อมูลจำลองมานับรวม)
3. กด **`อัปเดตข้อมูลล่าสุด`** ได้ทุกเมื่อเพื่อรีเฟรชข้อมูลทั้งหมด

#### 8.2 การประเมินและอ่านผลความพร้อมแยก 4 เป้าหมาย (Stage 7)
1. กดปุ่ม **`ประเมินความพร้อม 4 ด้าน`** ด้านบนขวา (สำหรับ `ADMIN`, `ML_ENGINEER`, `RESEARCHER`)
2. ตรวจสอบการ์ดความพร้อม 4 ใบที่ประเมินเกณฑ์แยกกันอย่างอิสระ:
   - **1. ความพร้อมข้อมูลแท้ (`AUTHENTIC_DATA_AVAILABILITY`)**: ตรวจว่ามีข้อมูลต้นฉบับแท้ที่ผ่านการยืนยันแล้วหรือไม่
   - **2. ความพร้อมสำหรับ RAG (`RAG_READINESS`)**: ตรวจความสะอาดของภาษาและความไม่ซ้ำซ้อนสำหรับระบบค้นคืน
   - **3. ความพร้อม Fine-Tuning (`FINETUNING_READINESS`)**: ตรวจความหลากหลาย 8 มิติและความสมบูรณ์สำหรับฝึกสอน LLM
   - **4. ความพร้อม Benchmark (`BENCHMARK_READINESS`)**: ตรวจความพร้อมการแยกชุดทดสอบ (Train/Eval Split)
3. แต่ละการ์ดจะแสดงสถานะ (เช่น `พร้อมใช้งาน`, `รอข้อมูลแท้`, `ข้อมูลยังไม่พอ`, `ยังมีช่องว่างข้อมูล`, `ยังไม่พร้อม`), จำนวนข้อมูลแท้ที่ประเมิน, เวอร์ชันนโยบาย (`qual-policy-1.0.0`) และรายการ **สิ่งที่ต้องทำต่อ (Blocking Gaps)**

#### 8.3 แท็บที่ 1: รายการประเมินคุณภาพกลาง & การอนุมัติโดยมนุษย์ (Stage 6 & 8 — `AssessmentReviewPanel`)
1. **รันการประเมินคุณภาพกลาง**: กดปุ่ม **`ตรวจคุณภาพกลาง`** หรือ **`สร้างการประเมินรอบใหม่`** ระบบจะรวมหลักฐานจาก Stage 2–5 ภายใต้ `qual-policy-1.0.0` และสร้างการ์ดประเมินใหม่
2. **เปิดดูรายละเอียด 9 มิติ**: คลิกที่การ์ดประเมินเพื่อเปิด `AssessmentReviewPanel` ด้านล่าง จะเห็นคะแนน/สถานะย่อยทั้ง 9 มิติ
3. **มอบหมายผู้ตรวจสอบ (เฉพาะ `ADMIN`)**:
   - กรอก **User ID ของผู้ตรวจที่ตรง Track** (เช่น `qa-annotator` สำหรับ Track A หรือ `qa-researcher` สำหรับ Track B) พร้อมหมายเหตุ แล้วกดมอบหมาย
4. **ส่งผลการตรวจสอบโดยมนุษย์ (Human Review Workflow)**:
   - ผู้ตรวจที่ตรง Track (หรือ `ADMIN`) เลือกสถานะใหม่:
     - **`กำลังตรวจสอบ` (`IN_REVIEW`)**: รับเรื่องและกำลังตรวจหลักฐาน
     - **`อนุมัติผ่าน` (`APPROVED`)**: หลักฐานคุณภาพครบถ้วน
     - **`ขอแก้ไขเพิ่มเติม` (`NEEDS_REVISION`)**: ต้องปรับปรุงหรือเพิ่มข้อมูล *(บังคับกรอกเหตุผล)*
     - **`ไม่ผ่านการตรวจ` (`REJECTED`)**: ปฏิเสธการประเมิน *(บังคับกรอกเหตุผล)*
     - **`Admin Override` (`OVERRIDDEN`)**: เฉพาะ `ADMIN` เท่านั้น *(บังคับกรอกเหตุผล)*
   - กดบันทึก ระบบจะบันทึกประวัติลง **Review History (Append-Only)** ด้านล่าง ไม่สามารถแก้ไขหรือลบย้อนหลังได้

#### 8.4 แท็บที่ 2: เวอร์ชันชุดข้อมูล การล็อกถาวร & Governance Audit (`VersionFreezeAuditPanel`)
1. ตรวจสอบรายการชุดข้อมูลแท้และเวอร์ชันทั้งหมดใน Track ที่เลือก พร้อมสถานะ (`DRAFT`, `VALIDATED`, `APPROVED_FOR_FREEZE`, `FROZEN`)
2. สำหรับเวอร์ชันที่ **`FROZEN`** แล้ว กดปุ่มตรวจสอบ Manifest เพื่อเรียก `GET /api/v1/authentic/versions/:versionId/manifest`:
   - ตรวจสอบ **Frozen Manifest JSON** แบบอ่านอย่างเดียว
   - ตรวจสอบ **`quality_evidence_snapshot`** ที่ถูกผนึกไว้ตอน Freeze
   - ตรวจสอบผลยืนยัน **`manifest_integrity_hash`** ว่าตรงกับค่าที่คำนวณใหม่หรือไม่ (ป้องกันการแก้ไขข้อมูลหลัง Freeze)
3. ส่วนด้านล่าง (มองเห็นเฉพาะ **`ADMIN`** และ **`AUDITOR`**) แสดง **Governance Audit Logs** ล่าสุดของระบบ Authentic & Quality Governance

#### 8.5 แท็บที่ 3: ความถูกต้องของภาษา & ตรวจภาษาข้อมูลจำลอง (Stage 2)
- **ส่วนบน (ข้อมูลแท้)**: แสดงรายการ Language Flags (`th`/`en`/`mixed`) ที่ตรวจพบการปนภาษาอังกฤษโดยไม่จำเป็นหรือผิดนโยบาย โดย **ไม่แก้ไข `original_text` ต้นฉบับ** (หากต้องปรับแก้จะสร้างเป็นระเบียนอนุพันธ์ `authentic_derived_records` ที่ติดธง `is_authentic_source = false`)
- **ส่วนล่าง (`SYNTHETIC_DIAGNOSTIC_ONLY` — อ่านอย่างเดียว)**: กดปุ่ม **`เริ่มตรวจภาษาข้อมูลจำลอง`** เพื่อตรวจสอบคุณภาพภาษาไทยในชุดข้อมูลจำลองเดิม แสดงยอดตรวจทั้งหมด / ผ่านเกณฑ์ / พบข้อสังเกต โดยแยกออกจากข้อมูลแท้อย่างเด็ดขาด

#### 8.6 แท็บที่ 4: ความซ้ำซ้อน & Embedding Cache (Stages 3–4)
- แสดงจำนวน **Embedding Cache** ใน Track ปัจจุบัน (แสดงเฉพาะสถิติ **ไม่เปิดเผย Raw Vector** ผ่าน API)
- แสดงรายการคู่ข้อมูลที่ซ้ำซ้อนแยกประเภทชัดเจน 4 สัญญาณ:
  - `EXACT_DUPLICATE` (ซ้ำตรงตัว)
  - `LEXICAL_SIMILARITY` (คล้ายเชิงคำผ่าน Thai TCC + MinHash LSH)
  - `SEMANTIC_SIMILARITY` (คล้ายเชิงความหมายผ่าน Embedding Provider: Gemini / OpenAI พร้อม PII pre-flight redaction)
  - `INTENT_SIMILARITY` (เจตนาและสมรรถนะซ้ำกัน)

#### 8.7 แท็บที่ 5: การวิเคราะห์ความหลากหลาย 8 มิติ (Stage 5)
- แสดงผลการวิเคราะห์ความหลากหลายบนข้อมูลแท้เท่านั้น (วัดค่า Shannon Entropy, Normalized Entropy, Simpson Index, Gini Concentration, Top-k share, Small-Sample Guard และรายการ Coverage Gaps) เพื่อใช้ประกอบการตัดสินใจก่อน Freeze และเทรนโมเดล

---

### ขั้นตอนที่ 9: การส่งออกชุดข้อมูล สั่ง Fine-Tuning และ Promote โมเดล (`/datasets`)
*เหมาะสำหรับ: `ADMIN`, `ML_ENGINEER` (การ Promote ขึ้น `PRODUCTION` เฉพาะ `ADMIN`)*

#### ส่วนที่ 1: ส่งออกชุดข้อมูล (Dataset Export + Zero PII Gate)
1. เปิดหน้า **`/datasets`** กรอกชื่อชุดข้อมูล (`Export Name`)
2. เลือกรูปแบบปลายทาง 1 ใน **8 รูปแบบ**: `ALPACA`, `SHAREGPT`, `CHATML`, `EMBEDDING`, `JSON`, `JSONL`, `CSV`, `XLSX`
3. กำหนดตัวกรอง (`Dataset Type`, `Industry`, เลือกเฉพาะ Synthetic หรือรวมข้อมูลจริงที่ผ่าน Consent + Approved) และสัดส่วน `Train / Val` (ส่วนที่เหลือเป็น `Test`)
4. ติ๊กช่องยืนยัน **Zero PII Leakage** แล้วกดสร้าง Export
   - ระบบตัดฟิลด์ PII + รัน Regex Redaction 100%, แบ่ง Split แบบ **Candidate-Grouped SHA-256** (ป้องกันข้อมูลบุคคลเดียวกันหลุดข้าม Train/Test), อัปโหลดไฟล์และ `manifest.json` ลง MinIO (`dataset-exports`) และบันทึก Run ลง **MLflow**
5. ในตารางประวัติ Export สามารถกด **ดาวน์โหลดไฟล์** หรือกด **ดู Manifest** เพื่อตรวจสอบ SHA-256, DVC Hash และจำนวนรายการแต่ละ Split

#### ส่วนที่ 2: สั่ง Fine-Tuning โมเดล (PEFT LoRA / QLoRA)
1. เลือกโหมดการทำงาน:
   - **`DRY_RUN`** *(ค่าเริ่มต้น)*: ตรวจสอบ PEFT/LoRA hyperparameters และสแกน Zero-PII ทุกบรรทัดของชุดข้อมูล *(ไม่สร้าง Checkpoint ปลอมและไม่ลงทะเบียน `ModelVersion`)*
   - **`REAL_TRAINING`**: ดาวน์โหลดชุด Export จริง ตรวจ Schema + Zero-PII แล้วส่งไปยัง `GPU_TRAINING_WORKER_URL` หรือ OpenAI Fine-Tuning API (สำหรับ `gpt-*` เมื่อตั้งค่า `OPENAI_API_KEY`) หากยังไม่ได้ตั้งค่าจะคืน HTTP `503 Service Unavailable` ตามจริง
2. กดปุ่มสั่งเทรนที่แถวของชุด Export ที่ต้องการ และติดตามสถานะงานในตาราง Training Jobs

#### ส่วนที่ 3: นำโมเดลขึ้น Production (Model Registry & 8-Point Integrity Gate)
- วงจรชีวิตโมเดลมี 4 สถานะ: `CANDIDATE` → `STAGING` → `PRODUCTION` → `ARCHIVED`
- การกด Promote ขึ้น **`PRODUCTION`** (ทำได้เฉพาะ **`ADMIN`**) ต้องผ่าน **8-Point Production Integrity Gate** ทุกข้อ:
  1. `artifactUri` ไม่ใช่ค่าชั่วคราว (`pending://` / `simulated://`)
  2. มีไฟล์ Artifact อยู่จริงใน MinIO/SeaweedFS (หรือเป็น `ft:*` บน OpenAI)
  3. งานเทรนต้นทางมีสถานะ `COMPLETED` และไม่ใช่ `DRY_RUN` / `CONFIG_ONLY_DRY_RUN`
  4. ชุดข้อมูลจริงที่ใช้เทรนไม่มี Consent ที่ถูกเพิกถอนหรือหมดอายุ
  5. `benchmarkScore !== null` และ `benchmarkScore >= minQualityScore` (ค่าเริ่มต้น `0.80`)
  6. ผ่านการสแกน `piiScanPassed === true`
  7. Archive โมเดล `PRODUCTION` ตัวเก่าชื่อเดียวกันแบบ Atomic
  8. บันทึก `AuditLog` (`MODEL_PROMOTED_TO_PRODUCTION`)
- เมื่อขึ้น `PRODUCTION` แล้ว ระบบ **InterviewX Core** จะดึงข้อมูลโมเดลที่ใช้งานอยู่ผ่าน `GET /api/v1/training/models/active`

---

### ขั้นตอนที่ 10: การติดตามสมดุลข้อมูล สุขภาพระบบ และ Audit Logs (`/analytics`)
*เหมาะสำหรับ: ทุกบทบาทที่ได้รับสิทธิ์ (Audit Logs เฉพาะ `ADMIN` และ `AUDITOR`)*

1. เปิดหน้า **`/analytics`**
2. **ติดตามความหลากหลายของชุดข้อมูล**: ตรวจสอบ **Shannon-Wiener Diversity Index**, สัดส่วน Synthetic vs Real Data, การกระจายตัวของตำแหน่งงาน/ระดับอาวุโส และ **Top Skills Heatmap**
3. **ติดตามสุขภาพระบบ**: ดูค่า API & Parsing Latency (p95) และสถานะคิว Redis / BullMQ ทั้ง 4 คิว (`document-processing`, `synthetic-generation`, `dataset-export`, `consent-storage-cleanup`)
4. **ตรวจสอบ Audit Logs** (`ADMIN` / `AUDITOR`): ค้นหาและตรวจสอบประวัติการกระทำสำคัญทั้งหมดในระบบ (การเข้าถึง PII, การเพิกถอน Consent, การเปลี่ยน Role, การ Promote โมเดล)

---

## 6. กฎเหล็กด้านความปลอดภัย PDPA และธรรมาภิบาลข้อมูล

1. **แยก Synthetic, Real Candidate และ Authentic Data อย่างเด็ดขาด**: ห้ามแก้ไขหรือปลอมแปลงข้อมูลจำลองให้เป็นข้อมูลแท้ และห้ามนำข้อมูลจำลองมานับผ่านเกณฑ์ Readiness ของข้อมูลแท้
2. **ไม่มี Consent = ห้ามนำข้อมูลผู้สมัครจริงเข้าสู่ระบบ**: เอกสารจริงทุกไฟล์ต้องผูกกับ `ConsentRecord` สถานะ `ACTIVE` และมีวัตถุประสงค์ที่ตรงกับกิจกรรม
3. **ห้ามส่งออก PII 100%**: ห้ามพยายามนำข้อมูลจาก `PiiVault` ไปรวมในชุดข้อมูลเทรนหรือชุดทดสอบเด็ดขาด
4. **ห้ามนำ Track B ปนกับ Track A และห้ามนำ Class E เข้าสู่ระบบ**: ข้อมูลวิจัย (`TRACK_B_RESEARCH_ONLY`, `commercial_allowed = false`) ห้ามนำไปใช้ในโมเดลเชิงพาณิชย์ และห้ามนำข้อมูลที่ Scrape มาโดยไร้สิทธิ์เข้าสู่ระบบ
5. **ไม่แก้ไขข้อความต้นฉบับของข้อมูลแท้ (`original_text`) และไม่ปลอมแปลงตัวเลขผลลัพธ์**: การปรับแก้ภาษาต้องทำผ่าน `authentic_derived_records` (`is_authentic_source = false`) และห้ามใช้ `DRY_RUN` หรือผลประเมินจำลองเพื่อข้าม Production Gate

---

## 7. การตรวจสอบระบบ ชุดทดสอบอัตโนมัติ และคำถามที่พบบ่อย (Verification & FAQ)

### 7.1 คำสั่งรันชุดทดสอบและตรวจสอบโค้ด (Automated Verification)
```bash
# 1. Backend: Unit & Integration Tests (28 ไฟล์, 154 tests), Typecheck, Lint & Build
cd apps/backend
bun test src/
bunx prisma validate
bun run typecheck
bun run lint
bun run build

# 2. AI Service: Parser, Deep Extraction, Synthetic, Training & Quality Stages 2–5
cd services/ai-service
python -m pytest -v

# 3. Authentic Collection Pipeline Invariants (Track A / Track B & Checksum)
PYTHONPATH=data/authentic/scripts python -m pytest -v data/authentic/scripts/test_pipeline_invariants.py

# 4. Frontend: Typecheck, Lint & Production Build
cd apps/frontend
bun run typecheck
bun run lint
bun run build
```

### 7.2 คำถามที่พบบ่อย (FAQ & Troubleshooting)

- **Q: ทำไมกด Export ในหน้า `/datasets` แล้วขึ้น Error `400 Bad Request`?**  
  **A:** ระบบไม่อนุญาตให้ส่งออกชุดข้อมูลว่าง (`0 รายการ`) กรุณาตรวจสอบว่ามีข้อมูลสังเคราะห์ใน `/synthetic` (`qualityStatus = VERIFIED`) หรือเอกสารใน `/resumes` ที่ผ่านการ `Approve` และตรงกับตัวกรองที่เลือกแล้วหรือไม่

- **Q: สร้างข้อมูลใน `/synthetic` แล้ว ทำไมบางประเภทไม่ไปขึ้นในหน้า `/resumes`?**  
  **A:** ข้อมูลสังเคราะห์ทั้ง 10 มิติจะถูกเก็บใน `dataset_records` (ดูได้ในตารางด้านล่างหน้า `/synthetic` และส่งออกได้ที่ `/datasets`) ส่วนการซิงก์ไปยัง `/resumes` จะทำเฉพาะ 3 ประเภทที่เป็นเอกสารประวัติบุคคล ได้แก่ `profile`, `resume` และ `academic_cv`

- **Q: ทำไมหน้า `/quality` แสดงสถานะ "รอข้อมูลแท้" ทั้งที่สร้างข้อมูลสังเคราะห์ไว้แล้ว?**  
  **A:** ระบบแยกข้อมูลสังเคราะห์ออกจากข้อมูลแท้อย่างเด็ดขาด (Fail-Closed) การ์ดความพร้อม 4 ด้านใน `/quality` จะเปลี่ยนเป็น **พร้อมใช้งาน** เมื่อนำเข้าข้อมูลแท้จากแหล่งภายนอกที่ผ่านการอนุมัติลิขสิทธิ์ (เช่น TPQI / ESCO / O*NET) และผ่านการตรวจคุณภาพ + Human Review แล้วเท่านั้น หากต้องการตรวจภาษาไทยของข้อมูลจำลอง ให้ใช้ส่วน **`SYNTHETIC_DIAGNOSTIC_ONLY`** ในแท็บภาษา

- **Q: ทำไมกด Assign Reviewer หรือ Admin Override ใน `/quality` ไม่ได้ หรือได้ `403 Forbidden`?**  
  **A:** การมอบหมายผู้ตรวจ (`Assign Reviewer`) และ `Admin Override` สงวนสิทธิ์เฉพาะบทบาท **`ADMIN`** เท่านั้น นอกจากนี้ผู้ตรวจที่ถูกมอบหมายต้องมีสิทธิ์ตรงกับ Track ของการประเมินนั้นด้วย (`ANNOTATOR`/`ML_ENGINEER` สำหรับ Track A, `RESEARCHER` สำหรับ Track B)

- **Q: ทำไมสั่ง `REAL_TRAINING` แล้วได้ `503 Service Unavailable`?**  
  **A:** ระบบไม่สร้างตัวเลขเทรนปลอม การรัน `REAL_TRAINING` ต้องกำหนด `GPU_TRAINING_WORKER_URL` หรือ `OPENAI_API_KEY` (สำหรับโมเดล `gpt-*`) ใน `.env` ก่อน หากต้องการทดสอบเพียงการตั้งค่า PEFT/LoRA และ Zero-PII check ให้เลือกโหมด `DRY_RUN`

- **Q: ทำไมกดดู PII Vault, อนุมัติลิขสิทธิ์ Authentic หรือ Promote โมเดลขึ้น Production แล้วได้ `403 Forbidden`?**  
  **A:** สิทธิ์การถอดรหัส `PiiVault`, การอนุมัติลิขสิทธิ์ Authentic DataHub และการ Promote โมเดลขึ้น `PRODUCTION` ถูกจำกัดไว้เฉพาะบทบาท **`ADMIN`** เท่านั้น

---

## 10. คู่มือใช้งานแท็บชุดข้อมูลสัมภาษณ์ IT (`DS01–DS06`) ใน `/quality`

หลังการปรับขอบเขตสู่ **Software & IT Internship / Entry-level Interview** (Wave 1: `Frontend Developer`, `Backend Developer`; Wave 1.5: `QA / Software Tester`) ทีมงานสามารถจัดการชุดข้อมูลสัมภาษณ์และส่งออกเข้าสู่ InterviewX Core ได้ที่หน้า **`http://localhost:3000/quality`** → แท็บ **"ชุดข้อมูลสัมภาษณ์ IT (DS01–DS06)"**:

1. **ตรวจสอบขอบเขตและเกณฑ์คุณภาพ 12 มิติ (`qual-policy-2.0.0`)**:
   - ระบบแสดงแถบสถานะ Active Domain, เกณฑ์ `NFR02` (`Pearson r >= 0.70`, `MAE <= 15`) และสรุปจำนวนรายการในแต่ละกลุ่ม `DS01–DS06`
2. **ลำดับสถานะการอนุมัติ (ห้าม Auto-Approve)**:
   - ข้อมูลที่นำเข้าหรือสร้างใหม่จะเริ่มที่ `NORMALIZED` → เมื่อกดตรวจอัตโนมัติจะเปลี่ยนเป็น **`VALIDATED`** หรือ `NEEDS_REVISION` เท่านั้น (ไม่ข้ามเป็น `APPROVED` อัตโนมัติ)
   - ผู้เชี่ยวชาญ (`ADMIN` / `ANNOTATOR` SME) ตรวจสอบตามเกณฑ์ **7 ข้อ** (`Technical Accuracy`, `Question Clarity`, `Competency Alignment`, `Expected Concepts`, `Rubric Dimensions 4 มิติ`, `Score Anchors`, `Reference Answer & STAR`) ก่อนอนุมัติเป็น **`APPROVED`**
3. **การส่งออกชุดข้อมูล 7 ไฟล์เข้าสู่ InterviewX Core (`Core Bundle Export`)**:
   - เฉพาะบทบาท `ADMIN` หรือ `ML_ENGINEER` สามารถกรอกเวอร์ชัน (เช่น `1.0.0`) และกด **Export Core Bundle**
   - ระบบจะบังคับเงื่อนไข Fail-Closed (ต้องมี `DS01`, `DS03` ที่ `APPROVED` และ `DS04` ครบทั้ง 4 มิติของ Core) จากนั้นสร้างไฟล์ 7 รายการพร้อม `dataset_manifest.json` และ Canonical SHA-256 ลงใน SeaweedFS `dataset-exports/core-bundles/<version>/`
   - กด **Verify SHA-256** เพื่อตรวจสอบความสมบูรณ์ของ Manifest ได้ตลอดเวลา และ `ADMIN` สามารถสั่ง Rollback (`DEPRECATED`) ได้พร้อมบันทึก `AuditLog`
