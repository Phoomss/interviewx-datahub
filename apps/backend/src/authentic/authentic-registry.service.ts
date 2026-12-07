import {
  BadRequestException,
  ConflictException,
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
import {
  CreateAuthenticDatasetDto,
  CreateAuthenticSourceDto,
  CreateDatasetVersionDto,
  ListAuthenticDatasetsQueryDto,
} from './dto/authentic.dto';

const AUTHENTIC_GOVERNANCE_ENTITIES = [
  'AuthenticDataset',
  'AuthenticDatasetSource',
  'AuthenticLicenseReview',
  'AuthenticRawArtifact',
  'AuthenticDatasetRecord',
  'AuthenticDatasetVersion',
  'AuthenticDatasetExport',
  'User',
];

@Injectable()
export class AuthenticRegistryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rbac: AuthenticRbacPolicyService,
  ) {}

  /**
   * Register a new Authentic Dataset container.
   * Always starts fail-closed: track=PENDING_REVIEW, commercialAllowed=false.
   */
  async createDataset(
    dto: CreateAuthenticDatasetDto,
    actorId: string,
    actorRole: UserRole,
    ipAddress?: string,
  ) {
    this.rbac.assertPermission(actorRole, AuthenticAction.CREATE_DATASET_OR_SOURCE);

    const existing = await this.prisma.authenticDataset.findUnique({
      where: { slug: dto.slug },
    });
    if (existing) {
      throw new ConflictException(`Authentic dataset slug '${dto.slug}' already exists.`);
    }

    return this.prisma.$transaction(async (tx) => {
      const dataset = await tx.authenticDataset.create({
        data: {
          slug: dto.slug,
          name: dto.name,
          description: dto.description ?? null,
          domainCategory: dto.domainCategory,
          track: AuthenticTrack.PENDING_REVIEW,
          commercialAllowed: false,
          createdById: actorId,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_DATASET_CREATED',
          entityName: 'AuthenticDataset',
          entityId: dataset.id,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            slug: dataset.slug,
            name: dataset.name,
            domainCategory: dataset.domainCategory,
            track: dataset.track,
            commercialAllowed: dataset.commercialAllowed,
          },
        },
      });

      return dataset;
    });
  }

  /**
   * Track-scoped dataset listing enforcing strict Track A / Track B role boundaries.
   */
  async listDatasets(actorRole: UserRole, query: ListAuthenticDatasetsQueryDto = {}) {
    if (actorRole === UserRole.RESEARCHER) {
      this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_B_RESEARCH);
      if (query.track && query.track !== AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
        throw new ForbiddenException(
          'RBAC violation: RESEARCHER may only list TRACK_B_RESEARCH_ONLY datasets.',
        );
      }
      return this.prisma.authenticDataset.findMany({
        where: {
          track: AuthenticTrack.TRACK_B_RESEARCH_ONLY,
          commercialAllowed: false,
          ...(query.domainCategory ? { domainCategory: query.domainCategory } : {}),
        },
        include: {
          _count: { select: { sources: true, versions: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_A_METADATA);

    const isGovernanceWide = actorRole === UserRole.ADMIN || actorRole === UserRole.AUDITOR;
    if (!isGovernanceWide && query.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
      throw new ForbiddenException(
        `RBAC violation: role '${actorRole}' cannot access TRACK_B_RESEARCH_ONLY datasets.`,
      );
    }

    const trackFilter: Prisma.AuthenticDatasetWhereInput['track'] = query.track
      ? query.track
      : isGovernanceWide
        ? undefined
        : { in: [AuthenticTrack.TRACK_A_COMMERCIAL, AuthenticTrack.PENDING_REVIEW] };

    return this.prisma.authenticDataset.findMany({
      where: {
        ...(trackFilter ? { track: trackFilter } : {}),
        ...(query.domainCategory ? { domainCategory: query.domainCategory } : {}),
      },
      include: {
        _count: { select: { sources: true, versions: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getDatasetById(datasetId: string, actorRole: UserRole) {
    const dataset = await this.prisma.authenticDataset.findUnique({
      where: { id: datasetId },
      include: {
        sources: {
          orderBy: { sourceId: 'asc' },
        },
        versions: {
          orderBy: { publishedAt: 'desc' },
        },
      },
    });

    if (!dataset) {
      throw new NotFoundException(`AuthenticDataset '${datasetId}' not found.`);
    }

    if (actorRole === UserRole.RESEARCHER) {
      this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_B_RESEARCH);
      if (dataset.track !== AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
        throw new ForbiddenException(
          'RBAC violation: RESEARCHER can only access TRACK_B_RESEARCH_ONLY datasets.',
        );
      }
      return dataset;
    }

    this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_A_METADATA);
    if (
      dataset.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY &&
      actorRole !== UserRole.ADMIN &&
      actorRole !== UserRole.AUDITOR
    ) {
      throw new ForbiddenException(
        `RBAC violation: role '${actorRole}' cannot access TRACK_B_RESEARCH_ONLY datasets.`,
      );
    }

    return dataset;
  }

  /**
   * Register a new Authentic Dataset Source with all 12 mandatory metadata fields.
   * Fail-closed: NEVER auto-approves commercial eligibility.
   * Class E sources are immediately locked to REJECTED_CLASS_E.
   */
  async registerSource(
    dto: CreateAuthenticSourceDto,
    actorId: string,
    actorRole: UserRole,
    ipAddress?: string,
  ) {
    this.rbac.assertPermission(actorRole, AuthenticAction.CREATE_DATASET_OR_SOURCE);

    const dataset = await this.prisma.authenticDataset.findUnique({
      where: { id: dto.datasetId },
    });
    if (!dataset) {
      throw new NotFoundException(`Target AuthenticDataset '${dto.datasetId}' not found.`);
    }

    const duplicate = await this.prisma.authenticDatasetSource.findUnique({
      where: { sourceId: dto.sourceId },
    });
    if (duplicate) {
      throw new ConflictException(`AuthenticDatasetSource '${dto.sourceId}' already exists.`);
    }

    const isClassE = dto.authenticityType === AuthenticClass.E;
    const initialTrack = isClassE
      ? AuthenticTrack.REJECTED_CLASS_E
      : AuthenticTrack.PENDING_REVIEW;
    const initialStatus = isClassE
      ? AuthenticSourceVerificationStatus.REJECTED_UNVERIFIED_OR_SYNTHETIC
      : AuthenticSourceVerificationStatus.PENDING_LICENSE_REVIEW;

    return this.prisma.$transaction(async (tx) => {
      const source = await tx.authenticDatasetSource.create({
        data: {
          datasetId: dto.datasetId,
          sourceId: dto.sourceId,
          sourceName: dto.sourceName,
          sourceUrl: dto.sourceUrl,
          originalFileName: dto.originalFileName,
          publicationOrUpdateDate: dto.publicationOrUpdateDate,
          collectionDate: new Date(dto.collectionDate),
          license: dto.license,
          licenseUrl: dto.licenseUrl ?? null,
          codeLicenseIfSeparate: dto.codeLicenseIfSeparate ?? null,
          attributionRequirement: dto.attributionRequirement,
          modificationRequirement: dto.modificationRequirement,
          language: dto.language,
          dataCollectionMethod: dto.dataCollectionMethod,
          authenticityType: dto.authenticityType,
          humanGeneratedOrOfficial: dto.humanGeneratedOrOfficial,
          verificationStatus: initialStatus,
          track: initialTrack,
          licenseAllowsCommercial: false,
          projectCommercialApproved: false,
          commercialAllowed: false,
          domainScope: dto.domainScope,
          interviewxCategories: dto.interviewxCategories as Prisma.InputJsonValue,
          notes: dto.notes ?? null,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_SOURCE_REGISTERED',
          entityName: 'AuthenticDatasetSource',
          entityId: source.id,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            sourceId: source.sourceId,
            authenticityType: source.authenticityType,
            track: source.track,
            verificationStatus: source.verificationStatus,
            licenseAllowsCommercial: false,
            projectCommercialApproved: false,
            commercialAllowed: false,
          },
        },
      });

      return source;
    });
  }

  /**
   * Track-scoped listing of authentic sources with all 12 metadata fields and dual commercial flags.
   */
  async listSources(
    actorRole: UserRole,
    filter: { track?: AuthenticTrack; language?: string; authenticityType?: AuthenticClass } = {},
  ) {
    if (actorRole === UserRole.RESEARCHER) {
      this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_B_RESEARCH);
      if (filter.track && filter.track !== AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
        throw new ForbiddenException(
          'RBAC violation: RESEARCHER can only inspect TRACK_B_RESEARCH_ONLY sources.',
        );
      }
      return this.prisma.authenticDatasetSource.findMany({
        where: {
          track: AuthenticTrack.TRACK_B_RESEARCH_ONLY,
          commercialAllowed: false,
          ...(filter.language ? { language: filter.language } : {}),
          ...(filter.authenticityType ? { authenticityType: filter.authenticityType } : {}),
        },
        orderBy: { sourceId: 'asc' },
      });
    }

    this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_A_METADATA);
    const isGovernanceWide = actorRole === UserRole.ADMIN || actorRole === UserRole.AUDITOR;
    if (!isGovernanceWide && filter.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
      throw new ForbiddenException(
        `RBAC violation: role '${actorRole}' cannot access TRACK_B_RESEARCH_ONLY sources.`,
      );
    }

    const trackFilter: Prisma.AuthenticDatasetSourceWhereInput['track'] = filter.track
      ? filter.track
      : isGovernanceWide
        ? undefined
        : { in: [AuthenticTrack.TRACK_A_COMMERCIAL, AuthenticTrack.PENDING_REVIEW] };

    return this.prisma.authenticDatasetSource.findMany({
      where: {
        ...(trackFilter ? { track: trackFilter } : {}),
        ...(filter.language ? { language: filter.language } : {}),
        ...(filter.authenticityType ? { authenticityType: filter.authenticityType } : {}),
      },
      orderBy: { sourceId: 'asc' },
    });
  }

  /**
   * Freeze an immutable AuthenticDatasetVersion snapshot.
   * Computes deterministic SHA-256 content Merkle hash over APPROVED records in the dataset's track.
   * Blocks freezing Pending/Rejected datasets or Track A datasets containing unapproved/Class E sources.
   */
  async freezeDatasetVersion(
    datasetId: string,
    dto: CreateDatasetVersionDto,
    actorId: string,
    actorRole: UserRole,
    ipAddress?: string,
  ) {
    this.rbac.assertPermission(actorRole, AuthenticAction.FREEZE_DATASET_VERSION);

    const dataset = await this.prisma.authenticDataset.findUnique({
      where: { id: datasetId },
      include: { sources: true },
    });
    if (!dataset) {
      throw new NotFoundException(`AuthenticDataset '${datasetId}' not found.`);
    }

    if (
      dataset.track !== AuthenticTrack.TRACK_A_COMMERCIAL &&
      dataset.track !== AuthenticTrack.TRACK_B_RESEARCH_ONLY
    ) {
      throw new BadRequestException(
        `Cannot freeze version for dataset '${dataset.slug}' in track '${dataset.track}'.`,
      );
    }

    if (
      actorRole === UserRole.ML_ENGINEER &&
      dataset.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY
    ) {
      throw new ForbiddenException(
        'RBAC violation: ML_ENGINEER cannot freeze Track B research-only dataset versions.',
      );
    }

    if (dataset.sources.length === 0) {
      throw new BadRequestException(`Dataset '${dataset.slug}' has no registered sources.`);
    }

    if (dataset.sources.some((s) => s.authenticityType === AuthenticClass.E)) {
      throw new BadRequestException(
        `Policy violation: cannot freeze dataset '${dataset.slug}' containing Class E sources.`,
      );
    }

    if (dataset.track === AuthenticTrack.TRACK_A_COMMERCIAL) {
      const invalidSource = dataset.sources.find(
        (s) =>
          s.track !== AuthenticTrack.TRACK_A_COMMERCIAL ||
          !s.licenseAllowsCommercial ||
          !s.projectCommercialApproved ||
          !s.commercialAllowed ||
          s.verificationStatus !== AuthenticSourceVerificationStatus.VERIFIED_APPROVED,
      );
      if (invalidSource) {
        throw new BadRequestException(
          `Commercial version freeze denied: source '${invalidSource.sourceId}' lacks verified dual commercial approval.`,
        );
      }
    }

    const sourceIds = dataset.sources.map((s) => s.id);
    const approvedRecords = await this.prisma.authenticDatasetRecord.findMany({
      where: {
        sourceRefId: { in: sourceIds },
        track: dataset.track,
        commercialAllowed: dataset.track === AuthenticTrack.TRACK_A_COMMERCIAL,
        reviewStatus: AuthenticRecordReviewStatus.APPROVED,
      },
      select: { recordId: true, rawFileSha256: true },
      orderBy: { recordId: 'asc' },
    });

    if (approvedRecords.length === 0) {
      throw new BadRequestException(
        `Cannot freeze version '${dto.versionTag}': zero APPROVED records exist for dataset '${dataset.slug}'.`,
      );
    }

    const hash = crypto.createHash('sha256');
    for (const r of approvedRecords) {
      hash.update(`${r.recordId}:${r.rawFileSha256}\n`);
    }
    const contentMerkleSha256 = hash.digest('hex');

    return this.prisma.$transaction(async (tx) => {
      const version = await tx.authenticDatasetVersion.create({
        data: {
          datasetId: dataset.id,
          versionTag: dto.versionTag,
          track: dataset.track,
          commercialAllowed: dataset.track === AuthenticTrack.TRACK_A_COMMERCIAL,
          recordCount: approvedRecords.length,
          contentMerkleSha256,
          processedS3Uri: dto.processedS3Uri,
          checksumManifestS3Uri: dto.checksumManifestS3Uri,
          attributionS3Uri: dto.attributionS3Uri,
          isFrozen: true,
        },
      });

      await tx.authenticDataset.update({
        where: { id: dataset.id },
        data: { currentVersion: dto.versionTag },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'AUTHENTIC_DATASET_VERSION_FROZEN',
          entityName: 'AuthenticDatasetVersion',
          entityId: version.id,
          ipAddress: ipAddress ?? null,
          payloadDiff: {
            datasetSlug: dataset.slug,
            versionTag: dto.versionTag,
            track: version.track,
            commercialAllowed: version.commercialAllowed,
            recordCount: version.recordCount,
            contentMerkleSha256,
          },
        },
      });

      return version;
    });
  }

  /**
   * Read-only Authentic Governance Audit Log feed (ADMIN & AUDITOR only).
   * Strictly scoped to authentic governance & role-assignment events — NEVER exposes raw candidate PII.
   */
  async listGovernanceAuditLogs(
    actorRole: UserRole,
    params: { limit?: number; offset?: number } = {},
  ) {
    this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_AUDIT_LOGS);

    const take = Math.min(Math.max(params.limit ?? 50, 1), 200);
    const skip = Math.max(params.offset ?? 0, 0);

    const where: Prisma.AuditLogWhereInput = {
      OR: [
        {
          entityName: {
            in: AUTHENTIC_GOVERNANCE_ENTITIES.filter((e) => e !== 'User'),
          },
        },
        {
          entityName: 'User',
          action: 'ROLE_ASSIGNMENT_CHANGED',
        },
      ],
    };

    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        take,
        skip,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          action: true,
          entityName: true,
          entityId: true,
          payloadDiff: true,
          createdAt: true,
          user: {
            select: { id: true, fullName: true, role: true },
          },
        },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return { items, total, limit: take, offset: skip };
  }
}
