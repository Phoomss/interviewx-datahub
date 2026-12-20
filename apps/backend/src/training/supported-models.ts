export const DEFAULT_BASE_MODEL = 'scb10x/llama3.1-typhoon2-8b-instruct';

export const SUPPORTED_GPU_MODELS = [
  { id: DEFAULT_BASE_MODEL, label: 'Typhoon 2 (8B) - แนะนำสำหรับภาษาไทย', tag: 'ภาษาไทยธรรมชาติ ไม่ปนภาษาจีน', min_vram: '16GB (T4 / L4)' },
  { id: 'unsloth/gemma-2-9b-it-bnb-4bit', label: 'Gemma 2 (9B)', tag: 'ภาษาไทยลื่นไหล วิเคราะห์ Rubric ดี', min_vram: '16GB (T4 / L4)' },
  { id: 'unsloth/gemma-3-12b-it', label: 'Gemma 3 (12B)', tag: 'ภาษาไทยระดับสูง', min_vram: '24GB (L4 / A100)' },
  { id: 'unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit', label: 'Llama 3.1 (8B)', tag: 'คุม JSON แม่นยำ', min_vram: '16GB (T4 / L4)' },
  { id: 'unsloth/Qwen2.5-7B-Instruct-bnb-4bit', label: 'Qwen 2.5 (7B)', tag: 'รองรับหลายภาษา (อาจมีภาษาจีนปนบ้าง)', min_vram: '16GB (T4 / L4)' },
].map(model => ({ ...model, provider: 'gpu', method: 'QLORA' }));

// Preserve the existing cloud training providers as a separate catalog.
export const CLOUD_BASE_MODELS = [
  'gpt-4o-mini-2024-07-18', 'gpt-4.1-mini-2025-04-14', 'gpt-4.1-nano-2025-04-14',
  'models/gemini-3.8-flash', 'models/gemini-3.5-flash', 'models/gemini-3.5-flash-lite', 'models/gemini-2.5-pro',
];

export const LEGACY_BASE_MODEL_ALIASES: Record<string, string> = {
  'Qwen/Qwen2.5-7B-Instruct': 'unsloth/Qwen2.5-7B-Instruct-bnb-4bit',
  'meta-llama/Llama-3.1-8B-Instruct': 'unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit',
};

export const SUPPORTED_BASE_MODEL_IDS = [...SUPPORTED_GPU_MODELS.map(model => model.id), ...CLOUD_BASE_MODELS];
export const ACCEPTED_BASE_MODEL_IDS = [...SUPPORTED_BASE_MODEL_IDS, ...Object.keys(LEGACY_BASE_MODEL_ALIASES)];

export function normalizeBaseModel(model: string): string {
  return Object.prototype.hasOwnProperty.call(LEGACY_BASE_MODEL_ALIASES, model)
    ? LEGACY_BASE_MODEL_ALIASES[model] : model;
}

export const MODEL_COMPATIBILITY_REGISTRY = Object.fromEntries(SUPPORTED_GPU_MODELS.map(model => {
  const family = model.id === DEFAULT_BASE_MODEL || model.id === 'unsloth/Meta-Llama-3.1-8B-Instruct-bnb-4bit'
    ? 'llama-3.1' : model.id === 'unsloth/Qwen2.5-7B-Instruct-bnb-4bit' ? 'qwen-2.5'
    : model.id === 'unsloth/gemma-2-9b-it-bnb-4bit' ? 'gemma-2' : 'gemma-3';
  return [model.id, { family, chat_template: family === 'gemma-2' ? 'gemma' : family,
    native_eot_marker: family === 'llama-3.1' ? '<|eot_id|>' : family === 'qwen-2.5' ? '<|im_end|>' : '<end_of_turn>',
    validation_status: 'CPU_CONTRACT_ONLY', revision_status: 'UNPINNED', blind_append_eos: false }];
}));
export const CLOUD_MODEL_VERIFICATION = Object.fromEntries(CLOUD_BASE_MODELS.filter(id => id.includes('gemini')).map(id => [id, 'UNVERIFIED']));
