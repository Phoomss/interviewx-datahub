import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateInterviewFormatDto {
  @ApiProperty({ example: 'panel_interview' })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({ example: 'Panel Interview' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'สัมภาษณ์แบบคณะกรรมการ' })
  @IsOptional()
  @IsString()
  nameTh?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}
