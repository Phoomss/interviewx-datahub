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

Legacy readable outcomes require a version-aware compatibility decision before adoption. Validate both legacy and candidate payload shape; never infer origin scale from a small numeric value. Physical constraints, compatibility mapping, precision and rounding are pending.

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
