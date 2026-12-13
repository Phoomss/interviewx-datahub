# รวมแผนภาพสถาปัตยกรรมระบบ InterviewX (ALL DIAGRAMS v1.2 — Scope Re-based DRAFT)

> **สถานะ:** **DRAFT / PROPOSED — PENDING FINAL BASELINE APPROVAL** (Software Developer Internship-first)
> **เอกสารต้นฉบับที่คงสภาพเดิม 100%:** [ALL_DIAGRAMS_v1.1_FINAL_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/04_System_Architecture/v1.1_diagrams/ALL_DIAGRAMS_v1.1_FINAL_TH.md)

---

## ตารางสรุปสถานะแผนภาพทั้ง 27 แผนภาพ (D01–D27)

| รหัส | ชื่อแผนภาพ | สถานะ | เหตุผล / ส่วนที่เปลี่ยนแปลง |
|:---:|---|:---:|---|
| **D01** | บริบทระบบโดยรวม (System Context) | `MODIFIED` | จำกัด Primary MVP Target (R1) เหลือ Software Developer Internship Candidates, เพิ่ม R1.x Career Expansion, และปรับ Native Mobile เป็น Bonus / Optional Extension |
| **D02** | สถาปัตยกรรมคอนเทนเนอร์ระดับ C4 (C4 Containers Architecture) | `MODIFIED` | แยก Native Mobile เป็น Bonus, เพิ่ม AI Cost & Token Tracking (FR38) และ Knowledge Management (FR34) ใน Core R1, คง PostgreSQL Single Ownership และ Stateles FastAPI |
| **D03** | ขอบเขตบริบทของระบบ (Bounded Contexts) | `MODIFIED` | เพิ่ม Knowledge Metadata และ AI Cost Tracking ใน R1 Core Contexts; ระบุ Native Mobile เป็น Bonus และ R3 Services เป็น Deferred |
| **D04** | แผนภาพความสัมพันธ์ของข้อมูลหลัก (Core Entity Relationship Diagram: ERD) | `MODIFIED` | คง Schema หลักของ 001_core.sql ทั้งหมด และระบุจุดเสนอพิจารณาใน OD-06 (Reference Knowledge, Expected Concepts, Expert Review Status, Token/Cost Usage) เป็น [PENDING APPROVAL] |
| **D05** | แผนภาพข้อมูลสำหรับระบบเชิงพาณิชย์และงานวิจัย (R3 Commercial & Research ERD) | `KEEP` | คงโครงสร้างและ Mermaid ต้นฉบับ v1.1 ไว้ครบถ้วน |
| **D06** | ขอบเขตความไว้วางใจระดับ API (API Trust Boundaries) | `MODIFIED` | ระบุ Native Mobile Client เป็น Bonus Optional Extension และย้ำการป้องกัน Token/Quota Abuse ที่ Ingress Gateway |
| **D07** | ลำดับขั้นตอนการสัมภาษณ์แบบข้อความ (Text-based Interview Sequence) | `MODIFIED` | เพิ่มขั้นตอนการส่งมอบ Reference Knowledge + 5-Dim Rubric (ไม่มี Confidence), Evidence-based Feedback + STAR Guidance, และบันทึก AI Token/Cost Usage (FR38) ใน R1 |
| **D08** | วงจรสถานะการประเมินผลของ AI (AI Evaluation States & Transitions) | `KEEP` | คงโครงสร้างและ Mermaid ต้นฉบับ v1.1 ไว้ครบถ้วน |
| **D09** | การตรวจสอบตัวตนและการอนุญาตสิทธิ์ (Identity & Authorization Flow) | `MODIFIED` | ระบุ Native Mobile Keychain/Keystore เป็น Bonus และคง 5 Canonical Security Roles + Atomic Quota/Cost Check |
| **D10** | วงจรชีวิตข้อมูลและความเป็นส่วนตัว (Privacy Lifecycle & Consent Management) | `KEEP` | คงโครงสร้างและ Mermaid ต้นฉบับ v1.1 ไว้ครบถ้วน |
| **D11** | ลำดับขั้นตอนการสัมภาษณ์ด้วยเสียงในรอบ R2 (Voice Interview Sequence R2) | `KEEP` | คงโครงสร้างและ Mermaid ต้นฉบับ v1.1 ไว้ครบถ้วน |
| **D12** | ลำดับขั้นตอนการชำระเงินและการควบคุมสิทธิ์ในรอบ R3 (Payment & Entitlement Sequence R3) | `KEEP` | คงโครงสร้างและ Mermaid ต้นฉบับ v1.1 ไว้ครบถ้วน |
| **D13** | กระบวนการส่งมอบข้อมูลเพื่องานวิจัยในรอบ R3 (Research Data Release Pipeline R3) | `KEEP` | คงโครงสร้างและ Mermaid ต้นฉบับ v1.1 ไว้ครบถ้วน |
| **D14** | สถาปัตยกรรมระบบสำหรับสภาพแวดล้อมจริง (Managed Production Architecture) | `MODIFIED` | R1 Production ใช้ Next.js Web + NestJS + FastAPI + Postgres + Redis (ไม่มี Native Mobile/MinIO/K8s ใน R1 Critical Path) |
| **D15** | สภาพแวดล้อมจำลองบน Kubernetes (Kubernetes Showcase Sandbox) | `KEEP` | คงโครงสร้างและ Mermaid ต้นฉบับ v1.1 ไว้ครบถ้วน |
| **D16** | ไปป์ไลน์การรวมโค้ดและส่งมอบระบบอย่างต่อเนื่อง (CI/CD Pipeline) | `MODIFIED` | R1 CI/CD Pipeline ทดสอบและ Deploy เฉพาะ Web, NestJS API, Worker และ FastAPI AI Service (Mobile EAS Build เป็น Bonus) |
| **D17** | การสังเกตการณ์ระบบและการกู้คืนจากภัยพิบัติ (Observability & Disaster Recovery) | `KEEP` | คงโครงสร้างและ Mermaid ต้นฉบับ v1.1 ไว้ครบถ้วน |
| **D18** | ขอบเขตโครงสร้างโปรเจกต์และโมโนรีโป (Repository Boundaries & Monorepo Structure) | `MODIFIED` | ระบุ apps/mobile เป็น [Bonus Optional] และ apps/billing-service, apps/research-service เป็น [R3 Deferred] |
| **D19** | แผนงานและขั้นตอนการส่งมอบระบบ (Release Roadmap & Delivery Milestones) | `MODIFIED` | ปรับ Milestone Roadmap จาก R1/R2/R3 เดิม เป็น P0 -> R1 -> R1.x -> R2 -> R3 -> Bonus ตาม Part 3 |
| **D20** | แผนภาพกรณีการใช้งานระบบโดยรวม (System Use Case Diagram) | `MODIFIED` | ปรับ Use Cases ให้ตรงตาม R1 Software Developer Internship-first, แก้ไขเลข FR ให้ตรงกับ SRS/Excel v1.3, และเพิ่ม UC11 AI Cost & Knowledge Management |
| **D21** | แผนภาพระบบย่อย: การฝึกสัมภาษณ์และการประเมินผล AI (Practice & AI Evaluation Engine) | `MODIFIED` | ปรับ Use Case ระบบย่อยการฝึกสัมภาษณ์ให้ตรงกับ R1 Text MVP (FR37, FR04, FR05, FR08, FR11, FR38) และแยก Secondary Features (FR03, FR06) กับ R2 Voice (FR05-V, FR10) ชัดเจน |
| **D22** | แผนภาพระบบย่อย: ยืนยันตัวตนและคุ้มครองข้อมูลส่วนบุคคล (Identity & PDPA Governance) | `KEEP` | คงโครงสร้างและ Mermaid ต้นฉบับ v1.1 ไว้ครบถ้วน |
| **D23** | แผนภาพระบบย่อย: การบริหารระบบ การเงิน และชุดข้อมูลวิจัย (Administration, Billing & Research) | `MODIFIED` | เพิ่ม Expert Review Status, Reference Knowledge Management (FR34) และ Basic Admin Cost Monitoring (FR38) ใน Backoffice Portal R1 |
| **D24** | การจัดแนวทางสถาปัตยกรรมระหว่าง Web และ Mobile (Web & Mobile Architecture Alignment) | `MODIFIED` | เปลี่ยน Native Mobile Application จาก R1/R2 Mandatory เป็น Bonus / Optional Extension และคง Responsive Web (Desktop/Tablet/Mobile Browser) เป็น R1 Primary Client |
| **D25** | ลำดับการทำงานและการสลับรูปแบบระหว่าง Web และ Mobile (Web vs Mobile Interaction Sequence) | `MODIFIED` | ระบุ Mobile Client Interaction Sequence เป็น Bonus / Optional Extension; R1 ใช้ Web Cookie Flow + Idempotency + Cost Tracking |
| **D26** | ผังการไหลของข้อมูลสำหรับระบบ AI (AI Data Pipeline Flow) | `MODIFIED` | ปรับเป็น 5-Dim Rubric (Relevance, Structure, Logic, Completeness, Technical Correctness อิง Reference Knowledge), ตัด Confidence ออก (C-07), และเพิ่ม Token/Cost Telemetry (FR38) |
| **D27** | กลไกสำรองกรณีการประเมินของ AI ล้มเหลว (AI Fallback & Circuit Breaker) | `KEEP` | คงโครงสร้างและ Mermaid ต้นฉบับ v1.1 ไว้ครบถ้วน |

