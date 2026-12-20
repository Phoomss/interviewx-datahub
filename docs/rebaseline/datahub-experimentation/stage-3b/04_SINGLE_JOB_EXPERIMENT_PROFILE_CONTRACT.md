# 04 — Single Job Experiment Profile Contract (Design Specification — Implementation Deferred to Stage 3C)

> **Workstream Classification:** **`DEFER_TO_STAGE_3C`** *(ตาม Approved Roadmap `06_FINAL_APPROVAL_CHECKLIST.md:21`)*  
> **Approved Human Decisions Grounding (`06_FINAL_APPROVAL_CHECKLIST.md:14`):**
> - **`UD-03` = `APPROVED (Option A / v1.3)`:** Default Single Job Role = **`Software Developer Internship`** + **5-Dimension Rubric** (`Relevance`, `Structure`, `Logic`, `Completeness`, `Technical Correctness`)
> - **`UD-04` = `APPROVED (Option A / JSON-First)`:** ใช้ JSON metadata fields ที่มีอยู่เดิมบน `TrainingJob` / `ModelVersion` (`apps/backend/prisma/schema.prisma:531-579`) โดย **ไม่สร้าง database table หรือ schema migration ใหม่** ในระยะแรก
> - **Preservation Rule:** คง Universal 15 industries, 106 professions, 76 skills และ authentic corpora ทั้งหมดไว้ 100% — คัดเลือก Single Job ผ่าน non-destructive filter & profile snapshot เท่านั้น

---

## 1. การยืนยัน Approved Single Job Role จากเอกสารทางการ

ยืนยันโดยตรงจากเอกสารอนุมัติ `consolidated/06_FINAL_APPROVAL_CHECKLIST.md:14` และ `consolidated/05_UNRESOLVED_DECISIONS.md` (`UD-03`):
- **Approved Default Role:** `Software Developer Internship` (นักศึกษาฝึกงานพัฒนาซอฟต์แวร์)
- **Approved Default Rubric Version:** `v1.3` — **5 มิติ** (`Relevance`, `Structure`, `Logic`, `Completeness`, `Technical Correctness`)
- **Configurable Preset Support:** โครงสร้าง profile ออกแบบให้รองรับ preset อื่น (เช่น `Software & IT Entry-Level 4-dim` จาก Option B เดิม) เป็น non-default profile ได้โดยไม่ hardcode หรือลบ taxonomy เดิม

---

## 2. Versioned Single Job Experiment Profile Contract Schema (`JSON-First`)

เอกสารนี้กำหนด JSON Contract `ExperimentProfileContract v1.0.0` สำหรับใช้เป็น freeze target ของ Stage 3C (บันทึกเป็น immutable `experiment_profile_snapshot` ภายใน `TrainingJob.hyperparameters` / `evalMetrics` JSON ใน Stage 3C):

