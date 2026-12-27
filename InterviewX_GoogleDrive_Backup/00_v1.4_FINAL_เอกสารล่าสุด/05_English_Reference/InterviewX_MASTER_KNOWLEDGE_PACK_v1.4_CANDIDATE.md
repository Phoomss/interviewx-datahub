# InterviewX — Master Knowledge Pack v1.4 Candidate

**CANDIDATE / PENDING TEAM AND ADVISOR APPROVAL.** คู่มือสรุปสืบต่อ MK v1.3 DRAFT. ใช้ authoritative locators ใน [Gate A inventory](InterviewX_v1.4_Document_Inventory.md). Stage 2 direction แบบ internship-first มีบันทึกใน G/O. Formal rebaseline sign-off ยังว่าง. ขั้นนี้ได้รับอนุญาตให้เสนอแก้ไขเอกสารแบบมีเงื่อนไข

## 1. Product direction and release

InterviewX เป็นเครื่องมือฝึกสัมภาษณ์และเรียนรู้. Proposed R1 specialization คือ General Software Developer Internship — Fundamental Level. การจำแนก P0, R1, Optional และ Future ใช้ [Delivery Strategy Section 1](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE.md#1-เส้นทางส่งมอบ-p0-และ-r1). Native Mobile ตาม recorded D-M01 R2 remains Future Work for R1, pending formal replacement. R1 อยู่บน Responsive Web และเสนอ Thai/English/mixed answers กับ Thai-default feedback. Full Bilingual UI และ Guest Trial เป็น Optional. ผลคะแนนใช้ได้ในบริบทการฝึกและขอบเขตการศึกษา

**Version record.** This pack, Chapter 1, SRS, architecture, methodology, delivery strategy, testing and the candidate workbook are the v1.4 Gate B working set. The repository's v1.3 index and Gate A source aliases identify working or historical references. The [Open Decision Register](InterviewX_v1.4_Open_Decision_Register.md) records current closure requirements.

## 2. Evidence and research

[Chapter 1 Candidate](InterviewX_Research_Proposal_Chapter1_v1.4_CANDIDATE.md) ใช้ผลสำรวจทั่วไป 102 รายพร้อมเงื่อนไข missing and contact permissions. Focused internship research ยังเป็นแผน. [Research Methodology, AI & Dataset](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE.md) ระบุ competency baseline, QBank release evidence, scoring, study arms A/B/C, independent experts, privacy, frozen holdout and limitations. ข้อเสนอ 0–100 ใช้เฉพาะเกณฑ์ applicable ที่มีน้ำหนักและข้อมูลครบ. Outputs with no reliable aggregate have explicit status and null score

## 3. Requirements, security and traceability

[SRS](InterviewX_SRS_v1.4_CANDIDATE.md) ควบคุมคำอธิบาย candidate behavior, RBAC, security/privacy และ NFR reconciliation. [Workbook](InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE.xlsx) เก็บ 43 FR/24 NFR/33 RBAC source rows ใน candidate views, scope และ RTM. NFR02 quality/evidence, NFR06 cost accountability with FR32 audit linkage, และ NFR04/NFR22 separate load/hosted metrics เป็น candidate resolutions. [Testing and RTM](InterviewX_Testing_and_Traceability_v1.4_CANDIDATE.md) กำหนด expected evidence and owners. Cost access permissioned System Admin; Finance and researcher roles remain Future. Ordinary service authorization does not authorize research reuse

The candidate workbook's suffixed tabs carry active proposals. Its unsuffixed working views and historical `CHANGE_SUMMARY` preserve prior evidence. FR14 export is proposed via FR35, and the proposed result/version bridge and owner checks are in the linked architecture and testing sections.

## 4. Architecture and technical ownership

[Architecture diagrams, contract and logical model](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE.md) คง Next.js/NestJS/FastAPI/PostgreSQL/Redis-BullMQ, HTTP boundary, asynchronous evaluation, outbox, idempotency, retries and versioned outcomes. DataHub optional offline handoff requires an approved release and does not become a runtime dependency. คง ownership ตาม ROLE v1.2, [Delivery Strategy Sections 4–5](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE.md#4-feasibility-and-critical-path) และ Proposal Section 1.8. Scope, contract, research and policy approvals อยู่ใน [Remaining Open Decisions](InterviewX_v1.4_Remaining_Open_Decisions.md)

| Team sign-off | Advisor sign-off | Date |
|---|---|---|
|  |  |  |
