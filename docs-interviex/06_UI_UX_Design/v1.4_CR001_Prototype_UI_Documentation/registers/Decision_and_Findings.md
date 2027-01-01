# UX Lead decisions and outstanding findings

2027-01-01: UX Lead accepted the 22 recommendations overall. This is an internal design decision, not team/advisor approval, runtime evidence or closure. No Figma edits performed.

## Decisions
| ID | Topic | Accepted recommendation | Alternative considered | Status |
| --- | --- | --- | --- | --- |
| UI-D01 | Full project coverage vs release scope | Document all 43/24/33/100; R1 clickable core + minimum admin, planned/conditional/Stretch isolated concept. Accurate scope but requires classification. | only R1 (insufficient for project-wide requested) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D02 | Existing Figma structure | Reuse final registry/frames; old data preserved as archive; canonical node crosswalk before edits. Less rework, needs audit. | redesign from scratch (unnecessary) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D03 | Admin misclassification | Relabel advanced CMS, automatic DSR, advanced appeal queue R2; R1 minimum governance through authorized process/Seed/PR. Does not drop R1 controls. | keep full CMS R1 (scope change requires CR, not approve here) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D04 | Text-first access | No clickable R1 voice/mixed entry; isolated gated concept; denial on UI/API, Text remains allowed. | display unavailable preview purely descriptive if PM agrees; never enable | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D05 | Onboarding | Skip option; locked fundamental general SWE internship, only necessary user fields. Less personalization but no unapproved domain/PII. | broad roles/multi-level (future only) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D06 | Setup | Four categories, approved pool count, reduce/choose other, no automatic repeats/no quota deduction when cannot start. | auto-fill duplicates (contradicts FR07) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D07 | Draft and submission | Server-authoritative save/recovery; show unsynced, lookup existing job before retry, no duplicate submission. Values pending. | optimistic success before server acknowledgement (unsafe) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D08 | Evaluation states | Indeterminate real server state; queued/evaluating/retrying/terminal, null not 0. Useful honest feedback; no UX fake progress. | percentage/timer only if backend provides meaningful validated progress | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D09 | Results | Five dimensions, N/A reason, evidence quote, actionable next step, STAR only when applicable, provenance; no R1 radar. | four legacy dimensions or artificial total (conflicts) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D10 | History/appeal | Hide != erase; request export/erase via DSR; preserve original and labeled revision; appeal on eligible result with tracked status. | direct destructive actions without rights workflow (reject) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D11 | Consent | FR17 service notice + optional research purpose, withdrawal; contact opt-in FR18 R3 only; no real data prior approval. | combined consent (reject) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D12 | Authorization | All five roles represented, R1 deny Finance/Research, ownership/action/release/purpose/entitlement. Admin granular; no automatic raw access. | frontend-only hiding (reject) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D13 | Quota & cost | R1 server quantity/ledger; read cost vs edit quota; financial budget R2; unknown not zero. | show real payments/upgrade in R1 (reject) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D14 | R2 planned features | separately show Guest trial, difficulty, timer, grammar/examples, radar, bilingual, Cloud and governance expansion. | mix into R1 navigation (scope creep) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D15 | R3 and Native | sandbox-labelled flows, Finance separation, approved deidentified researcher export; native stretch only. | real money/prod research in preview (reject) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D16 | Responsive accessibility | 360–767/768–1279/≥1280 web, 2.2 AA target; test contrast/focus/labels/keyboard and mobile admin authorized behavior. | legacy breakpoints/desktop only (conflicts) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D17 | Visual design | keep current brand and components; restrained glass/motion + readable solid content, light/dark candidate; reduced motion. | wholesale restyle (extra scope; optional only) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D18 | Language/content | R1 Thai-first, Thai/English/mixed answers, Thai feedback with English terms; full bilingual R2, no misleading claims. | full bilingual R1 (not committed) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D19 | Validation/fixtures | design review with synthetic labeled cases; P0, SUS, runtime security/perf and research results separate pending. | invent pass or participant evidence (reject) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D20 | Deliverable/version | Internal Final v1.0 ready for review + sanitized Repository Edition; preserve open items; Markdown/PDF + trace tables and Figma review links. | claim fully approved without sign-off (reject) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D21 | Traceability/IDs | map old SC/flow/UXR and Figma R1 groups to UC + source row/TC; no renumbering baseline or fake test results. | use frame totals as coverage (misleading) | UX Lead accepted 2027-01-01 — team/advisor review open |
| UI-D22 | Publication/handoff | separate branch and docs-only PR; PM/BA/owners approve, Jira In Review after actual PR; Done per team criteria. | overwrite candidate files or merge before review (reject) | UX Lead accepted 2027-01-01 — team/advisor review open |

