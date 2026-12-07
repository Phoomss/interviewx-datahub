import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { TrainingEligibilityStatus } from '@prisma/client';

export class UpdateEligibilityDto {
  @ApiProperty({ enum: TrainingEligibilityStatus, description: 'สถานะสิทธิ์การนำไปฝึกสอนโมเดล AI' })
  @IsEnum(TrainingEligibilityStatus)
  status: TrainingEligibilityStatus;

  @ApiPropertyOptional({ description: 'เหตุผลการปรับสถานะ (สำหรับ Audit Trail)' })
  @IsOptional()
  @IsString()
  reason?: string;
}
