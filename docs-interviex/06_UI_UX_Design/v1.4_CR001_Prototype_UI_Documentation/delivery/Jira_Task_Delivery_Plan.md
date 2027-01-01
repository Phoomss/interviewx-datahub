# Jira and GitHub delivery plan — DP v1.0

**Existing Jira task:** Design Interactive Prototype & UI Documentation (actual issue key TBD). Do not create duplicate.

**Status**. Repository Edition v1.0 is ready for documentation review. Playback, finding remediation, owner gates and required approvals remain open. Keep the Jira task open for interactive acceptance.

## Delivery steps
| Step | Action | Evidence / completion |
| --- | --- | --- |
| DP-01 | Pinned baseline recheck | Source blobs, workbook 43/24/33/100, decision register |
| DP-02 | IA, role/release and interaction specs | Design docs and traceability; old SC crosswalk still review |
| DP-03 | Design system baseline | Actual named sections, semantic contract; verify token values |
| DP-04 | Reconcile Figma | Relabel/isolate advanced CMS, contact, future; verify history/5 dimensions; mobile admin scope |
| DP-05 | Playback P01–P12 | Actual prototype links, version and review findings; fixes and retest |
| DP-06 | UI docs and row traceability | 100 source + 100 RTM, original PLANNED preserved |
| DP-07 | Publication clearance | Repository Edition, checked report, no private material, relative links |
| DP-08 | Team handoff | Push branch, actual PR, Jira evidence, reviewer approval and Done criteria |

## Target repository
Base: `docs/v1.4-proposal-readiness` (fetch and recheck HEAD before work). Proposed branch: `docs/ui-prototype-cr001-v1.0` (check existing branch). Location: `docs-interviex/06_UI_UX_Design/v1.4_CR001_Prototype_UI_Documentation/`; append discovery link to parent README without rewriting historical material. Do not touch authoritative candidate documents, code or SA delivery.

## PR
Title: `docs(ui-ux): deliver CR-001 prototype and UI documentation v1.0`

Description: Adds release-specific IA, role access, screen/state and interaction specification, design system, source-row traceability and Figma inventory. Verified S09 workbook 43 FR, 24 NFR, 33 RBAC, 100 RTM (all PLANNED); R1 Text-First preserved. UX Lead accepted 22 design directions. Playback, Figma reconciliation, owner review and publication clearance status must reflect actual evidence when opened. Request PM/BA/QA, Auth, Worker, AI/Tech, UX, privacy and relevant admin owners.

## Jira description (copy after actual PR exists)
**Objective:** Deliver project-wide interactive prototype and UI documentation against InterviewX v1.4 CR-001. R1 Text-First responsive web + minimum governance, R2 planned/conditional Voice, R3 sandbox/research and Native stretch isolated.

**Evidence:** [actual PR URL]; [commit SHA]; [actual view-only prototype URL and version]; [repository path]; [review log]; [remaining gates and accepted deferrals]. Baseline verification 43 FR/24 NFR/33 RBAC/100 PLANNED RTM. No runtime or advisor pass claimed.

Acceptance criteria:
- [ ] Source baseline and release scope verified, full row dispositions; no unauthorized scope changes.
- [ ] R1 core and minimum governance prototype paths actually played; negative/denied/error/restore flows; future isolated.
- [ ] Reconciled five dimensions, consent, history/DSR, CMS and responsive admin scope, owner evidence.
- [ ] Screen/state/design-system specifications, responsive/accessibility review and actual retest evidence.
- [ ] Cleared repository edition, checked PDF/links, docs-only PR; interested owners review.
- [ ] Jira references actual PR/commit/Figma/version/evidence; PM accepts closure.

Move In Review only after actual PR and shareable prototype review link exist (or team explicitly agrees documentation-only review); Done only per team workflow. Advisor documentation: separately provide Chapter 3 selected figures and rationale, rights-cleared, actual review outcomes; never infer advisor sign-off from PR merge.