## Findings
| ID | Observation | Required remediation | Status |
| --- | --- | --- | --- |
| UI-AF01 | Legacy 4 dimensions vs current 5 | update derivative spec, check all Figma layers; open | Design direction accepted; actual remediation/evidence open |
| UI-AF02 | R1-labelled full CMS/editor and publishing | classify advanced UX as R2, basic seed/Git PR governance R1; high priority | Design direction accepted; actual remediation/evidence open |
| UI-AF03 | R1-labelled contact opt-in | FR18 R3; distinguish FR17 consent, use approved wording and only expose permitted routes; high priority | Design direction accepted; actual remediation/evidence open |
| UI-AF04 | Native/Voice concepts retained in old data | reserve isolated gate-labeled concepts; no R1 link | Design direction accepted; actual remediation/evidence open |
| UI-AF05 | History frames named Delete/Export | use hide/remove from history vs verified erase DSR; no instant direct export bypass; high priority | Design direction accepted; actual remediation/evidence open |
| UI-AF06 | Draft and reference nodes labelled final section | choose canonical node and link inventory; UI Draft not accepted | Design direction accepted; actual remediation/evidence open |
| UI-AF07 | Tablet/360px and real interactions not proven by frame names | test responsive three ranges, keyboard/focus and click paths; retain pending | Design direction accepted; actual remediation/evidence open |
| UI-AF08 | R1 minimal admin required, mobile Admin empty structural group | scope authorized responsive paths, not full CMS; verify which actions are desktop-first only with owner | Design direction accepted; actual remediation/evidence open |
| UI-AF09 | Setup availability, evaluation needs_review, appeals, quota guards | verify explicit states and linked routes; do not assume presence/absence from names alone | Design direction accepted; actual remediation/evidence open |
| UI-AF10 | Old SA screen IDs SC01–23 vs Figma R1-01...R1-31 | create crosswalk without renumbering historical docs; 23 screen groups ≠ final Figma frame count | Design direction accepted; actual remediation/evidence open |
| UI-AF11 | Research validation evidence remains open | Use labeled synthetic fixtures and obtain approved research evidence through UI-G08. | Design direction accepted; actual remediation/evidence open |
| UI-AF12 | No prototype playback, evidence or owner approval verified | no "tested/approved" claims; capture links, review log and evidence separately | Design direction accepted; actual remediation/evidence open |

## Owner gates
| ID | Owner role proposed | Required evidence | Status |
| --- | --- | --- | --- |
| UI-G01 | BA/QA + PM | confirm authoritative version and FR07/FR16/RBAC/RTM metadata conflicts; controlled amendment if needed | OPEN — not approved |
| UI-G02 | Auth/privacy + BA/QA | exact allowed profile fields, API auth/session expiry, recovery message, consent copy, data minimization; FR17 no consent bundling | OPEN — not approved |
| UI-G03 | Interview/Worker + Tech | draft save interval, TTL/storage/cancel, server states/code mapping/polling/retry limits/idempotency/length/timeout. Mark TBD; no invented values | OPEN — not approved |
| UI-G04 | AI/Tech + qualified expert/advisor | rubric weights/anchors/rounding, evidence schema, C01–C15/C12 compatibility and quality thresholds; no fake score | OPEN — not approved |
| UI-G05 | Auth/privacy + BA/QA | DSR SLA/retention/identity verification/export fields/deletion and role delegation; source not finalized | OPEN — not approved |
| UI-G06 | Admin owners/PM | R1 governance workflow/actions incl quota thresholds/read-vs-edit, appeal access/review, redaction, responsive admin scope; R2 expansion | OPEN — not approved |
| UI-G07 | PM/Advisor + relevant Voice owners | VG-01–08 development authorization and separate release acceptance; TC-004 deny stays active; R2-01 positive not activated | OPEN — not approved |
| UI-G08 | Research owner/advisor/institution | P0 target group evidence, ethics/IRB/consent, research recruitment and results; no fabricated test | OPEN — not approved |
| UI-G09 | Tech + QA | R1 performance/accessibility/availability/operational acceptance; documented tests real environment, not design frame names | OPEN — not approved |
| UI-G10 | Finance/Research owners + PM | R3 sandbox permissions & privacy approvals; concepts only; no actual payments/export | OPEN — not approved |
| UI-G11 | UX + QA | actual Figma preview links, frame version, click walkthrough, responsive/contrast/keyboard audit, issues/retest | OPEN — not approved |
| UI-G12 | PM/BA and advisor | public redaction, PR/Jira acceptance & advisor channel/sign-off; no private UX metrics, participant/raw data in repo | OPEN — not approved |
