import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AuthenticClass,
  AuthenticRecordReviewStatus,
  AuthenticSourceVerificationStatus,
  AuthenticTrack,
  Prisma,
  UserRole,
} from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';

export interface IndexAuthenticRecordInput {
  recordId: string;
  sourceRefId: string;
  rawArtifactId: string;
  importRunId?: string;
  recordType: string;
  track: AuthenticTrack;
  commercialAllowed: boolean;
  domainScope: string;
  originalLanguage: string;
  originalTitle?: string | null;
  originalText: string;
  originalRecordRef: string;
  rawFileSha256: string;
  normalizedFields: Record<string, unknown>;
  reviewStatus?: AuthenticRecordReviewStatus;
}

export interface SearchAuthenticRecordsFilter {
  sourceRefId?: string;
  recordType?: string;
  originalLanguage?: string;
  domainScope?: string;
  searchText?: string;
  limit?: number;
  offset?: number;
}

export interface CanonicalMinioRecord {
  record_id: string;
  track: AuthenticTrack;
  commercial_allowed: boolean;
  original_language: string;
  original_text: string;
  raw_file_sha256: string;
}

export interface ConsistencyVerificationResult {
  isConsistent: boolean;
  postgresCount: number;
  minioCount: number;
  missingInPostgres: string[];
  missingInMinio: string[];
  contentMismatches: string[];
  trackMismatches: string[];
}

const SHA256_REGEX = /^[a-f0-9]{64}$/;

