"use client";

import { apiFetch } from "@/lib/api";

export type InterviewDatasetFamily =
  | "DS01_ROLE_COMPETENCY"
  | "DS02_TECHNICAL_KNOWLEDGE"
  | "DS03_QUESTION_BANK"
  | "DS04_RUBRIC_ANCHOR"
  | "DS05_REFERENCE_ANSWER"
  | "DS06_EVALUATION_CASE";

export interface DomainOverviewResponse {
  domainPolicy: {
    policyVersion: string;
    activeDomain: string;
    wave1ActiveRoleKeys: string[];
    wave15RoleKeys: string[];
    futureRoleKeys: string[];
    nfr02: { minCorrelation: number; targetCorrelation: number; maxMae: number };
  };
  qualityPolicy: {
    version: string;
    dimensions: string[];
  };
  countsByFamily: Record<string, Array<{ lifecycleStatus: string; _count: number }>>;
  exportedBundleCount: number;
}

export interface CoreBundleRow {
  id: string;
  bundleVersion: string;
  status: string;
  manifestIntegrityHash: string;
  recordCountsJson: Record<string, number>;
  exportedAt: string;
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function getInterviewDomainOverview(): Promise<DomainOverviewResponse> {
  const res = await apiFetch("/interview-datasets/policy");
  return parseJsonOrThrow(res);
}

export async function listInterviewFamilyRecords(
  family: InterviewDatasetFamily,
): Promise<Array<Record<string, unknown>>> {
  const res = await apiFetch(`/interview-datasets/${family}`);
  return parseJsonOrThrow(res);
}

export async function listCoreBundles(): Promise<CoreBundleRow[]> {
  const res = await apiFetch("/interview-datasets/bundles");
  return parseJsonOrThrow(res);
}

export async function exportCoreBundle(bundleVersion: string): Promise<CoreBundleRow> {
  const res = await apiFetch("/interview-datasets/bundles/export", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bundleVersion }),
  });
  return parseJsonOrThrow(res);
}

export async function verifyCoreBundle(
  bundleId: string,
): Promise<{ integrityValid: boolean; manifestIntegrityHash: string }> {
  const res = await apiFetch(`/interview-datasets/bundles/${bundleId}/verify`, {
    method: "POST",
  });
  return parseJsonOrThrow(res);
}

export async function submitRecordExpertReview(
  family: InterviewDatasetFamily,
  id: string,
  payload: {
    decision: "APPROVED" | "NEEDS_REVISION" | "REJECTED";
    reviewNotes: string;
    markGoldStandard?: boolean;
  },
) {
  const res = await apiFetch(`/interview-datasets/${family}/${id}/expert-review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}
