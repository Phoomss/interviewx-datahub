import { Injectable } from '@nestjs/common';

@Injectable()
export class MetricsRecorderService {
  private readonly maxSamples = 500;
  private apiDurationsMs: number[] = [];
  private parsingDurationsMs: number[] = [];

  recordApiDuration(ms: number) {
    if (!Number.isFinite(ms) || ms < 0) return;
    this.apiDurationsMs.push(ms);
    if (this.apiDurationsMs.length > this.maxSamples) {
      this.apiDurationsMs.shift();
    }
  }

  recordParsingDuration(ms: number) {
    if (!Number.isFinite(ms) || ms < 0) return;
    this.parsingDurationsMs.push(ms);
    if (this.parsingDurationsMs.length > this.maxSamples) {
      this.parsingDurationsMs.shift();
    }
  }

  private computeP95(samples: number[]): number {
    if (samples.length === 0) return 0;
    const sorted = [...samples].sort((a, b) => a - b);
    const idx = Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.95) - 1);
    return Math.round(sorted[idx]);
  }

  getApiLatencyP95Ms(): number {
    return this.computeP95(this.apiDurationsMs);
  }

  getParsingLatencyP95Ms(): number {
    return this.computeP95(this.parsingDurationsMs);
  }
}
