# InterviewX v1.4 Document Impact Matrix

Source IDs resolve to exact paths and versions in the [inventory](InterviewX_v1.4_Document_Inventory.md). “Authority” identifies the source for the existing decision or the current working text, with approval noted separately. Findings and supporting locators are in the [audit](InterviewX_v1.4_Documentation_Audit.md).

| Consistency Item | Authoritative Document | Referencing Documents | Current Status | Contradiction | Proposed Resolution | Approval Required |
|---|---|---|---|---|---|---|
| Project title Thai/English | PBASE cover; P 3–5 working | D, S, PRSLIDE | PROPOSED | IT & Software Talent broad wording, internship R1 | Approve Thai/EN title and named defended population | Team, advisor |
| Target audience | O OD-01 and D Section 3 | P Section 1.1, V Section 1, G Section 1 | Direction recorded | Earlier roles/admission appear across versions | Confirm fundamental general internship and tag earlier tracks | Team, advisor |
| Problem and research gap | P Section 1.1 | SUR Sections 1–6, V Section 1 | PENDING VALIDATION | Student-heavy general survey has no specific intern frame | Preserve descriptive evidence and substantiate focused gap | Advisor |
| Research objectives | P Section 1.2 | V Section 4, TC-025 | PROPOSED | Output quality and platform delivery need distinct outcomes | Map objectives to software acceptance and study outputs | Advisor |
| Research questions | P Section 1.3 | V Section 1 | PROPOSED | V emphasizes topics/rater reliability; P asks platform, score and feedback quality | Use V questions as protocol subquestions if approved | Advisor |
| Scope | S Section 1, D Section 3 working | P Section 1.5, W SCOPE_MAPPING, L Section 2 | PENDING TEAM APPROVAL | Guest, progress, timer, locale and CMS differ | Use five-category scope table and synchronize | Team, advisor |
| Release definitions | O, S Section 1.4.3 working | ROAD historical, L, A D19 | PROPOSED | Legacy mobile R2 vs proposed optional | Confirm D-M01 disposition and annotate P0/R1/R1.x/R2/R3/Optional | Team |
| FR | WB legacy, W REVISED_FR working | B, S Section 2, P, TC | PROPOSED | FR34/36 delivery model and FR38 roles diverge | Signed requirements workbook with scoped acceptance | Team |
| NFR | WB and B Section 7.2 legacy, W REVISED_NFR working | S Section 7.2, Q, SEC | PROPOSED | NFR02/06 semantics and locale/latency uncertain | Approve canonical crosswalk and measurable criteria | Team, advisor for study thresholds |
| RBAC | WB legacy, W REVISED_RBAC working | S Section 4, A D20–D23, SEC | PROPOSED | Guest trial and cost/research access conflict with deferred scope | Stage/action matrix with ownership and negatives | Team |
| Use cases | S Section 3 working | A D20–D23, P Section 1.5.1 | PROPOSED | UC01 labelled core despite L Section 2 | Align actors and release labels | Team |
| Business rules | S Section 4.5, W | SEC, L, TC | PROPOSED | Ownership, consent, retries and quotas do not each have attributable test evidence | Give rules stable source locators and explicit allow/deny criteria | Team |
| Architecture | SIGN Section 5 legacy, I Sections 1–2 | A, S Section 5, DEV | EXISTING BASELINE with proposed changes | Showcase, scope labels, AI states | Preserve Core boundaries and phase-specific diagrams | Tech Lead |
| Database documentation | ERD, S Section 5, I Section 1 | A D04–D05, API, PUB | PENDING TEAM APPROVAL | Numeric scale and metadata/ledger design open | Approve scope of documentation and compatibility under OD-05/06 | Tech Lead |
| AI evaluation | V Section 4 and P Section 1.7.6 working | Q, TC, W NFR02 | PROPOSED | Missing paired controls, metric and held-out protocol | Approve protocol and reference reliability | Advisor, QA/AI |
| Rubric | W REVISED_FR, V Section 2 working | AI0 historical, P, S, API | PROPOSED | Dimensions, scale, applicability and STAR | Publish rubric specification with anchors, evidence and N/A | Team, experts, advisor |
| Dataset | V Sections 2–4 | P Section 1.7, W FR04/34, A D26 | PENDING VALIDATION | Plans/example metadata, no verified approved release | Asset register, split policy and expert evidence | Team, experts, advisor |
| DataHub | H Section 10, DBP | V, A D26, S | PENDING TEAM APPROVAL | No approved cross-project interface | Defer integration and record offline option | Team, advisor |
| Security/privacy | SEC Sections 1–3, S Section 4 | A D06/D09/D10/D13, P, TC | PROPOSED | Retention and provider boundaries incomplete | Lifecycle map, role controls and testing | Team, advisor for research data |
| Testing | Q/TC, QA0 historical | S, W, P | PROPOSED | 800 ms/5 s vs 2 s/15 s and mixed provider/mock inference | Explicit test method, evidence and scope | QA, Tech Lead |
| RTM | RBASE legacy, RTM superseded | W, TC, S | PENDING VALIDATION | No current full joins and owners | Current RTM linked to workbook and test plan | QA, owners |
| Team responsibilities | ROLE v1.2, S Section 1.8 | P Section 1.8, L Section 5 | EXISTING BASELINE roles | Rebased workload and timeline unconfirmed | Preserve roles and obtain allocations | Team |
| Roadmap and budget | S Section 1.4.3, L Section 6, FEAS/COST historical | P Section 1.7, A D19 | PROPOSED | Optional feature readiness adds work | Current critical path and budget sensitivities | Team, advisor |
| Acceptance criteria | W, S Sections 2/7.2 working | P, TC, Q, SEC | PENDING TEAM APPROVAL | Umbrella references and missing cases | Add measurable criteria and evidence ownership | Team, advisor for study criteria |