---

## D01 บริบทระบบโดยรวม (System Context) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** จำกัด Primary MVP Target (R1) เหลือ Software Developer Internship Candidates, เพิ่ม R1.x Career Expansion, และปรับ Native Mobile เป็น Bonus / Optional Extension

แผนภาพบริบทระบบแสดงความสัมพันธ์ระหว่างผู้ใช้งานระบบทุกกลุ่ม ส่วนติดต่อผู้ใช้ทั้ง Web และ Native Mobile ส่วนบริการระบบร่วมกันของ InterviewX และผู้ให้บริการภายนอก

```mermaid
flowchart LR
  subgraph EndUsers["กลุ่มผู้ใช้งานเป้าหมาย (End Users - IT & Software Talent)"]
    Guest(["Guest / ผู้เยี่ยมชม [OD-10]"])
    Intern(["Software Developer Intern Candidate<br/>[R1 Primary MVP Target]"])
    Future(["Entry-level Dev / IT Admission<br/>[R1.x Career Expansion]"])
  end

  subgraph InternalRoles["กลุ่มบทบาทภายใน (Internal Roles - Web Only)"]
    Admin(["System Admin / Expert Reviewer [R1]"])
    Researcher(["Researcher [R3 Deferred]"])
    Finance(["Finance Admin [R3 Deferred]"])
  end

  subgraph ClientFrontends["ส่วนติดต่อผู้ใช้ (Client Frontends)"]
    Web["InterviewX Responsive Web App [R1 Must]<br/>(Desktop / Tablet / Mobile Browser)"]
    Mobile["InterviewX Native Mobile App [Bonus / Optional]<br/>(React Native / Expo - iOS & Android)"]
  end

  Guest --> Web
  Intern --> Web
  Future -.->|"R1.x (After Validation)"| Web
  Intern -.->|"Bonus Optional"| Mobile

  Admin --> Web
  Researcher -.->|"R3"| Web
  Finance -.->|"R3"| Web

  Web --> Platform["ส่วนบริการหลังบ้านร่วมกันของ InterviewX<br/>(NestJS Modular Monolith + Stateless FastAPI AI)"]
  Mobile -.->|"Shared REST API (Bonus)"| Platform

  Platform --> Email["Transactional Email Provider"]
  Platform --> LLM["Hosted LLM Provider"]
  Platform -.->|"R2 Voice/STT"| STT["Speech-to-Text Service (R2)"]
  Platform -.->|"R3 Billing"| Gateway["Payment Gateway (R3)"]
  Platform --> Telemetry["Monitoring, Alerting & AI Cost Tracking (FR38)"]

  classDef optional stroke-dasharray:5 5
  class Future,Mobile,Researcher,Finance,STT,Gateway optional
```

---

## D02 สถาปัตยกรรมคอนเทนเนอร์ระดับ C4 (C4 Containers Architecture) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** แยก Native Mobile เป็น Bonus, เพิ่ม AI Cost & Token Tracking (FR38) และ Knowledge Management (FR34) ใน Core R1, คง PostgreSQL Single Ownership และ Stateles FastAPI

แสดงโครงสร้างคอนเทนเนอร์ระดับเทคโนโลยี การแบ่งเลเยอร์ระหว่างไคลเอนต์ที่ไม่น่าเชื่อถือ (Untrusted Clients), Edge Ingress, NestJS Core API, AI Service, ฐานข้อมูล PostgreSQL และพื้นที่จัดเก็บอ็อบเจกต์ (Object Storage)

```mermaid
flowchart TB
  subgraph Clients["ส่วนติดต่อผู้ใช้ (Untrusted Clients)"]
    Browser["Next.js Responsive Web App [R1 Must]<br/>(Desktop / Tablet / Mobile Browser)"]
    Mobile["Native Mobile App [Bonus / Optional]<br/>(React Native / Expo - User Only)"]
  end

  Edge["CDN / WAF / Reverse Proxy / TLS 1.3"]
  Browser --> Edge
  Mobile -.->|"Bonus"| Edge

  Edge --> API["NestJS Core API / BFF (Shared Backend)"]

  subgraph Core["NestJS Modular Monolith (R1 Core)"]
    ID["Identity + 5-Role RBAC + Quota/Cost Guard"]
    Content["Domain QBank + Reference Knowledge + 5-Dim Rubric (FR34)"]
    Interview["Software Intern Interview Session (FR37, FR05)"]
    Eval["Evaluation Read Model + Token/Cost Ledger (FR38)"]
    Privacy["PDPA Consent + DSR Management (FR17, FR35)"]
    PlatformModule["Transactional Outbox / Idempotency / Audit Log"]
  end

  API --> ID & Content & Interview & Eval & Privacy & PlatformModule
  ID & Content & Interview & Eval & Privacy & PlatformModule --> PG[("Core PostgreSQL (Single Owner: NestJS)<br/>6 Schemas: identity, content, interview, evaluation, privacy, platform")]

  PlatformModule --> Redis[("Redis / BullMQ")]
  Redis --> Worker["NestJS Evaluation Worker"]
  Worker --> AI["FastAPI AI Service (Stateless - No Direct DB Access)<br/>5-Dim Rubric + STAR Guidance + Token Counter"]
  AI --> Provider["Hosted LLM Provider"]
  Worker --> PG

  API -.->|"R2 Audio Upload"| Store[("MinIO / S3 Private Audio Storage [R2]")]
  API -.->|"R3 Billing"| Billing["Billing Service [R3]"]
  API -.->|"R3 Research (Web Only)"| Research["Research Service [R3]"]

  Billing --> BillingDB[("Billing PostgreSQL [R3]")]
  Research --> ResearchDB[("Research PostgreSQL [R3]")]
  Billing --> Gateway["Payment Gateway [R3]"]

  classDef future stroke-dasharray:5 5
  class Mobile,Store,Billing,BillingDB,Research,ResearchDB,Gateway future
```

---

## D03 ขอบเขตบริบทของระบบ (Bounded Contexts) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** เพิ่ม Knowledge Metadata และ AI Cost Tracking ใน R1 Core Contexts; ระบุ Native Mobile เป็น Bonus และ R3 Services เป็น Deferred

แสดงการแยกบริบทตามหลักการออกแบบโดเมน (Domain-Driven Design: DDD) ภายในสถาปัตยกรรม NestJS Modular Monolith ร่วมกับส่วนบริการ AI แบบสเตตเลส (Stateless)

```mermaid
flowchart LR
 subgraph CORE["Core NestJS Modular Monolith (Shared Backend)"]
  Access["Identity / 5-Role RBAC / Quota Limits"]
  Interview["Software Intern Interview Session"]
  Content["QBank + Reference Knowledge + Rubric Versions"]
  Eval["Evaluation + Evidence + AI Cost Ledger (FR38)"]
  Privacy["PDPA Consent & DSR"]
  Plat["Platform: Idempotency / Outbox / Audit Log"]
 end

 Web["Responsive Web [R1 Must]"] --> API["Public API Gateway / BFF"]
 Mobile["Native Mobile [Bonus]"] -.->|"Bonus"| API
 API --> Access & Interview & Eval & Privacy & Content
 Interview --> Content & Access & Plat
 Eval --> Interview & Plat
 Privacy --> Access
 Plat --> Worker["BullMQ Evaluation Worker"]
 Worker --> AI["FastAPI AI Service (Stateless - No DB Access)"]
 API -.->|"R3"| Billing["Billing Service (Isolated DB)"]
 API -.->|"R3 (Web Only)"| Research["Research Service (Isolated DB)"]
```

---

## D04 แผนภาพความสัมพันธ์ของข้อมูลหลัก (Core Entity Relationship Diagram: ERD) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** คง Schema หลักของ 001_core.sql ทั้งหมด และระบุจุดเสนอพิจารณาใน OD-06 (Reference Knowledge, Expected Concepts, Expert Review Status, Token/Cost Usage) เป็น [PENDING APPROVAL]

แสดงแบบจำลองข้อมูลเชิงสัมพันธ์สำหรับรอบส่งมอบ R1 และ R2 ครอบคลุมระบบบัญชีผู้ใช้ เซสชันสัมภาษณ์ คลังคำถาม เกณฑ์การประเมิน และบันทึกความยินยอม PDPA

