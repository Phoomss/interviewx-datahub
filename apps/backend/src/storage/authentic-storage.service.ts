import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthenticTrack, UserRole } from '@prisma/client';
import * as crypto from 'crypto';
import * as Minio from 'minio';

/**
 * Strictly enumerated Authentic DataHub buckets.
 * Arbitrary bucket names from user input are NEVER accepted.
 */
export enum AuthenticBucket {
  RAW_COMMERCIAL = 'authentic-raw-commercial',
  PROCESSED_COMMERCIAL = 'authentic-processed-commercial',
  RAW_RESEARCH = 'authentic-raw-research',
  PROCESSED_RESEARCH = 'authentic-processed-research',
  GOVERNANCE = 'authentic-governance-artifacts',
}

export type AuthenticArtifactKind = 'RAW' | 'PROCESSED' | 'GOVERNANCE';

export type AuthenticStorageOperation =
  | 'UPLOAD_RAW'
  | 'READ_RAW'
  | 'UPLOAD_PROCESSED'
  | 'READ_PROCESSED'
  | 'SIGN_EXPORT_URL'
  | 'WRITE_GOVERNANCE'
  | 'READ_GOVERNANCE';

export interface AuthenticStorageContext {
  actorRole: UserRole;
  track: AuthenticTrack;
  operation: AuthenticStorageOperation;
}

export interface AuthenticS3Client {
  bucketExists(bucketName: string): Promise<boolean>;
  makeBucket(bucketName: string): Promise<void>;
  statObject(bucketName: string, objectName: string): Promise<{ size: number; etag?: string }>;
  putObject(
    bucketName: string,
    objectName: string,
    stream: Buffer,
    size?: number,
    metaData?: Record<string, string>,
  ): Promise<unknown>;
  getObject(bucketName: string, objectName: string): Promise<NodeJS.ReadableStream>;
  presignedGetObject(bucketName: string, objectName: string, expiry?: number): Promise<string>;
}

export interface AuthenticStorageClients {
  trackA: AuthenticS3Client;
  trackB: AuthenticS3Client;
  governance: AuthenticS3Client;
  trackAPublicSigner?: AuthenticS3Client;
  trackBPublicSigner?: AuthenticS3Client;
  governancePublicSigner?: AuthenticS3Client;
  dualIamEnabled: boolean;
}

export interface ImmutableUploadResult {
  bucket: AuthenticBucket;
  objectKey: string;
  sha256: string;
  sizeBytes: number;
  isImmutable: true;
}

export interface StorageSecurityPosture {
  dualIamEnabled: boolean;
  productionGradeStorageIsolation: boolean;
  isolationMode: 'DUAL_IAM_CREDENTIAL_ISOLATED' | 'SINGLE_CREDENTIAL_LOCAL_DEV_ONLY';
  credentialScopes: {
    trackA: 'DEDICATED_TRACK_A_IAM' | 'SHARED_LOCAL_DEV_ROOT';
    trackB: 'DEDICATED_TRACK_B_IAM' | 'SHARED_LOCAL_DEV_ROOT';
    governance: 'DEDICATED_GOVERNANCE_IAM' | 'SHARED_LOCAL_DEV_ROOT';
  };
  buckets: Record<keyof typeof AuthenticBucket, string>;
}

const ALLOWED_BUCKETS = new Set<string>(Object.values(AuthenticBucket));

@Injectable()
export class AuthenticStorageService implements OnModuleInit {
  private readonly logger = new Logger(AuthenticStorageService.name);
  private clients: AuthenticStorageClients | null = null;
  private dualIamEnabled = false;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit(): Promise<void> {
    if (this.config.get<string>('NODE_ENV') === 'test') {
      return;
    }
    this.initializeClientsFromConfig();
    await this.ensureBucketsExist();
  }

  /**
   * Allows tests or custom DI bootstraps to inject scoped S3 clients
   * (e.g., dual-IAM mock/integration clients) without modifying business logic.
   */
  setClientsForTesting(clients: AuthenticStorageClients): void {
    this.clients = clients;
    this.dualIamEnabled = clients.dualIamEnabled;
  }

  private createMinioClient(
    endPoint: string,
    port: number,
    useSSL: boolean,
    accessKey: string,
    secretKey: string,
    region: string,
  ): AuthenticS3Client {
    return new Minio.Client({
      endPoint,
      port,
      useSSL,
      accessKey,
      secretKey,
      region,
    }) as unknown as AuthenticS3Client;
  }

