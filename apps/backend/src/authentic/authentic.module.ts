import { Module } from '@nestjs/common';
import { AuthenticController } from './authentic.controller';
import { AuthenticExportEligibilityService } from './authentic-export-eligibility.service';
import { AuthenticLicenseReviewService } from './authentic-license-review.service';
import { AuthenticPermissionsGuard } from './authentic-permissions.guard';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { AuthenticRecordRepository } from './authentic-record.repository';
import { AuthenticRegistryService } from './authentic-registry.service';

@Module({
  controllers: [AuthenticController],
  providers: [
    AuthenticRbacPolicyService,
    AuthenticPermissionsGuard,
    AuthenticRegistryService,
    AuthenticLicenseReviewService,
    AuthenticRecordRepository,
    AuthenticExportEligibilityService,
  ],
  exports: [
    AuthenticRbacPolicyService,
    AuthenticRegistryService,
    AuthenticLicenseReviewService,
    AuthenticRecordRepository,
    AuthenticExportEligibilityService,
  ],
})
export class AuthenticModule {}
