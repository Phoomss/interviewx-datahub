import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { QueueService } from './queue.service';

describe('QueueService - BullMQ Workers & Real Redis Metrics', () => {
  let service: QueueService;
  let mockPrisma: any;
  let mockMinio: any;
  let mockConfig: any;

  beforeEach(() => {
    mockPrisma = {
      document: { update: mock().mockResolvedValue({}) },
      subject: { updateMany: mock().mockResolvedValue({ count: 1 }) },
      auditLog: { create: mock().mockResolvedValue({}) },
    };
    mockMinio = {
      deleteRawDocument: mock().mockResolvedValue(undefined),
    };
    mockConfig = {
      get: mock((key: string, def?: any) => (key === 'NODE_ENV' ? 'test' : def)),
    };
    service = new QueueService(mockConfig, mockPrisma, mockMinio);
  });

  it('should compute real Redis hit rate percentage from INFO stats (never hardcode 99.1)', () => {
    expect(service.parseRedisHitRate('keyspace_hits:0\r\nkeyspace_misses:0\r\n')).toBe(0);
    expect(service.parseRedisHitRate('keyspace_hits:75\r\nkeyspace_misses:25\r\n')).toBe(75);
    expect(service.parseRedisHitRate('keyspace_hits:1\r\nkeyspace_misses:2\r\n')).toBe(33.3);
  });

  it('should return zeroed offline metrics when Redis is disconnected', async () => {
    const metrics = await service.getQueueMetrics();
    expect(metrics.isConnected).toBe(false);
    expect(metrics.caching.hitRatePercentage).toBe(0);
    expect(metrics.activeJobs).toBe(0);
  });

  it('should reconcile failed MinIO deletions in processConsentStorageCleanup worker', async () => {
    const res = await service.processConsentStorageCleanup({
      consentId: 'consent-retry-1',
      subjectIdentifier: 'SUBJ-2026-7777',
      failedDocs: [
        { documentId: 'doc-1', storagePath: 'raw-documents/real/doc-1.pdf' },
        { documentId: 'doc-2', storagePath: 'raw-documents/real/doc-2.pdf' },
      ],
    });

    expect(res.purgedCount).toBe(2);
    expect(mockMinio.deleteRawDocument).toHaveBeenCalledTimes(2);
    expect(mockPrisma.document.update).toHaveBeenCalledTimes(2);
    expect(mockPrisma.subject.updateMany).toHaveBeenCalledTimes(1);
    expect(mockPrisma.auditLog.create).toHaveBeenCalledTimes(1);
  });
});
