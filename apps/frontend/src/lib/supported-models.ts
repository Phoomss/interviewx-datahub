import { z } from "zod";

export const supportedModelSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  tag: z.string(),
  min_vram: z.string(),
  provider: z.literal("gpu"),
  method: z.literal("QLORA"),
  compatibility: z.object({
    family: z.string(), chat_template: z.string(), native_eot_marker: z.string(),
    validation_status: z.string(), revision_status: z.string(), blind_append_eos: z.literal(false),
  }).optional(),
});

export const modelRegistrySchema = z.object({
  default_base_model: z.string(),
  models: z.array(supportedModelSchema).min(1),
}).refine(registry => registry.models.some(model => model.id === registry.default_base_model), {
  message: "Default base model is missing from registry",
});

export type SupportedModel = z.infer<typeof supportedModelSchema>;
export type CloudTrainingModel = { id: string; label: string; provider: "openai" | "gemini" };
