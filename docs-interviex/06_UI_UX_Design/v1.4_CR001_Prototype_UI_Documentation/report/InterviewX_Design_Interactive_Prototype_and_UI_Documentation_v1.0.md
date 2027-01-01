# InterviewX
## Design Interactive Prototype & UI Documentation
### Repository Edition v1.0 — Ready for Team Review

**วันที่จัดทำ:** 1 มกราคม 2570 (2027-01-01)
**บทบาท:** UX/UI Lead • Project-wide design documentation
**Baseline:** InterviewX v1.4 CR-001 CANDIDATE
**สถานะ:** เอกสารออกแบบฉบับ Repository Edition; ยังไม่ใช่การรับรอง Prototype ที่ทดสอบเสร็จ หรือการอนุมัติจากทีมและอาจารย์

### บทสรุปผู้บริหาร

เอกสารนี้แปลง System Analysis & Requirements Engineering และข้อกำหนดหลักจาก DataHub เป็นโครงสร้างประสบการณ์ผู้ใช้ สถาปัตยกรรมสารสนเทศ หน้าจอ สถานะ การโต้ตอบ และแนวทางส่งมอบสำหรับทั้งระบบ โดยใช้ Figma ที่มีอยู่เป็นหลัก ไม่เริ่มงานออกแบบใหม่โดยไม่จำเป็น

| ขอบเขตที่ตรวจ | ผล |
|---|---|
| Functional requirements | 43 รายการ: R1 17, R2 Planned 5, R2 Conditional 4, R3 16, Native Stretch 1 |
| Non-functional / RBAC | 24 NFR และ 33 RBAC action rows |
| Traceability | 100 RTM source records; PLANNED ทั้งหมด |
| Figma | 427 direct entries = 426 frames + 1 section; ไม่ใช่จำนวนหน้าจอที่ผ่านทดสอบ |
| มติ UX Lead | 22 ข้อเห็นชอบแนวทาง; 12 findings และ 12 owner gates ยังเปิด |

**Review status:** Repository Edition v1.0 is ready for documentation review. Interactive playback, remediation, and team and advisor acceptance remain open.

<!-- page -->
## 1. ขอบเขต อำนาจข้อมูล และวิธีตรวจทวน

ข้อกำหนด CR-001 CANDIDATE และ S09 workbook เป็นหลัก หากเอกสาร UX เก่าขัดแย้งให้รักษาเอกสารต้นฉบับและบันทึกความขัดแย้ง ไม่แก้ FR/NFR/RBAC หรือ scope ด้วยการออกแบบเอง ระบบใช้ Responsive Web ใน R1 (Text-First); Voice/Mixed อยู่ R2 conditional เท่านั้น

- GitHub base branch: `docs/v1.4-proposal-readiness`
- Commit ที่ตรวจ: `d307304a80dae746aa742cca8871a0d7b63d1d4b`
- System Analysis PR #5 merged; การ merge ไม่เท่ากับ advisor acceptance
- S09 Git blob: `2a9f2e14792b742cdac12d7a180d1bec843dcd8f`
- ตรวจ 14 text-source blobs เทียบ source manifest ก่อนหน้า ตรง 14/14; ไม่อ้างว่าตรวจซ้ำครบ 31 แหล่ง
- FR/NFR/RBAC: source fields ตรงกับ workbook ทั้ง 100 แถว; RTM 100 แถวตรงทุก field ยกเว้น 46 proposed-owner cells ที่ Repository Edition ใช้ชื่อบทบาทแทนชื่อบุคคล; ใช้ข้อความบทบาทเพื่อคง privacy
- ตรวจ Figma สดแบบ read-only ทั้งโครงสร้างและ reaction metadata; ไม่ยืนยัน immutable Figma version, pixel-level audit หรือ runtime

