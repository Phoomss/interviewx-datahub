# InterviewX — Scope Rebaseline & Complete Release Mapping (v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — Ready for Formal Team & Advisor Sign-off**  
> **อ้างอิง:** [Stage 2 Direction Alignment](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_Stage2_Direction_Alignment.md) และ [Excel v1.3 DRAFT](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_FR_NFR_RBAC_v1.3_SCOPE_REBASED_DRAFT.xlsx)

---

## 1. Core MVP — R1 Proposal (`Software Developer Internship`)

### 1.1 User & Platform
- **Responsive Web Application (`FR15`):** รองรับ Desktop (`>=1024px`), Tablet (`768–1023px`), Mobile Browser (`360–767px`) — **ไม่รวม Native Mobile**
- **Authentication & Authorization (`FR01`, `NFR19`):** Email/Password (Argon2id/bcrypt), JWT (15m) + HTTP-only Refresh Cookie (7d), 5 Canonical Security Roles
- **User Profile & Career Context (`FR02`):** เฉพาะกลุ่ม Software Developer Internship Candidates
- **Interview History (`FR14`):** ดูประวัติ คัดกรอง และ Soft Delete

### 1.2 Interview System
- **Software Developer Intern Setup (`FR37`):** เลือกประเภทคำถาม 4 หมวด: General, Behavioral, Situational, Fundamental Technical
- **Text-based Mock Interview (`FR05`, `FR33`):** พิมพ์คำตอบข้อความ, Autosave ทุก 5 วินาที, `Idempotency-Key` (UUIDv4), Transactional Outbox, Session Recovery

### 1.3 AI Evaluation & Knowledge Management
- **5-Dim Rubric Scoring (`FR08`):** Relevance, Structure, Logic, Completeness, **Technical Correctness** (อิง Reference Knowledge) — **ห้ามประเมิน Personality/Confidence/Body Language (`C-07`)**
- **Evidence-based Feedback & STAR Guidance (`FR11`):** อ้างอิงหลักฐานข้อความจริงจากคำตอบ (Zero Hallucinated Citations) + STAR Guidance เฉพาะคำถามที่เหมาะสม + Actionable Improvement Suggestions
- **Knowledge & Version Management (`FR34`, `NFR21`):** Domain QBank (`FR04`), Reference Knowledge, Expected Concepts, Question/Rubric/Prompt/Model Versioning, Expert Review Status, Source Attribution

### 1.4 Admin, Governance, Security & AI Cost Management
- **Admin & Governance (`FR32`, `FR34`, `FR36`):** QBank/Rubric Management, User/RBAC Management, Immutable Audit Log (`platform.audit_log`), AI Config, AI Failure Handling, Retry/Idempotency, Evaluation Appeal
- **AI Cost Management (`FR38`, `NFR06` — ต้องคงไว้ใน R1 เสมอ ห้าม Defer):**
  1. Token Usage Tracking (`prompt_tokens`, `completion_tokens`, `total_tokens`)
  2. AI Cost per Request
  3. AI Cost per Session
  4. AI Model and Provider Tracking
  5. Usage Limits / Quota
  6. Retry Cost Monitoring
  7. Basic Admin Cost Monitoring
- **Security & Reliability (`FR17`, `FR35`, `NFR01`, `NFR04`, `NFR05`, `NFR19`, `NFR20`, `NFR22–NFR24`):** PDPA Consent (Append-only), DSR (30-day SLA), Prompt Injection Guardrails, Logging & Monitoring (`x-correlation-id`)

---

## 2. Should / Secondary Features — Effort, Risk & Dependency Review (Part 2.2)

