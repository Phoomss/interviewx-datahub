# InterviewX — Testing Strategy & Requirements Traceability v1.4 Candidate

**สถานะ PROPOSED / PENDING TEAM AND ADVISOR APPROVAL.** Q และ TC v1.3 DRAFT ยังคงเป็นแหล่ง procedure ต้นทาง. ตารางด้านล่างระบุ changes และ extensions สำหรับ candidate. [Candidate RTM workbook](InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE.xlsx) แท็บ `REVISED_RTM_V1_4` ระบุ source cell, ID, release, acceptance, tests, method, proposed responsible owner and evidence. Applicability ของ Optional/Future คง pending และไม่มี R1 execution requirement

## 1. Software and research test lanes

| Lane | Planned approach | Gates and evidence |
|---|---|---|
| Unit and contract | Unit tests for status/null/weight boundaries, cost ledger math, retention/purpose checks and versioned API schema | CI output, contract fixtures with no raw participant data, and invariant tests. Legacy unit coverage ≥80% is a planned reference |
| Integration and E2E | Verify outbox/queue retry, idempotency, role/ownership, text flow, score/history, and responsive viewports. Use mock LLM for deterministic behavior | Timestamped sanitized CI test results and browser traces |
| Security and privacy | Verify deny-by-default permissions, PII minimization/redaction before provider, safe handling of untrusted answers, retention/deletion propagation and restricted audit | Redacted allow/deny matrix, review log and deletion evidence |
| Performance and recovery | Separate k6 mock-app-workload benchmark from Hosted LLM measurements. Report NFR04 P95 (REST request→response; hosted submit→visible terminal result with success P95 separately) and NFR22 active sessions/errors with explicit denominators and test parameters | 2.0 s/15.0 s and 100 sessions/<1% are carryover proposals. Historical 800 ms/5 s is a separate DoD planning reference. Recovery proof records RPO and RTO against approved targets |
| Dataset and AI research | Verify rights, reviewed versions, non-overlap, blinded human protocol, evidence and scoring errors, failure and cost coverage | [Research protocol](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE.md). Report MAE/agreement and correlation separately. NFR02 criteria require approval |
| Usability and feedback usefulness | Evaluate SUS as perceived usability on agreed R1 tasks; assess usefulness separately when approved | De-identified task record and scored instrument after recruitment/approval |

## 2. Existing case IDs and candidate updates

All 25 legacy IDs are retained. Owners are proposed as the route owner plus BA/QA evidence tracking, with Frontend for UX, Auth/RBAC for identity/privacy, Interview/Worker for session/queue/cost and Tech Lead for AI/hosting. Expectations describe planned acceptance.

| Cases | Method / candidate delta | Expected evidence |
|---|---|---|
| TC-001/002 | Auth integration lockout, login/revocation and valid cookies | Sanitized state and deny/allow logs |
| TC-003/004 | Role and ownership tests. Deny cross-user access and R1 Finance/Researcher cost/content operations | Actor/action/ownership decision matrix |
| TC-005/006 | E2E/integration profile/context/category and reviewed/published content | Version IDs and allowed category fixtures |
| TC-007/008/009 | Browser draft replay and API idempotency/same-key conflict | No duplicate answer/job; recover draft and reject blanks/conflicts |
| TC-010 | Atomic outbox and queue replay integration | Domain/outbox state and duplicate protection |
| TC-011/012/013 | Contract and feedback rubric tests. Applicable scores 0–100, N/A excluded, null and status when unreliable. STAR only when suitable and excerpts tied to answer | Schema, rubric calculation and evidence fixture logs |
| TC-014/015 | Usage ledger, unknown vs known attempts and quota denial. Basic monitoring. Advanced alerts optional | Reconciled approved price snapshot, no duplicates and no spend when quota check rejects |
| TC-016/017 | Untrusted response, invalid structure, rate limit and timeout recovery | Safe output, retry budget, terminal status, explicit null result and review/appeal path |
| TC-018/019/020 | Owned History, scoped research consent and complete DSR closure across stores | Sanitized workflow results and evidence of scheduled purge |
| TC-021 | Append-only audit and governed content versions | Versioned publish/rollback and denial of audit mutation |
| TC-022 | Responsive viewports and accessibility | Browser, keyboard + screen reader and automated accessibility results |
| TC-023 | Mock concurrency profile with explicit denominator. Hosted P95 moved to separate PERF-C01 | Workload config and non-AI/app latency results |
| TC-024 | Correlation ID propagation and privacy redaction | Sanitized correlated trace and negative PII checks |
| TC-025 | Held-out paired validation under an approved protocol | Raw restricted scores, de-identified aggregate MAE/agreement/correlation with coverage and uncertainty |

## 3. Justified candidate test extensions

| Proposed case ID | Requirement / release | Method | Expected result / evidence | Proposed owner |
|---|---|---|---|---|
| AI-C01 | FR08/11, NFR02/20/21, R1 | Contract and numerical fixtures including Thai, English and mixed | Positive weighted applicability calculates 0–100 excluding N/A. Zero applicable weight, missing required evidence, and terminal failure produce null and explained status. Version-pinning and evidence verified | AI + BA/QA |
| LANG-C01 | NFR07, R1 | Browser/API and output review | Thai, English and mixed answers accepted per policy. Thai-default feedback preserves terms. Record locale decision and optional UI boundary | Frontend + AI |
| PERF-C01 | NFR04/22, R1 | Hosted performance run with privacy-authorized fixtures | Declared load/config, P95 boundaries, visible terminal outcomes, failures and time components. Compare only to approved thresholds | Tech Lead + BA/QA |
| OPS-C01 | NFR05/23/24, R1 | Availability observation and restore drill | Reproducible window, time-stamped restore and report against approved RPO/RTO and availability gate | Tech Lead |
| PRIV-C01 | FR17/35, NFR09/19/24, P0/R1 | Policy-driven lifecycle/permission drill | Approved data scope, purpose-specific consent, withdrawal, retention, vendor payload and primary/backup deletion evidence, deny research reuse | Auth/RBAC + BA/QA |
| UX-C01 | NFR03/08, R1 | Usability/Accessibility assessment | Separate SUS, task completion and any approved usefulness item. Cover manual and automated accessibility evidence | Frontend + BA/QA |
| DATA-C01 | FR04/34, NFR02/21, P0/R1 | Manifest and split audit | Reviewed and licensed assets, stable IDs and reproducible held-out group isolation | AI + BA/QA |
| GOV-C01 | FR32/34/36/38, NFR06/19, R1 | Role/action contract and audit/retention review | Explicit scoped cost read/quota change, no Finance or Researcher R1 cost access, reviewed content rollback and minimal appeal route | Auth/RBAC + Interview/Worker |

Guest Trial for R1 remains denied. Core critical negative checks remain in TC-003/004 and GOV-C01. If enabled later, extend authorization, rate/quota, privacy and trial isolation cases. No durability, performance, accuracy, cost, usability or quality result is reported by this document.

| Team sign-off | Advisor sign-off | Date |
|---|---|---|
|  |  |  |
