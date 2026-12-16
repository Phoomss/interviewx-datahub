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
| TC-003/004 | With two authenticated owners, exercise session, result, history item, export and appeal routes against owned and foreign IDs. Exercise Guest, Finance, Researcher, Registered User and separately granted System Admin actions. | Own authorized action succeeds, cross-user and out-of-stage access is denied without disclosing content or causing side effects. Named action/role/ownership matrix and sanitized responses. |
| TC-005/006 | E2E/integration profile/context/category and reviewed/published content | Version IDs and allowed category fixtures |
| TC-007/008/009 | Browser draft replay and API idempotency/same-key conflict | No duplicate answer/job; recover draft and reject blanks/conflicts |
| TC-010 | Atomic outbox and queue replay integration | Domain/outbox state and duplicate protection |
| TC-011/012/013 | Contract and feedback rubric tests. Applicable scores 0–100, N/A excluded, null and status when unreliable. STAR only when suitable and excerpts tied to answer | Schema, rubric calculation and evidence fixture logs |
| TC-014/015 | Usage ledger, unknown vs known attempts and quota denial. Basic monitoring. Advanced alerts optional | Reconciled approved price snapshot, no duplicates and no spend when quota check rejects |
| TC-016/017 | Untrusted response, invalid structure, rate limit and timeout recovery | Safe output, retry budget, terminal status, explicit null result and review/appeal path |
| TC-018/019/020 | Verify owned history view/filter/removal, consent grant/withdrawal, and FR35 access/export/delete from authenticated request to audited closure. Proposed FR14 export uses TC-020's FR35 path. | Authenticated owner receives the approved history fields via the tracked request, foreign requester and unassigned admin are denied, and evidence records removal, expiry/purge, store coverage and closure separately. Ordinary practice remains available after research withdrawal. |
| TC-021 | Append-only audit and governed content versions | Versioned publish/rollback and denial of audit mutation |
| TC-022 | Responsive viewports and accessibility | Browser, keyboard + screen reader and automated accessibility results |
| TC-023 | Mock concurrency profile with explicit denominator. Hosted P95 moved to separate PERF-C01 | Workload config and non-AI/app latency results |
| TC-024 | Correlation ID propagation and privacy redaction | Sanitized correlated trace and negative PII checks |
| TC-025 | Under an approved protocol, run A/B/C against the same frozen held-out set and execute the approved repeatability plan. | Restricted raw ratings/attempts, reproducible split and version logs, de-identified MAE/agreement/association, denominators, clustered uncertainty, repeatability, and failure sensitivity. |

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

### 4. Gate-critical case specifications

All cases below are **PLANNED**. Fixtures and expected outcomes describe acceptance design. Hosted or research execution depends on approved protocol, targets and data permissions.

| Case / coverage | Fixtures, procedure and acceptance | Evidence owner |
|---|---|---|
| TC-003/004, GOV-C01 · FR08/14/32/34/36/38 and NFR19 | Use owned/foreign session and evaluation IDs, Guest, two registered users, Finance, Researcher and Admin accounts with disjoint grants. Test result, history and export fetch, audit read/mutation, content review/publish/rollback, appeal case, cost read and quota change separately. Include revoked, expired and wrong-purpose grants. Expect only the approved actor/action/owner combination to pass, no unauthorized content in errors or side effects, and an audit record for successful privileged actions. | Auth/RBAC and route owner |
| TC-011/013, AI-C01 · FR08/11 and NFR02/20/21 | Pin rubric, prompt/model, question and references. Include TH/EN/mixed, N/A, weights 2:1 with expected 80, valid zero, zero denominator, required evidence missing, invalid schema, non-finite or out-of-range score, and a rounding boundary. A completed applicable criterion requires an anchor and verified excerpt. N/A has reason and null criterion score. Missing evidence or zero weight total yields needs_review/null. Exhausted technical failures yield failed/null. Validate every returned excerpt span and provenance ID. For repeatability use fixed identical inputs for the approved repeat count; record all attempts, pairwise absolute score differences and status flips against the approved policy. | AI and BA/QA |
| TC-010/016/017 · FR05/33/36 and NFR20 | Simulate transient timeout, rate limit and malformed output, followed by recovery or exhaustion. Replay queue delivery and introduce a late response after terminal outcome. Verify bounded retry, atomic state, one accepted outcome per revision, no fabricated score, no late overwrite, and traceable issue/appeal intake. | Interview/Worker and AI |
| TC-018/019/020, PRIV-C01 · FR14/17/35 and NFR09/19/24 | Exercise history export via tracked FR35, view removal, deletion, research withdrawal, provider payload/log minimization and backup restore. Verify approved fields, requester and Admin grant, withdrawal cutoff rules and continued practice, exact store checklist, processor evidence or bounded expiry, reapplication after restore and audited closure. Use mocks for provider lifecycle unless authorized to validate with that provider. | Auth/RBAC and BA/QA |
| TC-014/015, GOV-C01 · FR38 and NFR06 | Use versioned rates and known, estimated and unknown usage. Simulate duplicate, retry, two concurrent reservations and a late settlement. Expect one cost entry per billable attempt, one settlement per entry, correct request/session rollups, pre-call denial when budget cannot be reserved, retained or escalated unknown reservation, and independent cost-read and quota-change access. Verify FR32 quota-change audit and denied mutation. | Interview/Worker and Auth/RBAC |
| TC-023, PERF-C01 · NFR04/22 | Declare endpoint mix, active session definition, device/network, workload ramp and steady window. For hosted accepted jobs capture first visible terminal status, completion subset, failed/review subsets and never-visible timeouts. The accepted-job denominator includes every case. Report P95 among observed cases with censored/timeout count, successful P95 separately and a predeclared joint percentile/coverage decision. Run mock-only application load separately. | Tech Lead and BA/QA |
| TC-025, DATA-C01 · NFR02/21 | Verify asset rights, reviewer assignments, frozen manifests, participant/family disjointness and near-duplicate exclusion. After authorized runs reconcile assigned answers, attempts, missing references, valid scores and status counts, and apply the approved paired analysis and repeatability rules. | AI and BA/QA |



Guest Trial for R1 remains denied. Core critical negative checks remain in TC-003/004 and GOV-C01. If enabled later, extend authorization, rate/quota, privacy and trial isolation cases. No durability, performance, accuracy, cost, usability or quality result is reported by this document.

| Team sign-off | Advisor sign-off | Date |
|---|---|---|
|  |  |  |
