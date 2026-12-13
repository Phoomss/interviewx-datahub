# เมทริกซ์การติดตามความต้องการฉบับปรับขอบเขต (Requirement Traceability Matrix: RTM v1.3)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.3 — PENDING APPROVAL** (3-Role Software/IT Proposal)  
> **เอกสารต้นฉบับที่คงสภาพเดิม:** [InterviewX_Phase1_Requirement_Traceability_TH.xlsx](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/03_SRS_Requirements/v1.1_approved/InterviewX_Phase1_Requirement_Traceability_TH.xlsx)  
> **หมายเหตุ:** แก้ไขเลข FR/NFR ในตาราง RTM จาก SRS v1.2 (ข้อขัดแย้ง `C-09`) ให้ตรงกับ Excel v1.3 Canonical IDs ครบทั้ง 43 FRs และ 24 NFRs แล้ว

---

## 1. Functional Requirements Traceability (43 FRs)

| Req ID | ชื่อข้อกำหนด | สถานะ v1.3 | Release | หลักฐาน Survey / ที่มา | Diagram / DB / API | แนวทางทดสอบ (QA) |
|---|---|---|---|---|---|---|
| **FR01** | Auth & Session Security | `KEEP` | **R1** | Core Security | D09 / `identity.*` / `/v1/auth/*` | Unit + Integration + JWT/Cookie Security |
| **FR02** | User Profile (IT Level/Role) | `MODIFIED` | **R1** | Survey 85.30% (Student/Grad) | D04, D22 / `identity.users` | Profile Sync + Zod/Pydantic Validation |
| **FR37** | IT Interview Setup | `ADDED` | **R1** | New Scope Sec 3 & 4 | D07, D21 / `interview.sessions` | Role × Level Selection E2E |
| **FR04** | IT Question Delivery | `MODIFIED` | **R1** | Survey 92.16% (Q11) | D07, D26 / `content.question_bank` | Filter by FE/BE/QA & Level |
| **FR05** | Text Answer Submission | `KEEP` | **R1** | Survey 74.51% (Text+Voice) | D07 / `interview.answers`, `outbox` | Idempotency + Autosave + Outbox Test |
| **FR06** | Pressure Practice / Timer | `RELEASE CHANGED` | **R1** | Survey 68.63% Anxiety | D07, D21 / Frontend Timer + Session | Countdown + Auto-submit + Exit Test |
| **FR08** | Rubric Scoring + STAR | `MODIFIED` | **R1** | Survey 56.86% / 62.75% | D07, D08, D26 / `evaluation.feedback` | Structured Output + Correlation >= 0.70 (`NFR02`) |
| **FR09** | Basic TH/EN (R1) + Adv EN (R2) | `RELEASE CHANGED` | **R1 / R2** | Survey 48.04% English | D21, D26 / `locale` | TH/EN Prompt & Feedback Verification |
| **FR11** | Explainable Feedback | `MODIFIED` | **R1** | Survey 63.73% / Adoption | D07, D26 / `evaluation.feedback.evidence` | Zero Hallucinated Citation Check |
| **FR13** | Basic Summary (R1) + Adv Dash (R2) | `RELEASE CHANGED` | **R1 / R2** | Survey 29.41% (Q11) | D21 / `interview.sessions` | Aggregation Accuracy Test |
| **FR14** | Interview History | `KEEP` | **R1** | Core Feature | D04, D20 / `interview.sessions` | Pagination + Soft Delete Test |
| **FR15** | Responsive Web Access | `MODIFIED` | **R1** | Survey 82.35% (Web+Mob) | D01, D02, D24 / Next.js | Desktop/Tablet/Mobile Browser Responsive |
| **FR15-M** | Native Mobile App | `DEFERRED` | **Bonus** | New Scope Sec 4 (Bonus) | D01, D02, D24, D25 / React Native | Optional Extension (Non-blocking) |
| **FR17** | Privacy Notice & Consent | `KEEP` | **R1** | Survey 55.88% Privacy | D10, D22 / `privacy.consent_events` | Append-only Consent Test |
| **FR32** | Immutable Admin Audit | `KEEP` | **R1** | Security Governance | D23 / `platform.audit_log` | Append-only DB Role Test |
| **FR33** | Session Resilience | `KEEP` | **R1** | Survey Churn (Slow/Crash) | D08, D27 / `idempotency_keys`, DLQ | Network Drop & Retry Test |
| **FR34** | AI Config & Expert Validation | `MODIFIED` | **R1** | AI Data Rules | D23, D26 / `content.*` | Draft→Published Versioning + Rollback |
| **FR35** | Data Rights Request (DSR) | `KEEP` | **R1** | PDPA Sec 30–33 | D10, D22 / `privacy.data_rights_requests` | Export JSON/CSV & 30-day Erasure SLA |
| **FR36** | AI Failure & Appeal | `KEEP` | **R1** | Survey 65.69% AI Accuracy | D08, D27 / `evaluation.appeals` | Circuit Breaker + Appeal Queue Test |
| **FR38** | AI Token & Cost Tracking | `ADDED` | **R1** | New Scope R1 / `NFR06` | D02, D07, D26 / Worker Telemetry | Token Count & Cost Logging Test |
| **FR03** | Adaptive Difficulty & Adaptation | `MODIFIED` | **R2** | Survey 34.31% Adaptive | D21 / `interview.sessions` | Adaptive Difficulty Progression Test |
| **FR05-V** | Voice Answer & STT | `KEEP` | **R2** | Survey 37.25% Voice | D11 / `/voice/uploads` | Audio Upload + STT Edit Test |
| **FR05.1** | Voice-Retention Choice | `KEEP` | **R2** | PDPA Sec 19 | D10, D11 / `privacy.audio_objects` | 24h Auto-Delete vs 90d Opt-in Test |
| **FR07** | Question Diversity | `KEEP` | **R2** | UX Variety | D21 / `content.question_bank` | 5-Session Non-Repeat Test |
| **FR10** | Speech Indicators (WPM/Pause/Filler) | `KEEP` | **R2** | Survey 65.69% Comm. | D11 / `evaluation.speech_metrics` | WPM/Pause/Filler Extraction Test |
| **FR12** | Example Responses (STAR) | `KEEP` | **R2** | Survey / STAR | D21 / `evaluation.feedback` | STAR Example Relevance Test |
| **FR16** | Practice Mode & IT Expansion | `MODIFIED` | **R2** | New Scope R2 | D21, D26 / `content.question_bank` | Text/Voice/Mixed + 3 Future IT Roles |
| **FR18, FR18.1, FR32.1** | Research Opt-in, Portal & Audit | `MODIFIED/KEEP` | **R3** | C-01 Resolved → R3 | D05, D13 / `research.*` | k-Anonymity (`>=10`) & Audit Log Test |
| **FR19–FR31** | Subscriptions, Billing, Analytics | `KEEP/MODIFIED` | **R3** | Business Sustainability | D05, D12, D23 / `billing.*` | Webhook HMAC, Receipt SLA, Refund Policy |

