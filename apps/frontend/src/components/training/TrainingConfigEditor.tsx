"use client";
import { trainingConfigSchema, type TrainingConfig } from '@/lib/training-config';

export function TrainingConfigEditor({ value, onChange }: { value: TrainingConfig; onChange: (value: TrainingConfig) => void }) {
  const validation = trainingConfigSchema.safeParse(value);
  return <details className="bg-white border rounded-2xl p-5 text-xs">
    <summary className="font-semibold cursor-pointer">Training configuration and pinned revisions</summary>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
      {(['model_revision', 'tokenizer_revision'] as const).map(key => <label key={key}>{key}
        <input value={value[key]} maxLength={40} placeholder="Verified 40-character commit SHA" onChange={e => onChange({ ...value, [key]: e.target.value })} className="block border rounded-lg p-2 w-full mt-1" />
      </label>)}
      {(Object.keys(value.hyperparameters) as (keyof TrainingConfig['hyperparameters'])[]).map(key => <label key={key}>{key}
        <input type="number" step="any" value={Number.isNaN(value.hyperparameters[key]) ? '' : value.hyperparameters[key]} onChange={e => onChange({ ...value, hyperparameters: { ...value.hyperparameters, [key]: e.target.valueAsNumber } })} className="block border rounded-lg p-2 w-full mt-1" />
      </label>)}
    </div>
    {!validation.success && (
      <div role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-rose-700">
        Invalid training configuration: {validation.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join('; ')}
      </div>
    )}
    <p className="text-slate-500 mt-3">GPU training uses the selected model registry chat template, 4bit QLoRA and supported projection modules. Revisions remain unpinned until you supply verified commits. DRY_RUN does not download or train a model.</p>
  </details>;
}
