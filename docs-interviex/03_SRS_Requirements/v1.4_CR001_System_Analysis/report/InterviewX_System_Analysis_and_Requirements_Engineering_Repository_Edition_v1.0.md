# รายงานการวิเคราะห์ระบบและวิศวกรรมความต้องการ InterviewX

**Internal Final v1.0 / Repository Edition v1.0 — Ready for Team Review**

System Analysis & Requirements Engineering workstream



**Baseline:** InterviewX v1.4 CR-001 CANDIDATE | **สถานะ:** พร้อมเสนอทีมตรวจเอกสาร ไม่ใช่ SRS ที่ตรึงใหม่หรือผลตรวจรับระบบ

## บทสรุปสำหรับผู้พิจารณา

รายงานนี้รวบรวมและวิเคราะห์ความต้องการทั้งโครงการ InterviewX ไม่จำกัดเพียง UX/UI โดยเชื่อมโยงปัญหาและวัตถุประสงค์วิจัย ผู้ใช้ กระบวนการระบบ ข้อกำหนดเชิงหน้าที่และคุณภาพ สถาปัตยกรรม ข้อมูล API AI ความปลอดภัย การทดสอบ การตัดสินใจ และแผนส่งมอบ ระบบหลักคือแพลตฟอร์มฝึกสัมภาษณ์ข้อความสำหรับผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ระดับพื้นฐาน พร้อมผลประเมินตามรูบริกที่อธิบายได้ ไม่ใช่ระบบคัดเลือกผู้สมัครหรือรับรองความเหมาะสมในการจ้างงาน

| ตัวชี้วัด Baseline | ผลตรวจเอกสาร |
|---|---|
| FR Inventory | 43 รหัส แบ่งตาม first delivery เป็น R1 Core Committed 17, R2 Planned 5, R2 Conditional Voice/Mixed 4, R3 Planned 16 และ Native Mobile Stretch 1 |
| NFR / RBAC / RTM | 24 / 33 / 100 แถว ตามลำดับ |
| RTM execution | PLANNED 100/100 |
| CR-001 | ทีมรับรอง 30 ธ.ค. 2569; อาจารย์ยังรอลงนาม |
| การส่งมอบรายงาน | พร้อมให้ทีมตรวจเอกสาร การตรึง baseline การดำเนินงานวิจัย และการตรวจรับ release ยังอยู่ภายใต้ gate ของแต่ละงาน |

Repository Edition ใช้ baseline ที่ตรวจสอบย้อนกลับได้เพื่อให้ทีมตรวจเอกสารระดับโครงการ การทบทวน UX ภายในยังเปิดอยู่และต้องใช้หลักฐานภายในเพื่อปิดประเด็น.

เอกสารนี้ใช้ร่วมกับทะเบียนต้นทางและทะเบียนวิเคราะห์ในแพ็กเกจ: FR/NFR/RBAC/RTM ครบทุกแถว, Source Register, Findings & Decisions, Release & module crosswalk และ Jira Delivery Plan. เมื่อพบความคลาดเคลื่อน ให้เสนอแก้ไขแบบ controlled change ไม่แก้ไฟล์ baseline เดิมทับโดยพลการ

# 1. หลักฐาน ขอบเขต และวิธีวิเคราะห์

## 1.1 ลำดับอำนาจของเอกสาร

ใช้ branch `docs/v1.4-proposal-readiness` ใน repository `Phoomss/interviewx-datahub` โดยยึด `09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/01_UPDATED_USE_THIS_VERSION/` เป็นเอกสารทำงานล่าสุด และนำ Sprint Plan จาก `02_UNCHANGED_REUSE_FROM_V1_4/` กลับมาใช้ตามคำแนะนำของทีม ใช้ `03_CHANGE_SUMMARY_FOR_TEAM/` และ validation report ใน 08 สำหรับการเปลี่ยนแปลงและประวัติ [S01–S16] ไม่ถือว่า `01_FINAL_TH/` เก่า override CR-001; ไม่เขียนทับฐานเดิมหรือไฟล์ governance

| ระดับ | เอกสารและการใช้ |
|---|---|
| 1 | README ทีม, Decision Pack และ CR-001: อำนาจการเปลี่ยนขอบเขตและสถานะอนุมัติ |
| 2 | SRS และ FR/NFR/RBAC Workbook: รหัส ความต้องการ เกณฑ์ยอมรับ และสิทธิ์ |
| 3 | Architecture, Research, Testing, Delivery Strategy, Proposal: รายละเอียดและวิธีตรวจรับ |
| 4 | Sprint Plan, Jira checklist, impact/validation: การดำเนินงาน หลักฐานและข้อขัดแย้ง |
| 5 | ประเด็น UX จากการทบทวนภายในยังเปิดอยู่ ให้ยืนยันกับผู้รับผิดชอบผ่านช่องทางภายใน |
| 6 | docs-interviex ฉบับเดิม และ context/ ของ DataHub: บริบทอ้างอิงเท่านั้นเมื่อไม่ขัด baseline |

ข้อมูลใน `context/` เป็นบริบทของ DataHub ซึ่งมีกิจกรรมเกี่ยวกับข้อมูล/การเตรียมชุดข้อมูล ไม่ใช่สัญญา API, database หรือ deployment ของ InterviewX product โดยอัตโนมัติ ใน baseline ปัจจุบัน DataHub ทำหน้าที่ Offline Model Evaluation & Dataset Workbench; Runtime product เป็นอีก bounded context. [S03, S06, C01–C08]

## 1.2 วิธีตรวจและข้อจำกัด

อ่านไฟล์จริงจาก GitHub 31 ไฟล์และตรวจ Git blob hash ของแต่ละไฟล์ที่ดึงมาให้ตรงกับ SHA ต้นทาง ชุดทะเบียนสร้างจากแถว 9 เป็นต้นไปของสมุดงาน 6 แผ่น คงข้อความและ ID ต้นทางไว้ใน snapshot และ Markdown registers; เพิ่ม crosswalk แยกเพื่อไม่ทำให้ข้อเสนอถูกเข้าใจเป็นข้อกำหนดเดิม ตรวจจำนวน ID, กรณีซ้ำ, ความครบ coverage FR+NFR+RBAC กับ RTM, execution และ applicability โดยอัตโนมัติ

