# InterviewX — Research Methodology, AI Evaluation & Dataset Specification v1.4 Candidate

**สถานะ PROPOSED / PENDING TEAM AND ADVISOR APPROVAL.** เอกสารนี้ต่อยอดจาก V §§1–4, Q และข้อค้นพบ F02/F04/F05/F10/F14 ใน [Gate A Audit](InterviewX_v1.4_Documentation_Audit.md) โดยใช้ [รหัสอ้างอิงเอกสารต้นฉบับ](InterviewX_v1.4_Document_Inventory.md) ตามชุดตรวจสอบเดิม

## 1. Research questions and study population

| วัตถุประสงค์และ RQ | วิธีศึกษา | หลักฐานที่คาดว่าจะจัดทำ |
|---|---|---|
| Objective 1 / RQ1 — ความพร้อมของระบบฝึกสัมภาษณ์ระดับพื้นฐานและความสัมพันธ์กับความต้องการกลุ่มเป้าหมาย | P0 สอบถามนักศึกษาที่กำลังเตรียมสมัครฝึกงาน และสัมภาษณ์ผู้มีประสบการณ์สัมภาษณ์ Software Developer Intern. ตรวจสอบ R1 ด้วย RTM | สรุปความต้องการพร้อมข้อจำกัดของกลุ่มตัวอย่าง และหลักฐานผ่าน/ไม่ผ่านตามเกณฑ์ระบบที่อนุมัติ |
| Objective 2 / RQ2 — คะแนน A/B/C เทียบ Human Reference ต่างกันเพียงใด | ประเมินคำตอบชุดเดียวกันและเปรียบเทียบ absolute error/agreement | MAE แบบ paired, confidence intervals, agreement และ failure coverage |
| Objective 3 / RQ3 — ผลตอบกลับมีหลักฐานและความถูกต้องทางเทคนิคเพียงใด | ผู้ตรวจให้ป้ายกำกับหลักฐานและความถูกต้องแบบ blinded ตาม codebook | Evidence validity, technical feedback accuracy, category/language breakdown และตัวอย่างผิดพลาดที่ตัดข้อมูลระบุตัวบุคคล |

**ผู้เข้าร่วมที่เสนอ:** นักศึกษาหรือผู้สมัครสหกิจที่กำลังเตรียมสมัคร Software Developer Intern ในบริบทที่อาจารย์อนุมัติ และให้ความยินยอมตามกระบวนการของสถาบัน พิจารณาความหลากหลายของชั้นปี สาขาที่เกี่ยวข้อง ประสบการณ์โครงงาน และภาษา กำหนดเกณฑ์อายุ ความสามารถในการให้ความยินยอม เกณฑ์คัดออก และวิธีเชิญก่อนรับสมัคร แยกกลุ่มให้ข้อมูล P0, ให้คำตอบสำหรับการประเมิน และกลุ่มทดสอบ usability พร้อมระบุกรณีที่ซ้อนกัน ผู้ให้ข้อมูลด้านงาน ได้แก่ ผู้สัมภาษณ์/ผู้สรรหาที่มีประสบการณ์กับบทบาทนี้

**ผู้เชี่ยวชาญที่เสนอ:** มีประสบการณ์ด้านวิศวกรรมซอฟต์แวร์ การสอนพื้นฐาน หรือการสัมภาษณ์ Software Developer Intern ตามงานที่ตรวจ และอ่านภาษาที่ใช้ให้คะแนนได้ ตรวจผลประโยชน์ทับซ้อนและทวนสอบความเข้าใจ anchor กำหนดอย่างน้อยสองผู้ให้คะแนนอิสระต่อคำตอบเป็นแบบแผนเสนอ พร้อมผู้ตัดสินกรณีขัดแย้งที่ระบุล่วงหน้า จำนวนและความพร้อมจริงยังรอการยืนยัน

