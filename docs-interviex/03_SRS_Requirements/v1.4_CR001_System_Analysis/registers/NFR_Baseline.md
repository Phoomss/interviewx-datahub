# NFR Baseline Register — v1.4 CR-001 Candidate

Source S09: [InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx](https://github.com/Phoomss/interviewx-datahub/blob/docs/v1.4-proposal-readiness/docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/01_UPDATED_USE_THIS_VERSION/InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx); sheet `REVISED_NFR_V1_4`; Git blob `2a9f2e14792b742cdac12d7a180d1bec843dcd8f`. Exact source values with separate row locator; no approval/execution edits. 24 records. For RTM use sheet row/key, not ID alone because FR and RBAC IDs may repeat.

## NFR-009 — NFR01

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A9:K9 |
| รหัส | NFR01 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | ความมั่นคงปลอดภัยของ Responsive Web ใน R1 ครอบคลุมเซสชันที่เซิร์ฟเวอร์อนุญาต คุกกี้ HTTP-only ที่ปลอดภัย CSRF และข้อมูลรับรองที่หมดอายุหรือถูกเพิกถอน (Native Mobile เลื่อนออกตาม OD-02 แทนที่ D-M01) |
| เกณฑ์ยอมรับและการตรวจสอบ | ทดสอบคุณลักษณะคุกกี้ Web การปฏิเสธ CSRF การยืนยันตัวตนและเพิกถอนเซสชันบนเบราว์เซอร์คอมพิวเตอร์และมือถือ |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A9:N9 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## NFR-010 — NFR09

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A10:K10 |
| รหัส | NFR09 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | กำหนดการเก็บข้อความ ผล ข้อมูลติดตาม ข้อมูลสำรอง และ DSR สำหรับ R1 แยกจากเสียงในอนาคต ระยะเก็บและ SLA การลบยังรออนุมัติ |
| เกณฑ์ยอมรับและการตรวจสอบ | ตรวจการเก็บที่อนุมัติ การถอนสิทธิ์ การหมดอายุผู้ให้บริการ การลบของผู้ประมวลผล และข้อผูกพันหลังคืนข้อมูลสำรอง พร้อมควบคุมวัตถุประสงค์วิจัยแยก |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A10:N10 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1 Text); Audio Retention Conditional in R2 |
| Activation Condition (CR-001) | R1 Text Active; Audio Scope Conditional on Voice Gate |
| CR Reference | CR-001 (Cross-ref) |

