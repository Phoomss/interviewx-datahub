import { describe, it, expect, mock } from 'bun:test';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import {
  analyzeRoleSpecificity,
  computeJaccardSimilarity,
  computeNormalizedContentHash,
  computeTfIdfCosine,
  normalizeInterviewText,
  tokenizeThaiEnglish,
} from './deduplication.service';
import {
  CoverageAndExportService,
  detectPiiInPayload,
} from './coverage-and-export.service';
import {
  DEFAULT_EVALUATION_DIMENSIONS,
  DEFAULT_EVALUATION_FRAMEWORKS,
  EvaluationFrameworkService,
} from './evaluation-framework.service';
import {
  IngestionNormalizationService,
  parseCsvRows,
} from './ingestion-normalization.service';
import { InterviewDatasetFamily } from './dto/interview-datasets.dto';
import { InterviewDatasetsService } from './interview-datasets.service';

describe('Multi-Dimensional Interview Evaluation, Normalization, Dedup & Governance', () => {
  describe('Thai/English Normalization & CSV Parsing', () => {
    it('normalizes Unicode NFC, strips zero-width chars, and produces identical content hashes', () => {
      const a = '\uFEFF  Explain\u200B  HTTP   “GET” vs ‘POST’!  ';
      const b = 'Explain HTTP "GET" vs \'POST\'';
      expect(normalizeInterviewText(a)).toBe('Explain HTTP "GET" vs \'POST\'!');
      expect(computeNormalizedContentHash(a)).toBe(computeNormalizedContentHash(b));
    });

    it('parses RFC-4180 CSV with UTF-8 BOM, Thai text, and quoted commas', () => {
      const csv = '\uFEFFquestionId,roleId,questionText\nQ-1,backend_developer,"อธิบายความต่างระหว่าง HTTP GET, POST และ PUT"\n';
      const rows = parseCsvRows(csv);
      expect(rows.length).toBe(1);
      expect(rows[0].questionId).toBe('Q-1');
      expect(rows[0].questionText).toBe('อธิบายความต่างระหว่าง HTTP GET, POST และ PUT');
    });
  });

  describe('Multi-Stage Deduplication & Role-Masked Generic Template Detection', () => {
    it('flags generic template disguised as role-specific technical question', () => {
      const generic = analyzeRoleSpecificity(
        'What challenges have you faced in your job?',
        'ROLE_SPECIFIC_TECHNICAL',
      );
      expect(generic.isGenericTemplate).toBe(true);
      expect(generic.roleSpecificityScore).toBeLessThan(0.4);
    });

    it('recognizes genuinely technical PostgreSQL indexing question as domain-specific', () => {
      const technical = analyzeRoleSpecificity(
        'How would you optimize database indexing for a high-throughput PostgreSQL service?',
        'ROLE_SPECIFIC_TECHNICAL',
      );
      expect(technical.isGenericTemplate).toBe(false);
      expect(technical.roleSpecificityScore).toBeGreaterThanOrEqual(0.8);
      expect(technical.matchedTechnicalTerms).toContain('postgresql');
      expect(technical.matchedTechnicalTerms).toContain('indexing');
    });

    it('computes lexical Jaccard and TF-IDF cosine similarity accurately on bilingual text', () => {
      const t1 = tokenizeThaiEnglish('How does PostgreSQL B-Tree indexing improve SQL query performance?');
      const t2 = tokenizeThaiEnglish('How does PostgreSQL indexing speed up SQL query latency?');
      const t3 = tokenizeThaiEnglish('Explain React useEffect cleanup for event listeners in frontend components.');

      const jaccardHigh = computeJaccardSimilarity(t1, t2);
      const jaccardLow = computeJaccardSimilarity(t1, t3);
      expect(jaccardHigh).toBeGreaterThan(jaccardLow);

      const tfidfHigh = computeTfIdfCosine(t1, t2, [t1, t2, t3]);
      const tfidfLow = computeTfIdfCosine(t1, t3, [t1, t2, t3]);
      expect(tfidfHigh).toBeGreaterThan(tfidfLow);
    });
  });

  describe('Non-STAR Multi-Dimensional Evaluation Library', () => {
    it('defines 17 configurable evaluation dimensions and 9 frameworks where STAR is non-mandatory', () => {
      expect(DEFAULT_EVALUATION_DIMENSIONS.length).toBe(17);
      expect(DEFAULT_EVALUATION_FRAMEWORKS.length).toBe(9);
      const nonStarCount = DEFAULT_EVALUATION_FRAMEWORKS.filter(
        (f) => f.frameworkType !== 'STAR_BEHAVIORAL',
      ).length;
      expect(nonStarCount).toBe(8);
    });

    it('validates flexible rubric weight sums and rejects invalid negative/over-100 weights', async () => {
      const mockPrisma: any = {
        interviewEvaluationFramework: {
          findUnique: mock().mockResolvedValue({ id: 'fw-1', frameworkCode: 'FW-TECHNICAL' }),
        },
      };
      const service = new EvaluationFrameworkService(mockPrisma);
      await expect(
        service.createFlexibleRubric(
          {
            rubricCode: 'RUB-BAD',
            frameworkId: 'fw-1',
            name: 'Invalid Rubric',
            scoringScale: { min: 0, max: 100 },
            criteria: [{ key: 'a', label: 'A' }],
            performanceLevels: [{ level: 'High' }],
            weights: { a: 150 },
          },
          'admin-1',
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Ingestion Quarantine & Governance Invariants', () => {
    it('quarantines invalid rows instead of discarding and NEVER auto-approves valid rows', async () => {
      const createdQuarantines: any[] = [];
      const createdQuestions: any[] = [];
      const mockPrisma: any = {
        interviewIngestionBatch: {
          create: mock().mockResolvedValue({ id: 'batch-1', batchCode: 'ING-TEST' }),
          update: mock().mockImplementation(({ data }: any) => Promise.resolve({ id: 'batch-1', ...data, quarantinedRecords: createdQuarantines })),
        },
        interviewIngestionQuarantine: {
          create: mock().mockImplementation(({ data }: any) => {
            createdQuarantines.push(data);
            return Promise.resolve(data);
          }),
        },
        interviewQuestionBankItem: {
          findFirst: mock().mockResolvedValue(null),
          create: mock().mockImplementation(({ data }: any) => {
            createdQuestions.push(data);
            return Promise.resolve({ id: 'q-new', ...data });
          }),
        },
        auditLog: { create: mock().mockResolvedValue({}) },
      };
      const mockDedup: any = { scanQuestionBank: mock().mockResolvedValue({}) };
      const svc = new IngestionNormalizationService(mockPrisma, mockDedup);

      const res = await svc.ingestQuestionBatch(
        {
          sourceFormat: 'JSON',
          sourceName: 'unit-test.json',
          runDeduplication: false,
          records: [
            { questionText: 'short', roleId: '', competencyId: '' }, // invalid -> quarantine
            {
              questionText: 'How does HTTP caching with ETag and Cache-Control reduce API latency?',
              roleId: 'backend_developer',
              careerStage: 'ENTRY_LEVEL',
              questionType: 'ROLE_SPECIFIC_TECHNICAL',
              competencyId: 'COMP-API-FUNDAMENTALS',
              expectedConcepts: ['ETag', 'Cache-Control', '304 Not Modified'],
            },
          ],
        },
        'ingestor-1',
      );

      expect(createdQuarantines.length).toBe(1);
      expect(createdQuestions.length).toBe(1);
      expect(createdQuestions[0].lifecycleStatus).toBe('NORMALIZED');
      expect(createdQuestions[0].provenanceVerified).toBe(false);
      expect(res.status).toBe('COMPLETED_WITH_QUARANTINE');
    });
  });

  describe('Security: Separation of Duties, PII Gate & Fine-Tuning Consent', () => {
    it('enforces separation of duties: blocks record creator from self-approving', async () => {
      const mockPrisma: any = {
        interviewQuestionBankItem: {
          findUnique: mock().mockResolvedValue({
            id: 'q-1',
            lifecycleStatus: 'VALIDATED',
            createdById: 'creator-1',
          }),
        },
        auditLog: { create: mock() },
      };
      const svc = new InterviewDatasetsService(mockPrisma);

      await expect(
        svc.submitExpertReview(
          InterviewDatasetFamily.DS03_QUESTION_BANK,
          'q-1',
          { decision: 'APPROVED', reviewNotes: 'Self approval attempt' },
          'creator-1',
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('detects email, Thai national ID, and phone numbers in PII Leakage Gate', () => {
      expect(detectPiiInPayload('Clean technical question about SQL indexes.')).toEqual([]);
      expect(detectPiiInPayload('Contact john.doe@example.com or 081-234-5678')).toContain('email');
      expect(detectPiiInPayload('Contact john.doe@example.com or 081-234-5678')).toContain('phone_number');
      expect(detectPiiInPayload('ID: 1-1002-00345-67-8')).toContain('thai_national_id');
    });

    it('blocks FINE_TUNING AI export when explicitFineTuningConsent is not granted', async () => {
      const mockPrisma: any = {
        aiProfileExport: { findUnique: mock().mockResolvedValue(null) },
      };
      const mockMinio: any = { uploadExportArtifact: mock() };
      const svc = new CoverageAndExportService(mockPrisma, mockMinio);

      await expect(
        svc.exportAiProfile(
          { profile: 'FINE_TUNING', exportVersion: '1.0.0', explicitFineTuningConsent: false },
          'ml-1',
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('Performance Benchmark: Normalization + Dedup Throughput', () => {
    it('processes 200 bilingual questions (normalize + hash + tokenize + specificity) under 500ms', () => {
      const start = performance.now();
      const samples = Array.from({ length: 200 }, (_, i) =>
        i % 2 === 0
          ? `Explain PostgreSQL B-Tree indexing and query plan optimization scenario #${i} for REST API services.`
          : `อธิบายการออกแบบ REST API และจัดการ authentication ด้วย JWT สำหรับกรณีที่ ${i}`,
      );
      const tokenized = samples.map((s) => {
        const hash = computeNormalizedContentHash(s);
        const tokens = tokenizeThaiEnglish(s);
        const spec = analyzeRoleSpecificity(s, 'ROLE_SPECIFIC_TECHNICAL');
        return { hash, tokens, spec };
      });
      const elapsedMs = performance.now() - start;
      expect(tokenized.length).toBe(200);
      expect(elapsedMs).toBeLessThan(500);
    });
  });
});
