# คู่มือการใช้งานระบบ InterviewX DataHub สำหรับทีมงาน (Team User Manual)

> **เอกสารสำหรับ**: ทีมพัฒนา, ML Engineer, Data Annotator, Researcher, Auditor และผู้ดูแลระบบ (Admin / DPO)  
> **เวอร์ชันระบบ**: InterviewX DataHub 3.0 (Core Platform + Authentic DataHub M1–M4)  
> **อ้างอิงเชิงเทคนิค**: [`SYSTEM.md`](SYSTEM.md) | [`AGENTS.md`](AGENTS.md) | [`data/authentic/README.md`](data/authentic/README.md)

---

## สารบัญ (Table of Contents)

1. [ระบบ InterviewX DataHub คืออะไร?](#1-ระบบ-interviewx-datahub-คืออะไร)
2. [โครงสร้างระบบและช่องทางเข้าใช้งาน](#2-โครงสร้างระบบและช่องทางเข้าใช้งาน)
3. [บทบาทและสิทธิ์ผู้ใช้งาน (6 Internal Roles)](#3-บทบาทและสิทธิ์ผู้ใช้งาน-6-internal-roles)
4. [ชุดข้อมูลในระบบมาจากไหน? (3 แหล่งข้อมูลหลัก)](#4-ชุดข้อมูลในระบบมาจากไหน-3-แหล่งข้อมูลหลัก)
5. [ขั้นตอนการทำงานทีละขั้น (Step-by-Step Workflows)](#5-ขั้นตอนการทำงานทีละขั้น-step-by-step-workflows)
   - [5.1 การเข้าสู่ระบบ (`/login`)](#51-การเข้าสู่ระบบ-login)
   - [5.2 การจัดการผังอุตสาหกรรมและทักษะ (`/taxonomy`)](#52-การจัดการผังอุตสาหกรรมและทักษะ-taxonomy)
   - [5.3 การสร้างและตรวจสอบข้อมูลสังเคราะห์ (`/synthetic`)](#53-การสร้างและตรวจสอบข้อมูลสังเคราะห์-synthetic)
   - [5.4 การจัดการความยินยอมและ PII Vault (`/consent`)](#54-การจัดการความยินยอมและ-pii-vault-consent)
   - [5.5 การอัปโหลด สกัดข้อมูล และตรวจทานเอกสาร (`/resumes` & `/resumes/[id]/review`)](#55-การอัปโหลด-สกัดข้อมูล-และตรวจทานเอกสาร-resumes--resumesidreview)
   - [5.6 การส่งออกชุดข้อมูล เทรนโมเดล และนำขึ้น Production (`/datasets`)](#56-การส่งออกชุดข้อมูล-เทรนโมเดล-และนำขึ้น-production-datasets)
   - [5.7 การติดตามความหลากหลายและธรรมาภิบาล (`/analytics`)](#57-การติดตามความหลากหลายและธรรมาภิบาล-analytics)
   - [5.8 การใช้งานระบบ Authentic DataHub (ข้อมูลมาตรฐานภายนอก)](#58-การใช้งานระบบ-authentic-datahub-ข้อมูลมาตรฐานภายนอก)
6. [กฎเหล็กด้านความปลอดภัยและ PDPA ที่ทีมต้องปฏิบัติ](#6-กฎเหล็กด้านความปลอดภัยและ-pdpa-ที่ทีมต้องปฏิบัติ)
7. [การเปิดใช้งานระบบเบื้องต้นและคำถามที่พบบ่อย (Quick Start & FAQ)](#7-การเปิดใช้งานระบบเบื้องต้นและคำถามที่พบบ่อย-quick-start--faq)

---

## 1. ระบบ InterviewX DataHub คืออะไร?

**InterviewX DataHub** คือ **แพลตฟอร์มบริหารจัดการชุดข้อมูลภายในองค์กร (Internal Data Management Platform)** สำหรับรวบรวม สกัด ตรวจสอบคุณภาพ จัดหมวดหมู่ ส่งออกชุดข้อมูล และกำกับดูแลการฝึกสอนโมเดลภาษาขนาดใหญ่ (**InterviewX LLM**)

### ทำไมต้องมีระบบนี้?
การพัฒนา AI สัมภาษณ์งานและวิเคราะห์เรซูเม (InterviewX) มีความท้าทาย 4 ด้านที่ DataHub ถูกสร้างมาเพื่อแก้ปัญหาโดยเฉพาะ:
1. **ขาดแคลนข้อมูลสัมภาษณ์งานที่ครอบคลุมหลายสายอาชีพ**: แก้ด้วย **Universal Synthetic Studio** ที่สร้างข้อมูลสังเคราะห์ได้ 10 มิติ ครอบคลุม 15 อุตสาหกรรม 80+ สายอาชีพ และ **Authentic DataHub** ที่นำเข้าข้อมูลมาตรฐานอาชีพและแนวสัมภาษณ์จริงที่ตรวจสอบลิขสิทธิ์แล้ว
2. **ความเสี่ยงด้านข้อมูลส่วนบุคคล (PDPA / GDPR)**: แยกข้อมูลระบุตัวตน (PII) ออกจากข้อมูลเทรนด้วย **PII Vault (AES-256-GCM)**, ระบบความยินยอม (Consent & Purpose Limitation), และ **Zero PII Leakage Gate** ก่อน Export ทุกครั้ง
3. **คุณภาพและความถูกต้องของข้อมูลก่อนเทรน**: มีระบบตรวจคุณภาพอัตโนมัติ 5 ระดับ, การตรวจความสอดคล้องข้ามเอกสาร, และพื้นที่ทำงาน **Human-in-the-Loop Side-by-Side Review** ให้คนตรวจทานก่อนอนุมัติ
4. **ความสามารถในการตรวจสอบย้อนกลับ (Lineage & Reproducibility)**: ทุกไฟล์ Export มี SHA-256 Hash (`manifest.json` + DVC Hash), บันทึกประวัติลง **MLflow**, และควบคุมการนำโมเดลขึ้น Production ด้วย **8-Point Production Integrity Gate**

---

## 2. โครงสร้างระบบและช่องทางเข้าใช้งาน

ระบบแบ่งการทำงานเป็นบริการย่อย (Decoupled Microservices) ดังนี้:

```mermaid
flowchart LR
    User["ทีมงาน\n(Browser)"] -->|HTTPS + JWT| FE["Frontend Studio\n(Next.js :3000)"]
    FE -->|REST API| BE["Backend Core\n(NestJS :4000)"]
    BE -->|Internal API| AI["AI Service\n(FastAPI :8000)"]
    BE --> PG[("PostgreSQL 16\nข้อมูลโครงสร้าง, Vault, Audit")]
    BE --> RD[("Redis 7\nBullMQ 4 คิวงาน")]
    BE & AI --> S3[("SeaweedFS / MinIO S3\nไฟล์ดิบ, Exports, Track A/B")]
    BE --> ML[("MLflow :5001\nLineage & Experiments")]
```

| บริการ / หน้าจอ | URL (Local / Docker) | หน้าที่หลัก |
| :--- | :--- | :--- |
| **Frontend Web Studio** | `http://localhost:3000` | หน้าจอหลักสำหรับทีมงาน (`/login`, `/`, `/synthetic`, `/resumes`, `/taxonomy`, `/consent`, `/datasets`, `/analytics`) |
| **Backend REST API & Swagger** | `http://localhost:4000/docs` | เอกสารและหน้าทดสอบ REST API ทั้งหมด (Prefix `/api/v1`) |
| **AI Service OpenAPI Docs** | `http://localhost:8000/docs` | เอกสาร Internal API ของ FastAPI (เรียกใช้ผ่าน Backend เท่านั้น) |
| **SeaweedFS / MinIO Console** | `http://localhost:9001` | จัดการ Object Storage Buckets |
| **MLflow Tracking UI** | `http://localhost:5001` | ดูประวัติ Dataset Export, DVC Hash และ Training Runs |

---

## 3. บทบาทและสิทธิ์ผู้ใช้งาน (6 Internal Roles)

ระบบใช้การยืนยันตัวตนด้วย **JWT** และตรวจสอบสิทธิ์ฝั่งเซิร์ฟเวอร์ทุก Endpoint (ไม่สามารถปลอม Role จากฝั่ง Browser ได้) แบ่งเป็น **6 บทบาท**:

| บทบาท (Role) | หน้าที่หลัก | สิ่งที่ทำได้ | สิ่งที่ถูกจำกัด |
| :--- | :--- | :--- | :--- |
| **`ADMIN`** | ผู้ดูแลระบบ / DPO | ทำได้ทุกอย่าง: จัดการ Consent, ถอดรหัสดู `PiiVault`, อนุมัติลิขสิทธิ์ Authentic DataHub, เปลี่ยน Role, อนุมัติโมเดลขึ้น `PRODUCTION`, ดู Audit Logs | — |
| **`ML_ENGINEER`** | วิศวกร AI / ML | สร้างข้อมูลสังเคราะห์, จัดการ Taxonomy, ส่งออก Dataset, สร้าง/รัน Training Job, จัดการ Authentic Track A (Commercial) | ห้ามดู `PiiVault`, ห้ามอนุมัติลิขสิทธิ์ Authentic, ห้ามเข้าถึง Track B Research, ห้าม Promote โมเดลขึ้น `PRODUCTION` |
| **`ANNOTATOR`** | ผู้ตรวจสอบคุณภาพข้อมูล | เปิดหน้า Review Side-by-Side แก้ไขและอนุมัติ/ปฏิเสธเอกสารเรซูเม และตรวจทานระเบียน Track A | ห้ามดู `PiiVault`, ห้าม Export Dataset, ห้ามสั่งเทรน, ห้ามเข้าถึง Track B |
| **`RESEARCHER`** | นักวิจัย | เข้าถึงและส่งออกข้อมูลวิจัย **Track B (`TRACK_B_RESEARCH_ONLY`)** ใน Authentic DataHub เท่านั้น | ห้ามเข้าถึง/ส่งออก Track A Commercial, ห้ามดู `PiiVault` |
| **`AUDITOR`** | ผู้ตรวจสอบธรรมาภิบาล | อ่าน Audit Logs, License Reviews, Governance Reports และตรวจสอบ Storage Isolation Posture | **Read-Only 100%** ห้ามสร้าง แก้ไข ลบ อนุมัติ หรือส่งออกข้อมูลใดๆ |
| **`VIEWER`** | ผู้ดูข้อมูลทั่วไป | ดูแดชบอร์ดและ Metadata พื้นฐาน (เป็นบทบาทตั้งต้นเมื่อสมัครสมาชิกใหม่) | ห้ามแก้ไข ส่งออก หรือเข้าถึงข้อมูลอ่อนไหว |

---

## 4. ชุดข้อมูลในระบบมาจากไหน? (3 แหล่งข้อมูลหลัก)

ระบบบังคับแยกแหล่งที่มาของข้อมูลออกเป็น **3 ประเภทอย่างเด็ดขาด** เพื่อป้องกันการปนเปื้อนทางกฎหมายและลิขสิทธิ์:

### แหล่งที่ 1: ข้อมูลสังเคราะห์ (Synthetic Data) — *พร้อมใช้งานเร็ว ไร้ PII 100%*
* **ที่มา**: สร้างขึ้นโดย **AI Service** (`services/ai-service`) จากคลังข้อมูลตั้งต้นภายในโค้ด (**Data Banks**) ประกอบด้วย:
  * **Name Banks**: ชื่อ-นามสกุลไทย (พร้อมคำอ่านโรมันและชื่อเล่น) และชื่อสากลหลากหลายภูมิภาค
  * **Institution Banks**: คลังมหาวิทยาลัยไทย 120+ แห่ง (ม.วิจัยแห่งชาติ, ม.รัฐ, มรภ. 38 แห่ง, มทร. 9 แห่ง, เอกชน) และมหาวิทยาลัยชั้นนำโลก 50+ แห่ง พร้อมองค์กรตามสายงาน
  * **Profile Dimensions & Interview Banks**: บุคลิกผู้สมัคร (Persona Archetypes), ใบรับรองวิชาชีพ, คลังคำถามสัมภาษณ์, คำตอบ 6 ระดับคุณภาพ, เกณฑ์ประเมิน (Rubrics) และสถานการณ์จริยธรรม
  * **LLM Enhancer (Optional)**: หากตั้งค่า `GEMINI_API_KEY` หรือ `OPENAI_API_KEY` ระบบจะใช้ LLM ช่วยเพิ่มความหลากหลายของภาษาและบริบท
* **โครงสร้าง**: ครอบคลุม **15 อุตสาหกรรม 80+ ตำแหน่งงาน** และสร้างได้ **10 มิติข้อมูล**:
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
* **การจัดเก็บ**: บันทึกลงตาราง `dataset_records` (`isSynthetic = true`, `qualityStatus = 'VERIFIED'`) และสำหรับ `profile`, `resume`, `academic_cv` จะถูกซิงก์ไปตาราง `documents` + `parsed_profiles` ด้วย

### แหล่งที่ 2: ข้อมูลเอกสารผู้สมัครจริงที่ได้รับความยินยอม (Real Authorized Candidate Data)
* **ที่มา**: ไฟล์เอกสารจริงที่อัปโหลดเข้าสู่ระบบ (`PDF`, `DOCX`, `XLSX`, `PPTX`, `PNG`, `JPG`) ครอบคลุม 13 ประเภทเอกสาร (เช่น `RESUME`, `CV`, `ACADEMIC_CV`, `PORTFOLIO`, `TRANSCRIPT`, `CERTIFICATE` ฯลฯ)
* **เงื่อนไขบังคับ**:
  * ต้องผูกกับเจ้าของข้อมูล (`Subject` รหัส `SUBJ-YYYY-XXXX`) และหนังสือยินยอม (`ConsentRecord`) ที่สถานะ `ACTIVE`
  * ข้อมูลระบุตัวตน (ชื่อ, อีเมล, เบอร์โทร, ที่อยู่, เลขบัตรประชาชน, พาสปอร์ต, วันเกิด) ถูกแยกเข้ารหัส **AES-256-GCM** ลงตาราง `pii_vault` ทันที
  * ข้อมูลประวัติการทำงานและทักษะถูกเก็บแยกใน `parsed_profiles` และต้องผ่านการตรวจคุณภาพ 5 ระดับ + คนกด **Approve** จึงจะผ่านสิทธิ์ `APPROVED_FOR_TRAINING`

### แหล่งที่ 3: ข้อมูลจริงจากแหล่งภายนอกที่ตรวจสอบลิขสิทธิ์แล้ว (Authentic DataHub)
* **ที่มา**: แหล่งข้อมูลสาธารณะ/ภาครัฐ/วิชาการด้านมาตรฐานอาชีพ ทักษะ และแนวการสัมภาษณ์ที่ผ่านการตรวจลิขสิทธิ์และขึ้นทะเบียนไว้ใน `data/authentic/` (**19 แหล่ง**) แยกเป็น 4 กลุ่มชัดเจน:
  * **Track A — Commercial-Safe (ใช้เชิงพาณิชย์ได้หลังผ่าน Dual-Flag Approval)**:
    * `O*NET 31.0` (USDOL/ETA) — อาชีพ, ภาระงาน, สมรรถนะ (`22,860` records)
    * `ESCO v1.2.1` (European Commission) — อาชีพ, ทักษะ, กลุ่มอาชีพ ISCO-08 (`17,597` records)
    * `TPQI` (สถาบันคุณวุฒิวิชาชีพ ผ่าน `data.go.th`) — มาตรฐานคุณวุฒิวิชาชีพภาษาไทย (`3,606` records)
    * `U.S. OPM Structured Interviews & MOSAIC` (`112`), `UK Civil Service Success Profiles` (`98`), `U.S. VA PBI` (`12`), `U.S. ILR Speaking Scale` (`11`)
    * *(อีก 2 แหล่งคือ BLS OOH XML และ ILO ISCO-08 Direct ติด WAF 403 ต้องดาวน์โหลดผ่านเบราว์เซอร์มาวางเอง)*
  * **Track B — Research-Only (วิจัยเท่านั้น ห้ามใช้เชิงพาณิชย์ `commercial_allowed = false`)**:
    * `AnthropicInterviewer` (`1,250` transcripts — เก็บแยกใน Track B เท่านั้น)
    * `MIT Interview Dataset` และ `RecruitView` (ติด DUA — ยังไม่ได้ดาวน์โหลด)
  * **Pending Review (5 แหล่ง)**: รอตรวจสอบเงื่อนไขลิขสิทธิ์ (เช่น TPQI-NET PDF/API, สำนักงาน ก.พ., MHESI, NSO TSCO, CEFR) — ยังไม่ดาวน์โหลด
  * **Rejected Class E (2 แหล่ง — ห้ามนำเข้าเด็ดขาด)**: ชุดข้อมูลที่ Scrape มาโดยไม่มี Consent (เช่น LiveCareer) หรือชุดข้อมูลสังเคราะห์จาก LLM ภายนอก
* **การจัดเก็บ**: แยกตารางฐานข้อมูล 8 ตาราง (`authentic_*`) และแยก 5 Buckets ใน S3/SeaweedFS แบบ Dual-IAM ไม่ปะปนกับข้อมูลผู้สมัครหรือข้อมูลสังเคราะห์

---

## 5. ขั้นตอนการทำงานทีละขั้น (Step-by-Step Workflows)

```mermaid
flowchart TD
    Step1["1. เข้าสู่ระบบ\n(/login)"] --> Step2["2. ตรวจสอบ/ปรับผังอาชีพ\n(/taxonomy)"]
    Step2 --> BranchA["สาย A: สร้างข้อมูลสังเคราะห์\n(/synthetic)"]
    Step2 --> BranchB["สาย B: นำเข้าเอกสารจริง\n(/consent ➔ /resumes)"]
    BranchB --> Review["3. ตรวจทาน Side-by-Side\n(/resumes/:id/review)"]
    BranchA --> Export["4. ส่งออกชุดข้อมูล + Zero PII Gate\n(/datasets)"]
    Review --> Export
    Export --> Train["5. สั่ง Fine-Tuning & Promote โมเดล\n(/datasets)"]
    Export --> Monitor["6. ตรวจความหลากหลาย & Audit\n(/analytics)"]
```

### 5.1 การเข้าสู่ระบบ (`/login`)
1. เปิด `http://localhost:3000/login`
2. กรอกอีเมลและรหัสผ่าน (ในสภาพแวดล้อม Local/Dev หากฐานข้อมูลยังไม่มี Admin ระบบจะสร้างบัญชีตั้งต้น `admin@interviewx.internal` อัตโนมัติ)
3. หลังล็อกอิน แถบเมนูด้านบน (**Floating Capsule Navbar**) จะแสดงปุ่ม **`เมนูระบบทั้งหมด`** สำหรับสลับหน้า และแสดงบทบาทปัจจุบันของคุณ

---

### 5.2 การจัดการผังอุตสาหกรรมและทักษะ (`/taxonomy`)
*เหมาะสำหรับ: `ADMIN`, `ML_ENGINEER`*
1. ไปที่หน้า **`/taxonomy`** เพื่อดูโครงสร้าง **15 อุตสาหกรรม**, **80+ ตำแหน่งงาน**, หมวดหมู่/รูปแบบการสัมภาษณ์, ระดับอาวุโส และคลังทักษะ
2. หากต้องการเพิ่มอุตสาหกรรม อาชีพ หรือทักษะใหม่ สามารถกดเพิ่มผ่านหน้าจอ (หรือ API `/api/v1/taxonomy/*`) ข้อมูลใหม่จะไปปรากฏให้เลือกทันทีในหน้า `/synthetic` และ `/datasets`

---

### 5.3 การสร้างและตรวจสอบข้อมูลสังเคราะห์ (`/synthetic`)
*เหมาะสำหรับ: `ADMIN`, `ML_ENGINEER`*
1. ไปที่หน้า **`/synthetic`** (*Universal Synthetic Dataset Studio*)
2. **ตั้งค่าการสร้างข้อมูล**:
   * เลือก **ประเภทชุดข้อมูล (1 ใน 10 มิติ)** เช่น `profile`, `resume`, `interview_question`, `interview_answer`, `rubric_evaluation` ฯลฯ
   * เลือก **อุตสาหกรรม** และ **ตำแหน่งงาน** (เลือกพร้อมกันได้หลายตำแหน่ง)
   * เลือก **หมวดหมู่การสัมภาษณ์**, **ระดับอาวุโส**, **ภาษา** (`en`, `th`, `mixed`), **ระดับความยาก** และ **จำนวนต่อตำแหน่ง (Batch Size)**
3. **ทดสอบดูก่อนสร้างจริง**: กดปุ่ม **`ดูตัวอย่างสด (Live Preview)`** เพื่อตรวจสอบรูปแบบและคุณภาพข้อมูล 1 ตัวอย่าง
4. **สั่งสร้างชุดข้อมูล**: กดปุ่ม **`สั่งสร้างชุดข้อมูล`** ระบบจะส่งงานไปยัง FastAPI และบันทึกลงตาราง **`คลังข้อมูลสังเคราะห์ล่าสุด (Universal Dataset Records)`** ด้านล่างด้วยสถานะ `VERIFIED`
5. **การตรวจสอบและนำไปใช้ต่อ**:
   * กดปุ่ม **`ตรวจสอบ`** ที่แถวข้อมูลเพื่อเปิดดูเนื้อหา JSON ในหน้าต่าง Preview
   * หากสร้างประเภท `profile`, `resume` หรือ `academic_cv` ข้อมูลจะถูกซิงก์ไปที่หน้า **`/resumes`** อัตโนมัติด้วย
   * เมื่อได้จำนวนข้อมูลที่ต้องการแล้ว คลิกไปที่หน้า **`/datasets`** เพื่อส่งออกเป็นไฟล์เทรนโมเดล (ดูข้อ 5.6)

---

### 5.4 การจัดการความยินยอมและ PII Vault (`/consent`)
*เหมาะสำหรับ: `ADMIN` (DPO)*

> **สำคัญ**: ห้ามอัปโหลดเอกสารจริงของผู้สมัครโดยไม่มี `ConsentRecord` ที่สถานะ `ACTIVE`

1. **บันทึกความยินยอมใหม่**: ในหน้า **`/consent`** กรอกรหัสเจ้าของข้อมูล (`subjectIdentifier`), ฐานทางกฎหมาย (`LegalBasis`), ประเภทความยินยอม, หมวดเอกสารที่อนุญาต (`permittedDataCategories`) และวัตถุประสงค์ที่อนุญาต (`permittedPurposes` — ต้องมี **`AI_MODEL_TRAINING`** หากจะนำไปเทรนโมเดล)
2. **ทดสอบการประเมินสิทธิ์**: ใช้ส่วน **Authorization Decision Tester** เพื่อทดสอบว่า `Consent ID` ดังกล่าวได้รับอนุญาตให้ทำกิจกรรมที่ต้องการหรือไม่ (ระบบจะบันทึกผลลง `ProcessingAuthorizationLog`)
3. **การดู PII Vault (เฉพาะ `ADMIN`)**: กรอก `Document ID` เพื่อขอถอดรหัสดูข้อมูลส่วนบุคคล ทุกครั้งที่เปิดดูจะถูกบันทึกใน `PiiAccessLog` ถาวร
4. **การเพิกถอนความยินยอม (Right to be Forgotten)**:
   * กดปุ่มเพิกถอนที่รายการ Consent (`POST /api/v1/consent/:id/revoke`)
   * ระบบจะเปลี่ยนสถานะ Consent เป็น `WITHDRAWN`, ล้างข้อมูลใน `PiiVault` (`isPurged = true`), ลบไฟล์ดิบออกจาก MinIO/SeaweedFS (ลองซ้ำ 3 ครั้ง หาก Storage ขัดข้องจะตั้งเป็น `DELETION_PENDING` และให้คิว BullMQ `consent-storage-cleanup` ตามลบจนสำเร็จ) และตัดเอกสารออกจากสิทธิ์การเทรนถาวร

---

### 5.5 การอัปโหลด สกัดข้อมูล และตรวจทานเอกสาร (`/resumes` & `/resumes/[id]/review`)
*เหมาะสำหรับ: `ADMIN` (อัปโหลดข้อมูลจริง), `ANNOTATOR` / `ML_ENGINEER` (ตรวจทาน)*

1. **อัปโหลดเอกสาร**:
   * ไปที่หน้า **`/resumes`** กดอัปโหลดไฟล์เดี่ยวหรือหลายไฟล์ (`PDF`, `DOCX`, `XLSX`, `PPTX`, `PNG`, `JPG` ขนาดไม่เกิน 25MB)
   * ระบบจะตรวจสอบ **Magic Bytes**, โครงสร้าง OOXML และสแกนมัลแวร์/Executable ก่อนบันทึกไฟล์ลง MinIO (`raw-documents`)
   * AI Service จะถอดข้อความ (พร้อม OCR ภาษา `tha+eng` สำหรับไฟล์สแกน/ภาพ), สกัดข้อมูลโครงสร้าง + Provenance, แยก PII ลง `PiiVault` และรัน **Quality Validation 5 ระดับ**
2. **ตรวจทานแบบ Side-by-Side (`/resumes/[id]/review`)**:
   * คลิกเข้าหน้า Review ของเอกสาร (แถบ Navbar ด้านบนจะซ่อนอัตโนมัติเพื่อเพิ่มพื้นที่ทำงาน)
   * **ฝั่งซ้าย**: แสดงเอกสารต้นฉบับ (หรือ PDF ที่เรนเดอร์จากข้อมูลสังเคราะห์)
   * **ฝั่งขวา**: แสดงข้อมูลโครงสร้างที่ AI สกัดได้ พร้อม Provenance และผลการตรวจคุณภาพ
   * แก้ไขข้อมูลที่ AI สกัดผิดพลาด (ระบบจะเก็บไว้ใน `humanCorrectedData` โดย **ไม่เขียนทับ** `originalExtractedData` ต้นฉบับของ AI)
   * กด **`Approve`** (คีย์ลัด `Cmd/Ctrl + Enter`) เพื่อรับรองข้อมูล หรือ **`Reject`** (`Cmd + J`) หากเอกสารใช้ไม่ได้ — เมื่อ Approve แล้ว ระบบจะประเมิน `TrainingEligibilityStatus` ให้อัตโนมัติ

---

### 5.6 การส่งออกชุดข้อมูล เทรนโมเดล และนำขึ้น Production (`/datasets`)
*เหมาะสำหรับ: `ADMIN`, `ML_ENGINEER` (Promote ขึ้น Production เฉพาะ `ADMIN`)*

#### ขั้นตอนที่ 1: ส่งออกชุดข้อมูล (Dataset Export)
1. ไปที่หน้า **`/datasets`** กรอกชื่อชุดข้อมูล (`Export Name`)
2. เลือกรูปแบบปลายทาง (`ALPACA`, `SHAREGPT`, `CHATML`, `EMBEDDING`, `JSON`, `JSONL`, `CSV`, `XLSX`)
3. เลือกตัวกรอง (`Dataset Type`, `Industry`, เลือกว่าเอาเฉพาะข้อมูลสังเคราะห์หรือรวมข้อมูลจริงที่ผ่าน Consent + Approved) และตั้งสัดส่วน `Train / Val` (ที่เหลือจะเป็น `Test`)
4. ติ๊กช่องยืนยัน **Zero PII Leakage** แล้วกดสร้าง Export
   * ระบบจะตัดฟิลด์ PII + รัน Regex Redaction 100%, แบ่ง Split ด้วย Candidate-Grouped SHA-256, อัปโหลดไฟล์และ `manifest.json` ลง MinIO (`dataset-exports`) และบันทึก Run ลง **MLflow**
5. ในตารางประวัติ Export สามารถกด **ดาวน์โหลดไฟล์** หรือกด **ดู Manifest** เพื่อตรวจสอบ SHA-256 และสถิติ Split

#### ขั้นตอนที่ 2: สั่ง Fine-Tuning โมเดล
1. เลือกโหมดการรัน:
   * **`DRY_RUN`** *(ค่าเริ่มต้น)*: ตรวจสอบ PEFT/QLoRA config และสแกน Zero-PII ทุกบรรทัดของชุดข้อมูล (ไม่สร้าง Checkpoint หรือลงทะเบียนโมเดลปลอม)
   * **`REAL_TRAINING`**: ส่งชุดข้อมูลไปเทรนจริงผ่าน `GPU_TRAINING_WORKER_URL` หรือ OpenAI Fine-Tuning API (หากไม่ได้ตั้งค่า ระบบจะแจ้ง HTTP `503` อย่างตรงไปตรงมา)
2. กดปุ่มสั่งเทรนที่แถวของชุดข้อมูล Export นั้น

#### ขั้นตอนที่ 3: นำโมเดลขึ้น Production (Model Registry & 8-Point Gate)
* โมเดลที่ลงทะเบียนจะมี 4 สถานะ: `CANDIDATE` → `STAGING` → `PRODUCTION` → `ARCHIVED`
* การกด Promote สู่ `PRODUCTION` (ทำได้เฉพาะ **`ADMIN`**) ต้องผ่าน **8-Point Production Integrity Gate**:
  1. `artifactUri` ไม่ใช่ค่าชั่วคราว (`pending://` / `simulated://`)
  2. มีไฟล์ Artifact อยู่จริงใน MinIO/SeaweedFS (หรือเป็น `ft:*` บน OpenAI)
  3. งานเทรนต้นทางเสร็จสมบูรณ์ (`COMPLETED`) และไม่ใช่ `DRY_RUN`
  4. ชุดข้อมูลจริงที่ใช้เทรนไม่มี Consent ที่ถูกเพิกถอน
  5. `benchmarkScore >= minQualityScore` (ค่าเริ่มต้น `0.80`)
  6. ผ่านการสแกน `piiScanPassed === true`
  7. Archive โมเดล `PRODUCTION` ตัวเก่าแบบ Atomic
  8. บันทึก `AuditLog` (`MODEL_PROMOTED_TO_PRODUCTION`)
* เมื่อขึ้น `PRODUCTION` แล้ว ระบบ **InterviewX Core** จะดึงโมเดลที่ใช้งานอยู่ผ่าน `GET /api/v1/training/models/active`

---

### 5.7 การติดตามความหลากหลายและธรรมาภิบาล (`/analytics`)
*เหมาะสำหรับ: ทุกบทบาทที่ได้รับสิทธิ์ (Audit Logs เฉพาะ `ADMIN` / `AUDITOR`)*
* ตรวจสอบ **Shannon-Wiener Diversity Index** เพื่อดูว่าชุดข้อมูลมีความหลากหลายสมดุลหรือไม่
* ดูสัดส่วน **Synthetic vs Real Data**, การกระจายตัวของตำแหน่งงาน/ระดับอาวุโส และ **Top Skills Heatmap**
* ตรวจสอบประสิทธิภาพระบบ (API & Parsing Latency p95, สถานะคิว Redis/BullMQ) และตรวจสอบประวัติ **Audit Logs**

---

### 5.8 การใช้งานระบบ Authentic DataHub (ข้อมูลมาตรฐานภายนอก)
*ปัจจุบันควบคุมผ่าน CLI Pipeline (`data/authentic/scripts/`) และ Backend REST API (`/api/v1/authentic/*` ดูเอกสารได้ใน Swagger `http://localhost:4000/docs`)*

วงจรการทำงานมาตรฐานมี 6 ขั้นตอน:
1. **ขึ้นทะเบียน Dataset & Source** (`ML_ENGINEER` / `ADMIN`): `POST /api/v1/authentic/datasets` และ `POST /api/v1/authentic/sources` (สถานะเริ่มต้นเป็น `PENDING_REVIEW`, `commercialAllowed = false` เสมอแบบ Fail-Closed)
2. **พิจารณาสิทธิ์ลิขสิทธิ์แบบ Dual-Flag** (`ADMIN` เท่านั้น): `POST /api/v1/authentic/sources/:sourceId/license-reviews` เลือก `APPROVE_COMMERCIAL` (เข้า Track A) หรือ `APPROVE_RESEARCH_ONLY` (เข้า Track B) หรือ `REJECT_CLASS_E`
3. **สร้าง Draft Version และ Sync ข้อมูล** (`ML_ENGINEER` / `ADMIN`):
   * `POST /api/v1/authentic/datasets/:id/versions/draft`
   * `POST /api/v1/authentic/versions/:versionId/sync` (เรียก FastAPI `/internal/v1/authentic/ingest` ตรวจ SHA-256, รักษา `original_text` โดยไม่ใช้ AI เติมข้อความ, และแยกข้อมูลผิดพลาด/ซ้ำลงไฟล์ Quarantine)
   * หากเกิดข้อผิดพลาดกลางทาง สามารถกู้คืนจาก Checkpoint ได้ผ่าน `POST /api/v1/authentic/sync-jobs/:jobId/recover`
4. **ตรวจทานระเบียนข้อมูล** (`ANNOTATOR` สำหรับ Track A): ดูรายการที่ `GET /api/v1/authentic/records/commercial` และบันทึกผลตรวจที่ `PATCH /api/v1/authentic/records/:recordId/review`
5. **อนุมัติและ Freeze เวอร์ชัน**:
   * `POST /api/v1/authentic/versions/:versionId/approve-for-freeze` (`ADMIN`)
   * `POST /api/v1/authentic/versions/:versionId/freeze` (คำนวณ Merkle SHA-256 และล็อก Manifest ถาวร)
6. **ประเมินสิทธิ์ก่อนส่งออก**:
   * Track A Commercial (`ML_ENGINEER` / `ADMIN`): `POST /api/v1/authentic/exports/commercial/evaluate`
   * Track B Research-Only (`RESEARCHER` / `ADMIN`): `POST /api/v1/authentic/exports/research/evaluate`

*(สำหรับการรันสคริปต์ดาวน์โหลด/ตรวจสอบไฟล์จากต้นทาง สามารถดูคำสั่งได้ที่ [`data/authentic/README.md`](data/authentic/README.md))*

---

## 6. กฎเหล็กด้านความปลอดภัยและ PDPA ที่ทีมต้องปฏิบัติ

1. **แยก Synthetic กับ Real เสมอ**: ห้ามแก้ไขหรือปลอมแปลงข้อมูลสังเคราะห์ให้เป็นข้อมูลจริง
2. **ไม่มี Consent = ห้ามนำข้อมูลจริงเข้าสู่ระบบ**: ข้อมูลผู้สมัครจริงทุกไฟล์ต้องมี Consent ที่ถูกต้องและยังไม่หมดอายุ
3. **ห้ามส่งออก PII**: ห้ามพยายามดึงข้อมูลจาก `PiiVault` ไปรวมในชุดข้อมูลเทรนโมเดลเด็ดขาด
4. **ห้ามนำ Track B ปนกับ Track A และห้ามนำ Class E เข้าสู่ระบบ**: ข้อมูลวิจัย (`commercial_allowed = false`) ห้ามนำไปใช้ในโมเดลเชิงพาณิชย์ และห้ามนำข้อมูลที่ Scrape มาโดยไร้สิทธิ์เข้าสู่ระบบ
5. **ไม่ปลอมแปลงตัวเลขผลลัพธ์**: ห้ามใช้ `DRY_RUN` หรือผลประเมินจำลองเพื่อข้ามด่าน Production Gate

---

## 7. การเปิดใช้งานระบบเบื้องต้นและคำถามที่พบบ่อย (Quick Start & FAQ)

### การเปิดรันระบบทั้งหมดด้วย Docker Compose
```bash
# 1. สร้างและเปิดทุกบริการ (PostgreSQL, Redis, SeaweedFS/MinIO, MLflow, AI Service, Backend, Frontend)
docker compose up -d --build

# 2. ตรวจสอบว่าทุก Container มีสถานะ Up / healthy
docker compose ps
```

### คำถามที่พบบ่อย (FAQ)

* **Q: ทำไมกด Export ในหน้า `/datasets` แล้วขึ้น Error `400 Bad Request`?**  
  **A:** ระบบไม่อนุญาตให้ส่งออกชุดข้อมูลว่าง (0 รายการ) กรุณาตรวจสอบว่ามีข้อมูลสังเคราะห์ใน `/synthetic` (`qualityStatus = VERIFIED`) หรือเอกสารใน `/resumes` ที่ผ่านการ `Approve` และตรงกับตัวกรองที่เลือกแล้วหรือไม่

* **Q: สร้างข้อมูลใน `/synthetic` แล้ว ทำไมบางประเภทไม่ไปขึ้นในหน้า `/resumes`?**  
  **A:** ปกติข้อมูลสังเคราะห์ทั้ง 10 มิติจะถูกเก็บใน `dataset_records` (ดูได้ในตารางด้านล่างหน้า `/synthetic` และส่งออกได้ที่ `/datasets`) ส่วนการซิงก์ไปยัง `/resumes` จะทำเฉพาะ 3 ประเภทที่เป็นเอกสารประวัติบุคคล ได้แก่ `profile`, `resume` และ `academic_cv`

* **Q: ทำไมสั่ง `REAL_TRAINING` แล้วได้ `503 Service Unavailable`?**  
  **A:** ระบบไม่สร้างตัวเลขเทรนปลอม การรัน `REAL_TRAINING` ต้องกำหนด `GPU_TRAINING_WORKER_URL` หรือ `OPENAI_API_KEY` (สำหรับโมเดล `gpt-*`) ใน `.env` ก่อน หากต้องการทดสอบเพียงการตั้งค่า PEFT/LoRA ให้เลือกโหมด `DRY_RUN`

* **Q: ทำไมกดดู PII Vault หรือ Promote โมเดลแล้วได้ `403 Forbidden`?**  
  **A:** สิทธิ์การถอดรหัส `PiiVault`, การอนุมัติลิขสิทธิ์ Authentic และ การ Promote โมเดลขึ้น `PRODUCTION` ถูกจำกัดไว้เฉพาะบทบาท **`ADMIN`** เท่านั้น