การตรวจครั้งนี้เป็น document audit ไม่ได้รัน product code, API, SQL migration, AI model, security scan, usability test หรือ Jira import; ไม่ยืนยัน implementation, PDPA compliance, IRB หรือผลวิจัยจริง ไม่อ้างผล PASS ของ runtime จากรายงาน Stage 9 (รายงานนั้นเป็นการตรวจความสอดคล้องเอกสาร) ไม่อ่านข้อมูลดิบผู้เข้าร่วมหรือเผยแพร่ข้อมูลติดต่อ. แหล่งอ้างอิงระบุรหัสไฟล์และ Git blob SHA ใน Source Register.

# 2. ปัญหา วัตถุประสงค์ และผู้มีส่วนได้ส่วนเสีย

## 2.1 หลักฐานความต้องการ

ผลสำรวจเดิม 102 ราย ครอบคลุมการสัมภาษณ์หลายประเภท ไม่มีตัวแปรคัดกลุ่ม Software Engineer Internship โดยเฉพาะ 68 รายเป็นนักเรียน/นักศึกษา และ 19 รายเป็นบัณฑิตจบใหม่ จึงเป็นหลักฐานเบื้องต้นเพื่อสร้างสมมติฐาน ไม่ใช่การยืนยัน UX หรือความต้องการกลุ่ม P0 [S02 §1.2, S05 §1.1]

| ความต้องการที่เลือก (หลายตัวเลือก) | จำนวน/102 | ร้อยละ | ความสัมพันธ์ |
|---|---:|---:|---|
| จำลองคำถาม | 94 | 92.16 | FR04/37 |
| คะแนนและข้อมูลป้อนกลับ | 58 | 56.86 | FR08/11 |
| วิเคราะห์คำตอบอัตโนมัติ | 55 | 53.92 | AI Evaluation |
| ทั้งเว็บและแอป | 84 | 82.35 | FR15; Native FR15-M stretch ไม่ใช่ R1 |

ข้อเสนอปัญหา: ผู้ฝึกอาจหาโจทย์ที่เหมาะกับระดับได้ไม่สม่ำเสมอ ขาดข้อมูลป้อนกลับที่ตรวจสอบเหตุผลได้ และติดตามการฝึกของตนได้ยาก ต้องทดสอบกับกลุ่มจริง P0 ก่อนยืนยัน pain point หรือ persona. ข้อมูลสำรวจเป็น descriptive aggregate ไม่สรุปความสัมพันธ์เชิงสาเหตุ

## 2.2 วัตถุประสงค์และขอบเขตวิจัย

RQ1: พัฒนา Responsive Web สำหรับฝึกสัมภาษณ์และประเมิน usability ตามภารกิจ R1 และ SUS; แยก SUS ออกจากความพึงพอใจ. RQ2: เลือกขนาด Typhoon 2 ด้วยชุด calibration ใน DataHub แล้วเปรียบเทียบแนวทาง A/B/C แบบจับคู่บน held-out set ที่ตรึงไว้ วัดความคลาดเคลื่อนและความสอดคล้องกับผู้เชี่ยวชาญ. RQ3: วัดว่า feedback อ้างหลักฐานจากคำตอบจริงและมีความถูกต้องทางเทคนิคเพียงใด. [S03 §2, S05, S06 §1–2]

| ผู้เกี่ยวข้อง | ความสนใจ / ขอบเขต |
|---|---|
| Guest | เข้าหน้าสาธารณะและสมัคร R1; ทดลอง UC01 ใน R2 หลัง Cloud |
| Registered User | ฝึกข้อความ คุมร่าง ดูผล/หลักฐาน/ประวัติของตน คำขอข้อมูลและอุทธรณ์ |
| System Admin | กำกับเนื้อหา รุ่น โควตา DSR และอุทธรณ์ตามสิทธิ์รายงาน; ไม่ได้สิทธิ์ดิบโดยปริยาย |
| Finance Admin | R3 Sandbox เท่านั้น; จัดแพ็กเกจ/อนุมัติคืนเงิน/รายงานตามสิทธิ์ |
| Researcher | พอร์ทัล R3; ส่งออกลดตัวตนตามโครงการและสิทธิ์ ไม่เข้าถึงเสียงดิบ |
| ผู้ให้ข้อมูล P0 และผู้เชี่ยวชาญ | บทบาทการวิจัยแยกจาก Product RBAC; การรับสมัคร/อนุญาต/ปรับเทียบยังรอ |
| ทีมพัฒนาและอาจารย์ | ตรวจความสอดคล้อง ความเป็นไปได้ คุณภาพ หลักฐานและการอนุมัติ |

# 3. ขอบเขตการส่งมอบและ Change Request CR-001

| ระยะ | ขอบเขตใหม่ (first delivery) | ด่าน |
|---|---|---|
| P0 พ.ย. 2569–ม.ค. 2570 | วิจัยเฉพาะกลุ่ม C01–C15; คลัง 50 ข้อ; รูบริกและ data manifest; offline calibration | IRB/เนื้อหา/พร้อมวิจัยตามแผน |
| R1 ม.ค.–พ.ค. 2570 | 17 FR: FR01/02/04/05/07/08/11/14/15/17/32/33/34/35/36/37/38 | Core text + governance + QA |
| R2 พ.ค.–ก.ค. 2570 | 5 planned: FR03/06/09/12/13; ขยาย FR07/34/35/36/38, UC01, NFR07; 4 Voice conditional | Cloud budget, WCAG, R1 regression; Voice gate แยก |
| R3 ก.ค.–ก.ย. 2570 | 16 planned: FR18/18.1/19–31/32.1 | Sandbox/Research isolation, audit |
| ต.ค. 2570 / Stretch | สรุปหลักฐาน/เตรียมส่งมอบ; FR15-M เฉพาะเหลือเวลาและผ่าน R1–R3 + วิจัย | OD-02; ไม่อยู่ใน commitment |

