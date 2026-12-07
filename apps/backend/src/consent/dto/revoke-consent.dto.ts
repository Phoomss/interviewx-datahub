import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class RevokeConsentDto {
  @ApiPropertyOptional({
    description: 'เหตุผลการเพิกถอนความยินยอมตามสิทธิ์ PDPA',
    example: 'Data Subject Withdrawal Request under PDPA Section 19',
  })
  @IsOptional()
  @IsString()
  reason?: string;
}
