# SYSTEM.md — InterviewX DataHub Master System Manual

> **System Version**: 3.0 Universal Enterprise + Authentic DataHub (M1–M4)  
> **Classification**: Internal Data Management, Authentic Governance, Fine-Tuning & Model Registry Infrastructure  
> **Compliance Standard**: Thailand PDPA / GDPR / ISO-27701 & Dual-Track License Governance  
> **Core Architecture**: Decoupled Polyglot (NestJS 10 Core + FastAPI AI Service + Next.js Studio + PostgreSQL 16 + SeaweedFS S3/MinIO + Redis 7 / BullMQ + MLflow 2.17)

---

## 1. Executive Overview & System Topology

**InterviewX DataHub** is an enterprise data management, fine-tuning pipeline, and model governance platform built specifically for collecting, extracting, validating, annotating, preparing datasets, and managing the AI model lifecycle for InterviewX Large Language Models (LLMs).

The platform bridges real-world candidate documents and synthetic interview datasets with strict privacy guarantees, governed by legal basis authorization, a zero-PII-leakage architecture, and a gated Model Registry.

```mermaid
flowchart TD
    subgraph Client["Client Interface"]
        UI["Next.js 14 Frontend Studio<br/>(/resumes, /consent, /synthetic, /datasets, /taxonomy)"]
    end

    subgraph CoreBackend["Core Business, Fine-Tuning & Governance (NestJS 10 / Bun)"]
        API["REST Controllers & Swagger"]
        AuthModule["AuthModule & Server-Side RBAC<br/>(PBKDF2/SHA-512 & HMAC-SHA256 JWT)"]
        AuthDecision["AuthorizationDecisionService<br/>(Purpose Limitation Engine)"]
        VaultService["PiiVaultService<br/>(AES-256-GCM Encrypted & Isolated)"]
        DocService["DocumentsService<br/>(Ingestion & Provenance Orchestrator)"]
        TrainService["TrainingService & Model Registry<br/>(LoRA/QLoRA Jobs & Publishing Gate)"]
        ExportGate["ExportService<br/>(Pre-Export Safety Gate & Manifest Gen)"]
    end

    subgraph AIService["AI, Fine-Tuning & Deep Extraction (FastAPI / Python 3.14)"]
        DocParser["Multi-Format Parser & Real OCR<br/>(PyMuPDF, python-docx, openpyxl, python-pptx)"]
        DeepExtractor["Deep Structured Extractor<br/>(Gemini 2.0 / GPT-4o-mini / Heuristic Engine)"]
        TrainingRunner["TrainingRunnerService<br/>(PEFT LoRA Config & Automated Benchmark Harness)"]
    end

    subgraph Storage["Persistence & Infrastructure Layer"]
        PG[("PostgreSQL 16<br/>(Prisma ORM, JSONB, Append-Only Logs)")]
        S3[("MinIO S3<br/>(Private Raw Documents, Exports & Model Adapters)")]
        Queue[("Redis 7 / BullMQ<br/>(Document Processing & Export Queues)")]
        MLflowStore[("MLflow 2.17<br/>(Lineage, DVC Hash & Experiment Tracking)")]
    end

    UI <-->|HTTPS REST + Bearer JWT| API
    API --> AuthModule
    API --> AuthDecision
    API --> VaultService
    API --> DocService
    API --> AuthenticHub
    API --> TrainService
    API --> ExportGate

    DocService -->|Internal HTTP| DocParser
    DocParser --> DeepExtractor
    AuthenticHub -->|Internal HTTP| AuthenticPipeline
    TrainService -->|Internal HTTP| TrainingRunner

    API -->|Prisma Client| PG
    VaultService -->|AES-256-GCM Encrypted| PG
    DocService -->|Presigned Key| S3
    AuthenticHub -->|Dual-IAM S3| S3
    ExportGate -->|DVC SHA-256 + Manifest| S3
    ExportGate -->|Record Run| MLflowStore
    API -->|Queue Jobs| Queue
```

---

## 2. Real Authorized Document Intelligence & Deep Extraction Engine

### 2.1 Multi-Format Ingestion & Cryptographic Signature Validation
The ingestion pipeline verifies all uploaded files using strict magic byte signatures rather than trusting user-supplied extensions or MIME headers (`apps/backend/src/documents/file-validator.util.ts`):

- **PDF**: `%PDF-` (`0x25 0x50 0x44 0x46`)
- **Office Open XML (DOCX, XLSX, PPTX)**: `PK\x03\x04` (`0x50 0x4B 0x03 0x04`)
- **PNG**: `\x89PNG\r\n\x1a\n` (`0x89 0x50 0x4E 0x47`)
- **JPEG/JPG**: `0xFF 0xD8 0xFF`
- **Security Scanners**: Blocks executable PE binaries (`MZ`), checks for malicious payloads (EICAR signature scanning), and computes immutable SHA-256 checksums.

### 2.2 13 Document Classifications
Documents are classified into 13 distinct types with confidence metrics and human override capabilities:
1. `RESUME` (Standard professional resume)
2. `CV` (Curriculum Vitae)
3. `ACADEMIC_CV` (Scholarly CV with publications and grants)
4. `PORTFOLIO` (Project showcases and design portfolios)
5. `TRANSCRIPT` (Official university academic transcripts)
6. `CERTIFICATE` (Professional licenses and credentials)
7. `RECOMMENDATION_LETTER` (Letters of endorsement/recommendation)
8. `RESEARCH_PAPER` (Peer-reviewed articles, preprints, theses)
9. `PROJECT_REPORT` (Technical reports and case studies)
10. `EMPLOYMENT_DOCUMENT` (Service records, employment verification letters)
11. `SCHOLARSHIP_DOCUMENT` (Fellowship and scholarship records)
12. `TRAINING_RECORD` (CPE/CPD attendance and training hours)
13. `OTHER` (Unclassified authorized documents)

