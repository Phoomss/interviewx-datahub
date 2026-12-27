# InterviewX — Architecture Diagrams and Interface Contracts v1.4 FINAL (Ready for Sign-off)

**Status: v1.4 FINAL (Ready for Sign-off) — Pending formal team and advisor signatures.** Synchronized with the Thai v1.4 FINAL baseline (General Software Engineer Internship — Fundamental Level, Responsive Web Only in R1, Typhoon 2 Self-hosted on Colab GPU via ngrok with Cloud migration path, InterviewX DataHub as Offline Model Evaluation Workbench, FR07 basic deduplication in R1, FR38 split between R1 Colab Quota and R2 Cloud Budget, and Optional Stretch Bonus limited to FR13 basic + FR15-M Native Mobile superseding D-M01 via OD-02). Schema migration and tie-rule details remain subject to OD-05/06. [Gate A inventory](InterviewX_v1.4_Document_Inventory.md) maps to historical source diagrams, ERDs, and API contracts.

## 1. System context and containers — D01/D02/D03/D06

```mermaid
flowchart LR
  G[Guest] -->|Public pages and sign-in| W[Responsive Web / Next.js]
  U["Registered User (Software Engineer Intern)"] -->|Text practice and own history| W
  AD[Permissioned System Admin] -->|Content and quota governance| W
  W -->|REST and server authorization| C[NestJS Core]
  subgraph Core["Core ownership boundary"]
    C --> PG[(Core PostgreSQL)]
    PG -->|Transactional Outbox| J[Redis / BullMQ]
    J --> B[NestJS Evaluation Worker]
    B -->|"Domain state, FR38 R1 Quota & Ledger"| PG
  end
  B -->|Internal HTTP, minimized authorized evaluation| A[Stateless FastAPI / Pydantic]
  A -->|"HTTPS via ngrok tunnel (R1) / Cloud Adapter (R2)"| L["Typhoon 2 Inference (R1: Colab GPU -> R2: Cloud GPU)"]
  DH["InterviewX DataHub (Offline Model Eval & Dataset Workbench)"] -.->|"Offline Benchmark & Selected Model/Assets (No Runtime DB)"| A
```

Finance Admin and Researcher Portal remain Future Work. Thai/English/mixed R1 answers and Thai-default feedback are distinct from R2 full bilingual UI controls. Mobile browser is supported via R1 Responsive Web Only, while Native Mobile (`FR15-M`) is deferred out of R1/R2 core commitments to Post-R1 Stretch Bonus/Future Work (superseding D-M01 via OD-02). R1 AI evaluation runs **Typhoon 2** (8B vs. lighter variant experiments) self-hosted on Google Colab GPU via ngrok tunnel with an adapter abstraction for future Cloud GPU production migration. Hosted service and database/network ownership remain in the existing deployment stack (D14/D17); D15 Kubernetes showcase remains historical sandbox material.

## 2. Evaluation and data ownership — D04/D07/D08/D21/D26/D27

```mermaid
sequenceDiagram
  participant W as Responsive Web
  participant C as NestJS Core
  participant P as Core PostgreSQL
  participant Q as Redis/BullMQ
  participant B as NestJS Worker
  participant A as Stateless FastAPI
  participant L as "Typhoon 2 (Colab GPU via ngrok / Cloud)"
  W->>C: Submit answer with Idempotency Key (FR05)
  C->>P: Record answer, job and outbox atomically (FR33)
  C-->>W: Return accepted job ID and queued status
  P-->>Q: Publish outbox event via Core relay
  Q->>B: Deliver retry-safe evaluation job
  B->>P: Check Daily/Session Quota (FR38 R1) and read question/rubric/references (FR04, FR07)
  B->>A: Send authorized minimized input and versions
  A->>L: Call Typhoon 2 Inference within quota and timeout
  L-->>A: Return raw output, token counts and latency
  A-->>B: Validate Pydantic schema and evidence spans (FR08, FR11)
  B->>P: Persist attempt, versioned outcome (completed/needs_review/failed) and Token/Latency Ledger
  W->>C: Fetch own evaluation
  C-->>W: Return status, score (0-100 or null) and permitted evidence
```

