import { Injectable, Logger, Optional } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QueueService } from '../queue/queue.service';
import { MetricsRecorderService } from './metrics-recorder.service';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly queueService?: QueueService,
    @Optional() private readonly metricsRecorder?: MetricsRecorderService,
  ) {}

  /**
   * Computes normalized Shannon-Wiener Diversity Index (Evenness) scaled to 0..100.
   * H = -sum(p_i * ln(p_i)); Evenness = H / ln(K).
   */
  public computeShannonDiversityScore(counts: Record<string, number>): number {
    const values = Object.values(counts).filter((v) => v > 0);
    const total = values.reduce((sum, v) => sum + v, 0);
    if (total === 0) return 0;
    if (values.length === 1) return 25; // Single category concentration -> low diversity

    let h = 0;
    for (const c of values) {
      const p = c / total;
      h -= p * Math.log(p);
    }
    const maxH = Math.log(values.length);
    const evenness = maxH > 0 ? h / maxH : 0;
    return Math.max(0, Math.min(100, Math.round(evenness * 100)));
  }

  private normalizeSeniority(raw: string): string {
    const s = (raw || '').toLowerCase();
    if (s.includes('lead') || s.includes('architect') || s.includes('principal') || s.includes('director') || s.includes('executive')) {
      return 'Lead/Architect';
    }
    if (s.includes('senior') || s.includes('licensed') || s.includes('specialist')) {
      return 'Senior';
    }
    if (s.includes('junior') || s.includes('entry') || s.includes('intern') || s.includes('student') || s.includes('graduate')) {
      return 'Junior';
    }
    return 'Mid-level';
  }

  /**
   * คำนวณและวิเคราะห์ความหลากหลายของข้อมูลและตรวจสอบความลำเอียงจริงจาก PostgreSQL
   * (ห้ามคืนค่า Baseline สมมติเมื่อฐานข้อมูลว่าง)
   */
  async getBiasAndDiversityMetrics() {
    const [documents, datasetRecords] = await Promise.all([
      this.prisma.document.findMany({
        where: { deletedAt: null },
        include: { parsedProfile: true },
      }),
      this.prisma.datasetRecord
        ? this.prisma.datasetRecord.findMany({
            include: { industry: true, profession: true },
          })
        : Promise.resolve([]),
    ]);

    const totalProfiles = documents.length + datasetRecords.length;

    if (totalProfiles === 0) {
      return {
        success: true,
        data: {
          totalProfiles: 0,
          dataSplit: {
            syntheticCount: 0,
            realCount: 0,
            syntheticPercentage: 0,
            realPercentage: 0,
          },
          roleDistribution: [],
          seniorityDistribution: [
            { level: 'Junior', count: 0, percentage: 0 },
            { level: 'Mid-level', count: 0, percentage: 0 },
            { level: 'Senior', count: 0, percentage: 0 },
            { level: 'Lead/Architect', count: 0, percentage: 0 },
          ],
          topSkillsHeatmap: [],
          diversityScore: 0,
          balanceStatus: 'NO_DATA',
        },
      };
    }

    let syntheticCount = 0;
    const roleMap: Record<string, number> = {};
    const skillMap: Record<string, number> = {};
    const seniorityMap: Record<string, number> = {
      Junior: 0,
      'Mid-level': 0,
      Senior: 0,
      'Lead/Architect': 0,
    };

    for (const doc of documents) {
      if (doc.isSynthetic) syntheticCount++;
      const profile = (doc.parsedProfile?.structuredData || {}) as any;

      if (Array.isArray(profile.skills)) {
        for (const s of profile.skills) {
          const name = typeof s === 'string' ? s.trim() : s?.skill_name?.trim();
          if (name) skillMap[name] = (skillMap[name] || 0) + 1;
        }
      }

      const roleLabel =
        profile.deepProfile?.profile?.profession ||
        profile.metadata?.profession ||
        profile.profession ||
        profile.experiences?.[0]?.role_title ||
        doc.classification ||
        'General Professional';
      roleMap[roleLabel] = (roleMap[roleLabel] || 0) + 1;

      const seniorityRaw =
        profile.deepProfile?.profile?.career_level ||
        profile.metadata?.seniority_level ||
        profile.professional_summary ||
        '';
      const senBucket = this.normalizeSeniority(seniorityRaw);
      seniorityMap[senBucket]++;
    }

    for (const rec of datasetRecords as any[]) {
      if (rec.isSynthetic !== false) syntheticCount++;
      const content = (rec.content || {}) as any;

      const roleLabel =
        rec.profession?.name ||
        content?.metadata?.profession ||
        rec.industry?.name ||
        rec.datasetType ||
        'General';
      roleMap[roleLabel] = (roleMap[roleLabel] || 0) + 1;

      const senBucket = this.normalizeSeniority(
        rec.seniorityLevel || content?.metadata?.seniority_level || '',
      );
      seniorityMap[senBucket]++;

      const recSkills = Array.isArray(content.skills)
        ? content.skills
        : Array.isArray(content.competencies_evaluated)
          ? content.competencies_evaluated
          : [];
      for (const s of recSkills) {
        const name = typeof s === 'string' ? s.trim() : s?.skill_name?.trim();
        if (name) skillMap[name] = (skillMap[name] || 0) + 1;
      }
    }

    const realCount = totalProfiles - syntheticCount;
    const diversityScore = this.computeShannonDiversityScore(roleMap);
    const balanceStatus =
      diversityScore >= 75
        ? 'HEALTHY_BALANCED'
        : diversityScore >= 45
          ? 'MODERATE_SKEW'
          : 'IMBALANCED';

    return {
      success: true,
      data: {
        totalProfiles,
        dataSplit: {
          syntheticCount,
          realCount,
          syntheticPercentage: Math.round((syntheticCount / totalProfiles) * 100),
          realPercentage: Math.round((realCount / totalProfiles) * 100),
        },
        roleDistribution: Object.entries(roleMap)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 12)
          .map(([role, count]) => ({
            role,
            count,
            percentage: Math.round((count / totalProfiles) * 100),
          })),
        seniorityDistribution: Object.entries(seniorityMap).map(([level, count]) => ({
          level,
          count,
          percentage: Math.round((count / totalProfiles) * 100),
        })),
        topSkillsHeatmap: Object.entries(skillMap)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([skill, frequency]) => ({ skill, frequency })),
        diversityScore,
        balanceStatus,
      },
    };
  }

  /**
   * ข้อมูลประสิทธิภาพระบบและคิวงานจริง (Queue Health & Real Rolling Latency Metrics)
   */
  async getSystemPerformanceMetrics() {
    let queueMetrics = {
      isConnected: false,
      activeJobs: 0,
      waitingJobs: 0,
      completedToday: 0,
      failedJobs: 0,
      throughputPerMinute: 0,
      caching: {
        hitRatePercentage: 0,
        memoryUsedMb: 0,
        connectedClients: 0,
      },
    };

    if (this.queueService) {
      try {
        queueMetrics = await this.queueService.getQueueMetrics();
      } catch (err: any) {
        this.logger.debug(`Could not retrieve queue metrics: ${err.message}`);
      }
    }

    return {
      success: true,
      data: {
        queueStatus: {
          isConnected: queueMetrics.isConnected,
          activeJobs: queueMetrics.activeJobs,
          waitingJobs: queueMetrics.waitingJobs,
          completedToday: queueMetrics.completedToday,
          failedJobs: queueMetrics.failedJobs,
          throughputPerMinute: queueMetrics.throughputPerMinute,
        },
        caching: queueMetrics.caching,
        parsingLatencyP95Ms: this.metricsRecorder ? this.metricsRecorder.getParsingLatencyP95Ms() : 0,
        apiLatencyP95Ms: this.metricsRecorder ? this.metricsRecorder.getApiLatencyP95Ms() : 0,
      },
    };
  }

  /**
   * ดึงประวัติการใช้งานระบบจริงจาก PostgreSQL (ห้ามคืนค่า Demo Audit Logs)
   */
  async getAuditLogs(page: number = 1, limit: number = 20) {
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Math.min(100, Number(limit) || 20));
    const skip = (safePage - 1) * safeLimit;

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        skip,
        take: safeLimit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, fullName: true, email: true, role: true },
          },
        },
      }),
      this.prisma.auditLog.count(),
    ]);

    return {
      success: true,
      data: logs,
      meta: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    };
  }
}
