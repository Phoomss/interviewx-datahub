import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AuthenticTrack,
  DerivedTransformationType,
  Prisma,
  QualityReviewStatus,
  QualityValidationOutcome,
  UserRole,
} from '@prisma/client';
import * as crypto from 'crypto';
import { LANGUAGE_POLICY_VERSION } from '../common/language-policy.config';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';
import {
  CreateDerivedRecordDto,
  EvaluateSyntheticLanguageDto,
  ListLanguageQualityFlagsQueryDto,
  ReviewDerivedRecordDto,
  ReviewLanguageQualityFlagDto,
  RunLanguageValidationDto,
} from './dto/authentic-quality.dto';

export interface FastApiLanguageQualityClient {
  validateText(payload: {
    text: string;
    target_language: 'th' | 'en' | 'mixed';
    field_name?: string;
    record_id?: string;
    extra_allowed_terms?: string[];
  }): Promise<{
    outcome: QualityValidationOutcome;
    detected_primary_language: string;
    reason_code: string;
    explanation: string;
    policy_version: string;
    validator_version: string;
    metrics: {
      thai_proportion: number;
      english_unmasked_proportion: number;
    };
    allowed_terms_found: string[];
    suspicious_segments: Array<Record<string, unknown>>;
  }>;

  validateBatch(payload: {
    target_language: 'th' | 'en' | 'mixed';
    extra_allowed_terms?: string[];
    items: Array<{
      record_id: string;
      target_language: 'th' | 'en' | 'mixed';
      record_type?: string;
      original_text?: string;
      structured_payload?: Record<string, unknown>;
    }>;
  }): Promise<{
    summary: {
      total_records: number;
      pass_count: number;
      warning_count: number;
      fail_count: number;
      needs_human_review_count: number;
      consistency_rate: number;
      english_sentence_leakage_count: number;
      mixed_language_count: number;
      policy_version: string;
      validator_version: string;
    };
    results: Array<{
      record_id: string;
      target_language: string;
      detected_primary_language: string;
      outcome: QualityValidationOutcome;
      reason_code: string;
      explanation: string;
      policy_version: string;
      validator_version: string;
      thai_proportion: number;
      english_unmasked_proportion: number;
      allowed_terms_found: string[];
      suspicious_segments: Array<Record<string, unknown>>;
      failed_fields: string[];
      warning_fields: string[];
    }>;
  }>;
}

@Injectable()
export class AuthenticLanguageQualityService {
  private getInternalServiceKey(): string {
    const key = this.config.get<string>('INTERNAL_SERVICE_KEY', '');
    if (!key?.trim()) throw new Error('INTERNAL_SERVICE_KEY must be configured');
    return key;
  }

