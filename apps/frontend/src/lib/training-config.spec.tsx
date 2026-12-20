import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { TrainingConfigEditor } from '../components/training/TrainingConfigEditor';
import { ExperimentProfileEditor, normalizeProfileForValidation } from '../components/training/ExperimentProfileEditor';
import { ArtifactInspector } from '../components/training/ArtifactInspector';
import { defaultTrainingConfig, serializeTrainingConfig, trainingConfigSchema } from './training-config';

describe('Training workflow forms', () => {
  it('serializes defaults without inventing pinned revisions', () => {
    const value = serializeTrainingConfig(defaultTrainingConfig);
    expect(value.model_revision).toBe(undefined); expect(value.tokenizer_revision).toBe(undefined);
    expect(value.hyperparameters.seed).toBe(42);
  });
  it('retains explicit pinned revisions', () => {
    expect(serializeTrainingConfig({ ...defaultTrainingConfig, model_revision: 'a'.repeat(40) }).model_revision).toBe('a'.repeat(40));
  });
  for (const hp of [{ epochs: 0 }, { batch_size: 1.5 }, { seed: -1 }, { learning_rate: NaN }, { max_seq_length: 9000 }]) {
    it(`rejects invalid configuration ${JSON.stringify(hp)}`, () => {
      expect(trainingConfigSchema.safeParse({ ...defaultTrainingConfig, hyperparameters: { ...defaultTrainingConfig.hyperparameters, ...hp } }).success).toBe(false);
    });
  }
  it('rejects unpinned revision names and secret fields', () => {
    expect(trainingConfigSchema.safeParse({ ...defaultTrainingConfig, model_revision: 'main' }).success).toBe(false);
    expect(trainingConfigSchema.safeParse({ ...defaultTrainingConfig, api_key: 'fixture-only' }).success).toBe(false);
  });
  it('renders accessible training inputs and an explicit dry run explanation', () => {
    const html = renderToStaticMarkup(<TrainingConfigEditor value={defaultTrainingConfig} onChange={() => {}} />);
    expect(html).toContain('model_revision'); expect(html).toContain('DRY_RUN');
    expect(html.match(/<label/g)?.length).toBe(13);
    expect(html.includes('role="alert"')).toBe(false);
  });
  it('renders inline validation alert when training configuration is invalid', () => {
    const html = renderToStaticMarkup(
      <TrainingConfigEditor value={{ ...defaultTrainingConfig, model_revision: 'main' }} onChange={() => {}} />,
    );
    expect(html).toContain('role="alert"');
    expect(html).toContain('Use a pinned model commit SHA');
  });
  it('starts with no assumed research role or fabricated saved profile', () => {
    const html = renderToStaticMarkup(<ExperimentProfileEditor onChange={() => {}} />);
    expect(html).toContain('Choose the research role explicitly');
    expect(html.includes('backend_developer')).toBe(false); expect(html.includes('checked=""')).toBe(false);
  });
  it('normalizes optional empty specialization and datasetTypes whitespace before validation', () => {
    const normalized = normalizeProfileForValidation({
      id: 'p1', version: '1', status: 'ACTIVE', targetRole: 'backend_developer', specialization: '   ',
      experienceLevel: 'Entry', language: 'en', competencyCategories: [' api ', ''], questionCategories: [' technical ', ' '],
      rubricVersion: 'v1', trainingObjective: 'obj', evaluationObjective: 'eval',
      eligibilityRules: { syntheticOnly: true, datasetTypes: [' interview_question ', ''] },
    });
    expect(normalized.specialization).toBe(undefined);
    expect(normalized.competencyCategories).toEqual(['api']);
    expect(normalized.questionCategories).toEqual(['technical']);
    expect(normalized.eligibilityRules.datasetTypes).toEqual(['interview_question']);
  });
  it('renders ArtifactInspector with inspect and verification controls', () => {
    const html = renderToStaticMarkup(<ArtifactInspector modelId="model-1" canVerify={true} />);
    expect(html).toContain('Inspect artifacts');
    expect(html).toContain('Verify storage and SHA-256');
    expect(html).toContain('Download verified file');
  });
});
