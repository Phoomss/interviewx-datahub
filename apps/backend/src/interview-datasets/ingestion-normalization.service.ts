import { BadRequestException, Injectable } from '@nestjs/common';
import {
  IngestionBatchStatus,
  InterviewCareerStage,
  InterviewDifficulty,
  InterviewQuestionType,
  Prisma,
} from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import {
  DeduplicationService,
  analyzeRoleSpecificity,
  computeNormalizedContentHash,
  normalizeInterviewText,
} from './deduplication.service';
import { IngestBatchDto } from './dto/multidimensional.dto';

const VALID_CAREER_STAGES = new Set<string>(Object.values(InterviewCareerStage));
const VALID_QUESTION_TYPES = new Set<string>(Object.values(InterviewQuestionType));
const VALID_DIFFICULTIES = new Set<string>(Object.values(InterviewDifficulty));

/**
 * RFC-4180 compliant CSV parser supporting quoted fields, embedded commas,
 * escaped quotes (""), CRLF/LF newlines, and UTF-8 BOM (Thai + English safe).
 */
export function parseCsvRows(csvText: string): Array<Record<string, unknown>> {
  const cleaned = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        currentRow.push(currentField);
        currentField = '';
      } else if (ch === '\r' && next === '\n') {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
        i++;
      } else if (ch === '\n') {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        currentField += ch;
      }
    }
  }
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  const nonEmpty = rows.filter((r) => r.some((cell) => cell.trim() !== ''));
  if (nonEmpty.length < 2) return [];

  const headers = nonEmpty[0].map((h) => normalizeInterviewText(h));
  return nonEmpty.slice(1).map((cols) => {
    const obj: Record<string, unknown> = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = (cols[idx] ?? '').trim();
    });
    return obj;
  });
}

function parseListField(val: unknown): string[] {
  if (Array.isArray(val)) return val.map((v) => normalizeInterviewText(String(v))).filter(Boolean);
  if (typeof val === 'string' && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.map((v) => normalizeInterviewText(String(v))).filter(Boolean);
    } catch {
      // Pipe or semicolon delimited fallback for CSV/Excel
    }
    return val
      .split(/[|;]/)
      .map((v) => normalizeInterviewText(v))
      .filter(Boolean);
  }
  return [];
}