## NFR-011 — NFR17

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A11:K11 |
| รหัส | NFR17 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี (Research Portal) |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | [ความเป็นส่วนตัวในการวิจัย] คุ้มครองข้อมูลส่วนบุคคลในการวิจัย ขอบเขตแพลตฟอร์ม: การสืบค้นและส่งออกชุดข้อมูลวิจัยด้วย Differential Privacy จำกัดเฉพาะเว็บเพื่อความมั่นคงปลอดภัย (NFR17) |
| เกณฑ์ยอมรับและการตรวจสอบ | ตรวจความเป็นส่วนตัวในการวิจัยและขอบเขตเผยแพร่ข้อมูลรวม |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A11:N11 |
| Delivery Classification / Applicability (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed |
| CR Reference | — |

## NFR-012 — NFR18

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A12:K12 |
| รหัส | NFR18 |
| ระยะที่เสนอ | R2 — Conditional Enhancement (Voice · CR-001) |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | [การแยกข้อมูลเสียง] แยกและควบคุมการเข้าถึงเสียง ขอบเขตแพลตฟอร์ม: Private Object Storage ปิดกั้น Researcher จากการดาวน์โหลดเสียงดิบในทุกไคลเอนต์ (NFR18) |
| เกณฑ์ยอมรับและการตรวจสอบ | ตรวจการแยกเสียงและสิทธิ์เข้าถึง |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A12:N12 |
| Delivery Classification / Applicability (CR-001) | Conditional Enhancement (R2 Voice — Applicable only when Voice Activated) |
| Activation Condition (CR-001) | Voice Readiness Gate (VG-01..VG-08) & Formal Approval |
| CR Reference | CR-001 |

## NFR-013 — NFR19

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A13:K13 |
| รหัส | NFR19 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | บังคับสิทธิ์ขั้นต่ำตามระยะ การกระทำ และความเป็นเจ้าของ การอนุญาตวิจัยแยกตามวัตถุประสงค์ บทบาทผลิตภัณฑ์ไม่ให้สิทธิ์วิจัยโดยปริยาย |
| เกณฑ์ยอมรับและการตรวจสอบ | ตรวจการอนุญาตหรือปฏิเสธตามระยะ เจ้าของ และวันหมดอายุ รวมผลตนเองเทียบผู้อื่น การส่งออก การเข้าถึงวิจัย และสิทธิ์ผู้ดูแลที่แยกกัน |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A13:N13 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## NFR-014 — NFR20

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A14:K14 |
| รหัส | NFR20 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | [ความปลอดภัยของ LLM] ควบคุมความเสี่ยงในการใช้โมเดล Typhoon 2 (Self-hosted Colab+ngrok -> Cloud) ขอบเขตแพลตฟอร์ม: ตรวจและสกัด Prompt Injection ฝั่งเซิร์ฟเวอร์และปกป้อง tunnel/token ก่อนส่งประมวลผล (NFR20) |
| เกณฑ์ยอมรับและการตรวจสอบ | ตรวจการจัดการข้อมูลเข้าและผลที่ไม่เชื่อถือและการส่งต่อเพื่อทบทวนหรือจัดการความล้มเหลว |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A14:N14 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## NFR-015 — NFR02

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A15:K15 |
| รหัส | NFR02 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | คุณภาพ AI และความสมบูรณ์ของหลักฐาน ใช้ MAE และความสอดคล้องสัมบูรณ์บนชุดประเมินที่แยกออก รายงานความสัมพันธ์แยก ทุกเกณฑ์ที่ใช้และให้คะแนนในผลเสร็จสมบูรณ์ต้องมีข้อความหลักฐานที่ตรวจแล้วและที่มาของรุ่น |
| เกณฑ์ยอมรับและการตรวจสอบ | รายงานความครอบคลุมหลักฐานรายเกณฑ์ ความใช้ได้ของหลักฐานและข้อกล่าวอ้าง ความคลาดเคลื่อน ความสอดคล้อง และความล้มเหลวพร้อมตัวส่วน เกณฑ์เชิงประจักษ์ยังรออนุมัติ |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A15:N15 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## NFR-016 — NFR21

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A16:K16 |
| รหัส | NFR21 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | บันทึกรุ่นโมเดล พรอมต์ รูบริก คำถามที่ตรึงและผลทดสอบซ้ำ เกณฑ์ยังรออนุมัติ |
| เกณฑ์ยอมรับและการตรวจสอบ | ตรึงข้อมูลเข้า โมเดล พรอมต์ และรูบริก บันทึกผลต่างแบบจับคู่และการสลับสถานะต่อจำนวนความพยายามซ้ำทั้งหมด จำนวนรอบและค่าคลาดเคลื่อนยังรออนุมัติ |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A16:N16 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## NFR-017 — NFR04

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A17:K17 |
| รหัส | NFR04 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | P95 จากคำขอ REST ถึงคำตอบ แยกจาก P95 ของการประเมินด้วย Typhoon 2 (Colab GPU + ngrok) จากรับคำตอบถึงเห็นสถานะสุดท้ายครั้งแรกและ P95 เฉพาะสำเร็จ ติดตามงานที่รับทั้งหมดรวมหมดเวลา |
| เกณฑ์ยอมรับและการตรวจสอบ | ระบุเครือข่าย นาฬิกาการสอบถามสถานะ ช่วงหมดเวลา และกติกาเปอร์เซ็นไทล์ 2s/15s เป็นค่าเสนอ (ปรับเทียบตามผลวัดจริงบน Colab+ngrok และ Cloud ในอนาคต; 800ms/5s เป็นอ้างอิงย้อนหลัง) |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A17:N17 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) + Planned Enhancement (R2) |
| Activation Condition (CR-001) | Active in R1; R2 Planned Extensions after Gate R1 |
| CR Reference | — |

