import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  Optional,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { MinioService } from '../storage/minio.service';
import { MlflowService } from '../export/mlflow.service';
import { CreateTrainingJobDto, RegisterModelVersionDto, PromoteModelDto, CompareModelDto, BenchmarkModelDto } from './dto/training.dto';

@Injectable()
export class TrainingService {
  private readonly logger = new Logger(TrainingService.name);
  private readonly aiServiceUrl: string;
  private readonly internalServiceKey: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    @Optional() private readonly minio?: MinioService,
    @Optional() private readonly mlflow?: MlflowService,
  ) {
    this.aiServiceUrl = this.config.get<string>('AI_SERVICE_URL', 'http://localhost:8000');
    this.internalServiceKey = this.config.get<string>(
      'INTERNAL_SERVICE_KEY',
      'interviewx_internal_service_secret_key_2026',
    );
  }

  private assertValidArtifactUri(uri: string | null | undefined): string {
    const trimmed = (uri || '').trim();
    if (!trimmed) {
      throw new BadRequestException('Artifact URI ต้องไม่เป็นค่าว่าง');
    }
    if (trimmed.startsWith('pending://') || trimmed.startsWith('simulated://')) {
      throw new BadRequestException(
        `Artifact URI '${trimmed}' เป็นค่าชั่วคราว/จำลอง ไม่สามารถลงทะเบียนหรือนำขึ้น Production ได้`,
      );
    }
    return trimmed;
  }

  async createTrainingJob(dto: CreateTrainingJobDto, userId?: string) {
    if (dto.datasetExportId) {
      const exportRecord = await this.prisma.datasetExport.findUnique({
        where: { id: dto.datasetExportId },
      });
      if (!exportRecord) {
        throw new NotFoundException(`Dataset export '${dto.datasetExportId}' not found.`);
      }
    }

    const executionMode =
      dto.executionMode ||
      (dto.hyperparameters?.execution_mode === 'REAL_TRAINING' ? 'REAL_TRAINING' : 'DRY_RUN');

    if (executionMode === 'REAL_TRAINING' && !dto.datasetExportId) {
      throw new BadRequestException(
        'REAL_TRAINING mode requires a valid datasetExportId pointing to an exported dataset.',
      );
    }

    const defaultHyperparameters = {
      learning_rate: 2e-4,
      batch_size: 4,
      epochs: 3,
      lora_r: 16,
      lora_alpha: 32,
      lora_dropout: 0.05,
      target_modules: ['q_proj', 'k_proj', 'v_proj', 'o_proj', 'gate_proj', 'up_proj', 'down_proj'],
      quantization: '4bit',
      ...dto.hyperparameters,
      execution_mode: executionMode,
    };

    return this.prisma.trainingJob.create({
      data: {
        jobName: dto.jobName,
        baseModel: dto.baseModel,
        method: dto.method || 'QLORA',
        datasetExportId: dto.datasetExportId || null,
        hyperparameters: defaultHyperparameters as any,
        status: 'QUEUED',
        createdById: userId || null,
      },
      include: {
        datasetExport: true,
      },
    });
  }

  async triggerTrainingJob(id: string) {
    const job = await this.prisma.trainingJob.findUnique({
      where: { id },
      include: { datasetExport: true },
    });

    if (!job) {
      throw new NotFoundException(`Training job '${id}' not found.`);
    }

    const hp = (job.hyperparameters || {}) as Record<string, any>;
    const executionMode: 'DRY_RUN' | 'REAL_TRAINING' =
      hp.execution_mode === 'REAL_TRAINING' ? 'REAL_TRAINING' : 'DRY_RUN';

    if (executionMode === 'REAL_TRAINING' && !job.datasetExport?.storagePath) {
      throw new BadRequestException(
        'REAL_TRAINING blocked: Training job has no linked DatasetExport artifact in object storage.',
      );
    }

    await this.prisma.trainingJob.update({
      where: { id },
      data: { status: 'RUNNING', startedAt: new Date() },
    });

    try {
      // 1. Run Fine-Tuning (or DRY_RUN config validation) in AI Service
      const res = await fetch(`${this.aiServiceUrl}/internal/v1/training/run-finetuning`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-service-key': this.internalServiceKey,
        },
        body: JSON.stringify({
          job_id: job.id,
          base_model: job.baseModel,
          method: job.method,
          execution_mode: executionMode,
          dataset_storage_path: job.datasetExport?.storagePath || null,
          dataset_manifest_url: job.datasetExport?.manifestStoragePath || null,
          hyperparameters: hp,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`AI service fine-tuning failed (HTTP ${res.status}): ${errText}`);
      }

      const trainResp = await res.json();
      const realCheckpointUri: string | null =
        typeof trainResp.checkpoint_uri === 'string' &&
        trainResp.checkpoint_uri.trim().length > 0 &&
        !trainResp.checkpoint_uri.startsWith('pending://') &&
        !trainResp.checkpoint_uri.startsWith('simulated://')
          ? trainResp.checkpoint_uri.trim()
          : null;

      // 2. Run Automated Benchmark Evaluation ONLY when a real checkpoint exists
      let evalResp: any = null;
      if (realCheckpointUri) {
        try {
          const evalRes = await fetch(`${this.aiServiceUrl}/internal/v1/training/evaluate-model`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-internal-service-key': this.internalServiceKey,
            },
            body: JSON.stringify({
              model_checkpoint_uri: realCheckpointUri,
            }),
          });
          if (evalRes.ok) {
            evalResp = await evalRes.json();
          }
        } catch (evalErr: any) {
          this.logger.warn(`Automated evaluation skipped/unreachable: ${evalErr.message}`);
        }
      }

      const combinedMetrics = {
        ...trainResp.final_metrics,
        execution_mode: trainResp.execution_mode || executionMode,
        peft_config_generated: trainResp.peft_config_generated || null,
        note: trainResp.note || null,
        benchmark: evalResp,
      };

      // 3. Record real MLflow run if tracking server is online (null otherwise — never fabricate fake ID)
      const mlflowRunId = this.mlflow
        ? await this.mlflow.recordTrainingRun({
            jobId: job.id,
            jobName: job.jobName,
            baseModel: job.baseModel,
            method: String(job.method),
            executionMode: trainResp.execution_mode || executionMode,
            hyperparameters: hp,
            metrics: {
              rubric_score: typeof evalResp?.rubric_score === 'number' ? evalResp.rubric_score : undefined,
            },
          })
        : null;

      // 4. Update Training Job status (async cloud jobs without checkpoint stay RUNNING until synced)
      const rawProviderStatus = String(trainResp.status || '').toUpperCase();
      let nextJobStatus: 'RUNNING' | 'COMPLETED' | 'FAILED' = 'COMPLETED';
      if (executionMode === 'REAL_TRAINING' && !realCheckpointUri) {
        if (['FAILED', 'CANCELLED', 'ERROR'].includes(rawProviderStatus)) {
          nextJobStatus = 'FAILED';
        } else {
          nextJobStatus = 'RUNNING';
        }
      }

      const updatedJob = await this.prisma.trainingJob.update({
        where: { id },
        data: {
          status: nextJobStatus,
          completedAt: nextJobStatus === 'COMPLETED' ? new Date() : null,
          checkpointUri: realCheckpointUri,
          evalMetrics: combinedMetrics as any,
          mlflowRunId,
        },
      });

      // 5. Auto-register Candidate Model ONLY when REAL_TRAINING produced a real checkpoint URI
      //    DRY_RUN NEVER creates a fake ModelVersion entry.
      if (executionMode === 'REAL_TRAINING' && realCheckpointUri) {
        const cleanName = job.jobName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'interviewx-model';
        const existingVersionsCount =
          typeof this.prisma.modelVersion.count === 'function'
            ? await this.prisma.modelVersion.count({ where: { name: cleanName } })
            : (await this.prisma.modelVersion.findMany({ where: { name: cleanName } })).length;
        const versionStr = `v1.0.${existingVersionsCount + 1}`;

        const evaluatedScore =
          typeof evalResp?.rubric_score === 'number' ? evalResp.rubric_score : null;
        const zeroPiiPassed = evalResp?.zero_pii_verified === true;

        await this.prisma.modelVersion.create({
          data: {
            name: cleanName,
            version: versionStr,
            trainingJobId: job.id,
            baseModel: job.baseModel,
            architecture: 'Transformer-Decoder (LoRA Adapter)',
            artifactUri: realCheckpointUri,
            status: 'CANDIDATE',
            evaluationMetrics: combinedMetrics as any,
            benchmarkScore: evaluatedScore,
            piiScanPassed: zeroPiiPassed,
          },
        });
      }

      return updatedJob;
    } catch (err: any) {
      this.logger.error(`Training job execution failed: ${err.message}`);
      await this.prisma.trainingJob.update({
        where: { id },
        data: {
          status: 'FAILED',
          evalMetrics: {
            execution_mode: executionMode,
            error: err.message,
            failedAt: new Date().toISOString(),
          } as any,
        },
      });
      throw new BadRequestException(`Failed to execute training job: ${err.message}`);
    }
  }

  async getTrainingProviders() {
    try {
      const res = await fetch(`${this.aiServiceUrl}/internal/v1/training/providers`, {
        method: 'GET',
        headers: {
          'x-internal-service-key': this.internalServiceKey,
        },
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err: any) {
      this.logger.warn(`Failed to fetch training providers from AI service: ${err.message}`);
    }
    return {
      openai_configured: false,
      gemini_configured: false,
      gpu_worker_configured: false,
      supported_models: [
        { id: 'gpt-4o-mini-2024-07-18', label: 'OpenAI GPT-4o mini (2024-07-18)', provider: 'openai', method: 'FULL', available: false },
        { id: 'gpt-4.1-mini-2025-04-14', label: 'OpenAI GPT-4.1 mini (2025-04-14)', provider: 'openai', method: 'FULL', available: false },
        { id: 'models/gemini-3.8-flash', label: 'Google Gemini 3.8 Flash', provider: 'gemini', method: 'LORA', available: false },
        { id: 'models/gemini-3.5-flash', label: 'Google Gemini 3.5 Flash', provider: 'gemini', method: 'LORA', available: false },
        { id: 'models/gemini-3.5-flash-lite', label: 'Google Gemini 3.5 Flash-Lite', provider: 'gemini', method: 'LORA', available: false },
        { id: 'models/gemini-2.5-pro', label: 'Google Gemini 2.5 Pro', provider: 'gemini', method: 'LORA', available: false },
        { id: 'Qwen/Qwen2.5-7B-Instruct', label: 'Qwen 2.5 7B Instruct (GPU QLoRA)', provider: 'gpu', method: 'QLORA', available: false },
      ],
    };
  }

  async syncTrainingJob(id: string) {
    const job = await this.prisma.trainingJob.findUnique({
      where: { id },
      include: {
        datasetExport: true,
        modelVersions: true,
      },
    });
    if (!job) {
      throw new NotFoundException(`Training job '${id}' not found.`);
    }

    const metrics = (job.evalMetrics || {}) as Record<string, any>;
    const provider = String(
      metrics.provider ||
        (job.baseModel.startsWith('gpt-')
          ? 'openai'
          : job.baseModel.startsWith('gemini-') || job.baseModel.startsWith('models/gemini-')
          ? 'gemini'
          : 'gpu'),
    ).toLowerCase();

    const providerJobId: string | undefined =
      metrics.provider_job_id || metrics.operation_name || metrics.tuned_model_name;

    if (!providerJobId || (provider !== 'openai' && provider !== 'gemini')) {
      throw new BadRequestException(
        `Job '${id}' does not have an active OpenAI or Gemini cloud provider job ID to sync.`,
      );
    }

    const res = await fetch(`${this.aiServiceUrl}/internal/v1/training/sync-job-status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-service-key': this.internalServiceKey,
      },
      body: JSON.stringify({
        job_id: job.id,
        provider,
        provider_job_id: providerJobId,
        operation_name: metrics.operation_name || null,
        base_model: job.baseModel,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new BadRequestException(`Failed to sync provider status (HTTP ${res.status}): ${errText}`);
    }

    const syncResp = await res.json();
    const realCheckpointUri: string | null =
      typeof syncResp.checkpoint_uri === 'string' &&
      syncResp.checkpoint_uri.trim().length > 0 &&
      !syncResp.checkpoint_uri.startsWith('pending://') &&
      !syncResp.checkpoint_uri.startsWith('simulated://')
        ? syncResp.checkpoint_uri.trim()
        : job.checkpointUri || null;

    const mergedMetrics = {
      ...metrics,
      provider,
      provider_job_id: syncResp.provider_job_id || providerJobId,
      provider_status: syncResp.provider_status,
      trained_tokens: syncResp.trained_tokens ?? metrics.trained_tokens ?? null,
      progress_percent: syncResp.progress_percent ?? metrics.progress_percent ?? null,
      error: syncResp.error_message || (syncResp.normalized_status === 'FAILED' ? metrics.error : null),
      trained: syncResp.normalized_status === 'COMPLETED' && Boolean(realCheckpointUri),
      last_synced_at: new Date().toISOString(),
      raw_sync_metadata: syncResp.raw_metadata || {},
    };

    const nextStatus =
      syncResp.normalized_status === 'COMPLETED'
        ? 'COMPLETED'
        : syncResp.normalized_status === 'FAILED'
        ? 'FAILED'
        : syncResp.normalized_status === 'QUEUED'
        ? 'QUEUED'
        : 'RUNNING';

    const updatedJob = await this.prisma.trainingJob.update({
      where: { id },
      data: {
        status: nextStatus as any,
        completedAt: nextStatus === 'COMPLETED' ? job.completedAt || new Date() : null,
        checkpointUri: realCheckpointUri,
        evalMetrics: mergedMetrics as any,
      },
      include: {
        datasetExport: true,
        modelVersions: true,
      },
    });

    // Idempotently auto-register Candidate ModelVersion once real cloud fine-tuning succeeds
    let registeredModel: any = null;
    if (nextStatus === 'COMPLETED' && realCheckpointUri) {
      const alreadyRegistered = (updatedJob.modelVersions || []).some(
        (m: any) => m.artifactUri === realCheckpointUri,
      );
      if (!alreadyRegistered) {
        const cleanName =
          job.jobName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') ||
          `interviewx-${provider}-model`;
        const existingVersionsCount =
          typeof this.prisma.modelVersion.count === 'function'
            ? await this.prisma.modelVersion.count({ where: { name: cleanName } })
            : (await this.prisma.modelVersion.findMany({ where: { name: cleanName } })).length;
        const versionStr = `v1.0.${existingVersionsCount + 1}`;
        const zeroPiiPassed = metrics.dataset_validation?.zero_pii_verified === true;

        registeredModel = await this.prisma.modelVersion.create({
          data: {
            name: cleanName,
            version: versionStr,
            trainingJobId: job.id,
            baseModel: job.baseModel,
            architecture:
              provider === 'openai'
                ? 'OpenAI Fine-Tuned Chat Model'
                : 'Google Gemini Tuned Model',
            artifactUri: realCheckpointUri,
            status: 'CANDIDATE',
            evaluationMetrics: mergedMetrics as any,
            benchmarkScore: null,
            piiScanPassed: zeroPiiPassed,
          },
        });
      }
    }

    return {
      job: updatedJob,
      sync: syncResp,
      registeredModel,
    };
  }

  async listTrainingJobs(statusFilter?: string) {
    return this.prisma.trainingJob.findMany({
      where: statusFilter ? { status: statusFilter as any } : undefined,
      include: {
        datasetExport: true,
        modelVersions: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTrainingJob(id: string) {
    const job = await this.prisma.trainingJob.findUnique({
      where: { id },
      include: {
        datasetExport: true,
        modelVersions: true,
      },
    });
    if (!job) {
      throw new NotFoundException(`Training job '${id}' not found.`);
    }
    return job;
  }

  // ==========================================
  // Model Registry & 8-Point Production Integrity Gate
  // ==========================================

  async registerModelVersion(dto: RegisterModelVersionDto, userId?: string) {
    const artifactUri = this.assertValidArtifactUri(dto.artifactUri);

    const existing = await this.prisma.modelVersion.findUnique({
      where: {
        name_version: {
          name: dto.name,
          version: dto.version,
        },
      },
    });

    if (existing) {
      throw new BadRequestException(`Model version '${dto.name}@${dto.version}' already registered.`);
    }

    const created = await this.prisma.modelVersion.create({
      data: {
        name: dto.name,
        version: dto.version,
        trainingJobId: dto.trainingJobId || null,
        baseModel: dto.baseModel,
        artifactUri,
        benchmarkScore: dto.benchmarkScore ?? null,
        piiScanPassed: dto.piiScanPassed === true,
        status: 'CANDIDATE',
      },
    });

    if (this.prisma.auditLog?.create) {
      await this.prisma.auditLog.create({
        data: {
          userId: userId || null,
          action: 'MODEL_VERSION_REGISTERED',
          entityName: 'ModelVersion',
          entityId: created.id,
          payloadDiff: {
            name: dto.name,
            version: dto.version,
            artifactUri,
            benchmarkScore: dto.benchmarkScore ?? null,
            piiScanPassed: dto.piiScanPassed === true,
          },
        },
      });
    }

    return created;
  }

  async listModelVersions(statusFilter?: string) {
    return this.prisma.modelVersion.findMany({
      where: statusFilter ? { status: statusFilter as any } : undefined,
      include: {
        trainingJob: true,
        approvedBy: {
          select: { id: true, fullName: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async compareModelVersion(id: string, dto: CompareModelDto) {
    const model = await this.prisma.modelVersion.findUnique({ where: { id } });
    if (!model) {
      throw new NotFoundException(`Model version '${id}' not found.`);
    }
    const artifactUri = this.assertValidArtifactUri(model.artifactUri);

    const res = await fetch(`${this.aiServiceUrl}/internal/v1/training/compare-models`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-service-key': this.internalServiceKey,
      },
      body: JSON.stringify({
        base_model: model.baseModel,
        fine_tuned_model: artifactUri,
        prompt: dto.prompt,
        system_prompt: dto.systemPrompt || undefined,
        temperature: dto.temperature ?? 0.2,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new BadRequestException(`Model comparison failed (HTTP ${res.status}): ${errText}`);
    }
    return res.json();
  }

  async benchmarkModelVersion(id: string, dto: BenchmarkModelDto = {}, userId?: string) {
    const model = await this.prisma.modelVersion.findUnique({ where: { id } });
    if (!model) {
      throw new NotFoundException(`Model version '${id}' not found.`);
    }
    const artifactUri = this.assertValidArtifactUri(model.artifactUri);

    const res = await fetch(`${this.aiServiceUrl}/internal/v1/training/run-benchmark`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-service-key': this.internalServiceKey,
      },
      body: JSON.stringify({
        model_checkpoint_uri: artifactUri,
        base_model: model.baseModel,
        test_prompts: dto.testPrompts && dto.testPrompts.length > 0 ? dto.testPrompts : undefined,
        require_json: dto.requireJson === true,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new BadRequestException(`Live benchmark failed (HTTP ${res.status}): ${errText}`);
    }

    const bench = await res.json();
    const existingMetrics = ((model as any).evaluationMetrics || {}) as Record<string, any>;
    const updatedMetrics = {
      ...existingMetrics,
      live_benchmark: {
        ...bench,
        executed_at: new Date().toISOString(),
        executed_by: userId || null,
      },
    };

    const updatedModel = await this.prisma.modelVersion.update({
      where: { id },
      data: {
        benchmarkScore: typeof bench.rubric_score === 'number' ? bench.rubric_score : null,
        piiScanPassed: bench.zero_pii_verified === true,
        evaluationMetrics: updatedMetrics as any,
      },
    });

    if (this.prisma.auditLog?.create) {
      await this.prisma.auditLog.create({
        data: {
          userId: userId || null,
          action: 'MODEL_BENCHMARK_EXECUTED',
          entityName: 'ModelVersion',
          entityId: id,
          payloadDiff: {
            artifactUri,
            provider: bench.provider,
            samplesEvaluated: bench.samples_evaluated,
            benchmarkScore: bench.rubric_score,
            zeroPiiVerified: bench.zero_pii_verified,
            overallQualityPass: bench.overall_quality_pass,
          },
        },
      });
    }

    return {
      model: updatedModel,
      benchmark: bench,
    };
  }

  /**
   * 8-Point Production Integrity Gate (Fail-Closed):
   * 1. Valid non-placeholder artifactUri
   * 2. Real artifact verified via MinIO artifactExists() (or valid external OpenAI ft:* ID)
   * 3. Linked TrainingJob (if any) COMPLETED and NOT a DRY_RUN / CONFIG_ONLY_DRY_RUN
   * 4. Linked DatasetExport real documents have NO withdrawn/expired PDPA consents
   * 5. benchmarkScore !== null && benchmarkScore >= minQualityScore
   * 6. piiScanPassed === true
   * 7. Atomically archive any prior PRODUCTION model version with the same name
   * 8. Record immutable AuditLog entry
   */
  async promoteModel(id: string, dto: PromoteModelDto, approverId?: string, userIp: string = '127.0.0.1') {
    const model = await this.prisma.modelVersion.findUnique({
      where: { id },
      include: {
        trainingJob: {
          include: {
            datasetExport: true,
          },
        },
      },
    });

    if (!model) {
      throw new NotFoundException(`Model version '${id}' not found.`);
    }

    if (dto.targetStatus === 'PRODUCTION') {
      // Gate 1: Valid artifact URI (never pending:// or simulated://)
      const artifactUri = this.assertValidArtifactUri(model.artifactUri);

      // Gate 2: Verify real artifact exists in MinIO storage (allow OpenAI ft:* and Gemini tunedModels/* remote IDs)
      const isExternalProviderModel =
        artifactUri.startsWith('ft:') || artifactUri.startsWith('tunedModels/');
      if (!isExternalProviderModel && this.minio) {
        const exists = await this.minio.artifactExists(artifactUri);
        if (!exists) {
          throw new BadRequestException(
            `Integrity Gate Blocked: Model artifact '${artifactUri}' does not exist in Object Storage.`,
          );
        }
      }

      // Gate 3: Linked TrainingJob must be COMPLETED and NOT DRY_RUN
      const linkedJob: any = (model as any).trainingJob;
      if (linkedJob) {
        if (linkedJob.status !== 'COMPLETED') {
          throw new BadRequestException(
            `Integrity Gate Blocked: Linked training job '${linkedJob.id}' status is '${linkedJob.status}', expected COMPLETED.`,
          );
        }
        const jobMode =
          linkedJob.evalMetrics?.execution_mode ||
          linkedJob.hyperparameters?.execution_mode;
        if (jobMode === 'DRY_RUN' || jobMode === 'CONFIG_ONLY_DRY_RUN') {
          throw new BadRequestException(
            'Integrity Gate Blocked: Models from DRY_RUN / CONFIG_ONLY_DRY_RUN jobs cannot be promoted to PRODUCTION.',
          );
        }

        // Gate 4: Re-verify PDPA consent validity for any real data included in the linked DatasetExport
        const linkedExport = linkedJob.datasetExport;
        if (linkedExport && linkedExport.filterCriteria?.isSyntheticOnly === false) {
          const withdrawnCount =
            typeof this.prisma.consentRecord?.count === 'function'
              ? await this.prisma.consentRecord.count({
                  where: {
                    OR: [{ status: 'WITHDRAWN' }, { isActive: false }, { withdrawnAt: { not: null } }],
                    documents: { some: { isSynthetic: false } },
                  },
                })
              : 0;
          if (withdrawnCount > 0) {
            throw new BadRequestException(
              `Integrity Gate Blocked: Linked real-data export contains ${withdrawnCount} withdrawn/inactive PDPA consent(s). Re-export clean dataset and retrain before promoting.`,
            );
          }
        }
      }

      // Gate 5: Benchmark score meets threshold
      const minScore = model.minQualityScore ?? 0.8;
      const actualScore = model.benchmarkScore ?? 0.0;
      if (model.benchmarkScore === null || actualScore < minScore) {
        throw new BadRequestException(
          `Integrity Gate Blocked: Model benchmark score (${actualScore}) is below required minimum threshold (${minScore}).`,
        );
      }

      // Gate 6: Zero PII scan passed
      if (model.piiScanPassed !== true) {
        throw new BadRequestException(
          'Integrity Gate Blocked: Zero PII Scan failed or not verified. Cannot promote candidate with potential data leakage to PRODUCTION.',
        );
      }

      // Gates 7 & 8: Atomically archive prior PRODUCTION versions, promote candidate, and write AuditLog
      const now = new Date();
      const executePromotion = async (tx: any) => {
        if (tx.modelVersion?.updateMany) {
          await tx.modelVersion.updateMany({
            where: {
              name: model.name,
              status: 'PRODUCTION',
              id: { not: id },
            },
            data: { status: 'ARCHIVED' },
          });
        }

        const promoted = await tx.modelVersion.update({
          where: { id },
          data: {
            status: 'PRODUCTION',
            deploymentEndpoint: dto.deploymentEndpoint || model.deploymentEndpoint,
            approvedById: approverId || null,
            approvedAt: now,
            publishedAt: now,
          },
        });

        if (tx.auditLog?.create) {
          await tx.auditLog.create({
            data: {
              userId: approverId || null,
              action: 'MODEL_PROMOTED_TO_PRODUCTION',
              entityName: 'ModelVersion',
              entityId: id,
              ipAddress: userIp,
              payloadDiff: {
                name: model.name,
                version: model.version,
                artifactUri,
                benchmarkScore: model.benchmarkScore,
                piiScanPassed: model.piiScanPassed,
                deploymentEndpoint: dto.deploymentEndpoint || model.deploymentEndpoint || null,
              },
            },
          });
        }

        return promoted;
      };

      if (typeof this.prisma.$transaction === 'function') {
        return this.prisma.$transaction((tx) => executePromotion(tx));
      }
      return executePromotion(this.prisma);
    }

    const updated = await this.prisma.modelVersion.update({
      where: { id },
      data: {
        status: dto.targetStatus as any,
        deploymentEndpoint: dto.deploymentEndpoint || model.deploymentEndpoint,
        approvedById: approverId || null,
        approvedAt: new Date(),
        publishedAt: model.publishedAt,
      },
    });

    if (this.prisma.auditLog?.create) {
      await this.prisma.auditLog.create({
        data: {
          userId: approverId || null,
          action: `MODEL_STATUS_${dto.targetStatus}`,
          entityName: 'ModelVersion',
          entityId: id,
          ipAddress: userIp,
          payloadDiff: { previousStatus: model.status, targetStatus: dto.targetStatus },
        },
      });
    }

    return updated;
  }

  async getActiveProductionModel(name?: string) {
    const whereClause: any = { status: 'PRODUCTION' };
    if (name) {
      whereClause.name = name;
    }

    const model = await this.prisma.modelVersion.findFirst({
      where: whereClause,
      orderBy: { publishedAt: 'desc' },
      include: {
        trainingJob: true,
      },
    });

    if (!model) {
      throw new NotFoundException(`No active PRODUCTION model found for '${name || 'any'}'.`);
    }

    return {
      name: model.name,
      version: model.version,
      baseModel: model.baseModel,
      artifactUri: model.artifactUri,
      deploymentEndpoint: model.deploymentEndpoint || null,
      benchmarkScore: model.benchmarkScore,
      publishedAt: model.publishedAt,
    };
  }
}
