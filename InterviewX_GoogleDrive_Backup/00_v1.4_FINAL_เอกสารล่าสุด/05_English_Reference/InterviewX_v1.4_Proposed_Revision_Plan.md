# InterviewX v1.4 Proposed Revision Plan

Status **PROPOSED**. Starts after Gate A authorization. Source IDs map to paths in the [inventory](InterviewX_v1.4_Document_Inventory.md). Finding and decision links are in the [audit](InterviewX_v1.4_Documentation_Audit.md) and [open decision register](InterviewX_v1.4_Open_Decision_Register.md).

## Sequence and exit evidence

| Order | Priority | Work package and dependencies | Proposed existing owner roles | Exit evidence |
|---|---|---|---|---|
| 1 | P0 | Freeze title, population and release table. Resolve F01/F03 and OD-01/02/07–10 with AOD-01/04/05. Preserve recorded history | BA/QA with team and advisor | Dated decisions and exact approved working sources, R1 and optional assignments |
| 2 | P0 | Refine full proposal from P and PBASE. Bound survey claims (F02) and agree objectives/method/limitations. Methods depend on eligibility, consent, expert capacity and OD-12 | BA/QA and AI owner with advisor | Thai proposal with English terms preserved, objective → RQ → method → evidence mapping and approved research guardrails |
| 3 | P0 | Consolidate competency, question bank, references, rubric, expert and evaluation protocol from V. Resolve F04/F05 with AOD-02/03 before thresholds/freeze | AI owner and BA/QA with experts/advisor | Applicability and scoring rules, asset/version and rights inventory, independent calibration and held-out plan, approval status |
| 4 | P1 | Version W and S, update MK and L against signed scope. Resolve F06/F07/F09/F13 and OD-05/06, AOD-06/10 | BA/QA and technical owners | Row-by-row change log, exact legacy crosswalk and acceptance, RBAC action/phase checks, intact workbook |
| 5 | P1 | Align A/ERD/API documentation with approved requirements and versioned AI states. Revise SEC retention/governance and Q/TC/RTM (F08–F11) | Tech Lead, Auth/RBAC, Interview/Worker and QA | Core ownership preserved, approved data boundary, measurable tests and required evidence |
| 6 | P1 | Confirm feasibility and defense logistics (F12). Use role-specific effort, dated dependencies, provider scenarios, budget, recruitment risk and contingency | Team lead and BA/QA | Feasible five-person critical path, approved scope gate criteria and labeled assumptions |
| 7 | P2–P3 | Update deployment docs only where diagram/release labels require it. Consider justified DataHub release handoff. Fold F16 into delivery guide | Architecture/DevOps and document owner | Matching environments/diagrams, optional integration decision and transparent enhancement table |

Workloads, costs, timelines and recruitment counts require real owner input. Confirm ethical/consent requirements before prospective research, lock held-out design before evaluation, and distinguish candidate document readiness from evidence collection and academic sign-off. Candidate-facing materials should use Thai for Thai originals and retain established English technical terminology.

## Deliverable decisions

| Proposed deliverable | Disposition after approval | Source / dependency |
|---|---|---|
| Project Proposal v1.4 Candidate | Update full proposal using existing Chapter 1 draft and legacy structure | P, PBASE, PW, D/O |
| SRS v1.4 Candidate | Update targeted sections, retain normative IDs and ownership | S, W, B |
| FR/NFR/RBAC v1.4 workbook | Create new copy with appended candidate sheets and dedicated change log | W, WB, decision register |
| Architecture diagrams | Update affected D01–D27 views, retain historical and deferred diagrams with release labels | A, I, ERD, documented contracts |
| Master Knowledge Pack | Refresh summary and links | MK, S, W |
| R1 Core Scope & Optional Enhancement Delivery Strategy | Rename candidate only, preserve ownership, sequencing and Go/No-Go gates | L, O |
| Research Methodology | Consolidate into proposal methods and protocol in V successor | P, V, advisor decisions |
| Competency Framework | Consolidate as competency table in V successor | V and expert validation |
| AI Evaluation and Rubric Specification | Consolidate as versioned sections in V successor, cross-reference in S | V, W FR08–11, API |
| Dataset and Knowledge Specification | Consolidate as asset and governance sections in V successor | V, A D26, FR04/34 |
| Expert Validation Plan | Consolidate in V successor and proposal summary | V Sections 1–4 and expert availability |
| DataHub Alignment Specification | Short paragraph in architecture/data documents. Defer standalone interface specification | H Section 10, DBP, AOD-09 |
| Testing Strategy and Test Plan | Targeted updates to Q and TC, retain test IDs | Q, TC, TEST0 |
| Requirements Traceability Matrix | Add live candidate RTM as workbook-compatible mapping or one existing-style companion | W, RBASE, RTM, TC |
| Security and Privacy Documentation | Targeted updates and approved data-flow links | SEC, A, W |
| Project Feasibility and Risk Assessment | Consolidate in delivery strategy/roadmap and proposal summary | L, FEAS, COST, ROLE |
| Deployment and Infrastructure Documentation | Revise only scope/deferred labeling and test environment documentation | DEV, A D14–D17 |
| Committee Defense Preparation | Update PRSLIDE structure with approved scope and evidence language | PRSLIDE, P, V, readiness |
| Document Change Log | One change log for the release, workbook log for cell-level detail | Existing v1.3 change log and W |
| Open Decision Register | Carry forward status, evidence and approval dates | O and audit register |

## Workbook preservation and verification

Copy W to a new candidate file preserving all 17 tabs. Nine `ORIGINAL_*` sheets and eight working sheets are source history. Append candidate sheets following the `REVISED_*` family with an explicit version suffix and an explicit status column. Record ID, sheet, cell range, previous value, proposed value, change type, reason, impact and approval in the candidate Change Log. W already uses a color legend in rows 3–7 with status labels and a formula-driven summary. Preserve established styles and document any extension. If a new palette is approved, use green added, yellow modified, orange deferred, red deprecated/out of scope, purple pending, and blue clarification/traceability. Keep text labels as the authoritative changes.

Compare original and copied sheet names/order, formulas, cell values/styles, references, merges, filters, freeze panes, validation, conditional formats and workbook structure. W `REVISED_FR!A8:N51`, `REVISED_NFR!A8:N32` and `REVISED_RBAC!A8:S41` have explicit filters and freeze pane B9. `CHANGE_SUMMARY!B9:E17` has 36 formulas. The original cached data contained no Excel error-type cells on inspection and audit did not recalculate. After revision recalculate with an Excel-compatible engine, compare totals by category and denominator against independently counted rows, test inserts and worksheet references, retain overlapping flags as separate totals, and inspect the rendered sheets and candidate-only highlights.

## Release review

Verify all references resolve from the repository with current version labels. Compare IDs and deprecations to original rows. Check R1 FR/NFR/RBAC against Owner, Release, criteria, test method/ID, expected result and evidence. Keep controlled-load, hosted-model measurements, usability and study results distinct. Label approved decisions and pending empirical questions in the defense materials. Archive approvals with the exact versions and revisit status using READY, CONDITIONALLY READY, NOT READY or BLOCKED.

**Approval Gate A** remains pending until the user gives explicit authorization. This plan records proposed changes for review.
