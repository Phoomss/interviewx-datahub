import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import {
  AiExportProfileType,
  InterviewDatasetLifecycle,
  Prisma,
} from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { MinioService } from '../storage/minio.service';
import { ExportAiProfileDto, ImportCsvReviewsDto } from './dto/multidimensional.dto';
import { parseCsvRows } from './ingestion-normalization.service';

const PII_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'email', regex: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i },
  { label: 'thai_national_id', regex: /\b\d{1}[-\s]?\d{4}[-\s]?\d{5}[-\s]?\d{2}[-\s]?\d{1}\b/ },
  { label: 'phone_number', regex: /(?:\+66|0)[689]\d{1}[-\s]?\d{3}[-\s]?\d{4}\b/ },
];

export function detectPiiInPayload(text: string): string[] {
  const hits: string[] = [];
  for (const p of PII_PATTERNS) {
    if (p.regex.test(text)) hits.push(p.label);
  }
  return hits;
}

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

@Injectable()
export class CoverageAndExportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly minio: MinioService,
  ) {}

  /**
   * Multi-dimensional coverage & quality gap analysis across Role, Experience Level,
   * Question Type, Competency, Evaluation Framework, Rubric, Review Status,
   * Provenance Status, and Deduplication Status.
   */
  async getCoverageAnalysis() {
    const [questions, competencies, frameworks, rubrics, dedupFindings, batches] =
      await Promise.all([
        this.prisma.interviewQuestionBankItem.findMany({
          include: {
            competencyLinks: { include: { competency: true } },
            frameworkLinks: { include: { framework: true } },
            rubricLinks: { include: { rubric: true } },
          },
        }),
        this.prisma.interviewCompetency.findMany(),
        this.prisma.interviewEvaluationFramework.findMany({
          include: { _count: { select: { rubrics: true } } },
        }),
        this.prisma.interviewFlexibleRubric.findMany(),
        this.prisma.interviewDeduplicationFinding.findMany(),
        this.prisma.interviewIngestionBatch.findMany({ orderBy: { createdAt: 'desc' }, take: 10 }),
      ]);

    const tally = <T extends string>(items: T[]): Record<string, number> => {
      const map: Record<string, number> = {};
      for (const k of items) map[k] = (map[k] ?? 0) + 1;
      return map;
    };

    const totalRecords = questions.length;
    const uniqueRecords = questions.filter((q) => q.dedupClassification === 'UNIQUE').length;
    const approvedRecords = questions.filter(
      (q) => q.lifecycleStatus === 'APPROVED' || q.lifecycleStatus === 'PUBLISHED',
    ).length;
    const pendingRecords = questions.filter((q) =>
      ['RAW', 'EXTRACTED', 'NORMALIZED', 'AUTOMATED_VALIDATION', 'VALIDATED', 'PENDING_REVIEW', 'EXPERT_REVIEW'].includes(
        q.lifecycleStatus,
      ),
    ).length;
    const rejectedRecords = questions.filter(
      (q) => q.lifecycleStatus === 'REJECTED' || q.lifecycleStatus === 'NEEDS_REVISION',
    ).length;
    const duplicateRecords = questions.filter((q) =>
      ['EXACT_DUPLICATE', 'NEAR_DUPLICATE', 'DUPLICATE_TEMPLATE'].includes(q.dedupClassification),
    ).length;
    const provenanceVerifiedRecords = questions.filter(
      (q) => q.provenanceVerified || (Array.isArray(q.sourceRefsJson) && q.sourceRefsJson.length > 0),
    ).length;
    const completeEvaluationCriteriaRecords = questions.filter((q) => {
      const hasConcepts = Array.isArray(q.expectedConceptsJson) && q.expectedConceptsJson.length > 0;
      const hasRubric = Boolean(q.rubricId) || q.rubricLinks.length > 0;
      return hasConcepts && hasRubric;
    }).length;

    const byRole = tally(questions.map((q) => q.roleId));
    const byJobFamily = tally(questions.map((q) => q.jobFamily || 'UNASSIGNED'));
    const byExperienceLevel = tally(questions.map((q) => q.careerStage));
    const byQuestionType = tally(questions.map((q) => q.questionType));
    const byCompetency = tally(questions.map((q) => q.competencyId));
    const byReviewStatus = tally(questions.map((q) => q.lifecycleStatus));
    const byDedupClass = tally(questions.map((q) => q.dedupClassification));

    const byFramework: Record<string, number> = {};
    const byRubric: Record<string, number> = {};
    for (const q of questions) {
      if (q.frameworkLinks.length === 0) {
        byFramework.UNLINKED = (byFramework.UNLINKED ?? 0) + 1;
      } else {
        for (const fl of q.frameworkLinks) {
          byFramework[fl.framework.frameworkCode] = (byFramework[fl.framework.frameworkCode] ?? 0) + 1;
        }
      }
      if (q.rubricLinks.length === 0) {
        byRubric[q.rubricId || 'UNLINKED'] = (byRubric[q.rubricId || 'UNLINKED'] ?? 0) + 1;
      } else {
        for (const rl of q.rubricLinks) {
          byRubric[rl.rubric.rubricCode] = (byRubric[rl.rubric.rubricCode] ?? 0) + 1;
        }
      }
    }

    // Actionable Coverage Gaps
    const coverageGaps: Array<{ severity: 'HIGH' | 'MEDIUM' | 'LOW'; category: string; message: string }> = [];

    if (approvedRecords === 0 && totalRecords > 0) {
      coverageGaps.push({
        severity: 'HIGH',
        category: 'APPROVAL_GATE',
        message: `All ${totalRecords} questions are unapproved; Expert Review is required before production AI export.`,
      });
    }
    for (const comp of competencies) {
      const linkedCount = questions.filter(
        (q) =>
          q.competencyId === comp.competencyCode ||
          q.competencyLinks.some((cl) => cl.competencyId === comp.id),
      ).length;
      if (linkedCount === 0) {
        coverageGaps.push({
          severity: 'MEDIUM',
          category: 'MISSING_COMPETENCY_COVERAGE',
          message: `Competency '${comp.competencyCode}' (${comp.name}) has 0 mapped interview questions.`,
        });
      }
    }
    for (const fw of frameworks) {
      if (fw._count.rubrics === 0 && fw.frameworkType !== 'CUSTOM') {
        coverageGaps.push({
          severity: 'LOW',
          category: 'FRAMEWORK_WITHOUT_RUBRIC',
          message: `Evaluation framework '${fw.frameworkCode}' has no attached flexible rubric yet.`,
        });
      }
    }
    const withoutSignals = questions.filter(
      (q) => !Array.isArray(q.expectedSignalsJson) || q.expectedSignalsJson.length === 0,
    ).length;
    if (withoutSignals > 0) {
      coverageGaps.push({
        severity: 'MEDIUM',
        category: 'EVIDENCE_SIGNALS',
        message: `${withoutSignals} question(s) lack structured expectedSignals (POSITIVE/NEGATIVE/MISSING/WEAK/STRONG/UNSUPPORTED_CLAIM).`,
      });
    }
    if (duplicateRecords > 0) {
      coverageGaps.push({
        severity: 'HIGH',
        category: 'DUPLICATES',
        message: `${duplicateRecords} question(s) flagged as duplicate or generic template awaiting SME resolution.`,
      });
    }

    return {
      generatedAtUtc: new Date().toISOString(),
      totals: {
        totalRecords,
        uniqueRecords,
        approvedRecords,
        pendingRecords,
        rejectedRecords,
        duplicateRecords,
        provenanceVerifiedRecords,
        completeEvaluationCriteriaRecords,
        approvalRate: totalRecords > 0 ? Number((approvedRecords / totalRecords).toFixed(4)) : 0,
        provenanceRate: totalRecords > 0 ? Number((provenanceVerifiedRecords / totalRecords).toFixed(4)) : 0,
      },
      distributions: {
        role: byRole,
        jobFamily: byJobFamily,
        experienceLevel: byExperienceLevel,
        questionType: byQuestionType,
        competency: byCompetency,
        framework: byFramework,
        rubric: byRubric,
        reviewStatus: byReviewStatus,
        deduplication: byDedupClass,
      },
      libraryCounts: {
        competencies: competencies.length,
        frameworks: frameworks.length,
        flexibleRubrics: rubrics.length,
        openDedupFindings: dedupFindings.filter((f) => f.reviewStatus === 'PENDING_REVIEW').length,
        recentIngestionBatches: batches.length,
      },
      coverageGaps,
    };
  }

  /**
   * Exports DS03 interview questions into an offline CSV review sheet.
   */
  async exportReviewCsv(): Promise<{ filename: string; csvContent: string; rowCount: number }> {
    const questions = await this.prisma.interviewQuestionBankItem.findMany({
      where: { lifecycleStatus: { not: 'PUBLISHED' } },
      orderBy: { createdAt: 'desc' },
    });

    const headers = [
      'id',
      'questionId',
      'roleId',
      'careerStage',
      'questionType',
      'competencyId',
      'lifecycleStatus',
      'dedupClassification',
      'questionText',
      'decision',
      'reviewNotes',
      'rejectionReason',
    ];

    const lines = [headers.join(',')];
    for (const q of questions) {
      lines.push(
        [
          q.id,
          q.questionId,
          q.roleId,
          q.careerStage,
          q.questionType,
          q.competencyId,
          q.lifecycleStatus,
          q.dedupClassification,
          q.questionText,
          '',
          '',
          '',
        ]
          .map(escapeCsvCell)
          .join(','),
      );
    }

    return {
      filename: `interviewx-sme-review-${new Date().toISOString().slice(0, 10)}.csv`,
      csvContent: lines.join('\n') + '\n',
      rowCount: questions.length,
    };
  }

  /**
   * Controlled CSV Review Re-Import:
   * - Validates every row before updating.
   * - Enforces separation of duties (creator cannot approve their own record).
   * - Records immutable InterviewExpertReviewHistory & AuditLog.
   */
  async importReviewCsv(dto: ImportCsvReviewsDto, reviewerId: string) {
    const rows = parseCsvRows(dto.csvContent);
    if (rows.length === 0) {
      throw new BadRequestException('CSV contains 0 review rows.');
    }

    const batchRef = dto.importBatchRef || `CSV-REV-${Date.now()}`;
    const results: Array<{ row: number; recordId: string; status: 'APPLIED' | 'SKIPPED' | 'ERROR'; reason?: string }> = [];

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const recordId = String(r.id ?? '').trim();
      const decision = String(r.decision ?? '').trim().toUpperCase();
      const notes = String(r.reviewNotes ?? '').trim();
      const rejectionReason = String(r.rejectionReason ?? '').trim() || null;

      if (!decision) {
        results.push({ row: i + 1, recordId, status: 'SKIPPED', reason: 'Empty decision' });
        continue;
      }
      if (!['APPROVED', 'NEEDS_REVISION', 'REJECTED'].includes(decision)) {
        results.push({ row: i + 1, recordId, status: 'ERROR', reason: `Invalid decision '${decision}'` });
        continue;
      }
      if (notes.length < 5) {
        results.push({ row: i + 1, recordId, status: 'ERROR', reason: 'reviewNotes must be >= 5 characters' });
        continue;
      }

      const existing = await this.prisma.interviewQuestionBankItem.findUnique({ where: { id: recordId } });
      if (!existing) {
        results.push({ row: i + 1, recordId, status: 'ERROR', reason: 'Question record not found' });
        continue;
      }
      if (existing.lifecycleStatus === 'PUBLISHED') {
        results.push({ row: i + 1, recordId, status: 'ERROR', reason: 'PUBLISHED records are immutable' });
        continue;
      }
      if (decision === 'APPROVED' && existing.createdById && existing.createdById === reviewerId) {
        results.push({
          row: i + 1,
          recordId,
          status: 'ERROR',
          reason: 'Separation of duties violation: record creator cannot self-approve',
        });
        continue;
      }

      await this.prisma.interviewQuestionBankItem.update({
        where: { id: recordId },
        data: {
          lifecycleStatus: decision as InterviewDatasetLifecycle,
          expertReviewerId: reviewerId,
          expertReviewNotes: notes,
          reviewedAt: new Date(),
        },
      });

      await this.prisma.interviewExpertReviewHistory.create({
        data: {
          datasetFamily: 'DS03_QUESTION_BANK',
          recordId,
          reviewerId,
          previousStatus: existing.lifecycleStatus,
          newStatus: decision as InterviewDatasetLifecycle,
          reviewNotes: notes,
          rejectionReason,
          importBatchRef: batchRef,
        },
      });

      results.push({ row: i + 1, recordId, status: 'APPLIED' });
    }

    await this.prisma.auditLog.create({
      data: {
        userId: reviewerId,
        action: 'CSV_EXPERT_REVIEWS_IMPORTED',
        entityName: 'InterviewExpertReviewHistory',
        entityId: batchRef,
        payloadDiff: {
          totalRows: rows.length,
          applied: results.filter((x) => x.status === 'APPLIED').length,
          errors: results.filter((x) => x.status === 'ERROR').length,
        } as Prisma.InputJsonValue,
      },
    });

    return {
      importBatchRef: batchRef,
      totalRows: rows.length,
      appliedCount: results.filter((x) => x.status === 'APPLIED').length,
      skippedCount: results.filter((x) => x.status === 'SKIPPED').length,
      errorCount: results.filter((x) => x.status === 'ERROR').length,
      results,
    };
  }

  /**
   * 5 Separated AI Export Profiles with profile-specific schema, strict eligibility gates,
   * PII leakage blocker, Dataset Card MD + JSON, Manifest, and SHA-256 checksum.
   */
  async exportAiProfile(dto: ExportAiProfileDto, actorId: string) {
    const existing = await this.prisma.aiProfileExport.findUnique({
      where: { profile_exportVersion: { profile: dto.profile, exportVersion: dto.exportVersion } },
    });
    if (existing) {
      throw new ConflictException(`AI export profile '${dto.profile}' v${dto.exportVersion} already exists.`);
    }

    if (dto.profile === 'FINE_TUNING' && !dto.explicitFineTuningConsent) {
      throw new ForbiddenException(
        'FINE_TUNING export requires explicitFineTuningConsent=true and verified governance eligibility.',
      );
    }

    const approvedStatuses: InterviewDatasetLifecycle[] = ['APPROVED', 'PUBLISHED'];

    const [questions, knowledge, refAnswers, competencies, frameworks, rubrics, coverage] =
      await Promise.all([
        this.prisma.interviewQuestionBankItem.findMany({
          where: {
            lifecycleStatus: { in: approvedStatuses },
            dedupClassification: { not: 'EXACT_DUPLICATE' },
          },
          include: {
            competencyLinks: { include: { competency: true } },
            frameworkLinks: { include: { framework: true } },
            rubricLinks: { include: { rubric: true } },
          },
        }),
        this.prisma.interviewTechnicalKnowledge.findMany({
          where: { lifecycleStatus: { in: approvedStatuses }, licenseTrack: 'TRACK_A_COMMERCIAL' },
        }),
        this.prisma.interviewReferenceAnswer.findMany({
          where: { lifecycleStatus: { in: approvedStatuses } },
        }),
        this.prisma.interviewCompetency.findMany({ where: { status: { in: ['VALIDATED', 'APPROVED', 'PUBLISHED'] } } }),
        this.prisma.interviewEvaluationFramework.findMany({ where: { status: { in: ['VALIDATED', 'APPROVED', 'PUBLISHED'] } } }),
        this.prisma.interviewFlexibleRubric.findMany({ where: { status: { in: ['VALIDATED', 'APPROVED', 'PUBLISHED'] } } }),
        this.getCoverageAnalysis(),
      ]);

    const refByQ = new Map(refAnswers.map((r) => [r.questionId, r]));
    let payloadRows: Array<Record<string, unknown>> = [];

    switch (dto.profile) {
      case AiExportProfileType.RAG_KNOWLEDGE:
        payloadRows = [
          ...questions.map((q) => ({
            doc_type: 'interview_question',
            id: q.questionId,
            role_id: q.roleId,
            experience_level: q.careerStage,
            question_type: q.questionType,
            competency_id: q.competencyId,
            question_text: q.questionText,
            expected_concepts: q.expectedConceptsJson,
            expected_signals: q.expectedSignalsJson,
            frameworks: q.frameworkLinks.map((f) => f.framework.frameworkCode),
            version: q.version,
          })),
          ...knowledge.map((k) => ({
            doc_type: 'technical_knowledge',
            id: k.knowledgeId,
            topic_domain: k.topicDomain,
            scope_type: k.scopeType,
            summary: k.summary,
            key_concepts: k.keyConceptsJson,
            version: k.version,
          })),
          ...competencies.map((c) => ({
            doc_type: 'competency_definition',
            id: c.competencyCode,
            name: c.name,
            category: c.category,
            indicators: c.indicatorsJson,
            version: c.version,
          })),
          ...rubrics.map((r) => ({
            doc_type: 'evaluation_rubric',
            id: r.rubricCode,
            name: r.name,
            scoring_scale: r.scoringScaleJson,
            criteria: r.criteriaJson,
            performance_levels: r.performanceLevelsJson,
            version: r.version,
          })),
        ];
        break;

      case AiExportProfileType.QUESTION_GENERATION:
        payloadRows = questions.map((q) => ({
          question_id: q.questionId,
          role_id: q.roleId,
          job_family: q.jobFamily ?? 'Software Development',
          experience_level: q.careerStage,
          question_type: q.questionType,
          difficulty: q.difficulty,
          competency_id: q.competencyId,
          locale: q.locale,
          question_text: q.questionText,
          follow_up_questions: q.followUpQuestionsJson,
          frameworks: q.frameworkLinks.map((f) => f.framework.frameworkCode),
          version: q.version,
        }));
        break;

      case AiExportProfileType.ANSWER_EVALUATION:
        payloadRows = questions.map((q) => ({
          question_id: q.questionId,
          role_id: q.roleId,
          question_type: q.questionType,
          question_text: q.questionText,
          expected_concepts: q.expectedConceptsJson,
          expected_signals: q.expectedSignalsJson,
          frameworks:
            q.frameworkLinks.length > 0
              ? q.frameworkLinks.map((f) => ({
                  code: f.framework.frameworkCode,
                  type: f.framework.frameworkType,
                  isPrimary: f.isPrimary,
                }))
              : [{ code: 'FW-TECHNICAL', type: 'TECHNICAL', isPrimary: true }],
          rubrics:
            q.rubricLinks.length > 0
              ? q.rubricLinks.map((r) => ({
                  rubricCode: r.rubric.rubricCode,
                  scoringScale: r.rubric.scoringScaleJson,
                  criteria: r.rubric.criteriaJson,
                  weights: r.rubric.weightsJson,
                }))
              : [{ rubricCode: q.rubricId }],
          reference_answer: refByQ.get(q.questionId)?.referenceAnswer ?? null,
          acceptable_alternatives: refByQ.get(q.questionId)?.acceptableAlternativesJson ?? [],
          evidence_policy: 'DO_NOT_INFER_ABSENT_EVIDENCE',
        }));
        break;

      case AiExportProfileType.FEEDBACK_GENERATION:
        payloadRows = questions
          .filter((q) => refByQ.has(q.questionId))
          .map((q) => {
            const ref = refByQ.get(q.questionId)!;
            return {
              question_id: q.questionId,
              role_id: q.roleId,
              question_text: q.questionText,
              key_points: ref.keyPointsJson,
              common_mistakes: ref.commonMistakesJson,
              answer_structure: ref.answerStructure,
              star_components: ref.starComponentsJson,
              expected_signals: q.expectedSignalsJson,
            };
          });
        break;

      case AiExportProfileType.FINE_TUNING:
        payloadRows = questions
          .filter(
            (q) =>
              refByQ.has(q.questionId) &&
              (q.provenanceVerified || (Array.isArray(q.sourceRefsJson) && q.sourceRefsJson.length > 0)),
          )
          .map((q) => {
            const ref = refByQ.get(q.questionId)!;
            return {
              messages: [
                {
                  role: 'system',
                  content:
                    'You are InterviewX AI evaluator. Evaluate strictly from observable candidate evidence without inferring missing claims.',
                },
                {
                  role: 'user',
                  content: `Role: ${q.roleId} (${q.careerStage})\nQuestion: ${q.questionText}`,
                },
                {
                  role: 'assistant',
                  content: ref.referenceAnswer,
                },
              ],
              metadata: {
                question_id: q.questionId,
                version: q.version,
                provenance_refs: q.sourceRefsJson,
              },
            };
          });
        break;
    }

    if (payloadRows.length === 0) {
      throw new BadRequestException(
        `Export blocked for profile '${dto.profile}': 0 eligible APPROVED records matched profile governance criteria.`,
      );
    }

    const format = dto.format ?? 'jsonl';
    let dataBuffer: Buffer;
    if (format === 'json') {
      dataBuffer = Buffer.from(JSON.stringify(payloadRows, null, 2), 'utf8');
    } else if (format === 'csv') {
      const cols = Array.from(new Set(payloadRows.flatMap((r) => Object.keys(r))));
      const csvLines = [
        cols.join(','),
        ...payloadRows.map((row) =>
          cols
            .map((c) => {
              const v = row[c];
              return escapeCsvCell(typeof v === 'object' && v !== null ? JSON.stringify(v) : v);
            })
            .join(','),
        ),
      ];
      dataBuffer = Buffer.from(csvLines.join('\n') + '\n', 'utf8');
    } else {
      dataBuffer = Buffer.from(payloadRows.map((r) => JSON.stringify(r)).join('\n') + '\n', 'utf8');
    }

    // Fail-closed PII Leakage Gate
    const piiHits = detectPiiInPayload(dataBuffer.toString('utf8'));
    if (piiHits.length > 0) {
      throw new ForbiddenException(
        `Export blocked by PII Leakage Gate: detected ${piiHits.join(', ')} in export payload.`,
      );
    }

    const checksumSha256 = crypto.createHash('sha256').update(dataBuffer).digest('hex');
    const createdAtUtc = new Date().toISOString();

    const datasetCardJson = {
      dataset_name: `InterviewX ${dto.profile} Dataset`,
      profile: dto.profile,
      export_version: dto.exportVersion,
      format,
      created_at_utc: createdAtUtc,
      record_count: payloadRows.length,
      approved_only: true,
      pii_scan_passed: true,
      non_star_frameworks_supported: true,
      role_distribution: coverage.distributions.role,
      competency_distribution: coverage.distributions.competency,
      framework_distribution: coverage.distributions.framework,
      approval_rate: coverage.totals.approvalRate,
      provenance_rate: coverage.totals.provenanceRate,
      duplicate_statistics: coverage.distributions.deduplication,
      frameworks_available: frameworks.map((f) => f.frameworkCode),
      checksum_sha256: checksumSha256,
    };

    const datasetCardMd = [
      `# Dataset Card — InterviewX ${dto.profile} (v${dto.exportVersion})`,
      '',
      `- **Export Profile:** \`${dto.profile}\``,
      `- **Version:** \`${dto.exportVersion}\``,
      `- **Format:** \`${format}\``,
      `- **Record Count:** ${payloadRows.length}`,
      `- **Approved Only Enforced:** YES`,
      `- **PII Leakage Scan:** PASSED (0 findings)`,
      `- **SHA-256 Checksum:** \`${checksumSha256}\``,
      `- **Generated At (UTC):** ${createdAtUtc}`,
      '',
      '## Quality & Governance Metrics',
      `- **Approval Rate:** ${(coverage.totals.approvalRate * 100).toFixed(1)}%`,
      `- **Provenance Coverage Rate:** ${(coverage.totals.provenanceRate * 100).toFixed(1)}%`,
      `- **Non-STAR + STAR Frameworks Supported:** ${frameworks.map((f) => f.frameworkCode).join(', ')}`,
      '',
      '## Limitations & Privacy Notice',
      '- Operational candidate PII is excluded by design and verified by automated PII regex gating.',
      '- Anonymization reduces but does not mathematically eliminate all indirect re-identification risk.',
      '- AI evaluators consuming this export must not infer candidate evidence absent from interview responses.',
      '',
    ].join('\n');

    const manifestJson = {
      profile: dto.profile,
      export_version: dto.exportVersion,
      schema_version: '2.0.0',
      created_at_utc: createdAtUtc,
      data_file: `dataset.${format}`,
      data_sha256: checksumSha256,
      dataset_card_md: 'dataset_card.md',
      dataset_card_json: 'dataset_card.json',
      record_count: payloadRows.length,
      eligible_only: true,
      pii_verified: true,
    };

    const storagePrefix = `ai-exports/${dto.profile.toLowerCase()}/${dto.exportVersion}`;
    await this.minio.uploadExportArtifact(
      `${storagePrefix}/dataset.${format}`,
      dataBuffer,
      format === 'csv' ? 'text/csv' : format === 'json' ? 'application/json' : 'application/jsonl',
    );
    await this.minio.uploadExportArtifact(
      `${storagePrefix}/dataset_card.md`,
      Buffer.from(datasetCardMd, 'utf8'),
      'text/markdown',
    );
    await this.minio.uploadExportArtifact(
      `${storagePrefix}/dataset_card.json`,
      Buffer.from(JSON.stringify(datasetCardJson, null, 2), 'utf8'),
      'application/json',
    );
    await this.minio.uploadExportArtifact(
      `${storagePrefix}/export_manifest.json`,
      Buffer.from(JSON.stringify(manifestJson, null, 2), 'utf8'),
      'application/json',
    );

    const record = await this.prisma.aiProfileExport.create({
      data: {
        profile: dto.profile,
        exportVersion: dto.exportVersion,
        format,
        recordCount: payloadRows.length,
        eligibleOnly: true,
        piiVerified: true,
        checksumSha256,
        manifestJson: manifestJson as Prisma.InputJsonValue,
        datasetCardJson: datasetCardJson as Prisma.InputJsonValue,
        datasetCardMd,
        storagePrefix,
        exportedById: actorId,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: 'AI_PROFILE_EXPORTED',
        entityName: 'AiProfileExport',
        entityId: record.id,
        payloadDiff: {
          profile: dto.profile,
          exportVersion: dto.exportVersion,
          recordCount: payloadRows.length,
          checksumSha256,
        } as Prisma.InputJsonValue,
      },
    });

    return record;
  }

  async listAiProfileExports() {
    return this.prisma.aiProfileExport.findMany({
      orderBy: { exportedAt: 'desc' },
      take: 50,
    });
  }
}
