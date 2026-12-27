# InterviewX v1.4 Documentation Audit

## 1. Executive Summary

**NOT READY for proposal defense as a synchronized v1.4 candidate.** The repository records Stage 2 direction approval for Software Developer Internship-first. Final team and advisor sign-off remains open. A v1.4 Chapter 1 draft already exists. The proposal can build on it, the v1.3 working SRS and workbook, and the existing architecture without expanding R1. The critical work is to make the R1 commitment explicit, qualify the survey evidence, and approve a reproducible AI evaluation protocol and rubric.

Source IDs resolve to exact repository paths and versions in the [document inventory](InterviewX_v1.4_Document_Inventory.md). Workbook references use native worksheet and cell coordinates. Proposed corrections below are **PROPOSED** and approval status is recorded in the [decision register](InterviewX_v1.4_Open_Decision_Register.md).

## 2. Documents Inspected

The review used the current 18-file internship-first pack, the prior three-role pack, legacy proposal/SRS and approval records, requirements/RTM workbooks, original and rebased diagrams, documented contracts and ERD, survey CSV and aggregates, testing/DevOps notes and DataHub governance sources. Word text and proposal PDF text were extracted for comparison. The mirrored ZIP member list was inspected. The review used the repository snapshot and did not verify provider terms or externally held advisor records. Excel sheets were inspected read-only. The inventory identifies archive and backup records separately. Repository baseline was clean at `897eead` on `docs/v1.4-proposal-readiness`.

## 3. Documents Missing or Inaccessible

**PENDING VALIDATION:** Complete internship-first proposal beyond P Chapter 1, signed current approval record, focused recruitment and sample evidence, reviewed content release, held-out human scores, approved evaluation plan, current RTM with ownership/evidence, confirmed availability and budget, and DataHub interchange approval. Existing related plans are listed in the inventory. External advisor records and standalone research sources were outside local evidence. No application files were inspected.

## 4. Current Documentation Baseline

| Layer | Evidence | Authority |
|---|---|---|
| EXISTING BASELINE | SIGN Section 5 lines 137–144 explicitly names SRS v1.1 and proposal v1.3 FINAL; WB v1.2 `ทะเบียนการตัดสินใจ!A4:H4` records D-M01 approved | Historical sign-off applies to the listed artifacts. B and WB are v1.2 team-revised engineering evidence. Separate advisor approval for those v1.2 revisions is PENDING VALIDATION |
| HISTORICAL | G Sections 2–3 lines 34–38 and WOLD `REVISED_FR!A1:M2` | Original and superseded three-role draft remain historical evidence |
| VERIFIED direction record | G Section 1 lines 7–10; O Sections 1–2 lines 3, 11, 26–35; ST2 header lines 3–5 | Later documents record OD-01 direction approval at draft stage. ST2 is a proposal checkpoint. Decision minutes or separate signatures for direction were not located |
| PROPOSED working pack | S front matter line 3; W `REVISED_FR!A1:N2`; A header; P lines 3–5 | Working authority for comparison only. P is an existing v1.4 chapter draft, A is labelled v1.2 scope-rebased draft within the v1.3 pack |
| Separate DataHub documentation | H Section 10 and DBP Sections 1–5 | Authority on documented DataHub controls within its own domain |

## 5. Verified Findings

