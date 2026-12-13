import { Global, Module } from '@nestjs/common';
import { MinioService } from './minio.service';
import { AuthenticStorageService } from './authentic-storage.service';

@Global()
@Module({
  providers: [MinioService, AuthenticStorageService],
  exports: [MinioService, AuthenticStorageService],
})
export class StorageModule {}