## NFR-018 — NFR05

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A18:K18 |
| รหัส | NFR05 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | ความพร้อมใช้งาน R1 ต้องมีช่วงสังเกตและข้อยกเว้นที่ตกลง เป้าหมายเดิม 99.5% เป็นข้อมูลอ้างอิงสำหรับวางแผน |
| เกณฑ์ยอมรับและการตรวจสอบ | กำหนดช่วงสังเกต ข้อยกเว้น และหลักฐานความพร้อมสำหรับเป้าหมาย |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A18:N18 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## NFR-019 — NFR13

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A19:K19 |
| รหัส | NFR13 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี (Payment Sandbox Mode) |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | ความหน่วงหน้าชำระเงินทดสอบใน Payment Gateway Sandbox Mode (R3 อยู่ในแผน 1 ปี ไม่รับชำระเงินจริง) ตัวเลือกเดิม Web R3 และ Native คงอยู่ในระเบียนต้นทาง |
| เกณฑ์ยอมรับและการตรวจสอบ | ตรวจความหน่วงประมวลผลการชำระเงิน |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A19:N19 |
| Delivery Classification / Applicability (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed |
| CR Reference | — |

## NFR-020 — NFR14

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A20:K20 |
| รหัส | NFR14 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี (Payment Sandbox Mode) |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | [ความพร้อมการชำระเงิน] กำหนดความพร้อมใช้ ขอบเขตแพลตฟอร์ม: บริหารความพร้อมและสลับระบบสำรองจากส่วนกลาง (NFR14) |
| เกณฑ์ยอมรับและการตรวจสอบ | ตรวจความพร้อมใช้ระบบชำระเงิน |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A20:N20 |
| Delivery Classification / Applicability (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed |
| CR Reference | — |

## NFR-021 — NFR22

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A21:K21 |
| รหัส | NFR22 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | วัดโหลดเซสชันที่ใช้งานตามนิยาม P95 ของ Web หรือส่วนไม่ใช้ AI และตัวส่วนข้อผิดพลาด 100 เซสชันและ <1% เป็นค่าเสนอ แยกจากการทดสอบ Concurrency ของ Colab GPU เดี่ยว |
| เกณฑ์ยอมรับและการตรวจสอบ | กำหนดเซสชันที่ใช้งาน ช่วงเพิ่มและคงโหลด ตัวส่วนคำขอหรือข้อผิดพลาด และการวัด Typhoon 2 แยกต่างหาก (100 เซสชัน/<1% ยังรอผลทดสอบ) |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A21:N21 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## NFR-022 — NFR23

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A22:K22 |
| รหัส | NFR23 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | การซ้อมคืนข้อมูลพร้อมเวลา RPO 24h และ RTO 8h เดิมเป็นข้อมูลอ้างอิงสำหรับวางแผนและยังรอยืนยัน |
| เกณฑ์ยอมรับและการตรวจสอบ | ตรวจ RPO ≤24 h และ RTO ≤8 h ด้วยการซ้อมคืนที่เป็นตัวแทนเมื่ออนุมัติ |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A22:N22 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## NFR-023 — NFR24

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A23:K23 |
| รหัส | NFR24 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | ใช้ Correlation ID ที่คุ้มครองความเป็นส่วนตัวผ่าน Core, Worker และ AI ไม่บันทึกคำตอบดิบหรือข้อมูลตัวตน |
| เกณฑ์ยอมรับและการตรวจสอบ | ตรวจ Correlation ID ผ่าน Web/Core/Worker/AI ตัดสินข้อกำหนด Collector และปกปิดข้อมูลคำขอ |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A23:N23 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## NFR-024 — NFR03

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A24:K24 |
| รหัส | NFR03 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | ใช้ SUS วัดความสามารถในการใช้งานที่รับรู้ แยกจากประโยชน์ ค่า SUS ≥70 เดิมเป็นข้อมูลอ้างอิง CANDIDATE ที่รออนุมัติ |
| เกณฑ์ยอมรับและการตรวจสอบ | ระบุ SUS เป็นการวัดความสามารถในการใช้งาน ยืนยันเกณฑ์ ≥70 ระเบียบวิธีผู้เข้าร่วม และการแยกด้านการเข้าถึง |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A24:N24 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## NFR-025 — NFR07

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A25:K25 |
| รหัส | NFR07 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | เสนอรับคำตอบไทย/อังกฤษ/ผสม ให้ข้อมูลป้อนกลับอ้างหลักฐานเป็นไทยโดยปริยายและคงศัพท์เทคนิคอังกฤษ ส่วนติดต่อสองภาษาเต็มรูปแบบ (UI 2 ภาษา), การสอนขั้นสูง และข้อมูลป้อนกลับอังกฤษเต็มรูปแบบจัดอยู่ในแผน R2 |
| เกณฑ์ยอมรับและการตรวจสอบ | ตกลงภาษา UI พรอมต์ แหล่งอ้างอิง และข้อมูลป้อนกลับ รวมกติกาภาษาผสม |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A25:N25 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) + Planned Enhancement (R2) |
| Activation Condition (CR-001) | Active in R1; R2 Planned Extensions after Gate R1 |
| CR Reference | — |

## NFR-026 — NFR08

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A26:K26 |
| รหัส | NFR08 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | ใช้ WCAG 2.2 AA กับ Responsive Web ใน R1 รวมเบราว์เซอร์มือถือ (Native Mobile และสิทธิ์แพ็กเกจอยู่นอกขอบเขตหลัก R1 ตาม OD-02 แทนที่ D-M01) |
| เกณฑ์ยอมรับและการตรวจสอบ | ทดสอบการจัดวางเดสก์ท็อป แท็บเล็ต และเบราว์เซอร์มือถือ แป้นพิมพ์ และเทคโนโลยีสิ่งอำนวยความสะดวกตามเกณฑ์ Web ที่อนุมัติ |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A26:N26 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## NFR-027 — NFR06

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A27:K27 |
| รหัส | NFR06 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | ติดตามการใช้ทรัพยากร/ต้นทุนต่อหน่วยผ่าน FR38: R1 (Colab+ngrok) เน้น Daily/Session Quota Guard + Token/Latency Ledger (รวม Retry/Failure) และ R2 (Cloud) เปิดใช้ Monetary Budget Reservation & Reconciliation FR32 รักษาเจตนาตรวจสอบเดิม |
| เกณฑ์ยอมรับและการตรวจสอบ | กระทบยอดที่ทราบ คงหรือส่งต่อยอดไม่ทราบ ทดสอบการบังคับโควตาและสิทธิ์ และหลักฐานการเปลี่ยนโควตาแบบเพิ่มอย่างเดียว (ตัวเลขงบ Cloud จริงรอยืนยันก่อน Production) |
| ความเชื่อมโยงที่ต้องพิจารณา | FR32 และ FR38 เป็นการเชื่อมโยงความครอบคลุม |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A27:N27 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) + Planned Enhancement (R2) |
| Activation Condition (CR-001) | Active in R1; R2 Planned Extensions after Gate R1 |
| CR Reference | — |

