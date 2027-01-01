# InterviewX System Models — derived review diagrams
These simplified Mermaid diagrams summarize S02 §§3/5/6 and S04 §§1–4/7; not new technical contracts or validated UML/SQL. See source diagrams for full details. Secure boundaries and phase gates remain authoritative.

## System context and containers
```mermaid
flowchart LR
 G[Guest] --> W[Responsive Web]
 M[Registered User] --> W
 A[System Admin assigned] --> W
 F[Finance Admin R3] --> W
 R[Researcher R3] --> W
 W --> C[NestJS Core API<br/>auth role owner release consent]
 C --> D[(PostgreSQL<br/>authoritative state + outbox)]
 D --> Q[Redis / BullMQ Worker]
 Q --> AI[FastAPI Evaluation Adapter]
 AI --> T[Typhoon 2 R1 Colab + ngrok<br/>R2 Cloud GPU]
 Q --> C
 C -. R2 conditional .-> V[STT + private audio storage]
 C -. R3 sandbox .-> P[Payment Gateway Test Mode]
 C -. R3 authorized .-> X[Deidentified export]
 H[DataHub offline workbench<br/>calibration + holdout] -. approved artifacts only .-> AI
```

## R1 interaction sequence
```mermaid
sequenceDiagram
 participant U as Member / Web
 participant C as Core
 participant D as PostgreSQL / outbox
 participant W as Worker
 participant A as AI adapter
 U->>C: Authenticate and configure
 C->>D: Select published pool, basic dedup
 C-->>U: Questions / insufficient pool
 U->>C: Save draft, submit with stable identity
 C->>D: Persist answer + event / check quota
 C-->>U: Accepted status
 D-->>W: Outbox event
 W->>A: Versioned evaluation input
 A-->>W: Validated result or failure
 W->>D: Persist attempt/result, reconcile ledger
 U->>C: Read authoritative status
 C-->>U: Result + evidence / null and reason
```

## Conceptual ER model (entity groups, not physical SQL)
```mermaid
erDiagram
 ACCOUNT ||--o{ INTERVIEW_SESSION : owns
 ACCOUNT ||--o{ CONSENT : grants
 ACCOUNT ||--o{ DATA_SUBJECT_REQUEST : submits
 QUESTION ||--o{ QUESTION_VERSION : versions
 RUBRIC_VERSION ||--o{ QUESTION_VERSION : governs
 INTERVIEW_SESSION ||--o{ ANSWER : contains
 QUESTION_VERSION ||--o{ ANSWER : references
 ANSWER ||--o{ EVAL_JOB : logical_evaluation
 EVAL_JOB ||--o{ ATTEMPT : retries
 EVAL_JOB ||--o{ RESULT_VERSION : produces
 RESULT_VERSION ||--o{ EVIDENCE : supports
 RESULT_VERSION ||--o{ APPEAL : reviews
 EVAL_JOB ||--o{ QUOTA_LEDGER_EVENT : reconciles
 ACCOUNT ||--o{ AUDIT_EVENT : actor
```

## Release and decision flow
```mermaid
flowchart TD
 P0[P0 research readiness] --> R1[R1 text core]
 R1 --> G1{R1 gate}
 G1 -->|go| R2[R2 planned cloud and UX]
 G1 -->|hold| R1
 R2 --> G2{R2 planned gate}
 G2 -->|go| R3[R3 sandbox and research portal]
 R2 -. parallel if resources .-> VG{VG01-VG08 development authorization}
 VG -->|no-go| OFF[Voice inactive; text unaffected]
 VG -->|go or partial| DEV[Approved voice scope only]
 DEV --> RA{Separate release acceptance}
 RA -->|go for approved parts| VOICE[Enable approved feature flags]
 RA -->|hold| OFF
 R3 --> G3{R3 gate + research complete}
 G3 -->|spare time only| N[FR15-M Native stretch]
```