## Requirement and permission disposition

Source for each row is **W v1.3 DRAFT**, with original worksheet cell reference where supplied. A disposition is proposed for v1.4 against the evidence and R1 scope. `ADDED` identifies a new requirement relative to v1.2, while existing split FR15-M is classified by its proposed R1 deferral. `UNCHANGED` retains the requirement intent while making traceability explicit. A deferred row remains identifiable and testable in its intended phase. Grouped RBAC IDs reproduce the existing workbook rows.

Test references link to **TC v1.3 DRAFT**, Section Cases lines 12–36 (TC-001 corresponds to line 12). Owners below are proposed assignments by existing roles from ROLE/S Section 1.8 and L Section 5, with QA tracking evidence. Test IDs described as gaps carry no execution claim. “Pending case” identifies an uncovered method for the candidate RTM. Release column reflects working source and may be superseded by a pending decision.


### REVISED_FR

| ID | W source / original reference | Release | Disposition | Acceptance or change needed | TC or pending | Proposed owner | Expected evidence |
|---|---|---|---|---|---|---|---|
| FR01 | `REVISED_FR!A9:N9` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A13 | R1 | UNCHANGED | Verify login, lockout, revocation and secure session persistence | 001/002 | Auth/RBAC | Auth integration and revocation logs |
| FR02 | `REVISED_FR!A10:N10` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A14 | R1 | MODIFIED | Constrain profile context to intern settings and validate editable fields | 005 | Auth/RBAC + UX | Profile journey and validation report |
| FR04 | `REVISED_FR!A11:N11` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A15 | R1 | MODIFIED | Verified published/reviewed bank with four categories and coverage by approved release | 006 | Interview/Worker + AI | Fixture results and signed content manifest |
| FR05 | `REVISED_FR!A12:N12` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A16 | R1 | UNCHANGED | Restore draft, reject blank and submit once despite replay | 007/008 | Interview/Worker | Browser and API results |
| FR08 | `REVISED_FR!A13:N13` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A17 | R1 | PENDING DECISION | Verify scale, applicable anchors, alternatives and evidence; use separate AI quality lane | 011/012/025 | AI + QA | Schema results and scored holdout report |
| FR11 | `REVISED_FR!A14:N14` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A18 | R1 | MODIFIED | Verify supporting excerpts, accurate corrections and selective STAR | 013 | AI + QA | Feedback evidence checklist |
| FR14 | `REVISED_FR!A15:N15` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A19 | R1 | UNCHANGED | Retrieve/filter/delete owned history and deny cross-user access | 003/018 | Interview/Worker | Browser and authorization results |
| FR15 | `REVISED_FR!A16:N16` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A20 | R1 | MODIFIED | Test agreed Responsive Web viewports and eligible role access | 022 | UX | Viewport and accessibility results |
| FR17 | `REVISED_FR!A17:N17` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A21 | R1 | MODIFIED | Separate service notice and optional consent and verify withdrawal | 019 | Auth/RBAC | Consent and disclosure evidence |
| FR32 | `REVISED_FR!A18:N18` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A22 | R1 | UNCHANGED | Publish and audit with append-only controls and authorized read | 021 | Auth/RBAC | Audit change event and denied mutation |
| FR33 | `REVISED_FR!A19:N19` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A23 | R1 | UNCHANGED | Atomic outbox and idempotent job/session recovery under failure | 010/017 | Interview/Worker | Queue and recovery evidence |
| FR34 | `REVISED_FR!A20:N20` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A24 | R1 | PENDING DECISION | Choose versioned operational process vs CMS UI and prove approved publish/rollback | 006/021 | AI + Interview/Worker | Version lineage and approval/rollback logs |
| FR35 | `REVISED_FR!A21:N21` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A25 | R1 | MODIFIED | Verify complete access/export/erase handling including closure SLA and propagation | 020 | Auth/RBAC | Redacted end-to-end DSR record |
| FR36 | `REVISED_FR!A22:N22` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A26 | R1 | PENDING DECISION | Verify failures, retry and review path. Approve approach to appeal workflow | 016/017 | AI + Interview/Worker | State-transition and request handling evidence |
| FR03 | `REVISED_FR!A23:N23` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A37 | R1.x / R2 | PENDING DECISION | OD-08 requires validated content per level before release | — | AI + UX | Approved per-level evidence |
| FR05-V | `REVISED_FR!A24:N24` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A38 | R2 | DEFERRED | STT supported modality and permission | — | Release owner to confirm | Future release acceptance evidence |
| FR05.1 | `REVISED_FR!A25:N25` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A39 | R2 | DEFERRED | Audio retention choice and purge | — | Release owner to confirm | Future release acceptance evidence |
| FR06 | `REVISED_FR!A26:N26` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A40 | R1 (Conditional) | PENDING DECISION | OD-07 choose optional timer with safe expiry and accessible exit | — | UX | Pending timer browser case if selected |
| FR07 | `REVISED_FR!A27:N27` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A41 | R2 | DEFERRED | Repeated-question controls by session | — | Release owner to confirm | Future release acceptance evidence |
| FR09 | `REVISED_FR!A28:N28` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A42 | R2 | DEFERRED | Advanced English coaching with language boundaries | — | Release owner to confirm | Future release acceptance evidence |
| FR10 | `REVISED_FR!A29:N29` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A43 | R2 | DEFERRED | Observable speech metrics | — | Release owner to confirm | Future release acceptance evidence |
| FR12 | `REVISED_FR!A30:N30` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A44 | R2 | DEFERRED | Approved human-reviewed example answers | — | Release owner to confirm | Future release acceptance evidence |
| FR13 | `REVISED_FR!A31:N31` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A45 | R1 (Basic) / R2 (Adv) | PENDING DECISION | OD-09/FR14 settle history-only vs basic summary and R2 dashboard | 018 (history only) | UX | Pending summary case if selected |
| FR16 | `REVISED_FR!A32:N32` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A46 | R2 | DEFERRED | Text/voice/mixed stage and authorization | — | Release owner to confirm | Future release acceptance evidence |
| FR18 | `REVISED_FR!A33:N33` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A55 | R3 | DEFERRED | Contact consent defaults/requested-purpose use | — | Release owner to confirm | Future release acceptance evidence |
| FR18.1 | `REVISED_FR!A34:N34` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A56 | R3 | DEFERRED | Approved aggregate access and threshold | — | Release owner to confirm | Future release acceptance evidence |
| FR19 | `REVISED_FR!A35:N35` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A57 | R3 | DEFERRED | Catalog availability | — | Release owner to confirm | Future release acceptance evidence |
| FR20 | `REVISED_FR!A36:N36` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A58 | R3 | DEFERRED | Quota and package entitlement enforcement | — | Release owner to confirm | Future release acceptance evidence |
| FR21 | `REVISED_FR!A37:N37` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A59 | R3 | DEFERRED | Package comparison | — | Release owner to confirm | Future release acceptance evidence |
| FR22 | `REVISED_FR!A38:N38` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A60 | R3 | DEFERRED | Payment method availability and transaction ownership | — | Release owner to confirm | Future release acceptance evidence |
| FR23 | `REVISED_FR!A39:N39` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A61 | R3 | DEFERRED | Gateway/webhook validation and replay controls | — | Release owner to confirm | Future release acceptance evidence |
| FR24 | `REVISED_FR!A40:N40` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A62 | R3 | DEFERRED | Billing event integrity | — | Release owner to confirm | Future release acceptance evidence |
| FR25 | `REVISED_FR!A41:N41` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A63 | R3 | DEFERRED | Receipt issuance and correct transaction association | — | Release owner to confirm | Future release acceptance evidence |
| FR26 | `REVISED_FR!A42:N42` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A64 | R3 | DEFERRED | Verify package renewal and account state | — | Release owner to confirm | Future release acceptance evidence |
| FR27 | `REVISED_FR!A43:N43` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A65 | R3 | DEFERRED | Refund eligibility and approval | — | Release owner to confirm | Future release acceptance evidence |
| FR28 | `REVISED_FR!A44:N44` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A66 | R3 | DEFERRED | Renewal notification timing and access | — | Release owner to confirm | Future release acceptance evidence |
| FR29 | `REVISED_FR!A45:N45` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A67 | R3 | DEFERRED | Own transaction history access | — | Release owner to confirm | Future release acceptance evidence |
| FR30 | `REVISED_FR!A46:N46` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A68 | R3 | DEFERRED | Package versioning and grandfathering | — | Release owner to confirm | Future release acceptance evidence |
| FR31 | `REVISED_FR!A47:N47` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A69 | R3 | DEFERRED | Approved business metrics | — | Release owner to confirm | Future release acceptance evidence |
| FR32.1 | `REVISED_FR!A48:N48` / ORIGINAL_FR_ข้อกำหนดเชิงหน้าที่!A70 | R3 | DEFERRED | Research access audit | — | Release owner to confirm | Future release acceptance evidence |
| FR15-M | `REVISED_FR!A49:N49` / Part 2.3, Part 3 (Bonus), D-M01 | Bonus | DEFERRED | OD-02/D-M01 approval is required for native release move | — | UX | Native E2E if released |
| FR37 | `REVISED_FR!A50:N50` / Part 1.2, Part 2.1 | R1 | ADDED | Persist selected internship context/category and ensure delivery follows selection | 005/006 | UX + Interview/Worker | Onboarding and session contract output |
| FR38 | `REVISED_FR!A51:N51` / Part 2.1 (AI Cost Management), NFR06 | R1 | ADDED | Reconcile provider/model, attempts, tokens/cost/request and session, quota and safe role access. Resolve circular W dependency with FR08 | 004/014/015 | Interview/Worker + AI | Ledger reconciliation, authorization and quota runs |