R1 Text, Responsive Web Only, fundamental level เดียว, ไม่มี guest trial, timer, English grammar, Skill Radar, full bilingual, full Admin CMS, Finance/Research portal, ระบบเสียงหรือ native. R1 FR07 basic ป้องกันซ้ำระดับเซสชันปัจจุบันและเซสชันล่าสุดของบัญชีเดียวกัน; advanced long-term R2. FR14 ประวัติของตน ไม่ใช่ FR13 radar. R1 รองรับภาษาไทย อังกฤษ และผสม; feedback ไทยโดยปริยายและคงศัพท์เทคนิค ไม่ใช่ UI bilingual เต็มรูปแบบ [S02 §2, S03 §1, S07 §2, S12]

## 3.1 FR16 และ Voice: แยกการอนุญาตพัฒนาจากการเปิดใช้

| รหัส | R1 | R2 conditional |
|---|---|---|
| FR05 | ส่งข้อความ, draft, idempotency | Text ยัง active |
| FR05-V / FR05.1 | ปฏิเสธบันทึกเสียงและการเก็บเสียง | STT + ตรวจแก้ transcript; opt-in retention แยก |
| FR10 | ไม่ประมวลผล speech metrics | คงใน inventory; อนุญาตแยกหากผ่าน |
| FR16 | Text core ผ่าน FR05 ตามสิทธิ์ | Voice/Mixed subject to release gate |
| NFR18 / UC05 | ไม่เปิด audio storage/voice UC | Private storage, ACL, TTL; deny raw audio export |
| TC-004 / R2-01 | TC-004 mandatory deny Voice; Text positive ตาม FR05 | R2-01 positive เฉพาะส่วนได้รับอนุญาต |

Development Authorization Gate (เสนอเกณฑ์ VG-01–08): R1 acceptance, AI quality ที่อนุมัติ, หลักฐานผู้เชี่ยวชาญ, ไม่มี S1 critical defect, STT feasibility ไทย/อังกฤษ/ศัพท์เทคนิค, security/privacy/retention/deletion, ทรัพยากรและงบ, และมติอย่างเป็นทางการ. การผ่านด่านนี้ไม่เปิด production; Release Acceptance ต้องมี R2-01 ตามส่วนที่อนุญาต, audio ACL/TTL, R1 text regression 100%, budget guard และมติแยก. NO-GO/PARTIAL GO ให้ปิดส่วนที่ยังไม่ได้อนุญาต เลื่อน voice โดยไม่บล็อก R2/R3 planned หรือ RQ1–RQ3. ห้ามเพิ่มข้อกำหนด WER/CER หรือ MAE/ICC โดยไม่มีผู้อนุมัติ [S07 §4.4–5, S08 §6, S12 §5]

# 4. การวิเคราะห์กระบวนการและกรณีใช้งาน

## 4.1 As-is และ To-be

As-is (สมมติฐานใน P0): ผู้ฝึกหาโจทย์จากแหล่งต่าง ๆ → ฝึกตอบเอง/กับผู้ช่วย → รับ feedback แบบไม่สม่ำเสมอ → บันทึกความก้าวหน้าด้วยตนเอง. ยังไม่มี observation เฉพาะกลุ่มเพียงพอ ให้ BA ตรวจด้วยข้อมูลจริงและระบุ source ใน As-is swimlane ก่อนตรึงบทที่ 3

To-be R1 (ข้อเสนอ baseline): สมาชิกยืนยันตัวตน → ตั้งเป้าหมายและประเภทคำถาม → ระบบเลือกโจทย์จากรุ่น published ที่ผ่าน review โดยกันซ้ำ → ผู้ใช้ตอบข้อความและเก็บร่าง → Core รับคำตอบอย่าง idempotent → Worker ประเมินด้วย AI → ผลมีหลักฐาน/สถานะที่ตรวจสอบได้ → ดูประวัติของตน/ขอทบทวน. หากคำถามไม่พอให้แจ้งทางเลือก ไม่เติมข้อซ้ำโดยอัตโนมัติ ไม่สร้างการประเมินซ้ำ. กรณีเน็ตหลุดหรือ AI ไม่สำเร็จ ให้กู้/ตรวจสถานะจาก server; ห้ามแสดงคะแนนสมมติ [S02 §3, S04 §2]

| UC | ผู้กระทำและความสามารถ | ระยะ / FR |
|---|---|---|
| UC01 | Guest ทดลองจำกัดอัตรา | R2 หลัง Cloud |
| UC02 | Guest/สมาชิก สมัครและยืนยันตัวตน | R1 FR01 |
| UC03 | สมาชิกตั้งโพรไฟล์/เป้าหมาย | R1 FR02 |
| UC04 | สมาชิกฝึกข้อความ กู้ร่าง เลือกโจทย์ | R1 FR04/05/07/15/33/37/Text FR16; R2 FR03/06/12 |
| UC05 | สมาชิกฝึกเสียง/STT | R2 conditional FR05-V/05.1/10/16(V/M) |
| UC06 | สมาชิกดูผลรูบริกและ feedback | R1 FR08/11; R2 FR09 |
| UC07 | สมาชิกดูประวัติของตน | R1 FR14; R2 FR13 |
| UC08 | สมาชิก/Admin ตามมอบหมาย จัดการ consent/DSR | R1 FR17/35; R3 FR18 |
| UC09 | สมาชิก/Finance จัดการแพ็กเกจ | R3 FR19–31 Sandbox |
| UC10 | Admin กำกับเนื้อหา ประเมิน ต้นทุน | R1 FR32/34/36/38; R2 UI ขยาย |
| UC11 | Researcher/Admin มีสิทธิ์ ส่งออกวิจัยลดตัวตน | R3 FR18.1/32.1 |

UC12 เป็นรหัสย้อนหลัง การทบทวนโดยมนุษย์อยู่ UC10/FR36. ดู SRS §3.6 สำหรับ pre/postconditions และ alternate flows. ใช้ [ดัชนี UX/UI](../../../06_UI_UX_Design/README.md) ประสานงานด้าน flow, route, state และ wireframe.

## 4.2 กรณีผิดปกติที่ต้องตรวจ