### 2.3 Deep Structured Extraction Schemas
FastAPI leverages Pydantic v2 schemas (`services/ai-service/src/schemas/profile.py`) to extract comprehensive structured records:
- **Profile**: Full Name, Preferred Name, Email, Phone, Address, Nationality, Location, Languages, Professional Title, Summary, Career Objective, Industry, Profession, Career Level.
- **Education**: Institution, Faculty, Department, Degree, Major, Minor, Program, Study Mode, Start/Graduation Date, GPA, Academic Standing, Relevant Coursework, Academic Projects, Thesis Title, Achievements.
- **Work Experience**: Organization, Department, Job Title, Employment Type, Location, Start/End Date, Current Status, Responsibilities, Achievements, Tools & Technologies, Applied Skills, Measurable Business Impact (KPIs/Metrics).
- **13 Skill Taxonomies**: Technical, Domain Knowledge, Analytical, Problem Solving, Communication, Leadership, Research, Creative, Language, Interpersonal, Professional Ethics, Management, Digital Skills. Every skill item explicitly flags `is_explicit: bool` vs `is_inferred: bool`.
- **Projects**: Title, Description, Background, Problem Statement, Role, Personal Contribution vs Team Scope, Tools, Methodology, Challenges, Measurable Results, Lessons Learned.
- **Certifications**: Credential Name, Issuing Organization, License ID, Issue Date, Expiry Date, Training Hours, Verification URL, Status (`UNVERIFIED` by default).
- **Academic & Research**: Research Title, Abstract, Objectives, Methodology, Findings, Authors, Venues, DOI, Conference Presentations, Grant Funding.

### 2.4 Provenance & Evidence Tracking
Every extracted attribute is linked to an immutable provenance record (`FieldProvenanceRecord`):
```json
{
  "fieldPath": "experiences[0].job_title",
  "extractedValue": "Backend Developer",
  "normalizedValue": "Backend Developer",
  "source": {
    "documentId": "c92fa320-1b77-4fa6-8092-23fbe25d9921",
    "pageNumber": 1,
    "sectionName": "Work Experience",
    "sourceText": "Backend Developer at Tech Corp..."
  },
  "extractionMethod": "pdf_text_extraction",
  "confidenceScore": 0.96,
  "verificationStatus": "PENDING_REVIEW"
}
```

---

## 3. Consent-Governed PII Vault & Purpose Limitation Architecture

### 3.1 Architectural Separation
The system strictly enforces physical and logical separation across 5 boundaries:
1. **Original Document Storage**: Private MinIO S3 bucket, accessible only via short-lived presigned URLs.
2. **PII Vault**: High-security PostgreSQL table `PiiVault` storing sensitive fields encrypted with **AES-256-GCM**, keyed by pseudonymous `subject_id` (`SUB-XXXXXXXX`).
3. **Structured Extracted Data**: Clean `ParsedProfile` records containing only professional competencies without personal identifiers.
4. **Training-Eligible Dataset**: Anonymized datasets approved exclusively by the Training Eligibility Gate.
5. **Audit & Consent Records**: Append-only compliance ledgers (`ConsentRecord`, `ConsentHistory`, `ProcessingAuthorizationLog`, `PiiAccessLog`).

### 3.2 Granular Consent & Purpose Limitation Engine
Processing is governed by `AuthorizationDecisionService`:
- **Supported Purposes**: `DOCUMENT_EXTRACTION`, `PROFILE_MANAGEMENT`, `RESUME_ANALYSIS`, `PORTFOLIO_ANALYSIS`, `DATASET_PREPARATION`, `AI_MODEL_TRAINING`, `MODEL_FINE_TUNING`, `AI_EVALUATION`, `ACADEMIC_RESEARCH`, `SYSTEM_IMPROVEMENT`.
- **Enforcement Rules**:
  - A valid Consent ID alone does **not** grant unlimited processing rights.
  - Each processing operation validates:
    1. Consent status (`ACTIVE`).
    2. Date bounds (`granted_at <= now <= expires_at`).
    3. Document category inclusion (`permittedDataCategories`).
    4. Exact requested purpose (`permittedPurposes`).
  - Unauthorized requests are rejected immediately with `403 Forbidden` and logged in `ProcessingAuthorizationLog`.

### 3.3 Access Control & Right to be Forgotten (Purge Workflow)
- **Role-Based Access Control (6 DataHub Internal Roles)**:
  - `ADMIN`: Full administrative access, can view unmasked PII in the Vault (triggers an immutable `PiiAccessLog` audit record), approve Track A/B licenses, and promote models to `PRODUCTION`.
  - `ML_ENGINEER`, `ANNOTATOR`, `VIEWER`, `RESEARCHER`, `AUDITOR`: Completely barred from `PiiVault` decryption (HTTP 403 Forbidden). `RESEARCHER` and `AUDITOR` have strict Authentic DataHub track/read-only boundaries enforced by `AuthenticRbacPolicyService`.
- **Consent Revocation Workflow (2-Phase Storage Purge)**:
  - When consent is revoked (`POST /api/v1/consent/:id/revoke`), the system:
    1. Updates `ConsentRecord.status` to `WITHDRAWN` (`isActive = false`) and `Subject.status` to `CONSENT_WITHDRAWN`, creating an immutable snapshot in `ConsentHistory`.
    2. Hard-purges the document's PII entry in `PiiVault` (`isPurged = true`, payload wiped).
    3. Transitions `Document.trainingEligibilityStatus` to `CONSENT_WITHDRAWN` (or `DELETION_PENDING` if raw object deletion retries fail, enqueuing an idempotent job on BullMQ `consent-storage-cleanup`).
    4. Removes the raw file from MinIO/SeaweedFS storage (with 3x retry).
    5. Excludes the record permanently from all future training exports and records an audit alert if the document appeared in past exports.

---

## 4. 5-Level Data Quality Validation Gate

Every document entering the system is evaluated across 5 quality tiers (`apps/backend/src/documents/quality-validation.service.ts`):

| Level | Validation Name | Scope & Criteria | Output Action |
| :--- | :--- | :--- | :--- |
| **Level 1** | **File Integrity** | Magic byte validation, non-zero size, uncorrupted headers, anti-malware scan | Rejects corrupted uploads (HTTP 400) |
| **Level 2** | **Completeness & OCR** | Detects required sections (Skills, Experience, Education); verifies OCR confidence > 85% | Flags low-confidence scans for human review |
| **Level 3** | **Field Validation** | Validates date formats (YYYY-MM-DD), ensures graduation years are within realistic bounds (1960–2035) | Generates quality issue warnings |
| **Level 4** | **Timeline Consistency** | Detects chronological paradoxes (e.g., job start date after end date) | Flags inverted timelines as severity `ERROR` |
| **Level 5** | **Human Review & Provenance** | Human annotator audits side-by-side extracted values vs source text offsets | Grants `APPROVED` verification status |