  private initializeClientsFromConfig(): void {
    const endPoint = this.config.get<string>('MINIO_ENDPOINT', 'localhost');
    const port = Number(this.config.get<number>('MINIO_PORT', 9000));
    const useSSL = this.config.get<string>('MINIO_USE_SSL', 'false') === 'true';
    const region = this.config.get<string>('MINIO_REGION', 'us-east-1');

    const rootUser = this.config.get<string>('MINIO_ROOT_USER', 'minioadmin');
    const rootPass = this.config.get<string>('MINIO_ROOT_PASSWORD', 'minioadmin');

    const trackAUser = this.config.get<string>('S3_TRACK_A_ACCESS_KEY');
    const trackAPass = this.config.get<string>('S3_TRACK_A_SECRET_KEY');
    const trackBUser = this.config.get<string>('S3_TRACK_B_ACCESS_KEY');
    const trackBPass = this.config.get<string>('S3_TRACK_B_SECRET_KEY');
    const govUser = this.config.get<string>('S3_GOVERNANCE_ACCESS_KEY');
    const govPass = this.config.get<string>('S3_GOVERNANCE_SECRET_KEY');

    const hasDualIam = Boolean(
      trackAUser &&
        trackAPass &&
        trackBUser &&
        trackBPass &&
        trackAUser !== trackBUser,
    );
    this.dualIamEnabled = hasDualIam;

    if (!hasDualIam) {
      this.logger.warn(
        'AuthenticStorageService running in SINGLE_CREDENTIAL_LOCAL_DEV_ONLY mode. ' +
          'This is NOT production-grade storage isolation. Configure S3_TRACK_A_* and S3_TRACK_B_* with infra/seaweedfs/s3.production.example.json for production.',
      );
    } else {
      this.logger.log('AuthenticStorageService initialized with DUAL_IAM_CREDENTIAL_ISOLATED credentials.');
    }

    const effAUser = trackAUser || rootUser;
    const effAPass = trackAPass || rootPass;
    const effBUser = trackBUser || rootUser;
    const effBPass = trackBPass || rootPass;
    const effGovUser = govUser || rootUser;
    const effGovPass = govPass || rootPass;

    const trackA = this.createMinioClient(endPoint, port, useSSL, effAUser, effAPass, region);
    const trackB = this.createMinioClient(endPoint, port, useSSL, effBUser, effBPass, region);
    const governance = this.createMinioClient(endPoint, port, useSSL, effGovUser, effGovPass, region);

    const publicEndpoint = this.config.get<string>('MINIO_PUBLIC_ENDPOINT');
    let trackAPublicSigner = trackA;
    let trackBPublicSigner = trackB;
    let governancePublicSigner = governance;

    if (publicEndpoint) {
      try {
        const parsed = new URL(publicEndpoint);
        const pubUseSSL = parsed.protocol === 'https:';
        const pubPort = parsed.port ? Number(parsed.port) : pubUseSSL ? 443 : 80;
        trackAPublicSigner = this.createMinioClient(
          parsed.hostname,
          pubPort,
          pubUseSSL,
          effAUser,
          effAPass,
          region,
        );
        trackBPublicSigner = this.createMinioClient(
          parsed.hostname,
          pubPort,
          pubUseSSL,
          effBUser,
          effBPass,
          region,
        );
        governancePublicSigner = this.createMinioClient(
          parsed.hostname,
          pubPort,
          pubUseSSL,
          effGovUser,
          effGovPass,
          region,
        );
      } catch (err: any) {
        this.logger.warn(`Invalid MINIO_PUBLIC_ENDPOINT '${publicEndpoint}': ${err.message}`);
      }
    }

    this.clients = {
      trackA,
      trackB,
      governance,
      trackAPublicSigner,
      trackBPublicSigner,
      governancePublicSigner,
      dualIamEnabled: hasDualIam,
    };
  }

  private async ensureBucketsExist(): Promise<void> {
    if (!this.clients) return;
    const pairs: Array<[AuthenticS3Client, AuthenticBucket]> = [
      [this.clients.trackA, AuthenticBucket.RAW_COMMERCIAL],
      [this.clients.trackA, AuthenticBucket.PROCESSED_COMMERCIAL],
      [this.clients.trackB, AuthenticBucket.RAW_RESEARCH],
      [this.clients.trackB, AuthenticBucket.PROCESSED_RESEARCH],
      [this.clients.governance, AuthenticBucket.GOVERNANCE],
    ];
    for (const [client, bucket] of pairs) {
      try {
        const exists = await client.bucketExists(bucket);
        if (!exists) {
          await client.makeBucket(bucket);
          this.logger.log(`Created isolated authentic bucket: ${bucket}`);
        }
      } catch {
        this.logger.debug(`Deferred bucket creation for '${bucket}' (object storage offline/starting)`);
      }
    }
  }