| ID | Priority / evidence | Issue and exact source | Proposed correction, reason and impact |
|---|---|---|---|
| F01 | P0 VERIFIED | Direction approval versus an unsigned release baseline. G Section 1 7–10, O Section 1 3–22 and Section 2 26–35, SIGN Section 5 137–144 | Record the direction decision and remaining approvals by artifact, version and date. Synchronize P, S, W, MK and L against a signed scope table |
| F02 | P0 VERIFIED | Mixed legacy survey covers general jobs, admission and scholarships. SUR Sections 1–6 lines 26–151, RAW A1:V103, AGG A1:G71, P Section 1.1 19–25 | Bound the rationale to the legacy respondents and put internship validation in P0. Revise P, MK, slides and V |
| F03 | P0 VERIFIED | Guest Trial, progress, timer, bilingual UI and admin workflow shift across drafts. P Section 1.5.1 82–94, W `REVISED_RBAC!I18:I18`, `REVISED_FR!A31:N31`, L Section 2 84–97, O 17–20 | Approve one release/permission table. Carry optional items visibly into L and synchronize P/S/W/diagrams/tests |
| F04 | P0 VERIFIED | Rubric semantics diverge. Legacy AI0 Section Architecture line 49 includes Confidence & Professionalism. P Sections 1.2, 1.7 lines 31–33, 205–210 and W `REVISED_FR!A13:N14` describe five dimensions. V Section 2 37–43 uses four except for technical | Version a criterion applicability matrix, anchors, scale and N/A handling. Align S, W, contracts, cases and diagrams. Preserve legacy rubric history |
| F05 | P0 VERIFIED | AI evaluation draft specifies blind raters and correlation but leaves a paired comparison, held-out protocol, disagreement handling and estimands underspecified. V Section 4 82–90, P Section 1.7.6 212–219, TC Section Cases line 36 | Approve a bounded A/B/C protocol using the same held-out answers and an independent human reference. Connect P, V, NFR02 and test evidence |
| F06 | P1 VERIFIED | B FR08 Section 2 lines 419–420 outputs 0–10. API Section EvaluationResult lines 50–51 and PUB Section Evaluation lines 332–333 use 0–100. O line 15 leaves the decision open | Approve canonical numeric and display scales, rounding, applicability and provenance. Align P/S/W, API documentation and ERD with OD-05 |
| F07 | P1 VERIFIED | B Section 7.2 2510–2513 and 2562–2563 label NFR02 explainability and NFR06 immutable audit, whereas W `REVISED_NFR!A15:N15,A27:N27` labels them AI accuracy and unit economics. B FR08 420 supports the ≥0.70 legacy target | Preserve IDs and both source meanings in the crosswalk. Give accuracy, evidence/provenance, audit and cost explicit acceptance links. Align B baseline references, S/W, RTM and Q |
| F08 | P1 VERIFIED | B Section 7.2 2516–2517, QA0 DoD line 50, Q Section 2 21–24 and TC-023 line 34 mix multiple latency targets and mocked AI | Approve benchmark boundary, environment and threshold. Use mock for controlled application load and provider runs for real evaluation latency. Update Q/TC/RTM and P |
| F09 | P1 VERIFIED | W `REVISED_RBAC!L41:M41` permits scoped Finance Admin cost access while L Section 2 line 100 defers commercial and billing scope. A D23 and W `REVISED_RBAC!K37` also need explicit phase/permission for researcher-related review | Make cost read/manage, content review and research access explicit by action and stage. Trace deny/allow evidence in W/S/SEC/TC |
| F10 | P1 VERIFIED | SEC Sections 2–3 23–40 covers masking and deletion broadly, but RAW Q20/Q21 conflict and a separate P0/R1 research lifecycle is unspecified. A D10 lines 373–408 and D13 lines 500–542 cover platform/R3 flows | Document collection permissions, provider boundary, per-artifact retention and verified deletion. Use privacy-safe aggregate evidence in P/V and add checks to RTM |
| F11 | P1 VERIFIED | TC lists 25 cases at lines 8–36, lacks a per-case owner and evidence field, and its WCAG case tests only selected properties. RTM Sections 1–2 represents the superseded pack | Join current requirements to acceptance criteria, actual case IDs, owners and expected evidence. Include restore, locale, full accessibility review and hosted evaluation cases |
| F12 | P1 VERIFIED | L Sections 4–6 lines 144–216 ties deferred features to upfront data/schema and flags. FEAS Sections 1–3 is for earlier scope, with budget assumptions in COST Section 3 | Estimate current core and research work by existing owner and phase. Retain Go/No-Go and defer speculative build work. Update delivery plan and defense slides |
| F13 | P1 VERIFIED | W `CHANGE_SUMMARY!B16:E16` uses before/after formula comparison for FR/NFR and a `COUNTIF` status label for RBAC. Priority change is a separate measure that overlaps primary change categories. W `REVISED_RBAC!A9:S41` groups some FRs and has no separate FR15-M row | Document non-additive counts, validate the formula reach and reconcile split/grouped permissions explicitly. Preserve originals |
| F14 | P2 VERIFIED | H Section 10 367–391 describes frozen Track A/B datasets and intended-use readiness. V Section 3 47–78 describes interview content metadata. Neither is an approved interface/release for this use | Define optional offline versioned import evidence with licensing and provenance. Keep InterviewX workflow independently operable |
| F15 | P2 VERIFIED | A D15 lines 575–606 retains Kubernetes showcase and D16 begins at 607; I Section 1 line 19 keeps Docker Compose and avoids new Kubernetes. A D26/D27 lines 971–1040 are pipeline and recovery views | Label showcase as historical or optional sandbox and distinguish hosted deployment. Retain actual design invariants and reconcile diagrams and DevOps documentation |
| F16 | P3 VERIFIED | L title, Sections 3–4 and 6.1 lines 105–178, 195–198 use “Hidden” and staged surprise wording | Rename candidate delivery guide and report optional enhancements transparently. Keep gates and historical playbook |

