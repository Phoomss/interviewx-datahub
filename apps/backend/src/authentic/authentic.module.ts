import { Module } from '@nestjs/common';
import { AuthenticController } from './authentic.controller';
import { AuthenticExportEligibilityService } from './authentic-export-eligibility.service';
import { AuthenticLanguageQualityService } from './authentic-language-quality.service';
import { AuthenticLicenseReviewService } from './authentic-license-review.service';
import { AuthenticPermissionsGuard } from './authentic-permissions.guard';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { AuthenticRecordRepository } from './authentic-record.repository';
import { AuthenticRegistryService } from './authentic-registry.service';
import { AuthenticSimilarityService } from './authentic-similarity.service';
import { AuthenticSnapshotFreezeService } from './authentic-snapshot-freeze.service';
import { AuthenticSyncWorkerService } from './authentic-sync-worker.service';
import { AuthenticVersionManagerService } from './authentic-version-manager.service';

@Module({
  controllers: [AuthenticController],
  providers: [
    AuthenticRbacPolicyService,
    AuthenticPermissionsGuard,
    AuthenticRegistryService,
    AuthenticLicenseReviewService,
    AuthenticRecordRepository,
    AuthenticExportEligibilityService,
    AuthenticVersionManagerService,
    AuthenticSnapshotFreezeService,
    AuthenticSyncWorkerService,
    AuthenticLanguageQualityService,
    AuthenticSimilarityService,
  ],
  exports: [
    AuthenticRbacPolicyService,
    AuthenticRegistryService,
    AuthenticLicenseReviewService,
    AuthenticRecordRepository,
    AuthenticExportEligibilityService,
    AuthenticVersionManagerService,
    AuthenticSnapshotFreezeService,
    AuthenticSyncWorkerService,
    AuthenticLanguageQualityService,
    AuthenticSimilarityService,
  ],
})
export class AuthenticModule {}
