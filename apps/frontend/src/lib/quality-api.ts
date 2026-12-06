"use client";

import { apiFetch } from "@/lib/api";

export type AuthenticTrack = "TRACK_A_COMMERCIAL" | "TRACK_B_RESEARCH_ONLY";

export interface ReadinessDecision {
  status: string;
  blockingGaps?: string[];
  recommendedActions?: string[];
  evidenceSummary?: Record<string, unknown>;
}

export interface ReadinessEvaluationRecord {
  id: string;
  track: AuthenticTrack;
  datasetVersionId?: string | null;
  policyVersion: string;
  authenticDataAvailability: ReadinessDecision;
  ragReadiness: ReadinessDecision;
  finetuningReadiness: ReadinessDecision;
  benchmarkReadiness: ReadinessDecision;
  authenticRecordCount: number;
  createdAt: string;
}

export interface QualityAssessmentSummary {
  id: string;
  track: AuthenticTrack;
  datasetVersionId?: string | null;
  policyVersion: string;
  reviewStatus: string;
  overallRecommendation?: string;
  authenticRecordCount: number;
  assignedReviewerId?: string | null;
  dimensionScoresJson?: Record<string, unknown>;
  upstreamEvidenceJson?: Record<string, unknown>;
  createdAt: string;
  updatedAt?: string;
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
    thaiCharRatio?: number;
    latinCharRatio?: number;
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
  totalCachedEmbeddings: number;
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
  authenticRecordCount: number;
  reproducibilityHash?: string;
  summaryJson?: Record<string, unknown>;
  createdAt: string;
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
        ? String((parsed as { message: unknown }).message)
        : null) || `Request failed (${res.status})`;
    const err = new Error(msg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return parsed as T;
}

export async function listReadinessEvaluations(track: AuthenticTrack): Promise<ReadinessEvaluationRecord[]> {
  const res = await apiFetch(`/authentic/quality/readiness?track=${encodeURIComponent(track)}&limit=10`);
  const data = await parseJsonOrThrow<{ items?: ReadinessEvaluationRecord[] } | ReadinessEvaluationRecord[]>(res);
  return Array.isArray(data) ? data : data.items || [];
}

export async function evaluateReadiness(track: AuthenticTrack): Promise<ReadinessEvaluationRecord> {
  const res = await apiFetch("/authentic/quality/readiness/evaluate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ track }),
  });
  return parseJsonOrThrow<ReadinessEvaluationRecord>(res);
}

export async function listQualityAssessments(track: AuthenticTrack): Promise<QualityAssessmentSummary[]> {
  const res = await apiFetch(`/authentic/quality/assessments?track=${encodeURIComponent(track)}&limit=20`);
  const data = await parseJsonOrThrow<{ items?: QualityAssessmentSummary[] } | QualityAssessmentSummary[]>(res);
  return Array.isArray(data) ? data : data.items || [];
}

export async function runQualityAssessment(track: AuthenticTrack): Promise<QualityAssessmentSummary> {
  const res = await apiFetch("/authentic/quality/assessments/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ track }),
  });
  return parseJsonOrThrow<QualityAssessmentSummary>(res);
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
