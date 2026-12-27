# เอกสารแสดงความต้องการของระบบซอฟต์แวร์ InterviewX v1.4 Candidate

**สถานะ PROPOSED / PENDING TEAM AND ADVISOR APPROVAL.** ใช้ S v1.3 DRAFT เป็น engineering working source และยึดรหัสใน [candidate workbook](InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE.xlsx). หลักฐานย้อนหลังอยู่ใน [Gate A inventory](InterviewX_v1.4_Document_Inventory.md). คำว่า R1 ในฉบับนี้หมายถึง proposed Core. การอนุมัติ rebaseline และการเปลี่ยน contract ยังรอพิจารณา

## 1. บทนำ ขอบเขต และเจ้าของงาน

InterviewX เป็นแพลตฟอร์มฝึกสัมภาษณ์และเรียนรู้สำหรับ Software Developer Internship-first. ข้อเสนอ R1 คือ General Software Developer Internship — Fundamental Level. ใช้ [release table และ ownership ใน Delivery Strategy](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE.md) เป็นแหล่งอ้างอิงการจำแนก P0/R1/Optional/Future. FR15 = Responsive Web; FR15-M = Future Work ภายใต้ milestone R2 ของ D-M01 ที่ยังมีผลตามเอกสารเดิม จนมีการอนุมัติแทน. FR06, FR12, FR13 basic และ Guest Trial/UC01 เป็น Optional. FR09 advanced coaching/เสียงและ FR13 advanced analytics อยู่ Future. แนวทางแบบฝึกหัดและ interpretation ของข้อมูลสำรวจอยู่ใน [Proposal Chapter 1](InterviewX_Research_Proposal_Chapter1_v1.4_CANDIDATE.md)

## 2. Functional requirements and use cases

`REVISED_FR_V1_4` ใน workbook เก็บ 43 FR เดิมและ proposed criteria/traceability. ตารางนี้ให้ข้อกำหนดเพิ่มความชัดสำหรับ R1 โดยใช้รหัสเดิม

