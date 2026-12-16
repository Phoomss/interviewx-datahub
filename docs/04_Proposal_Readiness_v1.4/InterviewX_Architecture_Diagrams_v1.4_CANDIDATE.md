# InterviewX — แผนภาพสถาปัตยกรรมและสัญญาเชื่อมต่อ v1.4 Candidate

**สถานะ PROPOSED / PENDING TEAM AND ADVISOR APPROVAL.** สืบต่อ A D01–D27 และ I §§1–2. ภาพชุดนี้ปรับเฉพาะ R1 views ที่ได้รับผลและเป็น documentation specification. [Gate A inventory](InterviewX_v1.4_Document_Inventory.md) ชี้ไปยัง original diagram, ERD และ API contracts. การอนุมัติ contract และ metadata อยู่ภายใต้ OD-05/06

## 1. System context and containers — D01/D02/D03/D06

```mermaid
flowchart LR
  G[Guest] -->|Public pages and sign-in| W[Responsive Web / Next.js]
  U[Registered User] -->|Own practice and history| W
  AD[Permissioned System Admin] -->|Governed operations| W
  W -->|REST and server authorization| C[NestJS Core]
  subgraph Core["Core ownership boundary"]
    C --> PG[(PostgreSQL Core)]
    PG -->|Transactional Outbox| J[Redis / BullMQ]
    J --> B[NestJS Evaluation Worker]
    B -->|Domain state and cost ledger| PG
  end
  B -->|Internal HTTP, minimized authorized evaluation| A[Stateless FastAPI / Pydantic]
  A -->|Authorized provider payload| L[Hosted LLM]
```

Finance Admin and Researcher Portal remain Future Work. Thai/English/mixed R1 answers and Thai-default feedback are distinct from Optional full locale controls. Mobile browser is R1 Responsive Web and D-M01 Native Mobile R2 stays recorded pending OD-02. Hosted service and database/network ownership remain in the existing deployment stack (D14/D17). D15 Kubernetes showcase remains historical sandbox material.

## 2. Evaluation and data ownership — D04/D07/D08/D21/D26/D27

```mermaid
sequenceDiagram
  participant W as Responsive Web
  participant C as NestJS Core
  participant P as Core PostgreSQL
  participant Q as Redis/BullMQ
  participant B as NestJS Worker
  participant A as Stateless FastAPI
  participant L as Hosted LLM
  W->>C: Submit answer with idempotency key
  C->>P: Record answer, job and outbox atomically
  C-->>W: Accepted job ID and status
  P-->>Q: Publish outbox event via Core relay
  Q->>B: Deliver retry-safe evaluation job
  B->>P: Read reviewed question, references and rubric version
  B->>A: Send authorized minimized input and versions
  A->>L: Call provider within budget
  L-->>A: Candidate output and available usage
  A-->>B: Structured outcome, evidence IDs and usage state
  B->>P: Persist attempt, versioned result and cost metadata
  W->>C: Fetch own evaluation
  C-->>W: Status and permitted scores/evidence
```

```mermaid
stateDiagram-v2
  [*] --> queued
  queued --> evaluating
  evaluating --> completed : Valid result and positive applicable weight
  evaluating --> needs_review : Insufficient evidence or unusable rubric configuration
  evaluating --> queued : Transient failure and retry budget available
  evaluating --> failed : Retry budget exhausted or terminal validation failure
  completed --> [*]
  needs_review --> [*]
  failed --> [*]
```

A valid submitted text answer may be irrelevant and scored against evidence anchors; empty submissions are rejected before queueing. Missing required references and zero applicable weight report needs_review and null score. Appeals and later review can create a new versioned outcome and preserve previous evidence/status. Document capped retries, DLQ/manual recovery and cost usage uncertainty in worker-specific implementation decisions.

## 3. Proposed API and data model documentation

API/PUB source definitions already use 0–100. The candidate reconciles B FR08's legacy 0–10 text with that interval and explicitly adds applicability, status and evidence semantics. Existing YAML/ERD descriptions remain historical sources. Table shows logical field semantics, with physical table and serialization names pending OD-06.

| Logical field | Proposed API semantics | Logical persistence / test evidence |
|---|---|---|
| evaluationId, status, reason | Own-session result. State from D08. Stable reason for needs_review/failed | Core owns evaluation job and immutable outcome/version; trace transitions in TC-010/017 |
| score | Nullable number [0,100]. Produce only on completed result with full positive-weight applicable evidence; zero belongs to valid anchor | Persist nullable value, never sentinel zero. Reject out-of-range. Validate mock results TC-011 and RTM AI-C01 |
| criterion results | Five versioned criterion keys with applicability, nullable criterion score, weight reference and evidence. N/A reason mandatory. Exclude N/A from numerator and denominator | Link to versioned rubric rather than infer weights from output. `overall = Σ(wᵢ × sᵢ) / Σ(wᵢ)` over positive-weight applicable criteria. When denominator is zero or evidence insufficient, return null and needs_review |
| evidence and feedback | Verified excerpt spans with conditionally returned redacted content, reference IDs, strengths, missing concepts, corrections and applicable STAR | Access-controlled sanitized evidence, no hidden reasoning. Reference question/rubric/config version and model identifier |
| attempt and usage | Internal-only provider/model, usage available/estimated/unknown, elapsed, request/session and retry links | Core owns usage and cost records. Access separate cost read and quota manage permissions. Unknown amounts tracked for reconciliation |
| configuration provenance | Version identifiers for question, reference, rubric and evaluation config/model | Link to released content and immutable snapshot; preserve history for re-evaluation |

