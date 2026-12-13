# 08. ความมั่นคงปลอดภัยและการปกป้องข้อมูลส่วนบุคคล (Security & Privacy Governance)

เอกสารนี้ระบุข้อกำหนดด้านความปลอดภัย นโยบายการคุ้มครองข้อมูลส่วนบุคคล (PDPA/GDPR), การแบ่งแยกสิทธิ์ (RBAC), สถาปัตยกรรมแยกเก็บ PII, และระบบบันทึกประวัติการใช้งาน (Audit Trail) สำหรับ **InterviewX DataHub** อ้างอิงกฎจาก [`AGENTS.md`](file:///Users/mac/Desktop/interviewx-datahub/context/08-SECURITY-PRIVACY.md)

---

## 1. กฎการกำกับดูแลข้อมูลส่วนบุคคล (Data Privacy Core Rules)

ตามข้อกำหนดใน [`AGENTS.md`](file:///Users/mac/Desktop/interviewx-datahub/AGENTS.md):
1. **ข้อมูลสังเคราะห์และข้อมูลจริงต้องแยกออกจากกันอย่างเด็ดขาด (Strict Distinguishability)**: ข้อมูลทุกรายการต้องมีป้ายกำกับแหล่งที่มาที่ชัดเจน
2. **ห้ามนำข้อมูลจริงมาใช้โดยปราศจากความยินยอมที่ชอบด้วยกฎหมาย**: ต้องมี `ConsentRecord` ที่ถูกต้องก่อนนำเข้าและประมวลผล
3. **การแยกข้อมูลระบุตัวตน (PII Segregation)**: ข้อมูล PII ต้องถูกแยกออกจากข้อมูลที่ใช้ในการฝึกสอนโมเดล
4. **การสกัดกั้นการรั่วไหลของ PII (Zero PII Leakage Gate)**: ปิดกั้นการส่งออก PII ในขั้นตอนการสร้าง Dataset อย่างสมบูรณ์
5. **รองรับการถอนความยินยอมและการลบข้อมูล (Consent Withdrawal & Right to be Forgotten)**: มีขั้นตอนและระบบอัตโนมัติในการลบข้อมูลจริงเมื่อได้รับคำขอ
6. **การบันทึกประวัติการเข้าถึง (Comprehensive Audit Logs)**: ทุกการกระทำที่เกี่ยวข้องกับข้อมูลต้องถูกบันทึก

---

## 2. สถาปัตยกรรมการแยกเก็บ PII (PII Vault Pattern)

เพื่อป้องกันไม่ให้ข้อมูลส่วนบุคคลปะปนกับประวัติการทำงานและทักษะ ระบบใช้สถาปัตยกรรมแบบแยกตารางและคีย์ (Vault Pattern):

```mermaid
flowchart TD
    RawDoc["เรซูเมต้นฉบับ (PDF/DOCX)"] --> Parser["FastAPI Extraction"]
    
    subgraph PrivacyVault["พื้นที่ควบคุมความปลอดภัยสูง (Protected PII Boundary)"]
        Parser -->|สกัดชื่อ, อีเมล, เบอร์, เลขบัตร| PiiVault[("ตาราง PiiVault<br/>(Restricted Access)")]
        RawDoc -->|จัดเก็บไฟล์ดิบ| MinIOSecret[("MinIO Bucket: raw-documents<br/>(Encrypted & Presigned Only)")]
    end

    subgraph TrainingReady["พื้นที่ข้อมูลฝึกสอน (Training Data Pool)"]
        Parser -->|สกัดทักษะ, ประวัติงาน, การศึกษา| ParsedProfile[("ตาราง ParsedProfile<br/>(Anonymized Structured Data)")]
        ParsedProfile --> CleanExport["LLM Training Export Engine"]
    end

    CleanExport --> ExportFile["Dataset (.jsonl)<br/>(100% ปราศจาก PII)"]
```

- **PiiVault**: ข้อมูลส่วนบุคคลทุกรายการ (ชื่อ, นามสกุล, อีเมล, เบอร์โทรศัพท์, เลขบัตรประชาชน, เลขที่หนังสือเดินทาง, วันเดือนปีเกิด) ถูกเข้ารหัสด้วย **AES-256-GCM** จัดเก็บลงในคอลัมน์ `encryptedPayload` โดยไม่มีการเก็บเป็น Plaintext ในคอลัมน์เด็ดขาด
- **ParsedProfile**: จัดเก็บเฉพาะเนื้อหาเชิงวิชาชีพ (ทักษะ, ตำแหน่งงาน, ประสบการณ์, การศึกษา) โดยแยกคอลัมน์ `originalExtractedData` และ `humanCorrectedData` อย่างชัดเจน

---

## 3. การพิสูจน์ตัวตนและการควบคุมการเข้าถึง (Authentication & Server-Side RBAC)

- **JWT Authentication**: บังคับใช้การตรวจสอบตัวตนผ่าน JSON Web Token (HMAC-SHA256) และเข้ารหัสรหัสผ่านผู้ใช้งานด้วย **PBKDF2/SHA-512** พร้อม Salt เฉพาะบุคคล
- **Server-Side RolesGuard & AuthenticPermissionsGuard**: ตรวจสอบสิทธิ์ทุก Endpoint จากข้อมูลผู้ใช้จริงในฐานข้อมูล (`JwtAuthGuard` + `RolesGuard` เป็น Global `APP_GUARD`) และใช้ `AuthenticRbacPolicyService` แยกสิทธิ์ฝั่ง Authentic DataHub
- **ตารางสิทธิ์การใช้งาน (6-Role Permissions Matrix)**:

| สิทธิ์การใช้งาน (Permissions) | ADMIN | ML_ENGINEER | ANNOTATOR | VIEWER | RESEARCHER | AUDITOR |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| ดูรายการและแดชบอร์ดทั่วไป / Track A Metadata | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| อัปโหลดเรซูเมจริงพร้อม Consent | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| สร้างข้อมูลสังเคราะห์ (Trigger Synthetic Job) | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| ตรวจทานและรับรองข้อมูล (Review Resume / Track A Records) | ✅ | ✅*(Resume)* | ✅ | ❌ | ❌ | ❌ |
| ดูข้อมูล PII ต้นฉบับที่ถอดรหัสแล้วจาก `PiiVault` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| ส่งออก Dataset ทั่วไป & Commercial Authentic Export | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| เข้าถึงและส่งออก Track B Research-Only (`Authentic`) | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |
| อนุมัติ/ปฏิเสธลิขสิทธิ์ Authentic (`LicenseReview`) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| จัดการงานฝึกสอนและ Promote โมเดลสู่ `PRODUCTION` | ✅*(Promote)* | ✅*(Train)* | ❌ | ❌ | ❌ | ❌ |
| จัดการคำขอถอนความยินยอม (Consent Withdrawal) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| ตรวจสอบ Audit Logs & Governance Posture | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ |

> *หมายเหตุ*: ในส่วนของ Authentic DataHub บทบาท `AUDITOR` เป็น **Read-Only** อย่างสมบูรณ์ (ห้ามสร้าง แก้ไข อนุมัติ หรือส่งออก) และ `RESEARCHER` ถูกจำกัดเฉพาะ Track B (`commercial_allowed = false`) เท่านั้น

---

## 4. วงจรการถอนความยินยอมและการลบข้อมูลแบบ 2-Phase (Consent Revocation Cascade)

เมื่อเจ้าของข้อมูลส่วนบุคคล (Data Subject) แจ้งขอถอนความยินยอม (`POST /api/v1/consent/:id/revoke`):
1. **ปรับสถานะ `Subject` และ `ConsentRecord`**: ปรับ `Subject.status` เป็น `CONSENT_WITHDRAWN`, `ConsentRecord.status` เป็น `WITHDRAWN` (`isActive = false`) และบันทึก Snapshot ลง `ConsentHistory`
2. **Hard Delete ใน `PiiVault` และ MinIO/SeaweedFS (3x Retry + BullMQ Fallback)**:
   - ล้าง `encryptedPayload` และตั้ง `isPurged = true` ใน `PiiVault`
   - ลบไฟล์เอกสารดิบออกจาก MinIO/SeaweedFS (ลองซ้ำ 3 ครั้ง) หาก Object Storage ล้มเหลว ระบบจะปรับเอกสารเป็น `DELETION_PENDING`, คืน HTTP `503` และส่งเข้าคิว `consent-storage-cleanup` เพื่อตามลบแบบ Idempotent
3. **ตัดออกจาก Training Pipeline และแจ้งเตือนอดีต**:
   - ปรับ `Document.trainingEligibilityStatus` เป็น `CONSENT_WITHDRAWN`
   - ตรวจสอบ Dataset Exports ในอดีตที่เคยอ้างอิงเอกสารของ Subject รายนี้ และบันทึก `AuditLog` แจ้งเตือน

---

## 5. การแยก Track และความปลอดภัยของ Authentic DataHub

1. **Dual-Track Commercial vs Research-Only Isolation**: แยก Track A (`TRACK_A_COMMERCIAL`) และ Track B (`TRACK_B_RESEARCH_ONLY`) ทั้งในระดับ Schema, PostgreSQL CHECK constraints, RBAC และ Dual-IAM S3 Buckets (`authentic-raw-commercial`, `authentic-processed-commercial`, `authentic-raw-research`, `authentic-processed-research`, `authentic-governance-artifacts`)
2. **PostgreSQL Immutability Triggers**: ป้องกัน `UPDATE`/`DELETE` บน `authentic_raw_artifacts` และป้องกันการแก้ไข `original_text` ใน `authentic_dataset_records`
3. **Class E Blocking**: บล็อกแหล่งข้อมูล Scrape/สังเคราะห์จากภายนอกในระดับ Pydantic, Service และ Database CHECK constraint อย่างถาวร

---

## 5. การบันทึกประวัติการใช้งานระบบ (Audit Trail & Logging)

ตาราง `AuditLog` ถูกออกแบบให้เป็น **Append-Only** (ไม่อนุญาตให้อัปเดตหรือลบระเบียน):
- **ฟิลด์ที่บันทึก**: `user_id`, `action`, `entity_name`, `entity_id`, `ip_address`, `payload_diff`, `created_at`
- **กิจกรรมที่ต้องบันทึก**:
  - การเข้าสู่ระบบและการออกจากระบบ
  - การแก้ไขข้อมูลเรซูเมโดยมนุษย์ (Manual Annotation Edits)
  - การกด Approve หรือ Reject ข้อมูล
  - การสั่งรัน Synthetic Generation Job
  - การส่งออก Dataset (บันทึก filter parameters และ hash)
  - การเพิกถอนความยินยอมและการลบข้อมูล

---

## 6. ข้อสมมติฐานหลัก (Explicit Assumptions)

1. **ระบบเครือข่ายภายใน (Private Virtual Network)**: ฐานข้อมูล PostgreSQL, MinIO, Redis และ FastAPI สื่อสารผ่าน Internal Docker Network เท่านั้น มีเพียง NestJS และ Next.js ที่เชื่อมโยงกับภายนอกตามขอบเขต
2. **การเข้ารหัสในการส่งผ่าน (Encryption in Transit)**: ทราฟฟิกภายนอกทั้งหมดบังคับใช้ TLS/HTTPS

---

## 7. ประเด็นที่ยังค้างการตัดสินใจ (Unresolved Decisions)

1. **การ Masking PII อัตโนมัติบน PDF Preview**: ในหน้าจอ Side-by-side ของ Annotator ควรมีระบบระบายแถบดำ (Blackout Redaction) บนไฟล์ PDF อัตโนมัติก่อนแสดงผลหรือไม่ เพื่อให้ Annotator ไม่เห็นข้อมูล PII โดยสิ้นเชิง
2. **การเก็บรักษาข้อมูลหลังการถอนความยินยอม (Data Retention Policy)**: หาก Dataset ถูกนำไปเทรนโมเดลจนเสร็จสิ้นไปแล้วก่อนมีการถอนความยินยอม นโยบายทางกฎหมายขององค์กรจะปฏิบัติต่อ Checkpoint โมเดลนั้นอย่างไร
