import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash, randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { EvaluationService } from '../evaluation/evaluation.service';
import {
  MODEL_COMPATIBILITY_REGISTRY,
  SUPPORTED_GPU_MODELS,
  normalizeBaseModel,
} from '../training/supported-models';
import {
  STAGE5_METRIC_CALCULATION_VERSION,
  SUPPORTED_STAGE5_CONTRACT_VERSION,
  buildDeterministicReportEnvelope,
  escapeHtml,
  sanitizeCsvCell,
  stripSensitiveFields,
  validateEvidenceBundle,
} from './evidence-adapter';
import {
  GenerateReportDto,
  SaveResearchFindingDto,
  ShowcaseFilterQueryDto,
} from './dto/showcase.dto';

const ENTITY_RESEARCH_FINDING = 'Stage5ResearchFinding';

@Injectable()
export class ShowcaseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly evaluationService: EvaluationService,
  ) {}

  private inferModelFamily(modelId: string): string {
    const normalized = normalizeBaseModel(modelId || '');
    if (MODEL_COMPATIBILITY_REGISTRY[normalized]) {
      return MODEL_COMPATIBILITY_REGISTRY[normalized].family;
    }
    const lower = normalized.toLowerCase();
    if (lower.includes('typhoon') || lower.includes('llama')) return 'llama-3.1';
    if (lower.includes('gemma-3') || lower.includes('gemma3')) return 'gemma-3';
    if (lower.includes('gemma')) return 'gemma-2';
    if (lower.includes('qwen')) return 'qwen-2.5';
    return 'other';
  }

  private filterExperimentsByMode(
    experiments: any[],
    mode: 'real' | 'demo',
    query?: ShowcaseFilterQueryDto,
  ) {
    return experiments.filter((exp) => {
      const isMock = Boolean(exp.is_mock) || exp.execution_mode === 'MOCK';
      if (mode === 'real' && isMock) return false;
      if (query?.experimentType && exp.experiment_type !== query.experimentType) return false;
      if (query?.profileId && exp.experiment_profile?.profile?.id !== query.profileId) return false;
      if (query?.datasetVersion && exp.dataset?.dataset_version !== query.datasetVersion) return false;
      if (query?.language && exp.experiment_profile?.profile?.language !== query.language) return false;
      if (query?.modelFamily) {
        const families = (exp.model_ids || []).map((m: string) => this.inferModelFamily(m));
        if (!families.includes(query.modelFamily)) return false;
      }
      return true;
    });
  }

  // =========================================================================
  // Workstream A, B, C — Research Overview Dashboard (Read-Only Aggregation)
  // =========================================================================

  async getResearchOverview(query: ShowcaseFilterQueryDto = {}) {
    const mode: 'real' | 'demo' = query.mode === 'demo' ? 'demo' : 'real';
    const retrievedAt = new Date().toISOString();

    const [
      allExports,
      allTrainingJobs,
      allModels,
      allExperiments,
      expertPayload,
      syntheticCount,
      authenticCount,
      findings,
    ] = await Promise.all([
      this.prisma.datasetExport?.findMany ? this.prisma.datasetExport.findMany({ orderBy: { createdAt: 'desc' } }) : Promise.resolve([]),
      this.prisma.trainingJob?.findMany ? this.prisma.trainingJob.findMany({ orderBy: { createdAt: 'desc' } }) : Promise.resolve([]),
      this.prisma.modelVersion?.findMany ? this.prisma.modelVersion.findMany({ orderBy: { createdAt: 'desc' } }) : Promise.resolve([]),
      this.evaluationService.listExperiments({}),
      this.evaluationService.listExpertReviews(),
      this.prisma.datasetRecord?.count ? this.prisma.datasetRecord.count({ where: { isSynthetic: true } }).catch(() => 0) : Promise.resolve(0),
      this.prisma.authenticDatasetRecord?.count ? this.prisma.authenticDatasetRecord.count().catch(() => 0) : Promise.resolve(0),
      this.listResearchFindings(),
    ]);

    const profileIds = new Set<string>();
    for (const exp of allExports as any[]) {
      const pid = exp.manifestSummary?.experiment_profile?.profile?.id;
      if (pid) profileIds.add(pid);
    }
    for (const exp of allExperiments) {
      const pid = exp.experiment_profile?.profile?.id;
      if (pid) profileIds.add(pid);
    }

    const frozenExports = (allExports as any[]).filter(
      (e) => e.status === 'COMPLETED' && e.manifestSummary?.freeze_status === 'FROZEN',
    );

    const completedRealTraining = (allTrainingJobs as any[]).filter((j) => {
      const em = (j.evalMetrics || {}) as Record<string, any>;
      const hp = (j.hyperparameters || {}) as Record<string, any>;
      const execMode = em.execution_mode || hp.execution_mode;
      return j.status === 'COMPLETED' && execMode === 'REAL_TRAINING' && Boolean(j.checkpointUri);
    });

    const filteredExps = this.filterExperimentsByMode(allExperiments, mode, query);
    const realEvals = allExperiments.filter((e) => e.experiment_type === 'EVALUATION' && !e.is_mock && e.status === 'COMPLETED');
    const mockEvals = allExperiments.filter((e) => e.experiment_type === 'EVALUATION' && e.is_mock);
    const realBenchmarks = allExperiments.filter((e) => e.experiment_type === 'BENCHMARK' && !e.is_mock && e.status === 'COMPLETED');
    const mockBenchmarks = allExperiments.filter((e) => e.experiment_type === 'BENCHMARK' && e.is_mock);

    const verifiedRealExperiments = allExperiments.filter(
      (e) => !e.is_mock && e.status === 'COMPLETED' && Boolean(e.dataset?.manifest_sha256),
    );

    const families = Array.from(
      new Set(SUPPORTED_GPU_MODELS.map((m) => this.inferModelFamily(m.id))),
    );

    return {
      contract_version: SUPPORTED_STAGE5_CONTRACT_VERSION,
      presentation_mode: mode,
      mode_notice:
        mode === 'demo'
          ? 'DEMONSTRATION FIXTURE MODE: Includes clearly labeled mock experiments. Mock results are NOT verified scientific findings.'
          : 'REAL EVIDENCE MODE: Excludes mock execution experiments from verified scientific summaries.',
      data_freshness: {
        retrieved_at: retrievedAt,
        source: 'STORED_EVIDENCE_READ_ONLY',
        live_monitoring: false,
      },
      summary: {
        experiment_profiles_count: profileIds.size,
        total_dataset_records: syntheticCount + authenticCount,
        authentic_records_count: authenticCount,
        synthetic_records_count: syntheticCount,
        frozen_dataset_versions_count: frozenExports.length,
        supported_model_families_count: families.length,
        supported_model_families: families,
        registered_base_models_count: SUPPORTED_GPU_MODELS.length,
        completed_real_training_runs: completedRealTraining.length,
        trained_artifacts_count: (allModels as any[]).length,
        completed_real_evaluations: realEvals.length,
        mock_evaluations_count: mockEvals.length,
        completed_real_benchmarks: realBenchmarks.length,
        mock_benchmarks_count: mockBenchmarks.length,
        verified_real_experiments_count: verifiedRealExperiments.length,
        human_expert_reviews_count: expertPayload.reviews.length,
        researcher_findings_count: findings.length,
      },
      available_filters: {
        profiles: Array.from(profileIds).sort(),
        model_families: families,
        dataset_versions: Array.from(
          new Set((allExports as any[]).map((e) => e.manifestSummary?.dataset_version || 'LEGACY')),
        ),
      },
      experiments_in_view_count: filteredExps.length,
      recent_experiments: filteredExps.slice(0, query.limit ?? 10).map((e) => ({
        id: e.id,
        name: e.name,
        experiment_type: e.experiment_type,
        status: e.status,
        execution_mode: e.execution_mode,
        is_mock: Boolean(e.is_mock),
        verification_status: e.is_mock
          ? 'MOCK_UNVERIFIED'
          : e.status === 'COMPLETED' && e.dataset?.manifest_sha256
          ? 'VERIFIED_REAL_EVIDENCE'
          : e.status === 'FAILED'
          ? 'FAILED_OR_INVALID'
          : 'REAL_UNVERIFIED',
        model_ids: e.model_ids || [],
        dataset_version: e.dataset?.dataset_version || null,
        created_at: e.created_at,
      })),
    };
  }

  // =========================================================================
  // Workstream D — Dataset Showcase (Provenance, Actual Frozen Splits, Zero PII)
  // =========================================================================

  async getDatasetShowcase(query: ShowcaseFilterQueryDto = {}) {
    const exports = this.prisma.datasetExport?.findMany
      ? await this.prisma.datasetExport.findMany({ orderBy: { createdAt: 'desc' } })
      : [];

    const items = (exports as any[])
      .map((exp) => {
        const summary = (exp.manifestSummary || {}) as Record<string, any>;
        const splits = summary.splits || {};
        const train =
          typeof splits.train === 'number' ? splits.train : summary.datasetSplits?.train?.count ?? 0;
        const val =
          typeof splits.val === 'number' ? splits.val : summary.datasetSplits?.validation?.count ?? 0;
        const test =
          typeof splits.test === 'number' ? splits.test : summary.datasetSplits?.test?.count ?? 0;
        const total = train + val + test || exp.recordCount || 0;
        const synthetic = summary.syntheticRecords ?? null;
        const realAuth = summary.realAuthorizedRecords ?? null;
        const profile = summary.experiment_profile?.profile || null;
        const criteria = (exp.filterCriteria || {}) as Record<string, any>;

        return {
          id: exp.id,
          export_name: exp.exportName,
          export_format: exp.exportFormat,
          dataset_version: summary.dataset_version || 'LEGACY',
          freeze_status: summary.freeze_status || 'UNAVAILABLE',
          dvc_hash: exp.dvcHash || null,
          manifest_sha256: summary.manifest_sha256 || null,
          experiment_profile: profile
            ? {
                id: profile.id,
                version: profile.version,
                target_role: profile.targetRole,
                experience_level: profile.experienceLevel,
                language: profile.language,
                rubric_version: profile.rubricVersion,
                sha256: summary.experiment_profile?.sha256 || null,
              }
            : null,
          classification:
            realAuth && realAuth > 0 && synthetic && synthetic > 0
              ? 'MIXED_AUTHORIZED_AND_SYNTHETIC'
              : realAuth && realAuth > 0
              ? 'AUTHENTIC_AUTHORIZED'
              : 'SYNTHETIC',
          track: criteria.track || 'TRACK_A_COMMERCIAL_SAFE',
          license_policy: 'ZERO_PII_APPROVED_INTERNAL',
          composition: {
            total_records: total,
            synthetic_records: synthetic,
            authentic_authorized_records: realAuth,
          },
          splits: {
            train,
            val,
            test,
            actual_ratios:
              total > 0
                ? {
                    train_pct: Number(((train / total) * 100).toFixed(1)),
                    val_pct: Number(((val / total) * 100).toFixed(1)),
                    test_pct: Number(((test / total) * 100).toFixed(1)),
                  }
                : null,
          },
          leakage_audit: summary.leakage_audit || null,
          profile_validation: summary.profile_validation
            ? {
                eligible: summary.profile_validation.eligible,
                excluded_count: summary.profile_validation.excluded?.length ?? 0,
              }
            : null,
          pii_redacted: true,
          created_at: exp.createdAt,
        };
      })
      .filter((item) => {
        if (query.profileId && item.experiment_profile?.id !== query.profileId) return false;
        if (query.datasetVersion && item.dataset_version !== query.datasetVersion) return false;
        if (query.language && item.experiment_profile?.language !== query.language) return false;
        return true;
      });

    return {
      retrieved_at: new Date().toISOString(),
      total_datasets: items.length,
      frozen_count: items.filter((i) => i.freeze_status === 'FROZEN').length,
      split_explanation: {
        train: 'Used exclusively for QLoRA fine-tuning optimization.',
        val: 'Held-out validation split monitored during training epochs for overfitting diagnostics.',
        test: 'Strictly isolated held-out split reserved for Stage 4/5 formal evaluation and benchmarking.',
      },
      datasets: items,
    };
  }

  // =========================================================================
  // Workstream E & F — Training Showcase & Diagnostics (Actual Loss Steps Only)
  // =========================================================================

  async getTrainingShowcase(query: ShowcaseFilterQueryDto = {}) {
    const mode: 'real' | 'demo' = query.mode === 'demo' ? 'demo' : 'real';
    const jobs = this.prisma.trainingJob?.findMany
      ? await this.prisma.trainingJob.findMany({
          include: { datasetExport: true, modelVersions: true },
          orderBy: { createdAt: 'desc' },
        })
      : [];

    const mapped = (jobs as any[])
      .map((job) => {
        const hp = (job.hyperparameters || {}) as Record<string, any>;
        const em = (job.evalMetrics || {}) as Record<string, any>;
        const eff = em.effective_config || em.raw_sync_metadata?.effective_config || null;
        const rawMode = em.execution_mode || hp.execution_mode || 'DRY_RUN';
        const isMock = rawMode !== 'REAL_TRAINING';
        const steps = Array.isArray(em.training_steps)
          ? em.training_steps
          : Array.isArray(em.raw_sync_metadata?.training_steps)
          ? em.raw_sync_metadata.training_steps
          : [];

        const durationSec =
          job.startedAt && job.completedAt
            ? Math.max(
                0,
                Math.round(
                  (new Date(job.completedAt).getTime() - new Date(job.startedAt).getTime()) / 1000,
                ),
              )
            : null;

        return {
          id: job.id,
          job_name: job.jobName,
          status: job.status,
          execution_mode: isMock ? 'MOCK' : 'REAL',
          raw_execution_mode: rawMode,
          is_mock: isMock,
          base_model: job.baseModel,
          model_family: this.inferModelFamily(job.baseModel),
          method: job.method,
          experiment_profile: hp.experiment_metadata?.experiment_profile || null,
          dataset: job.datasetExport
            ? {
                id: job.datasetExport.id,
                export_name: job.datasetExport.exportName,
                dataset_version: (job.datasetExport.manifestSummary as any)?.dataset_version || 'LEGACY',
                manifest_sha256: (job.datasetExport.manifestSummary as any)?.manifest_sha256 || null,
                train_count: (job.datasetExport.manifestSummary as any)?.splits?.train ?? null,
                val_count: (job.datasetExport.manifestSummary as any)?.splits?.val ?? null,
              }
            : null,
          revisions: {
            model_revision: eff?.model_revision ?? hp.model_revision ?? null,
            tokenizer_revision: eff?.tokenizer_revision ?? hp.tokenizer_revision ?? null,
            revision_status: eff?.revision_status || (hp.model_revision && hp.tokenizer_revision ? 'PINNED' : 'UNPINNED'),
          },
          configuration: {
            epochs: eff?.epochs ?? hp.epochs ?? null,
            learning_rate: eff?.learning_rate ?? hp.learning_rate ?? null,
            batch_size: eff?.batch_size ?? hp.batch_size ?? null,
            gradient_accumulation_steps: eff?.gradient_accumulation_steps ?? hp.gradient_accumulation_steps ?? null,
            max_seq_length: eff?.max_seq_length ?? hp.max_seq_length ?? null,
            lora_r: eff?.lora_r ?? hp.lora_r ?? null,
            lora_alpha: eff?.lora_alpha ?? hp.lora_alpha ?? null,
            lora_dropout: eff?.effective_lora_dropout ?? hp.lora_dropout ?? null,
            target_modules: eff?.target_modules ?? hp.target_modules ?? null,
            quantization: eff?.quantization ?? hp.quantization ?? null,
            optimizer: eff?.optim ?? null,
            scheduler: eff?.lr_scheduler_type ?? null,
            seed: eff?.seed ?? hp.seed ?? null,
          },
          environment: {
            gpu_model: eff?.gpu_name ?? null,
            precision: eff?.precision ?? null,
            runtime_versions: eff?.runtime_versions ?? null,
          },
          diagnostics: {
            training_loss: em.training_loss ?? em.train_loss ?? null,
            eval_loss: em.eval_loss ?? em.final_eval_loss ?? null,
            duration_seconds: durationSec,
            training_steps: steps,
            axis_note: 'Recorded per training step / epoch without interpolation. Training loss is a training diagnostic only, not proof of interview evaluation quality.',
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
      })
      .filter((j) => {
        if (mode === 'real' && j.is_mock) return false;
        if (query.modelFamily && j.model_family !== query.modelFamily) return false;
        if (query.profileId && j.experiment_profile?.profile?.id !== query.profileId) return false;
        return true;
      });

    return {
      retrieved_at: new Date().toISOString(),
      presentation_mode: mode,
      total_runs: mapped.length,
      training_runs: mapped,
    };
  }

  // =========================================================================
  // Workstream G — Model Showcase (Strict Separation of Base / Artifact / Evaluated)
  // =========================================================================

  async getModelShowcase(query: ShowcaseFilterQueryDto = {}) {
    const [versions, experiments] = await Promise.all([
      this.prisma.modelVersion?.findMany
        ? this.prisma.modelVersion.findMany({
            include: { trainingJob: true },
            orderBy: { createdAt: 'desc' },
          })
        : Promise.resolve([]),
      this.evaluationService.listExperiments({}),
    ]);

    const evaluatedModelIds = new Set<string>();
    const benchmarkedModelIds = new Set<string>();
    for (const exp of experiments) {
      if (exp.is_mock) continue;
      if (exp.experiment_type === 'EVALUATION') {
        (exp.model_ids || []).forEach((id: string) => evaluatedModelIds.add(id));
      }
      if (exp.experiment_type === 'BENCHMARK') {
        (exp.model_ids || []).forEach((id: string) => benchmarkedModelIds.add(id));
      }
    }

    const baseModels = SUPPORTED_GPU_MODELS.map((m) => {
      const compat = MODEL_COMPATIBILITY_REGISTRY[m.id] || null;
      return {
        id: m.id,
        label: m.label,
        family: compat?.family || this.inferModelFamily(m.id),
        chat_template: compat?.chat_template || null,
        min_vram: m.min_vram,
        variant: 'base',
        status_category: 'SUPPORTED_BASE_MODEL',
        validation_status: compat?.validation_status || 'CPU_CONTRACT_ONLY',
        revision_status: compat?.revision_status || 'UNPINNED',
        real_evaluated: evaluatedModelIds.has(m.id),
        real_benchmarked: benchmarkedModelIds.has(m.id),
      };
    }).filter((m) => !query.modelFamily || m.family === query.modelFamily);

    const trainedArtifacts = (versions as any[])
      .map((v) => {
        const uri = String(v.artifactUri || '');
        const durable = /^(?:(?:s3|minio):\/\/)?(?:dataset-exports|model-artifacts|model-checkpoints|checkpoints)\//.test(uri);
        const pkg = (v.evaluationMetrics as any)?.artifact_package || (v.trainingJob?.evalMetrics as any)?.artifact_package || null;
        const isGguf = uri.toLowerCase().endsWith('.gguf');
        return {
          id: v.id,
          name: v.name,
          version: v.version,
          base_model: v.baseModel,
          family: this.inferModelFamily(v.baseModel),
          architecture: v.architecture,
          artifact_uri: uri,
          artifact_format: isGguf ? 'GGUF' : uri.includes('lora-adapter') || uri.endsWith('.safetensors') ? 'LORA_SAFETENSORS' : 'OTHER',
          ollama_runnable_status: isGguf ? 'REQUIRES_MODELFILE_IMPORT' : 'NOT_DIRECTLY_RUNNABLE_BY_OLLAMA',
          durable_storage: durable,
          manifest_sha256: pkg?.manifest_sha256 || null,
          registry_status: v.status,
          benchmark_score: v.benchmarkScore ?? null,
          pii_scan_passed: Boolean(v.piiScanPassed),
          training_job_id: v.trainingJobId || null,
          created_at: v.createdAt,
        };
      })
      .filter((a) => !query.modelFamily || a.family === query.modelFamily);

    return {
      retrieved_at: new Date().toISOString(),
      supported_base_models: baseModels,
      trained_artifacts: trainedArtifacts,
    };
  }

  // =========================================================================
  // Workstream H, I, J, K, L — Benchmark, Evaluation & Base vs FT Showcase
  // =========================================================================

  async getBenchmarkShowcase(query: ShowcaseFilterQueryDto = {}) {
    const mode: 'real' | 'demo' = query.mode === 'demo' ? 'demo' : 'real';
    const [allExperiments, expertPayload] = await Promise.all([
      this.evaluationService.listExperiments({}),
      this.evaluationService.listExpertReviews(),
    ]);

    const filtered = this.filterExperimentsByMode(allExperiments, mode, query);
    const benchmarks = filtered.filter((e) => e.experiment_type === 'BENCHMARK');
    const comparisons = filtered.filter((e) => e.experiment_type === 'COMPARISON');
    const evaluations = filtered.filter((e) => e.experiment_type === 'EVALUATION');

    // Optional single-metric ranking within the most recent selected benchmark run (NEVER combines incompatible runs!)
    const rankMetric = query.rankMetric || 'mean_rubric_score';
    const primaryBenchmark = benchmarks[0] || null;
    const comparableLeaderboard =
      primaryBenchmark && Array.isArray(primaryBenchmark.model_results)
        ? [...primaryBenchmark.model_results]
            .map((mr: any) => {
              const val =
                rankMetric === 'mean_latency_ms'
                  ? mr.performance_metrics?.mean_latency_ms ?? null
                  : rankMetric === 'json_validity_rate'
                  ? mr.quality_metrics?.json_validity_rate ?? null
                  : mr.quality_metrics?.mean_rubric_score ?? null;
              return {
                label: mr.label,
                model_id: mr.model_id,
                model_variant: mr.model_variant,
                model_family: this.inferModelFamily(mr.model_id),
                status: mr.status,
                is_mock: Boolean(mr.is_mock),
                sample_count: mr.quality_metrics?.sample_count ?? 0,
                selected_metric: rankMetric,
                selected_metric_value: val,
                quality_metrics: mr.quality_metrics,
                performance_metrics: mr.performance_metrics,
              };
            })
            .sort((a, b) => {
              if (a.selected_metric_value === null) return 1;
              if (b.selected_metric_value === null) return -1;
              return rankMetric === 'mean_latency_ms'
                ? a.selected_metric_value - b.selected_metric_value
                : b.selected_metric_value - a.selected_metric_value;
            })
        : [];

    return {
      retrieved_at: new Date().toISOString(),
      presentation_mode: mode,
      ranking_policy: {
        metric: rankMetric,
        scope: primaryBenchmark ? `Single comparable benchmark run: ${primaryBenchmark.id}` : 'No comparable benchmark run available in current mode',
        note: 'Models are never ranked across incompatible datasets or mixed real/mock runs. No composite score is invented.',
      },
      comparable_leaderboard: comparableLeaderboard,
      benchmarks: benchmarks.slice(0, query.limit ?? 10),
      comparisons: comparisons.slice(0, query.limit ?? 10),
      evaluations: evaluations.slice(0, query.limit ?? 10),
      expert_evidence: {
        total_reviews: expertPayload.reviews.length,
        distinct_reviewers: new Set(expertPayload.reviews.map((r: any) => r.reviewer_ref)).size,
        inter_rater_agreement: expertPayload.inter_rater_agreement,
        reviews: expertPayload.reviews.slice(0, 20),
      },
    };
  }

  // =========================================================================
  // Workstream N — Experiment Detail & Reproducibility Verification
  // =========================================================================

  async getExperimentReproducibilityDetail(id: string) {
    const exported = await this.evaluationService.exportExperimentEvidence(id, 'json');
    const sanitizedBundle = stripSensitiveFields(exported.bundle);
    const validation = validateEvidenceBundle(sanitizedBundle);

    return {
      experiment_id: id,
      evidence_validation: validation,
      evidence_bundle: sanitizedBundle,
      integrity: buildDeterministicReportEnvelope(sanitizedBundle).integrity,
    };
  }

  // =========================================================================
  // Workstream M — Researcher-Authored Findings (Separated from Calculated Metrics)
  // =========================================================================

  async saveResearchFinding(dto: SaveResearchFindingDto, userId?: string) {
    if (!userId) {
      throw new BadRequestException('Authenticated researcher identity is required');
    }
    const id = `finding-${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const record = {
      id,
      title: dto.title.trim(),
      objective: dto.objective.trim(),
      methodology: dto.methodology.trim(),
      interpretation: dto.interpretation.trim(),
      limitations: dto.limitations.trim(),
      experiment_ids: dto.experimentIds || [],
      evidence_references: dto.evidenceReferences || [],
      author_ref: `AUTH-${createHash('sha256').update(userId).digest('hex').slice(0, 10)}`,
      provenance: 'RESEARCHER_AUTHORED_INTERPRETATION',
      created_at: now,
      updated_at: now,
    };
    if (this.prisma.auditLog?.create) {
      await this.prisma.auditLog.create({
        data: {
          userId,
          action: 'STAGE5_RESEARCH_FINDING_SAVED',
          entityName: ENTITY_RESEARCH_FINDING,
          entityId: id,
          ipAddress: '127.0.0.1',
          payloadDiff: record as any,
        },
      });
    }
    return record;
  }

  async listResearchFindings(): Promise<Record<string, any>[]> {
    if (!this.prisma.auditLog?.findMany) return [];
    const logs = await this.prisma.auditLog.findMany({
      where: { entityName: ENTITY_RESEARCH_FINDING },
      orderBy: { createdAt: 'desc' },
    });
    return logs.map((l: any) => l.payloadDiff).filter(Boolean);
  }

  // =========================================================================
  // Workstream O & P — Committee Demonstration Mode Read-Only Package
  // =========================================================================

  async getCommitteeDemoPackage(mode: 'real' | 'demo' = 'real') {
    const [overview, datasets, training, models, benchmarkData, findings] = await Promise.all([
      this.getResearchOverview({ mode }),
      this.getDatasetShowcase({}),
      this.getTrainingShowcase({ mode }),
      this.getModelShowcase({}),
      this.getBenchmarkShowcase({ mode }),
      this.listResearchFindings(),
    ]);

    return {
      contract_version: SUPPORTED_STAGE5_CONTRACT_VERSION,
      presentation_mode: mode,
      mode_banner:
        mode === 'demo'
          ? 'DEMONSTRATION FIXTURE MODE — CONTAINS MOCK EXECUTION RESULTS (NOT VERIFIED SCIENTIFIC EVIDENCE)'
          : 'REAL EVIDENCE MODE — VERIFIED STORED EVIDENCE ONLY (NO MOCK RESULTS IN SCIENTIFIC CONCLUSIONS)',
      read_only: true,
      retrieved_at: overview.data_freshness.retrieved_at,
      sections: {
        overview,
        datasets,
        training,
        models,
        benchmarks: benchmarkData,
        findings,
      },
    };
  }

  // =========================================================================
  // Workstream Q & R — Research Reports & Integrity-Hashed Export (JSON/JSONL/CSV/HTML)
  // =========================================================================

  async generateResearchReport(dto: GenerateReportDto = {}) {
    const mode: 'real' | 'demo' = dto.mode === 'demo' ? 'demo' : 'real';
    const format = dto.format || 'json';

    const allExperiments = await this.evaluationService.listExperiments({});
    const targetIds =
      dto.experimentIds && dto.experimentIds.length > 0
        ? dto.experimentIds
        : this.filterExperimentsByMode(allExperiments, mode)
            .slice(0, 10)
            .map((e) => e.id);

    const bundles: any[] = [];
    for (const expId of targetIds) {
      try {
        const expOut = await this.evaluationService.exportExperimentEvidence(expId, 'json');
        const sanitized = stripSensitiveFields(expOut.bundle);
        const validation = validateEvidenceBundle(sanitized);
        if (mode === 'real' && validation.execution_classification !== 'REAL_EXECUTION') {
          continue;
        }
        bundles.push({ bundle: sanitized, validation });
      } catch (err) {
        if (dto.experimentIds?.length) {
          throw new NotFoundException(`Experiment '${expId}' not found for report generation.`);
        }
      }
    }

    const allFindings = await this.listResearchFindings();
    const selectedFindings =
      dto.includeFindingIds && dto.includeFindingIds.length > 0
        ? allFindings.filter((f) => dto.includeFindingIds!.includes(f.id))
        : allFindings.slice(0, 10);

    const containsMock =
      mode === 'demo' ||
      bundles.some((b) => b.validation.execution_classification !== 'REAL_EXECUTION');

    const reportId = `report-${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
    const reportPayload = {
      report_id: reportId,
      title: dto.title?.trim() || 'InterviewX DataHub Research Evidence Report',
      stage5_showcase_contract_version: SUPPORTED_STAGE5_CONTRACT_VERSION,
      metric_calculation_version: STAGE5_METRIC_CALCULATION_VERSION,
      generated_at: new Date().toISOString(),
      presentation_mode: mode,
      evidence_classification_banner: containsMock
        ? 'DEMONSTRATION_MATERIAL_CONTAINS_MOCK_EVIDENCE'
        : bundles.length > 0
        ? 'REAL_EXECUTION_EVIDENCE_REPORT'
        : 'NO_VERIFIED_REAL_EXPERIMENTS_AVAILABLE',
      credentials_excluded: true,
      pii_safeguards_applied: true,
      experiment_count: bundles.length,
      experiments: bundles,
      researcher_findings: selectedFindings,
    };

    const envelope = buildDeterministicReportEnvelope(reportPayload);

    if (format === 'json') {
      return {
        contentType: 'application/json; charset=utf-8',
        filename: `${reportId}.json`,
        body: JSON.stringify(envelope, null, 2),
        envelope,
      };
    }

    const flatRows = bundles.map(({ bundle, validation }) => ({
      report_id: reportId,
      report_payload_sha256: envelope.integrity.payload_sha256,
      experiment_id: bundle.experiment_id,
      experiment_type: bundle.experiment_type,
      name: bundle.name,
      execution_classification: validation.execution_classification,
      verification_status: validation.verification_status,
      status: bundle.status,
      dataset_version: bundle.dataset?.dataset_version ?? 'UNAVAILABLE',
      manifest_sha256: bundle.dataset?.manifest_sha256 ?? 'UNAVAILABLE',
      rubric_version: bundle.rubric_version ?? 'UNAVAILABLE',
      models: (bundle.model_ids || []).join('; '),
      mean_rubric_score: bundle.quality_metrics?.mean_rubric_score ?? 'UNAVAILABLE',
      json_validity_rate: bundle.quality_metrics?.json_validity_rate ?? 'UNAVAILABLE',
      mean_latency_ms: bundle.performance_metrics?.mean_latency_ms ?? 'UNAVAILABLE',
      expert_reviews_count: bundle.expert_reviews?.count ?? 0,
    }));

    if (format === 'jsonl') {
      return {
        contentType: 'application/x-ndjson; charset=utf-8',
        filename: `${reportId}.jsonl`,
        body: flatRows.map((r) => JSON.stringify(r)).join('\n'),
        envelope,
      };
    }

    if (format === 'csv') {
      const headers = [
        'report_id',
        'report_payload_sha256',
        'experiment_id',
        'experiment_type',
        'name',
        'execution_classification',
        'verification_status',
        'status',
        'dataset_version',
        'manifest_sha256',
        'rubric_version',
        'models',
        'mean_rubric_score',
        'json_validity_rate',
        'mean_latency_ms',
        'expert_reviews_count',
      ];
      const lines = [
        headers.join(','),
        ...flatRows.map((row) => headers.map((h) => sanitizeCsvCell((row as any)[h])).join(',')),
      ];
      return {
        contentType: 'text/csv; charset=utf-8',
        filename: `${reportId}.csv`,
        body: lines.join('\n'),
        envelope,
      };
    }

    // Print-friendly sanitized HTML report (strict XSS escaping on every field)
    const rowsHtml = flatRows
      .map(
        (r) =>
          `<tr><td>${escapeHtml(r.experiment_id)}</td><td>${escapeHtml(r.name)}</td><td>${escapeHtml(r.experiment_type)}</td><td>${escapeHtml(r.execution_classification)}</td><td>${escapeHtml(r.verification_status)}</td><td>${escapeHtml(r.dataset_version)}</td><td>${escapeHtml(r.mean_rubric_score)}</td><td>${escapeHtml(r.mean_latency_ms)}</td></tr>`,
      )
      .join('');
    const findingsHtml = selectedFindings
      .map(
        (f) =>
          `<section><h3>${escapeHtml(f.title)}</h3><p><strong>Author:</strong> ${escapeHtml(f.author_ref)} (${escapeHtml(f.provenance)})</p><p><strong>Interpretation:</strong> ${escapeHtml(f.interpretation)}</p><p><strong>Limitations:</strong> ${escapeHtml(f.limitations)}</p></section>`,
      )
      .join('');

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(reportPayload.title)}</title>
<style>
  body { font-family: system-ui, sans-serif; color: #0f172a; margin: 2rem; line-height: 1.5; }
  .banner { padding: 0.75rem 1rem; border-radius: 8px; font-weight: 700; margin-bottom: 1.25rem; border: 1px solid #cbd5e1; background: ${containsMock ? '#fef3c7' : '#ecfdf5'}; }
  table { border-collapse: collapse; width: 100%; font-size: 12px; margin-top: 1rem; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
  th { background: #f8fafc; }
  code { font-family: monospace; font-size: 11px; }
</style>
</head>
<body>
  <div class="banner">${escapeHtml(reportPayload.evidence_classification_banner)}</div>
  <h1>${escapeHtml(reportPayload.title)}</h1>
  <p>Report ID: <code>${escapeHtml(reportId)}</code> | Contract: <code>${escapeHtml(SUPPORTED_STAGE5_CONTRACT_VERSION)}</code> | Generated: ${escapeHtml(reportPayload.generated_at)}</p>
  <p>Payload SHA-256: <code>${escapeHtml(envelope.integrity.payload_sha256)}</code></p>
  <h2>Experiments Included (${flatRows.length})</h2>
  ${flatRows.length === 0 ? '<p>No eligible experiments available in the selected mode.</p>' : `<table><thead><tr><th>ID</th><th>Name</th><th>Type</th><th>Execution</th><th>Verification</th><th>Dataset</th><th>Mean Score</th><th>Mean Latency (ms)</th></tr></thead><tbody>${rowsHtml}</tbody></table>`}
  <h2>Researcher-Authored Findings (${selectedFindings.length})</h2>
  ${selectedFindings.length === 0 ? '<p>No researcher-authored findings recorded.</p>' : findingsHtml}
</body>
</html>`;

    return {
      contentType: 'text/html; charset=utf-8',
      filename: `${reportId}.html`,
      body: html,
      envelope,
    };
  }
}