---

## 5. Training Eligibility Gate

The `TrainingEligibilityService` acts as an absolute barrier separating general profile management from LLM training sets:

```mermaid
flowchart TD
    Doc["Uploaded Document"] --> CheckSynthetic{Is Synthetic?}
    CheckSynthetic -->|Yes| AutoApprove["APPROVED_FOR_TRAINING<br/>(Synthetic Zero-PII by design)"]
    CheckSynthetic -->|No (Real Data)| CheckConsent{Valid Consent ID?}
    
    CheckConsent -->|No| BlockNoConsent["RESTRICTED_NO_CONSENT<br/>(Blocked from training)"]
    CheckConsent -->|Yes| CheckRevoked{Consent Active?}
    
    CheckRevoked -->|Revoked / Expired| BlockRevoked["REVOKED_CONSENT_RESTRICTED<br/>(Permanent block & PII purged)"]
    CheckRevoked -->|Active| CheckTrainingPurpose{"AI_MODEL_TRAINING<br/>purpose granted?"}
    
    CheckTrainingPurpose -->|No| ProfileOnly["APPROVED_FOR_PROFILE_MANAGEMENT<br/>(Profile allowed, Training BLOCKED)"]
    CheckTrainingPurpose -->|Yes| CheckHumanReview{Human Review Status?}
    
    CheckHumanReview -->|Pending / Needs Correction| AwaitReview["PENDING_HUMAN_REVIEW<br/>(Awaiting verification)"]
    CheckHumanReview -->|Rejected| Rejected["REJECTED_QUALITY<br/>(Excluded)"]
    CheckHumanReview -->|Approved| QualityCheck{Level 1-4 Quality Pass?}
    
    QualityCheck -->|Pass| ApprovedTraining["APPROVED_FOR_TRAINING<br/>(Eligible for LLM Export)"]
    QualityCheck -->|Fail| QualityBlocked["RESTRICTED_QUALITY_ISSUES"]
```

The pre-export engine (`apps/backend/src/export/export.service.ts`) strictly queries documents matching:
```typescript
{
  trainingEligibilityStatus: 'APPROVED_FOR_TRAINING',
  isSynthetic: true // OR (real with active consent && status === 'APPROVED')
}
```
All export formatters (Alpaca, ChatML, ShareGPT) apply secondary regex redaction for any remaining email addresses or phone numbers.

---

## 6. Frontend Studio, Brand Identity & Universal Navigation System

The Next.js 14 frontend studio provides an enterprise-grade, clean light-themed UI designed for clarity, ergonomics, and rapid data exploration.

```mermaid
flowchart TD
    subgraph Navbar["Floating Capsule Navbar (Light Theme)"]
        Logo["InterviewX Logo<br/>(Dynamic 'X' + DataHub Node + Spark ✦)"]
        MainTrigger["Single Main Menu Trigger<br/>(❖ เมนูระบบทั้งหมด ▾)"]
        RolePill["Role Switcher & Action Pill<br/>(👑 Admin / DPO ▾ + Copied ✅)"]
    end

    subgraph Flyout["Floating Navigation Card (rounded-[28px] • 8 Modules / 4 Groups)"]
        M1["ภาพรวมระบบ: หน้าแรก (/)"]
        M2["1. เตรียมข้อมูล: อาชีพ & ทักษะ (/taxonomy)"]
        M3["1. เตรียมข้อมูล: สร้างข้อมูลจำลอง (/synthetic)"]
        M4["1. เตรียมข้อมูล: คลังเอกสาร & ตรวจทาน (/resumes)"]
        M5["2. คุณภาพ & เทรน AI: ศูนย์ควบคุมคุณภาพ (/quality)"]
        M6["2. คุณภาพ & เทรน AI: ส่งออกชุดข้อมูล & เทรน AI (/datasets)"]
        M7["3. PDPA & รายงาน: ความยินยอม & PII Vault (/consent)"]
        M8["3. PDPA & รายงาน: รายงานสมดุล & Audit (/analytics)"]
        M9["Swagger REST API (Port 4000)"]
    end

    subgraph ResponsiveReview["Responsive Review Studio (/resumes/:id/review)"]
        DesktopView["Side-by-Side Dual Pane (Desktop)"]
        MobileTabs["Thumb-friendly Tab Switcher (Mobile/Tablet)"]
        NavBarSuppression["Navbar Automatically Suppressed for Max Viewport"]
    end

    MainTrigger -->|Hover 70ms / Click| Flyout
    Navbar -.->|Suppressed on| ResponsiveReview
```

### 6.1 Modern Floating Capsule Navbar (`apps/frontend/src/components/navigation/IconNavigation.tsx`)
- **Aesthetic**: Floating glassmorphic white capsule (`bg-white/90 backdrop-blur-xl border border-slate-200/80 shadow-xl shadow-slate-200/50 rounded-full px-3 py-2`).
- **Brand Identity (`apps/frontend/src/components/brand/InterviewXLogo.tsx`)**:
  - Gradient icon badge (`from-blue-600 via-indigo-600 to-blue-500`).
  - Dynamic intersecting **"X"** stroke representing InterviewX agility and AI intelligence.
  - Central neural data node (`●`) representing DataHub consolidation.
  - Top-right intelligence sparkle (`✦`) symbolizing LLM generation and synthetic excellence.
- **Single Main Menu Trigger**:
  - Eliminates visual clutter by replacing multiple top-level buttons with one unified trigger: `[ ❖ เมนูระบบทั้งหมด (All Modules) [Active Page] ▾ ]`.
  - **Zero-Flicker Debounce**: 70ms opening delay (prevents accidental popups when crossing the mouse) and 150ms closing buffer (smooth cursor transition between trigger and menu card).
  - Highlights the current route with an active pill tag.
- **JWT Session & Role Pill (`ROLE_CONFIGS`)**:
  - Displays authenticated user's JWT role (`ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `RESEARCHER`, `AUDITOR`, `VIEWER`) with Dev-only role switcher disabled in production.
  - Integrated copy action: Clicking copies the backend API URL (`http://localhost:4000/api/v1`) with instant animated **`Copied ✅`** feedback, plus a `LogOut` button.