```mermaid
erDiagram
 USERS ||--o{ AUTH_IDENTITIES : owns
 USERS ||--o{ REFRESH_SESSIONS : refreshes
 USERS ||--o{ USER_ROLES : granted
 ROLES ||--o{ USER_ROLES : assigns
 ROLES ||--o{ ROLE_PERMISSIONS : includes
 PERMISSIONS ||--o{ ROLE_PERMISSIONS : defines
 USERS ||--o{ INTERVIEW_SESSIONS : starts
 RUBRIC_VERSIONS ||--o{ INTERVIEW_SESSIONS : pins
 AI_CONFIG_VERSIONS ||--o{ INTERVIEW_SESSIONS : pins
 INTERVIEW_SESSIONS ||--o{ SESSION_QUESTIONS : contains
 QUESTION_BANK o|--o{ SESSION_QUESTIONS : sources
 SESSION_QUESTIONS ||--o{ ANSWERS : receives
 ANSWERS ||--o| EVALUATION_JOBS : triggers
 EVALUATION_JOBS ||--o| FEEDBACK : produces
 ANSWERS ||--o| FEEDBACK : scored
 RUBRIC_VERSIONS ||--o{ FEEDBACK : rubric
 AI_CONFIG_VERSIONS ||--o{ FEEDBACK : model
 FEEDBACK ||--o{ APPEALS : disputed
 USERS ||--o{ CONSENT_EVENTS : registers
 PROCESSING_NOTICES ||--o{ CONSENT_EVENTS : references
 USERS ||--o{ DATA_RIGHTS_REQUESTS : submits
 OUTBOX_EVENTS ||--o{ EVALUATION_JOBS : dispatches
 AUDIT_LOG }o--|| USERS : actor
```
> **หมายเหตุ [PENDING APPROVAL OD-06]:** ไม่แก้ไข DDL `001_core.sql` จริงในขั้นตอนนี้; ใน Phase 2 เสนอพิจารณาเพิ่มคอลัมน์หรือ JSONB metadata สำหรับ `reference_knowledge`, `expected_concepts`, `expert_review_status` ใน `content.question_bank` และ `token_usage / estimated_cost` (`FR38`) ใน `evaluation.jobs` / `evaluation.feedback`

---

## D05 แผนภาพข้อมูลสำหรับระบบเชิงพาณิชย์และงานวิจัย (R3 Commercial & Research ERD) `[KEEP]`

แสดงแบบจำลองข้อมูลสำหรับรอบส่งมอบ R3 ซึ่งแยกฐานข้อมูลอย่างเป็นอิสระ เพื่อบริหารจัดการแพ็กเกจสมาชิก ธุรกรรมทางการเงิน บัญชีแยกประเภทโควตา และข้อมูลงานวิจัยแบบคงความเป็นส่วนตัว

```mermaid
erDiagram
 USERS ||--o{ SUBSCRIPTIONS : subscribes
 SUBSCRIPTION_PLANS ||--o{ SUBSCRIPTIONS : defines
 SUBSCRIPTIONS ||--o{ PAYMENT_TRANSACTIONS : charges
 PAYMENT_TRANSACTIONS ||--o{ REFUND_REQUESTS : requests
 USERS ||--o{ USAGE_LEDGER : tracks
 RESEARCH_DATASETS ||--o{ DATASET_RELEASES : produces
 DATASET_RELEASES ||--o{ RESEARCHER_ACCESS_LOGS : logs
 RESEARCH_PROJECTS ||--o{ DATASET_RELEASES : authorizes
```

---

## D06 ขอบเขตความไว้วางใจระดับ API (API Trust Boundaries) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** ระบุ Native Mobile Client เป็น Bonus Optional Extension และย้ำการป้องกัน Token/Quota Abuse ที่ Ingress Gateway

แสดงการแบ่งโซนความปลอดภัยระหว่างไคลเอนต์ภายนอกที่ไม่น่าเชื่อถือ (Web และ Mobile), เครือข่ายสาธารณะ Edge/WAF, จุดคัดกรองสิทธิ์ RBAC และเครือข่ายส่วนตัวภายในระบบ

```mermaid
flowchart LR
 subgraph UntrustedClients["Untrusted Clients"]
  Web["Responsive Web Client [R1 Must]"]
  Mobile["Native Mobile Client [Bonus Optional]"]
 end

 subgraph PublicEdge["Public Edge & Ingress"]
  WAF["CDN / WAF / TLS 1.3"]
  Gateway["NestJS Core REST /v1"]
  RBACGate{"RBAC, Quota/Cost Guard & Platform Gate<br/>(Admin/Research Web Only)"}
 end

 subgraph PrivateNetwork["Private Network"]
  Redis[("Redis / BullMQ")]
  Worker["Evaluation Worker"]
  AI["FastAPI /internal/v1/evaluate"]
  PG[("Core PostgreSQL")]
 end

 Web --> WAF
 Mobile -.->|"Bonus"| WAF
 WAF --> Gateway --> RBACGate
 RBACGate -->|Authorized Core| PG
 RBACGate -->|Enqueue Job| Redis --> Worker --> PG
 Worker -->|Service Token + Timeout| AI --> LLM["Hosted LLM Provider"]
 RBACGate -.->|"R3"| Billing["Billing Service"]
 RBACGate -.->|"R3 (Web Only)"| Research["Research Service"]
```

---

## D07 ลำดับขั้นตอนการสัมภาษณ์แบบข้อความ (Text-based Interview Sequence) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** เพิ่มขั้นตอนการส่งมอบ Reference Knowledge + 5-Dim Rubric (ไม่มี Confidence), Evidence-based Feedback + STAR Guidance, และบันทึก AI Token/Cost Usage (FR38) ใน R1

แสดงขั้นตอนการส่งคำตอบสัมภาษณ์ การจัดเก็บข้อมูลแบบ Atomic การส่งต่องานผ่าน Outbox Pattern การประเมินผลโดยโมเดล AI และการดึงผลการประเมิน

```mermaid
sequenceDiagram
 autonumber
 actor U as Software Intern Candidate
 participant C as Next.js Responsive Web [R1]
 participant A as NestJS Interview API
 participant D as Core PostgreSQL
 participant O as Outbox Dispatcher
 participant Q as Redis / BullMQ
 participant K as Evaluation Worker
 participant F as FastAPI AI Service
 participant L as Hosted LLM Provider

 U->>C: ส่งคำตอบข้อเขียน (Text Interview)
 C->>A: POST /v1/interviews/{id}/answers (Idempotency-Key)
 A->>A: ตรวจ JWT + Ownership + Session State + Daily Quota (FR38)
 A->>D: BEGIN: Save Answer + Eval Job (pending) + Outbox Event + Idempotency Key
 D-->>A: COMMIT
 A-->>C: 202 Accepted { jobId, status: "pending" }

 O->>D: Poll Unpublished Outbox Events
 O->>Q: Enqueue Job (Deterministic Event ID)
 Q-->>O: ACK

 Q->>K: Consume Job (Inbox Deduplication)
 K->>F: POST /internal/v1/evaluate (Question + Reference Knowledge + 5-Dim Rubric)
 F->>L: Call LLM (Sanitized Prompt + Max Tokens Cap)
 L-->>F: Raw JSON + Token Usage
 F->>F: Validate Pydantic (5-Dim Scores 0-100, Evidence Quote, No Confidence Claim)
 F-->>K: Validated Result + Token Usage + Model/Prompt Version
 K->>D: Atomic Update: Feedback + Token/Cost Ledger (FR38) + Job completed

 loop Polling
   C->>A: GET /v1/evaluations/{jobId}
   A-->>C: completed | failed | needs_review
 end
 C->>U: แสดงคะแนน 5 มิติ + Evidence Citations + STAR Guidance + แนวทางปรับปรุง
```

---

## D08 วงจรสถานะการประเมินผลของ AI (AI Evaluation States & Transitions) `[KEEP]`

แสดงการเปลี่ยนสถานะของงานประเมินผล AI จากเริ่มต้นจนเสร็จสมบูรณ์ พร้อมกลไกจัดการข้อผิดพลาด การตรวจสอบความถูกต้อง และการยกเลิกตามสิทธิ์ PDPA

```mermaid
stateDiagram-v2
 [*] --> pending : บันทึกคำตอบเรียบร้อย
 pending --> processing : เวิร์กเกอร์ดึงงานไปประมวลผล
 processing --> completed : ได้ผลการประเมินที่ผ่านการตรวจสอบ
 processing --> retry_wait : เกิดข้อผิดพลาดชั่วคราว / เกิด Timeout
 retry_wait --> processing : ลองใหม่ (ไม่เกินจำนวนครั้งสูงสุด)
 processing --> needs_review : โครงสร้าง JSON ไม่ถูกต้อง / หลักฐานไม่เพียงพอ
 processing --> failed : ข้อผิดพลาดถาวร / เกินจำนวนครั้งที่ให้ลองใหม่
 pending --> canceled : ผู้ใช้ใช้สิทธิ์ขอลบข้อมูลบัญชี (DSR)
 retry_wait --> canceled : ผู้ใช้ใช้สิทธิ์ขอลบข้อมูลบัญชี (DSR)
 completed --> [*]
 needs_review --> [*]
 failed --> [*]
 canceled --> [*]

 note right of completed
  บันทึกเฉพาะคะแนนรูบริกที่ผ่านการตรวจสอบแล้วเท่านั้น
  บันทึกรหัสเวอร์ชันโมเดล พรอมต์ และเกณฑ์รูบริกอย่างถาวร
 end note
 note right of needs_review
  ห้ามสร้างตัวเลขคะแนนขึ้นมาเองโดยเด็ดขาด
  ทำเครื่องหมายส่งต่อให้มนุษย์ตรวจสอบ / ใช้กลไกสำรอง
 end note
```

---

## D09 การตรวจสอบตัวตนและการอนุญาตสิทธิ์ (Identity & Authorization Flow) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** ระบุ Native Mobile Keychain/Keystore เป็น Bonus และคง 5 Canonical Security Roles + Atomic Quota/Cost Check

