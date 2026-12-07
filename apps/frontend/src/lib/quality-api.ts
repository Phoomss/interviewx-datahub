"use client";

import { apiFetch } from "@/lib/api";

export type AuthenticTrack = "TRACK_A_COMMERCIAL" | "TRACK_B_RESEARCH_ONLY";

export type IntendedUseType =
  | "AUTHENTIC_DATA_AVAILABILITY"
  | "RAG_READINESS"
  | "FINETUNING_READINESS"
  | "BENCHMARK_READINESS";

export type HumanReviewWorkflowState =
  | "PENDING_REVIEW"
  | "IN_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "NEEDS_REVISION"
  | "OVERRIDDEN";

export interface ReadinessEvaluationRow {
  id: string;
  datasetId?: string | null;
  datasetVersionId?: string | null;
  track: AuthenticTrack;
  intendedUse: IntendedUseType;
  decisionStatus: string;
  policyVersion: string;
  validatorVersion: string;
  centralQualityAssessmentId?: string | null;
  evaluatedRecordCount: number;
  criteriaResultsJson?: Array<{
    criterion?: string;
    passed?: boolean;
    detail?: string;
  }>;
  blockingGapsJson?: Array<string | { code?: string; message?: string; severity?: string }>;
  evidenceReferencesJson?: Record<string, unknown>;
  reproducibilityHash: string;
  evaluatedById?: string | null;
  evaluatedAt: string;
}

export interface EvaluateReadinessResponse {
  track: AuthenticTrack;
  datasetVersionId?: string | null;
  policyVersion: string;
  validatorVersion: string;
  decisions: Record<IntendedUseType, string>;
  evaluations: ReadinessEvaluationRow[];
}

export interface QualityDimensionResult {
  dimension: string;
  status: string;
  score?: number | null;
  summary?: string;
  metrics?: Record<string, unknown>;
}

export interface QualityReviewHistoryEntry {
  id: string;
  assessmentId: string;
  track: AuthenticTrack;
  actorId: string;
  actorRole: string;
  previousState: HumanReviewWorkflowState;
  newState: HumanReviewWorkflowState;
  isAdminOverride: boolean;
  comments: string;
  rejectionReason?: string | null;
  evidenceRefsJson?: Record<string, unknown>;
  createdAt: string;
  actor?: {
    id: string;
    email?: string;
    fullName?: string;
    role?: string;
  };
}

export interface QualityAssessmentRecord {
  id: string;
  datasetId?: string | null;
  datasetVersionId?: string | null;
  track: AuthenticTrack;
  policyVersion: string;
  assessmentStatus: string;
  reviewWorkflowState: HumanReviewWorkflowState;
  assignedReviewerId?: string | null;
  totalRecordsEvaluated: number;
  dimensionResultsJson?: QualityDimensionResult[];
  upstreamEvidenceRefsJson?: Record<string, unknown>;
  blockingIssuesJson?: Array<string | { code?: string; message?: string; dimension?: string }>;
  reproducibilityHash: string;
  createdById?: string | null;
  finalReviewedById?: string | null;
  finalReviewNotes?: string | null;
  rejectionReason?: string | null;
  isAdminOverride: boolean;
  reviewedAt?: string | null;
  assessedAt: string;
  assignedReviewer?: { id: string; email?: string; fullName?: string; role?: string } | null;
  finalReviewedBy?: { id: string; email?: string; fullName?: string; role?: string } | null;
  reviewHistory?: QualityReviewHistoryEntry[];
}

export interface RunQualityAssessmentResponse {
  assessment: QualityAssessmentRecord;
  dimensions: QualityDimensionResult[];
  blockingIssues: unknown[];
  upstreamEvidenceRefs: Record<string, unknown>;
}

export interface LanguageFlagRecord {
  id: string;
  authenticRecordId: string;
  track: AuthenticTrack;
  targetLanguage: string;
  detectedLanguage: string;
  issueType: string;
  severity: string;
  reviewStatus: string;
  createdAt: string;
}

export interface SyntheticLanguageAuditResult {
  classification: string;
  totalEvaluated: number;
  passedCount: number;
  flaggedCount: number;
  languageBreakdown?: Record<string, unknown>;
  findings?: Array<{
    recordId: string;
    targetLanguage: string;
    detectedLanguage: string;
    issueTypes: string[];
  }>;
}

export interface SimilarityPairRecord {
  id: string;
  track: AuthenticTrack;
  sourceRecordId: string;
  targetRecordId: string;
  similarityType: string;
  similarityScore: number;
  reviewStatus: string;
  algorithmVersion?: string;
  createdAt: string;
}

export interface EmbeddingCacheSummary {
  track: AuthenticTrack;
  totalCachedEmbeddings?: number;
  totalCached?: number;
  providers?: Array<{
    provider: string;
    modelName: string;
    dimensions: number;
    count: number;
  }>;
}

