# Information architecture and user flows

Proposed source-derived navigation, not actual production routes. R1 Public → AUTH → optional ONB → HOME → SETUP → ROOM → RESULT → HIST; PRIV available from authenticated shell. Admin separate scoped console. No R1 link to future concepts.

| Group | Section | Use cases | Interaction intent |
| --- | --- | --- | --- |
| PUB | Public Website | UC02 / UC01 future | Landing, service notice, sign-up/sign-in. No R1 guest practice. |
| AUTH | Authentication | UC02 | Login/signup, verify, forgot/reset, invalid/expired/revoked, logout. |
| ONB | Onboarding | UC03 | Optional profile setup, skip, fixed fundamental general SWE internship. |
| HOME | Candidate Home | UC03 / UC04 | New/returning, recent session, resume; server quota and connectivity. |
| SETUP | Practice Setup | UC04 | Four categories, number, pool, review/start, insufficient pool; no duplicates. |
| ROOM | Interview Experience | UC04 | Text input, autosave, offline, restore, validation, review/submit, evaluation states. |
| RESULT | Results & History — result | UC06 / UC10 | Five dimensions, evidence, N/A reason, null vs zero, provenance; eligible appeal. |
| HIST | Results & History — history | UC07 / UC08 | Own history, filter, hide, verified DSR export, no false erase. |
| PRIV | Account & Privacy | UC03 / UC08 | Profile, service notice, optional research consent, withdraw, DSR tracking. |
| ADMIN | Admin Console | UC10 / UC08 | R1 minimal authorized governance, audit, quota split, approved version evidence, manual DSR/appeal. Mobile scope open. |
| F-R2 | R2 planned concepts | UC01 / UC04 / UC06 / UC07 / UC10 | Guest trial after Cloud; difficulty, timing, examples, grammar, radar, bilingual, expanded governance. No R1 link. |
| F-VOICE | R2 conditional voice concepts | UC05 | Voice/Mixed permission, recording, STT, transcript review, separate storage consent, observable speech indicators; gate/deny. |
| F-BILL | R3 commercial sandbox | UC09 | Plan catalog/entitlements, checkout, webhook state, receipt, renewal/cancel/refund, Finance versions/KPI; sandbox only. |
| F-RESEARCH | R3 research concepts | UC08 / UC11 | Separate contact opt-in, scoped deidentified export, access and denial audit. No raw audio. |
| F-NATIVE | Native stretch | UC04 future | Native concept only, not Mobile Web R1. |
| ALL | Cross-cutting | All applicable | Responsive, error, accessibility, permission, privacy, recovery; server enforcement. |

## Core flow

```mermaid
flowchart TD
 PUB[Public] --> AUTH[Sign in / Verify]
 AUTH --> ONB[Optional profile]
 ONB --> HOME[Candidate home]
 HOME --> SETUP[Category and count]
 SETUP --> POOL{Available pool?}
 POOL -->|No| SETUP
 POOL -->|Yes| ROOM[Text interview]
 ROOM --> SAVE[Server save / resume]
 SAVE --> ROOM
 ROOM --> SUB[Verify submission]
 SUB --> EVAL[Server evaluation state]
 EVAL -->|Completed| RESULT[Evidence feedback]
 EVAL -->|Uncertain / failed| RETRY[Retry or appeal per policy]
 RESULT --> HIST[Own history]
 HOME --> PRIV[Privacy and DSR]
 AUTH -->|Authorized role| ADMIN[Minimal governance]
```

## Use cases
| UC | Purpose | Release |
| --- | --- | --- |
| UC01 | Limited guest trial | R2 after Cloud |
| UC02 | Account authentication | R1 |
| UC03 | Profile | R1 |
| UC04 | Text practice | R1; planned extensions R2 |
| UC05 | Voice/STT | R2 conditional |
| UC06 | Rubric and feedback | R1; grammar R2 |
| UC07 | Own history | R1; radar R2 |
| UC08 | Consent and DSR | R1; contact FR18 R3 |
| UC09 | Packages and payments | R3 sandbox |
| UC10 | Governance | R1 basic; R2 advanced |
| UC11 | Research export | R3 |
| UC12 | Legacy reference only | Not active |