```json
{
  "schema_version": "1.0.0",
  "profile_id": "prof-swe-intern-v1.3",
  "profile_version": "1.3.0",
  "approval_status": "APPROVED_DEFAULT_UD03",
  "approved_job_role": "Software Developer Internship",
  "job_role_slug": "software_developer_internship",
  "job_role_description": "ตำแหน่งนักศึกษาฝึกงานพัฒนาซอฟต์แวร์ เน้นพื้นฐาน Programming, Data Structures, Web/Backend API, Database, Git, Problem Solving และการสื่อสารเชิงทีม",
  "experience_level": "INTERNSHIP",
  "target_language": {
    "primary": "th",
    "allowed_technical_terms": "en",
    "policy_version": "stage2-lang-policy"
  },
  "competency_categories": [
    "PROBLEM_SOLVING",
    "SOFTWARE_ENGINEERING_FUNDAMENTALS",
    "SYSTEM_AND_DATA_THINKING",
    "COLLABORATION_AND_COMMUNICATION",
    "LEARNING_AGILITY"
  ],
  "technical_skill_categories": [
    "PROGRAMMING_FUNDAMENTALS",
    "DATA_STRUCTURES_AND_ALGORITHMS",
    "WEB_AND_REST_API",
    "RELATIONAL_DATABASE_AND_SQL",
    "VERSION_CONTROL_AND_TESTING"
  ],
  "behavioral_skill_categories": [
    "TEAMWORK_AND_CONFLICT_RESOLUTION",
    "DEBUGGING_UNDER_PRESSURE",
    "FEEDBACK_RECEPTIVENESS",
    "OWNERSHIP_AND_TIME_MANAGEMENT"
  ],
  "interview_question_categories": [
    "TECHNICAL_CONCEPT",
    "CODING_AND_DEBUGGING_REASONING",
    "SYSTEM_DESIGN_INTRO",
    "BEHAVIORAL_STAR",
    "SITUATIONAL_WORKPLACE"
  ],
  "rubric_version": "v1.3-5dim",
  "rubric_dimensions": [
    "Relevance",
    "Structure",
    "Logic",
    "Completeness",
    "Technical Correctness"
  ],
  "dataset_selection_rules": {
    "mode": "NON_DESTRUCTIVE_FILTER",
    "include_license_tracks": ["TRACK_A_COMMERCIAL"],
    "include_domain_datasets": ["DS01", "DS02", "DS03", "DS04", "DS05", "DS06"],
    "include_professions_or_tags": ["software_developer", "backend_developer", "frontend_developer", "fullstack_developer", "software_intern"],
    "require_zero_pii_verified": true,
    "require_review_status": ["APPROVED", "PUBLISHED"]
  },
  "exclusion_rules": {
    "exclude_license_tracks": ["TRACK_B_RESEARCH_ONLY", "PENDING_REVIEW"],
    "exclude_training_eligibility": ["CONSENT_WITHDRAWN", "DELETION_PENDING", "QUARANTINED", "REJECTED"],
    "exclude_unrelated_industries": ["healthcare", "hospitality", "legal_non_it", "manufacturing_non_it"],
    "never_delete_excluded_records": true
  },
  "source_provenance": {
    "decision_ref": "UD-03 (06_FINAL_APPROVAL_CHECKLIST.md:14)",
    "product_direction_ref": "v1.3 Software Developer Internship 5-dim"
  },
  "experiment_eligibility": {
    "training_allowed": true,
    "evaluation_allowed": true,
    "commercial_track_only": true
  }
}
```

---

## 3. Diagram 2 — Single Job Experiment Profile Flow (Non-Destructive Selection)

```mermaid
flowchart LR
    subgraph Preserved["EXISTING VERIFIED (Preserved Untouched)"]
        UNIV["Universal Taxonomy & Corpora\n(15 Industries, 106 Professions, 76 Skills,\n1,923 Track A Authentic, DS01-DS05, Synthetic)"]
    end

    subgraph Stage3C_Contract["DEFERRED STAGE 3C (Contract Defined in 3B; Impl in Gate P-3C)"]
        PROF["Versioned Single Job Profile\n(prof-swe-intern-v1.3 | 5-dim Rubric)"]
        FILTER["Non-Destructive Selector\n(Track A Only + IT/SWE Scope +\nExclude Withdrawn/Quarantined)"]
        SNAP["Immutable per-Run Snapshot\n(Stored JSON-First in TrainingJob)"]
    end

    subgraph Stage3B_Link["PROPOSED STAGE 3B (Contract Ready)"]
        SPLIT["Frozen Export Splits\n(splits/train.jsonl + val.jsonl + test.jsonl)"]
    end

    UNIV -->|"Read-Only Filter"| FILTER
    PROF --> FILTER
    FILTER -->|"Zero Deletion of Universal Data"| SPLIT
    PROF -.->|"Snapshot at Run Creation (3C)"| SNAP
```

---

## 4. ขอบเขตการบังคับใช้ (Boundary Enforcement)

- **ใน Stage 3B:** **ไม่มี** การแก้ Prisma schema, **ไม่มี** การสร้างตาราง `experiment_profiles`, และ **ไม่มี** การเพิ่ม UI/API profile CRUD (เพื่อไม่ขยายขอบเขตข้าม `Gate P-3C`)
- **ใน Stage 3C (เมื่อได้รับอนุมัติแยก):** นำ contract นี้ไป implement แบบ `JSON-First` โดยบันทึก `experiment_profile_snapshot` ลงใน `TrainingJob.hyperparameters` / `evalMetrics` ทุกครั้งที่สร้าง experiment run
