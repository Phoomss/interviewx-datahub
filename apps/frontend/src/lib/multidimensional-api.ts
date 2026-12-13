"use client";

import { apiFetch } from "@/lib/api";

export type AiExportProfileType =
  | "RAG_KNOWLEDGE"
  | "QUESTION_GENERATION"
  | "ANSWER_EVALUATION"
  | "FEEDBACK_GENERATION"
  | "FINE_TUNING";

export interface LibrarySummaryResponse {
  nonStarSupported: boolean;
  starMandatory: boolean;
  counts: {
    dimensions: number;
    competencies: number;
    frameworks: number;
    rubrics: number;
  };
  dimensions: Array<{
    id: string;
    code: string;
    name: string;
    nameTh?: string | null;
    category: string;
    description: string;
    version: string;
  }>;
  competencies: Array<{
    id: string;
    competencyCode: string;
    name: string;
    nameTh?: string | null;
    category: string;
    description: string;
    indicatorsJson: string[];
    version: string;
  }>;
  frameworks: Array<{
    id: string;
    frameworkCode: string;
    name: string;
    nameTh?: string | null;
    frameworkType: string;
    description: string;
    version: string;
    _count?: { rubrics: number; questionLinks: number };
  }>;
  rubrics: Array<{
    id: string;
    rubricCode: string;
    name: string;
    description?: string | null;
    scoringScaleJson: Record<string, unknown>;
    criteriaJson: Array<{ key?: string; label?: string }>;
    passingThreshold?: number | null;
    version: string;
    framework?: { frameworkCode: string; name: string; frameworkType: string };
  }>;
}

export interface CoverageAnalysisResponse {
  generatedAtUtc: string;
  totals: {
    totalRecords: number;
    uniqueRecords: number;
    approvedRecords: number;
    pendingRecords: number;
    rejectedRecords: number;
    duplicateRecords: number;
    provenanceVerifiedRecords: number;
    completeEvaluationCriteriaRecords: number;
    approvalRate: number;
    provenanceRate: number;
  };
  distributions: {
    role: Record<string, number>;
    jobFamily: Record<string, number>;
    experienceLevel: Record<string, number>;
    questionType: Record<string, number>;
    competency: Record<string, number>;
    framework: Record<string, number>;
    rubric: Record<string, number>;
    reviewStatus: Record<string, number>;
    deduplication: Record<string, number>;
  };
  libraryCounts: {
    competencies: number;
    frameworks: number;
    flexibleRubrics: number;
    openDedupFindings: number;
    recentIngestionBatches: number;
  };
  coverageGaps: Array<{
    severity: "HIGH" | "MEDIUM" | "LOW";
    category: string;
    message: string;
  }>;
}

export interface IngestionBatchRow {
  id: string;
  batchCode: string;
  sourceFormat: string;
  sourceName: string;
  totalRows: number;
  acceptedCount: number;
  quarantinedCount: number;
  duplicateFlaggedCount: number;
  status: string;
  createdAt: string;
}

export interface QuarantineRow {
  id: string;
  batchId: string;
  rowIndex: number;
  rawPayloadJson: Record<string, unknown>;
  validationErrorsJson: string[];
  resolved: boolean;
}

export interface DedupFindingRow {
  id: string;
  classification: string;
  detectionMethod: string;
  exactHashMatch: boolean;
  lexicalScore: number;
  tfidfScore: number;
  roleSpecificityScore: number;
  isGenericTemplate: boolean;
  rationale: string;
  reviewStatus: string;
  sourceQuestion?: { id: string; questionId: string; roleId: string; questionText: string; questionType: string };
  targetQuestion?: { id: string; questionId: string; roleId: string; questionText: string } | null;
}

export interface AiProfileExportRow {
  id: string;
  profile: AiExportProfileType;
  exportVersion: string;
  format: string;
  recordCount: number;
  piiVerified: boolean;
  checksumSha256: string;
  datasetCardMd: string;
  exportedAt: string;
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    try {
      const parsed = JSON.parse(text);
      const msg = Array.isArray(parsed?.message) ? parsed.message.join(", ") : parsed?.message;
      throw new Error(msg || text || `HTTP ${res.status}`);
    } catch (e) {
      if (e instanceof Error && e.message !== text) throw e;
      throw new Error(text || `HTTP ${res.status}`);
    }
  }
  return res.json() as Promise<T>;
}

export async function getGovernanceLibrary(): Promise<LibrarySummaryResponse> {
  const res = await apiFetch("/interview-governance/library");
  return parseJsonOrThrow(res);
}

export async function seedGovernanceBaseline(): Promise<LibrarySummaryResponse> {
  const res = await apiFetch("/interview-governance/library/seed-baseline", { method: "POST" });
  return parseJsonOrThrow(res);
}

export async function createEvaluationDimension(payload: {
  code: string;
  name: string;
  nameTh?: string;
  category: string;
  description: string;
}) {
  const res = await apiFetch("/interview-governance/dimensions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function getCoverageAnalysis(): Promise<CoverageAnalysisResponse> {
  const res = await apiFetch("/interview-governance/coverage");
  return parseJsonOrThrow(res);
}

export async function listIngestionBatches(): Promise<IngestionBatchRow[]> {
  const res = await apiFetch("/interview-governance/ingestion/batches");
  return parseJsonOrThrow(res);
}

export async function listQuarantineRows(): Promise<QuarantineRow[]> {
  const res = await apiFetch("/interview-governance/ingestion/quarantine");
  return parseJsonOrThrow(res);
}

export async function ingestQuestionBatch(payload: {
  sourceFormat: "CSV" | "JSON" | "JSONL";
  sourceName: string;
  rawContent: string;
  runDeduplication?: boolean;
}) {
  const res = await apiFetch("/interview-governance/ingestion/batches", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function listDedupFindings(): Promise<DedupFindingRow[]> {
  const res = await apiFetch("/interview-governance/deduplication/findings");
  return parseJsonOrThrow(res);
}

export async function runDedupScan() {
  const res = await apiFetch("/interview-governance/deduplication/scan", { method: "POST" });
  return parseJsonOrThrow<{ scannedQuestions: number; findingsFlagged: number }>(res);
}

export async function reviewDedupFinding(
  id: string,
  payload: { reviewStatus: "APPROVED" | "REJECTED"; reviewNotes: string },
) {
  const res = await apiFetch(`/interview-governance/deduplication/findings/${id}/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function exportReviewCsv(): Promise<{ filename: string; csvContent: string; rowCount: number }> {
  const res = await apiFetch("/interview-governance/reviews/export-csv");
  return parseJsonOrThrow(res);
}

export async function importReviewCsv(csvContent: string) {
  const res = await apiFetch("/interview-governance/reviews/import-csv", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ csvContent }),
  });
  return parseJsonOrThrow<{ appliedCount: number; errorCount: number; skippedCount: number }>(res);
}

export async function listAiProfileExports(): Promise<AiProfileExportRow[]> {
  const res = await apiFetch("/interview-governance/ai-exports");
  return parseJsonOrThrow(res);
}

export async function exportAiProfile(payload: {
  profile: AiExportProfileType;
  exportVersion: string;
  format: "jsonl" | "json" | "csv";
  explicitFineTuningConsent?: boolean;
}): Promise<AiProfileExportRow> {
  const res = await apiFetch("/interview-governance/ai-exports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}
