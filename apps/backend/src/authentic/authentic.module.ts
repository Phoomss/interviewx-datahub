import { Module } from '@nestjs/common';
import { AuthenticRbacPolicyService } from './authentic-rbac.policy';
import { AuthenticRecordRepository } from './authentic-record.repository';
import { AuthenticExportEligibilityService } from './authentic-export-eligibility.service';

@Module({
  providers: [
    AuthenticRbacPolicyService,
    AuthenticRecordRepository,
    AuthenticExportEligibilityService,
  ],
  exports: [
    AuthenticRbacPolicyService,
    AuthenticRecordRepository,
    AuthenticExportEligibilityService,
  ],
})
export class AuthenticModule {}
