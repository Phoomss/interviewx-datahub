import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class UploadDocumentBodyDto {
  @ApiPropertyOptional({
    enum: ['SYNTHETIC', 'REAL_AUTHORIZED', 'PARTNER'],
    default: 'SYNTHETIC',
    description: 'แหล่งที่มาของเอกสาร (ข้อมูลจริงจำกัดสิทธิ์เฉพาะ ADMIN)',
  })
  @IsOptional()
  @IsIn(['SYNTHETIC', 'REAL_AUTHORIZED', 'PARTNER'])
  sourceType?: string;

  @ApiPropertyOptional({ description: 'รหัสหนังสือแสดงความยินยอม (จำเป็นสำหรับข้อมูลจริง)' })
  @IsOptional()
  @IsString()
  consentId?: string;

  @ApiPropertyOptional({ description: 'ชื่อไฟล์เอกสารที่ต้องการตั้ง (Optional)' })
  @IsOptional()
  @IsString()
  fileName?: string;
}