แสดงขั้นตอนการตรวจสอบสิทธิ์อย่างละเอียดในทุกมิติ: การพิสูจน์ตัวตน, สถานะบัญชี, การจำกัดแพลตฟอร์ม, บทบาทความปลอดภัย (RBAC), ความเป็นเจ้าของข้อมูล, ความยินยอม PDPA และการตรวจสอบโควตา

```mermaid
flowchart TD
 Request["Incoming Request (Web R1 / Mobile Bonus)"] --> Auth{"Authenticated?"}
 Auth -->|No| Public{"Public Endpoint?"}
 Public -->|Yes| Allow["Allow Public View"]
 Public -->|No| Deny["401 Unauthorized"]
 Auth -->|Yes| Active{"Active Account & Valid JWT?"}
 Active -->|No| Deny
 Active -->|Yes| Plat{"Platform Allowed? (Admin/Research Web Only)"}
 Plat -->|Violation| PlatDeny["403 Forbidden (Web Only)"]
 Plat -->|Allowed| Role{"5-Role RBAC Check Passed?"}
 Role -->|No| Forbid["403 Forbidden"]
 Role -->|Yes| Own{"Ownership / Scope Check Passed?"}
 Own -->|No| Forbid
 Own -->|Yes| Consent{"PDPA Lawful Basis / Consent Valid?"}
 Consent -->|No| Forbid
 Consent -->|Yes| Quota{"AI Usage Limit / Quota Check (FR38 / R3)? "}
 Quota -->|Exceeded| QuotaDeny["429 / 402 Quota Exceeded"]
 Quota -->|Passed| Exec["Execute + Append-only Audit Log"]
```

---

## D10 วงจรชีวิตข้อมูลและความเป็นส่วนตัว (Privacy Lifecycle & Consent Management) `[KEEP]`

แสดงการจัดการความยินยอมตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA), การจัดเก็บไฟล์เสียง, และกระบวนการรองรับสิทธิ์ของเจ้าของข้อมูล (Data Subject Rights: DSR)

```mermaid
flowchart TB
 Notice["ประกาศการประมวลผลข้อมูลระบุเวอร์ชัน + ฐานทางกฎหมาย"] --> Core["การประมวลผล service_core ในรอบ R1
(จำเป็นสำหรับการส่งมอบบริการ)"]
 Notice --> Choices["เหตุการณ์ให้ความยินยอมแยกตามวัตถุประสงค์
(ซิงก์ข้อมูลระหว่าง Web และ Mobile)"]
 Choices --> Analysis["การวิเคราะห์ข้อมูลเพื่องานวิจัย (research_analysis) R3"]
 Choices --> Contact["การติดต่อเพื่องานวิจัย (research_contact) R3"]
 Choices --> Voice["การเก็บรักษาไฟล์เสียง (voice_retention) R2"]
 Choices --> Marketing["การตลาดในอนาคต (marketing)"]

 Analysis --> Release["กระบวนการอนุมัติส่งมอบข้อมูลวิจัยที่ผ่านเกณฑ์
(พอร์ทัลผู้ดูแลระบบเฉพาะบน Web)"]
 Contact --> ContactService["API ติดต่อผู้วิจัยที่ได้รับอนุมัติ
(บริการเฉพาะขอบเขตวัตถุประสงค์)"]
 Voice --> AudioPolicy["วงจรชีวิตไฟล์เสียง + กำหนดอายุการจัดเก็บ<br/>(ปกติ ไม่เกิน 24 ชม.; ยินยอม ไม่เกิน 90 วัน; ล้างแคชในมือถือทันที)"]

 User["ผู้ใช้งาน (Web / Native Mobile)"] --> Request["คำขอใช้สิทธิ์ตามกฎหมายคุ้มครองข้อมูลส่วนบุคคล R1 (FR35)"]
 Request --> Verify["ตรวจสอบยืนยันตัวตน / ขอบเขต / ข้อยกเว้นทางกฎหมาย"]
 Verify --> Export["ส่งออกข้อมูลส่วนบุคคลที่เข้าเกณฑ์ (JSON/CSV)"]
 Verify --> Erase["ลบข้อมูลในระบบที่ใช้งาน + ทำลายตามรอบสำรองข้อมูล"]

 Erase --> Audit["บันทึกประวัติการตรวจสอบที่ไม่สามารถแก้ไขได้"]
 Request --> Audit
 Choices --> Audit

 classDef future stroke-dasharray:5 5
 class Analysis,Contact,Voice,Marketing,Release,ContactService,AudioPolicy future
```

---

## D11 ลำดับขั้นตอนการสัมภาษณ์ด้วยเสียงในรอบ R2 (Voice Interview Sequence R2) `[KEEP]`

แสดงขั้นตอนการฝึกสัมภาษณ์ด้วยเสียง การขอสิทธิ์ไมโครโฟน การอัปโหลดไฟล์เสียงผ่าน Signed URL การแปลงเสียงเป็นข้อความ (STT) และการล้างแคชเสียงบนมือถือ

```mermaid
sequenceDiagram
 autonumber
 actor U as ผู้ใช้งาน (Web หรือ Mobile)
 participant C as แอปพลิเคชันไคลเอนต์ (Web / Native Mobile)
 participant A as NestJS Core API (บริการหลังบ้านร่วมกัน)
 participant S as พื้นที่จัดเก็บไฟล์เสียงส่วนตัว (MinIO / S3)
 participant ST as ผู้ให้บริการแปลงเสียงเป็นข้อความ (STT)
 participant D as ฐานข้อมูล PostgreSQL

 U->>C: เลือกโหมดฝึกสัมภาษณ์ด้วยเสียง (รอบ R2)
 C->>U: ขออนุญาตเข้าถึงไมโครโฟน + แสดงข้อความขอความยินยอมเก็บไฟล์เสียง (FR05.1)
 U-->>C: ยินยอมให้สิทธิ์ไมโครโฟน + เลือกให้หรือปฏิเสธการเก็บไฟล์เสียง
 C->>A: POST /v1/interviews/{id}/voice-session (ส่งบันทึกความยินยอม)
 A->>D: บันทึกเหตุการณ์ความยินยอม (occurred_at, purpose_key: voice_retention)
 A-->>C: ส่งกลับ Signed Upload URL ที่มีอายุจำกัด (PUT)
 
 Note over C,S: บน Web ใช้ Web Audio API | บน Mobile ใช้ Native Audio Bridge (iOS/Android)
 C->>S: อัปโหลดข้อมูลเสียงที่เข้ารหัสโดยตรงไปยังพื้นที่จัดเก็บ
 C->>A: POST /v1/interviews/{id}/voice-complete { storageKey }
 
 A->>ST: ส่งการอ้างอิงไฟล์เสียงไปยังบริการแปลงเสียงเป็นข้อความ
 ST-->>A: ส่งกลับข้อความถอดเสียง (Transcribed Text)
 A-->>C: ส่งมอบข้อความถอดเสียงเพื่อให้ผู้ใช้ตรวจสอบและแก้ไข
 
 U->>C: ตรวจสอบ แก้ไขข้อความหากจำเป็น และกดยืนยันส่งคำตอบ
 C->>A: POST /v1/interviews/{id}/answers (พร้อมข้อความคำตอบ + Idempotency-Key)
 
 alt ผู้ใช้ไม่ยินยอมให้เก็บไฟล์เสียงดิบ
   A->>S: กำหนดเวลาลบทำลายไฟล์เสียงทันทีหลังประมวลผลเสร็จ (ไม่เกิน 24 ชม.)
 else ผู้ใช้ให้ความยินยอมอย่างชัดแจ้ง
   A->>S: กำหนดวงจรชีวิตการจัดเก็บตามที่ได้รับอนุมัติ (ไม่เกิน 90 วัน)
 end
 
 Note over C: บน Mobile: ลบไฟล์เสียงแคชชั่วคราวในเครื่องทิ้งทันทีที่อัปโหลดเสร็จสิ้น
```

---

## D12 ลำดับขั้นตอนการชำระเงินและการควบคุมสิทธิ์ในรอบ R3 (Payment & Entitlement Sequence R3) `[KEEP]`

แสดงการเลือกซื้อแพ็กเกจสมาชิก การชำระเงินผ่านระบบ Web Checkout หรือ Mobile Store (ตามการตัดสินใจ D-M04) การตรวจสอบ Webhook และการอัปเดตโควตาแบบ Atomic

