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
| FR08/11 | ใช้ Relevance, Structure, Logic, Completeness, Technical Correctness ตาม applicability. ให้คะแนน canonical 0–100 เมื่อเกณฑ์ครบ โดย `overall = Σ(wᵢ × sᵢ) / Σ(wᵢ)` เฉพาะ applicable criteria ที่มีน้ำหนักบวก. N/A ไม่อยู่ในตัวหาร; zero denominator, insufficient evidence, invalid result หรือ terminal failure yields null overall และ status/reason. ใช้ STAR ตามประเภทที่เหมาะสม. เก็บ evidence excerpt และ reference/version IDs. ดู [Rubric §4](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE.md#4-proposed-rubric-and-explanation-contract) และ [architecture contract](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE.md#3-proposed-api-and-data-model-documentation) |
| FR14 | หน้า history จำกัดเจ้าของ session. แสดงสถานะและคะแนนเท่าที่มีจริง. ทดสอบอ่าน ลบ และปฏิเสธ cross-user access |
| FR15 | ทดสอบ Responsive Web desktop/tablet/mobile browser และ accessibility. Native Mobile FR15-M มี phase แยกตาม D-M01/OD-02 |
| FR17/35 | Privacy notice, purpose-specific consent where required, and tracked access/export/delete procedures. Verify closure and affected data stores. Exact retention and SLA require policy approval |
| FR32 | Append-only administration audit records contain actor/action/target/time/outcome under permission-limited access. Assert audit mutation denied. Operational linkage to NFR06 does not replace this requirement |
| FR34 | Basic versioned review/publish/rollback workflow, with approved knowledge and rubric references and a release audit. Advanced CMS UI is Optional |
| FR36 | Invalid outputs/timeouts/rate limits follow bounded retries and safe failure. Provide issue/appeal intake and auditable review/escalation route. Advanced review queue UI is Optional |
| FR38 | Account for usage/cost by provider, model, attempt, request and session, including retries. Unknown usage is explicit with later reconciliation. Verify that quota breaches are enforced and dimensioned summaries are visible to permissioned Admin only |

Use cases for R1 use the v1.3 identifiers in S §3, with UC01 Optional and no core trial dependency. Core use cases cover registered user workflow and minimal governed operations; UC09 commercial and UC11 Researcher Portal are Future. Existing business rules on Core ownership, phase checks and consent remain documented and apply through the route and data-access layer. Use original workbook W notes as historical where they reference multi-platform and guest trial. See [Testing & RTM](InterviewX_Testing_and_Traceability_v1.4_CANDIDATE.md).

## 3. RBAC, security and privacy

| Actor | Proposed R1 permission boundary |
|---|---|
| Guest | Public landing and notice, registration/sign-in. No interview, scoring, history or trial API under Core |
| Registered User | Own profile, text session, feedback/history, consent preferences and rights requests. Cross-user access denied |
| System Admin | Separate explicit permissions to review/publish/rollback content, read cost totals, manage approved quotas, process rights requests and inspect audit. Raw answer access only for individually authorized and audited escalation where necessary |
| Finance Admin | R3 role; no R1 cost ledger read or write. Any future cost access requires a separate action-level decision |
| Researcher | Future portal. P0/R1 study reviewer access is a separate approved research assignment for de-identified material. No automatic production answer access |
| DataHub | No production identity, answer or ledger access. Optional offline released non-PII content handoff only if explicitly approved |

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
| NFR02. WB `NFR - ข้อกำหนดไม่ใช่เชิงหน้าที่!A15:D15` and W `REVISED_NFR!A15:N15` use AI Accuracy. B §7.2 lines 2510–2511 uses explainability/provenance. B FR08 lines 419–420 includes correlation ≥0.70 | **AI evaluation quality and evidence integrity.** Compare scores on independent held-out paired human reference using MAE and absolute agreement; report correlation as association. Verify all displayed evidence/version links and report validity/failures with denominators under protocol | Gates use approved error, agreement, coverage and evidence criteria, with success/failure and missingness reported. ≥0.70 is historical. Current statistics and thresholds PENDING TEAM AND ADVISOR APPROVAL |
| NFR06. WB original A42:D42 and W `REVISED_NFR!A27:N27` are Unit Economics; B §7.2 lines 2562–2563 says Immutable Audit Logs | **Unit Economics and Cost Accountability.** Track token usage/cost/quotas for attributable attempts (known/estimated/unknown) including failures and retries, request/session aggregates and permissioned Admin visibility. Legacy immutable audit semantics expressly retained in FR32 and evidence linkage for quota or usage changes | Reconcile all known provider attempts and totals, flag unknown amounts, enforce quota tests, and verify mutation-denied audit evidence. Cap and price schedule PENDING TEAM APPROVAL. No numerical budget adopted |
| NFR04/NFR22. B §7.2 2516–2521; QA0 DoD line 50; Q §2; W `REVISED_NFR!A17:N17,A21:N21` | **Responsive Web latency, throughput and failure under declared load.** Non-AI REST request P95 from request to response. Hosted AI P95 from accepted submit to authenticated visible terminal result, with failed/needs_review outcomes reported separately and successes timed separately. Record queue/provider components, error denominator, workload ramp/steady state, browser/network, retry policy, model and environment | Compare against jointly approved targets. 2.0 s non-AI / 15.0 s AI and workload 100 active sessions/error <1% are proposal carryovers, not signed gates here. 800 ms/5 s legacy DoD entries remain planning references. Mock runs validate software load only. PENDING TEAM APPROVAL |
| NFR03/07/08 | Measure SUS perceived usability separately from satisfaction. Use Responsive Web accessibility coverage; for language, support proposed Thai/English/mixed answers, Thai-default evidence feedback with English technical terms, Optional full bilingual UI and Future advanced English coaching | Pending usability and language policy approval. Locale, answer and output checks by modality and category. Axe plus keyboard and screen reader evidence |
| NFR09/19/20/21/23/24 | Data lifecycle and purpose-specific access; validation of untrusted answers and structured results; version-pinned scoring; declarative restore targets and time-stamped drills; privacy-safe correlation ID tracing | See workbook rows, research protocol and tests. 24h/8h RPO/RTO and any availability, coverage or usability values remain planned and pending confirmation |

เลข NFR และ FR คงเดิม. คำอธิบายเกณฑ์ที่เสนอและการโยง requirement เดิมอยู่ใน workbook Change Log. หลักฐานใน `REVISED_RTM_V1_4` เป็นแผนการเก็บ มิใช่ผลการรัน

## 5. Architecture, data model and references

คง Next.js, NestJS Core กับ owner ของ Core PostgreSQL, Redis/BullMQ กับ outbox และ FastAPI stateless ผ่าน internal HTTP. [Architecture package](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE.md) เป็น candidate documentation สำหรับ API/result states และ score fields. คง historical diagrams/ERD/contract files; adoption of the candidate contract relies on OD-05/06. [Research protocol](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE.md) ควบคุม AI methodology, rubric และ dataset. [Remaining decisions](InterviewX_v1.4_Remaining_Open_Decisions.md) เก็บ blockers และ sign-off requirements

| Team sign-off | Advisor sign-off | Date |
|---|---|---|
|  |  |  |
