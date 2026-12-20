import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { MinioService } from '../storage/minio.service';
import {
  DEFAULT_BASE_MODEL,
  MODEL_COMPATIBILITY_REGISTRY,
  SUPPORTED_GPU_MODELS,
  normalizeBaseModel,
} from '../training/supported-models';
import { snapshotProfile } from '../training/experiment-profile';
import { CORE_RUBRIC_DIMENSIONS } from '../authentic/domain-scope.config';
import {
  CompareExperimentsDto,
  CompareModelsStage4Dto,
  CreateExpertReviewDto,
  OllamaCompatibilityDto,
  PlaygroundRunDto,
  RunBenchmarkDto,
  RunEvaluationDto,
  SavePlaygroundExperimentDto,
} from './dto/evaluation.dto';

const ENTITY_EXPERIMENT = 'Stage4ExperimentRun';
const ENTITY_EXPERT_REVIEW = 'Stage4ExpertReview';

export interface ProviderDecodingConstraints {
  provider: string;
  expect_json: boolean;
  structured_output_mode:
    | 'OLLAMA_FORMAT_JSON_CONSTRAINED'
    | 'PROMPT_GUIDED_JSON_UNCONSTRAINED'
    | 'UNCONSTRAINED_TEXT'
    | 'MOCK_PROVIDER';
  schema_constrained_decoding: boolean;
  note: string;
}

export function buildEvaluationSystemPrompt(
  taskType: string,
  rubricVersion: string,
  expectJson: boolean,
  customSystemPrompt?: string,
): string {
  if (customSystemPrompt && customSystemPrompt.trim()) {
    return customSystemPrompt.trim();
  }
  const dims = CORE_RUBRIC_DIMENSIONS.join(', ');
  if (!expectJson) {
    return [
      `You are InterviewX, an objective technical interview evaluator applying rubric version ${rubricVersion} for task '${taskType}'.`,
      `Evaluate the candidate answer across the approved core dimensions: ${dims} (each scored on a 0 to 10 scale).`,
      'Provide an overall score (0 to 10), a concise summary rationale, strengths, weaknesses, improvement suggestions, and exact verbatim evidence quotes from the candidate answer.',
    ].join(' ');
  }
  return [
    `You are InterviewX, an objective technical interview evaluator applying rubric version ${rubricVersion} for task '${taskType}'.`,
    `Evaluate the candidate answer across the approved core dimensions: ${dims}.`,
    'Respond strictly with a single valid JSON object (no markdown fences or extra prose) containing these exact keys:',
    '"overall_score" (number from 0 to 10),',
    '"max_score" (number 10),',
    '"summary" (non-empty concise explanation string),',
    `"criterion_scores" (array of objects with {"criterion": one of [${dims}], "score": number 0-10, "rationale": string, "evidence": exact verbatim substring from the candidate answer}),`,
    '"evidence_quotes" (array of exact verbatim substrings copied directly from the candidate answer; do not fabricate quotes),',
    '"strengths" (array of strings),',
    '"weaknesses" (array of strings),',
    '"improvement_suggestions" (array of strings).',
  ].join(' ');
}

export function describeProviderDecodingConstraints(
  provider: string,
  expectJson: boolean,
): ProviderDecodingConstraints {
  if (provider === 'mock') {
    return {
      provider,
      expect_json: expectJson,
      structured_output_mode: 'MOCK_PROVIDER',
      schema_constrained_decoding: false,
      note: 'Deterministic offline mock provider (not real model inference).',
    };
  }
  if (!expectJson) {
    return {
      provider,
      expect_json: false,
      structured_output_mode: 'UNCONSTRAINED_TEXT',
      schema_constrained_decoding: false,
      note: `Provider '${provider}' executed without JSON format enforcement.`,
    };
  }
  if (provider === 'ollama') {
    return {
      provider,
      expect_json: true,
      structured_output_mode: 'OLLAMA_FORMAT_JSON_CONSTRAINED',
      schema_constrained_decoding: true,
      note: 'Ollama native API format=json constrains token decoding to syntactically valid JSON.',
    };
  }
  return {
    provider,
    expect_json: true,
    structured_output_mode: 'PROMPT_GUIDED_JSON_UNCONSTRAINED',
    schema_constrained_decoding: false,
    note: `Provider '${provider}' relies on prompt-guided JSON instructions without grammar-constrained decoding; decoding constraints are NOT identical to Ollama format=json.`,
  };
}

export interface EvalDatasetRecord {
  record_id: string;
  question: string;
  candidate_answer?: string;
  reference_score?: number;
  raw_record: Record<string, any>;
}

