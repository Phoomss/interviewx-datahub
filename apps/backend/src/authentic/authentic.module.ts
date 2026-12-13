import { Module } from '@nestjs/common';
import { AuthenticController } from './authentic.controller';
import { AuthenticDiversityService } from './authentic-diversity.service';
import { AuthenticExportEligibilityService } from './authentic-export-eligibility.service';
import { AuthenticLanguageQualityService } from './authentic-language-quality.service';
import { AuthenticLicenseReviewService } from './authentic-license-review.service';
import { AuthenticPermissionsGuard } from './authentic-permissions.guard';
import { AuthenticQualityAssessmentService } from './authentic-quality-assessment.service';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { AuthenticReadinessService } from './authentic-readiness.service';
import { AuthenticRecordRepository } from './authentic-record.repository';
import { AuthenticRegistryService } from './authentic-registry.service';
import { AuthenticSemanticQualityService } from './authentic-semantic-quality.service';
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
    AuthenticSemanticQualityService,
    AuthenticDiversityService,
    AuthenticQualityAssessmentService,
    AuthenticReadinessService,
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
    AuthenticSemanticQualityService,
    AuthenticDiversityService,
    AuthenticQualityAssessmentService,
    AuthenticReadinessService,
  ],
})
export class AuthenticModule {}