- **Mobile & Tablet Interaction**:
  - Automatically switches to a compact header with hamburger toggle.
  - On open, transforms into a close `✕` button with a cleanly stacked vertical drawer below.
- **Workspace Suppression**:
  - The floating navbar automatically unmounts on `/resumes/[id]/review` and `/login`, maximizing workspace focus.

### 6.2 Floating Modules Navigation Menu (`apps/frontend/src/components/navigation/FloatingNavigationMenu.tsx`)
- Sleek floating card (`rounded-[28px]`, `bg-white/95 backdrop-blur-2xl border border-slate-200/80 shadow-2xl`).
- Displays all **8 platform modules** (`/`, `/taxonomy`, `/synthetic`, `/resumes`, `/quality`, `/datasets`, `/consent`, `/analytics`) with bespoke pastel badge icons, Thai titles, and concise descriptions.
- Highlights active routes with `✓ อยู่ที่นี่` badge and soft blue container rings.
- Provides a direct link to the backend Swagger documentation (`http://localhost:4000/docs`).

---

## 7. Accredited Universities Knowledge Base (`INSTITUTIONS_BANK`)

To eliminate synthetic data bias and guarantee realistic educational records, the platform embeds a comprehensive registry of accredited institutions (`apps/backend/src/synthetic/synthetic.service.ts`):

### 7.1 Thai Universities (All 120+ Accredited Institutions)
Classified by academic tier, governance model, and geographic region:
1. **National Research Universities & Premier Autonomous Universities**:
   - จุฬาลงกรณ์มหาวิทยาลัย, มหาวิทยาลัยมหิดล, มหาวิทยาลัยเชียงใหม่, มหาวิทยาลัยขอนแก่น, มหาวิทยาลัยสงขลานครินทร์, มหาวิทยาลัยธรรมศาสตร์, มหาวิทยาลัยเกษตรศาสตร์, มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าธนบุรี (มจธ.), มหาวิทยาลัยเทคโนโลยีสุรนารี (มทส.).
2. **State & Autonomous Comprehensive Universities**:
   - มหาวิทยาลัยศรีนครินทรวิโรฒ (มศว), มหาวิทยาลัยศิลปากร, มหาวิทยาลัยบูรพา, มหาวิทยาลัยนเรศวร, มหาวิทยาลัยพะเยา, มหาวิทยาลัยแม่ฟ้าหลวง, มหาวิทยาลัยทักษิณ, มหาวิทยาลัยอุบลราชธานี, มหาวิทยาลัยมหาสารคาม, มหาวิทยาลัยรามคำแหง, มหาวิทยาลัยสุโขทัยธรรมาธิราช (มสธ.).
3. **Rajabhat University System (All 38 Campuses Nationwide)**:
   - Bangkok & Central: มรภ.สวนสุนันทา, มรภ.จันทรเกษม, มรภ.บ้านสมเด็จเจ้าพระยา, มรภ.พระนคร, มรภ.ธนบุรี, มรภ.พระนครศรีอยุธยา, มรภ.รำไพพรรณี, มรภ.ราชนครินทร์, มรภ.เพชรบุรี, มรภ.กาญจนบุรี, มรภ.นครปฐม, มรภ.วไลยอลงกรณ์, มรภ.หมู่บ้านจอมบึง, มรภ.ลพบุรี, มรภ.เทพสตรี.
   - Northern: มรภ.เชียงใหม่, มรภ.เชียงราย, มรภ.ลำปาง, มรภ.อุตรดิตถ์, มรภ.พิบูลสงคราม, มรภ.กำแพงเพชร, มรภ.เพชรบูรณ์, มรภ.นครสวรรค์.
   - Northeastern: มรภ.อุดรธานี, มรภ.อุบลราชธานี, มรภ.นครราชสีมา, มรภ.บุรีรัมย์, มรภ.สุรินทร์, มรภ.สกลนคร, มรภ.ร้อยเอ็ด, มรภ.มหาสารคาม, มรภ.เลย, มรภ.ชัยภูมิ, มรภ.ศรีสะเกษ.
   - Southern: มรภ.สุราษฎร์ธานี, มรภ.นครศรีธรรมราช, มรภ.ภูเก็ต, มรภ.สงขลา, มรภ.ยะลา.
4. **Rajamangala University of Technology (RMUT) System (All 9 Campuses)**:
   - มทร.ธัญบุรี, มทร.กรุงเทพ, มทร.พระนคร, มทร.รัตนโกสินทร์, มทร.ตะวันออก, มทร.สุวรรณภูมิ, มทร.ล้านนา, มทร.อีสาน, มทร.ศรีวิชัย.
5. **Private Universities & Specialized Academic Institutes**:
   - มหาวิทยาลัยอัสสัมชัญ (ABAC), มหาวิทยาลัยกรุงเทพ, มหาวิทยาลัยรังสิต, มหาวิทยาลัยหอการค้าไทย, มหาวิทยาลัยศรีปทุม, มหาวิทยาลัยพายัพ, สถาบันบัณฑิตพัฒนบริหารศาสตร์ (NIDA), สถาบันเทคโนโลยีพระจอมเกล้าเจ้าคุณทหารลาดกระบัง (สจล.), สถาบันเทคโนโลยีพระจอมเกล้าพระนครเหนือ (มจพ.), สถาบันเทคโนโลยีแห่งเอเชีย (AIT), สถาบันวิทยสิริเมธี (VISTEC).

### 7.2 Global Accredited Universities (50+ Leading Institutions)
- **United States & Canada**: Harvard, MIT, Stanford, UC Berkeley, Princeton, Columbia, Yale, Caltech, Carnegie Mellon, Cornell, UCLA, Univ of Washington, Univ of Toronto, McGill, UBC.
- **United Kingdom & Ireland**: Univ of Oxford, Univ of Cambridge, Imperial College London, UCL, LSE, Univ of Edinburgh, King's College London, Univ of Manchester, Trinity College Dublin.
- **Asia-Pacific**: National University of Singapore (NUS), Nanyang Technological University (NTU), Univ of Tokyo, Kyoto University, Tsinghua University, Peking University, Seoul National University, KAIST, University of Melbourne, University of Sydney, Australian National University, University of Hong Kong (HKU), HKUST.
- **Europe**: ETH Zurich, EPFL, TU Munich, Delft University of Technology, Sorbonne University, Karolinska Institute.