@Injectable()
export class EvaluationService {
  private readonly logger = new Logger(EvaluationService.name);
  private readonly aiServiceUrl: string;
  private readonly internalServiceKey: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly minio?: MinioService,
  ) {
    this.aiServiceUrl = this.config.get<string>('AI_SERVICE_URL', 'http://localhost:8000');
    this.internalServiceKey = this.config.get<string>('INTERNAL_SERVICE_KEY', '');
  }

  private async callAiService<T = any>(
    path: string,
    method: 'GET' | 'POST',
    body?: any,
  ): Promise<T> {
    if (!this.internalServiceKey.trim()) {
      throw new BadRequestException('INTERNAL_SERVICE_KEY is not configured');
    }
    const res = await fetch(`${this.aiServiceUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'x-internal-service-key': this.internalServiceKey,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const text = await res.text();
    let parsed: any = null;
    try {
      parsed = text ? JSON.parse(text) : {};
    } catch {
      parsed = { detail: text };
    }
    if (!res.ok) {
      const detail =
        typeof parsed?.detail === 'string'
          ? parsed.detail
          : parsed?.detail?.message || parsed?.message || `AI service HTTP ${res.status}`;
      throw new BadRequestException(`AI Service Stage 4 request failed: ${detail}`);
    }
    return parsed as T;
  }

  private async readMinioBytes(storagePath: string): Promise<Buffer> {
    if (!this.minio) {
      throw new BadRequestException('Object storage is unavailable');
    }
    const stream = await this.minio.getExportArtifactStream(storagePath.replace(/^(?:s3|minio):\/\//, ''));
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }

  private async persistAuditEntity(
    entityName: string,
    entityId: string,
    action: string,
    payload: Record<string, any>,
    userId?: string,
  ) {
    if (this.prisma.auditLog?.create) {
      await this.prisma.auditLog.create({
        data: {
          userId: userId || null,
          action,
          entityName,
          entityId,
          ipAddress: '127.0.0.1',
          payloadDiff: payload as any,
        },
      });
    }
    return payload;
  }

  private async findStage4Experiments(): Promise<Record<string, any>[]> {
    if (!this.prisma.auditLog?.findMany) return [];
    const logs = await this.prisma.auditLog.findMany({
      where: { entityName: ENTITY_EXPERIMENT },
      orderBy: { createdAt: 'desc' },
    });
    return logs
      .map((log: any) => ({
        ...(log.payloadDiff || {}),
        id: (log.payloadDiff as any)?.id || log.entityId,
        created_at: (log.payloadDiff as any)?.created_at || log.createdAt,
      }))
      .filter((item: any) => Boolean(item.id));
  }

  private extractRecordPromptAndAnswer(
    raw: Record<string, any>,
    index: number,
  ): EvalDatasetRecord {
    const messages = Array.isArray(raw.messages)
      ? raw.messages
      : Array.isArray(raw.conversations)
      ? raw.conversations
      : null;

    let question = '';
    let answer = '';
    if (messages) {
      const userMsg = messages.find((m: any) => m.role === 'user' || m.from === 'human');
      const assistantMsg = messages.find((m: any) => m.role === 'assistant' || m.from === 'gpt');
      question = String(userMsg?.content ?? userMsg?.value ?? '').trim();
      answer = String(assistantMsg?.content ?? assistantMsg?.value ?? '').trim();
    } else {
      question = String(raw.question || raw.instruction || raw.prompt || '').trim();
      answer = String(raw.candidate_answer || raw.answer_text || raw.output || raw.input || '').trim();
    }
    if (!question) {
      question = JSON.stringify(raw).slice(0, 500);
    }
    const rawRef = raw.reference_score ?? raw.expected_score ?? raw.score;
    const referenceScore =
      typeof rawRef === 'number' && Number.isFinite(rawRef) ? rawRef : undefined;

    return {
      record_id: String(raw.id || raw.record_id || `test-rec-${index + 1}`),
      question,
      candidate_answer: answer || undefined,
      reference_score: referenceScore,
      raw_record: raw,
    };
  }

  private parseJsonlOrJson(bytes: Buffer): Record<string, any>[] {
    const text = bytes.toString('utf8').trim();
    if (!text) return [];
    if (text.startsWith('[')) {
      const parsed = JSON.parse(text);
      return Array.isArray(parsed) ? parsed.filter((x) => x && typeof x === 'object') : [];
    }
    return text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  }

  // =========================================================================
  // Workstream B — Ollama Local Status & Artifact Compatibility
  // =========================================================================

  async getOllamaStatus() {
    const [health, localModels, registeredVersions] = await Promise.all([
      this.callAiService('/internal/v1/stage4/ollama/health', 'GET').catch((err) => ({
        connected: false,
        base_url: 'unavailable',
        version: null,
        error: err.message,
        checked_at: new Date().toISOString(),
      })),
      this.callAiService('/internal/v1/stage4/ollama/models', 'GET').catch((err) => ({
        connected: false,
        base_url: 'unavailable',
        models: [],
        error: err.message,
      })),
      this.prisma.modelVersion?.findMany
        ? this.prisma.modelVersion.findMany({
            include: { trainingJob: true },
            orderBy: { createdAt: 'desc' },
          })
        : Promise.resolve([]),
    ]);

    return {
      ollama: {
        ...health,
        installed_models: localModels.models || [],
        discovery_error: localModels.error || null,
      },
      registered_base_models: SUPPORTED_GPU_MODELS.map((m) => ({
        ...m,
        availability_status: 'REGISTERED_BASE_MODEL',
        compatibility: MODEL_COMPATIBILITY_REGISTRY[m.id] ?? null,
      })),
      fine_tuned_artifacts: (registeredVersions || []).map((v: any) => ({
        id: v.id,
        name: v.name,
        version: v.version,
        base_model: v.baseModel,
        artifact_uri: v.artifactUri,
        status: v.status,
        training_job_id: v.trainingJobId,
        availability_status: v.artifactUri?.toLowerCase().endsWith('.gguf')
          ? 'REQUIRES_MODELFILE_IMPORT'
          : 'FINE_TUNED_ARTIFACT_NOT_OLLAMA_READY',
      })),
    };
  }

  async checkOllamaCompatibility(dto: OllamaCompatibilityDto) {
    let artifactUri = dto.artifactUri;
    let baseModel = dto.baseModel;
    let trainingJobId: string | undefined;
    let artifactFiles = dto.artifactFiles || [];

    if (dto.modelVersionId) {
      const model = await this.prisma.modelVersion.findUnique({
        where: { id: dto.modelVersionId },
        include: { trainingJob: true },
      });
      if (!model) {
        throw new NotFoundException(`Model version '${dto.modelVersionId}' not found.`);
      }
      artifactUri = model.artifactUri;
      baseModel = model.baseModel;
      trainingJobId = model.trainingJobId || undefined;
      const manifestFiles = (model.trainingJob?.evalMetrics as any)?.artifact_manifest?.files;
      if (Array.isArray(manifestFiles) && artifactFiles.length === 0) {
        artifactFiles = manifestFiles.map((f: any) => String(f.path || '')).filter(Boolean);
      }
    }

    if (!artifactUri) {
      throw new BadRequestException('Either modelVersionId or artifactUri is required');
    }

    return this.callAiService('/internal/v1/stage4/ollama/compatibility', 'POST', {
      artifact_uri: artifactUri,
      base_model: baseModel,
      artifact_files: artifactFiles,
      training_job_id: trainingJobId,
    });
  }

  // =========================================================================
  // Workstream A & C — Model Playground Inference & Experiment Save
  // =========================================================================

  async runPlayground(dto: PlaygroundRunDto) {
    const payload = {
      provider: dto.provider,
      model_id: dto.modelId,
      model_family: dto.modelFamily,
      model_variant: dto.modelVariant || 'base',
      base_model_ref: dto.baseModelRef,
      fine_tuned_model_ref: dto.fineTunedModelRef,
      model_revision: dto.modelRevision,
      tokenizer_revision: dto.tokenizerRevision,
      prompt_template: dto.promptTemplate,
      system_prompt: dto.systemPrompt,
      messages: dto.messages,
      temperature: dto.temperature ?? 0.2,
      top_p: dto.topP,
      top_k: dto.topK,
      max_tokens: dto.maxTokens ?? 512,
      context_length: dto.contextLength,
      seed: dto.seed,
      stop_sequences: dto.stopSequences ?? [],
      stream: false,
      timeout_seconds: dto.timeoutSeconds ?? 60,
      expect_json: dto.expectJson ?? false,
      task_type: dto.taskType,
      mock_behavior: dto.mockBehavior,
      mock_latency_ms: dto.mockLatencyMs,
    };
    return this.callAiService('/internal/v1/stage4/inference/run', 'POST', payload);
  }

  async savePlaygroundExperiment(dto: SavePlaygroundExperimentDto, userId?: string) {
    const profileSnapshot = dto.experimentProfile ? snapshotProfile(dto.experimentProfile) : null;
    const isMock = dto.result?.is_mock === true || dto.request?.provider === 'mock';
    const experimentId = `exp-play-${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
    const record = {
      id: experimentId,
      experiment_type: 'PLAYGROUND',
      name: dto.experimentName,
      status: dto.result?.error ? 'FAILED' : isMock ? 'MOCK_COMPLETED' : 'COMPLETED',
      execution_mode: isMock ? 'MOCK' : 'REAL',
      is_mock: isMock,
      task_type: dto.taskType || dto.request?.taskType || null,
      experiment_profile: profileSnapshot,
      model_ids: [String(dto.result?.model_id || dto.request?.modelId || 'unknown')],
      effective_config: dto.result?.effective_config || dto.request,
      request: dto.request,
      result: dto.result,
      notes: dto.notes || null,
      created_by: userId || null,
      created_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
    };
    return this.persistAuditEntity(
      ENTITY_EXPERIMENT,
      experimentId,
      'STAGE4_PLAYGROUND_SAVED',
      record,
      userId,
    );
  }

  // =========================================================================
  // Workstream E — Frozen Evaluation Dataset Eligibility & Leakage Guard
  // =========================================================================

  async listEvaluationDatasets() {
    const exports = await this.prisma.datasetExport.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return exports.map((exp: any) => {
      const summary = (exp.manifestSummary || {}) as Record<string, any>;
      const splits = summary.splits || {};
      const testCount =
        typeof splits.test === 'number'
          ? splits.test
          : summary.datasetSplits?.test?.count ?? 0;
      const trainCount =
        typeof splits.train === 'number'
          ? splits.train
          : summary.datasetSplits?.train?.count ?? 0;
      const valCount =
        typeof splits.val === 'number'
          ? splits.val
          : summary.datasetSplits?.validation?.count ?? 0;
      const freezeStatus = summary.freeze_status || 'UNAVAILABLE';
      const leakage = summary.leakage_audit || null;
      const reasons: string[] = [];

      if (exp.status !== 'COMPLETED') reasons.push('Dataset export is not COMPLETED');
      if (freezeStatus !== 'FROZEN') reasons.push('Dataset export is not FROZEN');
      if (!exp.manifestStoragePath || !summary.manifest_sha256) {
        reasons.push('Missing frozen manifest checksum');
      }
      if (testCount <= 0) reasons.push('Held-out test split is empty (train split cannot be used as test set)');
      if (
        leakage &&
        ((leakage.cross_split_group_overlap ?? 0) > 0 ||
          (leakage.cross_split_exact_text_hash_overlap ?? 0) > 0)
      ) {
        reasons.push('Cross-split leakage detected in manifest audit');
      }

      return {
        id: exp.id,
        export_name: exp.exportName,
        export_format: exp.exportFormat,
        dataset_version: summary.dataset_version || 'LEGACY',
        freeze_status: freezeStatus,
        manifest_sha256: summary.manifest_sha256 || null,
        dvc_hash: exp.dvcHash || null,
        experiment_profile: summary.experiment_profile || null,
        splits: { train: trainCount, val: valCount, test: testCount },
        leakage_audit: leakage,
        evaluation_eligible: reasons.length === 0,
        ineligibility_reasons: reasons,
        created_at: exp.createdAt,
      };
    });
  }

  async validateEvaluationDataset(datasetExportId: string, maxRecords?: number) {
    const exp = await this.prisma.datasetExport.findUnique({ where: { id: datasetExportId } });
    if (!exp) {
      throw new NotFoundException(`Dataset export '${datasetExportId}' not found.`);
    }
    const summary = (exp.manifestSummary || {}) as Record<string, any>;
    if (exp.status !== 'COMPLETED' || summary.freeze_status !== 'FROZEN') {
      throw new BadRequestException(
        'Evaluation requires a COMPLETED, FROZEN dataset export with an immutable manifest.',
      );
    }
    if (!exp.manifestStoragePath || !summary.manifest_sha256) {
      throw new BadRequestException('Evaluation dataset is missing a checksummed frozen manifest.');
    }

    const manifestBytes = await this.readMinioBytes(exp.manifestStoragePath);
    const actualManifestSha = createHash('sha256').update(manifestBytes).digest('hex');
    if (actualManifestSha !== summary.manifest_sha256) {
      throw new BadRequestException('Frozen evaluation dataset manifest SHA-256 mismatch.');
    }
    const manifest = JSON.parse(manifestBytes.toString('utf8'));
    if (manifest.freeze_status !== 'FROZEN') {
      throw new BadRequestException('Manifest freeze_status is not FROZEN.');
    }

    const testSplit = manifest.splits?.test || manifest.datasetSplits?.test;
    const trainSplit = manifest.splits?.train || manifest.datasetSplits?.train;
    const testPath = testSplit?.storage_path || testSplit?.storagePath;
    const testSha = testSplit?.sha256 || testSplit?.hash;
    const testCount = testSplit?.record_count ?? testSplit?.count ?? 0;

    if (!testPath || testCount <= 0) {
      throw new BadRequestException(
        'Evaluation blocked: held-out test split is empty. Never substitute the training split as a test set.',
      );
    }

    const testBytes = await this.readMinioBytes(testPath);
    if (testSha && createHash('sha256').update(testBytes).digest('hex') !== testSha) {
      throw new BadRequestException('Held-out test split SHA-256 mismatch.');
    }
    const rawTestRecords = this.parseJsonlOrJson(testBytes);
    if (rawTestRecords.length === 0) {
      throw new BadRequestException('Held-out test split contains 0 parseable records.');
    }

    // Verify zero exact-text overlap between train and test splits
    let trainTestOverlap = 0;
    const trainPath = trainSplit?.storage_path || trainSplit?.storagePath;
    if (trainPath) {
      try {
        const trainBytes = await this.readMinioBytes(trainPath);
        const trainRecords = this.parseJsonlOrJson(trainBytes);
        const hashOf = (r: Record<string, any>) =>
          createHash('sha256').update(JSON.stringify(r)).digest('hex');
        const trainHashes = new Set(trainRecords.map(hashOf));
        trainTestOverlap = rawTestRecords.filter((r) => trainHashes.has(hashOf(r))).length;
      } catch {
        // If train split is absent in storage, defer to manifest leakage audit
      }
    }
    if (trainTestOverlap > 0) {
      throw new BadRequestException(
        `Training/evaluation contamination detected: ${trainTestOverlap} exact record(s) overlap between train and test splits.`,
      );
    }

    const bounded = maxRecords ? rawTestRecords.slice(0, maxRecords) : rawTestRecords;
    const records = bounded.map((r, idx) => this.extractRecordPromptAndAnswer(r, idx));

    return {
      dataset_id: exp.id,
      export_name: exp.exportName,
      dataset_version: manifest.dataset_version || summary.dataset_version || 'v1',
      freeze_status: 'FROZEN',
      manifest_sha256: actualManifestSha,
      test_split_sha256: testSha || createHash('sha256').update(testBytes).digest('hex'),
      test_split_count: rawTestRecords.length,
      evaluated_record_count: records.length,
      train_test_exact_overlap: trainTestOverlap,
      experiment_profile: manifest.experiment_profile || summary.experiment_profile || null,
      records,
    };
  }

  // =========================================================================
  // Workstream D — Side-by-Side Model Comparison
  // =========================================================================

  async compareModels(dto: CompareModelsStage4Dto, userId?: string) {
    const profileSnapshot = dto.experimentProfile ? snapshotProfile(dto.experimentProfile) : null;
    const startedAt = new Date().toISOString();

    const slotResults = await Promise.all(
      dto.models.map(async (slot, idx) => {
        const normalizedModel = normalizeBaseModel(slot.modelId);
        const compat = MODEL_COMPATIBILITY_REGISTRY[normalizedModel] || null;
        let trainingDiagnostics: Record<string, any> | null = null;
        let fineTunedRef: string | undefined;

        if (slot.modelVersionId && this.prisma.modelVersion?.findUnique) {
          const mv = await this.prisma.modelVersion.findUnique({
            where: { id: slot.modelVersionId },
            include: { trainingJob: true },
          });
          if (mv) {
            fineTunedRef = mv.artifactUri;
            const em = (mv.trainingJob?.evalMetrics || mv.evaluationMetrics || {}) as Record<string, any>;
            trainingDiagnostics = {
              training_job_id: mv.trainingJobId,
              training_loss: em.training_loss ?? em.train_loss ?? null,
              eval_loss: em.eval_loss ?? em.final_eval_loss ?? null,
              artifact_uri: mv.artifactUri,
            };
          }
        }

        const slotExpectJson = slot.expectJson ?? dto.expectJson ?? true;
        const rubricVersion = dto.rubricVersion || 'rubric-v1';
        const effectiveSystemPrompt = buildEvaluationSystemPrompt(
          dto.taskType || 'interview_answer_evaluation',
          rubricVersion,
          slotExpectJson,
          slot.systemPrompt ?? dto.systemPrompt,
        );
        const decodingConstraints = describeProviderDecodingConstraints(slot.provider, slotExpectJson);

        const inference = await this.callAiService('/internal/v1/stage4/inference/run', 'POST', {
          provider: slot.provider,
          model_id: slot.modelId,
          model_family: compat?.family,
          model_variant: slot.modelVariant || (idx === 0 ? 'base' : 'fine_tuned'),
          base_model_ref: normalizedModel,
          fine_tuned_model_ref: fineTunedRef,
          model_revision: slot.modelRevision,
          tokenizer_revision: slot.tokenizerRevision,
          prompt_template: slot.promptTemplate || compat?.chat_template,
          system_prompt: effectiveSystemPrompt,
          messages: [
            {
              role: 'user',
              content: dto.candidateAnswer
                ? `Question:\n${dto.prompt}\n\nCandidate Answer:\n${dto.candidateAnswer}`
                : dto.prompt,
            },
          ],
          temperature: slot.temperature ?? dto.temperature ?? 0.2,
          max_tokens: slot.maxTokens ?? dto.maxTokens ?? 1024,
          seed: dto.seed,
          timeout_seconds: dto.timeoutSeconds ?? (slot.provider === 'gpu_worker' ? 180 : 60),
          expect_json: slotExpectJson,
          task_type: dto.taskType || 'interview_answer_evaluation',
          mock_behavior: slot.mockBehavior,
        });

        const scored = await this.callAiService('/internal/v1/stage4/evaluation/score-records', 'POST', {
          task_type: dto.taskType || 'interview_answer_evaluation',
          rubric_version: dto.rubricVersion || 'rubric-v1',
          execution_mode: inference.is_mock ? 'MOCK' : 'REAL',
          records: [
            {
              record_id: `compare-slot-${idx + 1}`,
              question: dto.prompt,
              candidate_answer: dto.candidateAnswer,
              generated_text: inference.generated_text,
              parsed_output: inference.structured_output,
              latency_ms: inference.total_duration_ms,
              generation_duration_ms: inference.generation_duration_ms,
              input_tokens: inference.input_tokens,
              output_tokens: inference.output_tokens,
              status: inference.error
                ? inference.error_code === 'INFERENCE_TIMEOUT'
                  ? 'TIMEOUT'
                  : 'FAILED'
                : 'SUCCESS',
              error: inference.error,
            },
          ],
        });

        return {
          slot_index: idx,
          label: slot.label || `${slot.modelId} (${slot.modelVariant || 'base'})`,
          provider: slot.provider,
          model_id: slot.modelId,
          model_variant: slot.modelVariant || (idx === 0 ? 'base' : 'fine_tuned'),
          model_revision: slot.modelRevision || null,
          chat_template: slot.promptTemplate || compat?.chat_template || null,
          quantization: slot.quantization || null,
          decoding_constraints: decodingConstraints,
          effective_system_prompt: effectiveSystemPrompt,
          training_diagnostics: trainingDiagnostics,
          inference,
          quality_metrics: scored.quality_metrics,
          performance_metrics: scored.performance_metrics,
        };
      }),
    );

    const anyMock = slotResults.some((s) => s.inference.is_mock);
    const anyFailed = slotResults.some((s) => Boolean(s.inference.error));
    const allFailed = slotResults.every((s) => Boolean(s.inference.error));

    // Compute Base vs Fine-tuned comparison if applicable
    const baseSlot = slotResults.find((s) => s.model_variant === 'base') || slotResults[0];
    const ftSlot = slotResults.find((s) => s.model_variant === 'fine_tuned') || slotResults[1];
    const baseVsFineTuned =
      baseSlot && ftSlot && baseSlot !== ftSlot
        ? await this.callAiService('/internal/v1/stage4/comparison/base-vs-finetuned', 'POST', {
            base_run: {
              model_id: baseSlot.model_id,
              model_variant: baseSlot.model_variant,
              model_revision: baseSlot.model_revision,
              provider: baseSlot.provider,
              chat_template: baseSlot.chat_template,
              quantization: baseSlot.quantization,
              quality_metrics: baseSlot.quality_metrics,
              performance_metrics: baseSlot.performance_metrics,
            },
            fine_tuned_run: {
              model_id: ftSlot.model_id,
              model_variant: ftSlot.model_variant,
              model_revision: ftSlot.model_revision,
              provider: ftSlot.provider,
              chat_template: ftSlot.chat_template,
              quantization: ftSlot.quantization,
              quality_metrics: ftSlot.quality_metrics,
              performance_metrics: ftSlot.performance_metrics,
              training_diagnostics: ftSlot.training_diagnostics,
            },
            rubric_version: dto.rubricVersion || 'rubric-v1',
            execution_mode: anyMock ? 'MOCK' : 'REAL',
          })
        : null;

    const experimentId = `exp-cmp-${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
    const record = {
      id: experimentId,
      experiment_type: 'COMPARISON',
      comparison_mode: dto.comparisonMode || 'base_vs_finetuned',
      name: dto.comparisonName,
      status: allFailed
        ? 'FAILED'
        : anyFailed
        ? 'PARTIALLY_COMPLETED'
        : anyMock
        ? 'MOCK_COMPLETED'
        : 'COMPLETED',
      execution_mode: anyMock ? 'MOCK' : 'REAL',
      is_mock: anyMock,
      task_type: dto.taskType || 'interview_answer_evaluation',
      rubric_version: dto.rubricVersion || 'rubric-v1',
      experiment_profile: profileSnapshot,
      shared_input: {
        system_prompt: dto.systemPrompt || null,
        prompt: dto.prompt,
        candidate_answer: dto.candidateAnswer || null,
        temperature: dto.temperature ?? 0.2,
        max_tokens: dto.maxTokens ?? 512,
        seed: dto.seed ?? null,
      },
      model_ids: slotResults.map((s) => s.model_id),
      slot_results: slotResults,
      base_vs_finetuned: baseVsFineTuned,
      created_by: userId || null,
      created_at: startedAt,
      completed_at: new Date().toISOString(),
    };

    return this.persistAuditEntity(
      ENTITY_EXPERIMENT,
      experimentId,
      'STAGE4_COMPARISON_COMPLETED',
      record,
      userId,
    );
  }

  // =========================================================================
  // Workstream F — Evaluation Lab (Single & Batch Frozen Test Split)
  // =========================================================================

  async runEvaluation(dto: RunEvaluationDto, userId?: string) {
    if (dto.idempotencyKey) {
      const existing = (await this.findStage4Experiments()).find(
        (e) => e.idempotency_key === dto.idempotencyKey && e.created_by === (userId || null),
      );
      if (existing) return existing;
    }

    if (!dto.datasetExportId && !dto.singleRecord) {
      throw new BadRequestException('Provide either a frozen datasetExportId or a singleRecord input');
    }

    const profileSnapshot = dto.experimentProfile ? snapshotProfile(dto.experimentProfile) : null;
    const startedAt = new Date().toISOString();

    let datasetMeta: Record<string, any> | null = null;
    let evalRecords: EvalDatasetRecord[] = [];
    if (dto.datasetExportId) {
      const validated = await this.validateEvaluationDataset(dto.datasetExportId, dto.maxRecords ?? 50);
      if (
        profileSnapshot &&
        validated.experiment_profile &&
        validated.experiment_profile.sha256 !== profileSnapshot.sha256
      ) {
        throw new BadRequestException('Evaluation profile does not match the frozen dataset profile');
      }
      datasetMeta = {
        dataset_id: validated.dataset_id,
        export_name: validated.export_name,
        dataset_version: validated.dataset_version,
        freeze_status: validated.freeze_status,
        manifest_sha256: validated.manifest_sha256,
        test_split_sha256: validated.test_split_sha256,
        test_split_count: validated.test_split_count,
        evaluated_record_count: validated.evaluated_record_count,
        train_test_exact_overlap: validated.train_test_exact_overlap,
      };
      evalRecords = validated.records;
    } else if (dto.singleRecord) {
      evalRecords = [
        {
          record_id: dto.singleRecord.recordId || 'single-record-1',
          question: dto.singleRecord.question,
          candidate_answer: dto.singleRecord.candidateAnswer,
          reference_score: dto.singleRecord.referenceScore,
          raw_record: dto.singleRecord as any,
        },
      ];
    }

    const evalExpectJson = dto.expectJson ?? true;
    const evalRubricVersion = dto.rubricVersion || 'rubric-v1';
    const evalSystemPrompt = buildEvaluationSystemPrompt(
      dto.taskType,
      evalRubricVersion,
      evalExpectJson,
      dto.systemPrompt,
    );
    const evalDecodingConstraints = describeProviderDecodingConstraints(dto.provider, evalExpectJson);

    const inferenceRecords: any[] = [];
    const rawOutputs: any[] = [];
    for (const rec of evalRecords) {
      const userText = rec.candidate_answer
        ? `Question:\n${rec.question}\n\nCandidate Answer:\n${rec.candidate_answer}`
        : rec.question;
      const inf = await this.callAiService('/internal/v1/stage4/inference/run', 'POST', {
        provider: dto.provider,
        model_id: dto.modelId,
        model_variant: dto.modelVariant || 'base',
        model_revision: dto.modelRevision,
        tokenizer_revision: dto.tokenizerRevision,
        system_prompt: evalSystemPrompt,
        messages: [{ role: 'user', content: userText }],
        temperature: dto.temperature ?? 0.2,
        max_tokens: dto.maxTokens ?? 1024,
        seed: dto.seed,
        timeout_seconds: dto.timeoutSeconds ?? (dto.provider === 'gpu_worker' ? 180 : 60),
        expect_json: evalExpectJson,
        task_type: dto.taskType,
        mock_behavior: dto.mockBehavior,
      });

      const recStatus = inf.error
        ? inf.error_code === 'INFERENCE_TIMEOUT'
          ? 'TIMEOUT'
          : 'FAILED'
        : 'SUCCESS';

      inferenceRecords.push({
        record_id: rec.record_id,
        question: rec.question,
        candidate_answer: rec.candidate_answer,
        generated_text: inf.generated_text,
        parsed_output: inf.structured_output,
        reference_score: rec.reference_score,
        latency_ms: inf.total_duration_ms,
        generation_duration_ms: inf.generation_duration_ms,
        time_to_first_token_ms: inf.time_to_first_token_ms,
        input_tokens: inf.input_tokens,
        output_tokens: inf.output_tokens,
        status: recStatus,
        error: inf.error,
      });
      rawOutputs.push({
        record_id: rec.record_id,
        question: rec.question,
        candidate_answer: rec.candidate_answer || null,
        generated_text: inf.generated_text,
        structured_output: inf.structured_output,
        finish_reason: inf.finish_reason ?? null,
        truncated: inf.finish_reason === 'length' || Boolean(inf.provider_metadata?.truncated),
        status: recStatus,
        latency_ms: inf.total_duration_ms,
        error: inf.error,
      });
    }

    const isMock = dto.provider === 'mock';
    const scored = await this.callAiService('/internal/v1/stage4/evaluation/score-records', 'POST', {
      task_type: dto.taskType,
      rubric_version: dto.rubricVersion || 'rubric-v1',
      require_explanation: dto.taskType === 'explainable_feedback' || dto.taskType === 'interview_answer_evaluation',
      validate_evidence_quotes: true,
      execution_mode: isMock ? 'MOCK' : 'REAL',
      records: inferenceRecords,
    });

    const failedCount = scored.quality_metrics.failed_count || 0;
    const totalCount = scored.quality_metrics.sample_count || 0;
    const status =
      totalCount > 0 && failedCount === totalCount
        ? 'FAILED'
        : failedCount > 0
        ? 'PARTIALLY_COMPLETED'
        : isMock
        ? 'MOCK_COMPLETED'
        : 'COMPLETED';

    const experimentId = `exp-eval-${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
    const record = {
      id: experimentId,
      idempotency_key: dto.idempotencyKey || null,
      experiment_type: 'EVALUATION',
      name: dto.evaluationName,
      status,
      execution_mode: isMock ? 'MOCK' : 'REAL',
      is_mock: isMock,
      task_type: dto.taskType,
      rubric_version: dto.rubricVersion || 'rubric-v1',
      experiment_profile: profileSnapshot || (datasetMeta ? (await this.prisma.datasetExport.findUnique({ where: { id: dto.datasetExportId } }) as any)?.manifestSummary?.experiment_profile ?? null : null),
      dataset: datasetMeta,
      model_ids: [dto.modelId],
      model_config: {
        provider: dto.provider,
        model_id: dto.modelId,
        model_variant: dto.modelVariant || 'base',
        model_revision: dto.modelRevision || null,
        tokenizer_revision: dto.tokenizerRevision || null,
        temperature: dto.temperature ?? 0.2,
        max_tokens: dto.maxTokens ?? 512,
        seed: dto.seed ?? null,
        expect_json: evalExpectJson,
        effective_system_prompt: evalSystemPrompt,
        decoding_constraints: evalDecodingConstraints,
      },
      evidence_classification: dto.evidenceClassification || null,
      quality_metrics: scored.quality_metrics,
      performance_metrics: scored.performance_metrics,
      record_results: scored.record_results,
      raw_outputs: rawOutputs,
      created_by: userId || null,
      created_at: startedAt,
      completed_at: new Date().toISOString(),
    };

    return this.persistAuditEntity(
      ENTITY_EXPERIMENT,
      experimentId,
      'STAGE4_EVALUATION_COMPLETED',
      record,
      userId,
    );
  }

  // =========================================================================
  // Workstream I & M — Multi-model Benchmark Lab
  // =========================================================================

  async runBenchmark(dto: RunBenchmarkDto, userId?: string) {
    if (dto.idempotencyKey) {
      const existing = (await this.findStage4Experiments()).find(
        (e) => e.idempotency_key === dto.idempotencyKey && e.created_by === (userId || null),
      );
      if (existing) return existing;
    }

    const profileSnapshot = dto.experimentProfile ? snapshotProfile(dto.experimentProfile) : null;
    const validated = await this.validateEvaluationDataset(dto.datasetExportId, dto.maxRecords ?? 25);
    if (
      profileSnapshot &&
      validated.experiment_profile &&
      validated.experiment_profile.sha256 !== profileSnapshot.sha256
    ) {
      throw new BadRequestException('Benchmark profile does not match the frozen dataset profile');
    }

    const repetitions = dto.repetitions ?? 1;
    const startedAt = new Date().toISOString();
    const modelResults: any[] = [];

    for (let slotIdx = 0; slotIdx < dto.models.length; slotIdx++) {
      const slot = dto.models[slotIdx];
      const normalizedModel = normalizeBaseModel(slot.modelId);
      const compat = MODEL_COMPATIBILITY_REGISTRY[normalizedModel] || null;
      const perRecordInputs: any[] = [];
      const rawOutputs: any[] = [];

      let fineTunedRef: string | undefined;
      let trainingDiagnostics: Record<string, any> | null = null;
      if (slot.modelVersionId && this.prisma.modelVersion?.findUnique) {
        const mv = await this.prisma.modelVersion.findUnique({
          where: { id: slot.modelVersionId },
          include: { trainingJob: true },
        });
        if (mv) {
          fineTunedRef = mv.artifactUri;
          const em = (mv.trainingJob?.evalMetrics || mv.evaluationMetrics || {}) as Record<string, any>;
          trainingDiagnostics = {
            training_job_id: mv.trainingJobId,
            training_loss: em.training_loss ?? em.train_loss ?? null,
            eval_loss: em.eval_loss ?? em.final_eval_loss ?? null,
            artifact_uri: mv.artifactUri,
          };
        }
      }

      const slotExpectJson = slot.expectJson ?? dto.expectJson ?? true;
      const benchRubricVersion = dto.rubricVersion || 'rubric-v1';
      const slotSystemPrompt = buildEvaluationSystemPrompt(
        dto.taskType,
        benchRubricVersion,
        slotExpectJson,
        slot.systemPrompt ?? dto.systemPrompt,
      );
      const slotDecodingConstraints = describeProviderDecodingConstraints(
        slot.provider,
        slotExpectJson,
      );

      for (let rep = 1; rep <= repetitions; rep++) {
        for (const rec of validated.records) {
          const userText = rec.candidate_answer
            ? `Question:\n${rec.question}\n\nCandidate Answer:\n${rec.candidate_answer}`
            : rec.question;
          const recKey = repetitions > 1 ? `${rec.record_id}#rep${rep}` : rec.record_id;
          const inf = await this.callAiService('/internal/v1/stage4/inference/run', 'POST', {
            provider: slot.provider,
            model_id: slot.modelId,
            model_family: compat?.family,
            model_variant: slot.modelVariant || (slotIdx === 0 ? 'base' : 'fine_tuned'),
            base_model_ref: normalizedModel,
            fine_tuned_model_ref: fineTunedRef,
            model_revision: slot.modelRevision,
            tokenizer_revision: slot.tokenizerRevision,
            prompt_template: slot.promptTemplate || compat?.chat_template,
            system_prompt: slotSystemPrompt,
            messages: [{ role: 'user', content: userText }],
            temperature: slot.temperature ?? dto.temperature ?? 0.2,
            max_tokens: slot.maxTokens ?? dto.maxTokens ?? 1024,
            seed: dto.seed,
            timeout_seconds: dto.timeoutSeconds ?? (slot.provider === 'gpu_worker' ? 180 : 60),
            expect_json: slotExpectJson,
            task_type: dto.taskType,
            mock_behavior: slot.mockBehavior,
          });

          const recStatus = inf.error
            ? inf.error_code === 'INFERENCE_TIMEOUT'
              ? 'TIMEOUT'
              : 'FAILED'
            : 'SUCCESS';

          perRecordInputs.push({
            record_id: recKey,
            question: rec.question,
            candidate_answer: rec.candidate_answer,
            generated_text: inf.generated_text,
            parsed_output: inf.structured_output,
            reference_score: rec.reference_score,
            latency_ms: inf.total_duration_ms,
            generation_duration_ms: inf.generation_duration_ms,
            time_to_first_token_ms: inf.time_to_first_token_ms,
            input_tokens: inf.input_tokens,
            output_tokens: inf.output_tokens,
            status: recStatus,
            error: inf.error,
          });
          rawOutputs.push({
            record_id: recKey,
            status: recStatus,
            generated_text: inf.generated_text,
            structured_output: inf.structured_output ?? null,
            finish_reason: inf.finish_reason ?? null,
            truncated: inf.finish_reason === 'length' || Boolean(inf.provider_metadata?.truncated),
            latency_ms: inf.total_duration_ms,
            error: inf.error,
          });
        }
      }

      const slotIsMock = slot.provider === 'mock';
      const scored = await this.callAiService('/internal/v1/stage4/evaluation/score-records', 'POST', {
        task_type: dto.taskType,
        rubric_version: benchRubricVersion,
        require_explanation: true,
        validate_evidence_quotes: true,
        execution_mode: slotIsMock ? 'MOCK' : 'REAL',
        records: perRecordInputs,
      });

      const failed = scored.quality_metrics.failed_count || 0;
      const total = scored.quality_metrics.sample_count || 0;
      modelResults.push({
        slot_index: slotIdx,
        label: slot.label || `${slot.modelId} (${slot.modelVariant || 'base'})`,
        provider: slot.provider,
        model_id: slot.modelId,
        model_variant: slot.modelVariant || (slotIdx === 0 ? 'base' : 'fine_tuned'),
        model_revision: slot.modelRevision || null,
        tokenizer_revision: slot.tokenizerRevision || null,
        chat_template: slot.promptTemplate || compat?.chat_template || null,
        quantization: slot.quantization || null,
        decoding_constraints: slotDecodingConstraints,
        effective_system_prompt: slotSystemPrompt,
        is_mock: slotIsMock,
        status:
          total > 0 && failed === total
            ? 'FAILED'
            : failed > 0
            ? 'PARTIALLY_COMPLETED'
            : slotIsMock
            ? 'MOCK_COMPLETED'
            : 'COMPLETED',
        quality_metrics: scored.quality_metrics,
        performance_metrics: scored.performance_metrics,
        record_results: scored.record_results,
        raw_outputs: rawOutputs,
        training_diagnostics: trainingDiagnostics,
      });
    }

    const anyMock = modelResults.some((m) => m.is_mock);
    const anyFailed = modelResults.some(
      (m) => m.status === 'FAILED' || m.status === 'PARTIALLY_COMPLETED',
    );
    const allFailed = modelResults.every((m) => m.status === 'FAILED');

    // Compute Base vs Fine-tuned comparison if both variants are present
    const baseRun = modelResults.find((m) => m.model_variant === 'base');
    const ftRun = modelResults.find((m) => m.model_variant === 'fine_tuned');
    const baseVsFineTuned =
      baseRun && ftRun
        ? await this.callAiService('/internal/v1/stage4/comparison/base-vs-finetuned', 'POST', {
            base_run: {
              model_id: baseRun.model_id,
              model_variant: baseRun.model_variant,
              model_revision: baseRun.model_revision,
              provider: baseRun.provider,
              chat_template: baseRun.chat_template,
              quantization: baseRun.quantization,
              quality_metrics: baseRun.quality_metrics,
              performance_metrics: baseRun.performance_metrics,
            },
            fine_tuned_run: {
              model_id: ftRun.model_id,
              model_variant: ftRun.model_variant,
              model_revision: ftRun.model_revision,
              provider: ftRun.provider,
              chat_template: ftRun.chat_template,
              quantization: ftRun.quantization,
              quality_metrics: ftRun.quality_metrics,
              performance_metrics: ftRun.performance_metrics,
              training_diagnostics: ftRun.training_diagnostics,
            },
            dataset_id: validated.dataset_id,
            dataset_version: validated.dataset_version,
            rubric_version: dto.rubricVersion || 'rubric-v1',
            execution_mode: anyMock ? 'MOCK' : 'REAL',
          })
        : null;

    if (
      baseVsFineTuned &&
      baseRun &&
      ftRun &&
      baseRun.decoding_constraints?.structured_output_mode !==
        ftRun.decoding_constraints?.structured_output_mode
    ) {
      baseVsFineTuned.comparable_conditions = false;
      baseVsFineTuned.comparability_warnings = [
        ...(baseVsFineTuned.comparability_warnings || []),
        `Decoding constraints differ between base (${baseRun.decoding_constraints?.structured_output_mode}) and fine-tuned (${ftRun.decoding_constraints?.structured_output_mode}).`,
      ];
    }

    const benchmarkId = `exp-bench-${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
    const record = {
      id: benchmarkId,
      idempotency_key: dto.idempotencyKey || null,
      experiment_type: 'BENCHMARK',
      evidence_classification: dto.evidenceClassification || null,
      name: dto.benchmarkName,
      status: allFailed
        ? 'FAILED'
        : anyFailed
        ? 'PARTIALLY_COMPLETED'
        : anyMock
        ? 'MOCK_COMPLETED'
        : 'COMPLETED',
      execution_mode: anyMock ? 'MOCK' : 'REAL',
      is_mock: anyMock,
      task_type: dto.taskType,
      rubric_version: dto.rubricVersion || 'rubric-v1',
      prompt_template_version: dto.promptTemplateVersion || 'default-v1',
      experiment_profile: profileSnapshot || validated.experiment_profile,
      dataset: {
        dataset_id: validated.dataset_id,
        export_name: validated.export_name,
        dataset_version: validated.dataset_version,
        freeze_status: validated.freeze_status,
        manifest_sha256: validated.manifest_sha256,
        test_split_sha256: validated.test_split_sha256,
        test_split_count: validated.test_split_count,
        evaluated_record_count: validated.evaluated_record_count,
        train_test_exact_overlap: validated.train_test_exact_overlap,
      },
      benchmark_config: {
        repetitions,
        warmup_runs: dto.warmupRuns ?? 0,
        concurrency: dto.concurrency ?? 1,
        timeout_seconds: dto.timeoutSeconds ?? 60,
        temperature: dto.temperature ?? 0.2,
        max_tokens: dto.maxTokens ?? 512,
        seed: dto.seed ?? null,
        measurement_methodology: 'FROZEN_TEST_SPLIT_PER_MODEL_ISOLATED',
      },
      model_ids: modelResults.map((m) => m.model_id),
      model_results: modelResults,
      base_vs_finetuned: baseVsFineTuned,
      progress_percent: 100,
      created_by: userId || null,
      created_at: startedAt,
      completed_at: new Date().toISOString(),
    };

    return this.persistAuditEntity(
      ENTITY_EXPERIMENT,
      benchmarkId,
      'STAGE4_BENCHMARK_COMPLETED',
      record,
      userId,
    );
  }

  // =========================================================================
  // Workstream H — Lightweight Human Expert Evaluation & Disagreement
  // =========================================================================

  async createExpertReview(dto: CreateExpertReviewDto, userId?: string) {
    if (!userId) {
      throw new BadRequestException('Authenticated human reviewer identity is required');
    }
    const dimEntries = Object.entries(dto.dimensionScores || {});
    if (dimEntries.length === 0) {
      throw new BadRequestException('At least one dimension score is required');
    }
    for (const [k, v] of dimEntries) {
      if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 100) {
        throw new BadRequestException(`Invalid dimension score for '${k}'`);
      }
    }

    const reviewId = `exp-rev-${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
    const reviewerRef = `REV-${createHash('sha256').update(userId).digest('hex').slice(0, 10)}`;
    const record = {
      id: reviewId,
      experiment_id: dto.experimentId,
      record_id: dto.recordId,
      model_slot: dto.modelSlot,
      blinded: Boolean(dto.blinded),
      reviewer_ref: reviewerRef,
      rubric_version: dto.rubricVersion,
      dimension_scores: dto.dimensionScores,
      overall_score: dto.overallScore,
      comments: dto.comments?.trim() || null,
      review_status: 'SUBMITTED',
      provenance: 'HUMAN_EXPERT',
      created_at: new Date().toISOString(),
    };

    return this.persistAuditEntity(
      ENTITY_EXPERT_REVIEW,
      reviewId,
      'STAGE4_EXPERT_REVIEW_SUBMITTED',
      record,
      userId,
    );
  }

  async listExpertReviews(experimentId?: string) {
    if (!this.prisma.auditLog?.findMany) {
      return {
        reviews: [],
        inter_rater_agreement: {
          status: 'UNAVAILABLE',
          paired_items: 0,
          reason: 'No human expert reviews recorded yet',
        },
      };
    }
    const logs = await this.prisma.auditLog.findMany({
      where: { entityName: ENTITY_EXPERT_REVIEW },
      orderBy: { createdAt: 'desc' },
    });
    const reviews = logs
      .map((l: any) => l.payloadDiff)
      .filter((r: any) => r && (!experimentId || r.experiment_id === experimentId));

    // Group by (experiment_id, record_id, model_slot) for genuine multi-reviewer agreement
    const groups = new Map<string, any[]>();
    for (const rev of reviews) {
      const key = `${rev.experiment_id}::${rev.record_id}::${rev.model_slot}`;
      const list = groups.get(key) || [];
      list.push(rev);
      groups.set(key, list);
    }

    const diffs: number[] = [];
    const disagreements: any[] = [];
    for (const [key, list] of groups.entries()) {
      const distinctReviewers = new Map<string, number>();
      for (const item of list) {
        if (!distinctReviewers.has(item.reviewer_ref)) {
          distinctReviewers.set(item.reviewer_ref, item.overall_score);
        }
      }
      if (distinctReviewers.size >= 2) {
        const scores = Array.from(distinctReviewers.values());
        const spread = Math.max(...scores) - Math.min(...scores);
        diffs.push(spread);
        if (spread > 1.0) {
          disagreements.push({
            item_key: key,
            reviewer_count: distinctReviewers.size,
            scores,
            spread: Number(spread.toFixed(4)),
          });
        }
      }
    }

    const agreement =
      diffs.length > 0
        ? {
            status: 'COMPUTED',
            paired_items: diffs.length,
            mean_score_spread: Number((diffs.reduce((a, b) => a + b, 0) / diffs.length).toFixed(4)),
            within_one_point_rate: Number(
              (diffs.filter((d) => d <= 1.0).length / diffs.length).toFixed(4),
            ),
            disagreements,
          }
        : {
            status: 'UNAVAILABLE',
            paired_items: 0,
            reason: 'Requires at least 2 distinct human reviewers on the same item to compute agreement',
            disagreements: [],
          };

    return { reviews, inter_rater_agreement: agreement };
  }

  // =========================================================================
  // Workstream O & P — Unified Experiment History, Comparison & Evidence Export
  // =========================================================================

  async listExperiments(filters: {
    type?: string;
    executionMode?: string;
    search?: string;
  }) {
    const [stage4, trainingJobs] = await Promise.all([
      this.findStage4Experiments(),
      this.prisma.trainingJob?.findMany
        ? this.prisma.trainingJob.findMany({
            include: { datasetExport: true, modelVersions: true },
            orderBy: { createdAt: 'desc' },
          })
        : Promise.resolve([]),
    ]);

    const mappedTraining = (trainingJobs || []).map((job: any) => {
      const hp = (job.hyperparameters || {}) as Record<string, any>;
      const em = (job.evalMetrics || {}) as Record<string, any>;
      const mode = em.execution_mode || hp.execution_mode || 'DRY_RUN';
      return {
        id: job.id,
        experiment_type: 'TRAINING',
        name: job.jobName,
        status: job.status,
        execution_mode: mode === 'DRY_RUN' ? 'MOCK' : 'REAL',
        is_mock: mode === 'DRY_RUN',
        experiment_profile: hp.experiment_metadata?.experiment_profile || null,
        dataset: job.datasetExport
          ? {
              dataset_id: job.datasetExport.id,
              export_name: job.datasetExport.exportName,
              dataset_version: (job.datasetExport.manifestSummary as any)?.dataset_version || 'LEGACY',
              manifest_sha256: (job.datasetExport.manifestSummary as any)?.manifest_sha256 || null,
            }
          : null,
        model_ids: [job.baseModel],
        effective_config: em.effective_config || hp,
        metrics_summary: {
          training_loss: em.training_loss ?? em.train_loss ?? null,
          eval_loss: em.eval_loss ?? em.final_eval_loss ?? null,
        },
        artifacts: (job.modelVersions || []).map((m: any) => ({
          id: m.id,
          name: m.name,
          version: m.version,
          artifact_uri: m.artifactUri,
          status: m.status,
        })),
        created_at: job.createdAt,
        completed_at: job.completedAt,
      };
    });

    const combined = [...stage4, ...mappedTraining].sort(
      (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime(),
    );

    return combined.filter((item) => {
      if (filters.type && item.experiment_type !== filters.type) return false;
      if (filters.executionMode && item.execution_mode !== filters.executionMode) return false;
      if (filters.search) {
        const needle = filters.search.toLowerCase();
        const hay = `${item.id} ${item.name} ${(item.model_ids || []).join(' ')} ${item.experiment_type}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }

  async getExperiment(id: string) {
    const stage4 = (await this.findStage4Experiments()).find((e) => e.id === id);
    if (stage4) return stage4;

    if (this.prisma.trainingJob?.findUnique) {
      const job = await this.prisma.trainingJob.findUnique({
        where: { id },
        include: { datasetExport: true, modelVersions: true },
      });
      if (job) {
        return {
          id: job.id,
          experiment_type: 'TRAINING',
          name: job.jobName,
          status: job.status,
          execution_mode:
            ((job.evalMetrics as any)?.execution_mode || (job.hyperparameters as any)?.execution_mode) ===
            'REAL_TRAINING'
              ? 'REAL'
              : 'MOCK',
          is_mock:
            ((job.evalMetrics as any)?.execution_mode || (job.hyperparameters as any)?.execution_mode) !==
            'REAL_TRAINING',
          hyperparameters: job.hyperparameters,
          eval_metrics: job.evalMetrics,
          dataset: job.datasetExport,
          artifacts: job.modelVersions,
          created_at: job.createdAt,
          completed_at: job.completedAt,
        };
      }
    }
    throw new NotFoundException(`Experiment '${id}' not found.`);
  }

  async compareExperiments(dto: CompareExperimentsDto) {
    const experiments = await Promise.all(dto.experimentIds.map((id) => this.getExperiment(id)));
    const modes = new Set(experiments.map((e) => e.execution_mode));
    const warnings: string[] = [];
    if (modes.size > 1) {
      warnings.push('Comparing MOCK and REAL experiments together; do not treat mock scores as real evidence.');
    }

    return {
      compared_count: experiments.length,
      warnings,
      experiments: experiments.map((exp: any) => ({
        id: exp.id,
        name: exp.name,
        experiment_type: exp.experiment_type,
        execution_mode: exp.execution_mode,
        is_mock: exp.is_mock,
        status: exp.status,
        dataset: exp.dataset || null,
        model_ids: exp.model_ids || [],
        quality_metrics: exp.quality_metrics || null,
        performance_metrics: exp.performance_metrics || null,
        model_results_summary: Array.isArray(exp.model_results)
          ? exp.model_results.map((mr: any) => ({
              label: mr.label,
              model_id: mr.model_id,
              model_variant: mr.model_variant,
              status: mr.status,
              mean_rubric_score: mr.quality_metrics?.mean_rubric_score ?? null,
              json_validity_rate: mr.quality_metrics?.json_validity_rate ?? null,
              mean_latency_ms: mr.performance_metrics?.mean_latency_ms ?? null,
            }))
          : null,
        created_at: exp.created_at,
      })),
    };
  }

  async exportExperimentEvidence(id: string, format: 'json' | 'jsonl' | 'csv' = 'json') {
    const experiment = await this.getExperiment(id);
    const { reviews, inter_rater_agreement } = await this.listExpertReviews(id);

    const evidenceBundle = {
      evidence_schema_version: '1.0.0',
      stage5_showcase_contract_version: '1.0.0',
      exported_at: new Date().toISOString(),
      provenance: {
        execution_mode: experiment.execution_mode,
        is_mock: Boolean(experiment.is_mock),
        notice: experiment.is_mock
          ? 'MOCK_EVIDENCE: Generated using offline mock providers; not real model research evidence.'
          : 'REAL_EXECUTION_EVIDENCE',
        credentials_excluded: true,
        pii_safeguards_applied: true,
      },
      experiment_id: experiment.id,
      experiment_type: experiment.experiment_type,
      name: experiment.name,
      status: experiment.status,
      task_type: experiment.task_type || null,
      rubric_version: experiment.rubric_version || null,
      experiment_profile: experiment.experiment_profile || null,
      dataset: experiment.dataset || null,
      model_ids: experiment.model_ids || [],
      configuration:
        experiment.benchmark_config ||
        experiment.model_config ||
        experiment.effective_config ||
        experiment.hyperparameters ||
        null,
      quality_metrics: experiment.quality_metrics || null,
      performance_metrics: experiment.performance_metrics || null,
      model_results: experiment.model_results || experiment.slot_results || null,
      base_vs_finetuned: experiment.base_vs_finetuned || null,
      record_results: experiment.record_results || null,
      expert_reviews: {
        count: reviews.length,
        provenance: 'HUMAN_EXPERT',
        inter_rater_agreement,
        reviews,
      },
      environment_metadata: {
        platform: 'InterviewX DataHub',
        node_version: process.version,
        default_base_model: DEFAULT_BASE_MODEL,
      },
    };

    if (format === 'json') {
      return {
        contentType: 'application/json; charset=utf-8',
        filename: `${experiment.id}-evidence.json`,
        body: JSON.stringify(evidenceBundle, null, 2),
        bundle: evidenceBundle,
      };
    }

    // Flatten per-record rows for JSONL / CSV
    const rows: Record<string, any>[] = [];
    if (Array.isArray(experiment.model_results)) {
      for (const mr of experiment.model_results) {
        for (const rr of mr.record_results || []) {
          rows.push({
            experiment_id: experiment.id,
            execution_mode: experiment.execution_mode,
            is_mock: Boolean(experiment.is_mock),
            model_id: mr.model_id,
            model_variant: mr.model_variant,
            record_id: rr.record_id,
            status: rr.status,
            json_valid: rr.json_valid,
            schema_compliant: rr.schema_compliant,
            extracted_score: rr.extracted_score,
            reference_score: rr.reference_score,
            absolute_error: rr.absolute_error,
            provenance: rr.provenance,
            error: rr.error || '',
          });
        }
      }
    } else if (Array.isArray(experiment.record_results)) {
      for (const rr of experiment.record_results) {
        rows.push({
          experiment_id: experiment.id,
          execution_mode: experiment.execution_mode,
          is_mock: Boolean(experiment.is_mock),
          model_id: (experiment.model_ids || [])[0] || '',
          record_id: rr.record_id,
          status: rr.status,
          json_valid: rr.json_valid,
          schema_compliant: rr.schema_compliant,
          extracted_score: rr.extracted_score,
          reference_score: rr.reference_score,
          absolute_error: rr.absolute_error,
          provenance: rr.provenance,
          error: rr.error || '',
        });
      }
    } else {
      rows.push({
        experiment_id: experiment.id,
        experiment_type: experiment.experiment_type,
        execution_mode: experiment.execution_mode,
        is_mock: Boolean(experiment.is_mock),
        status: experiment.status,
        model_ids: (experiment.model_ids || []).join(';'),
      });
    }

    if (format === 'jsonl') {
      return {
        contentType: 'application/x-ndjson; charset=utf-8',
        filename: `${experiment.id}-evidence.jsonl`,
        body: rows.map((r) => JSON.stringify(r)).join('\n'),
        bundle: evidenceBundle,
      };
    }

    const headerSet = new Set<string>();
    for (const row of rows) {
      for (const key of Object.keys(row)) {
        headerSet.add(key);
      }
    }
    const headers = Array.from(headerSet);
    const csvEscape = (v: any) => {
      const s = v === null || v === undefined ? '' : String(v);
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csvLines = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => csvEscape(r[h])).join(',')),
    ];
    return {
      contentType: 'text/csv; charset=utf-8',
      filename: `${experiment.id}-evidence.csv`,
      body: csvLines.join('\n'),
      bundle: evidenceBundle,
    };
  }
}