  private fastApiClientOverride: FastApiLanguageQualityClient | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly rbac: AuthenticRbacPolicyService,
  ) {}

  setFastApiClientForTesting(client: FastApiLanguageQualityClient | null): void {
    this.fastApiClientOverride = client;
  }

  private getFastApiClient(): FastApiLanguageQualityClient {
    if (this.fastApiClientOverride) {
      return this.fastApiClientOverride;
    }

    const aiUrl = this.config.get<string>('AI_SERVICE_URL', 'http://localhost:8000');
    const internalKey = this.getInternalServiceKey();

    return {
      async validateText(payload) {
        const res = await fetch(`${aiUrl}/internal/v1/quality/validate-language`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-service-key': internalKey,
          },
          body: JSON.stringify(payload),
        });
        const text = await res.text();
        if (!res.ok) {
          throw new Error(`FastAPI /internal/v1/quality/validate-language HTTP ${res.status}: ${text}`);
        }
        return JSON.parse(text);
      },
      async validateBatch(payload) {
        const res = await fetch(`${aiUrl}/internal/v1/quality/validate-language-batch`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-service-key': internalKey,
          },
          body: JSON.stringify(payload),
        });
        const text = await res.text();
        if (!res.ok) {
          throw new Error(`FastAPI /internal/v1/quality/validate-language-batch HTTP ${res.status}: ${text}`);
        }
        return JSON.parse(text);
      },
    };
  }

  private assertTrackReadAccess(actorRole: UserRole, track: AuthenticTrack): void {
    if (actorRole === UserRole.ADMIN) {
      return;
    }
    if (track === AuthenticTrack.TRACK_A_COMMERCIAL) {
      if (
        actorRole === UserRole.ML_ENGINEER ||
        actorRole === UserRole.ANNOTATOR ||
        actorRole === UserRole.AUDITOR
      ) {
        return;
      }
      throw new ForbiddenException(
        `Role '${actorRole}' is not permitted to inspect Track A Commercial quality records.`,
      );
    }
    if (track === AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
      if (actorRole === UserRole.RESEARCHER || actorRole === UserRole.AUDITOR) {
        return;
      }
      throw new ForbiddenException(
        `Role '${actorRole}' is strictly isolated from Track B Research-Only quality records.`,
      );
    }
    throw new ForbiddenException(
      `Role '${actorRole}' cannot access track '${track}' without ADMIN governance authorization.`,
    );
  }

  private assertBatchValidationPermission(actorRole: UserRole, track: AuthenticTrack): void {
    if (actorRole === UserRole.ADMIN) {
      return;
    }
    if (actorRole === UserRole.ML_ENGINEER && track === AuthenticTrack.TRACK_A_COMMERCIAL) {
      this.rbac.assertPermission(actorRole, AuthenticAction.INDEX_RECORDS);
      return;
    }
    if (actorRole === UserRole.RESEARCHER && track === AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
      this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_B_RESEARCH);
      return;
    }
    throw new ForbiddenException(
      `Role '${actorRole}' is not permitted to execute batch language validation on track '${track}'.`,
    );
  }

  /**
   * Executes deterministic multi-signal language consistency validation across authentic records
   * and persists additive quality flags without modifying immutable original_text.
   */
  async validateAuthenticRecordsLanguage(params: {
    dto: RunLanguageValidationDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { dto, actorId, actorRole, ipAddress } = params;
    this.assertBatchValidationPermission(actorRole, dto.track);

    if (dto.datasetVersionId) {
      const version = await this.prisma.authenticDatasetVersion.findUnique({
        where: { id: dto.datasetVersionId },
        select: { id: true, track: true, isFrozen: true, status: true, versionTag: true },
      });
      if (!version) {
        throw new NotFoundException(`AuthenticDatasetVersion '${dto.datasetVersionId}' not found.`);
      }
      if (version.track !== dto.track) {
        throw new ForbiddenException(
          `Track mismatch: DatasetVersion '${version.versionTag}' belongs to '${version.track}', not '${dto.track}'.`,
        );
      }
      if (version.isFrozen || version.status === 'FROZEN' || version.status === 'SUPERSEDED' || version.status === 'REVOKED') {
        throw new ConflictException(
          `DatasetVersion '${version.versionTag}' is already frozen/finalized (${version.status}). Historical quality evidence on frozen versions cannot be overwritten.`,
        );
      }
    }

    const where: Prisma.AuthenticDatasetRecordWhereInput = {
      track: dto.track,
      ...(dto.recordIds && dto.recordIds.length > 0 ? { recordId: { in: dto.recordIds } } : {}),
    };

    const records = await this.prisma.authenticDatasetRecord.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      take: dto.limit ?? 100,
      select: {
        id: true,
        recordId: true,
        recordType: true,
        track: true,
        originalLanguage: true,
        originalTitle: true,
        originalText: true,
        normalizedFields: true,
      },
    });

    if (records.length === 0) {
      return {
        evaluatedCount: 0,
        summary: {
          totalRecords: 0,
          passCount: 0,
          warningCount: 0,
          failCount: 0,
          needsHumanReviewCount: 0,
          consistencyRate: 0,
          englishSentenceLeakageCount: 0,
          mixedLanguageCount: 0,
          policyVersion: LANGUAGE_POLICY_VERSION,
          validatorVersion: 'lang-validator-1.0.0',
        },
        persistedFlagIds: [],
      };
    }

    const client = this.getFastApiClient();
    const recordRefByRecordId = new Map(records.map((r) => [r.recordId, r]));

    // Process in chunks of up to 100 items per FastAPI call
    const chunkSize = 100;
    const allResults: Awaited<ReturnType<FastApiLanguageQualityClient['validateBatch']>>['results'] = [];
    let policyVersion = LANGUAGE_POLICY_VERSION;
    let validatorVersion = 'lang-validator-1.0.0';
    let passCount = 0;
    let warningCount = 0;
    let failCount = 0;
    let needsHumanReviewCount = 0;
    let englishLeakageCount = 0;
    let mixedCount = 0;

    for (let i = 0; i < records.length; i += chunkSize) {
      const slice = records.slice(i, i + chunkSize);
      const batchResp = await client.validateBatch({
        target_language: dto.targetLanguage,
        extra_allowed_terms: dto.extraAllowedTerms,
        items: slice.map((r) => ({
          record_id: r.recordId,
          target_language: dto.targetLanguage,
          record_type: r.recordType,
          original_text: r.originalTitle ? `${r.originalTitle}\n${r.originalText}` : r.originalText,
          structured_payload:
            r.normalizedFields && typeof r.normalizedFields === 'object' && !Array.isArray(r.normalizedFields)
              ? (r.normalizedFields as Record<string, unknown>)
              : undefined,
        })),
      });

      policyVersion = batchResp.summary.policy_version;
      validatorVersion = batchResp.summary.validator_version;
      passCount += batchResp.summary.pass_count;
      warningCount += batchResp.summary.warning_count;
      failCount += batchResp.summary.fail_count;
      needsHumanReviewCount += batchResp.summary.needs_human_review_count;
      englishLeakageCount += batchResp.summary.english_sentence_leakage_count;
      mixedCount += batchResp.summary.mixed_language_count;
      allResults.push(...batchResp.results);
    }

    const persistedFlagIds = await this.prisma.$transaction(async (tx) => {
      const ids: string[] = [];
      for (const res of allResults) {
        const parent = recordRefByRecordId.get(res.record_id);
        if (!parent) {
          continue;
        }
        const initialReviewStatus =
          res.outcome === QualityValidationOutcome.PASS
            ? QualityReviewStatus.APPROVED
            : QualityReviewStatus.PENDING_REVIEW;

        const created = await tx.authenticRecordQualityFlag.create({
          data: {
            recordRefId: parent.id,
            datasetVersionId: dto.datasetVersionId ?? null,
            track: parent.track,
            targetLanguage: dto.targetLanguage,
            detectedLanguage: res.detected_primary_language,
            outcome: res.outcome,
            reasonCode: res.reason_code,
            explanation: res.explanation,
            thaiProportion: res.thai_proportion,
            englishUnmaskedProportion: res.english_unmasked_proportion,
            suspiciousSegmentsJson: res.suspicious_segments as Prisma.InputJsonValue,
            allowedTermsJson: res.allowed_terms_found as Prisma.InputJsonValue,
            policyVersion: res.policy_version,
            validatorVersion: res.validator_version,
            reviewStatus: initialReviewStatus,
          },
          select: { id: true },
        });
        ids.push(created.id);
      }

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_LANGUAGE_VALIDATION_EXECUTED',
          entityName: 'AuthenticRecordQualityFlag',
          entityId: dto.datasetVersionId ?? dto.track,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            track: dto.track,
            targetLanguage: dto.targetLanguage,
            datasetVersionId: dto.datasetVersionId ?? null,
            evaluatedCount: records.length,
            passCount,
            warningCount,
            failCount,
            needsHumanReviewCount,
            englishSentenceLeakageCount: englishLeakageCount,
            policyVersion,
            validatorVersion,
          },
        },
      });

      return ids;
    });

    const consistencyRate =
      records.length > 0 ? Number(((passCount / records.length) * 100).toFixed(2)) : 0;

    return {
      evaluatedCount: records.length,
      summary: {
        totalRecords: records.length,
        passCount,
        warningCount,
        failCount,
        needsHumanReviewCount,
        consistencyRate,
        englishSentenceLeakageCount: englishLeakageCount,
        mixedLanguageCount: mixedCount,
        policyVersion,
        validatorVersion,
      },
      persistedFlagIds,
    };
  }

  /**
   * Lists language consistency flags strictly scoped by DataHub RBAC and Track A/B isolation.
   */
  async listLanguageQualityFlags(params: {
    query: ListLanguageQualityFlagsQueryDto;
    actorId: string;
    actorRole: UserRole;
  }) {
    const { query, actorId, actorRole } = params;

    if (actorRole === UserRole.VIEWER) {
      throw new ForbiddenException('Role VIEWER is not permitted to inspect record-level quality flags.');
    }

    let effectiveTrack = query.track;
    if (actorRole === UserRole.ML_ENGINEER || actorRole === UserRole.ANNOTATOR) {
      if (effectiveTrack && effectiveTrack !== AuthenticTrack.TRACK_A_COMMERCIAL) {
        throw new ForbiddenException(
          `Role '${actorRole}' is restricted to TRACK_A_COMMERCIAL quality flags.`,
        );
      }
      effectiveTrack = AuthenticTrack.TRACK_A_COMMERCIAL;
    } else if (actorRole === UserRole.RESEARCHER) {
      if (effectiveTrack && effectiveTrack !== AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
        throw new ForbiddenException(
          `Role 'RESEARCHER' is restricted to TRACK_B_RESEARCH_ONLY quality flags.`,
        );
      }
      effectiveTrack = AuthenticTrack.TRACK_B_RESEARCH_ONLY;
    }

    const where: Prisma.AuthenticRecordQualityFlagWhereInput = {
      ...(effectiveTrack ? { track: effectiveTrack } : {}),
      ...(query.outcome ? { outcome: query.outcome } : {}),
      ...(query.reviewStatus ? { reviewStatus: query.reviewStatus } : {}),
      ...(query.datasetVersionId ? { datasetVersionId: query.datasetVersionId } : {}),
      ...(actorRole === UserRole.ANNOTATOR
        ? { record: { assignedAnnotatorId: actorId } }
        : {}),
    };

    const limit = query.limit ?? 50;
    const offset = query.offset ?? 0;

    const [total, items] = await Promise.all([
      this.prisma.authenticRecordQualityFlag.count({ where }),
      this.prisma.authenticRecordQualityFlag.findMany({
        where,
        orderBy: { validatedAt: 'desc' },
        take: limit,
        skip: offset,
        include: {
          record: {
            select: {
              id: true,
              recordId: true,
              recordType: true,
              originalLanguage: true,
              originalTitle: true,
              assignedAnnotatorId: true,
            },
          },
        },
      }),
    ]);

    return { total, limit, offset, items };
  }

  /**
   * Human review decision on a language consistency flag.
   * - Never alters original_text or original_language.
   * - OVERRIDDEN requires ADMIN role.
   * - ANNOTATOR can only review flags for Track A records assigned to them.
   */
  async reviewLanguageQualityFlag(params: {
    flagId: string;
    dto: ReviewLanguageQualityFlagDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { flagId, dto, actorId, actorRole, ipAddress } = params;
    this.rbac.assertPermission(actorRole, AuthenticAction.REVIEW_RECORD_QA);

    if (dto.reviewStatus === QualityReviewStatus.OVERRIDDEN && actorRole !== UserRole.ADMIN) {
      throw new ForbiddenException(
        'Only ADMIN can set QualityReviewStatus.OVERRIDDEN on a language consistency policy flag.',
      );
    }

    const existing = await this.prisma.authenticRecordQualityFlag.findUnique({
      where: { id: flagId },
      include: {
        record: {
          select: {
            id: true,
            recordId: true,
            track: true,
            assignedAnnotatorId: true,
          },
        },
        datasetVersion: {
          select: {
            id: true,
            isFrozen: true,
            versionTag: true,
          },
        },
      },
    });

    if (!existing) {
      throw new NotFoundException(`AuthenticRecordQualityFlag '${flagId}' not found.`);
    }

    if (existing.datasetVersion?.isFrozen) {
      throw new ConflictException(
        `Cannot mutate quality flag bound to frozen dataset version '${existing.datasetVersion.versionTag}'.`,
      );
    }

    if (actorRole === UserRole.ANNOTATOR) {
      if (existing.track !== AuthenticTrack.TRACK_A_COMMERCIAL) {
        throw new ForbiddenException('ANNOTATOR cannot review non-commercial Track B flags.');
      }
      if (existing.record.assignedAnnotatorId !== actorId) {
        throw new ForbiddenException(
          `ANNOTATOR '${actorId}' is not assigned to record '${existing.record.recordId}'.`,
        );
      }
    }

    const previousReviewStatus = existing.reviewStatus;

    const updated = await this.prisma.$transaction(async (tx) => {
      const row = await tx.authenticRecordQualityFlag.update({
        where: { id: flagId },
        data: {
          reviewStatus: dto.reviewStatus,
          reviewedById: actorId,
          reviewNotes: dto.reviewNotes.trim(),
          reviewedAt: new Date(),
        },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_LANGUAGE_FLAG_REVIEWED',
          entityName: 'AuthenticRecordQualityFlag',
          entityId: flagId,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            recordId: existing.record.recordId,
            track: existing.track,
            outcome: existing.outcome,
            previousReviewStatus,
            newReviewStatus: dto.reviewStatus,
            reviewNotes: dto.reviewNotes.trim(),
          },
        },
      });

      return row;
    });

    return updated;
  }

  /**
   * Creates a separate non-destructive derived or translated record linked to its authentic source.
   * Enforces:
   * - isAuthenticSource = false (always)
   * - sourceContentSha256 recorded for cryptographic lineage
   * - parent authentic_dataset_records row is NEVER modified
   * - Track A/B isolation preserved
   */
  async createDerivedRecord(params: {
    recordIdentifier: string;
    dto: CreateDerivedRecordDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { recordIdentifier, dto, actorId, actorRole, ipAddress } = params;

    if (actorRole === UserRole.AUDITOR || actorRole === UserRole.VIEWER) {
      throw new ForbiddenException(`Role '${actorRole}' is strictly read-only and cannot create derived records.`);
    }

    const parent = await this.prisma.authenticDatasetRecord.findFirst({
      where: {
        OR: [{ id: recordIdentifier }, { recordId: recordIdentifier }],
      },
      select: {
        id: true,
        recordId: true,
        track: true,
        originalLanguage: true,
        originalText: true,
        assignedAnnotatorId: true,
      },
    });

    if (!parent) {
      throw new NotFoundException(`AuthenticDatasetRecord '${recordIdentifier}' not found.`);
    }

    if (actorRole === UserRole.ML_ENGINEER && parent.track !== AuthenticTrack.TRACK_A_COMMERCIAL) {
      throw new ForbiddenException('ML_ENGINEER can only create derived records on TRACK_A_COMMERCIAL.');
    }
    if (actorRole === UserRole.RESEARCHER && parent.track !== AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
      throw new ForbiddenException('RESEARCHER can only create derived records on TRACK_B_RESEARCH_ONLY.');
    }
    if (actorRole === UserRole.ANNOTATOR) {
      if (parent.track !== AuthenticTrack.TRACK_A_COMMERCIAL) {
        throw new ForbiddenException('ANNOTATOR cannot create derived records on Track B.');
      }
      if (parent.assignedAnnotatorId !== actorId) {
        throw new ForbiddenException(
          `ANNOTATOR '${actorId}' is not assigned to authentic record '${parent.recordId}'.`,
        );
      }
    }

    const client = this.getFastApiClient();
    const textToValidate = dto.derivedTitle ? `${dto.derivedTitle}\n${dto.derivedText}` : dto.derivedText;
    const validation = await client.validateText({
      text: textToValidate,
      target_language: dto.targetLanguage,
      field_name: 'derived_text',
      record_id: parent.recordId,
    });

    const enforceConsistency = dto.enforceLanguageConsistency !== false;
    if (enforceConsistency && validation.outcome === QualityValidationOutcome.FAIL) {
      throw new BadRequestException(
        `Derived content failed targetLanguage='${dto.targetLanguage}' consistency (${validation.reason_code}): ${validation.explanation}`,
      );
    }

    const sourceContentSha256 = crypto
      .createHash('sha256')
      .update(parent.originalText, 'utf8')
      .digest('hex');

    const created = await this.prisma.$transaction(async (tx) => {
      const row = await tx.authenticDerivedRecord.create({
        data: {
          sourceRecordRefId: parent.id,
          sourceRecordId: parent.recordId,
          sourceContentSha256,
          track: parent.track,
          isAuthenticSource: false,
          transformationType: dto.transformationType as DerivedTransformationType,
          targetLanguage: dto.targetLanguage,
          derivedTitle: dto.derivedTitle?.trim() || null,
          derivedText: dto.derivedText,
          provider: dto.provider.trim(),
          modelName: dto.modelName?.trim() || null,
          policyVersion: validation.policy_version || LANGUAGE_POLICY_VERSION,
          reviewStatus: QualityReviewStatus.PENDING_REVIEW,
          reviewNotes: dto.reviewNotes?.trim() || null,
          createdById: actorId,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_DERIVED_RECORD_CREATED',
          entityName: 'AuthenticDerivedRecord',
          entityId: row.id,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            sourceRecordId: parent.recordId,
            sourceContentSha256,
            track: parent.track,
            isAuthenticSource: false,
            transformationType: dto.transformationType,
            targetLanguage: dto.targetLanguage,
            provider: dto.provider.trim(),
            modelName: dto.modelName?.trim() || null,
            languageValidationOutcome: validation.outcome,
            policyVersion: validation.policy_version,
          },
        },
      });

      return row;
    });

    return {
      derivedRecord: created,
      languageValidation: {
        outcome: validation.outcome,
        detectedLanguage: validation.detected_primary_language,
        reasonCode: validation.reason_code,
        thaiProportion: validation.metrics.thai_proportion,
        englishUnmaskedProportion: validation.metrics.english_unmasked_proportion,
      },
    };
  }

  /**
   * Lists non-destructive derived records linked to a specific authentic source record.
   */
  async listDerivedRecords(params: {
    recordIdentifier: string;
    actorId: string;
    actorRole: UserRole;
  }) {
    const { recordIdentifier, actorId, actorRole } = params;

    const parent = await this.prisma.authenticDatasetRecord.findFirst({
      where: {
        OR: [{ id: recordIdentifier }, { recordId: recordIdentifier }],
      },
      select: {
        id: true,
        recordId: true,
        track: true,
        originalLanguage: true,
        assignedAnnotatorId: true,
      },
    });

    if (!parent) {
      throw new NotFoundException(`AuthenticDatasetRecord '${recordIdentifier}' not found.`);
    }

    this.assertTrackReadAccess(actorRole, parent.track);
    if (actorRole === UserRole.ANNOTATOR && parent.assignedAnnotatorId !== actorId) {
      throw new ForbiddenException(
        `ANNOTATOR '${actorId}' is not assigned to authentic record '${parent.recordId}'.`,
      );
    }

    const items = await this.prisma.authenticDerivedRecord.findMany({
      where: { sourceRecordRefId: parent.id },
      orderBy: { createdAt: 'desc' },
    });

    return {
      sourceRecordId: parent.recordId,
      track: parent.track,
      originalLanguage: parent.originalLanguage,
      count: items.length,
      items,
    };
  }

  /**
   * Reviews a derived/translated record without converting it into authentic source content.
   */
  async reviewDerivedRecord(params: {
    derivedId: string;
    dto: ReviewDerivedRecordDto;
    actorId: string;
    actorRole: UserRole;
    ipAddress?: string;
  }) {
    const { derivedId, dto, actorId, actorRole, ipAddress } = params;
    this.rbac.assertPermission(actorRole, AuthenticAction.REVIEW_RECORD_QA);

    if (dto.reviewStatus === QualityReviewStatus.OVERRIDDEN && actorRole !== UserRole.ADMIN) {
      throw new ForbiddenException('Only ADMIN can set OVERRIDDEN on a derived record.');
    }

    const existing = await this.prisma.authenticDerivedRecord.findUnique({
      where: { id: derivedId },
      include: {
        sourceRecord: {
          select: {
            recordId: true,
            track: true,
            assignedAnnotatorId: true,
          },
        },
      },
    });

    if (!existing) {
      throw new NotFoundException(`AuthenticDerivedRecord '${derivedId}' not found.`);
    }

    if (actorRole === UserRole.ANNOTATOR) {
      if (existing.track !== AuthenticTrack.TRACK_A_COMMERCIAL) {
        throw new ForbiddenException('ANNOTATOR cannot review Track B derived records.');
      }
      if (existing.sourceRecord.assignedAnnotatorId !== actorId) {
        throw new ForbiddenException(
          `ANNOTATOR '${actorId}' is not assigned to source record '${existing.sourceRecord.recordId}'.`,
        );
      }
    }

    const previousReviewStatus = existing.reviewStatus;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.authenticDerivedRecord.update({
        where: { id: derivedId },
        data: {
          reviewStatus: dto.reviewStatus,
          reviewedById: actorId,
          reviewNotes: dto.reviewNotes.trim(),
          reviewedAt: new Date(),
        },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_DERIVED_RECORD_REVIEWED',
          entityName: 'AuthenticDerivedRecord',
          entityId: derivedId,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            sourceRecordId: existing.sourceRecordId,
            track: existing.track,
            isAuthenticSource: false,
            previousReviewStatus,
            newReviewStatus: dto.reviewStatus,
            reviewNotes: dto.reviewNotes.trim(),
          },
        },
      });

      return updated;
    });
  }

  /**
   * Read-only diagnostic audit of synthetic dataset_records language consistency.
   * Never mutates existing rows; clearly labels output as SYNTHETIC_DIAGNOSTIC_ONLY.
   */
  async evaluateSyntheticDatasetRecordsLanguage(params: {
    dto: EvaluateSyntheticLanguageDto;
    actorRole: UserRole;
  }) {
    const { dto, actorRole } = params;
    if (
      actorRole !== UserRole.ADMIN &&
      actorRole !== UserRole.ML_ENGINEER &&
      actorRole !== UserRole.AUDITOR
    ) {
      throw new ForbiddenException(
        `Role '${actorRole}' is not permitted to run synthetic language diagnostics.`,
      );
    }

    const targetLanguage = dto.targetLanguage ?? 'th';
    const rows = await this.prisma.datasetRecord.findMany({
      where: {
        language: targetLanguage,
        isSynthetic: true,
        ...(dto.datasetType ? { datasetType: dto.datasetType } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: dto.limit ?? 50,
      select: {
        id: true,
        datasetType: true,
        language: true,
        isSynthetic: true,
        content: true,
      },
    });

    if (rows.length === 0) {
      return {
        scope: 'SYNTHETIC_DIAGNOSTIC_ONLY',
        isAuthenticSource: false,
        targetLanguage,
        evaluatedCount: 0,
        summary: null,
        results: [],
      };
    }

    const client = this.getFastApiClient();
    const batchResp = await client.validateBatch({
      target_language: targetLanguage,
      items: rows.map((r) => ({
        record_id: r.id,
        target_language: targetLanguage,
        record_type: r.datasetType,
        structured_payload:
          r.content && typeof r.content === 'object' && !Array.isArray(r.content)
            ? (r.content as Record<string, unknown>)
            : {},
      })),
    });

    return {
      scope: 'SYNTHETIC_DIAGNOSTIC_ONLY',
      isAuthenticSource: false,
      targetLanguage,
      evaluatedCount: rows.length,
      summary: batchResp.summary,
      results: batchResp.results,
    };
  }
}