### REVISED_NFR

| ID | W source / original reference | Release | Disposition | Acceptance or change needed | TC or pending | Proposed owner | Expected evidence |
|---|---|---|---|---|---|---|---|
| NFR01 | `REVISED_NFR!A9:N9` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A4 | R1 | MODIFIED | Separate Web controls and native constraints; verify cookie/CSRF and session security | 001/002 | Auth/RBAC | Security test results |
| NFR09 | `REVISED_NFR!A10:N10` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A5 | R1/R2 | MODIFIED | Separate text/backup/trace retention from audio/cache; align SEC IDs and deletion policy | 020 (partial) | Auth/RBAC | Pending retention/restore checks |
| NFR17 | `REVISED_NFR!A11:N11` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A6 | R3 | DEFERRED | Research privacy and bounded aggregate release | — | Release owner to confirm | Future release acceptance evidence |
| NFR18 | `REVISED_NFR!A12:N12` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A7 | R2 | DEFERRED | Voice isolation and access | — | Release owner to confirm | Future release acceptance evidence |
| NFR19 | `REVISED_NFR!A13:N13` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A8 | R1 | MODIFIED | Explicit action/role/ownership per phase and test at API boundary | 003/004 | Auth/RBAC | Allow/deny matrix |
| NFR20 | `REVISED_NFR!A14:N14` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A9 | R1 | MODIFIED | Validate untrusted input/output handling and review/failure routing | 016/017 | AI | Boundary and invalid-response tests |
| NFR02 | `REVISED_NFR!A15:N15` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A15 | R1 | PENDING DECISION | Reconcile legacy explainability and correlation ≥0.70; approve measure and denominator | 013/025 | AI + QA | Paired scores and evidence annotations |
| NFR21 | `REVISED_NFR!A16:N16` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A16 | R1 | MODIFIED | Pin rubric/provider/prompt and define repeated-score consistency without ambiguous variance units | 011/021 (partial) | AI | Version lineage and repeatability report |
| NFR04 | `REVISED_NFR!A17:N17` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A22 | R1 | PENDING DECISION | Reconcile 800ms/5s and 2s/15s; declare start/end, network and provider | 023 (mock) | Tech Lead + QA | Separate mock and hosted percentile logs |
| NFR05 | `REVISED_NFR!A18:N18` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A23 | R1 | MODIFIED | Define observation window, exclusions and availability evidence for target | — | Tech Lead | Pending uptime monitor and calculation |
| NFR13 | `REVISED_NFR!A19:N19` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A24 | R3 | DEFERRED | Payment processing latency | — | Release owner to confirm | Future release acceptance evidence |
| NFR14 | `REVISED_NFR!A20:N20` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A25 | R3 | DEFERRED | Payment availability | — | Release owner to confirm | Future release acceptance evidence |
| NFR22 | `REVISED_NFR!A21:N21` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A26 | R1 | MODIFIED | Define 100 concurrent active sessions, workload/steady state and error denominator | 023 | Tech Lead + QA | Repeatable load profile and error report |
| NFR23 | `REVISED_NFR!A22:N22` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A27 | R1 | MODIFIED | Verify RPO ≤24 h and RTO ≤8 h baseline in representative restore drill after approval | — | Tech Lead | Pending timestamped restoration exercise |
| NFR24 | `REVISED_NFR!A23:N23` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A28 | R1 | MODIFIED | Correlation ID across Web/Core/Worker/AI; decide Collector requirement and redact request data | 024 | Tech Lead | Sanitized trace and redaction report |
| NFR03 | `REVISED_NFR!A24:N24` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A34 | R1 | MODIFIED | Label SUS as usability; confirm ≥70 gate, participant protocol and accessibility division | — | UX + QA | Pending SUS scoring and task completion |
| NFR07 | `REVISED_NFR!A25:N25` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A35 | R1 | PENDING DECISION | Decide UI, prompts, reference and feedback language and mixed-language rules | — | UX + AI | Pending locale/mixed-language cases |
| NFR08 | `REVISED_NFR!A26:N26` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A36 | R1 | MODIFIED | Test accessibility and browser range against approved WCAG criteria | 022 (partial) | UX + QA | Automated, keyboard and screen reader evidence |
| NFR06 | `REVISED_NFR!A27:N27` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A42 | R1 | PENDING DECISION | Crosswalk unit economics and immutable audit; assess cost by attempts and evidence linked to FR32/38 | 014/021 | Interview/Worker + QA | Cost reconciliation and audit proof |
| NFR10 | `REVISED_NFR!A28:N28` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A43 | R3 | DEFERRED | Payment security in WB versus transaction record retention in B Section 7.2 line 2564 and retention in SEC Section 3 | — | Release owner to confirm | Future release acceptance evidence |
| NFR11 | `REVISED_NFR!A29:N29` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A44 | R3 | DEFERRED | Transaction integrity vs refunds wording in B Section 7.2 | — | Release owner to confirm | Future release acceptance evidence |
| NFR12 | `REVISED_NFR!A30:N30` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A45 | R1/R3 | MODIFIED | Separate R1 answer idempotency and later billing reliance. B Section 7.2 uses NFR12 for receipt delivery | 008/009 | Interview/Worker | Replay/incompatible payload results |
| NFR15 | `REVISED_NFR!A31:N31` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A46 | R3 | DEFERRED | Auditability for deferred actions. B Section 7.2 uses NFR15 for price grandfathering | — | Release owner to confirm | Future release acceptance evidence |
| NFR16 | `REVISED_NFR!A32:N32` / ORIGINAL_NFR_ไม่ใช่เชิงหน้าที่!A47 | R3 | DEFERRED | Tax policy and platform applicability | — | Release owner to confirm | Future release acceptance evidence |