  /**
   * Honestly reports storage isolation posture.
   * Single-credential local dev mode MUST NEVER claim production-grade storage isolation.
   */
  getSecurityPosture(): StorageSecurityPosture {
    const hasDedicatedGov = Boolean(
      this.config.get<string>('S3_GOVERNANCE_ACCESS_KEY') &&
        this.config.get<string>('S3_GOVERNANCE_SECRET_KEY'),
    );
    return {
      dualIamEnabled: this.dualIamEnabled,
      productionGradeStorageIsolation: this.dualIamEnabled,
      isolationMode: this.dualIamEnabled
        ? 'DUAL_IAM_CREDENTIAL_ISOLATED'
        : 'SINGLE_CREDENTIAL_LOCAL_DEV_ONLY',
      credentialScopes: {
        trackA: this.dualIamEnabled ? 'DEDICATED_TRACK_A_IAM' : 'SHARED_LOCAL_DEV_ROOT',
        trackB: this.dualIamEnabled ? 'DEDICATED_TRACK_B_IAM' : 'SHARED_LOCAL_DEV_ROOT',
        governance: hasDedicatedGov ? 'DEDICATED_GOVERNANCE_IAM' : 'SHARED_LOCAL_DEV_ROOT',
      },
      buckets: {
        RAW_COMMERCIAL: AuthenticBucket.RAW_COMMERCIAL,
        PROCESSED_COMMERCIAL: AuthenticBucket.PROCESSED_COMMERCIAL,
        RAW_RESEARCH: AuthenticBucket.RAW_RESEARCH,
        PROCESSED_RESEARCH: AuthenticBucket.PROCESSED_RESEARCH,
        GOVERNANCE: AuthenticBucket.GOVERNANCE,
      },
    };
  }

  /**
   * Rejects arbitrary bucket names from external/user input.
   */
  assertAllowedBucket(bucket: string): AuthenticBucket {
    if (!ALLOWED_BUCKETS.has(bucket)) {
      throw new ForbiddenException(
        `Storage access denied: bucket '${bucket}' is not an authorized Authentic DataHub bucket.`,
      );
    }
    return bucket as AuthenticBucket;
  }

  /**
   * Resolves the strictly isolated bucket for a given track and artifact kind.
   * Blocks PENDING_REVIEW and REJECTED_CLASS_E from entering commercial/research buckets.
   */
  resolveBucket(track: AuthenticTrack, kind: AuthenticArtifactKind): AuthenticBucket {
    if (kind === 'GOVERNANCE') {
      return AuthenticBucket.GOVERNANCE;
    }
    if (track === AuthenticTrack.TRACK_A_COMMERCIAL) {
      return kind === 'RAW'
        ? AuthenticBucket.RAW_COMMERCIAL
        : AuthenticBucket.PROCESSED_COMMERCIAL;
    }
    if (track === AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
      return kind === 'RAW'
        ? AuthenticBucket.RAW_RESEARCH
        : AuthenticBucket.PROCESSED_RESEARCH;
    }
    throw new ForbiddenException(
      `Storage access denied: track '${track}' is not eligible for ${kind} object storage.`,
    );
  }