---

## 8. Dynamic Multi-Format PDF Synthesis & Raw Document Engine

To ensure that both real-world uploads and synthetic candidate profiles can be rendered and audited seamlessly in the Document Review Studio (`apps/backend/src/documents/documents.service.ts`):

- **Synthetic Dynamic PDF Synthesis**:
  - Synthetic records stored as structured JSON are compiled on demand into valid PDF format via dynamic PDF generation buffers.
  - When the frontend requests `/api/v1/documents/:id/raw`, synthetic documents return a standard PDF payload (`Content-Type: application/pdf`).
  - Fallback mechanisms return plain text structured summaries if binary parsing encounters non-standard encodings, preventing 404 Not Found errors on preview inspection.
- **Side-by-Side Review Workspace (`apps/frontend/src/app/resumes/[id]/review/page.tsx`)**:
  - Left pane displays the authentic rendered document (PDF or formatted text).
  - Right pane provides interactive provenance annotations, skill tags, and validation status controls.
  - Mobile/tablet view provides a touch-friendly switcher between Document Viewer and Structured Corrections.

---

## 9. AI Fine-Tuning Pipeline, Benchmark Harness & Model Registry

InterviewX DataHub extends beyond dataset collection into autonomous model fine-tuning orchestration and registry governance:

```mermaid
flowchart LR
    Dataset["Locked Dataset Export<br/>(manifest.json + DVC Hash)"] --> JobRunner["TrainingRunnerService<br/>(PEFT LoRA / QLoRA 4-bit)"]
    JobRunner --> Checkpoint["Adapter Weights Checkpoint<br/>(MinIO S3 URI)"]
    Checkpoint --> Benchmark["Automated Benchmark Harness<br/>(STAR, Tech Depth, Thai Fluency, Zero-PII)"]
    Benchmark --> Gate{"Integrity Gate<br/>(Score ไม่ต่ำกว่า 0.80 & Zero-PII?)"}
    Gate -- Passed --> RegCandidate["Model Registry<br/>(Status: CANDIDATE)"]
    RegCandidate --> Promote["Admin Promotion<br/>(CANDIDATE ➔ STAGING ➔ PRODUCTION)"]
    Promote --> Core["InterviewX Core Serving<br/>(/training/models/active)"]
    Gate -- Failed --> Blocked["Promotion Blocked<br/>(Audit Flagged)"]
```

### 9.1 LoRA & QLoRA Fine-Tuning Runner (`DRY_RUN` vs `REAL_TRAINING`)
- **Explicit Execution Modes**:
  - `DRY_RUN` (default): Validates PEFT/LoRA hyperparameters and target modules (`q_proj`, `k_proj`, `v_proj`, `o_proj`, `gate_proj`, `up_proj`, `down_proj`) without fabricating loss curves, checkpoints (`checkpoint_uri = null`), or fake `ModelVersion` registrations.
  - `REAL_TRAINING`: Requires a persisted `DatasetExport` artifact in MinIO, downloads and validates JSON/JSONL schema + Zero-PII across every record, and dispatches to a configured `GPU_TRAINING_WORKER_URL` or OpenAI Fine-Tuning API (for `gpt-*` base models when `OPENAI_API_KEY` is set). Returns HTTP `503 Service Unavailable` honestly if neither backend is configured.
- **MLflow Experiment Lineage**: Records dataset export and fine-tuning runs via MLflow REST API (`runs/create` + `runs/log-batch`), returning `null` (never fabricated run IDs) when MLflow is offline.

### 9.2 Automated Evaluation Harness (Fail-Closed)
- Rejects placeholder URIs (`pending://`, `simulated://`).
- Evaluates supplied real model `generated_outputs` for JSON format adherence, structured completeness, and Zero-PII regex scanning (`scan_text_for_pii`), or delegates to `GPU_TRAINING_WORKER_URL/v1/evaluate`.
- When neither a GPU evaluator nor real generated outputs are provided, returns fail-closed `NOT_EVALUATED` (`rubric_score = null`, `zero_pii_verified = false`, `overall_quality_pass = false`).

### 9.3 Model Registry & 8-Point Production Integrity Gate
- Four lifecycle stages: `CANDIDATE` ➔ `STAGING` ➔ `PRODUCTION` ➔ `ARCHIVED`.
- **8-Point Production Gate Enforcement** (`ADMIN` only):
  1. Valid non-placeholder `artifactUri` (blocks `pending://` / `simulated://`).
  2. Real artifact verified in Object Storage via `MinioService.artifactExists()` (or remote `ft:*` OpenAI model ID).
  3. Linked `TrainingJob` status is `COMPLETED` and NOT a `DRY_RUN` / `CONFIG_ONLY_DRY_RUN`.
  4. Linked real-data `DatasetExport` has zero withdrawn/inactive PDPA consents.
  5. `benchmarkScore !== null` and `benchmarkScore >= minQualityScore` (default `0.80`).
  6. `piiScanPassed === true`.
  7. Atomic archival of any prior `PRODUCTION` model version with the same `name`.
  8. Immutable `AuditLog` (`MODEL_PROMOTED_TO_PRODUCTION`) recording approver and metadata.
- Provides active production deployment metadata via `GET /api/v1/training/models/active` (returns `deploymentEndpoint: null` when unconfigured rather than fabricating an internal URL).

---

## 10. Authentic DataHub Subsystem (M1–M4)

Strictly additive subsystem isolated from synthetic generation and candidate-consent workflows, governing verified external occupational, assessment, and research corpora:

### 10.1 Database Governance & Immutability (`apps/backend/prisma/schema.prisma`)
- **8 Dedicated Tables**: `authentic_datasets`, `authentic_dataset_sources`, `authentic_license_reviews`, `authentic_import_runs`, `authentic_raw_artifacts`, `authentic_dataset_records`, `authentic_dataset_versions`, `authentic_dataset_exports`.
- **Authenticity Classes (`AuthenticClass`)**: Class `A` (Official occupational taxonomies), `B` (Research / auxiliary transcripts), `C` (Official assessment/proficiency frameworks), `D` (Gated academic interview datasets), `E` (Unverified/scraped/LLM-synthesized — permanently blocked).
- **Database-Level Hardening (Migrations M1, M2, M4)**:
  - PostgreSQL `CHECK` constraints blocking Class E from approved tracks, enforcing dual-flag commercial approval (`commercial_allowed = license_allows_commercial AND project_commercial_approved`), locking auxiliary workplace transcripts to `TRACK_B_RESEARCH_ONLY`, and enforcing track-matched export buckets.
  - PostgreSQL triggers blocking `UPDATE`/`DELETE` on `authentic_raw_artifacts` and blocking mutations to `authentic_dataset_records.original_text`.

### 10.2 Dual-IAM S3 Storage Isolation (`apps/backend/src/storage/authentic-storage.service.ts`)
- Strictly enumerated 5 buckets (`AuthenticBucket`): `authentic-raw-commercial`, `authentic-processed-commercial`, `authentic-raw-research`, `authentic-processed-research`, `authentic-governance-artifacts`.
- Supports independent Track A, Track B, and Governance S3 IAM credentials (`S3_TRACK_A_*`, `S3_TRACK_B_*`, `S3_GOVERNANCE_*`, template in `infra/seaweedfs/s3.production.example.json`), verified via cross-track `403 AccessDenied` probes.

### 10.3 RBAC, Sync Worker, Version Freeze & Export Gate
- **6-Role RBAC (`AuthenticRbacPolicyService`, `AuthenticPermissionsGuard`)**: Enforces strict boundaries across `ADMIN`, `ML_ENGINEER`, `ANNOTATOR`, `RESEARCHER`, `AUDITOR`, and `VIEWER` (e.g., `ML_ENGINEER` cannot approve licenses or view Track B; `RESEARCHER` is restricted to Track B; `AUDITOR` is strictly read-only).
- **FastAPI Zero-AI Extraction (`services/ai-service/src/routers/authentic.py`)**: Supports `CSV`, `JSON`, `JSONL`, `PDF`, `HTML`, `XML`, and `ZIP_CSV` with pre-parse SHA-256 verification, verbatim `original_text` preservation, and explicit quarantine JSONL emission for malformed/duplicate records.
- **Sync & Version Freeze (`AuthenticSyncWorkerService`, `AuthenticVersionManagerService`, `AuthenticSnapshotFreezeService`)**: Idempotent run tracking with checkpoint recovery, Merkle SHA-256 content digest, immutable manifest snapshots (including optional Stage 7 `quality_evidence_snapshot`), and fail-closed `AuthenticExportEligibilityService` requiring `FROZEN` status and track matching before export.

### 10.4 Data Quality Improvement Milestone (Stages 1–8)
Additive quality governance layer spanning PostgreSQL 16 (6 additive migrations `20261206200000`–`20261206250000`, 50 tables total), NestJS (`/api/v1/authentic/quality/...`), FastAPI (`/internal/v1/quality/...`), and Next.js (`/quality`):
- **Stage 2 — Language Consistency & Derived Records**: Deterministic `th`/`en`/`mixed` validation (`authentic_record_quality_flags`), non-destructive derived records (`authentic_derived_records`, `is_authentic_source = false`), read-only synthetic diagnostic (`POST /authentic/quality/language/evaluate-synthetic`), and Thai generator alignment across all 10 synthetic types.
- **Stage 3 — Exact & Lexical Duplicate Detection**: Track-isolated `EXACT_DUPLICATE` / `LEXICAL_SIMILARITY` / `REVIEW_REQUIRED` detection with Thai TCC + MinHash LSH candidate blocking (`authentic_similarity_pairs`).
- **Stage 4 — Semantic Similarity & Intent/Competency Analysis**: Pluggable `EmbeddingProvider` (`GEMINI`, `OPENAI` with PII pre-flight redaction, retry, timeout, fail-closed `503`/`502`), track-isolated `authentic_embedding_cache` (raw vectors never returned via API), `SEMANTIC_SIMILARITY`, and derived `authentic_record_intent_competencies`.
- **Stage 5 — 8-Dimension Dataset Diversity Analysis**: Shannon/Normalized Entropy, Simpson Index, Gini Concentration, Top-k share, small-sample guard, and authentic-only coverage gap detection (`authentic_diversity_assessments`, `authentic_diversity_findings`).
- **Stage 6 — Centralized Quality Assessment & Human Review RBAC**: Aggregates Stage 2–5 evidence under versioned policy `qual-policy-1.0.0` (`authentic_quality_assessments`, append-only `authentic_quality_review_history`), track-eligible reviewer assignment, and `ADMIN`-only `OVERRIDDEN` decisions.
- **Stage 7 — M4 Freeze Integration & 4 Intended-Use Readiness Decisions**: Seals optional `quality_evidence_snapshot` into `manifest_snapshot_json` & `manifest_integrity_hash` during M4 freeze, and persists 4 independent readiness decisions (`AUTHENTIC_DATA_AVAILABILITY`, `RAG_READINESS`, `FINETUNING_READINESS`, `BENCHMARK_READINESS`) in append-only `authentic_readiness_evaluations`.
- **Stage 8 — Quality Governance, Human Review & Version Freeze Audit UI (`/quality`)**: RBAC-aware Track A/B dashboard displaying the 4 independent readiness decisions, Stage 6 central assessments with full Human Review workflow (`AssessmentReviewPanel`: 9-dimension breakdown, ADMIN track-aware reviewer assignment, `IN_REVIEW`/`APPROVED`/`REJECTED`/`NEEDS_REVISION`/ADMIN-only `OVERRIDDEN` transitions with mandatory reasons, append-only review history), M4 Version Freeze & Governance Audit viewer (`VersionFreezeAuditPanel`: dataset version lifecycle, read-only frozen manifest + `quality_evidence_snapshot` + independent `manifest_integrity_hash` verification, and ADMIN/AUDITOR audit logs), Stage 2 authentic language flags + separated `SYNTHETIC_DIAGNOSTIC_ONLY` audit panel, Stages 3–4 similarity & embedding cache metadata, and Stage 5 diversity assessments. Verified via 43/43 live Docker E2E & 6-role HTTP RBAC assertions.

---

