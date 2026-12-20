import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AuthenticRecordReviewStatus,
  AuthenticSyncJobStatus,
  AuthenticTrack,
  AuthenticVersionStatus,
  JobStatus,
  Prisma,
  UserRole,
} from '@prisma/client';
import * as crypto from 'crypto';
import * as fs from 'fs';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticBucket, AuthenticStorageService } from '../storage/authentic-storage.service';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { AuthenticRecordRepository, IndexAuthenticRecordInput } from './authentic-record.repository';
import { AuthenticVersionManagerService } from './authentic-version-manager.service';

export interface SyncSourceFileSpec {
  sourceId: string;
  fileFormat: 'CSV' | 'JSON' | 'JSONL' | 'PDF' | 'HTML' | 'XML' | 'ZIP_CSV';
  sourceAdapter:
    | 'tpqi_csv'
    | 'esco_json'
    | 'onet_zip_csv'
    | 'opm_pdf'
    | 'anthropic_aux_csv'
    | 'generic_csv'
    | 'generic_json'
    | 'generic_jsonl'
    | 'generic_pdf'
    | 'generic_html';
  localFilePath?: string;
  rawS3Key?: string;
  expectedSha256: string;
  contentType?: string;
  autoApproveVerifiedRecords?: boolean;
}

export interface FastApiIngestClient {
  ingest(payload: Record<string, unknown>): Promise<{
    job_id: string;
    status: string;
    verified_raw_sha256: string;
    total_extracted: number;
    valid_record_count: number;
    quarantined_record_count: number;
    duplicate_record_count: number;
    processed_s3_uri?: string | null;
    processed_sha256?: string | null;
    quarantine_s3_uri?: string | null;
    records: Array<{
      record_id: string;
      record_type: string;
      track: AuthenticTrack;
      commercial_allowed: boolean;
      domain_scope: string;
      original_language: string;
      original_title?: string | null;
      original_text: string;
      original_record_ref: string;
      raw_file_sha256: string;
      normalized_fields: Record<string, unknown>;
    }>;
    errors: string[];
  }>;
}

export interface SyncCheckpoint {
  completedSourceIds: string[];
  processedS3Uris: Record<string, string>;
  totalValidRecords: number;
  totalQuarantinedRecords: number;
  totalDuplicateRecords: number;
  failedSourceId?: string | null;
  lastStep: string;
  sourceSpecs: SyncSourceFileSpec[];
}

export interface TriggerSyncJobParams {
  datasetVersionId: string;
  sources: SyncSourceFileSpec[];
  actorId: string;
  actorRole: UserRole;
  pipelineVersion?: string;
  maxAttempts?: number;
  baseBackoffMs?: number;
  ipAddress?: string;
}

@Injectable()
export class AuthenticSyncWorkerService {
  private getInternalServiceKey(): string {
    const key = this.config.get<string>('INTERNAL_SERVICE_KEY', '');
    if (!key?.trim()) throw new Error('INTERNAL_SERVICE_KEY must be configured');
    return key;
  }

