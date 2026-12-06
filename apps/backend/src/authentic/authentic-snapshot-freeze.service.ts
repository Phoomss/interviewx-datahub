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
  AuthenticVersionStatus,
  Prisma,
  UserRole,
} from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticStorageService } from '../storage/authentic-storage.service';
import { AuthenticAction, AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { AuthenticVersionManagerService } from './authentic-version-manager.service';

export interface FrozenVersionManifestSourceEntry {
  source_id: string;
  source_name: string;
  source_url: string;
  original_file_name: string;
  publication_or_update_date: string;
  collection_date: string;
  language: string;
  authenticity_type: string;
  track: string;
  license: string;
  license_url: string | null;
  code_license_if_separate: string | null;
  license_allows_commercial: boolean;
  project_commercial_approved: boolean;
  commercial_allowed: boolean;
  verification_status: string;
  attribution_requirement: string;
  modification_requirement: string;
  latest_license_review_id: string | null;
  raw_artifacts: Array<{
    raw_artifact_id: string;
    original_file_name: string;
    s3_bucket: string;
    s3_object_key: string;
    sha256: string;
    size_bytes: string;
  }>;
}

export interface ImmutableFrozenVersionManifest {
  manifest_schema_version: string;
  dataset_id: string;
  dataset_slug: string;
  version_id: string;
  version_tag: string;
  schema_version: string;
  track: AuthenticTrack;
  commercial_allowed: boolean;
  governance_policy_applied: 'COMMERCIAL_DUAL_APPROVAL_POLICY' | 'RESEARCH_ONLY_GOVERNANCE_POLICY';
  record_count: number;
  quarantined_record_count: number;
  content_merkle_sha256: string;
  sources: FrozenVersionManifestSourceEntry[];
  artifacts: {
    processed_s3_uri: string;
    checksum_manifest_s3_uri: string;
    attribution_s3_uri: string;
  };
  license_eligibility_snapshot: {
    all_sources_verified: boolean;
    all_sources_license_allows_commercial: boolean;
    all_sources_project_commercial_approved: boolean;
    zero_class_e_sources: boolean;
  };
  project_approval_snapshot: {
    approved_by_user_id: string;
    approved_at_utc: string;
    approval_audit_log_id: string;
  };
  timestamps: {
    created_at_utc: string;
    frozen_at_utc: string;
  };
  approval_and_audit_references: {
    approval_audit_log_id: string;
    frozen_by_user_id: string;
    freeze_audit_log_id: string;
  };
  quality_evidence_snapshot?: {
    central_quality_assessment_id: string | null;
    quality_policy_version: string | null;
    assessment_status: string | null;
    review_workflow_state: string | null;
    assessed_at_utc: string | null;
    upstream_evidence_refs: Record<string, unknown> | null;
    independent_readiness_decisions: Array<{
      readiness_evaluation_id: string;
      intended_use: string;
      decision_status: string;
      policy_version: string;
      validator_version: string;
      evaluated_at_utc: string;
      reproducibility_hash: string;
    }>;
  };
  manifest_integrity_hash: string;
}

/**
 * Deterministic canonical JSON serializer (recursively sorts object keys)
 * so manifest_integrity_hash can be verified independently without Registry access.
 */
export function canonicalJsonStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((v) => canonicalJsonStringify(v)).join(',')}]`;
  }
  const keys = Object.keys(value as Record<string, unknown>).sort();
  const entries = keys.map(
    (k) => `${JSON.stringify(k)}:${canonicalJsonStringify((value as Record<string, unknown>)[k])}`,
  );
  return `{${entries.join(',')}}`;
}

export function computeManifestIntegrityHash(
  manifestWithoutHash: Omit<ImmutableFrozenVersionManifest, 'manifest_integrity_hash'>,
): string {
  const canonical = canonicalJsonStringify(manifestWithoutHash);
  return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
}

export function verifyFrozenManifestIndependently(
  manifest: ImmutableFrozenVersionManifest,
): { valid: boolean; expectedHash: string; actualHash: string; errors: string[] } {
  const errors: string[] = [];
  if (!manifest.dataset_id || !manifest.version_id) errors.push('Missing dataset_id or version_id.');
  if (!manifest.sources || manifest.sources.length === 0) errors.push('Manifest contains zero sources.');
  if (manifest.record_count <= 0) errors.push('Frozen version must have record_count > 0.');
  if (manifest.sources.some((s) => s.authenticity_type === 'E')) {
    errors.push('Class E source detected inside frozen manifest.');
  }
  if (
    manifest.track === AuthenticTrack.TRACK_A_COMMERCIAL &&
    (!manifest.commercial_allowed ||
      !manifest.license_eligibility_snapshot.all_sources_license_allows_commercial ||
      !manifest.license_eligibility_snapshot.all_sources_project_commercial_approved)
  ) {
    errors.push('Commercial manifest lacks full dual commercial approval snapshot.');
  }
  if (manifest.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY && manifest.commercial_allowed) {
    errors.push('Research-only manifest cannot have commercial_allowed=true.');
  }

  const { manifest_integrity_hash: recordedHash, ...rest } = manifest;
  const computed = computeManifestIntegrityHash(rest);
  if (computed !== recordedHash) {
    errors.push(`manifest_integrity_hash mismatch: expected ${recordedHash}, computed ${computed}.`);
  }

  return {
    valid: errors.length === 0,
    expectedHash: recordedHash,
    actualHash: computed,
    errors,
  };
}

@Injectable()
export class AuthenticSnapshotFreezeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly rbac: AuthenticRbacPolicyService,
    private readonly versionManager: AuthenticVersionManagerService,
    private readonly storage: AuthenticStorageService,
  ) {}

  /**
   * Executes all 10 mandatory freeze checks, builds the self-contained immutable manifest,
   * writes it write-once to S3 governance storage (when persistToS3=true),
   * and atomically transitions READY_TO_FREEZE -> FROZEN.
   */
  async freezeVersion(params: {
    versionId: string;
    actorId: string;
    actorRole: UserRole;
    processedS3Uri?: string;
    checksumManifestS3Uri?: string;
    attributionS3Uri?: string;
    expectedMinioRecordCount?: number;
    persistManifestToS3?: boolean;
    ipAddress?: string;
  }) {
    this.rbac.assertPermission(params.actorRole, AuthenticAction.FREEZE_DATASET_VERSION);

    const version = await this.prisma.authenticDatasetVersion.findUnique({
      where: { id: params.versionId },
      include: {
        dataset: {
          include: {
            sources: {
              include: {
                rawArtifacts: true,
                licenseReviews: {
                  orderBy: { reviewedAt: 'desc' },
                  take: 1,
                },
              },
              orderBy: { sourceId: 'asc' },
            },
          },
        },
      },
    });

    if (!version) {
      throw new NotFoundException(`AuthenticDatasetVersion '${params.versionId}' not found.`);
    }

    if (version.isFrozen || version.status === AuthenticVersionStatus.FROZEN) {
      throw new ConflictException(
        `Dataset version '${version.versionTag}' is already FROZEN and immutable. Create a new version instead.`,
      );
    }

    if (
      params.actorRole === UserRole.ML_ENGINEER &&
      version.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY
    ) {
      throw new ForbiddenException(
        'RBAC violation: ML_ENGINEER cannot freeze Track B research-only versions.',
      );
    }

    // Check 1: Strict lifecycle prerequisite (MUST be READY_TO_FREEZE — never bypass approval!)
    this.versionManager.assertValidTransition(version.status, AuthenticVersionStatus.FROZEN);

    // Check 2: Schema version & zero critical validation errors
    if (!version.schemaVersion || version.schemaVersion.trim().length === 0) {
      throw new BadRequestException('Freeze check failed: schemaVersion is missing.');
    }
    if (version.criticalValidationErrors > 0) {
      throw new BadRequestException(
        `Freeze check failed: ${version.criticalValidationErrors} outstanding critical validation errors.`,
      );
    }

    // Check 3: Required approval & audit references
    if (!version.approvedById || !version.approvedAt || !version.approvalAuditLogId) {
      throw new BadRequestException(
        'Freeze check failed: missing required governance approval and audit references.',
      );
    }

    const sources = version.dataset.sources;
    if (sources.length === 0) {
      throw new BadRequestException('Freeze check failed: dataset has zero sources.');
    }

    // Check 4: Zero Class E & strict Track Isolation + License Eligibility + Project Commercial Approval
    if (sources.some((s) => s.authenticityType === AuthenticClass.E)) {
      throw new BadRequestException('Freeze check failed: Class E source present.');
    }

    for (const s of sources) {
      if (s.track !== version.track) {
        throw new BadRequestException(
          `Freeze check failed: track isolation violation — source '${s.sourceId}' is '${s.track}', version is '${version.track}'.`,
        );
      }
      if (s.rawArtifacts.length === 0) {
        throw new BadRequestException(
          `Freeze check failed: source '${s.sourceId}' has zero immutable raw artifacts archived.`,
        );
      }
      if (version.track === AuthenticTrack.TRACK_A_COMMERCIAL) {
        if (
          !s.licenseAllowsCommercial ||
          !s.projectCommercialApproved ||
          !s.commercialAllowed ||
          s.verificationStatus !== AuthenticSourceVerificationStatus.VERIFIED_APPROVED
        ) {
          throw new BadRequestException(
            `Freeze check failed: commercial source '${s.sourceId}' lacks full dual commercial approval.`,
          );
        }
      } else if (version.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
        if (s.commercialAllowed || s.projectCommercialApproved) {
          throw new BadRequestException(
            `Freeze check failed: research-only source '${s.sourceId}' cannot have commercial approval flags set.`,
          );
        }
      }
    }

    // Check 5: Artifact URI & SHA-256 manifest references
    const processedS3Uri = params.processedS3Uri || version.processedS3Uri;
    const checksumManifestS3Uri = params.checksumManifestS3Uri || version.checksumManifestS3Uri;
    const attributionS3Uri = params.attributionS3Uri || version.attributionS3Uri;
    if (!processedS3Uri || !checksumManifestS3Uri || !attributionS3Uri) {
      throw new BadRequestException(
        'Freeze check failed: processedS3Uri, checksumManifestS3Uri, and attributionS3Uri are required.',
      );
    }

    // Check 6: Query APPROVED records, verify traceability & record count consistency
    const sourceIds = sources.map((s) => s.id);
    const approvedRecords = await this.prisma.authenticDatasetRecord.findMany({
      where: {
        sourceRefId: { in: sourceIds },
        track: version.track,
        commercialAllowed: version.track === AuthenticTrack.TRACK_A_COMMERCIAL,
        reviewStatus: AuthenticRecordReviewStatus.APPROVED,
      },
      select: {
        recordId: true,
        sourceRefId: true,
        rawArtifactId: true,
        rawFileSha256: true,
      },
      orderBy: { recordId: 'asc' },
    });

    if (approvedRecords.length === 0) {
      throw new BadRequestException(
        `Freeze check failed: zero APPROVED records available for version '${version.versionTag}'.`,
      );
    }

    if (
      params.expectedMinioRecordCount !== undefined &&
      params.expectedMinioRecordCount !== approvedRecords.length
    ) {
      throw new BadRequestException(
        `Freeze check failed: record count mismatch between PostgreSQL (${approvedRecords.length}) and canonical MinIO artifact (${params.expectedMinioRecordCount}).`,
      );
    }

    // Verify record-level SHA-256 traceability & compute deterministic content Merkle SHA-256
    const rawShaSet = new Set(
      sources.flatMap((s) => s.rawArtifacts.map((r) => r.sha256)),
    );
    const merkle = crypto.createHash('sha256');
    for (const r of approvedRecords) {
      if (!rawShaSet.has(r.rawFileSha256)) {
        throw new BadRequestException(
          `Freeze check failed: record '${r.recordId}' rawFileSha256 '${r.rawFileSha256}' does not match any archived raw artifact.`,
        );
      }
      merkle.update(`${r.recordId}:${r.rawFileSha256}\n`);
    }
    const contentMerkleSha256 = merkle.digest('hex');

    const frozenAt = new Date();
    const freezeAuditId = crypto.randomUUID();

    const manifestSources: FrozenVersionManifestSourceEntry[] = sources.map((s) => ({
      source_id: s.sourceId,
      source_name: s.sourceName,
      source_url: s.sourceUrl,
      original_file_name: s.originalFileName,
      publication_or_update_date: s.publicationOrUpdateDate,
      collection_date: s.collectionDate.toISOString(),
      language: s.language,
      authenticity_type: s.authenticityType,
      track: s.track,
      license: s.license,
      license_url: s.licenseUrl,
      code_license_if_separate: s.codeLicenseIfSeparate,
      license_allows_commercial: s.licenseAllowsCommercial,
      project_commercial_approved: s.projectCommercialApproved,
      commercial_allowed: s.commercialAllowed,
      verification_status: s.verificationStatus,
      attribution_requirement: s.attributionRequirement,
      modification_requirement: s.modificationRequirement,
      latest_license_review_id: s.licenseReviews[0]?.id ?? null,
      raw_artifacts: s.rawArtifacts.map((ra) => ({
        raw_artifact_id: ra.id,
        original_file_name: ra.originalFileName,
        s3_bucket: ra.s3Bucket,
        s3_object_key: ra.s3ObjectKey,
        sha256: ra.sha256,
        size_bytes: ra.sizeBytes.toString(),
      })),
    }));

    const licenseSnapshot = {
      all_sources_verified: sources.every(
        (s) =>
          s.verificationStatus === AuthenticSourceVerificationStatus.VERIFIED_APPROVED ||
          s.verificationStatus === AuthenticSourceVerificationStatus.VERIFIED_RESEARCH_ONLY_GATED ||
          s.verificationStatus === AuthenticSourceVerificationStatus.VERIFIED_AUXILIARY_RESEARCH_ONLY,
      ),
      all_sources_license_allows_commercial: sources.every((s) => s.licenseAllowsCommercial),
      all_sources_project_commercial_approved: sources.every((s) => s.projectCommercialApproved),
      zero_class_e_sources: sources.every((s) => s.authenticityType !== AuthenticClass.E),
    };

    // Stage 7: Attach version-bound Quality & Independent Readiness Evidence Snapshot (read-only; never alters M4 checks)
    const latestVersionQa = this.prisma.authenticQualityAssessment?.findFirst
      ? await this.prisma.authenticQualityAssessment.findFirst({
          where: { datasetVersionId: version.id, track: version.track },
          orderBy: { assessedAt: 'desc' },
          select: {
            id: true,
            policyVersion: true,
            assessmentStatus: true,
            reviewWorkflowState: true,
            assessedAt: true,
            upstreamEvidenceRefsJson: true,
          },
        })
      : null;

    const versionReadinessRows = this.prisma.authenticReadinessEvaluation?.findMany
      ? await this.prisma.authenticReadinessEvaluation.findMany({
          where: { datasetVersionId: version.id, track: version.track },
          orderBy: { evaluatedAt: 'desc' },
          select: {
            id: true,
            intendedUse: true,
            decisionStatus: true,
            policyVersion: true,
            validatorVersion: true,
            evaluatedAt: true,
            reproducibilityHash: true,
          },
        })
      : [];

    // Deduplicate to latest evaluation per IntendedUseReadinessType
    const latestByIntendedUse = new Map<string, (typeof versionReadinessRows)[number]>();
    for (const r of versionReadinessRows) {
      if (!latestByIntendedUse.has(r.intendedUse)) {
        latestByIntendedUse.set(r.intendedUse, r);
      }
    }

    const qualityEvidenceSnapshot =
      latestVersionQa || latestByIntendedUse.size > 0
        ? {
            central_quality_assessment_id: latestVersionQa?.id ?? null,
            quality_policy_version: latestVersionQa?.policyVersion ?? null,
            assessment_status: latestVersionQa?.assessmentStatus ?? null,
            review_workflow_state: latestVersionQa?.reviewWorkflowState ?? null,
            assessed_at_utc: latestVersionQa?.assessedAt?.toISOString() ?? null,
            upstream_evidence_refs:
              latestVersionQa?.upstreamEvidenceRefsJson &&
              typeof latestVersionQa.upstreamEvidenceRefsJson === 'object' &&
              !Array.isArray(latestVersionQa.upstreamEvidenceRefsJson)
                ? (latestVersionQa.upstreamEvidenceRefsJson as Record<string, unknown>)
                : null,
            independent_readiness_decisions: Array.from(latestByIntendedUse.values())
              .sort((a, b) => a.intendedUse.localeCompare(b.intendedUse))
              .map((r) => ({
                readiness_evaluation_id: r.id,
                intended_use: r.intendedUse,
                decision_status: r.decisionStatus,
                policy_version: r.policyVersion,
                validator_version: r.validatorVersion,
                evaluated_at_utc: r.evaluatedAt.toISOString(),
                reproducibility_hash: r.reproducibilityHash,
              })),
          }
        : undefined;

    const manifestBase: Omit<ImmutableFrozenVersionManifest, 'manifest_integrity_hash'> = {
      manifest_schema_version: '1.0.0',
      dataset_id: version.dataset.id,
      dataset_slug: version.dataset.slug,
      version_id: version.id,
      version_tag: version.versionTag,
      schema_version: version.schemaVersion,
      track: version.track,
      commercial_allowed: version.track === AuthenticTrack.TRACK_A_COMMERCIAL,
      governance_policy_applied:
        version.track === AuthenticTrack.TRACK_A_COMMERCIAL
          ? 'COMMERCIAL_DUAL_APPROVAL_POLICY'
          : 'RESEARCH_ONLY_GOVERNANCE_POLICY',
      record_count: approvedRecords.length,
      quarantined_record_count: version.quarantinedRecordCount,
      content_merkle_sha256: contentMerkleSha256,
      sources: manifestSources,
      artifacts: {
        processed_s3_uri: processedS3Uri,
        checksum_manifest_s3_uri: checksumManifestS3Uri,
        attribution_s3_uri: attributionS3Uri,
      },
      license_eligibility_snapshot: licenseSnapshot,
      project_approval_snapshot: {
        approved_by_user_id: version.approvedById,
        approved_at_utc: version.approvedAt.toISOString(),
        approval_audit_log_id: version.approvalAuditLogId,
      },
      timestamps: {
        created_at_utc: version.createdAt.toISOString(),
        frozen_at_utc: frozenAt.toISOString(),
      },
      approval_and_audit_references: {
        approval_audit_log_id: version.approvalAuditLogId,
        frozen_by_user_id: params.actorId,
        freeze_audit_log_id: freezeAuditId,
      },
      ...(qualityEvidenceSnapshot ? { quality_evidence_snapshot: qualityEvidenceSnapshot } : {}),
    };

    const manifestIntegrityHash = computeManifestIntegrityHash(manifestBase);
    const fullManifest: ImmutableFrozenVersionManifest = {
      ...manifestBase,
      manifest_integrity_hash: manifestIntegrityHash,
    };

    const manifestJsonBuf = Buffer.from(JSON.stringify(fullManifest, null, 2), 'utf-8');
    const manifestObjectKey = `versions/${version.dataset.slug}/${version.versionTag}/version_manifest.json`;
    let versionManifestS3Uri = `s3://authentic-governance-artifacts/${manifestObjectKey}`;
    let versionManifestSha256 = crypto.createHash('sha256').update(manifestJsonBuf).digest('hex');

    if (params.persistManifestToS3 !== false) {
      const uploadRes = await this.storage.uploadGovernanceArtifactImmutable({
        actorRole: UserRole.ADMIN,
        track: version.track,
        objectKey: manifestObjectKey,
        buffer: manifestJsonBuf,
        contentType: 'application/json',
      });
      versionManifestS3Uri = `s3://${uploadRes.bucket}/${uploadRes.objectKey}`;
      versionManifestSha256 = uploadRes.sha256;
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.auditLog.create({
        data: {
          id: freezeAuditId,
          userId: params.actorId,
          action: 'AUTHENTIC_VERSION_FROZEN',
          entityName: 'AuthenticDatasetVersion',
          entityId: version.id,
          ipAddress: params.ipAddress ?? null,
          payloadDiff: {
            datasetSlug: version.dataset.slug,
            versionTag: version.versionTag,
            track: version.track,
            commercialAllowed: fullManifest.commercial_allowed,
            recordCount: approvedRecords.length,
            contentMerkleSha256,
            versionManifestS3Uri,
            versionManifestSha256,
            manifestIntegrityHash,
          },
        },
      });

      const frozen = await tx.authenticDatasetVersion.update({
        where: { id: version.id },
        data: {
          status: AuthenticVersionStatus.FROZEN,
          isFrozen: true,
          recordCount: approvedRecords.length,
          contentMerkleSha256,
          processedS3Uri,
          checksumManifestS3Uri,
          attributionS3Uri,
          versionManifestS3Uri,
          versionManifestSha256,
          manifestSnapshotJson: fullManifest as unknown as Prisma.InputJsonValue,
          licenseSnapshotJson: licenseSnapshot as unknown as Prisma.InputJsonValue,
          frozenById: params.actorId,
          frozenAt,
          freezeAuditLogId: freezeAuditId,
          publishedAt: frozenAt,
        },
      });

      await tx.authenticDataset.update({
        where: { id: version.dataset.id },
        data: { currentVersion: version.versionTag },
      });

      return { version: frozen, manifest: fullManifest };
    });
  }

  /**
   * Retrieves a frozen version's immutable manifest and runs independent cryptographic verification.
   */
  async getAndVerifyFrozenManifest(versionId: string, actorRole: UserRole) {
    const version = await this.prisma.authenticDatasetVersion.findUnique({
      where: { id: versionId },
    });
    if (!version) {
      throw new NotFoundException(`AuthenticDatasetVersion '${versionId}' not found.`);
    }

    if (actorRole === UserRole.RESEARCHER) {
      this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_B_RESEARCH);
      if (version.track !== AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
        throw new ForbiddenException(
          'RBAC violation: RESEARCHER can only inspect Track B research-only manifests.',
        );
      }
    } else if (actorRole === UserRole.AUDITOR) {
      this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_GOVERNANCE_REPORTS);
    } else {
      this.rbac.assertPermission(actorRole, AuthenticAction.VIEW_TRACK_A_METADATA);
      if (
        version.track === AuthenticTrack.TRACK_B_RESEARCH_ONLY &&
        actorRole !== UserRole.ADMIN
      ) {
        throw new ForbiddenException(
          `RBAC violation: role '${actorRole}' cannot inspect Track B research-only manifests.`,
        );
      }
    }

    if (!version.isFrozen || !version.manifestSnapshotJson) {
      throw new BadRequestException(
        `Version '${version.versionTag}' is not frozen yet (status=${version.status}).`,
      );
    }

    const manifest = version.manifestSnapshotJson as unknown as ImmutableFrozenVersionManifest;
    const verification = verifyFrozenManifestIndependently(manifest);
    return { manifest, verification };
  }
}
