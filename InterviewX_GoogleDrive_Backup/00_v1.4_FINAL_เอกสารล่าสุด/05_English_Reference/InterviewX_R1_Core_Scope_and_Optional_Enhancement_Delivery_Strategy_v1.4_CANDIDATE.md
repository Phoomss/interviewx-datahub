# InterviewX — R1 Core Scope & Optional Enhancement Delivery Strategy v1.4 Candidate

**สถานะ PROPOSED / PENDING TEAM AND ADVISOR APPROVAL.** ใช้ Stage 2 Software Developer Internship-first เป็นทิศทางที่มีบันทึก และเสนอ **General Software Developer Internship — Fundamental Level** เป็น R1 specialization. เอกสารนี้สืบเนื่องจาก L Sections 1–6 และ Gate A F01/F03/F12/F16. ใช้ตารางนี้ร่วมกับ [SRS](InterviewX_SRS_v1.4_CANDIDATE.md) และ [candidate workbook](InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE.xlsx)

## 1. เส้นทางส่งมอบ P0 และ R1

| Classification | Proposed scope | Requirement mapping |
|---|---|---|
| P0 — Research and Validation | Focused user research, competency framework, expert validation, question bank preparation, reference knowledge, rubric specification, evaluation dataset and methods | FR04/08/11/34/37 and NFR02 evidence inputs |
| R1 — Proposed Core | Responsive Web including mobile browser, authentication/profile, Text Interview, internship Question Bank, Rubric-based AI Evaluation, evidence feedback and applicable STAR, owned history, basic knowledge administration, AI cost/quota, security/privacy/reliability | FR01/02/04/05/08/11/14/15/17/32/33/34/35/36/37/38 and applicable NFRs |
| Optional Enhancements | Guest Trial, Basic Progress Summary, Timed Interview, Full Bilingual UI, Advanced Admin Workflows and Sample Answer Guidance | UC01/OD-10; FR13 basic; FR06; NFR07 UI expansion; FR34/35/36 advanced interactions; FR12 |
| Future Work | Voice, Native Mobile, resume/job-description personalization, specialized software roles, advanced analytics, payment/subscription, Researcher Portal. Other historical future items remain on the workbook roadmap | FR05-V/05.1/07/09/10/13 advanced/15-M/16/18/18.1/19–31/32.1 and FR03 expansion |
| Outside defended R1 | General unrelated job categories, admission/scholarship/visa interviews, Academic CV assessment, automated selection and personality/confidence inference | Legacy references retained in Gate A audit and source records |

**Conflict with recorded decision:** WB `ทะเบียนการตัดสินใจ!A4:H4` records D-M01 targeting Native Mobile in R2. Current draft O OD-02 proposes moving it to Bonus. This candidate classifies it as Future Work, with the recorded **R2 milestone retained** until a replacement is signed. The conditional classification changes no legacy decision. FR12 optional guidance supersedes a working draft R2 assignment only as a proposal. Full bilingual UI is optional. Proposed R1 answer inputs can be Thai, English or mixed, with Thai-default evidence feedback and English technical terms. Advanced English coaching remains Future.

## 2. Minimum R1 delivery

- Auth and profile enforce role, stage and ownership. Guest has public information/notice and registration/sign-in. Guest evaluation opens only if the separate optional trial passes OD-10.
- Serve reviewed and versioned questions in four categories and record session/rubric/reference IDs. Text answers produce versioned evaluation states and no numeric aggregate when evaluation fails.
- Basic content administration uses controlled versioned review, publish and rollback with audit evidence. A dedicated full CMS, one-click rollback and dashboards are optional. Admin role alone grants no blanket access to interview answers.
- Provide owned history plus minimal DSR and evaluation issue/attempt handling. Candidate FR14 export is fulfilled through the scoped FR35 export procedure pending OD-09/AOD-05. Keep an auditable review or escalation route aligned with FR36. Advanced queues and automation are Optional.
- Track model/provider, measured/estimated usage, failed or unreported attempts, cost by request/session and quotas. R1 System Admin access is permission-scoped. Finance Admin belongs to future R3.

## 3. Architecture and optional delivery rules

ใช้ NestJS Core, FastAPI, Core PostgreSQL, Redis/BullMQ และ existing deployment design ตาม [Architecture](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE.md). สร้างการพึ่งพาตาม R1 path. Future feature readiness ระบุเป็น documented extension เมื่อมี dependency จริง. เปิด Optional เมื่อยืนยัน owner, effort, cost, security/privacy consequences และ defined acceptance; งาน Optional ต้องไม่บิดเกณฑ์ผ่านของ Core หรือการวิเคราะห์วิจัย

## 4. Feasibility and critical path

| Phase / dependency | Accountable existing roles | Evidence / risk control |
|---|---|---|
| Scope, policy and protocol decisions | BA/QA with Tech Lead, UX Lead and advisor | Scope record and research approval. Expert availability and rights are decision-critical |
| P0 study and content calibration | BA/QA and AI owner, with expert reviewers | Pilot materials, approved reference/anchor set, coverage and separately frozen holdout |
| Auth, privacy and Core workflow | Auth/RBAC, Interview/Worker, UX Lead | Role matrix and privacy lifecycle, atomic outbox/evaluation contract rehearsals, responsive UI |
| Cost, AI and quality gates | Tech Lead, Interview/Worker, BA/QA | Measured test evidence over approved budgets and targets |
| Proposal review and defense | Five-person team and advisor | Traceable approved scope, research protocol and known limitations |

ยืนยัน person-days ต่อบทบาทและ reviewer turnaround ก่อนล็อกแผน. ประเมินต้นทุน LLM ต่อ attempt จาก input/output units × applicable unit rates, ระบุ currency, retry and failure rates และแชร์ต้นทุนราย session ตาม ledger. ประมาณ scenario low/base/high จาก workload ที่บันทึกพร้อมคำนวณต้นทุน infra แยกต่างหาก. ราคาผู้ให้บริการ งบและ capacity จริงยังรออนุมัติ. หาก resource ตึง ให้ลด optional effort ก่อน และกลับไปทบทวน feasibility หากยังไม่มี experts หรือ approved data

**Capacity evidence to close AOD-08.** BA/QA records earliest/latest dates and available person-days per role for each dependency above. AI/BA record confirmed reviewer assignments, time per answer, availability and expected turnaround. Interview/Worker records assumed request and retry volumes and bounds known and uncertain spend by scenario. Tech Lead and team sign the critical path, maximum spend, fallback and acceptance owners. If capacity falls short, pause Optional activation first, then seek approval for a narrower question or study design while retaining the proposed Core. Hold real-data activity until its institutional and provider prerequisites are recorded. Dates, allocations and spend remain open.

## 5. Go/No-Go and ownership

คงบทบาทห้าคนจาก ROLE v1.2 / S Section 1.8. Tech Lead ดู architecture/AI/DevOps. UX/Frontend ดู responsive flow และ usability. Auth/RBAC ดู identity/privacy/governance. Interview/Worker ดู session, queue, ledger และ recovery. BA/QA ดู research coordination, RTM และหลักฐาน. Go/No-Go สำหรับ Core ใช้ signed intake and scope, verified content release, platform acceptance evidence, AI study plan and separate results when run, security review, cost caps and documented provider failure path. Optional Go ต้องมี Core regression checks, server authorization, cost headroom, documented impact และ team decision. เอกสารเสนอกรรมการอธิบาย committed candidate, Optional และ Future อย่างเปิดเผย

| Team sign-off | Advisor sign-off | Date |
|---|---|---|
|  |  |  |
