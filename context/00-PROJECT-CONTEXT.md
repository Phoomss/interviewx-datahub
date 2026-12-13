# 00. บริบทโครงการ (Project Context)

เอกสารนี้สรุปภาพรวม บริบททางธุรกิจ วัตถุประสงค์หลัก และสารบัญเอกสารบริบททั้งหมดของโครงการ **InterviewX DataHub** เพื่อเป็นฐานความเข้าใจร่วมกันสำหรับทีมพัฒนาและตัวแทนปัญญาประดิษฐ์ (AI Agents)

---

## 1. ภาพรวมโครงการ (Project Overview)

**InterviewX DataHub** คือแพลตฟอร์มบริหารจัดการข้อมูลภายใน (Internal Data Management Platform) ที่ออกแบบมาเพื่อรวบรวม (Collect), ประมวลผล (Process), ตรวจสอบความถูกต้อง (Validate), ทำคำอธิบายประกอบ (Annotate), และจัดเตรียมชุดข้อมูลเรซูเม / ประวัติการทำงาน (Resume / CV / Candidate Profile) สำหรับใช้ในการฝึกสอนและปรับแต่งโมเดลภาษาขนาดใหญ่ (Large Language Model - LLM) ของระบบ **InterviewX**

### 1.1 ปัญหาทางธุรกิจและเป้าหมาย (Problem Statement & Goals)
1. **การขาดแคลนข้อมูลเรซูเมคุณภาพสูงที่มีโครงสร้างชัดเจน**: ข้อมูลเรซูเมในโลกจริงส่วนใหญ่อยู่ในรูปแบบเอกสารไร้โครงสร้าง (Unstructured PDF/DOCX) มีรูปแบบที่หลากหลาย ข้อมูลกระจัดกระจาย และยากต่อการนำมาใช้เทรนโมเดลสัมภาษณ์งาน
2. **ความเสี่ยงด้านข้อมูลส่วนบุคคล (PII & Data Privacy)**: การนำข้อมูลจริงมาใช้ต้องผ่านความยินยอม (Consent) และปฏิบัติตามกฎหมาย PDPA/GDPR อย่างเคร่งครัด
3. **ความหลากหลายและความสมดุลของข้อมูล (Data Diversity & Bias)**: ต้องครอบคลุมตำแหน่งงาน ทักษะ อุตสาหกรรม และระดับประสบการณ์ที่หลากหลาย

### 1.2 วัตถุประสงค์หลัก (Primary Objectives)
- สร้างแพลตฟอร์ม Dataset Management ที่เชื่อถือได้และตรวจสอบย้อนกลับได้ (Traceable & Auditable)
- เริ่มต้นด้วยการสร้างและใช้ **Synthetic Data (ข้อมูลสังเคราะห์)** คุณภาพสูง เพื่อเร่งสปีดการเทรนโมเดลโดยไม่มีข้อจำกัดเรื่อง PII
- รองรับการนำเข้า **Real-world Data (ข้อมูลจริง)** ที่ได้รับความยินยอมอย่างถูกต้องตามกฎหมายในระยะถัดไป พร้อมระบบแยก PII และจัดการ Consent Withdrawal
- มี Pipeline การสกัดข้อมูล (Data Extraction), ตรวจสอบคุณภาพ (Human-in-the-loop QA), และ Export ชุดข้อมูลสำหรับ LLM Fine-tuning / RAG อย่างเป็นมาตรฐาน

---

## 2. สถานะปัจจุบันของคลังโค้ด (Current Repository State)

