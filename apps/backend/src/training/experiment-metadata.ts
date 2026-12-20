import { BadRequestException } from '@nestjs/common';
import { MODEL_COMPATIBILITY_REGISTRY } from './supported-models';

export function validateHyperparameters(hp: Record<string, any>) {
  const ranges: Record<string, [number, number, boolean?]> = {
    learning_rate: [1e-6, 1e-2], batch_size: [1, 64, true], epochs: [1, 50, true],
    lora_r: [4, 128, true], lora_alpha: [8, 256, true], lora_dropout: [0, 0.5],
    warmup_ratio: [0, 0.5], weight_decay: [0, 0.5], seed: [0, 2147483647, true],
    max_seq_length: [128, 8192, true], gradient_accumulation_steps: [1, 128, true],
  };
  for (const [key, [min, max, integer]] of Object.entries(ranges)) {
    const value = hp[key];
    if (value !== undefined && (typeof value !== 'number' || !Number.isFinite(value)
      || value < min || value > max || (integer && !Number.isInteger(value)))) {
      throw new BadRequestException(`${key} must be ${integer ? 'an integer' : 'a number'} between ${min} and ${max}`);
    }
  }
  if (hp.quantization !== undefined && !['4bit', '8bit', 'none'].includes(hp.quantization)) throw new BadRequestException('quantization must be 4bit, 8bit, or none');
  if (hp.execution_mode !== undefined && !['DRY_RUN', 'REAL_TRAINING'].includes(hp.execution_mode)) throw new BadRequestException('Unsupported execution_mode');
  const modules = ['q_proj', 'k_proj', 'v_proj', 'o_proj', 'gate_proj', 'up_proj', 'down_proj'];
  if (hp.target_modules !== undefined && (!Array.isArray(hp.target_modules) || !hp.target_modules.length
    || hp.target_modules.some((m: unknown) => typeof m !== 'string' || !modules.includes(m)))) throw new BadRequestException('target_modules must contain supported projection modules');
}

export function experimentMetadata(baseModel: string, hp: Record<string, any>, dataset: any, profile: any) {
  const summary = dataset?.manifestSummary as Record<string, any> | undefined;
  return {
    schema_version: '1.0.0',
    experiment_profile: profile ?? null,
    profile_status: profile ? 'AVAILABLE' : 'UNAVAILABLE',
    dataset: dataset ? {
      id: dataset.id, version: summary?.dataset_version ?? null,
      manifest_sha256: summary?.manifest_sha256 ?? null,
      manifest_storage_path: dataset.manifestStoragePath ?? null,
      splits: summary?.datasetSplits ?? null,
      freeze_status: summary?.freeze_status ?? 'UNAVAILABLE',
    } : null,
    model: {
      id: baseModel, compatibility: MODEL_COMPATIBILITY_REGISTRY[baseModel] ?? null,
      model_revision: hp.model_revision ?? null, tokenizer_revision: hp.tokenizer_revision ?? null,
    },
    seed: hp.seed,
    execution_mode: hp.execution_mode,
    effective_configuration_status: 'AWAITING_WORKER',
  };
}