## NFR-028 — NFR10

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A28:K28 |
| รหัส | NFR10 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี (Payment Sandbox Mode) |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | ความมั่นคงปลอดภัยด้านชำระเงินทดสอบใน Payment Gateway Sandbox Mode (R3 อยู่ในแผน 1 ปี ไม่รับชำระเงินจริง) มาตรการเดิมของ Web Gateway และการซื้อในแอป Native คงอยู่ในระเบียนต้นทาง |
| เกณฑ์ยอมรับและการตรวจสอบ | เทียบความมั่นคงปลอดภัยการชำระเงินใน WB กับการเก็บระเบียนธุรกรรมใน B หัวข้อ 7.2 บรรทัด 2564 และระยะเก็บใน SEC หัวข้อ 3 |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A28:N28 |
| Delivery Classification / Applicability (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed |
| CR Reference | — |

## NFR-029 — NFR11

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A29:K29 |
| รหัส | NFR11 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี (Payment Sandbox Mode) |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | [ความมั่นคงปลอดภัยของธุรกรรม] ป้องกันความผิดพลาดและความเสี่ยง ขอบเขตแพลตฟอร์ม: ตรวจ HMAC Webhook และป้องกัน Replay Attack ที่เซิร์ฟเวอร์หลังบ้าน (NFR11) |
| เกณฑ์ยอมรับและการตรวจสอบ | เทียบความสมบูรณ์ธุรกรรมกับข้อความการคืนเงินใน B หัวข้อ 7.2 |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A29:N29 |
| Delivery Classification / Applicability (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed |
| CR Reference | — |

## NFR-030 — NFR12

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A30:K30 |
| รหัส | NFR12 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | ตรวจการส่งคำตอบซ้ำและข้อมูลคำขอขัดแย้งใน R1 โดยแยกจากธุรกรรมพาณิชย์อนาคต |
| เกณฑ์ยอมรับและการตรวจสอบ | แยกการป้องกันผลจากการส่งคำตอบซ้ำ R1 และข้อพึ่งพาการเรียกเก็บภายหลัง B หัวข้อ 7.2 ใช้ NFR12 สำหรับการส่งใบเสร็จ |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A30:N30 |
| Delivery Classification / Applicability (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## NFR-031 — NFR15

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A31:K31 |
| รหัส | NFR15 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี (Payment Sandbox Mode) |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | [การตรวจสอบย้อนหลัง] ตรวจย้อนหลังการดำเนินงานและเหตุการณ์สำคัญ ขอบเขตแพลตฟอร์ม: Audit Trail Viewer ธุรกรรมใช้เฉพาะ Web Application (NFR15) |
| เกณฑ์ยอมรับและการตรวจสอบ | ตรวจสอบย้อนหลังการดำเนินการที่เลื่อนออกไป B หัวข้อ 7.2 ใช้ NFR15 สำหรับการคงราคาเดิม |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A31:N31 |
| Delivery Classification / Applicability (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed |
| CR Reference | — |

## NFR-032 — NFR16

| Field | Source value |
| --- | --- |
| Source locator | REVISED_NFR_V1_4!A32:K32 |
| รหัส | NFR16 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี (Payment Sandbox Mode) |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| ข้อกำหนดที่เสนอ | การปฏิบัติตามกฎภาษีทดสอบใน Payment Gateway Sandbox Mode (R3 อยู่ในแผน 1 ปี ไม่รับชำระเงินจริง) มาตรการเดิมของ Web และร้านแอปคงอยู่ในระเบียนต้นทาง |
| เกณฑ์ยอมรับและการตรวจสอบ | ตรวจนโยบายภาษีและแพลตฟอร์มที่เกี่ยวข้อง |
| ความเชื่อมโยงที่ต้องพิจารณา | — |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A32:N32 |
| Delivery Classification / Applicability (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed |
| CR Reference | — |
