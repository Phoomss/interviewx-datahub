# รวมแผนภาพสถาปัตยกรรมและแบบจำลองระบบ InterviewX (ALL DIAGRAMS v1.2 — Scope Re-baselined)

> **สถานะเอกสาร:** **Proposed Re-baseline v1.2 (for SRS v1.3) — PENDING APPROVAL**  
> **เอกสารต้นฉบับที่คงสภาพเดิม 100%:** [ALL_DIAGRAMS_v1.1_FINAL_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/04_System_Architecture/v1.1_diagrams/ALL_DIAGRAMS_v1.1_FINAL_TH.md)  
> **หลักการ:** คงแผนภาพเดิมใน v1.1 ไว้ครบถ้วน; ระบุสถานะ `KEEP` หรือ `MODIFIED` ครบทั้ง **27 แผนภาพ (`D01`–`D27`)** พร้อมเหตุผลและแผนภาพ Mermaid ฉบับปรับปรุง

---

## สรุปสถานะการเปลี่ยนแปลงแผนภาพทั้งหมด (D01–D27)

| รหัส | ชื่อแผนภาพ | สถานะใน v1.2 | เหตุผล / ส่วนที่ปรับปรุง |
|:---:|---|:---:|---|
| **D01** | System Context | `MODIFIED` | ปรับกลุ่มผู้ใช้เป็น Software/IT Internship, Fresh Grad, Entry-level; ระบุ Native Mobile เป็น `[Bonus / Optional Extension]` |
| **D02** | C4 Containers Architecture | `MODIFIED` | แยก Native Mobile App เป็น `[Bonus]`; เพิ่ม AI Token/Cost Tracking ใน NestJS/FastAPI; คง R1 Core vs R2/R3 Deferred |
| **D03** | Bounded Contexts | `MODIFIED` | เพิ่ม Software/IT Role & Rubric Context; ย้าย Billing/Research เป็น `[R3 Deferred]` และ Mobile Sync เป็น `[Bonus]` |
| **D04** | Core ERD | `MODIFIED` | แสดง Optional Proposed Fields (`job_role`, `experience_level`, `token_usage`) เป็น `[PENDING DECISION OD-06]` |
| **D05** | R3 Commercial & Research ERD | `KEEP` | คงโครงสร้าง R3 Billing & Research DB Isolation เดิม 100% |
| **D06** | API Trust Boundaries | `MODIFIED` | ระบุ Mobile Client Trust Boundary เป็น `[Bonus Optional Extension]` |
| **D07** | Text-based Interview Sequence | `MODIFIED` | เพิ่มขั้นตอน `FR37` (IT Role/Level Setup), `FR06` (Pressure Timer), และ `FR38` (Token/Cost Logging) |
| **D08** | AI Evaluation States | `KEEP` | คง State Machine (`pending`, `running`, `completed`, `failed`, `needs_review`) เดิม |
| **D09** | Identity & Authorization Flow | `MODIFIED` | ระบุ Mobile Keychain/Keystore Auth Flow เป็น `[Bonus]` |
| **D10** | Privacy Lifecycle & Consent | `KEEP` | คง PDPA Consent & DSR Lifecycle เดิม (Voice Retention มีผลใน R2) |
| **D11** | Voice Interview Sequence (R2) | `MODIFIED` | คงไว้ใน R2 และระบุ Mobile Voice Bridge เป็น `[Bonus]` |
| **D12** | Payment & Entitlement Sequence (R3) | `KEEP` | คงลำดับการทำงาน R3 Billing & Webhook เดิม |
| **D13** | Research Data Release Pipeline (R3) | `KEEP` | คงลำดับ Anonymization & Cell Size >= 10 ใน R3 เดิม (แก้ C-01 ตรงกัน) |
| **D14** | Managed Production Architecture | `MODIFIED` | R1 ใช้ Web + Core Services; Voice/Speech เป็น `[R2 Deferred]`; Mobile Push/Edge เป็น `[Bonus]` |
| **D15** | Kubernetes Showcase Sandbox | `KEEP` | คงแนวทาง Container Orchestration เดิม (R3/Future Scale) |
| **D16** | CI/CD Pipeline | `MODIFIED` | R1 Pipeline รันเฉพาะ Next.js Web, NestJS, FastAPI; Mobile EAS Build แยกเป็น `[Bonus]` |
| **D17** | Observability & Disaster Recovery | `KEEP` | คง Correlation ID, Metrics, RPO/RTO เดิม |
| **D18** | Repository Boundaries & Monorepo | `MODIFIED` | ระบุ `apps/mobile` เป็น `[Bonus / Optional]` ไม่บล็อก R1 CI/CD |
| **D19** | Release Roadmap & Milestones | `MODIFIED` | ปรับ Milestone เป็น **R1 (Focused IT MVP)** → **R2 (AI Enhancement)** → **R3 (Commercial & Research)** → **Bonus (Native Mobile)** |
| **D20** | System Use Case Diagram | `MODIFIED` | ปรับ Use Case ให้สะท้อน Software/IT Roles, Pressure Mode (R1), AI Token Tracking (R1), และ Mobile (Bonus) |
| **D21** | Practice & AI Evaluation Use Cases | `MODIFIED` | เพิ่ม `FR37` Setup, `FR06` Timer, STAR Analysis, `FR38` Cost Tracking ใน R1 |
| **D22** | Account & PDPA Use Cases | `KEEP` | คง Use Case สิทธิ์ PDPA และ Account เดิม |
| **D23** | Admin, Billing & Research Use Cases | `KEEP` | คง Use Case Admin/Billing/Research เดิม (ย้ำ Expert Validation ใน R1) |
| **D24** | Web & Mobile Alignment | `MODIFIED` | เปลี่ยนสถานะ Native Mobile Alignment จาก R1/R2 Mandatory เป็น **Bonus / Optional Extension** |
| **D25** | Web vs Mobile Interaction Sequence | `MODIFIED` | ระบุ Cross-Platform Mobile Sync Sequence เป็น **Bonus / Optional Extension** |
| **D26** | AI Data Pipeline Flow | `MODIFIED` | ปรับ Dataset Domain เป็น **Software/IT (Frontend, Backend, QA)** + **Token/Cost Telemetry** |
| **D27** | AI Fallback & Circuit Breaker | `KEEP` | คงกลไก Circuit Breaker, Retry และ Human Review Fallback เดิม |

