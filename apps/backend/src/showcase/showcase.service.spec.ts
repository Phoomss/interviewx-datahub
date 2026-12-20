import { describe, expect, it, mock } from 'bun:test';
import {
  buildDeterministicReportEnvelope,
  computeDeterministicSha256,
  escapeHtml,
  sanitizeCsvCell,
  stripSensitiveFields,
  validateEvidenceBundle,
} from './evidence-adapter';
import { ShowcaseService } from './showcase.service';
import { DEFAULT_BASE_MODEL } from '../training/supported-models';

function createShowcaseFixture() {
  const auditLogs: any[] = [];
  const datasets = [
    {
      id: 'ds-frozen-custom-split',
      exportName: 'single-job-60-20-20',
      exportFormat: 'CHATML',
      status: 'COMPLETED',
      recordCount: 10,
      dvcHash: 'a'.repeat(64),
      createdAt: '2026-12-20T00:00:00Z',
      filterCriteria: { track: 'TRACK_A_COMMERCIAL_SAFE' },
      manifestSummary: {
        dataset_version: 'v2',
        freeze_status: 'FROZEN',
        manifest_sha256: 'b'.repeat(64),
        syntheticRecords: 8,
        realAuthorizedRecords: 2,
        splits: { train: 6, val: 2, test: 2 }, // intentionally 60/20/20, NOT 80/10/10
        leakage_audit: { cross_split_group_overlap: 0, cross_split_exact_text_hash_overlap: 0 },
        experiment_profile: {
          sha256: 'c'.repeat(64),
          profile: {
            id: 'prof-be-1',
            version: '1',
            targetRole: 'backend_developer',
            experienceLevel: 'Entry',
            language: 'en',
            rubricVersion: 'rubric-v1',
          },
        },
      },
    },
  ];

  const trainingJobs = [
    {
      id: 'job-real-1',
      jobName: 'Real Typhoon Run',
      baseModel: DEFAULT_BASE_MODEL,
      method: 'QLORA',
      status: 'COMPLETED',
      checkpointUri: 's3://dataset-exports/job-real-1/lora-adapter',
      startedAt: '2026-12-20T01:00:00Z',
      completedAt: '2026-12-20T01:10:00Z',
      createdAt: '2026-12-20T01:00:00Z',
      hyperparameters: { execution_mode: 'REAL_TRAINING', epochs: 3, learning_rate: 0.0002, seed: 42 },
      evalMetrics: {
        execution_mode: 'REAL_TRAINING',
        training_loss: 0.42,
        eval_loss: 0.39,
        training_steps: [
          { step: 1, epoch: 1.0, train_loss: 0.65, eval_loss: 0.60, learning_rate: 0.0002 },
          { step: 2, epoch: 2.0, train_loss: 0.42, eval_loss: 0.39, learning_rate: 0.0001 },
        ],
        effective_config: { precision: 'fp16', seed: 42 },
      },
      datasetExport: datasets[0],
      modelVersions: [],
    },
    {
      id: 'job-dry-1',
      jobName: 'Dry Run Check',
      baseModel: DEFAULT_BASE_MODEL,
      method: 'QLORA',
      status: 'COMPLETED',
      checkpointUri: null,
      createdAt: '2026-12-20T00:30:00Z',
      hyperparameters: { execution_mode: 'DRY_RUN', seed: 42 },
      evalMetrics: { execution_mode: 'DRY_RUN' },
      datasetExport: datasets[0],
      modelVersions: [],
    },
  ];

  const models = [
    {
      id: 'mv-lora-1',
      name: 'typhoon-lora-v1',
      version: 'v1.0.1',
      baseModel: DEFAULT_BASE_MODEL,
      architecture: 'Self-Hosted GPU QLoRA (PEFT Adapter)',
      artifactUri: 's3://dataset-exports/job-real-1/lora-adapter/adapter_model.safetensors',
      status: 'CANDIDATE',
      benchmarkScore: null,
      piiScanPassed: false,
      trainingJobId: 'job-real-1',
      trainingJob: trainingJobs[0],
      evaluationMetrics: {},
      createdAt: '2026-12-20T01:12:00Z',
    },
  ];

  const experiments = [
    {
      id: 'exp-bench-mock-1',
      experiment_type: 'BENCHMARK',
      name: '=HYPERLINK("http://evil.invalid","Mock <script>alert(1)</script> Bench")',
      status: 'MOCK_COMPLETED',
      execution_mode: 'MOCK',
      is_mock: true,
      rubric_version: 'rubric-v1',
      dataset: { dataset_id: 'ds-frozen-custom-split', dataset_version: 'v2', manifest_sha256: 'b'.repeat(64) },
      model_ids: [DEFAULT_BASE_MODEL],
      model_results: [
        {
          label: 'Base Typhoon',
          model_id: DEFAULT_BASE_MODEL,
          model_variant: 'base',
          status: 'MOCK_COMPLETED',
          is_mock: true,
          quality_metrics: { sample_count: 2, mean_rubric_score: 7.4, json_validity_rate: 1.0 },
          performance_metrics: { mean_latency_ms: 140 },
        },
        {
          label: 'FT Typhoon',
          model_id: DEFAULT_BASE_MODEL,
          model_variant: 'fine_tuned',
          status: 'MOCK_COMPLETED',
          is_mock: true,
          quality_metrics: { sample_count: 2, mean_rubric_score: 8.6, json_validity_rate: 1.0 },
          performance_metrics: { mean_latency_ms: 95 },
        },
      ],
      created_at: '2026-12-20T02:00:00Z',
    },
    {
      id: 'exp-eval-real-1',
      experiment_type: 'EVALUATION',
      name: 'Real Verified Evaluation',
      status: 'COMPLETED',
      execution_mode: 'REAL',
      is_mock: false,
      rubric_version: 'rubric-v1',
      dataset: { dataset_id: 'ds-frozen-custom-split', dataset_version: 'v2', manifest_sha256: 'b'.repeat(64) },
      model_ids: [DEFAULT_BASE_MODEL],
      quality_metrics: { sample_count: 2, mean_rubric_score: 8.1, json_validity_rate: 1.0 },
      performance_metrics: { mean_latency_ms: 210 },
      created_at: '2026-12-20T03:00:00Z',
    },
  ];

  const prisma: any = {
    datasetExport: { findMany: mock(async () => datasets) },
    trainingJob: { findMany: mock(async () => trainingJobs) },
    modelVersion: { findMany: mock(async () => models) },
    datasetRecord: { count: mock(async () => 8) },
    authenticDatasetRecord: { count: mock(async () => 2) },
    auditLog: {
      create: mock(async ({ data }: any) => {
        const row = { id: `log-${auditLogs.length + 1}`, createdAt: new Date().toISOString(), ...structuredClone(data) };
        auditLogs.unshift(row);
        return row;
      }),
      findMany: mock(async ({ where }: any) =>
        auditLogs.filter((l) => !where?.entityName || l.entityName === where.entityName),
      ),
    },
  };

  const evaluationService: any = {
    listExperiments: mock(async () => experiments),
    listExpertReviews: mock(async () => ({
      reviews: [],
      inter_rater_agreement: { status: 'UNAVAILABLE', paired_items: 0, reason: 'No human reviews yet' },
    })),
    exportExperimentEvidence: mock(async (id: string) => {
      const exp = experiments.find((e) => e.id === id);
      if (!exp) throw new Error('Not found');
      return {
        bundle: {
          stage5_showcase_contract_version: '1.0.0',
          experiment_id: exp.id,
          experiment_type: exp.experiment_type,
          name: exp.name,
          status: exp.status,
          rubric_version: exp.rubric_version,
          dataset: exp.dataset,
          model_ids: exp.model_ids,
          quality_metrics: exp.quality_metrics ?? null,
          performance_metrics: exp.performance_metrics ?? null,
          model_results: exp.model_results ?? null,
          configuration: { api_key: 'must-be-stripped', temperature: 0.2 },
          provenance: {
            execution_mode: exp.execution_mode,
            is_mock: exp.is_mock,
            credentials_excluded: true,
          },
          expert_reviews: { count: 0, reviews: [] },
        },
      };
    }),
  };

  const service = new ShowcaseService(prisma, evaluationService);
  return { service, prisma, evaluationService };
}