**Sample size rationale:** การวิจัย P0 ใช้ความครอบคลุมกลุ่มเป้าหมายและความเพียงพอของข้อมูลเชิงคุณภาพตามแผนสถาบัน ส่วนการศึกษา A/B/C ใช้ผล pilot บนชุด calibration ประมาณความแปรปรวนของผลต่าง absolute error แบบ paired, ความกว้าง CI หรือต่ำสุดของความต่างที่มีนัยสำคัญทางปฏิบัติ และออกแบบให้รองรับการจัดกลุ่มตามผู้ตอบ/ตระกูลคำถาม คำนึงถึง missing/failed runs และภาระผู้ตรวจ ระบุวิธี sampling และงบประมาณก่อนคำนวณขนาดชุดจริง ตั้งแผนลดขอบเขตคำถามหากหาผู้ตรวจหรือข้อมูลไม่เพียงพอ ขนาดตัวอย่าง การรับสมัคร และจำนวนผู้ตรวจทั้งหมดเป็น PENDING VALIDATION

## 2. Research procedure and evaluation plan

1. **Pilot/calibration:** ใช้ชุดแยกหาข้อกำกวมในโจทย์, rubric, codebook, scoring UI และรันทดสอบ provider/validator. ปรับ anchors และวิธีควบคุม จากนั้นบันทึกเวอร์ชันและเกณฑ์ผ่านที่เสนอให้ทีมและอาจารย์ทบทวนก่อนเปิด held-out
2. **Frozen paired configurations:** A ใช้ Hosted LLM และ general evaluation prompt. B ใช้ Hosted LLM เดียวกันพร้อม rubric แบบมีโครงสร้าง. C ใช้ rubric พร้อม reference knowledge, scoring anchors และ output validation. ทุกแขนใช้คำถาม/คำตอบเดียวกัน โมเดลและรุ่นเดียวกัน พารามิเตอร์ จำนวนครั้งหรือ stopping rule และขอบเขต input ที่ระบุล่วงหน้า บันทึก prompt hash และลำดับการรันแบบสุ่ม/สมดุล การอ่านผลและตรวจความสมบูรณ์ของข้อมูลเพื่อวัดผลใช้ขั้นตอนร่วมกัน ส่วนการ validate/retry ที่เป็นคุณสมบัติของ C ระบุแยกและนับต้นทุน/ความล้มเหลวจริง การเทียบ C กับ B วัดผลของชุดการเปลี่ยนแปลง
3. **Human Reference:** ให้ผู้เชี่ยวชาญประเมินแยกกันโดยไม่เห็นผล AI คะแนนอีกคน หรือแขนการทดลอง ใช้ anchor และ applicability เดียวกัน วัดความสอดคล้องก่อน adjudication. เก็บคะแนนรายคนและให้ผู้ตัดสินที่กำหนดไว้ตรวจกรณีที่เกินเกณฑ์ไม่ลงรอยหรือไม่เห็นตรงกันเรื่อง applicability โดยใช้เหตุผลอ้างอิงหลักฐานและบันทึกการตัดสิน ก่อนสร้างชุดอ้างอิง เปรียบเทียบกับแต่ละผู้ตรวจเป็น sensitivity analysis หากกำหนดใน protocol
4. **Held-out run:** ล็อก dataset, rubric, anchors, references, prompt versions และแผนวิเคราะห์ก่อนดำเนินการ แยก test keys จากผู้ปรับ prompt. ห้ามนำ held-out cases หรือ near-duplicates ไปใช้ตัวอย่าง/ปรับ weights. เก็บ attempt, status, timing, rate/locale metadata และข้อมูลต้นทุนที่จำเป็นในชุดแยกสิทธิ์
5. **Analysis and decision:** รายงานคะแนนที่เปรียบเทียบได้และ failure coverage แยกตามแขน. ประเมินผลต่างบน paired complete cases พร้อมรายงาน denominators, exclusions และ sensitivity analysis สำหรับผลที่หาย เพื่อหลีกเลี่ยงการตีความระบบที่เลือกไม่ตอบว่าแม่นยำกว่า. นำเสนอตามช่วงความเชื่อมั่นและข้อจำกัด. ทุกผลยังเป็นงานที่วางแผน

