import { createHash } from 'crypto';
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
import { CreateTrainingJobDto, RegisterModelVersionDto, PromoteModelDto, CompareModelDto, BenchmarkModelDto, RagPlaygroundDto } from './dto/training.dto';
import { DEFAULT_BASE_MODEL, SUPPORTED_BASE_MODEL_IDS, SUPPORTED_GPU_MODELS, normalizeBaseModel } from './supported-models';
import { EXPERIMENT_PROFILE_POLICY, snapshotProfile } from './experiment-profile';
import { experimentMetadata, validateHyperparameters } from './experiment-metadata';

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
      '',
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

  private async verifyArtifactPackage(model: any, artifactUri: string) {
    const packageInfo = model.evaluationMetrics?.artifact_package || model.trainingJob?.evalMetrics?.artifact_package;
    if (!packageInfo) return null;
    const uri = packageInfo.manifest_uri;
    if (typeof uri !== 'string' || !uri.startsWith('s3://dataset-exports/') || uri.includes('..') || /[\\%]/.test(uri) || !/^[a-f0-9]{64}$/.test(packageInfo.manifest_sha256 || '')) {
      throw new BadRequestException('Integrity Gate Blocked: invalid artifact manifest reference');
    }
    if (!this.minio) throw new BadRequestException('Object storage verification is unavailable');
    const stream = await this.minio.getExportArtifactStream(uri.replace(/^s3:\/\//, ''));
    const chunks: Buffer[] = [];
    let manifestSize = 0;
    for await (const chunk of stream) {
      manifestSize += Buffer.byteLength(chunk);
      if (manifestSize > 4 * 1024 * 1024) throw new BadRequestException('Artifact manifest exceeds 4 MiB');
      chunks.push(Buffer.from(chunk));
    }
    const bytes = Buffer.concat(chunks);
    if (createHash('sha256').update(bytes).digest('hex') !== packageInfo.manifest_sha256) {
      throw new BadRequestException('Integrity Gate Blocked: artifact manifest SHA-256 mismatch');
    }
    const manifest = JSON.parse(bytes.toString('utf8'));
    if (!Array.isArray(manifest.files) || !manifest.files.length || manifest.files.length > 10000) throw new BadRequestException('Empty or oversized artifact manifest');
    const prefix = uri.slice(0, uri.lastIndexOf('/') + 1);
    if (!artifactUri.replace(/^(?:s3|minio):\/\//, '').startsWith(prefix.replace(/^s3:\/\//, ''))) throw new BadRequestException('Artifact is outside its verified package');
    for (const file of manifest.files) {
      if (typeof file.path !== 'string' || !file.path || file.path.includes('..') || file.path.startsWith('/') || file.path.includes('\\')
        || file.path.includes('%') || !/^[a-f0-9]{64}$/.test(file.sha256 || '') || !Number.isSafeInteger(file.size_bytes) || file.size_bytes < 0) throw new BadRequestException('Invalid artifact file metadata');
      const artifactStream = await this.minio.getExportArtifactStream((prefix + file.path).replace(/^s3:\/\//, ''));
      const hash = createHash('sha256'); let size = 0;
      for await (const chunk of artifactStream) {
        hash.update(chunk); size += Buffer.byteLength(chunk);
        if (size > file.size_bytes) throw new BadRequestException('Artifact file integrity mismatch');
      }
      if (hash.digest('hex') !== file.sha256 || size !== file.size_bytes) throw new BadRequestException('Artifact file integrity mismatch');
    }
    return manifest;
  }

  async getModelArtifacts(id: string, verify = false) {
    const model = await this.prisma.modelVersion.findUnique({ where: { id }, include: { trainingJob: true } });
    if (!model) throw new NotFoundException(`Model version '${id}' not found.`);
    const uri = model.artifactUri;
    const durable = /^(?:(?:s3|minio):\/\/)?(?:dataset-exports|model-artifacts|model-checkpoints|checkpoints)\//.test(uri) && !/[\\%]/.test(uri) && !uri.includes('..');
    const inspectionSupported = durable && /^(?:(?:s3|minio):\/\/)?dataset-exports\//.test(uri);
    const packageInfo = (model.evaluationMetrics as any)?.artifact_package || (model as any).trainingJob?.evalMetrics?.artifact_package || null;
    let availability = inspectionSupported ? 'UNCHECKED' : 'UNAVAILABLE';
    let manifest: any = null;
    if (verify && inspectionSupported) {
      if (!this.minio) throw new BadRequestException('Object storage verification is unavailable');
      availability = await this.minio.artifactExists(uri) ? 'AVAILABLE' : 'MISSING';
      if (availability === 'AVAILABLE') manifest = await this.verifyArtifactPackage(model, uri);
    }
    const normalizedUri = uri.replace(/^(?:s3|minio):\/\//, '');
    const packageRoot = packageInfo?.manifest_uri?.replace(/^s3:\/\//, '').replace(/artifact-manifest\.json$/, '');
    const downloadable = Boolean(manifest?.files.some((file: any) => `${packageRoot}${file.path}` === normalizedUri));
    return { model_id: id, artifact_uri: uri, durable, inspection_supported: inspectionSupported, availability, integrity: manifest ? 'SHA256_VERIFIED' : 'UNAVAILABLE',
      artifact_package: packageInfo, files: manifest?.files ?? [], download_available: downloadable,
      experiment_metadata: ((model as any).trainingJob?.hyperparameters as any)?.experiment_metadata ?? (model.evaluationMetrics as any)?.experiment_metadata ?? null };
  }

  async getModelArtifactDownload(id: string) {
    const info = await this.getModelArtifacts(id, true);
    if (!info.download_available || !this.minio) throw new BadRequestException('A verified durable artifact file is required for download');
    const key = info.artifact_uri.replace(/^(?:s3|minio):\/\//, '');
    return { downloadUrl: await this.minio.getPresignedDownloadUrl(key) };
  }

  async createTrainingJob(dto: CreateTrainingJobDto, userId?: string) {
    const baseModel = normalizeBaseModel(dto.baseModel ?? dto.base_model ?? DEFAULT_BASE_MODEL);
    if (!SUPPORTED_BASE_MODEL_IDS.includes(baseModel)) {
      throw new BadRequestException('Unsupported base_model');
    }
    let exportRecord: any = null;
    if (dto.datasetExportId) {
      exportRecord = await this.prisma.datasetExport.findUnique({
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

    const allowed = new Set(['learning_rate', 'batch_size', 'epochs', 'lora_r', 'lora_alpha', 'lora_dropout',
      'target_modules', 'quantization', 'warmup_ratio', 'weight_decay', 'seed', 'max_seq_length',
      'gradient_accumulation_steps', 'execution_mode', 'model_revision', 'tokenizer_revision']);
    if (Object.keys(dto.hyperparameters || {}).some(key => !allowed.has(key))) throw new BadRequestException('Unsupported or secret training configuration field');
    validateHyperparameters(dto.hyperparameters || {});
    if (SUPPORTED_GPU_MODELS.some(model => model.id === baseModel)
      && ((dto.method && dto.method !== 'QLORA') || (dto.hyperparameters?.quantization && dto.hyperparameters.quantization !== '4bit'))) {
      throw new BadRequestException('The GPU worker supports QLORA with 4bit quantization; select that configuration');
    }
    for (const revision of [dto.model_revision, dto.tokenizer_revision, dto.hyperparameters?.model_revision, dto.hyperparameters?.tokenizer_revision]) {
      if (revision != null && !/^[a-f0-9]{40}$/.test(revision)) throw new BadRequestException('Revision must be a pinned commit SHA');
    }
    for (const key of ['model_revision', 'tokenizer_revision'] as const) {
      if (dto[key] && dto.hyperparameters?.[key] && dto[key] !== dto.hyperparameters[key]) throw new BadRequestException(`Conflicting ${key} values`);
    }
    if (dto.executionMode && dto.hyperparameters?.execution_mode && dto.executionMode !== dto.hyperparameters.execution_mode) throw new BadRequestException('Conflicting execution modes');
    const defaultHyperparameters = {
      learning_rate: 2e-4,
      batch_size: 4,
      epochs: 3,
      lora_r: 16,
      lora_alpha: 32,
      lora_dropout: 0.05,
      target_modules: ['q_proj', 'k_proj', 'v_proj', 'o_proj', 'gate_proj', 'up_proj', 'down_proj'],
      quantization: '4bit',
      seed: 42,
      max_seq_length: 2048,
      gradient_accumulation_steps: 2,
      warmup_ratio: 0.03,
      weight_decay: 0.01,
      ...dto.hyperparameters,
      execution_mode: executionMode,
      model_revision: dto.model_revision ?? dto.hyperparameters?.model_revision ?? null,
      tokenizer_revision: dto.tokenizer_revision ?? dto.hyperparameters?.tokenizer_revision ?? null,
    };

    const datasetProfile = exportRecord?.manifestSummary?.experiment_profile;
    const profile = dto.experimentProfile ? snapshotProfile(dto.experimentProfile)
      : datasetProfile ? snapshotProfile(datasetProfile.profile) : null;
    if (datasetProfile && (profile?.sha256 !== datasetProfile.sha256)) {
      throw new BadRequestException('Training profile does not match the frozen dataset profile; create a new dataset version');
    }
    if (profile && exportRecord && !datasetProfile) {
      throw new BadRequestException('Dataset profile metadata is UNAVAILABLE; create a new profiled export before associating this run');
    }
    const summary = exportRecord?.manifestSummary;
    if (executionMode === 'REAL_TRAINING' && summary?.splits?.train === 0) {
      throw new BadRequestException('REAL_TRAINING requires a nonempty training split');
    }
    if (executionMode === 'REAL_TRAINING' && profile
      && (exportRecord.status !== 'COMPLETED' || summary?.freeze_status !== 'FROZEN'
        || !/^[a-f0-9]{64}$/.test(summary?.manifest_sha256 || '') || !(summary?.splits?.train > 0))) {
      throw new BadRequestException('REAL_TRAINING requires a frozen dataset manifest and a nonempty training split');
    }
    const metadata = experimentMetadata(baseModel, defaultHyperparameters, exportRecord, profile);

    const data = {
      jobName: dto.jobName,
      baseModel,
      method: dto.method || 'QLORA' as const,
      datasetExportId: dto.datasetExportId || null,
      hyperparameters: { ...defaultHyperparameters, experiment_metadata: metadata } as any,
      status: 'QUEUED' as const,
      createdById: userId || null,
    };
    let requestId: string | undefined;
    if (dto.idempotencyKey) {
      if (!/^[A-Za-z0-9._-]{8,128}$/.test(dto.idempotencyKey)) throw new BadRequestException('Invalid idempotencyKey');
      requestId = `training-request-${createHash('sha256').update(`${userId || 'system'}\0${dto.idempotencyKey}`).digest('hex').slice(0, 40)}`;
      const canonical = (value: any): any => Array.isArray(value) ? value.map(canonical)
        : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
      data.hyperparameters.submission_fingerprint = createHash('sha256').update(JSON.stringify(canonical(data))).digest('hex');
    }
    try {
      return await this.prisma.trainingJob.create({ data: { ...data, ...(requestId ? { id: requestId } : {}) }, include: { datasetExport: true } });
    } catch (error: any) {
      if (!requestId || error.code !== 'P2002') throw error;
      const existing = await this.prisma.trainingJob.findUnique({ where: { id: requestId }, include: { datasetExport: true } });
      if (!existing || (existing.hyperparameters as any)?.submission_fingerprint !== data.hyperparameters.submission_fingerprint) {
        throw new BadRequestException('idempotencyKey was already used with a different training request; use a new key');
      }
      return existing;
    }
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
    // Repeat submissions return existing state; completed/active runs are never restarted.
    if (job.status !== 'QUEUED') return job;
    if ((job.evalMetrics as any)?.provider_job_id || (job.evalMetrics as any)?.operation_name) return job;
    const executionMode: 'DRY_RUN' | 'REAL_TRAINING' =
      hp.execution_mode === 'REAL_TRAINING' ? 'REAL_TRAINING' : 'DRY_RUN';

    if (executionMode === 'REAL_TRAINING' && !job.datasetExport?.storagePath) {
      throw new BadRequestException(
        'REAL_TRAINING blocked: Training job has no linked DatasetExport artifact in object storage.',
      );
    }

    const claim = await this.prisma.trainingJob.updateMany({
      where: { id, status: 'QUEUED' }, data: { status: 'RUNNING', startedAt: new Date() },
    });
    if (claim.count === 0) return this.getTrainingJob(id);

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
          model_revision: hp.model_revision ?? null,
          tokenizer_revision: hp.tokenizer_revision ?? null,
          execution_mode: executionMode,
          dataset_storage_path: job.datasetExport?.storagePath || null,
          dataset_manifest_url: job.datasetExport?.manifestStoragePath || null,
          dataset_manifest_sha256: (job.datasetExport?.manifestSummary as any)?.manifest_sha256 || null,
          dataset_id: job.datasetExport?.id || null,
          hyperparameters: Object.fromEntries(Object.entries(hp).filter(([key]) => !['experiment_metadata', 'submission_fingerprint', 'execution_mode', 'model_revision', 'tokenizer_revision'].includes(key))),
          experiment_metadata: hp.experiment_metadata ?? null,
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
        experiment_metadata: hp.experiment_metadata ?? null,
        effective_config: trainResp.effective_config ?? trainResp.final_metrics?.effective_config ?? null,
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
            experiment_metadata: hp.experiment_metadata ?? null,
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
        ...SUPPORTED_GPU_MODELS.map(model => ({ ...model, available: false })),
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
    if (job.status === 'COMPLETED' || job.status === 'FAILED') return { job, sync: null, registeredModel: null };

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

    if (!providerJobId || !['openai', 'gemini', 'gpu'].includes(provider)) {
      throw new BadRequestException(
        `Job '${id}' does not have an active OpenAI, Gemini, or GPU worker job ID to sync.`,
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
      effective_config: syncResp.raw_metadata?.effective_config ?? metrics.effective_config ?? null,
      training_steps: syncResp.raw_metadata?.training_steps ?? metrics.training_steps ?? [],
      training_loss: syncResp.raw_metadata?.final_metrics?.training_loss ?? metrics.training_loss ?? null,
      eval_loss: syncResp.raw_metadata?.final_metrics?.final_eval_loss ?? metrics.eval_loss ?? null,
      artifact_manifest: syncResp.raw_metadata?.artifact_manifest ?? metrics.artifact_manifest ?? null,
      artifact_manifest_sha256: syncResp.raw_metadata?.artifact_manifest_sha256 ?? metrics.artifact_manifest_sha256 ?? null,
    };

    const nextStatus =
      syncResp.normalized_status === 'COMPLETED'
        ? 'COMPLETED'
        : syncResp.normalized_status === 'FAILED'
        ? 'FAILED'
        : syncResp.normalized_status === 'QUEUED'
        ? 'QUEUED'
        : 'RUNNING';

    return this.prisma.$transaction(async (tx) => {
      const updatedJob = await tx.trainingJob.update({
        where: { id, status: { in: ['QUEUED', 'RUNNING'] } },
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
            typeof tx.modelVersion.count === 'function'
              ? await tx.modelVersion.count({ where: { name: cleanName } })
              : (await tx.modelVersion.findMany({ where: { name: cleanName } })).length;
          const versionStr = `v1.0.${existingVersionsCount + 1}`;
          const zeroPiiPassed = false; // Clean inputs do not establish a model-output PII scan.

          registeredModel = await tx.modelVersion.create({
            data: {
              name: cleanName,
              version: versionStr,
              trainingJobId: job.id,
              baseModel: job.baseModel,
              architecture:
                provider === 'openai'
                  ? 'OpenAI Fine-Tuned Chat Model'
                  : provider === 'gemini'
                  ? 'Google Gemini Tuned Model'
                  : 'Self-Hosted GPU QLoRA (PEFT Adapter)',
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
    }).catch(async (error: any) => {
      if (error.code !== 'P2025') throw error;
      return { job: await this.getTrainingJob(id), sync: null, registeredModel: null };
    });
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

  async listExperimentProfiles() {
    const [jobs, datasets] = await Promise.all([
      this.prisma.trainingJob.findMany({ select: { hyperparameters: true }, orderBy: { createdAt: 'desc' } }),
      this.prisma.datasetExport.findMany({ select: { manifestSummary: true }, orderBy: { createdAt: 'desc' } }),
    ]);
    const snapshots = new Map<string, any>();
    for (const value of [
      ...jobs.map(job => (job.hyperparameters as any)?.experiment_metadata?.experiment_profile),
      ...datasets.map(dataset => (dataset.manifestSummary as any)?.experiment_profile),
    ]) {
      if (value?.sha256 && value.profile) snapshots.set(value.sha256, value);
    }
    return { policy: EXPERIMENT_PROFILE_POLICY, profiles: [...snapshots.values()] };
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
    let linkedExperiment: any = null;
    if (dto.trainingJobId) {
      const linked = await this.prisma.trainingJob.findUnique({ where: { id: dto.trainingJobId } });
      if (!linked) throw new NotFoundException('Linked training job not found');
      const linkedMode = (linked.evalMetrics as any)?.execution_mode || (linked.hyperparameters as any)?.execution_mode;
      if (linked.status !== 'COMPLETED' || linkedMode !== 'REAL_TRAINING') {
        throw new BadRequestException('Artifact registration requires a completed real training job');
      }
      if (normalizeBaseModel(dto.baseModel) !== normalizeBaseModel(linked.baseModel)) throw new BadRequestException('Artifact base model must match its training job');
      linkedExperiment = (linked.hyperparameters as any)?.experiment_metadata ?? null;
    }
    if (Boolean(dto.artifactManifestUri) !== Boolean(dto.artifactManifestSha256)
      || (dto.artifactManifestUri && (!dto.artifactManifestUri.startsWith('s3://dataset-exports/') || !/^[a-f0-9]{64}$/.test(dto.artifactManifestSha256)))) {
      throw new BadRequestException('Artifact manifest URI and SHA-256 must be provided together');
    }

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
        piiScanPassed: false,
        status: 'CANDIDATE',
        ...(dto.artifactManifestUri || linkedExperiment ? { evaluationMetrics: {
          ...(linkedExperiment ? { experiment_metadata: linkedExperiment } : {}),
          ...(dto.artifactManifestUri ? { artifact_package: {
            manifest_uri: dto.artifactManifestUri, manifest_sha256: dto.artifactManifestSha256,
          } } : {}),
        } } : {}),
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
            claimedPiiScanPassed: dto.piiScanPassed === true,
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
    if (dto.base_model && normalizeBaseModel(dto.base_model) !== normalizeBaseModel(model.baseModel)) {
      throw new BadRequestException('base_model must match the registered adapter');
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
    if (dto.base_model && normalizeBaseModel(dto.base_model) !== normalizeBaseModel(model.baseModel)) {
      throw new BadRequestException('base_model must match the registered adapter');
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

  async getRagContextStats() {
    const safeCount = async (fn: (() => Promise<number>) | undefined) => {
      try {
        return fn ? await fn() : 0;
      } catch {
        return 0;
      }
    };
    const [questions, knowledge, rubrics, refAnswers, competencies, datasetRecords] = await Promise.all([
      safeCount(() => (this.prisma as any).interviewQuestionBankItem?.count()),
      safeCount(() => (this.prisma as any).interviewTechnicalKnowledge?.count()),
      safeCount(() => (this.prisma as any).interviewFlexibleRubric?.count()),
      safeCount(() => (this.prisma as any).interviewReferenceAnswer?.count()),
      safeCount(() => (this.prisma as any).interviewCompetency?.count()),
      safeCount(() => (this.prisma as any).datasetRecord?.count()),
    ]);

    let availableRubrics: any[] = [];
    try {
      const rows = await (this.prisma as any).interviewFlexibleRubric?.findMany({
        include: { framework: true },
        orderBy: { createdAt: 'desc' },
        take: 20,
      });
      availableRubrics = (rows || []).map((r: any) => ({
        id: r.id,
        rubricCode: r.rubricCode,
        name: r.name,
        version: r.version,
        frameworkName: r.framework?.name || null,
        criteriaCount: Array.isArray(r.criteriaJson) ? r.criteriaJson.length : 0,
      }));
    } catch {
      availableRubrics = [];
    }

    return {
      totalKnowledgeItems: questions + knowledge + refAnswers + competencies + datasetRecords,
      counts: {
        questions,
        technicalKnowledge: knowledge,
        flexibleRubrics: rubrics,
        referenceAnswers: refAnswers,
        competencies,
        datasetRecords,
      },
      availableRubrics,
    };
  }

  async runRagPlayground(dto: RagPlaygroundDto, userId?: string) {
    const chunks: Array<{
      id: string;
      source_type: string;
      title: string;
      content: string;
      role?: string;
      framework?: string;
      version?: string;
      lifecycle_status?: string;
    }> = [];

    let datasetExportUsed: any = null;

    if (dto.datasetExportId) {
      const exportRow = await this.prisma.datasetExport.findUnique({
        where: { id: dto.datasetExportId },
      });
      if (!exportRow) {
        throw new NotFoundException(`Dataset export '${dto.datasetExportId}' not found.`);
      }
      if (!exportRow.storagePath || !this.minio) {
        throw new BadRequestException(`Dataset export '${exportRow.exportName}' has no readable storage artifact.`);
      }

      const stream = await this.minio.getExportArtifactStream(exportRow.storagePath);
      const rawChunks: Buffer[] = [];
      for await (const piece of stream) {
        rawChunks.push(Buffer.isBuffer(piece) ? piece : Buffer.from(piece));
      }
      const rawText = Buffer.concat(rawChunks).toString('utf-8').trim();

      let parsedRows: any[] = [];
      if (rawText.startsWith('[')) {
        const parsed = JSON.parse(rawText);
        if (Array.isArray(parsed)) parsedRows = parsed;
      } else {
        for (const line of rawText.split(/\r?\n/)) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          try {
            const obj = JSON.parse(trimmed);
            if (obj && typeof obj === 'object') parsedRows.push(obj);
          } catch {
            // Skip non-JSON lines (e.g., CSV header fallback handled below)
          }
        }
      }

      const safeExportSlug = (exportRow.exportName || exportRow.id).slice(0, 28);
      for (let i = 0; i < Math.min(parsedRows.length, 120); i++) {
        const rec = parsedRows[i];
        let title = `${exportRow.exportName} #${i + 1}`;
        let contentText = '';
        let roleName: string | undefined = undefined;

        if (Array.isArray(rec.messages)) {
          const userMsg = rec.messages.find((m: any) => m.role === 'user')?.content || '';
          const asstMsg = rec.messages.find((m: any) => m.role === 'assistant')?.content || '';
          title = String(userMsg).slice(0, 100) || title;
          contentText = `Prompt: ${userMsg}\nResponse: ${asstMsg}`;
        } else if (rec.instruction && rec.output) {
          title = String(rec.instruction).slice(0, 100);
          contentText = `Instruction: ${rec.instruction}\nInput: ${rec.input || ''}\nOutput: ${rec.output}`;
        } else if (Array.isArray(rec.conversations)) {
          contentText = rec.conversations.map((c: any) => `${c.from}: ${c.value}`).join('\n');
          title = String(rec.conversations[0]?.value || title).slice(0, 100);
        } else {
          const payload = rec.content && typeof rec.content === 'object' ? rec.content : rec;
          roleName = payload.profession_name || payload.role || rec.profession || undefined;
          const dtype = rec.datasetType || rec.dataset_type || payload.dataset_type || 'record';
          title = `${dtype}${roleName ? ` — ${roleName}` : ''} #${i + 1}`;
          contentText =
            payload.question_text ||
            payload.answer_text ||
            payload.scenario_title ||
            payload.narrative_body ||
            JSON.stringify(payload).slice(0, 700);
          if (payload.question_text && payload.answer_text) {
            contentText = `Question: ${payload.question_text}\nAnswer: ${payload.answer_text}`;
          }
        }

        chunks.push({
          id: `EXP:${safeExportSlug}#${i + 1}`,
          source_type: 'DATASET_RECORD',
          title,
          content: String(contentText).slice(0, 1200),
          role: roleName,
          version: exportRow.dvcHash ? exportRow.dvcHash.slice(0, 10) : 'snapshot',
          lifecycle_status: 'EXPORTED_SNAPSHOT',
        });
      }

      datasetExportUsed = {
        id: exportRow.id,
        exportName: exportRow.exportName,
        exportFormat: (exportRow as any).exportFormat || exportRow.storagePath.split('.').pop()?.toUpperCase(),
        recordCount: parsedRows.length || exportRow.recordCount,
        dvcHash: exportRow.dvcHash,
      };
    } else {
      // 1. Gather curated DS02/DS03/DS04/DS05 + Competencies + DatasetRecords from PostgreSQL (Core DB owner)
      try {
        const qRows = (await (this.prisma as any).interviewQuestionBankItem?.findMany({ take: 60, orderBy: { createdAt: 'desc' } })) || [];
        for (const q of qRows) {
          chunks.push({
            id: `DS03:${q.questionId || q.id.slice(0, 8)}`,
            source_type: 'QUESTION_BANK',
            title: `${q.roleId} (${q.questionType}) — ${String(q.questionText || '').slice(0, 90)}`,
            content: `Question: ${q.questionText}\nExpected Concepts: ${JSON.stringify(q.expectedConceptsJson || [])}\nExpected Signals: ${JSON.stringify(q.expectedSignalsJson || [])}`,
            role: q.roleId,
            version: q.version,
            lifecycle_status: q.lifecycleStatus,
          });
        }
      } catch {}

      try {
        const kRows = (await (this.prisma as any).interviewTechnicalKnowledge?.findMany({ take: 40, orderBy: { createdAt: 'desc' } })) || [];
        for (const k of kRows) {
          chunks.push({
            id: `DS02:${k.knowledgeId || k.id.slice(0, 8)}`,
            source_type: 'TECHNICAL_KNOWLEDGE',
            title: `${k.topicDomain}`,
            content: `Summary: ${k.summary}\nKey Concepts: ${JSON.stringify(k.keyConceptsJson || [])}\nMisconceptions: ${JSON.stringify(k.misconceptionsJson || [])}`,
            role: Array.isArray(k.applicableRolesJson) ? k.applicableRolesJson.join(', ') : undefined,
            version: k.version,
            lifecycle_status: k.lifecycleStatus,
          });
        }
      } catch {}

      try {
        const rRows = (await (this.prisma as any).interviewReferenceAnswer?.findMany({ take: 40, orderBy: { createdAt: 'desc' } })) || [];
        for (const r of rRows) {
          chunks.push({
            id: `DS05:${r.referenceId || r.id.slice(0, 8)}`,
            source_type: 'REFERENCE_ANSWER',
            title: `Reference Answer (${r.answerStructure}) for ${r.questionId}`,
            content: `Reference Answer: ${r.referenceAnswer}\nKey Points: ${JSON.stringify(r.keyPointsJson || [])}\nCommon Mistakes: ${JSON.stringify(r.commonMistakesJson || [])}`,
            version: r.version,
            lifecycle_status: r.lifecycleStatus,
          });
        }
      } catch {}

      try {
        const aRows = (await (this.prisma as any).interviewRubricAnchor?.findMany({ take: 30, orderBy: { createdAt: 'desc' } })) || [];
        for (const a of aRows) {
          chunks.push({
            id: `DS04:${a.rubricId}:${a.evaluationDimension}`,
            source_type: 'RUBRIC',
            title: `Rubric Anchor — ${a.evaluationDimension} (${a.scoringScale})`,
            content: `Dimension: ${a.dimensionDescription}\nEvidence Criteria: ${JSON.stringify(a.evidenceCriteriaJson || [])}\nAnchors: ${JSON.stringify(a.scoreAnchorsJson || {})}`,
            version: a.rubricVersion,
            lifecycle_status: a.lifecycleStatus,
          });
        }
      } catch {}

      try {
        const cRows = (await (this.prisma as any).interviewCompetency?.findMany({ take: 30 })) || [];
        for (const c of cRows) {
          chunks.push({
            id: `COMP:${c.competencyCode || c.id.slice(0, 8)}`,
            source_type: 'COMPETENCY',
            title: `${c.name} (${c.category})`,
            content: `${c.description}\nIndicators: ${JSON.stringify(c.indicatorsJson || [])}`,
            version: c.version,
            lifecycle_status: c.status,
          });
        }
      } catch {}

      try {
        const dRows = (await (this.prisma as any).datasetRecord?.findMany({
          take: 50,
          orderBy: { createdAt: 'desc' },
          include: { profession: true },
        })) || [];
        for (const d of dRows) {
          const contentObj = (d.content || {}) as Record<string, any>;
          const summaryText =
            contentObj.question_text ||
            contentObj.answer_text ||
            contentObj.scenario_title ||
            contentObj.narrative_body ||
            JSON.stringify(contentObj).slice(0, 500);
          chunks.push({
            id: `REC:${d.id.slice(0, 8)}`,
            source_type: 'DATASET_RECORD',
            title: `${d.datasetType} — ${d.profession?.name || contentObj.profession_name || 'General'}`,
            content: typeof summaryText === 'string' ? summaryText : JSON.stringify(summaryText).slice(0, 500),
            role: d.profession?.name || contentObj.profession_name || undefined,
            lifecycle_status: d.reviewStatus || 'PENDING',
          });
        }
      } catch {}
    }

    // 2. Select requested FlexibleRubric (or auto-pick best matching rubric for mode)
    let rubricPayload: any = null;
    try {
      let rubricRow: any = null;
      if (dto.rubricId) {
        rubricRow = await (this.prisma as any).interviewFlexibleRubric?.findUnique({
          where: { id: dto.rubricId },
          include: { framework: true },
        });
      } else {
        const allRubrics = (await (this.prisma as any).interviewFlexibleRubric?.findMany({
          include: { framework: true },
          orderBy: { createdAt: 'asc' },
          take: 10,
        })) || [];
        const promptLower = `${dto.jobRole || ''} ${dto.userPrompt}`.toLowerCase();
        const isBehavioral = /star|conflict|team|deadline|dilemma|จริยธรรม|ความขัดแย้ง/.test(promptLower);
        rubricRow =
          allRubrics.find((r: any) =>
            isBehavioral
              ? String(r.framework?.frameworkType || '').includes('STAR') || String(r.framework?.frameworkType || '').includes('BEHAVIOR')
              : String(r.framework?.frameworkType || '').includes('TECHNICAL') || String(r.name || '').toLowerCase().includes('technical'),
          ) || allRubrics[0] || null;
      }

      if (rubricRow) {
        rubricPayload = {
          rubric_id: rubricRow.rubricCode || rubricRow.id,
          name: rubricRow.name,
          version: rubricRow.version || '1.0.0',
          framework_name: rubricRow.framework?.name || null,
          scoring_scale: rubricRow.scoringScaleJson || { min: 0, max: 100 },
          criteria: Array.isArray(rubricRow.criteriaJson) ? rubricRow.criteriaJson : [],
        };
      }
    } catch {}

    // 3. Call stateless FastAPI RAG + Rubric Grounding endpoint
    const res = await fetch(`${this.aiServiceUrl}/internal/v1/rag/ground-and-run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-service-key': this.internalServiceKey,
      },
      body: JSON.stringify({
        mode: dto.mode,
        provider: dto.provider || 'auto',
        model: dto.model || undefined,
        job_role: dto.jobRole || 'Backend Developer',
        user_prompt: dto.userPrompt,
        knowledge_chunks: chunks,
        rubric: rubricPayload,
        top_k: dto.topK || 5,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new BadRequestException(`RAG Grounding failed (HTTP ${res.status}): ${errText}`);
    }

    const result = await res.json();

    if (this.prisma.auditLog?.create) {
      await this.prisma.auditLog.create({
        data: {
          userId: userId || null,
          action: 'RAG_GROUNDING_PLAYGROUND_RUN',
          entityName: 'RagGrounding',
          entityId: result.rubric_applied?.rubric_id || dto.mode,
          payloadDiff: {
            mode: dto.mode,
            jobRole: dto.jobRole || 'Backend Developer',
            providerUsed: result.provider_used,
            modelUsed: result.model_used,
            candidatesScanned: chunks.length,
            retrievedCount: (result.retrieved_sources || []).length,
            zeroPiiVerified: result.zero_pii_verified,
            latencyMs: result.latency_ms,
          },
        },
      });
    }

    return {
      ...result,
      total_corpus_scanned: chunks.length,
      dataset_export_used: datasetExportUsed,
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
      if (!isExternalProviderModel) {
        if (!/^(?:(?:s3|minio):\/\/)?(?:dataset-exports|model-artifacts|model-checkpoints|checkpoints)\//.test(artifactUri) || artifactUri.includes('..')) {
          throw new BadRequestException('Integrity Gate Blocked: a durable S3 artifact is required for PRODUCTION');
        }
        if (!this.minio || !await this.minio.artifactExists(artifactUri)) {
          throw new BadRequestException('Integrity Gate Blocked: Model artifact does not exist in Object Storage');
        }
        await this.verifyArtifactPackage(model, artifactUri);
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
        if (linkedExport && (linkedExport.manifestSummary?.realAuthorizedRecords > 0 || (linkedExport.filterCriteria?.isSyntheticOnly !== true && linkedExport.manifestSummary?.realAuthorizedRecords !== 0))) {
          const lineage = linkedExport.manifestSummary?.lineage;
          if (!Array.isArray(lineage) || !lineage.length || lineage.some((r: any) => r.isSynthetic !== true && !r.sourceDocumentId)) {
            throw new BadRequestException('Integrity Gate Blocked: linked real-data export lacks document lineage');
          }
          const documentIds = lineage.filter((r: any) => r.isSynthetic !== true).map((r: any) => r.sourceDocumentId);
          if (typeof this.prisma.consentRecord?.count !== 'function') throw new BadRequestException('Consent verification unavailable');
          const withdrawnCount = documentIds.length ? await this.prisma.consentRecord.count({
            where: {
              OR: [{ status: 'WITHDRAWN' }, { isActive: false }, { withdrawnAt: { not: null } }, { expiresAt: { lte: new Date() } }],
              documents: { some: { id: { in: documentIds }, isSynthetic: false } },
            },
          }) : 0;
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