  /**
   * Enforces application-level RBAC + Track-to-Bucket isolation on EVERY storage call.
   */
  authorizeStorageAccess(ctx: AuthenticStorageContext, bucket: AuthenticBucket): void {
    this.assertAllowedBucket(bucket);

    // 1. Track-to-bucket boundary check
    const isCommercialBucket =
      bucket === AuthenticBucket.RAW_COMMERCIAL ||
      bucket === AuthenticBucket.PROCESSED_COMMERCIAL;
    const isResearchBucket =
      bucket === AuthenticBucket.RAW_RESEARCH ||
      bucket === AuthenticBucket.PROCESSED_RESEARCH;

    if (isCommercialBucket && ctx.track !== AuthenticTrack.TRACK_A_COMMERCIAL) {
      throw new ForbiddenException(
        `Track isolation violation: track '${ctx.track}' cannot access commercial bucket '${bucket}'.`,
      );
    }
    if (isResearchBucket && ctx.track !== AuthenticTrack.TRACK_B_RESEARCH_ONLY) {
      throw new ForbiddenException(
        `Track isolation violation: track '${ctx.track}' cannot access research-only bucket '${bucket}'.`,
      );
    }

    // 2. Role-level least privilege check
    const { actorRole, operation } = ctx;

    // AUDITOR is strictly read-only on governance artifacts & metadata
    if (actorRole === UserRole.AUDITOR) {
      if (operation === 'READ_GOVERNANCE') return;
      throw new ForbiddenException(
        `RBAC violation: AUDITOR is strictly read-only and cannot perform '${operation}' on '${bucket}'.`,
      );
    }

    // VIEWER cannot access object storage directly
    if (actorRole === UserRole.VIEWER) {
      throw new ForbiddenException(
        `RBAC violation: VIEWER cannot perform storage operation '${operation}'.`,
      );
    }

    // RESEARCHER is strictly scoped to Track B research-only reads & research export signing
    if (actorRole === UserRole.RESEARCHER) {
      if (isCommercialBucket) {
        throw new ForbiddenException(
          `RBAC violation: RESEARCHER cannot access commercial bucket '${bucket}'.`,
        );
      }
      if (
        isResearchBucket &&
        (operation === 'READ_RAW' || operation === 'READ_PROCESSED' || operation === 'SIGN_EXPORT_URL')
      ) {
        return;
      }
      if (bucket === AuthenticBucket.GOVERNANCE && operation === 'READ_GOVERNANCE') {
        return;
      }
      throw new ForbiddenException(
        `RBAC violation: RESEARCHER cannot perform '${operation}' on '${bucket}'.`,
      );
    }

    // ML_ENGINEER is scoped to Track A commercial artifacts + governance reads; BLOCKED from Track B
    if (actorRole === UserRole.ML_ENGINEER) {
      if (isResearchBucket) {
        throw new ForbiddenException(
          `RBAC violation: ML_ENGINEER cannot access Track B research-only bucket '${bucket}'.`,
        );
      }
      if (operation === 'WRITE_GOVERNANCE') {
        throw new ForbiddenException(
          `RBAC violation: ML_ENGINEER cannot modify governance artifacts.`,
        );
      }
      return;
    }

    // ANNOTATOR can read Track A processed/raw for QA review only — no uploads, no exports, no Track B
    if (actorRole === UserRole.ANNOTATOR) {
      if (isCommercialBucket && (operation === 'READ_RAW' || operation === 'READ_PROCESSED')) {
        return;
      }
      throw new ForbiddenException(
        `RBAC violation: ANNOTATOR cannot perform '${operation}' on '${bucket}'.`,
      );
    }

    // ADMIN has full authorized operational access (subject to raw immutability enforced separately)
    if (actorRole === UserRole.ADMIN) {
      return;
    }

    throw new ForbiddenException(`RBAC violation: unrecognized role '${String(actorRole)}'.`);
  }

  private getScopedClient(bucket: AuthenticBucket, forPublicSign = false): AuthenticS3Client {
    if (!this.clients) {
      throw new InternalServerErrorException('AuthenticStorageService S3 clients are not initialized.');
    }
    if (bucket === AuthenticBucket.RAW_COMMERCIAL || bucket === AuthenticBucket.PROCESSED_COMMERCIAL) {
      return forPublicSign
        ? this.clients.trackAPublicSigner || this.clients.trackA
        : this.clients.trackA;
    }
    if (bucket === AuthenticBucket.RAW_RESEARCH || bucket === AuthenticBucket.PROCESSED_RESEARCH) {
      return forPublicSign
        ? this.clients.trackBPublicSigner || this.clients.trackB
        : this.clients.trackB;
    }
    return forPublicSign
      ? this.clients.governancePublicSigner || this.clients.governance
      : this.clients.governance;
  }

  private sanitizeSegment(raw: string): string {
    const cleaned = raw.replace(/[^A-Za-z0-9._-]/g, '_').replace(/\.\.+/g, '_');
    if (!cleaned || cleaned === '.' || cleaned === '..') {
      throw new BadRequestException('Invalid storage key segment.');
    }
    return cleaned;
  }

