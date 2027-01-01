# Prototype interaction specification

R1 prototype walkthrough contract; all cases planned. Existing reactions and startpoints checked structurally but no click-by-click playback or API execution. Use synthetic fixtures conspicuously labelled SAMPLE.

| ID | Scenario | Expected interaction | Source tests | Status |
| --- | --- | --- | --- | --- |
| P01 | Public → verified account → profile | expired/used link, invalid input, logout, skip onboarding, own fields | TC-001,002,005 | PLANNED — no playback or runtime pass |
| P02 | Setup → start | 4 categories, available questions, insufficient count change/reduce, no duplicate/no quota debit before unavailable start | TC-006,014 | PLANNED — no playback or runtime pass |
| P03 | Text answer & resume | saving/saved/offline/unsynced/save fail/restore, server confirms, whitespace/length error | TC-007,009 | PLANNED — no playback or runtime pass |
| P04 | Review → submit / uncertain state | disabled duplicate, verify existing job, no double charge, no invented progress | TC-008,010, NFR12 | PLANNED — no playback or runtime pass |
| P05 | Evaluation | queued/evaluating/completed/needs_review/failed; retry transition and connectivity separate; no fake percent | TC-010,016 | PLANNED — no playback or runtime pass |
| P06 | Result | 5 criteria, evidence, N/A reason, genuine 0 vs null, STAR applicable, version and actionable feedback | TC-011,012,013,025 | PLANNED — no playback or runtime pass |
| P07 | History/appeal | owner only, display original result vs revised, hide ≠ deletion, route export via DSR | TC-003,017,018,020 | PLANNED — no playback or runtime pass |
| P08 | Privacy | notice vs optional research consent default false; withdraw without losing core training; rights verification/tracking | TC-019,020 | PLANNED — no playback or runtime pass |
| P09 | Admin governance | permission checks, audit, quota read/edit split, manual DSR/appeal and Seed/PR release evidence; no full CMS R1 | TC-004,014,015,021 | PLANNED — no playback or runtime pass |
| P10 | Responsive/accessibility | 360/390, 768, 1024, 1280/1440; keyboard/focus, reduced motion, errors, contrast | TC-022, UX-C01 | PLANNED — no playback or runtime pass |
| P11 | Role/gates | Guest no trial R1, Finance/Research deny, Voice/Mixed direct denial before processing, Text still allowed | TC-003,004; R2-01 NOT ACTIVATED | PLANNED — no playback or runtime pass |
| P12 | Future concept | route isolation R2 planned vs gated voice; R3 sandbox and deidentified portal, stretch native | R2/R3 cases per testing; not active R1 | PLANNED — no playback or runtime pass |

Start points: use candidate design node links in screen index, confirm actual prototype links by Play/Share in Figma. Review each across desktop and mobile, tablet behavior separately; isolate R2/R3/Stretch concepts. Record source revision, Figma version, tester/date, path, expected vs observed, result, screenshot/video or issue URL, retest. A reaction count does not prove correct flow.