| เหตุการณ์ | ผลระบบที่คาดหวัง |
|---|---|
| บัญชี A ขอผล B | ปฏิเสธทั้ง read/write/export โดย ownership guard; บันทึกเหตุการณ์ตามนโยบาย |
| โจทย์ไม่พอ | แจ้งจำนวนที่ใช้ได้; ลดจำนวนหรือเปลี่ยนประเภทก่อนเริ่ม |
| ส่งซ้ำ/เน็ตหลุด | อ่านสถานะ authoritative; reuse logical submission; ไม่คิด quota ซ้ำ |
| AI ไม่คืนผลที่เชื่อถือได้ | จำกัด retry; failed หรือ needs_review และ score null ตามสาเหตุ |
| ถอน consent/ขอลบ | แยก product history, research withdrawal และ DSR; ไม่รับรองการลบก่อนตรวจหลักฐาน |
| Voice flag ปิด | ปฏิเสธก่อนสร้างเสียงหรือ STT job; Text ไม่พึ่ง STT |
| Sandbox webhook ซ้ำ | ตรวจลายเซ็นและ event idempotency; ไม่เปิด entitlement ซ้ำ |

# 5. Functional Requirements และ Business Rules

ทะเบียน FR 43 แถวใน [FR_Baseline](../registers/FR_Baseline.md) แสดงข้อความต้นทางทั้งหมด เกณฑ์ยอมรับ รหัสเดิม ระยะ delivery activation และ reference cell. ตารางนี้แบ่งตามระบบย่อยเพื่อวางแผนและ review ownership; เป็น mapping ที่สังเคราะห์ ไม่ได้แทน SRS หรือกำหนด Epic ใหม่ใน Jira.

| ระบบย่อย | FR หลัก (แต่ละ ID อยู่หนึ่งกลุ่มในการนับ) | ผู้รับผิดชอบตามบทบาท |
|---|---|---|
| Account / profile | FR01, FR02 | Auth / UX |
| Content & session | FR04, FR07, FR37, FR34, FR03, FR06, FR12 | Auth/Interview/BA |
| Answer & recovery | FR05, FR33, FR05-V, FR05.1, FR16 | Interview/Tech/Auth |
| Evaluation & feedback | FR08, FR11, FR09, FR10, FR36 | AI/Interview |
| History & insights | FR14, FR13 | Auth/UX |
| Web/mobile UX | FR15, FR15-M | UX |
| Governance & quota | FR17, FR32, FR35, FR38 | Auth/Interview/Tech |
| Research | FR18, FR18.1, FR32.1 | Auth/BA/Tech |
| Billing sandbox | FR19–31 | Interview/Tech/Finance scope |

Business rules ระดับระบบที่สรุปจาก baseline (ไม่ใช่การสร้าง FR ใหม่): (1) published content เท่านั้น และคง version provenance; (2) check role + owner + release + purpose/consent ใน Core; (3) Text independent of Voice; (4) Core เป็นเจ้าของ durable state และ quota ledger; (5) reserve/reconcile ตาม logical attempt ไม่ double-charge; (6) ผลประเมินต้อง valid evidence + version; (7) null ไม่เท่ากับ 0 และ N/A ต้องมีเหตุผล; (8) อุทธรณ์รักษาผลก่อนหน้าและ audit; (9) แยกข้อมูลการฝึกจากวิจัย; (10) billing R3 sandbox เท่านั้น; (11) แยก approver/requester ใน refund; (12) ห้าม expose raw audio ให้ Researcher. ตัวเลข TTL, limit, polling, retry, rounding และรายละเอียด action permissions ต้องได้รับมติ/ปรับเทียบ.

การจัดลำดับ MoSCoW ใช้ release classification ต้นทาง: R1 core committed ต้องไม่ลดจาก 17 โดยพลการ; R2/R3 planned เป็นข้อผูกพันตามแผนปี ไม่จัดเป็น Won't ของทั้งโครงการ; Voice conditional ไม่ใช่ must และ Native stretch นอก commitment. [S02 §2, S03 §3, S07]

# 6. Non-functional Requirements และ Acceptance

NFR 24 รหัสครบทุกข้อใน [NFR_Baseline](../registers/NFR_Baseline.md). เกณฑ์ยอมรับที่มีตัวเลขในเอกสารอาจเป็น proposal หรือ historical reference; ห้ามนำมาประกาศเป็นผลทดสอบหรือ SLA ที่ตรึงแล้ว

| กลุ่มคุณภาพ | สิ่งที่ต้องควบคุม / หลักฐาน |
|---|---|
| Security & privacy | NFR01/09/17/18/19/20; cookie HttpOnly/CSRF, revoke, owner/least privilege, purpose/retention, prompt injection และ audio isolation (conditional) |
| AI accuracy & consistency | NFR02/21; MAE, ICC, citation/evidence validity, version provenance, repeated runs; thresholds รออนุมัติ |
| Performance / availability | NFR04/05/22/23/24; REST P95 แยก AI end-to-end; load app แยก GPU; 2s/15s, 100 sessions/<1%, 99.5%, RPO/RTO 24h/8h เป็น proposal/reference ตามข้อ |
| Resource, UX & access | NFR06 quota/cost; NFR07 ภาษา; NFR08 WCAG 2.2 AA และ responsive; keyboard, focus, contrast, mobile browser |
| R3 commercial quality | NFR ที่เกี่ยวข้องกับ payment/entitlement ตามทะเบียน; sandbox latency/availability, webhook, recovery และ audit; ไม่ใช่ระบบรับเงินจริง |

เกณฑ์ quality review: ให้ QA ตรวจคำจำกัดความ, ตัวส่วน, environment, fixtures, time window และ pass threshold ก่อน run. เป้าหมาย latency ไม่ควรนำ Colab GPU ไปเทียบ load simulation ของ Core โดยตรง. เกณฑ์ accessibility ของ baseline คือ WCAG 2.2 AA; ข้อความ legacy WCAG 2.1/ขนาด desktop ในเอกสารเก่าไม่ override baseline. ดู S02 §7, S08 §1, S12 OD-11/AOD-10.

# 7. System Architecture และ data ownership

