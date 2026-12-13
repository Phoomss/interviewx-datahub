import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { StorageModule } from '../storage/storage.module';
import { CoreBundleExportService } from './core-bundle-export.service';
import { InterviewDatasetsController } from './interview-datasets.controller';
import { InterviewDatasetsService } from './interview-datasets.service';

@Module({
  imports: [PrismaModule, StorageModule],
  controllers: [InterviewDatasetsController],
  providers: [InterviewDatasetsService, CoreBundleExportService],
  exports: [InterviewDatasetsService, CoreBundleExportService],
})
export class InterviewDatasetsModule {}
