import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MlflowService {
  private readonly logger = new Logger(MlflowService.name);
  private readonly trackingUri: string;

  constructor(private readonly config: ConfigService) {
    this.trackingUri = this.config.get<string>('MLFLOW_TRACKING_URI', 'http://localhost:5001');
  }

  private async logBatch(
    runId: string,
    params: { key: string; value: string }[],
    metrics: { key: string; value: number; timestamp: number; step: number }[],
  ): Promise<void> {
    if (params.length === 0 && metrics.length === 0) return;
    try {
      const res = await fetch(`${this.trackingUri}/api/2.0/mlflow/runs/log-batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          run_id: runId,
          params: params.slice(0, 100),
          metrics: metrics.slice(0, 100),
        }),
      });
      if (!res.ok) {
        this.logger.warn(`MLflow log-batch returned HTTP ${res.status} for run ${runId}`);
      }
    } catch (err: any) {
      this.logger.warn(`MLflow log-batch skipped for run ${runId}: ${err.message}`);
    }
  }

  /**
   * Records a Dataset Export run in MLflow Tracking.
   * Returns real MLflow run_id on success, or `null` when MLflow is unreachable (never fabricates fake IDs).
   */
  async recordExportRun(params: {
    exportName: string;
    format: string;
    recordCount: number;
    dvcHash: string;
    filterCriteria: Record<string, any>;
  }): Promise<string | null> {
    try {
      const createRunUrl = `${this.trackingUri}/api/2.0/mlflow/runs/create`;
      const response = await fetch(createRunUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          experiment_id: '0',
          start_time: Date.now(),
          tags: [
            { key: 'mlflow.runName', value: params.exportName },
            { key: 'interviewx.run_type', value: 'dataset_export' },
            { key: 'interviewx.dataset.format', value: params.format },
            { key: 'interviewx.dataset.sha256', value: params.dvcHash },
          ],
        }),
      });

      if (!response.ok) {
        this.logger.warn(`MLflow export run creation returned HTTP ${response.status}; returning null.`);
        return null;
      }

      const data = await response.json();
      const activeRunId: string | undefined = data?.run?.info?.run_id;
      if (!activeRunId) {
        return null;
      }

      const now = Date.now();
      const paramEntries = [
        { key: 'format', value: String(params.format) },
        { key: 'dvc_hash', value: String(params.dvcHash) },
        ...Object.entries(params.filterCriteria || {})
          .filter(([, v]) => v !== undefined && v !== null)
          .map(([k, v]) => ({
            key: `filter_${k}`,
            value: typeof v === 'string' ? v.slice(0, 250) : JSON.stringify(v).slice(0, 250),
          })),
      ];

      await this.logBatch(
        activeRunId,
        paramEntries,
        [{ key: 'record_count', value: Number(params.recordCount) || 0, timestamp: now, step: 0 }],
      );

      this.logger.log(`MLflow Export Run recorded with ID: ${activeRunId}`);
      return activeRunId;
    } catch (err: any) {
      this.logger.warn(`MLflow Tracking server unreachable (${err.message}); returning null run ID.`);
      return null;
    }
  }

  /**
   * Records a Model Fine-Tuning run in MLflow Tracking.
   * Returns real MLflow run_id on success, or `null` when MLflow is unreachable.
   */
  async recordTrainingRun(params: {
    jobId: string;
    jobName: string;
    baseModel: string;
    method: string;
    executionMode: string;
    hyperparameters?: Record<string, any>;
    metrics?: Record<string, any>;
  }): Promise<string | null> {
    try {
      const response = await fetch(`${this.trackingUri}/api/2.0/mlflow/runs/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          experiment_id: '0',
          start_time: Date.now(),
          tags: [
            { key: 'mlflow.runName', value: params.jobName },
            { key: 'interviewx.run_type', value: 'fine_tuning' },
            { key: 'interviewx.job_id', value: params.jobId },
            { key: 'interviewx.execution_mode', value: params.executionMode },
          ],
        }),
      });

      if (!response.ok) {
        this.logger.warn(`MLflow training run creation returned HTTP ${response.status}; returning null.`);
        return null;
      }

      const data = await response.json();
      const activeRunId: string | undefined = data?.run?.info?.run_id;
      if (!activeRunId) return null;

      const now = Date.now();
      const paramEntries = [
        { key: 'base_model', value: params.baseModel },
        { key: 'method', value: params.method },
        { key: 'execution_mode', value: params.executionMode },
        ...Object.entries(params.hyperparameters || {})
          .filter(([, v]) => v !== undefined && v !== null)
          .map(([k, v]) => ({
            key: `hp_${k}`,
            value: typeof v === 'string' ? v.slice(0, 250) : JSON.stringify(v).slice(0, 250),
          })),
      ];

      const metricEntries = Object.entries(params.metrics || {})
        .filter(([, v]) => typeof v === 'number' && Number.isFinite(v))
        .map(([k, v]) => ({
          key: k,
          value: v as number,
          timestamp: now,
          step: 0,
        }));

      await this.logBatch(activeRunId, paramEntries, metricEntries);
      this.logger.log(`MLflow Training Run recorded with ID: ${activeRunId}`);
      return activeRunId;
    } catch (err: any) {
      this.logger.warn(`MLflow Tracking server unreachable (${err.message}); returning null run ID.`);
      return null;
    }
  }
}