สถาปัตยกรรมเสนอแบบ Modular Monolith + Worker + Stateless AI service. Next.js / TypeScript / Tailwind / shadcn/ui / TanStack Query / Zod สำหรับเว็บ; NestJS / Prisma / PostgreSQL / Redis / BullMQ / OpenAPI สำหรับ Core/Worker; Python / FastAPI / Pydantic + Inference Adapter สำหรับ AI; R1 Typhoon 2 บน Colab GPU + HTTPS ngrok และ R2 Cloud GPU. Docker Compose/GitHub Actions/Playwright/k6 ตามแผน ไม่ถือเป็นหลักฐาน deployed. [S02 §6–7, S04 §1–2, S07 §3]

| ชั้น/ขอบเขต | หน้าที่และข้อห้าม |
|---|---|
| Web client | UI/validation/route guard; ไม่ใช่ authority ของ role, quota หรือ score |
| Core API | Authentication, RBAC, ownership, release, session, durable state, consent, quota, audit; เจ้าของ DB หลัก |
| PostgreSQL + Outbox | จัดเก็บคำตอบและ event อย่างน่าเชื่อถือ; เก็บ version และ audit |
| Redis/BullMQ + Worker | งาน asynchronous, retry/recovery, correlation, ledger; ไม่สร้าง logical evaluation ซ้ำ |
| FastAPI AI | stateless request/response; schema, evidence validation, adapter; ไม่เขียน product DB โดยตรง |
| Colab/Cloud Inference | รัน Typhoon 2; แยก credential และ timeout; ย้าย host ผ่าน adapter |
| DataHub (offline) | เตรียม/ปรับเทียบข้อมูล, เปรียบเทียบ model sizes และ A/B/C; ไม่เป็น runtime dependency |
| R2/R3 boundary | STT/private storage conditional; sandbox gateway; research export isolation |

เส้นทางหลัก: Web → Core auth/owner/release/quota → DB (answer + outbox) → Worker → FastAPI → Typhoon 2 → validated payload → Worker/Core durable result → Web อ่านสถานะและผล. การหมดเวลาของ AI ไม่ควรทำให้ answer ที่บันทึกแล้วสูญหาย. ผู้ใช้ไม่ควรเรียก tunnel/model โดยตรง. สำหรับ deployment ตรวจ pipeline, backup/restore, rollback, governance ของ secrets และ memory/cost; ยังรอ technical validation. แผนภาพ C4/sequence/ERD ฉบับละเอียดอยู่ S04 และ S02 §3/5/6; แพ็กเกจมีแผนภาพ Mermaid สรุปที่แก้ไขได้.

# 8. Data Requirements และแบบจำลองข้อมูล

ตารางนี้สังเคราะห์ logical entities จาก SRS §5 และ Architecture §3; ชื่อเป็นกลุ่มข้อมูล ไม่ใช่การรับรอง table/column จริงหรือ migration SQL. Schema ที่มีอยู่ต้องผ่าน compatibility และ version review ก่อนแก้

| กลุ่มข้อมูล | ความสัมพันธ์ / กติกา |
|---|---|
| Account, profile, role, session/auth | ผู้ใช้หนึ่งรายมี profile/เซสชันและสิทธิ์ที่ตรวจจาก Core; แยกการมอบหมาย admin |
| Competency, question, question version, rubric, reference | C01–C15, Published question/rubric version; question family สำหรับ split/dedup |
| Interview session, selected question, answer/draft | Session ของ owner; question version ถูกตรึง; answer มี logical submission identity |
| Evaluation job, attempt, result version, evidence/feedback | Answer → job → attempts; ผลหลาย version แต่เลือก current atomically; evidence span และ model/prompt/rubric/version |
| Outbox, quota reservation/ledger, audit | Unique logical attempt, reserve/reconcile once; trace event/correlation; append-only privileged audit |
| Consent, DSR, appeal | ประวัติ consent ตาม purpose; DSR access/export/delete; appeal ผูกผลเดิมและผลรุ่นใหม่ |
| Audio/transcript R2 conditional | private storage, ACL, opt-in retention/TTL; transcript edit ก่อนประเมิน; ไม่มี raw audio export |
| Billing R3 | versioned plan/entitlement, checkout/payment event, simulated receipt, refund, transaction; idempotency |
| Research R3 | project authorization, deidentified dataset/export, consent, audit; key separation and expiry |

Lifecycle: collect only necessary → validate/authorize → store by purpose → process → read/export per permission → retention/delete/backup reconciliation. การซ่อนประวัติไม่เท่ากับ erasure; revocation/expiry ต้องบังคับใน API และกระบวนการวิจัย. DataHub dataset split ระดับ participant และ question family แยก dev/calibration/holdout/edge; version, provenance, privacy tier, reviewer status, checksum. ห้ามส่ง raw PII, audio, key หรือ research holdout ลง repo สาธารณะ. [S02 §5–6, S04 §3–4/7, S06 §3/5]

# 9. API, integration และ state requirements

API contract เป็นข้อกำหนดเชิงตรรกะ ไม่ระบุ endpoint ใหม่เอง; ยึด proposed interface bridge ใน S04 §3.1 และ S02 §6.7. Source documents อ้าง public/internal OpenAPI และ schema SQL; รอบนี้ตรวจเอกสารอ้างอิง ไม่ได้ validate ไฟล์ runtime contracts/migrations หรือ call จริง. ทีม Tech จึงต้องยืนยัน paths, methods, DTO, enum, authorization, response/error, idempotency key, retry และ backward compatibility ก่อนใช้เป็น implementation contract

| Interface | Contract และ acceptance |
|---|---|
| Web ↔ Core | Auth/session; config/query/draft/submit/status/result/history/DSR; ตรวจ role/owner/release ก่อน IO |
| Core ↔ DB/outbox | Atomic accept answer + event; unique logical submission; recovery หลัง restart; no duplicates |
| Worker ↔ AI | Versioned request/response; correlation ID, schema and evidence check, controlled retry/backoff; invalid output ไม่สร้าง fabricated score |
| Core ↔ R2 STT/storage | Conditional only; deny before object/job; temporary vs retention opt-in; cleanup เมื่อ abandon |
| Core ↔ R3 gateway | Sandbox signed webhook, event dedup, entitlement only after confirmed event; refund role separation |
| Core ↔ research export | Authorized scoped project, purpose/consent check, minimized fields, export audit including denial |