## 6. Historical versus Active Requirements

WB legacy D-M01 names R2 Native Mobile, and legacy SRS/RBAC/diagram views can describe shared platform access. OD-02 proposes moving FR15-M to Bonus while FR15 retains Responsive Web including mobile browsers. The original Universal Job, scholarship and visa references are **HISTORICAL** in SUR/B/PBASE and **OUT OF SCOPE** for the proposed R1 (ST2 Section 3.1 line 82). IT/software admission, junior and specialist roles are **DEFERRED** in D Section 3.2 lines 46–51 and P Section 1.5.5 lines 169–173. The earlier Frontend/Backend/QA split is **HISTORICAL** (G Section 2 line 35). Academic CV evaluation, resume/JD personalization and senior interview scope have no positive R1 commitment in P Section 1.5.1 and D Section 3. Keep them outside proposed R1, with any later work requiring validation. Question material based on academic or personal software projects refers to interview practice, consistent with P Section 1.1 line 19 and V Section 2 lines 39–42.

## 7. Critical Contradictions

F01–F05 block the proposal narrative and evaluation design. F06–F09 block contract-level acceptance. In particular, “Stage 2 Direction Approved” is a document-recorded direction decision with blank final signatures, and “5 dimensions” can mean a rubric family or a mandatory result on every answer. Record these meanings explicitly. FR34 CMS and FR36 appeal differences are genuine scope choices, reflected in L Section 2 lines 91–92 and S FR34/FR36.

## 8. Scope Gaps

| Proposed classification | Features and pending conditions | Evidence |
|---|---|---|
| P0 Research and Validation | Focused interns and expert validation, category coverage, rubric/knowledge review and held-out protocol | D Section 3 lines 40–51, V Sections 1–4 |
| R1 committed candidate | Responsive Web, text, profile, four-category Question Bank, rubric scoring, evidence feedback, question-appropriate STAR, history, baseline content governance and AI cost/accounting/security | P Section 1.5.1 lines 88–103, W `REVISED_FR!A9:N22,A50:N51`, L Sections 1.1–1.4 |
| Optional Enhancement | Timer, guest trial, basic dashboard, advanced cost UI, admin CMS UI, full locale switcher and Native Mobile (historical Bonus proposal). Full localization is a pending NFR07 change | O 12,17–20; L Section 2 86–101 |
| Future Work | Voice, advanced English coaching and dashboard, career expansion, paid subscriptions, researcher portal; offline DataHub interface if justified | P Section 1.5.5 169–173, D Section 3.2, L Section 2 98–101, H Section 10 |
| Out of Scope for R1 | Unrelated jobs, scholarships, visa, senior/specialized tracks, academic CV assessment, resume/JD personalization, recruitment decisions and trait assessment | ST2 Section 3 line 82, D Section 3, P Section 1.5.5 180–184 |

Confirm “General Software Developer Internship — Fundamental Level” as the proposed one-level profile. General motivation, behavioral teamwork, situational reasoning and fundamental technical explanations form the four categories. Include course/personal project descriptions and observable problem-solving and technical communication within those categories. D Section 3.1 lines 40–44 and V Section 2 lines 37–43 provide supporting scope, with the display title and coverage pending team approval.

## 9. Research Gaps

