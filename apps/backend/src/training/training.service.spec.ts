import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TrainingService } from './training.service';
import { DEFAULT_BASE_MODEL, SUPPORTED_GPU_MODELS } from './supported-models';

describe('TrainingService - Fine-Tuning Pipeline & 8-Point Model Registry Gate', () => {
  let service: TrainingService;
  let mockPrisma: any;
  let mockConfig: any;
  let mockMinio: any;
  let mockMlflow: any;

  beforeEach(() => {
    mockPrisma = {
      trainingJob: {
        create: mock((args: any) => Promise.resolve({ id: 'job-1', ...args.data })),
        findUnique: mock(() => Promise.resolve(null)),
        findMany: mock(() => Promise.resolve([])),
        update: mock((args: any) => Promise.resolve({ id: args.where.id, ...args.data })),
        updateMany: mock(() => Promise.resolve({ count: 1 })),
      },
      datasetExport: {
        findUnique: mock(() => Promise.resolve(null)),
      },
      consentRecord: {
        count: mock(() => Promise.resolve(0)),
      },
      modelVersion: {
        create: mock((args: any) => Promise.resolve({ id: 'model-1', ...args.data })),
        count: mock(() => Promise.resolve(0)),
        findUnique: mock(() => Promise.resolve(null)),
        findFirst: mock(() => Promise.resolve(null)),
        findMany: mock(() => Promise.resolve([])),
        update: mock((args: any) => Promise.resolve({ id: args.where.id, ...args.data })),
        updateMany: mock(() => Promise.resolve({ count: 1 })),
      },
      auditLog: {
        create: mock(() => Promise.resolve({ id: 'audit-1' })),
      },
      $transaction: mock((cb: any) => cb(mockPrisma)),
    };

    mockConfig = {
      get: mock((key: string, def?: any) => def),
    };

    mockMinio = {
      artifactExists: mock(() => Promise.resolve(true)),
    };

    mockMlflow = {
      recordTrainingRun: mock(() => Promise.resolve(null)),
    };

    service = new TrainingService(mockPrisma, mockConfig, mockMinio, mockMlflow);
  });

  it('defaults new jobs to Typhoon and persists every selected GPU base model', async () => {
    const defaultJob = await service.createTrainingJob({ jobName: 'Default model' });
    expect(defaultJob.baseModel).toBe(DEFAULT_BASE_MODEL);
    for (const model of SUPPORTED_GPU_MODELS) {
      const job = await service.createTrainingJob({ jobName: 'Selected model', base_model: model.id });
      expect(job.baseModel).toBe(model.id);
    }
    await expect(service.createTrainingJob({ jobName: 'Invalid', base_model: 'unknown/model' })).rejects.toThrow(BadRequestException);
  });

  it('forwards the selected base_model to the AI service', async () => {
    for (const model of SUPPORTED_GPU_MODELS) {
      mockPrisma.trainingJob.findUnique.mockResolvedValue({
        id: 'dynamic-model-job', status: 'QUEUED', baseModel: model.id, method: 'QLORA', hyperparameters: {}, datasetExport: null,
      });
      const originalFetch = globalThis.fetch;
      const calls: any[] = [];
      globalThis.fetch = (async (_url: string, options: any) => {
        calls.push(JSON.parse(options.body));
        return { ok: true, json: async () => ({ status: 'DRY_RUN_CONFIG_READY', execution_mode: 'DRY_RUN', final_metrics: {} }) };
      }) as any;
      try {
        await service.triggerTrainingJob('dynamic-model-job');
        expect(calls[0].base_model).toBe(model.id);
      } finally {
        globalThis.fetch = originalFetch;
      }
    }
  });

  it('rejects inference requests with a base model different from the registered adapter', async () => {
    mockPrisma.modelVersion.findUnique.mockResolvedValue({ baseModel: DEFAULT_BASE_MODEL, artifactUri: 'gpu-worker:///adapter' });
    await expect(service.compareModelVersion('model', { prompt: 'Question', base_model: SUPPORTED_GPU_MODELS[1].id })).rejects.toThrow('must match');
    await expect(service.benchmarkModelVersion('model', { base_model: SUPPORTED_GPU_MODELS[1].id })).rejects.toThrow('must match');
  });

  it('should create DRY_RUN training job with default PEFT hyperparameters', async () => {
    mockPrisma.datasetExport.findUnique.mockResolvedValue({ id: 'exp-1' });

    const job = await service.createTrainingJob({
      jobName: 'Qwen Technical Interviewer',
      baseModel: 'Qwen/Qwen2.5-7B-Instruct',
      datasetExportId: 'exp-1',
    });

    expect(job).toBeDefined();
    expect(job.status).toBe('QUEUED');
    expect((job.hyperparameters as any).execution_mode).toBe('DRY_RUN');
  });

  it('should block REAL_TRAINING creation when datasetExportId is missing', async () => {
    await expect(
      service.createTrainingJob({
        jobName: 'Real Job Without Dataset',
        baseModel: 'Qwen/Qwen2.5-7B-Instruct',
        executionMode: 'REAL_TRAINING',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw NotFoundException if datasetExport does not exist', async () => {
    mockPrisma.datasetExport.findUnique.mockResolvedValue(null);

    await expect(
      service.createTrainingJob({
        jobName: 'Failed Job',
        baseModel: 'Qwen/Qwen2.5-7B-Instruct',
        datasetExportId: 'non-existent',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should NOT register a ModelVersion or fake checkpoint on DRY_RUN trigger', async () => {
    mockPrisma.trainingJob.findUnique.mockResolvedValue({
      id: 'job-dry-1',
      status: 'QUEUED',
      jobName: 'Dry Run Validation',
      baseModel: 'Qwen/Qwen2.5-7B-Instruct',
      method: 'QLORA',
      hyperparameters: { execution_mode: 'DRY_RUN', epochs: 2 },
      datasetExport: null,
    });

    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      ({
        ok: true,
        json: async () => ({
          job_id: 'job-dry-1',
          status: 'DRY_RUN_CONFIG_READY',
          execution_mode: 'DRY_RUN',
          checkpoint_uri: null,
          final_metrics: { execution_mode: 'DRY_RUN', trained: false },
          peft_config_generated: { r: 16 },
        }),
      }) as any) as any;

    try {
      const updated = await service.triggerTrainingJob('job-dry-1');
      expect(updated.checkpointUri).toBeNull();
      expect(updated.mlflowRunId).toBeNull();
      expect(mockPrisma.modelVersion.create).not.toHaveBeenCalled();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('should promote model to STAGING without production gate restrictions', async () => {
    mockPrisma.modelVersion.findUnique.mockResolvedValue({
      id: 'model-1',
      name: 'interviewx-tech',
      version: 'v1.0.0',
      artifactUri: 'model-checkpoints/job-1/adapter',
      status: 'CANDIDATE',
      benchmarkScore: 0.75,
      minQualityScore: 0.80,
      piiScanPassed: true,
    });

    const res = await service.promoteModel('model-1', {
      targetStatus: 'STAGING',
    });

    expect(res).toBeDefined();
    expect(mockPrisma.modelVersion.update).toHaveBeenCalled();
  });

  it('should block promotion to PRODUCTION if benchmark score is below threshold', async () => {
    mockPrisma.modelVersion.findUnique.mockResolvedValue({
      id: 'model-fail-1',
      name: 'interviewx-low-score',
      version: 'v1.0.0',
      artifactUri: 'model-checkpoints/job-1/adapter',
      status: 'CANDIDATE',
      benchmarkScore: 0.72,
      minQualityScore: 0.80,
      piiScanPassed: true,
    });

    await expect(
      service.promoteModel('model-fail-1', { targetStatus: 'PRODUCTION' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should block promotion to PRODUCTION if Zero PII scan failed', async () => {
    mockPrisma.modelVersion.findUnique.mockResolvedValue({
      id: 'model-leak-1',
      name: 'interviewx-leaky',
      version: 'v1.0.0',
      artifactUri: 'model-checkpoints/job-1/adapter',
      status: 'CANDIDATE',
      benchmarkScore: 0.92,
      minQualityScore: 0.80,
      piiScanPassed: false,
    });

    await expect(
      service.promoteModel('model-leak-1', { targetStatus: 'PRODUCTION' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should block promotion to PRODUCTION if artifact does not exist in MinIO or came from DRY_RUN', async () => {
    mockMinio.artifactExists.mockResolvedValueOnce(false);
    mockPrisma.modelVersion.findUnique.mockResolvedValueOnce({
      id: 'model-missing-art',
      name: 'interviewx-ghost',
      version: 'v1.0.0',
      artifactUri: 'model-checkpoints/ghost/adapter',
      status: 'STAGING',
      benchmarkScore: 0.95,
      minQualityScore: 0.80,
      piiScanPassed: true,
    });

    await expect(
      service.promoteModel('model-missing-art', { targetStatus: 'PRODUCTION' }),
    ).rejects.toThrow(BadRequestException);

    mockMinio.artifactExists.mockResolvedValueOnce(true);
    mockPrisma.modelVersion.findUnique.mockResolvedValueOnce({
      id: 'model-dry-origin',
      name: 'interviewx-dry',
      version: 'v1.0.0',
      artifactUri: 'model-checkpoints/real/adapter',
      status: 'STAGING',
      benchmarkScore: 0.95,
      minQualityScore: 0.80,
      piiScanPassed: true,
      trainingJob: {
        id: 'job-dry',
        status: 'COMPLETED',
        evalMetrics: { execution_mode: 'DRY_RUN' },
      },
    });

    await expect(
      service.promoteModel('model-dry-origin', { targetStatus: 'PRODUCTION' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should block promotion to PRODUCTION if linked real-data export has withdrawn consents', async () => {
    mockPrisma.consentRecord.count.mockResolvedValueOnce(2);
    mockPrisma.modelVersion.findUnique.mockResolvedValueOnce({
      id: 'model-revoked-consent',
      name: 'interviewx-real',
      version: 'v1.0.0',
      artifactUri: 'model-checkpoints/real-job/adapter',
      status: 'STAGING',
      benchmarkScore: 0.93,
      minQualityScore: 0.80,
      piiScanPassed: true,
      trainingJob: {
        id: 'job-real',
        status: 'COMPLETED',
        evalMetrics: { execution_mode: 'REAL_TRAINING' },
        datasetExport: {
          id: 'exp-real',
          filterCriteria: { isSyntheticOnly: false },
        },
      },
    });

    await expect(
      service.promoteModel('model-revoked-consent', { targetStatus: 'PRODUCTION' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should promote model to PRODUCTION, archive prior PRODUCTION versions, and record AuditLog', async () => {
    mockPrisma.modelVersion.findUnique.mockResolvedValue({
      id: 'model-pass-1',
      name: 'interviewx-approved',
      version: 'v1.0.1',
      artifactUri: 'model-checkpoints/job-real/adapter',
      status: 'STAGING',
      benchmarkScore: 0.91,
      minQualityScore: 0.80,
      piiScanPassed: true,
      deploymentEndpoint: null,
      trainingJob: {
        id: 'job-real',
        status: 'COMPLETED',
        evalMetrics: { execution_mode: 'REAL_TRAINING' },
        datasetExport: {
          id: 'exp-syn',
          filterCriteria: { isSyntheticOnly: true },
        },
      },
    });

    const res = await service.promoteModel(
      'model-pass-1',
      {
        targetStatus: 'PRODUCTION',
        deploymentEndpoint: 'https://inference.company.internal/v1/models/interviewx-approved',
      },
      'admin-usr-1',
    );

    expect(res).toBeDefined();
    expect(mockPrisma.modelVersion.updateMany).toHaveBeenCalledTimes(1);
    expect(mockPrisma.modelVersion.update).toHaveBeenCalledTimes(1);
    expect(mockPrisma.auditLog.create).toHaveBeenCalledTimes(1);
  });

  it('should reject pending:// artifactUri on registerModelVersion and default to fail-closed for valid URIs', async () => {
    await expect(
      service.registerModelVersion({
        name: 'interviewx-fake',
        version: 'v0.1.0',
        baseModel: 'Qwen/Qwen2.5-7B-Instruct',
        artifactUri: 'pending://checkpoints/job-1/adapter',
      }),
    ).rejects.toThrow(BadRequestException);

    mockPrisma.modelVersion.findUnique.mockResolvedValue(null);
    const registered = await service.registerModelVersion({
      name: 'interviewx-unverified',
      version: 'v0.1.0',
      baseModel: 'Qwen/Qwen2.5-7B-Instruct',
      artifactUri: 'model-checkpoints/job-real/adapter',
    });

    expect(registered.benchmarkScore).toBeNull();
    expect(registered.piiScanPassed).toBe(false);
  });

  it('should return null deploymentEndpoint (never fake URL) when not configured on active PRODUCTION model', async () => {
    mockPrisma.modelVersion.findFirst.mockResolvedValue({
      id: 'model-prod-1',
      name: 'interviewx-tech-prod',
      version: 'v1.2.0',
      baseModel: 'Qwen/Qwen2.5-7B-Instruct',
      artifactUri: 'model-checkpoints/model-prod-1',
      deploymentEndpoint: null,
      benchmarkScore: 0.94,
      publishedAt: new Date(),
    });

    const active = await service.getActiveProductionModel('interviewx-tech-prod');
    expect(active.name).toBe('interviewx-tech-prod');
    expect(active.deploymentEndpoint).toBeNull();
  });

  it('should sync OpenAI/Gemini fine-tuning job and auto-register real Candidate ModelVersion once completed', async () => {
    const origFetch = global.fetch;
    try {
      mockPrisma.trainingJob.findUnique.mockResolvedValue({
        id: 'job-cloud-1',
        jobName: 'FineTune (OPENAI) - interviewx-v1',
        baseModel: 'gpt-4o-mini-2024-07-18',
        method: 'FULL',
        status: 'RUNNING',
        checkpointUri: null,
        completedAt: null,
        evalMetrics: {
          execution_mode: 'REAL_TRAINING',
          provider: 'openai',
          provider_job_id: 'ftjob-123',
          dataset_validation: { zero_pii_verified: true },
        },
        modelVersions: [],
      });

      mockPrisma.trainingJob.update.mockResolvedValue({
        id: 'job-cloud-1',
        jobName: 'FineTune (OPENAI) - interviewx-v1',
        baseModel: 'gpt-4o-mini-2024-07-18',
        status: 'COMPLETED',
        checkpointUri: 'ft:gpt-4o-mini-2024-07-18:interviewx::999',
        modelVersions: [],
      });
      mockPrisma.modelVersion.count = mock().mockResolvedValue(0);
      mockPrisma.modelVersion.create.mockResolvedValue({
        id: 'mv-oai-1',
        name: 'finetune-openai-interviewx-v1',
        version: 'v1.0.1',
        artifactUri: 'ft:gpt-4o-mini-2024-07-18:interviewx::999',
        status: 'CANDIDATE',
      });

      global.fetch = mock().mockResolvedValue({
        ok: true,
        json: async () => ({
          job_id: 'job-cloud-1',
          provider: 'openai',
          provider_job_id: 'ftjob-123',
          provider_status: 'SUCCEEDED',
          normalized_status: 'COMPLETED',
          checkpoint_uri: 'ft:gpt-4o-mini-2024-07-18:interviewx::999',
          trained_tokens: 9000,
          progress_percent: 100,
        }),
      }) as any;

      const result = await service.syncTrainingJob('job-cloud-1');
      expect(result.job.status).toBe('COMPLETED');
      expect(result.registeredModel?.artifactUri).toBe('ft:gpt-4o-mini-2024-07-18:interviewx::999');
      expect(mockPrisma.modelVersion.create).toHaveBeenCalledTimes(1);
    } finally {
      global.fetch = origFetch;
    }
  });

  it('should execute real benchmark on ModelVersion and persist benchmarkScore + piiScanPassed + AuditLog', async () => {
    const origFetch = global.fetch;
    try {
      mockPrisma.modelVersion.findUnique.mockResolvedValue({
        id: 'mv-bench-1',
        name: 'interviewx-ft',
        version: 'v1.0.1',
        baseModel: 'gpt-4o-mini-2024-07-18',
        artifactUri: 'ft:gpt-4o-mini-2024-07-18:interviewx::999',
        evaluationMetrics: {},
      });
      mockPrisma.modelVersion.update.mockResolvedValue({
        id: 'mv-bench-1',
        benchmarkScore: 0.96,
        piiScanPassed: true,
      });

      global.fetch = mock().mockResolvedValue({
        ok: true,
        json: async () => ({
          model_checkpoint_uri: 'ft:gpt-4o-mini-2024-07-18:interviewx::999',
          provider: 'openai',
          samples_evaluated: 5,
          rubric_score: 0.96,
          zero_pii_verified: true,
          overall_quality_pass: true,
          avg_latency_ms: 210,
          sample_results: [],
        }),
      }) as any;

      const res = await service.benchmarkModelVersion('mv-bench-1', {}, 'admin-1');
      expect(res.benchmark.rubric_score).toBe(0.96);
      expect(res.model.benchmarkScore).toBe(0.96);
      expect(res.model.piiScanPassed).toBe(true);
      expect(mockPrisma.auditLog.create).toHaveBeenCalledTimes(1);
    } finally {
      global.fetch = origFetch;
    }
  });

  it('should load exported MinIO snapshot chunks in runRagPlayground when datasetExportId is specified', async () => {
    const origFetch = global.fetch;
    try {
      mockPrisma.datasetExport.findUnique.mockResolvedValue({
        id: 'exp-snap-1',
        exportName: 'interviewx-chatml-v1',
        storagePath: 'dataset-exports/exp-snap-1.jsonl',
        recordCount: 2,
        dvcHash: 'abcdef1234567890',
      });
      const sampleJsonl =
        JSON.stringify({
          messages: [
            { role: 'user', content: 'Explain PostgreSQL indexing' },
            { role: 'assistant', content: 'Use composite B-Tree indexes selectively.' },
          ],
        }) + '\n';
      mockMinio.getExportArtifactStream = mock().mockResolvedValue(
        (async function* () {
          yield Buffer.from(sampleJsonl, 'utf-8');
        })(),
      );

      let capturedBody: any = null;
      global.fetch = mock().mockImplementation(async (_url: string, init: any) => {
        capturedBody = JSON.parse(init.body);
        return {
          ok: true,
          json: async () => ({
            mode: 'rag_qa',
            provider_used: 'gemini',
            model_used: 'models/gemini-3.5-flash-lite',
            latency_ms: 420,
            response_text: 'Grounded answer citing [EXP:interviewx-chatml-v1#1]',
            retrieved_sources: [{ id: 'EXP:interviewx-chatml-v1#1', relevance_score: 0.91 }],
            zero_pii_verified: true,
            grounding_verified: true,
          }),
        };
      }) as any;

      const out = await service.runRagPlayground(
        {
          mode: 'rag_qa',
          provider: 'auto',
          jobRole: 'Backend Developer',
          userPrompt: 'Explain PostgreSQL indexing',
          datasetExportId: 'exp-snap-1',
        },
        'admin-1',
      );

      expect(capturedBody.knowledge_chunks.length).toBe(1);
      expect(capturedBody.knowledge_chunks[0].id).toBe('EXP:interviewx-chatml-v1#1');
      expect(out.dataset_export_used?.exportName).toBe('interviewx-chatml-v1');
      expect(out.total_corpus_scanned).toBe(1);
    } finally {
      global.fetch = origFetch;
    }
  });
});