สถานะเชิงแนวคิด: draft → submitted/accepted → queued/processing → completed / needs_review / failed; network offline เป็นสถานะการเชื่อมต่อ ไม่ใช่ failed ของ job. รักษา answer และ result version, ตรวจ authoritative status ก่อน retry และไม่ให้ progress/score ที่แต่งเอง. Pending enum, timer, TTL, retry cap, timeout, polling cadence, error model, cancel policy, uniqueness/locking และ migration ยังรอทีม. [S04 §2, S02 §3.8/6.7]

# 10. AI Evaluation, Research และ Dataset Engineering

## 10.1 ข้อกำหนดการประเมิน AI

คลังคำถาม 50 ข้อเป้าหมาย (ทั่วไป 10, พฤติกรรม 15, สถานการณ์ 10, เทคนิคพื้นฐาน 15) เชื่อม C01–C15; ต้อง expert review และ approve release ก่อนใช้จริง. โมเดล Typhoon 2 เปรียบเทียบ 8B กับรุ่นเบากว่าใน DataHub calibration โดยพิจารณา JSON validity, citation validity, latency แล้วตรึง model/prompt/rubric/inputs ก่อนเปิด holdout. A = baseline prompt ทั่วไป, B = รูบริก 5 มิติพร้อม N/A และน้ำหนัก, C = B เพิ่ม scoring anchors รายระดับ. ใช้ paired design ด้วยโมเดลเดียวกันและ answer set เดียวกัน; ผู้ตรวจ blind rating และ adjudication. ไม่มีผลลัพธ์ทดลองใหม่ในรายงานนี้. [S03 §2, S06 §2–4]

| มิติรูบริก | สิ่งที่พิจารณา |
|---|---|
| ความตรงประเด็น | สัมพันธ์กับคำถามและความต้องการโจทย์ |
| โครงสร้าง | การจัดลำดับ/ความชัดเจนเมื่อเกณฑ์ใช้ |
| ตรรกะ | เหตุผลและความสอดคล้องที่สังเกตได้ |
| ความครบถ้วน | องค์ประกอบสำคัญตามโจทย์ที่มีหลักฐาน |
| ความถูกต้องทางเทคนิค | ข้อกล่าวอ้างเทคนิคที่ตรวจด้วย reference เมื่อเกณฑ์ใช้ |

คะแนนรวม 0–100 เป็น weighted mean ของเกณฑ์ที่ใช้และน้ำหนักบวก คะแนน 0 ต้องมีหลักยึด; N/A มีเหตุผลและคะแนน null ไม่นับในตัวส่วน; ขาดหลักฐานของเกณฑ์ที่ต้องใช้ให้ overall null + needs_review ไม่ตัดเกณฑ์เพื่อเพิ่มคะแนน; timeout/invalid structured output เมื่อ retry หมดให้ failed + null. STAR เฉพาะโจทย์ประสบการณ์ที่เหมาะสม ไม่ใช้ตัดสินทุกคำถาม. น้ำหนัก/anchors/rounding และ quality thresholds รอ expert/advisor approval. Feedback มี evidence quote ที่ตรวจแล้ว จุดแข็ง ข้อแก้ไข next step และ provenance; ไม่ใช้ตัดสิน traits ที่สังเกตไม่ได้.

## 10.2 แผนหลักฐานวิจัย

| RQ | หลักฐานที่ต้องได้ก่อนสรุป |
|---|---|
| RQ1 | งาน P0 เฉพาะกลุ่ม, R1 usability tasks, SUS ที่ใช้ถูกวิธี, sample/criteria ที่อนุมัติ |
| RQ2 | Calibration split และ model selection log, frozen holdout, paired A/B/C, expert labels, MAE/ICC และตัวส่วน/failed runs |
| RQ3 | Evidence grounding rate, hallucination rate, expert technical verification; เกณฑ์/วิธี code ที่ตรึง |
| จริยธรรม | Institutional/IRB gate, approved consent, recruitment, withdrawal, minimized data, pseudonymization and separation |

Voice feasibility รันแยกจาก RQ1–RQ3. ตรึง model/prompt/protocol ก่อนใช้ holdout และแยก synthetic fixtures จากหลักฐานผู้เข้าร่วม. ประเด็นด้าน competency crosswalk จากการทบทวนภายในยังต้องตรวจและกระทบยอดโดย BA/ผู้เชี่ยวชาญก่อนตรึงกรอบ. ดู S06 §1–5 สำหรับหลักเกณฑ์วิจัย และ [ทะเบียนประเด็นค้าง](../registers/Findings_and_Decisions.md) สำหรับสถานะการทบทวน.

# 11. Security, Privacy และ RBAC

ระบบรู้จัก 5 Product roles แต่เปิดความสามารถตามระยะเท่านั้น. RBAC 33 แถวเป็น action/requirement-level source register ไม่ใช่จำนวนบทบาท. ตารางฉบับเต็มอยู่ [RBAC_Baseline](../registers/RBAC_Baseline.md). Use least privilege & deny by default; authority คือ server. การมี role ไม่ให้ entitlement, ownership, consent หรือ research permission อัตโนมัติ [S02 §4, S04 §4]

| Actor | R1 | R2 | R3 |
|---|---|---|---|
| Guest | public/auth | + limited trial เมื่อเปิด UC01 | + plan info |
| Member | own profile/text/result/history/rights | + planned; voice conditional | + own sandbox, opt-in contact |
| System Admin | assigned content, audit, quota/DSR/appeal | + expanded CMS etc. | ไม่ปะปนสิทธิ์ Finance/Research |
| Finance Admin | Deny | Deny | Sandbox scoped |
| Researcher | Portal locked | Portal locked | Scoped deidentified export |

แยก role-based access กับ resource ownership, action permission, purpose/consent, release flag และ expiry. Admin raw answer access เฉพาะกรณีส่งต่อที่อนุญาต มี purpose, minimal fields, expiry, audit; Researcher ไม่มี download raw voice. ทดสอบ IDOR, CSRF, revoked session, direct API เมื่อ UI ซ่อน, cross-role access, injection, tampered webhook, secret/PII redaction, backup restoration & deletion reconciliation. อย่าเผยแพร่ token, ngrok credential, participant contacts หรือ private datasets; public repository ต้องผ่าน redaction review. AOD-07 รออนุมัติและห้ามใช้ข้อมูลวิจัยจริงก่อนผ่าน institutional process.