  /**
   * Immutable Write-Once Raw Upload.
   * - Never overwrites an existing raw object (throws 409 Conflict).
   * - Verifies SHA-256 checksum prior to write when expectedSha256 is provided.
   * - Exposes NO delete method for raw artifacts.
   */
  async uploadRawArtifactImmutable(params: {
    actorRole: UserRole;
    track: AuthenticTrack;
    sourceId: string;
    originalFileName: string;
    buffer: Buffer;
    contentType: string;
    expectedSha256?: string;
  }): Promise<ImmutableUploadResult> {
    if (!params.buffer || params.buffer.length === 0) {
      throw new BadRequestException('Raw authentic artifact buffer cannot be empty.');
    }

    const bucket = this.resolveBucket(params.track, 'RAW');
    this.authorizeStorageAccess(
      { actorRole: params.actorRole, track: params.track, operation: 'UPLOAD_RAW' },
      bucket,
    );

    const computedSha256 = crypto.createHash('sha256').update(params.buffer).digest('hex');
    if (params.expectedSha256 && computedSha256 !== params.expectedSha256.toLowerCase()) {
      throw new BadRequestException(
        `SHA-256 integrity mismatch for '${params.originalFileName}': expected ${params.expectedSha256}, computed ${computedSha256}.`,
      );
    }

    const safeSource = this.sanitizeSegment(params.sourceId);
    const safeFile = this.sanitizeSegment(params.originalFileName);
    const objectKey = `${safeSource}/${computedSha256.slice(0, 12)}/${safeFile}`;

    const client = this.getScopedClient(bucket);
    const exists = await this.objectExists(client, bucket, objectKey);
    if (exists) {
      throw new ConflictException(
        `Immutable raw artifact already exists at '${bucket}/${objectKey}'. Overwriting raw authentic files is strictly prohibited.`,
      );
    }

    await client.putObject(bucket, objectKey, params.buffer, params.buffer.length, {
      'Content-Type': params.contentType,
      'x-amz-meta-sha256': computedSha256,
      'x-amz-meta-source-id': safeSource,
      'x-amz-meta-track': params.track,
      'x-amz-meta-immutable': 'true',
    });

    return {
      bucket,
      objectKey,
      sha256: computedSha256,
      sizeBytes: params.buffer.length,
      isImmutable: true,
    };
  }

  /**
   * Upload canonical processed JSONL or versioned export artifact to the strictly isolated bucket.
   */
  async uploadProcessedArtifact(params: {
    actorRole: UserRole;
    track: AuthenticTrack;
    objectKey: string;
    buffer: Buffer;
    contentType?: string;
  }): Promise<{ bucket: AuthenticBucket; objectKey: string; sha256: string; sizeBytes: number }> {
    const bucket = this.resolveBucket(params.track, 'PROCESSED');
    this.authorizeStorageAccess(
      { actorRole: params.actorRole, track: params.track, operation: 'UPLOAD_PROCESSED' },
      bucket,
    );

    if (params.objectKey.includes('..') || params.objectKey.startsWith('/')) {
      throw new BadRequestException('Invalid processed object key.');
    }

    const sha256 = crypto.createHash('sha256').update(params.buffer).digest('hex');
    const client = this.getScopedClient(bucket);
    await client.putObject(
      bucket,
      params.objectKey,
      params.buffer,
      params.buffer.length,
      {
        'Content-Type': params.contentType || 'application/x-ndjson',
        'x-amz-meta-sha256': sha256,
        'x-amz-meta-track': params.track,
      },
    );

    return { bucket, objectKey: params.objectKey, sha256, sizeBytes: params.buffer.length };
  }

  /**
   * Immutable write-once upload for frozen version manifests and governance artifacts.
   * Refuses to overwrite an existing frozen manifest key (409 Conflict).
   */
  async uploadGovernanceArtifactImmutable(params: {
    actorRole: UserRole;
    track: AuthenticTrack;
    objectKey: string;
    buffer: Buffer;
    contentType?: string;
  }): Promise<ImmutableUploadResult> {
    const bucket = AuthenticBucket.GOVERNANCE;
    this.authorizeStorageAccess(
      { actorRole: params.actorRole, track: params.track, operation: 'WRITE_GOVERNANCE' },
      bucket,
    );

    if (params.objectKey.includes('..') || params.objectKey.startsWith('/')) {
      throw new BadRequestException('Invalid governance object key.');
    }

    const client = this.getScopedClient(bucket);
    const exists = await this.objectExists(client, bucket, params.objectKey);
    if (exists) {
      throw new ConflictException(
        `Frozen governance artifact already exists at '${bucket}/${params.objectKey}'. Overwriting frozen manifests is strictly prohibited.`,
      );
    }

    const sha256 = crypto.createHash('sha256').update(params.buffer).digest('hex');
    await client.putObject(bucket, params.objectKey, params.buffer, params.buffer.length, {
      'Content-Type': params.contentType || 'application/json',
      'x-amz-meta-sha256': sha256,
      'x-amz-meta-immutable': 'true',
      'x-amz-meta-track': params.track,
    });

    return {
      bucket,
      objectKey: params.objectKey,
      sha256,
      sizeBytes: params.buffer.length,
      isImmutable: true,
    };
  }

