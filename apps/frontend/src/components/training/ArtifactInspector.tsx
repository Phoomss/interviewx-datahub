"use client";
import { useState } from 'react';
import { apiFetch } from '@/lib/api';

export function ArtifactInspector({ modelId, canVerify }: { modelId: string; canVerify: boolean }) {
  const [info, setInfo] = useState<Record<string, any> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const load = async (action: 'inspect' | 'verify' | 'download') => {
    setBusy(true); setError('');
    try {
      const suffix = action === 'inspect' ? '' : `/${action}`;
      const response = await apiFetch(`/training/models/${encodeURIComponent(modelId)}/artifacts${suffix}`, { method: action === 'verify' ? 'POST' : 'GET' });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        const msg = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(msg || 'Artifact request failed');
      }
      if (action === 'download') window.location.assign(result.downloadUrl);
      else setInfo(result);
    } catch (err) { setError(err instanceof Error ? err.message : 'Artifact request failed'); }
    finally { setBusy(false); }
  };
  const expMeta = info?.experiment_metadata;
  return <details className="mt-2 text-xs text-slate-600">
    <summary className="cursor-pointer">Artifact metadata and integrity</summary>
    <div className="flex gap-2 flex-wrap mt-2">
      <button type="button" disabled={busy} onClick={() => load('inspect')} className="border rounded-lg px-3 py-1 disabled:opacity-50">Inspect artifacts</button>
      {canVerify && <button type="button" disabled={busy} onClick={() => load('verify')} className="border rounded-lg px-3 py-1 disabled:opacity-50">Verify storage and SHA-256</button>}
      {canVerify && <button type="button" disabled={busy || !info?.download_available} onClick={() => load('download')} className="border rounded-lg px-3 py-1 disabled:opacity-50">Download verified file</button>}
    </div>
    {busy && <p role="status" className="mt-2">Loading artifact information…</p>}
    {error && <p role="alert" className="mt-2 text-rose-600">{error}</p>}
    {info && <div className="mt-2 space-y-2">
      <p>Storage: <strong>{info.availability}</strong> • Integrity: <strong>{info.integrity}</strong></p>
      {expMeta && (
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-2 space-y-0.5 text-[11px]">
          <div>Profile: {expMeta.experiment_profile?.profile?.id || 'UNAVAILABLE'}{expMeta.experiment_profile?.sha256 ? ` (${expMeta.experiment_profile.sha256.slice(0, 12)})` : ''}</div>
          <div>Dataset: {expMeta.dataset?.id || 'UNAVAILABLE'} ({expMeta.dataset?.version || 'UNAVAILABLE'}) • Mode: {expMeta.execution_mode || 'UNAVAILABLE'}</div>
        </div>
      )}
      {Array.isArray(info.files) && info.files.length > 0 && (
        <div className="rounded-lg border border-slate-200 divide-y divide-slate-100 text-[11px]">
          {info.files.map((file: any) => (
            <div key={file.path} className="p-1.5 flex items-center justify-between gap-2 font-mono">
              <span className="truncate">{file.path}</span>
              <span className="shrink-0 text-slate-500">{file.size_bytes} B • {String(file.sha256 || '').slice(0, 12)}</span>
            </div>
          ))}
        </div>
      )}
      {!info.durable && <p>Durable export is unavailable for this reference. Worker-local artifacts require an uploaded package.</p>}
      {info.durable && !info.inspection_supported && <p>This storage bucket has no configured download workflow. Its historical reference is preserved.</p>}
      <pre className="whitespace-pre-wrap break-all max-h-64 overflow-auto">{JSON.stringify(info, null, 2)}</pre>
    </div>}
  </details>;
}