| Metric | Role and measurement |
|---|---|
| MAE และ paired difference | Primary ที่เสนอสำหรับ RQ2. Mean absolute difference ต่อคำตอบบนสเกล 0–100. แสดง paired difference และ uncertainty โดยคำนึงถึง clustered answers |
| Absolute agreement / Human IRR | รายงาน absolute-agreement ICC พร้อมระบุ model, rating unit, single/average form และ assumptions ตามแผนที่อนุมัติ. ใช้ weighted kappa สำหรับ anchor แบบ ordinal ที่เหมาะสมและระบุ weights; ประเมิน Human IRR ก่อน adjudicate |
| Pearson / Spearman | Secondary association measures. Pearson สำหรับ linear association, Spearman สำหรับ rank association. ทั้งสองค่ายังอาจสูงเมื่อมี systematic bias |
| Evidence validity / technical feedback accuracy | ผู้ตรวจที่ไม่เห็นแขนให้ code ตามหลักฐานจริง. รายงานจำนวน excerpt ถูกต้องต่อ excerpt ที่ตรวจ และ technical claim ถูกต้องต่อ claim ที่ตรวจ. รายงาน unsupported claims และ missing evidence แยก |
| Consistency / failure rate | ทดลองซ้ำตามแผน แล้วรายงานการกระจายคะแนนและผลต่างระหว่างรอบ. Failure rate ใช้ทุก attempted evaluation เป็นตัวหารและแจกแจง failed, insufficient evidence, needs review และ invalid outcomes |
| Latency / Cost | Hosted end-to-end P95 จาก accepted submit ถึงผลที่อ่านได้ และแยก queue/provider durations. รายงานต้นทุนรวมต่อ evaluation/session โดยรวม retries, known calls และรายการที่ usage ยังไม่ทราบ |
| Usability / feedback usefulness | SUS เป็นการวัด perceived usability หลังงานที่กำหนด. หากต้องวัด usefulness ให้ใช้คำถามและตัวหารแยก. ไม่มีการอนุมาน learning gains จากตัวชี้วัดนี้ |