  /**
   * Download an authentic artifact and cryptographically verify its SHA-256 digest.
   */
  async downloadAndVerifyArtifact(params: {
    actorRole: UserRole;
    track: AuthenticTrack;
    bucket: AuthenticBucket;
    objectKey: string;
    expectedSha256: string;
  }): Promise<Buffer> {
    const validatedBucket = this.assertAllowedBucket(params.bucket);
    const operation: AuthenticStorageOperation =
      validatedBucket === AuthenticBucket.RAW_COMMERCIAL ||
      validatedBucket === AuthenticBucket.RAW_RESEARCH
        ? 'READ_RAW'
        : validatedBucket === AuthenticBucket.GOVERNANCE
          ? 'READ_GOVERNANCE'
          : 'READ_PROCESSED';

    this.authorizeStorageAccess(
      { actorRole: params.actorRole, track: params.track, operation },
      validatedBucket,
    );

    const client = this.getScopedClient(validatedBucket);
    const stream = await client.getObject(validatedBucket, params.objectKey);
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const buffer = Buffer.concat(chunks);
    const actualSha256 = crypto.createHash('sha256').update(buffer).digest('hex');

    if (actualSha256 !== params.expectedSha256.toLowerCase()) {
      throw new InternalServerErrorException(
        `SHA-256 verification failed on download for '${validatedBucket}/${params.objectKey}': expected ${params.expectedSha256}, got ${actualSha256}.`,
      );
    }
    return buffer;
  }

  /**
   * Generates a short-lived private presigned GET URL after RBAC + Track verification.
   * No public bucket access is ever granted.
   */
  async getPresignedExportUrl(params: {
    actorRole: UserRole;
    track: AuthenticTrack;
    bucket: AuthenticBucket;
    objectKey: string;
    expirySeconds?: number;
  }): Promise<string> {
    const validatedBucket = this.assertAllowedBucket(params.bucket);
    if (
      validatedBucket !== AuthenticBucket.PROCESSED_COMMERCIAL &&
      validatedBucket !== AuthenticBucket.PROCESSED_RESEARCH
    ) {
      throw new ForbiddenException(
        `Presigned export URLs may only reference processed export buckets, not '${validatedBucket}'.`,
      );
    }

    this.authorizeStorageAccess(
      { actorRole: params.actorRole, track: params.track, operation: 'SIGN_EXPORT_URL' },
      validatedBucket,
    );

    const ttl = Math.min(Math.max(params.expirySeconds ?? 900, 60), 3600);
    const signer = this.getScopedClient(validatedBucket, true);
    return signer.presignedGetObject(validatedBucket, params.objectKey, ttl);
  }

  /**
   * Direct track-client probe used by integration tests to verify that
   * Track A IAM credentials cannot read Track B buckets and vice versa.
   */
  async probeCredentialBucketAccess(
    credentialScope: 'TRACK_A' | 'TRACK_B',
    targetBucket: AuthenticBucket,
    objectKey: string,
  ): Promise<boolean> {
    if (!this.clients) {
      throw new InternalServerErrorException('S3 clients not initialized.');
    }
    const client = credentialScope === 'TRACK_A' ? this.clients.trackA : this.clients.trackB;
    try {
      await client.statObject(targetBucket, objectKey);
      return true;
    } catch {
      return false;
    }
  }

  private async objectExists(
    client: AuthenticS3Client,
    bucket: AuthenticBucket,
    objectKey: string,
  ): Promise<boolean> {
    try {
      await client.statObject(bucket, objectKey);
      return true;
    } catch (err: any) {
      if (
        err?.code === 'NotFound' ||
        err?.code === 'NoSuchKey' ||
        err?.statusCode === 404
      ) {
        return false;
      }
      throw err;
    }
  }
}
