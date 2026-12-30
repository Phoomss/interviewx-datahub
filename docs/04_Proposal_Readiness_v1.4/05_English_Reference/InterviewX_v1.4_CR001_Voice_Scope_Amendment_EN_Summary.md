# InterviewX v1.4 CR-001 CANDIDATE — Controlled Voice Scope Amendment Companion (English Reference)

| Metadata | Details |
|---|---|
| **Document ID** | `IX-v1.4-CR001-EN-COMPANION` (Expanded English Reference Edition) |
| **Status** | `CR-001 TEAM APPROVED (2026-12-30) · PENDING ADVISOR SIGN-OFF` *(Team 5/5 reviewed & approved on 2026-12-30)* |
| **Baseline Reference** | InterviewX `v1.4 FINAL` (20 original English reference files in `05_English_Reference/` preserved untouched) |
| **Product & Research Strategy** | **`Text-First, Voice-Ready`** (Controlled Scope Amendment — NOT a Full Project Rebaseline to `v1.5`) |
| **Change Coordinator** | Narongsak Poomprasert (`674259009` — Project Manager & Tech Lead) |
| **Date** | 2026-12-30 |

---

## 1. Purpose, Governance & Baseline Protection Rules

This English companion synchronizes `05_English_Reference/` with **`CR-001` (Controlled Voice Scope Amendment)** without modifying or overwriting any of the 20 original English reference documents or the Thai `FINAL` baseline.