export interface DiversityAssessmentRecord {
  id: string;
  track: AuthenticTrack;
  datasetVersionId?: string | null;
  status: string;
  totalRecordsAnalyzed?: number;
  authenticRecordCount?: number;
  reproducibilityHash?: string;
  createdAt?: string;
  assessedAt?: string;
}

export interface AuthenticDatasetVersionSummary {
  id: string;
  datasetId: string;
  versionTag: string;
  status: string;
  schemaVersion: string;
  track: AuthenticTrack;
  commercialAllowed: boolean;
  recordCount: number;
  quarantinedRecordCount: number;
  criticalValidationErrors: number;
  contentMerkleSha256?: string | null;
  versionManifestSha256?: string | null;
  approvedById?: string | null;
  approvedAt?: string | null;
  frozenById?: string | null;
  frozenAt?: string | null;
  isFrozen: boolean;
  createdAt: string;
}

export interface AuthenticDatasetSummary {
  id: string;
  slug: string;
  name: string;
  track: AuthenticTrack;
  authenticityClass?: string;
  commercialAllowed?: boolean;
  versions?: AuthenticDatasetVersionSummary[];
}

export interface FrozenManifestVerificationResponse {
  versionId: string;
  versionTag: string;
  integrityVerified: boolean;
  storedHash?: string;
  computedHash?: string;
  manifest: {
    manifest_schema_version?: string;
    dataset_id?: string;
    dataset_slug?: string;
    version_id?: string;
    version_tag?: string;
    track?: AuthenticTrack;
    commercial_allowed?: boolean;
    governance_policy_applied?: string;
    record_count?: number;
    quarantined_record_count?: number;
    content_merkle_sha256?: string;
    manifest_integrity_hash?: string;
    timestamps?: {
      created_at_utc?: string;
      frozen_at_utc?: string;
    };
    approval_and_audit_references?: {
      approval_audit_log_id?: string;
      frozen_by_user_id?: string;
      freeze_audit_log_id?: string;
    };
    quality_evidence_snapshot?: {
      central_quality_assessment_id: string | null;
      quality_policy_version: string | null;
      assessment_status: string | null;
      review_workflow_state: string | null;
      assessed_at_utc: string | null;
      upstream_evidence_refs: Record<string, unknown> | null;
      independent_readiness_decisions: Array<{
        readiness_evaluation_id: string;
        intended_use: string;
        decision_status: string;
        policy_version: string;
        validator_version: string;
        evaluated_at_utc: string;
        reproducibility_hash: string;
      }>;
    };
  };
}

export interface GovernanceAuditLogEntry {
  id: string;
  action: string;
  entityName: string;
  entityId?: string | null;
  userId?: string | null;
  details?: Record<string, unknown> | null;
  ipAddress?: string | null;
  createdAt: string;
  user?: {
    id: string;
    email?: string;
    fullName?: string;
    role?: string;
  } | null;
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { message: text };
    }
  }
  if (!res.ok) {
    const msg =
      (parsed && typeof parsed === "object" && "message" in parsed
        ? Array.isArray((parsed as { message: unknown }).message)
          ? ((parsed as { message: unknown[] }).message as string[]).join("; ")
          : String((parsed as { message: unknown }).message)
        : null) || `Request failed (${res.status})`;
    const err = new Error(msg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return parsed as T;
}

export async function listReadinessEvaluations(track: AuthenticTrack): Promise<ReadinessEvaluationRow[]> {
  const res = await apiFetch(`/authentic/quality/readiness?track=${encodeURIComponent(track)}&limit=40`);
  const data = await parseJsonOrThrow<{ items?: ReadinessEvaluationRow[] } | ReadinessEvaluationRow[]>(res);
  return Array.isArray(data) ? data : data.items || [];
}

export async function evaluateReadiness(
  track: AuthenticTrack,
  datasetVersionId?: string,
): Promise<EvaluateReadinessResponse> {
  const res = await apiFetch("/authentic/quality/readiness/evaluate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datasetVersionId ? { track, datasetVersionId } : { track }),
  });
  return parseJsonOrThrow<EvaluateReadinessResponse>(res);
}

export async function listQualityAssessments(track: AuthenticTrack): Promise<QualityAssessmentRecord[]> {
  const res = await apiFetch(`/authentic/quality/assessments?track=${encodeURIComponent(track)}&limit=25`);
  const data = await parseJsonOrThrow<{ items?: QualityAssessmentRecord[] } | QualityAssessmentRecord[]>(res);
  return Array.isArray(data) ? data : data.items || [];
}

export async function runQualityAssessment(
  track: AuthenticTrack,
  datasetVersionId?: string,
): Promise<RunQualityAssessmentResponse> {
  const res = await apiFetch("/authentic/quality/assessments/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datasetVersionId ? { track, datasetVersionId } : { track }),
  });
  return parseJsonOrThrow<RunQualityAssessmentResponse>(res);
}