| Feature | Req ID | Effort | Technical Dependencies | Risk if Forced into R1 | ข้อเสนอแนะใน v1.3 DRAFT |
|---|---|---|---|---|---|
| **STAR Guidance Enhancement** | `FR11` / `FR12` | Low–Med | `FR08`, Knowledge Base | ต่ำ (ถ้าทำเฉพาะโครงสร้าง) | แนะนำคำแนะนำ STAR พื้นฐานใน R1 (`FR11`); Sample Answers (`FR12`) คงไว้ R2 |
| **Timed Interview / Pressure Mode** | `FR06` | Low | `FR05` (Interview Room UI) | ต่ำ | ทำเป็น Frontend Countdown Timer อย่างง่าย + Auto-submit ใน R1 หากไม่กระทบ Critical Path (`OD-07`) |
| **Difficulty Selection** | `FR03` | **High** | Multi-level QBank + Multi-level Rubrics | **สูง** (ต้องสร้างและ Validate Rubric หลายระดับ) | เสนอเลื่อนไป **R1.x / R2** (`OD-08`) |
| **Basic Progress Summary** | `FR13` (Basic) | Low–Med | `FR14`, `evaluation.feedback` | ต่ำ–กลาง | ทำหลัง `FR14` History เสร็จ; Advanced Dashboard คง R2 (`OD-09`) |
| **Guest Trial** | `RBAC Guest` | Medium | `FR38` (Rate Limit & Quota) | กลาง (เสี่ยง AI Token Abuse) | จำกัด 1 ข้อตัวอย่าง + Rate Limit หลัง `FR38` Quota พร้อม (`OD-10`) |
| **Additional Practice Modes** | `FR16` | Med–High | `FR05-V` (Voice/Mixed) | สูง | คงไว้ **R2** |

---

## 3. Complete Release Rebaseline & Entry/Exit Criteria (`P0 / R1 / R1.x / R2 / R3 / Bonus`)

| Phase | เป้าหมายหลัก | Entry Criteria | Exit Criteria |
|---|---|---|---|
| **P0** | Discovery & Research Validation | อนุมัติ `OD-01`, `OD-12` | ได้ผลสัมภาษณ์/สำรวจกลุ่ม Software Intern, QBank ≥ 50 ข้อ + Rubric ผ่าน Expert Review, กำหนด Reference Dataset |
| **R1** | Focused Internship MVP | ปิด P0 QBank & Rubric Validation | ผ่าน `TC-001`–`TC-025`, Load Test 100 Concurrent (`NFR22`), AI P95 ≤ 15s (`NFR04`), Correlation ≥ 0.70 (`NFR02`), Cost Telemetry (`FR38`) ทำงานครบ |
| **R1.x** | Career-stage Expansion | R1 Production เสถียร | QBank & Rubric สำหรับ Entry-level Dev และ IT/SW Admission ผ่าน Validation แยกต่างหาก |
| **R2** | AI & Comm. Enhancement | อนุมัติงบ STT & MinIO Storage | Voice/STT (`FR05-V`), Speech Indicators (`FR10`), English for IT (`FR09`), Adv Dashboard (`FR13`) ผ่าน QA |
| **R3** | Platform & Business Expansion | Legal/Tax Review & Isolated DBs | Subscription, Payment Webhook HMAC, Receipt SLA ≤ 5m, Research Portal k-Anonymity (`>=10`) |
| **Bonus** | Native Mobile App (`FR15-M`) | R1/R2 Backend REST API เสถียร | React Native/Expo ผ่าน Store Compliance & Shared Auth (ไม่บล็อก Main Roadmap) |

---

## 4. Complete 43-FR Release Mapping Summary

- **R1 Core (`16 FRs`):** `FR01` (`KEEP`), `FR02` (`REDUCED`), `FR04` (`REDUCED`), `FR05` (`KEEP`), `FR08` (`MODIFIED`), `FR11` (`MODIFIED`), `FR14` (`KEEP`), `FR15` (`REDUCED`), `FR17` (`KEEP`), `FR32` (`KEEP`), `FR33` (`KEEP`), `FR34` (`MODIFIED`), `FR35` (`KEEP`), `FR36` (`KEEP`), `FR37` (`ADDED`), `FR38` (`ADDED`)
- **Secondary Review (`3 FRs`):** `FR03` (`R1.x/R2`), `FR06` (`R1 Conditional`), `FR13` (`R1 Basic / R2 Adv`) — สถานะ `PENDING APPROVAL`
- **R2 Deferred (`7 FRs`):** `FR05-V, FR05.1, FR07, FR09, FR10, FR12, FR16` (`DEFERRED`)
- **R3 Deferred (`16 FRs`):** `FR18, FR18.1` (`MODIFIED` แก้ C-01), `FR19–FR31, FR32.1` (`DEFERRED`)
- **Bonus Deferred (`1 FR`):** `FR15-M` (`DEFERRED`)
- **Removed from Product Scope (`Scope Item`):** Non-IT Categories (General Jobs, Scholarship, Visa) — เก็บประวัติใน `SCOPE_MAPPING`
