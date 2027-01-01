# RBAC Baseline Register — v1.4 CR-001 Candidate

Source S09: [InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx](https://github.com/Phoomss/interviewx-datahub/blob/docs/v1.4-proposal-readiness/docs/04_Proposal_Readiness_v1.4/09_TEAM_WORKING_SET_v1.4_CR001_FOR_FINAL/01_UPDATED_USE_THIS_VERSION/InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx); sheet `REVISED_RBAC_V1_4`; Git blob `2a9f2e14792b742cdac12d7a180d1bec843dcd8f`. Exact source values with separate row locator; no approval/execution edits. 33 records. For RTM use sheet row/key, not ID alone because FR and RBAC IDs may repeat.

## RBAC-009 — FR01

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A9:N9 |
| รหัส | FR01 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | UNCHANGED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | สมัครหรือเข้าสู่ระบบจากหน้าสาธารณะ |
| Registered User | สมัคร เข้าสู่ระบบ และเพิกถอนเซสชันตนเองที่ยืนยันตัวตนแล้ว |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | ผู้ดูแลที่ได้รับอนุญาตเข้าสู่ระบบและจัดการเซสชันของตนเอง |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A9:S9 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-010 — FR02

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A10:N10 |
| รหัส | FR02 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | อ่านหรือแก้โพรไฟล์และบริบทฝึกงานของตน |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | ไม่มีสิทธิ์อ่านโพรไฟล์เป็นกิจวัตร การส่งต่อรายกรณีต้องมีสิทธิ์เฉพาะขอบเขต |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A10:S10 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-011 — FR03

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A11:N11 |
| รหัส | FR03 |
| ระยะที่เสนอ | R2 — อยู่ในแผนส่งมอบ 1 ปี |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Registered User | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Researcher | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Finance Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| System Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A11:S11 |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Activation Condition (CR-001) | Gate R1 Passed (Deny in R1) |
| CR Reference | — |

## RBAC-012 — FR04

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A12:N12 |
| รหัส | FR04 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | อ่านคำถามที่ทบทวนและเผยแพร่แล้วในการฝึกของตน |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | ไม่มีสิทธิ์โดยปริยาย ต้องมีการอนุญาตปฏิบัติการแยกหากจำเป็น |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A12:S12 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-013 — FR05

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A13:N13 |
| รหัส | FR05 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | ส่งหรือกู้คืนข้อความและฝึกต่อในเซสชันของตนเอง |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | ปฏิเสธใน R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A13:S13 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-014 — FR05-V

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A14:N14 |
| รหัส | FR05-V |
| ระยะที่เสนอ | R2 — Conditional Enhancement (Voice · CR-001) |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| Registered User | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| Researcher | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| Finance Admin | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| System Admin | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A14:S14 |
| Delivery Classification (CR-001) | Conditional Enhancement (R2 Voice) |
| Activation Condition (CR-001) | Voice Readiness Gate (VG-01..VG-08) & Approval (Deny-by-Default when Inactive) |
| CR Reference | CR-001 |

## RBAC-015 — FR05.1

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A15:N15 |
| รหัส | FR05.1 |
| ระยะที่เสนอ | R2 — Conditional Enhancement (Voice · CR-001) |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| Registered User | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| Researcher | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| Finance Admin | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| System Admin | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A15:S15 |
| Delivery Classification (CR-001) | Conditional Enhancement (R2 Voice) |
| Activation Condition (CR-001) | Voice Readiness Gate (VG-01..VG-08) & Approval (Deny-by-Default when Inactive) |
| CR Reference | CR-001 |

## RBAC-016 — FR06

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A16:N16 |
| รหัส | FR06 |
| ระยะที่เสนอ | R2 — อยู่ในแผนส่งมอบ 1 ปี |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | รออนุมัติในระยะอนาคต R2 ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Registered User | รออนุมัติในระยะอนาคต R2 ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Researcher | รออนุมัติในระยะอนาคต R2 ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Finance Admin | รออนุมัติในระยะอนาคต R2 ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| System Admin | รออนุมัติในระยะอนาคต R2 ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A16:S16 |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Activation Condition (CR-001) | Gate R1 Passed (Deny in R1) |
| CR Reference | — |

## RBAC-017 — FR07

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A17:N17 |
| รหัส | FR07 |
| ระยะที่เสนอ | R1 (พื้นฐาน) / R2 (ขั้นสูง) — อยู่ในแผนส่งมอบ 1 ปี |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | รับคำถามแบบไม่ซ้ำภายในเซสชันเดียวกันและเซสชันล่าสุดใน R1 |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | ไม่มีสิทธิ์โดยปริยาย ต้องมีการอนุญาตปฏิบัติการแยกหากจำเป็น |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และตรวจการไม่สุ่มคำถามซ้ำใน R1 (TC-006/GOV-C01) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A17:S17 |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Activation Condition (CR-001) | Gate R1 Passed (Deny in R1) |
| CR Reference | — |

## RBAC-018 — FR08

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A18:N18 |
| รหัส | FR08 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | เรียกเฉพาะสถานะงานตนเอง คะแนนที่เสร็จ และหลักฐานที่ได้รับอนุญาต |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | เข้าถึงผลหรือคำตอบรายกรณีเฉพาะการส่งต่อที่ยังมีผล จำกัดขอบเขต และตรวจสอบได้ |
| การตรวจสอบ | อนุญาตเจ้าของอ่านผล ปฏิเสธรหัสผู้อื่น Guest, Finance, Researcher และ Admin ที่ไม่ได้รับมอบหมายหรือหมดสิทธิ์ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A18:S18 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-019 — FR09

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A19:N19 |
| รหัส | FR09 |
| ระยะที่เสนอ | R2 — อยู่ในแผนส่งมอบ 1 ปี |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Registered User | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Researcher | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Finance Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| System Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A19:S19 |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Activation Condition (CR-001) | Gate R1 Passed (Deny in R1) |
| CR Reference | — |

## RBAC-020 — FR10

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A20:N20 |
| รหัส | FR10 |
| ระยะที่เสนอ | R2 — Conditional Enhancement (Voice · CR-001) |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| Registered User | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| Researcher | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| Finance Admin | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| System Admin | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A20:S20 |
| Delivery Classification (CR-001) | Conditional Enhancement (R2 Voice) |
| Activation Condition (CR-001) | Voice Readiness Gate (VG-01..VG-08) & Approval (Deny-by-Default when Inactive) |
| CR Reference | CR-001 |

## RBAC-021 — FR11

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A21:N21 |
| รหัส | FR11 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | อ่านเฉพาะหลักฐานและข้อมูลป้อนกลับที่ได้รับอนุญาตสำหรับเซสชันของตน |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | ปฏิเสธใน R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A21:S21 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-022 — FR12

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A22:N22 |
| รหัส | FR12 |
| ระยะที่เสนอ | R2 — อยู่ในแผนส่งมอบ 1 ปี |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | รออนุมัติในระยะอนาคต R2 ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Registered User | รออนุมัติในระยะอนาคต R2 ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Researcher | รออนุมัติในระยะอนาคต R2 ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Finance Admin | รออนุมัติในระยะอนาคต R2 ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| System Admin | รออนุมัติในระยะอนาคต R2 ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A22:S22 |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Activation Condition (CR-001) | Gate R1 Passed (Deny in R1) |
| CR Reference | — |

## RBAC-023 — FR13

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A23:N23 |
| รหัส | FR13 |
| ระยะที่เสนอ | R2 — อยู่ในแผนส่งมอบ 1 ปี |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | รออนุมัติส่วนเสริมและมติ Go/No-Go ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Registered User | R1 ให้เข้าถึงเฉพาะประวัติของตนตาม FR14 แยกสรุปส่วนเสริมจากการวิเคราะห์ขั้นสูงในอนาคต |
| Researcher | รออนุมัติส่วนเสริมและมติ Go/No-Go ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Finance Admin | รออนุมัติส่วนเสริมและมติ Go/No-Go ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| System Admin | รออนุมัติส่วนเสริมและมติ Go/No-Go ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A23:S23 |
| Delivery Classification (CR-001) | Planned Enhancement (R2) |
| Activation Condition (CR-001) | Gate R1 Passed (Deny in R1) |
| CR Reference | — |

## RBAC-024 — FR14

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A24:N24 |
| รหัส | FR14 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | UNCHANGED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | ดู กรอง และนำประวัติตนออก เสนอส่งออกผ่านคำขอ FR35 ที่ยืนยันแล้ว |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | ไม่มีสิทธิ์อ่านประวัติเป็นกิจวัตร ต้องได้รับอนุญาตรายกรณี |
| การตรวจสอบ | ตรวจความเป็นเจ้าของและการส่งออกประวัติผ่าน TC-020 โดยแยกการนำออกจากมุมมองกับการลบข้อมูล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A24:S24 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-025 — FR15

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A25:N25 |
| รหัส | FR15 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | หน้าสาธารณะผ่าน Responsive Web |
| Registered User | ใช้ Responsive Web ฝึกตามสิทธิ์ของตน |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | เข้าถึง Web สำหรับผู้ดูแลที่ได้รับสิทธิ์ |
| การตรวจสอบ | ตรวจระยะ สิทธิ์เซิร์ฟเวอร์ และความเป็นเจ้าของ R1 ใช้เฉพาะ Responsive Web Only (Native Mobile FR15-M เลื่อนตาม OD-02 แทนที่ D-M01) |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A25:S25 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-026 — FR16

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A26:N26 |
| รหัส | FR16 |
| ระยะที่เสนอ | R2 — Conditional Enhancement (Voice · CR-001) |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| Registered User | Text: ใช้งานได้ตาม Core Committed (FR05); Voice/Mixed: R2 Conditional (CR-001) — ปฏิเสธจนกว่าจะผ่าน Voice Readiness Gate |
| Researcher | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| Finance Admin | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| System Admin | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A26:S26 |
| Delivery Classification (CR-001) | Conditional Enhancement (R2 Voice) |
| Activation Condition (CR-001) | Voice Readiness Gate (VG-01..VG-08) & Approval (Deny-by-Default when Inactive) |
| CR Reference | CR-001 |

## RBAC-027 — FR17

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A27:N27 |
| รหัส | FR17 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | MODIFIED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | อ่านประกาศ |
| Registered User | อ่านประกาศและจัดการความยินยอมหรือถอนของตน |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | เฉพาะงานความเป็นส่วนตัวที่ได้รับมอบหมาย |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A27:S27 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-028 — FR18

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A28:N28 |
| รหัส | FR18 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Registered User | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Researcher | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Finance Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| System Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A28:S28 |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed (Deny in R1–R2) |
| CR Reference | — |

## RBAC-029 — FR18.1

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A29:N29 |
| รหัส | FR18.1 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Registered User | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Researcher | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Finance Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| System Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A29:S29 |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed (Deny in R1–R2) |
| CR Reference | — |

## RBAC-030 — FR19–FR21

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A30:N30 |
| รหัส | FR19–FR21 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี (Payment Sandbox Mode) |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Registered User | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Researcher | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Finance Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| System Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A30:S30 |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed (Deny in R1–R2) |
| CR Reference | — |

## RBAC-031 — FR22–FR29

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A31:N31 |
| รหัส | FR22–FR29 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี (Payment Sandbox Mode) |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Registered User | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Researcher | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Finance Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| System Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A31:S31 |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed (Deny in R1–R2) |
| CR Reference | — |

## RBAC-032 — FR30

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A32:N32 |
| รหัส | FR30 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี (Payment Sandbox Mode) |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Registered User | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Researcher | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Finance Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| System Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A32:S32 |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed (Deny in R1–R2) |
| CR Reference | — |

## RBAC-033 — FR31

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A33:N33 |
| รหัส | FR31 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี (Payment Sandbox Mode) |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Registered User | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Researcher | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Finance Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| System Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A33:S33 |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed (Deny in R1–R2) |
| CR Reference | — |

## RBAC-034 — FR32

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A34:N34 |
| รหัส | FR32 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | ปฏิเสธใน R1 |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | อ่านหลักฐานตามขอบเขต ปฏิเสธการแก้ไข |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A34:S34 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-035 — FR32.1

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A35:N35 |
| รหัส | FR32.1 |
| ระยะที่เสนอ | R3 — อยู่ในแผนส่งมอบ 1 ปี |
| สถานะการเปลี่ยนแปลง | DEFERRED |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Registered User | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Researcher | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| Finance Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| System Admin | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ ปฏิเสธเส้นทาง R1 ในระบบจริง หากเปิดให้ตรวจนโยบายเฉพาะระยะ |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A35:S35 |
| Delivery Classification (CR-001) | Planned Enhancement (R3) |
| Activation Condition (CR-001) | Gate R2 Passed (Deny in R1–R2) |
| CR Reference | — |

## RBAC-036 — FR33

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A36:N36 |
| รหัส | FR33 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | กู้หรือยกเลิกเซสชันตนที่เข้าเงื่อนไข |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | กู้คืนงานที่ได้รับมอบหมาย ไม่มีสิทธิ์อ่านคำตอบดิบโดยปริยาย |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A36:S36 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-037 — FR34

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A37:N37 |
| รหัส | FR34 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | ปฏิเสธใน R1 |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | ต้องมีสิทธิ์ทบทวน เผยแพร่ หรือย้อนรุ่นชัดแจ้ง |
| การตรวจสอบ | ตรวจระยะ สิทธิ์เซิร์ฟเวอร์ และความเป็นเจ้าของ จำกัดเผยแพร่และย้อนรุ่นแก่ผู้ดูแลที่ได้รับสิทธิ์ ไม่ให้ Researcher เข้าถึง |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A37:S37 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-038 — FR35

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A38:N38 |
| รหัส | FR35 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | ยื่นและติดตามคำขอเข้าถึง ส่งออก หรือลบข้อมูลตน |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | ดำเนิน DSR เฉพาะที่ได้รับมอบหมายสำหรับกรณีที่ยืนยันและช่วงสิทธิ์ที่ยังมีผล |
| การตรวจสอบ | ปฏิเสธคำขอของผู้อื่น หรือเมื่อไม่มีสิทธิ์หรือหมดอายุ ตรวจการปิดงาน การลดข้อมูล และแหล่งจัดเก็บที่ได้รับผล |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A38:S38 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-039 — FR36

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A39:N39 |
| รหัส | FR36 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | เปิดและติดตามเรื่องหรืออุทธรณ์ของตน |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | ดำเนินเฉพาะอุทธรณ์ที่ได้รับมอบหมาย การอ่านคำตอบดิบต้องมีสิทธิ์เฉพาะกรณีที่ตรวจสอบได้ |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A39:S39 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-040 — FR37

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A40:N40 |
| รหัส | FR37 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | CLARIFICATION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | เลือกประเภทที่อนุมัติและเริ่มเซสชันฝึกงานของตน |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | ไม่มีสิทธิ์โดยปริยาย ต้องมีการอนุญาตปฏิบัติการแยกหากจำเป็น |
| การตรวจสอบ | ตรวจระยะ สิทธิ์ฝั่งเซิร์ฟเวอร์ และความเป็นเจ้าของ Guest เข้าเส้นทางฝึกไม่ได้ และไม่มีสิทธิ์วิจัยโดยปริยายในระบบจริง |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A40:S40 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |

## RBAC-041 — FR38

| Field | Source value |
| --- | --- |
| Source locator | REVISED_RBAC_V1_4!A41:N41 |
| รหัส | FR38 |
| ระยะที่เสนอ | R1 — ขอบเขตหลักที่เสนอ |
| สถานะการเปลี่ยนแปลง | PENDING DECISION |
| สถานะการอนุมัติ | TEAM SIGNED OFF (2026-12-27) — READY FOR ADVISOR SIGN-OFF |
| Guest | ปฏิเสธใน R1 |
| Registered User | ปฏิเสธใน R1 |
| Researcher | ปฏิเสธใน R1 |
| Finance Admin | ปฏิเสธใน R1 |
| System Admin | แยกสิทธิ์อ่านต้นทุนกับจัดการโควตา ตรวจสอบตามขอบเขต |
| การตรวจสอบ | ปฏิเสธ Finance/Researcher ใน R1 และปฏิเสธการเปลี่ยนโควตาเมื่อมีสิทธิ์อ่านต้นทุนอย่างเดียว ตรวจผู้ได้รับมอบหมายและยืนยันว่าห้ามแก้หลักฐาน |
| เซลล์อ้างอิงต้นทาง | REVISED_RBAC!A41:S41 |
| Delivery Classification (CR-001) | Core Committed (R1) |
| Activation Condition (CR-001) | Always Active in R1 |
| CR Reference | — |