```mermaid
sequenceDiagram
 autonumber
 actor U as ผู้ใช้งาน
 participant C as แอปพลิเคชันไคลเอนต์ (Web / Native Mobile)
 participant API as API Gateway / BFF
 participant B as บริการบิลลิ่งและการเงิน R3
 participant G as เกตเวย์ชำระเงิน / สโตร์มือถือ
 participant DB as ฐานข้อมูลระบบบิลลิ่ง PostgreSQL
 participant Core as ระบบบริหารสิทธิ์และโควตาหลัก

 U->>C: เลือกระดับแพ็กเกจสมาชิก (Basic / Pro)
 C->>API: ส่งคำขอสั่งซื้อ (Checkout Request)
 API->>B: ส่งต่อคำขอสั่งซื้อที่ผ่านการตรวจสอบสิทธิ์แล้ว
 B->>DB: บันทึกราคาและเวอร์ชันของแพ็กเกจขณะทำรายการ
 
 alt ชำระเงินผ่านเว็บ (Web Checkout)
   B->>G: สร้างเซสชันการชำระเงินผ่าน Hosted Gateway
   G-->>B: ส่งกลับ URL เปลี่ยนหน้าสำหรับการชำระเงิน
   B-->>C: ส่งต่อ URL ให้แก่เบราว์เซอร์
   C-->>U: แสดงหน้าชำระเงินที่มีความปลอดภัยสูง
 else ชำระเงินผ่านแอปมือถือ (ขึ้นอยู่กับการตัดสินใจ D-M04)
   Note over C,G: รอการตัดสินใจ D-M04: ระบบ In-App Purchase (StoreKit/Play) หรือส่งต่อไปจ่ายเงินบนเว็บ
 end
 
 G->>B: POST ส่งเหตุการณ์ Webhook ที่มีลายเซ็นรับรอง (ยืนยันยอดเงินสำเร็จ)
 B->>B: ตรวจสอบลายเซ็น HMAC + ตรวจสอบป้องกันคำขอซ้ำ (provider_event_id)
 B->>DB: ปรับปรุงสถานะแบบ Atomic: บันทึกประวัติการชำระ, ธุรกรรม, อัปเดตสถานะแพ็กเกจ
 
 alt การชำระเงินถูกต้องและสมบูรณ์
   B->>Core: ส่งเหตุการณ์การมอบสิทธิ์ (entitlement_granted) ระบุเวอร์ชัน
   Core->>Core: ปรับปรุงบัญชีแยกประเภทโควตา (USAGE_LEDGER) แบบ Atomic
   Core-->>B: ส่งสัญญาณตอบรับการส่งมอบสิทธิ์สำเร็จ (ACK)
 else เกิดเหตุการณ์ซ้ำซ้อนหรือไม่ถูกต้อง
   B->>B: ปฏิเสธรายการหรือไม่ดำเนินการซ้ำ
 end
 
 C->>API: GET /v1/subscriptions/current
 API->>B: ดึงสถานะสิทธิ์แพ็กเกจที่มีอำนาจตัดสินใจเด็ดขาด
 B-->>C: ส่งกลับระดับแพ็กเกจที่ใช้งานได้พร้อมยอดโควตาใหม่
```

---

## D13 กระบวนการส่งมอบข้อมูลเพื่องานวิจัยในรอบ R3 (Research Data Release Pipeline R3) `[KEEP]`

แสดงไปป์ไลน์การสกัดและส่งออกข้อมูลงานวิจัยแบบรวมกลุ่ม ซึ่งจำกัดการเข้าถึงเฉพาะผ่าน Web Application เท่านั้น พร้อมการควบคุมความเป็นส่วนตัวแบบ Differential Privacy (Cell Size >= 10)

```mermaid
flowchart TD
 Request["คำขอของนักวิจัยรอบ R3
(เข้าใช้งานได้เฉพาะบน Web Portal เท่านั้น)"] --> Gate{"วัตถุประสงค์ได้รับอนุมัติ + บทบาทถูกต้อง + มีฐานทางกฎหมาย?"}
 Gate -->|ไม่ใช่| Deny["403 ปฏิเสธการเข้าถึง + บันทึก Audit Log ถาวร"]
 Gate -->|ใช่| Pipeline["ไปป์ไลน์ส่งมอบข้อมูลที่ได้รับสิทธิ์พิเศษ
(บริการที่แยกขาดอย่างปลอดภัย)"]

 Source[("ฐานข้อมูลระบบหลัก Production
(จำกัดการเข้าถึงอย่างเข้มงวด)")] --> Pipeline
 Pipeline --> Eligibility["ตรวจสอบความยินยอมวัตถุประสงค์ research_analysis
(ห้ามสับสนกับความยินยอมให้ติดต่อกลับ)"]
 Eligibility --> Aggregate["จัดกลุ่มตามหมวดหมู่/ระดับความยาก + นับจำนวนผู้ใช้ที่ไม่ซ้ำกัน"]
 Aggregate --> Risk{"จำนวนผู้ใช้ในกลุ่ม (Cell Size) ไม่ต่ำกว่า 10 คน
และผ่านการตรวจสอบการตัดข้อมูลย่อย (Differencing)?"}

 Risk -->|ไม่ผ่าน| Suppress["ตัดข้อมูลกลุ่มย่อยทิ้ง / ปฏิเสธการส่งออกอัตโนมัติ"]
 Risk -->|ผ่าน| Approve["อนุมัติการส่งมอบข้อมูลวิจัย"]

 Suppress --> Review["เจ้าหน้าที่คุ้มครองความเป็นส่วนตัวตรวจสอบด้วยตนเอง
(เฉพาะบน Web Portal)"]
 Review --> Approve

 Approve --> Store[("ฐานข้อมูลวิจัยชุดข้อมูลรวมที่อนุมัติแล้ว
(Schema แยกอิสระ)")]
 Store --> API["REST API สำหรับสืบค้นข้อมูลวิจัย
(เฉพาะบน Web เท่านั้น)"]
 API --> Result["ส่งมอบเฉพาะข้อมูลสถิติรวมเท่านั้น
(ห้ามส่งออกข้อความคำตอบดิบหรือไฟล์เสียงเด็ดขาด)"]

 API --> Log["บันทึก Audit Log: รหัสนักวิจัย, Hash คำสืบค้น, จำนวนตัวอย่าง, เวลา"]
 Deny --> Log

 classDef secure fill:#e2e8f0,stroke:#334155
 class Store secure
```

---

## D14 สถาปัตยกรรมระบบสำหรับสภาพแวดล้อมจริง (Managed Production Architecture) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** R1 Production ใช้ Next.js Web + NestJS + FastAPI + Postgres + Redis (ไม่มี Native Mobile/MinIO/K8s ใน R1 Critical Path)

แสดงโครงสร้างพื้นฐานบนคลาวด์สำหรับระบบจริง รองรับทั้งผู้ใช้ Web และ Native Mobile ผ่านไฟร์วอลล์ WAF, คลัสเตอร์ NestJS, เวิร์กเกอร์เบื้องหลัง, บริการ AI และการสำรองข้อมูลอัตโนมัติ

```mermaid
flowchart TB
 WebUsers["End Users & Staff (Responsive Web Browser)"] --> WAF["CDN / WAF / TLS 1.3"]
 MobileUsers["Native Mobile Users [Bonus]"] -.->|"Bonus"| WAF
 WAF --> WEBHOST["Next.js Web Hosting"]
 WAF --> API["NestJS Core API (Modular Monolith)"]

 subgraph PrivateProd["Private Production Network"]
  PG[("Managed PostgreSQL (Core)")]
  Redis[("Managed Redis (BullMQ)")]
  Worker["Evaluation Worker"]
  AI["FastAPI AI Service (Stateless)"]
  Buck[("MinIO / S3 Audio Storage [R2 Deferred]")]
 end

 API --> PG & Redis
 API -.->|"R2"| Buck
 Redis --> Worker --> PG & AI
 AI --> LLM["Hosted LLM Provider"]
 API & Worker & AI --> Otel["OpenTelemetry + Cost Telemetry (FR38)"]
 API -.->|"R3"| Billing["Billing Service [R3]"]
 API -.->|"R3 (Web Only)"| Research["Research Service [R3]"]
```

---

## D15 สภาพแวดล้อมจำลองบน Kubernetes (Kubernetes Showcase Sandbox) `[KEEP]`

แสดงสถาปัตยกรรมสำหรับสภาพแวดล้อมทดสอบและสาธิต ซึ่งทำงานบนคลัสเตอร์ Kubernetes และใช้ข้อมูลจำลอง (Synthetic Data) 100% โดยตัดขาดจากข้อมูล Production โดยสิ้นเชิง

```mermaid
flowchart TB
 Demo["ผู้ใช้สาธิตข้อมูลจำลอง / ปริมาณโหลดทดสอบ"] --> Ingress["Ingress Controller + จัดการ TLS"]

 subgraph Cluster["คลัสเตอร์ Kubernetes SHOWCASE (ไม่มีข้อมูลจริง Production เด็ดขาด)"]
  Ingress --> Web["พ็อด Web (Next.js)"]
  Ingress --> API["พ็อด Core API (NestJS)"]
  API --> PG[("ฐานข้อมูล PostgreSQL ข้อมูลจำลอง")]
  API --> Redis[("Redis สภาพแวดล้อมทดสอบ")]
  Redis --> Worker["พ็อด Worker ประมวลผล"]
  Worker --> PG
  Worker --> AI["พ็อด FastAPI บริการ AI"]
  AI --> Stub["ระบบจำลองโมเดล AI (Mock LLM Provider)"]

  HPA["ตัวปรับขยายพ็อดอัตโนมัติ (HPA Autoscaler)"] -.->|"ปรับขยายแนวนอน"| API & Worker
  OTel["OpenTelemetry DaemonSet ประจำโหนด"] --> Metrics["แดชบอร์ด Grafana + ร่องรอยการทำงาน Jaeger"]
  API --> OTel
  Worker --> OTel
  AI --> OTel
 end

 GitOps["Argo CD - ตรวจสอบความสอดคล้องของแอป"] -.->|"ปรับสถานะระบบให้ตรงกับโค้ด"| Cluster
 IaC["Terraform - จัดการคลัสเตอร์และเครือข่าย"] -.->|"สร้างโครงสร้างพื้นฐาน"| Cluster
 ProdSource[("ข้อมูลจริง Production, ข้อมูลส่วนบุคคล และข้อมูลสำรอง")] -.->|"X ตัดขาดการเชื่อมต่ออย่างสิ้นเชิง (ป้องกันข้อมูลรั่วไหล 100%)"| Cluster
```