**แหล่งอ้างอิง:** [DataHub pinned revision](https://github.com/Phoomss/interviewx-datahub/tree/d307304a80dae746aa742cca8871a0d7b63d1d4b), [System Analysis PR #5](https://github.com/Phoomss/interviewx-datahub/pull/5). รายละเอียด path/blob และ source fields อยู่ใน Source Manifest และ registers

### หลักการความพร้อม

- Documentation baseline = ข้อกำหนดและแนวทางที่สามารถตรวจย้อนกลับได้
- Design review = ตรวจงานออกแบบจริงและเก็บหลักฐาน
- Runtime acceptance = ระบบทำงานจริงผ่าน QA; ไม่ใช้ผลจาก mockup ทดแทน

<!-- page -->
## 2. Release strategy และ Role-based UX

| ระยะ | ขอบเขต / UI disposition |
|---|---|
| R1 Core (17 FR) | Responsive Web, Text, profile, question pool, setup, evaluation, history, privacy/DSR, minimal admin governance |
| R2 Planned (5 FR + extensions) | Difficulty, timing, grammar, examples, radar; trial after Cloud; advanced dedup/CMS/DSR/appeal/budget; bilingual extension |
| R2 Conditional (4 FR + NFR18) | Voice/Mixed, STT review, audio retention consent, speech indicators; gate development authorization และ release acceptance แยกกัน |
| R3 (16 FR) | Researcher portal/contact consent, commercial sandbox, Finance versions/KPI; no real payments |
| Stretch (1 FR) | Native mobile; ไม่ใช่ Mobile Web R1 |

R1 FR07 กันคำถามซ้ำพื้นฐาน; R2 advanced. FR16 Text ยังคงตาม FR05; ปฏิเสธ Voice/Mixed ก่อนสร้าง audio/job. เก็บ source metadata RBAC/RTM ที่ต่างไว้และส่ง UI-G01 ให้ BA/QA ตรวจรับรอง; TC-004 negative ใน R1, R2-01 positive ยังไม่ activated

| Role | R1 allowed/denied | Later |
|---|---|---|
| Guest | Public/auth เท่านั้น | R2 limited trial; R3 plan info |
| Registered User | own profile, text, results, history, DSR | R2 planned/gated; R3 own sandbox |
| System Admin | scoped audit, authorized governance, quota/read-edit separation | full CMS และ expanded workflows R2 |
| Finance Admin | deny R1/R2 | sandbox finance R3 |
| Researcher | portal deny R1/R2 | approved deidentified export R3 |

ทุก action ตรวจ role, ownership, release, purpose/consent และ entitlement ตามเงื่อนไข โดย Server เป็นผู้กำหนดสิทธิ์; UI hiding ไม่ใช่ security guarantee

<!-- page -->
## 3. Information architecture และ User journey

เส้นทางหลัก R1: Public → Authentication → Optional Onboarding → Candidate Home → Practice Setup → Text Interview → Evaluation → Result → Own History. จาก Home ไป Account & Privacy ได้; Admin console แยกจาก candidate และต้องได้รับสิทธิ์

| Journey | จุดที่ต้องตอบสนอง |
|---|---|
| Discover / Join | landing, สมัคร, ยืนยัน, sign-in, recovery และปฏิเสธ guest practice |
| Personalize | skip onboarding, own profile, R1 fundamental SWE internship |
| Configure | 4 categories, question count, published pool, review และ start |
| Practice | text entry, autosave, offline/recovery, review, submit |
| Evaluate | server-confirmed queued/evaluating/retrying/completed/needs_review/failed |
| Improve | 5 dimensions, evidence, strengths, next action, rubric provenance |
| Return / Rights | filter history, hide ≠ erase, appeal, consent/withdraw, verified DSR |
| Govern | scoped immutable audit, seed/Git PR evidence, quota/DSR/appeal |

11 active UCs: UC01 trial R2; UC02 auth; UC03 profile; UC04 text; UC05 Voice conditional; UC06 feedback; UC07 history; UC08 consent/DSR; UC09 commercial sandbox; UC10 governance; UC11 research export. UC12 เป็น legacy reference ไม่สร้าง UC ใหม่

**Future isolation:** R2 planned, conditional Voice, R3 sandbox/research และ Native Stretch เป็น concept/spec แยกจาก R1 nav. ไม่มีหลักฐานว่าการเชื่อม future concept ถูกปิดใน Figma ทุกจุด จึงต้องทดสอบ P11/P12

<!-- page -->
## 4. Screen groups และ Figma mapping

รหัสด้านล่างเป็น logical groups ใหม่สำหรับ Traceability; ไม่ใช่การเปลี่ยนรหัสเดิม SC01–23 หรือ R1-xx ของ Figma. Exact historical SC crosswalk ยังต้องยืนยันจาก SA-04/05

| Group | Desktop node | Mobile node | หน้าที่ |
| --- | --- | --- | --- |
| PUB | withheld | withheld | Public Website |
| AUTH | withheld | withheld | Authentication |
| ONB | withheld | withheld | Onboarding |
| HOME | withheld | withheld | Candidate Home |
| SETUP | withheld | withheld | Practice Setup |
| ROOM | withheld | withheld | Interview Experience |
| RESULT | withheld | withheld | Results & History — result |
| HIST | withheld | withheld | Results & History — history |
| PRIV | withheld | withheld | Account & Privacy |
| ADMIN | withheld | — | Admin Console |



| Structural evidence | Desktop | Mobile Web |
|---|---:|---:|
| Direct entries | 248 (หนึ่ง section) | 179 |
| Frames with reactions | 247 | 173 |
| Reaction entries | 2,355 | 1,269 |
| Startpoint registrations in final inventory | 99 | 78 |

Direct inventory includes UI Draft, reference, prototype-only and variants. 3,624 reactions ≠ 3,624 successful interactions. 25/23 target-pairs outside direct inventory; 9/5 outside respective final sections match Design System metadata. ไม่ถือเป็น broken-link finding โดยไม่มีการกดทดสอบจริง. Mobile Admin มี 0 direct frames; privacy อยู่ Account group (78 entries)

<!-- page -->
## 5. Screen state และ Interaction contract

| Feature | Expected UI and server contract |
|---|---|
| Auth and setup | แสดง validation/expired/revoked/denied; category และจำนวนจาก published pool; insufficient count ให้ลดหรือเปลี่ยนหมวด ไม่เติมซ้ำ/ไม่หักโควตา |
| Autosave/recovery | saving, saved, offline/unsynced, save failed, restored; แสดง saved เมื่อ server acknowledge; กู้ session เดิมตามสิทธิ์ |
| Submit | review → submitting → accepted/uncertain/conflict; ตรวจ existing job ก่อน retry; ไม่ประเมินหรือหัก quota ซ้ำ |
| Evaluation | queued/evaluating/retrying/completed/needs_review/failed เป็น state concept; exact API mapping TBD; ไม่มีเปอร์เซ็นต์หรือเวลาสมมติ |
| Result | 0–100 เมื่อน่าเชื่อถือ; 5 rubric dimensions, N/A reason, null vs genuine 0, evidence, next steps, STAR เมื่อ applicable |
| History | owned history, filter, hide; erase/export ผ่าน verified DSR; result revision มี label, รักษา original |
| Consent/DSR | service notice แยก optional research purpose; unchecked/default false; withdrawal, verification and tracking; contact FR18 R3 |
| Admin | minimum scoped governance, immutable audit, authorized read/edit quota separation, manual case and seed/PR evidence |

ค่า autosave interval, length/TTL/storage/cancel, retry limits, timeout/polling, exact API state names, rubric weights/rounding, DSR SLA และ policy fields รอเจ้าของระบบกำหนด ไม่เพิ่มตัวเลขที่ไม่พบหลักฐาน

ตัวอย่าง fixture ต้องระบุ SAMPLE; ไม่ใช้คะแนน/ข้อความตัวอย่างเป็นผลการประเมินผู้ใช้จริง

<!-- page -->
## 6. Design system, responsive และ accessibility

ใช้ Visual identity และ Figma shared foundations registry เดิม  ซึ่งมี 32 direct section groups. Token values และ component instances ยังไม่ได้ตรวจเชิงภาพครบ จึงกำหนด semantic contract ไม่สร้างค่าสีหรือฟอนต์เป็นข้อเท็จจริง

| Foundation | Design direction / acceptance criterion |
|---|---|
| Typography and theme | Thai-first, Thai/English mixed answer; readable hierarchy; light/dark candidate, solid content fallback; full bilingual R2 |
| Semantic tokens | surface/text/border/primary/error/warning/success/focus; actual values from Figma after owner check |
| Layout | mobile 360–767px; tablet 768–1279px; desktop ≥1280px. Test 360,390,768,1024,1280,1440 |
| Components | buttons, inputs, select, nav, dialogs, status banners, empty/loading/error/denied, rubric cards, data tables, audit |
| Interaction variants | default/hover/focus/disabled/loading/error; accessible label, clear error and recovery, focus return |
| WCAG 2.2 AA target | contrast, keyboard, visible focus, accessible names/status, reflow, no color-only state; reduced motion |
| Admin | responsive authorized behavior; desktop-first exception only if agreed, no unsupported mobile claim |

Design system appendix ระบุ actual group inventory และ component specifications. การตรวจ accessibility, contrast/token values, tablet layout และ mobile admin ต้องมีหลักฐานจริงก่อน claim pass

<!-- page -->
## 7. Interactive prototype review contract

| Case | Scenario | Acceptance focus |
| --- | --- | --- |
| P01 | Public → verified account → profile | expired/used link, invalid input, logout, skip onboarding, own fields |
| P02 | Setup → start | 4 categories, available questions, insufficient count change/reduce, no duplicate/no quota debit before unavailable start |
| P03 | Text answer & resume | saving/saved/offline/unsynced/save fail/restore, server confirms, whitespace/length error |
| P04 | Review → submit / uncertain state | disabled duplicate, verify existing job, no double charge, no invented progress |
| P05 | Evaluation | queued/evaluating/completed/needs_review/failed; retry transition and connectivity separate; no fake percent |
| P06 | Result | 5 criteria, evidence, N/A reason, genuine 0 vs null, STAR applicable, version and actionable feedback |
| P07 | History/appeal | owner only, display original result vs revised, hide ≠ deletion, route export via DSR |
| P08 | Privacy | notice vs optional research consent default false; withdraw without losing core training; rights verification/tracking |
| P09 | Admin governance | permission checks, audit, quota read/edit split, manual DSR/appeal and Seed/PR release evidence; no full CMS R1 |
| P10 | Responsive/accessibility | 360/390, 768, 1024, 1280/1440; keyboard/focus, reduced motion, errors, contrast |
| P11 | Role/gates | Guest no trial R1, Finance/Research deny, Voice/Mixed direct denial before processing, Text still allowed |
| P12 | Future concept | route isolation R2 planned vs gated voice; R3 sandbox and deidentified portal, stretch native |

**สถานะทุกกรณี: PLANNED / NOT EXECUTED.** เมื่อทดสอบ ให้เปิด actual prototype startpoint, ระบุ Figma version, tester/date, expected/observed, status, evidence link และ retest. P01–P11 เป็น R1 core/negative scope; P12 future isolation. การตรวจ reaction metadata ไม่ทดแทน playback

<!-- page -->
## 8. Findings ที่ต้องแก้จริงก่อนปิดงาน

| ID | ประเด็น | Disposition |
| --- | --- | --- |
| UI-AF01 | Legacy 4 dimensions vs current 5 | update derivative spec, check all Figma layers; open |
| UI-AF02 | R1-labelled full CMS/editor and publishing | classify advanced UX as R2, basic seed/Git PR governance R1; high priority |
| UI-AF03 | R1-labelled contact opt-in | FR18 R3; distinguish FR17 consent, use approved wording and only expose permitted routes; high priority |
| UI-AF04 | Native/Voice concepts retained in old data | reserve isolated gate-labeled concepts; no R1 link |
| UI-AF05 | History frames named Delete/Export | use hide/remove from history vs verified erase DSR; no instant direct export bypass; high priority |
| UI-AF06 | Draft and reference nodes labelled final section | choose canonical node and link inventory; UI Draft not accepted |
| UI-AF07 | Tablet/360px and real interactions not proven by frame names | test responsive three ranges, keyboard/focus and click paths; retain pending |
| UI-AF08 | R1 minimal admin required, mobile Admin empty structural group | scope authorized responsive paths, not full CMS; verify which actions are desktop-first only with owner |
| UI-AF09 | Setup availability, evaluation needs_review, appeals, quota guards | verify explicit states and linked routes; do not assume presence/absence from names alone |
| UI-AF10 | Old SA screen IDs SC01–23 vs Figma R1-01...R1-31 | create crosswalk without renumbering historical docs; 23 screen groups ≠ final Figma frame count |
| UI-AF11 | Research validation evidence remains open | Use labeled synthetic fixtures and obtain approved research evidence through UI-G08. |
| UI-AF12 | No prototype playback, evidence or owner approval verified | no "tested/approved" claims; capture links, review log and evidence separately |

มติผู้ใช้รับรองแนวทางแก้แล้ว แต่ยังไม่ดำเนินการแก้ Figma จริง. จุดเร่งด่วน: R1-labelled CMS; R1-labelled research-contact; history export/delete semantics. ยืนยันห้ามเปลี่ยน source scope. Review actual five rubric dimensions, no future feature leakage และ minimal admin responsive behavior

<!-- page -->
## 9. Decision record (UX Lead)

เมื่อ 1 มกราคม 2570 ผู้ใช้ตรวจพิจารณาและเห็นชอบข้อเสนอโดยรวมทั้งหมด 22 รายการ บันทึกเป็นมติระดับ UX/UI Lead เพื่อเสนอทีม ไม่ใช่มติของทีม อาจารย์ หรือ acceptance ของระบบ. รายละเอียดทางเลือกและ trade-offs ครบใน Decision register

| ID | Topic | Accepted direction |
| --- | --- | --- |
| UI-D01 | Full project coverage vs release scope | Document all 43/24/33/100; R1 clickable core + minimum admin, planned/conditional/Stretch isolated concept. Accurate scope but requires classification. |
| UI-D02 | Existing Figma structure | Reuse final registry/frames; old data preserved as archive; canonical node crosswalk before edits. Less rework, needs audit. |
| UI-D03 | Admin misclassification | Relabel advanced CMS, automatic DSR, advanced appeal queue R2; R1 minimum governance through authorized process/Seed/PR. Does not drop R1 controls. |
| UI-D04 | Text-first access | No clickable R1 voice/mixed entry; isolated gated concept; denial on UI/API, Text remains allowed. |
| UI-D05 | Onboarding | Skip option; locked fundamental general SWE internship, only necessary user fields. Less personalization but no unapproved domain/PII. |
| UI-D06 | Setup | Four categories, approved pool count, reduce/choose other, no automatic repeats/no quota deduction when cannot start. |
| UI-D07 | Draft and submission | Server-authoritative save/recovery; show unsynced, lookup existing job before retry, no duplicate submission. Values pending. |
| UI-D08 | Evaluation states | Indeterminate real server state; queued/evaluating/retrying/terminal, null not 0. Useful honest feedback; no UX fake progress. |
| UI-D09 | Results | Five dimensions, N/A reason, evidence quote, actionable next step, STAR only when applicable, provenance; no R1 radar. |
| UI-D10 | History/appeal | Hide != erase; request export/erase via DSR; preserve original and labeled revision; appeal on eligible result with tracked status. |
| UI-D11 | Consent | FR17 service notice + optional research purpose, withdrawal; contact opt-in FR18 R3 only; no real data prior approval. |

<!-- page -->
## 9. Decision record (continued)

| ID | Topic | Accepted direction |
| --- | --- | --- |
| UI-D12 | Authorization | All five roles represented, R1 deny Finance/Research, ownership/action/release/purpose/entitlement. Admin granular; no automatic raw access. |
| UI-D13 | Quota & cost | R1 server quantity/ledger; read cost vs edit quota; financial budget R2; unknown not zero. |
| UI-D14 | R2 planned features | separately show Guest trial, difficulty, timer, grammar/examples, radar, bilingual, Cloud and governance expansion. |
| UI-D15 | R3 and Native | sandbox-labelled flows, Finance separation, approved deidentified researcher export; native stretch only. |
| UI-D16 | Responsive accessibility | 360–767/768–1279/≥1280 web, 2.2 AA target; test contrast/focus/labels/keyboard and mobile admin authorized behavior. |
| UI-D17 | Visual design | keep current brand and components; restrained glass/motion + readable solid content, light/dark candidate; reduced motion. |
| UI-D18 | Language/content | R1 Thai-first, Thai/English/mixed answers, Thai feedback with English terms; full bilingual R2, no misleading claims. |
| UI-D19 | Validation/fixtures | design review with synthetic labeled cases; P0, SUS, runtime security/perf and research results separate pending. |
| UI-D20 | Deliverable/version | Repository Edition v1.0 ready for review + sanitized Repository Edition; preserve open items; Markdown/PDF + trace tables and Figma review links. |
| UI-D21 | Traceability/IDs | map old SC/flow/UXR and Figma R1 groups to UC + source row/TC; no renumbering baseline or fake test results. |
| UI-D22 | Publication/handoff | separate branch and docs-only PR; PM/BA/owners approve, Jira In Review after actual PR; Done per team criteria. |

การดำเนินการต่อใช้ decision baseline นี้; หากต้องเปลี่ยน requirement/release ใช้ controlled change request หรือมติผู้รับผิดชอบ ไม่ใช้ approval นี้แทนการออกแบบจริงหรือการทดสอบ

<!-- page -->
## 10. Owner gates และ open decisions

| ID | Owner role (proposed) | Evidence needed |
| --- | --- | --- |
| UI-G01 | BA/QA + PM | confirm authoritative version and FR07/FR16/RBAC/RTM metadata conflicts; controlled amendment if needed |
| UI-G02 | Auth/privacy + BA/QA | exact allowed profile fields, API auth/session expiry, recovery message, consent copy, data minimization; FR17 no consent bundling |
| UI-G03 | Interview/Worker + Tech | draft save interval, TTL/storage/cancel, server states/code mapping/polling/retry limits/idempotency/length/timeout. Mark TBD; no invented values |
| UI-G04 | AI/Tech + qualified expert/advisor | rubric weights/anchors/rounding, evidence schema, C01–C15/C12 compatibility and quality thresholds; no fake score |
| UI-G05 | Auth/privacy + BA/QA | DSR SLA/retention/identity verification/export fields/deletion and role delegation; source not finalized |
| UI-G06 | Admin owners/PM | R1 governance workflow/actions incl quota thresholds/read-vs-edit, appeal access/review, redaction, responsive admin scope; R2 expansion |
| UI-G07 | PM/Advisor + relevant Voice owners | VG-01–08 development authorization and separate release acceptance; TC-004 deny stays active; R2-01 positive not activated |
| UI-G08 | Research owner/advisor/institution | P0 target group evidence, ethics/IRB/consent, research recruitment and results; no fabricated test |
| UI-G09 | Tech + QA | R1 performance/accessibility/availability/operational acceptance; documented tests real environment, not design frame names |
| UI-G10 | Finance/Research owners + PM | R3 sandbox permissions & privacy approvals; concepts only; no actual payments/export |
| UI-G11 | UX + QA | actual Figma preview links, frame version, click walkthrough, responsive/contrast/keyboard audit, issues/retest |
| UI-G12 | PM/BA and advisor | public redaction, PR/Jira acceptance & advisor channel/sign-off; no private UX metrics, participant/raw data in repo |

ทุก gate ยัง OPEN โดยเฉพาะ Voice Gate VG-01–08, technical API/quality policy, research/ethics, usability and publication. เจ้าของสามารถเสนอ deferred พร้อมเหตุผลและ impact; UX Lead ไม่อนุมัติแทน. Scope/blockers ที่กระทบ R1 ต้องจัดการก่อนอ้างว่าปิดงาน

<!-- page -->
## 11. Traceability และ verification

ทะเบียนแยก 100 source records (43 FR + 24 NFR + 33 RBAC) และ 100 RTM records. ใช้ source worksheet row/reference เป็น unique key เพื่อแยก FR ID ที่ซ้ำระหว่าง FR และ RBAC. เก็บ source fields, release, activation, UC/group, interaction obligations, source test ID และ status. RTM source execution = PLANNED ทุกแถว. Playback and owner review remain open.

| Category | Register coverage | Validation |
|---|---:|---|
| FR | 43/43 mapped | Exact source field comparison |
| NFR | 24/24 mapped | Exact source field comparison |
| RBAC | 33/33 mapped | All five role cells and deny action |
| RTM | 100/100 linked | Source rows and test IDs; owner role redaction 46 |
| Figma | 427/427 direct entries catalogued | Live structural metadata only |

Full source data, JSON, Excel, screen inventory, decision/gate log, and verification templates are included in the package. No fabricated user research, usability results, actual application tests, AI scores, accessibility acceptance or team approval.



<!-- page -->
## 12. Delivery plan และ Definition of Done

**Base:** `docs/v1.4-proposal-readiness`
**Proposed branch:** `docs/ui-prototype-cr001-v1.0`
**Target:** `docs-interviex/06_UI_UX_Design/v1.4_CR001_Prototype_UI_Documentation/`

| Step | Deliverable / next action |
|---|---|
| DP-01–03 | Baseline, decisions, IA and design system specification delivered; actual token/review open |
| DP-04 | Reconcile Figma scope conflicts, choose canonical frames, verify old SC crosswalk |
| DP-05 | Actual P01–P12 playback, capture evidence, fix/retest, verify shareable prototype link |
| DP-06 | Full traceability and UI specs delivered; runtime untouched |
| DP-07 | Review publication clearance and produce sanitized Repository Edition; verify links/PDF |
| DP-08 | Open actual docs-only PR, add Jira evidence, obtain review and team closure |

**Existing Jira task:** Design Interactive Prototype & UI Documentation. Use actual issue key; do not create duplicate. Attach report and register, link PR/commit and actual Figma prototype version/URL. In Review after actual PR and shareable prototype link (or agreed documentation-only review). Done after actual acceptance criteria: scope/source checks, prototype playback and issue retest, minimum admin/critical negative states, accessibility/responsive review, publication and authorized team acceptance.

PR title: `docs(ui-ux): deliver CR-001 prototype and UI documentation v1.0`

อาจารย์: ใช้ selected figures, wireframes, rationale และ actual review findings สำหรับ Chapter 3 / UX case study ตามโจทย์แยก. การปิด Jira ไม่ใช่การรับรองโครงการจากอาจารย์.

**ข้อสรุป:** Repository Edition v1.0 พร้อมส่งเพื่อทบทวนภายใน; ยังไม่พร้อมอ้างว่า Interactive Prototype เสร็จสมบูรณ์หรือปิดงาน Done. ไม่มีการแก้ Repository/Figma หรือ Jira ในรอบนี้


## Repository Edition reference verification

All 100 FR, NFR and RBAC references resolve to the actual S09 worksheet, row and populated source range. The original reference text is retained. Each RTM record also identifies its verified RTM row. The publication register documents the Figma redactions and file exclusions.