  private readonly logger = new Logger(AuthenticSyncWorkerService.name);
  private fastApiClientOverride: FastApiIngestClient | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly rbac: AuthenticRbacPolicyService,
    private readonly storage: AuthenticStorageService,
    private readonly records: AuthenticRecordRepository,
    private readonly versionManager: AuthenticVersionManagerService,
  ) {}

  setFastApiClientForTesting(client: FastApiIngestClient | null): void {
    this.fastApiClientOverride = client;
  }

  computeIdempotencyKey(
    datasetVersionId: string,
    track: AuthenticTrack,
    sources: SyncSourceFileSpec[],
  ): string {
    const sorted = [...sources]
      .map((s) => `${s.sourceId}:${s.expectedSha256.toLowerCase()}:${s.sourceAdapter}`)
      .sort()
      .join('|');
    return crypto
      .createHash('sha256')
      .update(`${datasetVersionId}|${track}|${sorted}`)
      .digest('hex');
  }

  private getFastApiClient(): FastApiIngestClient {
    if (this.fastApiClientOverride) {
      return this.fastApiClientOverride;
    }
    const aiUrl = this.config.get<string>('AI_SERVICE_URL', 'http://localhost:8000');
    const internalKey = this.getInternalServiceKey();
    return {
      async ingest(payload: Record<string, unknown>) {
        const res = await fetch(`${aiUrl}/internal/v1/authentic/ingest`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-service-key': internalKey,
          },
          body: JSON.stringify(payload),
        });
        const text = await res.text();
        if (!res.ok) {
          throw new Error(`FastAPI /internal/v1/authentic/ingest HTTP ${res.status}: ${text}`);
        }
        return JSON.parse(text);
      },
    };
  }

  /**
   * Triggers an idempotent Stage 1 / Artifact Sync Job for a DRAFT Dataset Version.
   * - Prevents duplicate jobs via deterministic idempotencyKey (409 Conflict).
   * - Blocks syncing into FROZEN / SUPERSEDED / REVOKED versions (409 Conflict).
   * - Runs bounded retry with exponential backoff and checkpoint persistence.
   * - Reconciles PostgreSQL record counts & SHA-256 with FastAPI/MinIO outputs.
   */
  async triggerAndRunSyncJob(params: TriggerSyncJobParams) {
    this.rbac.assertPermission(params.actorRole, AuthenticAction.INDEX_RECORDS);

    if (!params.sources || params.sources.length === 0) {
      throw new BadRequestException('At least one verified source file specification is required.');
    }

    const version = await this.prisma.authenticDatasetVersion.findUnique({
      where: { id: params.datasetVersionId },
      include: { dataset: { include: { sources: true } } },
    });
    if (!version) {
      throw new NotFoundException(`AuthenticDatasetVersion '${params.datasetVersionId}' not found.`);
    }

    if (
      version.isFrozen ||
      version.status === AuthenticVersionStatus.FROZEN ||
      version.status === AuthenticVersionStatus.SUPERSEDED ||
      version.status === AuthenticVersionStatus.REVOKED
    ) {
      throw new ConflictException(
        `Version '${version.versionTag}' is immutable (${version.status}). Create a new DRAFT version to sync changes.`,
      );
    }

    if (
      params.actorRole === UserRole.ML_ENGINEER &&
      version.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY
    ) {
      throw new ForbiddenException(
        'RBAC violation: ML_ENGINEER cannot run sync jobs on Track B research-only datasets.',
      );
    }

    const idempotencyKey = this.computeIdempotencyKey(
      version.id,
      version.track,
      params.sources,
    );

    const existingJob = await this.prisma.authenticImportRun.findUnique({
      where: { idempotencyKey },
    });
    if (existingJob) {
      throw new ConflictException(
        `Duplicate sync job prevented: an import run (id=${existingJob.id}, status=${existingJob.syncStatus}) already exists for idempotencyKey=${idempotencyKey.slice(0, 12)}...`,
      );
    }

    const initialCheckpoint: SyncCheckpoint = {
      completedSourceIds: [],
      processedS3Uris: {},
      totalValidRecords: 0,
      totalQuarantinedRecords: 0,
      totalDuplicateRecords: 0,
      failedSourceId: null,
      lastStep: 'QUEUED',
      sourceSpecs: params.sources,
    };

    const importRun = await this.prisma.$transaction(async (tx) => {
      const run = await tx.authenticImportRun.create({
        data: {
          datasetId: version.datasetId,
          datasetVersionId: version.id,
          idempotencyKey,
          triggeredById: params.actorId,
          track: version.track,
          pipelineVersion: params.pipelineVersion || 'stage2-m4-1.0.0',
          status: JobStatus.QUEUED,
          syncStatus: AuthenticSyncJobStatus.QUEUED,
          attemptCount: 0,
          maxAttempts: Math.min(Math.max(params.maxAttempts ?? 3, 1), 5),
          checkpointJson: initialCheckpoint as unknown as Prisma.InputJsonValue,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: params.actorId,
          action: 'AUTHENTIC_SYNC_JOB_STARTED',
          entityName: 'AuthenticImportRun',
          entityId: run.id,
          ipAddress: params.ipAddress ?? null,
          payloadDiff: {
            datasetVersionId: version.id,
            versionTag: version.versionTag,
            track: version.track,
            idempotencyKey,
            sourceCount: params.sources.length,
          },
        },
      });

      return run;
    });

    return this.executeSyncWithRetry({
      importRunId: importRun.id,
      actorId: params.actorId,
      actorRole: params.actorRole,
      baseBackoffMs: params.baseBackoffMs ?? 10,
      ipAddress: params.ipAddress,
    });
  }

  /**
   * Recovers an interrupted (RUNNING) or failed (FAILED) sync job from its saved checkpoint
   * without re-processing already-completed sources or overwriting immutable raw artifacts.
   */
  async recoverSyncJob(params: {
    importRunId: string;
    actorId: string;
    actorRole: UserRole;
    baseBackoffMs?: number;
    ipAddress?: string;
  }) {
    this.rbac.assertPermission(params.actorRole, AuthenticAction.INDEX_RECORDS);

    const run = await this.prisma.authenticImportRun.findUnique({
      where: { id: params.importRunId },
    });
    if (!run) {
      throw new NotFoundException(`AuthenticImportRun '${params.importRunId}' not found.`);
    }

    if (
      run.syncStatus === AuthenticSyncJobStatus.COMPLETED ||
      run.syncStatus === AuthenticSyncJobStatus.COMPLETED_WITH_QUARANTINE
    ) {
      throw new ConflictException(
        `Sync job '${run.id}' has already completed (${run.syncStatus}) and does not need recovery.`,
      );
    }

    if (
      params.actorRole === UserRole.ML_ENGINEER &&
      run.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY
    ) {
      throw new ForbiddenException(
        'RBAC violation: ML_ENGINEER cannot recover Track B research-only sync jobs.',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.authenticImportRun.update({
        where: { id: run.id },
        data: {
          syncStatus: AuthenticSyncJobStatus.RECOVERING,
          status: JobStatus.RUNNING,
          // Reset attempt budget cleanly for explicit operator recovery
          attemptCount: 0,
          lastError: null,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: params.actorId,
          action: 'AUTHENTIC_SYNC_JOB_RECOVERY_INITIATED',
          entityName: 'AuthenticImportRun',
          entityId: run.id,
          ipAddress: params.ipAddress ?? null,
          payloadDiff: {
            previousSyncStatus: run.syncStatus,
            previousAttempts: run.attemptCount,
            checkpoint: run.checkpointJson,
          },
        },
      });
    });

    // If the version had fallen into FAILED, transition FAILED -> DRAFT so SYNCING can resume cleanly
    if (run.datasetVersionId) {
      const ver = await this.prisma.authenticDatasetVersion.findUnique({
        where: { id: run.datasetVersionId },
      });
      if (ver && (ver.status === AuthenticVersionStatus.FAILED || ver.status === AuthenticVersionStatus.QUARANTINED)) {
        await this.versionManager.transitionVersionStatus({
          versionId: ver.id,
          targetStatus: AuthenticVersionStatus.DRAFT,
          actorId: params.actorId,
          reason: `Resetting version from ${ver.status} to DRAFT for sync job recovery (${run.id})`,
        });
      }
    }

    return this.executeSyncWithRetry({
      importRunId: run.id,
      actorId: params.actorId,
      actorRole: params.actorRole,
      baseBackoffMs: params.baseBackoffMs ?? 10,
      ipAddress: params.ipAddress,
    });
  }

  async getSyncJobStatus(importRunId: string, actorRole: UserRole) {
    const run = await this.prisma.authenticImportRun.findUnique({
      where: { id: importRunId },
    });
    if (!run) {
      throw new NotFoundException(`AuthenticImportRun '${importRunId}' not found.`);
    }

    if (actorRole === UserRole.RESEARCHER) {
      this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_B_RESEARCH);
      if (run.track !== AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
        throw new ForbiddenException('RBAC violation: RESEARCHER may only view Track B sync jobs.');
      }
    } else if (actorRole === UserRole.AUDITOR) {
      this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_GOVERNANCE_REPORTS);
    } else {
      this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_A_METADATA);
      if (
        run.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY &&
        actorRole !== UserRole.ADMIN
      ) {
        throw new ForbiddenException(
          `RBAC violation: role '${actorRole}' cannot inspect Track B sync jobs.`,
        );
      }
    }

    return run;
  }

  private async executeSyncWithRetry(params: {
    importRunId: string;
    actorId: string;
    actorRole: UserRole;
    baseBackoffMs: number;
    ipAddress?: string;
  }) {
    const run = await this.prisma.authenticImportRun.findUnique({
      where: { id: params.importRunId },
    });
    if (!run || !run.datasetVersionId) {
      throw new NotFoundException(`Sync run '${params.importRunId}' missing datasetVersionId.`);
    }

    const version = await this.prisma.authenticDatasetVersion.findUnique({
      where: { id: run.datasetVersionId },
      include: { dataset: { include: { sources: true } } },
    });
    if (!version) {
      throw new NotFoundException(`Version '${run.datasetVersionId}' not found.`);
    }

    // Move version to SYNCING if currently in DRAFT
    if (version.status === AuthenticVersionStatus.DRAFT) {
      await this.versionManager.transitionVersionStatus({
        versionId: version.id,
        targetStatus: AuthenticVersionStatus.SYNCING,
        actorId: params.actorId,
        reason: `Starting sync job ${run.id}`,
      });
    }

    const checkpoint: SyncCheckpoint = (run.checkpointJson as unknown as SyncCheckpoint) || {
      completedSourceIds: [],
      processedS3Uris: {},
      totalValidRecords: 0,
      totalQuarantinedRecords: 0,
      totalDuplicateRecords: 0,
      failedSourceId: null,
      lastStep: 'STARTING',
      sourceSpecs: [],
    };

    const sourceMap = new Map(version.dataset.sources.map((s) => [s.sourceId, s]));
    const rawBucket = this.storage.resolveBucket(version.track, 'RAW');
    const procBucket = this.storage.resolveBucket(version.track, 'PROCESSED');
    const fastApi = this.getFastApiClient();

    let attempt = run.attemptCount;
    let lastErrorMessage = '';

    while (attempt < run.maxAttempts) {
      attempt += 1;
      await this.prisma.authenticImportRun.update({
        where: { id: run.id },
        data: {
          status: JobStatus.RUNNING,
          syncStatus: attempt > 1 ? AuthenticSyncJobStatus.RECOVERING : AuthenticSyncJobStatus.RUNNING,
          attemptCount: attempt,
        },
      });

      try {
        for (const spec of checkpoint.sourceSpecs) {
          if (checkpoint.completedSourceIds.includes(spec.sourceId)) {
            this.logger.debug(`Skipping already-checkpointed source '${spec.sourceId}' in job ${run.id}`);
            continue;
          }

          const src = sourceMap.get(spec.sourceId);
          if (!src) {
            throw new BadRequestException(
              `Source '${spec.sourceId}' is not registered under dataset '${version.dataset.slug}'.`,
            );
          }

          if (src.track !== version.track) {
            throw new ForbiddenException(
              `Track isolation violation: source '${src.sourceId}' (${src.track}) cannot sync into version '${version.versionTag}' (${version.track}).`,
            );
          }

          // 1. Archive immutable raw file write-once if localFilePath provided; reuse idempotently if identical SHA already exists
          let rawArtifact = await this.prisma.authenticRawArtifact.findFirst({
            where: { sourceRefId: src.id, sha256: spec.expectedSha256.toLowerCase() },
          });

          if (!rawArtifact) {
            let s3Key = spec.rawS3Key;
            let sizeBytes = 0;

            if (spec.localFilePath) {
              const rawBuf = fs.readFileSync(spec.localFilePath);
              sizeBytes = rawBuf.length;
              try {
                const uploaded = await this.storage.uploadRawArtifactImmutable({
                  actorRole: params.actorRole,
                  track: version.track,
                  sourceId: src.sourceId,
                  originalFileName: src.originalFileName,
                  buffer: rawBuf,
                  contentType: spec.contentType || 'application/octet-stream',
                  expectedSha256: spec.expectedSha256,
                });
                s3Key = uploaded.objectKey;
              } catch (err) {
                if (err instanceof ConflictException) {
                  // Already archived write-once in S3 with identical deterministic SHA key -> idempotent reuse
                  const safeSrc = src.sourceId.replace(/[^A-Za-z0-9._-]/g, '_');
                  const safeFile = src.originalFileName.replace(/[^A-Za-z0-9._-]/g, '_');
                  s3Key = `${safeSrc}/${spec.expectedSha256.toLowerCase().slice(0, 12)}/${safeFile}`;
                } else {
                  throw err;
                }
              }
            }

            if (!s3Key) {
              throw new BadRequestException(
                `Source '${src.sourceId}' requires either localFilePath or existing rawS3Key.`,
              );
            }

            rawArtifact = await this.prisma.authenticRawArtifact.create({
              data: {
                sourceRefId: src.id,
                importRunId: run.id,
                originalFileName: src.originalFileName,
                s3Bucket: rawBucket,
                s3ObjectKey: s3Key,
                sizeBytes: BigInt(sizeBytes),
                sha256: spec.expectedSha256.toLowerCase(),
                isImmutable: true,
              },
            });
          }

          // 2. Call FastAPI /internal/v1/authentic/ingest over internal HTTP
          const targetProcessedKey = `versions/${version.dataset.slug}/${version.versionTag}/${src.sourceId}.jsonl`;
          const fastApiJobId = `${run.id}-${src.sourceId}`;

          const ingestRes = await fastApi.ingest({
            job_id: fastApiJobId,
            source_metadata: {
              source_id: src.sourceId,
              source_name: src.sourceName,
              source_url: src.sourceUrl,
              original_file_name: src.originalFileName,
              publication_or_update_date: src.publicationOrUpdateDate,
              collection_date: src.collectionDate.toISOString(),
              license: src.license,
              language: src.language,
              data_collection_method: src.dataCollectionMethod,
              authenticity_type: src.authenticityType,
              human_generated_or_official: src.humanGeneratedOrOfficial,
              verification_status: src.verificationStatus,
              track: src.track,
              license_allows_commercial: src.licenseAllowsCommercial,
              project_commercial_approved: src.projectCommercialApproved,
              commercial_allowed: src.commercialAllowed,
              domain_scope: src.domainScope,
            },
            file_format: spec.fileFormat,
            source_adapter: spec.sourceAdapter,
            raw_artifact_id: rawArtifact.id,
            raw_s3_bucket: rawBucket,
            raw_s3_key: rawArtifact.s3ObjectKey,
            expected_sha256: rawArtifact.sha256,
            target_processed_bucket: procBucket,
            target_processed_key: targetProcessedKey,
            return_records: true,
            max_returned_records: 50000,
          });

          if (ingestRes.verified_raw_sha256 !== rawArtifact.sha256) {
            throw new Error(
              `SHA-256 reconciliation failure on '${src.sourceId}': raw=${rawArtifact.sha256}, fastapi=${ingestRes.verified_raw_sha256}`,
            );
          }

          // 3. Index canonical records into PostgreSQL in chunks (skipDuplicates for idempotent recovery)
          const batchInputs: IndexAuthenticRecordInput[] = ingestRes.records.map((r) => ({
            recordId: r.record_id,
            sourceRefId: src.id,
            rawArtifactId: rawArtifact.id,
            importRunId: run.id,
            recordType: r.record_type,
            track: r.track,
            commercialAllowed: r.commercial_allowed,
            domainScope: r.domain_scope,
            originalLanguage: r.original_language,
            originalTitle: r.original_title ?? null,
            originalText: r.original_text,
            originalRecordRef: r.original_record_ref,
            rawFileSha256: r.raw_file_sha256,
            normalizedFields: r.normalized_fields,
            reviewStatus: spec.autoApproveVerifiedRecords
              ? AuthenticRecordReviewStatus.APPROVED
              : AuthenticRecordReviewStatus.PENDING_REVIEW,
          }));

          const CHUNK_SIZE = 500;
          for (let i = 0; i < batchInputs.length; i += CHUNK_SIZE) {
            await this.records.indexRecordsBatch(
              batchInputs.slice(i, i + CHUNK_SIZE),
              params.actorRole,
            );
          }

          // 4. Reconcile PostgreSQL record count against FastAPI canonical output
          const pgCountForSource = await this.prisma.authenticDatasetRecord.count({
            where: {
              sourceRefId: src.id,
              rawFileSha256: rawArtifact.sha256,
            },
          });
          if (pgCountForSource < ingestRes.valid_record_count) {
            throw new Error(
              `Record count reconciliation failure for '${src.sourceId}': PostgreSQL has ${pgCountForSource}, expected >= ${ingestRes.valid_record_count}.`,
            );
          }

          // 5. Persist checkpoint after each completed source for crash recovery
          checkpoint.completedSourceIds.push(src.sourceId);
          checkpoint.processedS3Uris[src.sourceId] =
            ingestRes.processed_s3_uri || `s3://${procBucket}/${targetProcessedKey}`;
          checkpoint.totalValidRecords += ingestRes.valid_record_count;
          checkpoint.totalQuarantinedRecords += ingestRes.quarantined_record_count;
          checkpoint.totalDuplicateRecords += ingestRes.duplicate_record_count;
          checkpoint.failedSourceId = null;
          checkpoint.lastStep = `INDEXED:${src.sourceId}`;

          await this.prisma.authenticImportRun.update({
            where: { id: run.id },
            data: {
              filesProcessed: checkpoint.completedSourceIds.length,
              recordsIndexed: checkpoint.totalValidRecords,
              quarantinedCount: checkpoint.totalQuarantinedRecords,
              duplicateCount: checkpoint.totalDuplicateRecords,
              checkpointJson: checkpoint as unknown as Prisma.InputJsonValue,
            },
          });
        }

        // 6. All sources synced -> advance version SYNCING -> VALIDATING -> PENDING_APPROVAL
        const primaryProcessedUri =
          Object.values(checkpoint.processedS3Uris)[0] ||
          `s3://${procBucket}/versions/${version.dataset.slug}/${version.versionTag}/`;
        const checksumManifestUri = `s3://${AuthenticBucket.GOVERNANCE}/versions/${version.dataset.slug}/${version.versionTag}/SHA256SUMS.txt`;
        const attributionUri = `s3://${AuthenticBucket.GOVERNANCE}/versions/${version.dataset.slug}/${version.versionTag}/ATTRIBUTION_NOTICES.md`;

        await this.versionManager.transitionVersionStatus({
          versionId: version.id,
          targetStatus: AuthenticVersionStatus.VALIDATING,
          actorId: params.actorId,
          reason: `Sync job ${run.id} completed extraction & PostgreSQL indexing; entering validation`,
          metrics: {
            recordCount: checkpoint.totalValidRecords,
            quarantinedRecordCount: checkpoint.totalQuarantinedRecords,
            criticalValidationErrors: 0,
            processedS3Uri: primaryProcessedUri,
            checksumManifestS3Uri: checksumManifestUri,
            attributionS3Uri: attributionUri,
          },
        });

        await this.versionManager.transitionVersionStatus({
          versionId: version.id,
          targetStatus: AuthenticVersionStatus.PENDING_APPROVAL,
          actorId: params.actorId,
          reason: `Reconciliation passed (${checkpoint.totalValidRecords} valid, ${checkpoint.totalQuarantinedRecords} quarantined); awaiting governance approval`,
        });

        const finalSyncStatus =
          checkpoint.totalQuarantinedRecords > 0
            ? AuthenticSyncJobStatus.COMPLETED_WITH_QUARANTINE
            : AuthenticSyncJobStatus.COMPLETED;

        const completedRun = await this.prisma.$transaction(async (tx) => {
          const updated = await tx.authenticImportRun.update({
            where: { id: run.id },
            data: {
              status: JobStatus.COMPLETED,
              syncStatus: finalSyncStatus,
              filesProcessed: checkpoint.completedSourceIds.length,
              recordsIndexed: checkpoint.totalValidRecords,
              quarantinedCount: checkpoint.totalQuarantinedRecords,
              duplicateCount: checkpoint.totalDuplicateRecords,
              lastError: null,
              checkpointJson: {
                ...checkpoint,
                lastStep: 'COMPLETED',
              } as unknown as Prisma.InputJsonValue,
              completedAt: new Date(),
            },
          });

          await tx.auditLog.create({
            data: {
              userId: params.actorId,
              action: 'AUTHENTIC_SYNC_JOB_COMPLETED',
              entityName: 'AuthenticImportRun',
              entityId: run.id,
              ipAddress: params.ipAddress ?? null,
              payloadDiff: {
                datasetVersionId: version.id,
                versionTag: version.versionTag,
                syncStatus: finalSyncStatus,
                attemptsUsed: attempt,
                filesProcessed: checkpoint.completedSourceIds.length,
                recordsIndexed: checkpoint.totalValidRecords,
                quarantinedCount: checkpoint.totalQuarantinedRecords,
                duplicateCount: checkpoint.totalDuplicateRecords,
              },
            },
          });

          return updated;
        });

        return completedRun;
      } catch (err: any) {
        lastErrorMessage = err?.message || String(err);
        checkpoint.lastStep = `FAILED_ATTEMPT_${attempt}`;

        await this.prisma.authenticImportRun.update({
          where: { id: run.id },
          data: {
            lastError: lastErrorMessage,
            validationError: { increment: 1 },
            checkpointJson: checkpoint as unknown as Prisma.InputJsonValue,
          },
        });

        // Do not retry non-transient policy/RBAC/400 errors
        if (
          err instanceof ForbiddenException ||
          err instanceof BadRequestException
        ) {
          break;
        }

        if (attempt < run.maxAttempts && params.baseBackoffMs > 0) {
          const delayMs = params.baseBackoffMs * Math.pow(2, attempt - 1);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
      }
    }

    // Retries exhausted or non-retryable error -> mark job & version FAILED with full audit trail
    const failedRun = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.authenticImportRun.update({
        where: { id: run.id },
        data: {
          status: JobStatus.FAILED,
          syncStatus: AuthenticSyncJobStatus.FAILED,
          lastError: lastErrorMessage,
          completedAt: new Date(),
        },
      });

      await tx.auditLog.create({
        data: {
          userId: params.actorId,
          action: 'AUTHENTIC_SYNC_JOB_FAILED',
          entityName: 'AuthenticImportRun',
          entityId: run.id,
          ipAddress: params.ipAddress ?? null,
          payloadDiff: {
            datasetVersionId: version.id,
            versionTag: version.versionTag,
            attemptsUsed: attempt,
            maxAttempts: run.maxAttempts,
            lastError: lastErrorMessage,
            checkpoint: checkpoint as unknown as Prisma.InputJsonValue,
          },
        },
      });

      return updated;
    });

    await this.versionManager.transitionVersionStatus({
      versionId: version.id,
      targetStatus: AuthenticVersionStatus.FAILED,
      actorId: params.actorId,
      reason: `Sync job ${run.id} failed after ${attempt} attempt(s): ${lastErrorMessage}`,
      metrics: { criticalValidationErrors: 1 },
    });

    return failedRun;
  }
}