# 12. Testing Strategy, Requirements Traceability และ Quality Gates

RTM 100 แถว = coverage ของ inventory 43 FR + 24 NFR + 33 RBAC ไม่ใช่ 100 test cases ที่รันแล้ว. รหัส FR อาจซ้ำระหว่าง FR และ RBAC จึงใช้ category + source row เป็น key; เก็บ TC ID, acceptance, method, owner/module, evidence, original execution และ applicability ใน [RTM_Baseline](../registers/RTM_Baseline.md). ตรวจ PLANNED ทั้ง 100; R2-01 positive NOT ACTIVATED ตามเงื่อนไข; TC-004 deny ยังคง active. ผล review ความครบแถวต่างจากผล runtime.

| Test lane | ตัวอย่างและหลักฐานที่คาดหวัง |
|---|---|
| Core / authentication | TC-001/002/003/004: account/session/IDOR/role deny; unit/integration/e2e logs |
| Session / resilience | TC-005/006/007/008: profile, reviewed pool, no-repeat, autosave, idempotency; fixtures & job logs |
| AI evaluation | TC-025 / AI-C01 และชุดตาม S08: offline split, schema/score/evidence, frozen A/B/C; expert evidence |
| Privacy / governance | TC-018/020/021, PRIV-C01/GOV-C01: consent, DSR, audit/version; role matrix and log evidence |
| UX / performance | TC-022/023/024: WCAG, responsive, latency/load and correlation; manual/accessibility evidence and k6 logs |
| Extensions | R2-01 conditional; R2–R3 cases ตาม Testing §5; sandbox/portal; positive/negative mode split |

Testing environment แยก mock/unit/contract, integration, E2E, controlled hosted inference และ DataHub offline. ใช้ synthetic fixture แยกจาก real research dataset; ห้ามเอาผล synthetic เป็นผลวิจัย. ทุก test execution บันทึก requirement ID, case ID, environment, build/commit, fixture version, expected/observed, date, actor, evidence URL, status, defect/retest. PASS/FAIL/BLOCKED/NOT ACTIVATED ต้องมีเงื่อนไขและหลักฐาน. ออก No-Go สำหรับ R1 ถ้า core critical ไม่ผ่าน; R2 Voice ไม่เป็นตัวบล็อก planned path หาก NO-GO; R3 เงินจำลองเท่านั้น. [S08 §1–6, S07 §5, S13]

# 13. การประสานงาน UX/UI

ใช้ [ดัชนี UX/UI ของโครงการ](../../../06_UI_UX_Design/README.md) ประสาน flow, state, การเข้าถึง และ responsive design ตาม SRS. งานทบทวน UX ภายในยังมีประเด็นที่ต้องตรวจโดย BA/UX และเจ้าของโมดูล. สถานะนี้เป็นส่วนหนึ่งของการตรวจเอกสาร และยังต้องเก็บหลักฐาน P0 และการทดสอบ usability ตามแผน.

งาน System Analysis & Requirements Engineering ใช้รายงานและทะเบียนระดับโครงการ. งาน prototype ใช้ flow, interaction, wireframe และหลักฐานการตรวจ UX ของงานออกแบบ.

เสนอให้ BA/QA ตรวจ traceability, UX ตรวจการเชื่อมโยงกับงานออกแบบ และเจ้าของโมดูลตรวจสัญญาระบบก่อนส่งให้ PM พิจารณา.

# 14. Audit findings, decisions และความเสี่ยง

ผลตรวจระดับเอกสารพบความคลาดเคลื่อนของ metadata และประเด็นที่ต้องยืนยันก่อนตรึงสัญญาระบบ. [ทะเบียนประเด็นค้าง](../registers/Findings_and_Decisions.md) ระบุหลักฐาน เจ้าของการตรวจที่เสนอ และ gate ที่เกี่ยวข้อง.

| รหัส | ประเด็น | แนวทาง / สถานะ |
|---|---|---|
| AF-01 | FR07 basic/advanced classification ไม่ตรงกันในบาง metadata | R1 basic + R2 advanced; แก้ RBAC/RTM แบบ controlled; OPEN |
| AF-02–04 | FR16 split; permission + positive/negative Voice tests | Text active/Voice inactive ตาม gate; แก้ metadata และ test scope; OPEN |
| AF-05–06 | FR13 vs FR14; approval vs execution | ตีความได้; legacy labels รอแก้; formal OPEN |
| SYS-07 | rubric/score/anchors/version | team principle, expert/advisor validation required |
| SYS-08 | API/worker/TTL/ledger/policy | technical spike และ contracts; OPEN |
| SYS-09 | P0 evidence + IRB | research execution blocked จนได้อนุมัติและ evidence |
| SYS-10 | performance/availability/cost | calibrate thresholds และจริงตาม environment |
| SYS-11 | R2 voice/R3 sandbox/native activation | ยังไม่เปิด; gate แยก; no scope creep |

ความเสี่ยงหลัก: Colab/tunnel มี availability/concurrency ไม่ทราบ → แยก load lane, quota guard, fallback/retry, R2 Cloud; AI hallucination / injection → validate structured evidence, fail closed/null, expert calibration; question pool ไม่พอ → reviewed pool, count guard, no-repeat; ข้อมูลระบุตัวตนรั่ว → least privilege, data segregation, retention and logging; scope creep → release label/gate; เวลาและผู้เชี่ยวชาญไม่พอ → contingency ladder ของ S07, Voice NO-GO ได้โดยไม่กระทบงานหลัก. เกณฑ์และ owner ใน register เป็นข้อเสนอหรือ baseline ตามที่ระบุ ไม่ได้แต่งผลทดสอบ

# 15. แผนการส่งงาน GitHub, Jira และเอกสารอาจารย์

## 15.1 จัดเก็บและส่งตรวจ

ชุด Repository Edition อยู่ในหมวดข้อกำหนดระบบและอ้างอิง working set ของ CR-001. ใช้ [แผนส่งมอบ](../delivery/Jira_Task_Delivery_Plan.md) สำหรับการตรวจและบันทึกหลักฐาน.