@Injectable()
export class AuthenticRecordRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rbac: AuthenticRbacPolicyService,
  ) {}

  /**
   * Validates strict record invariants before indexing into PostgreSQL.
   * Never overwrites existing verbatim originalText.
   */
  async indexRecordsBatch(
    records: IndexAuthenticRecordInput[],
    actorRole: UserRole,
  ): Promise<{ insertedCount: number }> {
    this.rbac.assertPermission(actorRole, AuthenticAction.INDEX_RECORDS);

    if (records.length === 0) {
      return { insertedCount: 0 };
    }

    for (const rec of records) {
      if (!rec.originalText || rec.originalText.trim().length === 0) {
        throw new BadRequestException(
          `Record '${rec.recordId}' rejected: verbatim originalText cannot be empty.`,
        );
      }
      if (!SHA256_REGEX.test(rec.rawFileSha256)) {
        throw new BadRequestException(
          `Record '${rec.recordId}' rejected: invalid 64-char hex rawFileSha256.`,
        );
      }
      if (rec.track === AuthenticTrack.TRACK_A_COMMERCIAL && !rec.commercialAllowed) {
        throw new ForbiddenException(
          `Track invariant violation on '${rec.recordId}': TRACK_A_COMMERCIAL requires commercialAllowed=true.`,
        );
      }
      if (rec.track !== AuthenticTrack.TRACK_A_COMMERCIAL && rec.commercialAllowed) {
        throw new ForbiddenException(
          `Track invariant violation on '${rec.recordId}': track '${rec.track}' must have commercialAllowed=false.`,
        );
      }
      if (
        rec.recordType === 'auxiliary_workplace_interview_transcript' &&
        rec.track !== AuthenticTrack.TRACK_B_RESEARCH_ONLY
      ) {
        throw new ForbiddenException(
          `Isolation violation on '${rec.recordId}': auxiliary workplace transcripts must remain in TRACK_B_RESEARCH_ONLY.`,
        );
      }
      if (actorRole === UserRole.ML_ENGINEER && rec.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
        throw new ForbiddenException(
          `RBAC violation: ML_ENGINEER cannot index Track B research-only records.`,
        );
      }
    }

    const created = await this.prisma.authenticDatasetRecord.createMany({
      data: records.map((r) => ({
        recordId: r.recordId,
        sourceRefId: r.sourceRefId,
        rawArtifactId: r.rawArtifactId,
        importRunId: r.importRunId ?? null,
        recordType: r.recordType,
        track: r.track,
        commercialAllowed: r.commercialAllowed,
        domainScope: r.domainScope,
        originalLanguage: r.originalLanguage,
        originalTitle: r.originalTitle ?? null,
        originalText: r.originalText,
        originalRecordRef: r.originalRecordRef,
        rawFileSha256: r.rawFileSha256,
        normalizedFields: r.normalizedFields as Prisma.InputJsonValue,
        reviewStatus: r.reviewStatus ?? AuthenticRecordReviewStatus.PENDING_REVIEW,
      })),
      skipDuplicates: true,
    });

    return { insertedCount: created.count };
  }

  /**
   * Hard-scoped Track A Commercial query.
   * - Structurally prevents Track B, Pending, Rejected, or Class E records from ever being returned.
   * - When called by ANNOTATOR, strictly scopes results to records explicitly assigned to actorId
   *   (and allows seeing their assigned PENDING_REVIEW / APPROVED items for QA work).
   */
  async searchCommercialRecords(
    filter: SearchAuthenticRecordsFilter,
    actorRole: UserRole,
    actorId?: string,
  ) {
    this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_A_RECORDS);

    if (actorRole === UserRole.ANNOTATOR && !actorId) {
      throw new ForbiddenException(
        'RBAC violation: ANNOTATOR actorId is required to enforce assigned-record scope.',
      );
    }

    const where: Prisma.AuthenticDatasetRecordWhereInput = {
      track: AuthenticTrack.TRACK_A_COMMERCIAL,
      commercialAllowed: true,
      ...(actorRole === UserRole.ANNOTATOR
        ? { assignedAnnotatorId: actorId }
        : { reviewStatus: AuthenticRecordReviewStatus.APPROVED }),
      source: {
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        licenseAllowsCommercial: true,
        projectCommercialApproved: true,
        commercialAllowed: true,
        authenticityType: { not: AuthenticClass.E },
        verificationStatus: AuthenticSourceVerificationStatus.VERIFIED_APPROVED,
      },
      ...(filter.sourceRefId ? { sourceRefId: filter.sourceRefId } : {}),
      ...(filter.recordType ? { recordType: filter.recordType } : {}),
      ...(filter.originalLanguage ? { originalLanguage: filter.originalLanguage } : {}),
      ...(filter.domainScope ? { domainScope: filter.domainScope } : {}),
      ...(filter.searchText
        ? {
            originalText: {
              contains: filter.searchText,
              mode: 'insensitive',
            },
          }
        : {}),
    };

    const take = Math.min(Math.max(filter.limit ?? 50, 1), 500);
    const skip = Math.max(filter.offset ?? 0, 0);

    const [items, total] = await Promise.all([
      this.prisma.authenticDatasetRecord.findMany({
        where,
        take,
        skip,
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.authenticDatasetRecord.count({ where }),
    ]);

    return { items, total, limit: take, offset: skip };
  }

  /**
   * Assign a Track A record to a specific DataHub ANNOTATOR (ADMIN ONLY).
   * Emits an immutable AuditLog event.
   */
  async assignRecordToAnnotator(params: {
    recordId: string;
    annotatorUserId: string;
    actorId: string;
    actorRole: UserRole;
    note?: string;
    ipAddress?: string;
  }) {
    this.rbac.assertPermission(params.actorRole, AuthenticAction.MANAGE_DATAHUB_ROLES);

    const [record, annotator] = await Promise.all([
      this.prisma.authenticDatasetRecord.findUnique({ where: { recordId: params.recordId } }),
      this.prisma.user.findUnique({
        where: { id: params.annotatorUserId },
        select: { id: true, role: true, isActive: true },
      }),
    ]);

    if (!record) {
      throw new NotFoundException(`Authentic dataset record '${params.recordId}' not found.`);
    }
    if (record.track !== AuthenticTrack.TRACK_A_COMMERCIAL) {
      throw new ForbiddenException(
        `Policy violation: cannot assign non-Track-A record '${params.recordId}' to ANNOTATOR.`,
      );
    }
    if (!annotator || !annotator.isActive || annotator.role !== UserRole.ANNOTATOR) {
      throw new BadRequestException(
        `Target user '${params.annotatorUserId}' must be an active ANNOTATOR.`,
      );
    }

    const previousAnnotatorId = record.assignedAnnotatorId ?? null;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.authenticDatasetRecord.update({
        where: { recordId: params.recordId },
        data: { assignedAnnotatorId: annotator.id },
      });

      await tx.auditLog.create({
        data: {
          userId: params.actorId,
          action: 'AUTHENTIC_RECORD_ANNOTATOR_ASSIGNED',
          entityName: 'AuthenticDatasetRecord',
          entityId: record.id,
          ipAddress: params.ipAddress ?? null,
          payloadDiff: {
            recordId: params.recordId,
            previousAnnotatorId,
            newAnnotatorId: annotator.id,
            note: params.note ?? null,
          },
        },
      });

      return updated;
    });
  }

  /**
   * Hard-scoped Track B Research-Only query.
   * Accessible ONLY to ADMIN and authorized RESEARCHER roles.
   */
  async searchResearchRecords(
    filter: SearchAuthenticRecordsFilter,
    actorRole: UserRole,
  ) {
    this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_B_RESEARCH);

    const where: Prisma.AuthenticDatasetRecordWhereInput = {
      track: AuthenticTrack.TRACK_B_RESEARCH_ONLY,
      commercialAllowed: false,
      source: {
        track: AuthenticTrack.TRACK_B_RESEARCH_ONLY,
        commercialAllowed: false,
        authenticityType: { not: AuthenticClass.E },
      },
      ...(filter.sourceRefId ? { sourceRefId: filter.sourceRefId } : {}),
      ...(filter.recordType ? { recordType: filter.recordType } : {}),
      ...(filter.originalLanguage ? { originalLanguage: filter.originalLanguage } : {}),
      ...(filter.domainScope ? { domainScope: filter.domainScope } : {}),
      ...(filter.searchText
        ? {
            originalText: {
              contains: filter.searchText,
              mode: 'insensitive',
            },
          }
        : {}),
    };

    const take = Math.min(Math.max(filter.limit ?? 50, 1), 500);
    const skip = Math.max(filter.offset ?? 0, 0);

    const [items, total] = await Promise.all([
      this.prisma.authenticDatasetRecord.findMany({
        where,
        take,
        skip,
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.authenticDatasetRecord.count({ where }),
    ]);

    return { items, total, limit: take, offset: skip };
  }

  /**
   * Updates ONLY reviewStatus on a record — strictly preserves originalText,
   * originalLanguage, originalRecordRef, and rawFileSha256 verbatim.
   */
  async updateRecordReviewStatus(params: {
    recordId: string;
    newStatus: AuthenticRecordReviewStatus;
    reviewerId: string;
    actorRole: UserRole;
    reviewNote?: string;
  }) {
    this.rbac.assertPermission(params.actorRole, AuthenticAction.REVIEW_RECORD_QA);

    const existing = await this.prisma.authenticDatasetRecord.findUnique({
      where: { recordId: params.recordId },
    });
    if (!existing) {
      throw new NotFoundException(`Authentic dataset record '${params.recordId}' not found.`);
    }

    if (params.actorRole === UserRole.ANNOTATOR) {
      if (existing.track !== AuthenticTrack.TRACK_A_COMMERCIAL) {
        throw new ForbiddenException(
          `RBAC violation: ANNOTATOR cannot review non-Track-A record '${params.recordId}'.`,
        );
      }
      if (existing.assignedAnnotatorId !== params.reviewerId) {
        throw new ForbiddenException(
          `RBAC violation: ANNOTATOR '${params.reviewerId}' may only review explicitly assigned records.`,
        );
      }
    }

    const previousStatus = existing.reviewStatus;

    return this.prisma.$transaction(async (tx) => {
      // Explicitly update ONLY reviewStatus — originalText/provenance remain untouched
      const updated = await tx.authenticDatasetRecord.update({
        where: { recordId: params.recordId },
        data: { reviewStatus: params.newStatus },
      });

      await tx.auditLog.create({
        data: {
          userId: params.reviewerId,
          action: 'AUTHENTIC_RECORD_REVIEW_UPDATED',
          entityName: 'AuthenticDatasetRecord',
          entityId: existing.id,
          payloadDiff: {
            recordId: params.recordId,
            previousStatus,
            newStatus: params.newStatus,
            reviewNote: params.reviewNote ?? null,
          },
        },
      });

      return updated;
    });
  }

  /**
   * Verifies record count, record IDs, verbatim original_text SHA-256 parity,
   * original_language parity, and track isolation between PostgreSQL and canonical MinIO JSONL.
   */
  async verifyPostgresMinioConsistency(params: {
    sourceRefId: string;
    expectedTrack: AuthenticTrack;
    minioRecords: CanonicalMinioRecord[];
  }): Promise<ConsistencyVerificationResult> {
    const pgRecords = await this.prisma.authenticDatasetRecord.findMany({
      where: { sourceRefId: params.sourceRefId },
      select: {
        recordId: true,
        track: true,
        commercialAllowed: true,
        originalLanguage: true,
        originalText: true,
        rawFileSha256: true,
      },
    });

    const pgMap = new Map(pgRecords.map((r) => [r.recordId, r]));
    const minioMap = new Map(params.minioRecords.map((r) => [r.record_id, r]));

    const missingInPostgres: string[] = [];
    const missingInMinio: string[] = [];
    const contentMismatches: string[] = [];
    const trackMismatches: string[] = [];

    for (const [id, mRec] of minioMap.entries()) {
      const pRec = pgMap.get(id);
      if (!pRec) {
        missingInPostgres.push(id);
        continue;
      }
      if (
        pRec.track !== params.expectedTrack ||
        mRec.track !== params.expectedTrack ||
        pRec.commercialAllowed !== mRec.commercial_allowed
      ) {
        trackMismatches.push(id);
      }
      const pgHash = crypto.createHash('sha256').update(pRec.originalText).digest('hex');
      const minioHash = crypto.createHash('sha256').update(mRec.original_text).digest('hex');
      if (
        pgHash !== minioHash ||
        pRec.originalLanguage !== mRec.original_language ||
        pRec.rawFileSha256 !== mRec.raw_file_sha256
      ) {
        contentMismatches.push(id);
      }
    }

    for (const id of pgMap.keys()) {
      if (!minioMap.has(id)) {
        missingInMinio.push(id);
      }
    }

    const isConsistent =
      pgRecords.length === params.minioRecords.length &&
      missingInPostgres.length === 0 &&
      missingInMinio.length === 0 &&
      contentMismatches.length === 0 &&
      trackMismatches.length === 0;

    return {
      isConsistent,
      postgresCount: pgRecords.length,
      minioCount: params.minioRecords.length,
      missingInPostgres,
      missingInMinio,
      contentMismatches,
      trackMismatches,
    };
  }
}
