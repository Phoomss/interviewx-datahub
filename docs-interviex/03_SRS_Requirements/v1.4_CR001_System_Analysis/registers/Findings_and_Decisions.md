# Project-wide Findings and Decisions
Repository Edition v1.0 — Ready for Team Review
**สถานะ**: OPEN จนผู้มีอำนาจบันทึกมติ/หลักฐานจริง. BLOCKING ระบุว่าบล็อก gate ใด ไม่ใช่บล็อกการส่งเอกสารทั้งหมด. ข้อเสนอ owner ระบุทีมที่ควร review ไม่ใช่การเปลี่ยน assignee ใน Jira.

## A. ข้อคลาดเคลื่อนที่ตรวจเอกสารโดยตรงและข้อเสนอแก้ไข
| ID | หลักฐาน / สิ่งที่พบ | คำตัดสินที่เสนอ / เกณฑ์ปิด | ผู้ตรวจที่เสนอ | Gate / สถานะ |
|---|---|---|---|---|
| AF-01 | S09 FR row27 I/J = R1+R2; RBAC row17 L/M = R2 deny R1; RTM rows27/84 J/K = R2 | Basic active in R1, advanced R2; แก้ source metadata แบบ versioned, TC-006 pool/owner cases | BA/QA, Interview, PM | Baseline/implementation; OPEN |
| AF-02 | S09 FR row32, RTM row32: generic conditional/inactive; S02 §2.3 text core | แยก Text ผ่าน FR05 จาก Voice/Mixed; เพิ่ม split applicability โดยไม่เพิ่ม FR count | PM, BA/QA, Interview | Baseline; OPEN |
| AF-03 | S09 RBAC rows14/15/20/26; S02 §4.3, S08 TC-004 | role/action/owner/release/consent; deny voice/no raw audio admin/researcher; action-level matrix พร้อม acceptance | Auth, QA, PM | Security contract; OPEN |
| AF-04 | S09 RTM row93 split deny active/positive inactive; S08 §6 TC-004, R2-01 | TC-004 mandatory negative เมื่อ Voice off; positive Text ตาม FR05/TC-007/008; R2-01 positive inactive จน gate | QA, Auth, PM | RTM correction; OPEN |
| AF-05 | S13 §5: legacy OD-09/AOD-11 เรียก FR13 ส่วนเสริม | FR14 history R1, FR13 radar R2 planned; update register via CR | BA/PM | Interpretation resolved; formal OPEN |
| AF-06 | S13 §5: legacy approval labels SRS §2.2/2.3, S12 signoff | แยก base signoff, CR approval, advisor, applicability และ execution; S12 current authority | PM/BA/QA | Interpretation resolved; formal OPEN |
| SYS-01 | S13 §5: TOC เก่าใน SRS เรียก R2 mobile; native FR15-M stretch | แก้ TOC รุ่นถัดไป ไม่อ้าง mobile mandatory | BA/PM | Editorial; OPEN |
| SYS-02 | S13 §5: EN/ChatGPT upload snapshots เก่า; S01 guide | ติดป้าย legacy ชัดเจน หลีกเลี่ยง copy ขอบเขตเก่า; revalidate cross-links | BA/PM | Handoff; OPEN |
| SYS-03 | S09 RTM 100 แถว PLANNED; 5 positive Voice NOT ACTIVATED + 4 split deny active/positive inactive | แยก evidence of execution กับ label; QA run actual ตาม gate และบันทึกผล | QA/owners | Release; OPEN |
| SYS-04 | context/ อธิบายระบบ DataHub ต่าง context; S03/S04 DataHub offline | แยก architecture product vs dataset workbench; Tech รับรอง interface/diagram | Tech | Architecture review; OPEN |
| SYS-05 | L legacy docs UX / architecture; S02 WCAG 2.2 AA | ใช้ baseline ใหม่เมื่อ conflict; review viewport/route/UI claims | UX/BA | Design handoff; OPEN |
| SYS-06 | Internal UX review — competency crosswalk | Pending BA and expert reconciliation before the relevant freeze | BA/Expert | P0/freeze; OPEN |

