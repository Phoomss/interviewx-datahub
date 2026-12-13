import * as crypto from 'crypto';
import { CoreRubricDimension } from '@prisma/client';
import { CORE_RUBRIC_DIMENSIONS } from '../authentic/domain-scope.config';

export interface CoreSixKeyTraceability {
  dataset_version: string;
  question_version: string;
  rubric_version: string;
  ai_model_version: string;
  prompt_version: string;
  evaluation_version: string;
}

export interface CoreDatasetManifest {
  dataset_id: string;
  dataset_version: string;
  schema_version: string;
  created_at_utc: string;
  track: 'TRACK_A_COMMERCIAL';
  commercial_allowed: true;
  active_domain: 'SOFTWARE_IT_INTERNSHIP_ENTRY';
  source_references: Array<Record<string, unknown>>;
  record_counts: {
    role_competencies: number;
    technical_knowledge: number;
    question_bank: number;
    rubric_anchors: number;
    reference_answers: number;
    evaluation_cases: number;
  };
  file_checksums: Record<string, string>;
  validation_summary: {
    quality_policy_version: string;
    all_records_expert_approved: boolean;
    core_rubric_dimensions_complete: boolean;
  };
  approval_status: 'APPROVED';
  traceability: CoreSixKeyTraceability;
  compatibility: {
    min_core_schema_version: string;
    rubric_dimensions: readonly string[];
    core_db_direct_write: false;
  };
  manifest_integrity_hash: string;
}

/**
 * Deterministic canonical JSON serializer (recursively sorts object keys)
 * so manifest_integrity_hash can be verified independently by InterviewX Core Importer.
 */
export function canonicalJsonStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJsonStringify(item)).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJsonStringify(obj[k])}`).join(',')}}`;
}

export function computeManifestIntegrityHash(
  manifestWithoutHash: Omit<CoreDatasetManifest, 'manifest_integrity_hash'>,
): string {
  const canonical = canonicalJsonStringify(manifestWithoutHash);
  return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
}

export function verifyManifestIntegrity(manifest: CoreDatasetManifest): boolean {
  const { manifest_integrity_hash, ...rest } = manifest;
  const expected = computeManifestIntegrityHash(rest);
  return expected === manifest_integrity_hash;
}

export function verifyFourCoreRubricDimensions(dimensions: CoreRubricDimension[]): {
  complete: boolean;
  missing: string[];
} {
  const present = new Set<string>(dimensions.map((d) => String(d)));
  const missing = CORE_RUBRIC_DIMENSIONS.filter((reqDim) => !present.has(reqDim));
  return { complete: missing.length === 0, missing: [...missing] };
}