```mermaid
stateDiagram-v2
  [*] --> queued
  queued --> evaluating
  evaluating --> completed : Valid result and positive applicable weight (score 0-100)
  evaluating --> needs_review : Insufficient evidence or unusable rubric config (null score)
  evaluating --> queued : Transient failure/tunnel drop and retry budget available
  evaluating --> failed : Retry budget exhausted or terminal schema failure (null score)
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
  CR --> MN[Payload minimization and prompt injection guard]
  MN --> PR["Self-hosted Typhoon 2 (Colab+ngrok TLS+Token -> Future Cloud)"]
  CR --> DL["Rights request and controlled deletion (FR35 DSR)"]
  CR --> LG[Restricted redacted Audit Log & Token/Latency Ledger]
  RE[Separately authorized research contribution] --> DE[De-identification and segregated access]
  DE --> RV[Assigned blinded independent reviewers]
  DH["InterviewX DataHub (Offline Model Eval Lab)"] -.->|"8B vs lighter selection & offline eval assets (No Core DB access)"| KG[Basic versioned content administration]
  KG --> CR
```

R1 permission checks cover ownership, consent if applicable, role and action. Public clients cannot assert privileged role claims, and R1 exposes no guest evaluation route (`UC01` opens in R2 after Cloud migration). Basic content approval/rollback is auditable. The 12-month plan delivers **R1 (17 FRs) → R2 (10 FRs + Cloud/STT/Admin UI) → R3 (15 FRs Payment Sandbox + Researcher Portal)** sequentially via staged **`Gate R1 → Gate R2 → Gate R3`**, while **`FR15-M` (Native Mobile Stretch Bonus per OD-02 superseding D-M01)** remains outside the 1-year core commitment (D05/D11/D12/D13/D24/D25). Running **Typhoon 2** self-hosted on Colab GPU via ngrok keeps raw answers off external LLM APIs in R1 (requiring ngrok auth token, TLS, and lifecycle governance under AOD-07). **InterviewX DataHub** serves strictly as an offline internal model evaluation and dataset workbench with zero runtime dependency or user database access. D16/D18 operational/spatial diagrams remain available from source A.

## 5. Release and scope delivery flow (12-Month Staged Plan)

```mermaid
flowchart LR
  P0["P0 (Nov26-Jan27): Research + 50 QBank + Typhoon 2 Selection in DataHub"] --> R1["R1 Core (Jan-May27 · 17 FRs): Responsive Web + Colab+ngrok + Quota"]
  R1 -->|"Gate R1"| R2["R2 (May-Jul27 · 10 FRs): Cloud GPU + FR38 Budget + Voice/STT + Skill Radar + Admin/UC01"]
  R2 -->|"Gate R2"| R3["R3 (Jul-Sep27 · 15 FRs): Commercial Sandbox FR19-31 + Researcher Portal FR18.1"]
  R3 -.->|"Stretch Bonus (OD-02 · If Time Permits)"| OPT["FR15-M: Native Mobile Stretch Bonus"]
```

## 6. Resource, quota and cost control flow (FR38)

```mermaid
flowchart TD
  A[Estimate tokens and check quota] --> B{Daily/Session quota and worker available?}
  B -->|No| C[Reject or defer request]
  B -->|Yes| D["Reserve quota (R1 Colab) or monetary budget (R2 Cloud)"]
  D --> E["Call Typhoon 2 Inference (R1: Colab+ngrok / R2: Cloud)"]
  E --> F[Record token usage, latency and attempt status]
  F --> G[Reconcile R1 Quota Ledger or R2 Billing Ledger]
  G --> H{Schema and evidence valid?}
  H -->|Yes| I[Return validated result]
  H -->|No| J[Failure or limited retry]
  J -->|Retry permitted| A
```

| Team sign-off | Advisor sign-off | Date |
|---|---|---|
|  |  |  |
