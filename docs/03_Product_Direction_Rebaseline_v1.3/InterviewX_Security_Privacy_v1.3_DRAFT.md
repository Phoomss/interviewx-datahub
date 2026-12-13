# เอกสารความปลอดภัยและการคุ้มครองข้อมูลส่วนบุคคล (Security & Privacy Specification v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — Ready for Formal Team & Advisor Sign-off**  
> **แหล่งข้อมูลอ้างอิงเดิม:** [05_Database_Data_Governance/README.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/05_Database_Data_Governance/README.md), [001_core.sql](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/05_Database_Data_Governance/database/001_core.sql), [SRS v1.3 DRAFT](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_SRS_Report_v1.3_DRAFT.md)

---

## 1. Authentication, Session Security & RBAC (R1 Core MVP)

| มาตรการ | รายละเอียดทางเทคนิค (R1 Responsive Web) | Bonus Native Mobile (`FR15-M`) |
|---|---|---|
| **Password Policy & Hashing (`FR01`, `NFR01`)** | รหัสผ่าน ≥ 8 ตัวอักษรผสม, เข้ารหัสด้วย **Argon2id** หรือ **bcrypt (Work factor ≥ 12)**; ล็อกบัญชีชั่วคราว 15 นาทีเมื่อผิดเกิน 5 ครั้ง | ใช้ Backend Auth API ร่วมกัน |
| **Token Storage (`NFR01`)** | JWT Access Token (อายุ 15 นาที) + Refresh Token (อายุ 7 วัน) จัดเก็บใน **HTTP-only, Secure, SameSite Cookie** พร้อม CSRF Protection | เลื่อนการจัดเก็บใน iOS Keychain / Android Keystore เป็น **Bonus** |
| **Session Revocation (`FR01`)** | Logout หรือ Reset Password ต้องเพิกถอน `identity.refresh_sessions` บนอุปกรณ์อื่นทั้งหมดทันที | ซิงก์การเพิกถอนผ่าน Unified JWT |
| **Server-Side RBAC & IDOR (`NFR19`)** | บังคับใช้ **5 Canonical Security Roles** (`Guest`, `Registered User`, `Researcher`, `Payment/Finance Admin`, `System Admin`) และ Ownership Check (`session.user_id == current_user.id`) ที่ NestJS 100% | `Researcher / Finance / System Admin` ถูกบล็อก `403` บน Mobile เสมอ |

---

## 2. Threat Model & Security Controls (STRIDE Summary)

| ภัยคุกคาม (STRIDE) | เป้าหมาย | มาตรการป้องกันเชิงสถาปัตยกรรม (R1) | ข้อกำหนดอ้างอิง |
|---|---|---|---|
| **Spoofing** | บัญชีผู้ใช้ / Token | JWT Expiry 15m, Refresh Rotation, SHA-256 Token Hash, Email Verification | `FR01, NFR01` |
| **Tampering** | Audit Log / Consent / Score | Append-only `platform.audit_log` & `privacy.consent_events` (ห้าม App UPDATE/DELETE), Immutable Rubric/AI Config | `FR17, FR32, NFR21` |
| **Information Disclosure** | PII / Raw Answers / LLM | PII Decoupling (`identity` vs `evaluation`), PII Masking ใน OpenTelemetry Logs, AES-256 & TLS 1.3 | `NFR01, NFR24` |
| **Denial of Service / Cost Abuse** | LLM Token Budget (`FR38`) | Rate Limiting, Daily Usage Limits/Quota, Input Length Cap, `Idempotency-Key` | `FR38, NFR06, NFR12` |
| **Elevation of Privilege** | Admin / Researcher Endpoints | Client-type Guard + Role Guard + Ownership Guard + RLS (Defense in Depth) | `NFR19` |
| **Prompt Injection / Hallucination** | FastAPI AI Service | Server-side Input Sanitizer, Strict Pydantic Output Validation, Zero Hallucinated Citations | `FR11, NFR20` |

---

## 3. PDPA Compliance & Data Retention Schedule

1. **Lawful Basis Separation (`FR17`):** แยกฐานสัญญาการให้บริการหลัก (`service_core` R1) ออกจากความยินยอมเพิ่มเติม (`research_analysis`, `research_contact`, `voice_retention`, `marketing`) โดยไม่บังคับ Opt-in
2. **Data Subject Rights (`FR35`):** รองรับคำขอ `access`, `export` (JSON/CSV), และ `delete` (Soft Delete ทันที + Hard Delete Cascade ตามรอบ Backup) ภายใน **SLA 30 วัน**
3. **Retention Policy (`NFR09`, `NFR10`, `NFR17`):**
   - Text Interview History (`R1`): เก็บจนกว่าผู้ใช้สั่ง Soft Delete หรือยื่น DSR Erasure
   - Idempotency Keys (`R1`): หมดอายุภายใน 24 ชั่วโมง (`platform.idempotency_keys.expires_at`)
   - Voice Audio (`R2 Deferred`): ลบภายใน 24 ชม. (Default) หรือไม่เกิน 90 วัน (Opt-in); ล้าง Mobile Cache ทันที
   - Research Data (`R3 Deferred`): แยก DB เด็ดขาด, k-Anonymity (`distinct_users >= 10`), ปราศจาก PII
   - Tax / Billing Records (`R3 Deferred`): เก็บอย่างน้อย 5 ปีตามกฎหมายภาษี
