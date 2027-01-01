# RTM Baseline Register — v1.4 CR-001 Candidate

The Repository Edition shows reviewer roles in the proposed-owner column. See S09 for the original cells.

Source S09: [InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx](https://github.com/Phoomss/interviewx-datahub/blob/docs/v1.4-proposal-readiness/docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/01_UPDATED_USE_THIS_VERSION/InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx); sheet `REVISED_RTM_V1_4`; Git blob `2a9f2e14792b742cdac12d7a180d1bec843dcd8f`. Exact source values with separate row locator; no approval/execution edits. 100 records. For RTM use sheet row/key, not ID alone because FR and RBAC IDs may repeat.

## RTM-009 — FR01

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A9:L9 |
| รหัสข้อกำหนด | FR01 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการเข้าสู่ระบบ การล็อกบัญชี การเพิกถอน และความคงอยู่ของเซสชันอย่างปลอดภัย |
| รหัสกรณีทดสอบ | TC-001/TC-002/GOV-C01 |
| วิธีทดสอบ | การทดสอบบูรณาการยืนยันตัวตนและบทบาท |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC |
| หลักฐานที่ต้องใช้ | บันทึกบูรณาการยืนยันตัวตนและเพิกถอนสิทธิ์ |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A9:N9 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-010 — FR02

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A10:L10 |
| รหัสข้อกำหนด | FR02 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | จำกัดบริบทโพรไฟล์ที่การฝึกงานและตรวจฟิลด์ที่แก้ไขได้ |
| รหัสกรณีทดสอบ | TC-005 |
| วิธีทดสอบ | ขั้นตอนผู้ใช้บนเบราว์เซอร์และการตรวจสคีมา |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + UX |
| หลักฐานที่ต้องใช้ | รายงานขั้นตอนจัดการโพรไฟล์และการตรวจสอบ |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A10:N10 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-011 — FR04

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A11:L11 |
| รหัสข้อกำหนด | FR04 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจคลังที่เผยแพร่และทบทวนแล้วครบสี่ประเภทและครอบคลุมตามการเผยแพร่ที่อนุมัติ |
| รหัสกรณีทดสอบ | TC-006/DATA-C01 |
| วิธีทดสอบ | การทดสอบบูรณาการและตรวจบัญชีรายการ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + BA/QA (AI Review) |
| หลักฐานที่ต้องใช้ | ผลข้อมูลทดสอบและบัญชีรายการเนื้อหาที่ลงนาม |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A11:N11 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-012 — FR05

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A12:L12 |
| รหัสข้อกำหนด | FR05 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | กู้ร่าง ปฏิเสธคำตอบว่าง และส่งได้ครั้งเดียวแม้เล่นคำขอซ้ำ |
| รหัสกรณีทดสอบ | TC-007/TC-008 |
| วิธีทดสอบ | เบราว์เซอร์และ API ที่ป้องกันผลจากคำขอซ้ำ |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker |
| หลักฐานที่ต้องใช้ | ผลการทดสอบเบราว์เซอร์และ API |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A12:N12 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-013 — FR08

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A13:L13 |
| รหัสข้อกำหนด | FR08 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจช่วง 0–100 หลักยึด N/A สถานะ null ศูนย์ตามหลักยึด หลักฐาน การปัดเศษ และกรณีตัวปรับรูปแบบเดิม วัดคุณภาพการศึกษาแยก |
| รหัสกรณีทดสอบ | TC-011/TC-012/TC-025/AI-C01 |
| วิธีทดสอบ | ข้อมูลทดสอบสัญญาและการศึกษาแบบจับคู่แยกสาย |
| ผู้รับผิดชอบที่เสนอ | AI + QA |
| หลักฐานที่ต้องใช้ | ผลสคีมาและรายงานคะแนนบนชุดประเมินที่แยกไว้ |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A13:N13 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-014 — FR11

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A14:L14 |
| รหัสข้อกำหนด | FR11 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจข้อความสนับสนุน ความถูกต้องของการแก้ไข และการใช้ STAR เฉพาะกรณี |
| รหัสกรณีทดสอบ | TC-013/AI-C01 |
| วิธีทดสอบ | ตรวจหลักฐานและสัญญาผลแบบมีโครงสร้าง |
| ผู้รับผิดชอบที่เสนอ | AI + QA |
| หลักฐานที่ต้องใช้ | รายการตรวจหลักฐานข้อมูลป้อนกลับ |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A14:N14 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-015 — FR14

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A15:L15 |
| รหัสข้อกำหนด | FR14 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจประวัติของตน การนำออกจากมุมมอง การส่งออกที่อนุมัติผ่าน FR35 การปฏิเสธข้ามผู้ใช้ และการลบข้อมูลที่แยกเป็นอีกขั้นตอน |
| รหัสกรณีทดสอบ | TC-003/TC-018/TC-020/PRIV-C01 |
| วิธีทดสอบ | เบราว์เซอร์และกระบวนงานส่งออกของเจ้าของตาม FR35 |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + UX |
| หลักฐานที่ต้องใช้ | ผลเบราว์เซอร์และบทบาท พร้อมระเบียนส่งออกและปิดที่ยืนยัน |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A15:N15 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-016 — FR15

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A16:L16 |
| รหัสข้อกำหนด | FR15 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ทดสอบขนาดหน้าจอ Responsive Web ที่ตกลงและการเข้าถึงตามบทบาทที่มีสิทธิ์ |
| รหัสกรณีทดสอบ | TC-022/UX-C01 |
| วิธีทดสอบ | เบราว์เซอร์ แป้นพิมพ์ และโปรแกรมอ่านหน้าจอ |
| ผู้รับผิดชอบที่เสนอ | UX |
| หลักฐานที่ต้องใช้ | ผลขนาดหน้าจอและความสามารถในการเข้าถึง |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A16:N16 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-017 — FR17

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A17:L17 |
| รหัสข้อกำหนด | FR17 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | แยกประกาศบริการจากความยินยอมโดยสมัครใจและตรวจการถอน |
| รหัสกรณีทดสอบ | TC-019/PRIV-C01 |
| วิธีทดสอบ | บูรณาการความยินยอมและวงจรข้อมูล |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC |
| หลักฐานที่ต้องใช้ | หลักฐานความยินยอมและการเปิดเผยข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A17:N17 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-018 — FR32

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A18:L18 |
| รหัสข้อกำหนด | FR32 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | เผยแพร่และตรวจสอบด้วยกลไกเพิ่มระเบียนอย่างเดียวและจำกัดสิทธิ์อ่าน |
| รหัสกรณีทดสอบ | TC-021/GOV-C01 |
| วิธีทดสอบ | ทดสอบการแก้หลักฐานตรวจสอบและสิทธิ์บทบาท |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC |
| หลักฐานที่ต้องใช้ | เหตุการณ์เปลี่ยนที่ตรวจสอบได้และผลปฏิเสธการแก้หลักฐาน |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A18:N18 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-019 — FR33

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A19:L19 |
| รหัสข้อกำหนด | FR33 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจ outbox แบบอะตอมมิกและการกู้คืนงานหรือเซสชันโดยไม่สร้างผลซ้ำเมื่อขัดข้อง |
| รหัสกรณีทดสอบ | TC-010/TC-017 |
| วิธีทดสอบ | ทดสอบบูรณาการเล่นซ้ำ outbox และจัดการความล้มเหลว |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker |
| หลักฐานที่ต้องใช้ | หลักฐานคิวและการกู้คืน |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A19:N19 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-020 — FR34

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A20:L20 |
| รหัสข้อกำหนด | FR34 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | เลือกระหว่างกระบวนงานปฏิบัติการตามรุ่นกับส่วนติดต่อ CMS และพิสูจน์การเผยแพร่หรือย้อนรุ่นที่อนุมัติ |
| รหัสกรณีทดสอบ | TC-006/TC-021/DATA-C01/GOV-C01 |
| วิธีทดสอบ | กระบวนงานเผยแพร่และย้อนรุ่น |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + AI |
| หลักฐานที่ต้องใช้ | ที่มาของรุ่นและบันทึกอนุมัติหรือย้อนรุ่น |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A20:N20 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-021 — FR35

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A21:L21 |
| รหัสข้อกำหนด | FR35 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจคำขอเข้าถึง ส่งออก และลบครบวงจร รวม SLA และการส่งผลลบต่อ |
| รหัสกรณีทดสอบ | TC-020/PRIV-C01 |
| วิธีทดสอบ | ทดสอบบูรณาการ DSR และซ้อมลบข้อมูล |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC |
| หลักฐานที่ต้องใช้ | บันทึก DSR ครบวงจรที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A21:N21 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-022 — FR36

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A22:L22 |
| รหัสข้อกำหนด | FR36 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการลองใหม่ภายใต้เพดาน การส่งล่าช้าหรือซ้ำ ผลล้มเหลวสุดท้ายเป็น null และเส้นทางอุทธรณ์หรือส่งต่อที่ได้รับสิทธิ์และตรวจสอบได้ |
| รหัสกรณีทดสอบ | TC-016/TC-017/AI-C01/GOV-C01 |
| วิธีทดสอบ | กระบวนงานจัดการความล้มเหลวและส่งต่อ |
| ผู้รับผิดชอบที่เสนอ | AI + Interview/Worker |
| หลักฐานที่ต้องใช้ | หลักฐานเปลี่ยนสถานะและจัดการคำขอ |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A22:N22 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-023 — FR03

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A23:L23 |
| รหัสข้อกำหนด | FR03 |
| ระยะส่งมอบ | R2 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | OD-08 กำหนดให้ตรวจสอบเนื้อหาแต่ละระดับก่อนเผยแพร่ |
| รหัสกรณีทดสอบ | R2-02 |
| วิธีทดสอบ | ทดสอบการเลือกหลายระดับความยากและคลังคำถาม R2 |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC & Content + BA/QA |
| หลักฐานที่ต้องใช้ | หลักฐานการคัดโจทย์ตามระดับความยากที่อนุมัติ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A23:N23 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Execution Applicability (CR-001) | APPLICABLE IN R2 (Post Gate R1) |
| CR Reference | — |

## RTM-024 — FR05-V

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A24:L24 |
| รหัสข้อกำหนด | FR05-V |
| ระยะส่งมอบ | R2 — Conditional Enhancement (Voice · CR-001) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจรูปแบบที่ STT รองรับและสิทธิ์ |
| รหัสกรณีทดสอบ | R2-01 |
| วิธีทดสอบ | ทดสอบบันทึกเสียงและแปลงเสียงเป็นข้อความ (STT) ใน R2 |
| ผู้รับผิดชอบที่เสนอ | PM & Tech Lead (AI/STT) + Deputy PM (UX) + QA |
| หลักฐานที่ต้องใช้ | หลักฐานรูปแบบเสียงที่รองรับและคำถอดเสียง (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A24:N24 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Conditional Enhancement (R2 Voice) |
| Execution Applicability (CR-001) | NOT ACTIVATED (Subject to Voice Readiness Gate VG-01..VG-08) |
| CR Reference | CR-001 |

## RTM-025 — FR05.1

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A25:L25 |
| รหัสข้อกำหนด | FR05.1 |
| ระยะส่งมอบ | R2 — Conditional Enhancement (Voice · CR-001) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจทางเลือกการเก็บเสียงและการลบถาวร |
| รหัสกรณีทดสอบ | R2-01 |
| วิธีทดสอบ | ทดสอบยืนยัน Transcript ปฏิเสธการเก็บเสียง และลบตาม TTL |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC & Content + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน Transcript ที่ยืนยันและ Job ลบไฟล์เสียง (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A25:N25 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Conditional Enhancement (R2 Voice) |
| Execution Applicability (CR-001) | NOT ACTIVATED (Subject to Voice Readiness Gate VG-01..VG-08) |
| CR Reference | CR-001 |

## RTM-026 — FR06

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A26:L26 |
| รหัสข้อกำหนด | FR06 |
| ระยะส่งมอบ | R2 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ย้ายจากส่วนเสริมไป R2 (ตรวจเมื่อเปิดใช้งานใน R2) |
| รหัสกรณีทดสอบ | R2-02 |
| วิธีทดสอบ | ทดสอบตัวจับเวลา คีย์บอร์ด WCAG และการจัดการเมื่อหมดเวลา |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker + Deputy PM (UX) + QA |
| หลักฐานที่ต้องใช้ | หลักฐานเหตุการณ์หมดเวลาและการเข้าถึงคีย์บอร์ด (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A26:N26 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Execution Applicability (CR-001) | APPLICABLE IN R2 (Post Gate R1) |
| CR Reference | — |

## RTM-027 — FR07

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A27:L27 |
| รหัสข้อกำหนด | FR07 |
| ระยะส่งมอบ | R1 (พื้นฐาน) / R2 (ขั้นสูง) — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการไม่สุ่มคำถามซ้ำในเซสชันเดียวกันด้วยรหัสคำถาม (ส่วนขั้นสูงเป็นงานอนาคต) |
| รหัสกรณีทดสอบ | TC-006/R2-02 |
| วิธีทดสอบ | ทดสอบกันซ้ำพื้นฐาน R1 และกันซ้ำขั้นสูงข้ามหลายรอบ/หลายระดับ R2 |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker + QA |
| หลักฐานที่ต้องใช้ | หลักฐานการไม่เสิร์ฟข้อซ้ำข้ามเซสชัน R1–R2 (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A27:N27 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Execution Applicability (CR-001) | APPLICABLE IN R2 (Post Gate R1) |
| CR Reference | — |

## RTM-028 — FR09

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A28:L28 |
| รหัสข้อกำหนด | FR09 |
| ระยะส่งมอบ | R2 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | กำหนดขอบเขตภาษาในการสอนภาษาอังกฤษขั้นสูง |
| รหัสกรณีทดสอบ | R2-03 |
| วิธีทดสอบ | ทดสอบตรวจไวยากรณ์อังกฤษพื้นฐานแยกจากคะแนนเนื้อหา |
| ผู้รับผิดชอบที่เสนอ | PM & Tech Lead (AI) + Deputy PM (UX) + QA |
| หลักฐานที่ต้องใช้ | หลักฐานคะแนนไวยากรณ์แยกส่วนและไม่ทับเนื้อหา (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A28:N28 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Execution Applicability (CR-001) | APPLICABLE IN R2 (Post Gate R1) |
| CR Reference | — |

## RTM-029 — FR10

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A29:L29 |
| รหัสข้อกำหนด | FR10 |
| ระยะส่งมอบ | R2 — Conditional Enhancement (Voice · CR-001) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจตัวชี้วัดการพูดที่สังเกตได้ |
| รหัสกรณีทดสอบ | R2-01 |
| วิธีทดสอบ | ทดสอบตัวชี้วัดการพูด (WPM/หยุด/คำฟุ่มเฟือย) โดยไม่อนุมานบุคลิกภาพ |
| ผู้รับผิดชอบที่เสนอ | PM & Tech Lead (AI/STT) + QA |
| หลักฐานที่ต้องใช้ | หลักฐานตัวชี้วัดการพูดและตรวจไม่มีคำกล่าวอ้างบุคลิกภาพ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A29:N29 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Conditional Enhancement (R2 Voice) |
| Execution Applicability (CR-001) | NOT ACTIVATED (Subject to Voice Readiness Gate VG-01..VG-08) |
| CR Reference | CR-001 |

## RTM-030 — FR12

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A30:L30 |
| รหัสข้อกำหนด | FR12 |
| ระยะส่งมอบ | R2 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ย้ายจากส่วนเสริมไป R2 (ตรวจเมื่อเปิดใช้งานใน R2) |
| รหัสกรณีทดสอบ | R2-02 |
| วิธีทดสอบ | ทดสอบแสดงตัวอย่างคำตอบหลังส่งคำตอบเท่านั้น (ห้ามเผยแพร่ก่อนส่ง) |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC & Content + Deputy PM (UX) + QA |
| หลักฐานที่ต้องใช้ | หลักฐานรุ่นตัวอย่างคำตอบและปฏิเสธ Preview ก่อนส่ง (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A30:N30 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Execution Applicability (CR-001) | APPLICABLE IN R2 (Post Gate R1) |
| CR Reference | — |

## RTM-031 — FR13

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A31:L31 |
| รหัสข้อกำหนด | FR13 |
| ระยะส่งมอบ | R2 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ส่วนเสริม FR13: เลือกเฉพาะประวัติเป็นหลัก หรือเปิดสรุปความก้าวหน้าพื้นฐานเมื่อผ่านเกณฑ์ (ทดสอบร่วมกับ TC-018) |
| รหัสกรณีทดสอบ | R2-03 |
| วิธีทดสอบ | ทดสอบ Skill Radar & Analytics ห้ามแปลง N/A หรือ null เป็น 0 |
| ผู้รับผิดชอบที่เสนอ | Deputy PM (UX/Frontend) + QA |
| หลักฐานที่ต้องใช้ | หลักฐานกราฟ Radar และเทียบผล JSON ต้นทาง (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A31:N31 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Execution Applicability (CR-001) | APPLICABLE IN R2 (Post Gate R1) |
| CR Reference | — |

## RTM-032 — FR16

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A32:L32 |
| รหัสข้อกำหนด | FR16 |
| ระยะส่งมอบ | R2 — Conditional Enhancement (Voice · CR-001) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะและสิทธิ์ของ Text/Voice/Mixed |
| รหัสกรณีทดสอบ | R2-01 |
| วิธีทดสอบ | ทดสอบสลับโหมด Text / Voice / Mixed ในเซสชัน R2 |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker + Deputy PM (UX) + QA |
| หลักฐานที่ต้องใช้ | หลักฐานการบันทึกโหมดและสลับท่อประมวลผล (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A32:N32 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Conditional Enhancement (R2 Voice) |
| Execution Applicability (CR-001) | NOT ACTIVATED (Subject to Voice Readiness Gate VG-01..VG-08) |
| CR Reference | CR-001 |

## RTM-033 — FR18

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A33:L33 |
| รหัสข้อกำหนด | FR18 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจค่าปริยายของความยินยอมและการใช้ตามวัตถุประสงค์ที่ขอ |
| รหัสกรณีทดสอบ | R3-04 |
| วิธีทดสอบ | ทดสอบ Opt-in ยินยอมให้ติดต่อแยกจากสิทธิ์ฝึกโมเดลและวิจัย |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC & Portal + BA/QA |
| หลักฐานที่ต้องใช้ | หลักฐานค่าปริยาย false และการแยกวัตถุประสงค์ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A33:N33 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-034 — FR18.1

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A34:L34 |
| รหัสข้อกำหนด | FR18.1 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการเข้าถึงข้อมูลรวมและเกณฑ์ที่อนุมัติ |
| รหัสกรณีทดสอบ | R3-04 |
| วิธีทดสอบ | ทดสอบพอร์ทัล Researcher ส่งออกลดระบุตัวบุคคลและสแกน 0 PII Leak |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC & Portal + BA/QA |
| หลักฐานที่ต้องใช้ | หลักฐานไฟล์ส่งออกลดระบุตัวบุคคลและรายงานตรวจ PII (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A34:N34 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-035 — FR19

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A35:L35 |
| รหัสข้อกำหนด | FR19 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจความพร้อมของรายการแพ็กเกจ |
| รหัสกรณีทดสอบ | R3-01 |
| วิธีทดสอบ | ทดสอบแสดงรายการและเปรียบเทียบแพ็กเกจ Free/Basic/Pro |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC & Portal + Deputy PM (UX) + QA |
| หลักฐานที่ต้องใช้ | หลักฐานรายการแพ็กเกจตามรุ่นที่เผยแพร่ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A35:N35 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-036 — FR20

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A36:L36 |
| รหัสข้อกำหนด | FR20 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการบังคับโควตาและสิทธิ์แพ็กเกจ |
| รหัสกรณีทดสอบ | R3-02 |
| วิธีทดสอบ | ทดสอบผูกสิทธิ์ Entitlement และโควตาตามแพ็กเกจในโหมดจำลอง |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน Entitlement Snapshot ต่อบัญชี (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A36:N36 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-037 — FR21

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A37:L37 |
| รหัสข้อกำหนด | FR21 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการเปรียบเทียบแพ็กเกจ |
| รหัสกรณีทดสอบ | R3-01 |
| วิธีทดสอบ | ทดสอบสิทธิ์ดูรายละเอียดและเปรียบเทียบแพ็กเกจก่อนชำระ Sandbox |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC & Portal + Deputy PM (UX) + QA |
| หลักฐานที่ต้องใช้ | หลักฐานหน้าเปรียบเทียบแพ็กเกจ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A37:N37 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-038 — FR22

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A38:L38 |
| รหัสข้อกำหนด | FR22 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจช่องทางที่ใช้ได้และความเป็นเจ้าของธุรกรรม |
| รหัสกรณีทดสอบ | R3-02 |
| วิธีทดสอบ | ทดสอบขั้นตอนชำระเงินผ่าน Payment Gateway Sandbox เท่านั้น |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน Checkout Sandbox Test Mode (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A38:N38 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-039 — FR23

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A39:L39 |
| รหัสข้อกำหนด | FR23 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจ Gateway/Webhook และการควบคุมการเล่นซ้ำ |
| รหัสกรณีทดสอบ | R3-02 |
| วิธีทดสอบ | ทดสอบยืนยัน Webhook, HMAC Signature, Idempotency และเปิดสิทธิ์ครั้งเดียว |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน Idempotency Table และการตรวจลายเซ็น Webhook (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A39:N39 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-040 — FR24

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A40:L40 |
| รหัสข้อกำหนด | FR24 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจความสมบูรณ์ของเหตุการณ์เรียกเก็บเงิน |
| รหัสกรณีทดสอบ | R3-02 |
| วิธีทดสอบ | ทดสอบออกใบเสร็จจำลองติดป้าย Sandbox หลังยืนยันสถานะ |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐานใบเสร็จจำลองติดป้าย Sandbox (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A40:N40 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-041 — FR25

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A41:L41 |
| รหัสข้อกำหนด | FR25 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการออกใบเสร็จและการเชื่อมกับธุรกรรมที่ถูกต้อง |
| รหัสกรณีทดสอบ | R3-02 |
| วิธีทดสอบ | ทดสอบตรวจรับรองการปิดบัญชีและรูปแบบภาษีในโหมดทดสอบ |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐานเอกสารภาษีทดสอบใน Sandbox (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A41:N41 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-042 — FR26

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A42:L42 |
| รหัสข้อกำหนด | FR26 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการต่อแพ็กเกจและสถานะบัญชี |
| รหัสกรณีทดสอบ | R3-03 |
| วิธีทดสอบ | ทดสอบรอบต่ออายุอัตโนมัติใน Sandbox Mode |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐานรอบต่ออายุจำลอง (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A42:N42 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-043 — FR27

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A43:L43 |
| รหัสข้อกำหนด | FR27 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจคุณสมบัติและการอนุมัติคืนเงิน |
| รหัสกรณีทดสอบ | R3-03 |
| วิธีทดสอบ | ทดสอบยกเลิกและคืนเงิน Sandbox แยกผู้อนุมัติออกจากผู้ขอ |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐานปฏิเสธการอนุมัติคืนเงินตนเอง (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A43:N43 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-044 — FR28

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A44:L44 |
| รหัสข้อกำหนด | FR28 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจช่วงเวลาแจ้งเตือนและการเข้าถึง |
| รหัสกรณีทดสอบ | R3-03 |
| วิธีทดสอบ | ทดสอบแจ้งเตือนก่อนครบกำหนดต่ออายุใน Sandbox Mode |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐานแจ้งเตือนล่วงหน้าก่อนต่ออายุ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A44:N44 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-045 — FR29

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A45:L45 |
| รหัสข้อกำหนด | FR29 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการดูประวัติธุรกรรมตนเอง |
| รหัสกรณีทดสอบ | R3-03 |
| วิธีทดสอบ | ทดสอบดูประวัติธุรกรรม Sandbox ของตนเองและปฏิเสธข้ามบัญชี |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐานประวัติธุรกรรมจำลองและการกัน IDOR (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A45:N45 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-046 — FR30

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A46:L46 |
| รหัสข้อกำหนด | FR30 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการกำกับรุ่นและการคงสิทธิ์เดิม |
| รหัสกรณีทดสอบ | R3-01 |
| วิธีทดสอบ | ทดสอบจัดการรุ่นแพ็กเกจ Draft/Approve/Publish และคงสิทธิ์เดิม |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC & Portal + QA |
| หลักฐานที่ต้องใช้ | หลักฐานการกำกับรุ่นแพ็กเกจและสิทธิ์เก่า (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A46:N46 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-047 — FR31

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A47:L47 |
| รหัสข้อกำหนด | FR31 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจตัวชี้วัดธุรกิจที่อนุมัติ |
| รหัสกรณีทดสอบ | R3-03 |
| วิธีทดสอบ | ทดสอบคำนวณตัวชี้วัดธุรกิจบนข้อมูลจำลองกระทบยอดตรง Sandbox Ledger |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐานตัวชี้วัดกระทบยอดตรง Ledger จำลอง (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A47:N47 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-048 — FR32.1

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A48:L48 |
| รหัสข้อกำหนด | FR32.1 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระเบียนการเข้าถึงข้อมูลวิจัย |
| รหัสกรณีทดสอบ | R3-04 |
| วิธีทดสอบ | ทดสอบบันทึก Audit Log การเข้าถึง/ส่งออกวิจัยรวมกรณีถูกปฏิเสธ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC & Portal + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระเบียน FR32.1 ทั้งสำเร็จและถูกปฏิเสธ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A48:N48 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-049 — FR15-M

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A49:L49 |
| รหัสข้อกำหนด | FR15-M |
| ระยะส่งมอบ | ส่วนเสริม Stretch Bonus (OD-02 — นอกข้อผูกพันหลัก 1 ปี) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | การเปิดพัฒนา Native Mobile ภายหลังต้องผ่านเกณฑ์ส่วนเสริมตาม OD-02 |
| รหัสกรณีทดสอบ | กรณีอนาคตหรือส่วนเสริมยังรอกำหนด |
| วิธีทดสอบ | ตรวจการส่งมอบที่เลื่อนหรือเป็นส่วนเสริม |
| ผู้รับผิดชอบที่เสนอ | UX |
| หลักฐานที่ต้องใช้ | การทดสอบ Native E2E หากมีการเผยแพร่ |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A49:N49 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Future / Stretch Bonus (OD-02) |
| Execution Applicability (CR-001) | NOT ACTIVATED — STRETCH BONUS |
| CR Reference | — |

## RTM-050 — FR37

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A50:L50 |
| รหัสข้อกำหนด | FR37 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | บันทึกบริบทและประเภทที่เลือก และยืนยันว่าการให้บริการตรงกับตัวเลือก |
| รหัสกรณีทดสอบ | TC-005/TC-006 |
| วิธีทดสอบ | การแนะนำเริ่มใช้งานและ API เซสชัน |
| ผู้รับผิดชอบที่เสนอ | UX + Interview/Worker |
| หลักฐานที่ต้องใช้ | ผลสัญญาการแนะนำเริ่มใช้งานและเซสชัน |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A50:N50 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-051 — FR38

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A51:L51 |
| รหัสข้อกำหนด | FR38 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจบัญชีความพยายาม รุ่นราคา การใช้งานที่ทราบหรือไม่ทราบ การกันโควตาพร้อมกัน การลองใหม่ การตัดยอดที่ไม่ซ้ำ และสิทธิ์ผู้ดูแลที่แยกกัน |
| รหัสกรณีทดสอบ | TC-004/TC-014/TC-015/GOV-C01 |
| วิธีทดสอบ | ทดสอบบูรณาการบัญชีและโควตาและกระทบยอด |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker + AI |
| หลักฐานที่ต้องใช้ | ข้อมูลทดสอบกระทบยอดความพยายาม การแย่งโควตาพร้อมกัน การเข้าถึง และการตรวจสอบ |
| เซลล์อ้างอิงต้นทาง | REVISED_FR!A51:N51 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-052 — NFR01

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A52:L52 |
| รหัสข้อกำหนด | NFR01 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ทดสอบคุณลักษณะคุกกี้ Web การปฏิเสธ CSRF การยืนยันตัวตนและเพิกถอนเซสชันบนเบราว์เซอร์คอมพิวเตอร์และมือถือ |
| รหัสกรณีทดสอบ | TC-001/TC-002 |
| วิธีทดสอบ | การยืนยันตัวตนและความมั่นคงปลอดภัยเบราว์เซอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC |
| หลักฐานที่ต้องใช้ | ผลการทดสอบความมั่นคงปลอดภัย |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A9:N9 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-053 — NFR09

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A53:L53 |
| รหัสข้อกำหนด | NFR09 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการเก็บที่อนุมัติ การถอนสิทธิ์ การหมดอายุผู้ให้บริการ การลบของผู้ประมวลผล และข้อผูกพันหลังคืนข้อมูลสำรอง พร้อมควบคุมวัตถุประสงค์วิจัยแยก |
| รหัสกรณีทดสอบ | TC-020/PRIV-C01 |
| วิธีทดสอบ | ซ้อมการเก็บข้อมูลและการใช้สิทธิ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC |
| หลักฐานที่ต้องใช้ | รอการตรวจการเก็บรักษาและการคืนข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A10:N10 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-054 — NFR17

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A54:L54 |
| รหัสข้อกำหนด | NFR17 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจความเป็นส่วนตัวในการวิจัยและขอบเขตเผยแพร่ข้อมูลรวม |
| รหัสกรณีทดสอบ | R3-04 |
| วิธีทดสอบ | ทดสอบความเป็นส่วนตัว/Differential Privacy และป้องกัน PII รั่วในการส่งออกวิจัย |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC & Portal + BA/QA |
| หลักฐานที่ต้องใช้ | หลักฐานตรวจสแกน PII เป็น 0 ในแฟ้มส่งออก (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A11:N11 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-055 — NFR18

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A55:L55 |
| รหัสข้อกำหนด | NFR18 |
| ระยะส่งมอบ | R2 — Conditional Enhancement (Voice · CR-001) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการแยกเสียงและสิทธิ์เข้าถึง |
| รหัสกรณีทดสอบ | R2-01 |
| วิธีทดสอบ | ทดสอบแยกคลังเสียง Private Object Storage และกัน Researcher โหลดเสียงดิบ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + PM & Tech Lead (DevOps) + QA |
| หลักฐานที่ต้องใช้ | หลักฐานปฏิเสธ Public URL และปฏิเสธโหลดเสียงดิบ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A12:N12 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Conditional Enhancement (R2 Voice) |
| Execution Applicability (CR-001) | NOT ACTIVATED (Subject to Voice Readiness Gate VG-01..VG-08) |
| CR Reference | CR-001 |

## RTM-056 — NFR19

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A56:L56 |
| รหัสข้อกำหนด | NFR19 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการอนุญาตหรือปฏิเสธตามระยะ เจ้าของ และวันหมดอายุ รวมผลตนเองเทียบผู้อื่น การส่งออก การเข้าถึงวิจัย และสิทธิ์ผู้ดูแลที่แยกกัน |
| รหัสกรณีทดสอบ | TC-003/TC-004/GOV-C01/PRIV-C01 |
| วิธีทดสอบ | ตรวจเมทริกซ์บทบาทและความเป็นเจ้าของ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC |
| หลักฐานที่ต้องใช้ | เมทริกซ์อนุญาตหรือปฏิเสธ |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A13:N13 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-057 — NFR20

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A57:L57 |
| รหัสข้อกำหนด | NFR20 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจการจัดการข้อมูลเข้าและผลที่ไม่เชื่อถือและการส่งต่อเพื่อทบทวนหรือจัดการความล้มเหลว |
| รหัสกรณีทดสอบ | TC-016/TC-017/AI-C01 |
| วิธีทดสอบ | ทดสอบคำตอบที่ไม่เชื่อถือและการตรวจผล |
| ผู้รับผิดชอบที่เสนอ | AI |
| หลักฐานที่ต้องใช้ | กรณีทดสอบขอบเขตและผลตอบกลับไม่ถูกต้อง |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A14:N14 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-058 — NFR02

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A58:L58 |
| รหัสข้อกำหนด | NFR02 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | รายงานความครอบคลุมหลักฐานรายเกณฑ์ ความใช้ได้ของหลักฐานและข้อกล่าวอ้าง ความคลาดเคลื่อน ความสอดคล้อง และความล้มเหลวพร้อมตัวส่วน เกณฑ์เชิงประจักษ์ยังรออนุมัติ |
| รหัสกรณีทดสอบ | TC-013/TC-025/AI-C01/DATA-C01 |
| วิธีทดสอบ | วิเคราะห์ชุดประเมินที่แยกและกำกับหลักฐาน |
| ผู้รับผิดชอบที่เสนอ | AI + QA |
| หลักฐานที่ต้องใช้ | คะแนนแบบจับคู่และคำกำกับหลักฐาน |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A15:N15 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-059 — NFR21

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A59:L59 |
| รหัสข้อกำหนด | NFR21 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรึงข้อมูลเข้า โมเดล พรอมต์ และรูบริก บันทึกผลต่างแบบจับคู่และการสลับสถานะต่อจำนวนความพยายามซ้ำทั้งหมด จำนวนรอบและค่าคลาดเคลื่อนยังรออนุมัติ |
| รหัสกรณีทดสอบ | TC-011/TC-021/TC-025/AI-C01/DATA-C01 |
| วิธีทดสอบ | ที่มาของรุ่นและการประเมินซ้ำแบบควบคุม |
| ผู้รับผิดชอบที่เสนอ | AI |
| หลักฐานที่ต้องใช้ | บัญชีรายการรันที่ตรึง ผลต่างแบบจับคู่ และการสลับสถานะ |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A16:N16 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-060 — NFR04

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A60:L60 |
| รหัสข้อกำหนด | NFR04 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ระบุเครือข่าย นาฬิกาสอบถามสถานะ ช่วงหมดเวลา 2s/15s เป็นค่าเสนอ (เทียบผลจริง Colab+ngrok และ Cloud; 800ms/5s เป็นอ้างอิงย้อนหลัง) |
| รหัสกรณีทดสอบ | TC-023/PERF-C01 |
| วิธีทดสอบ | โหลดส่วนไม่ใช้ AI และการวัด Typhoon 2 (Colab GPU + ngrok) |
| ผู้รับผิดชอบที่เสนอ | Tech Lead + QA |
| หลักฐานที่ต้องใช้ | เวลาแบบจำลองและ Typhoon 2 จริงแยกกัน P95 สถานะสุดท้ายและสำเร็จ และความครอบคลุมกรณีหมดเวลา |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A17:N17 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-061 — NFR05

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A61:L61 |
| รหัสข้อกำหนด | NFR05 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | กำหนดช่วงสังเกต ข้อยกเว้น และหลักฐานความพร้อมสำหรับเป้าหมาย |
| รหัสกรณีทดสอบ | OPS-C01 |
| วิธีทดสอบ | ติดตามความพร้อมใช้งาน |
| ผู้รับผิดชอบที่เสนอ | Tech Lead |
| หลักฐานที่ต้องใช้ | รอตัวติดตามเวลาพร้อมใช้งานและวิธีคำนวณ |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A18:N18 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-062 — NFR13

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A62:L62 |
| รหัสข้อกำหนด | NFR13 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจความหน่วงประมวลผลการชำระเงิน |
| รหัสกรณีทดสอบ | R3-02 |
| วิธีทดสอบ | ทดสอบความหน่วงหน้า Checkout และ Webhook ในโหมดทดสอบ |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐานวัดเวลา Checkout/Webhook Sandbox (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A19:N19 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-063 — NFR14

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A63:L63 |
| รหัสข้อกำหนด | NFR14 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจความพร้อมใช้ระบบชำระเงิน |
| รหัสกรณีทดสอบ | R3-02 |
| วิธีทดสอบ | ทดสอบความพร้อมและจัดการเมื่อ Payment Gateway Sandbox ไม่ตอบสนอง |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐานจัดการ Timeout/Fallback ของ Gateway (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A20:N20 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-064 — NFR22

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A64:L64 |
| รหัสข้อกำหนด | NFR22 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | กำหนดเซสชันใช้งาน ช่วงเพิ่มและคงโหลด และแยกวัด Concurrency บน Colab GPU เดี่ยวจากโหลดแอปจำลอง 100 เซสชัน/<1% |
| รหัสกรณีทดสอบ | TC-023/PERF-C01 |
| วิธีทดสอบ | รูปแบบโหลด k6 และการวัด Typhoon 2 (Colab+ngrok) แยกต่างหาก |
| ผู้รับผิดชอบที่เสนอ | Tech Lead + QA |
| หลักฐานที่ต้องใช้ | ภาระงานคงที่ ตัวส่วนคำขอหรือข้อผิดพลาด และบันทึกความครอบคลุม |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A21:N21 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-065 — NFR23

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A65:L65 |
| รหัสข้อกำหนด | NFR23 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจ RPO ≤24 h และ RTO ≤8 h ด้วยการซ้อมคืนที่เป็นตัวแทนเมื่ออนุมัติ |
| รหัสกรณีทดสอบ | OPS-C01 |
| วิธีทดสอบ | ซ้อมกู้คืนจากภัยพิบัติพร้อมตราประทับเวลา |
| ผู้รับผิดชอบที่เสนอ | Tech Lead |
| หลักฐานที่ต้องใช้ | รอการซ้อมคืนข้อมูลพร้อมเวลาบันทึก |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A22:N22 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-066 — NFR24

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A66:L66 |
| รหัสข้อกำหนด | NFR24 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจ Correlation ID ผ่าน Web/Core/Worker/AI ตัดสินข้อกำหนด Collector และปกปิดข้อมูลคำขอ |
| รหัสกรณีทดสอบ | TC-024/OPS-C01/PRIV-C01 |
| วิธีทดสอบ | ทดสอบบูรณาการการเชื่อมโยงและปกปิดข้อมูล |
| ผู้รับผิดชอบที่เสนอ | Tech Lead |
| หลักฐานที่ต้องใช้ | ข้อมูลติดตามที่ปกปิดและรายงานการปกปิด |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A23:N23 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-067 — NFR03

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A67:L67 |
| รหัสข้อกำหนด | NFR03 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ระบุ SUS เป็นการวัดความสามารถในการใช้งาน ยืนยันเกณฑ์ ≥70 ระเบียบวิธีผู้เข้าร่วม และการแยกด้านการเข้าถึง |
| รหัสกรณีทดสอบ | UX-C01 |
| วิธีทดสอบ | ความสามารถในการใช้งานตามภารกิจและ SUS |
| ผู้รับผิดชอบที่เสนอ | UX + QA |
| หลักฐานที่ต้องใช้ | รอคะแนน SUS และผลความสำเร็จของภารกิจ |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A24:N24 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-068 — NFR07

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A68:L68 |
| รหัสข้อกำหนด | NFR07 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตกลงภาษา UI พรอมต์ แหล่งอ้างอิง และข้อมูลป้อนกลับ รวมกติกาภาษาผสม |
| รหัสกรณีทดสอบ | LANG-C01 |
| วิธีทดสอบ | ข้อมูลทดสอบภาษาและการทบทวนผล |
| ผู้รับผิดชอบที่เสนอ | UX + AI |
| หลักฐานที่ต้องใช้ | รอกรณีการตั้งค่าภาษาและคำตอบภาษาผสม |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A25:N25 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-069 — NFR08

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A69:L69 |
| รหัสข้อกำหนด | NFR08 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ทดสอบการจัดวางเดสก์ท็อป แท็บเล็ต และเบราว์เซอร์มือถือ แป้นพิมพ์ และเทคโนโลยีสิ่งอำนวยความสะดวกตามเกณฑ์ Web ที่อนุมัติ |
| รหัสกรณีทดสอบ | TC-022/UX-C01 |
| วิธีทดสอบ | เบราว์เซอร์ Axe แป้นพิมพ์ และโปรแกรมอ่านหน้าจอ |
| ผู้รับผิดชอบที่เสนอ | UX + QA |
| หลักฐานที่ต้องใช้ | หลักฐานอัตโนมัติ แป้นพิมพ์ และโปรแกรมอ่านหน้าจอ |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A26:N26 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-070 — NFR06

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A70:L70 |
| รหัสข้อกำหนด | NFR06 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | กระทบยอดที่ทราบ คงหรือส่งต่อยอดไม่ทราบ ทดสอบการบังคับโควตาและสิทธิ์ และหลักฐานการเปลี่ยนโควตาแบบเพิ่มอย่างเดียว เพดานและราคายังรออนุมัติ |
| รหัสกรณีทดสอบ | TC-014/TC-015/TC-021/GOV-C01 |
| วิธีทดสอบ | การกระทบยอดบัญชีต้นทุนและตรวจหลักฐาน |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker + QA |
| หลักฐานที่ต้องใช้ | หลักฐานกระทบยอดต้นทุนและหลักฐานตรวจสอบ |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A27:N27 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-071 — NFR10

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A71:L71 |
| รหัสข้อกำหนด | NFR10 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | เทียบความมั่นคงปลอดภัยการชำระเงินใน WB กับการเก็บระเบียนธุรกรรมใน B หัวข้อ 7.2 บรรทัด 2564 และระยะเก็บใน SEC หัวข้อ 3 |
| รหัสกรณีทดสอบ | R3-02 |
| วิธีทดสอบ | ทดสอบความมั่นคงปลอดภัยการชำระเงินใน Payment Sandbox Mode |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน Sandbox Security Check (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A28:N28 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-072 — NFR11

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A72:L72 |
| รหัสข้อกำหนด | NFR11 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | เทียบความสมบูรณ์ธุรกรรมกับข้อความการคืนเงินใน B หัวข้อ 7.2 |
| รหัสกรณีทดสอบ | R3-02 |
| วิธีทดสอบ | ทดสอบ HMAC Webhook และการป้องกัน Replay Attack ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐานปฏิเสธ HMAC ปลอมและ Replay (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A29:N29 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-073 — NFR12

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A73:L73 |
| รหัสข้อกำหนด | NFR12 |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | แยกการป้องกันผลจากการส่งคำตอบซ้ำ R1 และข้อพึ่งพาการเรียกเก็บภายหลัง B หัวข้อ 7.2 ใช้ NFR12 สำหรับการส่งใบเสร็จ |
| รหัสกรณีทดสอบ | TC-008/TC-009 |
| วิธีทดสอบ | การทดสอบบูรณาการการป้องกันผลจากการทำซ้ำ |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker |
| หลักฐานที่ต้องใช้ | ผลการเล่นซ้ำและข้อมูลคำขอที่ไม่เข้ากัน |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A30:N30 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-074 — NFR15

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A74:L74 |
| รหัสข้อกำหนด | NFR15 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจสอบย้อนหลังการดำเนินการที่เลื่อนออกไป B หัวข้อ 7.2 ใช้ NFR15 สำหรับการคงราคาเดิม |
| รหัสกรณีทดสอบ | R3-03 |
| วิธีทดสอบ | ทดสอบ Audit Trail Viewer ของธุรกรรมจำลองใน R3 |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐานตรวจย้อนหลังธุรกรรม Sandbox (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A31:N31 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-075 — NFR16

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A75:L75 |
| รหัสข้อกำหนด | NFR16 |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจนโยบายภาษีและแพลตฟอร์มที่เกี่ยวข้อง |
| รหัสกรณีทดสอบ | R3-02 |
| วิธีทดสอบ | ทดสอบกฎรูปแบบภาษีจำลองในเอกสารใบเสร็จ Sandbox |
| ผู้รับผิดชอบที่เสนอ | Interview/Worker & Billing Sandbox + QA |
| หลักฐานที่ต้องใช้ | หลักฐานตรวจสอบฟิลด์ภาษีในใบเสร็จทดสอบ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_NFR!A32:N32 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-076 — FR01 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A76:L76 |
| รหัสข้อกำหนด | FR01 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| รหัสกรณีทดสอบ | TC-001/TC-002/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A9:S9 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-077 — FR02 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A77:L77 |
| รหัสข้อกำหนด | FR02 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| รหัสกรณีทดสอบ | TC-003/TC-005/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A10:S10 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-078 — FR03 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A78:L78 |
| รหัสข้อกำหนด | FR03 (RBAC) |
| ระยะส่งมอบ | R2 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R2-02 |
| วิธีทดสอบ | ตรวจปฏิเสธใน R1 และบังคับสิทธิ์ตามระดับใน R2 |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC allow/deny ระยะ R1 & R2 (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A11:S11 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Execution Applicability (CR-001) | APPLICABLE IN R2 (Post Gate R1) |
| CR Reference | — |

## RTM-079 — FR04 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A79:L79 |
| รหัสข้อกำหนด | FR04 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| รหัสกรณีทดสอบ | TC-006/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A12:S12 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-080 — FR05 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A80:L80 |
| รหัสข้อกำหนด | FR05 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| รหัสกรณีทดสอบ | TC-007/TC-008/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A13:S13 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-081 — FR05-V (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A81:L81 |
| รหัสข้อกำหนด | FR05-V (RBAC) |
| ระยะส่งมอบ | R2 — Conditional Enhancement (Voice · CR-001) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R2-01 |
| วิธีทดสอบ | ตรวจปฏิเสธใน R1 และตรวจสิทธิ์เสียง/STT ใน R2 |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC เสียงและปฏิเสธข้ามบทบาท (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A14:S14 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Conditional Enhancement (R2 Voice) |
| Execution Applicability (CR-001) | TC-004 Deny Check: ACTIVE / R2-01 Positive: NOT ACTIVATED |
| CR Reference | CR-001 |

## RTM-082 — FR05.1 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A82:L82 |
| รหัสข้อกำหนด | FR05.1 (RBAC) |
| ระยะส่งมอบ | R2 — Conditional Enhancement (Voice · CR-001) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R2-01 |
| วิธีทดสอบ | ตรวจปฏิเสธใน R1 และสิทธิ์ยืนยัน/ลบไฟล์เสียงของเจ้าของใน R2 |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC การลบเสียงของเจ้าของ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A15:S15 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Conditional Enhancement (R2 Voice) |
| Execution Applicability (CR-001) | TC-004 Deny Check: ACTIVE / R2-01 Positive: NOT ACTIVATED |
| CR Reference | CR-001 |

## RTM-083 — FR06 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A83:L83 |
| รหัสข้อกำหนด | FR06 (RBAC) |
| ระยะส่งมอบ | R2 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R2-02 |
| วิธีทดสอบ | ตรวจปฏิเสธใน R1 และสิทธิ์เซสชันจับเวลาของเจ้าของใน R2 |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC เซสชันจับเวลา (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A16:S16 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Execution Applicability (CR-001) | APPLICABLE IN R2 (Post Gate R1) |
| CR Reference | — |

## RTM-084 — FR07 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A84:L84 |
| รหัสข้อกำหนด | FR07 (RBAC) |
| ระยะส่งมอบ | R1 (พื้นฐาน) / R2 (ขั้นสูง) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของสำหรับเส้นทางคัดเลือกคำถามไม่ซ้ำใน R1 |
| รหัสกรณีทดสอบ | TC-006/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + Interview/Worker + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A17:S17 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Execution Applicability (CR-001) | APPLICABLE IN R2 (Post Gate R1) |
| CR Reference | — |

## RTM-085 — FR08 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A85:L85 |
| รหัสข้อกำหนด | FR08 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | อนุญาตเจ้าของอ่านผล ปฏิเสธรหัสผู้อื่น Guest, Finance, Researcher และ Admin ที่ไม่ได้รับมอบหมายหรือหมดสิทธิ์ |
| รหัสกรณีทดสอบ | TC-003/TC-004/TC-011/TC-012/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A18:S18 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-086 — FR09 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A86:L86 |
| รหัสข้อกำหนด | FR09 (RBAC) |
| ระยะส่งมอบ | R2 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R2-03 |
| วิธีทดสอบ | ตรวจปฏิเสธใน R1 และสิทธิ์ผลไวยากรณ์อังกฤษใน R2 |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC ผลไวยากรณ์ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A19:S19 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Execution Applicability (CR-001) | APPLICABLE IN R2 (Post Gate R1) |
| CR Reference | — |

## RTM-087 — FR10 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A87:L87 |
| รหัสข้อกำหนด | FR10 (RBAC) |
| ระยะส่งมอบ | R2 — Conditional Enhancement (Voice · CR-001) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R2-01 |
| วิธีทดสอบ | ตรวจปฏิเสธใน R1 และสิทธิ์ตัวชี้วัดการพูดของเจ้าของใน R2 |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC ตัวชี้วัดการพูด (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A20:S20 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Conditional Enhancement (R2 Voice) |
| Execution Applicability (CR-001) | TC-004 Deny Check: ACTIVE / R2-01 Positive: NOT ACTIVATED |
| CR Reference | CR-001 |

## RTM-088 — FR11 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A88:L88 |
| รหัสข้อกำหนด | FR11 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| รหัสกรณีทดสอบ | TC-013/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A21:S21 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-089 — FR12 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A89:L89 |
| รหัสข้อกำหนด | FR12 (RBAC) |
| ระยะส่งมอบ | R2 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R2-02 |
| วิธีทดสอบ | ตรวจปฏิเสธใน R1 และห้ามดูตัวอย่างคำตอบก่อนส่งใน R2 |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC ตัวอย่างคำตอบ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A22:S22 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Execution Applicability (CR-001) | APPLICABLE IN R2 (Post Gate R1) |
| CR Reference | — |

## RTM-090 — FR13 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A90:L90 |
| รหัสข้อกำหนด | FR13 (RBAC) |
| ระยะส่งมอบ | R2 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R2-03 |
| วิธีทดสอบ | ตรวจปฏิเสธใน R1 และสิทธิ์ดูวิเคราะห์ผลของตนเองใน R2 |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC วิเคราะห์ผลตนเอง (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A23:S23 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Execution Applicability (CR-001) | APPLICABLE IN R2 (Post Gate R1) |
| CR Reference | — |

## RTM-091 — FR14 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A91:L91 |
| รหัสข้อกำหนด | FR14 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจความเป็นเจ้าของและการส่งออกประวัติผ่าน TC-020 โดยแยกการนำออกจากมุมมองกับการลบข้อมูล |
| รหัสกรณีทดสอบ | TC-003/TC-018/TC-020/GOV-C01/PRIV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A24:S24 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-092 — FR15 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A92:L92 |
| รหัสข้อกำหนด | FR15 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์เซิร์ฟเวอร์ และความเป็นเจ้าของ R1 ใช้เฉพาะ Responsive Web ส่วน Native Mobile R2 ตาม D-M01 ไม่ได้รับผล |
| รหัสกรณีทดสอบ | TC-022/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A25:S25 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-093 — FR16 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A93:L93 |
| รหัสข้อกำหนด | FR16 (RBAC) |
| ระยะส่งมอบ | R2 — Conditional Enhancement (Voice · CR-001) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R2-01 |
| วิธีทดสอบ | ตรวจปฏิเสธใน R1 และสิทธิ์เลือกโหมด Text/Voice/Mixed ใน R2 |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC โหมดการตอบ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A26:S26 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Conditional Enhancement (R2 Voice) |
| Execution Applicability (CR-001) | TC-004 Deny Check: ACTIVE / R2-01 Positive: NOT ACTIVATED |
| CR Reference | CR-001 |

## RTM-094 — FR17 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A94:L94 |
| รหัสข้อกำหนด | FR17 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| รหัสกรณีทดสอบ | TC-019/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A27:S27 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-095 — FR18 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A95:L95 |
| รหัสข้อกำหนด | FR18 (RBAC) |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R3-04 |
| วิธีทดสอบ | ตรวจปฏิเสธใน R1–R2 และสิทธิ์จัดการความยินยอมติดต่อใน R3 |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC ความยินยอมติดต่อ FR18 (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A28:S28 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-096 — FR18.1 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A96:L96 |
| รหัสข้อกำหนด | FR18.1 (RBAC) |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R3-04 |
| วิธีทดสอบ | ตรวจปฏิเสธข้ามบทบาทและจำกัด Researcher เฉพาะโครงการที่อนุมัติ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC พอร์ทัล Researcher (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A29:S29 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-097 — FR19–FR21 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A97:L97 |
| รหัสข้อกำหนด | FR19–FR21 (RBAC) |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R3-01 |
| วิธีทดสอบ | ตรวจสิทธิ์จัดการ/ดูแพ็กเกจ (Finance Admin vs Registered User vs Guest) |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC แพ็กเกจ R3 (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A30:S30 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-098 — FR22–FR29 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A98:L98 |
| รหัสข้อกำหนด | FR22–FR29 (RBAC) |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R3-02/R3-03 |
| วิธีทดสอบ | ตรวจสิทธิ์ธุรกรรม Sandbox ของเจ้าของ และแยกผู้ขอ/ผู้อนุมัติคืนเงิน |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC ธุรกรรม Sandbox (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A31:S31 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-099 — FR30 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A99:L99 |
| รหัสข้อกำหนด | FR30 (RBAC) |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R3-01 |
| วิธีทดสอบ | ตรวจจำกัดสิทธิ์เผยแพร่รุ่นแพ็กเกจเฉพาะผู้มีอำนาจ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC รุ่นแพ็กเกจ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A32:S32 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-100 — FR31 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A100:L100 |
| รหัสข้อกำหนด | FR31 (RBAC) |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี (Sandbox) |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R3-03 |
| วิธีทดสอบ | ตรวจจำกัดสิทธิ์ดูตัวชี้วัดธุรกิจเฉพาะ Finance/System Admin |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC ตัวชี้วัดธุรกิจ (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A33:S33 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-101 — FR32 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A101:L101 |
| รหัสข้อกำหนด | FR32 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| รหัสกรณีทดสอบ | TC-021/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A34:S34 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-102 — FR32.1 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A102:L102 |
| รหัสข้อกำหนด | FR32.1 (RBAC) |
| ระยะส่งมอบ | R3 — แผนส่งมอบ 1 ปี |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| รหัสกรณีทดสอบ | TC-004 (R1 Deny) + R3-04 |
| วิธีทดสอบ | ตรวจบันทึกกิจกรรม Researcher และการตรวจสอบโดย System Admin |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + QA |
| หลักฐานที่ต้องใช้ | หลักฐาน RBAC Research Audit (PLANNED) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A35:S35 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Execution Applicability (CR-001) | APPLICABLE IN R3 (Post Gate R2) |
| CR Reference | — |

## RTM-103 — FR33 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A103:L103 |
| รหัสข้อกำหนด | FR33 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| รหัสกรณีทดสอบ | TC-010/TC-017/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A36:S36 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-104 — FR34 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A104:L104 |
| รหัสข้อกำหนด | FR34 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์เซิร์ฟเวอร์ และความเป็นเจ้าของ จำกัดเผยแพร่และย้อนรุ่นแก่ผู้ดูแลที่ได้รับสิทธิ์ ไม่ให้ Researcher เข้าถึง |
| รหัสกรณีทดสอบ | TC-004/TC-006/TC-021/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A37:S37 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-105 — FR35 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A105:L105 |
| รหัสข้อกำหนด | FR35 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ปฏิเสธคำขอของผู้อื่น หรือเมื่อไม่มีสิทธิ์หรือหมดอายุ ตรวจการปิดงาน การลดข้อมูล และแหล่งจัดเก็บที่ได้รับผล |
| รหัสกรณีทดสอบ | TC-003/TC-004/TC-020/GOV-C01/PRIV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A38:S38 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-106 — FR36 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A106:L106 |
| รหัสข้อกำหนด | FR36 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| รหัสกรณีทดสอบ | TC-016/TC-017/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A39:S39 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-107 — FR37 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A107:L107 |
| รหัสข้อกำหนด | FR37 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| รหัสกรณีทดสอบ | TC-005/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A40:S40 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |

## RTM-108 — FR38 (RBAC)

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RTM_V1_4!A108:L108 |
| รหัสข้อกำหนด | FR38 (RBAC) |
| ระยะส่งมอบ | R1 — ขอบเขตหลักที่เสนอ |
| เกณฑ์ยอมรับหรือผลที่คาดหวัง | ปฏิเสธ Finance/Researcher ใน R1 และปฏิเสธการเปลี่ยนโควตาเมื่อมีสิทธิ์อ่านต้นทุนอย่างเดียว ตรวจผู้ได้รับมอบหมายและยืนยันว่าห้ามแก้หลักฐาน |
| รหัสกรณีทดสอบ | TC-004/TC-014/TC-015/GOV-C01 |
| วิธีทดสอบ | เมทริกซ์อนุญาตหรือปฏิเสธ API ฝั่งเซิร์ฟเวอร์ |
| ผู้รับผิดชอบที่เสนอ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA |
| หลักฐานที่ต้องใช้ | หลักฐานระยะ การกระทำ และความเป็นเจ้าของที่ปกปิดข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A41:S41 |
| สถานะการดำเนินการ | PLANNED |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Execution Applicability (CR-001) | APPLICABLE IN R1 (Core Committed) |
| CR Reference | — |