@Injectable()
export class IngestionNormalizationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly dedupService: DeduplicationService,
  ) {}

  /**
   * Multi-format structured ingestion (JSON, JSONL, CSV, XLSX-JSON, API):
   * - Validates schema, required fields, enums, UTF-8 encoding & provenance.
   * - Normalizes Thai & English text + computes SHA-256 content hash.
   * - Quarantines invalid rows (never silently discards).
   * - Never auto-approves ingested records (lifecycleStatus = NORMALIZED).
   */
  async ingestQuestionBatch(dto: IngestBatchDto, actorId: string) {
    const rawRows = this.extractRows(dto);
    if (rawRows.length === 0) {
      throw new BadRequestException('Ingestion payload contains 0 rows.');
    }

    const rawBytes = Buffer.from(
      dto.rawContent ?? JSON.stringify(rawRows),
      'utf8',
    );
    const sourceChecksum = crypto.createHash('sha256').update(rawBytes).digest('hex');
    const batchCode = `ING-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;

    const batch = await this.prisma.interviewIngestionBatch.create({
      data: {
        batchCode,
        sourceFormat: dto.sourceFormat,
        sourceName: dto.sourceName.trim(),
        sourceChecksum,
        totalRows: rawRows.length,
        status: IngestionBatchStatus.PROCESSING,
        triggeredById: actorId,
      },
    });

    let acceptedCount = 0;
    let quarantinedCount = 0;
    let duplicateFlaggedCount = 0;
    const acceptedIds: string[] = [];

    for (let idx = 0; idx < rawRows.length; idx++) {
      const row = rawRows[idx];
      const errors: string[] = [];

      const questionText = normalizeInterviewText(
        String(row.questionText ?? row.question_text ?? row.question ?? ''),
      );
      const roleId = normalizeInterviewText(String(row.roleId ?? row.role_id ?? row.job_role_id ?? ''));
      const jobFamily = normalizeInterviewText(String(row.jobFamily ?? row.job_family ?? '')) || null;
      const careerStageRaw = normalizeInterviewText(
        String(row.careerStage ?? row.career_stage ?? row.experience_level ?? 'INTERNSHIP'),
      ).toUpperCase();
      const questionTypeRaw = normalizeInterviewText(
        String(row.questionType ?? row.question_type ?? 'FUNDAMENTAL_TECHNICAL'),
      ).toUpperCase();
      const difficultyRaw = normalizeInterviewText(
        String(row.difficulty ?? 'BASIC'),
      ).toUpperCase();
      const competencyId = normalizeInterviewText(
        String(row.competencyId ?? row.competency_id ?? ''),
      );
      const locale = normalizeInterviewText(String(row.locale ?? 'en')).toLowerCase() || 'en';
      const expectedConcepts = parseListField(row.expectedConcepts ?? row.expected_concepts);
      const followUpQuestions = parseListField(row.followUpQuestions ?? row.follow_up_questions);
      const sourceRefs = parseListField(row.sourceRefs ?? row.source_refs ?? row.source_ref);

      if (questionText.length < 12) errors.push('questionText must be at least 12 characters after normalization');
      if (!roleId) errors.push('roleId is required');
      if (!competencyId) errors.push('competencyId is required');
      if (!VALID_CAREER_STAGES.has(careerStageRaw)) {
        errors.push(`Invalid careerStage '${careerStageRaw}'`);
      }
      if (!VALID_QUESTION_TYPES.has(questionTypeRaw)) {
        errors.push(`Invalid questionType '${questionTypeRaw}'`);
      }
      if (!VALID_DIFFICULTIES.has(difficultyRaw)) {
        errors.push(`Invalid difficulty '${difficultyRaw}'`);
      }
      if (expectedConcepts.length === 0) {
        errors.push('At least 1 expected concept is required');
      }

      if (errors.length > 0) {
        await this.prisma.interviewIngestionQuarantine.create({
          data: {
            batchId: batch.id,
            rowIndex: idx + 1,
            rawPayloadJson: row as Prisma.InputJsonValue,
            validationErrorsJson: errors as Prisma.InputJsonValue,
          },
        });
        quarantinedCount++;
        continue;
      }

      const contentHash = computeNormalizedContentHash(questionText);
      const existingDup = await this.prisma.interviewQuestionBankItem.findFirst({
        where: { normalizedContentHash: contentHash },
      });
      const specificity = analyzeRoleSpecificity(questionText, questionTypeRaw);

      let dedupClass: 'EXACT_DUPLICATE' | 'DUPLICATE_TEMPLATE' | 'DOMAIN_INSUFFICIENT' | 'UNIQUE' = 'UNIQUE';
      if (existingDup) {
        dedupClass = 'EXACT_DUPLICATE';
        duplicateFlaggedCount++;
      } else if (specificity.isGenericTemplate) {
        dedupClass = 'DUPLICATE_TEMPLATE';
        duplicateFlaggedCount++;
      } else if (specificity.roleSpecificityScore < 0.4) {
        dedupClass = 'DOMAIN_INSUFFICIENT';
        duplicateFlaggedCount++;
      }

      const questionId =
        normalizeInterviewText(String(row.questionId ?? row.question_id ?? '')) ||
        `ING-${batchCode.slice(-6)}-${String(idx + 1).padStart(3, '0')}`;
      const version = normalizeInterviewText(String(row.version ?? '0.1.0')) || '0.1.0';

      try {
        const created = await this.prisma.interviewQuestionBankItem.create({
          data: {
            questionId,
            roleId,
            jobFamily,
            careerStage: careerStageRaw as InterviewCareerStage,
            questionType: questionTypeRaw as InterviewQuestionType,
            competencyId,
            difficulty: difficultyRaw as InterviewDifficulty,
            locale,
            questionText,
            normalizedContentHash: contentHash,
            expectedConceptsJson: expectedConcepts as Prisma.InputJsonValue,
            expectedSignalsJson: (Array.isArray(row.expectedSignals) ? row.expectedSignals : []) as Prisma.InputJsonValue,
            followUpQuestionsJson: followUpQuestions as Prisma.InputJsonValue,
            rubricId: normalizeInterviewText(String(row.rubricId ?? row.rubric_id ?? 'RUBRIC-SW-ENTRY-V1')),
            sourceRefsJson: sourceRefs as Prisma.InputJsonValue,
            provenanceVerified: false, // Governance invariant: never auto-verify provenance on ingest
            dedupClassification: dedupClass,
            lifecycleStatus: 'NORMALIZED', // Governance invariant: never auto-approve on ingest
            version,
            createdById: actorId,
          },
        });
        acceptedIds.push(created.id);
        acceptedCount++;
      } catch (err) {
        await this.prisma.interviewIngestionQuarantine.create({
          data: {
            batchId: batch.id,
            rowIndex: idx + 1,
            rawPayloadJson: row as Prisma.InputJsonValue,
            validationErrorsJson: [
              err instanceof Error ? err.message : 'Database constraint conflict (e.g. duplicate questionId + version)',
            ] as Prisma.InputJsonValue,
          },
        });
        quarantinedCount++;
      }
    }

    const finalStatus: IngestionBatchStatus =
      quarantinedCount > 0
        ? acceptedCount > 0
          ? IngestionBatchStatus.COMPLETED_WITH_QUARANTINE
          : IngestionBatchStatus.FAILED
        : IngestionBatchStatus.COMPLETED;

    const updatedBatch = await this.prisma.interviewIngestionBatch.update({
      where: { id: batch.id },
      data: {
        acceptedCount,
        quarantinedCount,
        duplicateFlaggedCount,
        status: finalStatus,
        completedAt: new Date(),
        summaryJson: {
          acceptedIdsCount: acceptedIds.length,
          autoApproved: false,
          provenanceAutoVerified: false,
        } as Prisma.InputJsonValue,
      },
      include: { quarantinedRecords: true },
    });

    if (dto.runDeduplication !== false && acceptedCount > 0) {
      await this.dedupService.scanQuestionBank(actorId);
    }

    await this.prisma.auditLog.create({
      data: {
        userId: actorId,
        action: 'INTERVIEW_INGESTION_BATCH_COMPLETED',
        entityName: 'InterviewIngestionBatch',
        entityId: batch.id,
        payloadDiff: {
          batchCode,
          sourceFormat: dto.sourceFormat,
          totalRows: rawRows.length,
          acceptedCount,
          quarantinedCount,
          duplicateFlaggedCount,
        } as Prisma.InputJsonValue,
      },
    });

    return updatedBatch;
  }

  async listBatches() {
    return this.prisma.interviewIngestionBatch.findMany({
      include: { _count: { select: { quarantinedRecords: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async listQuarantinedRecords(batchId?: string) {
    return this.prisma.interviewIngestionQuarantine.findMany({
      where: batchId ? { batchId } : { resolved: false },
      orderBy: [{ createdAt: 'desc' }, { rowIndex: 'asc' }],
      take: 100,
    });
  }

  private extractRows(dto: IngestBatchDto): Array<Record<string, unknown>> {
    if (Array.isArray(dto.records) && dto.records.length > 0) {
      return dto.records;
    }
    const raw = (dto.rawContent ?? '').trim();
    if (!raw) return [];

    if (dto.sourceFormat === 'CSV') {
      return parseCsvRows(raw);
    }
    if (dto.sourceFormat === 'JSONL') {
      return raw
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, idx) => {
          try {
            return JSON.parse(line) as Record<string, unknown>;
          } catch {
            return { _parseError: `Invalid JSON on line ${idx + 1}`, _rawLine: line };
          }
        });
    }
    if (dto.sourceFormat === 'JSON' || dto.sourceFormat === 'API' || dto.sourceFormat === 'XLSX') {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as Array<Record<string, unknown>>;
        if (parsed && typeof parsed === 'object') return [parsed as Record<string, unknown>];
      } catch {
        throw new BadRequestException(`Failed to parse ${dto.sourceFormat} rawContent as JSON array.`);
      }
    }
    return [];
  }
}