### REVISED_RBAC

Permissions are checked at the server. Owner is Auth/RBAC with the route owner and QA. Expected evidence for each committed row is a released-route allow/deny result with ownership and phase constraints. Future rows require release-specific cases. TC-003/004 are existing partial checks.

| Related ID | W source / original reference | W release | Disposition | Permission issue and proposed acceptance | Existing or pending coverage |
|---|---|---|---|---|---|
| FR01 | `REVISED_RBAC!A9:S9` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A2 | R1 | UNCHANGED | Allow public registration/sign-in as applicable and enforce actor/session rules | 001/002 |
| FR02 | `REVISED_RBAC!A10:S10` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A3 | R1 | MODIFIED | Own profile and authorized support scope only | 003/005 partial |
| FR03 | `REVISED_RBAC!A11:S11` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A4 | R2 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR04 | `REVISED_RBAC!A12:S12` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A5 | R1 | PENDING DECISION | Public metadata only unless trial explicitly approved; published/reviewed bank for eligible users | 006; pending guest denial |
| FR05 | `REVISED_RBAC!A13:S13` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A6 | R1 | PENDING DECISION | Guest trial marker conflicts with proposed no-trial launch; allow owned sessions | 007/008; pending guest case |
| FR05-V | `REVISED_RBAC!A14:S14` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A7 | R2 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR05.1 | `REVISED_RBAC!A15:S15` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A8 | R2 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR06 | `REVISED_RBAC!A16:S16` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A9 | R1/R2 | PENDING DECISION | Guest conditional timer follows OD-07 and OD-10 | Pending |
| FR07 | `REVISED_RBAC!A17:S17` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A10 | R2 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR08 | `REVISED_RBAC!A18:S18` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A11 | R1 | PENDING DECISION | Confirm guest scoring and purpose-limited admin review | 011/012; pending guest case |
| FR09 | `REVISED_RBAC!A19:S19` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A12 | R2 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR10 | `REVISED_RBAC!A20:S20` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A13 | R2 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR11 | `REVISED_RBAC!A21:S21` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A14 | R1 | PENDING DECISION | Allow owned feedback and resolve guest trial flag | 013; pending guest case |
| FR12 | `REVISED_RBAC!A22:S22` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A15 | R2 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR13 | `REVISED_RBAC!A23:S23` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A16 | R1/R2 | PENDING DECISION | Basic summary should only expose owned data if approved | Pending |
| FR14 | `REVISED_RBAC!A24:S24` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A17 | R1 | UNCHANGED | Verify own-history access plus support permissions if approved | 003/018 |
| FR15 | `REVISED_RBAC!A25:S25` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A18 | R1 | MODIFIED | I25:J25 still says Web & Mobile; align distinct native/Responsive Web permissions | 022; pending stage denial |
| FR16 | `REVISED_RBAC!A26:S26` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A19 | R2 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR17 | `REVISED_RBAC!A27:S27` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A20 | R1 | MODIFIED | Guest notice and purpose-scoped release. Separate P0 research access | 019; pending purpose checks |
| FR18 | `REVISED_RBAC!A28:S28` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A21 | R3 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR18.1 | `REVISED_RBAC!A29:S29` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A22 | R3 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR19–FR21 | `REVISED_RBAC!A30:S30` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A23 | R3 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR22–FR29 | `REVISED_RBAC!A31:S31` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A24 | R3 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR30 | `REVISED_RBAC!A32:S32` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A25 | R3 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR31 | `REVISED_RBAC!A33:S33` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A26 | R3 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR32 | `REVISED_RBAC!A34:S34` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A27 | R1 | PENDING DECISION | Decide Finance scope of audit read; no mutation or unrelated event reads | 021; pending role access |
| FR32.1 | `REVISED_RBAC!A35:S35` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A28 | R3 | DEFERRED | Apply documented role, entitlement, consent and ownership per action only when the later release is approved | Future release |
| FR33 | `REVISED_RBAC!A36:S36` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A29 | R1 | PENDING DECISION | Clarify Guest trial session marker and owned recovery | 010/017; pending guest case |
| FR34 | `REVISED_RBAC!A37:S37` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A30 | R1 | PENDING DECISION | Define publish, rollback and review action ownership; no implied R1 researcher portal | 004/006/021 partial |
| FR35 | `REVISED_RBAC!A38:S38` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A31 | R1 | MODIFIED | Own requests, segregated privileged processing, completed evidence | 020 partial |
| FR36 | `REVISED_RBAC!A39:S39` / ORIGINAL_RBAC_สิทธิ์ผู้ใช้!A32 | R1 | PENDING DECISION | Align conditional Guest retry and bounded Admin review/appeal | 016/017 partial |
| FR37 | `REVISED_RBAC!A40:S40` / Part 2.1 | R1 | ADDED | Registered intern session setup; resolve guest trial and Admin permission | 005 partial |
| FR38 | `REVISED_RBAC!A41:S41` / Part 2.1 | R1 | ADDED | Deny unapproved roles. Approve L41 finance visibility and M41 Admin read versus quota management | 004/014/015 partial |

FR15-M has no individual RBAC row. Preserve the gap and add a phase-scoped mapping after OD-02. For FR19–FR21 and FR22–FR29, split action-level test mappings within the RTM while retaining original grouped workbook rows.