### Core Principles of `CR-001` (`Text-First, Voice-Ready`)
1. Text-Based Mock Interview (`FR05`, `FR16 Text Mode`) and Text-Based AI Rubric Evaluation (`RQ1–RQ3`) remain the core product and primary research scope.
2. Voice-Based Interview remains on the `R2` roadmap (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18, UC05, R2-01`) as a **`R2 Conditional Enhancement`**, **not** an automatic delivery commitment.
3. Voice development and activation require passing the two-tier **Voice Readiness Gate** and obtaining formal authorization (`GO / NO-GO / PARTIAL GO`).
4. If the Gate decision is `NO-GO`, Voice is deferred to a Future Release without impacting `Gate R2`, `Gate R3`, or primary research success (`RQ1–RQ3`).
5. **Baseline Protection:** No Requirement IDs (`43 FRs / 24 NFRs / 33 RBAC / 100 RTM`), Use Case IDs (`UC01–UC11`), Test Case IDs (`TC-001`–`TC-025`, `AI-C01`–`GOV-C01`, `R2-01`–`R3-04`), Target Users (`General Software Engineer Internship — Fundamental Level`), Research Objectives (`1.2.1–1.2.3`), Core Technology Stack, or 5-member Dual Leadership responsibilities are changed. No full `v1.5` rebaseline is triggered, and no source code or database schema is modified.

---

## 2. Reconciled Requirements Inventory & Delivery Commitment (`First-Delivery Counting Rule`)

Verified directly from `REVISED_FR_V1_4` (Rows 9–51 = 43 FRs) using the **First-Delivery Counting Rule** (each FR counted once in its first delivery release; `R2` extensions of `R1` FRs are not double-counted):

### 2.1 Commitment Summary (Reconciling Legacy `17/10/15` vs Verified `17/9/16`)

| Classification | Verified Count | Breakdown / Notes |
|---|---:|---|
| **R1 Core Committed** | **17** | `FR01, FR02, FR04, FR05 (Text), FR07 (Basic), FR08, FR11, FR14, FR15 (Responsive Web), FR17, FR32, FR33, FR34, FR35, FR36, FR37, FR38 (R1 Quota)` |
| **R2 Planned Enhancement (Non-Voice)** | **5** | `FR03, FR06, FR09, FR12, FR13` *(plus R2 planned extensions of `FR07 [Adv], FR34/35/36 [Admin UIs], FR38 [Cloud Budget], UC01 [Guest Trial], NFR07 [Bilingual UI]`)* |
| **R2 Conditional Enhancement (Voice)** | **4** | `FR05-V, FR05.1, FR10, FR16 (Voice/Mixed portion)` |
| **R3 Planned Enhancement (Sandbox & Research)** | **16** | Research (`FR18, FR18.1, FR32.1`) + Commercial Payment Gateway Sandbox (`FR19–FR31`) |
| **1-Year Roadmap Inventory** | **42** | `17 + 9 (5 Planned + 4 Conditional) + 16 = 42 FRs` *(reconciles the legacy `17/10/15` typo in Decision Pack & Final Validation Report)* |
| **Planned Non-Conditional Delivery** | **38** | `17 (R1) + 5 (R2 Planned) + 16 (R3 Planned)` |
| **Maximum 1-Year Delivery with Activated Voice** | **42** | `38 (Planned) + 4 (Activated Conditional Voice)` |
| **Future / Stretch Bonus (`OD-02`)** | **1** | `FR15-M` (Native Mobile — outside 1-year commitment; total workbook inventory = **43 FRs**) |

### 2.2 Complete 43-FR Inventory & CR-001 Classification Table

| Excel Row | FR ID | First-Delivery Release | R2 Planned Extension | CR-001 Delivery Classification | Activation Condition |
|---:|---|---|---|---|---|
| 9 | `FR01` | R1 | — | Core Committed (R1) | Always Active in R1 |
| 10 | `FR02` | R1 | — | Core Committed (R1) | Always Active in R1 |
| 11 | `FR04` | R1 | — | Core Committed (R1) | Always Active in R1 |
| 12 | `FR05` | R1 | — | **Core Committed (R1 — Text Interview)** | Always Active in R1 (`CR-001` Preserved) |
| 13 | `FR08` | R1 | — | Core Committed (R1) | Always Active in R1 |
| 14 | `FR11` | R1 | — | Core Committed (R1) | Always Active in R1 |
| 15 | `FR14` | R1 | — | Core Committed (R1) | Always Active in R1 |
| 16 | `FR15` | R1 | — | Core Committed (R1 — Responsive Web) | Always Active in R1 |
| 17 | `FR17` | R1 | — | Core Committed (R1) | Always Active in R1 |
| 18 | `FR32` | R1 | — | Core Committed (R1) | Always Active in R1 |
| 19 | `FR33` | R1 | — | Core Committed (R1) | Always Active in R1 |
| 20 | `FR34` | R1 | Admin CMS UI | Core Committed (R1) + Planned (R2 UI) | Active R1; R2 UI after Gate R1 |
| 21 | `FR35` | R1 | Auto DSR UI | Core Committed (R1) + Planned (R2 UI) | Active R1; R2 UI after Gate R1 |
| 22 | `FR36` | R1 | Appeal Queue UI | Core Committed (R1) + Planned (R2 UI) | Active R1; R2 UI after Gate R1 |
| 23 | `FR03` | R2 | — | Planned Enhancement (R2) | Gate R1 Passed |
| 24 | **`FR05-V`** | **R2** | — | **Conditional Enhancement (R2 Voice)** | **Voice Readiness Gate (`VG-01`..`VG-08`) & Approval** |
| 25 | **`FR05.1`** | **R2** | — | **Conditional Enhancement (R2 Voice)** | **Voice Readiness Gate (`VG-01`..`VG-08`) & Approval** |
| 26 | `FR06` | R2 | — | Planned Enhancement (R2) | Gate R1 Passed |
| 27 | `FR07` | R1 (Basic) | R2 (Advanced) | Core Committed (R1) + Planned (R2) | Active R1; R2 after Gate R1 *(counted once in R1)* |
| 28 | `FR09` | R2 | — | Planned Enhancement (R2) | Gate R1 Passed |
| 29 | **`FR10`** | **R2** | — | **Conditional Enhancement (R2 Voice — Speech Metrics Retained)** | **Voice Readiness Gate (`VG-01`..`VG-08`) & Approval** |
| 30 | `FR12` | R2 | — | Planned Enhancement (R2) | Gate R1 Passed |
| 31 | `FR13` | R2 | — | Planned Enhancement (R2) | Gate R1 Passed |
| 32 | **`FR16`** | **R2** | — | **Conditional Enhancement (R2 Voice/Mixed) / Core Text Preserved** | **Text: Core Committed; Voice/Mixed: Voice Readiness Gate** |
| 33–48 | `FR18, FR18.1, FR19–31, FR32.1` | R3 | — | Planned Enhancement (R3) | Gate R2 Passed |
| 49 | `FR15-M` | Stretch | — | Future / Stretch Bonus (`OD-02`) | Post R1–R3 & Research + Written Approval |
| 50 | `FR37` | R1 | — | Core Committed (R1) | Always Active in R1 |
| 51 | `FR38` | R1 (Quota) | R2 (Cloud Budget) | Core Committed (R1) + Planned (R2 Cloud) | Active R1; R2 Cloud after Gate R1 |

### 2.3 Special Governance Rules & NFR / RBAC / RTM Reconciliation
- **`FR16` Split-Condition Rule:** Text mode remains **Core Committed** (`FR05` / R1 default & guaranteed `Text Fallback`); only Voice and Mixed mode switching is `R2 Conditional Enhancement`.
- **`FR10` Speech Metrics Retention:** `FR10` (`WPM`, pauses, filler words — strictly excluding personality/confidence inference) is retained in the `R2` Conditional Inventory under `CR-001`. Deferring Speech Metrics to Future Features requires a separate Project Owner–approved CR.
- **`NFR18` (Audio Isolation) & `NFR09` (Retention):** Out of `24` NFRs, `23` are unaffected by Voice gating (`NFR09` adds a cross-reference separating R1 text from conditional R2 audio); `NFR18` (Private Object Storage + blocking `Researcher` raw audio download) applies **only when Voice is activated**.
- **RBAC (`33` rows):** Voice rows (`FR05-V, FR05.1, FR10, FR16`) enforce `Deny-by-Default` in R1 and while Voice is `NOT ACTIVATED` (preserving Text access for `Registered User` on `FR16`).
- **RTM (`100` rows):** All `100` rows remain `PLANNED` (zero fabricated `PASSED` statuses). Execution Applicability distinguishes `NOT ACTIVATED` (`R2-01` until Gate `GO`) while keeping **`TC-004` (RBAC Deny Voice Routes)** active and mandatory.
- **Proposed Future Features *(not approved in Baseline)*:** Real-Time AI Voice Conversation, Advanced Voice Interaction, Multimodal Interview, Video-Based Interview, Multi-Job Expansion.

---

## 3. Multi-Domain Change Impact Summary

| Domain | Impact Level | Key Verified Conclusions |
|---|---|---|
| **Research** | **Low (Protective)** | Objectives (`1.2.1–1.2.3`), `RQ1–RQ3`, 50-question bank (`C01–C15`), 5-dim rubric, and `DataHub` (`Dev/Calib/Holdout`) are untouched. `Research Methodology Section 1.3` adds `Text-First Research Boundary`, `STT-related Threats to Validity`, and separation of Voice results from Text baselines. |
| **Architecture** | **Low (Non-breaking)** | `internal-evaluation.openapi.yaml` has 0 Voice references; `001_core.sql` defaults `mode` & `answer_type` to `'text'` with optional `privacy.audio_objects` and `evaluation.speech_metrics`; `public-v1.openapi.yaml` isolates `/voice/uploads` under tag `Voice-R2`. Text Pipeline has **zero STT dependency**. |
| **Testing** | **Medium** | All TC IDs preserved (`TC-001`–`TC-025`, `AI-C01`–`GOV-C01`, `R2-01`–`R3-04`). `Gate R2/R3` no longer fail if Voice is `NO-GO`; `TC-004` Deny check stays mandatory. |
| **Security & Privacy** | **Low–Medium (Protective)** | Eliminates biometric/audio storage risk in R1; requires `FR05.1` opt-in/TTL, `NFR18` private storage, and `AOD-07` ethics clearance before real audio collection in R2. |
| **Team Continuity** | **None–Medium** | Active Sprint 1–2 work (`InterviewX_Chapter_2_3_Sprint_Plan_TH.md`, Ch.2–3, R1 Figma prototype, R1 Backend) proceeds uninterrupted with zero reassignment. |

---

## 4. Proposed Two-Tier Voice Readiness Gate (`PROPOSED CRITERIA — PENDING APPROVAL`)

*(No unapproved numeric MAE/ICC/WER/CER thresholds are introduced.)*

### Tier 1 — Development Authorization Gate (`VG-01`–`VG-08`, before committing Voice to an R2 Sprint)
- `VG-01`: R1 Core Functional Requirements pass Acceptance Testing (`TC-001`–`TC-024`, `Gate R1`).
- `VG-02`: AI Evaluation passes approved quality criteria.
- `VG-03`: Evidence of expert evaluation / calibration exists per research plan.
- `VG-04`: Zero Critical (`S1`) defects blocking core system operation.
- `VG-05`: STT passes feasibility evaluation for Thai, English, and technical terminology (code-switching).
- `VG-06`: Security, privacy, audio retention (`FR05.1`), `NFR18` storage isolation, and deletion controls (`AOD-07`) are ready.
- `VG-07`: Sufficient schedule, team capacity, budget, and infrastructure remain without crowding R2 Planned, R3, or primary research.
- `VG-08`: Formal approval is obtained per project governance (PM & Tech Lead, Team, and Advisor).

### Tier 2 — Release Acceptance Gate (before enabling Voice Feature Flag for end users)
- `R2-01` passes all positive/negative tests (including mandatory Transcript Confirmation and Text Fallback); `FR05.1`/`NFR18` TTL deletion & ACL verified; 100% R1 Text Regression passed; `FR38` Cloud budget guard verified; Release Sign-off recorded.

### Gate Decision Outcomes
- **`GO`**: Authorize `R2` Conditional Voice entry into R2 development/release per approved scope.
- **`NO-GO`**: Defer Voice to a Future Release; keep `/voice/*` denied (`TC-004` active) and proceed with R2 Planned, R3, and `RQ1–RQ3`.
- **`PARTIAL GO`**: Authorize a defined Voice subset only after specifying exact requirements, dependencies, security controls, and acceptance criteria with formal approval.

---

## 5. Crosswalk: Preserved English Baseline (20 Files) ↔ Thai `CR001_CANDIDATE` (10 Files)

| Preserved English Reference (`05_English_Reference/`) | Corresponding Revised Thai Candidate (`07_CR001_CANDIDATE_TH/`) | Alignment Note under `CR-001` |
|---|---|---|
| `InterviewX_v1.4_Decision_and_Approval_Pack.md` | `InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md` | Reconciled `17/9/16 = 42` + Section 5 `CR-001` pending sign-off |
| `InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE.md` | `..._Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md` | `38 Planned + 4 Conditional Voice` + Two-Tier Voice Gate |
| `InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE.xlsx` | `InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` | Option A `#E1BEE7` Conditional + `I:K` / `L:N` / `J:L` columns + `CHANGE_LOG` R109–115 |
| `InterviewX_Research_Proposal_Chapter1_v1.4_CANDIDATE.md` | `InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md` | `Sections 1.2–1.3` preserved verbatim; `Sections 1.5–1.9` updated to `Text-First, Voice-Ready` |
| `InterviewX_SRS_v1.4_CANDIDATE.md` | `InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md` | `FR05-V/05.1/10/16`, `NFR18`, `UC05`, RTM `Section 8` marked Conditional |
| `InterviewX_Architecture_Diagrams_v1.4_CANDIDATE.md` | `InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md` + SVG | Dashed `R2 CONDITIONAL` annotations added without redraws |
| `InterviewX_Testing_and_Traceability_v1.4_CANDIDATE.md` | `InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md` | `NOT ACTIVATED` for `R2-01`; `TC-004` Deny active; Gate R2/R3 updated |
| `InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE.md` | `InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md` | Added `Section 1.3` Text-First Research Boundary & STT Threats to Validity |
| `InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE.md` | `InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md` | Synced last to reflect upstream Candidate documents |
| *(Thai-English Glossary — TH folder)* | `InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md` | Added all 11 CR-001 governance terms |

---

## 6. Standardized CR-001 English Glossary Terms (11 Terms)

| Term | Definition under `CR-001` |
|---|---|
| `Text-First` | Text-based mock interview and evaluation (`FR05`, `RQ1–RQ3`) form the core baseline independent of Voice/STT. |
| `Voice-Ready` | Architecture, SQL (`mode DEFAULT 'text'`, optional `audio_objects`/`speech_metrics`), and OpenAPI (`Voice-R2`) support Voice additively without refactoring Core. |
| `Committed Scope` | R1 Core requirements (`17 FRs`) unconditionally committed for delivery. |
| `Planned Enhancement` | R2/R3 non-Voice enhancements (`5 R2 + 16 R3 = 21 FRs`) on the 1-year roadmap. |
| `Conditional Enhancement` | R2 Voice requirements (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`) gated by `Voice Readiness Gate`. |
| `Future Feature` | Post-commitment items (`FR15-M` Stretch Bonus + unapproved Proposed Future Features). |
| `Change Request` | Controlled modification proposal (`CR-001`) requiring impact analysis and formal sign-off. |
| `Controlled Scope Amendment` | Surgical scope/status adjustment preserving Baseline `v1.4` without a full `v1.5` rebaseline. |
| `Voice Readiness Gate` | Two-tier `GO / NO-GO / PARTIAL GO` checkpoint (`VG-01`–`VG-08`). |
| `Activation Condition` | Prerequisite gate or feature-flag condition required before enabling a Conditional item. |
| `Text Fallback` | Guaranteed fallback to text submission (`FR05`) when Voice is inactive (`NOT ACTIVATED`), `NO-GO`, or STT fails. |
