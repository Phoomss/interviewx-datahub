# เมทริกซ์การติดตามความต้องการฉบับปรับขอบเขต (Requirement Traceability Matrix: RTM v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL**  
> **เอกสารต้นฉบับที่คงสภาพเดิม:** [InterviewX_Phase1_Requirement_Traceability_TH.xlsx](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/03_SRS_Requirements/v1.1_approved/InterviewX_Phase1_Requirement_Traceability_TH.xlsx)

---

## ตาราง RTM v1.3 (Survey → Requirement → Release → Architecture/DB → Verification)

| Req ID | ชื่อข้อกำหนด | สถานะ v1.3 | Release | หลักฐาน Survey / ที่มา | Diagram / DB / API | แนวทางทดสอบ (QA) |
|---|---|---|---|---|---|---|
| **FR01** | Auth & Session Security | `KEEP` | **R1** | Core Security | D09 / `identity.*` / `/v1/auth/*` | Unit + Integration + JWT/Cookie Security |
| **FR02** | User Profile (IT Level/Role) | `MODIFIED` | **R1** | Survey 85.30% (Student/Grad) | D04, D22 / `identity.users` | Profile Sync + Zod/Pydantic Validation |
| **FR37** | IT Interview Setup | `ADDED` | **R1** | New Scope Sec 3 & 4 | D07, D21 / `interview.sessions` | Role × Level Selection E2E |
| **FR04** | IT Question Delivery | `MODIFIED` | **R1** | Survey 92.16% (Q11) | D07, D26 / `content.question_bank` | Filter by IT Role & Level |
| **FR05** | Text Answer Submission | `KEEP` | **R1** | Survey 74.51% (Text+Voice) | D07 / `interview.answers`, `outbox` | Idempotency + Autosave + Outbox Test |
| **FR06** | Pressure Practice / Timer | `RELEASE CHANGED` | **R1** | Survey 68.63% Anxiety | D07, D21 / Frontend Timer + Session | Countdown + Auto-submit + Exit Test |
| **FR08** | Rubric Scoring + STAR | `MODIFIED` | **R1** | Survey 56.86% / 62.75% | D07, D08, D26 / `evaluation.feedback` | Structured Output + Correlation >= 0.70 (`NFR02`) |
| **FR09** | Basic TH/EN (R1) + Adv EN (R2) | `RELEASE CHANGED` | **R1 / R2** | Survey 48.04% English | D21, D26 / `locale` | TH/EN Prompt & Feedback Verification |
| **FR11** | Explainable Feedback | `MODIFIED` | **R1** | Survey 63.73% / Adoption | D07, D26 / `evaluation.feedback.evidence` | Zero Hallucinated Citation Check |
| **FR13** | Basic Summary (R1) + Adv Dash (R2) | `RELEASE CHANGED` | **R1 / R2** | Survey 29.41% (Q11) | D21 / `interview.sessions` | Aggregation Accuracy Test |
| **FR14** | Interview History | `KEEP` | **R1** | Core Feature | D04, D20 / `interview.sessions` | Pagination + Soft Delete Test |
| **FR15** | Responsive Web Access | `MODIFIED` | **R1** | Survey 82.35% (Web+Mob) | D01, D02, D24 / Next.js | Desktop/Tablet/Mobile Browser Responsive |
| **FR15-M** | Native Mobile App | `DEFERRED` | **Bonus** | New Scope Sec 4 (Bonus) | D01, D02, D24, D25 / React Native | Optional Extension (Non-blocking) |
| **FR17, FR35** | PDPA Consent & DSR | `KEEP` | **R1** | Survey 55.88% Privacy | D10, D22 / `privacy.*` | Append-only Consent + 30-day DSR |
| **FR32** | Immutable Admin Audit | `KEEP` | **R1** | Security Governance | D23 / `platform.audit_log` | Append-only DB Role Test |
| **FR33** | Session Resilience | `KEEP` | **R1** | Survey Churn (Slow/Crash) | D08, D27 / `idempotency_keys`, DLQ | Network Drop & Retry Test |
| **FR34** | AI Config & Expert Validation | `MODIFIED` | **R1** | AI Data Rules | D23, D26 / `content.*` | Draft→Published Versioning + Rollback |
| **FR36** | AI Failure & Appeal | `KEEP` | **R1** | Survey 65.69% AI Accuracy | D08, D27 / `evaluation.appeals` | Circuit Breaker + Appeal Queue Test |
| **FR38** | AI Token & Cost Tracking | `ADDED` | **R1** | New Scope R1 / `NFR06` | D02, D07, D26 / Worker Telemetry | Token Count & Cost Logging Test |
| **FR03, FR07, FR16** | Adaptive / Diversity / IT Expansion | `MODIFIED` | **R2** | Survey 34.31% Adaptive | D21, D26 | R2 Integration & Diversity Window Test |
| **FR05-V, FR05.1, FR10, FR12** | Voice / STT / Speech / Sample | `KEEP` | **R2** | Survey 37.25% Voice | D11 / `privacy.audio_objects`, `speech_metrics` | STT + WPM/Pause/Filler + 24h Delete |
| **FR18, FR18.1, FR19–FR32.1** | Commercial & Research | `KEEP/MODIFIED` | **R3** | C-01 Resolved → R3 | D05, D12, D13 / `002_r3_services.sql` | Webhook HMAC + K-Anonymity (>=10) |
