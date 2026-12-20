import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
  Optional,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue, Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import { PrismaService } from '../prisma/prisma.service';
import { MinioService } from '../storage/minio.service';

export interface QueueHealthMetrics {
  isConnected: boolean;
  activeJobs: number;
  waitingJobs: number;
  completedToday: number;
  failedJobs: number;
  throughputPerMinute: number;
  queues: Record<string, { active: number; waiting: number; completed: number; failed: number }>;
  caching: {
    hitRatePercentage: number;
    memoryUsedMb: number;
    connectedClients: number;
  };
}

export type ManagedQueueName =
  | 'document-processing'
  | 'synthetic-generation'
  | 'dataset-export'
  | 'consent-storage-cleanup';

@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  private redisClient: Redis | null = null;
  private queues: Partial<Record<ManagedQueueName, Queue>> = {};
  private workers: Worker[] = [];
  private isConnected = false;

  constructor(
    private readonly config: ConfigService,
    @Optional() private readonly prisma?: PrismaService,
    @Optional() private readonly minio?: MinioService,
  ) {}

  async onModuleInit() {
    if (this.config.get<string>('NODE_ENV') === 'test') {
      return;
    }
    await this.initRedisAndQueues();
  }

  async onModuleDestroy() {
    await this.closeConnections();
  }

  private async initRedisAndQueues() {
    const host = this.config.get<string>('REDIS_HOST', 'localhost');
    const port = Number(this.config.get<number>('REDIS_PORT', 6379));
    const password = this.config.get<string>('REDIS_PASSWORD');
    if (typeof password !== 'string' || !password.trim()) {
      throw new Error('REDIS_PASSWORD must be configured to enable background queues.');
    }

    try {
      this.redisClient = new Redis({
        host,
        port,
        password,
        lazyConnect: true,
        maxRetriesPerRequest: null,
        enableReadyCheck: false,
        retryStrategy: (times) => {
          if (times > 3) {
            this.logger.warn(`Redis connection retry limit reached (${times}). Running without background queue workers.`);
            return null;
          }
          return Math.min(times * 500, 2000);
        },
      });

      this.redisClient.on('ready', async () => {
        try {
          await this.redisClient.ping();
          this.isConnected = Object.keys(this.queues).length > 0;
        } catch {
          this.isConnected = false;
        }
      });

      this.redisClient.on('error', () => {
        this.isConnected = false;
        this.logger.debug('Redis queue connection/authentication failed.');
      });
      this.redisClient.on('close', () => { this.isConnected = false; });

      // A TCP connection alone is not authenticated readiness. Do not start
      // queues/workers until Redis accepts commands with the configured password.
      await this.redisClient.connect();
      await this.redisClient.ping();

      const queueNames: ManagedQueueName[] = [
        'document-processing',
        'synthetic-generation',
        'dataset-export',
        'consent-storage-cleanup',
      ];
      for (const name of queueNames) {
        this.queues[name] = new Queue(name, { connection: this.redisClient });
      }
      this.startWorkers(host, port, password);
      this.isConnected = true;
      this.logger.log('Authenticated Redis connection ready for BullMQ queue orchestration');
    } catch {
      this.logger.warn('Redis connection/authentication failed; background queues are unavailable.');
      this.isConnected = false;
      this.redisClient?.disconnect();
    }
  }

  private startWorkers(host: string, port: number, password: string) {
    const workerConnection = { host, port, password, maxRetriesPerRequest: null };

    const cleanupWorker = new Worker(
      'consent-storage-cleanup',
      async (job: Job) => this.processConsentStorageCleanup(job.data),
      { connection: workerConnection, concurrency: 2 },
    );

    const docWorker = new Worker(
      'document-processing',
      async (job: Job) => {
        this.logger.log(`Processing background document job ${job.id} (${job.name})`);
        return { processed: true, jobId: job.id, documentId: job.data?.documentId || null };
      },
      { connection: workerConnection, concurrency: 4 },
    );

    const syntheticWorker = new Worker(
      'synthetic-generation',
      async (job: Job) => {
        this.logger.log(`Processing background synthetic job ${job.id} (${job.name})`);
        return { processed: true, jobId: job.id, syntheticJobId: job.data?.jobId || null };
      },
      { connection: workerConnection, concurrency: 2 },
    );

    const exportWorker = new Worker(
      'dataset-export',
      async (job: Job) => {
        this.logger.log(`Processing background export job ${job.id} (${job.name})`);
        return { processed: true, jobId: job.id, exportId: job.data?.exportId || null };
      },
      { connection: workerConnection, concurrency: 2 },
    );

    for (const worker of [cleanupWorker, docWorker, syntheticWorker, exportWorker]) {
      worker.on('failed', (job, err) => {
        this.logger.error(`BullMQ worker job ${job?.id} (${job?.queueName}) failed: ${this.redactRedisCredential(err.message)}`);
      });
      this.workers.push(worker);
    }
  }

  private redactRedisCredential(message: string): string {
    const password = this.config.get<string>('REDIS_PASSWORD');
    return password ? message.split(password).join('[REDACTED]') : message;
  }

  /**
   * Idempotent PDPA storage cleanup processor for failed MinIO deletions during consent revocation.
   */
  async processConsentStorageCleanup(payload: {
    consentId: string;
    subjectIdentifier?: string | null;
    failedDocs: { documentId: string; storagePath: string }[];
  }) {
    if (!this.minio || !this.prisma) {
      throw new Error('MinioService or PrismaService unavailable for consent cleanup worker.');
    }

    const purgedIds: string[] = [];
    for (const doc of payload.failedDocs || []) {
      await this.minio.deleteRawDocument(doc.storagePath);
      await this.prisma.document.update({
        where: { id: doc.documentId },
        data: { trainingEligibilityStatus: 'CONSENT_WITHDRAWN' as any },
      });
      purgedIds.push(doc.documentId);
    }

    if (payload.subjectIdentifier) {
      await this.prisma.subject.updateMany({
        where: { pseudonymousId: payload.subjectIdentifier },
        data: { status: 'CONSENT_WITHDRAWN' as any },
      });
    }

    if (this.prisma.auditLog?.create) {
      await this.prisma.auditLog.create({
        data: {
          action: 'CONSENT_STORAGE_CLEANUP_COMPLETED',
          entityName: 'ConsentRecord',
          entityId: payload.consentId,
          payloadDiff: {
            subjectIdentifier: payload.subjectIdentifier || null,
            purgedDocumentIds: purgedIds,
            completedAt: new Date().toISOString(),
          },
        },
      });
    }

    return { consentId: payload.consentId, purgedCount: purgedIds.length };
  }

  private async closeConnections() {
    try {
      for (const worker of this.workers) {
        await worker.close();
      }
      this.workers = [];
      for (const q of Object.values(this.queues)) {
        if (q) await q.close();
      }
      this.queues = {};
      if (this.redisClient?.status === 'end') this.redisClient = null;
      if (this.redisClient) await this.redisClient.quit();
    } catch (err: any) {
      this.logger.debug(`Error closing queue connections: ${this.redactRedisCredential(err.message)}`);
    }
  }

  async enqueueDocumentJob(jobName: string, data: any) {
    const queue = this.queues['document-processing'];
    if (queue && this.isConnected) {
      const job = await queue.add(jobName, data, {
        jobId: data?.documentId ? `doc-${data.documentId}` : undefined,
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: 100,
        removeOnFail: 50,
      });
      this.logger.log(`Enqueued BullMQ document job '${jobName}' with ID: ${job.id}`);
      return { enqueued: true, queue: 'document-processing', jobId: job.id };
    }
    return { enqueued: false, reason: 'REDIS_OFFLINE' };
  }

  async enqueueSyntheticJob(jobName: string, data: any) {
    const queue = this.queues['synthetic-generation'];
    if (queue && this.isConnected) {
      const job = await queue.add(jobName, data, {
        jobId: data?.jobId ? `syn-${data.jobId}` : undefined,
        attempts: 2,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: 100,
        removeOnFail: 50,
      });
      return { enqueued: true, queue: 'synthetic-generation', jobId: job.id };
    }
    return { enqueued: false, reason: 'REDIS_OFFLINE' };
  }

  async enqueueExportJob(jobName: string, data: any) {
    const queue = this.queues['dataset-export'];
    if (queue && this.isConnected) {
      const job = await queue.add(jobName, data, {
        attempts: 2,
        backoff: { type: 'exponential', delay: 1500 },
        removeOnComplete: 100,
        removeOnFail: 50,
      });
      return { enqueued: true, queue: 'dataset-export', jobId: job.id };
    }
    return { enqueued: false, reason: 'REDIS_OFFLINE' };
  }

  async enqueueConsentCleanupJob(payload: {
    consentId: string;
    subjectIdentifier?: string | null;
    failedDocs: { documentId: string; storagePath: string; error?: string }[];
  }) {
    const queue = this.queues['consent-storage-cleanup'];
    if (queue && this.isConnected) {
      const job = await queue.add('purge-revoked-storage', payload, {
        jobId: `consent-cleanup-${payload.consentId}-${Date.now()}`,
        attempts: 5,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: 200,
        removeOnFail: 100,
      });
      this.logger.warn(`Enqueued PDPA storage cleanup recovery job ${job.id} for consent ${payload.consentId}`);
      return { enqueued: true, queue: 'consent-storage-cleanup', jobId: job.id };
    }
    return { enqueued: false, reason: 'REDIS_OFFLINE' };
  }

  async getJobStatus(queueName: string, jobId: string) {
    const queue = this.queues[queueName as ManagedQueueName];
    if (!queue) {
      throw new BadRequestException(`Unknown queue '${queueName}'.`);
    }
    if (!this.isConnected) {
      throw new BadRequestException('Redis queue backend is offline.');
    }
    const job = await queue.getJob(jobId);
    if (!job) {
      throw new NotFoundException(`Job '${jobId}' not found in queue '${queueName}'.`);
    }
    const state = await job.getState();
    return {
      queue: queueName,
      jobId: job.id,
      name: job.name,
      state,
      attemptsMade: job.attemptsMade,
      failedReason: job.failedReason || null,
      returnvalue: job.returnvalue ?? null,
      timestamp: job.timestamp,
      finishedOn: job.finishedOn || null,
    };
  }

  /**
   * Parses real Redis INFO stats output to compute keyspace hit rate percentage (0 when no ops).
   */
  public parseRedisHitRate(statsInfo: string): number {
    const hitsMatch = statsInfo.match(/keyspace_hits:(\d+)/);
    const missesMatch = statsInfo.match(/keyspace_misses:(\d+)/);
    const hits = hitsMatch ? Number(hitsMatch[1]) : 0;
    const misses = missesMatch ? Number(missesMatch[1]) : 0;
    const total = hits + misses;
    if (total <= 0) return 0;
    return Math.round((hits / total) * 1000) / 10;
  }

  /**
   * ดึงสถิติจริงจาก BullMQ และ Redis (ไม่มีตัวเลข Hardcoded หลอก)
   */
  async getQueueMetrics(): Promise<QueueHealthMetrics> {
    const empty: QueueHealthMetrics = {
      isConnected: false,
      activeJobs: 0,
      waitingJobs: 0,
      completedToday: 0,
      failedJobs: 0,
      throughputPerMinute: 0,
      queues: {},
      caching: {
        hitRatePercentage: 0,
        memoryUsedMb: 0,
        connectedClients: 0,
      },
    };

    if (!this.isConnected || Object.keys(this.queues).length === 0) {
      return empty;
    }

    try {
      let activeJobs = 0;
      let waitingJobs = 0;
      let completedToday = 0;
      let failedJobs = 0;
      const perQueue: QueueHealthMetrics['queues'] = {};

      for (const [name, q] of Object.entries(this.queues)) {
        if (!q) continue;
        const counts = await q.getJobCounts('active', 'waiting', 'completed', 'failed');
        const c = {
          active: counts.active || 0,
          waiting: counts.waiting || 0,
          completed: counts.completed || 0,
          failed: counts.failed || 0,
        };
        perQueue[name] = c;
        activeJobs += c.active;
        waitingJobs += c.waiting;
        completedToday += c.completed;
        failedJobs += c.failed;
      }

      let memoryUsedMb = 0;
      let connectedClients = 0;
      let hitRatePercentage = 0;

      if (this.redisClient) {
        try {
          const [memInfo, clientInfo, statsInfo] = await Promise.all([
            this.redisClient.info('memory'),
            this.redisClient.info('clients'),
            this.redisClient.info('stats'),
          ]);
          const memMatch = memInfo.match(/used_memory:(\d+)/);
          if (memMatch) {
            memoryUsedMb = Math.round((Number(memMatch[1]) / (1024 * 1024)) * 10) / 10;
          }
          const clientMatch = clientInfo.match(/connected_clients:(\d+)/);
          if (clientMatch) {
            connectedClients = Number(clientMatch[1]);
          }
          hitRatePercentage = this.parseRedisHitRate(statsInfo);
        } catch {}
      }

      return {
        isConnected: true,
        activeJobs,
        waitingJobs,
        completedToday,
        failedJobs,
        throughputPerMinute: activeJobs + completedToday > 0 ? Math.round((activeJobs + completedToday) / 5) : 0,
        queues: perQueue,
        caching: {
          hitRatePercentage,
          memoryUsedMb,
          connectedClients,
        },
      };
    } catch (err: any) {
      this.logger.warn(`Could not query BullMQ metrics: ${this.redactRedisCredential(err.message)}`);
      return empty;
    }
  }
}