---

## D16 ไปป์ไลน์การรวมโค้ดและส่งมอบระบบอย่างต่อเนื่อง (CI/CD Pipeline) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** R1 CI/CD Pipeline ทดสอบและ Deploy เฉพาะ Web, NestJS API, Worker และ FastAPI AI Service (Mobile EAS Build เป็น Bonus)

แสดงวงจรการทดสอบ การสแกนความปลอดภัย การสร้าง Image แบบ Immutable และการ Deploy ไปยังระบบ Staging, Production และ Showcase Sandbox

```mermaid
flowchart TB
 Commit["Git Push / Release Tag"] --> CI["CI: Typecheck, Lint, Unit Tests (>=80%), Secret Scan"]
 CI --> Test["Integration & Contract Tests (Outbox, Idempotency, Pydantic 5-Dim, Cost Guard)"]
 Test --> Build["Build Immutable Container Images (Web, API, Worker, AI Service)"]
 Build --> Staging["Managed Staging + Playwright Responsive Web E2E + NFR04 Latency Check"]
 Staging --> Gate{"QA & Stakeholder Approval"}
 Gate -->|Approved| Prod["Managed Production"]
 Gate -->|Rejected| Stop["Block Release"]
```

---

## D17 การสังเกตการณ์ระบบและการกู้คืนจากภัยพิบัติ (Observability & Disaster Recovery) `[KEEP]`

แสดงการติดตามระบบด้วย OpenTelemetry, การส่งต่อ Correlation ID จากทั้ง Web และ Mobile, แดชบอร์ดตรวจสอบประสิทธิภาพ (SLA) และแผนการกู้คืนข้อมูล

```mermaid
flowchart LR
 Client["ผู้ใช้งาน Web & Native Mobile"] --> Trace["HTTP Header: x-correlation-id"]
 Trace --> API["NestJS Core API"]
 API --> Worker["Evaluation Worker"]
 Worker --> AI["FastAPI บริการ AI"]

 API & Worker & AI --> OTel["ตัวรวบรวม OpenTelemetry Collector"]
 OTel --> Logs["บันทึกระบบที่ผ่านการปกปิดข้อมูลส่วนบุคคล (PII Masked)"]
 OTel --> Metrics["สถิติระบบ: เวลาตอบสนอง P95, อัตราข้อผิดพลาด, ความยาวคิวงาน, ต้นทุนโทเค็น AI"]
 OTel --> Traces["ร่องรอยการทำงานข้ามบริการ (Distributed Tracing)"]

 Metrics & Logs --> Alerts["ระบบแจ้งเตือนอัตโนมัติ (Alerting Engine)"]
 Alerts --> Oncall["วิศวกรผู้ดูแลระบบเวรประจำวัน (On-Call Team)"]

 PG[("ฐานข้อมูลหลัก PostgreSQL")] --> Backups["การสำรองข้อมูลอัตโนมัติประจำวันพร้อมการเข้ารหัส"]
 Backups --> Restore["การซักซ้อมกู้คืนระบบประจำไตรมาส (RPO ไม่เกิน 24 ชม., RTO ไม่เกิน 8 ชม.)"]

 TokenCost["ตัวนับปริมาณการใช้โทเค็น AI และงบประมาณ"] --> Metrics
 Note["เป้าหมายตามเอกสาร SRS: เวลาตอบสนอง Non-AI P95 ไม่เกิน 2s (Web), ไม่เกิน 2.5s (Mobile); ผลประเมิน AI ไม่เกิน 15s; ความพร้อมใช้งาน 99.5% ขึ้นไป; RPO ไม่เกิน 24h; RTO ไม่เกิน 8h"] -.->|เป้าหมายการเฝ้าระวัง| Metrics
```

---

## D18 ขอบเขตโครงสร้างโปรเจกต์และโมโนรีโป (Repository Boundaries & Monorepo Structure) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** ระบุ apps/mobile เป็น [Bonus Optional] และ apps/billing-service, apps/research-service เป็น [R3 Deferred]

แสดงการจัดระเบียบโครงสร้างซอร์สโค้ดในรูปแบบ Monorepo การแชร์แพ็กเกจ DTOs และ Validation Schemas ระหว่าง Web และ Native Mobile และการป้องกันการละเมิดขอบเขตสถาปัตยกรรม

```mermaid
flowchart TB
 subgraph Apps["apps/"]
  Web["web (Next.js Responsive Web - R1)"]
  API["api (NestJS Core - R1)"]
  Worker["evaluation-worker (BullMQ - R1)"]
  AI["ai-service (FastAPI - R1)"]
  Mobile["mobile (React Native/Expo - Bonus)"]
  Billing["billing-service (R3)"]
  Research["research-service (R3)"]
 end
 subgraph Packages["packages/"]
  Contracts["contracts (OpenAPI, Zod, DTOs)"]
  CoreDB["db-core (Prisma Core Schema)"]
  UI["ui (Design System)"]
 end
 Web --> Contracts & UI
 Mobile -.->|"Bonus"| Contracts & UI
 API --> Contracts & CoreDB
 Worker --> Contracts & CoreDB
 AI --> Contracts
```

---

## D19 แผนงานและขั้นตอนการส่งมอบระบบ (Release Roadmap & Delivery Milestones) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** ปรับ Milestone Roadmap จาก R1/R2/R3 เดิม เป็น P0 -> R1 -> R1.x -> R2 -> R3 -> Bonus ตาม Part 3

แสดงแผนงานการส่งมอบระบบตั้งแต่รอบ R1 (Core MVP), R2 (ระบบเสียงและแอปมือถือ) จนถึงรอบ R3 (ระบบเชิงพาณิชย์และงานวิจัย) พร้อมเกณฑ์การตัดสินใจอนุมัติผ่านแต่ละรอบ

```mermaid
flowchart LR
 P0["P0: Discovery & Validation<br/>- Focused Intern Research<br/>- Expert Contact<br/>- QBank (>=50) & Rubric Validation"] --> R1["R1: Focused Internship MVP<br/>- Responsive Web + Text<br/>- Software Intern QBank & 5-Dim Rubric<br/>- Evidence Feedback + STAR Guidance<br/>- History + Admin + PDPA + Cost Tracking (FR38)"]
 R1 --> R1x["R1.x: Career Expansion<br/>- Entry-level Software Dev<br/>- IT/SW Admission<br/>(After Separate Validation)"]
 R1x --> R2["R2: AI & Comm. Enhancement<br/>- Voice / STT / WPM / Pause / Filler<br/>- English for IT + Adv Dashboard"]
 R2 --> R3["R3: Platform & Business<br/>- Subscription + Payment<br/>- Research Portal + Export + Analytics"]
 R1 -.->|"Optional Extension"| Bonus["Bonus: Native Mobile<br/>React Native / Expo"]
```

---

## D20 แผนภาพกรณีการใช้งานระบบโดยรวม (System Use Case Diagram) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** ปรับ Use Cases ให้ตรงตาม R1 Software Developer Internship-first, แก้ไขเลข FR ให้ตรงกับ SRS/Excel v1.3, และเพิ่ม UC11 AI Cost & Knowledge Management

แผนภาพกรณีการใช้งานระดับภาพรวมระบบแสดงความสัมพันธ์ระหว่างผู้แสดงบทบาท (Actors) ทั้ง 5 กลุ่ม กับกรณีการใช้งานหลัก (UC01 ถึง UC10) พร้อมระบุความสัมพันธ์ **`«include»`** (ขั้นตอนที่ต้องทำเสมอ) และ **`«extend»`** (ส่วนขยายตามเงื่อนไข) ไว้อย่างชัดเจน:

```mermaid
flowchart LR
 subgraph EndUsers["End Users"]
  Guest(["Guest [OD-10]"])
  Intern(["Software Developer Intern [R1]"])
 end
 subgraph Staff["Internal Roles (Web Only)"]
  Admin(["System Admin / Expert [R1]"])
  Finance(["Finance Admin [R3]"])
  Researcher(["Researcher [R3]"])
 end
 subgraph Boundary["InterviewX System Boundary (v1.3 DRAFT)"]
  UC01(["UC01: Guest Trial [OD-10]"])
  UC02(["UC02: Register & Auth (FR01) [R1]"])
  UC03(["UC03: Intern Profile (FR02) [R1]"])
  UC04(["UC04: Text Mock Interview (FR04, FR05, FR37) [R1]"])
  UC05(["UC05: Voice Interview (FR05-V) [R2]"])
  UC06(["UC06: Review 5-Dim Rubric & STAR (FR08, FR11) [R1]"])
  UC07(["UC07: History & Basic/Adv Progress (FR14, FR13) [R1/R2]"])
  UC08(["UC08: PDPA Consent & DSR (FR17, FR35) [R1]"])
  UC09(["UC09: Subscription & Billing (FR19-31) [R3]"])
  UC10(["UC10: Admin QBank, Reference KB & AI Cost (FR34, FR38) [R1]"])
  UC11(["UC11: Research Portal & Export (FR18.1) [R3]"])
 end

 Guest --> UC01 & UC02
 Intern --> UC02 & UC03 & UC04 & UC06 & UC07 & UC08
 Intern -.->|"R2"| UC05
 Intern -.->|"R3"| UC09
 Admin --> UC10 & UC08
 Finance -.->|"R3"| UC09
 Researcher -.->|"R3"| UC11
```

