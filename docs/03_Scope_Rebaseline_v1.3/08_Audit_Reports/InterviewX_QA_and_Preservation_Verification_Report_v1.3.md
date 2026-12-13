# รายงานการตรวจสอบคุณภาพและการยืนยันการรักษาเอกสารต้นฉบับ (QA & Preservation Verification Report v1.3)

> **สถานะเอกสาร:** Verification Complete (Proposed Re-baseline v1.3 — `PENDING APPROVAL`)  
> **วันที่ตรวจสอบ:** 13 ธันวาคม 2026

---

## 1. ผลการตรวจสอบการรักษาเอกสารต้นฉบับ (SHA-256 Preservation Verification)

- **ผลการตรวจสอบ:** **PASS — 18 / 18 ไฟล์ต้นฉบับตรงตามค่า SHA-256 Baseline 100%**
- ไม่มีการลบ แก้ไข เขียนทับ ย้าย หรือเปลี่ยนชื่อไฟล์ใดๆ ใน `docs-interviex/`
- ไม่มีการแก้ไข Source Code, SQL DDL (`001_core.sql`, `002_r3_services.sql`) หรือ OpenAPI Contracts

---

## 2. ผลการตรวจสอบคุณภาพไฟล์ Excel (`InterviewX_FR_NFR_RBAC_v1.3_SCOPE_REBASED_TH.xlsx`)

| รายการตรวจสอบ | ผลลัพธ์ | รายละเอียดที่ตรวจพบจริง |
|---|---|---|
| **จำนวน Original Worksheets** | `PASS` | **9 Worksheets** (`ORIGINAL_*`) คงลำดับ ข้อมูล Merged Cells, Data Validation และ Freeze Panes เดิม 100% |
| **จำนวน Revised Worksheets** | `PASS` | **8 Worksheets** (`REVISED_FR`, `REVISED_NFR`, `REVISED_RBAC`, `REVISED_RELEASE`, `CHANGE_LOG`, `SCOPE_MAPPING`, `OPEN_DECISIONS`, `CHANGE_SUMMARY`) รวม **17 Sheets** |
| **ความครบถ้วนของ IDs** | `PASS` | FR เดิมครบ **40 รายการ** + ใหม่/แยก **3 รายการ** (`FR15-M`, `FR37`, `FR38`) = **43**; NFR ครบ **24 รายการ** (`NFR01`–`NFR24`); RBAC เดิมครบ **31 แถว** + ใหม่ **2 แถว** = **33** |
| **สรุป Change Status (`REVISED_FR`)** | `PASS` | `KEEP`: 26, `MODIFIED`: 11, `RELEASE CHANGED`: 3 (`FR06, FR09, FR13`), `DEFERRED`: 1 (`FR15-M`), `ADDED`: 2 (`FR37, FR38`); Priority Changed: 4 รายการ (รวมแถวใหม่ที่ค่า `—` ต่างจาก R1 และ `FR06`, `FR15-M`) |
| **สรุป Change Status (`REVISED_NFR`)** | `PASS` | `KEEP`: 11, `MODIFIED`: 13 |
| **สรุป Change Status (`REVISED_RBAC`)** | `PASS` | `KEEP`: 30, `MODIFIED`: 1 (`FR15`), `ADDED`: 2 (`FR37, FR38`) |
| **สรุป `SCOPE_MAPPING` & `OPEN_DECISIONS`** | `PASS` | `SCOPE_MAPPING`: 8 รายการ (มี `REMOVED FROM SCOPE`: 1 รายการ คือ Non-IT Categories); `OPEN_DECISIONS`: 10 รายการ (`OD-01`–`OD-10`); `CHANGE_LOG`: 14 รายการ (`CHG-001`–`CHG-014`) |
| **XML Well-formedness & Formulas** | `PASS` | ตรวจสอบ 46 ไฟล์ XML/rels ใน `.xlsx` ผ่านทั้งหมด; `CHANGE_SUMMARY` มีสูตร Excel ทำงานจริง **37 สูตร** |
| **Color Coding & Legend** | `PASS` | แสดง Legend ครบทั้ง 8 Revised Sheets และลงสีเฉพาะ Cell ที่เปลี่ยน + Status + Approval Status (ไม่ลงสีทั้งแถว) |
| **ข้อจำกัดการตรวจสอบ** | `NOTED` | **ไม่ได้เปิดทดสอบ GUI บน LibreOffice / Microsoft Excel** เนื่องจากเครื่องสภาพแวดล้อมไม่มี `libreoffice`/`soffice` (ตรวจสอบผ่าน `openpyxl` และ XML Parser แทน) |

---

## 3. ผลการตรวจสอบความสอดคล้องข้ามเอกสาร (Cross-Document Validation)

- ข้อขัดแย้ง **C-01 ถึง C-06** ที่พบใน Stage 1 ถูกบันทึกและแก้ไข/ชี้แจงครบถ้วนใน `SRS v1.3`, `Master Knowledge Pack v1.3`, `ALL_DIAGRAMS v1.2`, `Excel v1.3`, และ `RTM v1.3`
- ทุกเอกสารระบุสถานะ **Proposed Re-baseline v1.3 (`PENDING APPROVAL`)** อย่างชัดเจน ไม่ประกาศเป็น Approved Baseline ก่อนทีมอนุมัติ
