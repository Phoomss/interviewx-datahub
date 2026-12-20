import { BadRequestException } from '@nestjs/common';
import { createHash } from 'crypto';
import { SINGLE_JOB_DOMAIN_POLICY } from '../authentic/domain-scope.config';
import { BACKEND_LANGUAGE_TEMPLATES } from '../common/language-policy.config';

export interface ExperimentProfile {
  id: string;
  version: string;
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  targetRole: string;
  specialization?: string;
  experienceLevel: string;
  language: string;
  competencyCategories: string[];
  questionCategories: string[];
  rubricVersion: string;
  trainingObjective: string;
  evaluationObjective: string;
  eligibilityRules: { syntheticOnly: boolean; datasetTypes: string[] };
}

export const PROFILE_DATASET_TYPES = ['profile', 'resume', 'academic_cv', 'portfolio', 'supporting_doc',
  'interview_question', 'interview_answer', 'rubric_evaluation', 'feedback', 'scenario'];

export const EXPERIMENT_PROFILE_POLICY = {
  schemaVersion: '1.0.0',
  defaultProfile: null,
  domainPolicy: SINGLE_JOB_DOMAIN_POLICY,
  persistence: 'PER_RUN_SNAPSHOT',
  historicalMetadataStatus: 'UNAVAILABLE',
  supportedDatasetTypes: PROFILE_DATASET_TYPES,
  supportedLanguages: Object.keys(BACKEND_LANGUAGE_TEMPLATES),
};

// Explicit serialization order makes the hash independent of input key ordering.
export function snapshotProfile(value: unknown, requireActive = true) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new BadRequestException('experimentProfile must be an object');
  }
  const p = value as Record<string, any>;
  const keys = ['id', 'version', 'status', 'targetRole', 'specialization', 'experienceLevel', 'language',
    'competencyCategories', 'questionCategories', 'rubricVersion', 'trainingObjective', 'evaluationObjective', 'eligibilityRules'];
  if (Object.keys(p).some(key => !keys.includes(key))) throw new BadRequestException('Unsupported experimentProfile field');
  const text = (name: string, optional = false): string | undefined => {
    if (optional && p[name] === undefined) return undefined;
    if (typeof p[name] !== 'string' || !p[name].trim() || p[name].length > 1000) {
      throw new BadRequestException(`experimentProfile.${name} must be a nonempty string (max 1000 characters)`);
    }
    return p[name].trim();
  };
  const strings = (name: string): string[] => {
    if (!Array.isArray(p[name]) || p[name].length > 50 || p[name].some((s: unknown) => typeof s !== 'string' || !s.trim() || s.length > 100)) {
      throw new BadRequestException(`experimentProfile.${name} must be an array of short nonempty strings`);
    }
    return [...new Set<string>(p[name].map((s: string) => s.trim()))].sort();
  };
  if (!['DRAFT', 'ACTIVE', 'ARCHIVED'].includes(p.status) || (requireActive && p.status !== 'ACTIVE')) {
    throw new BadRequestException('Only an ACTIVE experimentProfile can be used for a new dataset or training run');
  }
  const rules = p.eligibilityRules;
  if (!rules || typeof rules !== 'object' || Array.isArray(rules)
    || Object.keys(rules).some(k => !['syntheticOnly', 'datasetTypes'].includes(k))
    || typeof rules.syntheticOnly !== 'boolean' || !Array.isArray(rules.datasetTypes)
    || rules.datasetTypes.length === 0 || rules.datasetTypes.length > 20
    || rules.datasetTypes.some((s: unknown) => typeof s !== 'string' || !PROFILE_DATASET_TYPES.includes(s))) {
    throw new BadRequestException('experimentProfile.eligibilityRules requires syntheticOnly and nonempty datasetTypes');
  }
  const profile: ExperimentProfile = {
    id: text('id')!, version: text('version')!, status: p.status, targetRole: text('targetRole')!,
    ...(p.specialization !== undefined ? { specialization: text('specialization', true) } : {}),
    experienceLevel: text('experienceLevel')!, language: text('language')!,
    competencyCategories: strings('competencyCategories'), questionCategories: strings('questionCategories'),
    rubricVersion: text('rubricVersion')!, trainingObjective: text('trainingObjective')!, evaluationObjective: text('evaluationObjective')!,
    eligibilityRules: { syntheticOnly: rules.syntheticOnly, datasetTypes: [...new Set<string>(rules.datasetTypes)].sort() },
  };
  if (!Object.prototype.hasOwnProperty.call(BACKEND_LANGUAGE_TEMPLATES, profile.language)) throw new BadRequestException('experimentProfile.language must be th, en, or mixed');
  return { schema_version: '1.0.0', profile, sha256: createHash('sha256').update(JSON.stringify(profile)).digest('hex') };
}
