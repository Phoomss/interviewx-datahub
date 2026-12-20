"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export type Profile = {
  id: string; version: string; status: string; targetRole: string; specialization?: string;
  experienceLevel: string; language: string; competencyCategories: string[]; questionCategories: string[];
  rubricVersion: string; trainingObjective: string; evaluationObjective: string;
  eligibilityRules: { syntheticOnly: boolean; datasetTypes: string[] };
};
const emptyProfile: Profile = {
  id: "", version: "1", status: "ACTIVE", targetRole: "", experienceLevel: "", language: "",
  competencyCategories: [], questionCategories: [], rubricVersion: "", trainingObjective: "", evaluationObjective: "",
  eligibilityRules: { syntheticOnly: true, datasetTypes: [] },
};

export function normalizeProfileForValidation(profile: Profile) {
  const specialization = profile.specialization?.trim();
  return {
    ...profile,
    ...(specialization ? { specialization } : { specialization: undefined }),
    competencyCategories: profile.competencyCategories.map(value => value.trim()).filter(Boolean),
    questionCategories: profile.questionCategories.map(value => value.trim()).filter(Boolean),
    eligibilityRules: {
      syntheticOnly: profile.eligibilityRules.syntheticOnly,
      datasetTypes: profile.eligibilityRules.datasetTypes.map(value => value.trim()).filter(Boolean),
    },
  };
}

export function ExperimentProfileEditor({ onChange }: {
  onChange: (profile: Profile | null, valid: boolean) => void;
}) {
  const [enabled, setEnabled] = useState(false);
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [snapshots, setSnapshots] = useState<{ sha256: string; profile: Profile }[]>([]);
  const [loadingSnapshots, setLoadingSnapshots] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [validationError, setValidationError] = useState("");
  const [loadError, setLoadError] = useState("");
  const load = async () => {
    setLoadingSnapshots(true);
    setLoadError("");
    try {
      const response = await apiFetch("/training/experiment-profiles");
      if (!response.ok) throw new Error("Could not load saved profile snapshots");
      const data = await response.json();
      setSnapshots(Array.isArray(data?.profiles) ? data.profiles : []);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Profile loading failed");
    } finally {
      setLoadingSnapshots(false);
    }
  };
  useEffect(() => { void load(); }, []);
  const edit = (next: Profile) => {
    setProfile(next);
    setMessage("");
    setValidationError("");
    onChange(next, false);
  };
  const validate = async () => {
    setBusy(true);
    setMessage("");
    setValidationError("");
    try {
      const normalized = normalizeProfileForValidation(profile);
      const response = await apiFetch("/training/experiment-profiles/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experimentProfile: normalized }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(Array.isArray(result.message) ? result.message.join(", ") : result.message || "Validation failed");
      }
      if (result.profile.status !== "ACTIVE") {
        throw new Error("Activate this profile before using it for a new run");
      }
      setProfile(result.profile);
      onChange(result.profile, true);
      setMessage(`Validated profile SHA-256: ${result.sha256}`);
    } catch (error) {
      onChange(profile, false);
      setValidationError(error instanceof Error ? error.message : "Validation failed");
    } finally {
      setBusy(false);
    }
  };
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
    <label className="flex gap-2 font-semibold text-sm text-slate-900">
      <input type="checkbox" checked={enabled} disabled={busy} onChange={event => {
        setEnabled(event.target.checked);
        setMessage("");
        setValidationError("");
        onChange(event.target.checked ? profile : null, !event.target.checked);
      }} /> Use a Single Job experiment profile
    </label>
    <p className="text-xs text-slate-500">Profiles are saved as immutable snapshots with exports and training runs. Training inherits the frozen dataset profile. Historical runs without metadata remain available. Choose the research role explicitly.</p>
    {enabled && <>
      <label className="block text-xs">Reuse a saved snapshot
        <select disabled={busy || loadingSnapshots} className="block w-full rounded-lg border p-2 mt-1" defaultValue="" onChange={event => {
          const snapshot = snapshots.find(item => item.sha256 === event.target.value);
          if (snapshot) edit(snapshot.profile);
        }}>
          <option value="">{loadingSnapshots ? "Loading saved snapshots…" : snapshots.length ? "Configure a profile or pick a saved snapshot" : "No saved snapshots yet — configure a new profile"}</option>
          {snapshots.map(item => <option key={item.sha256} value={item.sha256}>{item.profile.id} / {item.profile.version} / {item.profile.targetRole} / {item.sha256.slice(0, 8)}</option>)}
        </select>
      </label>
      <button type="button" disabled={loadingSnapshots} onClick={load} className="text-xs underline disabled:opacity-50">{loadingSnapshots ? "Refreshing…" : "Refresh saved snapshots"}</button>
      {loadError && <p role="alert" className="text-xs text-rose-700">{loadError} <button type="button" onClick={load} className="underline">Retry</button></p>}
      <fieldset disabled={busy} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <label className="text-xs text-slate-700">Profile status
          <select value={profile.status} onChange={event => edit({ ...profile, status: event.target.value })} className="block w-full rounded-lg border p-2 mt-1">
            <option value="ACTIVE">ACTIVE</option><option value="DRAFT">DRAFT</option><option value="ARCHIVED">ARCHIVED</option>
          </select>
        </label>
        {([['id', 'Profile identifier'], ['version', 'Profile version'], ['targetRole', 'Target role (taxonomy key)'],
          ['specialization', 'Specialization (optional)'], ['experienceLevel', 'Experience level (dataset value)'], ['language', 'Language (th, en, mixed)'],
          ['rubricVersion', 'Rubric version'], ['trainingObjective', 'Training objective'], ['evaluationObjective', 'Evaluation objective']] as const).map(([key, label]) =>
          <label key={key} className="text-xs text-slate-700">{label}<input maxLength={1000} value={profile[key] || ""}
            onChange={event => edit({ ...profile, [key]: event.target.value })} className="block w-full rounded-lg border p-2 mt-1" /></label>)}
        {(['competencyCategories', 'questionCategories'] as const).map(key => <label key={key} className="text-xs text-slate-700">{key} (comma separated)
          <input value={profile[key].join(",")} onChange={event => edit({ ...profile, [key]: event.target.value.split(",") })} className="block w-full rounded-lg border p-2 mt-1" />
        </label>)}
        <label className="text-xs text-slate-700">Allowed dataset types (comma separated)
          <input value={profile.eligibilityRules.datasetTypes.join(",")} onChange={event => edit({ ...profile, eligibilityRules: { ...profile.eligibilityRules, datasetTypes: event.target.value.split(",") } })} className="block w-full rounded-lg border p-2 mt-1" />
        </label>
        <label className="text-xs flex items-center gap-2"><input type="checkbox" checked={profile.eligibilityRules.syntheticOnly} onChange={event => edit({ ...profile, eligibilityRules: { ...profile.eligibilityRules, syntheticOnly: event.target.checked } })} />Synthetic data only</label>
      </fieldset>
      <button type="button" disabled={busy} onClick={validate} className="rounded-lg bg-indigo-600 text-white text-xs px-4 py-2 disabled:opacity-50">{busy ? "Validating…" : "Validate profile"}</button>
      {validationError && <p role="alert" className="text-xs text-rose-700 break-all">{validationError}</p>}
      {message && <p role="status" className="text-xs text-emerald-700 break-all">{message}</p>}
    </>}
  </section>;
}
