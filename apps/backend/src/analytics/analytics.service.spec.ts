import { describe, it, expect, beforeEach, mock } from 'bun:test';
import { AnalyticsService } from './analytics.service';
import { MetricsRecorderService } from './metrics-recorder.service';

describe('AnalyticsService - Real Shannon-Wiener Diversity, Latency & Audit Logs', () => {
  let service: AnalyticsService;
  let recorder: MetricsRecorderService;
  let mockPrisma: any;
  let mockQueue: any;

  beforeEach(() => {
    mockPrisma = {
      document: { findMany: mock().mockResolvedValue([]) },
      datasetRecord: { findMany: mock().mockResolvedValue([]) },
      auditLog: {
        findMany: mock().mockResolvedValue([]),
        count: mock().mockResolvedValue(0),
      },
    };
    mockQueue = {
      getQueueMetrics: mock().mockResolvedValue({
        isConnected: false,
        activeJobs: 0,
        waitingJobs: 0,
        completedToday: 0,
        failedJobs: 0,
        throughputPerMinute: 0,
        caching: { hitRatePercentage: 0, memoryUsedMb: 0, connectedClients: 0 },
      }),
    };
    recorder = new MetricsRecorderService();
    service = new AnalyticsService(mockPrisma, mockQueue, recorder);
  });

  it('should return 0 / NO_DATA and empty arrays when DB is empty (never fake 250/92 baseline)', async () => {
    const res = await service.getBiasAndDiversityMetrics();
    expect(res.data.totalProfiles).toBe(0);
    expect(res.data.diversityScore).toBe(0);
    expect(res.data.balanceStatus).toBe('NO_DATA');
    expect(res.data.roleDistribution).toEqual([]);
  });

  it('should compute true Shannon-Wiener diversity score across multi-industry roles', async () => {
    mockPrisma.datasetRecord.findMany.mockResolvedValue([
      { isSynthetic: true, profession: { name: 'Medical Doctor' }, seniorityLevel: 'Senior', content: { skills: ['Diagnosis'] } },
      { isSynthetic: true, profession: { name: 'Civil Engineer' }, seniorityLevel: 'Mid-level', content: { skills: ['CAD'] } },
      { isSynthetic: true, profession: { name: 'Corporate Lawyer' }, seniorityLevel: 'Lead', content: { skills: ['Compliance'] } },
      { isSynthetic: true, profession: { name: 'Software Architect' }, seniorityLevel: 'Senior', content: { skills: ['NestJS'] } },
    ]);

    const res = await service.getBiasAndDiversityMetrics();
    expect(res.data.totalProfiles).toBe(4);
    // Perfectly balanced 4 distinct roles -> evenness = 100
    expect(res.data.diversityScore).toBe(100);
    expect(res.data.balanceStatus).toBe('HEALTHY_BALANCED');
    expect(res.data.roleDistribution.length).toBe(4);
  });

  it('should compute real p95 latency from MetricsRecorderService (0 when no samples)', async () => {
    const initial = await service.getSystemPerformanceMetrics();
    expect(initial.data.apiLatencyP95Ms).toBe(0);
    expect(initial.data.parsingLatencyP95Ms).toBe(0);

    for (const ms of [10, 20, 30, 40, 50, 60, 70, 80, 90, 200]) {
      recorder.recordApiDuration(ms);
    }
    recorder.recordParsingDuration(420);

    const updated = await service.getSystemPerformanceMetrics();
    expect(updated.data.apiLatencyP95Ms).toBe(200);
    expect(updated.data.parsingLatencyP95Ms).toBe(420);
  });

  it('should return empty audit logs honestly when DB has 0 logs (never fake log-001..003)', async () => {
    const res = await service.getAuditLogs(1, 20);
    expect(res.data).toEqual([]);
    expect(res.meta.total).toBe(0);
  });
});