---

## แผนภาพสำคัญฉบับปรับปรุง (Updated Mermaid Diagrams — Selected Key Diagrams)

### D01 — บริบทระบบโดยรวม (System Context) `[MODIFIED]`
```mermaid
flowchart LR
    Candidate["Candidate (Software & IT)<br/>Internship / Fresh Grad / Entry-level"]
    Admin["System Admin & IT Expert<br/>(Web Console Only)"]
    Researcher["Researcher [R3 Deferred]<br/>(Web Portal Only)"]
    Finance["Finance Admin [R3 Deferred]<br/>(Web Console Only)"]

    subgraph Platform["InterviewX Platform (v1.3 Scope Re-based)"]
        Web["Responsive Web App (R1 Must)<br/>Desktop / Tablet / Mobile Browser"]
        Mobile["Native Mobile App [Bonus / Optional]<br/>React Native / Expo (iOS & Android)"]
        Core["NestJS Core API + Worker + Postgres"]
        AI["FastAPI AI Evaluation Service<br/>(IT Rubric + STAR + Token Tracking)"]
    end

    LLM["External LLM Provider"]
    STT["STT Service [R2 Deferred]"]
    PGW["Payment Gateway [R3 Deferred]"]

    Candidate --> Web
    Candidate -.->|"Bonus Optional"| Mobile
    Admin --> Web
    Researcher -.->|"R3"| Web
    Finance -.->|"R3"| Web
    Web --> Core
    Mobile -.->|"Shared REST API (Bonus)"| Core
    Core --> AI
    AI --> LLM
    AI -.->|"R2"| STT
    Core -.->|"R3"| PGW
```

### D02 — สถาปัตยกรรมคอนเทนเนอร์ระดับ C4 (C4 Containers) `[MODIFIED]`
```mermaid
flowchart TB
    subgraph Clients
        Web["Next.js Responsive Web [R1 Must]"]
        Mob["React Native / Expo [Bonus Optional]"]
    end

    subgraph Core_R1["R1 Core Backend & AI"]
        API["NestJS Modular Monolith API<br/>(Auth, IT Setup, Session, Outbox, Cost Ledger)"]
        Redis["Redis + BullMQ"]
        Worker["NestJS Evaluation Worker"]
        FastAPI["FastAPI AI Service<br/>(IT Rubric, STAR, Guardrails, Token Counter)"]
        PG["PostgreSQL Core (Single Owner: NestJS)"]
    end

    subgraph Deferred_R2_R3["Deferred Services (R2 / R3)"]
        MinIO["MinIO / S3 Audio [R2]"]
        Billing["Billing Service + DB [R3]"]
        Research["Research Service + DB [R3]"]
    end

    Web --> API
    Mob -.->|"Bonus"| API
    API --> PG
    API --> Redis
    Redis --> Worker
    Worker --> FastAPI
    Worker -.->|"R2 Voice"| MinIO
    API -.->|"R3"| Billing
    API -.->|"R3"| Research
```