ณ ปัจจุบัน คลังโค้ด (`interviewx-datahub`) ได้พัฒนาและจัดวางโครงสร้าง Monorepo เต็มรูปแบบแล้ว:
- **`apps/backend`**: NestJS 10 + Prisma ORM (PostgreSQL 16) + BullMQ (Redis 7) + Swagger + JWT RBAC 6 บทบาท ครอบคลุม `auth`, `documents`, `consent`, `synthetic`, `taxonomy`, `export`, `training`, `analytics`, `queue`, `storage` และ `authentic` (Authentic DataHub M1–M4)
- **`apps/frontend`**: Next.js + TypeScript + Tailwind CSS + TanStack Query + Zod พร้อมหน้า Login, Dashboard, Synthetic Studio, Resume Repository & Side-by-Side Review, Taxonomy Manager, Consent & PII Vault, Datasets/Training และ Analytics
- **`services/ai-service`**: FastAPI + Pydantic v2 + PyMuPDF + python-docx + openpyxl + python-pptx + Tesseract OCR สำหรับถอดเอกสาร, สกัดโครงสร้างโปรไฟล์, สังเคราะห์ข้อมูล 10 มิติ, Fine-Tuning/Evaluation Runner และ Authentic DataHub Zero-AI Extraction/Normalization
- **`data/authentic/` & `infra/seaweedfs/`**: ไปป์ไลน์จัดเก็บและตรวจสอบข้อมูลจริงจากแหล่งภายนอกที่ตรวจสอบลิขสิทธิ์แล้ว (`O*NET 31.0`, `ESCO v1.2.1`, `TPQI`, `OPM`, `VA PBI`, `UK Success Profiles`, `ILR Speaking`, `AnthropicInterviewer`) พร้อม Manifest, Checksums, Dual-IAM SeaweedFS S3 config และรายงาน Live Verification (V1–V4)
- **เอกสารสถาปัตยกรรมและคู่มือระบบ**: [`AGENTS.md`](../AGENTS.md), [`SYSTEM.md`](../SYSTEM.md) และชุดเอกสารใน `context/` (00–11)

---

## 3. สารบัญเอกสารบริบท (Context Index)

เอกสารในโฟลเดอร์ `context/` แบ่งหน้าที่ความรับผิดชอบอย่างเป็นเอกเทศ ดังนี้:

| ลำดับ | เอกสาร | หน้าที่และความรับผิดชอบหลัก |
| :--- | :--- | :--- |
| 00 | [`00-PROJECT-CONTEXT.md`](file:///Users/mac/Desktop/interviewx-datahub/context/00-PROJECT-CONTEXT.md) | ภาพรวมโครงการ วัตถุประสงค์ สถานะคลังโค้ด และสารบัญ |
| 01 | [`01-REQUIREMENTS.md`](file:///Users/mac/Desktop/interviewx-datahub/context/01-REQUIREMENTS.md) | ข้อกำหนดเชิงหน้าที่และไม่ใช่เชิงหน้าที่ (Functional & Non-Functional Requirements) และ User Personas |
| 02 | [`02-ARCHITECTURE.md`](file:///Users/mac/Desktop/interviewx-datahub/context/02-ARCHITECTURE.md) | สถาปัตยกรรมระบบโดยรวม บทบาทของแต่ละ Service และรูปแบบการสื่อสาร |
| 03 | [`03-DATABASE.md`](file:///Users/mac/Desktop/interviewx-datahub/context/03-DATABASE.md) | โครงสร้างฐานข้อมูล PostgreSQL, Prisma Schema, ER Diagram และแนวทางการจัดเก็บ |
| 04 | [`04-API-CONTRACT.md`](file:///Users/mac/Desktop/interviewx-datahub/context/04-API-CONTRACT.md) | สัญญาการเชื่อมต่อ API ระหว่าง Next.js, NestJS และ FastAPI รวมถึง DTO และ Error Standard |
| 05 | [`05-DATA-PIPELINE.md`](file:///Users/mac/Desktop/interviewx-datahub/context/05-DATA-PIPELINE.md) | กระบวนการสกัดข้อมูลเอกสาร (Ingestion, Parsing, Validation, Annotation Flow) |
| 06 | [`06-SYNTHETIC-DATA.md`](file:///Users/mac/Desktop/interviewx-datahub/context/06-SYNTHETIC-DATA.md) | ยุทธศาสตร์การสร้างข้อมูลสังเคราะห์ เทมเพลต และเกณฑ์การประเมินคุณภาพ |
| 07 | [`07-LLM-TRAINING.md`](file:///Users/mac/Desktop/interviewx-datahub/context/07-LLM-TRAINING.md) | การจัดเตรียมและ Export ชุดข้อมูลสำหรับ LLM (Alpaca, ShareGPT, DVC/MLflow) |
| 08 | [`08-SECURITY-PRIVACY.md`](file:///Users/mac/Desktop/interviewx-datahub/context/08-SECURITY-PRIVACY.md) | นโยบายความปลอดภัย การแยกเก็บ PII มาตรการ PDPA และ Audit Trail |
| 09 | [`09-UI-UX.md`](file:///Users/mac/Desktop/interviewx-datahub/context/09-UI-UX.md) | ข้อกำหนดหน้าจอการทำงาน (UI/UX), การแสดงผลแบบ Side-by-side, และ Annotation Workspace |
| 10 | [`10-TESTING.md`](file:///Users/mac/Desktop/interviewx-datahub/context/10-TESTING.md) | กลยุทธ์การทดสอบ (Unit, Integration, E2E, Data Pipeline Quality Testing) |
| 11 | [`11-ROADMAP.md`](file:///Users/mac/Desktop/interviewx-datahub/context/11-ROADMAP.md) | แผนการพัฒนาแบบเป็นระยะ (Milestones, Deliverables และความเสี่ยง) |

---

## 4. กฎเกณฑ์และข้อตกลงทางเทคนิค (Core Technical Principles)

อ้างอิงจาก [`AGENTS.md`](file:///Users/mac/Desktop/interviewx-datahub/AGENTS.md):
1. **NestJS** เป็นศูนย์กลางของ Core Business Logic, สิทธิ์ผู้ใช้งาน, REST API สำหรับ Frontend และควบคุม Data Lifecycle
2. **FastAPI** รับผิดชอบงานประมวลผลทาง AI และเอกสาร (Document Parsing, Information Extraction, Synthetic Generation)
3. **Next.js** ติดต่อสื่อสารกับ NestJS เท่านั้น ไม่เรียกตรงไปยัง FastAPI
4. **PostgreSQL** จัดเก็บข้อมูลที่มีโครงสร้างและ Metadata
5. **MinIO** จัดเก็บไฟล์เอกสารต้นฉบับ (PDF/DOCX) และ Artifacts
6. **Redis** จัดการคิวงานเบื้องหลัง (Background Job Queue) และแคช
7. **การแยกความจริงและสิ่งสังเคราะห์**: ข้อมูลสังเคราะห์ (`synthetic`) และข้อมูลจริง (`real-world`) ต้องแยกออกจากกันอย่างเด็ดขาดและระบุแหล่งที่มาได้เสมอ
8. **ไม่มีการใช้ข้อมูลหลอกในระดับ Production**: ห้ามจำลองข้อมูลสำเร็จแบบ Fake เพื่อหลบเลี่ยงความล้มเหลวของระบบจริง

---

## 5. ข้อตกลงเชิงสถาปัตยกรรมที่สรุปแล้ว (Resolved Architecture Decisions)

1. **โครงสร้างโค้ดแบบ Monorepo**: ใช้ **Bun Workspaces** (`apps/*`, `packages/*` ใน `package.json` ระดับราก) สำหรับ TypeScript (`apps/backend`, `apps/frontend`) และแยก `services/ai-service` สำหรับ Python FastAPI
2. **Python Environment Manager**: ใช้ `requirements.txt` / `requirements-dev.txt` ร่วมกับ Python Virtual Environment (`.venv`) ใน `services/ai-service` และ Docker Multi-Stage builds ใน `docker-compose.yml`
3. **Message Queue Orchestration**: ใช้ **BullMQ** ใน NestJS ร่วมกับ Redis 7 เป็นตัวจัดการคิวหลัก (`document-processing`, `synthetic-generation`, `dataset-export`, `consent-storage-cleanup`) แล้วเรียก FastAPI ผ่าน Internal HTTP REST (`x-internal-service-key`) ตามกฎใน `AGENTS.md`
4. **Object Storage**: ใช้ **SeaweedFS S3-Compatible (`chrislusf/seaweedfs`)** ผ่าน MinIO SDK รองรับทั้ง bucket ทั่วไป (`raw-documents`, `dataset-exports`) และ Dual-IAM buckets แยก Track ของ Authentic DataHub

---

## 6. ประเด็นที่ยังพัฒนาต่อเนื่อง (Ongoing Evolution)

1. **การขยาย UI สำหรับ Authentic DataHub & Training Governance**: เชื่อมต่อหน้าจอจัดการ Authentic Sources, License Reviews และ Version Freeze บน Frontend เพิ่มเติมจาก Backend REST API ที่มีอยู่แล้ว
2. **GPU Training Worker**: เชื่อมต่อ `GPU_TRAINING_WORKER_URL` สำหรับงาน `REAL_TRAINING` และ Benchmark Evaluation บนฮาร์ดแวร์ GPU จริง (ปัจจุบันรองรับ `DRY_RUN` และ OpenAI Fine-Tuning API)