P lines 3–5 title the platform broadly and Section 1.1 19–25 narrows R1. Retain the broader platform vision if approved and state the assessed population in both languages. Tie objectives Section 1.2 lines 31–33 to RQ Section 1.3 lines 39–41, a design acceptance matrix, human-score comparison and an annotated feedback review. Add a compact conceptual framework from question/answer and approved criteria through AI feedback to measurable outputs. P Section 1.7 is an SDLC plan with an evaluation sketch. Integrate research gap, grounded related-work references and a methods/limitations section into the controlled full proposal. Claims about difficulties specific to interns and lack of comparable practice environments need supporting evidence or hypothesis labels. P Section 1.5.5 already excludes selection and trait assessment. Preserve that boundary and describe practice utility in Section 1.6 as an expected benefit. Claims about learning gains require a separate adviser-approved pre/post design with comparable prompts, blind scoring, attrition and practice-effect handling, and a comparator for causal attribution. Existing objectives can be answered by evaluating output quality without a learning-gain claim.

### Survey verification

RAW `A1:V103` contains 102 data rows and 21 questions plus timestamp. Every AGG listed row (`A2:G71`) was reproduced using exact single-choice or comma-delimited option mentions and rounding count ÷ 102 to two decimals. Q2/4/8/11/17 are multi-select, so totals can exceed 100%. Q1 shows 68 students (66.67%) and 19 recent graduates (18.63%). Q2 reports 66 job (64.71%), 38 admission (37.25%), 27 scholarship (26.47%). Q4 shows 70 anxiety (68.63%) and 65 lack of confidence (63.73%). Q6 shows 64 without feedback (62.75%). Q9 ≤1 hour is 65 (63.73%). Q11 shows 94 question simulation (92.16%), 58 scoring/feedback (56.86%) and 55 automatic analysis (53.92%). Q12 shows 84 both channels (82.35%). These match P Section 1.1 and ST2 Section 2 where cited. Target recruitment frame and representativeness remain **PENDING VALIDATION**. No internship-specific sampling variable was identified in the questionnaire.

RAW Q7 conditional field (`G2:H103`) has 58 nonblank responses, including 24 from people answering “never” to Q6. Q20 yes is 63 (61.76%) and the follow-up field has 67 nonblank values, including nine from respondents who selected no (`U2:V103`). Before secondary analysis, use a documented skip rule and respondent-level consent review, retain aggregate counts only for the defense, and prevent contact reuse based on field presence. No contact values are included here.

Focused P0 protocol (**PROPOSED**): recruit students preparing for general Software Developer Intern or co-op interviews and consult interviewers/recruiters with relevant experience. Ask which fundamentals and answer difficulties they encounter and what usable evidence-based feedback looks like. Record purposive recruitment limits, inclusion criteria, sample rationale by study purpose, question piloting, consent and withdrawal. Expert availability, sample sizes and recruitment channels are pending. Sources V Section 1 lines 10–29 and D Section 3.1 lines 40–44.

## 10. AI Evaluation Gaps

F04–F07. The documented internal contract accepts a general map of dimension scores (API Section EvaluationResult lines 50–51). Review that contract against fixed rubric IDs and explicit applicability before sign-off. Align S/W/AI documentation around FR08 and FR11. **PROPOSED:** common Relevance, Structure, Logic and Completeness when supported by the prompt. Technical Correctness applies where a question makes a technical claim assessable against an approved reference. Behavioral and experience questions may use STAR as guidance and accept study, personal or volunteer projects. Situational prompts can use a reasoned prospective sequence. Use one canonically approved scale and anchored per-criterion levels for irrelevant/incorrect, partial, adequate and complete answers. Document correct alternatives and misconceptions with the question. Compute the weighted mean over applicable scored criteria and rescale to the approved overall interval. An N/A criterion has no contribution. If essential evidence is missing, record insufficient evidence and leave the aggregate unavailable. Weights, rounding and thresholds remain pending.

Feedback should contain overall and applicable criterion scores with observable answer excerpts, strengths, missing concepts, precise corrections and actionable next steps. Include rubric, question, reference and evaluation versions plus status. Explain outcomes with concise evidence annotations. Do not include hidden reasoning. Proposed dispositions derived from FR05, FR08, FR11, FR36, NFR20 and A D08/D27:

| Case | Proposed documented outcome |
|---|---|
| Blank | Validation response with no evaluation attempt |
| Irrelevant or ambiguous | Mark relevance or insufficient evidence under approved anchors. Ask for clarification if needed |
| Alternative correct answer | Credit supported equivalents and offer review for uncertain cases |
| Thai/English mixed answer | Apply approved language policy and judge concepts independent of code-switching where supported |
| Untrusted instructions in a response | Treat as answer data, protect evaluation boundaries and route unverifiable outputs to review |
| Structured output invalid | Validate then bounded retry or failure/review. No fabricated score |
| Provider timeout or rate limit | Queue/retry under policy with idempotency, quota accounting and user-visible status. Terminal outcome when exhausted |
| Missing approved reference | Hold technical criterion or flag for review. Identify missing reference without inventing support |