### D07 — ลำดับขั้นตอนการสัมภาษณ์แบบข้อความ (Text Interview Sequence) `[MODIFIED]`
```mermaid
sequenceDiagram
    actor U as Candidate (Web Browser)
    participant W as Next.js Web (R1)
    participant A as NestJS API (R1)
    participant DB as Postgres Core
    participant Q as Redis/BullMQ
    participant WK as Eval Worker
    participant AI as FastAPI AI Service

    U->>W: เลือก IT Role + Experience Level + Pressure Timer (FR37, FR06)
    W->>A: POST /v1/interviews
    A->>DB: สร้าง Session + ดึง IT Question Bank (FR04)
    A-->>W: Question + Timer Config
    U->>W: ส่งคำตอบข้อความ (FR05 + Idempotency-Key)
    W->>A: POST /v1/interviews/{id}/answers
    A->>DB: Transaction: Answer + Job + Idempotency + Outbox Event
    A-->>W: HTTP 202 Accepted (jobId)
    WK->>Q: Consume Evaluation Job
    WK->>AI: POST /internal/v1/evaluate (Rubric + STAR + IT Context)
    AI-->>WK: Score + Dimension Scores + STAR + Evidence + Token Usage (FR38)
    WK->>DB: บันทึก Feedback + Token/Cost Telemetry
    W->>A: Poll / SSE GET /v1/evaluations/{jobId}
    A-->>W: Explainable Feedback + STAR Analysis (FR08, FR11)
```

### D19 — แผนงานและขั้นตอนการส่งมอบระบบ (Release Roadmap v1.3) `[MODIFIED]`
```mermaid
flowchart LR
    R1["R1: Focused Core MVP<br/>- Software/IT (FE, BE, QA)<br/>- Internship / Fresh Grad / Entry<br/>- Text + Pressure Timer + STAR<br/>- Basic TH/EN + Basic Progress<br/>- Expert Validation + Token Tracking<br/>- Responsive Web Only"]
    R2["R2: AI Enhancement<br/>- Voice + STT + WPM/Pause/Filler<br/>- Advanced EN + Adaptive Difficulty<br/>- Advanced Progress Dashboard<br/>- Dataset Expansion (FS, Support, Data)"]
    R3["R3: Commercial & Research<br/>- Subscription + Payment + Receipt<br/>- Researcher Portal + Data Export<br/>- Commercial Analytics<br/>- Future Domain Expansion"]
    Bonus["Bonus: Native Mobile App<br/>- React Native / Expo (iOS/Android)<br/>- Shared API/Auth/Data<br/>- Push / Biometric / Deep Link<br/>(Not a Main Roadmap Blocker)"]

    R1 --> R2 --> R3
    R1 -.->|"Optional Extension"| Bonus
```

### D24 — การจัดแนวทางสถาปัตยกรรมระหว่าง Web และ Mobile `[MODIFIED]`
```mermaid
flowchart TB
    API["Shared NestJS REST API & Unified JWT (R1 Core)"]
    Web["Responsive Web (Next.js)<br/>Desktop / Tablet / Mobile Browser<br/>[R1 MUST HAVE]"]
    Mob["Native Mobile (React Native / Expo)<br/>iOS / Android + Biometric + Push + Deep Link<br/>[BONUS / OPTIONAL EXTENSION]"]

    Web --> API
    Mob -.->|"Deferred to Bonus (FR15-M)"| API
```

### D26 — ผังการไหลของข้อมูลสำหรับระบบ AI (AI Data Pipeline Flow) `[MODIFIED]`
```mermaid
flowchart LR
    QBank["IT Question Bank<br/>(Frontend, Backend, QA × 3 Levels)"] --> Expert["Expert Validation (FR34)"]
    Expert --> Eval["FastAPI Evaluation Engine<br/>(IT Rubric + STAR + Guardrails)"]
    Eval --> Out["Explainable Feedback + Evidence Citations"]
    Eval --> Cost["Token Usage & Cost Telemetry (FR38 / NFR06)"]
```

---

> **หมายเหตุการตรวจสอบ:** แผนภาพที่ระบุสถานะ `KEEP` (`D05, D08, D10, D12, D13, D15, D17, D22, D23, D27`) คงโครงสร้างและ Mermaid ต้นฉบับจาก [ALL_DIAGRAMS_v1.1_FINAL_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/04_System_Architecture/v1.1_diagrams/ALL_DIAGRAMS_v1.1_FINAL_TH.md) โดยไม่มีการลบ Component เดิม ส่วนแผนภาพที่ระบุ `MODIFIED` ได้บันทึกการเปลี่ยนแปลงและเหตุผลไว้ครบถ้วน