---

## D21 แผนภาพระบบย่อย: การฝึกสัมภาษณ์และการประเมินผล AI (Practice & AI Evaluation Engine) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** ปรับ Use Case ระบบย่อยการฝึกสัมภาษณ์ให้ตรงกับ R1 Text MVP (FR37, FR04, FR05, FR08, FR11, FR38) และแยก Secondary Features (FR03, FR06) กับ R2 Voice (FR05-V, FR10) ชัดเจน

แผนภาพกรณีการใช้งานระบบย่อยที่เกี่ยวข้องกับการฝึกสัมภาษณ์ทั้งแบบข้อความและเสียงพูด (R2) กลไกการตัดโควตา การส่งคำตอบแบบ Idempotent และการประเมินผลลัพธ์ผ่านรูบริก AI:

```mermaid
flowchart LR
 User(["Software Developer Intern [R1]"])
 subgraph PracticeBoundary["Practice & AI Evaluation Engine (v1.3 DRAFT)"]
  UC_Setup(["Setup Intern Session (FR37, FR04) [R1]"])
  UC_Text(["Practice Text Interview (FR05) [R1]"])
  UC_Voice(["Practice Voice Interview (FR05-V) [R2]"])
  UC_Eval(["Review 5-Dim Rubric & STAR (FR08, FR11) [R1]"])
  INC_Cost(["«include» Track AI Cost & Quota (FR38) [R1]"])
  EXT_Timer(["«extend» Pressure Timer (FR06) [OD-07]"])
  EXT_Diff(["«extend» Difficulty Selection (FR03) [R1.x/R2]"])
  EXT_Appeal(["«extend» Appeal Evaluation (FR36) [R1]"])
 end
 User --> UC_Setup & UC_Text & UC_Eval
 User -.->|"R2"| UC_Voice
 UC_Eval -.->|"«include»"| INC_Cost
 EXT_Timer -.->|"«extend»"| UC_Text
 EXT_Diff -.->|"«extend»"| UC_Setup
 EXT_Appeal -.->|"«extend»"| UC_Eval
```

---

## D22 แผนภาพระบบย่อย: ยืนยันตัวตนและคุ้มครองข้อมูลส่วนบุคคล (Identity & PDPA Governance) `[KEEP]`

แผนภาพกรณีการใช้งานสำหรับการลงทะเบียน, เข้าสู่ระบบ, การจัดการความยินยอม PDPA, การขอรับสำเนาข้อมูล (Data Portability) และการขอลบบัญชีถาวร (Right to Erasure):

```mermaid
flowchart LR
  subgraph Actors["ผู้แสดงบทบาท"]
    Guest([👤 Guest])
    User([👤 Registered User])
    Admin([🛡️ System Admin / เจ้าหน้าที่ DPO])
  end

  subgraph PrivacyBoundary["ระบบการตรวจสอบสิทธิ์และธรรมาภิบาลข้อมูล (Identity & Privacy Governance)"]
    direction TB

    %% Base Use Cases
    UC_Register(["ลงทะเบียนบัญชีผู้ใช้ใหม่
(Sign Up with Email - FR01)"])
    UC_Login(["(UC02) เข้าสู่ระบบด้วยอีเมล
(Authenticate & Issue Tokens)"])
    UC_ManageProfile(["(UC03) ตั้งค่าโปรไฟล์และเป้าหมาย
(Manage Profile & Goals - FR02)"])
    UC_ConsentDashboard(["(UC08) จัดการความยินยอม PDPA
(Manage Consent Preferences - FR18)"])
    UC_DSRWorkflow(["(FR35) ดำเนินการตามคำร้องขอสิทธิ์
(Data Subject Rights SLA Workflow)"])

    %% Includes
    INC_VerifyEmail(["«include»
ส่งลิงก์ยืนยันตัวตนทางอีเมล
(Send Secure Verification Link)"])
    INC_IssueTokens(["«include»
สร้าง Access & Refresh Tokens
(JWT Token Generation)"])
    INC_AuditRecord(["«include»
บันทึกหลักฐาน Timestamp ไม่แก้ไขได้
(Immutable Consent Event Log)"])

    %% Extends
    EXT_ResetPassword(["«extend»
ขอรีเซ็ตรหัสผ่านผ่านอีเมล
(Password Reset Request)"])
    EXT_ChangePassword(["«extend»
เปลี่ยนรหัสผ่านประจำตัว
(Change Password - FR23)"])
    EXT_LogoutAll(["«extend»
ยกเลิกเซสชันทุกอุปกรณ์
(Logout from All Devices - FR23)"])
    EXT_RevokeConsent(["«extend»
เพิกถอนความยินยอมรายวัตถุประสงค์
(Revoke Specific Consent - FR18)"])
    EXT_DataPortability(["«extend»
ขอรับสำเนาข้อมูลส่วนบุคคล
(Data Portability Request - FR21)"])
    EXT_AccountErasure(["«extend»
ขอลบบัญชีและทำลายข้อมูลส่วนบุคคล
(Right to Erasure / Deletion - FR22)"])
  end

  subgraph MailService["ระบบภายนอก"]
    EmailGateway[[✉️ Transactional Email]]
  end

  %% Associations
  Guest --> UC_Register
  Guest --> UC_Login
  User --> UC_Login
  User --> UC_ManageProfile
  User --> UC_ConsentDashboard
  Admin --> UC_DSRWorkflow

  %% Includes
  UC_Register -.->|"«include»"| INC_VerifyEmail
  UC_Login -.->|"«include»"| INC_IssueTokens
  UC_ConsentDashboard -.->|"«include»"| INC_AuditRecord

  %% Extends
  EXT_ResetPassword -.->|"«extend»<br/>(เมื่อผู้ใช้ลืมรหัสผ่าน)"| UC_Login
  EXT_ChangePassword -.->|"«extend»<br/>(เมื่อต้องการเปลี่ยนรหัสผ่าน)"| UC_Login
  EXT_LogoutAll -.->|"«extend»<br/>(เมื่อพบอุปกรณ์ต้องสงสัย)"| UC_Login

  EXT_RevokeConsent -.->|"«extend»<br/>(เมื่อต้องการระงับการใช้ข้อมูล)"| UC_ConsentDashboard
  EXT_DataPortability -.->|"«extend»<br/>(เมื่อยื่นคำขอรับไฟล์ JSON/CSV)"| UC_ConsentDashboard
  EXT_AccountErasure -.->|"«extend»<br/>(เมื่อยืนยันขอลบบัญชีถาวร)"| UC_ConsentDashboard

  %% DSR Inclusion
  EXT_DataPortability -.->|"«include»"| UC_DSRWorkflow
  EXT_AccountErasure -.->|"«include»"| UC_DSRWorkflow

  INC_VerifyEmail --> EmailGateway
  EXT_ResetPassword --> EmailGateway

  classDef baseStyle fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px
  classDef incStyle fill:#dcfce7,stroke:#15803d,stroke-width:2px
  classDef extStyle fill:#fef3c7,stroke:#b45309,stroke-width:2px,stroke-dasharray:4 4
  classDef actorStyle fill:#f1f5f9,stroke:#334155,stroke-width:2px
  classDef extSysStyle fill:#f5f3ff,stroke:#7c3aed,stroke-width:2px

  class UC_Register,UC_Login,UC_ManageProfile,UC_ConsentDashboard,UC_DSRWorkflow baseStyle
  class INC_VerifyEmail,INC_IssueTokens,INC_AuditRecord incStyle
  class EXT_ResetPassword,EXT_ChangePassword,EXT_LogoutAll,EXT_RevokeConsent,EXT_DataPortability,EXT_AccountErasure extStyle
  class Guest,User,Admin actorStyle
  class EmailGateway extSysStyle
```

---

## D23 แผนภาพระบบย่อย: การบริหารระบบ การเงิน และชุดข้อมูลวิจัย (Administration, Billing & Research) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** เพิ่ม Expert Review Status, Reference Knowledge Management (FR34) และ Basic Admin Cost Monitoring (FR38) ใน Backoffice Portal R1

แผนภาพกรณีการใช้งานสำหรับพอร์ทัลหลังบ้าน (Web Only) รองรับการบริหารคลังคำถามและรูบริก, การปรับแต่งโมเดล AI, การจัดการการเงินและคืนเงิน, และการสกัดชุดข้อมูลวิจัยนิรนาม:

