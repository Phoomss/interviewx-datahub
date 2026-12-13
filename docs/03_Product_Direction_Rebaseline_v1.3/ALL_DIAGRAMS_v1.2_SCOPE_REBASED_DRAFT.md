# รวมแผนภาพสถาปัตยกรรมระบบ InterviewX (ALL DIAGRAMS v1.2 — Scope Re-based DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — PENDING FINAL BASELINE APPROVAL**  
> **เอกสารต้นฉบับที่คงสภาพเดิม 100%:** [ALL_DIAGRAMS_v1.1_FINAL_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/04_System_Architecture/v1.1_diagrams/ALL_DIAGRAMS_v1.1_FINAL_TH.md)  
> **กฎเกณฑ์ (Part 10):** คงแผนภาพเดิมไว้; สร้างแผนภาพปรับปรุงเฉพาะส่วนที่ Scope เปลี่ยน; **ห้ามสร้าง Table/API Endpoint/Service ใหม่ขึ้นมาเอง**; ระบุส่วนที่ยังไม่แน่นอนเป็น `PENDING APPROVAL`

---

## 1. สรุปสถานะแผนภาพทั้ง 27 แผนภาพ (D01–D27)

| รหัส | ชื่อแผนภาพ | สถานะ | เหตุผล / ส่วนที่ปรับปรุง |
|:---:|---|:---:|---|
| **D01** | System Context | `MODIFIED` | ปรับ Target Users เป็น Software Developer Intern (R1), Entry-level/Admission (R1.x), Native Mobile = `[Bonus]` |
| **D02** | C4 Containers Architecture | `MODIFIED` | แยก Native Mobile เป็น `[Bonus]`, เพิ่ม AI Cost/Token Tracking ใน NestJS/FastAPI, คง Stack เดิม 100% |
| **D03** | Bounded Contexts | `MODIFIED` | เพิ่ม Knowledge Management (`FR34`) และ Cost Tracking (`FR38`) ใน R1; Billing/Research = `[R3]` |
| **D04** | Core ERD | `MODIFIED` | แสดงส่วนขยาย Metadata & Token Usage เป็น `[PENDING APPROVAL OD-06]` (ไม่แก้ `001_core.sql` จริง) |
| **D05** | R3 Commercial & Research ERD | `KEEP` | คงโครงสร้าง `002_r3_services.sql` เดิม 100% |
| **D06** | API Trust Boundaries | `MODIFIED` | ระบุ Mobile Client Trust Boundary เป็น `[Bonus]` |
| **D07** | Text-based Interview Sequence | `MODIFIED` | แสดง Software Intern Setup (`FR37`), 5-Dim Rubric + STAR, Token/Cost Logging (`FR38`) |
| **D08** | AI Evaluation States | `KEEP` | คง State Machine เดิม |
| **D09** | Identity & Authorization Flow | `MODIFIED` | ระบุ Mobile Keychain/Keystore เป็น `[Bonus]` |
| **D10** | Privacy Lifecycle & Consent | `KEEP` | คง PDPA & DSR Lifecycle เดิม |
| **D11** | Voice Interview Sequence (R2) | `KEEP` (Deferred R2) | คงไว้ใน R2 (ระบุ Mobile Bridge เป็น Bonus) |
| **D12–D13** | Payment & Research Release (R3) | `KEEP` (Deferred R3) | คงไว้ใน R3 (แก้ C-01 ตรงกัน) |
| **D14** | Managed Production Architecture | `MODIFIED` | R1 ใช้ Web + Core Stack เดิม; Voice/MinIO = `[R2]`; Mobile = `[Bonus]` |
| **D15** | Kubernetes Showcase Sandbox | `KEEP` (Not R1) | คงเป็น Showcase เท่านั้น (Part 5: ห้ามเพิ่ม K8s ใน R1) |
| **D16** | CI/CD Pipeline | `MODIFIED` | R1 รัน Web + NestJS + FastAPI; Mobile EAS Build แยกเป็น `[Bonus]` |
| **D17–D18** | Observability & Repo Boundaries | `KEEP / MODIFIED` | คง Observability เดิม; `apps/mobile` เป็น `[Bonus]` |
| **D19** | Release Roadmap & Milestones | `MODIFIED` | ปรับเป็น **P0 → R1 → R1.x → R2 → R3 → Bonus** |
| **D20–D21** | System & Practice Use Cases | `MODIFIED` | สะท้อน Software Intern R1, AI Cost Tracking (`FR38`), Secondary Features (`PENDING APPROVAL`) |
| **D22–D23** | Account/PDPA & Admin Use Cases | `KEEP / MODIFIED` | คง PDPA; เพิ่ม Reference Knowledge & Cost Monitoring ใน Admin |
| **D24–D25** | Web & Mobile Alignment & Sync | `MODIFIED` | เปลี่ยน Native Mobile เป็น **Bonus / Optional** |
| **D26** | AI Data Pipeline Flow | `MODIFIED` | ลบ Confidence/Personality ออก (`C-07`), เพิ่ม Reference Knowledge & Token Tracking |
| **D27** | AI Fallback & Circuit Breaker | `KEEP` | คง Retry Cost Monitoring & Circuit Breaker เดิม |