export async function getQualityAssessmentDetail(assessmentId: string): Promise<QualityAssessmentRecord> {
  const res = await apiFetch(`/authentic/quality/assessments/${encodeURIComponent(assessmentId)}`);
  return parseJsonOrThrow<QualityAssessmentRecord>(res);
}

export async function assignQualityReviewer(
  assessmentId: string,
  reviewerUserId: string,
  assignmentNotes: string,
): Promise<QualityAssessmentRecord> {
  const res = await apiFetch(
    `/authentic/quality/assessments/${encodeURIComponent(assessmentId)}/assign-reviewer`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewerUserId, assignmentNotes }),
    },
  );
  const data = await parseJsonOrThrow<{ assessment?: QualityAssessmentRecord } | QualityAssessmentRecord>(res);
  return "assessment" in data && data.assessment ? data.assessment : (data as QualityAssessmentRecord);
}

export async function submitQualityReviewDecision(
  assessmentId: string,
  payload: {
    newState: HumanReviewWorkflowState;
    comments: string;
    rejectionReason?: string;
    verifiedEvidenceIds?: string[];
  },
): Promise<{ assessment: QualityAssessmentRecord; historyEntry: QualityReviewHistoryEntry }> {
  const res = await apiFetch(
    `/authentic/quality/assessments/${encodeURIComponent(assessmentId)}/review`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
  return parseJsonOrThrow<{ assessment: QualityAssessmentRecord; historyEntry: QualityReviewHistoryEntry }>(res);
}

export async function listLanguageFlags(track: AuthenticTrack): Promise<LanguageFlagRecord[]> {
  const res = await apiFetch(`/authentic/quality/language/flags?track=${encodeURIComponent(track)}&limit=50`);
  const data = await parseJsonOrThrow<{ items?: LanguageFlagRecord[] } | LanguageFlagRecord[]>(res);
  return Array.isArray(data) ? data : data.items || [];
}

export async function evaluateSyntheticLanguageDiagnostic(
  targetLanguage: "th" | "en" = "th",
): Promise<SyntheticLanguageAuditResult> {
  const res = await apiFetch("/authentic/quality/language/evaluate-synthetic", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ targetLanguage, limit: 50 }),
  });
  return parseJsonOrThrow<SyntheticLanguageAuditResult>(res);
}

export async function listSimilarityPairs(track: AuthenticTrack): Promise<SimilarityPairRecord[]> {
  const res = await apiFetch(`/authentic/quality/similarity/pairs?track=${encodeURIComponent(track)}&limit=50`);
  const data = await parseJsonOrThrow<{ items?: SimilarityPairRecord[] } | SimilarityPairRecord[]>(res);
  return Array.isArray(data) ? data : data.items || [];
}

export async function getEmbeddingCacheSummary(track: AuthenticTrack): Promise<EmbeddingCacheSummary> {
  const res = await apiFetch(`/authentic/quality/embeddings/cache-summary?track=${encodeURIComponent(track)}`);
  return parseJsonOrThrow<EmbeddingCacheSummary>(res);
}

export async function listDiversityAssessments(track: AuthenticTrack): Promise<DiversityAssessmentRecord[]> {
  const res = await apiFetch(`/authentic/quality/diversity/assessments?track=${encodeURIComponent(track)}&limit=20`);
  const data = await parseJsonOrThrow<{ items?: DiversityAssessmentRecord[] } | DiversityAssessmentRecord[]>(res);
  return Array.isArray(data) ? data : data.items || [];
}

export async function listAuthenticDatasets(track: AuthenticTrack): Promise<AuthenticDatasetSummary[]> {
  const res = await apiFetch(`/authentic/datasets?track=${encodeURIComponent(track)}`);
  const data = await parseJsonOrThrow<{ items?: AuthenticDatasetSummary[] } | AuthenticDatasetSummary[]>(res);
  return Array.isArray(data) ? data : data.items || [];
}

export async function getAuthenticDatasetDetail(datasetId: string): Promise<AuthenticDatasetSummary> {
  const res = await apiFetch(`/authentic/datasets/${encodeURIComponent(datasetId)}`);
  return parseJsonOrThrow<AuthenticDatasetSummary>(res);
}

export async function getAndVerifyFrozenManifest(
  versionId: string,
): Promise<FrozenManifestVerificationResponse> {
  const res = await apiFetch(`/authentic/versions/${encodeURIComponent(versionId)}/manifest`);
  return parseJsonOrThrow<FrozenManifestVerificationResponse>(res);
}

export async function listGovernanceAuditLogs(limit = 30): Promise<GovernanceAuditLogEntry[]> {
  const res = await apiFetch(`/authentic/governance/audit-logs?limit=${limit}&offset=0`);
  const data = await parseJsonOrThrow<{ items?: GovernanceAuditLogEntry[] } | GovernanceAuditLogEntry[]>(res);
  return Array.isArray(data) ? data : data.items || [];
}