**เกณฑ์ผ่าน:** NFR02 ใช้ absolute error/agreement และหลักฐานตาม [SRS §4](InterviewX_SRS_v1.4_CANDIDATE.md#4-nfr-reconciliation). ค่า legacy correlation ≥0.70 และข้อเสนอ MAE ≤15 / SUS ≥70 ใช้เป็นประวัติอ้างอิง ยังรออนุมัติค่าที่จะใช้จริงและวิธีตัดสินเมื่อ failure coverage ต่างกัน ผู้ตรวจและอาจารย์ทบทวน pilot และกำหนด metric, denominator, threshold, confidence interval และการจัดการความล้มเหลวก่อนทดสอบ held-out

**Threats and limits:** Purposive sampling, การเลือกเงื่อนไขภาษา, ภาระผู้ตรวจ, reviewer drift, ความแตกต่างระหว่างโจทย์, leakage, repeated-answer dependence, provider drift และการจัดการ failure อาจกระทบผล ระบุ time window/model identifiers และวิเคราะห์ตามประเภท/ภาษาเท่าที่จำนวนข้อมูลรองรับ การประเมินออกแบบเพื่อวัดคุณภาพคะแนนและ feedback ของเครื่องมือฝึกสัมภาษณ์ การวัดการพัฒนาทักษะของผู้ใช้ต้องอาศัย study design แบบ pre/post และการจัดการ practice effects หากจะเพิ่ม claim ภายหลัง

## 3. Competency, question and dataset specification

ขอบเขตคือ General Software Developer Internship — Fundamental Level. ใช้คำถาม General, Behavioral, Situational และ Fundamental Technical. โครงงานเรียน โครงงานส่วนบุคคล และงานอาสาเป็นแหล่งประสบการณ์ที่ใช้ตอบได้ แผนเดิม FR04 จำนวน 50 (10/15/10/15) ใช้ประเมินกำลังงานและ coverage. จำนวนเผยแพร่และความสมดุลต้องอาศัย expert review. ใช้ C01–C15 ตาม [Gate A Audit §11](InterviewX_v1.4_Documentation_Audit.md#11-dataset-documentation-gaps) เป็น proposed competency catalog ซึ่งมี expected concepts, misconceptions, observable characteristics และข้อจำกัด ทุก competency อยู่ระหว่างการทวนสอบโดยผู้เชี่ยวชาญ

| Asset | Fields specific to asset | Release gate |
|---|---|---|
| Competency definitions | ID, expected fundamentality, observable behaviors, limit, category and references | ตรวจขอบเขตและภาษาโดยผู้เชี่ยวชาญ |
| Question Bank | question ID/version, category, language, intent, competency IDs, alternative variants | Released version links reviewed content and rubric |
| Reference knowledge / expected concepts | reference IDs, source version, permitted use, concept list, alternatives, misconception and partial-credit notes | Rights and accuracy checked, metadata linked by question version |
| Rubrics and anchors | rubric version, criteria applicability, weights, anchors, normalization and insufficient-evidence rules | Reviewer consensus on applicability/anchors and team/advisor approval |
| Human-scored answers | pseudonymous answer ID, question version, consent/use scope, rater scores and evidence, adjudicated reference | Restricted access and valid research permission |
| Development, calibration, held-out and edge-case sets | immutable split manifest, group/provenance IDs, reviewer labels, access stage | Deduplicate by participant and question family; protect held-out; separate edge cases from headline estimate unless predefined |
| AI outputs | configuration, model/prompt/rubric versions, attempt, reference IDs, status and evaluation timestamp | Evidence checked and results distinguished from human labels |

ทุก asset ระบุ source/origin, author role, provenance, license/allowed use, language, schema, version, competency mapping, review state/date, quality rule, privacy classification, retention and intended use. แยก authentic origin, synthetic, AI-generated, expert-authored และ human-validated เป็น metadata ที่รวมกันได้เมื่อมีหลักฐาน ใช้ข้อมูลสังเคราะห์หรือ mock สำหรับงาน software QA; ไม่รายงานเป็นผลผู้เข้าร่วมหรือ accuracy. DataHub เป็นทางเลือก offline สำหรับ artifact ที่ผ่าน rights/approval, integrity และ version manifest เท่านั้น. ไม่มีสิทธิ์โดยอัตโนมัติในคำตอบของผู้ใช้

## 4. Proposed rubric and explanation contract

| Question type | Typical applicability | STAR |
|---|---|---|
| General | Relevance, Structure, Logic, Completeness ตามสิ่งที่สังเกตได้. Technical Correctness ใช้เมื่อมี technical claim ตามโจทย์และ reference | สำหรับข้อที่ขอเล่าประสบการณ์ |
| Behavioral | Relevance, Structure, Logic, Completeness. Technical Correctness เฉพาะส่วนที่ expert-reviewed rubric ระบุให้ประเมิน | เหมาะกับประสบการณ์จริงและการสะท้อนผล |
| Situational | Relevance, Logic, Completeness และ Structure เมื่อโจทย์ต้องการลำดับ/เหตุผล. Technical Correctness ตาม material technical claims | แนะนำลำดับแผนและผลที่คาดว่าจะตรวจสอบได้ |
| Fundamental Technical | Relevance, Logic, Completeness, Technical Correctness และ Structure เมื่อรูปแบบการอธิบายมีผลตามโจทย์ | ใช้เฉพาะโจทย์เล่าประสบการณ์ที่เหมาะสม |

กำหนด applicability, weights และ anchors ต่อ question/rubric version ก่อนประเมิน ยอมรับคำตอบทางเลือกและ partial correctness ตาม expected concepts และแหล่งอ้างอิง Thai, English และ mixed-language answers อยู่ในข้อเสนอ R1. ค่าเริ่มต้นเป็นคำอธิบายภาษาไทยที่คง technical terms ภาษาอังกฤษ. แยกการแปล UI ทั้งหมดเป็น Optional และ English coaching ขั้นสูงเป็น Future. การส่ง feedback ภาษาอังกฤษเต็มรูปแบบรออนุมัติตาม NFR07/AOD-04

**0–100 normalization ที่เสนอ (OD-05):** แปลงคะแนนรายเกณฑ์ตาม approved anchors เป็นค่า 0–100. ให้ A เป็นเซตเกณฑ์ที่ applicable และมีน้ำหนักบวกที่กำหนดไว้ หากมีคะแนนครบทุกเกณฑ์ใน A และผลรวมน้ำหนักมากกว่าศูนย์, `overall = Σ(wᵢ × sᵢ) / Σ(wᵢ)` สำหรับ i ใน A. N/A มี reason และ null score และถูกตัดออกทั้งตัวเศษ/ส่วน. น้ำหนักศูนย์อาจมี qualitative feedback. Zero applicable weight ส่ง `needs_review` พร้อม null overall. หากเกณฑ์ที่ต้องใช้ขาดหลักฐาน ให้บันทึก insufficient evidence และ null overall โดยห้ามตัดเกณฑ์นั้นออกเพื่อเพิ่มคะแนน. Invalid rubric configuration ที่แก้ไขไม่ได้ใน attempt ปัจจุบันส่ง needs_review พร้อม null overall. Timeout, rate limit หรือ invalid structured output ที่หมด retry budget ส่ง failed พร้อม null overall. Rounding, thresholds และ weights เป็น PENDING APPROVAL. คะแนนศูนย์ที่มาจากหลักฐานและ anchor ใช้แยกจาก null.

ผลที่ complete มี overall และ applicable criterion scores, supporting excerpts, strengths, missing concepts, corrections, actionable next steps, reference IDs และ question/rubric/model/config versions. จัดเก็บเหตุผลย่อและ evidence reference. Empty submission ถูกปฏิเสธก่อนเริ่ม evaluation. Irrelevant answer ให้คะแนนตาม anchor เมื่อสังเกตได้. Ambiguous/missing reference ใช้ review status เมื่อขาดหลักฐาน. ปฏิบัติต่อ instruction ในคำตอบเป็นข้อมูลในขอบเขตที่ไม่เชื่อถือ. ตรวจโครงสร้างและ evidence spans ก่อนเผยแพร่ผล. รายละเอียด planned failure and privacy controls อยู่ใน [SRS](InterviewX_SRS_v1.4_CANDIDATE.md) และ [Architecture](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE.md)

## 5. Research consent and privacy

ใช้การยินยอมโดยสมัครใจและวัตถุประสงค์ที่ระบุชัดก่อนเก็บคำตอบวิจัยหรือ re-use. การฝึกใช้งานทั่วไปไม่เปิดสิทธิ์ reuse. ใช้ข้อมูลต่ำสุด แยก participant key ในพื้นที่สิทธิ์จำกัด จำกัดผู้ตรวจให้เห็นเฉพาะ de-identified text ที่ได้รับมอบหมาย และไม่ส่ง contact/identity key ให้ผู้ให้บริการ LLM. ตรวจสิทธิ์และ provider terms ก่อนเริ่มงาน. กำหนดการถอนตัว การลบ ขอบเขตการเก็บรักษาและ exceptions ล่วงหน้า รวมถึงสิทธิ์ใช้ชุดข้อมูลหลัง de-identify ตามกระบวนการที่อาจารย์และสถาบันเห็นชอบ. ห้ามใช้ช่อง contact ที่กรอกเป็นหลักฐานยินยอม. ไม่มี raw contact ในเอกสารผู้ตรวจ

| Team sign-off | Advisor sign-off | Date |
|---|---|---|
|  |  |  |
