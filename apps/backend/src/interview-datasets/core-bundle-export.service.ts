import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthenticTrack, CoreBundleStatus, Prisma } from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { MinioService } from '../storage/minio.service';
import { INTERVIEW_QUALITY_POLICY_VERSION } from '../authentic/authentic-quality-policy.config';
import { CORE_RUBRIC_DIMENSIONS } from '../authentic/domain-scope.config';
import {
  CoreDatasetManifest,
  computeManifestIntegrityHash,
  verifyFourCoreRubricDimensions,
  verifyManifestIntegrity,
} from './core-import-contract';
import { ExportCoreBundleDto } from './dto/interview-datasets.dto';

function sha256Hex(buf: Buffer): string {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function toJsonlBuffer(rows: unknown[]): Buffer {
  const lines = rows.map((r) => JSON.stringify(r)).join('\n');
  return Buffer.from(lines ? `${lines}\n` : '', 'utf8');
}

@Injectable()
export class CoreBundleExportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly minio: MinioService,
  ) {}

  async listBundles() {
    return this.prisma.coreDatasetExportBundle.findMany({
      orderBy: { exportedAt: 'desc' },
    });
  }

  /**
   * Fail-closed 7-File Core Export Bundle Generator:
   * - Exports ONLY APPROVED/PUBLISHED records (and TRACK_A_COMMERCIAL for DS02).
   * - Requires >=1 DS01, >=1 DS03, and all 4 Core DS04 rubric dimensions.
   * - Computes SHA-256 per file + canonical manifest_integrity_hash.
   */
  async exportCoreBundle(dto: ExportCoreBundleDto, actorId: string) {
    const existing = await this.prisma.coreDatasetExportBundle.findUnique({
      where: { bundleVersion: dto.bundleVersion },
    });
    if (existing) {
      throw new ConflictException(`Bundle version '${dto.bundleVersion}' already exists.`);
    }

    const approvedStatuses = ['APPROVED', 'PUBLISHED'] as const;

    const [ds01, ds02, ds03, ds04, ds05, ds06] = await Promise.all([
      this.prisma.interviewRoleCompetency.findMany({
        where: { lifecycleStatus: { in: [...approvedStatuses] } },
      }),
      this.prisma.interviewTechnicalKnowledge.findMany({
        where: {
          lifecycleStatus: { in: [...approvedStatuses] },
          licenseTrack: AuthenticTrack.TRACK_A_COMMERCIAL,
        },
      }),
      this.prisma.interviewQuestionBankItem.findMany({
        where: { lifecycleStatus: { in: [...approvedStatuses] } },
      }),
      this.prisma.interviewRubricAnchor.findMany({
        where: { lifecycleStatus: { in: [...approvedStatuses] } },
      }),
      this.prisma.interviewReferenceAnswer.findMany({
        where: { lifecycleStatus: { in: [...approvedStatuses] } },
      }),
      this.prisma.interviewEvaluationCase.findMany({
        where: {
          lifecycleStatus: { in: [...approvedStatuses] },
          isGoldStandard: true,
        },
      }),
    ]);

    if (ds01.length === 0 || ds03.length === 0) {
      throw new BadRequestException(
        `Export blocked: minimum 1 APPROVED DS01 (${ds01.length}) and 1 APPROVED DS03 (${ds03.length}) required.`,
      );
    }

    const rubricCheck = verifyFourCoreRubricDimensions(
      ds04.map((r) => r.evaluationDimension),
    );
    if (!rubricCheck.complete) {
      throw new BadRequestException(
        `Export blocked: DS04 missing required Core rubric dimensions: ${rubricCheck.missing.join(', ')}`,
      );
    }

    const files: Record<string, Buffer> = {
      'role_competencies.json': Buffer.from(JSON.stringify(ds01, null, 2), 'utf8'),
      'technical_knowledge.jsonl': toJsonlBuffer(ds02),
      'question_bank.json': Buffer.from(JSON.stringify(ds03, null, 2), 'utf8'),
      'rubric.json': Buffer.from(JSON.stringify(ds04, null, 2), 'utf8'),
      'reference_answers.jsonl': toJsonlBuffer(ds05),
      'evaluation_cases.jsonl': toJsonlBuffer(ds06),
    };

    const fileChecksums: Record<string, string> = {};
    for (const [name, buf] of Object.entries(files)) {
      fileChecksums[name] = sha256Hex(buf);
    }

    const traceability = {
      dataset_version: dto.bundleVersion,
      question_version: ds03[0]?.version ?? '1.0.0',
      rubric_version: ds04[0]?.rubricVersion ?? '1.0.0',
      ai_model_version: dto.aiModelVersion ?? 'gemini-2.0-flash',
      prompt_version: dto.promptVersion ?? '1.0.0',
      evaluation_version: dto.evaluationVersion ?? '1.0.0',
    };

    const compatibility = {
      min_core_schema_version: '001_core.sql',
      rubric_dimensions: CORE_RUBRIC_DIMENSIONS,
      core_db_direct_write: false as const,
    };

    const manifestWithoutHash: Omit<CoreDatasetManifest, 'manifest_integrity_hash'> = {
      dataset_id: 'interviewx-software-it-entry',
      dataset_version: dto.bundleVersion,
      schema_version: '1.0.0',
      created_at_utc: new Date().toISOString(),
      track: 'TRACK_A_COMMERCIAL',
      commercial_allowed: true,
      active_domain: 'SOFTWARE_IT_INTERNSHIP_ENTRY',
      source_references: [],
      record_counts: {
        role_competencies: ds01.length,
        technical_knowledge: ds02.length,
        question_bank: ds03.length,
        rubric_anchors: ds04.length,
        reference_answers: ds05.length,
        evaluation_cases: ds06.length,
      },
      file_checksums: fileChecksums,
      validation_summary: {
        quality_policy_version: INTERVIEW_QUALITY_POLICY_VERSION,
        all_records_expert_approved: true,
        core_rubric_dimensions_complete: true,
      },
      approval_status: 'APPROVED',
      traceability,
      compatibility,
    };

    const manifestIntegrityHash = computeManifestIntegrityHash(manifestWithoutHash);
    const fullManifest: CoreDatasetManifest = {
      ...manifestWithoutHash,
      manifest_integrity_hash: manifestIntegrityHash,
    };

    const storagePrefix = `core-bundles/${dto.bundleVersion}`;
    for (const [name, buf] of Object.entries(files)) {
      const contentType = name.endsWith('.jsonl') ? 'application/jsonl' : 'application/json';
      await this.minio.uploadExportArtifact(`${storagePrefix}/${name}`, buf, contentType);
    }
    await this.minio.uploadExportArtifact(
      `${storagePrefix}/dataset_manifest.json`,
      Buffer.from(JSON.stringify(fullManifest, null, 2), 'utf8'),
      'application/json',
    );

    const bundle = await this.prisma.coreDatasetExportBundle.create({
      data: {
        bundleVersion: dto.bundleVersion,
        schemaVersion: '1.0.0',
        track: AuthenticTrack.TRACK_A_COMMERCIAL,
        status: CoreBundleStatus.EXPORTED,
        recordCountsJson: fullManifest.record_counts as Prisma.InputJsonValue,
        fileChecksumsJson: fileChecksums as Prisma.InputJsonValue,
        manifestJson: fullManifest as unknown as Prisma.InputJsonValue,
        manifestIntegrityHash,
        storagePrefix,
        compatibilityJson: compatibility as Prisma.InputJsonValue,
        traceabilityJson: traceability as Prisma.InputJsonValue,
        exportedById: actorId,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: 'CORE_BUNDLE_EXPORTED',
        entityName: 'CoreDatasetExportBundle',
        entityId: bundle.id,
        payloadDiff: {
          bundleVersion: dto.bundleVersion,
          manifestIntegrityHash,
          recordCounts: fullManifest.record_counts,
        } as Prisma.InputJsonValue,
      },
    });

    return bundle;
  }

  async verifyBundleIntegrity(bundleId: string) {
    const bundle = await this.prisma.coreDatasetExportBundle.findUnique({
      where: { id: bundleId },
    });
    if (!bundle) {
      throw new NotFoundException(`CoreDatasetExportBundle '${bundleId}' not found.`);
    }
    const manifest = bundle.manifestJson as unknown as CoreDatasetManifest;
    const valid = verifyManifestIntegrity(manifest);
    return {
      bundleId: bundle.id,
      bundleVersion: bundle.bundleVersion,
      status: bundle.status,
      manifestIntegrityHash: bundle.manifestIntegrityHash,
      integrityValid: valid,
    };
  }

  async rollbackBundle(bundleId: string, reason: string, actorId: string) {
    const bundle = await this.prisma.coreDatasetExportBundle.findUnique({
      where: { id: bundleId },
    });
    if (!bundle) {
      throw new NotFoundException(`CoreDatasetExportBundle '${bundleId}' not found.`);
    }
    if (bundle.status === CoreBundleStatus.ARCHIVED) {
      throw new ConflictException('Archived bundle cannot be rolled back.');
    }

    const updated = await this.prisma.coreDatasetExportBundle.update({
      where: { id: bundleId },
      data: {
        status: CoreBundleStatus.DEPRECATED,
        deprecatedAt: new Date(),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: 'CORE_BUNDLE_ROLLBACK_DEPRECATED',
        entityName: 'CoreDatasetExportBundle',
        entityId: bundle.id,
        payloadDiff: {
          bundleVersion: bundle.bundleVersion,
          previousStatus: bundle.status,
          newStatus: CoreBundleStatus.DEPRECATED,
          reason,
        } as Prisma.InputJsonValue,
      },
    });

    return updated;
  }
}
