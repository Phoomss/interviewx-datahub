import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { UserRole } from '@prisma/client';

export class DevSwitchRoleDto {
  @ApiProperty({ enum: UserRole, example: UserRole.ADMIN, description: 'บทบาทสำหรับทดสอบในโหมด Development เท่านั้น' })
  @IsEnum(UserRole)
  role: UserRole;
}
