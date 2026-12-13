/**
 * Single Job Domain Rebaseline Policy Configuration (Stage A — DEC-01, DEC-02, DEC-09, DEC-10, DEC-11).
 *
 * Strictly additive domain scope policy separating:
 * - Active Wave 1 MVP: Software & IT Internship / Entry-level (Frontend Developer, Backend Developer)
 * - Planned Wave 1.5: QA / Software Tester
 * - Future Domain: Full Stack, Data / IT Analyst, IT Support
 * - Deferred / Historical: Universal Non-IT Industries (preserved without deletion)
 */

export type DomainScopeClassification =
  | 'ACTIVE_MVP_WAVE_1'
  | 'WAVE_1_5_PLANNED'
  | 'FUTURE_DOMAIN'
  | 'DEFERRED_NON_IT';

export const CORE_RUBRIC_DIMENSIONS = [
  'Relevance_Accuracy',
  'Structure',
  'Logic',
  'Completeness',
] as const;

export type CoreRubricDimensionName = (typeof CORE_RUBRIC_DIMENSIONS)[number];

export interface SingleJobDomainPolicy {
  policyVersion: string;
  activeDomain: 'SOFTWARE_IT_INTERNSHIP_ENTRY';
  activeIndustryKeys: readonly string[];
  wave1ActiveRoleKeys: readonly string[];
  wave15RoleKeys: readonly string[];
  futureRoleKeys: readonly string[];
  activeCareerStages: readonly ('INTERNSHIP' | 'ENTRY_LEVEL' | 'FRESH_GRAD')[];
  coreRubricDimensions: readonly CoreRubricDimensionName[];
  nfr02: {
    minCorrelation: number;
    targetCorrelation: number;
    maxMae: number;
  };
  nfr04: {
    p50ApiMs: number;
    p95ApiMs: number;
    p50AiMs: number;
    p95AiMs: number;
  };
}

export const SINGLE_JOB_DOMAIN_POLICY: SingleJobDomainPolicy = {
  policyVersion: 'domain-policy-1.0.0',
  activeDomain: 'SOFTWARE_IT_INTERNSHIP_ENTRY',
  activeIndustryKeys: ['tech'],
  wave1ActiveRoleKeys: ['frontend_developer', 'backend_developer'],
  wave15RoleKeys: ['qa_software_tester'],
  futureRoleKeys: ['fullstack_developer', 'data_analyst', 'it_support'],
  activeCareerStages: ['INTERNSHIP', 'ENTRY_LEVEL', 'FRESH_GRAD'],
  coreRubricDimensions: CORE_RUBRIC_DIMENSIONS,
  nfr02: {
    minCorrelation: 0.7,
    targetCorrelation: 0.75,
    maxMae: 15,
  },
  nfr04: {
    p50ApiMs: 500,
    p95ApiMs: 2000,
    p50AiMs: 5000,
    p95AiMs: 15000,
  },
};

/**
 * Classifies any existing taxonomy profession key into the Single Job Domain Rebaseline scope
 * without removing or mutating universal taxonomy records.
 */
export function classifyRoleDomainScope(professionKey: string): DomainScopeClassification {
  const normalized = (professionKey || '').trim().toLowerCase();
  if (SINGLE_JOB_DOMAIN_POLICY.wave1ActiveRoleKeys.includes(normalized)) {
    return 'ACTIVE_MVP_WAVE_1';
  }
  if (SINGLE_JOB_DOMAIN_POLICY.wave15RoleKeys.includes(normalized)) {
    return 'WAVE_1_5_PLANNED';
  }
  if (SINGLE_JOB_DOMAIN_POLICY.futureRoleKeys.includes(normalized)) {
    return 'FUTURE_DOMAIN';
  }
  return 'DEFERRED_NON_IT';
}
