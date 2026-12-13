# แผนการปล่อยระบบฉบับปรับขอบเขต (Release Roadmap v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL**

---

## ภาพรวม Roadmap 4 ระยะ (R1 / R2 / R3 / Bonus)

### Phase R1 — Focused Core MVP (Software & IT Text Interview)
- **เป้าหมาย:** เปิดตัวแพลตฟอร์มฝึกสัมภาษณ์สาย Software & IT (Frontend, Backend, QA) สำหรับ Internship, Fresh Graduate และ Entry-level บน Responsive Web
- **Capabilities หลัก:**
  - Identity & Access: Registration, Login, Session Security (`FR01`), User Profile (`FR02`), RBAC (`NFR19`)
  - Interview Flow: IT Interview Setup (`FR37`), Question Bank Delivery (`FR04`), Text Interview (`FR05`), Pressure Practice / Timer (`FR06`)
  - AI & Feedback: AI Evaluation (`FR08`), IT Rubric-based Scoring, STAR Analysis, Explainable Feedback (`FR11`), Basic Thai/English (`FR09-R1`)
  - Tracking & Governance: Interview History (`FR14`), Basic Progress Summary (`FR13-R1`), Admin Question/Rubric/AI Config + Expert Validation (`FR34`), AI Failure/Appeal (`FR36`), PDPA/Consent (`FR17, FR35`), Immutable Audit (`FR32`), Session Resilience (`FR33`), **AI Token Usage & Cost Tracking (`FR38`, `NFR06`)**
- **Exit Criteria:** ทดสอบ Load Test 100 concurrent users (`NFR22`), AI P95 ≤ 15s (`NFR04`), SUS ≥ 70 (`NFR03`), Expert Validation ครบทั้ง 3 ตำแหน่ง × 3 ระดับ

### Phase R2 — AI Enhancement
- **เป้าหมาย:** ยกระดับการฝึกด้วยเสียงพูดและการปรับความยากอัตโนมัติ พร้อมขยายตำแหน่งงาน IT
- **Capabilities หลัก:** Voice Interview & STT (`FR05-V, FR05.1`), WPM/Pause/Filler Word Analysis (`FR10`), Advanced English Feedback (`FR09-R2`), Advanced Progress Dashboard (`FR13-R2`), Adaptive Difficulty & AI Question Adaptation (`FR03`), Question Diversity (`FR07`), Example Responses (`FR12`), Dataset Expansion & Additional IT Roles (`FR16`: Full Stack Developer, IT Support, Data/IT Analyst)
- **Dependencies:** R1 Core API เสถียร, งบประมาณ STT/Object Storage ได้รับอนุมัติ

### Phase R3 — Commercialization & Research
- **เป้าหมาย:** เปิดระบบสร้างรายได้และพอร์ทัลงานวิจัยแบบแยกฐานข้อมูล
- **Capabilities หลัก:** Subscription Management, Package Catalog (`FR19–FR21`), Payment Gateway (`FR22–FR23`), Receipt (`FR24`), Provisioning (`FR25`), Renewal/Refund (`FR26–FR28`), Transaction History (`FR29`), Admin Package Versioning (`FR30`), Researcher Portal & Research Data Export (`FR18, FR18.1, FR32.1`), Business Metrics & Commercial Analytics (`FR31`), Future Job Domain Expansion
- **Dependencies:** Independent `billing` & `research` DBs (`002_r3_services.sql`), Legal/Tax Compliance

### Bonus — Native Mobile Application *(Optional Extension)*
- **เป้าหมาย:** แอปพลิเคชันมือถือ React Native / Expo (iOS & Android)
- **Capabilities หลัก:** Shared Backend REST API, Shared Auth (Unified JWT), Shared User Data (`FR15-M`), Push Notifications, Biometric Auth, Deep Linking
- **เงื่อนไข:** **ไม่เป็นเงื่อนไขบังคับในการส่งมอบ Main Roadmap (R1–R3)**