**PROPOSED evaluation design:** A common hosted model with general evaluation prompt; B same model with structured rubric; C same model with structured rubric, approved references, anchors and output validation. Compare on the same held-out questions/answers and fixed reporting scale. Freeze prompt/model/rubric/reference versions and sampling configurations. Define comparable output extraction, order randomization, repeat runs, retries and missing-output accounting. Interpret B vs C as the effect of a bundle unless further comparisons are approved. At least two independent blinded scorers per answer as proposed in V Section 4 lines 84–88. Calibrate on a separate split, report pre-adjudication agreement and define independent adjudication and consensus reference. Account for repeated participants/question families, selection bias, expert disagreement, model drift, language imbalance and limited power.

Preselect Pearson for linear association and Spearman for rank association if appropriate. Use MAE on the canonical scale with uncertainty, and an absolute-agreement ICC with declared model/unit or weighted kappa on ordinal anchors. Define unit and denominator for verified excerpt support, grounded technical feedback, repeat-score consistency, failures, P95 time from submit to visible result and total cost per evaluation including retry allocation. Test SUS separately as perceived usability, and measure feedback usefulness with a separate instrument if retained. B FR08 and W NFR02 carry ≥0.70 as legacy correlation target, with statistic and metric placement pending. V Section 4 and O line 14 leave MAE ≤15 and other gates proposed. W `REVISED_NFR!A24:N24` includes SUS ≥70 pending baseline sign-off. Report any zero-failure evidence claim with its denominator and sample and separate quality evidence from functional schema validation.

## 11. Dataset Documentation Gaps

V Sections 2–3 plans 50 questions (10/15/10/15) and offers sample metadata. W FR04 `REVISED_FR!A11:N11` and ST2 Section 2.2 lines 35–40 are planning sources. Coverage, source rights, review and high-quality held-out labels require separate evidence. Extend V with linked assets: competency catalog → reviewed question bank → reference knowledge, expected concepts, alternatives and misconceptions → versioned rubric/anchors → independently scored answers with development/calibration/held-out split → a distinct edge-case test collection. Each asset needs purpose, author/source and rights, language, schema and version, competency mapping, review state and evidence, privacy/retention, usage restrictions and release manifest. Mark authentic provenance, synthetic origin, AI generation, expert authorship and human validation as separate metadata attributes. Use grouped splits at participant/question-family level and prevent held-out answers or paraphrases from appearing in prompt examples or tuning. Preserve the original 50-question estimate as a plan and require reviewed assets before publication.

### Competency gaps and proposed descriptors

V Section 2 lines 37–43 provides topic-level coverage only. The following are proposed candidate descriptors for expert review. All entries are **PENDING VALIDATION**. Technical prompts should accept equivalent language/framework examples unless required by the question. These are interview explanations and provide limited evidence of practical execution.

