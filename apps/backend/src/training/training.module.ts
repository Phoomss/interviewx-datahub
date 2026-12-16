import { Module } from '@nestjs/common';
import { TrainingService } from './training.service';
import { TrainingController } from './training.controller';
import { SupportedModelsController } from './supported-models.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { ExportModule } from '../export/export.module';

@Module({
  imports: [PrismaModule, AuthModule, ExportModule],
  controllers: [TrainingController, SupportedModelsController],
  providers: [TrainingService],
  exports: [TrainingService],
})
export class TrainingModule {}
