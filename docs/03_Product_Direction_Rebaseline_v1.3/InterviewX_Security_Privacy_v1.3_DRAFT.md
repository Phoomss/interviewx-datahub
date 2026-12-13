# เอกสารความปลอดภัยและการคุ้มครองข้อมูลส่วนบุคคล (Security & Privacy Specification v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — Ready for Team & Advisor Sign-off**  
> **แหล่งข้อมูลอ้างอิงเดิม:** [05_Database_Data_Governance/README.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/05_Database_Data_Governance/README.md), [001_core.sql](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/05_Database_Data_Governance/database/001_core.sql), [SRS v1.3 DRAFT](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_SRS_Report_v1.3_DRAFT.md)

---

## 1. Authentication, Session Security & RBAC (R1 Core MVP)

| มาตรการ | รายละเอียดทางเทคนิค (R1 Responsive Web) | Bonus Native Mobile (`FR15-M`) |
|---|---|---|
| **Password Hashing (`FR01`)** | Argon2id หรือ bcrypt (Work factor ≥ 12) | ใช้ Backend Auth API ร่วมกัน |
| **Token Management (`NFR01`)** | JWT Access Token (15 นาที) + Refresh Token (7 วัน) เก็บใน **HTTP-only, Secure, SameSite Cookie** | เลื่อนการจัดเก็บใน iOS Keychain / Android Keystore เป็น **Bonus** |
| **Session Revocation (`FR01`)** | Logout หรือ Reset Password ต้องเพิกถอน `identity.refresh_sessions` ทันที | ซิงก์การเพิกถอนผ่าน Unified JWT |
| **Authorization (`NFR19`)** | บังคับใช้ **5 Canonical Security Roles** (`Guest`, `Registered User`, `Researcher`, `Payment/Finance Admin`, `System Admin`) และป้องกัน IDOR ที่ NestJS Backend 100% | `Researcher / Finance / System Admin` จำกัดเฉพาะ **Web Only** |

---

## 2. PDPA, Privacy & Data Governance (R1 Core MVP)

1. **PII Decoupling (`05_Database_Data_Governance`):**
   - ข้อมูลระบุตัวตน (`email`, `display_name`) แยกเก็บในสกีมา `identity` และข้อมูลติดต่อเข้ารหัสใน `privacy.contact_details`
   - ผลประเมินคะแนน (`evaluation.feedback`) อ้างอิงผ่าน `UUIDv4` (`answer_id`, `job_id`) โดยไม่มี PII ปนอยู่
2. **Lawful Basis & Granular Consent (`FR17`):**
   - แยก Lawful Basis ของบริการหลัก (สัญญาการให้บริการ) ออกจาก Consent เสริม (`research_analysis`, `research_contact`, `voice_retention`, `marketing`)
   - บันทึกทุกการให้/ถอนความยินยอมใน `privacy.consent_events` แบบ **Append-only** (ห้าม UPDATE/DELETE จาก App Runtime)
3. **Data Subject Rights (`FR35`):**
   - รองรับคำขอ `access`, `export`, `delete` ผ่าน `privacy.data_rights_requests` ภายใน SLA 30 วัน
4. **Immutable Admin Audit (`FR32`, `NFR15`):**
   - บันทึกกิจกรรม Admin (แก้ไขคำถาม, Rubric, AI Config, สิทธิ์ผู้ใช้) ใน `platform.audit_log` แบบ Append-only

---

## 3. AI Safety & Cost Abuse Protection (R1 Core MVP)

- **Prompt Injection Guardrails (`NFR20`):** ตรวจสอบและ Sanitize ข้อความคำตอบที่ฝั่ง Server (NestJS/FastAPI) ก่อนส่งเข้า LLM
- **No Fabricated Scores / Zero Hallucinated Citations (`FR11, FR36`):** ห้ามสร้างคะแนนเท็จเมื่อ AI ล้มเหลว; ต้องอ้างอิง Quote จากคำตอบจริง
- **No Personality/Confidence Claims (`C-07`):** ห้ามประเมินบุคลิกภาพ ความมั่นใจ หรือภาษากายจาก Text Interview
- **Quota & Retry Cost Safeguards (`FR38`, `NFR06`):** บังคับใช้ `Idempotency-Key` (`NFR12`), Rate Limiting และ Budget Alerts เพื่อป้องกัน Token Cost Abuse

---

## 4. Deferred Privacy Controls (R2 & R3)

- **R2 Voice Isolation & Retention (`FR05.1`, `NFR09`, `NFR18`):** ไฟล์เสียงเก็บใน Private MinIO/S3 เข้ารหัส Server-side, Pre-signed URL TTL ≤ 15 นาที, ลบภายใน 24 ชม. เมื่อไม่ยินยอม หรือไม่เกิน 90 วันเมื่อยินยอม (รวมถึง Mobile Audio Cache ล้างภายใน 24 ชม. เมื่อเปิด Bonus)
- **R3 Research Privacy (`FR18.1`, `NFR17`):** `research-service` แยก Database & Credentials เด็ดขาด, k-Anonymity (`distinct_users >= 10`), ห้ามเข้าถึง Raw Answers/Audio
