# แผนการปล่อยระบบฉบับปรับขอบเขต (Release Roadmap v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL** (3-Role Software/IT Proposal)

---

## 1. ภาพรวม Roadmap 4 ระยะ (R1 / R2 / R3 / Bonus)

### Phase R1 — Focused Core MVP (Software & IT Text Interview)
- **Target Scope:** 3 Initial IT Roles (`Frontend Developer`, `Backend Developer`, `QA / Software Tester`) × 3 Experience Levels (`Internship`, `Fresh Graduate`, `Entry-level`) บน **Responsive Web**
- **Capabilities & Requirements:**
  - Identity & Access: `FR01` (Auth), `FR02` (Profile), `NFR19` (5-Role RBAC)
  - Interview Flow: `FR37` (IT Interview Setup), `FR04` (IT Question Bank), `FR05` (Text Interview), `FR06` (Pressure Practice / Timer)
  - AI & Feedback: `FR08` (IT Rubric + STAR Analysis), `FR11` (Explainable Feedback), `FR09-R1` (Basic Thai/English Support)
  - Tracking & Governance: `FR14` (History), `FR13-R1` (Basic Progress Summary), `FR34` (Admin QBank/Rubric/AI Config + Expert Validation), `FR36` (AI Failure/Appeal), `FR17, FR35` (PDPA/Consent/DSR), `FR32` (Immutable Audit), `FR33` (Session Resilience), **`FR38, NFR06` (AI Token Usage & Cost Tracking)**
- **Exit Criteria:** Load Test 100 Concurrent Users (`NFR22`), Non-AI `P95 ≤ 2.0s` / AI `P95 ≤ 15.0s` (`NFR04`), `SUS ≥ 70` (`NFR03`), Expert Validation ครบ 3 ตำแหน่ง × 3 ระดับ (`NFR02 >= 0.70`)

### Phase R2 — AI Enhancement
- **Capabilities & Requirements:** Voice Interview & STT (`FR05-V, FR05.1`), WPM/Pause/Filler Word Analysis (`FR10`), Advanced English Feedback (`FR09-R2`), Example Responses (`FR12`), Advanced Progress Dashboard (`FR13-R2`), Adaptive Difficulty & AI Question Adaptation (`FR03`), Question Diversity (`FR07`), Dataset Expansion & Additional IT Roles (`FR16`: Full Stack Developer, IT Support, Data/IT Analyst)
- **Dependencies:** R1 Core API เสถียร, งบประมาณ STT & MinIO/S3 Object Storage ได้รับอนุมัติ

### Phase R3 — Commercialization & Research
- **Capabilities & Requirements:** Subscription, Package Catalog (`FR19–FR21`), Payment Gateway (`FR22–FR23`), Receipt (`FR24`), Provisioning (`FR25`), Renewal/Refund (`FR26–FR28`), Transaction History (`FR29`), Admin Package Versioning (`FR30`), Researcher Portal & Research Data Export (`FR18, FR18.1, FR32.1`), Business Metrics & Commercial Analytics (`FR31`), Future Job Domain Expansion
- **Dependencies:** Independent `billing` & `research` Databases (`002_r3_services.sql`), Legal/Tax Review

### Bonus — Native Mobile Application (`FR15-M` — Optional Extension)
- **Capabilities:** React Native / Expo (iOS 16+ & Android 13+), Shared Backend REST API, Shared Auth, Shared User Data, Push Notifications (APNs/FCM), Biometric Auth, Deep Linking
- **เงื่อนไข:** **ไม่เป็นเงื่อนไขบังคับในการส่งมอบ Main Roadmap (R1–R3)**

---

## 2. แผนการพึ่งพาข้ามเฟส (Cross-Release Dependency Chain)

1. `FR01 (Auth)` + `FR02 (Profile)` → `FR37 (IT Setup)` → `FR04 (IT QBank)` → `FR05 (Text Answer)` → `FR08 (AI Rubric & STAR)` → `FR11 (Explainable Feedback)` → `FR14 (History)` → `FR13-R1 (Basic Progress)`
2. `FR34 (Expert Validation)` เป็น Gate บังคับก่อน `FR04` จะเผยแพร่คำถามสู่ผู้ใช้จริง
3. `FR38 (AI Cost Tracking)` ผูกกับทุกคำขอใน `FR08` ตั้งแต่ R1 และเป็นข้อมูลตั้งต้นสำหรับกำหนดราคาแพ็กเกจ `FR19` ใน R3
4. `FR05-V (Voice/STT R2)` ต้องพึ่ง `FR05.1 (Voice Consent)` และ `MinIO/S3 (NFR09, NFR18)` ก่อนเปิดใช้งาน
