import { afterEach, describe, expect, it, mock } from 'bun:test';
import { createHash } from 'crypto';
import { Readable } from 'stream';
import { EvaluationService } from './evaluation.service';
import { DEFAULT_BASE_MODEL } from '../training/supported-models';

const sha = (buf: Buffer) => createHash('sha256').update(buf).digest('hex');
const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

function createStage4Fixture(options?: { emptyTestSplit?: boolean; overlapTrainTest?: boolean }) {
  const objects = new Map<string, Buffer>();
  const auditLogs: any[] = [];

  const trainRecords = [
    { id: 'tr-1', messages: [{ role: 'user', content: 'Train Q1' }, { role: 'assistant', content: 'Train A1' }] },
  ];
  const testRecords = options?.emptyTestSplit
    ? []
    : options?.overlapTrainTest
    ? [...trainRecords]
    : [
        { id: 'te-1', question: 'Explain REST idempotency', candidate_answer: 'Use idempotency keys in PostgreSQL.', reference_score: 8.0 },
        { id: 'te-2', question: 'Explain B-Tree indexes', candidate_answer: 'B-Tree indexes accelerate range queries.', reference_score: 7.5 },
      ];

  const trainBuf = Buffer.from(trainRecords.map((r) => JSON.stringify(r)).join('\n'));
  const testBuf = Buffer.from(testRecords.map((r) => JSON.stringify(r)).join('\n'));
  const trainPath = 'dataset-exports/exp-frozen-1/splits/train.jsonl';
  const testPath = 'dataset-exports/exp-frozen-1/splits/test.jsonl';
  objects.set(trainPath, trainBuf);
  objects.set(testPath, testBuf);

  const manifest = {
    manifest_schema_version: '1.1.0',
    dataset_id: 'exp-frozen-1',
    dataset_version: 'v1',
    freeze_status: 'FROZEN',
    experiment_profile: null,
    splits: {
      train: { storage_path: trainPath, record_count: trainRecords.length, sha256: sha(trainBuf) },
      val: { storage_path: 'dataset-exports/exp-frozen-1/splits/val.jsonl', record_count: 0, sha256: sha(Buffer.alloc(0)) },
      test: { storage_path: testPath, record_count: testRecords.length, sha256: sha(testBuf) },
    },
    leakage_audit: { cross_split_group_overlap: 0, cross_split_exact_text_hash_overlap: 0 },
  };
  const manifestBuf = Buffer.from(JSON.stringify(manifest));
  const manifestPath = 'dataset-exports/exp-frozen-1/manifest.json';
  objects.set(manifestPath, manifestBuf);

  const datasetExport = {
    id: 'exp-frozen-1',
    exportName: 'stage4-frozen-eval',
    exportFormat: 'CHATML',
    status: 'COMPLETED',
    recordCount: trainRecords.length + testRecords.length,
    storagePath: trainPath,
    manifestStoragePath: manifestPath,
    dvcHash: sha(testBuf),
    createdAt: new Date().toISOString(),
    manifestSummary: {
      dataset_version: 'v1',
      freeze_status: 'FROZEN',
      manifest_sha256: sha(manifestBuf),
      splits: { train: trainRecords.length, val: 0, test: testRecords.length },
      leakage_audit: manifest.leakage_audit,
      experiment_profile: null,
    },
  };

  const trainingJobs = [
    {
      id: 'stage3c-job-1',
      jobName: 'Stage 3C Typhoon Run',
      baseModel: DEFAULT_BASE_MODEL,
      status: 'COMPLETED',
      hyperparameters: { execution_mode: 'DRY_RUN', seed: 42 },
      evalMetrics: { execution_mode: 'DRY_RUN', training_loss: 0.45, eval_loss: 0.41 },
      datasetExport,
      modelVersions: [],
      createdAt: new Date('2026-12-20T01:00:00Z').toISOString(),
      completedAt: new Date('2026-12-20T01:05:00Z').toISOString(),
    },
  ];

  const modelVersions = [
    {
      id: 'mv-1',
      name: 'typhoon-eval-ft',
      version: 'v1.0.1',
      baseModel: DEFAULT_BASE_MODEL,
      artifactUri: 's3://dataset-exports/job1/lora-adapter/adapter_model.safetensors',
      status: 'CANDIDATE',
      trainingJobId: 'stage3c-job-1',
      trainingJob: trainingJobs[0],
      evaluationMetrics: {},
    },
  ];

  const prisma: any = {
    datasetExport: {
      findMany: mock(async () => [datasetExport]),
      findUnique: mock(async ({ where }: any) => (where.id === datasetExport.id ? datasetExport : null)),
    },
    trainingJob: {
      findMany: mock(async () => trainingJobs),
      findUnique: mock(async ({ where }: any) => trainingJobs.find((j) => j.id === where.id) || null),
    },
    modelVersion: {
      findMany: mock(async () => modelVersions),
      findUnique: mock(async ({ where }: any) => modelVersions.find((m) => m.id === where.id) || null),
    },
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

  const minio: any = {
    getExportArtifactStream: mock(async (key: string) => {
      const normalized = key.startsWith('dataset-exports/') ? key : `dataset-exports/${key}`;
      const buf = objects.get(normalized);
      if (!buf) throw new Error(`Missing object ${normalized}`);
      return Readable.from([buf]);
    }),
  };

  const config: any = {
    get: (key: string, fallback?: any) => {
      if (key === 'AI_SERVICE_URL') return 'http://ai-service.local';
      if (key === 'INTERNAL_SERVICE_KEY') return 'stage4-test-internal-key';
      return fallback;
    },
  };

  const service = new EvaluationService(prisma, config, minio);
  return { service, prisma, minio, auditLogs, datasetExport };
}

function mockAiServiceFetch(options?: { failSecondRecord?: boolean }) {
  let inferenceCalls = 0;
  globalThis.fetch = mock(async (url: any, init: any) => {
    const u = String(url);
    const body = init?.body ? JSON.parse(init.body) : {};
    if (u.endsWith('/ollama/health')) {
      return new Response(JSON.stringify({ connected: true, base_url: 'http://localhost:11434', version: '0.6.4', checked_at: '2026-12-20T00:00:00Z' }));
    }
    if (u.endsWith('/ollama/models')) {
      return new Response(JSON.stringify({ connected: true, base_url: 'http://localhost:11434', models: [{ name: 'qwen2.5:7b', availability_status: 'LOCALLY_INSTALLED' }] }));
    }
    if (u.endsWith('/ollama/compatibility')) {
      return new Response(JSON.stringify({ artifact_uri: body.artifact_uri, directly_runnable_by_ollama: false, compatibility_status: 'REQUIRES_GGUF_CONVERSION_OR_MERGE', artifact_category: 'LORA_ADAPTER', recommended_steps: ['Merge & export GGUF'], warnings: [], lineage: {} }));
    }
    if (u.endsWith('/inference/run')) {
      inferenceCalls++;
      if (options?.failSecondRecord && inferenceCalls === 2) {
        return new Response(JSON.stringify({
          provider: body.provider, model_id: body.model_id, model_variant: body.model_variant,
          execution_mode: 'MOCK', is_mock: true, total_duration_ms: 50,
          error: 'Simulated failure', error_code: 'INFERENCE_ERROR', effective_config: {},
        }));
      }
      const score = body.model_variant === 'fine_tuned' ? 8.6 : 7.4;
      const out = { overall_score: score, max_score: 10, summary: 'Grounded mock output' };
      return new Response(JSON.stringify({
        provider: body.provider, model_id: body.model_id, model_variant: body.model_variant,
        execution_mode: body.provider === 'mock' ? 'MOCK' : 'REAL',
        is_mock: body.provider === 'mock',
        generated_text: JSON.stringify(out), structured_output: out, json_valid: true,
        input_tokens: 25, output_tokens: 18, total_duration_ms: body.model_variant === 'fine_tuned' ? 95 : 140,
        generation_duration_ms: 90, tokens_per_second: 200, effective_config: { temperature: body.temperature },
      }));
    }
    if (u.endsWith('/evaluation/score-records')) {
      const records = body.records || [];
      const failed = records.filter((r: any) => r.status !== 'SUCCESS').length;
      const ok = records.length - failed;
      const scores = records.filter((r: any) => r.status === 'SUCCESS').map((r: any) => r.parsed_output?.overall_score ?? 8.0);
      const mean = scores.length ? scores.reduce((a: number, b: number) => a + b, 0) / scores.length : null;
      return new Response(JSON.stringify({
        task_type: body.task_type, rubric_version: body.rubric_version,
        execution_mode: body.execution_mode, is_mock: body.execution_mode === 'MOCK',
        quality_metrics: {
          sample_count: records.length, successful_count: ok, failed_count: failed, timeout_count: 0,
          success_rate: records.length ? ok / records.length : null,
          failure_rate: records.length ? failed / records.length : null,
          json_validity_rate: records.length ? ok / records.length : null,
          schema_compliance_rate: records.length ? ok / records.length : null,
          mean_rubric_score: mean,
          reference_agreement: { mae: { value: 0.4, status: 'COMPUTED', sample_count: ok }, pearson_r: { value: null, status: 'UNAVAILABLE', sample_count: ok } },
        },
        performance_metrics: {
          sample_count: records.length, latency_sample_count: records.length,
          mean_latency_ms: 110, median_latency_ms: 110, p95_latency_ms: 140,
          mean_tokens_per_second: 200,
        },
        record_results: records.map((r: any) => ({
          record_id: r.record_id, status: r.status, json_valid: r.status === 'SUCCESS',
          schema_compliant: r.status === 'SUCCESS', extracted_score: r.parsed_output?.overall_score ?? null,
          reference_score: r.reference_score ?? null, provenance: 'DETERMINISTIC_RULE', error: r.error ?? null,
        })),
      }));
    }
    if (u.endsWith('/comparison/base-vs-finetuned')) {
      return new Response(JSON.stringify({
        execution_mode: body.execution_mode, is_mock: body.execution_mode === 'MOCK',
        comparable_conditions: true, comparability_warnings: [],
        quality_deltas: [{ metric: 'mean_rubric_score', direction: 'HIGHER_IS_BETTER', unit: 'score', base_value: 7.4, fine_tuned_value: 8.6, improvement: 1.2, status: 'COMPUTED' }],
        performance_deltas: [{ metric: 'mean_latency_ms', direction: 'LOWER_IS_BETTER', unit: 'ms', base_value: 140, fine_tuned_value: 95, improvement: 45, status: 'COMPUTED' }],
        training_diagnostics: body.fine_tuned_run?.training_diagnostics ?? null,
        training_diagnostics_note: 'Training and validation loss are training diagnostics only.',
      }));
    }
    return new Response('Not found', { status: 404 });
  }) as any;
}

describe('Stage 4 EvaluationService — Inference, Ollama, Evaluation, Benchmark, Expert Review & Evidence Export', () => {
  it('separates locally installed Ollama models, registered base models, and non-runnable LoRA artifacts', async () => {
    const f = createStage4Fixture();
    mockAiServiceFetch();
    const status = await f.service.getOllamaStatus();
    expect(status.ollama.connected).toBe(true);
    expect(status.ollama.installed_models[0].availability_status).toBe('LOCALLY_INSTALLED');
    expect(status.registered_base_models.length).toBeGreaterThan(0);
    expect(status.fine_tuned_artifacts[0].availability_status).toBe('FINE_TUNED_ARTIFACT_NOT_OLLAMA_READY');

    const compat = await f.service.checkOllamaCompatibility({ modelVersionId: 'mv-1' });
    expect(compat.directly_runnable_by_ollama).toBe(false);
    expect(compat.compatibility_status).toBe('REQUIRES_GGUF_CONVERSION_OR_MERGE');
  });

  it('rejects empty test split and train/test overlap to prevent contamination', async () => {
    const emptyFix = createStage4Fixture({ emptyTestSplit: true });
    await expect(emptyFix.service.validateEvaluationDataset('exp-frozen-1')).rejects.toThrow('test split is empty');

    const overlapFix = createStage4Fixture({ overlapTrainTest: true });
    await expect(overlapFix.service.validateEvaluationDataset('exp-frozen-1')).rejects.toThrow('contamination detected');
  });

  it('runs Evaluation Lab with partial failure detection and idempotency key deduplication', async () => {
    const f = createStage4Fixture();
    mockAiServiceFetch({ failSecondRecord: true });

    const first = await f.service.runEvaluation(
      {
        evaluationName: 'Stage 4 Partial Eval',
        idempotencyKey: 'stage4-eval-key-001',
        datasetExportId: 'exp-frozen-1',
        taskType: 'interview_answer_evaluation',
        provider: 'mock',
        modelId: DEFAULT_BASE_MODEL,
      },
      'user-1',
    );
    expect(first.status).toBe('PARTIALLY_COMPLETED');
    expect(first.is_mock).toBe(true);
    expect(first.quality_metrics.failed_count).toBe(1);

    // Idempotent repeat returns original record without re-running
    const second = await f.service.runEvaluation(
      {
        evaluationName: 'Stage 4 Partial Eval',
        idempotencyKey: 'stage4-eval-key-001',
        datasetExportId: 'exp-frozen-1',
        taskType: 'interview_answer_evaluation',
        provider: 'mock',
        modelId: DEFAULT_BASE_MODEL,
      },
      'user-1',
    );
    expect(second.id).toBe(first.id);
  });

  it('executes multi-model Benchmark Lab with Base vs Fine-tuned comparison and exports JSON/JSONL/CSV evidence', async () => {
    const f = createStage4Fixture();
    mockAiServiceFetch();

    const bench = await f.service.runBenchmark(
      {
        benchmarkName: 'Typhoon Base vs FT Benchmark',
        datasetExportId: 'exp-frozen-1',
        taskType: 'interview_answer_evaluation',
        rubricVersion: 'rubric-v1',
        models: [
          { provider: 'mock', modelId: DEFAULT_BASE_MODEL, modelVariant: 'base', label: 'Base Typhoon' },
          { provider: 'mock', modelId: DEFAULT_BASE_MODEL, modelVariant: 'fine_tuned', modelVersionId: 'mv-1', label: 'FT Typhoon' },
        ],
      },
      'user-1',
    );
    expect(bench.status).toBe('MOCK_COMPLETED');
    expect(bench.model_results).toHaveLength(2);
    expect(bench.base_vs_finetuned.quality_deltas[0].improvement).toBe(1.2);
    expect(bench.dataset.train_test_exact_overlap).toBe(0);
    // Regression: runBenchmark must forward mv.artifactUri as fine_tuned_model_ref on fine-tuned slot
    const inferenceCalls = ((globalThis.fetch as any).mock?.calls || [])
      .filter((c: any[]) => String(c[0]).includes('/internal/v1/stage4/inference/run'))
      .map((c: any[]) => JSON.parse(String(c[1]?.body || '{}')));
    expect(inferenceCalls.some((b: any) => b.model_variant === 'base' && !b.fine_tuned_model_ref)).toBe(true);
    expect(
      inferenceCalls.some(
        (b: any) =>
          b.model_variant === 'fine_tuned' &&
          b.fine_tuned_model_ref === 's3://dataset-exports/job1/lora-adapter/adapter_model.safetensors',
      ),
    ).toBe(true);

    // Expert review agreement stays UNAVAILABLE with 1 reviewer, COMPUTED with 2 distinct reviewers
    await f.service.createExpertReview(
      {
        experimentId: bench.id,
        recordId: 'te-1',
        modelSlot: 'slot-1',
        blinded: true,
        rubricVersion: 'rubric-v1',
        dimensionScores: { technical_accuracy: 8 },
        overallScore: 8.0,
        comments: 'Clear answer.',
      },
      'reviewer-alice',
    );
    const singleRev = await f.service.listExpertReviews(bench.id);
    expect(singleRev.inter_rater_agreement.status).toBe('UNAVAILABLE');

    await f.service.createExpertReview(
      {
        experimentId: bench.id,
        recordId: 'te-1',
        modelSlot: 'slot-1',
        blinded: true,
        rubricVersion: 'rubric-v1',
        dimensionScores: { technical_accuracy: 8.5 },
        overallScore: 8.5,
      },
      'reviewer-bob',
    );
    const dualRev = await f.service.listExpertReviews(bench.id);
    expect(dualRev.inter_rater_agreement.status).toBe('COMPUTED');
    expect((dualRev.inter_rater_agreement as any).mean_score_spread).toBe(0.5);

    // Unified Experiment History includes both Stage 3C TrainingJob and Stage 4 Benchmark
    const history = await f.service.listExperiments({});
    expect(history.some((h) => h.experiment_type === 'TRAINING')).toBe(true);
    expect(history.some((h) => h.experiment_type === 'BENCHMARK')).toBe(true);

    // Research Evidence Export in JSON, JSONL, CSV
    const jsonExp = await f.service.exportExperimentEvidence(bench.id, 'json');
    expect(jsonExp.bundle.provenance.is_mock).toBe(true);
    expect(jsonExp.bundle.provenance.credentials_excluded).toBe(true);
    expect(jsonExp.bundle.expert_reviews.count).toBe(2);

    const jsonlExp = await f.service.exportExperimentEvidence(bench.id, 'jsonl');
    expect(jsonlExp.body.split('\n').length).toBe(4); // 2 models * 2 test records

    const csvExp = await f.service.exportExperimentEvidence(bench.id, 'csv');
    expect(csvExp.body.startsWith('experiment_id,')).toBe(true);
  });

  it('passes equivalent rubric JSON system_prompt to both gpu_worker and ollama slots and records provider decoding constraints', async () => {
    const f = createStage4Fixture();
    const capturedCalls: any[] = [];
    globalThis.fetch = mock(async (url: string, init?: RequestInit) => {
      const body = init?.body ? JSON.parse(String(init.body)) : {};
      if (url.includes('/internal/v1/stage4/inference/run')) {
        capturedCalls.push(body);
        const isInvalid = body.provider === 'gpu_worker' && body.expect_json === false;
        const generated = isInvalid
          ? 'Plain Thai prose evaluation without JSON structure'
          : JSON.stringify({ overall_score: 8, max_score: 10 }); // intentionally missing summary
        return new Response(
          JSON.stringify({
            provider: body.provider,
            model_id: body.model_id,
            model_variant: body.model_variant,
            execution_mode: 'REAL',
            is_mock: false,
            generated_text: generated,
            structured_output: isInvalid ? null : { overall_score: 8, max_score: 10 },
            json_valid: !isInvalid,
            total_duration_ms: 420,
          }),
          { status: 200 },
        );
      }
      if (url.includes('/internal/v1/stage4/evaluation/score-records')) {
        const recs = body.records || [];
        const recordResults = recs.map((r: any) => {
          const isJson = Boolean(r.parsed_output);
          const missing = isJson ? ['summary'] : ['overall_score', 'max_score', 'summary'];
          return {
            record_id: r.record_id,
            status: 'SUCCESS',
            json_valid: isJson,
            schema_compliant: false,
            required_fields_present: false,
            missing_fields: missing,
          };
        });
        return new Response(
          JSON.stringify({
            quality_metrics: {
              sample_count: recs.length,
              successful_count: recs.length,
              failed_count: 0,
              json_validity_rate: recordResults.filter((r: any) => r.json_valid).length / Math.max(1, recs.length),
              schema_compliance_rate: 0,
              mean_rubric_score: null,
              provenance: 'DETERMINISTIC_RULE',
            },
            performance_metrics: { sample_count: recs.length, mean_latency_ms: 420 },
            record_results: recordResults,
          }),
          { status: 200 },
        );
      }
      if (url.includes('/internal/v1/stage4/comparison/base-vs-finetuned')) {
        return new Response(
          JSON.stringify({
            comparable_conditions: true,
            comparability_warnings: [],
            quality_deltas: [],
            performance_deltas: [],
          }),
          { status: 200 },
        );
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as any;

    const bench = await f.service.runBenchmark(
      {
        benchmarkName: 'Provider Consistency & 2x2 Decoding Regression',
        datasetExportId: 'exp-frozen-1',
        taskType: 'interview_answer_evaluation',
        rubricVersion: 'domain-policy-1.0.0',
        evidenceClassification: 'EXPLORATORY_REGRESSION',
        models: [
          {
            provider: 'ollama',
            modelId: DEFAULT_BASE_MODEL,
            modelVariant: 'base',
            label: 'Base Ollama JSON',
            expectJson: true,
          },
          {
            provider: 'gpu_worker',
            modelId: DEFAULT_BASE_MODEL,
            modelVariant: 'fine_tuned',
            modelVersionId: 'mv-1',
            label: 'FT T4 Prompt-Guided JSON',
            expectJson: true,
          },
          {
            provider: 'gpu_worker',
            modelId: 'unsloth/Qwen2.5-7B-Instruct-bnb-4bit',
            modelVariant: 'base',
            label: 'Base Qwen Unconstrained',
            expectJson: false,
          },
        ],
      },
      'user-1',
    );

    expect(bench.evidence_classification).toBe('EXPLORATORY_REGRESSION');
    expect(bench.model_results).toHaveLength(3);

    // 1. Both Ollama and GPU Worker JSON slots receive the identical required rubric system_prompt
    const ollamaCalls = capturedCalls.filter((c) => c.provider === 'ollama');
    const gpuJsonCalls = capturedCalls.filter((c) => c.provider === 'gpu_worker' && c.expect_json === true);
    const gpuUnconstrainedCalls = capturedCalls.filter((c) => c.provider === 'gpu_worker' && c.expect_json === false);
    expect(ollamaCalls.length).toBeGreaterThan(0);
    expect(gpuJsonCalls.length).toBeGreaterThan(0);
    expect(ollamaCalls[0].system_prompt).toBe(gpuJsonCalls[0].system_prompt);
    expect(gpuJsonCalls[0].system_prompt).toContain('domain-policy-1.0.0');
    expect(gpuJsonCalls[0].system_prompt).toContain('overall_score');
    expect(gpuJsonCalls[0].system_prompt).toContain('max_score');
    expect(gpuJsonCalls[0].system_prompt).toContain('summary');
    expect(gpuJsonCalls[0].system_prompt).toContain('Relevance_Accuracy');
    expect(gpuJsonCalls[0].system_prompt).toContain('evidence_quotes');

    // 2. Native model-specific chat templates preserved per family
    expect(ollamaCalls[0].prompt_template).toBe('llama-3.1');
    expect(gpuJsonCalls[0].prompt_template).toBe('llama-3.1');
    expect(gpuUnconstrainedCalls[0].prompt_template).toBe('qwen-2.5');

    // 3. Provider-specific decoding constraints explicitly recorded and comparability warning added
    expect(bench.model_results[0].decoding_constraints.structured_output_mode).toBe('OLLAMA_FORMAT_JSON_CONSTRAINED');
    expect(bench.model_results[0].decoding_constraints.schema_constrained_decoding).toBe(true);
    expect(bench.model_results[1].decoding_constraints.structured_output_mode).toBe('PROMPT_GUIDED_JSON_UNCONSTRAINED');
    expect(bench.model_results[1].decoding_constraints.schema_constrained_decoding).toBe(false);
    expect(bench.model_results[2].decoding_constraints.structured_output_mode).toBe('UNCONSTRAINED_TEXT');
    expect(bench.base_vs_finetuned.comparable_conditions).toBe(false);
    expect(
      bench.base_vs_finetuned.comparability_warnings.some((w: string) => w.includes('Decoding constraints differ')),
    ).toBe(true);

    // 4. Raw output preserved separately from structured output; invalid JSON & missing fields classified honestly
    expect(bench.model_results[1].raw_outputs[0].generated_text).toContain('"overall_score":8');
    expect(bench.model_results[1].raw_outputs[0].structured_output).toEqual({ overall_score: 8, max_score: 10 });
    expect(bench.model_results[1].raw_outputs[0].truncated).toBe(false);
    expect(bench.model_results[1].record_results[0].missing_fields).toContain('summary');
    expect(bench.model_results[1].record_results[0].schema_compliant).toBe(false);
    expect(bench.model_results[2].raw_outputs[0].generated_text).toBe('Plain Thai prose evaluation without JSON structure');
    expect(bench.model_results[2].raw_outputs[0].structured_output).toBeNull();
    expect(bench.model_results[2].record_results[0].json_valid).toBe(false);
    // 5. Default max_tokens updated to 1024 so full Thai 4-dimension rubric JSON is not prematurely truncated at 512
    expect(gpuJsonCalls[0].max_tokens).toBe(1024);
    expect(ollamaCalls[0].max_tokens).toBe(1024);
  });
});