| Proposed ID | Competency and fundamental expectation | Observable answer, expected concepts and misconception | Category / limitation / reference needed |
|---|---|---|---|
| C01 | Programming fundamentals | Trace control flow, values and errors. Distinguish assignment and comparison | Technical; code explanation only; introductory language-neutral reference |
| C02 | Object-oriented programming | Explain encapsulation, interfaces and composition with a case. Avoid equating inheritance with all reuse | Technical/project; design depth untested; OOP teaching reference |
| C03 | Basic data structures and algorithms | Select a stack, queue or map and explain basic trade-offs. Distinguish LIFO/FIFO | Technical; no coding benchmark; CS curriculum reference |
| C04 | Problem solving | State assumptions, propose steps and check edge cases. Avoid treating a single example as proof | Technical/situational; prompt-dependent; expert-reviewed examples |
| C05 | Database fundamentals | Explain key, relationship and consistency. Distinguish primary and foreign keys | Technical; no database operations test; relational DB reference |
| C06 | SQL | Explain JOIN and filtering with a sample. Address unmatched rows where relevant | Technical; only dialect-neutral basics unless specified; SQL reference |
| C07 | Git/version control | Explain commit, branch and merge workflow. Distinguish local commit and remote push | Technical/project; no repository skill evidence; Git reference |
| C08 | Web/HTTP fundamentals | Relate request, response, method and status. Distinguish safety and idempotence when asked | Technical; no deployment inference; vetted HTTP specification |
| C09 | API fundamentals | Describe contract, validation and errors. Differentiate transport status and application result | Technical; no particular framework; reviewed API examples |
| C10 | Software testing | Explain unit/integration and expected outcomes. Avoid inferring correctness from coverage alone | Technical/project; no coverage measurement; vetted testing reference |
| C11 | SDLC | Explain iteration and links among requirements, design, testing and delivery. Avoid presenting one lifecycle as universal | Technical/project; no process certification; course or engineering reference |
| C12 | Debugging | Reproduce, isolate and verify a fix. Avoid treating a guess as root cause | Situational/technical; no observed debugger use; reviewed bug scenarios |
| C13 | Software project experience | Name role, constraints, contribution and lessons from academic or personal work. Separate personal and team contribution | General/behavioral; self-report; expert-validated project scenarios |
| C14 | Teamwork | Describe coordination, action and outcome. Avoid unsupported personality inference | Behavioral/situational; observable narrative; reviewer-approved behavioral examples |
| C15 | Technical communication | Explain rationale, alternatives and outcome in an audience-aware sequence. Avoid equating fluency with technical correctness | Cross-category; rubric overlap requires calibration; reviewer-approved anchors |

## 12. Architecture Documentation Gaps

A D01–D03 cover context, containers and bounded components, D04–D05 ERD, D06 trust boundaries, D07–D08 async sequence/state, D09–D10 identity/privacy flows, D11–D13 deferred voice/billing/research, D14–D17 deployment/pipeline/recovery, D20–D23 use cases and D24–D27 platform/data/failure. Original Mermaid sources are in the inventory. I Sections 1–2 lines 12–33 documents NestJS-only Core DB ownership, stateless FastAPI over HTTP, Redis/BullMQ, transactional outbox, idempotency, retries/DLQ and stateful recovery on the Core side. Keep those boundaries. Align question/content versions and prompts, partial applicability and evaluation states across D04/D07/D08/D21/D26/D27 and contract documentation. Make D23 release and actor boundaries explicit. Update D24/D25 to label deferred native flows, and D14/D15 to distinguish R1 deployment and showcase. ERD/API schema compatibility remains an OD-06 design decision. No new architecture component, orchestration framework, vector store or model-training stack is justified by this audit.

### DataHub alignment

H Sections 2.4 and 10 lines 107–120, 367–391; DBP Sections 4–5 lines 69–89; DBR Section 2 lines 44, 70–71 distinguish provenance, licensing controls, sustainability of immutable manifests, Track A/B and approval/freeze checks. These sources govern DataHub and provide no permission to reuse resume or authentic records in InterviewX. **PROPOSED** optional offline handoff of approved non-PII question, competency, rubric, anchor, concept and reference artifacts with version IDs/checksums, provenance and allowed use, reviewer approval, compatibility and revocation policy. NestJS retains runtime ownership. Defer the interface until team/advisor approve a concrete release. DataHub readiness and any repository-reported tests provide context only.

## 13. FR/NFR/RBAC Gaps

The 9 `ORIGINAL_*` sheets in W match the corresponding WB cell values and dimensions on read-only comparison. Formatting equivalence and formula recalculation are reserved for the candidate workbook verification. The impact matrix provides a row-level disposition for all 43 FR, 24 NFR and 33 RBAC rows in the working workbook with test links and source coordinates. It distinguishes earlier workbook comparisons from new proposals. Priority checks include FR08 scale and FR38 dependencies and quota/ledger behavior, NFR02/06 source meaning, NFR03 SUS wording, NFR04/22 workload, NFR07 locale, NFR23 recovery and NFR24 redaction. Treat category tags such as FR13-Basic as traceability aliases pending approval. Preserve identifiers and do not allocate product requirement IDs in the audit.

## 14. Security and Privacy Gaps

F09–F10. SEC Sections 1–3 covers RBAC/ownership, token handling, audit, DSR and phase-based retention. Operationally define which raw answer text and excerpts may leave the system, stage and owner of data minimization/redaction, provider settings and retention verification (pending provider selection), deny-by-default logs/traces, and storage limits for text, results, drafts, consent events, logs, research extracts and backups. Define deletion propagation and verification, exceptions and minimal audit residue, and clarify P0 research access independent of the future R3 portal. Protect against untrusted-answer instructions and verify the output boundary. Use PDPA-oriented design language with team/advisor review of the claimed lawful basis, SLA and provider terms. Treat compliance status as **PENDING VALIDATION**.