---

## 2. Non-Functional Requirements Traceability (24 NFRs — Canonical IDs)

| NFR ID | Topic | สถานะ v1.3 | Release | Verification Method |
|---|---|---|---|---|
| **NFR01** | Security (TLS 1.3, AES-256, Cookie) | `MODIFIED` | **R1** | Pentest + Cookie Flags Check (Mobile Keystore → Bonus) |
| **NFR02** | AI Accuracy (Correlation >= 0.70, MAE <= 15) | `KEEP` | **R1** | Blind Expert Calibration + Zero Hallucinated Citations |
| **NFR03** | Usability (SUS >= 70) | `MODIFIED` | **R1** | System Usability Scale Assessment on Web |
| **NFR04** | Performance (Non-AI P95 <= 2s, AI <= 15s) | `MODIFIED` | **R1** | k6 Load & Latency Benchmark (C-08 Resolved) |
| **NFR05** | Availability (>= 99.5%) | `KEEP` | **R1** | Uptime Monitoring on API Gateway & Postgres |
| **NFR06** | Unit Economics & AI Cost Management | `MODIFIED` | **R1** | Token/Cost Ledger & Quota Tests (`FR38`) |
| **NFR07** | Localization (TH/EN) | `MODIFIED` | **R1/R2** | i18n Bundle Coverage (Basic R1, Adv EN R2) |
| **NFR08** | Accessibility (WCAG 2.2 AA) | `MODIFIED` | **R1** | Playwright Axe Scanner on Web (Mobile → Bonus) |
| **NFR09** | Data Retention (24h/90d Audio) | `MODIFIED` | **R1/R2** | Automated Expiry Cron Test |
| **NFR10–11, 13–16** | Payment & Tax Compliance | `MODIFIED/KEEP` | **R3** | Hosted Gateway Security, HMAC, Receipt SLA, Audit Trail |
| **NFR12** | Idempotency (`Idempotency-Key`) | `MODIFIED` | **R1/R3** | Duplicate Submit & Conflict (`409`) Test |
| **NFR17–18** | Research Privacy & Voice Isolation | `KEEP` | **R2/R3** | Cell Size `>= 10` & Signed URL TTL `<= 15m` |
| **NFR19–21** | Authorization, LLM Safety, Model Gov. | `KEEP` | **R1** | 100% IDOR Block, Prompt Injection Test, Immutable Pinning |
| **NFR22–24** | Scalability (100 Concurrent), DR, Monitoring | `MODIFIED/KEEP` | **R1** | 100-Session Load Test, DR Drill (RPO<=24h/RTO<=8h), Correlation ID |
