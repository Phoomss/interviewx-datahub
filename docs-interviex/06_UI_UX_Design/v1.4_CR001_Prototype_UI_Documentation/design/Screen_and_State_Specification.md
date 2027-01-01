# Screen and state specification

Logical group IDs are new crosswalk identifiers, not replacement for original SC01–23 or Figma R1-xx naming. Exact historical SC mapping not independently re-imported; use SA-04/05 when available for crosswalk verification. Frame links in inventory are existing candidates, not proof of matching visual content.

| Group | UI intent | Desktop | Mobile |
| --- | --- | --- | --- |
| PUB | Landing, service notice, sign-up/sign-in. No R1 guest practice. | withheld | withheld |
| AUTH | Login/signup, verify, forgot/reset, invalid/expired/revoked, logout. | withheld | withheld |
| ONB | Optional profile setup, skip, fixed fundamental general SWE internship. | withheld | withheld |
| HOME | New/returning, recent session, resume; server quota and connectivity. | withheld | withheld |
| SETUP | Four categories, number, pool, review/start, insufficient pool; no duplicates. | withheld | withheld |
| ROOM | Text input, autosave, offline, restore, validation, review/submit, evaluation states. | withheld | withheld |
| RESULT | Five dimensions, evidence, N/A reason, null vs zero, provenance; eligible appeal. | withheld | withheld |
| HIST | Own history, filter, hide, verified DSR export, no false erase. | withheld | withheld |
| PRIV | Profile, service notice, optional research consent, withdraw, DSR tracking. | withheld | withheld |
| ADMIN | R1 minimal authorized governance, audit, quota split, approved version evidence, manual DSR/appeal. Mobile scope open. | withheld | Not verified |
| F-R2 | Guest trial after Cloud; difficulty, timing, examples, grammar, radar, bilingual, expanded governance. No R1 link. | Not verified | Not verified |
| F-VOICE | Voice/Mixed permission, recording, STT, transcript review, separate storage consent, observable speech indicators; gate/deny. | Not verified | Not verified |
| F-BILL | Plan catalog/entitlements, checkout, webhook state, receipt, renewal/cancel/refund, Finance versions/KPI; sandbox only. | Not verified | Not verified |
| F-RESEARCH | Separate contact opt-in, scoped deidentified export, access and denial audit. No raw audio. | Not verified | Not verified |
| F-NATIVE | Native concept only, not Mobile Web R1. | Not verified | Not verified |
| ALL | Responsive, error, accessibility, permission, privacy, recovery; server enforcement. | Not verified | Not verified |

## State contract
| Feature | UI states (conceptual) | Authoritative source | Interaction rule |
| --- | --- | --- | --- |
| Auth | idle / validating / success / invalid / expired / revoked / locked | Server auth, validation and session | No access before server verify; show recovery without leaking account details |
| Setup | loading / selectable / insufficient / unavailable / starting | Published pool and server quota | Show actual available count; reduce/change; no repeated fill or quota debit |
| Draft | empty / editing / saving / saved / unsynced / offline / save failed / restored | Server version and save acknowledgement | Unsynced is not saved; check existing session; interval/TTL/cancel TBD |
| Submit | review / submitting / uncertain / accepted / conflict / retry | Server job/idempotency state | Disable repeat while pending; lookup existing job before retry; no double charge |
| Evaluation | queued / evaluating / retrying / completed / needs_review / failed | Server state only; names conceptual; exact API contract TBD | No fabricated percent/ETA; failure/null score separate from 0; retry policy TBD |
| Result | completed / partial or N/A / needs_review / unavailable / failed | Validated evidence and rubric version | Five dimensions; N/A reason, valid 0 vs null; evidence and next steps; STAR only applicable |
| History/appeal | empty / filtered / visible / hidden / eligible appeal / pending / outcome | Ownership, server history and appeal state | Hide not erase; preserve original and labelled revision; DSR export request |
| Consent/DSR | notice / voluntary unchecked / granted / withdrawn / request pending / verified / completed / denied | Purpose-specific consent and identity verification | No contact opt-in R1; withdrawal not confused with loss of service; SLA/TTL TBD |
| Admin | authorized / denied / loading / read-only / confirm / published evidence / outcome | Role/action/ownership and version/audit | Basic governance R1; allow only authorized actions, no raw data by default |
| Future | planned / gated / unavailable / sandbox | Release, consent, entitlement and formal gate | No active R1 navigation; Voice deny before audio/job; no real finance/research |

Input contracts: sign-up/email/password follow Auth API policy (TBD); profile uses only approved fields; category and count from published eligible pool; answers text with whitespace/length validation per API; no unsupported difficulty/timing in R1; consent unchecked by default and separated by purpose; DSR uses verified request and approved fields; admin reason/confirmation/audit as owner authorizes. No invented numeric limits, retry interval or SLA.

All error copy should identify the issue and next safe action; retain work when server policy permits. On denial do not disclose inaccessible resources or role-specific data.