## 11. Verification & Automated Test Matrix

Test suites present in the repository:

### 11.1 Backend Test Suite (`cd apps/backend && bun test src/`)
30 test files (`*.spec.ts`, 161 passing tests, 632 assertions):
- **Core Auth, Consent & Governance**: `auth/guards.spec.ts`, `auth/auth.service.spec.ts`, `consent/pii-vault.service.spec.ts`, `consent/consent.service.spec.ts`.
- **Documents, Taxonomy, Synthetic, Export, Queue, Analytics & Training**: `documents/file-validator.spec.ts`, `documents/training-eligibility.service.spec.ts`, `documents/documents.service.spec.ts`, `export/export.service.spec.ts`, `queue/queue.service.spec.ts`, `analytics/analytics.service.spec.ts`, `taxonomy/taxonomy.service.spec.ts`, `synthetic/synthetic.service.spec.ts`, `training/training.service.spec.ts`.
- **Authentic DataHub (M1–M4 & Quality Stages 2–7)**: `authentic/authentic-rbac.policy.spec.ts`, `authentic/authentic-permissions.guard.spec.ts`, `authentic/authentic-registry.service.spec.ts`, `authentic/authentic-license-review.service.spec.ts`, `authentic/authentic-record.repository.spec.ts`, `authentic/authentic-export-eligibility.service.spec.ts`, `authentic/authentic-sync-worker.service.spec.ts`, `authentic/authentic-version-freeze.service.spec.ts`, `authentic/authentic-language-quality.service.spec.ts`, `authentic/authentic-similarity.service.spec.ts`, `authentic/authentic-semantic-quality.service.spec.ts`, `authentic/authentic-diversity.service.spec.ts`, `authentic/authentic-quality-assessment.service.spec.ts`, `authentic/authentic-readiness.service.spec.ts`, `storage/authentic-storage.service.spec.ts`.
- **Single Job Domain Rebaseline (`DS01–DS06` & Core Bundle)**: `interview-datasets/interview-datasets.service.spec.ts`, `interview-datasets/core-bundle-export.service.spec.ts`.

### 11.2 AI Service, Frontend & Pipeline Test Suites
- **AI Service (`cd services/ai-service && pytest -v`)** — 13 test files (91 passing non-raw tests; 6 pre-existing M3 raw-binary fixtures require gitignored `data/authentic/raw/*`): `test_training_runner.py`, `test_parser_unicode_pdf.py`, `test_deep_extraction.py`, `test_extractor.py`, `test_consistency_engine.py`, `test_universal_generator.py`, `test_authentic_pipeline_m3.py`, Stage 2–5 quality suites (`test_stage2_language_validation.py`–`test_stage5_diversity_analysis.py`), plus Rebaseline suites (`test_llm_provider_option_a.py`, `test_interview_datasets_ds01_ds06.py`).
- **Frontend (`cd apps/frontend && bun test src/`)** — `src/config/__tests__/domain-scope.test.ts` (3 passing tests, 11 assertions).
- **Authentic Collection Pipeline (`PYTHONPATH=data/authentic/scripts pytest -v data/authentic/scripts/test_pipeline_invariants.py`)** — 5 passing tests (policy, track separation, and checksum invariants).
- **CI/CD Automation**: `.github/workflows/ci.yml` executes Backend, Frontend, AI Service (including Option A zero-LangChain guard), and Authentic Invariants on push/PR.

### 11.3 Typecheck, Lint & Production Build Gates
- `apps/backend`: `bunx prisma validate`, `bun run typecheck` (`tsc --noEmit`), `bun run lint`, `bun run build` (`nest build`).
- `apps/frontend`: `bun run typecheck` (`tsc --noEmit`), `bun run lint`, `bun run build` (`next build`).

---

## 12. Operational & Deployment Guide

### 12.1 Local Development & Production Migrations
```bash
# Start all infrastructure (Postgres, MinIO, Redis, MLflow with persistent mlflowdata volume)
docker-compose up -d postgres minio redis mlflow

# Apply committed Prisma Migrations (production-safe)
cd apps/backend
bun run prisma:migrate:deploy
bun run prisma:generate

# Run NestJS Backend (Port 4000)
bun run start:dev

# Run FastAPI AI Service (Port 8000)
cd services/ai-service
source .venv/bin/activate
uvicorn src.main:app --host 0.0.0.0 --port 8000 --reload

# Run Next.js Frontend Studio (Port 3000)
cd apps/frontend
bun run dev
```

### 12.2 External Infrastructure Prerequisites (Honest Operational Boundaries)
- **GPU Fine-Tuning (`REAL_TRAINING`)**: Requires either a running GPU worker configured via `GPU_TRAINING_WORKER_URL` or `OPENAI_API_KEY` with a supported `gpt-*` base model; otherwise `REAL_TRAINING` intentionally fails with HTTP `503`.
- **OCR for Scanned PDFs/Images**: Requires `tesseract-ocr` + `tesseract-ocr-tha` + `tesseract-ocr-eng` (included in `services/ai-service/Dockerfile`; if absent on a local host, parser records explicit OCR limitations instead of fabricating text).
- **Required Production Secrets**: `JWT_SECRET`, `PII_VAULT_MASTER_KEY`, `INTERNAL_SERVICE_KEY`, and `CORS_ALLOWED_ORIGINS` must be explicitly configured when `NODE_ENV=production`.

### 12.3 Service Endpoints
- **Frontend Studio**: `http://localhost:3000` (`/login`, `/resumes`, `/consent`, `/synthetic`, `/datasets`, `/taxonomy`, `/analytics`, `/quality`)
- **Backend Swagger API Documentation**: `http://localhost:4000/docs`
- **MinIO / SeaweedFS S3 Console**: `http://localhost:9001`
- **MLflow Tracking Server**: `http://localhost:5001`

### 12.4 Local / QA Test Accounts (All 6 RBAC Roles)
> **Security Notice**: The accounts below are provisioned strictly for **Local Development / Internal QA Testing** on `http://localhost:3000/login`. Never seed or reuse these credentials in Production environments.