| ID / workflow | Proposed behavior and acceptance |
|---|---|
| FR01/02, UC02/03 | Registration/authentication, revocation และ profile ของตนเอง. ทดสอบ unauthorized access, own profile scope และ session lifecycle |
| FR04/37 | ส่งเฉพาะคำถามที่ review และเผยแพร่สำหรับ intern level. บันทึก question version, category และ session configuration เพื่อย้อนหลักฐาน. ≥50 เป็น planning figure จนกว่าจะ approve gate |
| FR05/33 | Text autosave/restore; blank validation; duplicate submissions/queue retries ต้อง idempotent. Core ยืนยัน transaction/outbox และ recover state ภายใต้ failure |
| FR08/11 | ใช้ Relevance, Structure, Logic, Completeness, Technical Correctness ตาม applicability. ให้คะแนน canonical 0–100 เมื่อเกณฑ์ครบ โดย `overall = Σ(wᵢ × sᵢ) / Σ(wᵢ)` เฉพาะ applicable criteria ที่มีน้ำหนักบวก. N/A ไม่อยู่ในตัวหาร; zero denominator, insufficient evidence, invalid result หรือ terminal failure yields null overall และ status/reason. ใช้ STAR ตามประเภทที่เหมาะสม. เก็บ evidence excerpt และ reference/version IDs. ดู [Rubric Section 4](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE.md#4-proposed-rubric-and-explanation-contract) และ [architecture contract](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE.md#3-proposed-api-and-data-model-documentation) |
| FR14 | Owned history supports view, filter and removal from the history view. The candidate proposes fulfilling owned-history export through the existing FR35 tracked export workflow, pending OD-09/AOD-05 confirmation. Export includes approved history fields for the verified requester. Removal from the view and verified erasure have separate acceptance. See TC-018/020 and PRIV-C01. |
| FR15 | ทดสอบ Responsive Web desktop/tablet/mobile browser และ accessibility. Native Mobile FR15-M มี phase แยกตาม D-M01/OD-02 |
| FR17/35 | Privacy notice, purpose-specific consent where required, and tracked access/export/delete procedures. Verify closure and affected data stores. Exact retention and SLA require policy approval |
| FR32 | Append-only administration audit records contain actor/action/target/time/outcome under permission-limited access. Assert audit mutation denied. Operational linkage to NFR06 does not replace this requirement |
| FR34 | Basic versioned review/publish/rollback workflow, with approved knowledge and rubric references and a release audit. Advanced CMS UI is Optional |
| FR36 | Invalid outputs/timeouts/rate limits follow bounded retries and safe failure. Provide issue/appeal intake and auditable review/escalation route. Advanced review queue UI is Optional |
| FR38 | Record provider/model/attempt/request/session and approved price version, including retries and pending reconciliation of unknown usage. Reserve quota before billable work under the approved cap policy. Verify duplicate delivery, retry settlement, reconciliation, concurrent reservation and separately granted cost-read/quota-change permissions using TC-014/015 and GOV-C01. |

Use cases for R1 use the v1.3 identifiers in S Section 3, with UC01 Optional and no core trial dependency. Core use cases cover registered user workflow and minimal governed operations; UC09 commercial and UC11 Researcher Portal are Future. Existing business rules on Core ownership, phase checks and consent remain documented and apply through the route and data-access layer. Use original workbook W notes as historical where they reference multi-platform and guest trial. See [Testing & RTM](InterviewX_Testing_and_Traceability_v1.4_CANDIDATE.md).

## 3. RBAC, security and privacy

| Actor | Proposed R1 permission boundary |
|---|---|
| Guest | Public landing and notice, registration/sign-in. No interview, scoring, history or trial API under Core |
| Registered User | Own profile, text session, feedback/history, consent preferences and rights requests. Cross-user access denied |
| System Admin | Separate explicit permissions to review/publish/rollback content, read cost totals, manage approved quotas, process rights requests and inspect audit. Raw answer access only for individually authorized and audited escalation where necessary |
| Finance Admin | R3 role; no R1 cost ledger read or write. Any future cost access requires a separate action-level decision |
| Researcher | Future portal. P0/R1 study reviewer access is a separate approved research assignment for de-identified material. No automatic production answer access |
| DataHub | No production identity, answer or ledger access. Optional offline released non-PII content handoff only if explicitly approved |

### 3.1 Proposed action-level authorization

| Basis | Allow when scoped | Deny or expire |
|---|---|---|
| Public guest | Read public landing and notice, register or sign in | Deny interview setup, submission, result/history and trial routes until separate Optional approval |
| Authenticated owner | Read/edit own profile, create and operate own session, fetch own result/history, submit own appeal and FR35 rights request | Deny access to another user's session, result, export, DSR request or appeal across every read/write route |
| Assigned System Admin | Separate action grants for content review, publish, rollback, audit read, cost read, quota change, DSR processing and appeal review | Default deny across grants. Finance and Researcher roles have no R1 admin grants. Audit mutation is denied. |
| Exceptional raw-answer access | Proposed case-specific grant by the designated privacy or operations authority, with approved purpose, least required fields, expiry and auditable grant and access records | Deny access without an active case or after expiry/revocation. Record reason and outcome without raw text in audit. |
| Assigned study reviewer | Institution-approved P0/R1 assignment, de-identified records in the segregated study environment, limited by purpose, dataset and assignment window | Deny production, identity-key, cost and unrelated study data access. Remove access upon expiry or withdrawal according to protocol. |

The corresponding planned checks are TC-003/004/018/020 and PRIV-C01/GOV-C01. Exact grant names, route design and delegated authorities remain pending under AOD-05/06/07.

**Data protection proposal:** classify raw text/draft, excerpts, evaluation, quota/cost metadata, logs, audit, research copies and backups. Minimize payload and remove identifying details before Hosted LLM requests where permitted; disclose purpose/recipient and verify provider retention, training settings and transfer terms before real data is sent. Retain secrets and personal identifiers outside traces. Enforce ownership/purpose and redact logs, stdout/trace attributes and retry payloads. Correlation IDs and operational status are retained without raw text. Research reuse needs study-specific authorization; ordinary practice terms and contact field presence do not confer research permission.

Track requested access/export/delete from receipt through completion and audit. Remove access promptly under approved policy and propagate deletion to primary data, artifacts, processors and backups according to documented purge schedule. Separate legal/institutional hold and minimal restricted audit exceptions. Require owners, retention periods, provider commitments, rights SLA, evidence of deletion and failure escalation before any real-data operation. Historical voice/billing schedules belong to their future phases. No legal-compliance certification follows from these candidate controls.

| Data class | Proposed access and lifecycle | Required evidence before operation |
|---|---|---|
| Practice draft, text, score, history | Owner access plus narrow audited escalation. Erasure removes user access and schedules primary/artifact and replica purge | Policy register for each artifact and clock start; tested delete and rights closure |
| Provider request and response | Minimized approved payload only under provider terms. Verify retention/training settings and deletion or bounded expiry | Secured provider settings/contract record, redacted payload check and escalation owner |
| Quota, cost and operational traces | Separate usage aggregates and security metadata from interview text and identity. Cost read/quota change require different permissions | Retention schedule, known/unknown usage reconciliation and role audit |
| Research material and identity key | Project-specific consent where applicable, separate de-identified dataset/restricted key, least privilege reviewer window and withdrawal cutoff | Institution-approved process, consent provenance and dataset release/withdrawal log |
| Backups and residual audit records | Document restricted retention and expiry by store. Restores reapply deletion obligations. Record any authorized hold and audit minimization | Backup retention runbook, restore/deletion drill and verification sign-off |

## 4. NFR reconciliation

| ID and evidence | Proposed consistent meaning and measurement | Acceptance and approval |
|---|---|---|
| NFR02. WB `NFR - ข้อกำหนดไม่ใช่เชิงหน้าที่!A15:D15`, W `REVISED_NFR!A15:N15`, B lines 419–420 and 2510–2511 | AI evaluation quality and evidence integrity. For each scored applicable criterion in a completed result, require at least one verified excerpt and the approved question/rubric/model/prompt provenance. Report covered criterion pairs over scored applicable criterion pairs, valid evidence over reviewed excerpts, technical feedback accuracy, missingness and failure over all assigned evaluations. MAE and absolute agreement use the approved held-out paired protocol. | Approval remains pending for empirical coverage, validity, agreement, error and failure limits. Historical correlation ≥0.70 is recorded separately as association. See TC-013/025, AI-C01 and DATA-C01. |
| NFR06. WB `NFR - ข้อกำหนดไม่ใช่เชิงหน้าที่!A42:D42`, W `REVISED_NFR!A27:N27`, B lines 2562–2563 | Unit economics and cost accountability through FR38. Count billable attempts and retries, price version/currency, known/estimated/unknown usage, reconciliation, request/session totals and scoped cost access. FR32 carries legacy append-only audit, including quota changes. | Verify pre-call reservation against the approved cap, once-only settlement and safe handling of uncertain usage. Proposed conservative treatment is retain the reservation or block further billable attempts until budget is determinable. Price, caps and override/escalation policy require team approval. |
| NFR04/NFR22. B lines 2516–2521, QA0 line 50, Q Section 2, W `REVISED_NFR!A17:N17,A21:N21` | Non-AI REST P95 runs from request to response. Hosted P95 runs from accepted submit to first authenticated visible terminal status (completed, failed or needs_review). Report separate success P95, failure and never-visible rates, workload mix, polling/network clocks, queue/provider segments and the fixed observation window. Include never-visible jobs in the accepted-job denominator and report them as timeouts without imputing timely results. Separate mock application load from hosted runs. | Proposed carryovers are 2s/15s and 100 sessions/<1%. Decide desktop and mobile-browser workload strata and thresholds. Legacy mobile-network 2.5s is a historical comparison pending a Web-specific benchmark decision. Legacy native 2s cold start belongs to the D-M01 later phase. 800ms/5s stays historical. |
| NFR03/07/08 | Measure SUS perceived usability separately from satisfaction. Use Responsive Web accessibility coverage; for language, support proposed Thai/English/mixed answers, Thai-default evidence feedback with English technical terms, Optional full bilingual UI and Future advanced English coaching | Pending usability and language policy approval. Locale, answer and output checks by modality and category. Axe plus keyboard and screen reader evidence |
| NFR09/19/20/21/23/24 | Data lifecycle and purpose-specific access; validation of untrusted answers and structured results; version-pinned scoring; declarative restore targets and time-stamped drills; privacy-safe correlation ID tracing | See workbook rows, research protocol and tests. 24h/8h RPO/RTO and any availability, coverage or usability values remain planned and pending confirmation |

NFR21 repeatability compares the same answer under fixed model, prompt, rubric, input and run settings. The protocol fixes repeat count and the tolerance before runs. Report pairwise absolute differences and status flips with the attempted-repeat denominator. Technical QA uses AI-C01 and hosted research uses TC-025. NFR01 and NFR08 apply to Web/browser security and accessibility in R1, with native and commercial controls outside the R1 gate. For NFR12, the workbook and WB `NFR - ข้อกำหนดไม่ใช่เชิงหน้าที่!A45:D45` trace request idempotency to TC-008/009. B lines 2568–2569 use the same number for receipt delivery, which stays a commercial historical crosswalk pending AOD-10. Planned RTM rows describe required evidence and carry no execution claim.

## 5. Architecture, data model and references

คง Next.js, NestJS Core กับ owner ของ Core PostgreSQL, Redis/BullMQ กับ outbox และ FastAPI stateless ผ่าน internal HTTP. [Architecture package](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE.md) เป็น candidate documentation สำหรับ API/result states และ score fields. คง historical diagrams/ERD/contract files; adoption of the candidate contract relies on OD-05/06. [Research protocol](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE.md) ควบคุม AI methodology, rubric และ dataset. [Remaining decisions](InterviewX_v1.4_Remaining_Open_Decisions.md) เก็บ blockers และ sign-off requirements

| Team sign-off | Advisor sign-off | Date |
|---|---|---|
|  |  |  |
