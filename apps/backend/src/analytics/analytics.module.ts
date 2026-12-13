import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { MetricsRecorderService } from './metrics-recorder.service';
import { MetricsInterceptor } from './metrics.interceptor';

@Module({
  controllers: [AnalyticsController],
  providers: [
    AnalyticsService,
    MetricsRecorderService,
    {
      provide: APP_INTERCEPTOR,
      useClass: MetricsInterceptor,
    },
  ],
  exports: [AnalyticsService, MetricsRecorderService],
})
export class AnalyticsModule {}