### 3.1 Proposed compatibility and versioning bridge

| Boundary | Existing shape | Candidate behavior subject to OD-05/06 |
|---|---|---|
| Public status and result | PUB `EvaluationStatus` uses `pending/running/completed/failed/needs_review`. `Feedback.score` and dimension values are numeric when feedback is present | Keep the existing public shape through a versioned adapter. Map internal `queued → pending` and `evaluating → running`. For failed or review outcomes return the legacy status and nullable feedback as allowed by the old envelope. An explicitly versioned result can expose nullable aggregate, reason, applicability and criterion scores. |
| Internal evaluation | API `EvaluationResult` uses numeric completed outcomes or `needs_review` with `reasonCode`. Worker owns job failure and retry decisions | Negotiate a versioned internal payload before switching the worker. Keep mixed-language answer content separate from the interface locale. Validate the request, frozen references and response as a status-discriminated union. Treat transport/validation failures as worker-controlled retries or terminal failure. |
| Existing storage | `database/001_core.sql` lines 83–100 use legacy job states, nullable `numeric(5,2)` score, completed/review feedback, and one feedback per job and answer | Keep job attempts and failed outcomes expressible independently of numeric feedback. Propose append-only result revisions keyed by stable evaluation and revision IDs, with one atomically selected current outcome. A review or appeal creates a new outcome with a prior-revision link. The approved storage mapping must support historical reads and DSR handling. |
| Historical scores and rounding | The historical SRS contains 0–10 wording. Existing numeric API bounds are 0–100. A low value alone cannot identify origin scale | Preserve the stored value, source scale if verifiable, and rubric/contract provenance. Derive a 0–100 view for confirmed 0–10 results only via ×10, with conversion provenance. Unknown-scale records require a labelled legacy view or an unavailable normalized value. Validate finite in-range values and status/null invariants before serialization. Calculate with unrounded criterion values and round once at the published aggregate boundary. Proposed storage/display precision is two decimal places, with tie rule and validation fixtures pending team approval. |

Proposed rollout sequence is inventory and classify existing variants, approve adapter and wire/storage version contracts, add version-aware reads, verify new writes alongside legacy reads, and switch consumers by version after compatibility acceptance. Any derived backfill would be idempotent and preserve source records, with counts by provenance, unknowns and a reversible cutover. A legacy-reader rollback would keep old reads available and retain new outcome history. No schema or interface migration is authorized by this document.

For the evaluation worker, distinguish a replay of the same operation from a new billable provider attempt. Deduplicate outcomes by evaluation/version and ledger entries by attempt identity. Propose reserving quota before a billable call, settling known usage once, tracking uncertain usage explicitly, and handling late responses without reopening a superseded terminal result or double-counting spend. FR38 implements the NFR06 cost policy through these controls. Their links in the workbook express coverage. The product workflow depends on the approved policy and recording interface before it can enable hosted calls.

## 4. Privacy, RBAC and release overlays — D09/D10/D13/D19/D20/D23/D24/D25

```mermaid
flowchart TD
  AN[Authorized practice answer] --> CR[Core with ownership checks]
  CR --> MN[Purpose and payload minimization]
  MN --> PR[Authorized Hosted LLM request]
  CR --> DL[Rights request and controlled deletion]
  CR --> LG[Restricted redacted audit and metrics]
  RE[Separately authorized research contribution] --> DE[De-identification and segregated access]
  DE --> RV[Assigned independent reviewers]
  AH[Optional reviewed offline content manifest] -.-> KG[Basic versioned content administration]
  KG --> CR
```

R1 permission checks cover ownership, consent if applicable, role and action. Public clients cannot assert privileged role claims. No guest evaluations are routed until Optional is explicitly enabled. Basic content approval/rollback is auditable. Future commercial, voice, Native Mobile and Researcher Portal views are preserved by reference (D05/D11/D12/D13/D24/D25). DataHub supports offline artifacts through a permitted manifest only if approved, without a R1 dependency or answer access. D16/D18 operational/spatial diagrams remain available from source A. Source diagram rendering and functionality are distinct from acceptance evidence.

| Team sign-off | Advisor sign-off | Date |
|---|---|---|
|  |  |  |
