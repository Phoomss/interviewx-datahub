import { Injectable, OnModuleInit, Logger, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

@Injectable()
export class MinioService implements OnModuleInit {
  private readonly logger = new Logger(MinioService.name);
  private client: Minio.Client | null = null;
  private publicSignerClient: Minio.Client | null = null;
  private readonly bucketRawDocs: string;
  private readonly bucketExports: string;

  constructor(private readonly config: ConfigService) {
    this.bucketRawDocs = this.config.get<string>('MINIO_BUCKET_RAW_DOCUMENTS', 'raw-documents');
    this.bucketExports = this.config.get<string>('MINIO_BUCKET_DATASET_EXPORTS', 'dataset-exports');
  }

  async onModuleInit() {
    const endPoint = this.config.get<string>('MINIO_ENDPOINT', 'localhost');
    const port = Number(this.config.get<number>('MINIO_PORT', 9000));
    const useSSL = this.config.get<string>('MINIO_USE_SSL', 'false') === 'true';
    const accessKey = this.config.get<string>('MINIO_ROOT_USER', 'minioadmin');
    const secretKey = this.config.get<string>('MINIO_ROOT_PASSWORD', 'minioadmin');
    const region = this.config.get<string>('MINIO_REGION', 'us-east-1');

    try {
      this.client = new Minio.Client({
        endPoint,
        port,
        useSSL,
        accessKey,
        secretKey,
        region,
      });
      this.logger.log(`MinIO Client configured for endpoint: ${endPoint}:${port}`);

      // Dedicated signer client bound to MINIO_PUBLIC_ENDPOINT so S3v4 Host signatures stay valid
      const publicEndpoint = this.config.get<string>('MINIO_PUBLIC_ENDPOINT');
      if (publicEndpoint) {
        try {
          const parsed = new URL(publicEndpoint);
          const pubUseSSL = parsed.protocol === 'https:';
          const pubPort = parsed.port ? Number(parsed.port) : pubUseSSL ? 443 : 80;
          this.publicSignerClient = new Minio.Client({
            endPoint: parsed.hostname,
            port: pubPort,
            useSSL: pubUseSSL,
            accessKey,
            secretKey,
            region,
          });
        } catch (urlErr: any) {
          this.logger.warn(`Invalid MINIO_PUBLIC_ENDPOINT '${publicEndpoint}': ${urlErr.message}`);
          this.publicSignerClient = this.client;
        }
      } else {
        this.publicSignerClient = this.client;
      }

      // Auto-create default buckets
      for (const bucket of [this.bucketRawDocs, this.bucketExports]) {
        try {
          const exists = await this.client.bucketExists(bucket);
          if (!exists) {
            await this.client.makeBucket(bucket);
            this.logger.log(`Created default MinIO bucket: ${bucket}`);
          }
        } catch {
          this.logger.debug(`Bucket '${bucket}' check deferred (MinIO starting up)`);
        }
      }
    } catch (err: any) {
      this.logger.warn(`MinIO connection deferred: ${err.message}`);
    }
  }

  async uploadExportArtifact(key: string, buffer: Buffer, contentType: string = 'application/jsonl'): Promise<string> {
    if (!this.client) {
      throw new InternalServerErrorException('Object storage (MinIO) is not initialized');
    }
    try {
      const exists = await this.client.bucketExists(this.bucketExports);
      if (!exists) {
        await this.client.makeBucket(this.bucketExports);
      }
      await this.client.putObject(this.bucketExports, key, buffer, buffer.length, {
        'Content-Type': contentType,
      });
      return `${this.bucketExports}/${key}`;
    } catch (err: any) {
      this.logger.error(`MinIO uploadExportArtifact failed for '${key}': ${err.message}`);
      throw new InternalServerErrorException(`ไม่สามารถอัปโหลดไฟล์ชุดข้อมูลลง Object Storage ได้: ${err.message}`);
    }
  }

  async uploadRawDocument(key: string, buffer: Buffer, contentType: string): Promise<void> {
    if (!this.client) {
      throw new InternalServerErrorException('Object storage (MinIO) is not ready');
    }
    const exists = await this.client.bucketExists(this.bucketRawDocs);
    if (!exists) await this.client.makeBucket(this.bucketRawDocs);
    await this.client.putObject(this.bucketRawDocs, key, buffer, buffer.length, {
      'Content-Type': contentType,
    });
  }

  async getRawDocumentStream(key: string): Promise<any> {
    if (!this.client) {
      throw new InternalServerErrorException('Object storage (MinIO) is not ready');
    }
    const cleanKey = key.startsWith(`${this.bucketRawDocs}/`)
      ? key.substring(this.bucketRawDocs.length + 1)
      : key;
    return await this.client.getObject(this.bucketRawDocs, cleanKey);
  }

  async deleteRawDocument(key: string): Promise<void> {
    if (!key) return;
    if (!this.client) {
      throw new InternalServerErrorException('Object storage (MinIO) is not ready');
    }
    const cleanKey = key.startsWith(`${this.bucketRawDocs}/`)
      ? key.substring(this.bucketRawDocs.length + 1)
      : key;
    try {
      await this.client.removeObject(this.bucketRawDocs, cleanKey);
      this.logger.log(`Removed raw document from MinIO: ${this.bucketRawDocs}/${cleanKey}`);
    } catch (err: any) {
      // Idempotent deletion: missing object is already purged
      if (err?.code === 'NoSuchKey' || err?.code === 'NotFound' || err?.statusCode === 404) {
        this.logger.log(`Raw document '${this.bucketRawDocs}/${cleanKey}' already absent in MinIO (idempotent).`);
        return;
      }
      throw err;
    }
  }

  async getExportArtifactStream(key: string): Promise<any> {
    if (!this.client) {
      throw new InternalServerErrorException('Object storage (MinIO) is not ready');
    }
    const cleanKey = key.startsWith(`${this.bucketExports}/`)
      ? key.substring(this.bucketExports.length + 1)
      : key;
    return await this.client.getObject(this.bucketExports, cleanKey);
  }

  /**
   * ตรวจสอบว่า Artifact URI มีอยู่จริงใน Object Storage หรือไม่ (สำหรับ Model Integrity Gate)
   */
  async artifactExists(uriOrKey: string): Promise<boolean> {
    if (!uriOrKey || uriOrKey.startsWith('pending://') || uriOrKey.startsWith('simulated://')) {
      return false;
    }
    if (!this.client) {
      return false;
    }
    const normalized = uriOrKey.replace(/^(s3|minio):\/\//, '');
    const slashIdx = normalized.indexOf('/');
    let bucket = this.bucketExports;
    let key = normalized;

    if (slashIdx > 0) {
      const candidateBucket = normalized.substring(0, slashIdx);
      if (
        candidateBucket === this.bucketExports ||
        candidateBucket === this.bucketRawDocs ||
        candidateBucket === 'model-artifacts' ||
        candidateBucket === 'model-checkpoints' ||
        candidateBucket === 'checkpoints'
      ) {
        bucket = candidateBucket;
        key = normalized.substring(slashIdx + 1);
      }
    }

    try {
      await this.client.statObject(bucket, key);
      return true;
    } catch {
      return false;
    }
  }

  async getRawDocumentPresignedUrl(key: string, expirySeconds: number = 3600): Promise<string> {
    const signer = this.publicSignerClient || this.client;
    if (!signer) {
      throw new InternalServerErrorException('Object storage (MinIO) signer is not ready');
    }
    const cleanKey = key.startsWith(`${this.bucketRawDocs}/`)
      ? key.substring(this.bucketRawDocs.length + 1)
      : key;
    return await signer.presignedGetObject(this.bucketRawDocs, cleanKey, expirySeconds);
  }

  async getPresignedDownloadUrl(key: string, expirySeconds: number = 3600): Promise<string> {
    const signer = this.publicSignerClient || this.client;
    if (!signer) {
      throw new InternalServerErrorException('Object storage (MinIO) signer is not ready');
    }
    const cleanKey = key.startsWith(`${this.bucketExports}/`)
      ? key.substring(this.bucketExports.length + 1)
      : key;
    return await signer.presignedGetObject(this.bucketExports, cleanKey, expirySeconds);
  }
}
