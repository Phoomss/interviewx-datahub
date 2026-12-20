"use client";

import { useId } from "react";
import type { CloudTrainingModel, SupportedModel } from "@/lib/supported-models";

type Props = {
  value: string;
  onChange: (value: string) => void;
  models: SupportedModel[];
  cloudModels: CloudTrainingModel[];
  error: string | null;
  onRetry: () => void;
};

export function BaseModelSelector({ value, onChange, models, cloudModels, error, onRetry }: Props) {
  const id = useId();
  const selected = models.find(model => model.id === value);
  return (
    <div className="max-w-full space-y-2">
      <label htmlFor={id} className="block text-xs font-semibold text-slate-700">Base Model</label>
      <select
        id={id}
        value={value}
        onChange={event => onChange(event.target.value)}
        disabled={models.length === 0}
        aria-describedby={`${id}-details`}
        className="w-full max-w-md rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 disabled:opacity-50"
      >
        {models.length === 0 && <option value="">{error ? "โหลดรายการโมเดลไม่สำเร็จ" : "กำลังโหลดรายการโมเดล..."}</option>}
        <optgroup label="GPU QLoRA">
          {models.map(model => <option key={model.id} value={model.id}>{model.label}</option>)}
        </optgroup>
        {cloudModels.length > 0 && (
          <optgroup label="Cloud Fine-Tuning">
            {cloudModels.map(model => <option key={model.id} value={model.id}>{model.label}</option>)}
          </optgroup>
        )}
      </select>
      <div id={`${id}-details`} aria-live="polite" className="flex flex-wrap gap-1.5 text-xs">
        {selected && <>
          {selected.compatibility && <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-1 text-indigo-800">{selected.compatibility.family} • {selected.compatibility.chat_template} • {selected.compatibility.validation_status}</span>}
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-emerald-800">{selected.tag}</span>
          <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-1 text-slate-700">GPU / VRAM แนะนำ: {selected.min_vram}</span>
        </>}
        {error && <p role="alert" className="text-red-700">{error} <button type="button" onClick={onRetry} className="underline">ลองใหม่</button></p>}
      </div>
    </div>
  );
}