| Role | Email | Password | User ID (For Reviewer Assignment) | Primary Verification Scope |
| :--- | :--- | :--- | :--- | :--- |
| **ADMIN** | `qa-admin@interviewx.internal` | `InterviewX#Admin2026` | `8fd20148-f3fc-4566-a92a-307c243b5898` | Full access (Track A & B, PII Vault, Assign Reviewer, Admin Override, Governance Audit Logs) |
| **ML_ENGINEER** | `qa-ml@interviewx.internal` | `InterviewX#ML2026` | `e0fd9a47-cf26-417e-b3c6-f2063ae53b8a` | **Track A (Commercial)** only — run quality/readiness, export & training (Track B & PII Vault blocked `403`) |
| **ANNOTATOR** | `qa-annotator@interviewx.internal` | `InterviewX#Anno2026` | `cc29a527-41c7-4554-a11f-a660a46c156c` | **Track A** assigned assessments/records — Human Review transitions (Track B & Admin Override blocked `403`) |
| **RESEARCHER** | `qa-researcher@interviewx.internal` | `InterviewX#Res2026` | `be867515-52b8-4dc1-8086-4ea90a6c5599` | **Track B (Research Only)** — run & review Track B assessments (Track A & Audit Logs blocked `403`) |
| **AUDITOR** | `qa-auditor@interviewx.internal` | `InterviewX#Audit2026` | `ac1a96ac-4080-4f07-9154-03d611f9c180` | Read-only across **Track A & B**, Frozen Manifest verification, Governance Audit Logs (mutations blocked `403`) |
| **VIEWER** | `qa-viewer@interviewx.internal` | `InterviewX#View2026` | `4bf52032-13a9-40f7-8e13-137f5afaa039` | Basic dashboard read-only (`/quality` Authentic Governance & Audit Logs blocked `403`) |

**Default local administrator**

On startup in development mode, the backend creates this account if the database has no administrator. Use these built-in development defaults at `http://localhost:3000/login`.

| Email | Default password | Role |
| :--- | :--- | :--- |
| `admin@interviewx.internal` | `AdminPassword2026!` | `ADMIN` |

**Quick QA Walkthrough for `/quality` Human Review:**
1. Login as `qa-admin@interviewx.internal` at `/login` → open `/quality` → click **สร้างการประเมินรอบใหม่** → click the assessment card → assign `qa-annotator` (`cc29a527-41c7-4554-a11f-a660a46c156c`) for Track A or `qa-researcher` (`be867515-52b8-4dc1-8086-4ea90a6c5599`) for Track B.
2. Logout and login as `qa-annotator` or `qa-researcher` → open `/quality` → submit Human Review decisions (`กำลังตรวจสอบ`, `ขอแก้ไขเพิ่มเติม`, `ไม่ผ่านการตรวจ`, `อนุมัติผ่าน`) and verify the append-only Review History timeline.

---

## 13. Single Job Domain Rebaseline (`DS01–DS06`, Option A LLM Gateway & Core Integration)

Following the approved Rebaseline (`docs/03_DataHub_Rebaseline_Audit/`, `APPROVAL`), DataHub extends its governance backbone to support **Software & IT Internship / Entry-level Interview** datasets without removing universal taxonomy or authentic raw records:

- **Active Domain Policy (`apps/backend/src/authentic/domain-scope.config.ts`)**:
  - Wave 1 MVP Active Roles: `frontend_developer`, `backend_developer` (with additive taxonomy entries `qa_software_tester`, `it_support`, `career_intern` in `apps/backend/src/taxonomy/seed-data.ts`).
  - Core Rubric: strictly 4 dimensions (`Relevance_Accuracy`, `Structure`, `Logic`, `Completeness`, scale `0–100`), with `NFR02` gate `Pearson r >= 0.70` (target `0.75`) and `MAE <= 15`.
- **Additive Schema & Immutability (`20261213000000_add_interview_domain_datasets_ds01_ds06`)**:
  - 7 additive tables (`interview_role_competencies`, `interview_technical_knowledge`, `interview_question_bank_items`, `interview_rubric_anchors`, `interview_reference_answers`, `interview_evaluation_cases`, `core_dataset_export_bundles`) + `fn_prevent_published_interview_record_mutation()` trigger + `chk_ds06_gold_standard_requires_expert`.
- **12-Dimension Quality Policy (`qual-policy-2.0.0`) & NestJS Module (`apps/backend/src/interview-datasets/`)**:
  - Enforces non-auto-approval (`VALIDATED` max via automation; `APPROVED` requires explicit Expert Review) and exports fail-closed **7-File Core Bundles** (`role_competencies.json`, `technical_knowledge.jsonl`, `question_bank.json`, `rubric.json`, `reference_answers.jsonl`, `evaluation_cases.jsonl`, `dataset_manifest.json` with canonical SHA-256 `manifest_integrity_hash` and 6-key traceability).
- **Option A AI Service (`services/ai-service/`) — Zero LangChain / LangGraph**:
  - `src/services/llm_provider.py` (`BaseLlmProvider` + `GeminiLlmProvider` + `OpenAiLlmProvider` + `CircuitBreakerState` tripping at 5 failures + PII scrubbing + token tracking) and `src/services/prompt_registry.py` (`prompt_hash` SHA-256).
  - `src/routers/interview_datasets.py` (`/internal/v1/interview-datasets/*`), `src/schemas/interview_datasets.py`, `src/services/interview_dataset_validator.py` (12-dim bundle validation & `NFR02` Pearson `r`/MAE calibration), and `src/services/data_banks/software_it_banks.py`.
- **Frontend `/quality` Tab & CI/CD**:
  - Added `ชุดข้อมูลสัมภาษณ์ IT (DS01–DS06)` tab (`InterviewDatasetGovernancePanel.tsx`), frontend unit test (`apps/frontend/src/config/__tests__/domain-scope.test.ts`), and `.github/workflows/ci.yml`.
- **Database Scale & Live Baseline**:
  - Total schema now comprises **56 Prisma application models** (**57 physical PostgreSQL tables** including `_prisma_migrations`) with 13 committed migrations.
  - Starter curated Wave 1 baseline (`DS01`: 4, `DS02`: 4, `DS03`: 6, `DS04`: 4 Core Rubric anchors, `DS05`: 4 multi-path/STAR answers) enters in `VALIDATED` state awaiting explicit Human/Expert Review in `/quality` (never auto-approved; `DS06` Gold Standard remains empty until expert-scored calibration).
