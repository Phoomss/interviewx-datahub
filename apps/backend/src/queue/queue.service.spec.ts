import { describe, it, expect, beforeEach, afterEach, mock, spyOn } from 'bun:test';
import { randomBytes } from 'crypto';
import Redis from 'ioredis';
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

  afterEach(() => { mock.restore(); });

  for (const password of [undefined, '', '   ', null, 123]) {
    it(`rejects missing/invalid Redis password configuration (${typeof password}) before connecting`, async () => {
      const connect = spyOn(Redis.prototype, 'connect');
      mockConfig.get.mockImplementation((key: string, def?: any) => {
        if (key === 'NODE_ENV') return 'development';
        if (key === 'REDIS_PASSWORD') return password;
        return def;
      });
      await expect(service.onModuleInit()).rejects.toThrow('REDIS_PASSWORD must be configured');
      expect(connect).not.toHaveBeenCalled();
      expect((service as any).redisClient).toBeNull();
    });
  }

  it('passes the exact configured password to ioredis and keeps rejected authentication offline without leaking it', async () => {
    const password = randomBytes(32).toString('hex');
    mockConfig.get.mockImplementation((key: string, def?: any) => {
      if (key === 'NODE_ENV') return 'development';
      if (key === 'REDIS_PASSWORD') return password;
      return def;
    });
    spyOn(Redis.prototype, 'connect').mockRejectedValue(new Error(`WRONGPASS ${password}`));
    const ping = spyOn(Redis.prototype, 'ping');
    const startWorkers = spyOn(service as any, 'startWorkers');
    const diagnostics: string[] = [];
    (service as any).logger = {
      log: (message: string) => diagnostics.push(message),
      warn: (message: string) => diagnostics.push(message),
      debug: (message: string) => diagnostics.push(message),
    };

    await service.onModuleInit();
    const client = (service as any).redisClient as Redis;
    expect(client.options.password === password).toBe(true);
    expect(client.options.lazyConnect).toBe(true);
    expect(client.options.enableReadyCheck).toBe(false);
    expect(ping).not.toHaveBeenCalled();
    expect(startWorkers).not.toHaveBeenCalled();
    expect(Object.keys((service as any).queues)).toHaveLength(0);
    expect((await service.getQueueMetrics()).isConnected).toBe(false);
    expect(diagnostics.some(message => message.includes('authentication failed'))).toBe(true);
    expect(diagnostics.some(message => message.includes(password))).toBe(false);
    // Even an upstream error echoing credentials must not disclose them.
    client.emit('error', new Error(password));
    expect(diagnostics.some(message => message.includes(password))).toBe(false);
    const sanitized = (service as any).redactRedisCredential(`server error: ${password}`);
    expect(sanitized.includes(password)).toBe(false);
    expect(sanitized.includes('[REDACTED]')).toBe(true);
    // A reconnect's ready event must also pass authenticated PING before the
    // existing queues can be reported online.
    (service as any).queues = { 'document-processing': {} };
    ping.mockRejectedValue(new Error('NOAUTH'));
    client.emit('ready');
    await Promise.resolve();
    expect((service as any).isConnected).toBe(false);
    ping.mockResolvedValue('PONG');
    client.emit('ready');
    await Promise.resolve();
    expect((service as any).isConnected).toBe(true);
    (service as any).queues = {};
    await service.onModuleDestroy();
  });

  it('keeps the existing test-mode lifecycle free of Redis connections', async () => {
    const connect = spyOn(Redis.prototype, 'connect');
    await service.onModuleInit();
    expect(connect).not.toHaveBeenCalled();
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

// Opt-in only: the evidence runner supplies a disposable, volume-free Redis
// container and an ephemeral credential. Ordinary backend tests remain offline.
if (process.env.STAGE3A_REDIS_SMOKE_PORT) {
  it('isolated Redis smoke: rejects unauthenticated/wrong-password clients and authenticates all queue/worker connections', async () => {
    const password = process.env.STAGE3A_REDIS_SMOKE_PASSWORD;
    if (!password) throw new Error('Smoke credential is required');
    const port = Number(process.env.STAGE3A_REDIS_SMOKE_PORT);
    const host = '127.0.0.1';
    for (const candidate of ['', randomBytes(32).toString('hex')]) {
      const client = new Redis({ host, port, password: candidate, lazyConnect: true,
        retryStrategy: null, maxRetriesPerRequest: 1 });
      client.on('error', () => {});
      let rejected = false;
      try { await client.connect(); await client.ping(); } catch { rejected = true; }
      finally { client.disconnect(); }
      expect(rejected).toBe(true);
    }

    const diagnostics: string[] = [];
    const makeService = (credential: string) => {
      const config: any = { get: (key: string, def?: any) => ({
        NODE_ENV: 'development', REDIS_HOST: host, REDIS_PORT: port,
        REDIS_PASSWORD: credential,
      }[key] ?? def) };
      const instance = new QueueService(config);
      (instance as any).logger = Object.fromEntries(['log', 'warn', 'error', 'debug'].map(level =>
        [level, (message: string) => diagnostics.push(message)]));
      return instance;
    };
    const invalid = makeService(randomBytes(32).toString('hex'));
    await invalid.onModuleInit();
    expect((await invalid.getQueueMetrics()).isConnected).toBe(false);
    expect((invalid as any).workers).toHaveLength(0);
    await invalid.onModuleDestroy();

    const authenticated = makeService(password);
    try {
      await authenticated.onModuleInit();
      const queues = Object.values((authenticated as any).queues) as any[];
      const workers = (authenticated as any).workers as any[];
      expect(queues).toHaveLength(4);
      expect(workers).toHaveLength(4);
      for (const queue of queues) {
        await queue.waitUntilReady();
        const client = await queue.client;
        expect(client.options.password === password).toBe(true);
        expect(await client.ping()).toBe('PONG');
      }
      for (const worker of workers) {
        await worker.waitUntilReady();
        expect(worker.opts.connection.password === password).toBe(true);
        const client = await worker.client;
        const blocking = await worker.blockingConnection.client;
        expect(client.options.password === password).toBe(true);
        expect(blocking.options.password === password).toBe(true);
        expect(await client.ping()).toBe('PONG');
        // Do not queue PING behind BullMQ's blocking read. The awaited
        // connection must be ready; the job roundtrip below exercises it.
        expect(blocking.status).toBe('ready');
      }
      const completed = new Promise(resolve => workers[1].once('completed', resolve));
      const job = await authenticated.enqueueDocumentJob('stage3a-smoke', { documentId: 'stage3a-smoke-only' });
      expect(job.enqueued).toBe(true);
      await completed;
      expect((await authenticated.getJobStatus('document-processing', job.jobId!)).state).toBe('completed');
      expect((await authenticated.getQueueMetrics()).isConnected).toBe(true);
      expect(diagnostics.some(message => message.includes(password))).toBe(false);
    } finally {
      await authenticated.onModuleDestroy();
    }
  }, 15000);
}
