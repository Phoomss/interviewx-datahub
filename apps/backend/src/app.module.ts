import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { StorageModule } from './storage/storage.module';
import { DocumentsModule } from './documents/documents.module';
import { ExportModule } from './export/export.module';
import { ConsentModule } from './consent/consent.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { SyntheticModule } from './synthetic/synthetic.module';
import { TaxonomyModule } from './taxonomy/taxonomy.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { RolesGuard } from './auth/roles.guard';
import { QueueModule } from './queue/queue.module';
import { TrainingModule } from './training/training.module';
import { EvaluationModule } from './evaluation/evaluation.module';
import { ShowcaseModule } from './showcase/showcase.module';
import { AuthenticModule } from './authentic/authentic.module';
import { InterviewDatasetsModule } from './interview-datasets/interview-datasets.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    PrismaModule,
    StorageModule,
    AuthModule,
    QueueModule,
    DocumentsModule,
    ExportModule,
    ConsentModule,
    AnalyticsModule,
    SyntheticModule,
    TaxonomyModule,
    TrainingModule,
    EvaluationModule,
    ShowcaseModule,
    AuthenticModule,
    InterviewDatasetsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
