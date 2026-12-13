# InterviewX — Scope Rebaseline & Release Mapping (v1.3 DRAFT)

> **สถานะเอกสาร:** **DRAFT / PROPOSED — PENDING FINAL BASELINE APPROVAL**  
> **อ้างอิง:** [InterviewX_Stage2_Direction_Alignment.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_Stage2_Direction_Alignment.md) และ [InterviewX_FR_NFR_RBAC_v1.3_SCOPE_REBASED_DRAFT.xlsx](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/03_Product_Direction_Rebaseline_v1.3/InterviewX_FR_NFR_RBAC_v1.3_SCOPE_REBASED_DRAFT.xlsx)

---

## 1. Core MVP — R1 Proposal (`Software Developer Internship`)

### 1.1 User & Platform
- Responsive Web Application (`FR15`: Desktop, Tablet, Mobile Browser — ไม่รวม Native Mobile)
- Authentication and Authorization (`FR01`, `NFR19`)
- User Profile & Interview Goal / Career Context (`FR02`: Software Developer Intern)
- Interview History (`FR14`)

### 1.2 Interview System
- Software Developer Internship Interview Setup (`FR37`)
- Text-based Mock Interview (`FR05`)
- 4 ประเภทคำถาม (`FR04`): General, Behavioral, Situational, Fundamental Technical
- Interview Session Management, Answer Submission & Session Recovery (`FR33`)

### 1.3 AI Evaluation & Knowledge Management
- Rubric-based Evaluation 5 มิติ (`FR08`): **Relevance, Structure, Logic, Completeness, Technical Correctness** (อิง Reference Knowledge; ตัด Confidence/Personality ออก)
- STAR Guidance สำหรับคำถามที่เหมาะสม + Evidence-based Feedback + Actionable Suggestions (`FR11`)
- Structured AI Output Validation (Pydantic) & Model / Prompt / Rubric Version Tracking (`NFR21`)
- Question & Knowledge Management (`FR34`): Domain-specific Question Bank, Reference Knowledge, Expected Concepts, Question/Rubric Versioning, Expert Review Status, Source Attribution

### 1.4 Admin, Governance, Security & AI Cost Management
- Admin Management (Questions, Rubrics, Users, RBAC, Audit Log `FR32`, AI Config, Failure Handling `FR36`, Retry/Idempotency, Appeal, PDPA/Privacy `FR17, FR35`)
- **AI Cost Management (`FR38`, `NFR06`) — คงไว้ใน Core MVP เสมอ (ห้าม Defer):**
  - Token Usage Tracking, AI Cost per Request, AI Cost per Session, AI Model & Provider Tracking, Usage Limits / Quota, Retry Cost Monitoring, Basic Admin Cost Monitoring

---

## 2. Should / Secondary Features (Effort & Dependency Assessment — Part 2.2)

| Feature | Requirement ID | Effort | Dependency | ข้อเสนอใน v1.3 DRAFT |
|---|---|---|---|---|
| **STAR Guidance Enhancement** | `FR11` (Basic) / `FR12` (Examples) | Low–Med | `FR08, FR34` | Basic STAR Guidance ใน R1; Sample Answers (`FR12`) คงไว้ R2 |
| **Timed Interview / Pressure Mode** | `FR06` | Low | `FR05` | ทำเฉพาะ Frontend Timer อย่างง่ายใน R1 หากไม่กระทบ Critical Path (`OD-07`) |
| **Difficulty Selection** | `FR03` | High | Multi-level Rubrics | แนะนำเลื่อนไป **R1.x / R2** เพื่อลดภาระ Rubric Validation ใน R1 (`OD-08`) |
| **Basic Progress Summary** | `FR13` (Basic) | Low–Med | `FR14` | พิจารณาใส่ใน R1 หลัง History เสร็จ; Advanced Dashboard คง R2 (`OD-09`) |
| **Guest Trial** | `RBAC Guest` | Medium | `FR38` (Quota) | จำกัด 1 Trial Question + Rate Limit หลัง `FR38` พร้อม (`OD-10`) |
| **Additional Practice Modes** | `FR16` | Med–High | `FR05-V` | คงไว้ **R2** |

---

## 3. Proposed Release Rebaseline Mapping (`P0 / R1 / R1.x / R2 / R3 / Bonus`)

| Original Release | Proposed Release | Requirement IDs | Change Status | Reason | Impact | Approval Status |
|---|---|---|---|---|---|---|
| *(Pre-R1)* | **P0 — Discovery & Research Validation** | Focused User Research, Expert Contact, QBank/Rubric Validation | `ADDED` | Survey `n=102` ไม่ได้พิสูจน์ Software Intern โดยตรง | ลดความเสี่ยงออกแบบผิดกลุ่ม | `PENDING APPROVAL` |
| **R1** | **R1 — Focused Internship MVP** | `FR01, FR02, FR04, FR05, FR08, FR11, FR14, FR15(Web), FR17, FR32–FR38` + `NFR01–08,12,19–24` | `REDUCED / MODIFIED / ADDED` | โฟกัส Software Developer Intern + AI Cost Tracking | ควบคุม Scope & Budget ได้ | `PENDING APPROVAL` |
| **R1 / R2** | **R1.x — Career-stage Expansion** | Entry-level Dev, IT/SW Admission, `FR03` | `DEFERRED` | ต้องผ่าน Content & Rubric Validation แยกต่างหาก | ป้องกัน Scope Creep ใน R1 | `PENDING APPROVAL` |
| **R2** | **R2 — AI & Comm. Enhancement** | `FR05-V, FR05.1, FR07, FR09, FR10, FR12, FR13(Adv), FR16` | `DEFERRED` | Voice, STT, WPM/Pause/Filler, English for IT, Adv Dashboard | รอ R1 Text เสถียรก่อน | `PENDING APPROVAL` |
| **R3** | **R3 — Platform & Business Expansion** | `FR18, FR18.1, FR19–FR31, FR32.1` + `NFR10–17` | `DEFERRED` | Subscription, Payment, Research Portal, Analytics | แยก Independent DBs ใน R3 | `PENDING APPROVAL` |
| **R1 / R2** | **Bonus / Optional** | `FR15-M` (Native Mobile React Native/Expo) | `DEFERRED` | ไม่ให้ Native Mobile บล็อก Main Roadmap | Responsive Web ใช้ได้ทันที | `PENDING APPROVAL` |