---

## 2. แผนภาพฉบับปรับปรุง (Revised Mermaid Diagrams — Key Views)

### D01 — System Context `[MODIFIED]`
```mermaid
flowchart LR
    Intern["Software Developer Intern Candidate<br/>[R1 Primary MVP Target]"]
    Future["Entry-level Dev / IT Admission<br/>[R1.x Career Expansion]"]
    Admin["System Admin & Expert Reviewer<br/>(Web Only)"]
    Researcher["Researcher [R3 Deferred]<br/>(Web Only)"]

    subgraph InterviewX["InterviewX Platform (v1.3 DRAFT)"]
        Web["Next.js Responsive Web [R1 Must]"]
        Mobile["Native Mobile [Bonus / Optional]"]
        Core["NestJS Modular Monolith + Worker + Postgres"]
        AI["FastAPI AI Service (Stateless)<br/>5-Dim Rubric + STAR + Cost Telemetry"]
    end

    LLM["Hosted LLM Provider"]
    STT["STT Service [R2]"]
    PGW["Payment Gateway [R3]"]

    Intern --> Web
    Future -.->|"R1.x"| Web
    Intern -.->|"Bonus"| Mobile
    Admin --> Web
    Researcher -.->|"R3"| Web
    Web --> Core
    Mobile -.->|"Bonus"| Core
    Core --> AI
    AI --> LLM
    AI -.->|"R2"| STT
    Core -.->|"R3"| PGW
```

### D19 — Proposed Release Roadmap `[MODIFIED]`
```mermaid
flowchart LR
    P0["P0: Discovery & Validation<br/>- Focused Intern Research<br/>- Expert Contact<br/>- QBank & Rubric Validation"]
    R1["R1: Focused Internship MVP<br/>- Responsive Web + Text<br/>- Software Intern QBank (>=50)<br/>- 5-Dim Rubric + STAR<br/>- History + Admin + PDPA<br/>- AI Cost Tracking (FR38)"]
    R1x["R1.x: Career Expansion<br/>- Entry-level Dev<br/>- IT/SW Admission<br/>(After Separate Validation)"]
    R2["R2: AI & Comm. Enhancement<br/>- Voice + STT + Speech<br/>- English for IT<br/>- Adv Dashboard"]
    R3["R3: Platform & Business<br/>- Subscription + Payment<br/>- Research Portal + Export<br/>- Analytics"]
    Bonus["Bonus: Native Mobile<br/>- React Native / Expo<br/>(Optional)"]

    P0 --> R1 --> R1x --> R2 --> R3
    R1 -.->|"Optional"| Bonus
```

### D26 — AI Evaluation & Knowledge Pipeline `[MODIFIED]`
```mermaid
flowchart LR
    KB["Question Bank + Reference Knowledge<br/>+ Expected Concepts + Expert Review Status"] --> FastAPI["FastAPI Stateless AI Service<br/>(No Direct DB Access)"]
    FastAPI --> Rubric["5-Dim Rubric: Relevance, Structure,<br/>Logic, Completeness, Technical Correctness<br/>(NO Confidence/Personality Claim)"]
    Rubric --> Output["Evidence-based Feedback + STAR Guidance<br/>(Pydantic Validated)"]
    FastAPI --> Cost["Token Usage + Cost/Req + Retry Cost<br/>-> NestJS Cost Ledger (FR38)"]
```