| ขั้น | ผู้ดำเนินการ / เกณฑ์เสร็จ |
|---|---|
| D1 ตรวจเอกสาร | ผู้รวบรวมตรวจรายงาน จำนวน ลิงก์ ขอบเขต ประเด็นค้าง และ source SHA |
| D2 ตรวจโดยเจ้าของงาน | BA/QA ตรวจ FR/NFR/RTM, Auth ตรวจ RBAC/data/privacy, Interview ตรวจ session/worker/billing, Tech Lead ตรวจ architecture/AI |
| D3 เปิด PR เอกสาร | branch แยกจาก baseline; diff เฉพาะไฟล์ใหม่; checklist และ source links; ไม่รวมข้อมูลส่วนบุคคล |
| D4 ทีมพิจารณา | reviewers บันทึก approve/request changes และ open decisions; PM merge เมื่อผ่าน |
| D5 Jira handoff | แนบ PR/commit/file path/coverage evidence; acceptance สำหรับงานเอกสารเท่านั้น; อย่าเปลี่ยน assignee/sprint หรือปิด test/gates |
| D6 อาจารย์ | ยืนยันช่องทางส่งเอกสารกับทีมและบันทึกผลพิจารณาเมื่อได้รับ |

ยืนยัน Jira issue, reviewer และช่องทางส่งอาจารย์กับทีมก่อนบันทึกหลักฐานการส่งมอบ.

## 15.2 Definition of Done สำหรับเอกสาร

- [ ] FR 43, NFR 24, RBAC 33, RTM 100 และ source/release map ตรวจได้
- [ ] Source branch + Git blob hashes + changes ระบุครบ; CR-001 split ชัดเจน
- [ ] ครอบคลุม stakeholder, UC, architecture, data, AI, security, QA และ delivery ทั้ง R1–R3
- [ ] Acceptance criteria, assumptions, findings และ owners ตรวจได้; ไม่ซ่อน blocker
- [ ] BA, Tech, Auth/Interview owners และ PM ตรวจพร้อม evidence; ไม่มี actual results สมมติ
- [ ] Public redaction review และ PR merge approval จริงตามทีม; Jira links/evidence จริง
- [ ] ส่งอาจารย์/บันทึกผล feedback เมื่อได้รับจริง; ไม่ถือว่างานพัฒนาหรือวิจัยผ่าน

# 16. สรุปและสถานะการรับรอง

ฉบับนี้รวบรวมข้อกำหนดระดับโครงการ โดยรักษา R1 Core Committed 17, R2 Planned 5, R3 Planned 16, R2 Conditional Voice/Mixed 4 และ Native Mobile Stretch 1 รวมถึงแผนวิจัย Text-first. ใช้ทะเบียนและแผนภาพตรวจสอบย้อนกลับ และบันทึกผลจริงใน RTM เมื่อมีหลักฐาน.

| ขอบเขตการรับรอง | สถานะ |
|---|---|
| v1.4 ทีม 27 ธ.ค. 2569 | Signed off ตามต้นทาง |
| CR-001 ทีม 30 ธ.ค. 2569 | Team approved ตาม Decision Pack |
| งานทบทวน UX ภายใน | ยังเปิดอยู่ การปิดประเด็นขึ้นกับหลักฐานและการพิจารณาของเจ้าของงาน |
| Repository Edition v1.0 | Ready for Team Review |
| Advisor / Expert / IRB | Pending ตามขอบเขต; research execution ยังมี gate |
| Product acceptance / RTM actual | NOT RUN ใน audit นี้; ต้นทาง PLANNED |

**ข้อสรุป:** พร้อมนำเอกสารเข้ากระบวนการ review ไม่พร้อมกล่าวอ้างว่า requirements frozen, software release-ready หรือ research validated.

# เอกสารอ้างอิงและไฟล์ตรวจย้อนกลับ

[Source Register](../registers/Source_Register.md) เชื่อมไฟล์อ้างอิง 31 รายการกับ Git blob SHA. S12 กำกับสถานะการอนุมัติตาม CR-001. ทะเบียน FR/NFR/RBAC/RTM เก็บรายการตามต้นทาง.

- S01 · [README_TEAM_START_HERE.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/README_TEAM_START_HERE.md)

- S02 · [InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/01_UPDATED_USE_THIS_VERSION/InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md)

- S03 · [InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/01_UPDATED_USE_THIS_VERSION/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md)

- S04 · [InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/01_UPDATED_USE_THIS_VERSION/InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md)

- S05 · [InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/01_UPDATED_USE_THIS_VERSION/InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md)

- S06 · [InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/01_UPDATED_USE_THIS_VERSION/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md)

- S07 · [InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/01_UPDATED_USE_THIS_VERSION/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md)

- S08 · [InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/01_UPDATED_USE_THIS_VERSION/InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md)

- S09 · [InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/01_UPDATED_USE_THIS_VERSION/InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx)

- S10 · [InterviewX_Chapter_2_3_Sprint_Plan_TH.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/02_UNCHANGED_REUSE_FROM_V1_4/InterviewX_Chapter_2_3_Sprint_Plan_TH.md)

- S11 · [InterviewX_v1.4_CR001_Final_Delivery_Package_Summary_TH.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/03_CHANGE_SUMMARY_FOR_TEAM/InterviewX_v1.4_CR001_Final_Delivery_Package_Summary_TH.md)

- S12 · [InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/01_UPDATED_USE_THIS_VERSION/InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md)

- S13 · [InterviewX_v1.4_CR001_Final_Consistency_Validation_Report.md](../../../../docs/04_Proposal_Readiness_v1.4/08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Final_Consistency_Validation_Report.md)

- S14 · [InterviewX_v1.4_CR001_Jira_Backlog_Action_Checklist.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/03_CHANGE_SUMMARY_FOR_TEAM/InterviewX_v1.4_CR001_Jira_Backlog_Action_Checklist.md)

- S15 · [InterviewX_v1.4_Team_Impact_and_Continuity_Report.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/03_CHANGE_SUMMARY_FOR_TEAM/InterviewX_v1.4_Team_Impact_and_Continuity_Report.md)

- S16 · [InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md](../../../../docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/03_CHANGE_SUMMARY_FOR_TEAM/InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md)