describe('Stage 5 Evidence Adapter & ShowcaseService acceptance tests', () => {
  it('validates Stage 4 contract v1.0.0, rejects unsupported versions, and verifies non-self-referential SHA-256', () => {
    const validBundle = {
      stage5_showcase_contract_version: '1.0.0',
      experiment_id: 'exp-1',
      experiment_type: 'BENCHMARK',
      status: 'COMPLETED',
      dataset: { dataset_version: 'v1', manifest_sha256: 'a'.repeat(64) },
      rubric_version: 'rubric-v1',
      provenance: { execution_mode: 'REAL', is_mock: false },
      expert_reviews: { count: 0 },
    };
    const sha = computeDeterministicSha256(validBundle);
    const ok = validateEvidenceBundle(validBundle, sha);
    expect(ok.valid).toBe(true);
    expect(ok.checksum_verified).toBe(true);
    expect(ok.verification_status).toBe('VERIFIED_REAL_EVIDENCE');
    expect(ok.reproducibility_gaps).toContain('Unpinned model_revision');

    const badChecksum = validateEvidenceBundle(validBundle, '0'.repeat(64));
    expect(badChecksum.valid).toBe(false);
    expect(badChecksum.checksum_verified).toBe(false);

    const unsupported = validateEvidenceBundle({ ...validBundle, stage5_showcase_contract_version: '2.0.0' });
    expect(unsupported.valid).toBe(false);
    expect(unsupported.supported_version).toBe(false);

    const partial = validateEvidenceBundle({ ...validBundle, status: 'PARTIALLY_COMPLETED' });
    expect(partial.verification_status).toBe('REAL_UNVERIFIED');
    expect(partial.warnings.length).toBeGreaterThan(0);

    const envelope = buildDeterministicReportEnvelope({ a: 1, b: 2 });
    expect(envelope.integrity.self_referential).toBe(false);
    expect(envelope.integrity.payload_sha256).toBe(computeDeterministicSha256({ b: 2, a: 1 }));
  });

  it('neutralizes CSV formula injection, escapes HTML XSS, and strips sensitive keys', () => {
    expect(sanitizeCsvCell('=CMD("calc")')).toBe(`"'=CMD(""calc"")"` );
    expect(sanitizeCsvCell('+1+1')).toBe("'+1+1");
    expect(sanitizeCsvCell('-2+3')).toBe("'-2+3");
    expect(sanitizeCsvCell('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
    expect(escapeHtml('<script>alert("x")</script>')).toBe('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    expect(stripSensitiveFields({ ok: 1, api_key: 'x', nested: { secret_token: 'y', safe: true } })).toEqual({
      ok: 1,
      nested: { safe: true },
    });
  });

  it('strictly separates real vs mock evidence in Research Overview and computes actual dataset splits', async () => {
    const f = createShowcaseFixture();
    const realOverview = await f.service.getResearchOverview({ mode: 'real' });
    expect(realOverview.summary.completed_real_evaluations).toBe(1);
    expect(realOverview.summary.completed_real_benchmarks).toBe(0);
    expect(realOverview.summary.mock_benchmarks_count).toBe(1);
    expect(realOverview.recent_experiments.every((e) => !e.is_mock)).toBe(true);
    expect(realOverview.data_freshness.live_monitoring).toBe(false);

    const demoOverview = await f.service.getResearchOverview({ mode: 'demo' });
    expect(demoOverview.recent_experiments.some((e) => e.is_mock)).toBe(true);

    const ds = await f.service.getDatasetShowcase();
    expect(ds.datasets[0].splits.actual_ratios).toEqual({ train_pct: 60, val_pct: 20, test_pct: 20 });
  });

  it('preserves recorded training steps, separates model artifacts from runnable models, and sanitizes reports', async () => {
    const f = createShowcaseFixture();
    const trainReal = await f.service.getTrainingShowcase({ mode: 'real' });
    expect(trainReal.training_runs).toHaveLength(1);
    expect(trainReal.training_runs[0].diagnostics.training_steps).toHaveLength(2);
    expect(trainReal.training_runs[0].environment.gpu_model).toBeNull(); // never fabricated

    const models = await f.service.getModelShowcase();
    expect(models.trained_artifacts[0].ollama_runnable_status).toBe('NOT_DIRECTLY_RUNNABLE_BY_OLLAMA');

    // Save researcher-authored finding
    const finding = await f.service.saveResearchFinding(
      {
        title: 'Initial Thai Rubric Observations',
        objective: 'Evaluate JSON adherence on Backend Developer test split.',
        methodology: 'Frozen v2 test split evaluated via deterministic validator.',
        interpretation: 'Structured output compliance improved under constrained prompt.',
        limitations: 'Small offline sample; requires controlled GPU verification.',
        experimentIds: ['exp-eval-real-1'],
      },
      'researcher-1',
    );
    expect(finding.provenance).toBe('RESEARCHER_AUTHORED_INTERPRETATION');
    expect(finding.author_ref.startsWith('AUTH-')).toBe(true);

    // Real report excludes mock benchmark automatically
    const realReport = await f.service.generateResearchReport({ mode: 'real', format: 'json' });
    expect(realReport.envelope.report.experiment_count).toBe(1);
    expect(realReport.envelope.report.experiments[0].bundle.configuration.api_key).toBeUndefined();

    // Demo CSV report neutralizes formula injection; HTML report escapes <script>
    const demoCsv = await f.service.generateResearchReport({ mode: 'demo', format: 'csv' });
    expect(demoCsv.body).toContain(`"'=HYPERLINK`);
    expect(demoCsv.envelope.report.evidence_classification_banner).toBe(
      'DEMONSTRATION_MATERIAL_CONTAINS_MOCK_EVIDENCE',
    );

    const demoHtml = await f.service.generateResearchReport({ mode: 'demo', format: 'html' });
    expect(demoHtml.body).not.toContain('<script>');
    expect(demoHtml.body).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
});
