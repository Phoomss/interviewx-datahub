import { z } from 'zod';

export const trainingConfigSchema = z.object({
  model_revision: z.string().regex(/^[a-f0-9]{40}$/, 'Use a pinned model commit SHA').or(z.literal('')),
  tokenizer_revision: z.string().regex(/^[a-f0-9]{40}$/, 'Use a pinned tokenizer commit SHA').or(z.literal('')),
  hyperparameters: z.object({
    learning_rate: z.number().min(1e-6).max(1e-2), batch_size: z.number().int().min(1).max(64),
    epochs: z.number().int().min(1).max(50), lora_r: z.number().int().min(4).max(128),
    lora_alpha: z.number().int().min(8).max(256), lora_dropout: z.number().min(0).max(0.5),
    seed: z.number().int().min(0).max(2147483647), max_seq_length: z.number().int().min(128).max(8192),
    gradient_accumulation_steps: z.number().int().min(1).max(128),
    warmup_ratio: z.number().min(0).max(0.5), weight_decay: z.number().min(0).max(0.5),
  }).strict(),
}).strict();
export type TrainingConfig = z.infer<typeof trainingConfigSchema>;
export const defaultTrainingConfig: TrainingConfig = {
  model_revision: '', tokenizer_revision: '',
  hyperparameters: { learning_rate: 2e-4, batch_size: 4, epochs: 3, lora_r: 16, lora_alpha: 32,
    lora_dropout: 0.05, seed: 42, max_seq_length: 2048, gradient_accumulation_steps: 2, warmup_ratio: 0.03, weight_decay: 0.01 },
};
export function serializeTrainingConfig(value: TrainingConfig) {
  const parsed = trainingConfigSchema.safeParse(value);
  if (!parsed.success) throw new Error(parsed.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join('; '));
  const config = parsed.data;
  return { ...config, model_revision: config.model_revision || undefined, tokenizer_revision: config.tokenizer_revision || undefined };
}
