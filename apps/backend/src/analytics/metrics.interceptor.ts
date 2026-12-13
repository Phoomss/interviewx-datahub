import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { MetricsRecorderService } from './metrics-recorder.service';

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private readonly recorder: MetricsRecorderService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const start = Date.now();
    const req = context.switchToHttp().getRequest();
    const path: string = req?.url || '';

    return next.handle().pipe(
      finalize(() => {
        const duration = Date.now() - start;
        this.recorder.recordApiDuration(duration);
        if (path.includes('/documents/upload')) {
          this.recorder.recordParsingDuration(duration);
        }
      }),
    );
  }
}
