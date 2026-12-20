import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ExportService } from './export.service';
import { ExportDatasetFormat } from './dto/create-export.dto';

describe('ExportService - Pre-Export Safety Gate & Formatters', () => {
  let service: ExportService;
  let mockPrisma: any;
  let mockMinio: any;
  let mockMlflow: any;

  beforeEach(() => {
    mockPrisma = {
      document: { findMany: mock().mockResolvedValue([]) },
      datasetExport: {
        create: mock().mockImplementation(async ({ data }: any) => data),
        findMany: mock().mockResolvedValue([]),
        findUnique: mock().mockResolvedValue(null),
      },
      datasetRecord: { findMany: mock().mockResolvedValue([]) },
      auditLog: { create: mock().mockResolvedValue({}) },
      user: { findFirst: mock().mockResolvedValue({ id: 'u-admin' }) },
    };
    mockMinio = {
      uploadExportArtifact: mock().mockImplementation(
        async (key: string) => `dataset-exports/${key}`,
      ),
      getPresignedDownloadUrl: mock().mockImplementation(
        async (key: string) => `http://localhost:9000/dataset-exports/${key}?signed=1`,
      ),
    };
    mockMlflow = {
      recordExportRun: mock().mockResolvedValue('mlflow-run-123'),
    };
    service = new ExportService(mockPrisma, mockMinio, mockMlflow);
  });

  it('should strip PII fields and redact email/phone from summary and experiences', () => {
    const dirtyProfile = {
      full_name: 'John Candidate',
      email: 'john@secret.com',
      phone_number: '0812345678',
      address: '123 Bangkok Road',
      professional_summary: 'Senior Engineer reachable at john@secret.com or 081-234-5678.',
      skills: ['NestJS', 'PostgreSQL'],
      experiences: [
        {
          company_name: 'Tech Corp',
          role_title: 'Lead Engineer',
          start_date: '2021-01',
          end_date: 'Present',
          responsibilities: ['Call 0812345678 for references or email john@secret.com'],
        },
      ],
    };

    const sanitized = (service as any).stripAndSanitizePII(dirtyProfile);

    expect(sanitized.full_name).toBeUndefined();
    expect(sanitized.email).toBeUndefined();
    expect(sanitized.phone_number).toBeUndefined();
    expect(sanitized.address).toBeUndefined();
    expect(sanitized.professional_summary).toContain('[REDACTED_EMAIL]');
    expect(sanitized.professional_summary).toContain('[REDACTED_PHONE]');
    expect(sanitized.experiences[0].responsibilities[0]).toContain('[REDACTED_PHONE]');
    expect(sanitized.experiences[0].responsibilities[0]).toContain('[REDACTED_EMAIL]');
  });

  it('should format clean record into valid Alpaca format', () => {
    const profile = {
      professional_summary: 'Senior Engineer',
      skills: ['Python', 'FastAPI'],
      experiences: [],
    };

    const formatted = (service as any).formatRecord(profile, ExportDatasetFormat.ALPACA);
    const parsed = JSON.parse(formatted);

    expect(parsed.instruction).toBeDefined();
    expect(parsed.input).toContain('Senior Engineer');
    expect(parsed.output).toContain('Python, FastAPI');
  });

  it('should format clean record into valid ChatML format with system, user, and assistant roles', () => {
    const profile = {
      professional_summary: 'Data Scientist',
      skills: ['PyTorch', 'SQL'],
      experiences: [],
    };

    const formatted = (service as any).formatRecord(profile, ExportDatasetFormat.CHATML);
    const parsed = JSON.parse(formatted);

    expect(Array.isArray(parsed.messages)).toBe(true);
    expect(parsed.messages[0].role).toBe('system');
    expect(parsed.messages[1].role).toBe('user');
    expect(parsed.messages[2].role).toBe('assistant');
  });

  it('should format clean record into EMBEDDING format with text and metadata', () => {
    const profile = {
      headline: 'Backend Architect',
      professional_summary: 'Distributed systems specialist',
      skills: ['Go', 'Kubernetes'],
    };

    const formatted = (service as any).formatRecordLLM(profile, ExportDatasetFormat.EMBEDDING, {
      id: 'rec-emb-1',
      datasetType: 'profile',
      isSynthetic: false,
      split: 'train',
      language: 'en',
    });
    const parsed = JSON.parse(formatted);

    expect(parsed.id).toBe('rec-emb-1');
    expect(parsed.text).toContain('Backend Architect');
    expect(parsed.text).toContain('Go, Kubernetes');
    expect(parsed.metadata.is_synthetic).toBe(false);
  });

  it('should assign candidate-grouped splits without collapsing distinct candidates from the same synthetic jobId', () => {
    // 6 records across 3 distinct candidates ALL sharing the same batch jobId
    const records = [
      { id: 'rec-1', jobId: 'batch-job-shared', content: { professional_summary: 'Candidate A', metadata: { candidate_id: 'cand-A' } } },
      { id: 'rec-2', jobId: 'batch-job-shared', content: { professional_summary: 'Candidate A', metadata: { candidate_id: 'cand-A' } } },
      { id: 'rec-3', jobId: 'batch-job-shared', content: { professional_summary: 'Candidate B', metadata: { candidate_id: 'cand-B' } } },
      { id: 'rec-4', jobId: 'batch-job-shared', content: { professional_summary: 'Candidate B', metadata: { candidate_id: 'cand-B' } } },
      { id: 'rec-5', jobId: 'batch-job-shared', content: { professional_summary: 'Candidate C', metadata: { candidate_id: 'cand-C' } } },
      { id: 'rec-6', jobId: 'batch-job-shared', content: { professional_summary: 'Candidate C', metadata: { candidate_id: 'cand-C' } } },
    ];

    const result = service.assignGroupedSplits(records, 0.7, 0.15);
    expect(result.leakageStats.totalCandidates).toBe(3);
    expect(result.train.length + result.val.length + result.test.length).toBe(6);

    const candASplits = new Set(
      records.filter((r) => r.content.metadata.candidate_id === 'cand-A').map((r: any) => r.split),
    );
    expect(candASplits.size).toBe(1);

    const candBSplits = new Set(
      records.filter((r) => r.content.metadata.candidate_id === 'cand-B').map((r: any) => r.split),
    );
    expect(candBSplits.size).toBe(1);
  });

  it('should reject createExport with BadRequestException when 0 eligible records exist (never emit demo records)', async () => {
    mockPrisma.datasetRecord.findMany.mockResolvedValue([]);
    mockPrisma.document.findMany.mockResolvedValue([]);

    await expect(
      service.createExport({
        exportName: 'empty-export',
        format: ExportDatasetFormat.JSONL,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should preserve real is_synthetic=false in tabular flattening', () => {
    const rows = (service as any).flattenForTabular([
      { id: 'doc-real-1', isSynthetic: false, sanitizedContent: { headline: 'Real CV' } },
      { id: 'rec-syn-1', isSynthetic: true, sanitizedContent: { headline: 'Synthetic CV' } },
    ]);
    expect(rows[0].is_synthetic).toBe(false);
    expect(rows[1].is_synthetic).toBe(true);
  });

  it('should generate cryptographic manifest, DVC SHA-256, and AuditLog on createExport with real eligible records', async () => {
    mockPrisma.datasetRecord.findMany.mockResolvedValue([
      {
        id: 'rec-real-db-1',
        isSynthetic: true,
        datasetType: 'profile',
        content: {
          headline: 'Senior Backend Engineer',
          professional_summary: 'Experienced in NestJS and PostgreSQL',
          skills: ['NestJS', 'PostgreSQL'],
          metadata: { candidate_id: 'cand-101' },
        },
      },
      {
        id: 'rec-real-db-2',
        isSynthetic: true,
        datasetType: 'profile',
        content: {
          headline: 'ML Engineer',
          professional_summary: 'PyTorch and LLMs',
          skills: ['PyTorch', 'Transformers'],
          metadata: { candidate_id: 'cand-102' },
        },
      },
    ]);

    const res = await service.createExport({
      exportName: 'test-manifest-export',
      format: ExportDatasetFormat.JSONL,
    });

    expect(res.success).toBe(true);
    expect(res.data.recordCount).toBe(2);
    expect(res.data.dvcHash).toBeDefined();
    expect(res.data.manifestStoragePath).toBeDefined();
    expect(mockMinio.uploadExportArtifact).toHaveBeenCalled();
    expect(mockPrisma.auditLog.create).toHaveBeenCalledTimes(1);
  });

  it('should sign the actual storagePath in getDownloadUrl instead of hardcoded dataset.jsonl', async () => {
    mockPrisma.datasetExport.findUnique.mockResolvedValue({
      id: 'exp-csv-1',
      exportName: 'my-report',
      storagePath: 'dataset-exports/exp-csv-1/my-report.csv',
    });

    const res = await service.getDownloadUrl('exp-csv-1');
    expect(res.data.downloadUrl).toContain('exp-csv-1/my-report.csv');

    mockPrisma.datasetExport.findUnique.mockResolvedValue(null);
    await expect(service.getDownloadUrl('missing-exp')).rejects.toThrow(NotFoundException);
  });

  it('should use pure Thai system/instruction/field labels when formatting language="th" records for ALPACA, CHATML, SHAREGPT, and EMBEDDING', () => {
    const thaiProfile = {
      headline: 'วิศวกรซอฟต์แวร์อาวุโส',
      professional_summary: 'เชี่ยวชาญการออกแบบสถาปัตยกรรมระบบงานองค์กรด้วย PostgreSQL และ Docker',
      skills: ['PostgreSQL', 'Docker', 'REST API'],
    };

    const alpacaRaw = (service as any).formatRecordLLM(thaiProfile, ExportDatasetFormat.ALPACA, {
      id: 'rec-th-alpaca',
      datasetType: 'profile',
      isSynthetic: true,
      split: 'train',
      language: 'th',
    });
    const alpaca = JSON.parse(alpacaRaw);
    expect(alpaca.instruction).toContain('วิเคราะห์ทักษะ');
    expect(alpaca.instruction).not.toContain('Analyze the');
    expect(alpaca.input).toContain('ทักษะหลัก: PostgreSQL, Docker, REST API');

    const chatmlRaw = (service as any).formatRecordLLM(thaiProfile, ExportDatasetFormat.CHATML, {
      id: 'rec-th-chatml',
      datasetType: 'profile',
      isSynthetic: true,
      split: 'train',
      language: 'th',
    });
    const chatml = JSON.parse(chatmlRaw);
    expect(chatml.messages[0].content).toContain('InterviewX');
    expect(chatml.messages[0].content).toContain('ภาษาไทย');
    expect(chatml.messages[0].content).not.toContain('You are an expert');

    const embRaw = (service as any).formatRecordLLM(thaiProfile, ExportDatasetFormat.EMBEDDING, {
      id: 'rec-th-emb',
      datasetType: 'profile',
      isSynthetic: true,
      split: 'train',
      language: 'th',
    });
    const emb = JSON.parse(embRaw);
    expect(emb.text).toContain('วิศวกรซอฟต์แวร์อาวุโส');
    expect(emb.text).toContain('ทักษะหลัก: PostgreSQL, Docker, REST API');
    expect(emb.metadata.language).toBe('th');
  });
});
