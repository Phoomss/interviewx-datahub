# 11. Stage 2 Integration Plan — MinIO & PostgreSQL for Authentic Datasets

> **Status:** Architecture & Integration Design Document ONLY (Stage 2 Blueprint).  
> **Non-Disruption Guarantee:** Per Phase 2 instructions, **no existing production backend workflows, Prisma migrations, or existing database tables were modified** during Stage 1 local pipeline execution.

---

## 1. Architectural Alignment with InterviewX DataHub

Per [AGENTS.md](file:///Users/mac/Desktop/interviewx-datahub/AGENTS.md) and [SYSTEM.md](file:///Users/mac/Desktop/interviewx-datahub/SYSTEM.md):
- **NestJS (`apps/backend`)** remains the **single owner** of PostgreSQL writes, REST APIs, RBAC, and export gating.
- **FastAPI (`services/ai-service`)** handles document/file parsing, Pydantic v2 validation, and schema normalization (stateless; no direct PostgreSQL writes).
- **MinIO (S3)** stores immutable raw artifacts, license snapshots, and versioned processed JSONL/Parquet outputs with strict **bucket/prefix isolation** between Track A and Track B.
- **PostgreSQL 16 (Prisma ORM)** stores dataset source registries, cryptographic checksums, record-level provenance, license/commercial gates, and export lineage.

---

## 2. MinIO Object Storage Layout (Strict Track Isolation)

Create dedicated private buckets (or strict IAM-enforced bucket policies) separate from candidate `raw-documents`:

| MinIO Bucket | Purpose | IAM / Export Access Policy |
| :--- | :--- | :--- |
| `authentic-raw-track-a` | Immutable original downloads for verified **Commercial-Safe (Track A)** sources (`O*NET 31.0`, `ESCO v1.2.1`, `TPQI`, `OPM`, `VA PBI`, `UK Success Profiles`, `ILR Speaking`, offline `BLS OOH` / `ILO ISCO-08`) | Read-only for Ingestion Worker & `ADMIN` / `ML_ENGINEER`; write-once (Object Lock / versioning recommended) |
| `authentic-processed-track-a` | Normalized JSONL/Parquet corpora derived **exclusively** from `authentic-raw-track-a`, with all 12 source metadata fields + SHA-256 links | Eligible for Commercial RAG & Commercial Training Export Gate (`commercial_allowed = true` verified) |
| `authentic-raw-track-b-research` | Strictly isolated **Research-Only & Optional Auxiliary** sources (`MIT Interview` post-DUA, `RecruitView` post-DUA, `AnthropicInterviewer` auxiliary workplace corpus) | **HARD BLOCKED** from Commercial Export Worker IAM role; accessible only to `RESEARCHER` / `ADMIN` with audit logging |
| `authentic-processed-track-b-research` | Normalized Research-Only corpora (`commercial_allowed = false`) | **HARD BLOCKED** from Commercial Export Gate; academic/internal evaluation use only |
| `authentic-governance-artifacts` | Versioned manifests (`source_inventory.json`, `SHA256SUMS.txt`), license snapshots, and compliance reports | Read-only audit trail for `ADMIN`, `AUDITOR`, `ML_ENGINEER` |

**Object Key Convention:**
```text
authentic-raw-track-a/{source_id}/{version_or_date}/{original_file_name}
authentic-processed-track-a/{dataset_release_version}/{record_type}/{source_id}.jsonl
authentic-raw-track-b-research/{source_id}/{version_or_date}/{original_file_name}
authentic-processed-track-b-research/{dataset_release_version}/{record_type}/{source_id}.jsonl
```

---

## 3. Proposed PostgreSQL / Prisma Schema Extension (Stage 2 Migration Blueprint)

Add new isolated models to [schema.prisma](file:///Users/mac/Desktop/interviewx-datahub/apps/backend/prisma/schema.prisma) (without modifying existing `Document`, `PiiVault`, or `ConsentRecord` tables):

```prisma
enum AuthenticClass {
  A_OFFICIAL_OCCUPATIONAL
  B_REAL_HUMAN_PARTICIPANT
  C_EXPERT_ASSESSMENT
  D_ACADEMIC_RESEARCH
  E_UNVERIFIED_OR_UNKNOWN
}

enum AuthenticTrack {
  TRACK_A_COMMERCIAL
  TRACK_B_RESEARCH_ONLY
  PENDING_REVIEW
  REJECTED_CLASS_E
}

enum SourceVerificationStatus {
  VERIFIED_APPROVED
  VERIFIED_RESEARCH_ONLY_GATED
  VERIFIED_AUXILIARY_RESEARCH_ONLY
  PENDING_LICENSE_REVIEW
  BLOCKED_WAF_MANUAL_DOWNLOAD
  REJECTED_UNVERIFIED_OR_SYNTHETIC
}

model AuthenticDatasetSource {
  id                          String                   @id @default(uuid())
  sourceId                    String                   @unique @map("source_id") // e.g., SRC-A-ONET-31
  sourceName                  String                   @map("source_name")
  sourceUrl                   String                   @map("source_url")
  originalFileName            String                   @map("original_file_name")
  publicationOrUpdateDate     String                   @map("publication_or_update_date")
  collectionDate              DateTime                 @map("collection_date")
  license                     String                   @db.Text
  licenseUrl                  String?                  @map("license_url")
  codeLicenseIfSeparate       String?                  @map("code_license_if_separate")
  attributionRequirement      String                   @map("attribution_requirement") @db.Text
  modificationRequirement     String                   @map("modification_requirement") @db.Text
  language                    String
  dataCollectionMethod        String                   @map("data_collection_method") @db.Text
  authenticityType            AuthenticClass           @map("authenticity_type")
  humanGeneratedOrOfficial    String                   @map("human_generated_or_official") @db.Text
  verificationStatus          SourceVerificationStatus @map("verification_status")
  track                       AuthenticTrack
  commercialAllowed           Boolean                  @default(false) @map("commercial_allowed")
  domainScope                 String                   @map("domain_scope")
  interviewxCategories        Json                     @map("interviewx_categories")
  verifiedByUserId            String?                  @map("verified_by_user_id")
  verifiedAt                  DateTime?                @map("verified_at")
  createdAt                   DateTime                 @default(now()) @map("created_at")
  updatedAt                   DateTime                 @updatedAt @map("updated_at")

  rawArtifacts                AuthenticRawArtifact[]
  records                     AuthenticDatasetRecord[]

  @@index([track, commercialAllowed])
  @@index([authenticityType, verificationStatus])
  @@map("authentic_dataset_sources")
}

model AuthenticRawArtifact {
  id                 String                 @id @default(uuid())
  sourceRefId        String                 @map("source_ref_id")
  originalFileName   String                 @map("original_file_name")
  minioBucket        String                 @map("minio_bucket")
  minioObjectKey     String                 @unique @map("minio_object_key")
  sizeBytes          BigInt                 @map("size_bytes")
  sha256             String                 @db.VarChar(64)
  httpReceiptJson    Json?                  @map("http_receipt_json")
  collectedAt        DateTime               @default(now()) @map("collected_at")

  source             AuthenticDatasetSource @relation(fields: [sourceRefId], references: [id], onDelete: Restrict)
  records            AuthenticDatasetRecord[]

  @@index([sourceRefId])
  @@index([sha256])
  @@map("authentic_raw_artifacts")
}

model AuthenticDatasetRecord {
  id                     String                 @id @default(uuid())
  recordId               String                 @unique @map("record_id")
  sourceRefId            String                 @map("source_ref_id")
  rawArtifactId          String                 @map("raw_artifact_id")
  recordType             String                 @map("record_type") // occupation, skill_or_competency, assessment_rubric, etc.
  track                  AuthenticTrack
  commercialAllowed      Boolean                @default(false) @map("commercial_allowed")
  domainScope            String                 @map("domain_scope")
  originalLanguage       String                 @map("original_language")
  originalTitle          String?                @map("original_title")
  originalText           String                 @map("original_text") @db.Text
  originalRecordRef      String                 @map("original_record_ref")
  rawFileSha256          String                 @map("raw_file_sha256") @db.VarChar(64)
  normalizedFields       Json                   @map("normalized_fields")
  pipelineVersion        String                 @map("pipeline_version")
  createdAt              DateTime               @default(now()) @map("created_at")

  source                 AuthenticDatasetSource @relation(fields: [sourceRefId], references: [id], onDelete: Restrict)
  rawArtifact            AuthenticRawArtifact   @relation(fields: [rawArtifactId], references: [id], onDelete: Restrict)

  @@index([track, commercialAllowed, recordType])
  @@index([sourceRefId, recordType])
  @@index([originalLanguage])
  @@map("authentic_dataset_records")
}
```

### Database-Level & Application-Level Check Constraints (Defense-in-Depth)
Add PostgreSQL `CHECK` constraints in the Stage 2 SQL migration so bad data is rejected even at the storage layer:
1. `CHECK (NOT (authenticity_type = 'E_UNVERIFIED_OR_UNKNOWN' AND commercial_allowed = true))`
2. `CHECK (NOT (track = 'TRACK_B_RESEARCH_ONLY' AND commercial_allowed = true))`
3. `CHECK (NOT (track = 'PENDING_REVIEW' AND commercial_allowed = true))`
4. `CHECK (NOT (track = 'TRACK_A_COMMERCIAL' AND commercial_allowed = false))`
5. `CHECK (NOT (record_type = 'auxiliary_workplace_interview_transcript' AND track <> 'TRACK_B_RESEARCH_ONLY'))`

---

## 4. NestJS & FastAPI Stage 2 Integration Workflow

1. **NestJS `AuthenticDatasetsModule` (`apps/backend/src/authentic-datasets/`)**:
   - `POST /api/v1/authentic-datasets/sync-manifest` (`ADMIN` only): Imports validated `source_inventory.json` and `sha256_manifest.json`, uploads verified raw files to the track-appropriate MinIO bucket, and records `AuthenticRawArtifact` rows + `AuditLog`.
   - `GET /api/v1/authentic-datasets/sources`: Filterable by `track`, `authenticityType`, `commercialAllowed`, `language`.
   - `POST /api/v1/authentic-datasets/exports/commercial` (`ML_ENGINEER` / `ADMIN`): **Hard-coded query filter**:
     ```typescript
     where: {
       track: 'TRACK_A_COMMERCIAL',
       commercialAllowed: true,
       source: {
         authenticityType: { not: 'E_UNVERIFIED_OR_UNKNOWN' },
         verificationStatus: 'VERIFIED_APPROVED',
       },
     }
     ```
     Automatically bundles `ATTRIBUTION_NOTICES.md` and `LICENSE_VERIFICATION_MATRIX.json` alongside every commercial export artifact in MinIO and logs the SHA-256 dataset hash to MLflow.
   - `POST /api/v1/authentic-datasets/exports/research-only` (`ADMIN` / `RESEARCHER`): Exports Track B only with mandatory `NON_COMMERCIAL_RESEARCH_ONLY_DO_NOT_DEPLOY` manifest header and `AuditLog`.
2. **FastAPI `AuthenticNormalizerRouter` (`services/ai-service/src/routers/authentic.py`)**:
   - Exposes internal-key-protected parsing/normalization endpoints reusing the exact validated Pydantic v2 `NormalizedAuthenticRecord` schema from `data/authentic/scripts/schema.py`.
3. **Rollout Sequence**:
   - **Step A:** Review & approve Stage 1 local reports (`01` through `10`).
   - **Step B:** Add Prisma migration + PostgreSQL `CHECK` constraints + unit/integration tests for commercial gate isolation.
   - **Step C:** Upload verified Stage 1 raw & processed artifacts to MinIO and verify SHA-256 parity between MinIO ETags/checksums and `data/authentic/checksums/sha256_manifest.json`.
   - **Step D:** Wire Next.js Governance/Taxonomy UI pages to display live authentic sources, licenses, and attribution requirements.