## 15. Testing and Traceability Gaps

Q Sections 1–3 covers unit, integration/contracts, E2E, load, security and AI quality. TC rows lack consistent evidence ownership and validation assets. Keep separate acceptance lanes for deterministic software and research outcomes. Cover dataset rights and split checks, prompt safety and evidence validation, role/ownership, fallback and recoverability, native deferral and responsive accessibility, bilingual/Thai-mixed behavior, hosted performance and usability. Trace each active row to an approved criterion, candidate test ID and method, result, owner, release and evidence location. Existing TC IDs should be reused. New cases require proposal review. TC-023 mock results cannot provide Hosted LLM latency evidence.

## 16. Project Feasibility Gaps

Preserve ROLE v1.2 and S Section 1.8 ownership, with L Section 5 assigning Tech Lead/AI and DevOps, UX/Frontend, Auth/RBAC, Interview/Worker and BA/QA. Research recruitment and review compete with AI and QA delivery time. Propose explicit sequence: scope and consent decisions → focused research and expert agreement → reviewed content and protocol freeze → Core integration and test gates → held-out evaluation → defense evidence. Record confirmed role capacity, reviewer turnaround, schedule float, fallback and funding. COST Section 3 is earlier scope planning. Estimate hosted cost per scenario as input tokens × input rate plus output tokens × output rate summed across attempts, with provider billing units, currencies and retry/failure scenarios declared. Total projection equals expected runs and user evaluations × scenario-specific unit cost, plus infrastructure budget. Measurements, provider rate, caps and staff availability remain pending.

## 17. Proposed Changes

Approve a single R1 scope and glossary. Consolidate research method, competency, rubric and asset specification in a successor to V and incorporate the academic summary in P. Keep W as the executable source of requirement rows and permissions, maintain S/MK as narrative/views, and reconcile diagrams, RTM, SEC, L and proposal slides to the same version. See the [revision plan](InterviewX_v1.4_Proposed_Revision_Plan.md).

## 18. Changes Not Recommended

Preserve original workbook/sheets and historical decisions. Avoid broad rewrites, new models/components, deferred-feature schemas built for demos, forced DataHub runtime integration, universal STAR, or scope additions for participant gains without an approved design.

## 19. Required Team Decisions

Ratify R1 baseline, workflow and permissions (guest, dashboard, mobile, bilingual coverage, cost, content administration, appeals and personalizations), score/contract specifications, test gates, resource allocations and offline DataHub applicability. O Section 1 lines 11–22 and L Section 2 supply the prior positions. See the [open decisions](InterviewX_v1.4_Open_Decision_Register.md).

## 20. Required Advisor Decisions

Confirm defended population, terminology and submission package, study objectives, ethics/consent process, metric/protocol and reviewer/sample rationale, and claim limits. SIGN Section 5 applies to earlier proposal. P Sections 1.2–1.3 and 1.7 and V Sections 1,4 are proposed evidence.

## 21. Prioritized Revision Plan

P0 close F01–F05 with explicit scope and approved research design. P1 resolve F06–F13 and acceptance traceability. P2 address F14–F15 for subsequent implementation preparation. P3 fold F16 into the next playbook version. All require Gate A authorization before candidate revisions.

## 22. Proposal Readiness Status

**NOT READY.** The repository supports a focused candidate after the scope and methods decisions. The available documents already contain a focused Chapter 1 draft, a controlled requirements workbook and an architecture that can support the proposed core. Defense readiness depends on a synchronized approved scope, survey evidence limits and a feasible evaluation protocol. Results, expert validation and release readiness remain pending.

## 23. Approval Checklist

- [x] Working baseline and historical sources identified.
- [x] Five read-only audit deliverables prepared and scoped to Gate A.
- [ ] Team agrees scope, release map and permissions.
- [ ] Advisor approves academic and research decisions.
- [ ] Gate A explicit authorization received as `APPROVE INTERVIEWX v1.4 DOCUMENTATION REVISION`.
- [ ] After authorization, review candidate change log, workbook integrity, updated references and sign-off.