```mermaid
flowchart LR
 Admin(["System Admin / Expert [R1 Web Only]"])
 Finance(["Finance Admin [R3 Web Only]"])
 Researcher(["Researcher [R3 Web Only]"])
 subgraph Backoffice["Backoffice & Governance Portal (Web Only)"]
  UC_KB(["Manage QBank, Reference KB & Rubric (FR34) [R1]"])
  UC_Cost(["Monitor AI Token Usage & Cost Limits (FR38) [R1]"])
  UC_Audit(["View Immutable Audit Log (FR32) [R1]"])
  UC_Appeal(["Review Score Appeals (FR36) [R1]"])
  UC_Bill(["Billing & Refunds (FR19-31) [R3]"])
  UC_Res(["Research Data Export k>=10 (FR18.1) [R3]"])
 end
 Admin --> UC_KB & UC_Cost & UC_Audit & UC_Appeal
 Finance -.->|"R3"| UC_Bill
 Researcher -.->|"R3"| UC_Res
```

---

## D24 การจัดแนวทางสถาปัตยกรรมระหว่าง Web และ Mobile (Web & Mobile Architecture Alignment) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** เปลี่ยน Native Mobile Application จาก R1/R2 Mandatory เป็น Bonus / Optional Extension และคง Responsive Web (Desktop/Tablet/Mobile Browser) เป็น R1 Primary Client

แสดงการจัดวางโครงสร้างและขอบเขตความรับผิดชอบระหว่าง Responsive Web (Next.js) และ Native Mobile (React Native / Expo) ภายใต้สถาปัตยกรรม Monorepo ที่ใช้สัญญากลาง (Shared Contracts) และบริการหลังบ้านแบบรวมศูนย์ (Unified Backend) โดยไม่มีตรรกะทางธุรกิจหรือฐานข้อมูลซ้ำซ้อน

```mermaid
flowchart TD
 subgraph Clients["1. Frontend Clients Layer"]
  Web["Responsive Web App (apps/web) [R1 MUST]<br/>Next.js | HTTP-only Cookie | Desktop/Tablet/Mobile Browser 360px+"]
  Mob["Native Mobile App (apps/mobile) [BONUS / OPTIONAL]<br/>React Native/Expo | Bearer JWT (Keychain/Keystore)"]
 end
 Contracts["2. Shared Monorepo Contracts (packages/contracts)"]
 Gateway["3. Edge WAF & NestJS Ingress (RBAC + Idempotency + Cost/Quota Guard)"]
 Core["4. Unified NestJS Backend + BullMQ Worker + FastAPI AI (5-Dim Rubric, No Confidence)"]
 DB[("5. Core PostgreSQL (Single Owner: NestJS)")]

 Contracts -.-> Web & Mob
 Web --> Gateway
 Mob -.->|"Bonus"| Gateway
 Gateway --> Core --> DB
```

---

## D25 ลำดับการทำงานและการสลับรูปแบบระหว่าง Web และ Mobile (Web vs Mobile Interaction Sequence) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** ระบุ Mobile Client Interaction Sequence เป็น Bonus / Optional Extension; R1 ใช้ Web Cookie Flow + Idempotency + Cost Tracking

แสดงเปรียบเทียบการยืนยันตัวตน (Cookie vs Bearer Token), การสกัดกั้นสิทธิ์ Admin บน Mobile, และกลไก Idempotency ร่วมกับ Autosave เพื่อรองรับความไม่เสถียรของสัญญาณมือถือ (Network Flakiness)

```mermaid
sequenceDiagram
 autonumber
 actor U as Candidate
 participant W as Responsive Web [R1 Must]
 participant M as Native Mobile [Bonus Optional]
 participant A as NestJS Gateway / Backend
 participant D as Core PostgreSQL
 participant AI as Worker & FastAPI

 rect rgb(240, 248, 255)
 note over U, A: R1 Authentication (Web Primary) & Bonus Mobile
 U->>W: Login (Email / Password)
 W->>A: POST /v1/auth/login
 A-->>W: Set-Cookie: HTTP-only Refresh + Access JWT
 opt Bonus Native Mobile Enabled
  U->>M: Login (Client-Type: mobile)
  M->>A: POST /v1/auth/login
  A-->>M: Bearer JWT + Refresh Token
 end
 end

 rect rgb(240, 255, 240)
 note over U, AI: R1 Idempotent Answer Submission & AI Cost Logging
 U->>W: Submit Answer (Idempotency-Key)
 W->>A: POST /v1/interviews/{id}/answers
 A->>D: Save Answer + Job + Outbox + Idempotency Key
 A-->>W: 202 Accepted (jobId)
 AI->>D: Save 5-Dim Feedback + Token/Cost Ledger (FR38)
 end
```

---

## D26 ผังการไหลของข้อมูลสำหรับระบบ AI (AI Data Pipeline Flow) `[MODIFIED]`

> **เหตุผลการปรับปรุง:** ปรับเป็น 5-Dim Rubric (Relevance, Structure, Logic, Completeness, Technical Correctness อิง Reference Knowledge), ตัด Confidence ออก (C-07), และเพิ่ม Token/Cost Telemetry (FR38)

แสดงวงจรการไหลของข้อมูลการประเมินผล AI ตั้งแต่การรับคำตอบสัมภาษณ์ดิบ, การทำความสะอาดข้อมูลและป้องกัน Prompt Injection, การตรึงเวอร์ชันเกณฑ์รูบริกและคอนฟิก, การส่งประมวลผลผ่านโมเดล AI, และการตรวจสอบความสมบูรณ์ของโครงสร้างผลลัพธ์ด้วย Pydantic Schema

```mermaid
flowchart LR
 subgraph Ingestion["1. Input & Knowledge Context"]
  RawAnswer["Text Answer [R1]"]
  RefKB["Reference Knowledge + Expected Concepts (FR34)"]
 end
 subgraph ContextPrep["2. Guardrails & Version Pinning"]
  Rubric["Pinned 5-Dim Rubric Version<br/>(Relevance, Structure, Logic, Completeness, Technical Correctness)"]
  AIConfig["Pinned AI Config & Prompt Version"]
  Sanitizer["Prompt Injection & PII Sanitizer (NFR20)"]
 end
 subgraph Inference["3. Stateless LLM Inference"]
  LLMClient["Hosted LLM Adapter (Timeout + Retry Monitoring)"]
  CostMeter["Token & Cost Telemetry (FR38 / NFR06)"]
 end
 subgraph Validation["4. Strict Pydantic Validation"]
  Validator{"Schema & Guardrail Check"}
  ValCriteria["- 5 Dimensions (0-100)<br/>- Evidence Quote Verified<br/>- NO Personality/Confidence Claim (C-07)"]
  Valid["completed"]
  Review["needs_review"]
 end

 RawAnswer --> Sanitizer --> LLMClient
 RefKB & Rubric & AIConfig --> LLMClient
 LLMClient --> CostMeter
 LLMClient --> Validator
 Validator -.-> ValCriteria
 Validator -->|Pass| Valid
 Validator -->|Fail| Review
```

---

## D27 กลไกสำรองกรณีการประเมินของ AI ล้มเหลว (AI Fallback & Circuit Breaker) `[KEEP]`

แสดงกระบวนการบริหารจัดการความพร้อมใช้งานสูง (HA) และกลไกรับมือข้อผิดพลาดของการประเมินผล AI ได้แก่ การดึงงานจากคิว Redis, การทำซ้ำด้วย Exponential Backoff, การตัดวงจร (Circuit Breaker) เมื่อล้มเหลวต่อเนื่องเกิน 5 ครั้ง, การสลับไปยังโมเดลสำรอง (Secondary Backup LLM) และการปรับสถานะเป็น `needs_review` เพื่อส่งแจ้งเตือนทีมผู้ดูแลระบบ

```mermaid
flowchart TD
 Start["งานประเมินผลถูกดึงจากคิว Redis"] --> CallAI["เรียกใช้งานโมเดล AI หลัก (Primary LLM)"]
 CallAI --> CheckSuccess{"โมเดลตอบกลับสำเร็จภายใน 10 วินาทีหรือไม่"}

 CheckSuccess -->|สำเร็จ| Validate["ตรวจสอบโครงสร้างคะแนนด้วย Pydantic"]
 Validate --> CheckValid{"คะแนนถูกต้องสมบูรณ์หรือไม่"}
 CheckValid -->|ถูกต้อง| Complete["บันทึกผลสำเร็จ: สถานะ completed"]

 CheckSuccess -->|ล้มเหลว หรือ Timeout| Trip{"ล้มเหลวติดต่อกัน 5 ครั้งขึ้นไปหรือไม่"}
 Trip -->|เปิด Circuit| FallbackLLM["สลับไปยังโมเดลสำรอง (Secondary Backup LLM)"]
 Trip -->|ยังไม่เปิด Circuit| Retry["เพิ่มรอบ Retry (Exponential Backoff สูงสุด 3 ครั้ง)"]
 Retry --> CallAI

 FallbackLLM --> CheckFallback{"โมเดลสำรองสำเร็จหรือไม่"}
 CheckFallback -->|สำเร็จ| Validate
 CheckFallback -->|ล้มเหลว| MarkReview["ปรับสถานะงานเป็น: needs_review<br/>(ส่งเข้าคิวทบทวนโดยผู้เชี่ยวชาญ)"]
 CheckValid -->|ไม่ถูกต้อง| MarkReview

 MarkReview --> Alert["ส่งแจ้งเตือนทีมงาน Admin On-call ทันที"]
```

---
