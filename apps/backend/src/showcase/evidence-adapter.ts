import { createHash } from 'crypto';

export const SUPPORTED_STAGE5_CONTRACT_VERSION = '1.0.0';
export const STAGE5_METRIC_CALCULATION_VERSION = '1.0.0';

export type ExecutionClassification =
  | 'REAL_EXECUTION'
  | 'MOCK_EXECUTION'
  | 'DEMONSTRATION_FIXTURE'
  | 'HISTORICAL_INCOMPLETE';

export type VerificationStatus =
  | 'VERIFIED_REAL_EVIDENCE'
  | 'REAL_UNVERIFIED'
  | 'MOCK_UNVERIFIED'
  | 'HISTORICAL_UNVERIFIED'
  | 'FAILED_OR_INVALID';

export interface EvidenceValidationResult {
  valid: boolean;
  contract_version: string | null;
  supported_version: boolean;
  errors: string[];
  warnings: string[];
  execution_classification: ExecutionClassification;
  execution_status: string;
  verification_status: VerificationStatus;
  checksum_verified: boolean | null;
  reproducibility_gaps: string[];
}

export function canonicalizeJson(value: unknown): string {
  const sortRecursive = (input: any): any => {
    if (Array.isArray(input)) return input.map(sortRecursive);
    if (input && typeof input === 'object' && !(input instanceof Date)) {
      return Object.fromEntries(
        Object.keys(input)
          .sort()
          .map((k) => [k, sortRecursive(input[k])]),
      );
    }
    return input;
  };
  return JSON.stringify(sortRecursive(value));
}

export function computeDeterministicSha256(value: unknown): string {
  return createHash('sha256').update(canonicalizeJson(value)).digest('hex');
}

export function buildDeterministicReportEnvelope<T extends Record<string, any>>(payload: T) {
  const payloadSha256 = computeDeterministicSha256(payload);
  return {
    report: payload,
    integrity: {
      algorithm: 'sha256',
      canonicalization: 'sorted-keys-json',
      payload_sha256: payloadSha256,
      self_referential: false,
      computed_at: new Date().toISOString(),
    },
  };
}

/**
 * Neutralizes spreadsheet formula injection (=, +, -, @, tab, CR) and safely quotes CSV values.
 */
export function sanitizeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Escapes untrusted HTML characters to prevent XSS in printable HTML reports.
 */
export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Strips any secret-looking keys recursively before returning presentation snapshots.
 */
const SECRET_KEY_RE = /(api[_-]?key|secret|token|password|credential|authorization|private[_-]?key)/i;

export function stripSensitiveFields(value: any): any {
  if (Array.isArray(value)) return value.map(stripSensitiveFields);
  if (value && typeof value === 'object') {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      if (SECRET_KEY_RE.test(k)) continue;
      out[k] = stripSensitiveFields(v);
    }
    return out;
  }
  return value;
}

/**
 * Validates and classifies a Stage 4 research evidence bundle against Stage 5 contract v1.0.0.
 */
export function validateEvidenceBundle(
  bundle: any,
  expectedPayloadSha256?: string,
): EvidenceValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const gaps: string[] = [];

  if (!bundle || typeof bundle !== 'object' || Array.isArray(bundle)) {
    return {
      valid: false,
      contract_version: null,
      supported_version: false,
      errors: ['Evidence bundle must be a JSON object'],
      warnings,
      execution_classification: 'HISTORICAL_INCOMPLETE',
      execution_status: 'FAILED',
      verification_status: 'FAILED_OR_INVALID',
      checksum_verified: null,
      reproducibility_gaps: ['Missing evidence payload'],
    };
  }

  const version =
    typeof bundle.stage5_showcase_contract_version === 'string'
      ? bundle.stage5_showcase_contract_version
      : null;
  const supportedVersion = version === SUPPORTED_STAGE5_CONTRACT_VERSION;
  if (!version) {
    errors.push('Missing stage5_showcase_contract_version');
  } else if (!supportedVersion) {
    errors.push(
      `Unsupported stage5_showcase_contract_version '${version}' (expected '${SUPPORTED_STAGE5_CONTRACT_VERSION}')`,
    );
  }

  if (!bundle.experiment_id || typeof bundle.experiment_id !== 'string') {
    errors.push('Missing required field: experiment_id');
  }
  if (!bundle.experiment_type || typeof bundle.experiment_type !== 'string') {
    errors.push('Missing required field: experiment_type');
  }
  if (!bundle.provenance || typeof bundle.provenance !== 'object') {
    errors.push('Missing required field: provenance');
  }

  let checksumVerified: boolean | null = null;
  if (expectedPayloadSha256) {
    const actual = computeDeterministicSha256(bundle);
    checksumVerified = actual === expectedPayloadSha256;
    if (!checksumVerified) {
      errors.push('Evidence bundle SHA-256 checksum mismatch');
    }
  }

  const isMock =
    bundle.provenance?.is_mock === true ||
    bundle.provenance?.execution_mode === 'MOCK' ||
    bundle.status === 'MOCK_COMPLETED';
  const isFixture = bundle.provenance?.is_demonstration_fixture === true;
  const status = String(bundle.status || 'NOT_EXECUTED');

  const executionClassification: ExecutionClassification = isFixture
    ? 'DEMONSTRATION_FIXTURE'
    : isMock
    ? 'MOCK_EXECUTION'
    : bundle.provenance?.execution_mode === 'REAL'
    ? 'REAL_EXECUTION'
    : 'HISTORICAL_INCOMPLETE';

  // Reproducibility gap audit
  if (!bundle.dataset?.dataset_version) gaps.push('Missing dataset_version');
  if (!bundle.dataset?.manifest_sha256) gaps.push('Missing dataset manifest_sha256');
  const cfg = bundle.configuration || {};
  if (!cfg.model_revision && !bundle.model_results?.some?.((m: any) => m.model_revision)) {
    gaps.push('Unpinned model_revision');
  }
  if (!bundle.rubric_version && bundle.experiment_type !== 'TRAINING') {
    gaps.push('Missing rubric_version');
  }
  if (!bundle.expert_reviews?.count) {
    gaps.push('No human expert reviews attached');
  }

  if (status === 'PARTIALLY_COMPLETED') {
    warnings.push('Experiment partially completed with failed records; inspect failures before drawing conclusions.');
  }
  if (isMock) {
    warnings.push('Mock execution evidence is excluded from verified real scientific conclusions.');
  }

  let verificationStatus: VerificationStatus;
  if (errors.length > 0 || status === 'FAILED') {
    verificationStatus = 'FAILED_OR_INVALID';
  } else if (executionClassification === 'MOCK_EXECUTION' || executionClassification === 'DEMONSTRATION_FIXTURE') {
    verificationStatus = 'MOCK_UNVERIFIED';
  } else if (executionClassification === 'HISTORICAL_INCOMPLETE') {
    verificationStatus = 'HISTORICAL_UNVERIFIED';
  } else {
    const hasPinnedDataset = Boolean(bundle.dataset?.manifest_sha256);
    const hasNoPartialFailures = status === 'COMPLETED';
    verificationStatus =
      hasPinnedDataset && hasNoPartialFailures && checksumVerified !== false
        ? 'VERIFIED_REAL_EVIDENCE'
        : 'REAL_UNVERIFIED';
  }

  return {
    valid: errors.length === 0,
    contract_version: version,
    supported_version: supportedVersion,
    errors,
    warnings,
    execution_classification: executionClassification,
    execution_status: status,
    verification_status: verificationStatus,
    checksum_verified: checksumVerified,
    reproducibility_gaps: gaps,
  };
}
