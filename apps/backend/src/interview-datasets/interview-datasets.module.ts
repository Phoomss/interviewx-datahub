import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { StorageModule } from '../storage/storage.module';
import { CoreBundleExportService } from './core-bundle-export.service';
import { CoverageAndExportService } from './coverage-and-export.service';
import { DeduplicationService } from './deduplication.service';
import { EvaluationFrameworkService } from './evaluation-framework.service';
import { IngestionNormalizationService } from './ingestion-normalization.service';
import { InterviewDatasetsController } from './interview-datasets.controller';
import { InterviewDatasetsService } from './interview-datasets.service';
import { MultidimensionalGovernanceController } from './multidimensional-governance.controller';

@Module({
  imports: [PrismaModule, StorageModule],
  controllers: [InterviewDatasetsController, MultidimensionalGovernanceController],
  providers: [
    InterviewDatasetsService,
    CoreBundleExportService,
    EvaluationFrameworkService,
    IngestionNormalizationService,
    DeduplicationService,
    CoverageAndExportService,
  ],
  exports: [
    InterviewDatasetsService,
    CoreBundleExportService,
    EvaluationFrameworkService,
    IngestionNormalizationService,
    DeduplicationService,
    CoverageAndExportService,
  ],
})
export class InterviewDatasetsModule {}
