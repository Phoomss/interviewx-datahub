# บันทึกการเปลี่ยนแปลงและ Before/After Diff ฉบับละเอียด (`CR-001 CANDIDATE` — Stage 8)

| รายการกำกับเอกสาร | รายละเอียด |
|---|---|
| **รหัสเอกสาร** | `IX-v1.4-CR001-CHANGELOG` (Expanded Audit Edition) |
| **สถานะเอกสาร** | `TEAM APPROVED (2026-12-30) — PENDING ADVISOR SIGN-OFF` |
| **อ้างอิงคำขอเปลี่ยนแปลง** | `CR-001` (`Text-First, Voice-Ready` / `R2 Conditional Enhancement`) |
| **หลักการแก้ไข** | **Minimum Necessary Change & Baseline Preservation** — รักษาไฟล์ `FINAL` / ต้นฉบับเดิมไว้ครบ 100%; แก้ไขเฉพาะไฟล์สำเนาใน `07_CR001_CANDIDATE_TH/` |
| **ผู้ควบคุมการเปลี่ยนแปลง** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (PM & Tech Lead) |

---

> **วิธีอ่าน** ส่วน 1–4 บันทึกการจัดชุดครั้งแรก ส่วน 5 บันทึกการขยายรายละเอียดครั้งแรก และส่วน 6 เทียบก่อนและหลังการทวนครั้งล่าสุด สถิติในแต่ละส่วนใช้เฉพาะรอบนั้น

## 1. สรุปการเปลี่ยนแปลงระดับไฟล์ (File-Level Before vs After Summary)

| ลำดับ | ไฟล์ฉบับ Candidate (`07_CR001_CANDIDATE_TH/`) | ต้นฉบับที่รักษาไว้คงเดิม | บรรทัดเดิม → ใหม่ | Diff (`+/-`) |
|---:|---|---|---:|---:|
| 1 | `InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md` | `02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md` | 98 → 116 | `+22 / -4` |
| 2 | `InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md` | `01_FINAL_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md` | 188 → 202 | `+49 / -35` |
| 3 | `InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md` | `01_FINAL_TH/InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md` | 635 → 635 | `+26 / -26` |
| 4 | `InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md` | `01_FINAL_TH/InterviewX_SRS_v1.4_CANDIDATE_TH.md` | 954 → 955 | `+46 / -45` |
| 5 | `InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md` | `01_FINAL_TH/InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md` | 901 → 908 | `+29 / -22` |
| 6 | `diagrams/ix-usecase-practice_v1.4_CR001_CANDIDATE.svg` | `01_FINAL_TH/diagrams/ix-usecase-practice.svg` | 58 → 60 | `+6 / -4` |
| 7 | `InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md` | `01_FINAL_TH/InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md` | 151 → 156 | `+17 / -12` |
| 8 | `InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md` | `01_FINAL_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md` | 241 → 250 | `+15 / -6` |
| 9 | `InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md` | `01_FINAL_TH/InterviewX_v1.4_Thai_English_Glossary.md` | 172 → 183 | `+19 / -8` |
| 10 | `InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md` | `01_FINAL_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE_TH.md` | 242 → 243 | `+18 / -17` |

### สรุปสถิติสมุดงาน Excel (`InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx`)

| แผ่นงาน (Worksheet) | ขนาดเดิม (`Row x Col`) | ขนาดใหม่ (`Row x Col`) | เซลล์ที่แก้ไขค่าเดิม | เซลล์ที่เพิ่มใหม่ | หมายเหตุ |
|---|---|---|---:|---:|---|
| `REVISED_SCOPE_V1_4` | `16x4` | `17x4` | 5 | 4 | ใช้สี Option A (`#E1BEE7` Light Purple = Conditional) |
| `REVISED_FR_V1_4` | `51x8` | `51x11` | 9 | 132 | ใช้สี Option A (`#E1BEE7` Light Purple = Conditional) |
| `REVISED_NFR_V1_4` | `32x8` | `32x11` | 3 | 75 | ใช้สี Option A (`#E1BEE7` Light Purple = Conditional) |
| `REVISED_RBAC_V1_4` | `41x11` | `41x14` | 26 | 102 | ใช้สี Option A (`#E1BEE7` Light Purple = Conditional) |
| `REVISED_RTM_V1_4` | `108x9` | `108x12` | 11 | 303 | ใช้สี Option A (`#E1BEE7` Light Purple = Conditional) |
| `CHANGE_LOG_V1_4` | `108x10` | `115x10` | 2 | 70 | คงประวัติ R9–R108 เดิม + เพิ่ม CR-001 R109–R115 |

---

## 2. ตาราง Change Log ฉบับสมบูรณ์ (Itemized Change Log — หัวข้อ 15.4)

| Change ID | Document | Section / Location | Before | After | Reason | Impact | Approval Status |
|---|---|---|---|---|---|---|---|
| `CHG-001` | `Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md` | บทนำ (L006) | ระบุ `R1 (17 FRs) → R2 (10 FRs) → R3 (15 FRs) = 42 FRs` โดยไม่มีสถานะ Conditional | ปรับเป็น `R1 (17 FRs Core) → R2 (9 FRs: 5 Planned + 4 Conditional Voice) → R3 (16 FRs) = 42 FRs (38 Planned + 4 Conditional)` | แก้ความคลาดเคลื่อน `17/10/15` ให้ตรงกับ Excel/SRS/Strategy และสะท้อน `CR-001` | High | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-002` | `Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md` | หมวด 5 (ท้ายเอกสาร) | ไม่มีส่วนบันทึก `CR-001` และ `Voice Readiness Gate` | เพิ่มหมวด 5 สรุป `CR-001`, ยอด `38+4=42`, `Voice Readiness Gate` และตารางรอลงนามจริง *(คงลงนามฐาน 27 ธ.ค. 2569 ครบ)* | จัดเตรียมจุดอนุมัติ `CR-001` บนเอกสารกำกับหลัก | Medium | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-003` | `Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md` | บทนำ, หัวข้อ 1, 1.1 | จัด Voice 4 FRs รวมใน R2 ทั่วไป (9 รหัส) และบังคับ `R2-01` ใน Exit Criteria ของ `Gate R2` | แยก `R2 Planned (5 FRs)` vs `R2 Conditional Voice (4 FRs)`; แสดงยอด `38 Planned + 4 Conditional`; แยก `R2-01` ออกจาก Gate R2 บังคับ | ไม่ให้ Voice ผูกพันอัตโนมัติและไม่ให้บล็อกการขึ้น R3 | High | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-004` | `Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md` | หัวข้อ 2.3, 4 (Mermaid), หัวข้อ 4.1–4.4, 5.1 | Critical Path และตารางมอบหมายงานรวม STT ในสายงานหลักของ R2 และไม่มี `VG-01..VG-08` | เพิ่มสาขาเส้นประ `Voice Readiness Gate` ใน Mermaid; ปรับ หัวข้อ 4.3 Contingency Ladder; เพิ่ม หัวข้อ 4.4 Two-Tier `Voice Readiness Gate` | ให้เกณฑ์ตัดสิน `GO / NO-GO / PARTIAL GO` ชัดเจนและไม่ขัดแย้งกัน | High | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-005` | `FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` | `ALL_SHEETS!B6` (Legend) | ไม่มีสีเฉพาะสำหรับ `Conditional` (มีเฉพาะ Legend เดิม v1.3 ที่ `#FFE0B2` = เลื่อน) | ใช้ **Option A**: คง Legend เดิม `A4:C5, A6` และเพิ่ม `B6` สี Light Purple (`#E1BEE7`) = `มีเงื่อนไข (Conditional — CR-001)` | ป้องกันการชนกันกับความหมายสีเดิมใน `REVISED_SCOPE_V1_4` | High | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-006` | `FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` | `REVISED_SCOPE_V1_4!A1:B2, A11:B11, A17:D17` | R2 รวมเสียง 9 รหัสโดยไม่แยก Conditional และไม่มีแถวสรุป `CR-001` | แยก R2 Planned (`5`) vs Conditional Voice (`4`), เพิ่มแถว `R17` สรุป `CR-001` (คง R15 ลงนาม 27 ธ.ค. 2569 และ R16 ว่างไว้) | สะท้อนภาพรวมขอบเขตระดับผู้บริหาร | High | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-007` | `FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` | `REVISED_FR_V1_4!B24..B32, E29, E32:F32, I8:K51` | Col B=`R2 ในแผน 1 ปี`, Col C ค้าง `DEFERRED`; ไม่แยก Split Rule ของ `FR16` | ปรับ Col B=`R2 — Conditional Enhancement (Voice · CR-001)`; เพิ่ม Col `I:K`; ระบุ `FR16` Split Rule; คง `FR10` Speech Metrics; เน้น `FR05` Preserved | รักษา 43 FR IDs เดิมและแยกสถานะการส่งมอบชัดเจน | Medium | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-008` | `FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` | `REVISED_NFR_V1_4!B12, I8:K32` | `NFR18` ระบุ R2 โดยไม่มี Applicability Condition | ปรับ `NFR18` เป็น `R2 Conditional (Applicable only when Voice Activated)` และเพิ่ม cross-ref ใน `NFR09` | ไม่บังคับงาน Audio Storage เมื่อยังไม่เปิด Voice | Low | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-009` | `FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` | `REVISED_RBAC_V1_4!B14..I26, L8:N41` | แถว Voice 4 แถวระบุ *"รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1"* | ปรับเป็น `R2 Conditional (CR-001) — ปฏิเสธโดยปริยายจนกว่าจะผ่าน Gate` (คงสิทธิ์ Text ของ `FR16` Col F) และเพิ่ม Col `L:N` | แก้ข้อความขัดแย้งกับระยะ R2 และยืนยัน Deny-by-Default | Medium | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-010` | `FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` | `REVISED_RTM_V1_4!B24..L93` & `CHANGE_LOG_V1_4!R109:R115` | แถว Voice 9 แถวใน RTM แสดงเพียง `PLANNED` | เพิ่ม Col `J:L` (`Delivery Classification`, `Execution Applicability = NOT ACTIVATED`, `TC-004 Deny: ACTIVE`), คง `PLANNED` ไว้ไม่ปลอม `PASSED`, บันทึก `CHANGE_LOG` R109–R115 | แยก Classification ออกจาก Execution Status | Medium | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-011` | `Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md` | หัวข้อ 1.5.1, 1.5.1.13, 1.5.2, 1.5.6, 1.6, 1.8, 1.9 | อธิบาย R2 รวมเสียง 9 รหัสโดยไม่ระบุ `Conditional` / `Voice Readiness Gate` | ปรับข้อความให้ระบุ `38 Planned + 4 Conditional Voice`, `Text-First, Voice-Ready`, `Text Fallback`, และ `Voice Readiness Gate` *(คง หัวข้อ 1.2–1.3 เดิม 100%)* | ปกป้องขอบเขตงานวิจัยหลักและข้อตกลงสอบข้อเสนอ | Medium | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-012` | `SRS_v1.4_CR001_CANDIDATE_TH.md` | ปก, หัวข้อ 1.4.3, 1.6, 2.3, 3.2–3.7.2, หัวข้อ 4.3–4.4, 5.3, 7.2, 8, 9.1/9.3, หัวข้อ 10.1 | `FR05-V, FR05.1, FR10, FR16, NFR18, UC05` เป็น R2 ทั่วไป | จำแนกเป็น `R2 Conditional Enhancement`, แยก `FR16` Split Rule, คง `FR10`, เพิ่ม `Voice Readiness Gate` และ `NOT ACTIVATED` ใน หัวข้อ 8 | สัญญา SRS สอดคล้อง `Text-First, Voice-Ready` | High | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-013` | `Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md` & `ix-usecase-practice_v1.4_CR001_CANDIDATE.svg` | หัวข้อ 1.2 (SVG+Mermaid), หัวข้อ 5.1, 7/7.1, หัวข้อ 9.1 | แสดง `UC05`, `Fig 7.1`, `คลังเสียงส่วนตัว R2` โดยไม่มีกรอบ Conditional | ใส่กรอบเส้นประสีม่วงและป้าย `R2 CONDITIONAL — SUBJECT TO APPROVAL (CR-001)` โดยไม่วาด Diagram ใหม่ | รักษางานออกแบบเดิมและสื่อขอบเขต Conditional ชัดเจน | Low | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-014` | `Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md` | บทนำ, หัวข้อ 1, 1.1 (`E3`), หัวข้อ 5.1 (`R2-01`), หัวข้อ 5.2 (`Gate R2/R3`), หัวข้อ 5.3 | บังคับ `R2-01` & Audio TTL ผ่าน `Gate R2` และ `Regression R2 100%` | เพิ่ม Status Taxonomy 7 สถานะ (`NOT ACTIVATED`, `NOT APPLICABLE`, `DEFERRED`, `NOT RUN`, `BLOCKED`, `FAILED`, `PASSED`), คง `TC-004` Deny Mandatory | ป้องกัน Gate R2/R3 ล้มเหลวเมื่อ Voice ยังไม่ Activate | Medium | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-015` | `Research_Methodology_v1.4_CR001_CANDIDATE_TH.md` | บทนำ, หัวข้อ 1.3 (เพิ่มใหม่), หัวข้อ 5.2 (`2.1`) | ยังไม่มีข้อย่อย `Text-First Research Boundary` และ `STT Threats to Validity` | เพิ่ม หัวข้อ 1.3 ล็อก Text-First Boundary, STT Threats to Validity, ห้ามปะปนผล Voice กับ Text, และ Consent เสียง `FR05.1/NFR18` | ปกป้องความตรงของ `RQ1–RQ3` | Low | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-016` | `Thai_English_Glossary_CR001_CANDIDATE.md` | หัวข้อ 1, 2, 6 | ขาดคำศัพท์ Governance 11 คำของ `CR-001` | เพิ่มครบทั้ง 11 คำตาม หัวข้อ 13.10 และปรับนิยาม `First delivery` (`38+4=42`) | มาตรฐานคำศัพท์เดียวกันทั้งชุดเอกสาร | Low | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-017` | `MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md` | Snapshot, หัวข้อ 1.2, 3.1, 3.3, 3.4, 4.1–4.4, 5 | สรุปแผน R2 รวมเสียง 9 รหัสโดยไม่แยก Conditional | ซิงก์ตามเอกสารต้นทาง `CR001_CANDIDATE` ทุกจุด (`38 Planned + 4 Conditional Voice`, `VG-01`–`VG-08`) | คู่มือหลักสะท้อนเอกสารต้นทางอย่างถูกต้อง | Medium | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |
| `CHG-018` | `CR-001` Package (`06_`, `07_`, `08_`, `09_`, `EN`, `13_Present`) | Metadata, Sign-off, Excel `CHANGE_LOG_V1_4!R116` | สถานะ `DRAFT / CANDIDATE — PENDING APPROVAL` | บันทึกมติทีมตรวจสอบและอนุมัติครบ 5 คน (`2026-12-30`) และคงช่องอาจารย์ที่ปรึกษารอลงนามจริง | PM & Tech Lead ยืนยันหลังทีมตรวจครบทั้งหมดแล้ว | Governance | `Team Approved (2026-12-30) · Pending Advisor Sign-off` |

---

## 3. รายการเปลี่ยนแปลงระดับเซลล์ใน Excel (`FINAL_TH.xlsx` → `CR001_CANDIDATE_TH.xlsx`)

*(แสดงเฉพาะเซลล์ที่มีการแก้ไขค่า/ข้อความ หรือแถว Voice/CR-001/Header ใหม่; ส่วนแถว Non-Voice ที่เพิ่มคอลัมน์ Classification ด้านขวาถูกเติมค่ามาตรฐานตามระยะครบทุกแถว)*

| Sheet | Cell | Before | After | Fill RGB (Option A) |
|---|---|---|---|---|
| `REVISED_SCOPE_V1_4` | `A1` | ขอบเขต v1.4 — FINAL (Team Signed-off: 27 ธ.ค. 2569) | ขอบเขต v1.4 CR-001 CANDIDATE — Text-First, Voice-Ready (Pending Formal Sign-off) | `00FFF9C4` |
| `REVISED_SCOPE_V1_4` | `A2` | ฉบับใช้งานจริง v1.4 FINAL (เฉพาะ 6 แผ่นงานล่าสุด) — แผ่นงานประวัติศาสตร์ 17 แผ่นเก็บแยกไว้ใน InterviewX_FR_NFR_RBAC_v... | ฉบับร่างแก้ไขเฉพาะจุดตาม CR-001 (คัดลอกจาก v1.4 FINAL 6 แผ่นงาน · คงไฟล์ FINAL_TH.xlsx เดิมไม่เปลี่ยนแปลง) | `00FFF9C4` |
| `REVISED_SCOPE_V1_4` | `B6` | — | มีเงื่อนไข (Conditional — CR-001) | `00E1BEE7` |
| `REVISED_SCOPE_V1_4` | `A11` | R2 — AI ขั้นสูง เสียง และ Cloud (พ.ค. – ก.ค. 2570 · 9 รหัสใหม่ + ขยาย R1 & Cloud/Admin UI) | R2 — AI ขั้นสูง, Cloud และระบบเสียงแบบมีเงื่อนไข (พ.ค. – ก.ค. 2570 · 5 Planned + 4 Conditional Voice + ขยาย R1 & UI) | `00FFF9C4` |
| `REVISED_SCOPE_V1_4` | `B11` | ย้าย AI สู่ Cloud GPU (เปิด FR38 Monetary Budget & Billing Ledger), คำตอบเสียง/STT & ตัวชี้วัดการพูด (FR05-V/05.1/10/... | Planned Enhancement (5 รหัสใหม่ + ขยาย): ย้าย AI สู่ Cloud GPU (เปิด FR38 Monetary Budget & Billing Ledger), หลายระดับความยาก (FR03), จับ... | `00FFF9C4` |
| `REVISED_SCOPE_V1_4` | `A17` | — | CR-001 — Controlled Voice Scope Amendment (Text-First, Voice-Ready) | `00E1BEE7` |
| `REVISED_SCOPE_V1_4` | `B17` | — | Requirement Inventory 42 FRs (43 incl. FR15-M) = 38 Planned Delivery (17 R1 + 5 R2 + 16 R3) + 4 R2 Conditional Voice (FR05-V/05.1/10/16) ... | `00C8E6C9` |
| `REVISED_SCOPE_V1_4` | `C17` | — | CR-001 (Deliverables A–F); Delivery Strategy หัวข้อ 1–5 | `00C8E6C9` |
| `REVISED_SCOPE_V1_4` | `D17` | — | CR-001 CANDIDATE — PM AUTHORIZED REVISION (2026-12-30) · PENDING FORMAL TEAM & ADVISOR SIGN-OFF | `00C8E6C9` |
| `REVISED_FR_V1_4` | `A1` | ข้อกำหนด FR v1.4 — FINAL (Ready for Sign-off) | ข้อกำหนด FR v1.4 CR-001 CANDIDATE — Text-First, Voice-Ready (Pending Formal Sign-off) | `00FFF9C4` |
| `REVISED_FR_V1_4` | `B6` | — | มีเงื่อนไข (Conditional — CR-001) | `00E1BEE7` |
| `REVISED_FR_V1_4` | `I8` | — | Delivery Classification (CR-001) | `001E3A5F` |
| `REVISED_FR_V1_4` | `J8` | — | Activation Condition (CR-001) | `001E3A5F` |
| `REVISED_FR_V1_4` | `K8` | — | CR Reference | `001E3A5F` |
| `REVISED_FR_V1_4` | `I12` | — | Core Committed (R1 — Text Interview) | `00C8E6C9` |
| `REVISED_FR_V1_4` | `J12` | — | Always Active in R1 (Text-First Core) | `00C8E6C9` |
| `REVISED_FR_V1_4` | `K12` | — | CR-001 (Preserved) | `00C8E6C9` |
| `REVISED_FR_V1_4` | `B24` | R2 — อยู่ในแผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_FR_V1_4` | `I24` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_FR_V1_4` | `J24` | — | Voice Readiness Gate (VG-01..VG-08) & Formal Approval | `00E1BEE7` |
| `REVISED_FR_V1_4` | `K24` | — | CR-001 | `00C8E6C9` |
| `REVISED_FR_V1_4` | `B25` | R2 — อยู่ในแผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_FR_V1_4` | `I25` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_FR_V1_4` | `J25` | — | Voice Readiness Gate (VG-01..VG-08) & Formal Approval | `00E1BEE7` |
| `REVISED_FR_V1_4` | `K25` | — | CR-001 | `00C8E6C9` |
| `REVISED_FR_V1_4` | `B29` | R2 — อยู่ในแผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_FR_V1_4` | `E29` | [ตัวชี้วัดการพูดที่สังเกตได้] วิเคราะห์ความเร็ว การหยุดพูด และคำฟุ่มเฟือย | [ตัวชี้วัดการพูดที่สังเกตได้] วิเคราะห์ความเร็ว การหยุดพูด และคำฟุ่มเฟือย [CR-001: คงรายละเอียด Speech Metrics ใน R2 Conditional Inventor... | `00FFF9C4` |
| `REVISED_FR_V1_4` | `I29` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_FR_V1_4` | `J29` | — | Voice Readiness Gate (VG-01..VG-08) & Formal Approval | `00E1BEE7` |
| `REVISED_FR_V1_4` | `K29` | — | CR-001 | `00C8E6C9` |
| `REVISED_FR_V1_4` | `B32` | R2 — อยู่ในแผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_FR_V1_4` | `E32` | [เลือกรูปแบบฝึก] เลือก Text, Voice หรือ Mixed | [เลือกรูปแบบฝึก] เลือก Text, Voice หรือ Mixed — [CR-001 Split Rule: โหมด Text คงเป็น Core Committed ตาม FR05; เฉพาะการสลับโหมด Voice และ ... | `00FFF9C4` |
| `REVISED_FR_V1_4` | `F32` | ตรวจระยะและสิทธิ์ของ Text/Voice/Mixed | ตรวจระยะและสิทธิ์ของ Text/Voice/Mixed (ต้องยืนยันว่า Text Fallback ทำงานได้เสมอแม้ Voice ปิดอยู่) | `00FFF9C4` |
| `REVISED_FR_V1_4` | `I32` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_FR_V1_4` | `J32` | — | Voice Readiness Gate (VG-01..VG-08) & Formal Approval | `00E1BEE7` |
| `REVISED_FR_V1_4` | `K32` | — | CR-001 | `00C8E6C9` |
| `REVISED_NFR_V1_4` | `A1` | ข้อกำหนด NFR v1.4 — FINAL (Ready for Sign-off) | ข้อกำหนด NFR v1.4 CR-001 CANDIDATE — Text-First, Voice-Ready (Pending Formal Sign-off) | `00FFF9C4` |
| `REVISED_NFR_V1_4` | `B6` | — | มีเงื่อนไข (Conditional — CR-001) | `00E1BEE7` |
| `REVISED_NFR_V1_4` | `I8` | — | Delivery Classification / Applicability (CR-001) | `001E3A5F` |
| `REVISED_NFR_V1_4` | `J8` | — | Activation Condition (CR-001) | `001E3A5F` |
| `REVISED_NFR_V1_4` | `K8` | — | CR Reference | `001E3A5F` |
| `REVISED_NFR_V1_4` | `I10` | — | Core Committed (R1 Text); Audio Retention Conditional in R2 | `00C8E6C9` |
| `REVISED_NFR_V1_4` | `J10` | — | R1 Text Active; Audio Scope Conditional on Voice Gate | `00C8E6C9` |
| `REVISED_NFR_V1_4` | `K10` | — | CR-001 (Cross-ref) | `00C8E6C9` |
| `REVISED_NFR_V1_4` | `B12` | R2 — อยู่ในแผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_NFR_V1_4` | `I12` | — | Conditional Enhancement (R2 Voice — Applicable only when Voice Activated) | `00E1BEE7` |
| `REVISED_NFR_V1_4` | `J12` | — | Voice Readiness Gate (VG-01..VG-08) & Formal Approval | `00E1BEE7` |
| `REVISED_NFR_V1_4` | `K12` | — | CR-001 | `00C8E6C9` |
| `REVISED_RBAC_V1_4` | `A1` | การควบคุมสิทธิ์ RBAC v1.4 — FINAL (Ready for Sign-off) | ข้อกำหนด RBAC v1.4 CR-001 CANDIDATE — Text-First, Voice-Ready (Pending Formal Sign-off) | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `B6` | — | มีเงื่อนไข (Conditional — CR-001) | `00E1BEE7` |
| `REVISED_RBAC_V1_4` | `L8` | — | Delivery Classification (CR-001) | `001E3A5F` |
| `REVISED_RBAC_V1_4` | `M8` | — | Activation Condition (CR-001) | `001E3A5F` |
| `REVISED_RBAC_V1_4` | `N8` | — | CR Reference | `001E3A5F` |
| `REVISED_RBAC_V1_4` | `B14` | R2 — อยู่ในแผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `E14` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `F14` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `G14` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `H14` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `I14` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `L14` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_RBAC_V1_4` | `M14` | — | Voice Readiness Gate (VG-01..VG-08) & Approval (Deny-by-Default when Inactive) | `00E1BEE7` |
| `REVISED_RBAC_V1_4` | `N14` | — | CR-001 | `00C8E6C9` |
| `REVISED_RBAC_V1_4` | `B15` | R2 — อยู่ในแผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `E15` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `F15` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `G15` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `H15` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `I15` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `L15` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_RBAC_V1_4` | `M15` | — | Voice Readiness Gate (VG-01..VG-08) & Approval (Deny-by-Default when Inactive) | `00E1BEE7` |
| `REVISED_RBAC_V1_4` | `N15` | — | CR-001 | `00C8E6C9` |
| `REVISED_RBAC_V1_4` | `B20` | R2 — อยู่ในแผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `E20` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `F20` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `G20` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `H20` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `I20` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `L20` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_RBAC_V1_4` | `M20` | — | Voice Readiness Gate (VG-01..VG-08) & Approval (Deny-by-Default when Inactive) | `00E1BEE7` |
| `REVISED_RBAC_V1_4` | `N20` | — | CR-001 | `00C8E6C9` |
| `REVISED_RBAC_V1_4` | `B26` | R2 — อยู่ในแผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `E26` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `F26` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | Text: ใช้งานได้ตาม Core Committed (FR05); Voice/Mixed: R2 Conditional (CR-001) — ปฏิเสธจนกว่าจะผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `G26` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `H26` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `I26` | รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1 | R2 Conditional (CR-001) — ปฏิเสธโดยปริยายใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate; เปิดสิทธิ์ตามบทบาทเมื่อผ่าน Voice Readiness Gate | `00FFF9C4` |
| `REVISED_RBAC_V1_4` | `L26` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_RBAC_V1_4` | `M26` | — | Voice Readiness Gate (VG-01..VG-08) & Approval (Deny-by-Default when Inactive) | `00E1BEE7` |
| `REVISED_RBAC_V1_4` | `N26` | — | CR-001 | `00C8E6C9` |
| `REVISED_RTM_V1_4` | `A1` | เมทริกซ์ตรวจสอบย้อนกลับ RTM v1.4 — FINAL (Ready for Sign-off) | เมทริกซ์ตรวจสอบย้อนกลับ RTM v1.4 CR-001 CANDIDATE — Text-First, Voice-Ready (Pending Formal Sign-off) | `00FFF9C4` |
| `REVISED_RTM_V1_4` | `B6` | — | มีเงื่อนไข (Conditional — CR-001) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `J8` | — | Delivery Classification (CR-001) | `001E3A5F` |
| `REVISED_RTM_V1_4` | `K8` | — | Execution Applicability (CR-001) | `001E3A5F` |
| `REVISED_RTM_V1_4` | `L8` | — | CR Reference | `001E3A5F` |
| `REVISED_RTM_V1_4` | `B24` | R2 — แผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_RTM_V1_4` | `J24` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `K24` | — | NOT ACTIVATED (Subject to Voice Readiness Gate VG-01..VG-08) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `L24` | — | CR-001 | `00C8E6C9` |
| `REVISED_RTM_V1_4` | `B25` | R2 — แผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_RTM_V1_4` | `J25` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `K25` | — | NOT ACTIVATED (Subject to Voice Readiness Gate VG-01..VG-08) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `L25` | — | CR-001 | `00C8E6C9` |
| `REVISED_RTM_V1_4` | `B29` | R2 — แผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_RTM_V1_4` | `J29` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `K29` | — | NOT ACTIVATED (Subject to Voice Readiness Gate VG-01..VG-08) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `L29` | — | CR-001 | `00C8E6C9` |
| `REVISED_RTM_V1_4` | `B32` | R2 — แผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_RTM_V1_4` | `J32` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `K32` | — | NOT ACTIVATED (Subject to Voice Readiness Gate VG-01..VG-08) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `L32` | — | CR-001 | `00C8E6C9` |
| `REVISED_RTM_V1_4` | `B55` | R2 — แผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_RTM_V1_4` | `J55` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `K55` | — | NOT ACTIVATED (Subject to Voice Readiness Gate VG-01..VG-08) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `L55` | — | CR-001 | `00C8E6C9` |
| `REVISED_RTM_V1_4` | `B81` | R2 — แผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_RTM_V1_4` | `J81` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `K81` | — | TC-004 Deny Check: ACTIVE / R2-01 Positive: NOT ACTIVATED | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `L81` | — | CR-001 | `00C8E6C9` |
| `REVISED_RTM_V1_4` | `B82` | R2 — แผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_RTM_V1_4` | `J82` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `K82` | — | TC-004 Deny Check: ACTIVE / R2-01 Positive: NOT ACTIVATED | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `L82` | — | CR-001 | `00C8E6C9` |
| `REVISED_RTM_V1_4` | `B87` | R2 — แผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_RTM_V1_4` | `J87` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `K87` | — | TC-004 Deny Check: ACTIVE / R2-01 Positive: NOT ACTIVATED | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `L87` | — | CR-001 | `00C8E6C9` |
| `REVISED_RTM_V1_4` | `B93` | R2 — แผนส่งมอบ 1 ปี | R2 — Conditional Enhancement (Voice · CR-001) | `00FFF9C4` |
| `REVISED_RTM_V1_4` | `J93` | — | Conditional Enhancement (R2 Voice) | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `K93` | — | TC-004 Deny Check: ACTIVE / R2-01 Positive: NOT ACTIVATED | `00E1BEE7` |
| `REVISED_RTM_V1_4` | `L93` | — | CR-001 | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `A1` | บันทึกการเปลี่ยนแปลง v1.4 — FINAL (Ready for Sign-off) | บันทึกการเปลี่ยนแปลง v1.4 CR-001 CANDIDATE (คงประวัติเดิม R9–R108 + เพิ่ม CR-001) | `00FFF9C4` |
| `CHANGE_LOG_V1_4` | `B6` | — | มีเงื่อนไข (Conditional — CR-001) | `00E1BEE7` |
| `CHANGE_LOG_V1_4` | `A109` | — | CR-001-LEGEND | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `B109` | — | ALL_SHEETS | `None` |
| `CHANGE_LOG_V1_4` | `C109` | — | B6 | `None` |
| `CHANGE_LOG_V1_4` | `D109` | — | — | `None` |
| `CHANGE_LOG_V1_4` | `E109` | — | ไม่มีสี Conditional เฉพาะ (Light Orange = เลื่อน) | `None` |
| `CHANGE_LOG_V1_4` | `F109` | — | Option A: ใช้ Light Purple (#E1BEE7) = มีเงื่อนไข (Conditional — CR-001) เพื่อไม่ชน Legend เดิม | `None` |
| `CHANGE_LOG_V1_4` | `G109` | — | CLARIFICATION | `00FFF9C4` |
| `CHANGE_LOG_V1_4` | `H109` | — | ป้องกันความขัดแย้งกับสีเดิม v1.3/v1.4 ตามแผนแก้ไข หัวข้อ 13.3 | `None` |
| `CHANGE_LOG_V1_4` | `I109` | — | Low — ชัดเจนทั้ง 6 แผ่นงาน | `None` |
| `CHANGE_LOG_V1_4` | `J109` | — | CR-001 CANDIDATE — PENDING FORMAL SIGN-OFF | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `A110` | — | CR-001-SCOPE | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `B110` | — | REVISED_SCOPE_V1_4 | `None` |
| `CHANGE_LOG_V1_4` | `C110` | — | A11:B11, A17:D17 | `None` |
| `CHANGE_LOG_V1_4` | `D110` | — | — | `None` |
| `CHANGE_LOG_V1_4` | `E110` | — | R2 รวม 9 รหัสใหม่โดยไม่แยก Conditional Voice | `None` |
| `CHANGE_LOG_V1_4` | `F110` | — | แยก R2 เป็น 5 Planned + 4 Conditional Voice; เพิ่มแถวสรุป CR-001 (38 Planned + 4 Conditional = 42 Max) | `None` |
| `CHANGE_LOG_V1_4` | `G110` | — | CONDITIONAL (CR-001) | `00E1BEE7` |
| `CHANGE_LOG_V1_4` | `H110` | — | กำหนดกลยุทธ์ Text-First, Voice-Ready และ Voice Readiness Gate | `None` |
| `CHANGE_LOG_V1_4` | `I110` | — | High — แยกขอบเขตผูกพันกับมีเงื่อนไขชัดเจน | `None` |
| `CHANGE_LOG_V1_4` | `J110` | — | CR-001 CANDIDATE — PENDING FORMAL SIGN-OFF | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `A111` | — | CR-001-FR-VOICE | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `B111` | — | REVISED_FR_V1_4 | `None` |
| `CHANGE_LOG_V1_4` | `C111` | — | B24:K25, B29:K29, B32:K32 | `None` |
| `CHANGE_LOG_V1_4` | `D111` | — | REVISED_FR!A24:N25,A29,A32 | `None` |
| `CHANGE_LOG_V1_4` | `E111` | — | FR05-V, FR05.1, FR10, FR16 ป้าย Col C=DEFERRED และไม่แยก Split Rule | `None` |
| `CHANGE_LOG_V1_4` | `F111` | — | ปรับเป็น R2 Conditional Enhancement (Voice); แยก FR16 Text=Core vs Voice/Mixed=Conditional; คง FR10 Speech Metrics | `None` |
| `CHANGE_LOG_V1_4` | `G111` | — | CONDITIONAL (CR-001) | `00E1BEE7` |
| `CHANGE_LOG_V1_4` | `H111` | — | ป้องกันการตีความว่า Voice ผูกพันอัตโนมัติ และปกป้อง Text Mode ใน FR16 | `None` |
| `CHANGE_LOG_V1_4` | `I111` | — | Medium — คง ID และความหมายเดิม 100% | `None` |
| `CHANGE_LOG_V1_4` | `J111` | — | CR-001 CANDIDATE — PENDING FORMAL SIGN-OFF | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `A112` | — | CR-001-FR-COLS | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `B112` | — | REVISED_FR_V1_4 | `None` |
| `CHANGE_LOG_V1_4` | `C112` | — | I8:K51 | `None` |
| `CHANGE_LOG_V1_4` | `D112` | — | — | `None` |
| `CHANGE_LOG_V1_4` | `E112` | — | มีเฉพาะ Col A–H | `None` |
| `CHANGE_LOG_V1_4` | `F112` | — | เพิ่มคอลัมน์ Delivery Classification, Activation Condition, CR Reference ครบ 43 FRs | `None` |
| `CHANGE_LOG_V1_4` | `G112` | — | ADDED (CR-001) | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `H112` | — | แยกสถานะการส่งมอบปัจจุบันออกจากประวัติการเทียบ v1.3 | `None` |
| `CHANGE_LOG_V1_4` | `I112` | — | Low — ไม่กระทบตำแหน่งคอลัมน์เดิม | `None` |
| `CHANGE_LOG_V1_4` | `J112` | — | CR-001 CANDIDATE — PENDING FORMAL SIGN-OFF | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `A113` | — | CR-001-NFR18 | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `B113` | — | REVISED_NFR_V1_4 | `None` |
| `CHANGE_LOG_V1_4` | `C113` | — | B12, I8:K32 | `None` |
| `CHANGE_LOG_V1_4` | `D113` | — | REVISED_NFR!A12:N12 | `None` |
| `CHANGE_LOG_V1_4` | `E113` | — | NFR18 ระบุ R2 โดยไม่ระบุ Conditional Applicability | `None` |
| `CHANGE_LOG_V1_4` | `F113` | — | เพิ่ม Applicability Condition: บังคับใช้เฉพาะเมื่อ Voice ผ่าน Gate; เพิ่ม cross-ref ใน NFR09 | `None` |
| `CHANGE_LOG_V1_4` | `G113` | — | CONDITIONAL (CR-001) | `00E1BEE7` |
| `CHANGE_LOG_V1_4` | `H113` | — | ไม่บังคับสร้าง/ทดสอบ Private Audio Storage หาก Voice ยังไม่ถูก Activate | `None` |
| `CHANGE_LOG_V1_4` | `I113` | — | Low — ป้องกันงานล่วงหน้าเกินจำเป็น | `None` |
| `CHANGE_LOG_V1_4` | `J113` | — | CR-001 CANDIDATE — PENDING FORMAL SIGN-OFF | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `A114` | — | CR-001-RBAC | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `B114` | — | REVISED_RBAC_V1_4 | `None` |
| `CHANGE_LOG_V1_4` | `C114` | — | B14:N15, B20:N20, B26:N26, L8:N41 | `None` |
| `CHANGE_LOG_V1_4` | `D114` | — | REVISED_RBAC!A14:S15,A20,A26 | `None` |
| `CHANGE_LOG_V1_4` | `E114` | — | ข้อความ 'รออนุมัติในระยะอนาคตเท่านั้น ไม่มีสิทธิ์เข้าเส้นทาง R1' | `None` |
| `CHANGE_LOG_V1_4` | `F114` | — | ปรับเป็น R2 Conditional — Deny-by-Default จนกว่าจะผ่าน Voice Readiness Gate; คง Text สำหรับ FR16 | `None` |
| `CHANGE_LOG_V1_4` | `G114` | — | CONDITIONAL (CR-001) | `00E1BEE7` |
| `CHANGE_LOG_V1_4` | `H114` | — | แก้คำขัดแย้งระหว่างระยะ R2 กับคำว่า 'ระยะอนาคตเท่านั้น' | `None` |
| `CHANGE_LOG_V1_4` | `I114` | — | Medium — สอดคล้องกับ TC-004 Deny Check | `None` |
| `CHANGE_LOG_V1_4` | `J114` | — | CR-001 CANDIDATE — PENDING FORMAL SIGN-OFF | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `A115` | — | CR-001-RTM | `00C8E6C9` |
| `CHANGE_LOG_V1_4` | `B115` | — | REVISED_RTM_V1_4 | `None` |
| `CHANGE_LOG_V1_4` | `C115` | — | B24:L25, B29:L29, B32:L32, B55:L55, B81:L82, B87:L87, B93:L93 | `None` |
| `CHANGE_LOG_V1_4` | `D115` | — | REVISED_RTM!A24..A93 | `None` |
| `CHANGE_LOG_V1_4` | `E115` | — | แถว Voice 9 แถวใน RTM แสดงเพียง PLANNED | `None` |
| `CHANGE_LOG_V1_4` | `F115` | — | เพิ่ม Delivery Classification & Execution Applicability (NOT ACTIVATED; คง TC-004 Deny Check ACTIVE) โดยคง PLANNED ไว้ไม่ปลอม PASSED | `None` |
| `CHANGE_LOG_V1_4` | `G115` | — | CONDITIONAL (CR-001) | `00E1BEE7` |
| `CHANGE_LOG_V1_4` | `H115` | — | แยก Delivery Classification ออกจาก Test Execution Status | `None` |
| `CHANGE_LOG_V1_4` | `I115` | — | Medium — ป้องกันการบล็อก Gate R2/R3 | `None` |
| `CHANGE_LOG_V1_4` | `J115` | — | CR-001 CANDIDATE — PENDING FORMAL SIGN-OFF | `00C8E6C9` |

---

## 4. ภาคผนวก: Unified Before/After Diff ของไฟล์ Markdown และ SVG ทั้ง 10 ไฟล์

*(สร้างจากคำสั่งเปรียบเทียบจริงระหว่างต้นฉบับใน `01_FINAL_TH/` + `02_Governance_and_Approval_TH/` กับฉบับแก้ไขใน `07_CR001_CANDIDATE_TH/`)*

### `InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md`
- **ต้นฉบับที่รักษาไว้:** `02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md` (98 บรรทัด) → **Candidate:** `InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md` (116 บรรทัด) | **Diff:** `+22 / -4` บรรทัด

```diff
--- baseline/02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md
+++ 07_CR001_CANDIDATE_TH/InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md
@@ -1,8 +1,10 @@
 <a id="interviewx-v14-decision--approval-pack"></a>
-# ชุดเอกสารประกอบการตัดสินใจและอนุมัติ InterviewX v1.4 FINAL (Decision & Approval Pack)
+# ชุดเอกสารประกอบการตัดสินใจและอนุมัติ InterviewX v1.4 CR-001 CANDIDATE (Decision & Approval Pack)
 
-**v1.4 FINAL (Team Signed-off) · ทีมลงนามรับรองมติฝั่งทีมครบทั้ง 5 คนแล้ว (27 ธ.ค. 2569) · รอลงนามรับรองจากอาจารย์ที่ปรึกษา/สถาบันและผลทดสอบเชิงประจักษ์**
+> **ฉบับปรับปรุงภายใต้การควบคุม (`CR-001 CANDIDATE — Text-First, Voice-Ready`)** · ปรับแก้เฉพาะจุดจากฉบับ `v1.4 FINAL` ตามคำขอ `CR-001` ที่ได้รับอนุญาตจาก PM & Tech Lead (2026-12-30) · **คงประวัติการลงนามทีมเดิม `27 ธ.ค. 2569` ไว้ครบถ้วน · รอลงนามรับรอง `CR-001` อย่างเป็นทางการจากทีมและอาจารย์ที่ปรึกษา** · ดู [คำขอเปลี่ยนแปลง CR-001](../06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md)
 
-ชุดเอกสารประกอบการตัดสินใจนี้ปรับปรุงจาก Gate B ให้เป็นฉบับ **v1.4 FINAL** โดยคณะผู้จัดทำทั้ง 5 คน (นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล) ได้ลงนามรับรองมติในขอบเขตความรับผิดชอบของทีมครบถ้วนแล้วเมื่อวันที่ `27 ธ.ค. 2569 (2026-12-27)` ครอบคลุมทิศทางหลัก 4 ประการและแผนส่งมอบครบ 3 ระยะใน 1 ปี ได้แก่ (1) กลุ่มเป้าหมาย **Software Engineer Internship — Fundamental Level**, (2) ส่งมอบครบ **R1 (17 FRs) → R2 (10 FRs + Cloud/STT/UI) → R3 (15 FRs Payment Gateway Sandbox Mode + Researcher Portal) = 42 FRs** บน **Responsive Web** ผ่านด่านตรวจรับ **`Gate R1 → Gate R2 → Gate R3`**, (3) เลื่อนเฉพาะ **Native Mobile (`FR15-M`)** ออกจากข้อผูกพันหลัก 1 ปี (`OD-02` แทนที่ `D-M01`), (4) ใช้โมเดล **Typhoon 2** (R1: Colab+ngrok → R2: Cloud GPU) และใช้ **InterviewX DataHub** เป็น Offline Model Evaluation Workbench ภายในทีม ทั้งนี้ การลงนามรับรองของอาจารย์ที่ปรึกษา ผลอนุมัติสถาบัน/IRB และผลทดสอบเชิงประจักษ์ยังคงช่องว่างไว้เพื่อรอการลงนามและทดสอบจริง
+**v1.4 FINAL (Team Signed-off) + CR-001 CANDIDATE · ทีมลงนามรับรองมติฐาน v1.4 ครบทั้ง 5 คนแล้ว (27 ธ.ค. 2569) · ปรับจำแนก Voice R2 เป็น `Conditional Enhancement` ตาม `CR-001` (2026-12-30) · รอลงนามรับรองจากอาจารย์ที่ปรึกษา/สถาบันและผลทดสอบเชิงประจักษ์**
+
+ชุดเอกสารประกอบการตัดสินใจนี้ปรับปรุงจาก Gate B ให้เป็นฉบับ **v1.4 FINAL** โดยคณะผู้จัดทำทั้ง 5 คน (นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล) ได้ลงนามรับรองมติในขอบเขตความรับผิดชอบของทีมครบถ้วนแล้วเมื่อวันที่ `27 ธ.ค. 2569 (2026-12-27)` และต่อมาภายใต้ `CR-001` ได้ปรับสถานะ Voice-Based Interview เป็น **`R2 Conditional Enhancement`** ภายใต้ยุทธศาสตร์ **`Text-First, Voice-Ready`** ครอบคลุมทิศทางหลัก 4 ประการและแผนส่งมอบครบ 3 ระยะใน 1 ปี ได้แก่ (1) กลุ่มเป้าหมาย **Software Engineer Internship — Fundamental Level**, (2) แผนส่งมอบ 3 ระยะ **R1 (17 FRs Core Committed) → R2 (9 FRs ใหม่: 5 Planned + 4 Conditional Voice + Cloud/UI) → R3 (16 FRs Payment Gateway Sandbox Mode + Researcher Portal) = 42 FRs (38 Planned Delivery + 4 Conditional Voice)** บน **Responsive Web** ผ่านด่านตรวจรับ **`Gate R1 → Gate R2 → Gate R3`** และ **`Voice Readiness Gate` (`VG-01`–`VG-08`)**, (3) เลื่อนเฉพาะ **Native Mobile (`FR15-M`)** ออกจากข้อผูกพันหลัก 1 ปี (`OD-02` แทนที่ `D-M01`), (4) ใช้โมเดล **Typhoon 2** (R1: Colab+ngrok → R2: Cloud GPU) และใช้ **InterviewX DataHub** เป็น Offline Model Evaluation Workbench ภายในทีม ทั้งนี้ การลงนามรับรองของอาจารย์ที่ปรึกษา ผลอนุมัติสถาบัน/IRB การรับรอง `CR-001` อย่างเป็นทางการ และผลทดสอบเชิงประจักษ์ยังคงช่องว่างไว้เพื่อรอการลงนามและทดสอบจริง
 
 **ประวัติมติ** WB `ทะเบียนการตัดสินใจ!A4:H4` เคยบันทึก `D-M01` ให้ Native Mobile อยู่ R2 ในรุ่นก่อนหน้า ต่อมาทีมได้เสนอคณะกรรมการและลงมติ `OD-02` ในชุด v1.4 FINAL เพื่อแทนที่ `D-M01` โดยเลื่อน Native Mobile ออกเป็นส่วนเสริม/งานอนาคตและมุ่งส่งมอบ Responsive Web ใน R1 [ทบทวนอิสระ V01 และ V06](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Independent_Documentation_Review_TH.md#verified-findings)
@@ -96,3 +98,19 @@
 | อาจารย์ที่ปรึกษาโครงงาน | มติหมวด 2 (`AOD-01`, `OD-04/AOD-03`, `AOD-04/10` วิจัย) และส่วนอาจารย์ในหมวด 3 (`OD-01/03`, `AOD-02`, `OD-12/AOD-08`, `AOD-07`) | รอการอนุมัติและลงนามจริง |  |  |
 
-**บันทึกการประชุม** ทีมทบทวนและลงนามครบทั้ง 5 คน (นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล) · อาจารย์ทบทวน ___ · วันที่ฝั่งทีม `27 ธ.ค. 2569 (2026-12-27)` · บัญชีรุ่นสิ่งส่งมอบ `v1.4 FINAL (TH)` · ทะเบียนมติ `หมวด 1 และส่วนทีมหมวด 3 ปิดมติทีมแล้ว` · ระเบียนสถาบัน (IRB) เมื่อมี ___
+**บันทึกการประชุม** ทีมทบทวนและลงนามฐาน v1.4 ครบทั้ง 5 คน (นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล) · อาจารย์ทบทวน ___ · วันที่ฝั่งทีม `27 ธ.ค. 2569 (2026-12-27)` · บัญชีรุ่นสิ่งส่งมอบ `v1.4 FINAL (TH)` + `CR-001 CANDIDATE` · ทะเบียนมติ `หมวด 1 และส่วนทีมหมวด 3 ปิดมติฐาน v1.4 แล้ว; CR-001 รอลงนาม` · ระเบียนสถาบัน (IRB) เมื่อมี ___
+
+<a id="5-cr001-controlled-voice-scope-amendment"></a>
+## 5. คำขอเปลี่ยนแปลงขอบเขตภายใต้การควบคุม (`CR-001`: Text-First, Voice-Ready)
+
+| รายการ | รายละเอียดข้อเสนอ (`CANDIDATE — PENDING FORMAL SIGN-OFF`) |
+|---|---|
+| **Change Request ID & Title** | `CR-001` — ปรับสถานะ Voice-Based Interview (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18, UC05`) จาก R2 Planned ทั่วไปเป็น **`R2 Conditional Enhancement`** ภายใต้ยุทธศาสตร์ **`Text-First, Voice-Ready`** |
+| **Delivery Commitment** | Requirement Inventory 1 ปี = **42 FRs** (`43` รวม `FR15-M`): **Planned Delivery = 38 FRs** (`17 R1 + 5 R2 Planned + 16 R3 Planned`) + **Conditional Voice = 4 FRs** = **42 FRs Max** *(โหมด Text ใน `FR05` และ `FR16` ยังคงเป็น Core Committed และ `FR10` Speech Metrics คงใน R2 Conditional Inventory)* |
+| **Voice Readiness Gate** | การเปิดใช้ Voice ต้องผ่านด่าน 2 ระดับ ได้แก่ (1) **Development Authorization Gate** (`VG-01`–`VG-08` เป็น Proposed Criteria) ก่อนเข้า R2 Sprint และ (2) **Release Acceptance Gate** (`R2-01`, Audio ACL/TTL, 100% R1 Text Regression, Cloud Budget Guard) ก่อนเปิดใช้จริง โดยมีผลตัดสิน **`GO / NO-GO / PARTIAL GO`** หาก `NO-GO` ให้เลื่อน Voice ไป Future Release โดยไม่กระทบ `Gate R2/R3` หรืองานวิจัยหลัก `RQ1–RQ3` |
+| **อ้างอิงและประวัติการแก้ไข** | [คำขอเปลี่ยนแปลง CR-001](../06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md) · [แผนแก้ไขเอกสาร](../06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Controlled_Document_Revision_Plan.md) · จัดทำฉบับ Candidate ตามคำสั่ง PM & Tech Lead (นรงศ์ศักดิ์) เมื่อ `2026-12-30` |
+
+| ผู้มีอำนาจพิจารณา `CR-001` | ผลการพิจารณา (`Approve` / `Revise` / `Reject`) | ลายมือชื่อ | วันที่ |
+|---|---|---|---|
+| **นรงศ์ศักดิ์ ภูมิประเสริฐ** (PM & Tech Lead — Change Coordinator) |  |  |  |
+| **คณะผู้จัดทำ 5 คน** (มติทีมรับรอง `CR-001`) |  |  |  |
+| **อาจารย์ที่ปรึกษาโครงงาน** (รับทราบกรอบ `Text-First, Voice-Ready` และ `Voice Readiness Gate`) |  |  |  |
```

### `InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md`
- **ต้นฉบับที่รักษาไว้:** `01_FINAL_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md` (188 บรรทัด) → **Candidate:** `InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md` (202 บรรทัด) | **Diff:** `+49 / -35` บรรทัด

```diff
--- baseline/01_FINAL_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md
+++ 07_CR001_CANDIDATE_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md
@@ -1,32 +1,32 @@
 <a id="interviewx--r1-core-scope--optional-enhancement-delivery-strategy-v14-final"></a>
-# InterviewX v1.4 FINAL — แผนส่งมอบ 3 ระยะใน 1 ปี (R1 Core → R2 Enhanced AI & Cloud → R3 Commercial Sandbox & Research Portal)
-
-> **ฉบับขยายเพื่อทบทวน** บันทึกการลงนามวันที่ 27 ธ.ค. 2569 อ้างถึงเอกสารเดิม รายละเอียดที่เพิ่มและเกณฑ์ตรวจรับที่ปรับในฉบับนี้ยังรอการทบทวน ดู [มติและขอบเขตการอนุมัติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md)
-
-เอกสารฉบับนี้กำหนดกลยุทธ์การส่งมอบระบบ InterviewX บนทิศทาง **Software Engineer Internship-first** และกลุ่มเป้าหมาย **General Software Engineer Internship — Fundamental Level** (`OD-01`) โดยวางแผนส่งมอบครบทั้ง 3 ระยะหลักบน **Responsive Web** (**`R1 + R2 + R3 = 42 FRs`**) ภายในกรอบเวลา 12 เดือน (พ.ย. 2569 – ต.ค. 2570) ควบคู่ระบบด่านตรวจรับแบบเป็นขั้น (**`Gate R1 → Gate R2 → Gate R3`**) และคงเฉพาะ **`FR15-M` (แอปพลิเคชันมือถือแบบเนทีฟ)** เป็นส่วนเสริม Stretch Bonus นอกข้อผูกพันหลัก 1 ปีตามมติ `OD-02` ใช้ร่วมกับ [บทที่ 1 ฉบับ FINAL](InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md), [SRS](InterviewX_SRS_v1.4_CANDIDATE_TH.md), [สถาปัตยกรรมและแผนภาพ](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md), [กลยุทธ์การทดสอบ](InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md) และ [สมุดงานใช้งานจริง](InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx)
+# InterviewX v1.4 CR-001 CANDIDATE — แผนส่งมอบ 3 ระยะใน 1 ปี (Text-First, Voice-Ready: R1 Core → R2 Planned Cloud/UX & Conditional Voice → R3 Commercial Sandbox & Research Portal)
+
+> **ฉบับปรับปรุงภายใต้การควบคุม (`CR-001 CANDIDATE`)** ปรับแก้เฉพาะจุดจากฉบับ `v1.4 FINAL` ตามคำขอ `CR-001` ที่ได้รับอนุญาตจาก PM & Tech Lead (2026-12-30) **รอการลงนามรับรอง `CR-001` อย่างเป็นทางการจากทีมและอาจารย์ที่ปรึกษา** · คงประวัติการลงนามฐาน `27 ธ.ค. 2569` · ดู [มติและขอบเขตการอนุมัติ](./InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md) และ [CR-001](../06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md)
+
+เอกสารฉบับนี้กำหนดกลยุทธ์การส่งมอบระบบ InterviewX บนทิศทาง **Software Engineer Internship-first** และกลุ่มเป้าหมาย **General Software Engineer Internship — Fundamental Level** (`OD-01`) ภายใต้ยุทธศาสตร์ **`Text-First, Voice-Ready` (`CR-001`)** โดยวางแผนส่งมอบ 3 ระยะหลักบน **Responsive Web** (**Inventory = 42 FRs: `38` Planned Delivery + `4` R2 Conditional Voice = `42` Max**) ภายในกรอบเวลา 12 เดือน (พ.ย. 2569 – ต.ค. 2570) ควบคู่ระบบด่านตรวจรับ **`Gate R1 → Gate R2 → Gate R3`** และ **`Voice Readiness Gate` (`VG-01`–`VG-08`)** ทั้งนี้คงเฉพาะ **`FR15-M` (แอปพลิเคชันมือถือแบบเนทีฟ)** เป็นส่วนเสริม Stretch Bonus นอกข้อผูกพันหลัก 1 ปีตามมติ `OD-02` ใช้ร่วมกับ [บทที่ 1](./InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md), [SRS](./InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md), [สถาปัตยกรรมและแผนภาพ](./InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md), [กลยุทธ์การทดสอบ](./InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) และ [สมุดงานใช้งานจริง](./InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx)
 
 <a id="1-เส้นทางส่งมอบ-p0-และ-r1"></a>
 ## 1. เส้นทางส่งมอบ P0 และ R1–R3 ใน 1 ปี (12-Month Staged Delivery Path)
 
-| ระยะและกรอบเวลา | ขอบเขตที่ส่งมอบ | รหัสข้อกำหนด (`43 FRs`) |
-|---|---|---|
-| **P0 — การวิจัยและปรับเทียบ**<br>*(พ.ย. 2569 – ม.ค. 2570)* | ศึกษาผู้ใช้เฉพาะกลุ่ม, กรอบสมรรถนะ `C01–C15`, ทบทวนโดยผู้เชี่ยวชาญ, เตรียมคลัง 50 คำถาม (`10/15/10/15`) + ความรู้อ้างอิง + รูบริก 5 มิติ และคัดเลือกขนาดโมเดล Typhoon 2 ใน **DataHub** | `FR04/08/11/34/37` และหลักฐาน `NFR02` |
-| **R1 — ระบบแกนหลัก Web + Text AI**<br>*(ม.ค. – พ.ค. 2570 · 17 FRs)* | **Responsive Web Only**, บัญชี/5-Role RBAC/โพรไฟล์, ฝึกข้อความ + กันซ้ำพื้นฐาน (`FR07`), ประเมิน **Typhoon 2 (Colab GPU + ngrok)**, หลักฐาน + STAR, ประวัติของตน, Outbox/BullMQ, PDPA DSR & Audit, และ Daily/Session Quota Guard + Token/Latency Ledger (`FR38` R1) | `FR01/02/04/05/07(พื้นฐาน)/08/11/14/15/17/32/33/34/35/36/37/38(R1)` |
-| **R2 — AI ขั้นสูง, เสียง และ Cloud**<br>*(พ.ค. – ก.ค. 2570 · 9 รหัสใหม่ + ขยาย R1 & Cloud/Admin UI)* | ย้าย AI สู่ **Cloud GPU (`FR38` Monetary Budget)**, เสียง/STT & ตัวชี้วัดการพูด (`FR05-V/05.1/10/16`), หลายระดับความยาก (`FR03`), จับเวลา (`FR06`), กันซ้ำขั้นสูง (`FR07`), ไวยากรณ์อังกฤษ (`FR09`), ตัวอย่างคำตอบ (`FR12`), Skill Radar & Analytics (`FR13`), Guest Trial (`UC01`), UI 2 ภาษา (`NFR07`), และ Admin CMS/Auto DSR/Appeal UIs (`FR34/35/36`) | `FR03`, `FR05-V`, `FR05.1`, `FR06`, `FR07(ขั้นสูง)`, `FR09`, `FR10`, `FR12`, `FR13`, `FR16` + `UC01` + `FR38(Cloud)` + Admin/Bilingual UI |
-| **R3 — เชิงพาณิชย์ Sandbox และพอร์ทัลวิจัย**<br>*(ก.ค. – ก.ย. 2570 · 16 รหัสใหม่)* | ระบบสมาชิก/แพ็กเกจ/ชำระเงิน/Webhook/ใบเสร็จ/ต่ออายุ/คืนเงิน/ตัวชี้วัดธุรกิจ (**ทดสอบผ่าน Payment Gateway Sandbox / Test Mode** สำหรับ `Finance Admin`), และพอร์ทัล `Researcher` พร้อมความยินยอมติดต่อ & Audit Log การส่งออกข้อมูลลดการระบุตัวบุคคล | `FR18`, `FR18.1`, `FR19–FR31` (Sandbox), `FR32.1` |
+| ระยะและกรอบเวลา | ขอบเขตที่ส่งมอบ | รหัสข้อกำหนด (`43 FRs`: `38 Planned + 4 Conditional + 1 Stretch`) |
+|---|---|---|
+| **P0 — การวิจัยและตรวจสอบความเหมาะสม**<br>*(พ.ย. 2569 – ม.ค. 2570)* | ศึกษาผู้ใช้เฉพาะกลุ่ม, กรอบสมรรถนะ `C01–C15`, ทบทวนโดยผู้เชี่ยวชาญ, เตรียมคลัง 50 คำถาม (`10/15/10/15`) + ความรู้อ้างอิง + รูบริก 5 มิติ และคัดเลือกขนาดโมเดล Typhoon 2 ใน **DataHub** | `FR04/08/11/34/37` และหลักฐาน `NFR02` |
+| **R1 — ระบบแกนหลัก Web + Text AI (`Core Committed`)**<br>*(ม.ค. – พ.ค. 2570 · 17 FRs)* | **Responsive Web Only**, บัญชี/5-Role RBAC/โพรไฟล์, ฝึกข้อความ + กันซ้ำพื้นฐาน (`FR07`), ประเมิน **Typhoon 2 (Colab GPU + ngrok)**, หลักฐาน + STAR, ประวัติของตน, Outbox/BullMQ, PDPA DSR & Audit, และ Daily/Session Quota Guard + Token/Latency Ledger (`FR38` R1) | `FR01/02/04/05/07(พื้นฐาน)/08/11/14/15/17/32/33/34/35/36/37/38(R1)` *(17 FRs)* |
+| **R2 — AI ขั้นสูง และ Cloud (`Planned`) + เสียง (`Conditional`)**<br>*(พ.ค. – ก.ค. 2570 · 5 Planned + 4 Conditional Voice + ขยาย R1 & UI)* | **R2 Planned Enhancement (5 FRs ใหม่ + ขยาย):** ย้าย AI สู่ **Cloud GPU (`FR38` Monetary Budget)**, หลายระดับความยาก (`FR03`), จับเวลา (`FR06`), กันซ้ำขั้นสูง (`FR07`), ไวยากรณ์อังกฤษ (`FR09`), ตัวอย่างคำตอบ (`FR12`), Skill Radar & Analytics (`FR13`), Guest Trial (`UC01`), UI 2 ภาษา (`NFR07`), และ Admin CMS/Auto DSR/Appeal UIs (`FR34/35/36`)<br>**R2 Conditional Enhancement — Voice (4 FRs ใหม่ · เปิดใช้เมื่อผ่าน Voice Readiness Gate):** เสียง/STT (`FR05-V`), ยินยอมเก็บเสียง (`FR05.1`), ตัวชี้วัดการพูด (`FR10`), และสลับโหมด Voice/Mixed (`FR16` — *โหมด Text คงเป็น Core Committed*) | **Planned (5):** `FR03, FR06, FR09, FR12, FR13` + ขยาย `FR07/34/35/36/38/UC01/NFR07`<br>**Conditional Voice (4):** `FR05-V, FR05.1, FR10, FR16(Voice/Mixed)` *(เปิดใช้ตาม Voice Readiness Gate)* |
+| **R3 — เชิงพาณิชย์ Sandbox และพอร์ทัลวิจัย (`Planned`)**<br>*(ก.ค. – ก.ย. 2570 · 16 FRs)* | ระบบสมาชิก/แพ็กเกจ/ชำระเงิน/Webhook/ใบเสร็จ/ต่ออายุ/คืนเงิน/ตัวชี้วัดธุรกิจ (**ทดสอบผ่าน Payment Gateway Sandbox / Test Mode** สำหรับ `Finance Admin`), และพอร์ทัล `Researcher` พร้อมความยินยอมติดต่อ & Audit Log การส่งออกข้อมูลลดการระบุตัวบุคคล | `FR18`, `FR18.1`, `FR19–FR31` (Sandbox), `FR32.1` *(16 FRs)* |
 | **ส่วนเสริม Stretch Bonus (`OD-02`)**<br>*(ทำต่อเฉพาะเมื่อ R1–R3 + วิจัยเสร็จและเหลือเวลา)* | **แอปพลิเคชันมือถือแบบเนทีฟ (`FR15-M`)** เชื่อมต่อ Shared REST API เดิมสำหรับ Registered User เลื่อนออกจากข้อผูกพันหลัก 1 ปีตามมติ `OD-02` แทนที่ `D-M01` | `FR15-M` (1 รายการเท่านั้น) |
-| **นอกขอบเขต (Out of Scope)** | งานทั่วไปที่ไม่เกี่ยวข้อง, การสัมภาษณ์เข้าศึกษา/ทุน/วีซ่า, ประเมินเกรด, คัดเลือกบุคลากรอัตโนมัติ, อนุมานบุคลิกภาพ/ความมั่นใจ และ **การรับชำระเงินจริงเชิงพาณิชย์ (Production Live Merchant)** | เก็บหลักฐานอ้างอิง Gate A เดิม |
-
-**หลักการนับตามรหัสที่ส่งมอบครั้งแรก (First-Delivery Counting Rule):** ทีมยึดการนับหนึ่งรหัสต่อหนึ่งระยะแรกที่ส่งมอบจริง (ไม่นับซ้ำเมื่อขยายต่อในระยะถัดไป) ได้แก่ R1 ส่งมอบ **17 รหัส**; R2 เพิ่ม **9 รหัสใหม่** (`FR03, FR05-V, FR05.1, FR06, FR09, FR10, FR12, FR13, FR16`) ขณะที่ `FR07` (กันซ้ำขั้นสูง), `FR34/35/36` (Admin CMS/DSR/Appeal UI), `FR38` (Cloud Monetary Budget), `UC01` (Guest Trial) และ `NFR07` (UI 2 ภาษา) เป็นการต่อยอดรหัสจาก R1; R3 เพิ่ม **16 รหัสใหม่** (`FR18, FR18.1, FR32.1` และ `FR19–FR31`) รวมยอดสะสมในแผน 1 ปีเป็น **`17 + 9 + 16 = 42 FRs`** และรวม **`FR15-M` (1 รหัส)** เป็น **`43 FRs`**
+| **นอกขอบเขตและ Proposed Future Features** | งานทั่วไปที่ไม่เกี่ยวข้อง, สัมภาษณ์เข้าศึกษา/ทุน/วีซ่า, ประเมินเกรด, คัดเลือกบุคลากรอัตโนมัติ, อนุมานบุคลิกภาพ/ความมั่นใจ และรับชำระเงินจริง; *แนวคิดต่อยอดในอนาคต (Proposed Future Features — ยังไม่อนุมัติ): Real-Time AI Voice, Advanced Voice Interaction, Multimodal, Video, Multi-Job* | เก็บหลักฐานอ้างอิง Gate A เดิม + `CR-001` |
+
+**หลักการนับตามรหัสที่ส่งมอบครั้งแรก (First-Delivery Counting Rule & CR-001 Commitment):** ทีมยึดการนับหนึ่งรหัสต่อหนึ่งระยะแรกที่ส่งมอบจริง (ไม่นับซ้ำเมื่อขยายต่อในระยะถัดไป) ได้แก่ R1 Core Committed **17 FRs**; R2 เพิ่ม **9 FRs ใหม่** แยกเป็น **Planned Enhancement 5 FRs** (`FR03, FR06, FR09, FR12, FR13`) และ **Conditional Enhancement (Voice) 4 FRs** (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed]`) ขณะที่ `FR07` (กันซ้ำขั้นสูง), `FR34/35/36` (Admin CMS/DSR/Appeal UI), `FR38` (Cloud Monetary Budget), `UC01` (Guest Trial) และ `NFR07` (UI 2 ภาษา) เป็นการต่อยอดรหัสจาก R1; R3 Planned **16 FRs** (`FR18, FR18.1, FR32.1` และ `FR19–FR31`) รวมยอด Requirement Inventory ในแผน 1 ปี = **`42 FRs`** แบ่งเป็น **Planned Delivery = `38 FRs` (`17 + 5 + 16`)**, **Conditional Voice = `4 FRs`**, **Maximum Delivery with Activated Voice = `42 FRs`** และรวม **`FR15-M` (1 รหัส)** เป็น **`43 FRs`**
 
 ### 1.1 ตารางแมปความครอบคลุมรายระยะ (FR / NFR / RBAC / Test Cases)
 
-| มิติที่ส่งมอบ | R1 — Core Web & Text AI | R2 — Voice, Cloud & Advanced UX | R3 — Commercial Sandbox & Research | Stretch Bonus (`OD-02`) |
+| มิติที่ส่งมอบ | R1 — Core Web & Text AI | R2 — Planned Cloud/UX & Conditional Voice (`CR-001`) | R3 — Commercial Sandbox & Research | Stretch Bonus (`OD-02`) |
 |---|---|---|---|---|
-| **รหัส FR ใหม่ / ขยาย** | `17` ใหม่: `FR01/02/04/05/07(P)/08/11/14/15/17/32/33/34/35/36/37/38(R1)` | `9` ใหม่ (`FR03/05-V/05.1/06/09/10/12/13/16`) + ขยาย `FR07/34/35/36/38/UC01` | `16` ใหม่ (`FR18/18.1/19–31/32.1`) | `1` ใหม่ (`FR15-M` Native Mobile) |
-| **ข้อกำหนด NFR ที่เปิดใช้** | `NFR01–09, NFR12, NFR19–24` (WCAG 2.2 AA, Prompt Security, Ledger, RPO/RTO) | ขยาย `NFR04/06` (Cloud SLA & Budget), `NFR07` (Bilingual UI), `NFR18` (Audio Isolation) | `NFR10/11/13/14/15/16` (Sandbox Security/Webhook/Audit) + `NFR17` (Research DP/Privacy) | การทดสอบ Native Mobile UX/Auth |
-| **บทบาท RBAC ที่เปิดใช้งานจริง** | `Registered User`, `System Admin` (ปิด `UC01`, ปฏิเสธ `Finance` & `Researcher`) | เปิด `Guest` (`UC01` ภายใต้ Rate Limit), ขยายสิทธิ์ Admin CMS/Appeal | เปิด `Finance Admin` (Sandbox Only) และ `Researcher` (พอร์ทัลลดระบุตัวบุคคล) | Registered User บนแอปเนทีฟ |
-| **ชุดกรณีทดสอบที่ใช้อ้างอิง** | `TC-001`–`TC-024`, `AI-C01`, `LANG-C01`, `PERF-C01`, `OPS-C01`, `PRIV-C01`, `UX-C01`, `DATA-C01`, `GOV-C01` | `R2-01`–`R2-05` + **Regression R1 ครบชุด** | `R3-01`–`R3-04` + `TC-025` (A/B/C) + SUS + **Regression R1–R2** | E2E Native Mobile *(ถ้าเปิดทำ)* |
-| **เกณฑ์ปิดระยะ (Gate Exit)** | **Gate R1 (พ.ค. 70):** ฝึกข้อความ + ประเมิน + ประวัติ + DSR + Quota Colab เสถียร | **Gate R2 (ก.ค. 70):** Cloud GPU Adapter + STT/Voice + Skill Radar + Budget ผ่านเกณฑ์ | **Gate R3 (ก.ย. 70):** Sandbox Checkout/Webhook/Refund + Researcher Portal + จบ A/B/C & SUS | ทำเฉพาะหลังผ่าน Gate R3 และอนุมัติ |
+| **รหัส FR ใหม่ / ขยาย** | `17` Core: `FR01/02/04/05/07(P)/08/11/14/15/17/32/33/34/35/36/37/38(R1)` | **Planned (`5`):** `FR03/06/09/12/13` + ขยาย `FR07/34/35/36/38/UC01`<br>**Conditional Voice (`4`):** `FR05-V/05.1/10/16(Voice/Mixed)` | `16` Planned (`FR18/18.1/19–31/32.1`) | `1` ใหม่ (`FR15-M` Native Mobile) |
+| **ข้อกำหนด NFR ที่เปิดใช้** | `NFR01–09, NFR12, NFR19–24` (WCAG 2.2 AA, Prompt Security, Ledger, RPO/RTO) | ขยาย `NFR04/06` (Cloud SLA & Budget), `NFR07` (Bilingual UI); **Conditional:** `NFR18` (Audio Isolation — เฉพาะเมื่อเปิด Voice) | `NFR10/11/13/14/15/16` (Sandbox Security/Webhook/Audit) + `NFR17` (Research DP/Privacy) | การทดสอบ Native Mobile UX/Auth |
+| **บทบาท RBAC ที่เปิดใช้งานจริง** | `Registered User`, `System Admin` (ปิด `UC01`, ปฏิเสธ `Finance`, `Researcher` และเส้นทาง Voice) | เปิด `Guest` (`UC01` ภายใต้ Rate Limit), ขยายสิทธิ์ Admin CMS/Appeal; สิทธิ์ Voice เปิดเฉพาะเมื่อผ่าน Voice Readiness Gate | เปิด `Finance Admin` (Sandbox Only) และ `Researcher` (พอร์ทัลลดระบุตัวบุคคล) | Registered User บนแอปเนทีฟ |
+| **ชุดกรณีทดสอบที่ใช้อ้างอิง** | `TC-001`–`TC-024`, `AI-C01`, `LANG-C01`, `PERF-C01`, `OPS-C01`, `PRIV-C01`, `UX-C01`, `DATA-C01`, `GOV-C01` | `R2-02`–`R2-05` + **Regression R1 ครบชุด** + `TC-004` (Deny Voice เมื่อปิด); **`R2-01` Conditional (รันเมื่อ Activate Voice)** | `R3-01`–`R3-04` + `TC-025` (A/B/C) + SUS + **Regression R1 + R2 Planned** *(+ R2 Voice เฉพาะเมื่อเปิดใช้)* | E2E Native Mobile *(ถ้าเปิดทำ)* |
+| **เกณฑ์ปิดระยะ (Gate Exit)** | **Gate R1 (พ.ค. 70):** ฝึกข้อความ + ประเมิน + ประวัติ + DSR + Quota Colab เสถียร | **Gate R2 (ก.ค. 70):** Cloud GPU Adapter + Skill Radar + Budget + R2 Planned ผ่านเกณฑ์; *(Voice ตรวจแยกตาม **Voice Readiness Gate** และไม่บล็อกการขึ้น R3 หาก `NO-GO`)* | **Gate R3 (ก.ย. 70):** Sandbox Checkout/Webhook/Refund + Researcher Portal + จบ A/B/C & SUS | ทำเฉพาะหลังผ่าน Gate R3 และอนุมัติ |
 
 ### 1.2 ขอบเขตเชิงปฏิบัติการของ DataHub (`AOD-09`), Payment Sandbox และ Stretch Bonus
@@ -56,11 +56,14 @@
 - **เกณฑ์ผ่าน Gate R1 (พ.ค. 2570):** สาธิตวงจรฝึกข้อความครบตั้งแต่ต้นจนจบ, ผ่าน `TC-001`–`TC-024`, `AI-C01`, `PRIV-C01`, `GOV-C01`, `OPS-C01` ในสถานะทดสอบจริง และมีแผนตรึงรุ่นโมเดลสำหรับวิจัย
 
-### 2.3 ระยะ R2 — Cloud GPU, เสียง/STT และ UX ขั้นสูง (พ.ค. – ก.ค. 2570 · 9 รหัสใหม่ + ขยาย R1)
+### 2.3 ระยะ R2 — Cloud GPU, UX ขั้นสูง (`Planned`) และระบบเสียง/STT (`Conditional Voice`) (พ.ค. – ก.ค. 2570)
 - **เงื่อนไขเข้าสู่ระยะ:** **ผ่าน `Gate R1`** พร้อมผล Regression R1 และไม่มีข้อบกพร่องวิกฤต (S1) ค้างอยู่
-- **หลักประกันส่งมอบ:**
+- **หลักประกันส่งมอบ (R2 Planned Enhancement — 5 FRs ใหม่ + ขยาย R1):**
   - ย้ายการประมวลผลจาก Colab GPU สู่ **Cloud GPU ผ่าน Inference Adapter** และเปิดใช้ `FR38` **Monetary Budget Reservation & Reconciliation** (กันงบก่อนเรียก, ตัดยอดหลังจบ, สถานะ Unknown สำหรับงานค้าง)
-  - เปิดระบบเสียงและ STT (`FR05-V/05.1/10/16`): ผู้ใช้เลือก Text/Voice/Mixed, ตรวจสอบและยืนยันคำถอดเสียงก่อนประเมิน, นับ WPM/จังหวะหยุด/คำฟุ่มเฟือยโดย **ห้ามอนุมานบุคลิกภาพ**, และเก็บไฟล์เสียงใน **Private Object Storage (`NFR18`)** พร้อมสิทธิ์ปฏิเสธ/ลบอัตโนมัติตาม TTL
   - เปิดระบบหลายระดับความยาก (`FR03`), จับเวลา (`FR06` รองรับคีย์บอร์ด WCAG 2.2 AA), กันซ้ำขั้นสูง (`FR07`), ตรวจไวยากรณ์อังกฤษพื้นฐานแยกจากคะแนนเนื้อหา (`FR09`), ตัวอย่างคำตอบอ้างอิงหลังส่ง (`FR12`), **Skill Radar & Analytics (`FR13`)**, Guest Trial ภายใต้ Rate Limit (`UC01`), UI 2 ภาษาเต็มรูปแบบ (`NFR07`) และ Admin CMS/DSR/Appeal UI (`FR34/35/36`)
-- **เกณฑ์ผ่าน Gate R2 (ก.ค. 2570):** ผ่าน `R2-01`–`R2-05` + **Regression R1 100%**, ตรวจการลบไฟล์เสียงและหลักฐานการกันงบ Cloud ไม่เกินเพดาน
+- **ส่วนเสริมที่มีเงื่อนไข (R2 Conditional Enhancement — Voice: `FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`):**
+  - *ไม่ผูกพันการส่งมอบโดยอัตโนมัติ;* จะเริ่มพัฒนาและเปิดใช้งานได้ **เฉพาะเมื่อผ่าน `Voice Readiness Gate` (`VG-01`–`VG-08`) และได้รับอนุมัติ (`GO` หรือ `PARTIAL GO`)** เท่านั้น
+  - **กฎแยกเงื่อนไข `FR16`:** โหมด Text (`FR05` / Text Default) ยังคงเป็น Core Committed และพร้อมใช้งานเสมอ (Text Fallback) แม้ Voice ถูกปิดหรือเลื่อน
+  - เมื่อเปิดใช้งาน Voice: ผู้ใช้เลือก Text/Voice/Mixed (`FR16`), ตรวจสอบและยืนยันคำถอดเสียงก่อนประเมิน (`FR05-V`), นับ WPM/จังหวะหยุด/คำฟุ่มเฟือยโดย **ห้ามอนุมานบุคลิกภาพ** (`FR10` คงใน R2 Conditional Inventory ตามเดิม), และเก็บไฟล์เสียงใน **Private Object Storage (`NFR18`)** พร้อมสิทธิ์ปฏิเสธ/ลบอัตโนมัติตาม TTL (`FR05.1`)
+- **เกณฑ์ผ่าน Gate R2 (ก.ค. 2570):** ผ่าน `R2-02`–`R2-05` + **Regression R1 100%** + หลักฐานการกันงบ Cloud ไม่เกินเพดาน *(ส่วน `R2-01` และ Audio TTL Check ตรวจเฉพาะเมื่อได้รับอนุมัติ Activate Voice แล้ว; กรณี Voice `NO-GO` ให้คง `TC-004` Deny Check และเดินหน้าสู่ R3 ได้ตามปกติ)*
 
 ### 2.4 ระยะ R3 — เชิงพาณิชย์ Sandbox และพอร์ทัลวิจัย (ก.ค. – ก.ย. 2570 · 16 รหัสใหม่)
@@ -106,7 +109,11 @@
     GP0 --> R1["R1 แกนหลัก Web + Colab GPU<br/>(17 FRs · ม.ค. - พ.ค. 70)"]
     R1 --> GR1{"Gate R1<br/>พ.ค. 70"}
-    GR1 -->|ผ่าน| R2["R2 Cloud GPU + เสียง STT + UX<br/>(9 ใหม่ + ขยาย · พ.ค. - ก.ค. 70)"]
+    GR1 -->|ผ่าน| R2["R2 Planned Cloud GPU + UX<br/>(5 ใหม่ + ขยาย · พ.ค. - ก.ค. 70)"]
     GR1 -->|ไม่ผ่าน| FIX1["แก้จุดบกพร่อง R1<br/>ก่อนเปิด R2"] --> GR1
+    GR1 -.-> VRG{"Voice Readiness Gate<br/>(VG-01..VG-08)"}
+    VRG -.->|"GO / PARTIAL GO"| R2V["R2 Conditional Voice<br/>(FR05-V/05.1/10/16 · NFR18)"]
+    VRG -.->|"NO-GO"| DEFV["เลื่อน Voice ไป Future Release<br/>(ไม่กระทบ Gate R2/R3 & RQ)"]
     R2 --> GR2{"Gate R2<br/>ก.ค. 70"}
+    R2V -.->|"เมื่อ Activated"| GR2
     GR2 -->|ผ่าน| R3["R3 Billing Sandbox + พอร์ทัลวิจัย<br/>(16 ใหม่ · ก.ค. - ก.ย. 70)"]
     GR2 -->|ปรับลด| TRIM["พักฟีเจอร์เสริมที่ไม่กระทบ RQ<br/>เพื่อรักษางานวิจัย"] --> R3
@@ -126,6 +133,6 @@
 | **ก.พ. – มี.ค. 2570** | สร้างโครง R1 Core & AI Worker | Auth/RBAC, โพรไฟล์, Session/Outbox/BullMQ, FastAPI + Typhoon 2 (Colab+ngrok), Quota Guard, Audit/DSR |
 | **เม.ย. – พ.ค. 2570** | บูรณาการ R1 + **Gate R1** | ผ่านชุดทดสอบ R1 (`TC-001`–`024` + Extended Cases), พร้อมใช้งานทดสอบ Usability / วิจัย |
-| **พ.ค. – มิ.ย. 2570** | พัฒนา R2 Cloud, เสียง & Analytics | Inference Adapter (Cloud GPU), `FR38` Monetary Budget, STT (`FR05-V/10`), Skill Radar (`FR13`), `FR03/06/09/12/16`, UI 2 ภาษา |
-| **ก.ค. 2570** | บูรณาการ R2 + **Gate R2** + เริ่มวิจัย | ผ่าน `R2-01`–`05` + Regression R1; ตรึงชุดประเมิน Held-out และเริ่มเก็บ Blind Rating + SUS |
+| **พ.ค. – มิ.ย. 2570** | พัฒนา R2 Cloud & Analytics + ประเมิน **Voice Readiness Gate** | Inference Adapter (Cloud GPU), `FR38` Monetary Budget, Skill Radar (`FR13`), `FR03/06/09/12`, UI 2 ภาษา *(+ STT `FR05-V/10` เฉพาะเมื่อผ่าน `VG-01`–`VG-08` และได้รับอนุมัติ)* |
+| **ก.ค. 2570** | บูรณาการ R2 + **Gate R2** + เริ่มวิจัย | ผ่าน `R2-02`–`05` (`+ R2-01` ถ้าเปิด Voice) + Regression R1; ตรึงชุดประเมิน Held-out และเริ่มเก็บ Blind Rating + SUS |
 | **ก.ค. – ส.ค. 2570** | พัฒนา R3 Sandbox & พอร์ทัลวิจัย | แพ็กเกจ (`FR19–21/30`), Checkout/Webhook/Refund Sandbox (`FR22–29/31`), Researcher Portal (`FR18/18.1/32.1`), รัน A/B/C (`TC-025`) |
 | **ก.ย. 2570** | บูรณาการ R3 + **Gate R3** + ปิดงานวิจัย | ผ่าน `R3-01`–`04` + Regression R1–R2, ปิดวิเคราะห์สถิติ RQ1–RQ3 และ SUS *(พิจารณา `FR15-M` เฉพาะถ้างานทั้งหมดเสร็จก่อนกำหนด)* |
@@ -136,9 +143,9 @@
 | สมาชิกทีมและบทบาท | โฟกัสระยะ P0 & R1 | โฟกัสระยะ R2 | โฟกัสระยะ R3 & วิจัยจบ |
 |---|---|---|---|
-| **นรงศ์ศักดิ์ (`674259009`)**<br>*PM & Tech Lead (AI & DevOps)* | คุม Gate P0/R1, สถาปัตยกรรม Backend/AI PR Review, FastAPI + 5-Dim Rubric (`FR08/11`), Typhoon 2 (Colab+ngrok), DataHub Eval, DevOps (`OPS-C01/PERF-C01`) | คุม Gate R2, ย้าย Inference Adapter สู่ Cloud GPU, พัฒนา STT/Speech Metrics (`FR05-V/10`) และ English Grammar (`FR09`) | คุม Gate R3, รันการทดลองเทียบผล A/B/C (`TC-025`) บน Held-out, สรุปผลสถาปัตยกรรมและต้นทุน Cloud |
-| **สมหมาย (`674259024`)**<br>*Deputy PM & UX/UI / Frontend Lead* | Deputy PM ฝั่ง Product, Frontend PR Review, Design System, Responsive Web หน้าหลัก (`FR15`), WCAG 2.2 AA (`TC-022/UX-C01`) | Voice/Transcript Confirmation UI, Skill Radar & Analytics (`FR13`), Bilingual UI (`NFR07`), Timed UI (`FR06`) | หน้าแพ็กเกจ/ชำระเงิน Sandbox, หน้า Researcher Portal, ปรับแก้ UX จากผล SUS *(และนำ `FR15-M` ถ้าเวลาเหลือ)* |
-| **กิติกร (`674259003`)**<br>*Fullstack: Auth, Governance & Portal* | Auth/RBAC/IDOR, Profile (`FR01/02`), PDPA DSR (`FR17/35`), Audit (`FR32`), History (`FR14`), QBank 50 ข้อ (`FR04/34`) + UI Support + Docker Backup | Audio Retention & Deletion (`FR05.1`), Admin CMS & DSR/Appeal UI Backend (`FR34/35/36`), Guest Trial (`UC01`), Multi-difficulty (`FR03`), Sample Answer (`FR12`) | Researcher Portal & Contact Consent (`FR18/18.1`), Audit ส่งออกข้อมูลวิจัย (`FR32.1`), Package Catalog & Versioning (`FR19/21/30`) + UI Support |
-| **จิรเมธ (`674259004`)**<br>*Fullstack: Interview Engine & Sandbox Billing* | Session Config (`FR37`), Basic Anti-dup (`FR07`), Answer & Idempotency (`FR05`), Outbox/BullMQ (`FR33`), Retry/Appeal (`FR36`), R1 Quota Guard (`FR38`) + UI Support | Timed Mode (`FR06`), Advanced Anti-dup (`FR07`), Mode Switch (`FR16`), Appeal Queue (`FR36`), Cloud Monetary Budget & Reconciliation (`FR38` R2) | Package Entitlement (`FR20`), Checkout/Webhook HMAC/Receipt/Auto-Renew/Refund Separation/Metrics ใน Payment Sandbox (`FR22–29/31`) + UI Support |
-| **ณัฐพล (`674259006`)**<br>*BA, QA, Data Curator & Docs* | คุม `FR/NFR/RBAC` & `RTM`, ประสานสำรวจ P0 และผู้เชี่ยวชาญ, เตรียม QBank 50 ข้อ & DataHub Dataset (`DATA-C01`), QA R1 (`TC-001`–`024`) | ดูแล Risk Log & Gate R2, รัน Regression R1 + ทดสอบ R2 (`R2-01`–`05`), เตรียมซองข้อสอบปกปิดตัวตนให้ผู้เชี่ยวชาญ Blind Rating | รัน Regression R1–R2 + ทดสอบ Payment Sandbox & Researcher Portal (`R3-01`–`04`), เก็บผล SUS, ปิดหลักฐาน `RTM` และจัดทำเล่มเอกสาร |
+| **นรงศ์ศักดิ์ (`674259009`)**<br>*PM & Tech Lead (AI & DevOps)* | คุม Gate P0/R1, สถาปัตยกรรม Backend/AI PR Review, FastAPI + 5-Dim Rubric (`FR08/11`), Typhoon 2 (Colab+ngrok), DataHub Eval, DevOps (`OPS-C01/PERF-C01`) | คุม Gate R2 & **Voice Readiness Gate**, ย้าย Inference Adapter สู่ Cloud GPU, พัฒนา `FR09` *(และ STT/Speech Metrics `FR05-V/10` เฉพาะเมื่อ Gate `GO`)* | คุม Gate R3, รันการทดลองเทียบผล A/B/C (`TC-025`) บน Held-out, สรุปผลสถาปัตยกรรมและต้นทุน Cloud |
+| **สมหมาย (`674259024`)**<br>*Deputy PM & UX/UI / Frontend Lead* | Deputy PM ฝั่ง Product, Frontend PR Review, Design System, Responsive Web หน้าหลัก (`FR15`), WCAG 2.2 AA (`TC-022/UX-C01`) | Skill Radar & Analytics (`FR13`), Bilingual UI (`NFR07`), Timed UI (`FR06`) *(และ Voice/Transcript Confirmation UI เฉพาะเมื่อ Gate `GO`)* | หน้าแพ็กเกจ/ชำระเงิน Sandbox, หน้า Researcher Portal, ปรับแก้ UX จากผล SUS *(และนำ `FR15-M` ถ้าเวลาเหลือ)* |
+| **กิติกร (`674259003`)**<br>*Fullstack: Auth, Governance & Portal* | Auth/RBAC/IDOR, Profile (`FR01/02`), PDPA DSR (`FR17/35`), Audit (`FR32`), History (`FR14`), QBank 50 ข้อ (`FR04/34`) + UI Support + Docker Backup | Admin CMS & DSR/Appeal UI Backend (`FR34/35/36`), Guest Trial (`UC01`), Multi-difficulty (`FR03`), Sample Answer (`FR12`) *(และ Audio Retention `FR05.1` เฉพาะเมื่อ Gate `GO`)* | Researcher Portal & Contact Consent (`FR18/18.1`), Audit ส่งออกข้อมูลวิจัย (`FR32.1`), Package Catalog & Versioning (`FR19/21/30`) + UI Support |
+| **จิรเมธ (`674259004`)**<br>*Fullstack: Interview Engine & Sandbox Billing* | Session Config (`FR37`), Basic Anti-dup (`FR07`), Answer & Idempotency (`FR05`), Outbox/BullMQ (`FR33`), Retry/Appeal (`FR36`), R1 Quota Guard (`FR38`) + UI Support | Timed Mode (`FR06`), Advanced Anti-dup (`FR07`), Appeal Queue (`FR36`), Cloud Monetary Budget & Reconciliation (`FR38` R2) *(และ `FR16` Voice/Mixed เฉพาะเมื่อ Gate `GO`)* | Package Entitlement (`FR20`), Checkout/Webhook HMAC/Receipt/Auto-Renew/Refund Separation/Metrics ใน Payment Sandbox (`FR22–29/31`) + UI Support |
+| **ณัฐพล (`674259006`)**<br>*BA, QA, Data Curator & Docs* | คุม `FR/NFR/RBAC` & `RTM`, ประสานสำรวจ P0 และผู้เชี่ยวชาญ, เตรียม QBank 50 ข้อ & DataHub Dataset (`DATA-C01`), QA R1 (`TC-001`–`024`) | ดูแล Risk Log & Gate R2, รัน Regression R1 + ทดสอบ R2 (`R2-02`–`05` + `R2-01` เมื่อ Gate `GO`), เตรียมซองข้อสอบปกปิดตัวตนให้ผู้เชี่ยวชาญ Blind Rating | รัน Regression R1–R2 + ทดสอบ Payment Sandbox & Researcher Portal (`R3-01`–`04`), เก็บผล SUS, ปิดหลักฐาน `RTM` และจัดทำเล่มเอกสาร |
 
 ### 4.3 บันไดปรับลดขอบเขตเมื่อทรัพยากรหรือเวลาไม่เพียงพอ (`AOD-08` Contingency Ladder)
@@ -147,7 +154,14 @@
 
 1. **ขั้นที่ 1 — พัก Stretch Bonus ทันที:** ระงับ `FR15-M` (Native Mobile) โดยอัตโนมัติโดยไม่ถือเป็นการผิดแผน 1 ปี (`OD-02`)
-2. **ขั้นที่ 2 — ลดความซับซ้อนส่วนเสริมที่ไม่กระทบคำถามวิจัยใน R3:** คงแกน Payment Sandbox (`FR19–25, 27`) และ Researcher Audit (`FR18, 18.1, 32.1`) แต่ปรับลดรายงาน Dashboard เสริม (`FR31`) หรือ Auto-Renew UI เชิงลึกเป็น Flow มาตรฐาน
-3. **ขั้นที่ 3 — ปิด Feature Flag ส่วนขยาย R2 ที่เป็นภาระเกินกำลัง:** หาก STT หรือ Bilingual UI ยังไม่เสถียรพอสำหรับช่วงเก็บข้อมูลวิจัย ให้คงการเก็บข้อมูลวิจัย A/B/C บนระบบข้อความ R1/Cloud ที่ผ่านการตรวจแล้ว และทำ R2 ส่วนที่เหลือในรอบถัดไป
+2. **ขั้นที่ 2 — คง Voice เป็น `NO-GO` ตาม Voice Readiness Gate (`CR-001`):** หากไม่ผ่านเกณฑ์ `VG-01`–`VG-08` หรือ STT ยังไม่เสถียรพอสำหรับบริบทไทย/ศัพท์เทคนิค ให้เลื่อน `FR05-V, FR05.1, FR10, FR16(Voice/Mixed), NFR18` ไป Future Release โดยปิด Feature Flag และคงโหมดข้อความ (`Text Fallback`) ไว้ 100% เพื่อไม่กระทบ `Gate R2`, `R3` และงานวิจัย A/B/C
+3. **ขั้นที่ 3 — ลดความซับซ้อนส่วนเสริมที่ไม่กระทบคำถามวิจัยใน R2/R3:** คงแกน Payment Sandbox (`FR19–25, 27`) และ Researcher Audit (`FR18, 18.1, 32.1`) แต่ปรับลดรายงาน Dashboard เสริม (`FR31`), Auto-Renew UI เชิงลึก หรือ Bilingual UI เต็มรูปแบบเป็น Flow มาตรฐานเพื่อคุ้มครองกำหนดเวลาวิจัย
 4. **ขั้นที่ 4 — แนวป้องกันสุดท้าย (Non-Negotiable Core):** ห้ามลดทอน `P0 + R1 Core (17 FRs)`, ระบบ PDPA/RBAC/Audit, การตรวจ Blind Rating ของผู้เชี่ยวชาญ, และการเปรียบเทียบ A/B/C (`TC-025`)
+
+### 4.4 เกณฑ์ความพร้อมระบบเสียง 2 ระดับ (`Voice Readiness Gate` — `PROPOSED CRITERIA`)
+
+ภายใต้ `CR-001` การนำ Conditional Voice (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`) เข้าสู่การพัฒนาและเปิดใช้งานจริงต้องผ่านด่าน 2 ระดับ (เกณฑ์ทั้งหมดเป็น `PROPOSED — PENDING APPROVAL` โดยไม่กำหนดค่า MAE/ICC/WER/CER ใหม่โดยไม่มีหลักฐานและการอนุมัติ):
+1. **Development Authorization Gate (ก่อนนำ Voice เข้า R2 Sprint):** ตรวจ 8 เกณฑ์ (`VG-01` R1 Core ผ่าน Acceptance Test, `VG-02` AI Eval ผ่านเกณฑ์คุณภาพที่อนุมัติ, `VG-03` มีหลักฐานตรวจร่วมกับผู้เชี่ยวชาญตามแผนวิจัย, `VG-04` ไม่มี Critical Defect `S1` บนระบบหลัก, `VG-05` STT ผ่านการประเมินความเป็นไปได้ TH/EN/ศัพท์เทคนิค, `VG-06` มีมาตรการ Security/Privacy/Audio Retention/Deletion, `VG-07` มีเวลา บุคลากร งบ และโครงสร้างพื้นฐานพอ, `VG-08` ได้รับอนุมัติอย่างเป็นทางการ)
+2. **Release Acceptance Gate (ก่อนเปิดให้ผู้ใช้ใช้งาน Voice จริง):** ผ่าน `R2-01` ครบชุด, ยืนยัน Audio ACL/TTL Deletion (`FR05.1`, `NFR18`), ผ่าน 100% R1 Text Regression, ผ่าน `FR38` Cloud Budget Guard และได้รับ Release Sign-off
+- **ผลตัดสิน Gate:** **`GO`** (เข้าพัฒนา R2) · **`NO-GO`** (เลื่อน Voice ไป Future Release โดยดำเนินงานหลักต่อ) · **`PARTIAL GO`** (เปิดเฉพาะส่วนย่อยพร้อมระบุ Requirements, Dependencies, Security และ Acceptance Criteria ครบถ้วนและได้รับอนุมัติ)
 
 <a id="5-gono-go-and-ownership"></a>
@@ -166,5 +180,5 @@
 | **สิ้น P0 (Gate P0)** | BA/QA ส่งตารางสมรรถนะต่อตัวคำถาม 50 ข้อและสถานะทบทวน; PM ส่งผลคัดเลือกขนาดโมเดล Typhoon 2 จาก DataHub พร้อมเอกสาร IRB/ความยินยอม (`AOD-07`) | ห้ามเผยแพร่คำถามที่ยังไม่ผ่านผู้เชี่ยวชาญ; หากยังขาดสิทธิ์วิจัย ใช้เฉพาะข้อมูลสังเคราะห์ทดสอบระบบ |
 | **Gate R1 (พ.ค. 2570)** | ทีมสาธิตการส่งคำตอบจนเห็นผลและประวัติ, แสดงผลการทดสอบ `TC-001`–`TC-024`, การกันข้ามบัญชี (IDOR), การกู้คืนเมื่อ Colab/ngrok ขัดข้อง และแผนตรึงรุ่นวิจัย | **NO-GO / CONDITIONAL:** คงการทดสอบในวงจำกัด แก้เส้นทางที่ล้มเหลว (S1/S2) และรันซ้ำก่อนเริ่ม R2 |
-| **Gate R2 (ก.ค. 2570)** | ตรวจวงจรเสียง STT และการลบไฟล์อัตโนมัติ (`FR05.1/NFR18`), การกันงบ Cloud (`FR38` R2), การแยก Guest ออกจากสมาชิก (`UC01`) และผล **Regression R1 100%** | ปิด Feature Flag ฟังก์ชันที่ยังควบคุมสิทธิ์หรืองบไม่ได้ บันทึกข้อจำกัดก่อนทบทวนวันเปิด R3 |
+| **Gate R2 (ก.ค. 2570)** | ตรวจการกันงบ Cloud (`FR38` R2), การแยก Guest ออกจากสมาชิก (`UC01`), ผล R2 Planned (`R2-02`–`05`) และ **Regression R1 100%** *(รวมตรวจ `R2-01` และระบบลบเสียง `FR05.1/NFR18` เฉพาะเมื่อผ่าน **Voice Readiness Gate** แล้ว; มิฉะนั้นให้คงหลักฐาน `TC-004` ปิดกั้นเส้นทางเสียง)* | ปิด Feature Flag ฟังก์ชันที่ยังควบคุมสิทธิ์หรืองบไม่ได้; กรณี Voice ไม่พร้อมให้มีมติ `NO-GO` เลื่อนไป Future Release โดยไม่บล็อก R3 |
 | **Gate R3 (ก.ย. 2570)** | กระทบยอด Webhook จำลองกับสิทธิ์แพ็กเกจ, ตรวจแยกผู้อนุมัติคืนเงิน (`FR27`), ตรวจไฟล์ส่งออก Researcher ไม่หลุด PII พร้อมบันทึก `FR32.1`, และผล **Regression R1–R2 100%** | ระงับการส่งออกหรือธุรกรรม Sandbox ที่มีข้อบกพร่อง คงหลักฐาน Audit และเปิดรายการแก้ไขทันที |
 | **ปิดงานวิจัยและสอบจบ** | อาจารย์และทีมตรวจผล RQ1–RQ3 (`TC-025` A/B/C, ICC, MAE, Evidence Validity), ผล SUS, จำนวนที่คัดออก และข้อจำกัดตามรุ่นโมเดล | ระบุคำถามที่ยังสรุปไม่ได้อย่างตรงไปตรงมา เลื่อน Stretch Bonus (`FR15-M`) ก่อนลดทอนงานวิจัย |
```

### `InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md`
- **ต้นฉบับที่รักษาไว้:** `01_FINAL_TH/InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md` (635 บรรทัด) → **Candidate:** `InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md` (635 บรรทัด) | **Diff:** `+26 / -26` บรรทัด

```diff
--- baseline/01_FINAL_TH/InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md
+++ 07_CR001_CANDIDATE_TH/InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md
@@ -1,6 +1,6 @@
 <a id="บทที่-1-บทนำ-interviewx-v14-final"></a>
-# บทที่ 1 บทนำ
-
-> **ฉบับขยายเพื่อทบทวน** บันทึกการลงนามวันที่ 27 ธ.ค. 2569 อ้างถึงเอกสารเดิม รายละเอียดที่เพิ่มและเกณฑ์ตรวจรับที่ปรับในฉบับนี้ยังรอการทบทวน ดู [มติและขอบเขตการอนุมัติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md)
+# บทที่ 1 บทนำ (`v1.4 CR-001 CANDIDATE`)
+
+> **ฉบับปรับปรุงภายใต้การควบคุม (`CR-001 CANDIDATE — Text-First, Voice-Ready`)** ปรับแก้เฉพาะจุดจากฉบับ `v1.4 FINAL` ตามคำขอ `CR-001` ที่ได้รับอนุญาตจาก PM & Tech Lead (2026-12-30) **คงวัตถุประสงค์, คำถามวิจัย RQ1–RQ3, และประวัติการลงนามฐาน `27 ธ.ค. 2569` ไว้ครบถ้วน · รอลงนามรับรอง `CR-001` อย่างเป็นทางการ** · ดู [มติและขอบเขตการอนุมัติ](./InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md)
 
 **ชื่อโครงงานที่เสนอ (TH):** การออกแบบและพัฒนาแพลตฟอร์มฝึกสัมภาษณ์แบบข้อความสำหรับผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ระดับพื้นฐาน ด้วยปัญญาประดิษฐ์และการประเมินคำตอบตามเกณฑ์ที่อธิบายผลได้ (InterviewX)
@@ -8,5 +8,5 @@
 **Proposed Project Title (EN):** Design and Development of an AI-Powered Text Interview Practice Platform with Explainable Rubric-Based Evaluation for Fundamental-Level Software Engineer Internship Candidates (InterviewX)
 
-**สถานะเอกสาร** ทีมบันทึกมติ v1.4 เมื่อ 27 ธ.ค. 2569 และอยู่ระหว่างเสนออาจารย์ที่ปรึกษา โครงงานศึกษาการประเมินคำตอบข้อความเป็นหลัก แผนพัฒนาซอฟต์แวร์ครอบคลุม R1–R3 ภายใน 12 เดือน ผลสำรวจเดิม ตัวเลขประมาณการ และเกณฑ์ที่เสนอต้องแยกจากผลทดลองที่จะเก็บภายหลัง
+**สถานะเอกสาร** ทีมบันทึกมติฐาน v1.4 เมื่อ 27 ธ.ค. 2569 และจัดทำฉบับปรับขอบเขตระบบเสียงภายใต้การควบคุม (`CR-001`) อยู่ระหว่างเสนอทีมและอาจารย์ที่ปรึกษา โครงงานศึกษาการประเมินคำตอบข้อความเป็นหลัก (`Text-First, Voice-Ready`) แผนพัฒนาซอฟต์แวร์ครอบคลุม R1–R3 ภายใน 12 เดือน (`38` Planned Delivery + `4` R2 Conditional Voice = `42` Max) ผลสำรวจเดิม ตัวเลขประมาณการ และเกณฑ์ที่เสนอต้องแยกจากผลทดลองที่จะเก็บภายหลัง
 
 **รายวิชา:** โครงการวิจัยด้านวิศวกรรมซอฟต์แวร์ 1 (7153103) สาขาวิชาวิศวกรรมซอฟต์แวร์ คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏนครปฐม ภาคเรียนที่ 2 ปีการศึกษา 2569
@@ -154,5 +154,5 @@
 |---|---|
 | Guest | เข้าถึงหน้าสาธารณะ ประกาศ และสมัคร/เข้าสู่ระบบใน R1; เปิดใช้การทดลองฝึก (`UC01`) ใน **R2** หลังย้ายสู่ Cloud GPU (เพื่อลดความเสี่ยงสแปม Colab GPU ใน R1) |
-| Registered User | R1: โพรไฟล์, ฝึกข้อความ, ผลและประวัติ, ความยินยอม และ DSR/อุทธรณ์; R2: เสียง/STT, จับเวลา, หลายระดับความยาก, ตัวอย่างคำตอบ และ Skill Radar; R3: สมัคร/จัดการแพ็กเกจ (Sandbox) และความยินยอมติดต่อวิจัย (`FR18`) |
+| Registered User | R1: โพรไฟล์, ฝึกข้อความ, ผลและประวัติ, ความยินยอม และ DSR/อุทธรณ์; R2 Planned: จับเวลา, หลายระดับความยาก, ตัวอย่างคำตอบ และ Skill Radar *(R2 Conditional Voice: เสียง/STT/Speech Metrics เปิดใช้เมื่อผ่าน Voice Readiness Gate)*; R3: สมัคร/จัดการแพ็กเกจ (Sandbox) และความยินยอมติดต่อวิจัย (`FR18`) |
 | System Admin | R1: ทบทวน/เผยแพร่/ย้อนรุ่นเนื้อหา, DSR, อุทธรณ์, และอ่านต้นทุน/เปลี่ยนโควตาแยกสิทธิ์; R2: จัดการผ่าน Admin CMS, Auto DSR และ Appeal Queue UI เต็มรูปแบบ (เข้าถึงคำตอบดิบเฉพาะกรณีส่งต่อที่อนุญาต) |
 | Finance Admin | เปิดสิทธิ์ในระยะ **R3** เพื่อจัดการรุ่นแพ็กเกจ, อนุมัติคำขอคืนเงิน และดูตัวชี้วัดธุรกิจ (ทดสอบผ่าน Payment Gateway Sandbox; ปฏิเสธสิทธิ์ใน R1–R2) |
@@ -169,5 +169,5 @@
 | **P0** (พ.ย. 69 – ม.ค. 70) | ศึกษาผู้ใช้เฉพาะกลุ่ม, กรอบสมรรถนะ `C01–C15`, ตรวจโดยผู้เชี่ยวชาญ, เตรียมคลังคำถาม 50 ข้อ + รูบริก 5 มิติ และคัดเลือกขนาด Typhoon 2 ใน **DataHub** |
 | **R1 — ระบบแกนหลัก** (ม.ค. – พ.ค. 70 · 17 FRs) | Responsive Web Only, บัญชี/RBAC/โพรไฟล์, ฝึกข้อความ + กันซ้ำพื้นฐาน (`FR07`), ประเมิน **Typhoon 2 (Colab GPU + ngrok)**, หลักฐาน + STAR, ประวัติของตน, Outbox/BullMQ, PDPA/Audit, และ Daily/Session Quota Guard + Token/Latency Ledger (`FR38` R1) |
-| **R2 — AI ขั้นสูง เสียง และ Cloud** (พ.ค. – ก.ค. 70 · 9 รหัสใหม่ + UI) | ย้าย AI สู่ **Cloud GPU (`FR38` Monetary Budget)**, เสียง/STT & ตัวชี้วัดการพูด (`FR05-V/05.1/10/16`), หลายระดับความยาก (`FR03`), จับเวลา (`FR06`), กันซ้ำขั้นสูง (`FR07`), ไวยากรณ์อังกฤษ (`FR09`), ตัวอย่างคำตอบ (`FR12`), Skill Radar & Analytics (`FR13`), Guest Trial (`UC01`), UI 2 ภาษา (`NFR07`), Admin CMS/DSR/Appeal UIs (`FR34/35/36`) |
+| **R2 — AI ขั้นสูง และ Cloud (`Planned 5`) + เสียง (`Conditional 4`)** (พ.ค. – ก.ค. 70) | **Planned (5 รหัสใหม่ + UI/Cloud):** ย้าย AI สู่ **Cloud GPU (`FR38` Monetary Budget)**, หลายระดับความยาก (`FR03`), จับเวลา (`FR06`), กันซ้ำขั้นสูง (`FR07`), ไวยากรณ์อังกฤษ (`FR09`), ตัวอย่างคำตอบ (`FR12`), Skill Radar & Analytics (`FR13`), Guest Trial (`UC01`), UI 2 ภาษา (`NFR07`), Admin CMS/DSR/Appeal UIs (`FR34/35/36`)<br>**Conditional Enhancement — Voice (4 รหัสใหม่ · เปิดใช้เมื่อผ่าน `Voice Readiness Gate`):** เสียง/STT (`FR05-V`), ยินยอมเก็บเสียง (`FR05.1`), ตัวชี้วัดการพูด (`FR10`), และสลับโหมด Voice/Mixed (`FR16` — *โหมด Text ยังเป็น Core Committed*) |
 | **R3 — เชิงพาณิชย์ Sandbox และพอร์ทัลวิจัย** (ก.ค. – ก.ย. 70 · 16 รหัสใหม่) | ระบบแพ็กเกจ/สิทธิ์/ชำระเงิน/Webhook/ใบเสร็จ/ต่ออายุ/คืนเงิน/ตัวชี้วัด (`FR19–31`) **พัฒนาและทดสอบผ่าน Payment Gateway Sandbox Mode** (Finance Admin), และพอร์ทัล Researcher พร้อมความยินยอมติดต่อ & Audit Log การเข้าถึงข้อมูล (`FR18/18.1/32.1`) |
 | **ส่วนเสริม Stretch Bonus (`OD-02`)** | แอปพลิเคชันมือถือแบบเนทีฟ (**`FR15-M`**) เชื่อมต่อ Shared REST API สำหรับ Registered User *(เลื่อนออกจากข้อผูกพันหลัก 1 ปี; ทำต่อเฉพาะเมื่อ `R1–R3` และงานวิจัยผ่านครบและเหลือเวลา)* |
@@ -176,5 +176,5 @@
 R1 รับคำตอบภาษาไทย ภาษาอังกฤษ หรือแบบผสม ให้ข้อเสนอแนะเป็นภาษาไทยโดยปริยายและคงศัพท์เทคนิคภาษาอังกฤษ ขอบเขตผลภาษาอังกฤษยังอยู่ระหว่างพิจารณาตาม `AOD-04` ผู้ใช้สามารถเรียกดู กรอง และนำรายการออกจากมุมมองประวัติของตน การลบข้อมูลตามคำขอใช้สิทธิเป็นอีกกระบวนงานหนึ่ง การส่งออกประวัติให้ใช้คำขอ `FR35` ตามมติทีม `OD-09/AOD-05` โดยต้องยืนยันรายการฟิลด์และกำหนดเวลาปิดคำขอ ([SRS v1.4 หัวข้อ 2.2, 3.6](InterviewX_SRS_v1.4_CANDIDATE_TH.md#section-3-6) · [กลยุทธ์ส่งมอบ v1.4 หัวข้อ 1–2](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md))
 
-**วิธีนับขอบเขต** นับรหัส FR ตามระยะแรกที่ส่งมอบเพียงครั้งเดียว R1 มี 17 รหัส R2 เพิ่ม 9 รหัส และ R3 เพิ่ม 16 รหัส รวม 42 รหัส เมื่อรวม `FR15-M` ที่อยู่นอกแผนหลักจะตรงกับทะเบียน 43 รหัส งานต่อยอด `FR07` ใน R2 ยังต้องทดสอบ รวมถึงการขยาย `FR34–FR36` และ `FR38` โดยใช้รหัสเดิม
+**วิธีนับขอบเขต** นับรหัส FR ตามระยะแรกที่ส่งมอบเพียงครั้งเดียว R1 มี **17 รหัส** (Core Committed), R2 เพิ่ม **9 รหัส** แบ่งเป็น **Planned 5 รหัส** และ **Conditional Voice 4 รหัส** (ภายใต้ `Voice Readiness Gate` ตาม `CR-001`), และ R3 เพิ่ม **16 รหัส** (Planned) รวม Requirement Inventory ในแผน 1 ปี = **42 รหัส** (แบ่งเป็น **Planned Delivery 38 รหัส** + **Conditional Voice 4 รหัส** = **42 รหัสสูงสุด**) เมื่อรวม `FR15-M` ที่อยู่นอกแผนหลักจะตรงกับทะเบียน 43 รหัส งานต่อยอด `FR07` ใน R2 ยังต้องทดสอบ รวมถึงการขยาย `FR34–FR36` และ `FR38` โดยใช้รหัสเดิม
 
 **ขอบเขตของข้อสรุปวิจัย** ใช้การฝึกข้อความระดับพื้นฐานเป็นเงื่อนไขร่วมของ RQ1–RQ3 แม้ทดลองในช่วงที่ระบบรองรับเสียงแล้ว ต้องระบุรุ่นซอฟต์แวร์และปิดการช่วยตอบระหว่างการเก็บคำตอบ การทดสอบเสียง ระบบสมาชิก และพอร์ทัลวิจัยใช้หลักฐานตรวจรับแยกจากผลประเมินคุณภาพคำตอบ
@@ -320,9 +320,9 @@
 - **แนวทางตรวจรับ & กรณีทดสอบที่วางแผน:** ตรวจบัญชีความพยายาม โควตารายวัน/พร้อมกัน การลองใหม่ และการแยกสิทธิ์ผู้ดูแล (`TC-004/TC-014/TC-015/GOV-C01`)
 
-##### 1.5.1.13 การฝึกด้วยเสียงและการปรับรูปแบบการฝึกใน R2
-
-ผู้ฝึกเลือกโหมดข้อความ เสียง หรือผสม (`FR16`) และเลือกระดับที่มีชุดคำถามผ่านการทบทวนแล้ว (`FR03`) เมื่อใช้เสียง ระบบแสดงข้อความที่ถอดได้ให้ตรวจแก้และยืนยันก่อนประเมิน (`FR05-V`) ผู้ฝึกเลือกแยกได้ว่าจะให้เก็บไฟล์เสียงหลังประมวลผลหรือไม่ (`FR05.1`) หากถอดเสียงล้มเหลว ระบบต้องแจ้งเหตุและให้ผู้ฝึกเลือกส่งข้อความเอง
-
-การฝึกจับเวลา (`FR06`) ต้องแสดงเวลาที่เหลือและรองรับการควบคุมด้วยแป้นพิมพ์ ระบบรายงานจังหวะการพูดและข้อสังเกตทางภาษา (`FR09, FR10`) แยกจากคุณภาพเนื้อหา ผู้ฝึกดูตัวอย่างหลังส่งคำตอบ (`FR12`) และดูสรุปผลรายมิติ (`FR13`) ได้ กราฟต้องบอกจำนวนครั้งที่มีคะแนนใช้ได้ในแต่ละมิติและระบุเมื่อเปลี่ยนรุ่นรูบริกจนเปรียบเทียบข้ามครั้งไม่ได้
+##### 1.5.1.13 การปรับรูปแบบการฝึกตามแผน R2 และส่วนเสริมเสียงแบบมีเงื่อนไข (R2 Planned & Conditional Voice)
+
+ภายใต้ยุทธศาสตร์ `Text-First, Voice-Ready` (`CR-001`) ผู้ฝึกยังคงใช้โหมดข้อความ (`FR05` / `FR16 Text Fallback`) เป็นแกนหลัก และใน R2 Planned สามารถเลือกระดับที่มีชุดคำถามผ่านการทบทวนแล้ว (`FR03`), การฝึกจับเวลา (`FR06`) ที่แสดงเวลาที่เหลือและรองรับการควบคุมด้วยแป้นพิมพ์, ข้อสังเกตไวยากรณ์อังกฤษ (`FR09`) แยกจากคุณภาพเนื้อหา, ตัวอย่างคำตอบหลังส่ง (`FR12`) และสรุปผลรายมิติ (`FR13`) ได้ โดยกราฟต้องบอกจำนวนครั้งที่มีคะแนนใช้ได้ในแต่ละมิติและระบุเมื่อเปลี่ยนรุ่นรูบริกจนเปรียบเทียบข้ามครั้งไม่ได้
+
+สำหรับความสามารถด้านเสียงใน R2 (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed]`) จัดเป็น **`R2 Conditional Enhancement`** ที่ไม่ผูกพันการส่งมอบโดยอัตโนมัติ และจะเริ่มพัฒนา/เปิดใช้เฉพาะเมื่อผ่าน **`Voice Readiness Gate` (`VG-01`–`VG-08`)** และได้รับอนุมัติเท่านั้น (หากไม่ผ่านเกณฑ์ สามารถเลื่อนไป Future Release ได้โดยไม่กระทบ R2 Planned, R3 หรือเกณฑ์สำเร็จของงานวิจัยหลัก) เมื่อได้รับอนุมัติเปิดใช้ ผู้ฝึกจึงเลือกโหมดข้อความ เสียง หรือผสม (`FR16`) โดยเมื่อใช้เสียง ระบบแสดงข้อความที่ถอดได้ให้ตรวจแก้และยืนยันก่อนประเมิน (`FR05-V`), ขอความยินยอมเก็บไฟล์เสียงแยกต่างหาก (`FR05.1`), รายงานจังหวะการพูด (`FR10` คงใน R2 Conditional Inventory ตามเดิม) แยกจากคุณภาพเนื้อหาโดยไม่อนุมานบุคลิกภาพ และหากถอดเสียงล้มเหลว ระบบต้องแจ้งเหตุและให้ผู้ฝึกส่งข้อความเอง (`Text Fallback`)
 
 ##### 1.5.1.14 ระบบสมาชิกและการทดสอบธุรกรรมใน R3
@@ -363,5 +363,5 @@
 | `NFR06` | ประสิทธิภาพด้านทรัพยากรและต้นทุน | คุมโควตา บันทึก Token/Usage/Retry ผ่าน `FR38` และรองรับการติดตามต้นทุนทั้งระยะ Colab และ Cloud | `TC-014/TC-015/TC-021/GOV-C01` |
 
-**ข้อกำหนดเพิ่มเติมเมื่อเปิด R2 และ R3** นอกเหนือจาก 16 รายการในตารางที่ 1.8 ระยะ R2 ให้ตรวจการแยกเก็บและการลบเสียง (`NFR18`) ส่วน R3 ให้ตรวจความปลอดภัยและความถูกต้องของธุรกรรม (`NFR10–11`) เวลาตอบสนองและการกู้คืนของ Sandbox (`NFR13–14`) การตรวจย้อนหลังและรูปแบบเอกสารจำลอง (`NFR15–16`) และการควบคุมการส่งออกวิจัย (`NFR17`) รวมเป็น 24 รหัส ดู [ดัชนีการทดสอบใน SRS](InterviewX_SRS_v1.4_CANDIDATE_TH.md#chapter-8)
+**ข้อกำหนดเพิ่มเติมเมื่อเปิด R2 และ R3** นอกเหนือจาก 16 รายการในตารางที่ 1.8 ระยะ R2 ให้ตรวจการแยกเก็บและการลบเสียง (`NFR18` **เฉพาะเมื่อได้รับอนุมัติเปิดใช้งาน R2 Conditional Voice ตาม Voice Readiness Gate**) ส่วน R3 ให้ตรวจความปลอดภัยและความถูกต้องของธุรกรรม (`NFR10–11`) เวลาตอบสนองและการกู้คืนของ Sandbox (`NFR13–14`) การตรวจย้อนหลังและรูปแบบเอกสารจำลอง (`NFR15–16`) และการควบคุมการส่งออกวิจัย (`NFR17`) รวมเป็น 24 รหัส ดู [ดัชนีการทดสอบใน SRS](./InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md#chapter-8)
 
 ---
@@ -501,5 +501,5 @@
 ### 1.5.6 ข้อจำกัดของโครงงานวิจัย (Limitations & System Constraints)
 
-1. **ข้อจำกัดด้านแพลตฟอร์มและข้อความ:** R1 รองรับเฉพาะ Responsive Web และคำตอบข้อความเท่านั้น (เลื่อน Native Mobile ออกเป็นส่วนเสริม/อนาคต) ระบบพิจารณาเฉพาะเนื้อหาที่สังเกตได้จากคำตอบ ห้ามใช้อนุมานบุคลิกภาพ ความมั่นใจ อารมณ์ ภาษากาย หรือความเหมาะสมในการจ้างงาน
+1. **ข้อจำกัดด้านแพลตฟอร์ม, ข้อความหลัก และระบบเสียงแบบมีเงื่อนไข (`Text-First, Voice-Ready`):** R1 รองรับเฉพาะ Responsive Web และคำตอบข้อความเท่านั้น (เลื่อน Native Mobile ออกเป็นส่วนเสริม/อนาคต) ส่วนระบบเสียง/STT ใน R2 (`FR05-V/05.1/10/16`, `NFR18`) เป็น `Conditional Enhancement` ที่จะเปิดใช้ต่อเมื่อผ่าน `Voice Readiness Gate` เท่านั้น และไม่เป็นเงื่อนไขบังคับของความสำเร็จงานวิจัยหลัก (`RQ1–RQ3`) ระบบพิจารณาเฉพาะเนื้อหาที่สังเกตได้จากคำตอบ ห้ามใช้อนุมานบุคลิกภาพ ความมั่นใจ อารมณ์ ภาษากาย หรือความเหมาะสมในการจ้างงาน
 2. **ข้อจำกัดด้านโครงสร้างพื้นฐาน R1 (Colab GPU + ngrok):** การรันโมเดล Typhoon 2 บน Google Colab เชื่อมต่อผ่าน ngrok tunnel ในระยะพัฒนาและทดลองมีข้อจำกัดเรื่องอายุเซสชัน (Session timeout), ความจุ VRAM (จำกัดขนาดโมเดลไม่เกินระดับ 8B แบบ Quantized/4-bit หรือรุ่นที่เบากว่า) และการรองรับคำขอพร้อมกันจำนวนมาก ซึ่งบรรเทาด้วยการออกแบบคิว BullMQ/Retry และการแยกสถาปัตยกรรมให้ย้ายสู่ Cloud ในระดับ Production ได้
 
@@ -512,5 +512,5 @@
 ## 1.6 ประโยชน์ที่คาดว่าจะได้รับ
 
-1. **ต่อนักศึกษาและผู้เตรียมสมัครฝึกงานวิศวกรซอฟต์แวร์:** มีช่องทางฝึกตอบคำถามสัมภาษณ์อย่างเป็นระบบ ฝึกอธิบายแนวคิดทางวิศวกรรมและบทบาทในโครงงาน และใช้ข้อมูลป้อนกลับที่ระบุหลักฐาน จุดเด่น และแนวทางปรับปรุงเพื่อวางแผนการฝึกครั้งถัดไป
+1. **ต่อนักศึกษาและผู้เตรียมสมัครฝึกงานวิศวกรซอฟต์แวร์:** มีช่องทางฝึกตอบคำถามสัมภาษณ์แบบข้อความอย่างเป็นระบบ ฝึกอธิบายแนวคิดทางวิศวกรรมและบทบาทในโครงงาน และใช้ข้อมูลป้อนกลับที่ระบุหลักฐาน จุดเด่น และแนวทางปรับปรุงเพื่อวางแผนการฝึกครั้งถัดไป *(และหาก R2 Conditional Voice ผ่านเกณฑ์ความพร้อมและได้รับอนุมัติ จะช่วยเพิ่มทางเลือกการฝึกตอบด้วยเสียงประกอบข้อความได้ในระยะถัดไป)*
 2. **ต่อองค์ความรู้ด้านวิศวกรรมซอฟต์แวร์และการประเมิน AI:** ได้กรณีศึกษาการประยุกต์ใช้โมเดลภาษาไทยแบบเปิด (Typhoon 2) ร่วมกับรูบริกและการตรวจสอบหลักฐาน การวัดข้อแลกเปลี่ยนระหว่างขนาดโมเดล (8B กับรุ่นที่เบากว่า) ใน DataHub และการออกแบบระบบแบบ Modular Monolith + Stateless AI Service ที่ควบคุมความเป็นส่วนตัว ทรัพยากร และความน่าเชื่อถือได้จริง
 
@@ -563,6 +563,6 @@
 | ออกแบบสถาปัตยกรรม UI และเตรียม DataHub | ม.ค. – มี.ค. 2570 | ออกแบบ Responsive Web, Core/Worker, FastAPI Adapter และชุดทดสอบ DataHub |
 | พัฒนาและทดสอบ **ระยะ R1 (แกนหลัก 17 FRs)** | ม.ค. – พ.ค. 2570 | Auth/RBAC, Session/Outbox, ประวัติ, PDPA, Quota และ **Typhoon 2 (Colab+ngrok)** + ผ่าน Gate R1 |
-| พัฒนาและทดสอบ **ระยะ R2 (9 รหัสใหม่ + Cloud/UI)** | พ.ค. – ก.ค. 2570 | ย้าย AI สู่ **Cloud GPU (`FR38`)**, เสียง/STT, จับเวลา, หลายระดับ, ไวยากรณ์อังกฤษ, Skill Radar, Admin CMS & Bilingual UI + ผ่าน Gate R2 |
-| พัฒนาและทดสอบ **ระยะ R3 (16 รหัสใหม่ Sandbox & Research)** | ก.ค. – ก.ย. 2570 | ระบบแพ็กเกจ/ชำระเงิน (**Payment Gateway Sandbox Mode** `FR19–31`) และ Researcher Portal (`FR18/18.1/32.1`) + ผ่าน Gate R3 |
+| พัฒนาและทดสอบ **ระยะ R2 (5 Planned + 4 Conditional Voice + Cloud/UI)** | พ.ค. – ก.ค. 2570 | ย้าย AI สู่ **Cloud GPU (`FR38`)**, จับเวลา, หลายระดับ, ไวยากรณ์อังกฤษ, Skill Radar, Admin CMS & Bilingual UI + ผ่าน Gate R2 *(และพัฒนาเสียง/STT เฉพาะเมื่อผ่าน **Voice Readiness Gate**; หากไม่ผ่านให้เลื่อนไป Future Release)* |
+| พัฒนาและทดสอบ **ระยะ R3 (16 Planned Sandbox & Research)** | ก.ค. – ก.ย. 2570 | ระบบแพ็กเกจ/ชำระเงิน (**Payment Gateway Sandbox Mode** `FR19–31`) และ Researcher Portal (`FR18/18.1/32.1`) + ผ่าน Gate R3 |
 | ทดลองและประเมินผล AI (A/B/C & SUS) | ก.ค. – ก.ย. 2570 | ตรึง Held-out Set ให้ผู้เชี่ยวชาญประเมิน, เปรียบเทียบ A/B/C และประเมิน SUS |
 | วิเคราะห์ สรุปผล (และ `FR15-M` หากเวลาเหลือ) | ส.ค. – ก.ย. 2570 | วิเคราะห์ MAE, ICC, Evidence Validity และพิจารณา Stretch Bonus เฉพาะเมื่อ R1–R3 + วิจัยเสร็จครบ |
@@ -592,9 +592,9 @@
 ### 1.9.2 หน้าที่ ขอบเขตงาน และผลงานที่ต้องส่งมอบรายบุคคล
 
-- **1.9.2.1 นายนรงศ์ศักดิ์ ภูมิประเสริฐ (PM & Tech Lead — Architecture, AI & DevOps):** ทำหน้าที่หัวหน้าโครงการ (กำหนดทิศทาง ขอบเขต ความเสี่ยง และเกณฑ์ **Gate R1 → R2 → R3**) ควบคู่กับการกำกับสถาปัตยกรรมและตรวจทานโค้ด/สัญญา API/ความปลอดภัยฝั่ง Backend และ AI รับผิดชอบหลักด้านบริการ AI บน FastAPI และกลไกรูบริก 5 มิติ (`FR08`, `FR11`), การเชื่อมต่อ **Typhoon 2 (R1: Colab GPU + ngrok → R2: Cloud GPU Adapter)**, ระบบเสียง STT/ตัวชี้วัดการพูดและไวยากรณ์อังกฤษใน R2 (`FR05-V/10/09`), การรันทดลองเทียบขนาดโมเดลใน **DataHub** และ A/B/C (`TC-025`, `AI-C01`) รวมถึงงาน DevOps, CI/CD และ Runbook (`OPS-C01`, `PERF-C01`)
-- **1.9.2.2 นายสมหมาย สุภาวงค์ (Deputy PM & UX/UI / Frontend Lead):** ทำหน้าที่รองหัวหน้าโครงการ (ช่วย PM คุมแผนส่งมอบ 3 ระยะฝั่ง Product/Demo และตัดสินใจประสานงานแทนได้) ควบคู่กับการกำกับและตรวจทานโค้ดฝั่ง Frontend (Next.js), วิจัย UX, ออกแบบ Design System, พัฒนา **Responsive Web (`FR15`)** หน้าแกนหลัก (ห้องสัมภาษณ์/Draft Autosave, หน้าผลประเมิน 5 มิติ, Dashboard), ขยายหน้า R2–R3 หลัก (Voice UI, Skill Radar `FR13`, Bilingual UI, หน้าแพ็กเกจ/ชำระเงิน Sandbox และ Researcher UI), ดูแล **WCAG 2.2 AA** (`TC-022`, `UX-C01`) และนำส่วนเสริม `FR15-M` (Native Mobile Stretch Bonus ตามมติ `OD-02` เฉพาะเมื่อ `R1–R3` + วิจัยเสร็จครบ)
-- **1.9.2.3 นายกิติกร เทศธรรม (Fullstack Developer — Auth, RBAC, Governance, Content & R3 Portal):** รับผิดชอบหลักฝั่ง NestJS Core Backend + Prisma/PostgreSQL ใน **R1** (8 FRs: `FR01`, `FR02`, 5-Role RBAC & IDOR, `FR17`, `FR35` PDPA DSR, `FR32` Audit Log, `FR14` History, `FR04/34` API คลังคำถาม 50 ข้อ/Seed), **R2** (กำกับการเก็บเสียง `FR05.1`, Admin CMS/Auto DSR UI backend, `UC01` Guest Trial, `FR03` หลายระดับความยาก, `FR12` ตัวอย่างคำตอบ), และ **R3** (พอร์ทัล Researcher & ความยินยอม/Audit การส่งออก `FR18/18.1/32.1`, ระบบจัดการรุ่นแพ็กเกจ `FR19/21/30`) รวมถึงสนับสนุน Frontend ภายใต้ Deputy PM/Frontend Lead และทำหน้าที่ Backup รัน Docker ตาม Runbook
-- **1.9.2.4 นายจิรเมธ วงษ์กัณหา (Fullstack Developer — Interview Engine, Queue/Outbox, Quota & R3 Billing Sandbox):** รับผิดชอบหลักฝั่ง NestJS Core Backend ใน **R1** (6 FRs: `FR37` Session, `FR07` กันซ้ำพื้นฐาน, `FR05` Answer/Idempotency, `FR33` Outbox/BullMQ/Worker, `FR36` Retry/Appeal, `FR38` R1 Quota Guard), **R2** (`FR06` จับเวลา, `FR07` กันซ้ำขั้นสูง, `FR16` เลือก Text/Voice/Mixed, `FR36` Appeal Queue, `FR38` Cloud Monetary Budget), และ **R3** (ระบบสิทธิ์แพ็กเกจ `FR20`, ชำระเงิน/Webhook/ใบเสร็จ/ต่ออายุ/คืนเงิน/ธุรกรรม/ตัวชี้วัดธุรกิจใน **Payment Gateway Sandbox Mode** `FR22–29/31`) รวมถึงสนับสนุน Frontend (Session/Interview/Payment Sandbox) ภายใต้ Deputy PM/Frontend Lead
-- **1.9.2.5 นายณัฐพล กลิ่นจุ่น (BA, QA, Data Curator & Project Coordinator):** วิเคราะห์ความต้องการและดูแล `FR/NFR/RBAC` กับ `RTM` ครบทั้ง R1–R3, ช่วย PM และ Deputy PM ติดตาม **Gate R1–R3** และ Risk Log, ประสาน P0 และผู้เชี่ยวชาญ, จัดทำคลังคำถาม 50 ข้อ + เตรียม Dataset ใน DataHub (`DATA-C01`), รัน Test Suite/Automation ครบทั้ง Core, Voice, และ Payment Sandbox (`TC-001`–`025` + Extended Cases), ประเมิน SUS และดูแลเอกสารทั้งหมด
+- **1.9.2.1 นายนรงศ์ศักดิ์ ภูมิประเสริฐ (PM & Tech Lead — Architecture, AI & DevOps):** ทำหน้าที่หัวหน้าโครงการ (กำหนดทิศทาง ขอบเขต ความเสี่ยง และเกณฑ์ **Gate R1 → R2 → R3** รวมถึง **Voice Readiness Gate `VG-01`–`VG-08`**) ควบคู่กับการกำกับสถาปัตยกรรมและตรวจทานโค้ด/สัญญา API/ความปลอดภัยฝั่ง Backend และ AI รับผิดชอบหลักด้านบริการ AI บน FastAPI และกลไกรูบริก 5 มิติ (`FR08`, `FR11`), การเชื่อมต่อ **Typhoon 2 (R1: Colab GPU + ngrok → R2: Cloud GPU Adapter)**, ไวยากรณ์อังกฤษใน R2 (`FR09`) *(และระบบเสียง STT/ตัวชี้วัดการพูด `FR05-V/10` เฉพาะเมื่อ Voice ผ่าน Gate)*, การรันทดลองเทียบขนาดโมเดลใน **DataHub** และ A/B/C (`TC-025`, `AI-C01`) รวมถึงงาน DevOps, CI/CD และ Runbook (`OPS-C01`, `PERF-C01`)
+- **1.9.2.2 นายสมหมาย สุภาวงค์ (Deputy PM & UX/UI / Frontend Lead):** ทำหน้าที่รองหัวหน้าโครงการ (ช่วย PM คุมแผนส่งมอบ 3 ระยะฝั่ง Product/Demo และตัดสินใจประสานงานแทนได้) ควบคู่กับการกำกับและตรวจทานโค้ดฝั่ง Frontend (Next.js), วิจัย UX, ออกแบบ Design System, พัฒนา **Responsive Web (`FR15`)** หน้าแกนหลัก (ห้องสัมภาษณ์/Draft Autosave, หน้าผลประเมิน 5 มิติ, Dashboard), ขยายหน้า R2–R3 หลัก (Skill Radar `FR13`, Bilingual UI, หน้าแพ็กเกจ/ชำระเงิน Sandbox และ Researcher UI, *รวม Voice UI เฉพาะเมื่อผ่าน Gate*), ดูแล **WCAG 2.2 AA** (`TC-022`, `UX-C01`) และนำส่วนเสริม `FR15-M` (Native Mobile Stretch Bonus ตามมติ `OD-02` เฉพาะเมื่อ `R1–R3` + วิจัยเสร็จครบ)
+- **1.9.2.3 นายกิติกร เทศธรรม (Fullstack Developer — Auth, RBAC, Governance, Content & R3 Portal):** รับผิดชอบหลักฝั่ง NestJS Core Backend + Prisma/PostgreSQL ใน **R1** (8 FRs: `FR01`, `FR02`, 5-Role RBAC & IDOR, `FR17`, `FR35` PDPA DSR, `FR32` Audit Log, `FR14` History, `FR04/34` API คลังคำถาม 50 ข้อ/Seed), **R2** (Admin CMS/Auto DSR UI backend, `UC01` Guest Trial, `FR03` หลายระดับความยาก, `FR12` ตัวอย่างคำตอบ, *และกำกับการเก็บเสียง `FR05.1`/`NFR18` เฉพาะเมื่อผ่าน Gate*), และ **R3** (พอร์ทัล Researcher & ความยินยอม/Audit การส่งออก `FR18/18.1/32.1`, ระบบจัดการรุ่นแพ็กเกจ `FR19/21/30`) รวมถึงสนับสนุน Frontend ภายใต้ Deputy PM/Frontend Lead และทำหน้าที่ Backup รัน Docker ตาม Runbook
+- **1.9.2.4 นายจิรเมธ วงษ์กัณหา (Fullstack Developer — Interview Engine, Queue/Outbox, Quota & R3 Billing Sandbox):** รับผิดชอบหลักฝั่ง NestJS Core Backend ใน **R1** (6 FRs: `FR37` Session, `FR07` กันซ้ำพื้นฐาน, `FR05` Answer/Idempotency, `FR33` Outbox/BullMQ/Worker, `FR36` Retry/Appeal, `FR38` R1 Quota Guard), **R2** (`FR06` จับเวลา, `FR07` กันซ้ำขั้นสูง, `FR36` Appeal Queue, `FR38` Cloud Monetary Budget, *และสลับโหมด `FR16` Voice/Mixed เฉพาะเมื่อผ่าน Gate*), และ **R3** (ระบบสิทธิ์แพ็กเกจ `FR20`, ชำระเงิน/Webhook/ใบเสร็จ/ต่ออายุ/คืนเงิน/ธุรกรรม/ตัวชี้วัดธุรกิจใน **Payment Gateway Sandbox Mode** `FR22–29/31`) รวมถึงสนับสนุน Frontend (Session/Interview/Payment Sandbox) ภายใต้ Deputy PM/Frontend Lead
+- **1.9.2.5 นายณัฐพล กลิ่นจุ่น (BA, QA, Data Curator & Project Coordinator):** วิเคราะห์ความต้องการและดูแล `FR/NFR/RBAC` กับ `RTM` ครบทั้ง R1–R3, ช่วย PM และ Deputy PM ติดตาม **Gate R1–R3**, **Voice Readiness Gate**, และ Risk Log, ประสาน P0 และผู้เชี่ยวชาญ, จัดทำคลังคำถาม 50 ข้อ + เตรียม Dataset ใน DataHub (`DATA-C01`), รัน Test Suite/Automation ครบทั้ง Core และ Payment Sandbox *(รวม Voice เฉพาะเมื่อ Activate)* (`TC-001`–`025` + Extended Cases), ประเมิน SUS และดูแลเอกสารทั้งหมด
 
 ### 1.9.3 ตารางการกำหนดผู้รับผิดชอบระบบย่อย
@@ -604,8 +604,8 @@
 | ระบบย่อยหรืองาน | ผู้รับผิดชอบหลัก | ขอบเขตที่ประสานร่วมกัน |
 |---|---|---|
-| บริหารโครงการ (PM), สถาปัตยกรรม, FastAPI AI (`FR08/11`), Typhoon 2 (`Colab→Cloud`), STT/Voice (`FR05-V/10/09`), DataHub Eval & DevOps | นรงศ์ศักดิ์ (PM & Tech Lead / AI & DevOps) | คุม Gate R1–R3 ร่วมกับ Deputy PM และ BA/QA, ตรวจทาน PR ฝั่ง Backend/AI และส่งมอบ Runbook ให้กิติกรเป็น Backup |
-| รองบริหารโครงการ (Deputy PM), UX/UI, Design System, หน้าหลัก Next.js (`FR15` และ Skill Radar `FR13` ใน R2), R2/R3 Core UI และ WCAG 2.2 AA | สมหมาย (Deputy PM & UX/UI / Frontend Lead) | ตรวจทาน PR ฝั่ง Frontend, ส่ง Component กลางให้กิติกร/จิรเมธต่อหน้า UI และร่วมตรวจ SUS/WCAG กับ BA/QA |
-| ตัวตน, RBAC, PDPA/DSR, Audit, ประวัติ, คลังเนื้อหา, R2 Admin CMS/UC01 และ R3 Researcher Portal/Packages (`FR01/02/03/04/05.1/12/14/17/18/18.1/19/21/30/32/32.1/34/35`) | กิติกร (Fullstack: Auth / Governance / Content / Portal) | รับชุดคำถาม 50 ข้อจาก BA/QA มา Seed, ตรวจสิทธิ์ข้ามระบบย่อยกับจิรเมธ และสนับสนุน Frontend ภายใต้สมหมาย |
-| เซสชัน, คำตอบ/Idempotency, คิว/Outbox, โควตา, R2 Timed/Voice Routing/Cloud Budget และ R3 Billing Sandbox (`FR05/06/07/16/20/22–29/31/33/36/37/38`) | จิรเมธ (Fullstack: Interview Engine / Worker / Billing Sandbox) | ประสาน PM & Tech Lead ด้านสัญญา Worker↔FastAPI, ประสานกิติกรด้านสิทธิ์แพ็กเกจ/โควตา และสนับสนุน Frontend ภายใต้สมหมาย |
+| บริหารโครงการ (PM), สถาปัตยกรรม, FastAPI AI (`FR08/11`), Typhoon 2 (`Colab→Cloud`), Grammar (`FR09`), Conditional STT/Voice (`FR05-V/10`), DataHub Eval & DevOps | นรงศ์ศักดิ์ (PM & Tech Lead / AI & DevOps) | คุม Gate R1–R3 & Voice Readiness Gate ร่วมกับ Deputy PM และ BA/QA, ตรวจทาน PR ฝั่ง Backend/AI และส่งมอบ Runbook ให้กิติกรเป็น Backup |
+| รองบริหารโครงการ (Deputy PM), UX/UI, Design System, หน้าหลัก Next.js (`FR15` และ Skill Radar `FR13` ใน R2), R2/R3 Core UI (*Conditional Voice UI*) และ WCAG 2.2 AA | สมหมาย (Deputy PM & UX/UI / Frontend Lead) | ตรวจทาน PR ฝั่ง Frontend, ส่ง Component กลางให้กิติกร/จิรเมธต่อหน้า UI และร่วมตรวจ SUS/WCAG กับ BA/QA |
+| ตัวตน, RBAC, PDPA/DSR, Audit, ประวัติ, คลังเนื้อหา, R2 Admin CMS/UC01 (*Conditional FR05.1*) และ R3 Researcher Portal/Packages (`FR01/02/03/04/05.1/12/14/17/18/18.1/19/21/30/32/32.1/34/35`) | กิติกร (Fullstack: Auth / Governance / Content / Portal) | รับชุดคำถาม 50 ข้อจาก BA/QA มา Seed, ตรวจสิทธิ์ข้ามระบบย่อยกับจิรเมธ (รวม Deny-by-Default เส้นทางเสียง) และสนับสนุน Frontend ภายใต้สมหมาย |
+| เซสชัน, คำตอบ/Idempotency, คิว/Outbox, โควตา, R2 Timed/Cloud Budget (*Conditional FR16 Voice/Mixed*) และ R3 Billing Sandbox (`FR05/06/07/16/20/22–29/31/33/36/37/38`) | จิรเมธ (Fullstack: Interview Engine / Worker / Billing Sandbox) | ประสาน PM & Tech Lead ด้านสัญญา Worker↔FastAPI, ประสานกิติกรด้านสิทธิ์แพ็กเกจ/โควตา และสนับสนุน Frontend ภายใต้สมหมาย |
 | ข้อกำหนด, RTM, ประสาน P0, เตรียม DataHub Dataset, QA/Sandbox Testing, SUS และเอกสาร | ณัฐพล (BA / QA / Data Curator) | ส่งชุดคำถาม/Dataset ให้กิติกรและนรงศ์ศักดิ์, ช่วยติดตาม Gate R1–R3 และเก็บหลักฐาน RTM ครบทั้ง 3 ระยะ |
```

### `InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md`
- **ต้นฉบับที่รักษาไว้:** `01_FINAL_TH/InterviewX_SRS_v1.4_CANDIDATE_TH.md` (954 บรรทัด) → **Candidate:** `InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md` (955 บรรทัด) | **Diff:** `+46 / -45` บรรทัด

```diff
--- baseline/01_FINAL_TH/InterviewX_SRS_v1.4_CANDIDATE_TH.md
+++ 07_CR001_CANDIDATE_TH/InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md
@@ -1,6 +1,6 @@
 <a id="เอกสารแสดงความต้องการของระบบซอฟต์แวร์-interviewx-v14-final"></a>
-# ข้อกำหนดระบบซอฟต์แวร์ InterviewX v1.4 FINAL (Software Requirements Specification)
-
-> **ฉบับขยายเพื่อทบทวน** บันทึกการลงนามวันที่ 27 ธ.ค. 2569 อ้างถึงเอกสารเดิม รายละเอียดที่เพิ่มและเกณฑ์ตรวจรับที่ปรับในฉบับนี้ยังรอการทบทวน ดู [มติและขอบเขตการอนุมัติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md)
+# ข้อกำหนดระบบซอฟต์แวร์ InterviewX v1.4 CR-001 CANDIDATE (Software Requirements Specification)
+
+> **ฉบับปรับปรุงภายใต้การควบคุม (`CR-001 CANDIDATE — Text-First, Voice-Ready`)** ปรับแก้เฉพาะจุดจากฉบับ `v1.4 FINAL` ตามคำขอ `CR-001` ที่ได้รับอนุญาตจาก PM & Tech Lead (2026-12-30) **คง Requirement IDs, Use Case IDs และประวัติการลงนามฐาน `27 ธ.ค. 2569` ไว้ครบถ้วน · รอลงนามรับรอง `CR-001` อย่างเป็นทางการ** · ดู [มติและขอบเขตการอนุมัติ](./InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md)
 
 > **ชื่อโครงการที่เสนอ (TH):** การออกแบบและพัฒนาแพลตฟอร์มฝึกสัมภาษณ์แบบข้อความสำหรับผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ระดับพื้นฐาน ด้วยปัญญาประดิษฐ์และการประเมินคำตอบตามเกณฑ์ที่อธิบายผลได้ (InterviewX)
@@ -21,6 +21,6 @@
 |---|---|
 | รหัสเอกสารอ้างอิง | `IX-SRS-001` ตามฉบับ v1.2 |
-| รุ่นและสถานะ | v1.4 ฉบับขยายเพื่อทบทวน ทีมรับรองฉบับเดิม 27 ธ.ค. 2569 รอการพิจารณาของอาจารย์และทบทวนส่วนที่เพิ่ม |
-| แบบจำลองขอบเขต | P0 เตรียมวิจัย แล้วส่งมอบ R1–R3 จำนวน 42 รหัสบนเว็บ แยก `FR15-M` เป็นส่วนเสริม DataHub ใช้เตรียมข้อมูลและประเมินโมเดลแบบออฟไลน์ |
+| รุ่นและสถานะ | v1.4 CR-001 CANDIDATE (`Text-First, Voice-Ready`) · ทีมรับรองฐานเดิม 27 ธ.ค. 2569; ปรับสถานะ Voice R2 เป็น Conditional Enhancement ตาม `CR-001` (2026-12-30) รอลงนามรับรอง |
+| แบบจำลองขอบเขต | P0 เตรียมวิจัย แล้วส่งมอบ R1–R3 จำนวน 42 รหัสบนเว็บ (**`38` Planned Delivery + `4` R2 Conditional Voice** ภายใต้ Voice Readiness Gate) แยก `FR15-M` เป็นส่วนเสริม DataHub ใช้เตรียมข้อมูลและประเมินโมเดลแบบออฟไลน์ |
 | แพลตฟอร์มที่เสนอใน R1 | Responsive Web Only (คอมพิวเตอร์ แท็บเล็ต และเบราว์เซอร์มือถือ) โดยเลื่อน Native Mobile (`FR15-M`) ออกจากขอบเขตส่งมอบหลักเป็นส่วนเสริม/งานอนาคตตามมติทีม `OD-02` แทนที่ `D-M01` |
 | สถาปัตยกรรมทางเทคนิค | Next.js, NestJS Core และ Worker, PostgreSQL/Prisma, Redis/BullMQ, FastAPI/Pydantic และโมเดล **Typhoon 2** (Self-hosted บน Google Colab GPU ผ่าน ngrok tunnel ในระยะ R1 พร้อม Inference Adapter สำหรับย้ายสู่ Cloud Production) |
@@ -145,5 +145,5 @@
 | P0 (พ.ย. 69 – ม.ค. 70) | ศึกษากลุ่มเป้าหมาย ทบทวนสมรรถนะ `C01–C15` คลังคำถาม 50 ข้อ ความรู้อ้างอิง รูบริก คัดเลือกขนาด Typhoon 2 ใน DataHub และแผนประเมิน |
 | R1 — แกนหลัก (ม.ค. – พ.ค. 70 · 17 รหัส) | Responsive Web Only, บัญชี/RBAC/โพรไฟล์, ฝึกข้อความ + กันซ้ำพื้นฐาน (`FR07`), ประเมินด้วย Typhoon 2 (Colab+ngrok) พร้อมหลักฐาน/STAR, ประวัติ, PDPA/Audit, Outbox และ R1 Quota Guard (`FR38` R1) |
-| R2 — AI ขั้นสูง เสียง และ Cloud (พ.ค. – ก.ค. 70 · 9 รหัสใหม่ + ขยายจาก R1) | ย้าย AI สู่ Cloud GPU (`FR38` Monetary Budget), เสียง/STT & ตัวชี้วัดการพูด (`FR05-V/05.1/10/16`), หลายระดับ (`FR03`), จับเวลา (`FR06`), กันซ้ำขั้นสูง (`FR07`), สอนอังกฤษ (`FR09`), ตัวอย่างคำตอบ (`FR12`), Skill Radar/Analytics (`FR13`), Guest Trial (`UC01`), UI 2 ภาษา และ Admin CMS/DSR/Appeal UIs (`FR34/35/36`) |
+| R2 — AI ขั้นสูง และ Cloud (`Planned 5`) + เสียง (`Conditional 4`) (พ.ค. – ก.ค. 70 · 5 Planned + 4 Conditional Voice + ขยาย R1) | **Planned:** ย้าย AI สู่ Cloud GPU (`FR38` Monetary Budget), หลายระดับ (`FR03`), จับเวลา (`FR06`), กันซ้ำขั้นสูง (`FR07`), สอนอังกฤษ (`FR09`), ตัวอย่างคำตอบ (`FR12`), Skill Radar/Analytics (`FR13`), Guest Trial (`UC01`), UI 2 ภาษา และ Admin CMS/DSR/Appeal UIs (`FR34/35/36`) · **Conditional Voice (`CR-001` — เปิดใช้เมื่อผ่าน Voice Readiness Gate):** เสียง/STT (`FR05-V`), ยินยอมเก็บเสียง (`FR05.1`), ตัวชี้วัดการพูด (`FR10`), สลับโหมด Voice/Mixed (`FR16` — โหมด Text ยังเป็น Core) |
 | R3 — เชิงพาณิชย์ Sandbox และพอร์ทัลวิจัย (ก.ค. – ก.ย. 70 · 16 รหัสใหม่) | ระบบแพ็กเกจ/ชำระเงิน/Webhook/ใบเสร็จ/ต่ออายุ/คืนเงิน/ตัวชี้วัดธุรกิจ (**Payment Gateway Sandbox Mode**, `FR19–31`, `Finance Admin`) และพอร์ทัล Researcher (`FR18/18.1/32.1`) |
 | ส่วนเสริม Stretch Bonus (`OD-02`) | Native Mobile (`FR15-M` เลื่อนออกจากข้อผูกพันหลัก 1 ปี; ทำต่อเฉพาะเมื่อ `R1–R3` และงานวิจัยผ่านครบและเหลือเวลา) |
@@ -163,5 +163,5 @@
 | **P0** (พ.ย. 69 – ม.ค. 70) | ศึกษากลุ่มเป้าหมาย, ขออนุมัติ IRB (`AOD-07`), เตรียมคลังคำถาม 50 ข้อ + รูบริก 5 มิติ และคัดเลือกขนาดโมเดล Typhoon 2 (8B vs รุ่นเบากว่า) ใน DataHub | ได้รับอนุมัติ IRB, ผู้เชี่ยวชาญทบทวนคลัง 50 ข้อและตรึง Held-out Set แยกขาดจาก DataHub |
 | **Gate R1** (ม.ค. – พ.ค. 70) | พัฒนาและทดสอบแกนหลัก R1 (17 รหัส) บน Responsive Web + Colab/ngrok + Quota Guard (`FR38` R1) | ผ่าน `TC-001`–`024`, `AI-C01`, `PRIV-C01`, `GOV-C01`, `OPS-C01` และปิดช่องโหว่ IDOR/RBAC/Outbox ครบ |
-| **Gate R2** (พ.ค. – ก.ค. 70) | ย้ายสู่ Cloud GPU (`FR38` Cloud Budget), พัฒนาระบบเสียง/STT, จับเวลา, Skill Radar, `UC01` และ Admin/Bilingual UI | ผ่านการตรวจ Latency/Budget บน Cloud, ความถูกต้อง pipeline STT และ WCAG 2.2 AA ตัวจับเวลา |
+| **Gate R2** (พ.ค. – ก.ค. 70) | ย้ายสู่ Cloud GPU (`FR38` Cloud Budget), พัฒนา R2 Planned (จับเวลา, Skill Radar, `UC01`, Admin/Bilingual UI) และประเมิน **Voice Readiness Gate (`VG-01`–`VG-08`)** ก่อนเปิดพัฒนา/ใช้งานเสียง | ผ่านการตรวจ Latency/Budget บน Cloud, WCAG 2.2 AA ตัวจับเวลา, Regression R1 100%, และ `TC-004` Deny Voice *(ตรวจ pipeline STT เฉพาะเมื่อ Voice ได้รับอนุมัติ Activate; หาก `NO-GO` ให้เลื่อน Voice ไป Future โดยไม่บล็อก R3)* |
 | **Gate R3** (ก.ค. – ก.ย. 70) | พัฒนา Payment Gateway Sandbox (`FR19–31`) และ Researcher Portal (`FR18/18.1/32.1`) ควบคู่กับงานทดลอง AI (A/B/C) & SUS | ผ่านทดสอบ Webhook Idempotency, การแยกสิทธิ์คืนเงิน, Audit การส่งออกวิจัย, และครบผลทดลอง A/B/C + SUS |
 
@@ -262,27 +262,27 @@
 
 <a id="section-2-3"></a>
-### 2.3 ข้อกำหนดเชิงหน้าที่กลุ่มรอบ R2: ระบบ AI ขั้นสูง เสียง และ Cloud (Enhanced AI, Voice & Cloud)
-
-หัวข้อนี้ครอบคลุมฟีเจอร์ระยะ **R2 ในแผนส่งมอบ 1 ปี** (พัฒนาต่อจาก Gate R1 ช่วง พ.ค.–ก.ค. 2570) รวม 9 รหัสใหม่ พร้อมการย้ายสู่ Cloud GPU, `UC01` Guest Trial, UI 2 ภาษา และ Admin CMS/Appeal Queue UIs ส่วน **`FR15-M` (Native Mobile Stretch Bonus)** ยังคงแยกเป็นส่วนเสริมนอกข้อผูกพันหลัก 1 ปีตามมติ `OD-02` แทนที่ `D-M01`
-
-| รหัส | ระยะในฉบับ FINAL | ข้อกำหนดที่เสนอ | เกณฑ์ยอมรับหรือการตรวจสอบ | สถานะการอนุมัติ |
+### 2.3 ข้อกำหนดเชิงหน้าที่กลุ่มรอบ R2: ระบบ AI ขั้นสูง และ Cloud (`Planned`) + ระบบเสียง (`Conditional Voice`)
+
+หัวข้อนี้ครอบคลุมฟีเจอร์ระยะ **R2 ในแผนส่งมอบ 1 ปี** (พัฒนาต่อจาก Gate R1 ช่วง พ.ค.–ก.ค. 2570) รวม 9 รหัสใหม่ โดยแยกเป็น **R2 Planned Enhancement 5 รหัส** (`FR03, FR06, FR09, FR12, FR13`) พร้อมการย้ายสู่ Cloud GPU, `UC01` Guest Trial, UI 2 ภาษา, และ Admin CMS/Appeal Queue UIs และ **R2 Conditional Enhancement — Voice 4 รหัส** (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed]`) ภายใต้ **`CR-001` (`Text-First, Voice-Ready`)** ซึ่งจะเริ่มพัฒนาและเปิดใช้งานเฉพาะเมื่อผ่าน **`Voice Readiness Gate` (`VG-01`–`VG-08`)** และได้รับอนุมัติเท่านั้น (คง **`FR15-M` Native Mobile Stretch Bonus** นอกข้อผูกพันหลัก 1 ปีตามมติ `OD-02` แทนที่ `D-M01`)
+
+| รหัส | ระยะในฉบับ `CR-001 CANDIDATE` | ข้อกำหนดที่เสนอ | เกณฑ์ยอมรับหรือการตรวจสอบ | สถานะการอนุมัติ |
 |---|---|---|---|---|
-| `FR03` | R2 — อยู่ในแผนส่งมอบ 1 ปี | การเพิ่มระดับความยากใน R2 (ต่อจากระดับพื้นฐานใน R1) ต้องตรวจเนื้อหาและรูบริกแยกแต่ละระดับก่อนอนุมัติเผยแพร่ | OD-08 กำหนดให้ตรวจสอบเนื้อหาแต่ละระดับก่อนเผยแพร่ | TEAM DECIDED / READY FOR SIGN-OFF |
-| `FR05-V` | R2 — อยู่ในแผนส่งมอบ 1 ปี | [คำตอบเสียงและ STT] บันทึกเสียงและแปลงเป็นข้อความ โดยผู้ใช้ตรวจและแก้ข้อความถอดเสียงได้ | ตรวจรูปแบบไฟล์เสียงที่ STT รองรับและสิทธิ์ | TEAM DECIDED / READY FOR SIGN-OFF |
-| `FR05.1` | R2 — อยู่ในแผนส่งมอบ 1 ปี | [ทางเลือกเก็บไฟล์เสียง] ขอความยินยอมแยกสำหรับรักษาไฟล์เสียงหลังประมวลผล | ตรวจทางเลือกการเก็บเสียงและการลบถาวร | TEAM DECIDED / READY FOR SIGN-OFF |
-| `FR06` | R2 — อยู่ในแผนส่งมอบ 1 ปี | [การฝึกจับเวลา] เปิดใช้งานใน R2 หลังจาก R1 Core และความสามารถในการเข้าถึงผ่านเกณฑ์ Gate R1 | OD-07 ย้ายตัวจับเวลาไป R2 (ตรวจ Accessibility ตัวจับเวลา) | TEAM DECIDED / READY FOR SIGN-OFF |
-| `FR07` | R1 (พื้นฐาน) / R2 (ขั้นสูง) — อยู่ในแผนส่งมอบ 1 ปี | **[ความหลากหลายของคำถาม]** R1 ใช้การกันคำถามซ้ำระดับพื้นฐานในเซสชันเดียวกันและเซสชันล่าสุดจากรหัสคำถาม; R2 ขยายความหลากหลายเชิงลึกตามประวัติและสมรรถนะ | ตรวจรหัสซ้ำภายในรอบและกับรอบล่าสุดของเจ้าของเดียวกัน หากคลังไม่พอให้เสนอเปลี่ยนประเภทหรือลดจำนวนก่อนเริ่ม (`TC-006`) ทดสอบประวัติหลายรอบใน R2 (`R2-02`) | TEAM DECIDED / READY FOR SIGN-OFF |
-| `FR09` | R2 — อยู่ในแผนส่งมอบ 1 ปี | [ข้อมูลป้อนกลับภาษาอังกฤษ] วิเคราะห์ไวยากรณ์แยกจากคะแนนเนื้อหา | กำหนดขอบเขตภาษาในการสอนภาษาอังกฤษขั้นสูง | TEAM DECIDED / READY FOR SIGN-OFF |
-| `FR10` | R2 — อยู่ในแผนส่งมอบ 1 ปี | [ตัวชี้วัดการพูดที่สังเกตได้] วิเคราะห์ความเร็ว การหยุดพูด และคำฟุ่มเฟือย | ตรวจตัวชี้วัดการพูดที่สังเกตได้ | TEAM DECIDED / READY FOR SIGN-OFF |
-| `FR12` | R2 — อยู่ในแผนส่งมอบ 1 ปี | [แนวทางตัวอย่างคำตอบ] แสดงตัวอย่างคำตอบที่มนุษย์ทบทวนและอนุมัติแล้วใน R2 | ใช้ตัวอย่างคำตอบที่ผู้เชี่ยวชาญทบทวนและอนุมัติเมื่อเปิดใน R2 | TEAM DECIDED / READY FOR SIGN-OFF |
-| `FR13` | R2 — อยู่ในแผนส่งมอบ 1 ปี | สรุปความก้าวหน้า, Skill Radar 5 มิติ และการวิเคราะห์พัฒนาการใน R2 (ต่อจากประวัติพื้นฐาน FR14 ใน R1) | ตรวจการสรุป Skill Radar และแนวโน้มคะแนนจากประวัติที่อนุมัติ | TEAM DECIDED / READY FOR SIGN-OFF |
-| `FR16` | R2 — อยู่ในแผนส่งมอบ 1 ปี | [เลือกรูปแบบฝึก] เลือก Text, Voice หรือ Mixed | ตรวจระยะและสิทธิ์ของ Text/Voice/Mixed | TEAM DECIDED / READY FOR SIGN-OFF |
+| `FR03` | R2 — Planned Enhancement | การเพิ่มระดับความยากใน R2 (ต่อจากระดับพื้นฐานใน R1) ต้องตรวจเนื้อหาและรูบริกแยกแต่ละระดับก่อนอนุมัติเผยแพร่ | OD-08 กำหนดให้ตรวจสอบเนื้อหาแต่ละระดับก่อนเผยแพร่ | TEAM DECIDED / READY FOR SIGN-OFF |
+| `FR05-V` | **R2 — Conditional Enhancement (Voice · CR-001)** | [คำตอบเสียงและ STT] บันทึกเสียงและแปลงเป็นข้อความ โดยผู้ใช้ตรวจและแก้ข้อความถอดเสียงได้ *(เปิดพัฒนา/ใช้งานเฉพาะเมื่อผ่าน Voice Readiness Gate `VG-01`–`VG-08`)* | ตรวจรูปแบบไฟล์เสียงที่ STT รองรับ, Transcript Confirmation, Text Fallback และสิทธิ์ (`R2-01` เมื่อ Activate / `TC-004` Deny เมื่อปิด) | CR-001 CANDIDATE — PENDING SIGN-OFF |
+| `FR05.1` | **R2 — Conditional Enhancement (Voice · CR-001)** | [ทางเลือกเก็บไฟล์เสียง] ขอความยินยอมแยกสำหรับรักษาไฟล์เสียงหลังประมวลผล *(เปิดพัฒนา/ใช้งานเฉพาะเมื่อผ่าน Voice Readiness Gate `VG-01`–`VG-08`)* | ตรวจทางเลือกการเก็บเสียงและการลบถาวรตาม TTL (`R2-01` เมื่อ Activate / `TC-004` Deny เมื่อปิด) | CR-001 CANDIDATE — PENDING SIGN-OFF |
+| `FR06` | R2 — Planned Enhancement | [การฝึกจับเวลา] เปิดใช้งานใน R2 หลังจาก R1 Core และความสามารถในการเข้าถึงผ่านเกณฑ์ Gate R1 | OD-07 ย้ายตัวจับเวลาไป R2 (ตรวจ Accessibility ตัวจับเวลา) | TEAM DECIDED / READY FOR SIGN-OFF |
+| `FR07` | R1 (พื้นฐาน) / R2 (ขั้นสูง) — Planned Enhancement | **[ความหลากหลายของคำถาม]** R1 ใช้การกันคำถามซ้ำระดับพื้นฐานในเซสชันเดียวกันและเซสชันล่าสุดจากรหัสคำถาม; R2 ขยายความหลากหลายเชิงลึกตามประวัติและสมรรถนะ | ตรวจรหัสซ้ำภายในรอบและกับรอบล่าสุดของเจ้าของเดียวกัน หากคลังไม่พอให้เสนอเปลี่ยนประเภทหรือลดจำนวนก่อนเริ่ม (`TC-006`) ทดสอบประวัติหลายรอบใน R2 (`R2-02`) | TEAM DECIDED / READY FOR SIGN-OFF |
+| `FR09` | R2 — Planned Enhancement | [ข้อมูลป้อนกลับภาษาอังกฤษ] วิเคราะห์ไวยากรณ์แยกจากคะแนนเนื้อหา | กำหนดขอบเขตภาษาในการสอนภาษาอังกฤษขั้นสูง | TEAM DECIDED / READY FOR SIGN-OFF |
+| `FR10` | **R2 — Conditional Enhancement (Voice · CR-001)** | [ตัวชี้วัดการพูดที่สังเกตได้] วิเคราะห์ความเร็ว การหยุดพูด และคำฟุ่มเฟือย *(คงรายละเอียด Speech Metrics ใน R2 Conditional Inventory ตามเดิมใน `CR-001`; เปิดใช้เมื่อผ่าน Voice Readiness Gate)* | ตรวจตัวชี้วัดการพูดที่สังเกตได้โดยไม่อนุมานบุคลิกภาพ (`R2-01` เมื่อ Activate) | CR-001 CANDIDATE — PENDING SIGN-OFF |
+| `FR12` | R2 — Planned Enhancement | [แนวทางตัวอย่างคำตอบ] แสดงตัวอย่างคำตอบที่มนุษย์ทบทวนและอนุมัติแล้วใน R2 | ใช้ตัวอย่างคำตอบที่ผู้เชี่ยวชาญทบทวนและอนุมัติเมื่อเปิดใน R2 | TEAM DECIDED / READY FOR SIGN-OFF |
+| `FR13` | R2 — Planned Enhancement | สรุปความก้าวหน้า, Skill Radar 5 มิติ และการวิเคราะห์พัฒนาการใน R2 (ต่อจากประวัติพื้นฐาน FR14 ใน R1) | ตรวจการสรุป Skill Radar และแนวโน้มคะแนนจากประวัติที่อนุมัติ | TEAM DECIDED / READY FOR SIGN-OFF |
+| `FR16` | **R2 — Conditional Enhancement (Voice/Mixed · CR-001) / Core Text Preserved** | [เลือกรูปแบบฝึก] เลือก Text, Voice หรือ Mixed *(Split Rule: โหมด **Text** คงเป็น Core Committed ตาม `FR05` และเปิดใช้เสมอ; เฉพาะการสลับสู่ **Voice และ Mixed Mode** เป็น R2 Conditional Enhancement ภายใต้ Voice Readiness Gate)* | ตรวจโหมด Text ทำงานได้เสมอ (`FR05`), ปฏิเสธ Voice/Mixed เมื่อยังไม่ Activate (`TC-004`), และตรวจสลับโหมดเมื่อ Activate (`R2-01`) | CR-001 CANDIDATE — PENDING SIGN-OFF |
 | `FR15-M` | ส่วนเสริม Stretch Bonus / นอกข้อผูกพันหลัก 1 ปี (`OD-02` แทนที่ `D-M01`) | เลื่อนพัฒนา Native Mobile ออกจากข้อผูกพันหลัก 1 ปี (R1–R3) เป็น Stretch Bonus (ทำต่อเฉพาะเมื่อ R1–R3 และวิจัยเสร็จและเหลือเวลา ใช้ Shared REST API สำหรับ Registered User) | การเปิดพัฒนา Native ต้องผ่าน Gate R1–R3 และบล็อก Admin บน Mobile (`OD-02`) | TEAM DECIDED / READY FOR SIGN-OFF |
 
-#### รายละเอียดข้อกำหนดสำคัญของ R2 (R2 Enhanced AI, Voice & Cloud Details)
+#### รายละเอียดข้อกำหนดสำคัญของ R2 (R2 Planned & Conditional Voice Details)
 
 | รหัสและกระบวนงาน | พฤติกรรมทางวิศวกรรมและเกณฑ์ยอมรับของ R2 (หลังผ่าน Gate R1) |
 |---|---|
-| `FR05-V/05.1/10/16` (Voice/STT) | ตรวจนามสกุลและขนาดไฟล์เสียงฝั่ง Core (เช่น `webm/wav/mp3` ภายใต้เพดานที่กำหนด) ก่อนส่ง FastAPI STT; **บังคับขั้นตอนผู้ใช้ตรวจและแก้ข้อความถอดเสียงก่อนกดส่งประเมิน**; โดยค่าปริยายลบไฟล์เสียงดิบหลังถอดเสียงเสร็จ เว้นแต่ผู้ใช้อนุญาต Opt-in ตาม `FR05.1`; รายงานความเร็วพูด (WPM), ช่วงเงียบ (Pauses) และคำฟุ่มเฟือยแยกจากคะแนนเนื้อหา |
+| `FR05-V/05.1/10/16` (`R2 Conditional Voice` — เปิดใช้เฉพาะเมื่อผ่าน `VG-01`–`VG-08`) | **ก่อน Activate / กรณี `NO-GO`:** ปิด Endpoint เสียงด้วย Feature Flag (`Deny by Default`) และคงโหมดข้อความ (`Text Fallback`) ไว้ 100%; **เมื่อผ่าน Gate (`GO`/`PARTIAL GO`):** ตรวจนามสกุลและขนาดไฟล์เสียงฝั่ง Core (เช่น `webm/wav/mp3` ภายใต้เพดานที่กำหนด) ก่อนส่ง FastAPI STT; **บังคับขั้นตอนผู้ใช้ตรวจและแก้ข้อความถอดเสียงก่อนกดส่งประเมิน**; โดยค่าปริยายลบไฟล์เสียงดิบหลังถอดเสียงเสร็จ เว้นแต่ผู้ใช้อนุญาต Opt-in ตาม `FR05.1`; รายงานความเร็วพูด (WPM), ช่วงเงียบ (Pauses) และคำฟุ่มเฟือยแยกจากคะแนนเนื้อหา |
 | `FR06` (Timed Mode) | คำนวณกำหนดเวลาฝั่งเซิร์ฟเวอร์ (Server-synced Deadline) พร้อมแจ้งเตือนที่เป็นมิตรต่อโปรแกรมอ่านหน้าจอ (WCAG 2.2 AA `aria-live`) และรองรับการต่อเวลาหรือบันทึกอัตโนมัติเมื่อเครือข่ายสะดุด |
 | `FR03/07(ขั้นสูง)/12` | คำถามหลายระดับความยาก (`FR03`) ต้องผ่านผู้เชี่ยวชาญตรวจและแยกชุดออกจาก Held-out Set ของ R1; การสุ่มคำถามขั้นสูง (`FR07`) ให้น้ำหนักสมรรถนะ `C01–C15` ที่คะแนนต่ำหรือยังไม่เคยฝึก; ตัวอย่างคำตอบ (`FR12`) แสดงเฉพาะชุดที่มนุษย์รับรองแล้ว |
@@ -338,5 +338,5 @@
 |---|---|
 | Guest | R1: หน้าสาธารณะ ประกาศ สมัคร และเข้าสู่ระบบ; R2: เปิดทดลองฝึกของ Guest (`UC01`) หลังย้ายสู่ Cloud |
-| Registered User | R1: โพรไฟล์ เซสชันข้อความ ข้อมูลป้อนกลับ ประวัติ ความยินยอม และ DSR; R2: เสียง/STT จับเวลา ตัวอย่างคำตอบ หลายระดับ และ Skill Radar; R3: แพ็กเกจ/ชำระเงิน (Sandbox) และความยินยอมติดต่อวิจัย (`FR18`) |
+| Registered User | R1: โพรไฟล์ เซสชันข้อความ ข้อมูลป้อนกลับ ประวัติ ความยินยอม และ DSR; R2 Planned: จับเวลา ตัวอย่างคำตอบ หลายระดับ และ Skill Radar *(R2 Conditional Voice: เสียง/STT เปิดใช้เมื่อผ่าน Voice Readiness Gate)*; R3: แพ็กเกจ/ชำระเงิน (Sandbox) และความยินยอมติดต่อวิจัย (`FR18`) |
 | System Admin | R1: สิทธิ์แยกหน้าที่สำหรับทบทวน/เผยแพร่/ย้อนรุ่น อ่านต้นทุน จัดการโควตา จัดการ DSR และอ่าน Audit Log (เข้าถึงคำตอบดิบเฉพาะส่งต่อที่อนุญาต); R2: จัดการผ่าน Admin CMS, Auto DSR และ Appeal Queue UI |
 | Finance Admin | บทบาท **R3** (จัดการรุ่นแพ็กเกจ อนุมัติคืนเงิน และดูตัวชี้วัดธุรกิจใน Payment Sandbox Mode) ปฏิเสธสิทธิ์การเข้าถึงบัญชีต้นทุน AI ใน R1–R2 |
@@ -371,5 +371,5 @@
 | UC03 | ตั้งค่าโพรไฟล์และเป้าหมายการฝึก | Registered User | R1 — FR02 |
 | UC04 | ฝึกสัมภาษณ์แบบข้อความ | Registered User | R1 — FR04, FR05, FR33, FR37 |
-| UC05 | ฝึกสัมภาษณ์ด้วยเสียง | Registered User | R2 — FR05-V, FR05.1, FR10 |
+| UC05 | ฝึกสัมภาษณ์ด้วยเสียง *(Conditional)* | Registered User | **R2 Conditional (`CR-001`)** — `FR05-V, FR05.1, FR10, FR16(Voice/Mixed)` *(เปิดใช้เมื่อผ่าน Voice Readiness Gate `VG-01`–`VG-08`)* |
 | UC06 | ดูผลการประเมินรูบริกและข้อมูลป้อนกลับ | Registered User | R1 — FR08, FR11 |
 | UC07 | ดูประวัติการฝึกของตน | Registered User | ประวัติ R1 — FR14 ส่วนสรุปพื้นฐาน — FR13 อยู่ใน R2 |
@@ -389,5 +389,5 @@
 | **UC02/03** *(R1)* | ผู้เยี่ยมชมสมัครได้; ผู้แก้โพรไฟล์ต้องยืนยันตัวตน | สมัคร ยืนยันอีเมล เข้า/ออกจากระบบ รีเซ็ตรหัสผ่าน ตรวจสิทธิ์เซสชัน และแก้เฉพาะโพรไฟล์ฝึกงานวิศวกรซอฟต์แวร์ของตน | ขอบเขตบัญชีถูกต้อง ปฏิเสธคำขอข้ามผู้ใช้ ดู `TC-001/002/003/005` |
 | **UC04** *(R1)* | ผู้ใช้ยืนยันตัวตนและเลือกประเภทคำถามที่เผยแพร่แล้ว | เปิดเซสชัน (พร้อมกันซ้ำพื้นฐาน `FR07`), บันทึกร่างอัตโนมัติ, ปฏิเสธคำตอบว่าง, ส่งคำขอด้วย Idempotency Key และ Core สร้างงาน + Outbox ในธุรกรรมเดียว | งานและ outbox สอดคล้องกัน กู้ร่างหรือจัดการความล้มเหลวได้ตามเงื่อนไข ดู `TC-006–010`, `TC-017` |
-| **UC05** *(R2)* | ผู้ใช้ยืนยันตัวตน, เลือกโหมด Voice/Mixed และอนุญาตไมโครโฟน | อัดเสียงอัปโหลดให้ Core ตรวจ MIME/ขนาด, FastAPI ถอดเสียงและคำนวณตัวชี้วัดการพูด, **ผู้ใช้ตรวจแก้ข้อความถอดเสียง** แล้วส่งเข้า Worker; หากไม่ Opt-in (`FR05.1`) ระบบลบไฟล์เสียงดิบหลังเสร็จ | ข้อความถอดเสียงผ่านการยืนยันจากผู้ใช้ก่อนประเมิน, วัดความเร็วพูด/หยุด/คำฟุ่มเฟือย, จัดการไฟล์เสียงตามความยินยอม |
+| **UC05** *(R2 Conditional — `CR-001`)* | ระบบผ่าน **`Voice Readiness Gate` (`VG-01`–`VG-08`)** และเปิด Feature Flag แล้ว; ผู้ใช้ยืนยันตัวตน, เลือกโหมด Voice/Mixed และอนุญาตไมโครโฟน *(หากยังไม่เปิดใช้ เส้นทางเสียงถูกปฏิเสธและใช้ Text Fallback `UC04`)* | อัดเสียงอัปโหลดให้ Core ตรวจ MIME/ขนาด, FastAPI ถอดเสียงและคำนวณตัวชี้วัดการพูด, **ผู้ใช้ตรวจแก้ข้อความถอดเสียง** แล้วส่งเข้า Worker; หากไม่ Opt-in (`FR05.1`) ระบบลบไฟล์เสียงดิบหลังเสร็จ | ข้อความถอดเสียงผ่านการยืนยันจากผู้ใช้ก่อนประเมิน, วัดความเร็วพูด/หยุด/คำฟุ่มเฟือย, จัดการไฟล์เสียงตามความยินยอม |
 | **UC06/07** *(R1–R2)* | เซสชัน ผล และประวัติเป็นของผู้ใช้ | อ่านสถานะ คะแนน 0–100 (หรือ `null` + เหตุผล) และหลักฐานอ้างอิง; ดู กรอง นำรายการออกจากมุมมอง และส่งออกผ่าน FR35; ใน R2 ดู Skill Radar 5 มิติและพัฒนาการ (`FR13`) | ปฏิเสธผลของผู้อื่น; ไม่นำผล `null` มาเฉลี่ยใน Skill Radar ดู `TC-003/004/011/013/018/020` |
 | **UC08** *(R1)* | ผู้ยื่นยืนยันตัวตน; ผู้ดำเนินงานมีสิทธิ์เฉพาะกรณี | จัดการความยินยอมแยกวัตถุประสงค์ (`FR17`) หรือยื่นคำขอเข้าถึง ส่งออก หรือลบ (`FR35`) ติดตามสถานะจนปิดเรื่องและส่งผลลบสู่สำรองข้อมูล | หลักฐานการเปลี่ยนความยินยอม คำขอ และบันทึกการปิดที่ตรวจสอบได้ ดู `TC-019/020` และ `PRIV-C01` |
@@ -427,7 +427,7 @@
 ```
 
-#### 3.7.2 การสัมภาษณ์ด้วยเสียงในรอบ R2 (R2 Voice & STT Sequence)
-
-แผนภาพแสดงลำดับการทำงานเมื่อเปิดใช้งานระบบเสียงในระยะ R2 (คงข้อกำหนดบังคับให้ผู้ใช้ตรวจสอบและแก้ไขข้อความถอดเสียงก่อนประเมิน และลบทิ้งไฟล์เสียงดิบเมื่อไม่ยินยอม `FR05.1`) ทั้งนี้ D11 ต้นทางคงไว้เป็นอ้างอิงย้อนหลัง
+#### 3.7.2 การสัมภาษณ์ด้วยเสียงในรอบ R2 (`R2 CONDITIONAL — SUBJECT TO APPROVAL` · `CR-001`)
+
+แผนภาพแสดงลำดับการทำงานเฉพาะเมื่อระบบเสียงผ่าน **`Voice Readiness Gate` (`VG-01`–`VG-08`)** และได้รับอนุมัติเปิดใช้งานในระยะ R2 (คงข้อกำหนดบังคับให้ผู้ใช้ตรวจสอบและแก้ไขข้อความถอดเสียงก่อนประเมิน, ลบทิ้งไฟล์เสียงดิบเมื่อไม่ยินยอม `FR05.1`, และรักษา Text Fallback ใน 3.7.1) ทั้งนี้ D11 ต้นทางคงไว้เป็นอ้างอิงย้อนหลัง
 
 ```mermaid
@@ -526,5 +526,5 @@
 |---|---|---|
 | R1 Responsive Web รวมเบราว์เซอร์มือถือ | Guest อ่านหน้าสาธารณะ สมัครหรือเข้าสู่ระบบ Registered User ฝึกข้อความและดูข้อมูลตนเอง System Admin ดำเนินงานตามสิทธิ์รายกระทำ | ใช้การตรวจสิทธิ์จากเซิร์ฟเวอร์ Finance Admin และ Researcher ไม่มีสิทธิ์ผู้ดูแลใน R1 |
-| R2 เว็บและเสียง | Guest ทดลองในขอบเขต UC01 ภายใต้โควตา สมาชิกเลือกโหมดและจัดการความยินยอมเก็บเสียงได้ | แยกประวัติของสมาชิกจากการทดลอง ผู้ใช้ตรวจคำถอดเสียงก่อนส่ง ห้ามเปิดสิทธิ์ Finance หรือ Researcher |
+| R2 เว็บและเสียง *(Conditional)* | Guest ทดลองในขอบเขต UC01 ภายใต้โควตา; สมาชิกเลือกจับเวลา/หลายระดับ/Radar *(และเลือกโหมด Voice/เสียงเมื่อผ่าน Voice Readiness Gate)* | แยกประวัติของสมาชิกจากการทดลอง; ห้ามเปิดสิทธิ์ Voice/Finance/Researcher เมื่อยังไม่ผ่านเงื่อนไข |
 | Native Mobile | เลื่อนพัฒนาออกจาก R1–R3 เป็นส่วนเสริม/งานอนาคตตามมติ `OD-02` แทนที่ `D-M01` | รายละเอียดการอนุญาตและกรณีทดสอบ Native แยกจากการยอมรับ R1 |
 | พาณิชย์และพอร์ทัลวิจัย | R3 เปิด Finance Admin สำหรับ Sandbox และ Researcher สำหรับโครงการที่ได้รับสิทธิ์ | การทบทวนการศึกษา P0/R1 ใช้การมอบหมายเฉพาะและข้อมูลที่ลดการระบุตัวบุคคล |
@@ -540,5 +540,5 @@
 |---|---|---|---|
 | **โควตาการฝึก/ประเมิน AI รายวัน** | จำกัดเพดานขั้นต่ำตามนโยบาย R3 | ขยายเพดานรายวันสำหรับผู้ฝึกประจำ | เพดานสูงสุดภายใต้ขีดจำกัดความเสถียรระบบ |
-| **โหมดฝึกสัมภาษณ์** | Text Interview (`FR05`) | Text + Timed (`FR06`) + Multi-difficulty (`FR03`) | Text + Voice/STT & Speech Metrics + Mixed (`FR16`) |
+| **โหมดฝึกสัมภาษณ์** | Text Interview (`FR05`) | Text + Timed (`FR06`) + Multi-difficulty (`FR03`) | Text + Mixed/Voice *(R2 Conditional เมื่อ Activate)* (`FR16`) |
 | **การวิเคราะห์และตัวอย่างคำตอบ** | ประวัติพื้นฐาน (`FR14`) + Feedback | + ตัวอย่างคำตอบ (`FR12`) + Skill Radar (`FR13`) | + วิเคราะห์พัฒนาการเชิงลึก + ไวยากรณ์อังกฤษ (`FR09`) |
 | **การกำกับรุ่นราคาและรอบบิล (`FR30`)** | ไม่มีค่าใช้จ่ายจำลอง | จำลองรอบบิลรายเดือนใน Sandbox | จำลองรอบบิล + Auto-Renew (`FR26`) + คืนเงิน (`FR27`) |
@@ -600,5 +600,5 @@
 | **Identity & Access** | `identity.users`, `identity.auth_identities`, `identity.refresh_sessions`, `identity.user_profiles` | `id (UUID PK)`, `email (UNIQUE)`, `role ENUM(guest, user, system_admin, finance_admin, researcher)`, `account_status`, `target_track ('SE_INTERN_FUNDAMENTAL')`, `token_hash`, `revoked_at` |
 | **Content & Versioning** | `content.question_bank`, `content.rubric_versions`, `content.ai_config_versions`, `content.example_responses` *(R2)* | `question_id`, `category (4 ประเภท)`, `competency_tags (C01–C15)`, `difficulty ('fundamental' ใน R1; ขยาย FR03 ใน R2)`, `version`, `status (draft/reviewed/published/rolled_back)`, `rubric_weights_json`, `prompt_template_version` |
-| **Interview & Voice (R2)** | `interview.sessions`, `interview.session_questions`, `interview.answers` | `session_id`, `user_id (FK)`, `mode (text ใน R1; voice/mixed ใน R2)`, `time_limit_sec (R2 FR06)`, `question_id` (ห้ามซ้ำใน session ตาม `FR07`), `draft_text`, `submitted_text`, `audio_object_key (nullable; ลบเมื่อไม่ Opt-in FR05.1)`, `transcript_raw`, `transcript_edited`, `speech_metrics_json` |
+| **Interview & Voice (`R2 Conditional`)** | `interview.sessions`, `interview.session_questions`, `interview.answers` | `session_id`, `user_id (FK)`, `mode (text เป็น Core Default; voice/mixed เฉพาะ R2 Conditional)`, `time_limit_sec (R2 FR06)`, `question_id` (ห้ามซ้ำใน session ตาม `FR07`), `draft_text`, `submitted_text`, `audio_object_key (nullable; R2 Conditional ลบเมื่อไม่ Opt-in FR05.1)`, `transcript_raw`, `transcript_edited`, `speech_metrics_json` |
 | **Evaluation & Ledger** | `evaluation.jobs`, `evaluation.feedback`, `evaluation.appeals`, `platform.ai_quota_ledger` | `job_id`, `answer_id (FK)`, `attempt_no`, `status (queued/evaluating/completed/needs_review/failed)`, `overall_score (DECIMAL 0–100 nullable)`, `dimension_scores_json (incl. N/A reason)`, `evidence_spans_json`, `reason_code`, `model_version`, `token_in/out`, `latency_ms`, `estimated_cost (R2)`, `quota_bucket_date` |
 | **Privacy & DSR** | `privacy.consent_events`, `privacy.data_rights_requests` | `user_id`, `purpose (service_terms vs research_study vs audio_retention vs research_contact)`, `granted (BOOL)`, `withdrawn_at`, `dsr_type (access/export/delete)`, `dsr_status`, `sla_due_at`, `backup_purge_verified_at` |
@@ -739,5 +739,5 @@
 | `NFR09` | R1 — ขอบเขตหลักที่เสนอ | กำหนดการเก็บข้อความ ผล ข้อมูลติดตาม ข้อมูลสำรอง และ DSR สำหรับ R1 แยกจากเสียงใน R2 ระยะเก็บและ SLA การลบยังรออนุมัติ | ตรวจการเก็บที่อนุมัติ การถอนสิทธิ์ การหมดอายุผู้ให้บริการ การลบของผู้ประมวลผล และข้อผูกพันหลังคืนข้อมูลสำรอง พร้อมควบคุมวัตถุประสงค์วิจัยแยก | PENDING TEAM AND ADVISOR APPROVAL |
 | `NFR17` | R3 | [ความเป็นส่วนตัวในการวิจัย] คุ้มครองข้อมูลส่วนบุคคลในการวิจัย ขอบเขตแพลตฟอร์ม: การสืบค้นและส่งออกชุดข้อมูลวิจัยด้วย Differential Privacy จำกัดเฉพาะเว็บเพื่อความมั่นคงปลอดภัย (NFR17) | ตรวจสิทธิ์ตามโครงการ ตรวจแฟ้มก่อนส่งออก หากใช้ Differential Privacy ต้องระบุวิธี พารามิเตอร์ และหลักฐานการทดสอบก่อนอ้างผลการคุ้มครอง | PENDING TEAM APPROVAL |
-| `NFR18` | R2 | [การแยกข้อมูลเสียง] แยกและควบคุมการเข้าถึงเสียง ขอบเขตแพลตฟอร์ม: Private Object Storage ปิดกั้น Researcher จากการดาวน์โหลดเสียงดิบในทุกไคลเอนต์ (NFR18) | ตรวจการแยกเสียงและสิทธิ์เข้าถึง | PENDING TEAM APPROVAL |
+| `NFR18` | **R2 — Conditional Enhancement (Voice · CR-001)** | [การแยกข้อมูลเสียง] แยกและควบคุมการเข้าถึงเสียง ขอบเขตแพลตฟอร์ม: Private Object Storage ปิดกั้น Researcher จากการดาวน์โหลดเสียงดิบในทุกไคลเอนต์ *(บังคับใช้เฉพาะเมื่อ Voice ถูก Activate ตาม Voice Readiness Gate)* | ตรวจการแยกเสียงและสิทธิ์เข้าถึง (`R2-01` เมื่อ Activate / `TC-004` Deny เมื่อปิด) | CR-001 CANDIDATE — PENDING SIGN-OFF |
 | `NFR19` | R1 — ขอบเขตหลักที่เสนอ | บังคับสิทธิ์ขั้นต่ำตามระยะ การกระทำ และความเป็นเจ้าของ การอนุญาตวิจัยแยกตามวัตถุประสงค์ บทบาทผลิตภัณฑ์ไม่ให้สิทธิ์วิจัยโดยปริยาย | ตรวจการอนุญาตหรือปฏิเสธตามระยะ เจ้าของ และวันหมดอายุ รวมผลตนเองเทียบผู้อื่น การส่งออก การเข้าถึงวิจัย และสิทธิ์ผู้ดูแลที่แยกกัน | PENDING TEAM APPROVAL |
 | `NFR20` | R1 — ขอบเขตหลักที่เสนอ | [ความปลอดภัยของ LLM] ควบคุมความเสี่ยงในการใช้ LLM ขอบเขตแพลตฟอร์ม: ตรวจและสกัด Prompt Injection ฝั่งเซิร์ฟเวอร์ก่อนส่งต่อให้โมเดล AI (NFR20) | ตรวจการจัดการข้อมูลเข้าและผลที่ไม่เชื่อถือและการส่งต่อเพื่อทบทวนหรือจัดการความล้มเหลว | PENDING TEAM APPROVAL |
@@ -799,13 +799,13 @@
 | FR36 | R1 และ R2 | TC-016/TC-017/AI-C01/GOV-C01 / R2-05 | Interview/Worker & Quota | `REVISED_FR!A22:N22` | `PLANNED` |
 | FR03 | R2 | R2-02 | Auth/RBAC & Content | `REVISED_FR!A23:N23` | `PLANNED` |
-| FR05-V | R2 | R2-01 | AI / Tech Lead | `REVISED_FR!A24:N24` | `PLANNED` |
-| FR05.1 | R2 | R2-01 | Auth/RBAC & Content | `REVISED_FR!A25:N25` | `PLANNED` |
+| FR05-V | **R2 Conditional (Voice · CR-001)** | R2-01 *(NOT ACTIVATED จนกว่าจะผ่าน Gate)* | AI / Tech Lead | `REVISED_FR!A24:N24` | `PLANNED` *(NOT ACTIVATED)* |
+| FR05.1 | **R2 Conditional (Voice · CR-001)** | R2-01 *(NOT ACTIVATED จนกว่าจะผ่าน Gate)* | Auth/RBAC & Content | `REVISED_FR!A25:N25` | `PLANNED` *(NOT ACTIVATED)* |
 | FR06 | R2 | R2-02 | Interview/Worker & Quota | `REVISED_FR!A26:N26` | `PLANNED` |
 | FR07 | R1 และ R2 | TC-006 (ระดับพื้นฐานใน R1) / R2-02 | Interview/Worker & Quota | `REVISED_FR!A27:N27` | `PLANNED` |
 | FR09 | R2 | R2-03 | AI / Tech Lead | `REVISED_FR!A28:N28` | `PLANNED` |
-| FR10 | R2 | R2-01 | AI / Tech Lead | `REVISED_FR!A29:N29` | `PLANNED` |
+| FR10 | **R2 Conditional (Voice · CR-001)** | R2-01 *(NOT ACTIVATED จนกว่าจะผ่าน Gate)* | AI / Tech Lead | `REVISED_FR!A29:N29` | `PLANNED` *(NOT ACTIVATED)* |
 | FR12 | R2 | R2-02 | Auth/RBAC & Content | `REVISED_FR!A30:N30` | `PLANNED` |
 | FR13 | R2 | R2-03 | UX / Frontend | `REVISED_FR!A31:N31` | `PLANNED` |
-| FR16 | R2 | R2-01 | Interview/Worker & Quota | `REVISED_FR!A32:N32` | `PLANNED` |
+| FR16 | **R2 Conditional (Voice/Mixed · CR-001) / Core Text** | TC-004/FR05 (Text) + R2-01 *(Voice/Mixed: NOT ACTIVATED)* | Interview/Worker & Quota | `REVISED_FR!A32:N32` | `PLANNED` *(Text Core / Voice NOT ACTIVATED)* |
 | FR18 | R3 | R3-04 | Auth/RBAC & Content | `REVISED_FR!A33:N33` | `PLANNED` |
 | FR18.1 | R3 | R3-04 | Auth/RBAC & Content | `REVISED_FR!A34:N34` | `PLANNED` |
@@ -835,5 +835,5 @@
 | NFR09 | R1 — ขอบเขตหลักที่เสนอ | TC-020/PRIV-C01 | Auth/RBAC | `REVISED_NFR!A10:N10` | `PLANNED` |
 | NFR17 | R3 | R3-04 | Auth/RBAC + BA/QA | `REVISED_NFR!A11:N11` | `PLANNED` |
-| NFR18 | R2 | R2-01 | AI + Auth/RBAC | `REVISED_NFR!A12:N12` | `PLANNED` |
+| NFR18 | **R2 Conditional (Voice · CR-001)** | R2-01 *(NOT ACTIVATED จนกว่าจะผ่าน Gate)* | AI + Auth/RBAC | `REVISED_NFR!A12:N12` | `PLANNED` *(NOT ACTIVATED)* |
 | NFR19 | R1 — ขอบเขตหลักที่เสนอ | TC-003/TC-004/GOV-C01/PRIV-C01 | Auth/RBAC | `REVISED_NFR!A13:N13` | `PLANNED` |
 | NFR20 | R1 — ขอบเขตหลักที่เสนอ | TC-016/TC-017/AI-C01 | AI | `REVISED_NFR!A14:N14` | `PLANNED` |
@@ -866,11 +866,11 @@
 | FR04 (RBAC) | R1 — ขอบเขตหลักที่เสนอ | TC-006/GOV-C01 | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A12:S12` | `PLANNED` |
 | FR05 (RBAC) | R1 — ขอบเขตหลักที่เสนอ | TC-007/TC-008/GOV-C01 | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A13:S13` | `PLANNED` |
-| FR05-V (RBAC) | R2 | R2-01 + ปฏิเสธก่อนเปิดสิทธิ์ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A14:S14` | `PLANNED` |
-| FR05.1 (RBAC) | R2 | R2-01 + ปฏิเสธก่อนเปิดสิทธิ์ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A15:S15` | `PLANNED` |
+| FR05-V (RBAC) | **R2 Conditional (Voice · CR-001)** | TC-004 (Deny ACTIVE) / R2-01 *(NOT ACTIVATED)* | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A14:S14` | `PLANNED` |
+| FR05.1 (RBAC) | **R2 Conditional (Voice · CR-001)** | TC-004 (Deny ACTIVE) / R2-01 *(NOT ACTIVATED)* | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A15:S15` | `PLANNED` |
 | FR06 (RBAC) | R2 | R2-02 + ปฏิเสธก่อนเปิดสิทธิ์ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A16:S16` | `PLANNED` |
 | FR07 (RBAC) | R1 และ R2 | TC-006/GOV-C01 / R2-02 + ปฏิเสธก่อนเปิดสิทธิ์ | Auth/RBAC + Interview/Worker + QA | `REVISED_RBAC!A17:S17` | `PLANNED` |
 | FR08 (RBAC) | R1 — ขอบเขตหลักที่เสนอ | TC-003/TC-004/TC-011/TC-012/GOV-C01 | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A18:S18` | `PLANNED` |
 | FR09 (RBAC) | R2 | R2-03 + ปฏิเสธก่อนเปิดสิทธิ์ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A19:S19` | `PLANNED` |
-| FR10 (RBAC) | R2 | R2-01 + ปฏิเสธก่อนเปิดสิทธิ์ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A20:S20` | `PLANNED` |
+| FR10 (RBAC) | **R2 Conditional (Voice · CR-001)** | TC-004 (Deny ACTIVE) / R2-01 *(NOT ACTIVATED)* | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A20:S20` | `PLANNED` |
 | FR11 (RBAC) | R1 — ขอบเขตหลักที่เสนอ | TC-013/GOV-C01 | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A21:S21` | `PLANNED` |
 | FR12 (RBAC) | R2 | R2-02 + ปฏิเสธก่อนเปิดสิทธิ์ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A22:S22` | `PLANNED` |
@@ -878,5 +878,5 @@
 | FR14 (RBAC) | R1 — ขอบเขตหลักที่เสนอ | TC-003/TC-018/TC-020/GOV-C01/PRIV-C01 | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A24:S24` | `PLANNED` |
 | FR15 (RBAC) | R1 — ขอบเขตหลักที่เสนอ | TC-022/GOV-C01 | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A25:S25` | `PLANNED` |
-| FR16 (RBAC) | R2 | R2-01 + ปฏิเสธก่อนเปิดสิทธิ์ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A26:S26` | `PLANNED` |
+| FR16 (RBAC) | **R2 Conditional (Voice/Mixed · CR-001) / Core Text** | TC-004 (Deny Voice ACTIVE) / R2-01 *(NOT ACTIVATED)* | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A26:S26` | `PLANNED` |
 | FR17 (RBAC) | R1 — ขอบเขตหลักที่เสนอ | TC-019/GOV-C01 | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A27:S27` | `PLANNED` |
 | FR18 (RBAC) | R3 | R3-04 + ปฏิเสธก่อนเปิดสิทธิ์ | Auth/RBAC + ผู้รับผิดชอบเส้นทาง + QA | `REVISED_RBAC!A28:S28` | `PLANNED` |
@@ -905,4 +905,5 @@
 | OD-01 / AOD-01 | ทีมกำหนดกลุ่มเป้าหมายเป็น **General Software Engineer Internship — Fundamental Level** (แทน Software Developer) |
 | OD-02 (แทนที่ D-M01) | ทีมมีมติให้ R1 ใช้ Responsive Web Only และ **เลื่อน Native Mobile (`FR15-M`) ออกจากข้อผูกพัน R1–R3** ไปเป็นส่วนเสริม/งานอนาคต แทนที่มติเดิม `D-M01` |
+| **`CR-001`** *(CANDIDATE — PENDING SIGN-OFF)* | ปรับสถานะ Voice R2 (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`) เป็น **`R2 Conditional Enhancement`** ภายใต้ยุทธศาสตร์ **`Text-First, Voice-Ready`** และกำหนด **`Voice Readiness Gate` (`VG-01`–`VG-08`)** |
 | Typhoon 2 / AOD-06 | เลือกใช้โมเดล **Typhoon 2** (ทดลอง 8B vs เบากว่า) แบบ Self-hosted บน Colab GPU + ngrok ใน R1 พร้อม Inference Adapter สำหรับย้ายสู่ Cloud ใน R2 และคุมโควตา/ทรัพยากรตาม `FR38` |
 | AOD-09 | กำหนด **InterviewX DataHub** เป็น Offline Model Evaluation & Dataset Workbench สำหรับทดสอบโมเดลภายในทีม (ไม่เป็น Runtime Dependency) |
@@ -928,5 +929,5 @@
 | การเข้าถึงผิดขอบเขตหรือการลบไม่ครบ | กระทบความเป็นส่วนตัว | ประมวลผลภายใน Self-hosted, คุมสิทธิ์ ngrok token, ตรวจเจ้าของข้อมูล และหลักฐานการลบตาม หัวข้อ 4 และ 6.6 |
 | ความเสี่ยงด้านกรอบเวลา 12 เดือนสำหรับ 3 ระยะ (`R1–R3`) | ส่งมอบช้าหรือกระทบงานวิจัย AI | ใช้ **Staged Gate (`Gate R1 → R2 → R3`)** คุ้มครอง R1 Core (17 FRs) และงานวิจัย A/B/C ก่อน; คง `FR15-M` เป็น Stretch Bonus และปรับลดเฉพาะฟีเจอร์ R2/R3 ที่ไม่กระทบ RQ หากเวลาจำกัด |
-| ความคลาดเคลื่อนของ STT และความเป็นส่วนตัวไฟล์เสียง (R2) | คะแนนผิดจากคำถอดเสียงหรือไฟล์เสียงค้างในระบบ | บังคับให้ผู้ใช้ตรวจแก้ `transcript_edited` ก่อนประเมิน (`FR05-V`) และลบไฟล์เสียงดิบอัตโนมัติเว้นแต่มี Opt-in ชัดเจน (`FR05.1`) |
+| ความคลาดเคลื่อนของ STT และความเป็นส่วนตัวไฟล์เสียง (R2 Conditional) | คะแนนผิดจากคำถอดเสียงหรือไฟล์เสียงค้างในระบบ | ใช้ **`Voice Readiness Gate` (`VG-01`–`VG-08`)** ตรวจความเป็นไปได้ก่อนเข้า Sprint; เมื่อเปิดใช้ต้องบังคับตรวจแก้ `transcript_edited` ก่อนประเมิน (`FR05-V`), ลบไฟล์เสียงดิบอัตโนมัติเว้นแต่มี Opt-in (`FR05.1`), และคง `Text Fallback` เสมอ |
 | การเล่นซ้ำ Webhook หรือการคืนเงินซ้ำซ้อน (R3 Sandbox) | เปิดสิทธิ์ซ้ำ ออกใบเสร็จเกิน หรืออนุมัติคืนเงินไม่ชอบธรรม | บังคับตรวจ HMAC + `webhook_event_id` Unique + Idempotency Key (`FR23/25`) และแยกผู้ขอกับ `Finance Admin` ผู้อนุมัติคืนเงิน (`FR27`) |
 
@@ -941,5 +942,5 @@
 | **P0** | พ.ย. 2569 – ม.ค. 2570 | วิจัยกลุ่มเป้าหมาย `C01–C15`, ขออนุมัติ IRB (`AOD-07`), คลังคำถาม 50 ข้อ + รูบริก 5 มิติ และคัดเลือกขนาด Typhoon 2 ใน DataHub | BA/QA + PM/AI · **Gate P0:** IRB ผ่าน & ผู้เชี่ยวชาญอนุมัติคลัง 50 ข้อ |
 | **R1 แกนหลัก** | ม.ค. – พ.ค. 2570 *(17 FRs)* | Responsive Web Core, ฝึกข้อความ + กันซ้ำพื้นฐาน (`FR07`), ประเมินด้วย Typhoon 2 (Colab+ngrok) พร้อมหลักฐาน/STAR, ประวัติ, Outbox, PDPA DSR, Quota Guard (`FR38` R1) | ครบทั้ง 5 คน · **Gate R1:** ผ่าน `TC-001`–`024`, `AI/PRIV/GOV/OPS-C01` |
-| **R2 ขั้นสูง & Cloud** | พ.ค. – ก.ค. 2570 *(9 รหัสใหม่ + ขยาย R1)* | ย้ายสู่ Cloud GPU (`FR38` Cloud Budget), เสียง/STT & ตัวชี้วัดการพูด (`FR05-V/05.1/10/16`), จับเวลา, หลายระดับ, ตัวอย่างคำตอบ, ไวยากรณ์อังกฤษ, Skill Radar (`FR13`), `UC01`, UI 2 ภาษา, Admin CMS UIs | นรงศ์ศักดิ์ (Cloud/STT), สมหมาย (UI), กิติกร/จิรเมธ · **Gate R2:** Cloud Budget + STT + WCAG ผ่าน |
+| **R2 ขั้นสูง & Cloud (`Planned 5`) + เสียง (`Conditional 4`)** | พ.ค. – ก.ค. 2570 *(5 Planned + 4 Conditional Voice + ขยาย R1)* | ย้ายสู่ Cloud GPU (`FR38` Cloud Budget), จับเวลา, หลายระดับ, ตัวอย่างคำตอบ, ไวยากรณ์อังกฤษ, Skill Radar (`FR13`), `UC01`, UI 2 ภาษา, Admin CMS UIs *(+ เสียง/STT `FR05-V/05.1/10/16` เฉพาะเมื่อผ่าน **Voice Readiness Gate**)* | นรงศ์ศักดิ์ (Cloud/STT), สมหมาย (UI), กิติกร/จิรเมธ · **Gate R2:** Cloud Budget + WCAG + Regression R1 *(Voice ตรวจตาม Gate)* |
 | **R3 Sandbox & วิจัย** | ก.ค. – ก.ย. 2570 *(16 รหัสใหม่)* & ทดลอง AI จบ | ระบบแพ็กเกจ/ชำระเงิน/Webhook/ใบเสร็จ/ต่ออายุ/คืนเงิน/KPI (**Payment Gateway Sandbox Mode**, `FR19–31`), พอร์ทัล Researcher (`FR18/18.1/32.1`), รัน A/B/C (`TC-025`) & ประเมิน SUS | จิรเมธ (Sandbox), กิติกร (Portal/Plans), นรงศ์ศักดิ์ (A/B/C), ณัฐพล (QA/SUS) · **Gate R3:** Sandbox + Audit + ผลวิจัยครบ |
 | **Stretch Bonus (`OD-02`)** | ก.ย. – ต.ค. 2570 *(เฉพาะถ้าเหลือเวลา)* | Native Mobile (`FR15-M`) เชื่อม Shared REST API สำหรับ Registered User | สมหมาย (UX/Frontend Lead) + ทีม · ทำต่อเฉพาะเมื่อ `Gate R1–R3` และงานวิจัยผ่านครบแล้ว |
```

### `InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md`
- **ต้นฉบับที่รักษาไว้:** `01_FINAL_TH/InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md` (901 บรรทัด) → **Candidate:** `InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md` (908 บรรทัด) | **Diff:** `+29 / -22` บรรทัด

```diff
--- baseline/01_FINAL_TH/InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md
+++ 07_CR001_CANDIDATE_TH/InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md
@@ -1,6 +1,6 @@
 <a id="interviewx--แผนภาพสถาปัตยกรรมและสัญญาเชื่อมต่อ-v14-final"></a>
-# InterviewX v1.4 FINAL — แผนภาพสถาปัตยกรรมและสัญญาการเชื่อมต่อ (Architecture Diagrams and Interface Contracts)
-
-> **ฉบับขยายเพื่อทบทวน** บันทึกการลงนามวันที่ 27 ธ.ค. 2569 อ้างถึงเอกสารเดิม รายละเอียดที่เพิ่มและเกณฑ์ตรวจรับที่ปรับในฉบับนี้ยังรอการทบทวน ดู [มติและขอบเขตการอนุมัติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md)
+# InterviewX v1.4 CR-001 CANDIDATE — แผนภาพสถาปัตยกรรมและสัญญาการเชื่อมต่อ (Architecture Diagrams and Interface Contracts)
+
+> **ฉบับปรับปรุงภายใต้การควบคุม (`CR-001 CANDIDATE — Text-First, Voice-Ready`)** ปรับแก้เฉพาะจุดจากฉบับ `v1.4 FINAL` ด้วยการเติมป้ายกำกับและขอบเขตเส้นประ `R2 CONDITIONAL — SUBJECT TO APPROVAL` ตามคำขอ `CR-001` ที่ได้รับอนุญาตจาก PM & Tech Lead (2026-12-30) **คงโครงสร้าง Core Text Pipeline และ Diagram เดิมทั้งหมด · รอลงนามรับรอง `CR-001` อย่างเป็นทางการ** · ดู [มติและขอบเขตการอนุมัติ](./InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md)
 
 เอกสารนี้อธิบายสถาปัตยกรรมที่เสนอสำหรับ InterviewX ตั้งแต่การส่งคำตอบจนถึงการตรวจรับระบบ อ้างอิง [SRS](InterviewX_SRS_v1.4_CANDIDATE_TH.md) · [ระเบียบวิธีวิจัย](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md) · [กรณีทดสอบ](InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md) · [แผนส่งมอบ](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md)
@@ -86,9 +86,9 @@
 #### บัญชีและการฝึกสัมภาษณ์
 
-UC01–UC05 · Guest ทดลองฝึกได้ตั้งแต่ R2 ภายใต้โควตา ส่วนสมาชิกต้องมีเซสชันที่ยังใช้ได้ก่อนตั้งค่าโพรไฟล์หรือฝึกกับบัญชีตนเอง การเข้าสู่ระบบจึงเป็นเงื่อนไขก่อนเริ่ม UC03–UC05
-
-![บัญชีและการฝึกสัมภาษณ์](./diagrams/ix-usecase-practice.svg)
-
-**จุดขยายของ UC04** ขณะตั้งค่ารอบฝึก หากผู้ใช้เลือกจับเวลาและระบบเปิด `FR06` ใน R2 จึงเพิ่มตัวจับเวลา การฝึกแบบปกติทำได้ครบโดยไม่เลือกตัวจับเวลา ดู [การคัดคำถาม](#fig-2-1) และ [การถอดเสียง](#fig-7-1)
+UC01–UC05 · Guest ทดลองฝึกได้ตั้งแต่ R2 ภายใต้โควตา ส่วนสมาชิกต้องมีเซสชันที่ยังใช้ได้ก่อนตั้งค่าโพรไฟล์หรือฝึกกับบัญชีตนเอง การเข้าสู่ระบบจึงเป็นเงื่อนไขก่อนเริ่ม UC03–UC05 ทั้งนี้ **UC05 (ฝึกตอบด้วยเสียง) เป็น `R2 CONDITIONAL — SUBJECT TO APPROVAL` ภายใต้ Voice Readiness Gate (`CR-001`)**
+
+![บัญชีและการฝึกสัมภาษณ์](./diagrams/ix-usecase-practice_v1.4_CR001_CANDIDATE.svg)
+
+**จุดขยายของ UC04** ขณะตั้งค่ารอบฝึก หากผู้ใช้เลือกจับเวลาและระบบเปิด `FR06` ใน R2 จึงเพิ่มตัวจับเวลา การฝึกแบบปกติทำได้ครบโดยไม่เลือกตัวจับเวลา ดู [การคัดคำถาม](#fig-2-1) และ [การถอดเสียง (Conditional)](#fig-7-1)
 
 <details>
@@ -105,14 +105,18 @@
     Profile(["UC03 · R1<br/>ตั้งค่าโพรไฟล์และเป้าหมาย"])
     TextUC(["UC04 · R1<br/>ฝึกตอบด้วยข้อความ"])
-    VoiceUC(["UC05 · R2<br/>ฝึกตอบด้วยเสียง"])
+    subgraph condVoice["R2 CONDITIONAL — SUBJECT TO APPROVAL (CR-001)"]
+      direction LR
+      VoiceUC(["UC05 · R2 Conditional<br/>ฝึกตอบด้วยเสียง"])
+      Transcribe(["ถอดเสียงเป็นข้อความ"])
+      VoiceUC -.->|"«include»"| Transcribe
+    end
     TrialQuota(["ตรวจโควตาการทดลอง"])
     Timer(["ฝึกแบบจับเวลา · R2"])
     SelectQ(["คัดคำถามที่เผยแพร่แล้ว"])
-    Transcribe(["ถอดเสียงเป็นข้อความ"])
     Trial -.->|"«include»"| TrialQuota
     Timer -.->|"«extend»"| TextUC
     TextUC -.->|"«include»"| SelectQ
-    VoiceUC -.->|"«include»"| Transcribe
-  end
+  end
+  style condVoice stroke:#7b1fa2,stroke-dasharray: 6 4,fill:#faf4fc
   Guest --- Trial
   Guest --- Login
@@ -570,10 +574,10 @@
 ### 5.1 การส่งมอบซอฟต์แวร์และจุดตรวจงานวิจัย
 
-D19 · นับ FR ตามระยะที่ส่งมอบครั้งแรก รวม 42 รหัสบนเว็บ `FR07` ขั้นสูงเป็นงานต่อยอดใน R2 การผ่าน Gate R1 ยืนยันความพร้อมของระบบและแผนประเมิน ผล A/B/C และ SUS สรุปภายหลัง
+D19 · นับ FR ตามระยะที่ส่งมอบครั้งแรก รวม 42 รหัสบนเว็บ (`38` Planned + `4` R2 Conditional Voice ตาม `CR-001`) `FR07` ขั้นสูงเป็นงานต่อยอดใน R2 การผ่าน Gate R1 ยืนยันความพร้อมของระบบและแผนประเมิน ผล A/B/C และ SUS สรุปภายหลัง
 
 ```mermaid
 flowchart TD
   P["P0 · พ.ย. 69 – ม.ค. 70<br/>โจทย์ รูบริก และแผนทดลอง"] --> R1["R1 · ม.ค. – พ.ค. 70<br/>เว็บและข้อความ · 17 รหัส"]
-  R1 -->|ผ่าน Gate R1| R2["R2 · พ.ค. – ก.ค. 70<br/>เสียง Cloud และ UI · เพิ่ม 9 รหัส"]
+  R1 -->|ผ่าน Gate R1| R2["R2 · พ.ค. – ก.ค. 70<br/>Cloud และ UI · 5 Planned<br/>(+ 4 Conditional Voice เมื่อผ่าน Gate)"]
   R2 -->|ผ่าน Gate R2| R3["R3 · ก.ค. – ก.ย. 70<br/>Sandbox และพอร์ทัล · เพิ่ม 16 รหัส"]
   R1 -->|ตรึงรุ่นข้อความ| X["ทดสอบ A/B/C และ SUS<br/>เมื่อผ่านการอนุญาต"]
@@ -633,14 +637,14 @@
 ```
 
-## 7. การแยกข้อมูลเสียง ธุรกรรมจำลอง และการวิจัย
-
-- **เสียงใน R2** เก็บไฟล์ในพื้นที่ปิดตามอายุที่อนุมัติ ให้ผู้ใช้ยืนยันข้อความถอดเสียงก่อนประเมิน เก็บรุ่นที่ผู้ใช้ยืนยันแยกจากผลถอดเสียงครั้งแรก หากไม่มีสิทธิ์เก็บเสียงต่อให้ติดตามผลการลบรวมถึงสำเนาชั่วคราว
+## 7. การแยกข้อมูลเสียง (Conditional), ธุรกรรมจำลอง และการวิจัย
+
+- **เสียงใน R2 (`R2 CONDITIONAL — SUBJECT TO APPROVAL` ตาม `CR-001`):** เปิดใช้งานเฉพาะเมื่อผ่าน `Voice Readiness Gate` (`VG-01`–`VG-08`) และได้รับอนุมัติ; เก็บไฟล์ในพื้นที่ปิดตามอายุที่อนุมัติ ให้ผู้ใช้ยืนยันข้อความถอดเสียงก่อนประเมิน เก็บรุ่นที่ผู้ใช้ยืนยันแยกจากผลถอดเสียงครั้งแรก หากไม่มีสิทธิ์เก็บเสียงต่อให้ติดตามผลการลบรวมถึงสำเนาชั่วคราว โดย Text Evaluation Pipeline (`ภาพ 2.2`) ไม่พึ่งพา STT
 - **ธุรกรรม R3** แยกค่ากำหนด บัญชี และข้อมูล Sandbox ออกจากระบบรับเงินจริง ให้ Core ตรวจเหตุการณ์และบันทึกสถานะก่อนเปิดสิทธิ์ การแจ้งซ้ำต้องไม่ออกใบรับจำลองหรือเปิดสิทธิ์ซ้ำ
 - **พอร์ทัล R3** ระบุโครงการ วัตถุประสงค์ ฟิลด์ที่อนุญาต และวันหมดสิทธิ์ก่อนสร้างแฟ้ม ตรวจซ้ำก่อนดาวน์โหลด บันทึกเหตุการณ์ทั้งสำเร็จและถูกปฏิเสธ ห้ามส่งออกกุญแจเชื่อมตัวตน คำตอบดิบ หรือเสียงผ่านสิทธิ์นี้
 
 <a id="fig-7-1"></a>
-### 7.1 การถอดเสียงและอายุไฟล์ใน R2
-
-D11 · FR05-V / FR05.1 / FR10 / FR16 · R2-01 ผู้ใช้ต้องยืนยันข้อความก่อนนำไปให้คะแนน แสดงตัวชี้วัดการพูดแยกจากการประเมินเนื้อหา และไม่อนุมานบุคลิกภาพหรือความมั่นใจ
+### 7.1 การถอดเสียงและอายุไฟล์ใน R2 (`R2 CONDITIONAL — SUBJECT TO APPROVAL`)
+
+D11 · FR05-V / FR05.1 / FR10 / FR16(Voice/Mixed) · R2-01 *(ทำงานเฉพาะเมื่อ Voice ผ่าน Voice Readiness Gate; มิฉะนั้นเส้นทางเสียงถูกปฏิเสธและคง Text Fallback ตามภาพ 2.2)* ผู้ใช้ต้องยืนยันข้อความก่อนนำไปให้คะแนน แสดงตัวชี้วัดการพูดแยกจากการประเมินเนื้อหา และไม่อนุมานบุคลิกภาพหรือความมั่นใจ
 
 ```mermaid
@@ -845,6 +849,9 @@
     Worker --> DB
     Worker --> AI["FastAPI"]
-    Worker --> Audio[("คลังเสียงส่วนตัว R2")]
-  end
+    subgraph CondStorage["R2 CONDITIONAL — SUBJECT TO APPROVAL (CR-001)"]
+      Worker -.->|"เปิดใช้เมื่อผ่าน Gate"| Audio[("คลังเสียงส่วนตัว R2")]
+    end
+  end
+  style CondStorage stroke:#7b1fa2,stroke-dasharray: 6 4,fill:#faf4fc
   AI --> Target{"ปลายทางที่อนุมัติ"}
   Target -->|R1| A["GPU ที่ทีมควบคุม<br/>หรือ Colab ผ่าน ngrok เมื่อใช้ได้"]
```

### `diagrams/ix-usecase-practice_v1.4_CR001_CANDIDATE.svg`
- **ต้นฉบับที่รักษาไว้:** `01_FINAL_TH/diagrams/ix-usecase-practice.svg` (58 บรรทัด) → **Candidate:** `diagrams/ix-usecase-practice_v1.4_CR001_CANDIDATE.svg` (60 บรรทัด) | **Diff:** `+6 / -4` บรรทัด

```diff
--- baseline/01_FINAL_TH/diagrams/ix-usecase-practice.svg
+++ 07_CR001_CANDIDATE_TH/diagrams/ix-usecase-practice_v1.4_CR001_CANDIDATE.svg
@@ -37,7 +37,7 @@
 <text x="426" y="481" class="code">UC04 · R1</text>
 <text x="426" y="508">ฝึกตอบด้วยข้อความ</text>
-<ellipse cx="426" cy="645" rx="158" ry="45" fill="#e7effa" stroke="#355a7b" stroke-width="2"/>
-<text x="426" y="636" class="code">UC05 · R2</text>
-<text x="426" y="663">ฝึกตอบด้วยเสียง</text>
+<ellipse cx="426" cy="645" rx="158" ry="45" fill="#f3e5f5" stroke="#7b1fa2" stroke-width="2" stroke-dasharray="8 4"/>
+<text x="426" y="633" class="code" style="fill:#6a1b9a">UC05 · R2 CONDITIONAL (CR-001)</text>
+<text x="426" y="661">ฝึกตอบด้วยเสียง</text>
 <ellipse cx="921" cy="140" rx="158" ry="45" fill="#e9f6fa" stroke="#247694" stroke-width="2"/>
 <text x="921" y="147">ตรวจโควตาการทดลอง</text>
@@ -46,6 +46,8 @@
 <ellipse cx="921" cy="515" rx="158" ry="45" fill="#e9f6fa" stroke="#247694" stroke-width="2"/>
 <text x="921" y="522">คัดคำถามที่เผยแพร่แล้ว</text>
-<ellipse cx="921" cy="645" rx="158" ry="45" fill="#e9f6fa" stroke="#247694" stroke-width="2"/>
+<ellipse cx="921" cy="645" rx="158" ry="45" fill="#f3e5f5" stroke="#7b1fa2" stroke-width="2" stroke-dasharray="8 4"/>
 <text x="921" y="652">ถอดเสียงเป็นข้อความ</text>
+<rect x="255" y="582" width="840" height="126" rx="10" fill="none" stroke="#7b1fa2" stroke-width="2" stroke-dasharray="8 5"/>
+<text x="674" y="728" class="dep" style="fill:#6a1b9a">R2 CONDITIONAL — SUBJECT TO APPROVAL (Voice Readiness Gate VG-01..VG-08)</text>
 <path d="M584.00 140.00 L763.00 140.00" stroke="#075a91" stroke-dasharray="8 5" stroke-width="2" fill="none" marker-end="url(#open-inc)"/>
 <text x="674" y="128.0" class="dep" style="fill:#075a91">«include»</text>
```

### `InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md`
- **ต้นฉบับที่รักษาไว้:** `01_FINAL_TH/InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md` (151 บรรทัด) → **Candidate:** `InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md` (156 บรรทัด) | **Diff:** `+17 / -12` บรรทัด

```diff
--- baseline/01_FINAL_TH/InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md
+++ 07_CR001_CANDIDATE_TH/InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md
@@ -1,8 +1,8 @@
 <a id="interviewx--testing-strategy--requirements-traceability-v14-final"></a>
-# InterviewX v1.4 FINAL — กลยุทธ์การทดสอบและการตรวจสอบย้อนกลับข้อกำหนด (Testing Strategy & Requirements Traceability)
+# InterviewX v1.4 CR-001 CANDIDATE — กลยุทธ์การทดสอบและการตรวจสอบย้อนกลับข้อกำหนด (Testing Strategy & Requirements Traceability)
 
-> **ฉบับขยายเพื่อทบทวน** บันทึกการลงนามวันที่ 27 ธ.ค. 2569 อ้างถึงเอกสารเดิม รายละเอียดที่เพิ่มและเกณฑ์ตรวจรับที่ปรับในฉบับนี้ยังรอการทบทวน ดู [มติและขอบเขตการอนุมัติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md)
+> **ฉบับปรับปรุงภายใต้การควบคุม (`CR-001 CANDIDATE — Text-First, Voice-Ready`)** ปรับแก้เฉพาะจุดจากฉบับ `v1.4 FINAL` ตามคำขอ `CR-001` ที่ได้รับอนุญาตจาก PM & Tech Lead (2026-12-30) **คงรหัส Test Case เดิมทั้งหมด และแยก Delivery Classification ออกจาก Test Execution Status · รอลงนามรับรอง `CR-001` อย่างเป็นทางการ** · ดู [มติและขอบเขตการอนุมัติ](./InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md)
 
-เอกสารฉบับนี้ต่อยอดจากเอกสารฐาน Q และ TC v1.3 DRAFT เพื่อกำหนดกลยุทธ์การทดสอบเชิงลึกสำหรับแผนส่งมอบ 1 ปี (**`R1 Core → R2 Enhanced AI, Voice & Cloud → R3 Commercial Sandbox & Researcher Portal = 42 FRs`** บน Responsive Web) ควบคู่กับสมุดงาน [RTM ฉบับใช้งานจริง](InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx) แผ่นงาน `REVISED_RTM_V1_4` (เชื่อมโยงเซลล์ต้นทาง รหัส ระยะ เกณฑ์ยอมรับ กรณีทดสอบ วิธี ผู้รับผิดชอบ และหลักฐาน) ทั้งนี้ **ทุกกรณีทดสอบยังคงสถานะ `PLANNED`** จนกว่าจะดำเนินการรันทดสอบจริงและแนบหลักฐานตามระเบียบวิธี (ส่วน `FR15-M` Native Mobile Stretch Bonus อยู่นอกข้อผูกพันหลัก 1 ปีตามมติ `OD-02`)
+เอกสารฉบับนี้ต่อยอดจากเอกสารฐาน Q และ TC v1.3 DRAFT เพื่อกำหนดกลยุทธ์การทดสอบเชิงลึกสำหรับแผนส่งมอบ 1 ปี (**`R1 Core → R2 Planned Cloud/UX & Conditional Voice → R3 Commercial Sandbox & Researcher Portal = 42 FRs`: `38` Planned + `4` Conditional Voice** บน Responsive Web) ควบคู่กับสมุดงาน [RTM ฉบับ Candidate](./InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) แผ่นงาน `REVISED_RTM_V1_4` (เชื่อมโยงเซลล์ต้นทาง รหัส ระยะ เกณฑ์ยอมรับ กรณีทดสอบ วิธี ผู้รับผิดชอบ หลักฐาน Delivery Classification และ Execution Applicability) ทั้งนี้ **ทุกกรณีทดสอบยังคงสถานะ `PLANNED` (หรือ `NOT ACTIVATED` สำหรับ `R2-01` จนกว่า Voice จะผ่าน Gate)** และ **ห้ามรายงาน `PASSED` สำหรับกรณีที่ยังไม่ได้รันทดสอบจริง** (ส่วน `FR15-M` Native Mobile Stretch Bonus อยู่นอกข้อผูกพันหลัก 1 ปีตามมติ `OD-02`)
 
 <a id="1-software-and-research-test-lanes"></a>
@@ -17,5 +17,5 @@
 | ชุดข้อมูลและงานวิจัย AI (AI Eval & Dataset) | ตรวจสิทธิ์สินทรัพย์, รุ่นที่ทบทวนแล้ว, การแยกชุดแบบ Zero Data Leakage ใน DataHub, Blind Rating, Evidence Validity, Score Coverage และผลกระทบความล้มเหลว | [ระเบียบวิธีวิจัย](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md) รายงาน Paired MAE, ICC, Correlation และ Latency ภายใต้เกณฑ์ `NFR02` ที่อนุมัติ |
 | การใช้งานจริงและการเข้าถึง (UX / Usability / WCAG) | ประเมิน **SUS** ในภารกิจ R1 มาตรฐานแยกจากการถามประโยชน์ข้อเสนอแนะ และตรวจ WCAG 2.2 AA ทั้งอัตโนมัติและคีย์บอร์ด/Screen Reader | บันทึกภารกิจลดการระบุตัวบุคคล, ผลตรวจ Accessibility และผล SUS หลังได้รับอนุมัติ (`AOD-07`) |
-| ฟีเจอร์ระยะ R2 และ R3 (Cloud, Voice/STT & Billing Sandbox) | **R2:** ตรวจ STT/Speech Metrics (`FR05-V/10`), จับเวลา, Skill Radar (`FR13`), Cloud Budget (`FR38` R2), Admin CMS UI; **R3:** ตรวจ **Payment Gateway Sandbox** Webhook HMAC/Idempotency/Refund/Entitlement (`FR19–31`) และ Researcher Portal (`FR18.1/32.1`) | หลักฐานทดสอบ `R2-01`–`R2-05` และ `R3-01`–`R3-04`, Sandbox Webhook Logs, Audit Logs และผล **Regression R1–R2** |
+| ฟีเจอร์ระยะ R2 และ R3 (Cloud, Planned UX, Billing Sandbox & Conditional Voice/STT) | **R2 Planned:** ตรวจจับเวลา, หลายระดับ, ไวยากรณ์อังกฤษ, Skill Radar (`FR13`), Cloud Budget (`FR38` R2), Admin CMS UI (`R2-02`–`R2-05`); **R2 Conditional Voice (`R2-01` — รันเฉพาะเมื่อผ่าน Voice Readiness Gate):** ตรวจ STT/Speech Metrics (`FR05-V/10`), Transcript Confirmation & Audio TTL (`FR05.1/NFR18`), ขณะที่ **`TC-004` ต้องตรวจปฏิเสธเส้นทาง Voice เสมอเมื่อยังไม่ Activate**; **R3:** ตรวจ **Payment Gateway Sandbox** Webhook HMAC/Idempotency/Refund/Entitlement (`FR19–31`) และ Researcher Portal (`FR18.1/32.1`) | หลักฐานทดสอบ `R2-02`–`R2-05` (`+ R2-01` เมื่อ Activate Voice) และ `R3-01`–`R3-04`, Sandbox Webhook Logs, Audit Logs และผล **Regression R1–R2** |
 
 ### 1.1 สถาปัตยกรรมสภาพแวดล้อมทดสอบและการแยกชุดข้อมูล (Test Environments & Fixture Isolation)
@@ -25,5 +25,5 @@
 | **E1: Local / CI Automated (`Mock LLM`)** | NestJS + PostgreSQL + Redis Testcontainers + Deterministic Mock FastAPI | ทดสอบ Unit, Contract, API Integration, Outbox, Idempotency และ Web E2E ในทุก Pull Request | ใช้เฉพาะ Synthetic Fixtures; **ห้ามมี PII จริงและห้ามต่อ Internet/Colab** |
 | **E2: Staging R1 (`Colab GPU + ngrok`)** | ระบบ R1 ครบชุด + FastAPI เชื่อม Typhoon 2 ผ่าน `ngrok` Auth Tunnel | ทดสอบบูรณาการ AI จริง, วัด Latency (`PERF-C01`), ซ้อม Tunnel ขาด (`OPS-C01`) และตรวจความสอดคล้อง JSON | จำกัดสิทธิ์ `ngrok` Token, Rate Limit และใช้เฉพาะข้อมูลสังเคราะห์หรือชุดที่ได้รับอนุมัติ |
-| **E3: Staging R2 (`Cloud GPU + STT + MinIO`)** | Cloud Inference Adapter + STT Worker + Private Object Storage (MinIO) | ทดสอบ Voice/Transcript (`R2-01`), Cloud Monetary Budget (`R2-04`) และ Bilingual/CMS (`R2-03/05`) | ตรวจ Private Bucket ACL (ห้าม Public URL) และทดสอบ Job ลบเสียงตาม TTL |
+| **E3: Staging R2 (`Cloud GPU + [Conditional STT + MinIO]`)** | Cloud Inference Adapter *(+ STT Worker & Private Object Storage MinIO เฉพาะเมื่อเปิดพัฒนา Voice ตาม Gate)* | ทดสอบ Cloud Monetary Budget (`R2-04`), Bilingual/CMS (`R2-03/05`), R2 Planned (`R2-02`), และ Voice/Transcript (`R2-01` เมื่อผ่าน `VG-01`–`VG-08`) | ตรวจ Private Bucket ACL (ห้าม Public URL) และทดสอบ Job ลบเสียงตาม TTL เมื่อเปิดใช้ Voice |
 | **E4: Staging R3 (`Payment Sandbox Mode`)** | R1–R2 + Billing Module ต่อ Payment Gateway Sandbox + Webhook Simulator | ทดสอบ Checkout, HMAC Signature, Duplicate/Out-of-order Webhook, Refund Separation และ Researcher Export (`R3-01`–`04`) | **ใช้เฉพาะ Test Mode API Key / บัตรทดสอบ** และติดป้าย "เอกสารจำลอง/Sandbox" บนใบเสร็จทุกใบ |
 | **E5: InterviewX DataHub (`Offline Workbench`)** | Python Evaluation Workbench + Held-out Lock Vault | เปรียบเทียบ Typhoon 2 (8B vs เบากว่า) บน Calibration Split และรัน A/B/C (`TC-025`) | **แยกออกจากระบบจริง 100%**; ล็อกสิทธิ์ Held-out Set และห้ามเชื่อมต่อ Prod DB |
@@ -109,5 +109,5 @@
 ## 5. กรณีทดสอบที่เสนอเพิ่มตามระยะ R2 และ R3
 
-รหัส `R2-01` ถึง `R3-04` ใช้เชื่อมโยงกับ [SRS หัวข้อ 8](InterviewX_SRS_v1.4_CANDIDATE_TH.md#chapter-8) และ [แผนภาพสถาปัตยกรรม](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md) ทั้งหมดอยู่ในสถานะ **`PLANNED`** โดยต้องทดสอบ **การปฏิเสธในระยะก่อนเปิดใช้** (ใน R1 เส้นทาง R2/R3 ต้องถูกปิด) และทดสอบทั้งกรณีบวก/ลบเมื่อเปิดใช้งานใน R2–R3
+รหัส `R2-01` ถึง `R3-04` ใช้เชื่อมโยงกับ [SRS หัวข้อ 8](./InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md#chapter-8) และ [แผนภาพสถาปัตยกรรม](./InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md) ทั้งหมดอยู่ในสถานะ **`PLANNED`** (สำหรับ `R2-01` มีสถานะบังคับใช้คือ **`NOT ACTIVATED`** จนกว่า Voice จะผ่าน `Voice Readiness Gate`) โดยต้องทดสอบ **การปฏิเสธในระยะก่อนเปิดใช้** (ใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate เส้นทาง Voice/R3 ต้องถูกปิดและตรวจผ่าน `TC-004` เสมอ) และทดสอบทั้งกรณีบวก/ลบเมื่อเปิดใช้งานใน R2–R3
 
 ### 5.1 รายละเอียดกรณีทดสอบ `R2-01` ถึง `R3-04`
@@ -115,5 +115,5 @@
 | รหัส & ขอบเขต FR/NFR | เจ้าของหลัก | กรณีทดสอบบวก (Positive) และกรณีลบ/ขอบเขตอันตราย (Negative / Edge) | หลักฐานที่คาดหวัง |
 |---|---|---|---|
-| **R2-01** (`FR05-V, FR05.1, FR10, FR16, NFR18`) · เสียง STT & Storage Isolation | นรงศ์ศักดิ์ / กิติกร / จิรเมธ | **บวก:** เลือก Text/Voice/Mixed, อัดเสียง → ถอดความ → แก้คำถอดความและกดยืนยันก่อนประเมิน (`FR05`), คำนวณ WPM/Filler Words; **ลบ:** ผู้ใช้ปฏิเสธเก็บเสียงต่อ (`FR05.1`), พยายามเข้าไฟล์เสียงผ่าน URL สาธารณะ, `Researcher` ขอโหลดเสียงดิบ (`NFR18`), หรือตรวจการสร้างข้อความอนุมานบุคลิกภาพ | Transcript เวอร์ชันที่ยืนยัน, Log งานลบเสียง TTL=0, ผลปฏิเสธ Public URL & Researcher Download, และยืนยันไม่มีคำกล่าวอ้างบุคลิกภาพ |
+| **R2-01** (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`) · เสียง STT & Storage Isolation **[`R2 CONDITIONAL` — Applicability: `NOT ACTIVATED` จนกว่าจะผ่าน `VG-01`..`VG-08`]** | นรงศ์ศักดิ์ / กิติกร / จิรเมธ | **เมื่อยังไม่ Activate:** ตรวจยืนยันใน `TC-004` ว่าเส้นทาง `/voice/*` ถูกปฏิเสธและโหมด Text (`FR05/16`) ทำงานได้ 100%; **เมื่อ Activate (`GO`/`PARTIAL GO`) — บวก:** เลือก Text/Voice/Mixed, อัดเสียง → ถอดความ → แก้คำถอดความและกดยืนยันก่อนประเมิน (`FR05`), คำนวณ WPM/Filler Words; **ลบ:** ผู้ใช้ปฏิเสธเก็บเสียงต่อ (`FR05.1`), พยายามเข้าไฟล์เสียงผ่าน URL สาธารณะ, `Researcher` ขอโหลดเสียงดิบ (`NFR18`), ทดสอบ Text Fallback เมื่อ STT ล้มเหลว, หรือตรวจไม่ให้มีข้อความอนุมานบุคลิกภาพ | Transcript เวอร์ชันที่ยืนยัน, Log งานลบเสียง TTL=0, ผลปฏิเสธ Public URL & Researcher Download, หลักฐาน Text Fallback และยืนยันไม่มีคำกล่าวอ้างบุคลิกภาพ *(สถานะ: `NOT ACTIVATED` / `PLANNED`)* |
 | **R2-02** (`FR03, FR06, FR07, FR12`) · ระดับ จับเวลา & ตัวอย่าง | กิติกร / จิรเมธ | **บวก:** เลือกระดับความยาก (`FR03`), นับถอยหลังและ Auto-submit/เตือนเมื่อหมดเวลา (`FR06` ผ่าน Keyboard/Screen Reader), แสดงตัวอย่างคำตอบที่ทบทวนแล้วหลังส่ง (`FR12`); **ลบ:** เรียกดูตัวอย่างคำตอบก่อนส่งคำตอบ (ต้องห้ามเผยแพร่), กันซ้ำข้ามหลายรอบเมื่อคลังสลับระดับ (`FR07`) | รหัสโจทย์ตามระดับ, เหตุการณ์หมดเวลา, หลักฐานปฏิเสธ Preview คำตอบเฉลยก่อนส่ง, Accessibility Check |
 | **R2-03** (`FR09, FR13, NFR07`) · อังกฤษ, Radar & สองภาษา | นรงศ์ศักดิ์ / สมหมาย | **บวก:** สลับภาษา UI ไทย/อังกฤษเต็มรูปแบบ (`NFR07`), แสดงกราฟ **Skill Radar & Analytics (`FR13`)** ข้ามหลายรอบ, ประเมินไวยากรณ์อังกฤษพื้นฐาน (`FR09`); **ลบ:** ตรวจว่าคะแนนไวยากรณ์ไม่ปนทับคะแนนเนื้อหา, และ **Skill Radar ห้ามแปลงค่า `N/A` หรือ `null` เป็น 0** | ภาพหน้าจอ UI 2 ภาษา, JSON เปรียบเทียบข้อมูลดิบกับจุดบนกราฟ Radar ยืนยันไม่แทน `null` ด้วย `0` |
@@ -131,6 +131,6 @@
 | **ทุก Pull Request (`CI Fast Gate`)** | Typecheck + Lint + Unit Tests + Contract Schema Tests + Static Secret Scan + Dual Code Review (`PM/Tech Lead` ฝั่ง Backend/AI หรือ `Deputy PM` ฝั่ง Frontend) | Type error, Unit test fail, พบ Secret/Token ฮาร์ดโค้ด, หรือยังไม่ผ่าน PR Review ตามสาย |
 | **ก่อน Merge เข้าระยะ (`Integration Gate`)** | Integration Tests + RBAC/IDOR Negative Suite + Browser E2E บน Mock LLM + Axe WCAG Check + `DATA-C01` Manifest Lint | พบช่องโหว่ IDOR, Outbox ซ้ำ, หรือ WCAG Critical Violation |
-| **ก่อนผ่าน `Gate R2` (ก.ค. 2570)** | **`R2-01`–`R2-05` + ชุดทดสอบ Regression ของ R1 (`TC-001`–`024`) 100%** + Cloud Budget Stress Test + Audio TTL Check | **Regression R1 ล้มเหลว** (เช่น การสลับสู่ Cloud ทำลายสัญญาคำนวณคะแนน R1) หรืองบ Cloud ทะลุเพดาน |
-| **ก่อนผ่าน `Gate R3` (ก.ย. 2570)** | **`R3-01`–`R3-04` + Regression R1 & R2 100%** + Payment Sandbox Webhook/Replay Attack Simulation + Researcher PII Leak Scan + ตรวจผล A/B/C (`TC-025`) | Webhook Idempotency พลาด, Self-refund ผ่านได้, หรือพบ PII หลุดในแฟ้ม Researcher Export |
+| **ก่อนผ่าน `Gate R2` (ก.ค. 2570)** | **`R2-02`–`R2-05` + ชุดทดสอบ Regression ของ R1 (`TC-001`–`024`) 100%** + Cloud Budget Stress Test + `TC-004` (Deny Voice เมื่อยังไม่ Activate) *(บวก `R2-01` & Audio TTL Check เฉพาะเมื่อ Voice ผ่าน **Voice Readiness Gate** แล้ว)* | **Regression R1 ล้มเหลว** (เช่น การสลับสู่ Cloud ทำลายสัญญาคำนวณคะแนน R1), งบ Cloud ทะลุเพดาน, หรือเส้นทาง Voice ที่ปิดไว้หลุดเปิดใช้งานโดยไม่ได้รับอนุมัติ *(หาก Voice ได้มติ `NO-GO` จะไม่บล็อก Gate R2)* |
+| **ก่อนผ่าน `Gate R3` (ก.ย. 2570)** | **`R3-01`–`R3-04` + Regression R1 & R2 Planned 100%** *(+ R2 Voice Regression เฉพาะเมื่อ Voice ถูก Activate)* + Payment Sandbox Webhook/Replay Attack Simulation + Researcher PII Leak Scan + ตรวจผล A/B/C (`TC-025`) | Webhook Idempotency พลาด, Self-refund ผ่านได้, หรือพบ PII หลุดในแฟ้ม Researcher Export |
 
 **ระดับความรุนแรงข้อบกพร่อง (Defect Severity Classification):**
@@ -142,7 +142,12 @@
 
 บันทึกผลหนึ่งระเบียนต่อหนึ่งกรณีและหนึ่งรุ่นโค้ด/ชุดข้อมูลที่ทดสอบ โดยระบุ: **ผู้ทดสอบ, วันเวลา (UTC/TH), สภาพแวดล้อม (`E1–E5`), รุ่นโค้ด (`Git Commit`), รุ่นโมเดล/ชุดข้อมูล, ขั้นตอนที่รัน, ผลคาดหวัง, ผลที่สังเกตจริง และลิงก์หลักฐานที่ปกปิดข้อมูล (`Redacted Log/Screenshot`)**
-- ใช้ **`BLOCKED`** เมื่อไม่สามารถรันได้เนื่องจากปัจจัยแวดล้อม (ระบุสาเหตุและเงื่อนไขปลดบล็อก)
-- ใช้ **`FAILED`** เมื่อผลลัพธ์ต่างจากเกณฑ์ยอมรับ พร้อมผูก Defect ID (`S1–S4`)
-- เปลี่ยนสถานะใน `REVISED_RTM_V1_4` จาก **`PLANNED`** เป็น **`PASSED`** ได้ **เฉพาะเมื่อรันทดสอบจริงครบทุกข้อบวก/ลบในรุ่นนั้นและ BA/QA กับเจ้าของโมดูลตรวจหลักฐานแล้วเท่านั้น**
+- แยก **Delivery Classification** ออกจาก **Test Execution Status** เสมอ โดยใช้สถานะการบังคับใช้และการรันทดสอบที่ชัดเจน:
+  - **`NOT ACTIVATED`** — ข้อกำหนดหรือกรณีทดสอบในกลุ่ม `Conditional Enhancement` (เช่น `R2-01`) ที่ยังไม่ผ่าน Voice Readiness Gate / ยังไม่ได้เปิด Feature Flag
+  - **`NOT APPLICABLE — CONDITION NOT MET`** — กรณีที่เงื่อนไขเปิดใช้งานไม่เป็นจริงในรอบทดสอบนั้น (เช่น ระบบยังเป็น Text-only ใน R1/R2)
+  - **`DEFERRED`** — กรณีที่ได้รับมติ `NO-GO` ให้เลื่อนไปยัง Future Release
+  - **`NOT RUN` / `PLANNED`** — กรณีทดสอบที่อยู่ในขอบเขตส่งมอบแต่ยังไม่ได้ดำเนินการรันจริง
+  - **`BLOCKED`** — ไม่สามารถรันได้เนื่องจากปัจจัยแวดล้อม (ระบุสาเหตุและเงื่อนไขปลดบล็อก)
+  - **`FAILED`** — ผลลัพธ์ต่างจากเกณฑ์ยอมรับ พร้อมผูก Defect ID (`S1–S4`)
+  - **`PASSED`** — เปลี่ยนสถานะใน `REVISED_RTM_V1_4` ได้ **เฉพาะเมื่อรันทดสอบจริงครบทุกข้อบวก/ลบในรุ่นนั้นและ BA/QA กับเจ้าของโมดูลตรวจหลักฐานแล้วเท่านั้น** *(ห้ามรายงาน `PASSED` สำหรับกรณีทดสอบที่ยังไม่ได้ดำเนินการจริง)*
 - เก็บประวัติการรันซ้ำทั้งหมดและแยกผลทดสอบซอฟต์แวร์ด้วยข้อมูลจำลองออกจากผลสรุปทางสถิติของงานวิจัยเสมอ
```

### `InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md`
- **ต้นฉบับที่รักษาไว้:** `01_FINAL_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md` (241 บรรทัด) → **Candidate:** `InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md` (250 บรรทัด) | **Diff:** `+15 / -6` บรรทัด

```diff
--- baseline/01_FINAL_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md
+++ 07_CR001_CANDIDATE_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md
@@ -1,8 +1,8 @@
 <a id="interviewx--research-methodology-ai-evaluation--dataset-specification-v14-final"></a>
-# InterviewX v1.4 FINAL — ระเบียบวิธีวิจัย การประเมิน AI และข้อกำหนดชุดข้อมูล (Research Methodology, AI Evaluation & Dataset Specification)
-
-> **ฉบับขยายเพื่อทบทวน** บันทึกการลงนามวันที่ 27 ธ.ค. 2569 อ้างถึงเอกสารเดิม รายละเอียดที่เพิ่มและเกณฑ์ตรวจรับที่ปรับในฉบับนี้ยังรอการทบทวน ดู [มติและขอบเขตการอนุมัติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md)
-
-เอกสารต่อยอดจาก V หัวข้อ 1–4, Q และข้อค้นพบ F02/F04/F05/F10/F14 ใน [รายงานตรวจสอบ Gate A](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Documentation_Audit_TH.md) โดยปรับทิศทางหลักของทีมให้ตรงกับ [บทที่ 1 ฉบับ FINAL](InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md) (Software Engineer Internship, โมเดล Typhoon 2 Self-hosted Colab+ngrok -> Cloud, และ DataHub Offline Evaluation Workbench)
+# InterviewX v1.4 CR-001 CANDIDATE — ระเบียบวิธีวิจัย การประเมิน AI และข้อกำหนดชุดข้อมูล (Research Methodology, AI Evaluation & Dataset Specification)
+
+> **ฉบับปรับปรุงภายใต้การควบคุม (`CR-001 CANDIDATE — Text-First, Voice-Ready`)** ปรับแก้เฉพาะจุดจากฉบับ `v1.4 FINAL` ตามคำขอ `CR-001` ที่ได้รับอนุญาตจาก PM & Tech Lead (2026-12-30) **คงวัตถุประสงค์, คำถามวิจัย RQ1–RQ3, รูบริก 5 มิติ และแผน A/B/C ไว้ครบถ้วน · รอลงนามรับรอง `CR-001` อย่างเป็นทางการ** · ดู [มติและขอบเขตการอนุมัติ](./InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md)
+
+เอกสารต่อยอดจาก V หัวข้อ 1–4, Q และข้อค้นพบ F02/F04/F05/F10/F14 ใน [รายงานตรวจสอบ Gate A](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Documentation_Audit_TH.md) โดยปรับทิศทางหลักของทีมให้ตรงกับ [บทที่ 1](./InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md) (Software Engineer Internship, ยุทธศาสตร์ Text-First, Voice-Ready, โมเดล Typhoon 2 Self-hosted Colab+ngrok -> Cloud, และ DataHub Offline Evaluation Workbench)
 
 <a id="1-research-questions-and-study-population"></a>
@@ -37,4 +37,12 @@
 | **ผู้ทดสอบ Usability / SUS** | กลุ่มเป้าหมายฝึกงานวิศวกรซอฟต์แวร์ที่ทดลองทำภารกิจมาตรฐานบนระบบ R1 (`FR15`) ภายใต้กรอบอนุมัติ | สมาชิกทีมพัฒนาโครงงาน, ผู้ช่วยวิจัย, หรือผู้ไม่ยินยอมบันทึกภารกิจ | แยกคะแนนความสำเร็จของระบบ (`UX`) ออกจากความขัดข้องของ GPU/เครือข่าย และแยก SUS ออกจากความพึงพอใจข้อเสนอแนะ |
 | **ผู้เชี่ยวชาญให้คะแนน (Rater & Adjudicator)** | มีประสบการณ์วิศวกรรมซอฟต์แวร์ การสอนพื้นฐาน หรือสัมภาษณ์ฝึกงาน ≥1 ด้าน อ่านไทย/อังกฤษได้ | สมาชิกทีมพัฒนา, ผู้ปรับพรอมต์/รูบริกในชุดเดียวกัน, หรือมีผลประโยชน์ทับซ้อน | ต้องลงนามรับรองความอิสระ (COI), ผ่านการปรับเทียบก่อนให้คะแนนจริง, และห้ามเห็นกลุ่มทดลอง A/B/C |
+
+<a id="13-text-first-research-boundary-and-conditional-voice"></a>
+### 1.3 ขอบเขตงานวิจัยแบบ Text-First และการแยกผลระบบเสียงแบบมีเงื่อนไข (`CR-001`)
+
+1. **Text-First Research Boundary:** งานวิจัยหลักของโครงงาน (`RQ1–RQ3`) ยึดคำตอบข้อความเป็นข้อมูลนำเข้ามาตรฐาน ระบบเสียง (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed]`) และ Speech-to-Text (STT) เป็น `R2 Conditional Enhancement` ที่ **ไม่เป็นเงื่อนไขบังคับต่อความสำเร็จของงานวิจัยหลัก** หาก Voice ไม่ผ่าน `Voice Readiness Gate` (`NO-GO`) และถูกเลื่อนไป Future Release เกณฑ์สำเร็จของ `RQ1–RQ3` ยังคงสมบูรณ์ 100%
+2. **STT-related Threats to Validity:** หากเปิดทดลอง Voice ใน R2 คำถอดเสียงจาก STT (โดยเฉพาะคำตอบภาษาไทยผสมศัพท์เทคนิคภาษาอังกฤษ) อาจมีความคลาดเคลื่อน (Substitution/Deletion/Insertion) ซึ่งส่งผลต่อความหมายของคำตอบก่อนเข้าสู่รูบริก 5 มิติ จึงเป็นตัวแปรแทรกซ้อนทางความตรง (Internal/Construct Validity Threat) ที่ต้องควบคุมด้วยการบังคับ `Transcript Confirmation` (`FR05-V`) และรายงานแยกต่างหาก
+3. **Conditional Voice Validation & Separation of Evaluation Results:** ห้ามนำผลการทดลองที่มาจากคำตอบเสียง/STT มาปะปนกับชุดข้อมูลประเมินหลักแบบข้อความของ `RQ1–RQ3` (`TC-025` / SUS) โดยไม่มีระเบียบวิธีวิจัยรองรับและได้รับอนุมัติแยกต่างหาก การศึกษาด้านเสียง (หากเปิดใช้) ต้องรายงานตัวส่วน, อัตราการแก้ไข Transcript ของผู้ใช้, และผลการประเมินแยกชุดออกจาก Text Baseline เสมอ
+4. **Audio Consent & Privacy (`FR05.1`, `NFR18`, `AOD-07`):** การเก็บไฟล์เสียงมนุษย์เพื่อการวิจัยหรือการเก็บเสียงหลังถอดความต้องได้รับความยินยอมเฉพาะวัตถุประสงค์แยกจากความยินยอมฝึกปกติ (`FR05.1`), ผ่านการพิจารณาจริยธรรมสถาบัน (`AOD-07`), เก็บใน Private Object Storage (`NFR18`) ที่ปิดกั้นการดาวน์โหลดเสียงดิบ, และรองรับการถอนตัว/ลบตาม TTL โดยไม่กระทบสิทธิ์ฝึกสัมภาษณ์ข้อความ
 
 <a id="2-research-procedure-and-evaluation-plan"></a>
@@ -226,6 +234,7 @@
 | วัตถุประสงค์การประมวลผล | เงื่อนไขการให้สิทธิ์ (Consent Gate) | ผลของการไม่ยินยอม / ถอนความยินยอม |
 |---|---|---|
-| **1. การฝึกสัมภาษณ์ปกติ (Core Practice)** | ยอมรับเงื่อนไขบริการและประกาศความเป็นส่วนตัวพื้นฐาน (`FR17`) | ใช้งานฝึกข้อความ/เสียง ดูประวัติ และใช้สิทธิ์ `FR35` (Export/Delete) ได้ตามปกติ |
+| **1. การฝึกสัมภาษณ์ปกติ (Core Practice)** | ยอมรับเงื่อนไขบริการและประกาศความเป็นส่วนตัวพื้นฐาน (`FR17`) | ใช้งานฝึกข้อความ *(และเสียงเฉพาะเมื่อ R2 Conditional Voice ถูก Activate)* ดูประวัติ และใช้สิทธิ์ `FR35` (Export/Delete) ได้ตามปกติ |
 | **2. การนำคำตอบเข้างานวิจัย A/B/C & ประเมินคุณภาพ** | **Opt-in แยกต่างหากโดยสมัครใจ** (ค่าปริยายเป็น `false`) + เอกสารชี้แจงที่สถาบันอนุมัติ (`AOD-07`) | **ต้องใช้งานแอปฝึกสัมภาษณ์ได้ตามปกติ** โดยระบบไม่คัดลอกคำตอบเข้าชุดพัฒนา/ประเมินวิจัย |
+| **2.1 ความยินยอมเก็บไฟล์เสียง (`FR05.1` — `R2 Conditional`)** | Opt-in แยกต่างหากเฉพาะเมื่อเปิดใช้ R2 Voice + ผ่านเกณฑ์ `VG-06` & `AOD-07` | ลบไฟล์เสียงดิบอัตโนมัติหลังถอดความ/ครบ TTL โดยยังฝึกข้อความ (`Text Fallback`) และฝึกเสียงแบบไม่เก็บไฟล์ได้ |
 | **3. การยินยอมให้องค์กร/ผู้วิจัยติดต่อ (`FR18` — R3)** | Opt-in เฉพาะการติดต่อใน R3 แยกจากสิทธิ์วิจัย | ไม่แสดงข้อมูลติดต่อในพอร์ทัล `FR18.1` และไม่กระทบสิทธิ์การฝึกหรือวิจัยเดิม |
 | **4. การเข้าถึงและส่งออกชุดข้อมูลโดย `Researcher` (`FR18.1` — R3)** | ได้รับอนุมัติโครงการ + สิทธิ์ `Researcher` + ผ่านตัวกรอง De-identification (`NFR17`) | ปฏิเสธการเข้าถึง/ดาวน์โหลดและบันทึกเหตุผลลง `FR32.1` Research Access Audit Log |
```

### `InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md`
- **ต้นฉบับที่รักษาไว้:** `01_FINAL_TH/InterviewX_v1.4_Thai_English_Glossary.md` (172 บรรทัด) → **Candidate:** `InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md` (183 บรรทัด) | **Diff:** `+19 / -8` บรรทัด

```diff
--- baseline/01_FINAL_TH/InterviewX_v1.4_Thai_English_Glossary.md
+++ 07_CR001_CANDIDATE_TH/InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md
@@ -1,6 +1,6 @@
 <a id="interviewx-v14-thai-english-glossary"></a>
-# อภิธานศัพท์ไทย–อังกฤษ InterviewX v1.4 (Thai–English Glossary)
+# อภิธานศัพท์ไทย–อังกฤษ InterviewX v1.4 CR-001 CANDIDATE (Thai–English Glossary)
 
-> **ฉบับขยายเพื่อทบทวน** บันทึกการลงนามวันที่ 27 ธ.ค. 2569 อ้างถึงเอกสารเดิม รายละเอียดที่เพิ่มและเกณฑ์ตรวจรับที่ปรับในฉบับนี้ยังรอการทบทวน ดู [มติและขอบเขตการอนุมัติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md)
+> **ฉบับปรับปรุงภายใต้การควบคุม (`CR-001 CANDIDATE`)** เพิ่มคำศัพท์การควบคุมขอบเขต `Text-First, Voice-Ready` และ `Voice Readiness Gate` จากฉบับ `v1.4 FINAL` ตามคำขอ `CR-001` ที่ได้รับอนุญาตจาก PM & Tech Lead (2026-12-30) · **รอลงนามรับรองอย่างเป็นทางการ** · ดู [มติและขอบเขตการอนุมัติ](./InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md)
 
 อภิธานศัพท์ฉบับนี้ใช้เป็นมาตรฐานกลางสำหรับเอกสารและสมุดงานชุด v1.4 FINAL ทั้งหมด (`01_FINAL_TH/` และ `02_Governance_and_Approval_TH/`) เพื่อให้การเรียกชื่อแนวคิด, ข้อกำหนด, บทบาท และสถาปัตยกรรมสอดคล้องกันทั้งเล่ม
@@ -20,5 +20,11 @@
 | Native Mobile (`FR15-M` / Stretch Bonus, `OD-02`) | แอปพลิเคชันมือถือแบบเนทีฟ (งานส่วนเสริมพิเศษ) | งานนอกข้อผูกพันหลัก 1 ปี ทำต่อเฉพาะเมื่อ R1–R3 และงานวิจัย `RQ1–RQ3` ผ่านเกณฑ์และเหลือเวลา *(แทนที่ `D-M01`)* |
 | Interview practice / Mock interview | การฝึกสัมภาษณ์ / การจำลองการสัมภาษณ์ | การฝึกตอบคำถามสัมภาษณ์เพื่อพัฒนาความพร้อม ไม่ใช่การคัดเลือกบุคลากรหรือตัดสินผลสอบอัตโนมัติ |
-| First delivery | ระยะแรกที่ส่งมอบรหัสข้อกำหนด | กติกาการนับ `17 (R1) + 9 (R2) + 16 (R3) = 42 FRs` โดยนับแต่ละรหัสหนึ่งครั้งในระยะแรกที่ส่งมอบ |
+| First delivery | ระยะแรกที่ส่งมอบรหัสข้อกำหนด | กติกาการนับ `17 (R1) + 9 (R2: 5 Planned + 4 Conditional) + 16 (R3) = 42 FRs` (`38 Planned + 4 Conditional`) โดยนับแต่ละรหัสหนึ่งครั้งในระยะแรกที่ส่งมอบ |
+| Text-First (`CR-001`) | เน้นการฝึกและประเมินด้วยข้อความเป็นหลัก | ยุทธศาสตร์หลักที่กำหนดให้ระบบสัมภาษณ์แบบข้อความ (`FR05`) และงานวิจัย `RQ1–RQ3` เป็นแกนหลักที่สมบูรณ์โดยไม่พึ่งพาระบบเสียงหรือ STT |
+| Voice-Ready (`CR-001`) | โครงสร้างพร้อมต่อยอดสู่เสียง | การออกแบบสถาปัตยกรรม สัญญา API และสคีมาฐานข้อมูลแบบส่วนต่อขยาย (Additive/Optional) เพื่อรองรับ Voice เมื่อผ่านเกณฑ์โดยไม่ต้องรื้อระบบหลัก |
+| Committed Scope (`Core Committed`) | ขอบเขตหลักที่ผูกพันต้องส่งมอบ | ข้อกำหนดแกนหลักใน R1 (`17 FRs`) ที่ทีมผูกพันต้องส่งมอบและผ่านเกณฑ์ยอมรับตาม Baseline ที่อนุมัติ |
+| Planned Enhancement | ส่วนเสริมตามแผนที่วางไว้ | ความสามารถต่อยอดใน R2/R3 ที่ไม่เกี่ยวข้องกับเงื่อนไข Voice (`5 FRs` ใน R2 + `16 FRs` ใน R3 = `21 FRs`) |
+| Conditional Enhancement (`R2 Voice`) | ส่วนเสริมที่มีเงื่อนไขการเปิดใช้ | ความสามารถด้านเสียง (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`) ที่อยู่ในแผน R2 แต่ไม่ผูกพันส่งมอบอัตโนมัติจนกว่าจะผ่าน Voice Readiness Gate |
+| Future Feature | ความสามารถในระยะอนาคต | งานนอกข้อผูกพันหลัก 1 ปี (`FR15-M` ที่อนุมัติเป็น Stretch Bonus ตาม `OD-02` รวมถึง Proposed Future Features ที่ยังไม่ได้รับอนุมัติ เช่น Real-Time AI Voice หรือ Multi-Job) |
 | Release gate (`Gate R1 → Gate R2 → Gate R3`) | ด่านตรวจรับหลักฐานประจำระยะ | จุดตัดสิน `GO / CONDITIONAL GO / NO-GO` ก่อนเปิดขยายขอบเขตจาก R1 สู่ R2 และ R3 |
 | Contingency / De-scoping ladder (`AOD-08`) | บันไดการปรับลดขอบเขตเพื่อรับมือความเสี่ยง | ลำดับพักส่วนเสริม (`FR15-M` → ส่วนเสริม R3/R2) เพื่อคุ้มครอง R1 Core และงานวิจัย A/B/C |
@@ -39,4 +45,8 @@
 | Open Decision (`OD`) / Advisor Open Decision (`AOD`) | มติที่ทีมเปิด/ตัดสินแล้ว / ประเด็นรอมติอาจารย์ | เช่น `OD-01/02` (ทีมตัดสินแล้ว) และ `AOD-02/03/07/08` (รอการพิจารณาหรือเงื่อนไขจากอาจารย์/สถาบัน) |
 | Baseline / Rebaseline / Supersession | ฐานอ้างอิง / การปรับฐานอ้างอิง / การออกมติแทน | การตรึงขอบเขตฐานข้อมูลอ้างอิงและการระบุว่ามติใหม่แทนที่มติเดิมอย่างเป็นทางการ (เช่น `OD-02` แทน `D-M01`) |
+| Change Request (`CR`) | คำขอเปลี่ยนแปลงภายใต้การควบคุม | เอกสารขอปรับขอบเขต ข้อกำหนด หรือเกณฑ์ตรวจรับอย่างเป็นทางการ (เช่น `CR-001`) ที่ต้องผ่านการวิเคราะห์ผลกระทบและอนุมัติจากผู้มีอำนาจ |
+| Controlled Scope Amendment | การปรับขอบเขตแบบควบคุม | แนวทางแก้ไขเฉพาะส่วนที่เกี่ยวข้องกับคำขอเปลี่ยนแปลงโดยไม่รื้อ Baseline ทั้งโครงการเป็นรุ่นใหม่ (ไม่ Rebaseline เป็น v1.5) |
+| Activation Condition | เงื่อนไขการเปิดใช้งาน | ข้อกำหนดหรือสถานะด่านตรวจสอบที่ต้องบรรลุก่อนเปิดสวิตช์ (Feature Flag) ให้ข้อกำหนดกลุ่ม Conditional เริ่มพัฒนาหรือใช้งานจริง |
+| Voice Readiness Gate (`VG-01`–`VG-08`) | ด่านตรวจความพร้อมก่อนเปิดใช้ระบบเสียง | เกณฑ์ประเมิน 2 ระดับ (Development Authorization & Release Acceptance) สำหรับตัดสิน `GO / NO-GO / PARTIAL GO` ก่อนนำ Voice เข้า Sprint R2 หรือเปิดใช้จริง |
 | Sign-off (`Team Signed-off` vs `Pending Advisor`) | การลงนามรับรอง | การลงนามฝั่งทีมพัฒนาครบ 5 คน (27 ธ.ค. 2569) แยกชัดเจนจากช่องลงนามอาจารย์และ IRB ที่ยังเปิดรอ |
 | `PLANNED` / `BLOCKED` / `FAILED` / `PASSED` | วางแผนไว้ / ติดขัด / ไม่ผ่าน / ผ่านการทดสอบ | สถานะการทดสอบจริงใน RTM ห้ามเปลี่ยนเป็น `PASSED` โดยไม่มีหลักฐานการรันจริง |
@@ -101,13 +111,14 @@
 
 <a id="6-r2-voice-stt-accessibility-and-bilingual"></a>
-## 6. ระยะ R2: เสียง/STT การเข้าถึง และสองภาษา
+## 6. ระยะ R2: เสียง/STT (Conditional Voice), การเข้าถึง และสองภาษา
 
 | คำภาษาอังกฤษหรือรหัส | คำภาษาไทยที่ใช้ | คำอธิบายบริบทใน InterviewX v1.4 |
 |---|---|---|
-| Speech-to-Text (`STT`) (`FR05-V`) | ระบบแปลงเสียงพูดเป็นข้อความ | ถอดเสียงคำตอบผู้สอบเข้าสู่ข้อความในระยะ R2 เพื่อให้รูบริก 5 มิติประเมินบนข้อความฉบับยืนยัน |
+| Speech-to-Text (`STT`) (`FR05-V`) | ระบบแปลงเสียงพูดเป็นข้อความ | ถอดเสียงคำตอบผู้สอบเข้าสู่ข้อความในระยะ R2 (**Conditional Enhancement**) เพื่อให้รูบริก 5 มิติประเมินบนข้อความฉบับยืนยัน |
 | Transcript Confirmation | การตรวจสอบและยืนยันคำถอดเสียง | บังคับให้ผู้สอบตรวจสอบ/แก้ไขคำถอดเสียงก่อนกดส่งประเมิน (`R2-01`) |
-| Speech Delivery Metrics (`FR10`) | ตัวชี้วัดลักษณะการพูด | วัดเฉพาะข้อเท็จจริง เช่น อัตราคำต่อนาที (`WPM`), จังหวะหยุด และคำฟุ่มเฟือย **ห้ามอนุมานบุคลิกภาพหรือความมั่นใจ** |
-| Private Object Storage (`MinIO / S3`, `NFR18`) | คลังจัดเก็บไฟล์แบบปิดกั้นการเข้าถึงสาธารณะ | เก็บไฟล์เสียงแยกจาก Public URL โดยป้องกัน Researcher จากการดาวน์โหลดไฟล์เสียงดิบ |
-| Audio Retention Opt-out & `TTL` (`FR05.1`) | สิทธิ์ปฏิเสธการเก็บเสียงและอายุการจัดเก็บอัตโนมัติ | ผู้สอบปฏิเสธการเก็บเสียงได้ทันที หรือระบบตั้งเวลาลบไฟล์เสียงอัตโนมัติเมื่อครบกำหนด |
+| Text Fallback (`CR-001`) | การสำรองกลับสู่โหมดพิมพ์ข้อความ | กลไกหลักประกันให้ผู้ฝึกยังส่งคำตอบด้วยข้อความ (`FR05`) ได้เสมอเมื่อ Voice ถูกปิด (`NOT ACTIVATED`), ถูกปฏิเสธ (`NO-GO`), หรือถอดเสียงล้มเหลว |
+| Speech Delivery Metrics (`FR10`) | ตัวชี้วัดลักษณะการพูด | วัดเฉพาะข้อเท็จจริง เช่น อัตราคำต่อนาที (`WPM`), จังหวะหยุด และคำฟุ่มเฟือย **ห้ามอนุมานบุคลิกภาพหรือความมั่นใจ** *(คงใน R2 Conditional Inventory ตาม `CR-001`)* |
+| Private Object Storage (`MinIO / S3`, `NFR18`) | คลังจัดเก็บไฟล์แบบปิดกั้นการเข้าถึงสาธารณะ | เก็บไฟล์เสียงแยกจาก Public URL โดยป้องกัน Researcher จากการดาวน์โหลดไฟล์เสียงดิบ *(บังคับใช้เมื่อ Voice ถูก Activate)* |
+| Audio Retention Opt-out & `TTL` (`FR05.1`) | สิทธิ์ปฏิเสธการเก็บเสียงและอายุการจัดเก็บอัตโนมัติ | ผู้สอบปฏิเสธการเก็บเสียงได้ทันที หรือระบบตั้งเวลาลบไฟล์เสียงอัตโนมัติเมื่อครบกำหนด *(R2 Conditional)* |
 | `WCAG 2.2 AA` (`NFR08`, `FR06`) | มาตรฐานการเข้าถึงเว็บไซต์ระดับ AA | บังคับใช้ทุกหน้าเว็บ รวมถึงส่วนควบคุมตัวจับเวลา (`FR06`) และการนำทางด้วยคีย์บอร์ด/Screen Reader |
 | Guest Trial (`UC01`) | การทดลองใช้งานสำหรับผู้เยี่ยมชม | เปิดในระยะ R2 หลังย้ายสู่ Cloud GPU ภายใต้ Rate Limit เข้มงวดและแยกเซสชันจากสมาชิก |
```

### `InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md`
- **ต้นฉบับที่รักษาไว้:** `01_FINAL_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE_TH.md` (242 บรรทัด) → **Candidate:** `InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md` (243 บรรทัด) | **Diff:** `+18 / -17` บรรทัด

```diff
--- baseline/01_FINAL_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CANDIDATE_TH.md
+++ 07_CR001_CANDIDATE_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md
@@ -1,8 +1,8 @@
 <a id="interviewx--master-knowledge-pack-v14-final"></a>
-# InterviewX v1.4 FINAL — คู่มือองค์ความรู้หลัก (Master Knowledge Pack)
-
-> **ฉบับขยายเพื่อทบทวน** บันทึกการลงนามวันที่ 27 ธ.ค. 2569 อ้างถึงเอกสารเดิม รายละเอียดที่เพิ่มและเกณฑ์ตรวจรับที่ปรับในฉบับนี้ยังรอการทบทวน ดู [มติและขอบเขตการอนุมัติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md)
-
-คู่มือนี้รวบรวมองค์ความรู้แกนกลางของโครงงานวิจัย **InterviewX** ฉบับ **`v1.4 FINAL`** ไว้ในไฟล์เดียว โดยเชื่อมโยงขอบเขตที่เสนอในบทที่ 1 เข้ากับข้อกำหนดระบบ (SRS), สถาปัตยกรรม, ระเบียบวิธีวิจัย AI/DataHub, กลยุทธ์ส่งมอบ 12 เดือน, โครงสร้างทีม Dual Leadership, แผนทดสอบ และทะเบียนมติที่เกี่ยวข้อง เอกสารประวัติย้อนหลังอ้างอิงที่ [บัญชีเอกสาร Gate A](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Document_Inventory_TH.md)
+# InterviewX v1.4 CR-001 CANDIDATE — คู่มือองค์ความรู้หลัก (Master Knowledge Pack)
+
+> **ฉบับปรับปรุงภายใต้การควบคุม (`CR-001 CANDIDATE — Text-First, Voice-Ready`)** ปรับแก้เฉพาะจุดจากฉบับ `v1.4 FINAL` ให้สอดคล้องกับเอกสารต้นทางฉบับ `CR001_CANDIDATE` ตามคำขอ `CR-001` ที่ได้รับอนุญาตจาก PM & Tech Lead (2026-12-30) **คงประวัติการลงนามฐาน `27 ธ.ค. 2569` ไว้ครบถ้วน · รอลงนามรับรอง `CR-001` อย่างเป็นทางการ** · ดู [มติและขอบเขตการอนุมัติ](./InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md)
+
+คู่มือนี้รวบรวมองค์ความรู้แกนกลางของโครงงานวิจัย **InterviewX** ฉบับ **`v1.4 CR-001 CANDIDATE`** ไว้ในไฟล์เดียว โดยเชื่อมโยงขอบเขตที่เสนอในบทที่ 1 เข้ากับข้อกำหนดระบบ (SRS), สถาปัตยกรรม, ระเบียบวิธีวิจัย AI/DataHub, กลยุทธ์ส่งมอบ 12 เดือน, โครงสร้างทีม Dual Leadership, แผนทดสอบ และทะเบียนมติที่เกี่ยวข้อง เอกสารประวัติย้อนหลังอ้างอิงที่ [บัญชีเอกสาร Gate A](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Document_Inventory_TH.md)
 
 ---
@@ -16,10 +16,10 @@
 | **รายวิชา / สถาบัน** | โครงการวิจัยด้านวิศวกรรมซอฟต์แวร์ 1 (7153103) สาขาวิชาวิศวกรรมซอฟต์แวร์ คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏนครปฐม (ภาคเรียนที่ 2 ปีการศึกษา 2569) |
 | **กลุ่มเป้าหมายหลัก** | ผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ทั่วไป ระดับพื้นฐาน (**General Software Engineer Internship — Fundamental Level**, มติ `OD-01`) |
-| **แผนส่งมอบ 12 เดือน** | พ.ย. 2569 – ต.ค. 2570 ส่งมอบครบ **3 ระยะ (`P0 → R1 → R2 → R3`) = 42 FRs บน Responsive Web** ผ่านด่านตรวจรับ **`Gate R1 → Gate R2 → Gate R3`** (นับรหัสจริง `17 + 9 + 16 = 42`) |
+| **แผนส่งมอบ 12 เดือน (`Text-First, Voice-Ready`)** | พ.ย. 2569 – ต.ค. 2570 แผน 3 ระยะ (**`P0 → R1 → R2 → R3`**) = **42 FRs Inventory** บน Responsive Web (**`38` Planned Delivery [`17 R1 + 5 R2 Planned + 16 R3`] + `4` R2 Conditional Voice** ภายใต้ **`Voice Readiness Gate VG-01..VG-08`** = **42 FRs Max**) |
 | **ส่วนเสริม (`OD-02`)** | คงเฉพาะ **Native Mobile (`FR15-M`)** เป็น Stretch Bonus นอกข้อผูกพันหลัก 1 ปี (แทนที่ `D-M01` เดิม) ทำต่อเฉพาะเมื่อ `R1–R3` และงานวิจัยผ่านครบและเหลือเวลา |
 | **โมเดล AI & โครงสร้าง** | **Typhoon 2** (เทียบขนาด 8B กับรุ่นเบากว่า) แบบ Self-hosted บน **Google Colab GPU + ngrok** ใน R1 และย้ายสู่ **Cloud GPU** ผ่าน Inference Adapter ใน R2; **DataHub** ใช้เป็น Offline Model Evaluation & Dataset Workbench เท่านั้น |
 | **ระบบชำระเงิน R3** | โมดูลแพ็กเกจและการชำระเงิน (`FR19–31`) พัฒนาและทดสอบ End-to-End ผ่าน **Payment Gateway Sandbox / Test Mode** (ไม่ต้องจดทะเบียนร้านค้าหรือรับเงินจริง) |
 | **โครงสร้างทีม (5 คน)** | **Dual Leadership:** PM & Tech Lead (นรงศ์ศักดิ์), Deputy PM & UX/Frontend Lead (สมหมาย), Fullstack Auth/Governance/Portal (กิติกร), Fullstack Interview/Worker/Billing Sandbox (จิรเมธ), BA/QA/Data Curator (ณัฐพล) |
-| **สถานะการลงนาม** | **ฝั่งทีมครบทั้ง 5 คนลงนามรับรองแล้ว (`27 ธ.ค. 2569`)** · รอการอนุมัติและลงนามจริงจากอาจารย์ที่ปรึกษา, IRB/สถาบัน และผลทดสอบจริง (`RTM` ยังคงสถานะ `PLANNED`) |
+| **สถานะการลงนาม** | **ฝั่งทีมลงนามฐาน v1.4 ครบ 5 คนแล้ว (`27 ธ.ค. 2569`)** · **`CR-001 CANDIDATE` ปรับตามคำสั่ง PM (`2026-12-30`)** · รอลงนามรับรอง `CR-001`, อาจารย์ที่ปรึกษา, IRB/สถาบัน และผลทดสอบจริง (`RTM` ยังคงสถานะ `PLANNED` / `NOT ACTIVATED` สำหรับ Voice) |
 
 ---
@@ -53,5 +53,5 @@
 | **P0 — วิจัยและปรับเทียบ**<br>*(พ.ย. 2569 – ม.ค. 2570)* | ศึกษากลุ่มเป้าหมาย, ยืนยันกรอบ `C01–C15`, ผู้เชี่ยวชาญทบทวนคลัง 50 คำถาม + ความรู้อ้างอิง + รูบริก 5 มิติ และคัดเลือกขนาดโมเดล Typhoon 2 ใน **DataHub** | `FR04/08/11/34/37` และหลักฐาน `NFR02` | IRB (`AOD-07`) & ตรวจเนื้อหา |
 | **R1 — แกนหลัก Web + Text AI**<br>*(ม.ค. – พ.ค. 2570 · 17 รหัส)* | Responsive Web Only, บัญชี/5-Role RBAC/โพรไฟล์, ฝึกข้อความ + กันซ้ำพื้นฐาน (`FR07`), ประเมิน **Typhoon 2 (Colab GPU + ngrok)**, หลักฐาน + STAR, ประวัติของตน, Outbox/BullMQ, PDPA DSR & Audit, และ Daily/Session Quota Guard + Token/Latency Ledger (`FR38` R1) | `FR01, FR02, FR04, FR05, FR07(พื้นฐาน), FR08, FR11, FR14, FR15, FR17, FR32, FR33, FR34, FR35, FR36, FR37, FR38(R1)` *(17 รหัส)* | **`Gate R1`:** ผ่าน Test Core & วิจัยฐาน |
-| **R2 — AI ขั้นสูง เสียง และ Cloud**<br>*(พ.ค. – ก.ค. 2570 · 9 รหัสใหม่ + ขยายจาก R1)* | ย้าย AI สู่ **Cloud GPU (`FR38` Monetary Budget)**, เสียง/STT & ตัวชี้วัดการพูด, หลายระดับความยาก, จับเวลา, กันซ้ำขั้นสูง (`FR07`), ไวยากรณ์อังกฤษ, ตัวอย่างคำตอบ, Skill Radar & Analytics (`FR13`), `UC01` Guest Trial, UI 2 ภาษา (`NFR07`), และ Admin CMS/Auto DSR/Appeal UIs (`FR34/35/36`) | **9 รหัสใหม่:** `FR03, FR05-V, FR05.1, FR06, FR09, FR10, FR12, FR13, FR16`<br>**ขยายจาก R1:** `FR07(ขั้นสูง), FR34/35/36(Admin UI), FR38(Cloud)` + `UC01` + `NFR07(UI)` | **`Gate R2`:** ผ่าน STT, Cloud Budget & Accessibility |
+| **R2 — AI ขั้นสูง และ Cloud (`Planned`) + เสียง (`Conditional Voice`)**<br>*(พ.ค. – ก.ค. 2570 · 5 Planned + 4 Conditional Voice + ขยาย R1)* | **Planned:** ย้าย AI สู่ **Cloud GPU (`FR38` Monetary Budget)**, หลายระดับความยาก, จับเวลา, กันซ้ำขั้นสูง (`FR07`), ไวยากรณ์อังกฤษ, ตัวอย่างคำตอบ, Skill Radar & Analytics (`FR13`), `UC01` Guest Trial, UI 2 ภาษา (`NFR07`), Admin CMS/Auto DSR/Appeal UIs (`FR34/35/36`)<br>**Conditional Voice (`CR-001` — เปิดใช้เมื่อผ่าน Voice Readiness Gate):** เสียง/STT (`FR05-V`), ยินยอมเก็บเสียง (`FR05.1`), ตัวชี้วัดการพูด (`FR10`), สลับโหมด Voice/Mixed (`FR16` — *Text ยังเป็น Core Committed*) | **Planned (`5`):** `FR03, FR06, FR09, FR12, FR13` + ขยาย `FR07/34/35/36/38/UC01/NFR07`<br>**Conditional Voice (`4`):** `FR05-V, FR05.1, FR10, FR16(Voice/Mixed)` | **`Gate R2`:** Cloud Budget, WCAG & R1 Regression *(Voice ตรวจตาม **Voice Readiness Gate**)* |
 | **R3 — เชิงพาณิชย์ Sandbox และพอร์ทัลวิจัย**<br>*(ก.ค. – ก.ย. 2570 · 16 รหัสใหม่)* | เปิดสิทธิ์ `Finance Admin` และ `Researcher`; ส่งมอบระบบแพ็กเกจ Free/Basic/Pro, Checkout, Webhook Idempotency, ใบเสร็จจำลอง, ต่ออายุ, คืนเงิน และตัวชี้วัดธุรกิจใน **Payment Gateway Sandbox Mode**; และพอร์ทัล Researcher พร้อมความยินยอมติดต่อ & Audit Log | **วิจัย (3):** `FR18, FR18.1, FR32.1`<br>**พาณิชย์ Sandbox (13):** `FR19–FR31` | **`Gate R3`:** ผ่าน Sandbox Webhook & Export Audit |
 | **ส่วนเสริม Stretch Bonus (`OD-02`)**<br>*(ทำเฉพาะเมื่อ `R1–R3` + วิจัยเสร็จ)* | แอปพลิเคชันมือถือแบบเนทีฟ (**`FR15-M`**) เชื่อม Shared REST API สำหรับ Registered User *(บล็อก Admin บน Mobile; แทนที่ `D-M01`)* | `FR15-M` *(1 รหัส)* | พิจารณาเฉพาะเมื่อเหลือเวลา |
@@ -131,5 +131,6 @@
 |---|---|---|
 | **R1 แกนหลัก** *(17 รหัส)* | `FR01, FR02, FR04, FR05, FR07(พื้นฐาน), FR08, FR11, FR14, FR15, FR17, FR32, FR33, FR34, FR35, FR36, FR37, FR38(R1)` | สมัคร/ยืนยันตัวตน/เซสชัน (`FR01`), โพรไฟล์ฝึกงานวิศวกรซอฟต์แวร์ (`FR02`), คลังคำถาม 50 ข้อ + กำกับรุ่น Seed/PR (`FR04/34`), กันซ้ำพื้นฐาน (`FR07`), ตั้งค่าเซสชัน (`FR37`), ส่งคำตอบ+Draft+Idempotency (`FR05`), Responsive Web (`FR15`), คะแนน 0–100/STAR/หลักฐาน (`FR08/11`), ประวัติของตน (`FR14`), Outbox/Recovery (`FR33`), Retry/อุทธรณ์ (`FR36`), แยกยินยอม & PDPA DSR (`FR17/35`), Audit Log แก้ไขไม่ได้ (`FR32`), และ Quota Guard + Token/Latency Ledger (`FR38` R1) |
-| **R2 AI ขั้นสูง เสียง & Cloud** *(9 รหัสใหม่ + ขยายจาก R1)* | `FR03, FR05-V, FR05.1, FR06, FR09, FR10, FR12, FR13, FR16` *(บวกขยาย `FR07`, `FR34/35/36 UI`, `FR38 Cloud`, `UC01`, `NFR07 UI`)* | ระดับความยากหลากหลาย (`FR03`), บันทึกเสียง+STT แก้ข้อความ (`FR05-V`), ยินยอมเก็บไฟล์เสียง (`FR05.1`), จับเวลาฝึก (`FR06`), กันซ้ำขั้นสูง (`FR07`), ไวยากรณ์อังกฤษ (`FR09`), ตัวชี้วัดการพูด/คำฟุ่มเฟือย (`FR10`), ตัวอย่างคำตอบ (`FR12`), Skill Radar 5 มิติ & พัฒนาการ (`FR13`), เลือกรูปแบบ Text/Voice/Mixed (`FR16`), ทดลองของ Guest (`UC01`), Cloud Budget (`FR38`), Admin CMS/Appeal UIs และ UI 2 ภาษา |
+| **R2 Planned AI & Cloud** *(5 รหัสใหม่ + ขยายจาก R1)* | `FR03, FR06, FR09, FR12, FR13` *(บวกขยาย `FR07`, `FR34/35/36 UI`, `FR38 Cloud`, `UC01`, `NFR07 UI`)* | ระดับความยากหลากหลาย (`FR03`), จับเวลาฝึก (`FR06`), กันซ้ำขั้นสูง (`FR07`), ไวยากรณ์อังกฤษ (`FR09`), ตัวอย่างคำตอบ (`FR12`), Skill Radar 5 มิติ & พัฒนาการ (`FR13`), ทดลองของ Guest (`UC01`), Cloud Budget (`FR38`), Admin CMS/Appeal UIs และ UI 2 ภาษา |
+| **R2 Conditional Voice (`CR-001`)** *(4 รหัสใหม่ — Subject to Voice Readiness Gate)* | `FR05-V, FR05.1, FR10, FR16(Voice/Mixed)` *(โหมด Text ใน `FR16` คงเป็น Core Committed)* | บันทึกเสียง+STT แก้ข้อความ (`FR05-V`), ยินยอมเก็บไฟล์เสียง (`FR05.1`), ตัวชี้วัดการพูด/คำฟุ่มเฟือย (`FR10` คงใน Inventory), สลับโหมด Voice/Mixed (`FR16`) — *เปิดพัฒนา/ใช้งานเมื่อผ่าน `VG-01`–`VG-08` เท่านั้น* |
 | **R3 วิจัย & พาณิชย์ Sandbox** *(16 รหัสใหม่)* | **วิจัย (3):** `FR18, FR18.1, FR32.1`<br>**พาณิชย์ Sandbox (13):** `FR19, FR20, FR21, FR22, FR23, FR24, FR25, FR26, FR27, FR28, FR29, FR30, FR31` | ยินยอมติดต่อวิจัย (`FR18`), พอร์ทัล Researcher & ส่งออกลดตัวตน (`FR18.1`), Audit Log เข้าถึงข้อมูลวิจัย (`FR32.1`); รายการและเปรียบเทียบแพ็กเกจ Free/Basic/Pro (`FR19/21`), บังคับโควตาแพ็กเกจ (`FR20`), ชำระเงิน/Webhook Idempotency/ใบเสร็จจำลอง/เปิดสิทธิ์/ต่ออายุ/คืนเงินแยกผู้ขอ–ผู้อนุมัติ/แจ้งเตือน/ประวัติ/รุ่นแพ็กเกจ/ตัวชี้วัดธุรกิจใน **Payment Gateway Sandbox Mode** (`FR22–31`) |
 | **Stretch Bonus** *(1 รหัส)* | `FR15-M` | Native Mobile สำหรับ Registered User (ใช้ Shared REST API เดิม, เลื่อนตาม `OD-02` แทนที่ `D-M01`) |
@@ -147,5 +148,5 @@
 |---|---|---|---|
 | **Guest** | หน้าสาธารณะ, สมัคร/เข้าสู่ระบบ | เปิดทดลองฝึก **`UC01`** (Rate-limited) | ตาม R2 + หน้าแนะนำแพ็กเกจ |
-| **Registered User** | โพรไฟล์, ฝึกข้อความ, คะแนน/หลักฐาน, ประวัติ, ความยินยอม, DSR, อุทธรณ์ | + เสียง/STT, จับเวลา, หลายระดับ, ตัวอย่างคำตอบ, Skill Radar | + สมัคร/จัดการแพ็กเกจ (**Sandbox**), ยินยอมติดต่อวิจัย (`FR18`) |
+| **Registered User** | โพรไฟล์, ฝึกข้อความ, คะแนน/หลักฐาน, ประวัติ, ความยินยอม, DSR, อุทธรณ์ | + จับเวลา, หลายระดับ, ตัวอย่างคำตอบ, Skill Radar *(+ เสียง/STT เมื่อผ่าน Voice Readiness Gate)* | + สมัคร/จัดการแพ็กเกจ (**Sandbox**), ยินยอมติดต่อวิจัย (`FR18`) |
 | **System Admin** | ทบทวน/เผยแพร่/ย้อนรุ่น (Seed/PR), อ่านต้นทุนแยกจากเปลี่ยนโควตา, DSR, อุทธรณ์, Audit Log (อ่านคำตอบดิบเฉพาะกรณีส่งต่อที่อนุญาต) | + Admin CMS, Auto DSR และ Appeal Queue UI เต็มรูปแบบ | ตาม R2 (ไม่ปะปนสิทธิ์คืนเงินของ Finance) |
 | **Finance Admin** | *ถูกปฏิเสธ* | *ถูกปฏิเสธ* | **เปิดใช้งาน:** จัดการรุ่นแพ็กเกจ, อนุมัติคำขอคืนเงิน, ดูตัวชี้วัดธุรกิจ (Sandbox) |
@@ -159,5 +160,5 @@
 2. **Integration & E2E (`TC-001`–`024`):** Auth/IDOR (`TC-001–004`), Profile/QBank (`TC-005–006`), Draft/Idempotency/Outbox (`TC-007–010`), Rubric/Feedback (`TC-011–013`), Cost/Quota (`TC-014–015`), Retry/Appeal (`TC-016–017`), History/Privacy/DSR (`TC-018–020`), Audit/Responsive/Load/PII (`TC-021–024`)
 3. **Extended Cases (8 รายการ):** `AI-C01` (รูบริก/Typhoon 2), `LANG-C01` (3 ภาษา), `PERF-C01` (วัด Colab+ngrok), `OPS-C01` (RPO/RTO & Colab Disconnect Recovery), `PRIV-C01` (PDPA & Token), `UX-C01` (SUS & WCAG 2.2 AA), `DATA-C01` (Zero Leakage ใน DataHub), `GOV-C01` (RBAC & Cost Separation)
-4. **R2/R3 Functional & Sandbox Lane:** ทดสอบ STT/Speech Metrics (`FR05-V/10`), Cloud Budget (`FR38` R2), Payment Gateway Sandbox Webhook/Idempotency/Refund (`FR19–31`), และ Audit การส่งออกของ Researcher (`FR18.1/32.1`)
+4. **R2/R3 Functional & Sandbox Lane:** ทดสอบ R2 Planned (`R2-02`–`05`), Cloud Budget (`FR38` R2), Payment Gateway Sandbox Webhook/Idempotency/Refund (`FR19–31`), และ Audit การส่งออกของ Researcher (`FR18.1/32.1`) *(ส่วน `R2-01` STT/Speech Metrics/Audio TTL อยู่ในสถานะ `NOT ACTIVATED` จนกว่าจะผ่าน Voice Readiness Gate ขณะที่ `TC-004` ตรวจปฏิเสธเส้นทางเสียงทำงานเสมอ)*
 5. **Research Evaluation (`TC-025`):** รัน A/B/C แบบจับคู่บน Held-out Set หลังได้สิทธิ์ IRB/อาจารย์
 
@@ -201,8 +202,8 @@
 | สมาชิก (รหัส) | ตำแหน่ง | ความรับผิดชอบหลัก (`P0 → R1 → R2 → R3`) | สายตรวจงาน & Backup |
 |---|---|---|---|
-| **นายนรงศ์ศักดิ์ ภูมิประเสริฐ** (`674259009`) | **PM & Tech Lead** *(Architecture, AI & DevOps)* | **หัวหน้าโครงการ** (`Gate R1–R3`), สถาปัตยกรรม, FastAPI AI + รูบริก (`FR08/11`), Typhoon 2 (`Colab→Cloud`), R2 STT/Voice/Grammar (`FR05-V/10/09`), ทดลองเทียบโมเดลใน DataHub & A/B/C (`TC-025`, `AI-C01`), และ DevOps/CI/CD/Runbook (`OPS-C01`, `PERF-C01`) | **ตรวจ PR ฝั่ง Backend/AI/Infra**; รับช่วงตรวจสัญญา FastAPI คู่กับจิรเมธ |
-| **นายสมหมาย สุภาวงค์** (`674259024`) | **Deputy PM & UX/UI / Frontend Lead** *(Product & Responsive Web)* | **รองหัวหน้าโครงการ** (ช่วยคุมแผน/เดโมและตัดสินใจแทน PM ได้), วิจัย UX, Design System, หน้าหลัก Next.js ที่ซับซ้อน (ห้องสัมภาษณ์/Autosave, ผลประเมิน 5 มิติ, Dashboard), R2/R3 UI หลัก (Voice, Skill Radar `FR13`, Bilingual, Billing/Portal UI), WCAG 2.2 AA (`TC-022`, `UX-C01`) และนำ `FR15-M` หากเวลาเหลือ | **ตรวจ PR ฝั่ง Frontend (Next.js)** ทุกหน้า; ส่ง Shared Components ให้ทีมต่อยอด |
-| **นายกิติกร เทศธรรม** (`674259003`) | **Fullstack Developer** *(Auth, RBAC, Content & R3 Portal)* | **R1 (8 FRs):** `FR01` Auth, `FR02` Profile, 5-Role RBAC/IDOR, `FR17` Consent, `FR35` DSR, `FR32` Audit, `FR14` History, `FR04/34` API คลัง 50 ข้อ/Seed; **R2:** Admin CMS/DSR UI backend, `UC01`, `FR03`, `FR12`; **R3:** Researcher Portal (`FR18/18.1/32.1`), Package Catalog (`FR19/21/30`) | **Support Frontend** หน้าฟอร์ม/พอร์ทัลใต้สมหมาย; **Peer Check ↔ จิรเมธ**; **Backup DevOps** ตาม Runbook |
-| **นายจิรเมธ วงษ์กัณหา** (`674259004`) | **Fullstack Developer** *(Interview Engine, Worker & Billing Sandbox)* | **R1 (6 FRs):** `FR37` Session, `FR07` กันซ้ำพื้นฐาน, `FR05` Answer/Idempotency, `FR33` Outbox/BullMQ/Worker, `FR36` Retry/Appeal, `FR38` R1 Quota Guard; **R2:** `FR06` จับเวลา, `FR07` ขั้นสูง, `FR16` Mode, `FR36` Queue UI, `FR38` Cloud Budget; **R3:** Billing Sandbox/Entitlement/Webhook/Refund/Metrics (`FR20/22–29/31`) | **Support Frontend** หน้า Session/Interview/Sandbox ใต้สมหมาย; **Peer Check ↔ กิติกร** |
+| **นายนรงศ์ศักดิ์ ภูมิประเสริฐ** (`674259009`) | **PM & Tech Lead** *(Architecture, AI & DevOps)* | **หัวหน้าโครงการ** (`Gate R1–R3` & **Voice Readiness Gate**), สถาปัตยกรรม, FastAPI AI + รูบริก (`FR08/11`), Typhoon 2 (`Colab→Cloud`), Grammar (`FR09`), *(Conditional R2 STT/Voice `FR05-V/10` เมื่อผ่าน Gate)*, ทดลองเทียบโมเดลใน DataHub & A/B/C (`TC-025`, `AI-C01`), และ DevOps/CI/CD/Runbook (`OPS-C01`, `PERF-C01`) | **ตรวจ PR ฝั่ง Backend/AI/Infra**; รับช่วงตรวจสัญญา FastAPI คู่กับจิรเมธ |
+| **นายสมหมาย สุภาวงค์** (`674259024`) | **Deputy PM & UX/UI / Frontend Lead** *(Product & Responsive Web)* | **รองหัวหน้าโครงการ** (ช่วยคุมแผน/เดโมและตัดสินใจแทน PM ได้), วิจัย UX, Design System, หน้าหลัก Next.js ที่ซับซ้อน (ห้องสัมภาษณ์/Autosave, ผลประเมิน 5 มิติ, Dashboard), R2/R3 UI หลัก (Skill Radar `FR13`, Bilingual, Billing/Portal UI, *Voice UI เมื่อผ่าน Gate*), WCAG 2.2 AA (`TC-022`, `UX-C01`) และนำ `FR15-M` หากเวลาเหลือ | **ตรวจ PR ฝั่ง Frontend (Next.js)** ทุกหน้า; ส่ง Shared Components ให้ทีมต่อยอด |
+| **นายกิติกร เทศธรรม** (`674259003`) | **Fullstack Developer** *(Auth, RBAC, Content & R3 Portal)* | **R1 (8 FRs):** `FR01` Auth, `FR02` Profile, 5-Role RBAC/IDOR, `FR17` Consent, `FR35` DSR, `FR32` Audit, `FR14` History, `FR04/34` API คลัง 50 ข้อ/Seed; **R2:** Admin CMS/DSR UI backend, `UC01`, `FR03`, `FR12` *(+ `FR05.1/NFR18` เมื่อผ่าน Gate)*; **R3:** Researcher Portal (`FR18/18.1/32.1`), Package Catalog (`FR19/21/30`) | **Support Frontend** หน้าฟอร์ม/พอร์ทัลใต้สมหมาย; **Peer Check ↔ จิรเมธ**; **Backup DevOps** ตาม Runbook |
+| **นายจิรเมธ วงษ์กัณหา** (`674259004`) | **Fullstack Developer** *(Interview Engine, Worker & Billing Sandbox)* | **R1 (6 FRs):** `FR37` Session, `FR07` กันซ้ำพื้นฐาน, `FR05` Answer/Idempotency, `FR33` Outbox/BullMQ/Worker, `FR36` Retry/Appeal, `FR38` R1 Quota Guard; **R2:** `FR06` จับเวลา, `FR07` ขั้นสูง, `FR36` Queue UI, `FR38` Cloud Budget *(+ `FR16` Voice/Mixed เมื่อผ่าน Gate)*; **R3:** Billing Sandbox/Entitlement/Webhook/Refund/Metrics (`FR20/22–29/31`) | **Support Frontend** หน้า Session/Interview/Sandbox ใต้สมหมาย; **Peer Check ↔ กิติกร** |
 | **นายณัฐพล กลิ่นจุ่น** (`674259006`) | **BA, QA, Data Curator & Coordinator** | วิเคราะห์ `FR/NFR/RBAC` & `RTM` (`R1–R3`), ช่วย PM/Deputy PM ตาม `Gate R1–R3` & Risk Log, ประสาน P0 & ผู้เชี่ยวชาญ, จัดทำคลัง 50 ข้อ + เตรียม Dataset ใน DataHub (`DATA-C01`), รัน Test/Automation ครบ R1–R3 & Payment Sandbox, ประเมิน SUS และดูแลเอกสารทั้งหมด | ประสานงานหลักฐานตรวจรับร่วมกับเจ้าของระบบย่อยทั้ง 4 คน |
 
@@ -212,5 +213,5 @@
 2. **ม.ค. – มี.ค. 2570 (Architecture & DataHub Prep):** ออกแบบ UX/UI, สถาปัตยกรรม Core/FastAPI และเตรียมชุดปรับเทียบ DataHub
 3. **มี.ค. – พ.ค. 2570 (`R1 Core` + `Gate R1`):** พัฒนาและทดสอบ 17 FRs บน Responsive Web + Typhoon 2 (Colab+ngrok) จนผ่าน `Gate R1`
-4. **พ.ค. – ก.ค. 2570 (`R2` + `Gate R2`):** ย้ายสู่ Cloud GPU, พัฒนา Voice/STT (`FR05-V/10/16`), `FR03/06/07/09/12/13`, `UC01`, Bilingual/Admin UIs จนผ่าน `Gate R2`
+4. **พ.ค. – ก.ค. 2570 (`R2 Planned` + `Gate R2` & `Voice Readiness Gate`):** ย้ายสู่ Cloud GPU, พัฒนา `FR03/06/07/09/12/13`, `UC01`, Bilingual/Admin UIs จนผ่าน `Gate R2` *(และพัฒนา Conditional Voice `FR05-V/05.1/10/16` เฉพาะเมื่อผ่าน `VG-01`–`VG-08`)*
 5. **ก.ค. – ก.ย. 2570 (`R3 Sandbox/Research` + `Gate R3` & AI Exp):** พัฒนา Billing Sandbox (`FR19–31`) และ Researcher Portal (`FR18/18.1/32.1`) ควบคู่กับการรัน A/B/C บน Held-out Set, ผู้เชี่ยวชาญ Blind Rating และประเมิน SUS
 6. **ก.ย. – ต.ค. 2570 (สรุปผล, Stretch Bonus & สอบจบ):** วิเคราะห์ MAE/ICC/Evidence Validity, พิจารณา `FR15-M` เฉพาะถ้าเวลาเหลือ, จัดทำเล่มสมบูรณ์และเตรียมสอบ
@@ -236,5 +237,5 @@
 | **ฝั่งทีมลงนามแล้ว / รออาจารย์ & สถาบัน** *(หมวด 2–3)* | `AOD-01` (ชื่อ/ชุดส่ง), `OD-04/AOD-03` (เกณฑ์ MAE/ICC & Blind Rating), `AOD-04/10` (มาตรวัดวิจัย), `OD-01/03/AOD-11` (ขอบเขต Software Engineer), `AOD-02` (น้ำหนักและหลักยึดรูบริก), `OD-12/AOD-08` (ความพร้อมผู้เชี่ยวชาญ/กำลังคน), `AOD-07` (**IRB/การอนุญาตสถาบัน — บล็อกการเก็บข้อมูลจริง**) |
 
-**ประเด็นที่ต้องกระทบยอดก่อนรับรองฉบับขยาย** รายงานเดิมสรุปจำนวน FR เป็น `17/10/15` ฉบับนี้นับรหัสใหม่ตามรายการจริงเป็น **`17/9/16`** โดยแยก `FR07` ขั้นสูงเป็นงานต่อยอดจาก R1 และนับ `FR32.1` ในกลุ่มวิจัย R3 รายการรวมยังคง **`42 รหัส`** ในแผนหลัก 1 ปี (บวก `FR15-M` Stretch Bonus เป็น `43 รหัส` ทั้งสมุดงาน) ให้ตรวจการนับกับสมุดงานและทะเบียนมติก่อนลงนามอีกครั้ง ใช้ `FR13` ใน R2 ตามแผน 1 ปีและมติ `OD-09/AOD-05` และตรวจข้อความเก่าในทะเบียนที่ยังจัดไว้เป็นส่วนเสริม
+**ประเด็นที่กระทบยอดแล้วใน `CR-001`:** รายงานเดิมสรุปจำนวน FR เป็น `17/10/15` ฉบับนี้นับรหัสตาม First-Delivery Counting Rule จริงเป็น **`17/9/16`** (`38` Planned Delivery + `4` R2 Conditional Voice = **`42 FRs`** ในแผน 1 ปี, บวก `FR15-M` Stretch Bonus เป็น `43 FRs` ทั้งสมุดงาน) และปรับตัวเลขใน `Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md` ให้ตรงกันแล้ว ทั้งนี้ข้อสังเกตเดิมเรื่อง `FR13` ใน `Open_Decision_Register` คงแยกบันทึกเป็น Out-of-Scope Pre-Existing Finding เพื่อรอการพิจารณาเพิ่มเติมจาก PM & Tech Lead
 
 | การลงนามของทีมในฉบับเดิม | การลงนามของอาจารย์ที่ปรึกษา | วันที่ |
```

## 5. การทบทวนเพิ่มเติม 30 ธ.ค. 2569

หัวข้อ 1–4 เก็บประวัติ Stage 8 ตามเดิม ส่วนนี้เทียบไฟล์ก่อนและหลังขยายรายละเอียดใน 06 จำนวน 6 ฉบับ ใน 07 จำนวน 9 ฉบับ และใน 08 อีก 3 ฉบับ ยกเว้นบันทึกนี้เอง ไม่มีการเปลี่ยน Excel หรือ SVG

~~~~diff
--- ก่อนทบทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Controlled_Document_Revision_Plan.md
+++ หลังทบทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Controlled_Document_Revision_Plan.md
@@ -146 +146,13 @@
 2. **Stage 9 Consistency Validation:** ตรวจสอบ 16 หัวข้อตาม หัวข้อ 16 (ไม่ระบุ Voice เป็น Mandatory, ไม่นับ Conditional เป็น Committed, Text Pipeline ไม่พึ่งพา STT, คง ID เดิมทั้งหมด, ไม่มีข้อมูลอนุมัติหรือผลทดสอบสมมติ).
+
+## เกณฑ์ทบทวนก่อนเผยแพร่สำเนารอบถัดไป
+
+| ลำดับ | วิธีตรวจ | กรณีที่ต้องส่งกลับแก้ |
+|---|---|---|
+| 1. ตรึงต้นทาง | บันทึกรุ่นและรายชื่อไฟล์ฐาน เก็บ Diff ครั้งก่อนพร้อมวันที่ | ไม่ทราบว่าเทียบกับฐานใด หรือแก้ใน FINAL โดยตรง |
+| 2. ตรวจการอ้างข้ามไฟล์ | เปิดลิงก์จาก Master ไป SRS จาก SRS ไป Testing และจาก Architecture ไป SVG หลังคัดลอกทั้งชุด | ปลายทางเป็นไฟล์คนละรุ่น หรือต้องอาศัยพาธเครื่องผู้จัดทำ |
+| 3. กระทบยอด | ตรวจรายการรหัสกับ Excel และทวนข้อความ GO ทั้งด่านพัฒนาและด่านเปิดใช้ | ยอดเท่ากันแต่รหัสต่างกัน หรืออนุมานว่าผ่านด่านหนึ่งแล้วเปิดใช้ได้ |
+| 4. ส่งต่อ | ทำสำเนาจากรุ่นที่ตรวจแล้ว เปรียบเทียบเนื้อหาอีกครั้งหลังจัดชุด | สำเนาภายนอกยังเป็นฉบับก่อนแก้ หรือขาดไฟล์ที่ลิงก์ไปถึง |
+
+หากพบความคลาดเคลื่อนหลังส่งต่อ ให้ระบุชื่อสำเนาที่ได้รับผลกระทบ แจ้งรุ่นที่ควรใช้ในบันทึกการแก้ไข และตรวจซ้ำเฉพาะจุดที่เปลี่ยนพร้อมเส้นทางอ้างอิงที่เกี่ยวข้อง
+
--- ก่อนทบทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Requirements_Reconciliation_Report.md
+++ หลังทบทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Requirements_Reconciliation_Report.md
@@ -142 +142,9 @@
 | **`REVISED_RTM_V1_4`** | **100** | 91 *(43 FR + 24 NFR + 33 RBAC ลบส่วน Voice)* | **9** *(แถว `FR05-V, FR05.1, FR10, FR16` ใน FR = 4, `NFR18` = 1, `FR05-V, FR05.1, FR10, FR16` ใน RBAC = 4)* |
+
+## 5. วิธีนับซ้ำและตีความกรณีที่หนึ่งรหัสมีหลายโหมด
+
+1. อ่านคอลัมน์ A ตั้งแต่แถว 9 ของชีต FR แล้วตรวจรหัสซ้ำก่อนรวมยอด รหัสฐาน FR01–FR38 มี 38 รหัส ส่วน FR05-V, FR05.1, FR18.1, FR32.1 และ FR15-M เป็นอีก 5 รหัส จำนวนรหัสฐาน 38 บังเอิญเท่ากับจำนวนงานตามแผน แต่สมาชิกต่างกัน
+2. ตัด FR15-M ออกจากยอดหนึ่งปี แล้วแยก FR05-V, FR05.1, FR10 และ FR16 เฉพาะส่วน Voice/Mixed ออกจากยอดผูกพัน จึงเหลือ 17 + 5 + 16 = 38 รายการ การคง Text ใน FR16 เป็นพฤติกรรมที่ต้องตรวจใน R1 อยู่แล้ว ห้ามเพิ่มยอดเป็น 39
+3. ตรวจยอด RTM แยกตามแหล่งที่มา 43 FR + 24 NFR + 33 RBAC = 100 แถว การพบ R2-01 หลายแถวแสดงว่ากรณีทดสอบเดียวครอบคลุมหลายข้อกำหนด จึงห้ามใช้จำนวนแถวแทนจำนวนครั้งที่รัน
+4. หากยอดเท่าเดิมแต่รายชื่อเปลี่ยน ให้เทียบผลต่างของรหัสทั้งสองทิศทาง แล้วตรวจสิทธิ์และกรณีทดสอบของรหัสที่หายหรือเพิ่มก่อนสรุปผล
+
--- ก่อนทบทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Team_Impact_and_Continuity_Report.md
+++ หลังทบทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Team_Impact_and_Continuity_Report.md
@@ -83 +83,10 @@
    - รับทราบยุทธศาสตร์ `Text-First, Voice-Ready` และเกณฑ์ `Voice Readiness Gate` เพื่อยืนยันว่าการเลื่อน Voice (กรณี `NO-GO`) ไม่กระทบเกณฑ์สำเร็จของโครงงานวิจัย `RQ1–RQ3` (ควบคู่กับการรออนุมัติกรอบข้อเสนอและ `AOD-07` IRB เดิม)
+
+## 6. การส่งต่องานเมื่อเปลี่ยนมติระหว่าง Sprint
+
+- **ก่อนประชุม** ผู้ดูแลระบบรวบรวมรายการที่กำลังทำ แยกงาน Text ที่ส่งต่อได้ทันทีออกจากงานที่เรียก STT พร้อมระบุงานที่ใช้ส่วนประกอบร่วมกัน เช่น หน้าส่งคำตอบและคิวประเมิน
+- **เมื่อเลื่อน Voice** ฝั่งหน้าจอส่งต้นแบบเส้นทางพิมพ์ให้ QA ฝั่งบริการส่งรายการสิทธิ์และสถานะสวิตช์ ฝั่ง QA ทดสอบการปฏิเสธพร้อมยืนยันว่าผู้ใช้เดิมยังส่งข้อความได้ หากพบปัญหา Text ให้ติดตามในงานหลักต่อไป
+- **เมื่อกลับมาพิจารณา** PM เทียบเวลาที่เหลือกับงานตามแผน ตรวจรุ่นของหลักฐานเดิม และยืนยันขอบเขตใหม่กับผู้รับผิดชอบเดิมก่อนจัด Sprint
+
+ตัวอย่างบันทึกส่งต่อที่เสนอให้ใช้ใน Ticket เดิม ได้แก่ รุ่นงาน / ส่วนที่เสร็จ / ส่วนที่พัก / ข้อมูลที่ยังต้องลบ / ผลตรวจ Text / ผู้รับช่วง / ลิงก์มติ / วันที่ทบทวนครั้งถัดไป
+
--- ก่อนทบทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Change_Impact_Analysis.md
+++ หลังทบทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Change_Impact_Analysis.md
@@ -151 +151,12 @@
 | **`PARTIAL GO`** | อนุมัติเปิดเฉพาะส่วนย่อยของ Voice (เช่น อนุญาตเฉพาะ `FR05-V` + `FR05.1` ลบเสียงทันทีหลังถอดความ โดยยังไม่เปิด `FR10` Speech Metrics หรือยังไม่เปิด Mixed Mode) → **ต้องระบุ Requirements ที่เปิดใช้, Dependencies, Security/Privacy Requirements, และ Acceptance Criteria เฉพาะส่วนนั้นให้ครบถ้วน และต้องได้รับอนุมัติเป็นลายลักษณ์อักษรก่อนเปลี่ยนขอบเขต** |
+
+## 4. ตัวอย่างการใช้เกณฑ์เมื่อหลักฐานให้ผลต่างกัน
+
+| สถานการณ์สมมติ | ข้อเสนอให้ผู้มีอำนาจพิจารณา | สิ่งที่ต้องตรวจอีกครั้ง |
+|---|---|---|
+| ตัวอย่างภาษาไทยทั่วไปถอดได้ดี แต่ชื่อเทคโนโลยีในประโยคผสมผิดจนความหมายเปลี่ยน | คง VG-05 ไว้ระหว่างทบทวน แยกตัวอย่างตามภาษาและชนิดข้อผิดพลาด | เทียบข้อความอ้างอิงกับผลก่อนผู้ใช้แก้ และรายงานจำนวนตัวอย่างแต่ละกลุ่ม |
+| ประเมิน STT ได้แล้ว แต่ยังยืนยันการลบสำเนาเสียงไม่ได้ | ชะลอส่วนรับเสียงตาม VG-06 แม้มีงบเหลือ | ตรวจวงจรข้อมูลตั้งแต่รับไฟล์จนถึงงานลบและสำเนาชั่วคราว |
+| ผ่านด่านพัฒนาแล้ว แต่การทดสอบซ้ำพบว่าข้อความถูกส่งสองครั้ง | ระงับการเปิดใช้จริงและตรวจผลกระทบต่อ R1 แยกต่างหาก | ทวน TC-008 และตรวจจำนวนงานประเมินกับโควตาก่อนเสนอเปิดใหม่ |
+
+การลดขอบเขตเป็น PARTIAL GO ใช้ได้เฉพาะส่วนที่แยกการทำงานได้จริง หากส่วนที่ขอเปิดยังใช้ที่เก็บเสียงร่วมกัน การตัด FR10 ออกเพียงอย่างเดียวไม่แก้ข้อบกพร่องด้านการลบข้อมูล
+
--- ก่อนทบทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md
+++ หลังทบทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md
@@ -209,2 +209,16 @@
 
+## แบบบันทึกขอบเขตมติแนบท้ายร่าง
+
+ให้บันทึกแยกครั้งสำหรับการรับรอง CR-001 การอนุญาตให้เริ่มพัฒนา และการอนุญาตให้เปิดใช้จริง เพื่อให้ตรวจได้ว่ามติแต่ละครั้งมีผลเพียงใด
+
+| รายการ | สิ่งที่ผู้เสนอต้องเตรียม | คำตอบของที่ประชุม |
+|---|---|---|
+| วาระและรุ่น | ระบุด่าน วันที่ รุ่นเอกสารหรือรุ่นระบบ และลิงก์หลักฐาน | รอกรอก |
+| ขอบเขตที่อนุญาต | แยกการรับเสียง การจัดเก็บ การถอดความ การวัดการพูด และ Mixed Mode | รอกรอก |
+| ขอบเขตที่ยังปิด | ระบุรหัสที่เลื่อน สิทธิ์ที่ต้องปฏิเสธ และวิธีทดสอบ | รอกรอก |
+| เงื่อนไขทบทวน | ระบุข้อค้าง ผู้รับผิดชอบ วันทบทวน และเหตุให้หยุดใช้งาน | รอกรอก |
+| มติและการรับรอง | ระบุเหตุผล ข้อยกเว้น และอ้างถึงบันทึกลงนามจริง | ยังไม่มีมติในแบบฟอร์มนี้ |
+
+ตัวอย่างสำหรับอภิปราย หากอนุญาตเพียงการศึกษาความเป็นไปได้ของ STT ให้ระบุชุดข้อมูลที่ใช้ได้และผู้เข้าถึง พร้อมคงการรับเสียงจากผู้ใช้จริงไว้ในสถานะปิด
+
 ## 24. Approval and Sign-off
--- ก่อนทบทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Scope_Audit_Report.md
+++ หลังทบทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Scope_Audit_Report.md
@@ -136 +136,14 @@
 6. **สำเนา Mirror (`InterviewX_ChatGPT_Project_Upload_v1.4/`):** มีไฟล์ที่เหมือนกันทุกไบต์ 10 ไฟล์ ต้องกำหนดนโยบายว่าจะซิงก์พร้อม Stage 8 หรือคงเป็น Baseline Snapshot.
+
+## 6. วิธีตรวจข้อค้นพบซ้ำเมื่อเปลี่ยนรุ่นเอกสาร
+
+เริ่มจากข้อความที่มีผลต่อการตัดสินใจ เช่น “ต้องผ่าน R2-01 ก่อนปิด R2” แล้วอ่านหัวตารางและเงื่อนไขในย่อหน้าข้างเคียงด้วย หากเป็นคำอธิบายฐานเดิมให้เก็บไว้ในประวัติ หากเป็นเกณฑ์ตรวจรับปัจจุบัน ให้ตรวจว่าระบุกรณีที่ได้รับอนุมัติให้พัฒนา Voice แล้วหรือยัง
+
+| จุดสุ่มตรวจ | ความคลาดเคลื่อนที่ต้องเปิดประเด็น | หลักฐานสำหรับปิดประเด็น |
+|---|---|---|
+| UC05 ในภาพและคำบรรยาย | ภาพแสดงทางเลือกบังคับแม้ผู้ใช้พิมพ์ข้อความ | ภาพรุ่นเดียวกับเอกสารและเส้นทางส่งข้อความที่ไม่ผ่าน UC05 |
+| FR16 ในรายการสิทธิ์และ RTM | อ่านสถานะปิดของ Voice เป็นการปิด Text ด้วย | ค่า F26 ในชีต RBAC เทียบกับผลทดสอบผู้ใช้ที่ลงทะเบียน |
+| รายงานสรุปกับทะเบียนทดสอบ | นับการทบทวนเอกสารเป็นผลทดสอบระบบ | แยกรุ่นเอกสาร วันที่รันทดสอบ และลิงก์หลักฐานจริงออกจากกัน |
+
+บันทึกชื่อไฟล์ หัวข้อ ข้อความเดิม ข้อเสนอแก้ ผู้ตรวจ และผลตรวจซ้ำต่อข้อ หากยังระบุรุ่นที่ตรวจไม่ได้ ให้คงประเด็นไว้เพื่อขอหลักฐานเพิ่มเติม
+
--- ก่อนทบทวน/07_CR001_CANDIDATE_TH/InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทบทวน/07_CR001_CANDIDATE_TH/InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md
@@ -5,3 +5,3 @@
 
-เอกสารนี้อธิบายสถาปัตยกรรมที่เสนอสำหรับ InterviewX ตั้งแต่การส่งคำตอบจนถึงการตรวจรับระบบ อ้างอิง [SRS](InterviewX_SRS_v1.4_CANDIDATE_TH.md) · [ระเบียบวิธีวิจัย](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md) · [กรณีทดสอบ](InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md) · [แผนส่งมอบ](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md)
+เอกสารนี้อธิบายสถาปัตยกรรมที่เสนอสำหรับ InterviewX ตั้งแต่การส่งคำตอบจนถึงการตรวจรับระบบ อ้างอิง [SRS](InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md) · [ระเบียบวิธีวิจัย](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md) · [กรณีทดสอบ](InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) · [แผนส่งมอบ](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md)
 
@@ -72,3 +72,3 @@
 
-ภาพ UML แบ่งตามหน้าที่ของระบบ อ้างอิง [UC01–UC11 ใน SRS](InterviewX_SRS_v1.4_CANDIDATE_TH.md#section-3-5) ผู้กระทำอยู่ภายนอกกรอบ InterviewX วงรีที่มีรหัสคือกรณีใช้งานหลัก ส่วนวงรีที่ไม่มีรหัสแสดงพฤติกรรมย่อยที่เกี่ยวข้อง
+ภาพ UML แบ่งตามหน้าที่ของระบบ อ้างอิง [UC01–UC11 ใน SRS](InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md#section-3-5) ผู้กระทำอยู่ภายนอกกรอบ InterviewX วงรีที่มีรหัสคือกรณีใช้งานหลัก ส่วนวงรีที่ไม่มีรหัสแสดงพฤติกรรมย่อยที่เกี่ยวข้อง
 
@@ -802,2 +802,13 @@
 
+## แนวทางตรวจเส้นทางข้อมูลเมื่อบริการเสียงขัดข้อง
+
+| จุดตรวจ | เส้นทางปกติ | เมื่อขัดข้องหรือถูกระงับ |
+|---|---|---|
+| ก่อนรับข้อมูล | ตรวจสิทธิ์ โหมดที่เปิด และความยินยอมก่อนรับเสียง | ปฏิเสธก่อนจัดเก็บและแสดงทางกลับไปพิมพ์ |
+| ระหว่างถอดความ | ผูกงานกับผู้ใช้ เซสชัน และคำถามเดิม | หากผู้ใช้เปลี่ยนเป็น Text แล้ว ให้ละเว้นผลล่าช้าที่อาจทับคำตอบ |
+| ก่อนให้คะแนน | ส่งข้อความที่ผู้ใช้ยืนยันให้กระบวนการประเมิน | ตรวจคำตอบที่ส่งแล้วก่อนสร้างงานซ้ำตาม TC-008 |
+| หลังจบงาน | ใช้นโยบายอายุข้อมูลกับวัตถุและสำเนาชั่วคราว | แม้ปิดการรับเสียงใหม่ ต้องติดตามงานลบที่ค้างจนตรวจสอบได้ |
+
+สำหรับการทบทวนแบบ ให้ไล่เหตุการณ์ด้วยรหัสอ้างอิงเดียวกันตั้งแต่คำขอถึงผลประเมิน แล้วจำลองการปิดสวิตช์ระหว่างงาน ตรวจแยกว่าคำขอใหม่ถูกปฏิเสธ งานค้างไม่แก้ผลที่ยืนยันแล้ว และ Text ยังคงทำงานได้ ตารางนี้เป็นแนวทางตรวจแบบก่อนทดสอบจริง
+
 ## 8. การเตรียมข้อมูลและการประเมินโมเดลแบบออฟไลน์
--- ก่อนทบทวน/07_CR001_CANDIDATE_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทบทวน/07_CR001_CANDIDATE_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md
@@ -67,3 +67,3 @@
 |---|---|---|
-| `01_FINAL_TH/` | เอกสารหลักภาษาไทยพร้อมใช้ (**9 ไฟล์**) | [บทที่ 1 FINAL](./InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md) · [สมุดงาน 6 แผ่น FINAL](./InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx) · [SRS](./InterviewX_SRS_v1.4_CANDIDATE_TH.md) · [แผนภาพสถาปัตยกรรม](./InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md) · [ระเบียบวิธีวิจัย](./InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md) · [แผนส่งมอบ 3 ระยะ](./InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md) · [กลยุทธ์ทดสอบ](./InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md) · [อภิธานศัพท์](./InterviewX_v1.4_Thai_English_Glossary.md) |
+| `07_CR001_CANDIDATE_TH/` | เอกสารรอรับรอง (9 Markdown และ 1 Excel) | [บทที่ 1 CR-001 Candidate](InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md) · [สมุดงาน 6 แผ่น CR-001 Candidate](InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) · [SRS](InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md) · [แผนภาพสถาปัตยกรรม](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md) · [ระเบียบวิธีวิจัย](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md) · [แผนส่งมอบ 3 ระยะ](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md) · [กลยุทธ์ทดสอบ](InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) · [อภิธานศัพท์](InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md) |
 | `02_Governance_and_Approval_TH/` | มติ การลงนาม และรายงานตรวจสอบ (**4 ไฟล์**) | [ชุดเอกสารอนุมัติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Decision_and_Approval_Pack_TH.md) · [ทะเบียนมติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Open_Decision_Register_TH.md) · [มติรออาจารย์](../02_Governance_and_Approval_TH/InterviewX_v1.4_Remaining_Open_Decisions_TH.md) · [รายงานตรวจสอบขั้นสุดท้าย](../02_Governance_and_Approval_TH/InterviewX_v1.4_Final_Validation_Report_TH.md) |
@@ -125,3 +125,3 @@
 
-รายละเอียดฉบับเต็มอยู่ใน [SRS](./InterviewX_SRS_v1.4_CANDIDATE_TH.md), [กลยุทธ์ทดสอบ](./InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md) และ [สมุดงานใช้งานจริง](./InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx)
+รายละเอียดฉบับเต็มอยู่ใน [SRS](InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md), [กลยุทธ์ทดสอบ](InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) และ [สมุดงานใช้งานจริง](InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx)
 
@@ -243 +243,13 @@
 | รับรองแล้วโดยทีมครบ 5 คน: นรงศ์ศักดิ์ ภูมิประเสริฐ (674259009 · PM & Tech Lead), สมหมาย สุภาวงค์ (674259024 · Deputy PM & Frontend Lead), กิติกร เทศธรรม (674259003), จิรเมธ วงษ์กัณหา (674259004), ณัฐพล กลิ่นจุ่น (674259006) | *(รอการอนุมัติและลงนามจริงจากอาจารย์ที่ปรึกษา)* | ฝั่งทีม: 27 ธ.ค. 2569 (2026-12-27) · อาจารย์: ___ |
+
+## 6. คำถามสำหรับทวนขอบเขตก่อนนำเสนอ
+
+| คำถาม | คำตอบและจุดเปิดหลักฐาน |
+|---|---|
+| ถ้าปิดเสียงแล้วระบบหลักยังทำอะไรได้ | สาธิตการกู้ร่าง การส่งคำตอบ และการประเมินข้อความ เปิด Testing หัวข้อ 6 เพื่ออธิบายการตรวจว่าไม่มีงาน STT แฝง |
+| ทำไมมี 43 รหัสแต่ผูกพัน 38 รายการ | เปิดชีต FR แยก FR15-M ออกก่อน จากนั้นแยก 4 รายการ Voice อธิบาย FR16 Text ตามรายละเอียดก่อน SRS หัวข้อ 8 |
+| ทีมรับรอง CR แล้วเปิดเสียงได้เลยหรือไม่ | แสดงมติรับรองเอกสารแยกจากหลักฐาน VG-01 ถึง VG-08 และผลตรวจรับก่อนเปิดใช้งาน |
+| ถ้าไม่มีผล STT จะตอบคำถามวิจัยอย่างไร | แสดงแผนเปรียบเทียบการประเมินข้อความกับผู้เชี่ยวชาญ ระบุขอบเขตข้อมูลและงดสรุปผลด้านการพูด |
+
+ก่อนอ้างว่าผ่าน ให้เปิดหลักฐานของรุ่นที่นำเสนอเสมอ หากมีเพียงแผน ให้ใช้ถ้อยคำว่า “กำหนดวิธีตรวจไว้แล้วและรอผลการดำเนินงาน”
+
--- ก่อนทบทวน/07_CR001_CANDIDATE_TH/InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทบทวน/07_CR001_CANDIDATE_TH/InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md
@@ -38,3 +38,3 @@
 
-หมายเหตุ: ข้อ 2, 4 และ 11 ให้เลือกได้หลายคำตอบ ร้อยละจึงแสดงสัดส่วนผู้เลือกแต่ละตัวเลือกจากผู้ตอบทั้ง 102 คน และผลรวมภายในข้ออาจเกินร้อยละ 100 ข้อมูลนี้สะท้อนประสบการณ์ของผู้ตอบกลุ่มกว้างซึ่งยังไม่มีตัวแปรคัดเฉพาะผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ การศึกษาระยะ P0 จึงกำหนดให้สอบถามนักศึกษาที่เตรียมสมัครฝึกงานหรือสหกิจในบทบาทวิศวกรซอฟต์แวร์และปรึกษาผู้สัมภาษณ์ที่เกี่ยวข้องภายใต้การอนุญาตของสถาบัน ([ระเบียบวิธีวิจัย v1.4 หัวข้อ 1](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md#1-research-questions-and-study-population))
+หมายเหตุ: ข้อ 2, 4 และ 11 ให้เลือกได้หลายคำตอบ ร้อยละจึงแสดงสัดส่วนผู้เลือกแต่ละตัวเลือกจากผู้ตอบทั้ง 102 คน และผลรวมภายในข้ออาจเกินร้อยละ 100 ข้อมูลนี้สะท้อนประสบการณ์ของผู้ตอบกลุ่มกว้างซึ่งยังไม่มีตัวแปรคัดเฉพาะผู้สมัครฝึกงานวิศวกรซอฟต์แวร์ การศึกษาระยะ P0 จึงกำหนดให้สอบถามนักศึกษาที่เตรียมสมัครฝึกงานหรือสหกิจในบทบาทวิศวกรซอฟต์แวร์และปรึกษาผู้สัมภาษณ์ที่เกี่ยวข้องภายใต้การอนุญาตของสถาบัน ([ระเบียบวิธีวิจัย v1.4 หัวข้อ 1](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md#1-research-questions-and-study-population))
 
@@ -44,3 +44,3 @@
 
-นอกจากนี้ ทีมพัฒนาได้แบ่งขอบเขตระบบออกเป็น 2 ส่วนอย่างชัดเจน คือ **InterviewX** เป็นระบบหลักที่ให้บริการฝึกสัมภาษณ์และประเมินผลด้วย AI ทั้งหมดแก่ผู้ใช้งานจริง และ **InterviewX DataHub** เป็นเครื่องมือทดสอบและเตรียมชุดข้อมูลแบบออฟไลน์ภายในทีม (Offline Model Evaluation & Dataset Workbench) สำหรับทดลองวัดผลและคัดเลือกโมเดล Typhoon 2 ก่อนนำไปใช้ในระบบหลัก โดย InterviewX เสนอใช้ **การประเมินคำตอบตามเกณฑ์รูบริกที่อธิบายผลได้ (Explainable Rubric-Based Evaluation)** 5 มิติ ร่วมกับคลังคำถามที่ผ่านการทบทวน ความรู้อ้างอิง และข้อมูลป้อนกลับที่อ้างหลักฐานจากข้อความจริงของผู้ฝึก เพื่อศึกษาความคลาดเคลื่อน ความสอดคล้อง และคุณภาพข้อเสนอแนะเมื่อเทียบกับผู้เชี่ยวชาญอิสระ ([SRS v1.4](InterviewX_SRS_v1.4_CANDIDATE_TH.md) · [ระเบียบวิธีวิจัย v1.4](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md))
+นอกจากนี้ ทีมพัฒนาได้แบ่งขอบเขตระบบออกเป็น 2 ส่วนอย่างชัดเจน คือ **InterviewX** เป็นระบบหลักที่ให้บริการฝึกสัมภาษณ์และประเมินผลด้วย AI ทั้งหมดแก่ผู้ใช้งานจริง และ **InterviewX DataHub** เป็นเครื่องมือทดสอบและเตรียมชุดข้อมูลแบบออฟไลน์ภายในทีม (Offline Model Evaluation & Dataset Workbench) สำหรับทดลองวัดผลและคัดเลือกโมเดล Typhoon 2 ก่อนนำไปใช้ในระบบหลัก โดย InterviewX เสนอใช้ **การประเมินคำตอบตามเกณฑ์รูบริกที่อธิบายผลได้ (Explainable Rubric-Based Evaluation)** 5 มิติ ร่วมกับคลังคำถามที่ผ่านการทบทวน ความรู้อ้างอิง และข้อมูลป้อนกลับที่อ้างหลักฐานจากข้อความจริงของผู้ฝึก เพื่อศึกษาความคลาดเคลื่อน ความสอดคล้อง และคุณภาพข้อเสนอแนะเมื่อเทียบกับผู้เชี่ยวชาญอิสระ ([SRS v1.4](InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md) · [ระเบียบวิธีวิจัย v1.4](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md))
 
@@ -72,3 +72,3 @@
 
-กรอบแนวคิดของโครงงานใช้คำถามและคำตอบเป็นข้อมูลนำเข้าสำหรับการประเมิน โดยมีรูบริกและความรู้อ้างอิงตามเงื่อนไขของแต่ละแนวทาง ผลที่ตรวจสอบประกอบด้วยคะแนน สถานะ หลักฐานอ้างอิง และข้อเสนอแนะ โดยเชื่อมโยงวัตถุประสงค์ คำถามวิจัย และตัวชี้วัดอย่างตรงกันดังตารางที่ 1.2 ([ระเบียบวิธีวิจัย v1.4 หัวข้อ 1–2](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md))
+กรอบแนวคิดของโครงงานใช้คำถามและคำตอบเป็นข้อมูลนำเข้าสำหรับการประเมิน โดยมีรูบริกและความรู้อ้างอิงตามเงื่อนไขของแต่ละแนวทาง ผลที่ตรวจสอบประกอบด้วยคะแนน สถานะ หลักฐานอ้างอิง และข้อเสนอแนะ โดยเชื่อมโยงวัตถุประสงค์ คำถามวิจัย และตัวชี้วัดอย่างตรงกันดังตารางที่ 1.2 ([ระเบียบวิธีวิจัย v1.4 หัวข้อ 1–2](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md))
 
@@ -148,3 +148,3 @@
 
-กลุ่มผู้ใช้เป้าหมายของระบบคือ นักศึกษาที่เตรียมสมัครฝึกงานหรือสหกิจในบทบาทวิศวกรซอฟต์แวร์ทั่วไป ระดับพื้นฐาน ผู้เข้าร่วมวิจัยจะได้รับการคัดเลือกตามเกณฑ์และเงื่อนไขที่ต้องยืนยันแยกจากการสมัครใช้บริการ ระบบคงบทบาทตามข้อกำหนดห้าบทบาท และตรวจสิทธิ์ตามบทบาท ระยะ การกระทำ และความเป็นเจ้าของข้อมูล ([SRS v1.4 หัวข้อ 1.4.1, 3.2](InterviewX_SRS_v1.4_CANDIDATE_TH.md#section-3-2) · [สมุดงาน FR/NFR/RBAC v1.4](InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx))
+กลุ่มผู้ใช้เป้าหมายของระบบคือ นักศึกษาที่เตรียมสมัครฝึกงานหรือสหกิจในบทบาทวิศวกรซอฟต์แวร์ทั่วไป ระดับพื้นฐาน ผู้เข้าร่วมวิจัยจะได้รับการคัดเลือกตามเกณฑ์และเงื่อนไขที่ต้องยืนยันแยกจากการสมัครใช้บริการ ระบบคงบทบาทตามข้อกำหนดห้าบทบาท และตรวจสิทธิ์ตามบทบาท ระยะ การกระทำ และความเป็นเจ้าของข้อมูล ([SRS v1.4 หัวข้อ 1.4.1, 3.2](InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md#section-3-2) · [สมุดงาน FR/NFR/RBAC v1.4](InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx))
 
@@ -162,3 +162,3 @@
 
-ระยะ P0 กำหนดให้ศึกษาความต้องการเฉพาะกลุ่มและกำหนดสมรรถนะระดับพื้นฐาน ก่อนจัดเตรียมคำถาม ความรู้อ้างอิง รูบริก และแผนประเมิน จากนั้นวางแผนส่งมอบระบบครบทั้ง 3 ระยะ (**`R1 → R2 → R3 = 42 FRs`** บน **Responsive Web**) ภายใน 12 เดือน โดยมีด่านตรวจรับ **`Gate R1 → Gate R2 → Gate R3`** และคงเฉพาะ `FR15-M` (Native Mobile) ไว้เป็น Stretch Bonus ตามมติ `OD-02` ([ระเบียบวิธีวิจัย v1.4 หัวข้อ 3–4](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md))
+ระยะ P0 กำหนดให้ศึกษาความต้องการเฉพาะกลุ่มและกำหนดสมรรถนะระดับพื้นฐาน ก่อนจัดเตรียมคำถาม ความรู้อ้างอิง รูบริก และแผนประเมิน จากนั้นวางแผนส่งมอบระบบครบทั้ง 3 ระยะ (**`R1 → R2 → R3 = 42 FRs`** บน **Responsive Web**) ภายใน 12 เดือน โดยมีด่านตรวจรับ **`Gate R1 → Gate R2 → Gate R3`** และคงเฉพาะ `FR15-M` (Native Mobile) ไว้เป็น Stretch Bonus ตามมติ `OD-02` ([ระเบียบวิธีวิจัย v1.4 หัวข้อ 3–4](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md))
 
@@ -175,3 +175,3 @@
 
-R1 รับคำตอบภาษาไทย ภาษาอังกฤษ หรือแบบผสม ให้ข้อเสนอแนะเป็นภาษาไทยโดยปริยายและคงศัพท์เทคนิคภาษาอังกฤษ ขอบเขตผลภาษาอังกฤษยังอยู่ระหว่างพิจารณาตาม `AOD-04` ผู้ใช้สามารถเรียกดู กรอง และนำรายการออกจากมุมมองประวัติของตน การลบข้อมูลตามคำขอใช้สิทธิเป็นอีกกระบวนงานหนึ่ง การส่งออกประวัติให้ใช้คำขอ `FR35` ตามมติทีม `OD-09/AOD-05` โดยต้องยืนยันรายการฟิลด์และกำหนดเวลาปิดคำขอ ([SRS v1.4 หัวข้อ 2.2, 3.6](InterviewX_SRS_v1.4_CANDIDATE_TH.md#section-3-6) · [กลยุทธ์ส่งมอบ v1.4 หัวข้อ 1–2](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md))
+R1 รับคำตอบภาษาไทย ภาษาอังกฤษ หรือแบบผสม ให้ข้อเสนอแนะเป็นภาษาไทยโดยปริยายและคงศัพท์เทคนิคภาษาอังกฤษ ขอบเขตผลภาษาอังกฤษยังอยู่ระหว่างพิจารณาตาม `AOD-04` ผู้ใช้สามารถเรียกดู กรอง และนำรายการออกจากมุมมองประวัติของตน การลบข้อมูลตามคำขอใช้สิทธิเป็นอีกกระบวนงานหนึ่ง การส่งออกประวัติให้ใช้คำขอ `FR35` ตามมติทีม `OD-09/AOD-05` โดยต้องยืนยันรายการฟิลด์และกำหนดเวลาปิดคำขอ ([SRS v1.4 หัวข้อ 2.2, 3.6](InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md#section-3-6) · [กลยุทธ์ส่งมอบ v1.4 หัวข้อ 1–2](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md))
 
@@ -223,3 +223,3 @@
 
-มิติที่ใช้ไม่ได้ (`N/A`) ต้องระบุเหตุผลและไม่นำมารวมในตัวเศษหรือตัวส่วน กรณีหลักฐานจำเป็นไม่เพียงพอหรือน้ำหนักรวมเป็นศูนย์ให้คืนสถานะ `needs_review` และคะแนนรวม `null` ส่วนความล้มเหลวทางเทคนิคขั้นสุดท้ายให้คืนสถานะ `failed` และคะแนนรวม `null` ทั้งนี้ คะแนนศูนย์ตามหลักยึดคะแนน (`0`) แตกต่างจาก `null` น้ำหนักรายมิติ กติกาค่ากึ่งกลางของการปัดเศษ และการเทียบสถานะข้ามรุ่นยังรอทีมอนุมัติตาม `OD-05/06` ([ระเบียบวิธีวิจัย v1.4 หัวข้อ 4](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md#4-proposed-rubric-and-explanation-contract))
+มิติที่ใช้ไม่ได้ (`N/A`) ต้องระบุเหตุผลและไม่นำมารวมในตัวเศษหรือตัวส่วน กรณีหลักฐานจำเป็นไม่เพียงพอหรือน้ำหนักรวมเป็นศูนย์ให้คืนสถานะ `needs_review` และคะแนนรวม `null` ส่วนความล้มเหลวทางเทคนิคขั้นสุดท้ายให้คืนสถานะ `failed` และคะแนนรวม `null` ทั้งนี้ คะแนนศูนย์ตามหลักยึดคะแนน (`0`) แตกต่างจาก `null` น้ำหนักรายมิติ กติกาค่ากึ่งกลางของการปัดเศษ และการเทียบสถานะข้ามรุ่นยังรอทีมอนุมัติตาม `OD-05/06` ([ระเบียบวิธีวิจัย v1.4 หัวข้อ 4](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md#4-proposed-rubric-and-explanation-contract))
 
@@ -227,3 +227,3 @@
 
-รายละเอียดต่อไปนี้อธิบายระบบแกนหลัก R1 และงานต่อยอดใน R2–R3 โดยเริ่มจาก [SRS v1.4 หัวข้อ 2.2](InterviewX_SRS_v1.4_CANDIDATE_TH.md#section-2-2) และดัชนี RTM โดยคงรหัสข้อกำหนดเดิม เกณฑ์ตรวจรับเป็นแผนการทดสอบ มิใช่ผลทดสอบจริง
+รายละเอียดต่อไปนี้อธิบายระบบแกนหลัก R1 และงานต่อยอดใน R2–R3 โดยเริ่มจาก [SRS v1.4 หัวข้อ 2.2](InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md#section-2-2) และดัชนี RTM โดยคงรหัสข้อกำหนดเดิม เกณฑ์ตรวจรับเป็นแผนการทดสอบ มิใช่ผลทดสอบจริง
 
@@ -341,3 +341,3 @@
 
-ค่าเป้าหมายเชิงปริมาณต่อไปนี้เป็นค่าเสนอสำหรับวางแผนหรือข้อมูลอ้างอิงที่ยังรอการยืนยันจากการทดสอบจริง ([SRS v1.4 หัวข้อ 7.2](InterviewX_SRS_v1.4_CANDIDATE_TH.md#section-7-2))
+ค่าเป้าหมายเชิงปริมาณต่อไปนี้เป็นค่าเสนอสำหรับวางแผนหรือข้อมูลอ้างอิงที่ยังรอการยืนยันจากการทดสอบจริง ([SRS v1.4 หัวข้อ 7.2](InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md#section-7-2))
 
@@ -372,3 +372,3 @@
 
-ส่วน **InterviewX DataHub** ทำหน้าที่เป็น **ระบบสนับสนุนการทดสอบโมเดลและเตรียมข้อมูลแบบออฟไลน์ (Offline Model Evaluation & Dataset Workbench)** ภายในทีมสำหรับจัดชุดข้อมูลและเทียบผลโมเดล Typhoon 2 เพื่อนำผลคัดเลือกมาใช้ในระบบหลัก โดยไม่เป็น Runtime Dependency ในขณะผู้ใช้สัมภาษณ์ และไม่เข้าถึงฐานข้อมูลของผู้ใช้จริง ([สถาปัตยกรรม v1.4 หัวข้อ 1–4](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md))
+ส่วน **InterviewX DataHub** ทำหน้าที่เป็น **ระบบสนับสนุนการทดสอบโมเดลและเตรียมข้อมูลแบบออฟไลน์ (Offline Model Evaluation & Dataset Workbench)** ภายในทีมสำหรับจัดชุดข้อมูลและเทียบผลโมเดล Typhoon 2 เพื่อนำผลคัดเลือกมาใช้ในระบบหลัก โดยไม่เป็น Runtime Dependency ในขณะผู้ใช้สัมภาษณ์ และไม่เข้าถึงฐานข้อมูลของผู้ใช้จริง ([สถาปัตยกรรม v1.4 หัวข้อ 1–4](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md))
 
@@ -410,4 +410,4 @@
 
-1. **การประกันคุณภาพซอฟต์แวร์:** ครอบคลุม Unit, Contract, Integration, E2E, ความปลอดภัย/PDPA และ Load Test ตาม RTM (`TC-001`–`TC-025` และ `AI-C01`–`GOV-C01`) โดยทุกกรณีทดสอบปัจจุบันมีสถานะ `PLANNED` และแยก Load Test ของซอฟต์แวร์ (ใช้ LLM จำลอง) ออกจากการวัดความหน่วงจริงผ่าน Colab+ngrok ([กลยุทธ์ทดสอบ v1.4 หัวข้อ 1–4](InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md))
-2. **การประเมินคุณภาพและขนาดโมเดล AI:** ดำเนินการเป็น 2 ขั้นตอน คือ (ก) ทดลองเปรียบเทียบขนาด **Typhoon 2 8B กับรุ่นที่เบากว่า** แบบออฟไลน์บนชุดปรับเทียบใน **DataHub** เพื่อวัดความถูกต้องของ JSON Schema, การอ้างอิงหลักฐาน, ความคลาดเคลื่อน และ Latency และ (ข) ประเมินบนชุดข้อมูล **Held-out** ที่แยกขาดจากชุดพัฒนา เปรียบเทียบแนวทาง **A / B / C** แบบจับคู่ด้วยโมเดล Typhoon 2 รุ่นที่คัดเลือกแล้วเทียบกับคะแนนอ้างอิงจากผู้เชี่ยวชาญอิสระ อย่างน้อย 2 คน (แบบ Blind Rating) รายงาน MAE, ICC, สหสัมพันธ์รอง, ความครอบคลุม และความถูกต้องทางเทคนิค ([ระเบียบวิธีวิจัย v1.4 หัวข้อ 1–2](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md#2-research-procedure-and-evaluation-plan))
+1. **การประกันคุณภาพซอฟต์แวร์:** ครอบคลุม Unit, Contract, Integration, E2E, ความปลอดภัย/PDPA และ Load Test ตาม RTM (`TC-001`–`TC-025` และ `AI-C01`–`GOV-C01`) โดยทุกกรณีทดสอบปัจจุบันมีสถานะ `PLANNED` และแยก Load Test ของซอฟต์แวร์ (ใช้ LLM จำลอง) ออกจากการวัดความหน่วงจริงผ่าน Colab+ngrok ([กลยุทธ์ทดสอบ v1.4 หัวข้อ 1–4](InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md))
+2. **การประเมินคุณภาพและขนาดโมเดล AI:** ดำเนินการเป็น 2 ขั้นตอน คือ (ก) ทดลองเปรียบเทียบขนาด **Typhoon 2 8B กับรุ่นที่เบากว่า** แบบออฟไลน์บนชุดปรับเทียบใน **DataHub** เพื่อวัดความถูกต้องของ JSON Schema, การอ้างอิงหลักฐาน, ความคลาดเคลื่อน และ Latency และ (ข) ประเมินบนชุดข้อมูล **Held-out** ที่แยกขาดจากชุดพัฒนา เปรียบเทียบแนวทาง **A / B / C** แบบจับคู่ด้วยโมเดล Typhoon 2 รุ่นที่คัดเลือกแล้วเทียบกับคะแนนอ้างอิงจากผู้เชี่ยวชาญอิสระ อย่างน้อย 2 คน (แบบ Blind Rating) รายงาน MAE, ICC, สหสัมพันธ์รอง, ความครอบคลุม และความถูกต้องทางเทคนิค ([ระเบียบวิธีวิจัย v1.4 หัวข้อ 1–2](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md#2-research-procedure-and-evaluation-plan))
 3. **การประเมินการใช้งาน:** วัดผลสำเร็จของภารกิจที่กำหนดและแบบประเมิน **SUS** (Brooke, 1996) โดยแยกการวัดประโยชน์ที่ผู้ใช้รับรู้ออกมาต่างหากเมื่อได้รับอนุมัติ (`UX-C01`)
@@ -520,2 +520,10 @@
 
+## คำอธิบายขอบเขตผ่านสถานการณ์ใช้งาน
+
+ตัวอย่างเช่น นักศึกษาฝึกตอบคำถามเกี่ยวกับการแก้ข้อผิดพลาดในโปรแกรมบนคอมพิวเตอร์ที่ไม่มีไมโครโฟน ผู้ใช้ยังเลือกคำถาม พิมพ์เหตุผล ส่งคำตอบ และอ่านข้อเสนอแนะตามรูบริกได้ครบ เส้นทางนี้ใช้สำหรับสาธิตระบบหลักและตรวจว่าการประเมินข้อความทำงานได้โดยอิสระ
+
+หากภายหลังเปิดการตอบด้วยเสียง ผู้ใช้อาจแก้คำศัพท์เฉพาะที่ระบบถอดผิดก่อนยืนยันข้อความ การตรวจว่าระบบถอดศัพท์ได้ถูกต้องกับการตรวจว่าระบบให้คะแนนเหตุผลได้สอดคล้องกับผู้เชี่ยวชาญเป็นคนละคำถาม การรายงานผลจึงต้องแยกข้อมูลทั้งสองส่วนเพื่อให้ตีความสาเหตุของความคลาดเคลื่อนได้
+
+กรณีที่ยังไม่มีหลักฐานเพียงพอสำหรับเปิดเสียง ทีมยังสาธิตเส้นทางข้อความและดำเนินการวิจัยตามวัตถุประสงค์เดิมได้ โดยระบุข้อจำกัดว่าไม่สามารถสรุปผลไปถึงความสามารถในการพูดหรือความถูกต้องของการถอดเสียงได้
+
 <a id="17-วิธีการดำเนินการ"></a>
@@ -530,3 +538,3 @@
 ### 1.7.3 การออกแบบสถาปัตยกรรมและโครงสร้างระบบ
-ออกแบบสถาปัตยกรรมตาม [สถาปัตยกรรม v1.4](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md) โดยมีกระบวนงานหลักดังนี้:
+ออกแบบสถาปัตยกรรมตาม [สถาปัตยกรรม v1.4](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md) โดยมีกระบวนงานหลักดังนี้:
 1. ผู้ใช้ยืนยันตัวตนผ่าน Responsive Web (Next.js) และเลือกหัวข้อฝึกในขอบเขตที่กำหนด NestJS Core ตรวจสิทธิ์และสร้างเซสชันจากคลังคำถามที่เผยแพร่แล้ว
@@ -554,3 +562,3 @@
 
-กรอบเวลาการดำเนินงานโครงงานวิจัยอ้างอิงช่วงเดือนพฤศจิกายน พ.ศ. 2569 ถึงตุลาคม พ.ศ. 2570 (ประมาณ 12 เดือน) โดยพัฒนาแบบวนซ้ำและเพิ่มพูน ดังตารางที่ 1.14 ทั้งนี้ กำหนดการรายสัปดาห์ ความพร้อมผู้เชี่ยวชาญ และจุดตรวจสอบเฉพาะของ P0/R1 อยู่ภายใต้การยืนยันร่วมกันของทีมและอาจารย์ (`AOD-08`) ([Proposal v1.3 FINAL หน้า 18](../../../docs-interviex/02_Research_Analysis/proposal/InterviewX_Research_Proposal_v1.3_FINAL.pdf#page=24) · [กลยุทธ์ส่งมอบ v1.4 หัวข้อ 4–5](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md#4-feasibility-and-critical-path))
+กรอบเวลาการดำเนินงานโครงงานวิจัยอ้างอิงช่วงเดือนพฤศจิกายน พ.ศ. 2569 ถึงตุลาคม พ.ศ. 2570 (ประมาณ 12 เดือน) โดยพัฒนาแบบวนซ้ำและเพิ่มพูน ดังตารางที่ 1.14 ทั้งนี้ กำหนดการรายสัปดาห์ ความพร้อมผู้เชี่ยวชาญ และจุดตรวจสอบเฉพาะของ P0/R1 อยู่ภายใต้การยืนยันร่วมกันของทีมและอาจารย์ (`AOD-08`) ([Proposal v1.3 FINAL หน้า 18](../../../docs-interviex/02_Research_Analysis/proposal/InterviewX_Research_Proposal_v1.3_FINAL.pdf#page=24) · [กลยุทธ์ส่งมอบ v1.4 หัวข้อ 4–5](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md#4-feasibility-and-critical-path))
 
@@ -613,3 +621,3 @@
 
-ในระยะ P0 ฝ่าย BA/QA ประสานการศึกษาและการทบทวนร่วมกับ PM & Tech Lead, Deputy PM & UX/UI Lead และผู้เชี่ยวชาญ พร้อมเตรียมคลังคำถาม 50 ข้อและชุดข้อมูลทดสอบใน DataHub จากนั้นทีมส่งมอบแบบแบ่งด่านตรวจสอบ (**`Gate R1 → Gate R2 → Gate R3`**) ครบ 42 FRs บน Responsive Web ภายใน 12 เดือนตาม [กลยุทธ์การส่งมอบ v1.4](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md) โดยแบ่งการตรวจทานโค้ด 2 สาย (Backend/AI/Infra โดย PM & Tech Lead และ Frontend/UX โดย Deputy PM & Frontend Lead) ส่วน **`FR15-M` (Native Mobile Stretch Bonus)** ตามมติ `OD-02` พิจารณาทำต่อเฉพาะเมื่อ R1–R3 และงานวิจัยผ่านเกณฑ์ครบถ้วนแล้วเท่านั้น
+ในระยะ P0 ฝ่าย BA/QA ประสานการศึกษาและการทบทวนร่วมกับ PM & Tech Lead, Deputy PM & UX/UI Lead และผู้เชี่ยวชาญ พร้อมเตรียมคลังคำถาม 50 ข้อและชุดข้อมูลทดสอบใน DataHub จากนั้นทีมส่งมอบแบบแบ่งด่านตรวจสอบ (**`Gate R1 → Gate R2 → Gate R3`**) ครบ 42 FRs บน Responsive Web ภายใน 12 เดือนตาม [กลยุทธ์การส่งมอบ v1.4](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md) โดยแบ่งการตรวจทานโค้ด 2 สาย (Backend/AI/Infra โดย PM & Tech Lead และ Frontend/UX โดย Deputy PM & Frontend Lead) ส่วน **`FR15-M` (Native Mobile Stretch Bonus)** ตามมติ `OD-02` พิจารณาทำต่อเฉพาะเมื่อ R1–R3 และงานวิจัยผ่านเกณฑ์ครบถ้วนแล้วเท่านั้น
 
@@ -619,3 +627,3 @@
 2. **การประกันคุณภาพและการตรวจสอบย้อนกลับ:** เจ้าของงานร่วมกับ BA/QA เชื่อมข้อกำหนด กรณีทดสอบ ผลทดสอบจริง และข้อบกพร่องใน `RTM`
-3. **การตรวจรับมอบงานตามเกณฑ์ Go/No-Go:** พิจารณาจากหลักฐานทดสอบจริง ความปลอดภัย การควบคุมโควตา และมติทีมตาม [กลยุทธ์ส่งมอบ หัวข้อ 5](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md#5-gono-go-and-ownership) และ [กลยุทธ์ทดสอบ v1.4](InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md)
+3. **การตรวจรับมอบงานตามเกณฑ์ Go/No-Go:** พิจารณาจากหลักฐานทดสอบจริง ความปลอดภัย การควบคุมโควตา และมติทีมตาม [กลยุทธ์ส่งมอบ หัวข้อ 5](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md#5-gono-go-and-ownership) และ [กลยุทธ์ทดสอบ v1.4](InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md)
 
--- ก่อนทบทวน/07_CR001_CANDIDATE_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทบทวน/07_CR001_CANDIDATE_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md
@@ -81,3 +81,3 @@
 
-สถาปัตยกรรมหลักอ้างอิงตาม [สถาปัตยกรรมและแผนภาพ](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md) โดยออกแบบจุดต่อขยายล่วงหน้าใน NestJS Core + Prisma/PostgreSQL + Redis/BullMQ + FastAPI เพื่อป้องกันการรื้อฐานข้อมูลหรือทำลายสัญญา API เมื่อเดินหน้าจาก R1 สู่ R2 และ R3:
+สถาปัตยกรรมหลักอ้างอิงตาม [สถาปัตยกรรมและแผนภาพ](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md) โดยออกแบบจุดต่อขยายล่วงหน้าใน NestJS Core + Prisma/PostgreSQL + Redis/BullMQ + FastAPI เพื่อป้องกันการรื้อฐานข้อมูลหรือทำลายสัญญา API เมื่อเดินหน้าจาก R1 สู่ R2 และ R3:
 
@@ -169,3 +169,3 @@
 
-คงโครงสร้าง 5 คนแบบ **หัวหน้า–รองหัวหน้า (Dual Leadership)** ตาม [บทที่ 1 หัวข้อ 1.9](InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md#19-โครงสร้างและความรับผิดชอบของทีมพัฒนา):
+คงโครงสร้าง 5 คนแบบ **หัวหน้า–รองหัวหน้า (Dual Leadership)** ตาม [บทที่ 1 หัวข้อ 1.9](InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md#19-โครงสร้างและความรับผิดชอบของทีมพัฒนา):
 - **สายบริหารและสถาปัตยกรรม Backend/AI (`PM & Tech Lead` — นรงศ์ศักดิ์):** อนุมัติ Gate P0/R1/R2/R3, ตรวจทาน PR และสัญญา API ฝั่ง Backend/AI/DevOps, กำกับ DataHub และโมเดล Typhoon 2
@@ -202 +202,13 @@
 | รับรองแล้วโดยทีมครบ 5 คน: นรงศ์ศักดิ์ ภูมิประเสริฐ (674259009 · PM & Tech Lead), สมหมาย สุภาวงค์ (674259024 · Deputy PM & Frontend Lead), กิติกร เทศธรรม (674259003), จิรเมธ วงษ์กัณหา (674259004), ณัฐพล กลิ่นจุ่น (674259006) | *(รอการอนุมัติและลงนามจริงจากอาจารย์ที่ปรึกษา)* | ฝั่งทีม: 27 ธ.ค. 2569 (2026-12-27) · อาจารย์: ___ |
+
+## 6. วิธีจัดแผนส่งมอบตามมติของแต่ละด่าน
+
+| มติ | งานที่เดินหน้าต่อได้ | สิ่งที่ต้องคงไว้ก่อนปิดรอบ |
+|---|---|---|
+| ยังไม่มีมติ | R1 และ R2 Planned ตามแผนเดิม พร้อมรวบรวมหลักฐานความพร้อม | คงสวิตช์ปิดและ TC-004 บันทึกข้อที่ยังขาดโดยไม่ตีความว่าผ่าน |
+| NO-GO | ย้ายเฉพาะงานเสียงไปพิจารณารอบถัดไป | ทวนการส่ง Text และงานลบข้อมูลตกค้าง ถ้ามี ระบุเหตุผลที่ R2-01 ยังไม่ถูกเปิดใช้ |
+| PARTIAL GO | จัดงานเฉพาะส่วนที่ระบุในมติเป็นลายลักษณ์อักษร | ตรวจทั้งส่วนที่เปิดและสิทธิ์ของส่วนที่ยังปิด เช่น เปิด STT แต่ปิด Speech Metrics |
+| GO ระดับพัฒนา | วางงานพัฒนาและทดสอบ R2-01 ในสภาพแวดล้อมควบคุม | รอผลตรวจสิทธิ์ อายุข้อมูล ค่าใช้จ่าย และการทดสอบ Text ซ้ำก่อนขอเปิดใช้จริง |
+
+หากพบข้อผิดพลาดหลังเปิดใช้ ให้ระงับส่วนที่ได้รับผลกระทบ ตรวจคำขอที่ค้างและการลบข้อมูล ทดสอบ Text ซ้ำ แล้วแนบหลักฐานการแก้ไขให้ผู้มีอำนาจพิจารณาก่อนเปิดอีกครั้ง
+
--- ก่อนทบทวน/07_CR001_CANDIDATE_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทบทวน/07_CR001_CANDIDATE_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md
@@ -66,3 +66,3 @@
 
-**เกณฑ์ผ่าน** NFR02 ใช้ความคลาดเคลื่อนสัมบูรณ์ ความสอดคล้อง และหลักฐานตาม [SRS หัวข้อ 4](InterviewX_SRS_v1.4_CANDIDATE_TH.md#4-nfr-reconciliation) สหสัมพันธ์ ≥0.70 เดิมและข้อเสนอ MAE ≤15 / SUS ≥70 เป็นหลักฐานอ้างอิงย้อนหลัง ค่าที่จะใช้และกติกาตัดสินเมื่อความครอบคลุมความล้มเหลวต่างกันยังรออนุมัติ ผู้ตรวจและอาจารย์ทบทวนการทดลองนำร่อง และกำหนดตัวชี้วัด ตัวส่วน เกณฑ์ ช่วงความเชื่อมั่น และการจัดการความล้มเหลวก่อนเปิดชุดประเมิน
+**เกณฑ์ผ่าน** NFR02 ใช้ความคลาดเคลื่อนสัมบูรณ์ ความสอดคล้อง และหลักฐานตาม [SRS หัวข้อ 4](InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md#4-nfr-reconciliation) สหสัมพันธ์ ≥0.70 เดิมและข้อเสนอ MAE ≤15 / SUS ≥70 เป็นหลักฐานอ้างอิงย้อนหลัง ค่าที่จะใช้และกติกาตัดสินเมื่อความครอบคลุมความล้มเหลวต่างกันยังรออนุมัติ ผู้ตรวจและอาจารย์ทบทวนการทดลองนำร่อง และกำหนดตัวชี้วัด ตัวส่วน เกณฑ์ ช่วงความเชื่อมั่น และการจัดการความล้มเหลวก่อนเปิดชุดประเมิน
 
@@ -186,3 +186,3 @@
 
-กำหนดกติกาการใช้เกณฑ์ น้ำหนัก และหลักยึดคะแนนตามรุ่นคำถามและรูบริกก่อนประเมิน เกณฑ์ที่ใช้ตามเงื่อนไขต้องกำหนดเหตุให้ใช้ล่วงหน้าและใช้กติกาเดียวกันทุกแนวทางและผู้ตรวจ เมื่อคำตอบมีเนื้อหาพอให้ประเมิน การขาดแนวคิดที่โจทย์กำหนดอาจได้คะแนนต่ำหรือศูนย์ตามหลักยึด ระบุหลักฐานไม่เพียงพอเมื่อประเมินเกณฑ์ที่ใช้ได้ไม่อย่างน่าเชื่อถือ และห้ามตัดเกณฑ์เพื่อยกคะแนน ยอมรับคำตอบทางเลือกและความถูกต้องบางส่วนตามแนวคิดอ้างอิง เสนอคำตอบไทย อังกฤษ และแบบผสมใน R1 พร้อมข้อมูลป้อนกลับไทยโดยปริยายและคงศัพท์เทคนิคอังกฤษ ส่วนติดต่อสองภาษาเต็มรูปแบบอยู่ใน R2 ขอบเขตข้อมูลป้อนกลับภาษาอังกฤษและการสอนขั้นสูงใช้ NFR07/AOD-04 ข้อเสนอการปัดเศษดู [สถาปัตยกรรม หัวข้อ 3.1](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md#31-proposed-compatibility-and-versioning-bridge)
+กำหนดกติกาการใช้เกณฑ์ น้ำหนัก และหลักยึดคะแนนตามรุ่นคำถามและรูบริกก่อนประเมิน เกณฑ์ที่ใช้ตามเงื่อนไขต้องกำหนดเหตุให้ใช้ล่วงหน้าและใช้กติกาเดียวกันทุกแนวทางและผู้ตรวจ เมื่อคำตอบมีเนื้อหาพอให้ประเมิน การขาดแนวคิดที่โจทย์กำหนดอาจได้คะแนนต่ำหรือศูนย์ตามหลักยึด ระบุหลักฐานไม่เพียงพอเมื่อประเมินเกณฑ์ที่ใช้ได้ไม่อย่างน่าเชื่อถือ และห้ามตัดเกณฑ์เพื่อยกคะแนน ยอมรับคำตอบทางเลือกและความถูกต้องบางส่วนตามแนวคิดอ้างอิง เสนอคำตอบไทย อังกฤษ และแบบผสมใน R1 พร้อมข้อมูลป้อนกลับไทยโดยปริยายและคงศัพท์เทคนิคอังกฤษ ส่วนติดต่อสองภาษาเต็มรูปแบบอยู่ใน R2 ขอบเขตข้อมูลป้อนกลับภาษาอังกฤษและการสอนขั้นสูงใช้ NFR07/AOD-04 ข้อเสนอการปัดเศษดู [สถาปัตยกรรม หัวข้อ 3.1](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md#31-proposed-compatibility-and-versioning-bridge)
 
@@ -192,3 +192,3 @@
 
-ผลที่เสร็จสมบูรณ์มีคะแนนรวม คะแนนรายเกณฑ์ที่ใช้ ข้อความหลักฐาน จุดแข็ง แนวคิดที่ขาด ข้อแก้ไข แนวทางปฏิบัติถัดไป รหัสอ้างอิง และรุ่นคำถาม รูบริก โมเดล และการกำหนดค่า เก็บเหตุผลย่อและการอ้างหลักฐาน ปฏิเสธคำตอบว่างก่อนประเมิน ให้คะแนนคำตอบไม่ตรงประเด็นตามหลักยึดเมื่อสังเกตได้ ใช้สถานะทบทวนเมื่อหลักฐานไม่พอเพราะแหล่งอ้างอิงกำกวมหรือขาดหาย ถือคำสั่งในคำตอบเป็นข้อมูลที่ไม่เชื่อถือ ตรวจโครงสร้างและช่วงข้อความอ้างอิงก่อนเผยแพร่ผล มาตรการจัดการความล้มเหลวและความเป็นส่วนตัวที่วางแผนไว้ดู [SRS](InterviewX_SRS_v1.4_CANDIDATE_TH.md) และ [สถาปัตยกรรม](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md)
+ผลที่เสร็จสมบูรณ์มีคะแนนรวม คะแนนรายเกณฑ์ที่ใช้ ข้อความหลักฐาน จุดแข็ง แนวคิดที่ขาด ข้อแก้ไข แนวทางปฏิบัติถัดไป รหัสอ้างอิง และรุ่นคำถาม รูบริก โมเดล และการกำหนดค่า เก็บเหตุผลย่อและการอ้างหลักฐาน ปฏิเสธคำตอบว่างก่อนประเมิน ให้คะแนนคำตอบไม่ตรงประเด็นตามหลักยึดเมื่อสังเกตได้ ใช้สถานะทบทวนเมื่อหลักฐานไม่พอเพราะแหล่งอ้างอิงกำกวมหรือขาดหาย ถือคำสั่งในคำตอบเป็นข้อมูลที่ไม่เชื่อถือ ตรวจโครงสร้างและช่วงข้อความอ้างอิงก่อนเผยแพร่ผล มาตรการจัดการความล้มเหลวและความเป็นส่วนตัวที่วางแผนไว้ดู [SRS](InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md) และ [สถาปัตยกรรม](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md)
 
@@ -250 +250,12 @@
 | รับรองแล้วโดยทีมครบ 5 คน: นรงศ์ศักดิ์ ภูมิประเสริฐ (674259009 · PM & Tech Lead), สมหมาย สุภาวงค์ (674259024 · Deputy PM & Frontend Lead), กิติกร เทศธรรม (674259003), จิรเมธ วงษ์กัณหา (674259004), ณัฐพล กลิ่นจุ่น (674259006) | *(รอการอนุมัติและลงนามจริงจากอาจารย์ที่ปรึกษา)* | ฝั่งทีม: 27 ธ.ค. 2569 (2026-12-27) · อาจารย์: ___ |
+
+## แนวทางบันทึกข้อผิดพลาดของ STT ในการศึกษาความเป็นไปได้แยกจาก RQ1–RQ3
+
+ใช้เฉพาะตัวอย่างที่มีสิทธิ์ใช้ตามวัตถุประสงค์ จัดกลุ่มภาษาไทย อังกฤษ และประโยคสลับภาษา แยกผู้พูดระหว่างชุดปรับระบบกับชุดตรวจ และบันทึกรุ่น STT กับกติกาแบ่งคำก่อนคำนวณค่า เพื่อให้การเปรียบเทียบภาษาไทยทำซ้ำได้
+
+ตัวอย่างสมมติ ผู้พูดกล่าวว่า “ใช้ Git เก็บประวัติ” แต่ระบบถอดเป็น “ใช้ กิจ เก็บประวัติ” ให้ทำเครื่องหมายว่าศัพท์เทคนิคผิดและเก็บผลก่อนแก้ไว้คำนวณตามสิทธิ์ที่อนุญาต หากผู้ใช้แก้เป็น Git แล้ว ให้ใช้ฉบับยืนยันในการฝึก การแก้ของผู้ใช้ต้องไม่ทำให้ตัวเลขความแม่นยำของ STT สูงขึ้น
+
+- รายงานจำนวนตัวอย่างทั้งหมด จำนวนที่ถอดไม่ได้ และจำนวนที่นำมาคำนวณได้แยกตามกลุ่ม พร้อมเหตุผลของการตัดออก
+- คำนวณ WER หรือ CER จากผลรวมการแทนที่ การลบ และการแทรก หารด้วยจำนวนหน่วยอ้างอิงรวมในกลุ่ม โดยใช้คำสำหรับ WER และอักขระสำหรับ CER แยกกรณีไม่มีหน่วยอ้างอิงไว้ตรวจต่างหาก
+- รายงานข้อผิดพลาดที่เปลี่ยนความหมายแยกจากความต่างด้านการสะกด ระบุข้อจำกัดของขนาดตัวอย่าง และแยกรายงานนี้จากการวัดความสอดคล้องของคะแนนข้อความกับผู้เชี่ยวชาญ
+
--- ก่อนทบทวน/07_CR001_CANDIDATE_TH/InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทบทวน/07_CR001_CANDIDATE_TH/InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md
@@ -32,8 +32,8 @@
 |---|---|
-| [ข้อเสนอโครงการ บทที่ 1 (FINAL)](InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md) | กลุ่มเป้าหมาย วัตถุประสงค์ หลักฐานสำรวจ ต้นทุน/ทรัพยากร และผู้รับผิดชอบ |
-| [สมุดงาน FR/NFR/RBAC](InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx) | รายละเอียดข้อกำหนด สิทธิ์ และเมทริกซ์การตรวจสอบย้อนกลับ |
-| [แผนภาพและสัญญาสถาปัตยกรรม](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md) | ขอบเขตบริการ แผนภาพ ข้อเสนอสัญญา API และแบบจำลองข้อมูล |
-| [ระเบียบวิธีวิจัย การประเมิน AI และชุดข้อมูล](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md) | รูบริก การประเมิน A/B/C และเงื่อนไขวิจัย |
-| [การทดสอบและการตรวจสอบย้อนกลับ](InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md) | ขอบเขต วิธีทดสอบ และหลักฐานที่วางแผน |
-| [กลยุทธ์ส่งมอบ](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md) และ [ทะเบียนประเด็นรอมติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Open_Decision_Register_TH.md) | การจำแนกขอบเขต เกณฑ์ส่งมอบ และสถานะมติ |
+| [ข้อเสนอโครงการ บทที่ 1 (CR-001 Candidate)](InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md) | กลุ่มเป้าหมาย วัตถุประสงค์ หลักฐานสำรวจ ต้นทุน/ทรัพยากร และผู้รับผิดชอบ |
+| [สมุดงาน FR/NFR/RBAC](InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) | รายละเอียดข้อกำหนด สิทธิ์ และเมทริกซ์การตรวจสอบย้อนกลับ |
+| [แผนภาพและสัญญาสถาปัตยกรรม](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md) | ขอบเขตบริการ แผนภาพ ข้อเสนอสัญญา API และแบบจำลองข้อมูล |
+| [ระเบียบวิธีวิจัย การประเมิน AI และชุดข้อมูล](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md) | รูบริก การประเมิน A/B/C และเงื่อนไขวิจัย |
+| [การทดสอบและการตรวจสอบย้อนกลับ](InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) | ขอบเขต วิธีทดสอบ และหลักฐานที่วางแผน |
+| [กลยุทธ์ส่งมอบ](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md) และ [ทะเบียนประเด็นรอมติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Open_Decision_Register_TH.md) | การจำแนกขอบเขต เกณฑ์ส่งมอบ และสถานะมติ |
 | [SRS v1.3 DRAFT](../../03_Product_Direction_Rebaseline_v1.3/InterviewX_SRS_Report_v1.3_DRAFT.md) และ [บัญชีเอกสาร Gate A](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Document_Inventory_TH.md) | ที่มาของกรณีการใช้งาน พจนานุกรมข้อมูลเดิม และหลักฐานย้อนหลัง |
@@ -54,3 +54,3 @@
   - [2.2 ข้อกำหนดเชิงหน้าที่กลุ่มรอบ R1: ระบบแกนหลัก](#section-2-2)
-  - [2.3 ข้อกำหนดเชิงหน้าที่กลุ่มรอบ R2: ระบบ AI ขั้นสูงและมือถือ](#section-2-3)
+  - [2.3 ข้อกำหนดเชิงหน้าที่กลุ่มรอบ R2: ระบบ AI ขั้นสูง และ Cloud (Planned) + ระบบเสียง (Conditional Voice)](#section-2-3)
   - [2.4 ข้อกำหนดเชิงหน้าที่กลุ่มรอบ R3: ระบบเชิงพาณิชย์และงานวิจัย](#section-2-4)
@@ -118,3 +118,3 @@
 
-ตัวหารของรายการที่รายงานคือ 102 ข้อที่เลือกได้หลายตัวเลือกสามารถรวมเกิน 100% ได้ ให้ใช้กติกาข้ามข้อและข้อจำกัดความยินยอมตาม [ข้อเสนอ หัวข้อ 1.1](InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md#11-ที่มาและความสำคัญ) การให้ข้อมูลติดต่อไม่ได้ให้สิทธิ์นำข้อมูลไปใช้ในการศึกษาใหม่
+ตัวหารของรายการที่รายงานคือ 102 ข้อที่เลือกได้หลายตัวเลือกสามารถรวมเกิน 100% ได้ ให้ใช้กติกาข้ามข้อและข้อจำกัดความยินยอมตาม [ข้อเสนอ หัวข้อ 1.1](InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md#11-ที่มาและความสำคัญ) การให้ข้อมูลติดต่อไม่ได้ให้สิทธิ์นำข้อมูลไปใช้ในการศึกษาใหม่
 
@@ -130,3 +130,3 @@
 
-InterviewX เป็นระบบฝึกสัมภาษณ์และเรียนรู้ที่ให้ความสำคัญกับการฝึกงานวิศวกรซอฟต์แวร์ก่อน (Software Engineer Internship-first) โดยมุ่งเน้น **การฝึกงานวิศวกรซอฟต์แวร์ทั่วไป ระดับพื้นฐาน (General Software Engineer Internship — Fundamental Level)** และวางแผนส่งมอบครบทั้ง 3 ระยะ (**`R1 + R2 + R3 = 42 FRs`** บน **Responsive Web**) ภายใน 12 เดือนแบบมีด่านตรวจรับ **`Gate R1 → Gate R2 → Gate R3`** ใช้ [กลยุทธ์การส่งมอบ](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md) อ้างอิงการจัดระยะและเกณฑ์ตรวจรับ โดยคงเฉพาะ **`FR15-M` (Native Mobile Stretch Bonus)** ไว้นอกข้อผูกพันหลัก 1 ปีตามมติ `OD-02` แทนที่ `D-M01` สำหรับ **R3 ระบบชำระเงิน (`FR19–31`)** ทดสอบและส่งมอบผ่าน **Payment Gateway Sandbox Mode** ส่วน **InterviewX DataHub** ทำหน้าที่เป็นเครื่องมือทดสอบโมเดลและเตรียมชุดข้อมูลแบบออฟไลน์ภายในทีม (Offline Model Evaluation Workbench)
+InterviewX เป็นระบบฝึกสัมภาษณ์และเรียนรู้ที่ให้ความสำคัญกับการฝึกงานวิศวกรซอฟต์แวร์ก่อน (Software Engineer Internship-first) โดยมุ่งเน้น **การฝึกงานวิศวกรซอฟต์แวร์ทั่วไป ระดับพื้นฐาน (General Software Engineer Internship — Fundamental Level)** และวางแผนส่งมอบครบทั้ง 3 ระยะ (**`R1 + R2 + R3 = 42 FRs`** บน **Responsive Web**) ภายใน 12 เดือนแบบมีด่านตรวจรับ **`Gate R1 → Gate R2 → Gate R3`** ใช้ [กลยุทธ์การส่งมอบ](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md) อ้างอิงการจัดระยะและเกณฑ์ตรวจรับ โดยคงเฉพาะ **`FR15-M` (Native Mobile Stretch Bonus)** ไว้นอกข้อผูกพันหลัก 1 ปีตามมติ `OD-02` แทนที่ `D-M01` สำหรับ **R3 ระบบชำระเงิน (`FR19–31`)** ทดสอบและส่งมอบผ่าน **Payment Gateway Sandbox Mode** ส่วน **InterviewX DataHub** ทำหน้าที่เป็นเครื่องมือทดสอบโมเดลและเตรียมชุดข้อมูลแบบออฟไลน์ภายในทีม (Offline Model Evaluation Workbench)
 
@@ -167,3 +167,3 @@
 
-**กระบวนการตรวจทานโค้ดแบบสองสาย (Dual Code Review):** ทุก Pull Request ฝั่ง Backend (`NestJS/Prisma/Worker`) และ AI (`FastAPI`) ผ่าน Peer Check ระหว่างกิติกร–จิรเมธ ก่อนให้ **PM & Tech Lead (นรงศ์ศักดิ์)** ตรวจสถาปัตยกรรม สัญญา API และความปลอดภัยขั้นสุดท้าย; ส่วน PR ฝั่ง Frontend (`Next.js`) ทุกหน้าผ่าน **Deputy PM & Frontend Lead (สมหมาย)** ตรวจความสอดคล้องของ Design System และ WCAG 2.2 AA ก่อนผสานเข้าสาขาหลัก จากนั้น **BA/QA (ณัฐพล)** เก็บหลักฐานลง RTM ตรงตามเกณฑ์ [กลยุทธ์ส่งมอบ หัวข้อ 3–5](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md#3-architecture-and-optional-delivery-rules)
+**กระบวนการตรวจทานโค้ดแบบสองสาย (Dual Code Review):** ทุก Pull Request ฝั่ง Backend (`NestJS/Prisma/Worker`) และ AI (`FastAPI`) ผ่าน Peer Check ระหว่างกิติกร–จิรเมธ ก่อนให้ **PM & Tech Lead (นรงศ์ศักดิ์)** ตรวจสถาปัตยกรรม สัญญา API และความปลอดภัยขั้นสุดท้าย; ส่วน PR ฝั่ง Frontend (`Next.js`) ทุกหน้าผ่าน **Deputy PM & Frontend Lead (สมหมาย)** ตรวจความสอดคล้องของ Design System และ WCAG 2.2 AA ก่อนผสานเข้าสาขาหลัก จากนั้น **BA/QA (ณัฐพล)** เก็บหลักฐานลง RTM ตรงตามเกณฑ์ [กลยุทธ์ส่งมอบ หัวข้อ 3–5](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md#3-architecture-and-optional-delivery-rules)
 
@@ -188,3 +188,3 @@
 
-ดู [อภิธานศัพท์ไทย–อังกฤษ](InterviewX_v1.4_Thai_English_Glossary.md) สำหรับนิยามเพิ่มเติม
+ดู [อภิธานศัพท์ไทย–อังกฤษ](InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md) สำหรับนิยามเพิ่มเติม
 
@@ -195,3 +195,3 @@
 
-คงสมาชิกทีมและบทบาทจาก [ข้อเสนอ หัวข้อ 1.9.1](InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md#191-โครงสร้างตำแหน่งและบทบาทของสมาชิกทีมพัฒนา) โดยใช้รายชื่อคณะผู้จัดทำข้างต้น
+คงสมาชิกทีมและบทบาทจาก [ข้อเสนอ หัวข้อ 1.9.1](InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md#191-โครงสร้างตำแหน่งและบทบาทของสมาชิกทีมพัฒนา) โดยใช้รายชื่อคณะผู้จัดทำข้างต้น
 
@@ -199,3 +199,3 @@
 
-ขอบเขตงานรายบทบาทและการตรวจรับอ้าง [ข้อเสนอ หัวข้อ 1.9.2](InterviewX_Proposal_Chapter_1_v1.4_FINAL_TH.md#192-หน้าที่-ขอบเขตงาน-และผลงานที่ต้องส่งมอบรายบุคคล) และ [กลยุทธ์ส่งมอบ หัวข้อ 5](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CANDIDATE_TH.md#5-gono-go-and-ownership)
+ขอบเขตงานรายบทบาทและการตรวจรับอ้าง [ข้อเสนอ หัวข้อ 1.9.2](InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md#192-หน้าที่-ขอบเขตงาน-และผลงานที่ต้องส่งมอบรายบุคคล) และ [กลยุทธ์ส่งมอบ หัวข้อ 5](InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md#5-gono-go-and-ownership)
 
@@ -222,3 +222,3 @@
 
-ใช้การแบ่งขอบเขตตาม หัวข้อ 1.4.3 และ [สมุดงานฉบับ FINAL](InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx) แผ่น `REVISED_FR_V1_4` บันทึกข้อกำหนด 43 รายการ แผ่นงานเดิมบันทึกข้อมูลลำดับความสำคัญย้อนหลัง การจัดลำดับขั้นสุดท้ายและการเปิดใช้ส่วนเสริมยังขึ้นกับมติที่เกี่ยวข้อง ตารางด้านล่างจัดหัวข้อตามโครง PDF โดยใช้คอลัมน์ระยะจากฉบับ v1.4 เป็นตัวระบุขอบเขตของแต่ละรายการ
+ใช้การแบ่งขอบเขตตาม หัวข้อ 1.4.3 และ [สมุดงานฉบับ CR-001 Candidate](InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) แผ่น `REVISED_FR_V1_4` บันทึกข้อกำหนด 43 รายการ แผ่นงานเดิมบันทึกข้อมูลลำดับความสำคัญย้อนหลัง การจัดลำดับขั้นสุดท้ายและการเปิดใช้ส่วนเสริมยังขึ้นกับมติที่เกี่ยวข้อง ตารางด้านล่างจัดหัวข้อตามโครง PDF โดยใช้คอลัมน์ระยะจากฉบับ v1.4 เป็นตัวระบุขอบเขตของแต่ละรายการ
 
@@ -253,3 +253,3 @@
 | FR05/33 | บันทึกและกู้คืนร่างข้อความอัตโนมัติ ปฏิเสธข้อความว่าง การส่งซ้ำหรือคิวลองใหม่ต้องไม่สร้างผลซ้ำ Core ตรวจธุรกรรมและ outbox และกู้สถานะเมื่อขัดข้อง |
-| FR08/11 | ใช้ความตรงประเด็น โครงสร้าง ตรรกะ ความครบถ้วน และความถูกต้องทางเทคนิคตามเกณฑ์ที่ใช้ คะแนนมาตรฐาน 0–100 เมื่อเกณฑ์ครบ โดย `overall = Σ(wᵢ × sᵢ) / Σ(wᵢ)` เฉพาะเกณฑ์ที่ใช้และมีน้ำหนักบวก ไม่นับ N/A ในตัวหาร ถ้าตัวหารเป็นศูนย์ หลักฐานไม่พอ ผลไม่ถูกต้อง หรือขัดข้องขั้นสุดท้าย ให้คืนคะแนนรวม null พร้อมสถานะและเหตุผล ใช้ STAR เมื่อเหมาะสมและเก็บข้อความหลักฐาน รหัสอ้างอิง และรหัสรุ่น ดู [รูบริก หัวข้อ 4](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md#4-proposed-rubric-and-explanation-contract) และ [สัญญาสถาปัตยกรรม](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md#3-proposed-api-and-data-model-documentation) |
+| FR08/11 | ใช้ความตรงประเด็น โครงสร้าง ตรรกะ ความครบถ้วน และความถูกต้องทางเทคนิคตามเกณฑ์ที่ใช้ คะแนนมาตรฐาน 0–100 เมื่อเกณฑ์ครบ โดย `overall = Σ(wᵢ × sᵢ) / Σ(wᵢ)` เฉพาะเกณฑ์ที่ใช้และมีน้ำหนักบวก ไม่นับ N/A ในตัวหาร ถ้าตัวหารเป็นศูนย์ หลักฐานไม่พอ ผลไม่ถูกต้อง หรือขัดข้องขั้นสุดท้าย ให้คืนคะแนนรวม null พร้อมสถานะและเหตุผล ใช้ STAR เมื่อเหมาะสมและเก็บข้อความหลักฐาน รหัสอ้างอิง และรหัสรุ่น ดู [รูบริก หัวข้อ 4](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md#4-proposed-rubric-and-explanation-contract) และ [สัญญาสถาปัตยกรรม](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md#3-proposed-api-and-data-model-documentation) |
 | FR14 | เจ้าของดู กรอง และนำรายการออกจากมุมมองประวัติของตนเองได้ ส่งออกผ่านกระบวนงาน FR35 ที่ติดตามได้ ตามมติทีม OD-09/AOD-05 การส่งออกให้เฉพาะฟิลด์ที่อนุมัติแก่ผู้ยื่นคำขอที่ยืนยันแล้ว แยกเกณฑ์การนำออกจากมุมมองกับการลบข้อมูลที่ตรวจยืนยัน ดู TC-018/020 และ PRIV-C01 |
@@ -350,3 +350,3 @@
 
-ใช้ [แผนภาพ D20 ย้อนหลัง](../../../docs-interviex/04_System_Architecture/v1.1_diagrams/diagrams/D20_system_usecases.mmd) เป็นภาพรวมของแบบจำลองเดิม สำหรับฉบับเสนอ ให้ดูขอบเขตผู้กระทำกับระบบจาก [สถาปัตยกรรม หัวข้อ 1](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md#1-system-context-and-containers--d01d02d03d06) และใช้ หัวข้อ 3.5 เป็นหลักในการอ่านขอบเขตของ UC01 และ Native Mobile
+ใช้ [แผนภาพ D20 ย้อนหลัง](../../../docs-interviex/04_System_Architecture/v1.1_diagrams/diagrams/D20_system_usecases.mmd) เป็นภาพรวมของแบบจำลองเดิม สำหรับฉบับเสนอ ให้ดูขอบเขตผู้กระทำกับระบบจาก [สถาปัตยกรรม หัวข้อ 1](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md#1-system-context-and-containers--d01d02d03d06) และใช้ หัวข้อ 3.5 เป็นหลักในการอ่านขอบเขตของ UC01 และ Native Mobile
 
@@ -359,3 +359,3 @@
 | โพรไฟล์ ยืนยันตัวตน และคุ้มครองข้อมูล | [D22](../../../docs-interviex/04_System_Architecture/v1.1_diagrams/diagrams/D22_account_privacy_usecases.mmd) | UC02, UC03 และ UC08 |
-| การจัดการระบบ พาณิชย์ และวิจัย | [D23](../../../docs-interviex/04_System_Architecture/v1.1_diagrams/diagrams/D23_admin_finance_governance_usecases.mmd) | UC10 ตามสิทธิ์ ส่วน UC09 และ UC11 อยู่ใน R3 ดู [สถาปัตยกรรม หัวข้อ 4](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md#4-privacy-rbac-and-release-overlays--d09d10d13d19d20d23d24d25) |
+| การจัดการระบบ พาณิชย์ และวิจัย | [D23](../../../docs-interviex/04_System_Architecture/v1.1_diagrams/diagrams/D23_admin_finance_governance_usecases.mmd) | UC10 ตามสิทธิ์ ส่วน UC09 และ UC11 อยู่ใน R3 ดู [สถาปัตยกรรม หัวข้อ 4](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md#4-privacy-rbac-and-release-overlays--d09d10d13d19d20d23d24d25) |
 
@@ -364,3 +364,3 @@
 
-กรณีใช้งาน R1 ใช้รหัส v1.3 ใน S หัวข้อ 3 โดย `UC01` (Guest Trial) ย้ายไปเป็นแผน R2 หลังย้ายสู่ Cloud เพื่อป้องกันความเสี่ยงต่อ Colab GPU ใน R1 กรณีหลักครอบคลุมผู้ใช้ที่ลงทะเบียนและกระบวนงานที่กำกับดูแลขั้นต่ำ ส่วน UC09 งานพาณิชย์และ UC11 พอร์ทัล Researcher อยู่ใน R3 กติกาเดิมเรื่องความเป็นเจ้าของโดย Core การตรวจระยะ และความยินยอมยังระบุไว้และใช้ที่เส้นทางให้บริการและชั้นเข้าถึงข้อมูล ข้อความหลายแพลตฟอร์มและการทดลองของ Guest ในสมุดงานเดิม W เป็นหลักฐานย้อนหลัง ดู [การทดสอบและ RTM](InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md)
+กรณีใช้งาน R1 ใช้รหัส v1.3 ใน S หัวข้อ 3 โดย `UC01` (Guest Trial) ย้ายไปเป็นแผน R2 หลังย้ายสู่ Cloud เพื่อป้องกันความเสี่ยงต่อ Colab GPU ใน R1 กรณีหลักครอบคลุมผู้ใช้ที่ลงทะเบียนและกระบวนงานที่กำกับดูแลขั้นต่ำ ส่วน UC09 งานพาณิชย์และ UC11 พอร์ทัล Researcher อยู่ใน R3 กติกาเดิมเรื่องความเป็นเจ้าของโดย Core การตรวจระยะ และความยินยอมยังระบุไว้และใช้ที่เส้นทางให้บริการและชั้นเข้าถึงข้อมูล ข้อความหลายแพลตฟอร์มและการทดลองของ Guest ในสมุดงานเดิม W เป็นหลักฐานย้อนหลัง ดู [การทดสอบและ RTM](InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md)
 
@@ -479,3 +479,3 @@
 
-เซสชันการฝึกและงานประเมินมีขอบเขตสถานะต่างกัน FR33 ควบคุมการดำเนินเซสชันต่อหรือยกเลิกเมื่อระบบขัดข้อง แผนภาพจากสถาปัตยกรรม v1.4 หัวข้อ 2 ด้านล่างแสดงสถานะ **งานประเมิน** ภายหลังส่งคำตอบ การเทียบชื่อสถานะเดิมข้ามรุ่นอยู่ใน [สัญญาความเข้ากันได้ หัวข้อ 3.1](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md#31-proposed-compatibility-and-versioning-bridge) รอ OD-05/06
+เซสชันการฝึกและงานประเมินมีขอบเขตสถานะต่างกัน FR33 ควบคุมการดำเนินเซสชันต่อหรือยกเลิกเมื่อระบบขัดข้อง แผนภาพจากสถาปัตยกรรม v1.4 หัวข้อ 2 ด้านล่างแสดงสถานะ **งานประเมิน** ภายหลังส่งคำตอบ การเทียบชื่อสถานะเดิมข้ามรุ่นอยู่ใน [สัญญาความเข้ากันได้ หัวข้อ 3.1](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md#31-proposed-compatibility-and-versioning-bridge) รอ OD-05/06
 
@@ -531,3 +531,3 @@
 
-แผ่น `REVISED_RBAC_V1_4` ใน [สมุดงาน FR/NFR/RBAC](InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx) ระบุเมทริกซ์สิทธิ์ครบ 33 แถว แยกการอนุญาตตามบทบาทและเงื่อนไขรายข้อกำหนด
+แผ่น `REVISED_RBAC_V1_4` ใน [สมุดงาน FR/NFR/RBAC](InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) ระบุเมทริกซ์สิทธิ์ครบ 33 แถว แยกการอนุญาตตามบทบาทและเงื่อนไขรายข้อกำหนด
 
@@ -585,3 +585,3 @@
 
-ดู [Physical ERD ส่วน R1](../../../docs-interviex/05_Database_Data_Governance/docs/physical-erd.md#r1-core-entity-relationships) เป็นแบบอ้างอิงย้อนหลัง และ [แบบจำลองเชิงตรรกะ v1.4 หัวข้อ 3](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md#3-proposed-api-and-data-model-documentation) สำหรับข้อเสนอปัจจุบัน กลุ่มข้อมูลหลักเชื่อมบัญชีผู้ใช้ เซสชัน คำถาม คำตอบ งานประเมิน ผล และความยินยอม ส่วน Core รับผิดชอบฐานข้อมูลและการเขียนสถานะ ผลตามรุ่นและการเปลี่ยนแบบจัดเก็บยังรอ OD-06
+ดู [Physical ERD ส่วน R1](../../../docs-interviex/05_Database_Data_Governance/docs/physical-erd.md#r1-core-entity-relationships) เป็นแบบอ้างอิงย้อนหลัง และ [แบบจำลองเชิงตรรกะ v1.4 หัวข้อ 3](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md#3-proposed-api-and-data-model-documentation) สำหรับข้อเสนอปัจจุบัน กลุ่มข้อมูลหลักเชื่อมบัญชีผู้ใช้ เซสชัน คำถาม คำตอบ งานประเมิน ผล และความยินยอม ส่วน Core รับผิดชอบฐานข้อมูลและการเขียนสถานะ ผลตามรุ่นและการเปลี่ยนแบบจัดเก็บยังรอ OD-06
 
@@ -680,3 +680,3 @@
 
-ดู D01 และ D02 ใน [สถาปัตยกรรม หัวข้อ 1](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md#1-system-context-and-containers--d01d02d03d06) ส่วนติดต่อผู้ใช้แยกจาก Core และ **Typhoon 2 Inference** ทำงานแบบ Self-hosted บน Google Colab GPU ผ่าน ngrok tunnel ใน R1 (มีเส้นทางย้ายสู่ Cloud ใน R2) ส่วน **InterviewX DataHub** ทำหน้าที่เป็น Offline Model Evaluation Workbench ภายในทีม โดยไม่ให้สิทธิ์ข้อมูลระบบจริงหรือสร้างข้อพึ่งพาขณะทำงาน (`AOD-09`)
+ดู D01 และ D02 ใน [สถาปัตยกรรม หัวข้อ 1](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md#1-system-context-and-containers--d01d02d03d06) ส่วนติดต่อผู้ใช้แยกจาก Core และ **Typhoon 2 Inference** ทำงานแบบ Self-hosted บน Google Colab GPU ผ่าน ngrok tunnel ใน R1 (มีเส้นทางย้ายสู่ Cloud ใน R2) ส่วน **InterviewX DataHub** ทำหน้าที่เป็น Offline Model Evaluation Workbench ภายในทีม โดยไม่ให้สิทธิ์ข้อมูลระบบจริงหรือสร้างข้อพึ่งพาขณะทำงาน (`AOD-09`)
 
@@ -700,3 +700,3 @@
 
-คง Next.js, NestJS Core ในฐานะผู้รับผิดชอบ Core PostgreSQL, Redis/BullMQ กับ outbox และ FastAPI แบบไม่เก็บสถานะผ่าน HTTP ภายใน [ชุดสถาปัตยกรรม](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md) ระบุข้อเสนอ API สถานะผล และฟิลด์คะแนน เก็บแผนภาพ ERD และสัญญาย้อนหลัง การนำสัญญาฉบับ FINAL มาใช้ขึ้นกับรายละเอียดการย้ายสคีมาตาม OD-05/06 [ระเบียบวิธีวิจัย](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md) ระบุวิธีประเมิน AI รูบริก และชุดข้อมูล [ประเด็นที่ยังรอการตัดสินใจ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Remaining_Open_Decisions_TH.md) ระบุรายการลงนามและข้อกำหนดสถาบันที่ยังรอจริง
+คง Next.js, NestJS Core ในฐานะผู้รับผิดชอบ Core PostgreSQL, Redis/BullMQ กับ outbox และ FastAPI แบบไม่เก็บสถานะผ่าน HTTP ภายใน [ชุดสถาปัตยกรรม](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md) ระบุข้อเสนอ API สถานะผล และฟิลด์คะแนน เก็บแผนภาพ ERD และสัญญาย้อนหลัง การนำสัญญาฉบับ FINAL มาใช้ขึ้นกับรายละเอียดการย้ายสคีมาตาม OD-05/06 [ระเบียบวิธีวิจัย](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md) ระบุวิธีประเมิน AI รูบริก และชุดข้อมูล [ประเด็นที่ยังรอการตัดสินใจ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Remaining_Open_Decisions_TH.md) ระบุรายการลงนามและข้อกำหนดสถาบันที่ยังรอจริง
 
@@ -712,3 +712,3 @@
 
-ข้อเสนอการรองรับผลอุทธรณ์ตามรุ่น (ไม่เขียนทับผลเดิม) และตัวปรับสถานะ `queued/evaluating` ↔ `pending/running` สำหรับความเข้ากันได้ย้อนหลังดู [สถาปัตยกรรม หัวข้อ 3.1](InterviewX_Architecture_Diagrams_v1.4_CANDIDATE_TH.md#31-proposed-compatibility-and-versioning-bridge) รอลงนาม OD-05/06
+ข้อเสนอการรองรับผลอุทธรณ์ตามรุ่น (ไม่เขียนทับผลเดิม) และตัวปรับสถานะ `queued/evaluating` ↔ `pending/running` สำหรับความเข้ากันได้ย้อนหลังดู [สถาปัตยกรรม หัวข้อ 3.1](InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md#31-proposed-compatibility-and-versioning-bridge) รอลงนาม OD-05/06
 
@@ -733,3 +733,3 @@
 
-ใช้โครงด้านคุณภาพจาก SRS v1.2 เพื่อจัดวางเนื้อหา ข้อกำหนดและเกณฑ์ยอมรับรายแถวมาจากแผ่น `REVISED_NFR_V1_4` จำนวน 24 รายการใน [สมุดงาน FR/NFR/RBAC v1.4](InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx) ฉบับขยายปรับระยะให้ตรงกับแผนรายปี ป้ายสถานะเดิมใช้ตรวจย้อนหลัง ให้ยืนยันเกณฑ์รายข้อก่อนตรวจรับ
+ใช้โครงด้านคุณภาพจาก SRS v1.2 เพื่อจัดวางเนื้อหา ข้อกำหนดและเกณฑ์ยอมรับรายแถวมาจากแผ่น `REVISED_NFR_V1_4` จำนวน 24 รายการใน [สมุดงาน FR/NFR/RBAC v1.4](InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) ฉบับขยายปรับระยะให้ตรงกับแผนรายปี ป้ายสถานะเดิมใช้ตรวจย้อนหลัง ให้ยืนยันเกณฑ์รายข้อก่อนตรวจรับ
 
@@ -774,2 +774,13 @@
 
+## รายละเอียดประกอบข้อกำหนด FR05 และ FR16 สำหรับตรวจรับรายโหมด
+
+| สถานะ | การกระทำของผู้ใช้ | พฤติกรรมที่คาดหวัง | วิธีพิสูจน์ |
+|---|---|---|---|
+| R1 หรือยังไม่เปิด Voice | ผู้ใช้ที่ลงทะเบียนเริ่มฝึกโดยไม่เลือกโหมด | เข้าสู่ Text พิมพ์ กู้ร่าง และส่งได้โดยไม่ขอใช้ไมโครโฟน | TC-007 และ TC-008 ร่วมกับหลักฐานว่าไม่มีงาน STT |
+| ยังไม่เปิด Voice | ส่งคำขอ Voice โดยตรงหรือเปิดหน้าที่ค้างจากรุ่นก่อน | ตรวจสิทธิ์ที่บริการ ปฏิเสธคำขอ และไม่สร้างไฟล์หรืองานถอดเสียง | TC-004 เทียบเหตุการณ์ก่อนและหลังคำขอ |
+| เปิดบางส่วนตามมติ | เลือก Mixed หรือขอ Speech Metrics นอกส่วนที่อนุญาต | คงการปฏิเสธเฉพาะส่วนที่ปิด การรับเสียงไม่ให้สิทธิ์ FR10 โดยอัตโนมัติ | เทียบรายการที่อนุญาตกับผลจริงรายฟังก์ชัน |
+| เปิด STT แล้วแต่ถอดความไม่สำเร็จ | ผู้ใช้กลับไปพิมพ์และส่งคำตอบ | คงบริบทคำถาม ไม่ส่งข้อความที่ยังไม่ยืนยันไปให้คะแนน และไม่คิดโควตาซ้ำ | R2-01 ร่วมกับ TC-008 ตรวจจำนวนงานปลายทาง |
+
+**ขอบเขตการตรวจ** สถานะ NOT ACTIVATED ของแถว FR16 ใน RTM ใช้กับ R2-01 การตรวจ Text ให้บันทึกหลักฐานในชุดทดสอบ R1 โดยอ้างถึง FR16 เพิ่มในบันทึกการรัน ห้ามใช้ผล Text ปิดแถว R2-01
+
 <a id="chapter-8"></a>
@@ -777,3 +788,3 @@
 
-ดัชนีนี้ใช้รหัสจาก [สมุดงาน FR/NFR/RBAC](InterviewX_FR_NFR_RBAC_v1.4_FINAL_TH.xlsx) และขยายระยะ ผู้รับผิดชอบ และรหัสทดสอบตาม [แผนทดสอบ](InterviewX_Testing_and_Traceability_v1.4_CANDIDATE_TH.md) จำนวน 43 แถว FR, 24 แถว NFR และ 33 แถว RBAC รวม 100 แถว คอลัมน์เซลล์ต้นทางเก็บตำแหน่งในตารางเดิมเพื่อย้อนรอย รหัส `R2-01` ถึง `R3-04` เป็นข้อเสนอเพิ่มเติมใน Markdown และยังรอการทบทวนร่วมกับสมุดงาน
+ดัชนีนี้ใช้รหัสจาก [สมุดงาน FR/NFR/RBAC](InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) และขยายระยะ ผู้รับผิดชอบ และรหัสทดสอบตาม [แผนทดสอบ](InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) จำนวน 43 แถว FR, 24 แถว NFR และ 33 แถว RBAC รวม 100 แถว คอลัมน์เซลล์ต้นทางเก็บตำแหน่งในตารางเดิมเพื่อย้อนรอย รหัส `R2-01` ถึง `R3-04` เป็นข้อเสนอเพิ่มเติมใน Markdown และยังรอการทบทวนร่วมกับสมุดงาน
 
--- ก่อนทบทวน/07_CR001_CANDIDATE_TH/InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทบทวน/07_CR001_CANDIDATE_TH/InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md
@@ -16,3 +16,3 @@
 | สมรรถนะและการกู้คืน (Performance & Recovery) | แยก **k6** โหลดจำลองของเว็บ/API ออกจาก Benchmark ของ **Typhoon 2 (Colab GPU + ngrok ใน R1 และ Cloud GPU ใน R2)** รายงาน REST P95 และ AI End-to-End P95 แยกจาก P95 เฉพาะสำเร็จ พร้อม Concurrent Sessions, Error Rate และ RPO/RTO | 2.0 s/15.0 s และ 100 เซสชัน/<1% เป็นค่าเสนอตั้งต้น (เทียบผลวัดจริง; 800 ms/5 s เป็นอ้างอิงย้อนหลัง) และบันทึกระยะเวลากู้คืนจริงเทียบ RPO/RTO ที่อนุมัติ |
-| ชุดข้อมูลและงานวิจัย AI (AI Eval & Dataset) | ตรวจสิทธิ์สินทรัพย์, รุ่นที่ทบทวนแล้ว, การแยกชุดแบบ Zero Data Leakage ใน DataHub, Blind Rating, Evidence Validity, Score Coverage และผลกระทบความล้มเหลว | [ระเบียบวิธีวิจัย](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CANDIDATE_TH.md) รายงาน Paired MAE, ICC, Correlation และ Latency ภายใต้เกณฑ์ `NFR02` ที่อนุมัติ |
+| ชุดข้อมูลและงานวิจัย AI (AI Eval & Dataset) | ตรวจสิทธิ์สินทรัพย์, รุ่นที่ทบทวนแล้ว, การแยกชุดแบบ Zero Data Leakage ใน DataHub, Blind Rating, Evidence Validity, Score Coverage และผลกระทบความล้มเหลว | [ระเบียบวิธีวิจัย](InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md) รายงาน Paired MAE, ICC, Correlation และ Latency ภายใต้เกณฑ์ `NFR02` ที่อนุมัติ |
 | การใช้งานจริงและการเข้าถึง (UX / Usability / WCAG) | ประเมิน **SUS** ในภารกิจ R1 มาตรฐานแยกจากการถามประโยชน์ข้อเสนอแนะ และตรวจ WCAG 2.2 AA ทั้งอัตโนมัติและคีย์บอร์ด/Screen Reader | บันทึกภารกิจลดการระบุตัวบุคคล, ผลตรวจ Accessibility และผล SUS หลังได้รับอนุมัติ (`AOD-07`) |
@@ -40,3 +40,3 @@
 | **TC-003** | ความเป็นเจ้าของข้อมูลของตน vs ข้ามผู้ใช้ (`IDOR`) (`FR08/14`) · *กิติกร/จิรเมธ* | ผู้ใช้ A และ B พยายามอ่าน/แก้ไข/ส่งออกเซสชัน ร่าง ผลประเมิน และประวัติของกันและกัน | ผู้ใช้ A อ่านของตนได้; การเข้าถึงทรัพยากรของ B คืน `403/404` โดยไม่รั่วข้อมูลเมตาของ B |
-| **TC-004** | เมทริกซ์สิทธิ์ 5 บทบาทข้ามระยะ (`RBAC`) (`NFR19`) · *กิติกร* | ทดสอบ `Guest`, `Registered User`, `Researcher`, `Finance Admin`, `System Admin` ใน R1 | อนุญาตเฉพาะ Action ที่เปิดใน R1; ปฏิเสธ `UC01`, `Finance`, และเส้นทางวิจัยโดยปริยาย (`Deny by Default`) |
+| **TC-004** | เมทริกซ์สิทธิ์ 5 บทบาทข้ามระยะ (`RBAC`) (`NFR19`) · *กิติกร* | ทดสอบ `Guest`, `Registered User`, `Researcher`, `Finance Admin`, `System Admin` ใน R1 | อนุญาตเฉพาะ Action ที่เปิดใน R1; ปฏิเสธ `UC01`, `UC05` และเส้นทาง Voice เมื่อปิดใช้งาน, `Finance`, และเส้นทางวิจัยโดยปริยาย (`Deny by Default`) |
 | **TC-005** | ตั้งค่าและแก้ไขโพรไฟล์เป้าหมายฝึกงาน SWE (`FR02`) · *กิติกร* | ตั้ง/แก้ไขโพรไฟล์ `General Software Engineer Internship — Fundamental Level` และทดสอบส่งบริบทนอกขอบเขต | อ่านกลับตรงตามข้อมูลที่แก้, ข้าม Onboarding ได้, ปฏิเสธฟิลด์/ช่วงอาชีพนอกขอบเขต R1 |
@@ -156 +156,23 @@
 | รับรองแล้วโดยทีมครบ 5 คน: นรงศ์ศักดิ์ ภูมิประเสริฐ (674259009 · PM & Tech Lead), สมหมาย สุภาวงค์ (674259024 · Deputy PM & Frontend Lead), กิติกร เทศธรรม (674259003), จิรเมธ วงษ์กัณหา (674259004), ณัฐพล กลิ่นจุ่น (674259006) | *(รอการอนุมัติและลงนามจริงจากอาจารย์ที่ปรึกษา)* | ฝั่งทีม: 27 ธ.ค. 2569 (2026-12-27) · อาจารย์: ___ |
+
+## 6. ขั้นตอนทดสอบเพิ่มเติมภายใต้รหัสเดิม
+
+### TC-004 เมื่อ Voice ปิด
+
+1. ใช้บัญชีทดสอบแยกตามห้าบทบาทในตารางในหัวข้อ 2 เก็บรุ่นระบบ สภาพแวดล้อม สถานะสวิตช์ และจำนวนงาน STT กับวัตถุเสียงของเซสชันทดสอบก่อนเริ่ม
+2. ตรวจทั้งเมนูและคำขอโดยตรงไปยังเส้นทาง Voice ที่ระบุในสัญญารุ่นนั้น คาดหวัง 403 เมื่อปฏิเสธสิทธิ์ หรือ 404 เมื่อยังไม่เปิดเส้นทาง ตรวจซ้ำว่าไม่มีไฟล์ งาน STT หรือการตัดโควตาเพิ่มจากคำขอที่ถูกปฏิเสธ
+3. ใช้ Registered User ส่งข้อความในเซสชันที่มีสิทธิ์ ตรวจว่าประเมินได้ และทำ TC-008 ซ้ำด้วยคีย์เดิม หากซ่อนเมนูแล้วบริการยังรับเสียง ให้บันทึกข้อบกพร่องแม้การส่งข้อความจะผ่าน
+4. แนบผลแยกตามบทบาท รหัสคำขอ สถานะตอบกลับ และผลต่างของจำนวนงาน หลีกเลี่ยงโทเคน เสียงจริง และเนื้อหาคำตอบในไฟล์หลักฐาน
+
+### R2-01 เมื่อได้รับอนุญาตให้ทดสอบในสภาพแวดล้อมควบคุม
+
+| กรณีย่อย | ขั้นตอนและผลที่คาดหวัง | หลักฐานที่เสนอ |
+|---|---|---|
+| การยินยอม | ปฏิเสธการใช้เสียงแล้วกลับไปพิมพ์ ตรวจว่าไม่เริ่มบันทึก จากนั้นทดสอบการยินยอมแยกจากสิทธิ์เก็บเสียง | เหตุการณ์เปลี่ยนสถานะและรายการวัตถุของเซสชัน |
+| ความถูกต้องของข้อความ | ใช้เสียงทดสอบที่ได้รับอนุญาต แก้ศัพท์เทคนิคก่อนยืนยัน ตรวจว่าระบบประเมินเฉพาะฉบับที่ยืนยัน | รหัสรุ่นข้อความและรหัสงานประเมิน |
+| การแยกสิทธิ์ | ทดลองอ่านไฟล์ของผู้ใช้อื่นและดาวน์โหลดเสียงดิบด้วยบัญชี Researcher ต้องถูกปฏิเสธทั้งคู่ | ผลตอบกลับและบันทึกตรวจสิทธิ์ที่ปกปิดตัวตน |
+| การหมดอายุ | ตรวจการเข้าถึงก่อนและหลังครบเวลาตามนโยบายที่อนุมัติ ตรวจทั้งต้นฉบับและสำเนาชั่วคราว | เวลาครบกำหนด ผลงานลบ และผลอ่านซ้ำ หากยังไม่มีนโยบายให้ระบุว่ารอตรวจ |
+| ความผิดพลาด | จำลอง STT ล่าช้า กลับไปส่ง Text แล้วให้ผล STT มาถึงภายหลัง ตรวจว่าไม่ทับคำตอบหรือสร้างคะแนนซ้ำ | ลำดับเวลาและจำนวนงานต่อคำตอบ |
+
+กรณี PARTIAL GO ให้ระบุมติที่ใช้ เลือกทดสอบเชิงบวกเฉพาะส่วนที่อนุญาต และทดสอบการปฏิเสธส่วนที่เหลือ แยกผลที่ยังไม่ได้รันออกจากผลที่ผ่านเสมอ
+
--- ก่อนทบทวน/07_CR001_CANDIDATE_TH/InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md
+++ หลังทบทวน/07_CR001_CANDIDATE_TH/InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md
@@ -11,3 +11,3 @@
 
-**แหล่งอ้างอิงและรูปแบบระเบียน** OD/AOD เป็นรหัสเดิม รหัส R เป็นข้อค้นพบอิสระตามรายงานแก้ไข แต่ละแถวอ้างข้อค้นพบ รายงาน หรือตำแหน่งต้นทาง เมื่อรวมรหัสให้บันทึกผลแยกรายรหัสและอำนาจ ระบุ **ทางเลือกหรือการเลื่อน ชื่อและบทบาทผู้อนุมัติ วันที่ รุ่นสิ่งส่งมอบ ลิงก์หลักฐาน และเงื่อนไขหรือกำหนดเวลา** แยกระเบียนมติฉบับเสนอ การอนุญาตสถาบัน และการรับรองฐาน [มติคงค้าง](./InterviewX_v1.4_Remaining_Open_Decisions_TH.md) · [ทบทวนอิสระ](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Independent_Documentation_Review_TH.md) · [แก้ไขเฉพาะประเด็น](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Targeted_Remediation_Report_TH.md) · [ตรวจความสอดคล้อง](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Cross_Document_Validation_Report_TH.md) · [ทะเบียนมติ](./InterviewX_v1.4_Open_Decision_Register_TH.md)
+**แหล่งอ้างอิงและรูปแบบระเบียน** OD/AOD เป็นรหัสเดิม รหัส R เป็นข้อค้นพบอิสระตามรายงานแก้ไข แต่ละแถวอ้างข้อค้นพบ รายงาน หรือตำแหน่งต้นทาง เมื่อรวมรหัสให้บันทึกผลแยกรายรหัสและอำนาจ ระบุ **ทางเลือกหรือการเลื่อน ชื่อและบทบาทผู้อนุมัติ วันที่ รุ่นสิ่งส่งมอบ ลิงก์หลักฐาน และเงื่อนไขหรือกำหนดเวลา** แยกระเบียนมติฉบับเสนอ การอนุญาตสถาบัน และการรับรองฐาน [มติคงค้าง](../02_Governance_and_Approval_TH/InterviewX_v1.4_Remaining_Open_Decisions_TH.md) · [ทบทวนอิสระ](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Independent_Documentation_Review_TH.md) · [แก้ไขเฉพาะประเด็น](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Targeted_Remediation_Report_TH.md) · [ตรวจความสอดคล้อง](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Cross_Document_Validation_Report_TH.md) · [ทะเบียนมติ](../02_Governance_and_Approval_TH/InterviewX_v1.4_Open_Decision_Register_TH.md)
 
@@ -18,8 +18,8 @@
 |---|---|---|---|---|---|
-| **OD-02 · สอบข้อเสนอ · เลื่อนการพัฒนา Native Mobile (แทนที่ `D-M01`)** | ระบบหลักทั้ง 3 ระยะใน 1 ปี (**`R1–R3 = 42 FRs`**) ใช้ **Responsive Web Only** และคง **Native Mobile (`FR15-M`)** ไว้นอกข้อผูกพันหลัก 1 ปีเป็น Stretch Bonus | ทีมเสนอกรรมการและลงมติ **เลือกเลื่อน Native Mobile แทนที่ `D-M01`** เพื่อโฟกัสคุณภาพ Web, Voice/Cloud (`R2`) และ Sandbox/Research (`R3`) ใน 1 ปี | ยืนยันแผน Responsive Web ใน SRS/บทที่ 1/สมุดงาน และคงช่องลงนามรับรองมติแทน D-M01 [ทบทวนอิสระ, V06](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Independent_Documentation_Review_TH.md#verified-findings) · [ทะเบียนมติ, OD-02](./InterviewX_v1.4_Open_Decision_Register_TH.md) | ทีม โดย PM & Tech Lead และ Deputy PM & Frontend Lead **TEAM SIGNED OFF (2026-12-27)** | มติทีม: เลื่อน FR15-M นอกแผนหลัก 1 ปี (แทนที่ D-M01) / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
+| **OD-02 · สอบข้อเสนอ · เลื่อนการพัฒนา Native Mobile (แทนที่ `D-M01`)** | ระบบหลักทั้ง 3 ระยะใน 1 ปี (**`R1–R3 = 42 FRs`**) ใช้ **Responsive Web Only** และคง **Native Mobile (`FR15-M`)** ไว้นอกข้อผูกพันหลัก 1 ปีเป็น Stretch Bonus | ทีมเสนอกรรมการและลงมติ **เลือกเลื่อน Native Mobile แทนที่ `D-M01`** เพื่อโฟกัสคุณภาพ Web, Voice/Cloud (`R2`) และ Sandbox/Research (`R3`) ใน 1 ปี | ยืนยันแผน Responsive Web ใน SRS/บทที่ 1/สมุดงาน และคงช่องลงนามรับรองมติแทน D-M01 [ทบทวนอิสระ, V06](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Independent_Documentation_Review_TH.md#verified-findings) · [ทะเบียนมติ, OD-02](../02_Governance_and_Approval_TH/InterviewX_v1.4_Open_Decision_Register_TH.md) | ทีม โดย PM & Tech Lead และ Deputy PM & Frontend Lead **TEAM SIGNED OFF (2026-12-27)** | มติทีม: เลื่อน FR15-M นอกแผนหลัก 1 ปี (แทนที่ D-M01) / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
 | **OD-09 / AOD-05 · สอบข้อเสนอ · ประวัติและกระบวนงานตามระยะ R1 → R2** | R1: FR14 ประวัติของตน, ส่งออกผ่าน FR35 และ Seed/Git PR; R2 (ในแผน 1 ปี): เปิด **`FR13` Skill Radar**, Admin CMS, Auto DSR และ Appeal Queue UI | ยืนยันแยกส่งมอบ **R1 Core** ให้ผ่าน `Gate R1` ก่อนเปิด Admin UI ขั้นสูงและ Skill Radar ใน **R2** | กำหนด SLA ปิดคำร้อง DSR และวันหมดสิทธิ์ดูคำตอบดิบใน R1 ดู SRS หัวข้อ 2–3.1, TC-018/020 และ GOV-C01 [รายงานแก้ไข, R07–R08](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Targeted_Remediation_Report_TH.md#finding-to-resolution-matrix) | ทีม โดย Deputy PM & Frontend Lead, Auth/RBAC & Content และ PM & Tech Lead **TEAM SIGNED OFF (2026-12-27)** | มติทีม: R1 ส่งออก FR35; R2 เปิด Admin UI & FR13 ผ่าน Gate R1→R2 / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
-| **OD-10 · สอบข้อเสนอ · การทดลองใช้ของ Guest (`UC01`)** | R1: Guest อ่านสาธารณะ/สมัคร/เข้าสู่ระบบ; **R2 (ในแผน 1 ปี):** เปิด `UC01` Guest Trial หลังย้ายสู่ Cloud GPU | ทีมกำหนดเปิด `UC01` ใน **R2** หลังผ่าน Gate R1 เพื่อป้องกันสแปมทำให้ Colab GPU ค้างใน R1 | รักษาเส้นทาง Login-only ใน R1 และเปิด Rate-limited Guest Trial ใน R2 [มติคงค้าง, OD-07/08/09/10](./InterviewX_v1.4_Remaining_Open_Decisions_TH.md) | ทีม โดย PM & Tech Lead และ Auth/RBAC & Content **TEAM SIGNED OFF (2026-12-27)** | มติทีม: เปิด UC01 ใน R2 (Login-only ใน R1) / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
-| **OD-07 · การฝึกสัมภาษณ์แบบจับเวลา (`FR06`)** | R1: ไม่จับเวลา; **R2 (ในแผน 1 ปี):** เปิด `FR06` จับเวลาหลังผ่าน Gate R1 | ทีมจัดลำดับให้ `FR06` อยู่ใน **R2** เพื่อรักษาคุณภาพ R1 Core และทดสอบ Accessibility ตัวจับเวลาได้เต็มที่ | เปิดใช้งานหลังผ่าน Gate R1 ในเดือน พ.ค.–ก.ค. 2570 [ทะเบียนมติ, OD-07](./InterviewX_v1.4_Open_Decision_Register_TH.md) | ทีม โดย Deputy PM & Frontend Lead และ BA/QA & Data Curator **TEAM SIGNED OFF (2026-12-27)** | มติทีม: เปิด FR06 ใน R2 (แผน 1 ปี) / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
-| **OD-08 · ระดับความยาก (`FR03`)** | R1: ระดับพื้นฐานระดับเดียว; **R2 (ในแผน 1 ปี):** เพิ่มระดับความยาก `FR03` หลังตรวจเนื้อหา/รูบริกแยก | ทีมคงระดับเดียวใน **R1** เพื่อคุมขอบเขตวิจัย A/B/C และขยายสู่ `FR03` ใน **R2** เมื่อผู้เชี่ยวชาญตรวจเนื้อหาแล้ว | การเปิด `FR03` ใน R2 ต้องไม่ปะปนกับชุดประเมิน R1 และต้องผ่านการตรวจเนื้อหา/รูบริกแยก [ทะเบียนมติ, OD-08](./InterviewX_v1.4_Open_Decision_Register_TH.md) · [รายงานแก้ไข, R01](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Targeted_Remediation_Report_TH.md#finding-to-resolution-matrix) | ทีม โดย PM & Tech Lead และ BA/QA & Data Curator **TEAM SIGNED OFF (2026-12-27)** | มติทีม: R1 ระดับพื้นฐานเดียว; R2 เปิด FR03 หลังตรวจเนื้อหาแยก / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
-| **AOD-04 · ภาษาของผลิตภัณฑ์** | R1: รับไทย/อังกฤษ/ผสม ตอบกลับไทย; **R2 (ในแผน 1 ปี):** เปิด UI 2 ภาษาเต็มรูปแบบและไวยากรณ์อังกฤษ `FR09` | ทีมยืนยันนโยบายภาษา R1 และเปิด UI 2 ภาษา/`FR09` ใน **R2** ภายในแผน 1 ปี | ยืนยันนโยบายภาษาและชุดทดสอบ LANG-C01 ใน R1→R2 [มติคงค้าง, AOD-04](./InterviewX_v1.4_Remaining_Open_Decisions_TH.md) · [ทะเบียนมติ, AOD-04](./InterviewX_v1.4_Open_Decision_Register_TH.md) | ทีม โดย Deputy PM & Frontend Lead และ PM & Tech Lead / AI **TEAM SIGNED OFF (2026-12-27)** | มติทีม: R1 ตอบกลับไทย; R2 เปิด UI 2 ภาษาและ FR09 / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
+| **OD-10 · สอบข้อเสนอ · การทดลองใช้ของ Guest (`UC01`)** | R1: Guest อ่านสาธารณะ/สมัคร/เข้าสู่ระบบ; **R2 (ในแผน 1 ปี):** เปิด `UC01` Guest Trial หลังย้ายสู่ Cloud GPU | ทีมกำหนดเปิด `UC01` ใน **R2** หลังผ่าน Gate R1 เพื่อป้องกันสแปมทำให้ Colab GPU ค้างใน R1 | รักษาเส้นทาง Login-only ใน R1 และเปิด Rate-limited Guest Trial ใน R2 [มติคงค้าง, OD-07/08/09/10](../02_Governance_and_Approval_TH/InterviewX_v1.4_Remaining_Open_Decisions_TH.md) | ทีม โดย PM & Tech Lead และ Auth/RBAC & Content **TEAM SIGNED OFF (2026-12-27)** | มติทีม: เปิด UC01 ใน R2 (Login-only ใน R1) / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
+| **OD-07 · การฝึกสัมภาษณ์แบบจับเวลา (`FR06`)** | R1: ไม่จับเวลา; **R2 (ในแผน 1 ปี):** เปิด `FR06` จับเวลาหลังผ่าน Gate R1 | ทีมจัดลำดับให้ `FR06` อยู่ใน **R2** เพื่อรักษาคุณภาพ R1 Core และทดสอบ Accessibility ตัวจับเวลาได้เต็มที่ | เปิดใช้งานหลังผ่าน Gate R1 ในเดือน พ.ค.–ก.ค. 2570 [ทะเบียนมติ, OD-07](../02_Governance_and_Approval_TH/InterviewX_v1.4_Open_Decision_Register_TH.md) | ทีม โดย Deputy PM & Frontend Lead และ BA/QA & Data Curator **TEAM SIGNED OFF (2026-12-27)** | มติทีม: เปิด FR06 ใน R2 (แผน 1 ปี) / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
+| **OD-08 · ระดับความยาก (`FR03`)** | R1: ระดับพื้นฐานระดับเดียว; **R2 (ในแผน 1 ปี):** เพิ่มระดับความยาก `FR03` หลังตรวจเนื้อหา/รูบริกแยก | ทีมคงระดับเดียวใน **R1** เพื่อคุมขอบเขตวิจัย A/B/C และขยายสู่ `FR03` ใน **R2** เมื่อผู้เชี่ยวชาญตรวจเนื้อหาแล้ว | การเปิด `FR03` ใน R2 ต้องไม่ปะปนกับชุดประเมิน R1 และต้องผ่านการตรวจเนื้อหา/รูบริกแยก [ทะเบียนมติ, OD-08](../02_Governance_and_Approval_TH/InterviewX_v1.4_Open_Decision_Register_TH.md) · [รายงานแก้ไข, R01](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Targeted_Remediation_Report_TH.md#finding-to-resolution-matrix) | ทีม โดย PM & Tech Lead และ BA/QA & Data Curator **TEAM SIGNED OFF (2026-12-27)** | มติทีม: R1 ระดับพื้นฐานเดียว; R2 เปิด FR03 หลังตรวจเนื้อหาแยก / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
+| **AOD-04 · ภาษาของผลิตภัณฑ์** | R1: รับไทย/อังกฤษ/ผสม ตอบกลับไทย; **R2 (ในแผน 1 ปี):** เปิด UI 2 ภาษาเต็มรูปแบบและไวยากรณ์อังกฤษ `FR09` | ทีมยืนยันนโยบายภาษา R1 และเปิด UI 2 ภาษา/`FR09` ใน **R2** ภายในแผน 1 ปี | ยืนยันนโยบายภาษาและชุดทดสอบ LANG-C01 ใน R1→R2 [มติคงค้าง, AOD-04](../02_Governance_and_Approval_TH/InterviewX_v1.4_Remaining_Open_Decisions_TH.md) · [ทะเบียนมติ, AOD-04](../02_Governance_and_Approval_TH/InterviewX_v1.4_Open_Decision_Register_TH.md) | ทีม โดย Deputy PM & Frontend Lead และ PM & Tech Lead / AI **TEAM SIGNED OFF (2026-12-27)** | มติทีม: R1 ตอบกลับไทย; R2 เปิด UI 2 ภาษาและ FR09 / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
 | **OD-05 / OD-06 · ความเข้ากันได้ของคะแนนและผลประเมิน** | มาตรฐาน 0–100 ใช้ null พร้อมสถานะหรือเหตุผล กำกับรุ่นข้อมูลเข้าและผล และคงตัวอ่านข้อมูลเดิม | **ทีมรับหลักการตัวปรับสัญญาตามรุ่นที่ย้อนกลับได้** และตกลงการรับส่ง สถานะ การจัดเก็บ ความละเอียดและการปัดค่ากึ่งกลางก่อนใช้ แปลงคะแนนเดิมเมื่อยืนยันที่มาของมาตรวัดได้เท่านั้น | กระทบสถาปัตยกรรมและส่งมอบ ต้องมีความหมายสถานะตามรูบริก บัญชีคะแนนเดิม ตัวอย่างข้อมูล การเก็บรุ่นอุทธรณ์แบบเพิ่มอย่างเดียว การป้องกันผลซ้ำ และหลักฐานย้อนกลับ สถาปัตยกรรม หัวข้อ 3.1 [รายงานแก้ไข, R09](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Targeted_Remediation_Report_TH.md#finding-to-resolution-matrix) | ทีม โดย PM & Tech Lead / AI และ Interview/Worker & Quota **TEAM SIGNED OFF (2026-12-27)** | มติทีม: รับหลักการตัวปรับสัญญา 0–100 และสถานะ null + อ้างอิงรุ่น / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
@@ -27,3 +27,3 @@
 | **OD-11 / AOD-10 · การยอมรับซอฟต์แวร์และการเทียบ NFR** | แยกโหลดจำลองและวัดโฮสต์ 2s/15s และ 100 เซสชัน/<1% ยังเป็นข้อเสนอ เสนอ NFR02 คุณภาพและหลักฐาน NFR06 ต้นทุนเชื่อม FR32 ตรวจสอบ และการเทียบ NFR12 ย้อนหลัง | **ทีมอนุมัตินิยามการวัดและตารางเทียบ NFR ก่อน** แล้วเลือก/ทบทวนค่าเกณฑ์ร่วมกับ QA และ PM & Tech Lead | กระทบส่งมอบและสถาปัตยกรรม ต้องมีสภาพเดสก์ท็อปและเบราว์เซอร์มือถือ สัดส่วนปลายทางและข้อผิดพลาด ตัวส่วนสำเร็จ สุดท้าย และหมดเวลา ผู้รับผิดชอบและหลักฐานติดตาม กู้คืน ความพร้อม และการทำซ้ำ อาจารย์กำหนดเกณฑ์วิจัยและการใช้งาน SRS หัวข้อ 4 และการทดสอบ หัวข้อ 4 [รายงานแก้ไข, R06](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Targeted_Remediation_Report_TH.md#finding-to-resolution-matrix) · [ตรวจความสอดคล้อง, แถวความหน่วงและ NFR](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Cross_Document_Validation_Report_TH.md) | ทีม โดย BA/QA & Data Curator และ PM & Tech Lead **TEAM SIGNED OFF (2026-12-27)** | มติทีม: รับรองนิยามการวัดและตารางเทียบ NFR ฝั่งซอฟต์แวร์ / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
-| **AOD-09 · บทบาทของ InterviewX DataHub (Offline Eval Lab)** | กำหนด **InterviewX DataHub** เป็นเครื่องมือทดสอบโมเดลและเตรียมชุดข้อมูลแบบออฟไลน์ภายในทีม (ไม่เป็น Runtime Dependency ของ R1) | ทีมยืนยันใช้ **DataHub เฉพาะเป็น Offline Model Evaluation Workbench** เพื่อทดสอบเทียบ Typhoon 2 และเก็บผลทดลอง | ห้ามเชื่อมต่อ DB ผู้ใช้จริงของ InterviewX และห้ามนำ Held-out Set ไปปะปนในการปรับพรอมต์/คัดเลือกโมเดล [ทะเบียนมติ, AOD-09](./InterviewX_v1.4_Open_Decision_Register_TH.md) | ทีม โดย PM & Tech Lead / AI และ BA/QA & Data Curator **TEAM SIGNED OFF (2026-12-27)** | มติทีม: DataHub เป็น Offline Eval Lab ภายในทีม / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
+| **AOD-09 · บทบาทของ InterviewX DataHub (Offline Eval Lab)** | กำหนด **InterviewX DataHub** เป็นเครื่องมือทดสอบโมเดลและเตรียมชุดข้อมูลแบบออฟไลน์ภายในทีม (ไม่เป็น Runtime Dependency ของ R1) | ทีมยืนยันใช้ **DataHub เฉพาะเป็น Offline Model Evaluation Workbench** เพื่อทดสอบเทียบ Typhoon 2 และเก็บผลทดลอง | ห้ามเชื่อมต่อ DB ผู้ใช้จริงของ InterviewX และห้ามนำ Held-out Set ไปปะปนในการปรับพรอมต์/คัดเลือกโมเดล [ทะเบียนมติ, AOD-09](../02_Governance_and_Approval_TH/InterviewX_v1.4_Open_Decision_Register_TH.md) | ทีม โดย PM & Tech Lead / AI และ BA/QA & Data Curator **TEAM SIGNED OFF (2026-12-27)** | มติทีม: DataHub เป็น Offline Eval Lab ภายในทีม / ลงนามรับรองโดยทีมครบ 5 คน: นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569 |
 
@@ -36,3 +36,3 @@
 | **OD-04 / AOD-03 · สอบข้อเสนอ · ชุดประเมินที่แยกออกและค่าอ้างอิงมนุษย์** | ใช้คำตอบเดียวกันใน A/B/C แบบจับคู่ ชุดประเมินแบบจัดกลุ่มและตรึงไว้ ตัวแปลงผลร่วม คะแนนอิสระแบบปกปิด MAE และความสอดคล้องสัมบูรณ์ แยกความสัมพันธ์ เกณฑ์สหสัมพันธ์ ≥0.70 เป็นประวัติ | อนุมัติแบบจับคู่โดยมีเงื่อนไขผลนำร่อง หรือขอระเบียบวิธีที่กำหนดล่วงหน้าและแคบลงหากขนาดหรือผู้เชี่ยวชาญไม่พอ **แนะนำคง A/B/C จับคู่** พร้อมตัวแปลร่วม ความครอบคลุมความล้มเหลวแยก และตัวอย่างที่มีเหตุผลจากนำร่อง | กระทบวิจัยและสอบ ตรึงคู่หลัก ตัวส่วน ความไวต่อข้อมูลขาด การแบ่งกลุ่มและขนาด การลองใหม่ ความไม่แน่นอน การชี้ขาด IRR เกณฑ์ และความใช้ได้ของหลักฐานก่อนเปิดชุดแยก ขึ้นกับ AOD-02/07/08 และ OD-12 ระเบียบวิธี หัวข้อ 2.1 และ TC-025 [รายงานแก้ไข, R03–R05](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Targeted_Remediation_Report_TH.md#finding-to-resolution-matrix) | อาจารย์สำหรับระเบียบวิธีและตัววัด AI/BA/QA จัดหลักฐาน ทีมรับ NFR02 **PENDING ADVISOR APPROVAL (รอการอนุมัติจากอาจารย์ที่ปรึกษา) AND VALIDATION** | OD-04 ___ / AOD-03 ___ / ระเบียน ___ |
-| **AOD-04 / AOD-10 · ภาษาวิจัยและตัววัดการใช้งาน** | เสนอชั้นไทย อังกฤษ และผสม ใช้ SUS วัดการใช้งานที่รับรู้และใช้เครื่องมือแยกเมื่อต้องวัดประโยชน์ข้อมูลป้อนกลับ | รายงานรายชั้นเมื่อจำนวนรองรับหรือจำกัดประชากรและภาษาหลักพร้อมระบุผลสำรวจเชิงสำรวจ **แนะนำอนุมัติชั้นและตัววัดหลังทบทวนตัวอย่าง** และจำกัดข้อกล่าวอ้าง | กระทบวิจัย ต้องมีแผนตัวอย่างและภาษา OD-12 เมทริกซ์ผลิตภัณฑ์ทีม ภารกิจหรือเครื่องมือที่อนุมัติ ตัวส่วนและเกณฑ์ [ทบทวนอิสระ, advisor checklist](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Independent_Documentation_Review_TH.md#advisor-decision-checklist) · [ทะเบียนมติ, AOD-04/10](./InterviewX_v1.4_Open_Decision_Register_TH.md) | อาจารย์โดยได้ความเห็น BA/QA, UX และ AI **PENDING ADVISOR REVIEW/APPROVAL** สำหรับมาตรวัดวิจัย | AOD-04 วิจัย ___ / AOD-10 วิจัย ___ / ระเบียน ___ |
+| **AOD-04 / AOD-10 · ภาษาวิจัยและตัววัดการใช้งาน** | เสนอชั้นไทย อังกฤษ และผสม ใช้ SUS วัดการใช้งานที่รับรู้และใช้เครื่องมือแยกเมื่อต้องวัดประโยชน์ข้อมูลป้อนกลับ | รายงานรายชั้นเมื่อจำนวนรองรับหรือจำกัดประชากรและภาษาหลักพร้อมระบุผลสำรวจเชิงสำรวจ **แนะนำอนุมัติชั้นและตัววัดหลังทบทวนตัวอย่าง** และจำกัดข้อกล่าวอ้าง | กระทบวิจัย ต้องมีแผนตัวอย่างและภาษา OD-12 เมทริกซ์ผลิตภัณฑ์ทีม ภารกิจหรือเครื่องมือที่อนุมัติ ตัวส่วนและเกณฑ์ [ทบทวนอิสระ, advisor checklist](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Independent_Documentation_Review_TH.md#advisor-decision-checklist) · [ทะเบียนมติ, AOD-04/10](../02_Governance_and_Approval_TH/InterviewX_v1.4_Open_Decision_Register_TH.md) | อาจารย์โดยได้ความเห็น BA/QA, UX และ AI **PENDING ADVISOR REVIEW/APPROVAL** สำหรับมาตรวัดวิจัย | AOD-04 วิจัย ___ / AOD-10 วิจัย ___ / ระเบียน ___ |
 
@@ -43,3 +43,3 @@
 |---|---|---|---|---|---|
-| **OD-01 / OD-03 / AOD-11 · สอบข้อเสนอ · ขอบเขต Software Engineer Internship** | กำหนดเป้าหมายเป็น **General Software Engineer Internship — Fundamental Level**, ฝึกตอบข้อความบน Responsive Web, อ้างอิงหลักฐานที่สังเกตได้, ส่วนเสริมแยกชัด | ทีมปรับจาก Software Developer เป็น **Software Engineer Internship** และรวมบทที่ 1 ฉบับ FINAL (`REFINED` + `EXPANDED`) เพื่อเสนออาจารย์ | ซิงก์ชื่อไทย–อังกฤษและขอบเขตสมรรถนะ `C01–C15` ครบทุกฉบับ รออาจารย์ลงนามรับรองกรอบสอบ [ทบทวนอิสระ, V01–V02/V06](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Independent_Documentation_Review_TH.md#verified-findings) · [มติคงค้าง, OD-01/03 and AOD-11](./InterviewX_v1.4_Remaining_Open_Decisions_TH.md) | ทีมครบ 5 คนลงนามแล้ว (27 ธ.ค. 2569) / รออาจารย์ลงนามรับรอง **TEAM SIGNED OFF (2026-12-27) · PENDING ADVISOR APPROVAL** | ทีม: ลงนามรับรองขอบเขต Software Engineer Internship (นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569) / อาจารย์ลงนาม: ___ |
+| **OD-01 / OD-03 / AOD-11 · สอบข้อเสนอ · ขอบเขต Software Engineer Internship** | กำหนดเป้าหมายเป็น **General Software Engineer Internship — Fundamental Level**, ฝึกตอบข้อความบน Responsive Web, อ้างอิงหลักฐานที่สังเกตได้, ส่วนเสริมแยกชัด | ทีมปรับจาก Software Developer เป็น **Software Engineer Internship** และรวมบทที่ 1 ฉบับ FINAL (`REFINED` + `EXPANDED`) เพื่อเสนออาจารย์ | ซิงก์ชื่อไทย–อังกฤษและขอบเขตสมรรถนะ `C01–C15` ครบทุกฉบับ รออาจารย์ลงนามรับรองกรอบสอบ [ทบทวนอิสระ, V01–V02/V06](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Independent_Documentation_Review_TH.md#verified-findings) · [มติคงค้าง, OD-01/03 and AOD-11](../02_Governance_and_Approval_TH/InterviewX_v1.4_Remaining_Open_Decisions_TH.md) | ทีมครบ 5 คนลงนามแล้ว (27 ธ.ค. 2569) / รออาจารย์ลงนามรับรอง **TEAM SIGNED OFF (2026-12-27) · PENDING ADVISOR APPROVAL** | ทีม: ลงนามรับรองขอบเขต Software Engineer Internship (นรงศ์ศักดิ์, สมหมาย, กิติกร, จิรเมธ, ณัฐพล · 27 ธ.ค. 2569) / อาจารย์ลงนาม: ___ |
 | **AOD-02 · สอบข้อเสนอ · รูบริกและหลักยึดคะแนน** | ใช้เกณฑ์รายคำถาม ตัด N/A อ้างหลักฐาน ใช้ STAR ตามเงื่อนไข ใช้ศูนย์ตามหลักยึดและ null เมื่อหลักฐานไม่พอ | อนุมัติการออกแบบโดยมีเงื่อนไขปรับเทียบ หรือลดประเภทโจทย์หรือภาษาก่อนตรึงหลักยึด **ทีมรับหลักการเกณฑ์ตามรุ่นและหลักฐาน** รออาจารย์พิจารณาและตรึงน้ำหนัก/หลักยึดจากหลักฐานผู้ตรวจที่ปรับเทียบ | กระทบวิจัยและสัญญาคะแนน ต้องมีสิทธิ์และความครอบคลุมคำถามหรือแหล่งอ้างอิง การปรับเทียบหลายภาษา และกติกาค่าอ้างอิง OD-04/AOD-03 ส่วนความละเอียดและรุ่นสำหรับใช้งานจริงอยู่ OD-05 ระเบียบวิธี หัวข้อ 2.1 และ 4 [รายงานแก้ไข, R04](../03_Audit_and_Review_Reports_TH/InterviewX_v1.4_Targeted_Remediation_Report_TH.md#finding-to-resolution-matrix) | ทีม/AI และอาจารย์ พร้อมทบทวนโดยผู้เชี่ยวชาญ **TEAM SIGNED OFF (2026-12-27) · PENDING ADVISOR APPROVAL AND VALIDATION** | ทีม: ลงนามรับรองโครงสร้างรูบริก 5 มิติ (ครบ 5 คน · 27 ธ.ค. 2569) / อาจารย์ลงนาม: ___ / ผู้เชี่ยวชาญ: ___ |
@@ -116 +116,12 @@
 | **อาจารย์ที่ปรึกษาโครงงาน** (รับทราบกรอบ `Text-First, Voice-Ready` และ `Voice Readiness Gate`) |  |  |  |
+
+## 6. วาระตัดสินใจและหลักฐานที่ต้องแยกเก็บ
+
+| วาระ | คำถามที่ต้องตอบในมติ | เอกสารประกอบ |
+|---|---|---|
+| รับรองการเปลี่ยนขอบเขต | ยอมรับยอด 38 งานตามแผนและ 4 รายการตามเงื่อนไขหรือไม่ มีข้อสงวนใด | ร่าง CR-001 และตารางกระทบยอด |
+| อนุญาตพัฒนา | หลักฐาน VG-01 ถึง VG-08 ครบสำหรับรุ่นใด เปิดให้พัฒนาโหมดใดได้บ้าง | ผล R1 บันทึกผู้เชี่ยวชาญ ข้อบกพร่อง ผลศึกษาความเป็นไปได้ แผนข้อมูลและทรัพยากร พร้อมมติ VG-08 |
+| อนุญาตเปิดใช้ | ผล R2-01 ครอบคลุมส่วนที่ขอเปิดหรือไม่ ใครรับผิดชอบระงับบริการเมื่อเกิดปัญหา | รายงานทดสอบซ้ำ Text หลักฐาน ACL/TTL และการควบคุมงบ |
+
+บันทึกวันที่ ผู้ร่วมพิจารณา ขอบเขตที่อนุญาต ข้อค้าง และตำแหน่งหลักฐานแยกตามวาระ หากผู้พิจารณาขอข้อมูลเพิ่ม ให้ระบุเจ้าของงานและวันที่นำกลับเข้าวาระ โดยคงสถานะรอพิจารณา ลายเซ็นรับรองฐานเดิมใช้ยืนยันเฉพาะรุ่นที่ลงนาม
+
--- ก่อนทบทวน/07_CR001_CANDIDATE_TH/InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md
+++ หลังทบทวน/07_CR001_CANDIDATE_TH/InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md
@@ -183 +183,13 @@
 | รับรองแล้วโดยทีมครบ 5 คน: นรงศ์ศักดิ์ ภูมิประเสริฐ (674259009 · PM & Tech Lead), สมหมาย สุภาวงค์ (674259024 · Deputy PM & Frontend Lead), กิติกร เทศธรรม (674259003), จิรเมธ วงษ์กัณหา (674259004), ณัฐพล กลิ่นจุ่น (674259006) | *(รอการอนุมัติและลงนามจริงจากอาจารย์ที่ปรึกษา)* | ฝั่งทีม: 27 ธ.ค. 2569 (2026-12-27) · อาจารย์: ___ |
+
+## 10. คำที่ต้องอ่านร่วมกันในรายงานตรวจรับ
+
+| คำภาษาอังกฤษ | ความหมายในเอกสารชุดนี้ | ตัวอย่างการใช้ |
+|---|---|---|
+| Applicability | เงื่อนไขว่าต้องใช้กรณีทดสอบในรอบนี้หรือไม่ | R2-01 ยังเป็น NOT ACTIVATED เมื่อยังไม่ผ่านด่านพัฒนา |
+| Execution Status | สถานะการดำเนินการทดสอบ | PLANNED หมายถึงมีแผนทดสอบ ยังสรุปผลไม่ได้ |
+| Development Authorization | การอนุญาตให้นำงานเข้ารอบพัฒนา | GO ระดับแรกยังคงปิดการเข้าถึงของผู้ใช้จริง |
+| Release Acceptance | การตรวจรับก่อนเปิดใช้งาน | ตรวจหลักฐานรุ่นที่จะเปิด รวมถึงสิทธิ์และการลบข้อมูล |
+| Text Fallback | การกลับไปตอบด้วยข้อความ | ผู้ใช้พิมพ์ต่อได้เมื่อถอดเสียงไม่สำเร็จ |
+| Regression Test | การทดสอบซ้ำเพื่อหาผลกระทบต่อความสามารถเดิม | ตรวจว่าการเพิ่ม STT ไม่ทำให้การส่งคำตอบตัดโควตาซ้ำ |
+
--- ก่อนทบทวน/08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Final_Consistency_Validation_Report.md
+++ หลังทบทวน/08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Final_Consistency_Validation_Report.md
@@ -5,4 +5,4 @@
 | **รหัสเอกสาร** | `IX-v1.4-CR001-VAL-S9` (Expanded Audit Edition) |
-| **สถานะเอกสาร** | `VALIDATED (CANDIDATE SET) — PENDING FORMAL TEAM & ADVISOR SIGN-OFF` |
-| **ขอบเขตที่ตรวจสอบ** | เอกสารฉบับ `CR001_CANDIDATE` ครบ 10 ฉบับ + `ix-usecase-practice_v1.4_CR001_CANDIDATE.svg` + `FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` + เอกสารเสริม (`EN Summary`, `Presentation v1.4`, `ChatGPT Upload Mirror`, `README.md`) |
+| **สถานะเอกสาร** | `REVISED CANDIDATE — RECHECK REQUIRED — PENDING FORMAL TEAM & ADVISOR SIGN-OFF` |
+| **ขอบเขตที่ตรวจสอบ** | เอกสารฉบับ `CR001_CANDIDATE` 9 ไฟล์ Markdown + `ix-usecase-practice_v1.4_CR001_CANDIDATE.svg` + `FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` + เอกสารเสริม (`EN Summary`, `Presentation v1.4`, `ChatGPT Upload Mirror`, `README.md`) |
 | **ผู้ควบคุมการตรวจสอบ** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (PM & Tech Lead) และสคริปต์ตรวจจับอัตโนมัติ (Python/openpyxl/difflib) |
@@ -12,2 +12,15 @@
 
+## ผลทวนหลังขยายรายละเอียด ณ 30 ธ.ค. 2569
+
+**สถานะปัจจุบัน** รอตรวจรับฉบับแก้ไข หัวข้อ 1–5 ด้านล่างเป็นประวัติการตรวจ Stage 9 ก่อนการแก้รอบนี้ คะแนน PASS เดิมไม่ครอบคลุมข้อความใหม่ ข้อ 3 ในหัวข้อ 5 แก้สารบัญเฉพาะ SRS ฉบับ Candidate แล้ว
+
+| วิธีตรวจรอบนี้ | ผลและขอบเขต |
+|---|---|
+| เทียบคอลัมน์ A แถว 9 ถึงแถวสุดท้ายกับ Excel ใน 01_FINAL_TH ตามลำดับ | FR 43, NFR 24, RBAC 33 และ RTM 100 แถวตรงกัน ไม่พบรหัสซ้ำภายในแต่ละชีต การตรวจนี้ไม่ยืนยันว่าข้อความทุกคอลัมน์เหมือนกัน |
+| นับค่า I9:I108 ใน REVISED_RTM_V1_4 | PLANNED ทั้ง 100 แถว ไม่มีผลรันจริงในคอลัมน์นี้ |
+| คัดแถวที่คอลัมน์ D เป็น R2-01 แล้วตรวจ K | FR05-V, FR05.1, FR10, FR16 และ NFR18 มีสถานะ NOT ACTIVATED ให้ตรวจ Text แยกตาม Testing หัวข้อ 6 |
+| ตรวจปลายทางลิงก์ไฟล์ใน Markdown ชุด 06–08 ยกเว้น Diff ประวัติ | เปลี่ยนลิงก์ชื่อเก่าเป็นชื่อ Candidate และใช้พาธสัมพัทธ์สำหรับเอกสารกำกับ ตรวจการมีอยู่ของไฟล์ในคลัง ไม่รวม URL ภายนอกและจุดยึดทุกหัวข้อ |
+
+ก่อนรับรองซ้ำ ให้ผู้ตรวจทวนเกณฑ์เพิ่มเติมใน SRS และ Testing เทียบกับมติ ตรวจการแสดงผลแผนภาพ และเทียบสำเนาสำหรับเผยแพร่กับรุ่นล่าสุดอีกครั้ง การตรวจรอบนี้ไม่รวมการรันระบบหรือการอนุมัติแทนทีม
+
 ## 1. ผลการตรวจสอบ 16 ประเด็นหลักตาม Stage 9 (หัวข้อ 16) พร้อมหลักฐานรายไฟล์
@@ -16,3 +29,3 @@
 |---:|---|---|---|
-| 1 | **Requirement IDs** | **PASS** | `REVISED_FR_V1_4` มี `43` รหัส FR (`FR01`–`FR38` + `FR15-M`), `REVISED_NFR_V1_4` มี `24` รหัส NFR (`NFR01`–`NFR24`), `REVISED_RBAC_V1_4` มี `33` แถว, และ `REVISED_RTM_V1_4` มี `100` แถว ตรงตาม `FINAL_TH.xlsx` 100% |
+| 1 | **Requirement IDs** | **PASS** | `REVISED_FR_V1_4` มี `43` รหัส FR (`FR01`–`FR38` + `FR05-V, FR05.1, FR18.1, FR32.1, FR15-M`), `REVISED_NFR_V1_4` มี `24` รหัส NFR (`NFR01`–`NFR24`), `REVISED_RBAC_V1_4` มี `33` แถว, และ `REVISED_RTM_V1_4` มี `100` แถว ตรงตาม `FINAL_TH.xlsx` 100% |
 | 2 | **Requirement Counts** | **PASS** | ทุกเอกสารใน `07_CR001_CANDIDATE_TH/` รวมถึง `EN Summary` และ `Presentation v1.4` ใช้ตัวเลขเดียวกัน: `17 (R1) + 9 (R2: 5 Planned + 4 Conditional Voice) + 16 (R3) = 42 FRs` (`38 Planned + 4 Conditional = 42 Max`, + `1 FR15-M` = `43`); สคริปต์ regex ตรวจพบ **`0` จุด** ที่ยังค้างตัวเลข `R2 (10 FRs) / R3 (15 FRs)` |
--- ก่อนทบทวน/08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Final_Delivery_Package_Summary_TH.md
+++ หลังทบทวน/08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Final_Delivery_Package_Summary_TH.md
@@ -14,3 +14,5 @@
 
-การดำเนินงาน **Controlled Voice Scope Amendment (`CR-001`)** สำหรับโครงการ **InterviewX v1.4** เสร็จสมบูรณ์ครบทุกขั้นตอน (`Stage 1–10`) รวมถึงชุดซิงก์เอกสารประกอบเพิ่มเติม (English Reference Addendum, พิมพ์เขียวสไลด์ 24 หน้า `v1.4 CR-001`, ChatGPT Upload Mirror, `README.md`, และเช็กลิสต์ Jira Backlog) โดยยึดหลักการสำคัญ:
+**สถานะหลังทบทวน** ใช้ชุด 06–08 ฉบับแก้ไขสำหรับพิจารณา รอทีมตรวจซ้ำและลงนาม สำเนา Upload ภาษาอังกฤษ และสไลด์ภายนอกชุดนี้ยังไม่ได้ปรับตามรอบล่าสุด
+
+**ประวัติการจัดชุดครั้งแรก** การดำเนินงาน **Controlled Voice Scope Amendment (`CR-001`)** สำหรับโครงการ **InterviewX v1.4** เสร็จสมบูรณ์ครบทุกขั้นตอน (`Stage 1–10`) รวมถึงชุดซิงก์เอกสารประกอบเพิ่มเติม (English Reference Addendum, พิมพ์เขียวสไลด์ 24 หน้า `v1.4 CR-001`, ChatGPT Upload Mirror, `README.md`, และเช็กลิสต์ Jira Backlog) โดยยึดหลักการสำคัญ:
 
@@ -50,9 +52,9 @@
 |---|---|---|
-| **1. ชุดเอกสารหลัก/สนับสนุนภาษาไทย (10 ฉบับ + 1 SVG)** | **Modified (Candidate Copies)** | [07_CR001_CANDIDATE_TH/](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/07_CR001_CANDIDATE_TH/) *(รวม Excel 6 แผ่นงาน + `ix-usecase-practice_v1.4_CR001_CANDIDATE.svg`)* |
-| **2. ชุดวิเคราะห์และร่าง CR-001 (6 ฉบับ: A–F)** | **Created (Stage 1–7 Package)** | [06_CR001_Voice_Scope_Amendment_DRAFT/](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/06_CR001_Voice_Scope_Amendment_DRAFT/) |
-| **3. ชุดตรวจรับ ส่งมอบ Diff & Jira (4 ฉบับ)** | **Created (Stage 8–10 Package)** | [08_CR001_Validation_and_Final_Deliverables/](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/08_CR001_Validation_and_Final_Deliverables/) |
-| **4. สารบัญโฟลเดอร์ `04_Proposal_Readiness_v1.4/`** | **Updated (Index Sync)** | [README.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/README.md) |
-| **5. เอกสารเสริมภาษาอังกฤษ (`05_English_Reference/`)** | **Created Addendum (20 เดิมคงเดิม)** | [InterviewX_v1.4_CR001_Voice_Scope_Amendment_EN_Summary.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs/04_Proposal_Readiness_v1.4/05_English_Reference/InterviewX_v1.4_CR001_Voice_Scope_Amendment_EN_Summary.md) |
-| **6. พิมพ์เขียวสไลด์สอบข้อเสนอ (24 สไลด์ + Q&A 10 ข้อ)** | **Created `v1.4 CR-001` (`v1.0` คงเดิม)** | [InterviewX_Proposal_Presentation_Content_v1.4_CR001_CANDIDATE_TH.md](file:///Users/mac/Desktop/workspace/interviewx-datahub/docs-interviex/13_Present/InterviewX_Proposal_Presentation_Content_v1.4_CR001_CANDIDATE_TH.md) |
-| **7. ชุดอัปโหลด ChatGPT Project (12 ไฟล์)** | **Created Mirror (`Upload_v1.4` เดิมคงเดิม)** | [InterviewX_ChatGPT_Project_Upload_v1.4_CR001_CANDIDATE/](file:///Users/mac/Desktop/workspace/interviewx-datahub/InterviewX_ChatGPT_Project_Upload_v1.4_CR001_CANDIDATE/) |
+| **1. ชุดเอกสารหลัก/สนับสนุนภาษาไทย (9 Markdown + 1 Excel + 3 SVG รวมภาพประกอบเดิม)** | **Modified (Candidate Copies)** | [07_CR001_CANDIDATE_TH/](../07_CR001_CANDIDATE_TH/) *(รวม Excel 6 แผ่นงาน + `ix-usecase-practice_v1.4_CR001_CANDIDATE.svg`)* |
+| **2. ชุดวิเคราะห์และร่าง CR-001 (6 ฉบับ: A–F)** | **Created (Stage 1–7 Package)** | [06_CR001_Voice_Scope_Amendment_DRAFT/](../06_CR001_Voice_Scope_Amendment_DRAFT/) |
+| **3. ชุดตรวจรับ ส่งมอบ Diff & Jira (4 ฉบับ)** | **Created (Stage 8–10 Package)** | [08_CR001_Validation_and_Final_Deliverables/](./) |
+| **4. สารบัญโฟลเดอร์ `04_Proposal_Readiness_v1.4/`** | **Updated (Index Sync)** | [README.md](../README.md) |
+| **5. เอกสารเสริมภาษาอังกฤษ (`05_English_Reference/`)** | **Created Addendum (20 เดิมคงเดิม)** | [InterviewX_v1.4_CR001_Voice_Scope_Amendment_EN_Summary.md](../05_English_Reference/InterviewX_v1.4_CR001_Voice_Scope_Amendment_EN_Summary.md) |
+| **6. พิมพ์เขียวสไลด์สอบข้อเสนอ (24 สไลด์ + Q&A 10 ข้อ)** | **Created `v1.4 CR-001` (`v1.0` คงเดิม)** | [InterviewX_Proposal_Presentation_Content_v1.4_CR001_CANDIDATE_TH.md](../../../docs-interviex/13_Present/InterviewX_Proposal_Presentation_Content_v1.4_CR001_CANDIDATE_TH.md) |
+| **7. ชุดอัปโหลด ChatGPT Project (12 ไฟล์)** | **Created Mirror (`Upload_v1.4` เดิมคงเดิม)** | [InterviewX_ChatGPT_Project_Upload_v1.4_CR001_CANDIDATE/](../../../InterviewX_ChatGPT_Project_Upload_v1.4_CR001_CANDIDATE/) |
 | **8. `01_FINAL_TH/`, `02_Governance/`, `03_Audit/`, `04_Archive/`** | **Preserved Unchanged (Baseline)** | ไม่มีการแก้ไขหรือลบใดๆ (`0` changes) |
@@ -79,3 +81,3 @@
 
-- การตรวจสอบความสอดคล้องข้ามเอกสารทั้ง 16 ประเด็นใน Stage 9 **ผ่านครบ 100% (`16/16 PASS`)** ดูหลักฐานรายข้อใน [InterviewX_v1.4_CR001_Final_Consistency_Validation_Report.md](./InterviewX_v1.4_CR001_Final_Consistency_Validation_Report.md)
+- ผลเดิมก่อนขยายรายละเอียดจากการตรวจสอบความสอดคล้องข้ามเอกสารทั้ง 16 ประเด็นใน Stage 9 **ผ่านครบ 100% (`16/16 PASS`)** ดูหลักฐานรายข้อใน [InterviewX_v1.4_CR001_Final_Consistency_Validation_Report.md](./InterviewX_v1.4_CR001_Final_Consistency_Validation_Report.md)
 - Diff จริงระดับบรรทัดของ 10 ไฟล์และระดับเซลล์ของ Excel ทั้ง 6 แผ่นงาน พร้อม Change Log ครบ 17 รายการ (`CHG-001`–`CHG-017`) อยู่ใน [InterviewX_v1.4_CR001_Before_After_Diff_and_Change_Log.md](./InterviewX_v1.4_CR001_Before_After_Diff_and_Change_Log.md)
@@ -118,3 +120,3 @@
 | 9. จำนวน Requirements ผ่านการตรวจนับจากข้อมูลจริง | **DONE** | `42 FRs = 38 Planned + 4 Conditional` (+ `FR15-M` = `43`) พิสูจน์ใน Deliverable C |
-| 10. เอกสารทุกฉบับมีความสอดคล้องกัน | **DONE** | ผ่านการตรวจ Stage 9 ครบ `16/16 PASS` (สคริปต์ตรวจ `0` ความขัดแย้ง) |
+| 10. ตรวจความสอดคล้องหลังแก้ | **RECHECK** | ทวนผล Stage 9 และเทียบสำเนานอกชุดอีกครั้ง |
 | 11. Excel แสดงตำแหน่งการเปลี่ยนแปลงได้ชัดเจน | **DONE** | ใช้ Option A (`#FFF9C4`, `#C8E6C9`, `#E1BEE7`) + `CHANGE_LOG_V1_4` R109–R115 |
@@ -122,4 +124,12 @@
 | 13. ผลกระทบต่อสมาชิกทีมได้รับการระบุครบถ้วน | **DONE** | Deliverable F + หัวข้อ 17.4 Team Action Matrix + Jira Action Checklist |
-| 14. มี Change Log และ Before/After Comparison | **DONE** | `Before_After_Diff_and_Change_Log.md` (1,191 บรรทัด) |
+| 14. มี Change Log และ Before/After Comparison | **DONE** | `Before_After_Diff_and_Change_Log.md` (รวมภาคผนวกการแก้รอบล่าสุด) |
 | 15. ไม่มีการสร้างผลการอนุมัติหรือผลทดสอบสมมติ | **DONE** | `0` ลายเซ็นปลอม; `0/100 PASSED` ใน RTM; ไม่ตั้งค่า MAE/ICC/WER/CER ปลอม |
-| 16. ผู้ควบคุม Baseline ตรวจสอบและรับรองได้ทันที | **DONE** | จัดส่งครบชุดใน `06_*`, `07_*`, `08_*`, `EN_Summary`, `Presentation v1.4`, `Upload Mirror` |
+| 16. เตรียมชุดให้ผู้ควบคุม Baseline ทวนก่อนรับรอง | **RECHECK** | จัดส่งครบชุดใน `06_*`, `07_*`, `08_*`, `EN_Summary`, `Presentation v1.4`, `Upload Mirror` |
+
+## ลำดับตรวจรับฉบับแก้ไข
+
+1. เปิดร่างใน 06 พร้อมรายงานกระทบยอด ตรวจขอบเขตที่ขอรับรอง และบันทึกข้อสงวนแยกรายโหมด
+2. เปิด SRS กับ Testing หัวข้อ 6 ใน 07 เทียบกรณีปิดเสียง อนุญาตบางส่วน และ STT ขัดข้อง ตรวจว่ามีทั้งผลที่คาดหวังและวิธีพิสูจน์
+3. เปิดรายงาน Validation ใน 08 ตรวจผลทวนล่าสุดก่อนอ่านผล Stage 9 เดิม ใช้ภาคผนวกท้าย Change Log ดูข้อความที่เปลี่ยน
+4. เมื่อทีมยืนยันรุ่นแล้ว ให้ตรวจลิงก์ในชุดปลายทางอีกครั้ง โดยเฉพาะลิงก์ไป 02_Governance_and_Approval_TH ที่ต้องใช้โครงสร้างโฟลเดอร์ร่วมกัน บันทึกรุ่น วันที่ และผู้ตรวจสำเนาก่อนเผยแพร่
+
--- ก่อนทบทวน/08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Jira_Backlog_Action_Checklist.md
+++ หลังทบทวน/08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Jira_Backlog_Action_Checklist.md
@@ -141 +141,11 @@
    - ถ้า **`PARTIAL GO`:** เปิดเฉพาะ Ticket ย่อยที่ได้รับอนุมัติ พร้อมเขียน Acceptance Criteria และ Security Check เฉพาะส่วนนั้นลงใน Ticket ก่อนเริ่มงาน
+
+## 7. ตัวอย่างเกณฑ์ปิดงานและวิธีกระทบยอดหลังแก้ Backlog
+
+1. ค้นหา Ticket เดิมด้วยรหัส FR และ UC ก่อนนำเข้า CSV หากพบงานเดียวกัน ให้บันทึกคีย์เดิมและตรวจผู้รับผิดชอบ Sprint และงานที่อ้างถึงก่อนแก้ ป้องกันการสร้างงานซ้ำ
+2. ในงาน FR16 ระบุแยกว่าการพิมพ์ต้องทำงานต่อ ส่วน Voice/Mixed อยู่ภายใต้มติใด เชื่อม TC-004 กับงานหลัก และเชื่อม R2-01 กับส่วนตามเงื่อนไข
+3. เมื่อเลื่อน Voice ให้ตรวจว่าตัวกรอง Sprint ยังแสดง TC-004 และงาน Text พร้อมคงประวัติการตัดสินใจใน Ticket ห้ามปิดงานทดสอบเป็นผ่านเพียงเพราะเลื่อนการเปิดใช้
+4. หลังแก้ เปรียบเทียบรายการก่อนและหลังตามคีย์งาน ตรวจผู้รับผิดชอบที่เปลี่ยน งานที่หลุดจากตัวกรอง และงานซ้ำ หากเปลี่ยนผิดให้คืนเฉพาะฟิลด์ที่ได้รับผลกระทบตามประวัติ
+
+**ตัวอย่างข้อความใน Ticket สำหรับ QA** เมื่อปิด Voice ให้แนบผลปฏิเสธแยกรายบทบาท ผลตรวจว่าไม่มีวัตถุเสียงใหม่ และผลส่งข้อความสำเร็จของ Registered User ระบุรุ่น สภาพแวดล้อม และลิงก์ผลรันก่อนส่งตรวจ ทั้งหมดเป็นแม่แบบสำหรับทีม ยังไม่มีการแก้ Jira จากเอกสารนี้
+
~~~~

## 6. ทวนเงื่อนไขการเปิดใช้งานและการตรวจรับ 30 ธ.ค. 2569

แก้ถ้อยคำในร่างและข้อกำหนด แยกสิทธิ์พัฒนาจากการเปิดใช้จริง ปรับลำดับการลบเสียงและการตรวจสิทธิ์ เพิ่มกรณีทดสอบเฉพาะส่วน แก้ลำดับงาน Jira และเพิ่มตารางเทียบ 01 กับ 07 ในสรุปส่งมอบ ข้างล่างแสดงผลต่างของ Markdown อีก 18 ฉบับ ยกเว้นบันทึกนี้เอง

~~~~diff
--- ก่อนทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Controlled_Document_Revision_Plan.md
+++ หลังทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Controlled_Document_Revision_Plan.md
@@ -97,3 +97,3 @@
 |---|---|---|
-| บทนำ, หัวข้อ 1 (L019), หัวข้อ 1.1 `E3` (L027) | แยก Delivery Classification (`Conditional`) จาก Test Execution Status (`NOT ACTIVATED`, `NOT APPLICABLE — CONDITION NOT MET`, `DEFERRED`, `NOT RUN`, `PASSED`, `FAILED`) | สายทดสอบหลัก, `TC-001`–`TC-025`, `AI-C01`–`GOV-C01` |
+| บทนำ, หัวข้อ 1 (L019), หัวข้อ 1.1 `E3` (L027) | แยกประเภทงาน (`Conditional`) มติเลื่อน (`DEFERRED`) การบังคับใช้ (`NOT ACTIVATED` หรือ `NOT APPLICABLE — CONDITION NOT MET`) และผลรัน (`PLANNED`, `NOT RUN`, `BLOCKED`, `PASSED`, `FAILED`) | สายทดสอบหลัก, `TC-001`–`TC-025`, `AI-C01`–`GOV-C01` |
 | หัวข้อ 5.1 `R2-01` (L117) & หัวข้อ 5.2 `Gate R2/R3` (L133–L134) | คงรหัส `R2-01` เดิม; เพิ่มสถานะ `NOT ACTIVATED` จนกว่าจะผ่าน Gate; ปรับ Gate R2/R3 ให้ `R2-01` และ Audio TTL เป็น Conditional ในขณะที่ **`TC-004` (Deny Voice routes)** ยังคงเป็น Mandatory | รหัส `R2-02`–`R2-05`, `R3-01`–`R3-04`, Defect Severity `S1–S4`, หัวข้อ 5.3 |
--- ก่อนทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Requirements_Reconciliation_Report.md
+++ หลังทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Requirements_Reconciliation_Report.md
@@ -122,3 +122,3 @@
 - **Text Mode (Core Committed):** ระบบรองรับการฝึกสัมภาษณ์แบบข้อความเป็นค่าเริ่มต้นถาวร (ผ่าน `FR05` ใน R1 และเป็นโหมดหลักต่อเนื่องใน R2–R3) **ไม่ขึ้นอยู่กับ Voice Readiness Gate**
-- **Voice Mode และ Mixed Mode (`FR16` R2 Conditional):** เฉพาะตัวเลือกและการสลับไปใช้ Voice หรือ Mixed Mode เท่านั้นที่อยู่ภายใต้ `R2 Conditional Enhancement` และต้องถูกซ่อนหรือปฏิเสธที่ API ฝั่งเซิร์ฟเวอร์จนกว่าจะผ่าน `Voice Readiness Gate`
+- **Voice Mode และ Mixed Mode (`FR16` R2 Conditional):** เฉพาะตัวเลือกและการสลับไปใช้ Voice หรือ Mixed Mode เท่านั้นที่อยู่ภายใต้ `R2 Conditional Enhancement` และต้องปิดตัวเลือกที่ยังไม่ได้รับอนุญาตและปฏิเสธคำขอที่ฝั่งเซิร์ฟเวอร์จนกว่าจะผ่านการตรวจรับในขอบเขตนั้น
 
@@ -143,2 +143,4 @@
 
+ใน RTM ทั้ง 9 แถวที่เกี่ยวข้องกับ Voice ให้แยก 5 แถว FR/NFR ที่อ้าง `R2-01` โดยตรงออกจาก 4 แถว RBAC ที่ยังต้องตรวจ `TC-004` ขณะปิด Voice ส่วน 91 แถวที่เหลือเป็นจำนวนแถวที่ไม่เกี่ยวกับ Voice การนับนี้ไม่ใช้บอกจำนวนกรณีทดสอบที่ต้องรันใน R1
+
 ## 5. วิธีนับซ้ำและตีความกรณีที่หนึ่งรหัสมีหลายโหมด
@@ -146,3 +148,3 @@
 1. อ่านคอลัมน์ A ตั้งแต่แถว 9 ของชีต FR แล้วตรวจรหัสซ้ำก่อนรวมยอด รหัสฐาน FR01–FR38 มี 38 รหัส ส่วน FR05-V, FR05.1, FR18.1, FR32.1 และ FR15-M เป็นอีก 5 รหัส จำนวนรหัสฐาน 38 บังเอิญเท่ากับจำนวนงานตามแผน แต่สมาชิกต่างกัน
-2. ตัด FR15-M ออกจากยอดหนึ่งปี แล้วแยก FR05-V, FR05.1, FR10 และ FR16 เฉพาะส่วน Voice/Mixed ออกจากยอดผูกพัน จึงเหลือ 17 + 5 + 16 = 38 รายการ การคง Text ใน FR16 เป็นพฤติกรรมที่ต้องตรวจใน R1 อยู่แล้ว ห้ามเพิ่มยอดเป็น 39
+2. ตัด FR15-M ออกจากยอดหนึ่งปี แล้วแยก FR05-V, FR05.1, FR10 และ FR16 เฉพาะส่วน Voice/Mixed ออกจากยอดในแผนที่ไม่ขึ้นกับ Voice จึงเหลือ 17 + 5 + 16 = 38 รายการ การคง Text ใน FR16 เป็นพฤติกรรมที่ต้องตรวจใน R1 อยู่แล้ว ห้ามเพิ่มยอดเป็น 39
 3. ตรวจยอด RTM แยกตามแหล่งที่มา 43 FR + 24 NFR + 33 RBAC = 100 แถว การพบ R2-01 หลายแถวแสดงว่ากรณีทดสอบเดียวครอบคลุมหลายข้อกำหนด จึงห้ามใช้จำนวนแถวแทนจำนวนครั้งที่รัน
--- ก่อนทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Team_Impact_and_Continuity_Report.md
+++ หลังทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Team_Impact_and_Continuity_Report.md
@@ -80,3 +80,3 @@
 2. **สำหรับคณะผู้จัดทำทั้ง 5 คน:**
-   - ทบทวนเกณฑ์ `VG-01`–`VG-08` (ระดับ 1 และ ระดับ 2) และกำหนดความชัดเจนของ `FR10` (คงไว้ R2 Conditional ตามที่เสนอใน `CR-001` หรือประสงค์จะเปิด CR แยกเพื่อย้ายไป Future)
+   - ทบทวนเกณฑ์ระดับพัฒนา `VG-01`–`VG-08` และเกณฑ์ตรวจรับก่อนเปิดใช้แยกต่างหาก และกำหนดความชัดเจนของ `FR10` (คงไว้ R2 Conditional ตามที่เสนอใน `CR-001` หรือประสงค์จะเปิด CR แยกเพื่อย้ายไป Future)
 3. **สำหรับอาจารย์ที่ปรึกษาโครงงาน:**
--- ก่อนทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Change_Impact_Analysis.md
+++ หลังทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Change_Impact_Analysis.md
@@ -118,3 +118,3 @@
 
-### 3.1 เกณฑ์ 8 ประการ (`VG-01` ถึง `VG-08`) แบ่งตาม 2 ระดับด่านตัดสินใจ
+### 3.1 ด่านพัฒนา 8 ข้อ (`VG-01` ถึง `VG-08`) และด่านตรวจรับก่อนเปิดใช้ 5 ข้อ
 
@@ -138,3 +138,3 @@
 เมื่อผ่านระดับที่ 1 และพัฒนาเสร็จสิ้น ก่อนเปิด Feature Flag ให้ผู้ใช้จริงใช้งานโหมด Voice/Mixed ต้องผ่านเงื่อนไขเพิ่มเติมดังนี้:
-1. **`R2-01` ผ่านการทดสอบจริงครบทุกข้อบวกและลบ (`PASSED`):** ยืนยันการอัปโหลดเสียง, STT, **การตรวจแก้และยืนยัน Transcript ก่อนประเมิน (`FR05-V`)**, การคำนวณ Speech Metrics โดยไม่อนุมานบุคลิกภาพ (`FR10`), การสลับโหมด Text/Voice/Mixed (`FR16`) และ **Text Fallback** เมื่อถอดเสียงล้มเหลว
+1. **`R2-01` ผ่านการทดสอบจริงครบทุกข้อบวกและลบที่ใช้กับขอบเขตที่ขอเปิด:** ยืนยันการอัปโหลดเสียง, STT, **การตรวจแก้และยืนยัน Transcript ก่อนประเมิน (`FR05-V`)**, การคำนวณ Speech Metrics โดยไม่อนุมานบุคลิกภาพ (`FR10`), การสลับโหมด Text/Voice/Mixed (`FR16`) และ **Text Fallback** เมื่อถอดเสียงล้มเหลว
 2. **Audio Privacy & Deletion Verification (`FR05.1`, `NFR18`):** ทดสอบยืนยันว่าไม่มี Public URL สำหรับไฟล์เสียง, ปฏิเสธการดาวน์โหลดเสียงดิบโดย `Researcher`, และ Cron ลบไฟล์เสียงเมื่อไม่ Opt-in หรือครบ TTL ทำงานได้จริง
@@ -143,2 +143,4 @@
 5. **Release Sign-off:** ได้รับอนุมัติเปิด Feature Flag จาก PM & Tech Lead (นรงศ์ศักดิ์) และ Deputy PM (สมหมาย)
+
+กรณีเปิดเพียงบางส่วน ให้ผูกผลกับรหัสข้อกำหนดและรุ่นที่ทดสอบ เช่น หากทดสอบ STT โดยยังปิด FR10 ต้องยืนยันว่าไม่มีการคำนวณหรือส่งคืนตัวชี้วัด และคงผลทดสอบเชิงบวกของ FR10 ไว้เป็นงานที่ยังไม่ได้รัน ห้ามสรุปว่าผ่านทั้งชุดจากผลเฉพาะส่วน
 
--- ก่อนทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md
+++ หลังทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md
@@ -43,3 +43,3 @@
 2. ปรับการจัดประเภทของ Voice-Based Interview จาก R2 Planned ทั่วไปเป็น **`R2 Conditional Enhancement`** (ยังอยู่ในแผน R2 Roadmap แต่ **ไม่ผูกพันการส่งมอบโดยอัตโนมัติ**).
-3. กำหนดว่า Voice จะเริ่มพัฒนาและเปิดใช้งานได้ต่อเมื่อผ่าน **`Voice Readiness Gate` (`VG-01`–`VG-08`)** แบบ 2 ระดับ (Development Authorization Gate และ Release Acceptance Gate) และได้รับอนุมัติจากผู้มีอำนาจ (`GO / NO-GO / PARTIAL GO`).
+3. ใช้สองด่านตาม หัวข้อ 13 โดย `VG-01`–`VG-08` เป็นเกณฑ์อนุญาตพัฒนา ส่วนการเปิดใช้งานจริงต้องผ่าน Release Acceptance และได้รับการลงนามแยกต่างหาก
 4. หากผล Gate เป็น `NO-GO` สามารถเลื่อน Voice ไปยัง **Future Release** ได้โดย **ไม่กระทบเกณฑ์สำเร็จของงานวิจัยหลัก, `Gate R2`, หรือ `Gate R3`**.
@@ -100,3 +100,3 @@
 |---|---|---|
-| **5.1 Core Committed Scope — R1** | ขอบเขตหลักที่ผูกพันต้องส่งมอบตาม Baseline | Text-Based Mock Interview (`FR05`), AI Rubric-Based Evaluation (`FR08`), Explainable Feedback (`FR11`), Question Bank (`FR04/07/34`), Session (`FR37`), History (`FR14`), Auth/RBAC (`FR01/02/15`), Security/PDPA/Outbox/Quota (`FR17/32/33/35/36/38`), Research Validation (`RQ1–RQ3`) — รวม **17 FRs** |
+| **5.1 Core Committed Scope — R1** | ขอบเขตหลักที่ผูกพันต้องส่งมอบตาม Baseline | Text-Based Mock Interview (`FR05`), AI Rubric-Based Evaluation (`FR08`), Explainable Feedback (`FR11`), Question Bank (`FR04/07/34`), Session (`FR37`), History (`FR14`), บัญชีและโพรไฟล์ (`FR01/02`), Responsive Web (`FR15`), ความยินยอมและการใช้สิทธิ (`FR17/35`), บันทึกตรวจสอบและการกู้คืน (`FR32/33`), อุทธรณ์ (`FR36`), โควตา (`FR38`) — รวม **17 FRs** |
 | **5.2 Planned Enhancement — R2 & R3** | ความสามารถต่อยอดตามแผน 1 ปีที่ไม่ใช่ Voice | R2 Planned **5 FRs** (`FR03, FR06, FR09, FR12, FR13` + R2 UI/Cloud) และ R3 Planned **16 FRs** (`FR18, FR18.1, FR19–31, FR32.1`) — รวม **21 FRs** |
@@ -123,4 +123,5 @@
 - **ระดับที่ 1 — Development Authorization Gate (ก่อนนำ Voice เข้า Sprint R2):** ตรวจ `VG-01` (R1 Core ผ่าน Acceptance Test), `VG-02` (AI Evaluation ผ่านเกณฑ์คุณภาพที่อนุมัติ), `VG-03` (มีหลักฐานตรวจผลร่วมกับผู้เชี่ยวชาญตามแผนวิจัย), `VG-04` (ไม่มี Critical Defect `S1`), `VG-05` (STT ผ่านการประเมินความเป็นไปได้ TH/EN/ศัพท์เทคนิค), `VG-06` (มีมาตรการ Security/Privacy/Audio Retention/Deletion), `VG-07` (มีเวลา บุคลากร งบ และโครงสร้างพื้นฐานพอ), `VG-08` (ได้รับอนุมัติอย่างเป็นทางการ).
-- **ระดับที่ 2 — Release Acceptance Gate (ก่อนเปิดให้ผู้ใช้ใช้งาน Voice จริง):** ผ่าน `R2-01` ครบชุด, ยืนยัน Audio ACL/TTL Deletion (`FR05.1`, `NFR18`), ผ่าน 100% R1 Text Regression, ผ่าน `FR38` Cloud Budget Guard และลงนาม Release Sign-off.
-- **ผลตัดสิน Gate:** `GO` (เข้าพัฒนา R2) / `NO-GO` (เลื่อนไป Future Release โดยไม่กระทบงานหลัก) / `PARTIAL GO` (เปิดเฉพาะส่วนย่อยพร้อมระบุ Requirements, Dependencies, Security และ Acceptance Criteria ครบถ้วนและได้รับอนุมัติ).
+- **ระดับที่ 2 — Release Acceptance Gate (ก่อนเปิดให้ผู้ใช้ใช้งาน Voice จริง):** ผ่าน `R2-01` ครบทุกกรณีที่ใช้กับขอบเขตที่ขอเปิด, ยืนยัน Audio ACL/TTL Deletion (`FR05.1`, `NFR18`), ผ่าน 100% R1 Text Regression, ผ่าน `FR38` Cloud Budget Guard และลงนาม Release Sign-off.
+- **ผลตัดสินระดับพัฒนา** ระบุ `GO` เมื่ออนุมัติครบ หรือ `PARTIAL GO` พร้อมรายชื่อฟังก์ชันและส่วนพึ่งพาที่อนุมัติเป็นลายลักษณ์อักษร ทั้งสองกรณีทดสอบได้ในสภาพแวดล้อมควบคุมโดยยังปิดบริการจริง หาก `NO-GO` ให้เลื่อนงานเสียง คงการตรวจปฏิเสธ และพิจารณางานตามแผนด้วยเกณฑ์เดิม
+- **ผลตัดสินระดับเปิดใช้** ระบุรุ่น สภาพแวดล้อม ผู้ลงนาม และขอบเขตที่ผ่านการตรวจรับ หากอนุมัติเพียงบางส่วน ให้ทดสอบการปฏิเสธส่วนที่เหลือด้วย การอนุมัติเอกสาร CR-001 แยกจากมติทั้งสองระดับ
 
@@ -148,3 +149,3 @@
 - คง Test Case IDs เดิมทั้งหมด (`TC-001`–`TC-025`, `R2-01`–`R3-04`).
-- แยก Delivery Classification ออกจาก Test Execution Status (`NOT ACTIVATED`, `NOT APPLICABLE — CONDITION NOT MET`, `DEFERRED`, `NOT RUN`, `PASSED`, `FAILED`).
+- บันทึกแยกกันทั้งมติส่งมอบ (เช่น `DEFERRED`) การบังคับใช้กรณีทดสอบ (เช่น `NOT ACTIVATED`) และผลการดำเนินงาน (เช่น `PLANNED`, `PASSED`, `FAILED`) การเลื่อนงานไม่ได้เปลี่ยนผลทดสอบ
 - ปรับ `Gate R2/R3` ในเอกสารทดสอบให้ `R2-01` เป็นเงื่อนไขตามการเปิดใช้ Voice แต่คง **`TC-004` (Deny Voice routes when inactive)** เป็น Mandatory.
@@ -157,3 +158,3 @@
 - เมื่อ Voice อยู่ในสถานะ `NOT ACTIVATED`: Endpoint `/voice/uploads` ต้องถูกปิด/ปฏิเสธระดับเซิร์ฟเวอร์ (`Deny by Default`) และไม่มีการเก็บไฟล์เสียงชีวภาพของผู้ใช้ใน R1.
-- เมื่อ Activate Voice: บังคับใช้ `FR05.1` (Opt-in แยก, ลบอัตโนมัติตาม TTL), `NFR18` (Private Object Storage, ปิดกั้น Researcher จากเสียงดิบ) และต้องตรวจสอบความพร้อมด้านจริยธรรม (`AOD-07`) ก่อนเก็บเสียงมนุษย์จริง.
+- เมื่อประมวลผลเสียง รวมถึงในระบบทดสอบ ให้บังคับใช้ `FR05.1` (Opt-in แยก, ลบอัตโนมัติตาม TTL), `NFR18` (Private Object Storage, ปิดกั้น Researcher จากเสียงดิบ) และต้องตรวจสอบความพร้อมด้านจริยธรรม (`AOD-07`) ก่อนเก็บเสียงมนุษย์จริง.
 
--- ก่อนทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Scope_Audit_Report.md
+++ หลังทวน/06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Scope_Audit_Report.md
@@ -137,2 +137,4 @@
 
+**ขอบเขตของข้อค้นพบข้างต้น** ตำแหน่งบรรทัดและถ้อยคำในตารางเป็นหลักฐานจากไฟล์ฐาน ณ เวลาตรวจ เมื่อตรวจฉบับแก้ไขให้ค้นตามรหัสข้อกำหนดหรือหัวข้อ เนื่องจากเลขบรรทัดเปลี่ยนได้ ดู [รายการไฟล์ที่มีคู่เทียบและผลทวน](../08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Final_Delivery_Package_Summary_TH.md)
+
 ## 6. วิธีตรวจข้อค้นพบซ้ำเมื่อเปลี่ยนรุ่นเอกสาร
--- ก่อนทวน/07_CR001_CANDIDATE_TH/InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทวน/07_CR001_CANDIDATE_TH/InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md
@@ -3,3 +3,3 @@
 
-> **ฉบับปรับปรุงภายใต้การควบคุม (`CR-001 CANDIDATE — Text-First, Voice-Ready`)** ปรับแก้เฉพาะจุดจากฉบับ `v1.4 FINAL` ด้วยการเติมป้ายกำกับและขอบเขตเส้นประ `R2 CONDITIONAL — SUBJECT TO APPROVAL` ตามคำขอ `CR-001` ที่ได้รับอนุญาตจาก PM & Tech Lead (2026-12-30) **คงโครงสร้าง Core Text Pipeline และ Diagram เดิมทั้งหมด · รอลงนามรับรอง `CR-001` อย่างเป็นทางการ** · ดู [มติและขอบเขตการอนุมัติ](./InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md)
+> **ฉบับปรับปรุงภายใต้การควบคุม (`CR-001 CANDIDATE — Text-First, Voice-Ready`)** ปรับลำดับการจัดการเสียงจากฉบับ `v1.4 FINAL` และเพิ่มป้ายกำกับ `R2 CONDITIONAL — SUBJECT TO APPROVAL` ตามคำขอ `CR-001` ที่ได้รับอนุญาตจาก PM & Tech Lead (2026-12-30) **คงโครงสร้าง Core Text Pipeline · รอลงนามรับรอง `CR-001` อย่างเป็นทางการ** · ดู [มติและขอบเขตการอนุมัติ](./InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md)
 
@@ -640,3 +640,3 @@
 
-- **เสียงใน R2 (`R2 CONDITIONAL — SUBJECT TO APPROVAL` ตาม `CR-001`):** เปิดใช้งานเฉพาะเมื่อผ่าน `Voice Readiness Gate` (`VG-01`–`VG-08`) และได้รับอนุมัติ; เก็บไฟล์ในพื้นที่ปิดตามอายุที่อนุมัติ ให้ผู้ใช้ยืนยันข้อความถอดเสียงก่อนประเมิน เก็บรุ่นที่ผู้ใช้ยืนยันแยกจากผลถอดเสียงครั้งแรก หากไม่มีสิทธิ์เก็บเสียงต่อให้ติดตามผลการลบรวมถึงสำเนาชั่วคราว โดย Text Evaluation Pipeline (`ภาพ 2.2`) ไม่พึ่งพา STT
+- **เสียงใน R2 (`R2 CONDITIONAL — SUBJECT TO APPROVAL` ตาม `CR-001`):** เริ่มพัฒนาเมื่อผ่าน `VG-01`–`VG-08` เปิดบริการหลังผ่าน Release Acceptance เท่านั้น เก็บไฟล์ในพื้นที่ปิดตามอายุที่อนุมัติ ให้ผู้ใช้ยืนยันข้อความถอดเสียงก่อนประเมิน เก็บรุ่นที่ผู้ใช้ยืนยันแยกจากผลถอดเสียงครั้งแรก หากไม่มีสิทธิ์เก็บเสียงต่อให้ติดตามผลการลบรวมถึงสำเนาชั่วคราว โดย Text Evaluation Pipeline (`ภาพ 2.2`) ไม่พึ่งพา STT
 - **ธุรกรรม R3** แยกค่ากำหนด บัญชี และข้อมูล Sandbox ออกจากระบบรับเงินจริง ให้ Core ตรวจเหตุการณ์และบันทึกสถานะก่อนเปิดสิทธิ์ การแจ้งซ้ำต้องไม่ออกใบรับจำลองหรือเปิดสิทธิ์ซ้ำ
@@ -647,3 +647,3 @@
 
-D11 · FR05-V / FR05.1 / FR10 / FR16(Voice/Mixed) · R2-01 *(ทำงานเฉพาะเมื่อ Voice ผ่าน Voice Readiness Gate; มิฉะนั้นเส้นทางเสียงถูกปฏิเสธและคง Text Fallback ตามภาพ 2.2)* ผู้ใช้ต้องยืนยันข้อความก่อนนำไปให้คะแนน แสดงตัวชี้วัดการพูดแยกจากการประเมินเนื้อหา และไม่อนุมานบุคลิกภาพหรือความมั่นใจ
+D11 · FR05-V / FR05.1 / FR10 / FR16(Voice/Mixed) · R2-01 *(ทำงานเฉพาะเมื่อ Voice ผ่าน Voice Readiness Gate; มิฉะนั้นเส้นทางเสียงถูกปฏิเสธและคง Text Fallback ตามภาพ 2.2)* ผู้ใช้ต้องยืนยันข้อความก่อนนำไปให้คะแนน เมื่ออนุมัติ FR10 จึงแสดงตัวชี้วัดการพูดแยกจากการประเมินเนื้อหา และไม่อนุมานบุคลิกภาพหรือความมั่นใจ
 
@@ -656,3 +656,3 @@
   U->>C: เลือกโหมดและระบุ<br/>สิทธิ์เก็บเสียง
-  C->>C: ตรวจสิทธิ์ประมวลผล
+  C->>C: ตรวจสิทธิ์ประมวลผลและโหมดที่เปิดในสภาพแวดล้อมนี้
   break ไม่มีสิทธิ์ใช้เสียง
@@ -665,5 +665,11 @@
   C->>S: ส่งเฉพาะเสียงที่ได้รับอนุญาต
-  alt ถอดเสียงสำเร็จ
-    S-->>C: ข้อความและตัวชี้วัดที่สังเกตได้
-    C-->>U: แสดงข้อความให้แก้ไข
+  S-->>C: แจ้งผลและส่งตัวชี้วัดเฉพาะเมื่อเปิด FR10
+  alt มีสิทธิ์เก็บเสียงต่อ
+    C->>O: กำหนดวันหมดอายุและสิทธิ์อ่าน
+  else ไม่เก็บต่อหรือถอนสิทธิ์
+    C->>O: ลบไฟล์และติดตามสำเนาชั่วคราว
+  end
+  O-->>C: ส่งสถานะให้ตรวจสอบ
+  alt ถอดสำเร็จและยังรอคำตอบ
+    C-->>U: แสดงข้อความให้ตรวจและแก้ได้
     opt ผู้ฝึกยืนยันการส่ง
@@ -673,12 +679,7 @@
     end
-  else ถอดไม่ได้
-    S-->>C: ถอดเสียงไม่สำเร็จ
+  else ถอดไม่ได้หรือหมดเวลา
     C-->>U: แจ้งเหตุและให้เลือกพิมพ์เอง
-  end
-  alt มีสิทธิ์เก็บเสียงต่อ
-    C->>O: กำหนดวันหมดอายุและสิทธิ์อ่าน
-  else ไม่เก็บต่อหรือถอนสิทธิ์
-    C->>O: ลบไฟล์และติดตามสำเนาชั่วคราว
-  end
-  O-->>C: ส่งสถานะให้ตรวจสอบ
+  else ส่งคำตอบไปแล้ว
+    C->>C: ไม่ใช้ผลล่าช้าทับคำตอบเดิม
+  end
 ```
@@ -862,3 +863,3 @@
     subgraph CondStorage["R2 CONDITIONAL — SUBJECT TO APPROVAL (CR-001)"]
-      Worker -.->|"เปิดใช้เมื่อผ่าน Gate"| Audio[("คลังเสียงส่วนตัว R2")]
+      Worker -.->|"เปิดจริงหลังตรวจรับ"| Audio[("คลังเสียงส่วนตัว R2")]
     end
--- ก่อนทวน/07_CR001_CANDIDATE_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทวน/07_CR001_CANDIDATE_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md
@@ -22,3 +22,3 @@
 | **โครงสร้างทีม (5 คน)** | **Dual Leadership:** PM & Tech Lead (นรงศ์ศักดิ์), Deputy PM & UX/Frontend Lead (สมหมาย), Fullstack Auth/Governance/Portal (กิติกร), Fullstack Interview/Worker/Billing Sandbox (จิรเมธ), BA/QA/Data Curator (ณัฐพล) |
-| **สถานะการลงนาม** | **ฝั่งทีมลงนามฐาน v1.4 ครบ 5 คนแล้ว (`27 ธ.ค. 2569`)** · **`CR-001 CANDIDATE` ปรับตามคำสั่ง PM (`2026-12-30`)** · รอลงนามรับรอง `CR-001`, อาจารย์ที่ปรึกษา, IRB/สถาบัน และผลทดสอบจริง (`RTM` ยังคงสถานะ `PLANNED` / `NOT ACTIVATED` สำหรับ Voice) |
+| **สถานะการลงนาม** | **ฝั่งทีมลงนามฐาน v1.4 ครบ 5 คนแล้ว (`27 ธ.ค. 2569`)** · **`CR-001 CANDIDATE` ปรับตามคำสั่ง PM (`2026-12-30`)** · รอลงนามรับรอง `CR-001`, อาจารย์ที่ปรึกษา, IRB/สถาบัน และผลทดสอบจริง (RTM บันทึกผลรันเป็น `PLANNED` และการบังคับใช้ R2-01 เป็น `NOT ACTIVATED`) |
 
@@ -133,3 +133,3 @@
 | **R2 Planned AI & Cloud** *(5 รหัสใหม่ + ขยายจาก R1)* | `FR03, FR06, FR09, FR12, FR13` *(บวกขยาย `FR07`, `FR34/35/36 UI`, `FR38 Cloud`, `UC01`, `NFR07 UI`)* | ระดับความยากหลากหลาย (`FR03`), จับเวลาฝึก (`FR06`), กันซ้ำขั้นสูง (`FR07`), ไวยากรณ์อังกฤษ (`FR09`), ตัวอย่างคำตอบ (`FR12`), Skill Radar 5 มิติ & พัฒนาการ (`FR13`), ทดลองของ Guest (`UC01`), Cloud Budget (`FR38`), Admin CMS/Appeal UIs และ UI 2 ภาษา |
-| **R2 Conditional Voice (`CR-001`)** *(4 รหัสใหม่ — Subject to Voice Readiness Gate)* | `FR05-V, FR05.1, FR10, FR16(Voice/Mixed)` *(โหมด Text ใน `FR16` คงเป็น Core Committed)* | บันทึกเสียง+STT แก้ข้อความ (`FR05-V`), ยินยอมเก็บไฟล์เสียง (`FR05.1`), ตัวชี้วัดการพูด/คำฟุ่มเฟือย (`FR10` คงใน Inventory), สลับโหมด Voice/Mixed (`FR16`) — *เปิดพัฒนา/ใช้งานเมื่อผ่าน `VG-01`–`VG-08` เท่านั้น* |
+| **R2 Conditional Voice (`CR-001`)** *(4 รหัสใหม่ — Subject to Voice Readiness Gate)* | `FR05-V, FR05.1, FR10, FR16(Voice/Mixed)` *(โหมด Text ใน `FR16` คงเป็น Core Committed)* | บันทึกเสียง+STT แก้ข้อความ (`FR05-V`), ยินยอมเก็บไฟล์เสียง (`FR05.1`), ตัวชี้วัดการพูด/คำฟุ่มเฟือย (`FR10` คงใน Inventory), สลับโหมด Voice/Mixed (`FR16`) — *พัฒนาหลังผ่าน `VG-01`–`VG-08` เปิดจริงหลังผ่าน Release Acceptance* |
 | **R3 วิจัย & พาณิชย์ Sandbox** *(16 รหัสใหม่)* | **วิจัย (3):** `FR18, FR18.1, FR32.1`<br>**พาณิชย์ Sandbox (13):** `FR19, FR20, FR21, FR22, FR23, FR24, FR25, FR26, FR27, FR28, FR29, FR30, FR31` | ยินยอมติดต่อวิจัย (`FR18`), พอร์ทัล Researcher & ส่งออกลดตัวตน (`FR18.1`), Audit Log เข้าถึงข้อมูลวิจัย (`FR32.1`); รายการและเปรียบเทียบแพ็กเกจ Free/Basic/Pro (`FR19/21`), บังคับโควตาแพ็กเกจ (`FR20`), ชำระเงิน/Webhook Idempotency/ใบเสร็จจำลอง/เปิดสิทธิ์/ต่ออายุ/คืนเงินแยกผู้ขอ–ผู้อนุมัติ/แจ้งเตือน/ประวัติ/รุ่นแพ็กเกจ/ตัวชี้วัดธุรกิจใน **Payment Gateway Sandbox Mode** (`FR22–31`) |
@@ -161,3 +161,3 @@
 3. **Extended Cases (8 รายการ):** `AI-C01` (รูบริก/Typhoon 2), `LANG-C01` (3 ภาษา), `PERF-C01` (วัด Colab+ngrok), `OPS-C01` (RPO/RTO & Colab Disconnect Recovery), `PRIV-C01` (PDPA & Token), `UX-C01` (SUS & WCAG 2.2 AA), `DATA-C01` (Zero Leakage ใน DataHub), `GOV-C01` (RBAC & Cost Separation)
-4. **R2/R3 Functional & Sandbox Lane:** ทดสอบ R2 Planned (`R2-02`–`05`), Cloud Budget (`FR38` R2), Payment Gateway Sandbox Webhook/Idempotency/Refund (`FR19–31`), และ Audit การส่งออกของ Researcher (`FR18.1/32.1`) *(ส่วน `R2-01` STT/Speech Metrics/Audio TTL อยู่ในสถานะ `NOT ACTIVATED` จนกว่าจะผ่าน Voice Readiness Gate ขณะที่ `TC-004` ตรวจปฏิเสธเส้นทางเสียงทำงานเสมอ)*
+4. **R2/R3 Functional & Sandbox Lane:** ทดสอบ R2 Planned (`R2-02`–`05`), Cloud Budget (`FR38` R2), Payment Gateway Sandbox Webhook/Idempotency/Refund (`FR19–31`), และ Audit การส่งออกของ Researcher (`FR18.1/32.1`) *(ส่วน `R2-01` STT/Speech Metrics/Audio TTL อยู่ในสถานะ `NOT ACTIVATED` จนกว่าจะผ่าน Voice Readiness Gate ขณะที่ `TC-004` ตรวจปฏิเสธโหมดที่ยังปิดอยู่เสมอ)*
 5. **Research Evaluation (`TC-025`):** รัน A/B/C แบบจับคู่บน Held-out Set หลังได้สิทธิ์ IRB/อาจารย์
@@ -249,3 +249,3 @@
 | ถ้าปิดเสียงแล้วระบบหลักยังทำอะไรได้ | สาธิตการกู้ร่าง การส่งคำตอบ และการประเมินข้อความ เปิด Testing หัวข้อ 6 เพื่ออธิบายการตรวจว่าไม่มีงาน STT แฝง |
-| ทำไมมี 43 รหัสแต่ผูกพัน 38 รายการ | เปิดชีต FR แยก FR15-M ออกก่อน จากนั้นแยก 4 รายการ Voice อธิบาย FR16 Text ตามรายละเอียดก่อน SRS หัวข้อ 8 |
+| ทำไมมี 43 รหัสแต่มี 38 รายการในแผนที่ไม่ขึ้นกับ Voice | เปิดชีต FR แยก FR15-M ออกก่อน จากนั้นแยก 4 รายการ Voice อธิบาย FR16 Text ตามรายละเอียดก่อน SRS หัวข้อ 8 |
 | ทีมรับรอง CR แล้วเปิดเสียงได้เลยหรือไม่ | แสดงมติรับรองเอกสารแยกจากหลักฐาน VG-01 ถึง VG-08 และผลตรวจรับก่อนเปิดใช้งาน |
--- ก่อนทวน/07_CR001_CANDIDATE_TH/InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทวน/07_CR001_CANDIDATE_TH/InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md
@@ -325,3 +325,3 @@
 
-สำหรับความสามารถด้านเสียงใน R2 (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed]`) จัดเป็น **`R2 Conditional Enhancement`** ที่ไม่ผูกพันการส่งมอบโดยอัตโนมัติ และจะเริ่มพัฒนา/เปิดใช้เฉพาะเมื่อผ่าน **`Voice Readiness Gate` (`VG-01`–`VG-08`)** และได้รับอนุมัติเท่านั้น (หากไม่ผ่านเกณฑ์ สามารถเลื่อนไป Future Release ได้โดยไม่กระทบ R2 Planned, R3 หรือเกณฑ์สำเร็จของงานวิจัยหลัก) เมื่อได้รับอนุมัติเปิดใช้ ผู้ฝึกจึงเลือกโหมดข้อความ เสียง หรือผสม (`FR16`) โดยเมื่อใช้เสียง ระบบแสดงข้อความที่ถอดได้ให้ตรวจแก้และยืนยันก่อนประเมิน (`FR05-V`), ขอความยินยอมเก็บไฟล์เสียงแยกต่างหาก (`FR05.1`), รายงานจังหวะการพูด (`FR10` คงใน R2 Conditional Inventory ตามเดิม) แยกจากคุณภาพเนื้อหาโดยไม่อนุมานบุคลิกภาพ และหากถอดเสียงล้มเหลว ระบบต้องแจ้งเหตุและให้ผู้ฝึกส่งข้อความเอง (`Text Fallback`)
+สำหรับความสามารถด้านเสียงใน R2 (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed]`) จัดเป็น **`R2 Conditional Enhancement`** ที่ไม่ผูกพันการส่งมอบโดยอัตโนมัติ ทีมเริ่มพัฒนาได้ตามมติระดับแรก (`VG-01`–`VG-08`) และเปิดให้ผู้ใช้จริงได้เฉพาะส่วนที่ผ่านการตรวจรับระดับที่สอง (Release Acceptance) (หากไม่ผ่านเกณฑ์ สามารถเลื่อนไป Future Release ได้โดยไม่กระทบ R2 Planned, R3 หรือเกณฑ์สำเร็จของงานวิจัยหลัก) เมื่อได้รับอนุมัติครบทั้งสี่รายการ ผู้ฝึกจึงเลือกโหมดข้อความ เสียง หรือผสม (`FR16`) โดยเมื่อใช้เสียง ระบบแสดงข้อความที่ถอดได้ให้ตรวจแก้และยืนยันก่อนประเมิน (`FR05-V`), ขอความยินยอมเก็บไฟล์เสียงแยกต่างหาก (`FR05.1`), รายงานจังหวะการพูด (`FR10` คงใน R2 Conditional Inventory ตามเดิม) แยกจากคุณภาพเนื้อหาโดยไม่อนุมานบุคลิกภาพ และหากถอดเสียงล้มเหลว ระบบต้องแจ้งเหตุและให้ผู้ฝึกส่งข้อความเอง (`Text Fallback`)
 
@@ -520,3 +520,3 @@
 
-## คำอธิบายขอบเขตผ่านสถานการณ์ใช้งาน
+### คำอธิบายขอบเขตผ่านสถานการณ์ใช้งาน
 
--- ก่อนทวน/07_CR001_CANDIDATE_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทวน/07_CR001_CANDIDATE_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md
@@ -28,3 +28,3 @@
 | **บทบาท RBAC ที่เปิดใช้งานจริง** | `Registered User`, `System Admin` (ปิด `UC01`, ปฏิเสธ `Finance`, `Researcher` และเส้นทาง Voice) | เปิด `Guest` (`UC01` ภายใต้ Rate Limit), ขยายสิทธิ์ Admin CMS/Appeal; สิทธิ์ Voice เปิดเฉพาะเมื่อผ่าน Voice Readiness Gate | เปิด `Finance Admin` (Sandbox Only) และ `Researcher` (พอร์ทัลลดระบุตัวบุคคล) | Registered User บนแอปเนทีฟ |
-| **ชุดกรณีทดสอบที่ใช้อ้างอิง** | `TC-001`–`TC-024`, `AI-C01`, `LANG-C01`, `PERF-C01`, `OPS-C01`, `PRIV-C01`, `UX-C01`, `DATA-C01`, `GOV-C01` | `R2-02`–`R2-05` + **Regression R1 ครบชุด** + `TC-004` (Deny Voice เมื่อปิด); **`R2-01` Conditional (รันเมื่อ Activate Voice)** | `R3-01`–`R3-04` + `TC-025` (A/B/C) + SUS + **Regression R1 + R2 Planned** *(+ R2 Voice เฉพาะเมื่อเปิดใช้)* | E2E Native Mobile *(ถ้าเปิดทำ)* |
+| **ชุดกรณีทดสอบที่ใช้อ้างอิง** | `TC-001`–`TC-024`, `AI-C01`, `LANG-C01`, `PERF-C01`, `OPS-C01`, `PRIV-C01`, `UX-C01`, `DATA-C01`, `GOV-C01` | `R2-02`–`R2-05` + **Regression R1 ครบชุด** + `TC-004` (Deny Voice เมื่อปิด); **`R2-01` Conditional (รันใน E3 ตามมติพัฒนา)** | `R3-01`–`R3-04` + `TC-025` (A/B/C) + SUS + **Regression R1 + R2 Planned** *(+ R2 Voice เฉพาะเมื่อเปิดใช้)* | E2E Native Mobile *(ถ้าเปิดทำ)* |
 | **เกณฑ์ปิดระยะ (Gate Exit)** | **Gate R1 (พ.ค. 70):** ฝึกข้อความ + ประเมิน + ประวัติ + DSR + Quota Colab เสถียร | **Gate R2 (ก.ค. 70):** Cloud GPU Adapter + Skill Radar + Budget + R2 Planned ผ่านเกณฑ์; *(Voice ตรวจแยกตาม **Voice Readiness Gate** และไม่บล็อกการขึ้น R3 หาก `NO-GO`)* | **Gate R3 (ก.ย. 70):** Sandbox Checkout/Webhook/Refund + Researcher Portal + จบ A/B/C & SUS | ทำเฉพาะหลังผ่าน Gate R3 และอนุมัติ |
@@ -63,6 +63,6 @@
 - **ส่วนเสริมที่มีเงื่อนไข (R2 Conditional Enhancement — Voice: `FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`):**
-  - *ไม่ผูกพันการส่งมอบโดยอัตโนมัติ;* จะเริ่มพัฒนาและเปิดใช้งานได้ **เฉพาะเมื่อผ่าน `Voice Readiness Gate` (`VG-01`–`VG-08`) และได้รับอนุมัติ (`GO` หรือ `PARTIAL GO`)** เท่านั้น
+  - เมื่อผ่าน `VG-01`–`VG-08` จึงเริ่มพัฒนาและทดสอบเฉพาะส่วนที่อนุมัติ เปิดบริการจริงได้หลังผ่าน Release Acceptance และลงนามตาม หัวข้อ 5 เท่านั้น
   - **กฎแยกเงื่อนไข `FR16`:** โหมด Text (`FR05` / Text Default) ยังคงเป็น Core Committed และพร้อมใช้งานเสมอ (Text Fallback) แม้ Voice ถูกปิดหรือเลื่อน
-  - เมื่อเปิดใช้งาน Voice: ผู้ใช้เลือก Text/Voice/Mixed (`FR16`), ตรวจสอบและยืนยันคำถอดเสียงก่อนประเมิน (`FR05-V`), นับ WPM/จังหวะหยุด/คำฟุ่มเฟือยโดย **ห้ามอนุมานบุคลิกภาพ** (`FR10` คงใน R2 Conditional Inventory ตามเดิม), และเก็บไฟล์เสียงใน **Private Object Storage (`NFR18`)** พร้อมสิทธิ์ปฏิเสธ/ลบอัตโนมัติตาม TTL (`FR05.1`)
-- **เกณฑ์ผ่าน Gate R2 (ก.ค. 2570):** ผ่าน `R2-02`–`R2-05` + **Regression R1 100%** + หลักฐานการกันงบ Cloud ไม่เกินเพดาน *(ส่วน `R2-01` และ Audio TTL Check ตรวจเฉพาะเมื่อได้รับอนุมัติ Activate Voice แล้ว; กรณี Voice `NO-GO` ให้คง `TC-004` Deny Check และเดินหน้าสู่ R3 ได้ตามปกติ)*
+  - เมื่ออนุมัติครบทั้งสี่รายการ ผู้ใช้เลือก Text/Voice/Mixed (`FR16`), ตรวจสอบและยืนยันคำถอดเสียงก่อนประเมิน (`FR05-V`), นับ WPM/จังหวะหยุด/คำฟุ่มเฟือยโดย **ห้ามอนุมานบุคลิกภาพ** (`FR10` คงใน R2 Conditional Inventory ตามเดิม), และเก็บไฟล์เสียงใน **Private Object Storage (`NFR18`)** พร้อมสิทธิ์ปฏิเสธ/ลบอัตโนมัติตาม TTL (`FR05.1`)
+- **เกณฑ์ผ่าน Gate R2 (ก.ค. 2570):** ผ่าน `R2-02`–`R2-05` + **Regression R1 100%** + หลักฐานการกันงบ Cloud ไม่เกินเพดาน *(ส่วน `R2-01` และ Audio TTL Check ทดสอบในสภาพแวดล้อมควบคุมตามขอบเขตที่ได้รับอนุมัติให้พัฒนา ก่อนเปิดบริการจริง; กรณี Voice `NO-GO` ให้คง `TC-004` Deny Check และเดินหน้าสู่ R3 ได้ตามปกติ)*
 
@@ -112,3 +112,3 @@
     GR1 -->|ไม่ผ่าน| FIX1["แก้จุดบกพร่อง R1<br/>ก่อนเปิด R2"] --> GR1
-    GR1 -.-> VRG{"Voice Readiness Gate<br/>(VG-01..VG-08)"}
+    GR1 -.->|ผ่าน| VRG{"อนุมัติพัฒนา Voice<br/>(VG-01..VG-08)"}
     VRG -.->|"GO / PARTIAL GO"| R2V["R2 Conditional Voice<br/>(FR05-V/05.1/10/16 · NFR18)"]
@@ -116,3 +116,7 @@
     R2 --> GR2{"Gate R2<br/>ก.ค. 70"}
-    R2V -.->|"เมื่อ Activated"| GR2
+    R2V --> TESTV["ทดสอบ R2-01 ตามขอบเขตที่อนุมัติ"]
+    TESTV --> RELEASE{"Release Acceptance<br/>และลงนามเปิดใช้"}
+    RELEASE -->|ผ่าน| ENABLE["เปิดเฉพาะส่วนที่ตรวจรับ"]
+    RELEASE -->|ไม่ผ่าน| HOLD["คงปิดและแก้ไข หรือขอมติเลื่อน"]
+    TESTV -.->|"แนบผลตามขอบเขตที่ยังอยู่ในรอบ"| GR2
     GR2 -->|ผ่าน| R3["R3 Billing Sandbox + พอร์ทัลวิจัย<br/>(16 ใหม่ · ก.ค. - ก.ย. 70)"]
@@ -135,3 +139,3 @@
 | **พ.ค. – มิ.ย. 2570** | พัฒนา R2 Cloud & Analytics + ประเมิน **Voice Readiness Gate** | Inference Adapter (Cloud GPU), `FR38` Monetary Budget, Skill Radar (`FR13`), `FR03/06/09/12`, UI 2 ภาษา *(+ STT `FR05-V/10` เฉพาะเมื่อผ่าน `VG-01`–`VG-08` และได้รับอนุมัติ)* |
-| **ก.ค. 2570** | บูรณาการ R2 + **Gate R2** + เริ่มวิจัย | ผ่าน `R2-02`–`05` (`+ R2-01` ถ้าเปิด Voice) + Regression R1; ตรึงชุดประเมิน Held-out และเริ่มเก็บ Blind Rating + SUS |
+| **ก.ค. 2570** | บูรณาการ R2 + **Gate R2** + เริ่มวิจัย | ผ่าน `R2-02`–`05` (`+ R2-01` ตามขอบเขตที่อนุมัติให้พัฒนา) + Regression R1; ตรึงชุดประเมิน Held-out และเริ่มเก็บ Blind Rating + SUS |
 | **ก.ค. – ส.ค. 2570** | พัฒนา R3 Sandbox & พอร์ทัลวิจัย | แพ็กเกจ (`FR19–21/30`), Checkout/Webhook/Refund Sandbox (`FR22–29/31`), Researcher Portal (`FR18/18.1/32.1`), รัน A/B/C (`TC-025`) |
@@ -163,3 +167,3 @@
 1. **Development Authorization Gate (ก่อนนำ Voice เข้า R2 Sprint):** ตรวจ 8 เกณฑ์ (`VG-01` R1 Core ผ่าน Acceptance Test, `VG-02` AI Eval ผ่านเกณฑ์คุณภาพที่อนุมัติ, `VG-03` มีหลักฐานตรวจร่วมกับผู้เชี่ยวชาญตามแผนวิจัย, `VG-04` ไม่มี Critical Defect `S1` บนระบบหลัก, `VG-05` STT ผ่านการประเมินความเป็นไปได้ TH/EN/ศัพท์เทคนิค, `VG-06` มีมาตรการ Security/Privacy/Audio Retention/Deletion, `VG-07` มีเวลา บุคลากร งบ และโครงสร้างพื้นฐานพอ, `VG-08` ได้รับอนุมัติอย่างเป็นทางการ)
-2. **Release Acceptance Gate (ก่อนเปิดให้ผู้ใช้ใช้งาน Voice จริง):** ผ่าน `R2-01` ครบชุด, ยืนยัน Audio ACL/TTL Deletion (`FR05.1`, `NFR18`), ผ่าน 100% R1 Text Regression, ผ่าน `FR38` Cloud Budget Guard และได้รับ Release Sign-off
+2. **Release Acceptance Gate (ก่อนเปิดให้ผู้ใช้ใช้งาน Voice จริง):** ผ่าน `R2-01` ครบตามขอบเขตที่ขอเปิดและตรวจการปฏิเสธส่วนที่ปิด, ยืนยัน Audio ACL/TTL Deletion (`FR05.1`, `NFR18`), ผ่าน 100% R1 Text Regression, ผ่าน `FR38` Cloud Budget Guard และได้รับ Release Sign-off
 - **ผลตัดสิน Gate:** **`GO`** (เข้าพัฒนา R2) · **`NO-GO`** (เลื่อน Voice ไป Future Release โดยดำเนินงานหลักต่อ) · **`PARTIAL GO`** (เปิดเฉพาะส่วนย่อยพร้อมระบุ Requirements, Dependencies, Security และ Acceptance Criteria ครบถ้วนและได้รับอนุมัติ)
--- ก่อนทวน/07_CR001_CANDIDATE_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทวน/07_CR001_CANDIDATE_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md
@@ -42,3 +42,3 @@
 
-1. **Text-First Research Boundary:** งานวิจัยหลักของโครงงาน (`RQ1–RQ3`) ยึดคำตอบข้อความเป็นข้อมูลนำเข้ามาตรฐาน ระบบเสียง (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed]`) และ Speech-to-Text (STT) เป็น `R2 Conditional Enhancement` ที่ **ไม่เป็นเงื่อนไขบังคับต่อความสำเร็จของงานวิจัยหลัก** หาก Voice ไม่ผ่าน `Voice Readiness Gate` (`NO-GO`) และถูกเลื่อนไป Future Release เกณฑ์สำเร็จของ `RQ1–RQ3` ยังคงสมบูรณ์ 100%
+1. **Text-First Research Boundary:** งานวิจัยหลักของโครงงาน (`RQ1–RQ3`) ยึดคำตอบข้อความเป็นข้อมูลนำเข้ามาตรฐาน ระบบเสียง (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed]`) และ Speech-to-Text (STT) เป็น `R2 Conditional Enhancement` ที่ **ไม่เป็นเงื่อนไขบังคับต่อความสำเร็จของงานวิจัยหลัก** หาก Voice ไม่ผ่าน `Voice Readiness Gate` (`NO-GO`) และถูกเลื่อนไป Future Release ให้ประเมิน `RQ1–RQ3` ด้วยเกณฑ์และหลักฐานข้อความตามแผนเดิม ผลสำเร็จต้องสรุปจากข้อมูลที่เก็บจริง
 2. **STT-related Threats to Validity:** หากเปิดทดลอง Voice ใน R2 คำถอดเสียงจาก STT (โดยเฉพาะคำตอบภาษาไทยผสมศัพท์เทคนิคภาษาอังกฤษ) อาจมีความคลาดเคลื่อน (Substitution/Deletion/Insertion) ซึ่งส่งผลต่อความหมายของคำตอบก่อนเข้าสู่รูบริก 5 มิติ จึงเป็นตัวแปรแทรกซ้อนทางความตรง (Internal/Construct Validity Threat) ที่ต้องควบคุมด้วยการบังคับ `Transcript Confirmation` (`FR05-V`) และรายงานแยกต่างหาก
@@ -237,3 +237,3 @@
 | **2. การนำคำตอบเข้างานวิจัย A/B/C & ประเมินคุณภาพ** | **Opt-in แยกต่างหากโดยสมัครใจ** (ค่าปริยายเป็น `false`) + เอกสารชี้แจงที่สถาบันอนุมัติ (`AOD-07`) | **ต้องใช้งานแอปฝึกสัมภาษณ์ได้ตามปกติ** โดยระบบไม่คัดลอกคำตอบเข้าชุดพัฒนา/ประเมินวิจัย |
-| **2.1 ความยินยอมเก็บไฟล์เสียง (`FR05.1` — `R2 Conditional`)** | Opt-in แยกต่างหากเฉพาะเมื่อเปิดใช้ R2 Voice + ผ่านเกณฑ์ `VG-06` & `AOD-07` | ลบไฟล์เสียงดิบอัตโนมัติหลังถอดความ/ครบ TTL โดยยังฝึกข้อความ (`Text Fallback`) และฝึกเสียงแบบไม่เก็บไฟล์ได้ |
+| **2.1 ความยินยอมเก็บไฟล์เสียง (`FR05.1` — `R2 Conditional`)** | แยกการอนุญาตประมวลผลเสียงออกจากการเลือกเก็บไฟล์ต่อ การนำข้อมูลไปวิจัยต้องผ่านเงื่อนไขของโครงการวิจัยและ `AOD-07` แยกต่างหาก | หากไม่เลือกเก็บ ให้ลบเสียงหลังประมวลผลโดยไม่รอการยืนยันข้อความ หากเลือกเก็บ ให้จำกัดสิทธิ์และลบตามอายุที่อนุมัติ ผู้ใช้ยังเลือกพิมพ์ได้ |
 | **3. การยินยอมให้องค์กร/ผู้วิจัยติดต่อ (`FR18` — R3)** | Opt-in เฉพาะการติดต่อใน R3 แยกจากสิทธิ์วิจัย | ไม่แสดงข้อมูลติดต่อในพอร์ทัล `FR18.1` และไม่กระทบสิทธิ์การฝึกหรือวิจัยเดิม |
--- ก่อนทวน/07_CR001_CANDIDATE_TH/InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทวน/07_CR001_CANDIDATE_TH/InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md
@@ -28,3 +28,3 @@
 
-โครงสร้างและลำดับหัวข้ออ้างจาก [SRS ฉบับ v1.2 (PDF)](../../../docs-interviex/03_SRS_Requirements/v1.1_approved/InterviewX_SRS_v1.2_FINAL_TH%20.pdf) รวมถึงหัวข้อ 3.3 ที่ปรากฏในเนื้อหาของ PDF เนื้อหาและสถานะการอนุมัติยึดชุด v1.4 FINAL (Ready for Sign-off) ข้อกำหนดหรือมติย้อนหลังที่นำมาอ้างกำกับระยะและที่มาไว้ ส่วนรายละเอียดที่ยังไม่มีในฉบับนี้ให้ใช้เอกสารอ้างอิงตามหัวข้อนั้น
+โครงสร้างและลำดับหัวข้ออ้างจาก [SRS ฉบับ v1.2 (PDF)](../../../docs-interviex/03_SRS_Requirements/v1.1_approved/InterviewX_SRS_v1.2_FINAL_TH%20.pdf) รวมถึงหัวข้อ 3.3 ที่ปรากฏในเนื้อหาของ PDF ฐาน v1.4 ได้รับการรับรองจากทีมเมื่อ 27 ธ.ค. 2569 ข้อความ PENDING TEAM APPROVAL หรือ TEAM DECIDED ที่คงอยู่ในตารางเดิมเป็นประวัติระดับแถว สำหรับมติปัจจุบันให้ดูเอกสารกำกับรุ่น ส่วนการเปลี่ยนแปลงตาม CR-001 ยังรอลงนาม ข้อกำหนดหรือมติย้อนหลังที่นำมาอ้างกำกับระยะและที่มาไว้ ส่วนรายละเอียดที่ยังไม่มีในฉบับนี้ให้ใช้เอกสารอ้างอิงตามหัวข้อนั้น
 
@@ -164,3 +164,3 @@
 | **Gate R1** (ม.ค. – พ.ค. 70) | พัฒนาและทดสอบแกนหลัก R1 (17 รหัส) บน Responsive Web + Colab/ngrok + Quota Guard (`FR38` R1) | ผ่าน `TC-001`–`024`, `AI-C01`, `PRIV-C01`, `GOV-C01`, `OPS-C01` และปิดช่องโหว่ IDOR/RBAC/Outbox ครบ |
-| **Gate R2** (พ.ค. – ก.ค. 70) | ย้ายสู่ Cloud GPU (`FR38` Cloud Budget), พัฒนา R2 Planned (จับเวลา, Skill Radar, `UC01`, Admin/Bilingual UI) และประเมิน **Voice Readiness Gate (`VG-01`–`VG-08`)** ก่อนเปิดพัฒนา/ใช้งานเสียง | ผ่านการตรวจ Latency/Budget บน Cloud, WCAG 2.2 AA ตัวจับเวลา, Regression R1 100%, และ `TC-004` Deny Voice *(ตรวจ pipeline STT เฉพาะเมื่อ Voice ได้รับอนุมัติ Activate; หาก `NO-GO` ให้เลื่อน Voice ไป Future โดยไม่บล็อก R3)* |
+| **Gate R2** (พ.ค. – ก.ค. 70) | ย้ายสู่ Cloud GPU (`FR38` Cloud Budget), พัฒนา R2 Planned (จับเวลา, Skill Radar, `UC01`, Admin/Bilingual UI) และประเมิน **Voice Readiness Gate (`VG-01`–`VG-08`)** ก่อนเริ่มพัฒนาเสียง แล้วตรวจรับแยกก่อนเปิดบริการ | ผ่านการตรวจ Latency/Budget บน Cloud, WCAG 2.2 AA ตัวจับเวลา, Regression R1 100%, และ `TC-004` Deny Voice *(ตรวจ STT บนระบบทดสอบเฉพาะขอบเขตที่ได้รับอนุมัติให้พัฒนา; หาก `NO-GO` ให้เลื่อน Voice ไป Future โดยไม่บล็อก R3)* |
 | **Gate R3** (ก.ค. – ก.ย. 70) | พัฒนา Payment Gateway Sandbox (`FR19–31`) และ Researcher Portal (`FR18/18.1/32.1`) ควบคู่กับงานทดลอง AI (A/B/C) & SUS | ผ่านทดสอบ Webhook Idempotency, การแยกสิทธิ์คืนเงิน, Audit การส่งออกวิจัย, และครบผลทดลอง A/B/C + SUS |
@@ -265,3 +265,3 @@
 
-หัวข้อนี้ครอบคลุมฟีเจอร์ระยะ **R2 ในแผนส่งมอบ 1 ปี** (พัฒนาต่อจาก Gate R1 ช่วง พ.ค.–ก.ค. 2570) รวม 9 รหัสใหม่ โดยแยกเป็น **R2 Planned Enhancement 5 รหัส** (`FR03, FR06, FR09, FR12, FR13`) พร้อมการย้ายสู่ Cloud GPU, `UC01` Guest Trial, UI 2 ภาษา, และ Admin CMS/Appeal Queue UIs และ **R2 Conditional Enhancement — Voice 4 รหัส** (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed]`) ภายใต้ **`CR-001` (`Text-First, Voice-Ready`)** ซึ่งจะเริ่มพัฒนาและเปิดใช้งานเฉพาะเมื่อผ่าน **`Voice Readiness Gate` (`VG-01`–`VG-08`)** และได้รับอนุมัติเท่านั้น (คง **`FR15-M` Native Mobile Stretch Bonus** นอกข้อผูกพันหลัก 1 ปีตามมติ `OD-02` แทนที่ `D-M01`)
+หัวข้อนี้ครอบคลุมฟีเจอร์ระยะ **R2 ในแผนส่งมอบ 1 ปี** (พัฒนาต่อจาก Gate R1 ช่วง พ.ค.–ก.ค. 2570) รวม 9 รหัสใหม่ โดยแยกเป็น **R2 Planned Enhancement 5 รหัส** (`FR03, FR06, FR09, FR12, FR13`) พร้อมการย้ายสู่ Cloud GPU, `UC01` Guest Trial, UI 2 ภาษา, และ Admin CMS/Appeal Queue UIs และ **R2 Conditional Enhancement — Voice 4 รหัส** (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed]`) ภายใต้ **`CR-001` (`Text-First, Voice-Ready`)** ทีมต้องผ่านด่านพัฒนา (`VG-01`–`VG-08`) ก่อนเริ่มงานเสียง แล้วทดสอบใน E3 และผ่าน Release Acceptance ก่อนเปิดบริการจริง (คง **`FR15-M` Native Mobile Stretch Bonus** นอกข้อผูกพันหลัก 1 ปีตามมติ `OD-02` แทนที่ `D-M01`)
 
@@ -270,4 +270,4 @@
 | `FR03` | R2 — Planned Enhancement | การเพิ่มระดับความยากใน R2 (ต่อจากระดับพื้นฐานใน R1) ต้องตรวจเนื้อหาและรูบริกแยกแต่ละระดับก่อนอนุมัติเผยแพร่ | OD-08 กำหนดให้ตรวจสอบเนื้อหาแต่ละระดับก่อนเผยแพร่ | TEAM DECIDED / READY FOR SIGN-OFF |
-| `FR05-V` | **R2 — Conditional Enhancement (Voice · CR-001)** | [คำตอบเสียงและ STT] บันทึกเสียงและแปลงเป็นข้อความ โดยผู้ใช้ตรวจและแก้ข้อความถอดเสียงได้ *(เปิดพัฒนา/ใช้งานเฉพาะเมื่อผ่าน Voice Readiness Gate `VG-01`–`VG-08`)* | ตรวจรูปแบบไฟล์เสียงที่ STT รองรับ, Transcript Confirmation, Text Fallback และสิทธิ์ (`R2-01` เมื่อ Activate / `TC-004` Deny เมื่อปิด) | CR-001 CANDIDATE — PENDING SIGN-OFF |
-| `FR05.1` | **R2 — Conditional Enhancement (Voice · CR-001)** | [ทางเลือกเก็บไฟล์เสียง] ขอความยินยอมแยกสำหรับรักษาไฟล์เสียงหลังประมวลผล *(เปิดพัฒนา/ใช้งานเฉพาะเมื่อผ่าน Voice Readiness Gate `VG-01`–`VG-08`)* | ตรวจทางเลือกการเก็บเสียงและการลบถาวรตาม TTL (`R2-01` เมื่อ Activate / `TC-004` Deny เมื่อปิด) | CR-001 CANDIDATE — PENDING SIGN-OFF |
+| `FR05-V` | **R2 — Conditional Enhancement (Voice · CR-001)** | [คำตอบเสียงและ STT] บันทึกเสียงและแปลงเป็นข้อความ โดยผู้ใช้ตรวจและแก้ข้อความถอดเสียงได้ *(เริ่มพัฒนาเมื่อผ่าน `VG-01`–`VG-08` และเปิดจริงหลังผ่าน Release Acceptance)* | ตรวจรูปแบบไฟล์เสียงที่ STT รองรับ, Transcript Confirmation, Text Fallback และสิทธิ์ (`R2-01` ใน E3 ตามมติพัฒนา / `TC-004` Deny เมื่อปิด) | CR-001 CANDIDATE — PENDING SIGN-OFF |
+| `FR05.1` | **R2 — Conditional Enhancement (Voice · CR-001)** | [ทางเลือกเก็บไฟล์เสียง] ขอความยินยอมแยกสำหรับรักษาไฟล์เสียงหลังประมวลผล *(เริ่มพัฒนาเมื่อผ่าน `VG-01`–`VG-08` และเปิดจริงหลังผ่าน Release Acceptance)* | ตรวจทางเลือกการเก็บเสียงและการลบถาวรตาม TTL (`R2-01` ใน E3 ตามมติพัฒนา / `TC-004` Deny เมื่อปิด) | CR-001 CANDIDATE — PENDING SIGN-OFF |
 | `FR06` | R2 — Planned Enhancement | [การฝึกจับเวลา] เปิดใช้งานใน R2 หลังจาก R1 Core และความสามารถในการเข้าถึงผ่านเกณฑ์ Gate R1 | OD-07 ย้ายตัวจับเวลาไป R2 (ตรวจ Accessibility ตัวจับเวลา) | TEAM DECIDED / READY FOR SIGN-OFF |
@@ -275,6 +275,6 @@
 | `FR09` | R2 — Planned Enhancement | [ข้อมูลป้อนกลับภาษาอังกฤษ] วิเคราะห์ไวยากรณ์แยกจากคะแนนเนื้อหา | กำหนดขอบเขตภาษาในการสอนภาษาอังกฤษขั้นสูง | TEAM DECIDED / READY FOR SIGN-OFF |
-| `FR10` | **R2 — Conditional Enhancement (Voice · CR-001)** | [ตัวชี้วัดการพูดที่สังเกตได้] วิเคราะห์ความเร็ว การหยุดพูด และคำฟุ่มเฟือย *(คงรายละเอียด Speech Metrics ใน R2 Conditional Inventory ตามเดิมใน `CR-001`; เปิดใช้เมื่อผ่าน Voice Readiness Gate)* | ตรวจตัวชี้วัดการพูดที่สังเกตได้โดยไม่อนุมานบุคลิกภาพ (`R2-01` เมื่อ Activate) | CR-001 CANDIDATE — PENDING SIGN-OFF |
+| `FR10` | **R2 — Conditional Enhancement (Voice · CR-001)** | [ตัวชี้วัดการพูดที่สังเกตได้] วิเคราะห์ความเร็ว การหยุดพูด และคำฟุ่มเฟือย *(คงรายละเอียด Speech Metrics ใน R2 Conditional Inventory ตามเดิมใน `CR-001`; เปิดใช้เมื่อผ่าน Voice Readiness Gate)* | ตรวจตัวชี้วัดการพูดที่สังเกตได้โดยไม่อนุมานบุคลิกภาพ (`R2-01` ใน E3 ตามมติพัฒนา) | CR-001 CANDIDATE — PENDING SIGN-OFF |
 | `FR12` | R2 — Planned Enhancement | [แนวทางตัวอย่างคำตอบ] แสดงตัวอย่างคำตอบที่มนุษย์ทบทวนและอนุมัติแล้วใน R2 | ใช้ตัวอย่างคำตอบที่ผู้เชี่ยวชาญทบทวนและอนุมัติเมื่อเปิดใน R2 | TEAM DECIDED / READY FOR SIGN-OFF |
 | `FR13` | R2 — Planned Enhancement | สรุปความก้าวหน้า, Skill Radar 5 มิติ และการวิเคราะห์พัฒนาการใน R2 (ต่อจากประวัติพื้นฐาน FR14 ใน R1) | ตรวจการสรุป Skill Radar และแนวโน้มคะแนนจากประวัติที่อนุมัติ | TEAM DECIDED / READY FOR SIGN-OFF |
-| `FR16` | **R2 — Conditional Enhancement (Voice/Mixed · CR-001) / Core Text Preserved** | [เลือกรูปแบบฝึก] เลือก Text, Voice หรือ Mixed *(Split Rule: โหมด **Text** คงเป็น Core Committed ตาม `FR05` และเปิดใช้เสมอ; เฉพาะการสลับสู่ **Voice และ Mixed Mode** เป็น R2 Conditional Enhancement ภายใต้ Voice Readiness Gate)* | ตรวจโหมด Text ทำงานได้เสมอ (`FR05`), ปฏิเสธ Voice/Mixed เมื่อยังไม่ Activate (`TC-004`), และตรวจสลับโหมดเมื่อ Activate (`R2-01`) | CR-001 CANDIDATE — PENDING SIGN-OFF |
+| `FR16` | **R2 — Conditional Enhancement (Voice/Mixed · CR-001) / Core Text Preserved** | [เลือกรูปแบบฝึก] เลือก Text, Voice หรือ Mixed *(Split Rule: โหมด **Text** คงเป็น Core Committed ตาม `FR05` และเปิดใช้เสมอ; เฉพาะการสลับสู่ **Voice และ Mixed Mode** เป็น R2 Conditional Enhancement ภายใต้ Voice Readiness Gate)* | ตรวจโหมด Text ทำงานได้เสมอ (`FR05`), ปฏิเสธ Voice/Mixed เมื่อยังไม่ Activate (`TC-004`), และตรวจสลับโหมดใน E3 ตามมติพัฒนา (`R2-01`) | CR-001 CANDIDATE — PENDING SIGN-OFF |
 | `FR15-M` | ส่วนเสริม Stretch Bonus / นอกข้อผูกพันหลัก 1 ปี (`OD-02` แทนที่ `D-M01`) | เลื่อนพัฒนา Native Mobile ออกจากข้อผูกพันหลัก 1 ปี (R1–R3) เป็น Stretch Bonus (ทำต่อเฉพาะเมื่อ R1–R3 และวิจัยเสร็จและเหลือเวลา ใช้ Shared REST API สำหรับ Registered User) | การเปิดพัฒนา Native ต้องผ่าน Gate R1–R3 และบล็อก Admin บน Mobile (`OD-02`) | TEAM DECIDED / READY FOR SIGN-OFF |
@@ -285,3 +285,3 @@
 |---|---|
-| `FR05-V/05.1/10/16` (`R2 Conditional Voice` — เปิดใช้เฉพาะเมื่อผ่าน `VG-01`–`VG-08`) | **ก่อน Activate / กรณี `NO-GO`:** ปิด Endpoint เสียงด้วย Feature Flag (`Deny by Default`) และคงโหมดข้อความ (`Text Fallback`) ไว้ 100%; **เมื่อผ่าน Gate (`GO`/`PARTIAL GO`):** ตรวจนามสกุลและขนาดไฟล์เสียงฝั่ง Core (เช่น `webm/wav/mp3` ภายใต้เพดานที่กำหนด) ก่อนส่ง FastAPI STT; **บังคับขั้นตอนผู้ใช้ตรวจและแก้ข้อความถอดเสียงก่อนกดส่งประเมิน**; โดยค่าปริยายลบไฟล์เสียงดิบหลังถอดเสียงเสร็จ เว้นแต่ผู้ใช้อนุญาต Opt-in ตาม `FR05.1`; รายงานความเร็วพูด (WPM), ช่วงเงียบ (Pauses) และคำฟุ่มเฟือยแยกจากคะแนนเนื้อหา |
+| `FR05-V/05.1/10/16` (`R2 Conditional Voice` — เปิดจริงหลังผ่าน Release Acceptance) | **ก่อน Activate / กรณี `NO-GO`:** ปิด Endpoint เสียงด้วย Feature Flag (`Deny by Default`) และคงโหมดข้อความ (`Text Fallback`) ไว้ 100%; **เมื่อเปิดใช้ตามขอบเขตที่ตรวจรับแล้ว:** ตรวจนามสกุลและขนาดไฟล์เสียงฝั่ง Core (เช่น `webm/wav/mp3` ภายใต้เพดานที่กำหนด) ก่อนส่ง FastAPI STT; **ให้ผู้ใช้ตรวจ แก้ได้ตามต้องการ และยืนยันข้อความก่อนส่งประเมิน**; โดยค่าปริยายลบไฟล์เสียงดิบหลังถอดเสียงเสร็จ เว้นแต่ผู้ใช้อนุญาต Opt-in ตาม `FR05.1`; เฉพาะเมื่อเปิด FR10 จึงรายงานความเร็วพูด (WPM), ช่วงเงียบ (Pauses) และคำฟุ่มเฟือยแยกจากคะแนนเนื้อหา |
 | `FR06` (Timed Mode) | คำนวณกำหนดเวลาฝั่งเซิร์ฟเวอร์ (Server-synced Deadline) พร้อมแจ้งเตือนที่เป็นมิตรต่อโปรแกรมอ่านหน้าจอ (WCAG 2.2 AA `aria-live`) และรองรับการต่อเวลาหรือบันทึกอัตโนมัติเมื่อเครือข่ายสะดุด |
@@ -372,3 +372,3 @@
 | UC04 | ฝึกสัมภาษณ์แบบข้อความ | Registered User | R1 — FR04, FR05, FR33, FR37 |
-| UC05 | ฝึกสัมภาษณ์ด้วยเสียง *(Conditional)* | Registered User | **R2 Conditional (`CR-001`)** — `FR05-V, FR05.1, FR10, FR16(Voice/Mixed)` *(เปิดใช้เมื่อผ่าน Voice Readiness Gate `VG-01`–`VG-08`)* |
+| UC05 | ฝึกสัมภาษณ์ด้วยเสียง *(Conditional)* | Registered User | **R2 Conditional (`CR-001`)** — `FR05-V, FR05.1, FR10, FR16(Voice/Mixed)` *(เปิดหลังผ่าน Release Acceptance เท่านั้น)* |
 | UC06 | ดูผลการประเมินรูบริกและข้อมูลป้อนกลับ | Registered User | R1 — FR08, FR11 |
@@ -390,3 +390,3 @@
 | **UC04** *(R1)* | ผู้ใช้ยืนยันตัวตนและเลือกประเภทคำถามที่เผยแพร่แล้ว | เปิดเซสชัน (พร้อมกันซ้ำพื้นฐาน `FR07`), บันทึกร่างอัตโนมัติ, ปฏิเสธคำตอบว่าง, ส่งคำขอด้วย Idempotency Key และ Core สร้างงาน + Outbox ในธุรกรรมเดียว | งานและ outbox สอดคล้องกัน กู้ร่างหรือจัดการความล้มเหลวได้ตามเงื่อนไข ดู `TC-006–010`, `TC-017` |
-| **UC05** *(R2 Conditional — `CR-001`)* | ระบบผ่าน **`Voice Readiness Gate` (`VG-01`–`VG-08`)** และเปิด Feature Flag แล้ว; ผู้ใช้ยืนยันตัวตน, เลือกโหมด Voice/Mixed และอนุญาตไมโครโฟน *(หากยังไม่เปิดใช้ เส้นทางเสียงถูกปฏิเสธและใช้ Text Fallback `UC04`)* | อัดเสียงอัปโหลดให้ Core ตรวจ MIME/ขนาด, FastAPI ถอดเสียงและคำนวณตัวชี้วัดการพูด, **ผู้ใช้ตรวจแก้ข้อความถอดเสียง** แล้วส่งเข้า Worker; หากไม่ Opt-in (`FR05.1`) ระบบลบไฟล์เสียงดิบหลังเสร็จ | ข้อความถอดเสียงผ่านการยืนยันจากผู้ใช้ก่อนประเมิน, วัดความเร็วพูด/หยุด/คำฟุ่มเฟือย, จัดการไฟล์เสียงตามความยินยอม |
+| **UC05** *(R2 Conditional — `CR-001`)* | เปิดใช้เฉพาะโหมดที่ผ่าน Release Acceptance และเปิดสวิตช์แล้ว ผู้ใช้ลงทะเบียนและอนุญาตไมโครโฟน หากโหมดปิด ให้ปฏิเสธและกลับไป `UC04` | ตรวจสิทธิ์และไฟล์ก่อนถอดเสียง ผู้ใช้ตรวจ แก้ได้ และยืนยันก่อนส่งประเมิน หากถอดไม่ได้ให้พิมพ์ต่อได้ ลบเสียงหลังประมวลผลหากไม่ได้เลือกเก็บ | ประเมินเฉพาะข้อความที่ยืนยัน แสดงตัวชี้วัดการพูดเมื่ออนุมัติ `FR10` เท่านั้น การเก็บเสียงต้องมีความยินยอมแยกและวันหมดอายุ |
 | **UC06/07** *(R1–R2)* | เซสชัน ผล และประวัติเป็นของผู้ใช้ | อ่านสถานะ คะแนน 0–100 (หรือ `null` + เหตุผล) และหลักฐานอ้างอิง; ดู กรอง นำรายการออกจากมุมมอง และส่งออกผ่าน FR35; ใน R2 ดู Skill Radar 5 มิติและพัฒนาการ (`FR13`) | ปฏิเสธผลของผู้อื่น; ไม่นำผล `null` มาเฉลี่ยใน Skill Radar ดู `TC-003/004/011/013/018/020` |
@@ -430,3 +430,3 @@
 
-แผนภาพแสดงลำดับการทำงานเฉพาะเมื่อระบบเสียงผ่าน **`Voice Readiness Gate` (`VG-01`–`VG-08`)** และได้รับอนุมัติเปิดใช้งานในระยะ R2 (คงข้อกำหนดบังคับให้ผู้ใช้ตรวจสอบและแก้ไขข้อความถอดเสียงก่อนประเมิน, ลบทิ้งไฟล์เสียงดิบเมื่อไม่ยินยอม `FR05.1`, และรักษา Text Fallback ใน 3.7.1) ทั้งนี้ D11 ต้นทางคงไว้เป็นอ้างอิงย้อนหลัง
+แผนภาพนี้แสดง UC05 เมื่อผ่านการตรวจรับก่อนเปิดใช้แล้ว ด่าน `VG-01`–`VG-08` อนุญาตเฉพาะการพัฒนาและการทดสอบในสภาพแวดล้อมควบคุม การให้สิทธิ์ใช้ไมโครโฟนไม่ครอบคลุมการเก็บไฟล์ต่อหลังประมวลผล การลบไฟล์ต้องดำเนินต่อแม้ผู้ใช้ปิดหน้าก่อนยืนยัน ดูทางเลือกข้อความใน หัวข้อ 3.7.1 และวงจรไฟล์ใน [ภาพ 7.1](./InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md#fig-7-1)
 
@@ -436,18 +436,43 @@
   participant C as NestJS Core
-  participant A as FastAPI STT & Speech Metrics
-  participant P as Core PostgreSQL & Object Store
+  participant A as FastAPI
+  participant O as Private Object Store
+  participant P as Core PostgreSQL
   participant B as NestJS Worker
-  participant L as "Typhoon 2 (R2 Cloud GPU)"
-  W->>C: อัปโหลดไฟล์เสียง (โหมด Voice/Mixed, FR05-V/16)
-  C->>C: ตรวจสิทธิ์, MIME Type และเพดานขนาดไฟล์
-  C->>A: ส่งเสียงให้ถอดข้อความและวัด WPM/Pauses/Fillers (FR10)
-  A-->>C: คืนค่า transcript_raw + speech_metrics
-  C-->>W: แสดงข้อความถอดเสียงให้ผู้ใช้ตรวจและแก้ไข
-  W->>C: ยืนยันส่ง transcript_edited + Idempotency Key
-  C->>P: บันทึกคำตอบ/ตัวชี้วัด/Outbox ในธุรกรรมเดียว และลบเสียงดิบเว้นแต่ Opt-in (FR05.1)
-  B->>P: จองงบ Cloud Monetary Budget (FR38 R2)
-  B->>A: ส่งข้อความให้ Cloud Typhoon 2 ประเมินตามรูบริก (FR08/11)
-  A->>L: ประเมินคำตอบ (แยกไวยากรณ์อังกฤษ FR09 หากเลือกชั้นภาษา)
-  L-->>A: คืนผล Schema ที่ตรวจแล้ว
-  B->>P: บันทึกผลประเมินและกระทบยอด Cloud Billing Ledger
+  participant L as Typhoon 2 (R2 Cloud GPU)
+  W->>C: ขอใช้โหมดเสียงและแจ้งทางเลือกเก็บไฟล์
+  C->>C: ตรวจสิทธิ์ โหมด สวิตช์ และเจ้าของเซสชัน
+  break ไม่อนุญาต
+    C-->>W: ปฏิเสธและเสนอ Text
+  end
+  W->>C: ส่งเสียง
+  C->>C: ตรวจชนิดและขนาดไฟล์ก่อนประมวลผล
+  C->>O: จัดเก็บชั่วคราวและติดตามการลบ
+  C->>A: ถอดเสียงและคำนวณตัวชี้วัดเฉพาะเมื่อเปิด FR10
+  A-->>C: ส่งผลหรือแจ้งข้อผิดพลาด
+  alt เลือกเก็บต่อและมีสิทธิ์
+    C->>O: จำกัดสิทธิ์และกำหนดวันหมดอายุ
+  else ไม่เก็บต่อ
+    C->>O: ลบเสียงและติดตามผลโดยไม่รอผู้ใช้ยืนยัน
+  end
+  alt ถอดไม่ได้หรือหมดเวลา
+    C-->>W: กลับไปพิมพ์ตาม UC04
+  else ได้ข้อความและคำถามยังรอคำตอบ
+    C-->>W: ให้ตรวจและแก้ได้
+    opt ผู้ใช้ยืนยัน
+      W->>C: ส่งข้อความที่ยืนยันและ Idempotency Key
+      C->>P: ตรวจการส่งซ้ำ บันทึกคำตอบใหม่และ Outbox ในธุรกรรมเดียว
+      opt งานใหม่เท่านั้น
+        B->>P: จองงบ FR38
+        alt งบเพียงพอ
+          B->>A: ประเมินข้อความตามรูบริก
+          A->>L: ส่งข้อความที่ยืนยัน
+          L-->>A: คืนผลประเมิน
+          A-->>B: คืนผลที่ตรวจโครงสร้างแล้ว
+          B->>P: บันทึกผลและกระทบยอดงบ
+        else งบไม่พอ
+          B->>P: บันทึกเหตุที่ระงับการเรียกโมเดล
+        end
+      end
+    end
+  end
 ```
@@ -527,3 +552,3 @@
 | R1 Responsive Web รวมเบราว์เซอร์มือถือ | Guest อ่านหน้าสาธารณะ สมัครหรือเข้าสู่ระบบ Registered User ฝึกข้อความและดูข้อมูลตนเอง System Admin ดำเนินงานตามสิทธิ์รายกระทำ | ใช้การตรวจสิทธิ์จากเซิร์ฟเวอร์ Finance Admin และ Researcher ไม่มีสิทธิ์ผู้ดูแลใน R1 |
-| R2 เว็บและเสียง *(Conditional)* | Guest ทดลองในขอบเขต UC01 ภายใต้โควตา; สมาชิกเลือกจับเวลา/หลายระดับ/Radar *(และเลือกโหมด Voice/เสียงเมื่อผ่าน Voice Readiness Gate)* | แยกประวัติของสมาชิกจากการทดลอง; ห้ามเปิดสิทธิ์ Voice/Finance/Researcher เมื่อยังไม่ผ่านเงื่อนไข |
+| R2 เว็บและเสียง *(Conditional)* | Guest ทดลองในขอบเขต UC01 ภายใต้โควตา; สมาชิกเลือกจับเวลา/หลายระดับ/Radar *(และเลือกเฉพาะโหมดเสียงที่ผ่านการตรวจรับแล้ว)* | แยกประวัติของสมาชิกจากการทดลอง; ห้ามเปิดสิทธิ์ Voice/Finance/Researcher เมื่อยังไม่ผ่านเงื่อนไข |
 | Native Mobile | เลื่อนพัฒนาออกจาก R1–R3 เป็นส่วนเสริม/งานอนาคตตามมติ `OD-02` แทนที่ `D-M01` | รายละเอียดการอนุญาตและกรณีทดสอบ Native แยกจากการยอมรับ R1 |
@@ -532,2 +557,4 @@
 แผ่น `REVISED_RBAC_V1_4` ใน [สมุดงาน FR/NFR/RBAC](InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) ระบุเมทริกซ์สิทธิ์ครบ 33 แถว แยกการอนุญาตตามบทบาทและเงื่อนไขรายข้อกำหนด
+
+**วิธีอ่านแถว 14, 15, 20 และ 26 ของ RBAC** ข้อความ “เปิดสิทธิ์ตามบทบาท” ต้องอ่านร่วมกับ UC05 และขอบเขตที่ตรวจรับ การอนุมัติพัฒนาอย่างเดียวไม่ให้สิทธิ์ใช้งานจริง เมื่อเปิดฟังก์ชันแล้วให้ตรวจบทบาท Registered User และความเป็นเจ้าของเซสชันทุกครั้ง Guest ใน UC01 ไม่มีสิทธิ์ UC05 บทบาท Researcher, Finance Admin และ System Admin ไม่ให้สิทธิ์ฝึกเสียงหรือเข้าถึงไฟล์ผู้อื่นโดยอัตโนมัติ คอลัมน์ F26 ยังคงให้ฝึก Text ได้ตาม FR05
 
@@ -633,3 +660,3 @@
 | Profile / Settings / Privacy & DSR | R1 | กิติกร *(ใต้สมหมาย)* | Registered User | ล็อกบริบทระดับฝึกงานวิศวกรซอฟต์แวร์, สวิตช์ถอนความยินยอมวิจัยแยกชัด, ติดตามสถานะ DSR (`FR17/35`) |
-| Dashboard / Session Setup | R1 | สมหมาย *(จิรเมธเชื่อม API)* | Registered User | เลือกประเภทคำถาม 4 กลุ่ม; R2 เพิ่มตัวเลือกระดับ (`FR03`), จับเวลา (`FR06`) และโหมด Text/Voice (`FR16`) |
+| Dashboard / Session Setup | R1 | สมหมาย *(จิรเมธเชื่อม API)* | Registered User | เลือกประเภทคำถาม 4 กลุ่ม; R2 เพิ่มตัวเลือกระดับ (`FR03`), จับเวลา (`FR06`) และโหมด Voice/Mixed เฉพาะส่วนที่ผ่านการตรวจรับ (`FR16`) |
 | Interview Room & Draft Autosave | R1–R2 | สมหมาย *(จิรเมธเชื่อม API)* | Registered User | บันทึกร่างอัตโนมัติ, กันกดส่งซ้ำ, สถานะ Waiting/Retrying/Completed; R2 เพิ่มตัวอัดเสียง + ช่องแก้คำถอดเสียง + ตัวจับเวลา `aria-live` |
@@ -740,3 +767,3 @@
 | `NFR17` | R3 | [ความเป็นส่วนตัวในการวิจัย] คุ้มครองข้อมูลส่วนบุคคลในการวิจัย ขอบเขตแพลตฟอร์ม: การสืบค้นและส่งออกชุดข้อมูลวิจัยด้วย Differential Privacy จำกัดเฉพาะเว็บเพื่อความมั่นคงปลอดภัย (NFR17) | ตรวจสิทธิ์ตามโครงการ ตรวจแฟ้มก่อนส่งออก หากใช้ Differential Privacy ต้องระบุวิธี พารามิเตอร์ และหลักฐานการทดสอบก่อนอ้างผลการคุ้มครอง | PENDING TEAM APPROVAL |
-| `NFR18` | **R2 — Conditional Enhancement (Voice · CR-001)** | [การแยกข้อมูลเสียง] แยกและควบคุมการเข้าถึงเสียง ขอบเขตแพลตฟอร์ม: Private Object Storage ปิดกั้น Researcher จากการดาวน์โหลดเสียงดิบในทุกไคลเอนต์ *(บังคับใช้เฉพาะเมื่อ Voice ถูก Activate ตาม Voice Readiness Gate)* | ตรวจการแยกเสียงและสิทธิ์เข้าถึง (`R2-01` เมื่อ Activate / `TC-004` Deny เมื่อปิด) | CR-001 CANDIDATE — PENDING SIGN-OFF |
+| `NFR18` | **R2 — Conditional Enhancement (Voice · CR-001)** | [การแยกข้อมูลเสียง] แยกและควบคุมการเข้าถึงเสียง ขอบเขตแพลตฟอร์ม: Private Object Storage ปิดกั้น Researcher จากการดาวน์โหลดเสียงดิบในทุกไคลเอนต์ *(ใช้กับทุกสภาพแวดล้อมที่ประมวลผลเสียง รวมถึงการทดสอบใน E3)* | ตรวจการแยกเสียงและสิทธิ์เข้าถึง (`R2-01` ใน E3 ตามมติพัฒนา / `TC-004` Deny เมื่อปิด) | CR-001 CANDIDATE — PENDING SIGN-OFF |
 | `NFR19` | R1 — ขอบเขตหลักที่เสนอ | บังคับสิทธิ์ขั้นต่ำตามระยะ การกระทำ และความเป็นเจ้าของ การอนุญาตวิจัยแยกตามวัตถุประสงค์ บทบาทผลิตภัณฑ์ไม่ให้สิทธิ์วิจัยโดยปริยาย | ตรวจการอนุญาตหรือปฏิเสธตามระยะ เจ้าของ และวันหมดอายุ รวมผลตนเองเทียบผู้อื่น การส่งออก การเข้าถึงวิจัย และสิทธิ์ผู้ดูแลที่แยกกัน | PENDING TEAM APPROVAL |
@@ -774,3 +801,3 @@
 
-## รายละเอียดประกอบข้อกำหนด FR05 และ FR16 สำหรับตรวจรับรายโหมด
+### รายละเอียดประกอบข้อกำหนด FR05 และ FR16 สำหรับตรวจรับรายโหมด
 
@@ -788,3 +815,3 @@
 
-ดัชนีนี้ใช้รหัสจาก [สมุดงาน FR/NFR/RBAC](InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) และขยายระยะ ผู้รับผิดชอบ และรหัสทดสอบตาม [แผนทดสอบ](InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) จำนวน 43 แถว FR, 24 แถว NFR และ 33 แถว RBAC รวม 100 แถว คอลัมน์เซลล์ต้นทางเก็บตำแหน่งในตารางเดิมเพื่อย้อนรอย รหัส `R2-01` ถึง `R3-04` เป็นข้อเสนอเพิ่มเติมใน Markdown และยังรอการทบทวนร่วมกับสมุดงาน
+ดัชนีนี้ใช้รหัสจาก [สมุดงาน FR/NFR/RBAC](InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) และขยายระยะ ผู้รับผิดชอบ และรหัสทดสอบตาม [แผนทดสอบ](InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) จำนวน 43 แถว FR, 24 แถว NFR และ 33 แถว RBAC รวม 100 แถว คอลัมน์เซลล์ต้นทางเก็บตำแหน่งในตารางเดิมเพื่อย้อนรอย ให้เทียบผลรายรหัสกับสมุดงานรุ่นเดียวกัน โดยเฉพาะ R2-01 ซึ่งใช้ร่วมกันหลายแถว การระบุรหัสในแผนไม่ได้ยืนยันว่ามีผลทดสอบแล้ว
 
@@ -819,3 +846,3 @@
 | FR13 | R2 | R2-03 | UX / Frontend | `REVISED_FR!A31:N31` | `PLANNED` |
-| FR16 | **R2 Conditional (Voice/Mixed · CR-001) / Core Text** | TC-004/FR05 (Text) + R2-01 *(Voice/Mixed: NOT ACTIVATED)* | Interview/Worker & Quota | `REVISED_FR!A32:N32` | `PLANNED` *(Text Core / Voice NOT ACTIVATED)* |
+| FR16 | **R2 Conditional (Voice/Mixed · CR-001) / Core Text** | R2-01 *(Voice/Mixed เท่านั้น)* ดู TC-007 และ TC-008 ของ FR05 สำหรับ Text และ TC-004 สำหรับสิทธิ์ | Interview/Worker & Quota | `REVISED_FR!A32:N32` | `PLANNED` *(Text Core / Voice NOT ACTIVATED)* |
 | FR18 | R3 | R3-04 | Auth/RBAC & Content | `REVISED_FR!A33:N33` | `PLANNED` |
--- ก่อนทวน/07_CR001_CANDIDATE_TH/InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md
+++ หลังทวน/07_CR001_CANDIDATE_TH/InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md
@@ -5,3 +5,3 @@
 
-เอกสารฉบับนี้ต่อยอดจากเอกสารฐาน Q และ TC v1.3 DRAFT เพื่อกำหนดกลยุทธ์การทดสอบเชิงลึกสำหรับแผนส่งมอบ 1 ปี (**`R1 Core → R2 Planned Cloud/UX & Conditional Voice → R3 Commercial Sandbox & Researcher Portal = 42 FRs`: `38` Planned + `4` Conditional Voice** บน Responsive Web) ควบคู่กับสมุดงาน [RTM ฉบับ Candidate](./InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) แผ่นงาน `REVISED_RTM_V1_4` (เชื่อมโยงเซลล์ต้นทาง รหัส ระยะ เกณฑ์ยอมรับ กรณีทดสอบ วิธี ผู้รับผิดชอบ หลักฐาน Delivery Classification และ Execution Applicability) ทั้งนี้ **ทุกกรณีทดสอบยังคงสถานะ `PLANNED` (หรือ `NOT ACTIVATED` สำหรับ `R2-01` จนกว่า Voice จะผ่าน Gate)** และ **ห้ามรายงาน `PASSED` สำหรับกรณีที่ยังไม่ได้รันทดสอบจริง** (ส่วน `FR15-M` Native Mobile Stretch Bonus อยู่นอกข้อผูกพันหลัก 1 ปีตามมติ `OD-02`)
+เอกสารฉบับนี้ต่อยอดจากเอกสารฐาน Q และ TC v1.3 DRAFT เพื่อกำหนดกลยุทธ์การทดสอบเชิงลึกสำหรับแผนส่งมอบ 1 ปี (**`R1 Core → R2 Planned Cloud/UX & Conditional Voice → R3 Commercial Sandbox & Researcher Portal = 42 FRs`: `38` Planned + `4` Conditional Voice** บน Responsive Web) ควบคู่กับสมุดงาน [RTM ฉบับ Candidate](./InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) แผ่นงาน `REVISED_RTM_V1_4` (เชื่อมโยงเซลล์ต้นทาง รหัส ระยะ เกณฑ์ยอมรับ กรณีทดสอบ วิธี ผู้รับผิดชอบ หลักฐาน Delivery Classification และ Execution Applicability) ทั้งนี้ **ทุกแถวมีผลการดำเนินงานเป็น `PLANNED` ส่วนการบังคับใช้ `R2-01` เป็น `NOT ACTIVATED` จนกว่าจะได้รับอนุมัติให้พัฒนา** และ **ห้ามรายงาน `PASSED` สำหรับกรณีที่ยังไม่ได้รันทดสอบจริง** (ส่วน `FR15-M` Native Mobile Stretch Bonus อยู่นอกข้อผูกพันหลัก 1 ปีตามมติ `OD-02`)
 
@@ -18,3 +18,3 @@
 | การใช้งานจริงและการเข้าถึง (UX / Usability / WCAG) | ประเมิน **SUS** ในภารกิจ R1 มาตรฐานแยกจากการถามประโยชน์ข้อเสนอแนะ และตรวจ WCAG 2.2 AA ทั้งอัตโนมัติและคีย์บอร์ด/Screen Reader | บันทึกภารกิจลดการระบุตัวบุคคล, ผลตรวจ Accessibility และผล SUS หลังได้รับอนุมัติ (`AOD-07`) |
-| ฟีเจอร์ระยะ R2 และ R3 (Cloud, Planned UX, Billing Sandbox & Conditional Voice/STT) | **R2 Planned:** ตรวจจับเวลา, หลายระดับ, ไวยากรณ์อังกฤษ, Skill Radar (`FR13`), Cloud Budget (`FR38` R2), Admin CMS UI (`R2-02`–`R2-05`); **R2 Conditional Voice (`R2-01` — รันเฉพาะเมื่อผ่าน Voice Readiness Gate):** ตรวจ STT/Speech Metrics (`FR05-V/10`), Transcript Confirmation & Audio TTL (`FR05.1/NFR18`), ขณะที่ **`TC-004` ต้องตรวจปฏิเสธเส้นทาง Voice เสมอเมื่อยังไม่ Activate**; **R3:** ตรวจ **Payment Gateway Sandbox** Webhook HMAC/Idempotency/Refund/Entitlement (`FR19–31`) และ Researcher Portal (`FR18.1/32.1`) | หลักฐานทดสอบ `R2-02`–`R2-05` (`+ R2-01` เมื่อ Activate Voice) และ `R3-01`–`R3-04`, Sandbox Webhook Logs, Audit Logs และผล **Regression R1–R2** |
+| ฟีเจอร์ระยะ R2 และ R3 (Cloud, Planned UX, Billing Sandbox & Conditional Voice/STT) | **R2 Planned:** ตรวจจับเวลา, หลายระดับ, ไวยากรณ์อังกฤษ, Skill Radar (`FR13`), Cloud Budget (`FR38` R2), Admin CMS UI (`R2-02`–`R2-05`); **R2 Conditional Voice (`R2-01` — รันเฉพาะเมื่อผ่าน Voice Readiness Gate):** ตรวจ STT/Speech Metrics (`FR05-V/10`), Transcript Confirmation & Audio TTL (`FR05.1/NFR18`), ขณะที่ **`TC-004` ต้องตรวจปฏิเสธเส้นทาง Voice เสมอเมื่อยังไม่ Activate**; **R3:** ตรวจ **Payment Gateway Sandbox** Webhook HMAC/Idempotency/Refund/Entitlement (`FR19–31`) และ Researcher Portal (`FR18.1/32.1`) | หลักฐานทดสอบ `R2-02`–`R2-05` (`+ R2-01` ใน E3 ตามมติพัฒนา) และ `R3-01`–`R3-04`, Sandbox Webhook Logs, Audit Logs และผล **Regression R1–R2** |
 
@@ -110,3 +110,3 @@
 
-รหัส `R2-01` ถึง `R3-04` ใช้เชื่อมโยงกับ [SRS หัวข้อ 8](./InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md#chapter-8) และ [แผนภาพสถาปัตยกรรม](./InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md) ทั้งหมดอยู่ในสถานะ **`PLANNED`** (สำหรับ `R2-01` มีสถานะบังคับใช้คือ **`NOT ACTIVATED`** จนกว่า Voice จะผ่าน `Voice Readiness Gate`) โดยต้องทดสอบ **การปฏิเสธในระยะก่อนเปิดใช้** (ใน R1 และเมื่อ Voice ยังไม่ผ่าน Gate เส้นทาง Voice/R3 ต้องถูกปิดและตรวจผ่าน `TC-004` เสมอ) และทดสอบทั้งกรณีบวก/ลบเมื่อเปิดใช้งานใน R2–R3
+กรณี `R2-01` ถึง `R3-04` เชื่อมกับ [SRS หัวข้อ 8](./InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md#chapter-8) และ [แผนภาพสถาปัตยกรรม](./InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md) ปัจจุบันผลรันเป็น `PLANNED` ทั้งหมด การอนุมัติพัฒนาเสียงทำให้ทดสอบ `R2-01` ได้ใน E3 ตามขอบเขตที่อนุมัติ โดยบริการจริงยังปิดอยู่ ให้ใช้ `TC-004` ตรวจสิทธิ์ตามระยะและสภาพแวดล้อม การเลื่อน Voice ไม่ปิดเส้นทาง R3 ที่ผ่านเกณฑ์ของตนแล้ว
 
@@ -116,3 +116,3 @@
 |---|---|---|---|
-| **R2-01** (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`) · เสียง STT & Storage Isolation **[`R2 CONDITIONAL` — Applicability: `NOT ACTIVATED` จนกว่าจะผ่าน `VG-01`..`VG-08`]** | นรงศ์ศักดิ์ / กิติกร / จิรเมธ | **เมื่อยังไม่ Activate:** ตรวจยืนยันใน `TC-004` ว่าเส้นทาง `/voice/*` ถูกปฏิเสธและโหมด Text (`FR05/16`) ทำงานได้ 100%; **เมื่อ Activate (`GO`/`PARTIAL GO`) — บวก:** เลือก Text/Voice/Mixed, อัดเสียง → ถอดความ → แก้คำถอดความและกดยืนยันก่อนประเมิน (`FR05`), คำนวณ WPM/Filler Words; **ลบ:** ผู้ใช้ปฏิเสธเก็บเสียงต่อ (`FR05.1`), พยายามเข้าไฟล์เสียงผ่าน URL สาธารณะ, `Researcher` ขอโหลดเสียงดิบ (`NFR18`), ทดสอบ Text Fallback เมื่อ STT ล้มเหลว, หรือตรวจไม่ให้มีข้อความอนุมานบุคลิกภาพ | Transcript เวอร์ชันที่ยืนยัน, Log งานลบเสียง TTL=0, ผลปฏิเสธ Public URL & Researcher Download, หลักฐาน Text Fallback และยืนยันไม่มีคำกล่าวอ้างบุคลิกภาพ *(สถานะ: `NOT ACTIVATED` / `PLANNED`)* |
+| **R2-01** (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18`) · R2 Conditional | นรงศ์ศักดิ์ / กิติกร / จิรเมธ ร่วมกับสมหมายและ QA ตามรายการใน RTM | **ก่อนอนุมัติพัฒนา** ใช้ TC-004 ตรวจการปฏิเสธและทวน Text **หลังอนุมัติพัฒนา** ทดสอบใน E3 ตาม หัวข้อ 6 ตรวจการยืนยันข้อความ การลบและการแยกสิทธิ์ การกลับไปพิมพ์ และการปฏิเสธส่วนที่ปิด ทดสอบ Mixed และตัวชี้วัดเชิงบวกเฉพาะส่วนที่อนุมัติ | มติพร้อมรุ่นที่ทดสอบ รหัสข้อความที่ยืนยัน ผลการลบและการปฏิเสธ ผล Text Fallback และหลักฐานแยก FR10 ตามมติ ปัจจุบัน `NOT ACTIVATED` และ `PLANNED` |
 | **R2-02** (`FR03, FR06, FR07, FR12`) · ระดับ จับเวลา & ตัวอย่าง | กิติกร / จิรเมธ | **บวก:** เลือกระดับความยาก (`FR03`), นับถอยหลังและ Auto-submit/เตือนเมื่อหมดเวลา (`FR06` ผ่าน Keyboard/Screen Reader), แสดงตัวอย่างคำตอบที่ทบทวนแล้วหลังส่ง (`FR12`); **ลบ:** เรียกดูตัวอย่างคำตอบก่อนส่งคำตอบ (ต้องห้ามเผยแพร่), กันซ้ำข้ามหลายรอบเมื่อคลังสลับระดับ (`FR07`) | รหัสโจทย์ตามระดับ, เหตุการณ์หมดเวลา, หลักฐานปฏิเสธ Preview คำตอบเฉลยก่อนส่ง, Accessibility Check |
@@ -132,3 +132,3 @@
 | **ก่อน Merge เข้าระยะ (`Integration Gate`)** | Integration Tests + RBAC/IDOR Negative Suite + Browser E2E บน Mock LLM + Axe WCAG Check + `DATA-C01` Manifest Lint | พบช่องโหว่ IDOR, Outbox ซ้ำ, หรือ WCAG Critical Violation |
-| **ก่อนผ่าน `Gate R2` (ก.ค. 2570)** | **`R2-02`–`R2-05` + ชุดทดสอบ Regression ของ R1 (`TC-001`–`024`) 100%** + Cloud Budget Stress Test + `TC-004` (Deny Voice เมื่อยังไม่ Activate) *(บวก `R2-01` & Audio TTL Check เฉพาะเมื่อ Voice ผ่าน **Voice Readiness Gate** แล้ว)* | **Regression R1 ล้มเหลว** (เช่น การสลับสู่ Cloud ทำลายสัญญาคำนวณคะแนน R1), งบ Cloud ทะลุเพดาน, หรือเส้นทาง Voice ที่ปิดไว้หลุดเปิดใช้งานโดยไม่ได้รับอนุมัติ *(หาก Voice ได้มติ `NO-GO` จะไม่บล็อก Gate R2)* |
+| **ก่อนผ่าน `Gate R2` (ก.ค. 2570)** | **`R2-02`–`R2-05` + ชุดทดสอบ Regression ของ R1 (`TC-001`–`024`) 100%** + Cloud Budget Stress Test + `TC-004` (Deny Voice เมื่อยังไม่ Activate) *(บวก `R2-01` & Audio TTL Check เฉพาะส่วนที่ได้รับอนุมัติให้พัฒนาและยังอยู่ในขอบเขตรอบนี้)* | **Regression R1 ล้มเหลว** (เช่น การสลับสู่ Cloud ทำลายสัญญาคำนวณคะแนน R1), งบ Cloud ทะลุเพดาน, หรือเส้นทาง Voice ที่ปิดไว้หลุดเปิดใช้งานโดยไม่ได้รับอนุมัติ *(หากมีมติเลื่อน Voice ให้ตรวจการปฏิเสธต่อไปและใช้เกณฑ์งานตามแผน หากยังมีข้อบกพร่องกระทบ Text หรือข้อมูลค้าง ต้องติดตามส่วนที่ได้รับผลกระทบ)* |
 | **ก่อนผ่าน `Gate R3` (ก.ย. 2570)** | **`R3-01`–`R3-04` + Regression R1 & R2 Planned 100%** *(+ R2 Voice Regression เฉพาะเมื่อ Voice ถูก Activate)* + Payment Sandbox Webhook/Replay Attack Simulation + Researcher PII Leak Scan + ตรวจผล A/B/C (`TC-025`) | Webhook Idempotency พลาด, Self-refund ผ่านได้, หรือพบ PII หลุดในแฟ้ม Researcher Export |
@@ -143,6 +143,7 @@
 บันทึกผลหนึ่งระเบียนต่อหนึ่งกรณีและหนึ่งรุ่นโค้ด/ชุดข้อมูลที่ทดสอบ โดยระบุ: **ผู้ทดสอบ, วันเวลา (UTC/TH), สภาพแวดล้อม (`E1–E5`), รุ่นโค้ด (`Git Commit`), รุ่นโมเดล/ชุดข้อมูล, ขั้นตอนที่รัน, ผลคาดหวัง, ผลที่สังเกตจริง และลิงก์หลักฐานที่ปกปิดข้อมูล (`Redacted Log/Screenshot`)**
-- แยก **Delivery Classification** ออกจาก **Test Execution Status** เสมอ โดยใช้สถานะการบังคับใช้และการรันทดสอบที่ชัดเจน:
-  - **`NOT ACTIVATED`** — ข้อกำหนดหรือกรณีทดสอบในกลุ่ม `Conditional Enhancement` (เช่น `R2-01`) ที่ยังไม่ผ่าน Voice Readiness Gate / ยังไม่ได้เปิด Feature Flag
-  - **`NOT APPLICABLE — CONDITION NOT MET`** — กรณีที่เงื่อนไขเปิดใช้งานไม่เป็นจริงในรอบทดสอบนั้น (เช่น ระบบยังเป็น Text-only ใน R1/R2)
-  - **`DEFERRED`** — กรณีที่ได้รับมติ `NO-GO` ให้เลื่อนไปยัง Future Release
+- บันทึก **ประเภทงานและมติ** แยกจากผลรัน เช่น งาน Conditional Voice ที่มีมติ `NO-GO` ใช้ `DEFERRED` ในแผนส่งมอบ
+- บันทึก **การบังคับใช้** ตามสภาพแวดล้อมและขอบเขตที่อนุมัติ ใน RTM ให้อ่านคอลัมน์ K ประกอบ
+  - `NOT ACTIVATED` เมื่อยังไม่อนุมัติให้ทดสอบส่วนดังกล่าว เช่น ก่อนผ่าน VG-01 ถึง VG-08
+  - `NOT APPLICABLE — CONDITION NOT MET` เมื่อเงื่อนไขของกรณีย่อยไม่ตรงกับรอบนั้น ให้ระบุเหตุผลและอ้างมติ การทดสอบปฏิเสธส่วนที่ปิดยังจำเป็น
+- บันทึก **ผลการดำเนินงาน** ในคอลัมน์ I ของ RTM แยกต่างหาก
   - **`NOT RUN` / `PLANNED`** — กรณีทดสอบที่อยู่ในขอบเขตส่งมอบแต่ยังไม่ได้ดำเนินการรันจริง
@@ -159,2 +160,6 @@
 
+### ตัวอย่างการบันทึกเมื่ออนุมัติเพียงบางส่วน
+
+สมมติว่าอนุญาตให้ทดสอบการถอดเสียงใน E3 แต่ยังไม่อนุมัติ FR10 ให้เก็บผลถอดเสียงและผลปฏิเสธการขอตัวชี้วัดแยกกัน การผ่านกรณีปฏิเสธไม่ยืนยันว่า FR10 คำนวณได้ถูกต้อง ห้ามเปลี่ยนทุกแถวที่ใช้ R2-01 พร้อมกัน ให้แนบผลรายกรณีย่อยกับแต่ละแถว โดยคงผลส่วนที่ยังไม่ได้รันไว้ตามจริง
+
 ### TC-004 เมื่อ Voice ปิด
@@ -162,3 +167,3 @@
 1. ใช้บัญชีทดสอบแยกตามห้าบทบาทในตารางในหัวข้อ 2 เก็บรุ่นระบบ สภาพแวดล้อม สถานะสวิตช์ และจำนวนงาน STT กับวัตถุเสียงของเซสชันทดสอบก่อนเริ่ม
-2. ตรวจทั้งเมนูและคำขอโดยตรงไปยังเส้นทาง Voice ที่ระบุในสัญญารุ่นนั้น คาดหวัง 403 เมื่อปฏิเสธสิทธิ์ หรือ 404 เมื่อยังไม่เปิดเส้นทาง ตรวจซ้ำว่าไม่มีไฟล์ งาน STT หรือการตัดโควตาเพิ่มจากคำขอที่ถูกปฏิเสธ
+2. ตรวจทั้งเมนูและคำขอโดยตรงไปยังเส้นทาง Voice ที่ระบุในสัญญารุ่นนั้น เทียบรหัสตอบกลับกับสัญญาของเส้นทาง เช่น 403 เมื่อปฏิเสธสิทธิ์ หรือ 404 เมื่อยังไม่เปิดเส้นทาง ตรวจซ้ำว่าไม่มีไฟล์ งาน STT หรือการตัดโควตาเพิ่มจากคำขอที่ถูกปฏิเสธ
 3. ใช้ Registered User ส่งข้อความในเซสชันที่มีสิทธิ์ ตรวจว่าประเมินได้ และทำ TC-008 ซ้ำด้วยคีย์เดิม หากซ่อนเมนูแล้วบริการยังรับเสียง ให้บันทึกข้อบกพร่องแม้การส่งข้อความจะผ่าน
@@ -173,2 +178,5 @@
 | การแยกสิทธิ์ | ทดลองอ่านไฟล์ของผู้ใช้อื่นและดาวน์โหลดเสียงดิบด้วยบัญชี Researcher ต้องถูกปฏิเสธทั้งคู่ | ผลตอบกลับและบันทึกตรวจสิทธิ์ที่ปกปิดตัวตน |
+| ปิดหน้าก่อนยืนยัน | ไม่เลือกเก็บเสียงแล้วปิดหน้าหลังถอดความ ตรวจว่าลบเสียงและสำเนาชั่วคราวโดยไม่รอผู้ใช้ และไม่ส่งงานให้คะแนน | เวลาเสร็จสิ้นการประมวลผล ผลลบ และจำนวนงานประเมิน |
+| FR10 เปิด | ใช้คลิปที่มีคำอ้างอิง จุดหยุดและคำฟุ่มเฟือยที่กำกับไว้ เทียบ WPM ช่วงหยุด และจำนวนคำตามวิธีที่อนุมัติ ตรวจว่าแยกจากคะแนนเนื้อหาและไม่อนุมานบุคลิกภาพ | รุ่นกติกาการนับและผลรายคลิป หากยังไม่มีเกณฑ์ให้บันทึกข้อค้าง |
+| FR10 ปิด | ยืนยันว่าการเปิด STT อย่างเดียวไม่ทำให้คำนวณ จัดเก็บ หรือคืนตัวชี้วัด และปฏิเสธคำขอส่วนที่ปิด | บันทึกงาน ผลตอบกลับ และข้อมูลที่จัดเก็บเฉพาะเซสชันทดสอบ |
 | การหมดอายุ | ตรวจการเข้าถึงก่อนและหลังครบเวลาตามนโยบายที่อนุมัติ ตรวจทั้งต้นฉบับและสำเนาชั่วคราว | เวลาครบกำหนด ผลงานลบ และผลอ่านซ้ำ หากยังไม่มีนโยบายให้ระบุว่ารอตรวจ |
--- ก่อนทวน/07_CR001_CANDIDATE_TH/InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md
+++ หลังทวน/07_CR001_CANDIDATE_TH/InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md
@@ -108,3 +108,3 @@
 | **Delivery Commitment** | Requirement Inventory 1 ปี = **42 FRs** (`43` รวม `FR15-M`): **Planned Delivery = 38 FRs** (`17 R1 + 5 R2 Planned + 16 R3 Planned`) + **Conditional Voice = 4 FRs** = **42 FRs Max** *(โหมด Text ใน `FR05` และ `FR16` ยังคงเป็น Core Committed และ `FR10` Speech Metrics คงใน R2 Conditional Inventory)* |
-| **Voice Readiness Gate** | การเปิดใช้ Voice ต้องผ่านด่าน 2 ระดับ ได้แก่ (1) **Development Authorization Gate** (`VG-01`–`VG-08` เป็น Proposed Criteria) ก่อนเข้า R2 Sprint และ (2) **Release Acceptance Gate** (`R2-01`, Audio ACL/TTL, 100% R1 Text Regression, Cloud Budget Guard) ก่อนเปิดใช้จริง โดยมีผลตัดสิน **`GO / NO-GO / PARTIAL GO`** หาก `NO-GO` ให้เลื่อน Voice ไป Future Release โดยไม่กระทบ `Gate R2/R3` หรืองานวิจัยหลัก `RQ1–RQ3` |
+| **Voice Readiness Gate** | การเปิดใช้ Voice ต้องผ่านด่าน 2 ระดับ ได้แก่ (1) **Development Authorization Gate** (`VG-01`–`VG-08` เป็น Proposed Criteria) ก่อนนำงานเสียงเข้า Sprint ใน R2 และ (2) **Release Acceptance Gate** (`R2-01`, Audio ACL/TTL, 100% R1 Text Regression, Cloud Budget Guard) ก่อนเปิดใช้จริง โดยมีผลตัดสิน **`GO / NO-GO / PARTIAL GO`** หาก `NO-GO` ให้เลื่อน Voice ไป Future Release โดยไม่กระทบ `Gate R2/R3` หรืองานวิจัยหลัก `RQ1–RQ3` |
 | **อ้างอิงและประวัติการแก้ไข** | [คำขอเปลี่ยนแปลง CR-001](../06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Voice_Scope_Amendment_CR-001_DRAFT_TH.md) · [แผนแก้ไขเอกสาร](../06_CR001_Voice_Scope_Amendment_DRAFT/InterviewX_v1.4_Controlled_Document_Revision_Plan.md) · จัดทำฉบับ Candidate ตามคำสั่ง PM & Tech Lead (นรงศ์ศักดิ์) เมื่อ `2026-12-30` |
@@ -123,3 +123,3 @@
 | อนุญาตพัฒนา | หลักฐาน VG-01 ถึง VG-08 ครบสำหรับรุ่นใด เปิดให้พัฒนาโหมดใดได้บ้าง | ผล R1 บันทึกผู้เชี่ยวชาญ ข้อบกพร่อง ผลศึกษาความเป็นไปได้ แผนข้อมูลและทรัพยากร พร้อมมติ VG-08 |
-| อนุญาตเปิดใช้ | ผล R2-01 ครอบคลุมส่วนที่ขอเปิดหรือไม่ ใครรับผิดชอบระงับบริการเมื่อเกิดปัญหา | รายงานทดสอบซ้ำ Text หลักฐาน ACL/TTL และการควบคุมงบ |
+| อนุญาตเปิดใช้ | ผล R2-01 ครอบคลุมส่วนที่ขอเปิดหรือไม่ ใครรับผิดชอบระงับบริการเมื่อเกิดปัญหา | รายงานทดสอบซ้ำ Text หลักฐาน ACL/TTL การควบคุมงบ และบันทึกการตรวจรับของ PM & Tech Lead กับ Deputy PM ตามร่างเกณฑ์ |
 
--- ก่อนทวน/07_CR001_CANDIDATE_TH/InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md
+++ หลังทวน/07_CR001_CANDIDATE_TH/InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md
@@ -49,3 +49,3 @@
 | Activation Condition | เงื่อนไขการเปิดใช้งาน | ข้อกำหนดหรือสถานะด่านตรวจสอบที่ต้องบรรลุก่อนเปิดสวิตช์ (Feature Flag) ให้ข้อกำหนดกลุ่ม Conditional เริ่มพัฒนาหรือใช้งานจริง |
-| Voice Readiness Gate (`VG-01`–`VG-08`) | ด่านตรวจความพร้อมก่อนเปิดใช้ระบบเสียง | เกณฑ์ประเมิน 2 ระดับ (Development Authorization & Release Acceptance) สำหรับตัดสิน `GO / NO-GO / PARTIAL GO` ก่อนนำ Voice เข้า Sprint R2 หรือเปิดใช้จริง |
+| Voice Readiness Gate | ด่านตัดสินใจเกี่ยวกับระบบเสียง | ระดับแรกใช้ VG-01 ถึง VG-08 อนุญาตพัฒนาและทดสอบ ระดับที่สองใช้หลักฐานการตรวจรับและมติลงนามก่อนเปิดใช้งานจริง |
 | Sign-off (`Team Signed-off` vs `Pending Advisor`) | การลงนามรับรอง | การลงนามฝั่งทีมพัฒนาครบ 5 คน (27 ธ.ค. 2569) แยกชัดเจนจากช่องลงนามอาจารย์และ IRB ที่ยังเปิดรอ |
--- ก่อนทวน/08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Final_Consistency_Validation_Report.md
+++ หลังทวน/08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Final_Consistency_Validation_Report.md
@@ -6,3 +6,3 @@
 | **สถานะเอกสาร** | `REVISED CANDIDATE — RECHECK REQUIRED — PENDING FORMAL TEAM & ADVISOR SIGN-OFF` |
-| **ขอบเขตที่ตรวจสอบ** | เอกสารฉบับ `CR001_CANDIDATE` 9 ไฟล์ Markdown + `ix-usecase-practice_v1.4_CR001_CANDIDATE.svg` + `FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx` + เอกสารเสริม (`EN Summary`, `Presentation v1.4`, `ChatGPT Upload Mirror`, `README.md`) |
+| **ขอบเขตการทวนล่าสุด** | เอกสาร 06–08 และไฟล์คู่เทียบใน 01–02 ผลในหัวข้อ 1–5 เป็นประวัติเดิมที่รวมเอกสารเสริมภายนอกชุดนี้ |
 | **ผู้ควบคุมการตรวจสอบ** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (PM & Tech Lead) และสคริปต์ตรวจจับอัตโนมัติ (Python/openpyxl/difflib) |
@@ -24,2 +24,18 @@
 ก่อนรับรองซ้ำ ให้ผู้ตรวจทวนเกณฑ์เพิ่มเติมใน SRS และ Testing เทียบกับมติ ตรวจการแสดงผลแผนภาพ และเทียบสำเนาสำหรับเผยแพร่กับรุ่นล่าสุดอีกครั้ง การตรวจรอบนี้ไม่รวมการรันระบบหรือการอนุมัติแทนทีม
+
+### ผลตรวจเพิ่มเติมก่อนส่งให้ทีมพิจารณา
+
+- เทียบ SRS หัวข้อ 8 กับฉบับ 01 ได้รหัสตรงกันตามลำดับ 100 แถว รวมแถว RBAC ที่ระบุเป็นช่วง FR19–FR21 และ FR22–FR29 ชุดใช้งานยังเป็น UC01–UC11 ส่วน UC12 เป็นประวัติจาก v1.2
+- เทียบรหัสที่อ้างในเอกสาร Testing ได้ชุดเดิม 42 รหัส ได้แก่ TC-001 ถึง TC-025 กรณีเพิ่มเติม 8 รหัส และกรณี R2/R3 อีก 9 รหัส จำนวนนี้เป็นจำนวนรหัสที่ปรากฏในเอกสาร
+- ผลตรวจข้อ 10 ในตารางเก่าด้านล่างใช้กับรุ่นก่อนเปลี่ยนลิงก์เท่านั้น ฉบับล่าสุดของบทที่ 1 หัวข้อ 1.2–1.3 ต่างจากฐานที่ชื่อไฟล์ปลายทางระเบียบวิธีวิจัยหนึ่งแห่ง เมื่อปรับชื่อไฟล์นั้นให้ตรงกัน เนื้อหาทั้งสองส่วนตรงกับต้นฉบับ
+
+| ประเด็น | สิ่งที่พบและวิธีตรวจซ้ำ |
+|---|---|
+| ที่มาของไฟล์ | เทียบไฟล์คู่กันตามตารางใน หัวข้อ 17.1 ของสรุปส่งมอบและตรวจแยก Decision Pack จาก 02 |
+| สิทธิ์และการอนุมัติ | ใน SRS หัวข้อ 2.3, 3.7.2 และ 4.3 ต้องแยกการพัฒนาใน E3 จากการเปิดใช้จริง สวิตช์ที่ยังปิดต้องปฏิเสธแม้ได้รับอนุมัติให้พัฒนาแล้ว |
+| อายุเสียง | เทียบ SRS หัวข้อ 3.7.2 กับภาพ 7.1 และ Testing หัวข้อ 6 กรณีไม่เลือกเก็บแล้วปิดหน้าก่อนยืนยัน ต้องติดตามการลบโดยไม่สร้างงานประเมิน |
+| ผลทดสอบ | ตรวจผลรายข้อกำหนดใน RTM โดยเฉพาะ FR10 ที่ยังปิดแม้อนุมัติ STT บางส่วน ผลปฏิเสธที่ผ่านไม่ใช่ผลการคำนวณตัวชี้วัด |
+| Jira | ใช้ลำดับ Spike → มติพัฒนา → งานเสียงและการทดสอบ → มติเปิดใช้ ยังไม่ได้ทดสอบการนำเข้า CSV หรือ JQL ในโครงการจริง |
+
+**ข้อจำกัดที่ต้องทวนก่อนเผยแพร่** สมุดงานเดิมใน 07 ใช้ข้อความรวมเรื่องสิทธิ์ในแถว RBAC 14, 15, 20, 26 ให้อ่านคู่กับ SRS หัวข้อ 4.3 เสมอ โดยเฉพาะกรณีอนุมัติเพียงบางส่วน หากจะแจกสมุดงานเดี่ยว ให้ทวนรายละเอียดสิทธิ์รายบทบาทและด่านเปิดใช้งานในสมุดงานก่อน ส่วนผลการทดสอบระบบและการลงนามยังต้องใช้หลักฐานจริง
 
--- ก่อนทวน/08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Final_Delivery_Package_Summary_TH.md
+++ หลังทวน/08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Final_Delivery_Package_Summary_TH.md
@@ -1,2 +1,2 @@
-# สรุปผลการดำเนินงานฉบับสมบูรณ์ (`Stage 10`: InterviewX v1.4 Controlled Voice Scope Amendment — `CR-001`)
+# สรุปชุดเอกสารเพื่อพิจารณารับรอง (`Stage 10`: InterviewX v1.4 Controlled Voice Scope Amendment — `CR-001`)
 
@@ -4,4 +4,4 @@
 |---|---|
-| **รหัสเอกสาร** | `IX-v1.4-CR001-FINAL-PKG` (Stage 10 Complete Final Deliverable) |
-| **สถานะเอกสาร** | `STAGE 8–10 COMPLETED (CANDIDATE PACKAGE & SYNC ARTIFACTS READY FOR FORMAL SIGN-OFF)` |
+| **รหัสเอกสาร** | `IX-v1.4-CR001-FINAL-PKG` (Stage 10 · Revised Candidate) |
+| **สถานะเอกสาร** | `REVISED CANDIDATE — PENDING REVIEW AND SIGN-OFF` รอทวนฉบับแก้ไขและสำเนาที่ใช้เผยแพร่ |
 | **ยุทธศาสตร์ผลิตภัณฑ์และวิจัย** | **`Text-First, Voice-Ready`** (Controlled Scope Amendment — ไม่ใช่ Full Project Rebaseline) |
@@ -14,3 +14,22 @@
 
-**สถานะหลังทบทวน** ใช้ชุด 06–08 ฉบับแก้ไขสำหรับพิจารณา รอทีมตรวจซ้ำและลงนาม สำเนา Upload ภาษาอังกฤษ และสไลด์ภายนอกชุดนี้ยังไม่ได้ปรับตามรอบล่าสุด
+**สถานะหลังทบทวน** ใช้ชุด 06–08 ฉบับแก้ไขสำหรับพิจารณา รอทีมตรวจซ้ำและลงนาม สำเนา Upload เอกสารภาษาอังกฤษ และสไลด์ภายนอกชุดนี้ยังไม่ได้ปรับตามรอบล่าสุด
+
+### ฉบับใดเปลี่ยนจาก 01_FINAL_TH
+
+เมื่อเทียบเนื้อหาไฟล์ใน 07 กับ [ฐานเดิม](../01_FINAL_TH/) พบไฟล์ที่ต่างกัน **10 ไฟล์** ได้แก่ Markdown 8 ฉบับ สมุดงาน 1 ไฟล์ และภาพ SVG 1 ไฟล์ ตารางแสดงความต่างสะสมตั้งแต่เริ่ม CR-001 การทวนรอบล่าสุดแก้เฉพาะ Markdown
+
+| ไฟล์ฉบับ 07 | จุดเปลี่ยนที่ควรทวนกับฐานเดิม |
+|---|---|
+| [บทที่ 1](../07_CR001_CANDIDATE_TH/InterviewX_Proposal_Chapter_1_v1.4_CR001_CANDIDATE_TH.md) | อธิบายเส้นทางฝึกด้วยข้อความและข้อจำกัดการสรุปผลด้านเสียง คงวัตถุประสงค์และคำถามวิจัย หัวข้อ 1.2–1.3 |
+| [SRS](../07_CR001_CANDIDATE_TH/InterviewX_SRS_v1.4_CR001_CANDIDATE_TH.md) | แยกสิทธิ์ UC05 และ FR16 ตามโหมด ปรับลำดับการลบเสียงกับการยืนยันคำตอบใน หัวข้อ 3.7.2 |
+| [แผนส่งมอบ](../07_CR001_CANDIDATE_TH/InterviewX_R1_Core_Scope_and_Optional_Enhancement_Delivery_Strategy_v1.4_CR001_CANDIDATE_TH.md) | แยกการอนุมัติพัฒนา การตรวจรับ Voice และ Gate R2 ออกจากกัน |
+| [สถาปัตยกรรม](../07_CR001_CANDIDATE_TH/InterviewX_Architecture_Diagrams_v1.4_CR001_CANDIDATE_TH.md) | ระบุการจัดเก็บ การลบ การจัดการผลล่าช้า และการกลับไปพิมพ์ในภาพ 7.1 |
+| [แผนทดสอบ](../07_CR001_CANDIDATE_TH/InterviewX_Testing_and_Traceability_v1.4_CR001_CANDIDATE_TH.md) | คง TC-004 ขณะปิด Voice และทดสอบ R2-01 ใน E3 เฉพาะส่วนที่อนุมัติ |
+| [ระเบียบวิธีวิจัย](../07_CR001_CANDIDATE_TH/InterviewX_Research_Methodology_AI_and_Dataset_v1.4_CR001_CANDIDATE_TH.md) | แยกผล STT จาก RQ1–RQ3 และแยกการเก็บไฟล์ออกจากการอนุญาตใช้เพื่อวิจัย |
+| [Master Knowledge Pack](../07_CR001_CANDIDATE_TH/InterviewX_MASTER_KNOWLEDGE_PACK_v1.4_CR001_CANDIDATE_TH.md) | สรุปยอด 38 ตามแผนและ 4 ตามเงื่อนไข พร้อมคำถามก่อนนำเสนอ |
+| [อภิธานศัพท์](../07_CR001_CANDIDATE_TH/InterviewX_v1.4_Thai_English_Glossary_CR001_CANDIDATE.md) | แยกศัพท์การอนุมัติ การบังคับใช้กรณีทดสอบ และผลรัน |
+| [FR / NFR / RBAC / RTM](../07_CR001_CANDIDATE_TH/InterviewX_FR_NFR_RBAC_v1.4_CR001_CANDIDATE_TH.xlsx) | เพิ่มการจำแนกขอบเขตและเงื่อนไขการทดสอบ อ่านสิทธิ์เสียงร่วมกับ SRS หัวข้อ 4.3 |
+| [ภาพการฝึกสัมภาษณ์](../07_CR001_CANDIDATE_TH/diagrams/ix-usecase-practice_v1.4_CR001_CANDIDATE.svg) | กำกับ UC05 เป็น R2 Conditional |
+
+[Decision and Approval Pack](../07_CR001_CANDIDATE_TH/InterviewX_v1.4_Decision_and_Approval_Pack_CR001_CANDIDATE_TH.md) มีต้นฉบับใน 02 จึงแยกจากสิบไฟล์ข้างต้น ส่วนภาพ Review และ Billing/Research เหมือนฐานเดิมทั้งไฟล์ แผน Sprint บทที่ 2–3 อยู่ใน 01 โดยไม่มีสำเนาใน 07
 
@@ -20,3 +39,3 @@
 
-- **ผลลัพธ์ด้านขอบเขต:** ปรับสถานะ Voice-Based Interview (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18, UC05, R2-01`) จากแผนส่งมอบปกติใน R2 ให้เป็น **`R2 Conditional Enhancement`** ภายใต้ **`Voice Readiness Gate` (`VG-01`–`VG-08`)** แบบ 2 ระดับ (Development Authorization Gate และ Release Acceptance Gate)
+- **ผลลัพธ์ด้านขอบเขต:** ปรับสถานะ Voice-Based Interview (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18, UC05, R2-01`) จากแผนส่งมอบปกติใน R2 ให้เป็น **`R2 Conditional Enhancement`** โดยมีด่านพัฒนา (`VG-01`–`VG-08`) และด่านตรวจรับก่อนเปิดใช้ (Release Acceptance Gate)
 - **ตัวเลขข้อกำหนดที่กระทบยอดจริง:** Requirement Inventory ในแผน 1 ปีบน Responsive Web คงที่ **`42 FRs`** (`+ FR15-M` Stretch Bonus = `43 FRs` ทั้งสมุดงาน) แบ่งเป็น **Planned Delivery (ไม่ติดเงื่อนไข Voice) = `38 FRs`** (`17 R1 + 5 R2 Planned + 16 R3 Planned`) และ **Conditional Voice = `4 FRs`** (รวมสูงสุด `42 FRs` เมื่อเปิดใช้ Voice)
@@ -32,3 +51,3 @@
 | **1. ชื่อโครงการและกลุ่มเป้าหมาย** | Software Engineer Internship — Fundamental Level (`OD-01`) | **Preserved** (`100%` คงเดิม) |
-| **2. วัตถุประสงค์ (`1.2.1–1.2.3`) & `RQ1–RQ3`** | ประเมินคำตอบข้อความด้วย Typhoon 2 & รูบริก 5 มิติ | **Preserved Byte-for-Byte** (`Proposal Ch.1 หัวข้อ 1.2–1.3` ไม่แก้ไขแม้แต่ตัวอักษร) |
+| **2. วัตถุประสงค์ (`1.2.1–1.2.3`) & `RQ1–RQ3`** | ประเมินคำตอบข้อความด้วย Typhoon 2 & รูบริก 5 มิติ | คงเนื้อหา หัวข้อ 1.2–1.3 เปลี่ยนเฉพาะปลายทางลิงก์ระเบียบวิธีวิจัยใน หัวข้อ 1.3 |
 | **3. ขอบเขตงานวิจัยหลัก** | Text-based เป็นหลัก (ยังไม่มีข้อกำหนดแยกผล STT ชัดเจน) | **Protected:** เพิ่ม `Text-First Research Boundary`, `STT Threats to Validity` และห้ามปะปนผล Voice กับ Text |
@@ -41,3 +60,3 @@
 | **10. Voice Readiness Gate** | ไม่มีเกณฑ์แยก (ใช้ `Gate R2` บังคับตรวจ `R2-01` & Audio TTL) | **Defined (Proposed):** 2 ระดับ (`VG-01`–`VG-08` + Release Acceptance), ตัดสิน `GO / NO-GO / PARTIAL GO` |
-| **11. สถานะการทดสอบ `R2-01` & `TC-004`** | ทั้งคู่เป็น `PLANNED` ภายใต้ R2 Gate ปกติ | แยก Classification จาก Status: `R2-01` = **`NOT ACTIVATED`**; `TC-004` (Deny Voice) = **Active Mandatory** |
+| **11. สถานะการทดสอบ `R2-01` และ `TC-004`** | ฐานเดิมกำหนดให้ตรวจเสียงใน R2 และทดสอบสิทธิ์ตั้งแต่ R1 | ผลรันยังเป็น `PLANNED` ทั้งคู่ ขณะนี้ `R2-01` ยัง `NOT ACTIVATED` ส่วน `TC-004` ยังต้องตรวจการปฏิเสธเมื่อปิดเสียง |
 | **12. Color Legend ใน Excel** | ใช้สี v1.3/v1.4 (`#FFE0B2` = เลื่อน, `#FFCDD2` = นอกขอบเขต, `#E0E0E0` = รอตัดสินใจ) | **Option A (Zero Collision):** คง Legend เดิมและเพิ่มสีใหม่ **`#E1BEE7` Light Purple** = Conditional (`CR-001`) |
@@ -100,3 +119,3 @@
 | `OPEN-02` | **การอนุมัติกรอบวิจัย/IRB (`AOD-07`, `OD-04`, `AOD-02/03`)** | อาจารย์ที่ปรึกษา & สถาบัน | **Research Execution Blocked** — ห้ามเก็บข้อมูลผู้เข้าร่วมจริงจนกว่าจะได้รับอนุญาต | ยื่นเอกสารขออนุมัติ IRB และเสนอชุดสไลด์ `v1.4 CR-001` ในวันสอบข้อเสนอ |
-| `OPEN-03` | **การอัปเดต Jira Backlog จริง** | นรงศ์ศักดิ์ (`PM & Tech Lead`) | เสี่ยงที่สมาชิกใน Sprint ถัดไปอาจเข้าใจผิดว่า Voice อยู่ใน Committed Pool | ดำเนินการตาม `InterviewX_v1.4_CR001_Jira_Backlog_Action_Checklist.md` (~5 นาที) |
+| `OPEN-03` | **การอัปเดต Jira Backlog จริง** | นรงศ์ศักดิ์ (`PM & Tech Lead`) | เสี่ยงที่สมาชิกใน Sprint ถัดไปอาจเข้าใจผิดว่า Voice อยู่ใน Committed Pool | ดำเนินการตาม `InterviewX_v1.4_CR001_Jira_Backlog_Action_Checklist.md` หลังตรวจค่าตั้งของโครงการและงานที่มีอยู่จริง |
 | `OPEN-04` | **การตัดสินใจเรื่อง `FR10` Speech Metrics ในอนาคต** | นรงศ์ศักดิ์ & ทีม | ปัจจุบันคงใน R2 Conditional Inventory ตาม `CR-001` | หากประสงค์ย้ายไป Future Release ให้เปิด `CR-002` แยกต่างหาก |
@@ -107,3 +126,3 @@
 
-## 18. Definition of Done Verification (ครบทั้ง 16 ข้อตาม หัวข้อ 18)
+## 18. รายการตรวจความพร้อม 16 ข้อ (ยังรอทวนข้อ 10 และ 16)
 
@@ -115,5 +134,5 @@
 | 4. Voice Delivery Classification มีความชัดเจน | **DONE** | จำแนก `R2 Conditional Enhancement` ชัดเจนพร้อม `FR16` Split Rule |
-| 5. Voice Readiness Gate มีนิยามและเกณฑ์ชัดเจน | **DONE** | Two-Tier `VG-01`–`VG-08` (`GO / NO-GO / PARTIAL GO` — *Proposed Pending Sign-off*) |
-| 6. Core Text-Based Interview ไม่ได้รับผลกระทบโดยไม่จำเป็น | **DONE** | `FR05`, `FR16 Text`, `TC-001`–`024` และ Pipeline ข้อความคงเดิม 100% |
-| 7. Research Scope เดิมได้รับการรักษา | **DONE** | `Proposal Ch.1 หัวข้อ 1.2–1.3` คงเดิม Byte-for-Byte + `Research Methodology หัวข้อ 1.3` |
+| 5. Voice Readiness Gate มีนิยามและเกณฑ์ชัดเจน | **DONE** | ด่านพัฒนา `VG-01`–`VG-08` และด่าน Release Acceptance (`GO / NO-GO / PARTIAL GO` — *Proposed Pending Sign-off*) |
+| 6. Core Text-Based Interview ไม่ได้รับผลกระทบโดยไม่จำเป็น | **DONE** | คงเส้นทาง FR05 และ FR16 Text พร้อมขยาย TC-004 ผลการทดสอบซ้ำยังรอการรันจริง |
+| 7. Research Scope เดิมได้รับการรักษา | **DONE** | เทียบ หัวข้อ 1.2–1.3 หลังตัดความต่างของชื่อไฟล์ปลายทางแล้ว ข้อความตรงกับฐานเดิม |
 | 8. Requirements และ Test Cases ตรวจสอบย้อนกลับได้ | **DONE** | `REVISED_RTM_V1_4` (100 แถว) + `Testing หัวข้อ 5` แยก `NOT ACTIVATED` จาก `PLANNED` |
@@ -126,3 +145,3 @@
 | 15. ไม่มีการสร้างผลการอนุมัติหรือผลทดสอบสมมติ | **DONE** | `0` ลายเซ็นปลอม; `0/100 PASSED` ใน RTM; ไม่ตั้งค่า MAE/ICC/WER/CER ปลอม |
-| 16. เตรียมชุดให้ผู้ควบคุม Baseline ทวนก่อนรับรอง | **RECHECK** | จัดส่งครบชุดใน `06_*`, `07_*`, `08_*`, `EN_Summary`, `Presentation v1.4`, `Upload Mirror` |
+| 16. เตรียมชุดให้ผู้ควบคุม Baseline ทวนก่อนรับรอง | **RECHECK** | ตรวจรายชื่อและรุ่นเอกสาร 06–08 อีกครั้งก่อนนำไปปรับสำเนาภายนอก |
 
--- ก่อนทวน/08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Jira_Backlog_Action_Checklist.md
+++ หลังทวน/08_CR001_Validation_and_Final_Deliverables/InterviewX_v1.4_CR001_Jira_Backlog_Action_Checklist.md
@@ -7,3 +7,3 @@
 | **หลักการ** | **ไม่ลบ Issue เดิม · ไม่รีเซ็ต Sprint 1–2 · ไม่เปลี่ยน Assignee · ใช้ Labels + Gate Blocker Link** |
-| **หมายเหตุสำคัญ** | ใน Repository ไม่มีไฟล์ Jira Export และระบบไม่ได้แก้ไข Jira จริงโดยอัตโนมัติ เอกสารนี้เตรียม JQL, CSV Import และ Template พร้อมใช้งานให้ทีมกดปรับบน Jira ได้ภายใน ~5 นาที |
+| **หมายเหตุสำคัญ** | ใน Repository ไม่มีไฟล์ Jira Export และระบบไม่ได้แก้ไข Jira จริงโดยอัตโนมัติ แม่แบบนี้ใช้วางแผน ให้ตรวจรหัสโครงการ ประเภทงาน และฟิลด์ที่มีจริงก่อนนำเข้า |
 
@@ -11,3 +11,3 @@
 
-## 1. มาตรฐาน Labels และ Components (สร้าง 5 Labels บน Jira)
+## 1. มาตรฐาน Labels และ Components (ป้ายจำแนกงานส่งมอบ 5 รายการ)
 
@@ -17,3 +17,3 @@
 | `R2-Planned` | Green (`#10B981`) | ความสามารถต่อยอด R2 ที่อยู่ในแผนแน่นอน (`FR03, FR06, FR07[Adv], FR09, FR12, FR13, UC01, NFR07, FR34–36 UI, FR38 Cloud`) |
-| `R2-Conditional-Voice` | Purple (`#7B1FA2`) | **เฉพาะงาน Voice R2** (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18, UC05, R2-01`) — *ห้ามดึงเข้า Active Sprint จนกว่า Gate จะ `GO`* |
+| `R2-Conditional-Voice` | Purple (`#7B1FA2`) | **เฉพาะงาน Voice R2** (`FR05-V, FR05.1, FR10, FR16[Voice/Mixed], NFR18, UC05, R2-01`) — *นำเข้า Sprint เฉพาะรายการที่มีมติ GO หรือ PARTIAL GO ครอบคลุม* |
 | `R3-Planned-Sandbox` | Slate (`#475569`) | งาน R3 (`FR18, FR18.1, FR19–31` Payment Sandbox, `FR32.1`) |
@@ -30,3 +30,3 @@
 - **Assignee:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`PM & Tech Lead`)
-- **Labels:** `R2-Conditional-Voice`, `CR-001`
+- **Labels:** `CR-001`
 - **Target Timing:** ปลายระยะ R1 / ต้นระยะ R2 (หลัง `Gate R1` ผ่าน)
@@ -47,4 +47,4 @@
 
-  ### Tier 2 — Release Acceptance Gate (ก่อนเปิด Feature Flag ให้ผู้ใช้จริง)
-  - [ ] R2-01 ผ่านทุกกรณีบวก/ลบ (รวม Transcript Confirmation & Text Fallback)
+  ### หลักฐานสำหรับการตรวจรับครั้งถัดไป (บันทึกแยกในงานเปิดใช้ ห้ามนำมาบล็อกการเริ่มพัฒนา)
+  - [ ] R2-01 ผ่านทุกกรณีบวก/ลบตามขอบเขตที่ขอเปิด (รวม Transcript Confirmation & Text Fallback)
   - [ ] Audio ACL (ห้าม Public URL / ห้าม Researcher โหลดเสียงดิบ) & TTL Deletion ทำงานจริง
@@ -53,4 +53,4 @@
 
-  ### Decision Outcome (เลือก 1 ข้อเมื่อปิด Ticket)
-  - ( ) GO — ปลดบล็อก Ticket กลุ่ม R2-Conditional-Voice เข้า R2 Sprint
+  ### มติระดับพัฒนาเท่านั้น (บันทึกเมื่อปิด Ticket)
+  - ( ) GO — นำงานเสียงที่อนุมัติเข้ารอบพัฒนา โดยยังปิดการใช้งานจริง
   - ( ) NO-GO — ย้าย Ticket กลุ่ม R2-Conditional-Voice ไป Deferred (Future Release) โดยไม่กระทบ Gate R2/R3 & RQ1–RQ3
@@ -58,3 +58,4 @@
   ```
-- **Issue Links:** `blocks` → Ticket ทั้งหมดที่มี Label `R2-Conditional-Voice`
+- **Issue Links** ให้ [SPIKE] ส่งผลให้ [GATE] ก่อน แล้วจึงใช้ [GATE] กำกับเฉพาะงานพัฒนาเสียงและ R2-01 ห้ามผูก [GATE] ให้รอตัวเองหรือให้งานศึกษาต้องรออนุมัติพัฒนาก่อนเริ่ม
+- **การตรวจรับหลังพัฒนา** แนบผล E3 และมติเปิดใช้กับงานส่งมอบรุ่นนั้น อ้างกลับไปที่ [GATE] เพื่อยืนยันขอบเขต มติอนุมัติพัฒนาเพียงอย่างเดียวไม่ให้สิทธิ์เปิดบริการ
 
@@ -65,3 +66,3 @@
 - **Assignee:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`PM & Tech Lead`)
-- **Labels:** `R2-Conditional-Voice`, `CR-001`
+- **Labels:** `CR-001`
 - **Issue Links:** `blocks` → `[GATE] Voice Readiness Gate Evaluation (VG-01..VG-08)`
@@ -73,3 +74,3 @@
   ### Deliverables (ห้ามกำหนด WER/CER threshold เองโดยไม่มีหลักฐานและอนุมัติ)
-  - [ ] ทดสอบถอดเสียงตัวอย่างสังเคราะห์ (TH / EN / Code-mixed) อย่างน้อย 15–20 คลิป
+  - [ ] ทดสอบถอดเสียงตัวอย่างสังเคราะห์ (TH / EN / Code-mixed) โดยระบุจำนวนและเหตุผลในการเลือกแต่ละกลุ่ม ตัวอย่างแผนเบื้องต้น 15–20 คลิปไม่ใช่ขั้นต่ำที่อนุมัติ
   - [ ] วัด Latency เฉลี่ย/P95, VRAM/Compute cost และรูปแบบ error ที่พบบ่อยบนศัพท์เทคนิค
@@ -93,4 +94,4 @@
 | **`NFR18`** (Private Object Storage & Block Researcher) | *(1 NFR)* | `R2-Conditional-Voice` | **Conditional R2 Pool** | กิติกร / นรงศ์ศักดิ์ | Link `is blocked by [GATE]` |
-| **`UC05` & QA `R2-01`** (Voice End-to-End Test) | *(1 UC/TC)* | `R2-Conditional-Voice` | **Conditional QA Pool** | ณัฐพล / ทีม | ติดสถานะ Sub-task `NOT ACTIVATED` + Link `is blocked by [GATE]` |
-| **QA `TC-004` (Deny Voice Routes when Inactive)** | *(1 TC)* | `R1-Core-Committed` | **Active R1/R2 QA** | กิติกร / ณัฐพล | **ห้ามย้ายออก!** ต้องทดสอบว่า `/voice/*` คืน `403/404` เสมอเมื่อ Voice ปิด |
+| **`UC05` & QA `R2-01`** (Voice End-to-End Test) | *(1 UC/TC)* | `R2-Conditional-Voice` | **Conditional QA Pool** | ณัฐพล / ทีม | บันทึกการบังคับใช้ R2-01 เป็น `NOT ACTIVATED` ในรายละเอียด + Link `is blocked by [GATE]` |
+| **QA `TC-004` (Deny Voice Routes when Inactive)** | *(1 TC)* | `R1-Core-Committed` | **Active R1/R2 QA** | กิติกร / ณัฐพล | **ห้ามย้ายออก!** ตรวจว่าเส้นทางเสียงปฏิเสธตามสัญญาและไม่สร้างไฟล์หรืองาน STT เมื่อปิด |
 | **R3 Planned FRs (16 FRs):** `FR18, FR18.1, FR19–31, FR32.1` | 16 | `R3-Planned-Sandbox` | **R3 Planned Backlog** | จิรเมธ, กิติกร, ณัฐพล | คงใน R3 หลัง `Gate R2` |
@@ -100,43 +101,32 @@
 
-## 4. ชุดคำสั่ง JQL พร้อมใช้สำหรับ Filter และ Dashboard (6 Saved Filters)
+## 4. ตัวอย่าง JQL สำหรับตรวจรายการงาน
 
-```jql
-/* 1. งาน R1 Core ที่ห้ามหลุด (Committed Scope) */
-project = IX AND labels = "R1-Core-Committed" ORDER BY priority DESC, status ASC
+ใช้ทีละคำสั่ง เปลี่ยน IX และเลข Sprint ตัวอย่าง 123 ให้ตรงกับโครงการ ก่อนเริ่ม Sprint ให้เลือกหมายเลขรอบที่วางแผนไว้ หลังเริ่มแล้วจึงตรวจด้วย openSprints() ผลค้นหาต้องนำไปเทียบกับรายชื่อที่อนุมัติในมติด้วย
 
-/* 2. งาน R2 ที่ทำทันทีหลัง Gate R1 โดยไม่ต้องรอ Voice */
-project = IX AND labels = "R2-Planned" ORDER BY rank ASC
+| วัตถุประสงค์ | JQL |
+|---|---|
+| 1. งานหลัก R1 | `project = IX AND labels = "R1-Core-Committed" ORDER BY priority DESC` |
+| 2. งาน R2 ตามแผน | `project = IX AND labels = "R2-Planned" ORDER BY rank ASC` |
+| 3. งานพัฒนาเสียงคงค้าง | `project = IX AND labels = "R2-Conditional-Voice" AND statusCategory != Done` |
+| 4ก. งานเสียงในรอบที่กำลังวางแผน | `project = IX AND labels = "R2-Conditional-Voice" AND sprint = 123` |
+| 4ข. งานเสียงในรอบที่เริ่มแล้ว | `project = IX AND labels = "R2-Conditional-Voice" AND sprint in openSprints()` |
+| 5. งาน R3 | `project = IX AND labels = "R3-Planned-Sandbox" ORDER BY rank ASC` |
+| 6. งานตรวจสิทธิ์ | `project = IX AND text ~ "TC-004" ORDER BY updated DESC` |
 
-/* 3. งาน R2 Conditional Voice ที่ถูกกั้นด้วย Gate (ห้ามดึงเข้า Sprint โดยพลการ) */
-project = IX AND labels = "R2-Conditional-Voice" AND status != Done ORDER BY issueType ASC
+## 5. แม่แบบ CSV สำหรับสองงานประกอบการตัดสินใจ
 
-/* 4. ตรวจจับงาน Voice ที่เผลอถูกดึงเข้า Active Sprint ก่อน Gate GO (Alert Filter!) */
-project = IX AND labels = "R2-Conditional-Voice" AND sprint in openSprints()
+ตรวจหางานเดิมก่อนนำเข้า ใช้เฉพาะแถวที่ยังไม่มีงานในโครงการ ตรวจว่ามีประเภท Task และ Spike หรือเลือกประเภทที่ทีมใช้จริง ไม่ระบุรหัสนักศึกษาในช่องผู้รับงาน ให้ตรวจบัญชีผู้รับผิดชอบตาม หัวข้อ 2 แยกต่างหาก หลังนำเข้าให้เติมรายการตรวจและเชื่อมงานตาม หัวข้อ 2
 
-/* 5. งาน R3 Payment Sandbox & Researcher Portal */
-project = IX AND labels = "R3-Planned-Sandbox" ORDER BY rank ASC
-
-/* 6. งาน QA ที่ต้องทดสอบการปิดกั้น Voice (Deny Check) */
-project = IX AND text ~ "TC-004" ORDER BY updated DESC
+```csv
+Summary,Issue Type,Labels,Description
+"[GATE] Voice Readiness Gate Evaluation (VG-01..VG-08)",Task,CR-001,"Record development decision and scope after reviewing VG-05. Release sign-off is separate."
+"[SPIKE] VG-05 STT Feasibility Evaluation (TH / EN / SE Terminology)",Spike,CR-001,"Evaluate authorized synthetic samples and submit evidence to the development gate."
 ```
 
----
+## 6. การวางแผนและการทบทวน Sprint
 
-## 5. แม่แบบ CSV สำหรับนำเข้า 2 Ticket ใหม่ (`Jira CSV Import Template`)
-
-```csv
-Summary,Issue Type,Priority,Assignee,Labels,Description
-"[GATE] Voice Readiness Gate Evaluation (VG-01..VG-08)",Task,Highest,674259009,"R2-Conditional-Voice CR-001","Evaluate Two-Tier Voice Readiness Gate (VG-01..VG-08 + Release Gate) per CR-001 before authorizing R2 Voice development or activation. Decision: GO / NO-GO / PARTIAL GO."
-"[SPIKE] VG-05 STT Feasibility Evaluation (TH / EN / SE Terminology)",Spike,Medium,674259009,"R2-Conditional-Voice CR-001","Time-boxed PoC testing Thai/English/code-mixed STT accuracy, latency, and VRAM footprint on synthetic SE internship answers. Feeds VG-05 without committing code to mainline."
-```
-
----
-
-## 6. กติกาในพิธีการ Sprint (Sprint Ceremony Governance)
-
-1. **Sprint Planning:** ใช้ JQL #4 ตรวจก่อนกด Start Sprint เสมอว่าไม่มี Ticket ที่ติด Label `R2-Conditional-Voice` หลุดเข้าไปใน Active Sprint (ยกเว้น `[SPIKE] VG-05` ที่ได้รับอนุญาตเพื่อเก็บหลักฐานตัดสิน Gate)
-2. **Gate Review (หลังผ่าน `Gate R1`):** ประชุมพิจารณารายการ `VG-01`–`VG-08` บน Ticket `[GATE]`:
-   - ถ้า **`GO`:** ปลด Blocker Link และดึง `FR05-V, FR05.1, FR10, FR16(Voice/Mixed), NFR18, R2-01` เข้า Sprint R2
-   - ถ้า **`NO-GO`:** เปลี่ยนสถานะ Ticket กลุ่ม `R2-Conditional-Voice` เป็น `Deferred (Future Release)`, แนบ Comment มติ Gate, คง `TC-004` Deny Check ไว้ และเดินหน้า `R2-Planned` + `R3-Planned-Sandbox` ต่อทันที
-   - ถ้า **`PARTIAL GO`:** เปิดเฉพาะ Ticket ย่อยที่ได้รับอนุมัติ พร้อมเขียน Acceptance Criteria และ Security Check เฉพาะส่วนนั้นลงใน Ticket ก่อนเริ่มงาน
+1. ก่อนเริ่มรอบ ใช้ข้อ 4ก ตรวจคีย์งานกับมติรายฟังก์ชัน ให้คงงาน Text และ TC-004 ไว้ในรอบปกติ
+2. เมื่อมีผล VG-05 ให้ผู้พิจารณาตรวจหลักฐาน VG-01 ถึง VG-07 แล้วบันทึกการอนุมัติ VG-08 หรือระบุเหตุผลที่ไม่อนุมัติ
+3. หาก GO ให้จัดงานที่อนุมัติเข้ารอบพัฒนา หาก PARTIAL GO ให้แยกงานที่ยังปิดและตรวจการปฏิเสธ หาก NO-GO ให้บันทึกการเลื่อนเฉพาะงานเสียง ดำเนิน R2 Planned ต่อและคงเงื่อนไขผ่าน Gate R2 ก่อนเข้า R3
+4. หลังเริ่มรอบ ใช้ข้อ 4ข ทวนงานที่เพิ่มเข้ามา ก่อนเปิดใช้จริงให้ตรวจหลักฐานและมติระดับเปิดใช้ตาม หัวข้อ 2 อีกครั้ง
 
~~~~