## B. สัญญาระบบและข้อกำหนดที่รอตัดสินใจ
| ID | ประเด็น/หลักฐาน | ข้อเสนอและหลักฐานปิดประเด็น | ผู้พิจารณาที่เสนอ | Gate / สถานะ |
|---|---|---|---|---|
| SYS-07 | OD-05/06, AOD-02/03, FR08/11; S06 §4 | ยืนยัน rubric/version/weights/anchors/NA/null/rounding, expert calibration log; ห้ามตั้ง score thresholds เอง | Tech/AI, Expert, Advisor, QA | AI contract & research; BLOCKING |
| SYS-08a | FR05/33/36/38, S04 §2/3; related internal UX evidence remains under review | Server authoritative draft/recovery; API enum, error, timeout, retry, polling, expiry, cancellation, atomic/unique ledger; contract + tests | Interview/Tech/Auth/QA | Implementation; BLOCKING |
| SYS-08b | FR04/07/37; related internal UX evidence remains under review | Stable published IDs, pool insufficient guard; count/category constraints; no arbitrary repeat; signed configuration + TC-006 | Interview/BA/QA | Implementation; BLOCKING |
| SYS-08c | FR34/35/36, AOD-05/07; related internal UX evidence remains under review | Separate governance UI vs R1 process/Seed/Git PR; action owner, DSR TTL/SLA, appeal version audit; approved workflow | Auth/Tech/BA/Privacy | Contract & privacy; BLOCKING |
| SYS-09 | OD-01/03/12, AOD-07/08/11, S06 §1/5 | P0 target-specific participant plan, consent/withdrawal, actual expert readiness, sample size, IRB/institutional record; no research use before approval | Advisor/PM/BA/Expert | Research execution; BLOCKING |
| SYS-10a | NFR04/05/22/23/24, OD-11/AOD-10 | Approve observation window, latency/load/error denominator, target and recovery proof; k6 and host separately | Tech/QA, Advisor as research related | Quality gate; BLOCKING |
| SYS-10b | NFR06/FR38, AOD-06 | Daily/session quota, cost read vs change permission, retry/reconcile policy; actual measurement/resources; R2 cloud budget | Tech/Interview/Auth/QA | R1/R2 gate; BLOCKING |
| SYS-11a | CR-001, VG-01..08, R2-01, NFR18 | Development authorization and release acceptance separate; STT feasibility, audio TTL/ACL, budget, text regression; recording is conditional | PM/Deputy/Tech/Privacy | R2 Voice only; DEFERRED until gate |
| SYS-11b | FR19–31, AOD-06 | Determine gateway sandbox contract, signature, idempotency, refund SoD and policy; no live charges; E2E sandbox evidence | Interview/Tech/QA | R3; DEFERRED |
| SYS-11c | FR18/18.1/32.1, NFR17 | Research portal project consent/authority, export fields, audit/deidentification policy; IRB if applicable | Auth/BA/Advisor/Privacy | R3; DEFERRED |
| SYS-11d | OD-02 / FR15-M | Native mobile stretch after R1–R3 + research, only spare time | PM/team | Stretch; DEFERRED |
| SYS-12 | AOD-04/10, NFR07; related internal UX evidence remains under review | Validate TH/EN/mixed feedback, research language strata, SUS and accessibility; full UI bilingual R2 | UX/BA/Expert/Advisor | P0 & UX review; ASSUMPTION |
| SYS-13 | OD-04/AOD-03, S06 paired A/B/C and holdout | Freeze protocol before holdout; confirm model size using calibration, blind rater/adjudication and metric thresholds | Tech/AI/QA/Expert/Advisor | Research; BLOCKING |
| SYS-14 | S12 team approval 30 Dec vs advisor pending | Obtain real advisor signature for CR-001 scope; team review consolidated report; preserve 27/30 Dec history | PM, Advisor | Governance; OPEN |
| SYS-15 | Source references to DB/OpenAPI; this audit didn't execute | Review actual SQL, public/internal OpenAPI, migrations, fixtures, legacy compatibility and test logs; capture SHA and diff | Tech/Auth/Interview | Implementation; BLOCKING |
| SYS-16 | Internal UX review follow-up | Review outstanding recommendations with accountable owners and obtain P0 evidence where applicable | UX/BA/owners | UX review; OPEN |
| SYS-17 | Jira key, project workflow, actual reviewer/due dates unknown | Confirm existing issue key and PM merge policy. Do not duplicate parent or change assignments/sprints without authorization | PM/Deputy PM | Handoff; OPEN |

## C. Approval decision checklist
- [ ] PM/BA confirms source precedence and proposed metadata corrections; issue-by-issue closure evidence.
- [ ] Technical owners approve API/DB/security/worker/ledger and version compatibility; tests defined.
- [ ] Expert/advisor confirms rubric, target population, evaluation metrics and protocol.
- [ ] Institutional approval and consent/withdrawal declared before actual research.
- [ ] Voice Development Authorization then Release Acceptance recorded separately, if pursued.
- [ ] Verify actual RTM run results; never mark PASSED based on document review.
- [ ] Jira closure only for document task once team review criteria met; separate release and research gates remain.
