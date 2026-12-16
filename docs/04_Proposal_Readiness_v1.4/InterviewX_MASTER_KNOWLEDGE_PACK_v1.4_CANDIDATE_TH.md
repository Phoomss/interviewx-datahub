<a id="interviewx--master-knowledge-pack-v14-candidate"></a>
# InterviewX v1.4 CANDIDATE — คู่มือองค์ความรู้หลัก (Master Knowledge Pack)

**CANDIDATE / PENDING TEAM AND ADVISOR APPROVAL (รอการอนุมัติจากทีมและอาจารย์ที่ปรึกษา).** คู่มือนี้สืบเนื่องจาก MK v1.3 DRAFT แหล่งอ้างอิงหลักระบุใน [บัญชีเอกสาร Gate A](InterviewX_v1.4_Document_Inventory_TH.md) ทิศทาง Stage 2 ที่เน้นการฝึกงานนักพัฒนาซอฟต์แวร์ก่อน (Software Developer Internship-first) มีบันทึกใน G/O ช่องลงนามรับรองการปรับฐานยังว่าง การอนุญาตในขั้นนี้มีเงื่อนไขและครอบคลุมการเสนอแก้ไขเอกสาร

<a id="1-product-direction-and-release"></a>
## 1. ทิศทางผลิตภัณฑ์และการส่งมอบ (Product Direction and Release)

InterviewX เป็นเครื่องมือฝึกสัมภาษณ์และเรียนรู้ ข้อเสนอ R1 มุ่งที่การฝึกงานนักพัฒนาซอฟต์แวร์ทั่วไป ระดับพื้นฐาน (General Software Developer Internship — Fundamental Level) การจำแนก P0, R1, Optional และ Future ใช้ [กลยุทธ์การส่งมอบ §1](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md#1-เส้นทางส่งมอบ-p0-และ-r1) Native Mobile เป็นงานอนาคตเมื่อเทียบกับ R1 และคง R2 ตาม D-M01 จนกว่าจะมีมติแทน R1 ใช้ Responsive Web เสนอให้รับคำตอบภาษาไทย ภาษาอังกฤษ และแบบผสม โดยให้ข้อมูลป้อนกลับภาษาไทยโดยปริยาย ส่วนติดต่อสองภาษาเต็มรูปแบบและการทดลองใช้ของ Guest เป็นส่วนเสริม คะแนนใช้ในบริบทการฝึกและตามขอบเขตการศึกษา

**บันทึกรุ่นเอกสาร** คู่มือนี้ บทที่ 1, SRS, สถาปัตยกรรม ระเบียบวิธี กลยุทธ์การส่งมอบ การทดสอบ และสมุดงาน CANDIDATE ประกอบเป็นชุดทำงาน v1.4 Gate B ดัชนี v1.3 ในคลังและรหัสอ้างอิง Gate A ชี้ไปยังหลักฐานฉบับทำงานหรือฉบับย้อนหลัง [ทะเบียนประเด็นรอการตัดสินใจ](InterviewX_v1.4_Open_Decision_Register_TH.md) ระบุหลักฐานสำหรับปิดแต่ละประเด็น

<a id="2-evidence-and-research"></a>
## 2. หลักฐานและงานวิจัย (Evidence and Research)

[บทที่ 1 ฉบับ CANDIDATE](InterviewX_Research_Proposal_Chapter1_v1.4_CANDIDATE_TH.md) ใช้ผลสำรวจทั่วไป 102 รายพร้อมข้อจำกัดด้านข้อมูลขาดหายและสิทธิ์ติดต่อ การศึกษาเฉพาะกลุ่มฝึกงานยังเป็นแผน [ระเบียบวิธีวิจัย การประเมิน AI และข้อกำหนดชุดข้อมูล](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md) ระบุฐานสมรรถนะ หลักฐานเผยแพร่คลังคำถาม การให้คะแนน แนวทาง A/B/C ผู้เชี่ยวชาญอิสระ ความเป็นส่วนตัว ชุดประเมินที่ตรึงไว้ และข้อจำกัด ข้อเสนอ 0–100 ใช้เฉพาะเกณฑ์ที่ใช้ มีน้ำหนัก และหลักฐานครบ ผลที่ไม่มีคะแนนรวมที่เชื่อถือได้มีสถานะชัดเจนและคะแนน null

<a id="3-requirements-security-and-traceability"></a>
## 3. ข้อกำหนด ความมั่นคงปลอดภัย และการตรวจสอบย้อนกลับ (Requirements, Security and Traceability)

[SRS](InterviewX_SRS_v1.4_CANDIDATE_TH.md) ระบุพฤติกรรม RBAC ความมั่นคงปลอดภัย ความเป็นส่วนตัว และการเทียบ NFR [สมุดงาน](InterviewX_FR_NFR_RBAC_v1.4_CANDIDATE_TH.xlsx) เก็บ 43 FR/24 NFR/33 RBAC ในมุมมองฉบับเสนอ ขอบเขต และ RTM การเทียบ NFR02 ด้านคุณภาพและหลักฐาน NFR06 ด้านต้นทุนที่เชื่อม FR32 และการแยกการทดสอบโหลดจากบริการโฮสต์ใน NFR04/NFR22 ยังเป็นข้อเสนอ [การทดสอบและ RTM](InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md) ระบุหลักฐานที่คาดหวังและผู้รับผิดชอบ ให้ System Admin ที่มีสิทธิ์เข้าถึงต้นทุน ส่วน Finance Admin และ Researcher อยู่ในงานอนาคต การอนุญาตใช้บริการตามปกติไม่ครอบคลุมการนำข้อมูลไปวิจัย

แผ่นงานที่มีคำต่อท้ายเก็บข้อเสนอที่ใช้อ้างในฉบับนี้ แผ่นงานเดิมและ `CHANGE_SUMMARY` เก็บหลักฐานย้อนหลัง เสนอให้ส่งออกประวัติ FR14 ผ่าน FR35 ส่วนการเชื่อมผลระหว่างรุ่นและการตรวจความเป็นเจ้าของระบุในเอกสารสถาปัตยกรรมและการทดสอบ

<a id="4-architecture-and-technical-ownership"></a>
## 4. สถาปัตยกรรมและผู้รับผิดชอบทางเทคนิค (Architecture and Technical Ownership)

[แผนภาพสถาปัตยกรรม สัญญา และแบบจำลองเชิงตรรกะ](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md) คง Next.js/NestJS/FastAPI/PostgreSQL/Redis-BullMQ ขอบเขต HTTP การประเมินแบบไม่ประสานเวลา outbox การป้องกันผลจากการทำซ้ำ การลองใหม่ และผลตามรุ่น การส่งมอบออฟไลน์ผ่าน DataHub เป็นส่วนเสริม ต้องมีการเผยแพร่ที่ได้รับอนุมัติและไม่เป็นข้อพึ่งพาขณะทำงาน คงผู้รับผิดชอบตาม ROLE v1.2, [กลยุทธ์การส่งมอบ §§4–5](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md#4-feasibility-and-critical-path) และ Proposal §1.8 การอนุมัติขอบเขต สัญญา วิจัย และนโยบายอยู่ใน [ประเด็นที่ยังรอการตัดสินใจ](InterviewX_v1.4_Remaining_Open_Decisions_TH.md)

| การลงนามของทีม | การลงนามของอาจารย์ที่ปรึกษา | วันที่ |
|---|---|---|
|  |  |  |
