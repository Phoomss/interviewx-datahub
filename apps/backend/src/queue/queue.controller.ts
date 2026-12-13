import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { QueueService } from './queue.service';

@ApiTags('Queues & Background Jobs')
@ApiBearerAuth()
@Controller('queues')
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Get('metrics')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'ดูสถานะคิวงาน BullMQ และ Redis Cache จริง' })
  async getMetrics() {
    const data = await this.queueService.getQueueMetrics();
    return { success: true, data };
  }

  @Get(':queueName/jobs/:jobId')
  @Roles(UserRole.ADMIN, UserRole.ML_ENGINEER)
  @ApiOperation({ summary: 'ตรวจสอบสถานะงานเบื้องหลังตาม Queue และ Job ID' })
  async getJobStatus(
    @Param('queueName') queueName: string,
    @Param('jobId') jobId: string,
  ) {
    const data = await this.queueService.getJobStatus(queueName, jobId);
    return { success: true, data };
  }
}
