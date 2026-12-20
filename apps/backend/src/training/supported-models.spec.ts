import 'reflect-metadata';
import { describe, expect, it } from 'bun:test';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateTrainingJobDto, CompareModelDto } from './dto/training.dto';
import { SupportedModelsController } from './supported-models.controller';
import { DEFAULT_BASE_MODEL, SUPPORTED_GPU_MODELS, MODEL_COMPATIBILITY_REGISTRY, CLOUD_MODEL_VERIFICATION } from './supported-models';

describe('Supported model registry and DTOs', () => {
  it('provides exact family contracts and honest cloud verification tags', () => {
    expect(Object.keys(MODEL_COMPATIBILITY_REGISTRY).sort()).toEqual(SUPPORTED_GPU_MODELS.map(model => model.id).sort());
    expect(Object.values(MODEL_COMPATIBILITY_REGISTRY).every(model => model.validation_status === 'CPU_CONTRACT_ONLY' && model.blind_append_eos === false)).toBe(true);
    expect(Object.values(CLOUD_MODEL_VERIFICATION).every(status => status === 'UNVERIFIED')).toBe(true);
  });

  it('validates pinned revision fields without inventing defaults', async () => {
    const good = plainToInstance(CreateTrainingJobDto, { jobName: 'pinned', model_revision: 'a'.repeat(40), tokenizer_revision: 'b'.repeat(40) });
    expect(await validate(good)).toHaveLength(0);
    const bad = plainToInstance(CreateTrainingJobDto, { jobName: 'unpinned', model_revision: 'main' });
    expect((await validate(bad)).some(error => error.property === 'model_revision')).toBe(true);
  });
  it('returns five GPU models, Thai badges and VRAM with Typhoon as default', () => {
    const registry = new SupportedModelsController().supported();
    expect(registry.default_base_model).toBe(DEFAULT_BASE_MODEL);
    expect(registry.models).toHaveLength(5);
    expect(new Set(registry.models.map(model => model.id)).size).toBe(5);
    expect(registry.models[0].label).toBe('Typhoon 2 (8B) - แนะนำสำหรับภาษาไทย');
    expect(registry.models[2].min_vram).toBe('24GB (L4 / A100)');
    expect(registry.models.every(model => model.tag && model.min_vram)).toBe(true);
  });

  it('defaults omitted base_model to Typhoon and accepts each registered model', async () => {
    const dto = plainToInstance(CreateTrainingJobDto, { jobName: 'Default training' });
    expect(dto.base_model).toBe(DEFAULT_BASE_MODEL);
    expect(await validate(dto)).toHaveLength(0);
    for (const model of SUPPORTED_GPU_MODELS) {
      expect(await validate(plainToInstance(CreateTrainingJobDto, { jobName: 'Training', base_model: model.id }))).toHaveLength(0);
      expect(await validate(plainToInstance(CompareModelDto, { prompt: 'Question', base_model: model.id }))).toHaveLength(0);
    }
  });

  it('rejects unknown models and invalid types in both field spellings', async () => {
    for (const field of ['base_model', 'baseModel']) {
      for (const value of ['unknown/model', '', 42]) {
        expect((await validate(plainToInstance(CreateTrainingJobDto, { jobName: 'Training', [field]: value }))).length).toBeGreaterThan(0);
      }
    }
    expect((await validate(plainToInstance(CompareModelDto, { prompt: 'Question', base_model: 'unknown/model' }))).length).toBeGreaterThan(0);
  });
});
