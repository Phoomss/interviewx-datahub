# 05. ไปป์ไลน์การประมวลผลข้อมูล (Data Processing Pipeline)

เอกสารนี้ระบุรายละเอียดขั้นตอนการประมวลผลข้อมูลเรซูเมตั้งแต่การนำเข้าจนถึงการรับรองคุณภาพ (Ingestion to Training-Ready State) สำหรับ **InterviewX DataHub** อ้างอิงสถาปัตยกรรมจาก [`02-ARCHITECTURE.md`](file:///Users/mac/Desktop/interviewx-datahub/context/02-ARCHITECTURE.md) และสัญญา API จาก [`04-API-CONTRACT.md`](file:///Users/mac/Desktop/interviewx-datahub/context/04-API-CONTRACT.md)

---

## 1. ผังการทำงานของไปป์ไลน์ข้อมูล (Pipeline Flowchart)

```mermaid
flowchart TD
    StartIngest["1. เริ่มต้นนำเข้าเอกสาร\n(Upload PDF/DOCX/XLSX/PPTX/Image หรือ Trigger Synthetic)"] --> SaveMinIO["2. ตรวจ Magic Bytes & EICAR\nบันทึกไฟล์ดิบลง MinIO (raw-documents)"]
    SaveMinIO --> EnqueueParse["3. ส่ง Job เข้าสู่ Redis Queue\n(BullMQ: document-processing)"]
    
    subgraph WorkerProcessing["การประมวลผลเบื้องหลัง (Background Worker & AI Service)"]
        EnqueueParse --> WorkerPick["4. NestJS Worker ดึง Job จากคิว"]
        WorkerPick --> CallFastAPI["5. เรียก FastAPI: /internal/v1/parser/extract-text"]
        CallFastAPI --> TextExtract["6. สกัดข้อความดิบ & OCR (tha+eng)\n(PyMuPDF, python-docx, openpyxl, python-pptx)"]
        TextExtract --> LLMExtract["7. เรียก Deep Extractor สกัดโครงสร้าง\n(Gemini / OpenAI / Heuristic + Pydantic v2)"]
        LLMExtract --> SeparatePII["8. แยก PII ลง PiiVault (AES-256-GCM)\nและเก็บ ParsedProfile + FieldProvenanceRecord"]
    end

    SeparatePII --> QualityGate{"9. ตรวจสอบคุณภาพ 5 ระดับ\n(DocumentQualityValidation)"}
    QualityGate -- ผ่านเกณฑ์ --> SaveParsed["10. บันทึกสถานะ PARSED / AWAITING_REVIEW"]
    QualityGate -- ล้มเหลว/ผิดรูปแบบ --> DeadLetter["อัปเดตสถานะเป็น PARSE_FAILED\nบันทึก Validation Issues"]

    SaveParsed --> HumanReview{"11. Human-in-the-Loop QA\n(Annotator ตรวจสอบในระบบ)"}
    HumanReview -- ผ่านการรับรอง --> Approved["สถานะ: APPROVED\n+ ตรวจ TrainingEligibilityService"]
    HumanReview -- มีการแก้ไขข้อมูล --> Corrected["บันทึก humanCorrectedData & AnnotationReview\n(ไม่ทับ originalExtractedData)"]
    HumanReview -- ไม่สามารถใช้งานได้ --> Rejected["สถานะ: REJECTED\n(ไม่นำไปใช้เทรน)"]
```

---

## 2. รายละเอียดขั้นตอนการประมวลผล (Processing Stages)

### 2.1 ขั้นตอนที่ 1: การนำเข้าและการจัดเก็บ (Ingestion & Storage)
- **การตรวจสอบขั้นต้น (Pre-validation)**: ตรวจสอบ Magic Bytes จริงของไฟล์ (รองรับ `PDF`, `DOCX`, `XLSX`, `PPTX`, `PNG`, `JPG`) ตรวจโครงสร้าง OOXML (`[Content_Types].xml`), ตรวจ EICAR / PE / ELF header และจำกัดขนาดไม่เกิน 25MB (`FileValidatorUtil`)
- **การจัดเก็บวัตถุดิบ (Raw Storage)**: บันทึกไฟล์ลง MinIO/SeaweedFS ใน Bucket `raw-documents` พร้อมคำนวณ `checksumSha256`
- **การบันทึกสถานะ**: สร้างแถวข้อมูลในตาราง `documents` (`Document`) ด้วยสถานะ `UPLOADED`

### 2.2 ขั้นตอนที่ 2: การสกัดข้อความดิบและ OCR (Text Extraction & OCR)
- ฝั่ง **FastAPI** ดาวน์โหลด Stream ข้อมูลจาก MinIO/SeaweedFS
- รองรับ **PyMuPDF** (PDF + Raster OCR fallback ภาษา `tha+eng` ผ่าน `tesseract-ocr`), **python-docx** (DOCX), **openpyxl** (XLSX), **python-pptx** (PPTX) และภาพ **PNG/JPG**
- เก็บข้อมูลรายหน้า (`DocumentPage` พร้อม `ocrApplied`, `ocrConfidence`, `tablesJson`) และรายส่วน (`DocumentSection`)

### 2.3 ขั้นตอนที่ 3: การสกัดโครงสร้างข้อมูลเชิงลึก (Deep Extraction & Provenance)
- ส่งข้อความดิบเข้า `LlmExtractor` (รองรับ Gemini / OpenAI พร้อม Heuristic Fallback เมื่อไม่มี API Key) เพื่อสกัดตาม **Pydantic v2** (`DeepProfileData`: Profile, Educations, Experiences, Skills 13 หมวด, Projects, Certifications, Academic Research และ `ExtractedPII`)
- **Provenance Tracking**: บันทึกลงตาราง `field_provenances` (`FieldProvenanceRecord`) พร้อม `pageNumber`, `sectionName`, `textStartOffset`, `textEndOffset`, `sourceText` และ `confidenceScore`

### 2.4 ขั้นตอนที่ 4: การคัดกรองคุณภาพและการแยกเก็บ (Quality Gate & PII Segregation)
- ตรวจสอบความสมเหตุสมผลเชิงตรรกะ (Sanity Checks):
  - วันที่เริ่มงานต้องไม่เกินวันสิ้นสุดงาน (`start_date <= end_date`)
  - มีรายการประสบการณ์ทำงานหรือการศึกษาอย่างน้อย 1 รายการ
  - อัตราความมั่นใจ (Confidence Score) ผ่านเกณฑ์ขั้นต่ำ
- **การแยกเก็บ**:
  - หากเป็นข้อมูลจริง: บันทึกข้อมูลส่วนบุคคลลงตาราง `PiiVault` ส่วนประวัติและทักษะบันทึกลง `ParsedProfile`
  - หากเป็นข้อมูลสังเคราะห์: บันทึกเฉพาะ `ParsedProfile` โดยตรง

### 2.5 ขั้นตอนที่ 5: การตรวจสอบโดยมนุษย์ (Human-in-the-loop QA)
- ผู้ตรวจสอบ (Annotator) เข้าสู่ระบบเพื่อเปิดดูเอกสารแบบคู่ขนาน (Side-by-side View)
- แก้ไขข้อมูลฟิลด์ที่ผิดพลาด ระบบจะบันทึก Snapshot ของความเปลี่ยนแปลงลงใน `AnnotationReview`
- เมื่อได้รับการกด Approve ข้อมูลจะถือว่าผ่านเกณฑ์และพร้อมนำไปใช้ในกระบวนการ Export ชุดข้อมูล (ดูรายละเอียดใน [`07-LLM-TRAINING.md`](file:///Users/mac/Desktop/interviewx-datahub/context/07-LLM-TRAINING.md))

---

## 3. สถาปัตยกรรมคิวงานและความทนทานต่อข้อผิดพลาด (Queue & Fault Tolerance)

1. **คิวงานผ่าน BullMQ (`apps/backend/src/queue/queue.service.ts`)**:
   - แยก Queue จริงเป็น 4 คิว: `document-processing`, `synthetic-generation`, `dataset-export`, และ `consent-storage-cleanup`
2. **กลยุทธ์การลองซ้ำและ Fallback**:
   - กรณีเพิกถอน Consent แล้ว MinIO/SeaweedFS ลบไฟล์ไม่สำเร็จหลังลองซ้ำ 3 ครั้ง เอกสารจะถูกตั้งสถานะ `DELETION_PENDING` และส่งเข้าคิว `consent-storage-cleanup` เพื่อลบซ้ำแบบ Idempotent
3. **ไปป์ไลน์ Authentic DataHub (แยกจากข้อมูลผู้สมัคร)**:
   - แหล่งข้อมูลจริงภายนอกใช้ไปป์ไลน์เฉพาะใน `data/authentic/scripts/` และ FastAPI `/internal/v1/authentic/ingest` (ตรวจ SHA-256 ก่อน parse, รักษา `original_text` โดยไม่ใช้ AI เติมข้อมูล, แยก Quarantine JSONL, Sync ผ่าน `AuthenticSyncWorkerService` และ Freeze เวอร์ชันด้วย Merkle SHA-256)

---

## 4. ขอบเขตการทำงานจริงที่รองรับแล้ว (Implemented Capabilities & Boundaries)

1. **OCR สำหรับ Scanned PDF / รูปภาพ**: รองรับจริงผ่าน `tesseract-ocr` (`tha+eng`) ใน `services/ai-service/Dockerfile` (หากโฮสต์ไม่มี Tesseract ระบบจะบันทึกข้อจำกัดใน `limitations` แทนการสร้างข้อความปลอม)
2. **การคงอยู่ของไฟล์ดิบ**: ไฟล์ต้นฉบับถูกเก็บใน MinIO/SeaweedFS จนกว่าจะมีการเพิกถอนความยินยอม (`WITHDRAWN`) และถูกลบออกตาม 2-Phase Purge Workflow
