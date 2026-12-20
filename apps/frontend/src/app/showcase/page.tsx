"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Cpu,
  Database,
  Download,
  FileText,
  Layers,
  Presentation,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useRole } from "@/context/RoleContext";
import { MetricComparisonChart } from "@/components/evaluation/MetricComparisonChart";
import { TrainingLossChart } from "@/components/showcase/TrainingLossChart";
import { DatasetSplitChart } from "@/components/showcase/DatasetSplitChart";
import { CommitteeDemoMode } from "@/components/showcase/CommitteeDemoMode";
import {
  evidenceBadgeMeta,
  formatOptionalValue,
  type PresentationMode,
} from "@/lib/stage5-showcase";
import { formatMetricValue, formatRatePercent } from "@/lib/stage4-evaluation";

function formatApiError(err: any, fallback: string) {
  const raw = err?.message;
  if (Array.isArray(raw)) return raw.join(", ");
  if (typeof raw === "string" && raw.trim()) return raw;
  return fallback;
}

type ShowcaseTab = "overview" | "datasets" | "training" | "models" | "benchmarks" | "reports";

export default function ResearchShowcasePage() {
  const { role } = useRole();
  const canAuthorFindings = role === "ADMIN" || role === "ML_ENGINEER" || role === "RESEARCHER";
  const canExportReports = canAuthorFindings || role === "AUDITOR";

  const [mode, setMode] = useState<PresentationMode>("real");
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("overview");
  const [demoModeOpen, setDemoModeOpen] = useState(false);

  // Filters
  const [profileFilter, setProfileFilter] = useState("");
  const [familyFilter, setFamilyFilter] = useState("");
  const [rankMetric, setRankMetric] = useState("mean_rubric_score");

  // Loaded data
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [overview, setOverview] = useState<any | null>(null);
  const [datasetsData, setDatasetsData] = useState<any | null>(null);
  const [trainingData, setTrainingData] = useState<any | null>(null);
  const [modelsData, setModelsData] = useState<any | null>(null);
  const [benchmarksData, setBenchmarksData] = useState<any | null>(null);
  const [findings, setFindings] = useState<any[]>([]);
  const [committeeData, setCommitteeData] = useState<any | null>(null);

  // Reproducibility detail inspection
  const [inspectedExp, setInspectedExp] = useState<any | null>(null);
  const [inspectBusy, setInspectBusy] = useState(false);

  // Researcher Finding form
  const [findingTitle, setFindingTitle] = useState("");
  const [findingObjective, setFindingObjective] = useState("");
  const [findingMethodology, setFindingMethodology] = useState("");
  const [findingInterpretation, setFindingInterpretation] = useState("");
  const [findingLimitations, setFindingLimitations] = useState("");
  const [savingFinding, setSavingFinding] = useState(false);

  // Report export
  const [reportTitle, setReportTitle] = useState("InterviewX DataHub Research Evidence Report");
  const [exportingReport, setExportingReport] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast((cur) => (cur?.message === message ? null : cur)), 4500);
  };

  const fetchShowcase = async (targetMode: PresentationMode, profile = profileFilter, family = familyFilter, metric = rankMetric) => {
    setLoading(true);
    setLoadError(null);
    try {
      const qs = new URLSearchParams({ mode: targetMode });
      if (profile) qs.set("profileId", profile);
      if (family) qs.set("modelFamily", family);
      if (metric) qs.set("rankMetric", metric);
      const q = qs.toString();

      const [rOv, rDs, rTr, rMo, rBm, rFn] = await Promise.all([
        apiFetch(`/showcase/overview?${q}`),
        apiFetch(`/showcase/datasets?${q}`),
        apiFetch(`/showcase/training?${q}`),
        apiFetch(`/showcase/models?${q}`),
        apiFetch(`/showcase/benchmarks?${q}`),
        apiFetch("/showcase/findings"),
      ]);

      if (!rOv.ok) {
        const err = await rOv.json().catch(() => ({}));
        throw new Error(formatApiError(err, "Failed to load Research Showcase overview"));
      }
      setOverview(await rOv.json());
      if (rDs.ok) setDatasetsData(await rDs.json());
      if (rTr.ok) setTrainingData(await rTr.json());
      if (rMo.ok) setModelsData(await rMo.json());
      if (rBm.ok) setBenchmarksData(await rBm.json());
      if (rFn.ok) setFindings(await rFn.json());
    } catch (err: any) {
      setLoadError(err?.message || "Could not load Stage 5 Showcase data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchShowcase(mode, profileFilter, familyFilter, rankMetric);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, profileFilter, familyFilter, rankMetric]);

  const handleOpenCommitteeDemo = async () => {
    try {
      const res = await apiFetch(`/showcase/committee-demo?mode=${mode}`);
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(formatApiError(json, "Could not load Committee Demonstration package"));
      setCommitteeData(json);
      setDemoModeOpen(true);
    } catch (err: any) {
      showToast(err?.message || "Could not open Committee Demo Mode", "error");
    }
  };

  const handleInspectExperiment = async (id: string) => {
    setInspectBusy(true);
    try {
      const res = await apiFetch(`/showcase/experiments/${encodeURIComponent(id)}`);
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(formatApiError(json, "Could not inspect experiment reproducibility"));
      setInspectedExp(json);
    } catch (err: any) {
      showToast(err?.message || "Could not load experiment reproducibility details", "error");
    } finally {
      setInspectBusy(false);
    }
  };

  const handleSaveFinding = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingFinding(true);
    try {
      const res = await apiFetch("/showcase/findings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: findingTitle,
          objective: findingObjective,
          methodology: findingMethodology,
          interpretation: findingInterpretation,
          limitations: findingLimitations,
          experimentIds: (overview?.recent_experiments || []).slice(0, 3).map((x: any) => x.id),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(formatApiError(json, "Could not save researcher finding"));
      showToast(`Saved researcher-authored finding ${json.id}`, "success");
      setFindingTitle("");
      setFindingObjective("");
      setFindingMethodology("");
      setFindingInterpretation("");
      setFindingLimitations("");
      const rFn = await apiFetch("/showcase/findings");
      if (rFn.ok) setFindings(await rFn.json());
    } catch (err: any) {
      showToast(err?.message || "Could not save researcher finding", "error");
    } finally {
      setSavingFinding(false);
    }
  };

  const handleExportReport = async (format: "json" | "jsonl" | "csv" | "html") => {
    setExportingReport(true);
    try {
      const res = await apiFetch("/showcase/reports/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: reportTitle,
          mode,
          format,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(formatApiError(err, "Research report export failed"));
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `interviewx-research-report-${mode}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(`Exported ${format.toUpperCase()} research report (${mode.toUpperCase()} mode)`, "success");
    } catch (err: any) {
      showToast(err?.message || "Research report export failed", "error");
    } finally {
      setExportingReport(false);
    }
  };

  if (demoModeOpen && committeeData) {
    return (
      <CommitteeDemoMode
        demoData={committeeData}
        mode={mode}
        onExit={() => setDemoModeOpen(false)}
      />
    );
  }

  const summary = overview?.summary || {};
  const datasets = datasetsData?.datasets || [];
  const trainingRuns = trainingData?.training_runs || [];
  const baseModels = modelsData?.supported_base_models || [];
  const trainedArtifacts = modelsData?.trained_artifacts || [];
  const benchmarks = benchmarksData?.benchmarks || [];
  const comparisons = benchmarksData?.comparisons || [];
  const evaluations = benchmarksData?.evaluations || [];
  const leaderboard = benchmarksData?.comparable_leaderboard || [];
  const expertEvidence = benchmarksData?.expert_evidence || {};
  const primaryBenchmark = benchmarks[0] || comparisons[0] || null;

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          className={`fixed bottom-6 right-6 z-50 text-white text-xs px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2 border max-w-md ${
            toast.type === "error"
              ? "bg-rose-900 border-rose-700"
              : toast.type === "success"
              ? "bg-emerald-900 border-emerald-700"
              : "bg-slate-900 border-slate-700"
          }`}
        >
          {toast.type === "error" ? (
            <X className="w-4 h-4 text-rose-300 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Persistent Mode Banner */}
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-xs font-semibold flex flex-wrap items-center justify-between gap-3 ${
            mode === "demo"
              ? "bg-amber-50 border-amber-300 text-amber-950"
              : "bg-emerald-50 border-emerald-300 text-emerald-950"
          }`}
        >
          <div className="flex items-center gap-2">
            {mode === "demo" ? <ShieldAlert className="w-4 h-4 shrink-0" /> : <ShieldCheck className="w-4 h-4 shrink-0" />}
            <span>
              {mode === "demo"
                ? "DEMONSTRATION FIXTURE MODE — Displays clearly labeled mock evidence (excluded from verified scientific conclusions)."
                : "REAL EVIDENCE MODE — Displays stored real evidence only; mock executions are excluded from scientific conclusions."}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMode("real")}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition ${
                mode === "real" ? "bg-emerald-700 text-white border-emerald-700" : "bg-white text-slate-700 border-slate-300"
              }`}
            >
              Real Evidence Mode
            </button>
            <button
              type="button"
              onClick={() => setMode("demo")}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition ${
                mode === "demo" ? "bg-amber-700 text-white border-amber-700" : "bg-white text-slate-700 border-slate-300"
              }`}
            >
              Demonstration Fixture Mode
            </button>
          </div>
        </div>

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1 flex items-center gap-1.5">
              <Presentation className="w-4 h-4" /> Stage 5 • Research Showcase &amp; Committee Presentation (Read-Only)
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Research Evidence Showcase
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Read-only evidence aggregation from frozen datasets, training diagnostics, model artifacts, Stage 4 benchmarks, and human expert evaluations.
            </p>
            <div className="text-[11px] font-mono text-slate-500 mt-1">
              Contract: stage5_showcase_contract_version=&quot;{overview?.contract_version || "1.0.0"}&quot; • Stored Snapshot Retrieved: {overview?.data_freshness?.retrieved_at || "loading..."}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleOpenCommitteeDemo}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs"
            >
              <Presentation className="w-4 h-4" />
              <span>Committee Demo Mode</span>
            </button>
            <button
              type="button"
              onClick={() => fetchShowcase(mode)}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <Link
              href="/evaluation"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
            >
              <span>Evaluation Lab</span>
            </Link>
          </div>
        </div>

        {loadError && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center justify-between">
            <span>{loadError}</span>
            <button type="button" onClick={() => fetchShowcase(mode)} className="underline font-semibold">Retry</button>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3 text-xs">
          <span className="font-bold text-slate-700">Evidence Filters:</span>
          <select value={profileFilter} onChange={(e) => setProfileFilter(e.target.value)} className="rounded-lg border px-2.5 py-1.5 bg-white">
            <option value="">All Experiment Profiles</option>
            {(overview?.available_filters?.profiles || []).map((p: string) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <select value={familyFilter} onChange={(e) => setFamilyFilter(e.target.value)} className="rounded-lg border px-2.5 py-1.5 bg-white">
            <option value="">All Model Families</option>
            {(overview?.available_filters?.model_families || []).map((f: string) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
          <select value={rankMetric} onChange={(e) => setRankMetric(e.target.value)} className="rounded-lg border px-2.5 py-1.5 bg-white">
            <option value="mean_rubric_score">Comparable Metric: Mean Rubric Score</option>
            <option value="json_validity_rate">Comparable Metric: JSON Validity Rate</option>
            <option value="mean_latency_ms">Comparable Metric: Mean Latency (ms)</option>
          </select>
        </div>

        {/* Section Tabs */}
        <div className="bg-white rounded-2xl border border-slate-200 p-1.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 text-xs font-semibold">
          {([
            ["overview", "1. Overview", BookOpen],
            ["datasets", `2. Datasets (${datasets.length})`, Database],
            ["training", `3. Training (${trainingRuns.length})`, Cpu],
            ["models", `4. Models (${baseModels.length}/${trainedArtifacts.length})`, Layers],
            ["benchmarks", `5. Benchmarks (${benchmarks.length})`, BarChart3],
            ["reports", "6. Findings & Reports", FileText],
          ] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === id ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: RESEARCH OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
              <div className="bg-white rounded-xl border border-slate-200 p-4"><div className="text-slate-500">Experiment Profiles</div><div className="text-2xl font-extrabold text-slate-900 mt-1">{summary.experiment_profiles_count ?? 0}</div></div>
              <div className="bg-white rounded-xl border border-slate-200 p-4"><div className="text-slate-500">Frozen Dataset Versions</div><div className="text-2xl font-extrabold text-slate-900 mt-1">{summary.frozen_dataset_versions_count ?? 0}</div><div className="text-[11px] text-slate-500 mt-0.5">Authentic: {summary.authentic_records_count ?? 0} • Synthetic: {summary.synthetic_records_count ?? 0}</div></div>
              <div className="bg-white rounded-xl border border-slate-200 p-4"><div className="text-slate-500">Supported Model Families</div><div className="text-2xl font-extrabold text-slate-900 mt-1">{summary.supported_model_families_count ?? 0}</div><div className="text-[11px] text-slate-500 mt-0.5">Base models: {summary.registered_base_models_count ?? 0} • Artifacts: {summary.trained_artifacts_count ?? 0}</div></div>
              <div className="bg-white rounded-xl border border-slate-200 p-4"><div className="text-slate-500">Verified Real Experiments</div><div className="text-2xl font-extrabold text-emerald-700 mt-1">{summary.verified_real_experiments_count ?? 0}</div><div className="text-[11px] text-slate-500 mt-0.5">Real Train: {summary.completed_real_training_runs ?? 0} • Real Bench: {summary.completed_real_benchmarks ?? 0}</div></div>
              <div className="bg-white rounded-xl border border-slate-200 p-4"><div className="text-slate-500">Completed Real Evaluations</div><div className="text-2xl font-extrabold text-slate-900 mt-1">{summary.completed_real_evaluations ?? 0}</div></div>
              <div className="bg-white rounded-xl border border-slate-200 p-4"><div className="text-slate-500">Mock Benchmarks (Non-Scientific)</div><div className="text-2xl font-extrabold text-amber-700 mt-1">{summary.mock_benchmarks_count ?? 0}</div></div>
              <div className="bg-white rounded-xl border border-slate-200 p-4"><div className="text-slate-500">Human Expert Reviews</div><div className="text-2xl font-extrabold text-indigo-700 mt-1">{summary.human_expert_reviews_count ?? 0}</div></div>
              <div className="bg-white rounded-xl border border-slate-200 p-4"><div className="text-slate-500">Researcher Findings</div><div className="text-2xl font-extrabold text-slate-900 mt-1">{summary.researcher_findings_count ?? 0}</div></div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">
                  Experiments in Current View ({overview?.experiments_in_view_count ?? 0})
                </h2>
                <span className="text-[11px] text-slate-500">Click Inspect Reproducibility to validate Stage 4 contract v1.0.0</span>
              </div>

              {(overview?.recent_experiments || []).length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 space-y-2">
                  <div>
                    {mode === "real"
                      ? "No real verified experiments are stored yet. Switch to Demonstration Fixture Mode to preview mock evidence, or execute controlled real runs."
                      : "No demonstration or real experiments recorded yet."}
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {(overview?.recent_experiments || []).map((exp: any) => {
                    const badge = evidenceBadgeMeta(exp.verification_status, exp.is_mock);
                    return (
                      <div key={exp.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0 space-y-0.5">
                          <div className="font-bold text-slate-900 truncate">{exp.name}</div>
                          <div className="font-mono text-[11px] text-slate-500">
                            {exp.id} • {exp.experiment_type} • Status: {exp.status} • Dataset: {exp.dataset_version || "UNAVAILABLE"}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.className}`}>
                            {badge.label}
                          </span>
                          <button
                            type="button"
                            disabled={inspectBusy}
                            onClick={() => handleInspectExperiment(exp.id)}
                            className="px-3 py-1 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-800 font-semibold text-[11px]"
                          >
                            Inspect Reproducibility
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {inspectedExp && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-indigo-950">
                      Reproducibility Verification — {inspectedExp.experiment_id} (Contract v{inspectedExp.evidence_validation?.contract_version})
                    </div>
                    <button type="button" onClick={() => setInspectedExp(null)} className="text-slate-500 hover:text-slate-800">Close</button>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-white border font-semibold">Valid: {inspectedExp.evidence_validation?.valid ? "YES" : "NO"}</span>
                    <span className="px-2 py-0.5 rounded bg-white border font-semibold">Execution: {inspectedExp.evidence_validation?.execution_classification}</span>
                    <span className="px-2 py-0.5 rounded bg-white border font-semibold">Verification: {inspectedExp.evidence_validation?.verification_status}</span>
                    <span className="px-2 py-0.5 rounded bg-white border font-mono">Payload SHA-256: {String(inspectedExp.integrity?.payload_sha256 || "").slice(0, 16)}...</span>
                  </div>
                  {inspectedExp.evidence_validation?.reproducibility_gaps?.length > 0 && (
                    <div className="text-amber-800 text-[11px]">
                      <strong>Reproducibility Gaps Identified:</strong> {inspectedExp.evidence_validation.reproducibility_gaps.join(" • ")}
                    </div>
                  )}
                  <pre className="bg-white border rounded-lg p-3 max-h-64 overflow-auto whitespace-pre-wrap break-all font-mono text-[11px]">
                    {JSON.stringify(inspectedExp.evidence_bundle, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: DATASET SHOWCASE */}
        {activeTab === "datasets" && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 text-xs text-slate-600 space-y-1">
              <div className="font-bold text-slate-900 text-sm">Frozen Dataset Splits &amp; Provenance</div>
              <p>Train: {datasetsData?.split_explanation?.train}</p>
              <p>Validation: {datasetsData?.split_explanation?.val}</p>
              <p>Test: {datasetsData?.split_explanation?.test}</p>
            </div>
            {datasets.length === 0 ? (
              <div className="bg-white rounded-2xl border p-8 text-center text-xs text-slate-500">No dataset exports match the current filters.</div>
            ) : (
              datasets.map((d: any) => (
                <div key={d.id} className="space-y-2">
                  <DatasetSplitChart
                    exportName={d.export_name}
                    datasetVersion={d.dataset_version}
                    freezeStatus={d.freeze_status}
                    train={d.splits?.train ?? 0}
                    val={d.splits?.val ?? 0}
                    test={d.splits?.test ?? 0}
                    syntheticRecords={d.composition?.synthetic_records}
                    authenticRecords={d.composition?.authentic_authorized_records}
                  />
                  <div className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-[11px] text-slate-600 flex flex-wrap gap-4 font-mono">
                    <span>Classification: {d.classification}</span>
                    <span>Track: {d.track}</span>
                    <span>Manifest SHA-256: {d.manifest_sha256 ? `${d.manifest_sha256.slice(0, 16)}...` : "UNAVAILABLE"}</span>
                    <span>Cross-Split Overlap: {d.leakage_audit?.cross_split_exact_text_hash_overlap ?? "UNAVAILABLE"}</span>
                    <span>Zero-PII Redacted: {d.pii_redacted ? "YES" : "NO"}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: TRAINING SHOWCASE */}
        {activeTab === "training" && (
          <div className="space-y-4">
            {trainingRuns.length === 0 ? (
              <div className="bg-white rounded-2xl border p-8 text-center text-xs text-slate-500">
                No training runs available in {mode === "real" ? "Real Evidence Mode" : "Demonstration Fixture Mode"}.
              </div>
            ) : (
              trainingRuns.map((run: any) => (
                <div key={run.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="font-bold text-sm text-slate-900">{run.job_name}</div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {run.id} • {run.base_model} ({run.model_family}) • {run.method} • {run.status}
                      </div>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${run.is_mock ? "bg-amber-50 text-amber-800 border-amber-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}>
                      {run.raw_execution_mode}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-2.5 rounded-lg bg-slate-50 border">Epochs / LR: <strong>{formatOptionalValue(run.configuration?.epochs)} / {formatOptionalValue(run.configuration?.learning_rate)}</strong></div>
                    <div className="p-2.5 rounded-lg bg-slate-50 border">LoRA r/alpha: <strong>{formatOptionalValue(run.configuration?.lora_r)} / {formatOptionalValue(run.configuration?.lora_alpha)}</strong></div>
                    <div className="p-2.5 rounded-lg bg-slate-50 border">Revisions: <strong>{run.revisions?.revision_status}</strong></div>
                    <div className="p-2.5 rounded-lg bg-slate-50 border">GPU / Precision: <strong>{formatOptionalValue(run.environment?.gpu_model)} / {formatOptionalValue(run.environment?.precision)}</strong></div>
                  </div>

                  <TrainingLossChart
                    title={run.job_name}
                    steps={run.diagnostics?.training_steps || []}
                    isMock={run.is_mock}
                  />
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: MODEL SHOWCASE */}
        {activeTab === "models" && (
          <div className="space-y-6 text-xs">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900">Supported Base Model Registry ({baseModels.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {baseModels.map((m: any) => (
                  <div key={m.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1">
                    <div className="font-bold text-slate-900">{m.label}</div>
                    <div className="font-mono text-[11px] text-slate-600">{m.id}</div>
                    <div className="text-slate-600">
                      Family: <strong>{m.family}</strong> • Template: <code>{m.chat_template}</code> • VRAM: {m.min_vram}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Contract: {m.validation_status} • Revisions: {m.revision_status} • Real Evaluated: {m.real_evaluated ? "YES" : "NO"} • Real Benchmarked: {m.real_benchmarked ? "YES" : "NO"}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900">Trained Model Artifacts ({trainedArtifacts.length})</h2>
              {trainedArtifacts.length === 0 ? (
                <div className="py-6 text-center text-slate-500">No trained model artifacts registered yet.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {trainedArtifacts.map((art: any) => (
                    <div key={art.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900">{art.name} <span className="font-mono text-indigo-700">{art.version}</span></div>
                        <div className="font-mono text-[11px] text-slate-500">{art.artifact_uri}</div>
                        <div className="text-[11px] text-slate-600">Base: {art.base_model} • Format: {art.artifact_format} • Ollama: {art.ollama_runnable_status} • Durable: {art.durable_storage ? "YES" : "NO"}</div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full border bg-slate-100 text-slate-700 font-semibold text-[10px]">{art.registry_status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: BENCHMARKS, EVALUATION & EXPERT EVIDENCE */}
        {activeTab === "benchmarks" && (
          <div className="space-y-6 text-xs">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Comparable Multi-Model &amp; Base vs Fine-Tuned Showcase</h2>
                  <p className="text-slate-500">{benchmarksData?.ranking_policy?.scope} — {benchmarksData?.ranking_policy?.note}</p>
                </div>
              </div>

              {!primaryBenchmark ? (
                <div className="py-8 text-center text-slate-500">
                  No benchmark or side-by-side comparison results available in {mode === "real" ? "Real Evidence Mode" : "Demonstration Fixture Mode"}.
                </div>
              ) : (
                <MetricComparisonChart
                  items={(primaryBenchmark.model_results || primaryBenchmark.slot_results || []).map((mr: any) => ({
                    label: mr.label,
                    modelId: mr.model_id,
                    variant: mr.model_variant,
                    status: mr.status || "COMPLETED",
                    isMock: Boolean(mr.is_mock ?? primaryBenchmark.is_mock),
                    sampleCount: mr.quality_metrics?.sample_count ?? 0,
                    meanRubricScore: mr.quality_metrics?.mean_rubric_score ?? null,
                    jsonValidityRate: mr.quality_metrics?.json_validity_rate ?? null,
                    successRate: mr.quality_metrics?.success_rate ?? null,
                    meanLatencyMs: mr.performance_metrics?.mean_latency_ms ?? null,
                    p95LatencyMs: mr.performance_metrics?.p95_latency_ms ?? null,
                    tokensPerSecond: mr.performance_metrics?.mean_tokens_per_second ?? null,
                  }))}
                  baseVsFineTuned={primaryBenchmark.base_vs_finetuned}
                />
              )}

              {leaderboard.length > 0 && (
                <div className="overflow-x-auto pt-2">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b text-slate-600 uppercase text-[10px]">
                        <th className="py-2 px-3">Rank ({rankMetric})</th>
                        <th className="py-2 px-3">Model</th>
                        <th className="py-2 px-3">Variant</th>
                        <th className="py-2 px-3">Samples</th>
                        <th className="py-2 px-3">Mean Rubric Score</th>
                        <th className="py-2 px-3">JSON Validity</th>
                        <th className="py-2 px-3">Mean Latency</th>
                        <th className="py-2 px-3">Classification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {leaderboard.map((row: any, idx: number) => (
                        <tr key={`${row.model_id}-${idx}`}>
                          <td className="py-2 px-3 font-bold">#{idx + 1}</td>
                          <td className="py-2 px-3 font-semibold">{row.label}</td>
                          <td className="py-2 px-3 font-mono">{row.model_variant}</td>
                          <td className="py-2 px-3 font-mono">n={row.sample_count}</td>
                          <td className="py-2 px-3 font-mono">{formatMetricValue(row.quality_metrics?.mean_rubric_score)}</td>
                          <td className="py-2 px-3 font-mono">{formatRatePercent(row.quality_metrics?.json_validity_rate)}</td>
                          <td className="py-2 px-3 font-mono">{formatMetricValue(row.performance_metrics?.mean_latency_ms, "ms", 1)}</td>
                          <td className="py-2 px-3 font-bold">{row.is_mock ? "MOCK" : "REAL"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                <h3 className="text-sm font-bold text-slate-900">Evaluation Showcase ({evaluations.length})</h3>
                {evaluations.length === 0 ? (
                  <p className="text-slate-500">No evaluations available in {mode} mode.</p>
                ) : (
                  evaluations.slice(0, 5).map((ev: any) => (
                    <div key={ev.id} className="p-3 rounded-xl border bg-slate-50 flex justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900">{ev.name}</div>
                        <div className="text-[11px] text-slate-500">Rubric: {ev.rubric_version} • Samples: {ev.quality_metrics?.sample_count} • Score: {formatMetricValue(ev.quality_metrics?.mean_rubric_score)}</div>
                      </div>
                      <span className="font-mono text-[10px] font-bold">{ev.execution_mode}</span>
                    </div>
                  ))
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                <h3 className="text-sm font-bold text-slate-900">Human Expert Evidence ({expertEvidence.total_reviews ?? 0})</h3>
                <p className="text-slate-600">
                  Distinct Human Reviewers: <strong>{expertEvidence.distinct_reviewers ?? 0}</strong> • Inter-Rater Agreement: <strong>{expertEvidence.inter_rater_agreement?.status || "UNAVAILABLE"}</strong>
                </p>
                {expertEvidence.inter_rater_agreement?.reason && (
                  <p className="text-[11px] text-slate-500">{expertEvidence.inter_rater_agreement.reason}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: RESEARCHER FINDINGS & INTEGRITY-HASHED REPORTS */}
        {activeTab === "reports" && (
          <div className="space-y-6 text-xs">
            {/* Report Export Panel */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Research Report &amp; Evidence Export</h2>
                <p className="text-slate-500 mt-0.5">
                  Exports stored evidence with non-self-referential SHA-256 payload hashing, explicit {mode.toUpperCase()} provenance banner, CSV formula neutralization, and XSS-escaped printable HTML.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  className="flex-1 min-w-[260px] rounded-xl border border-slate-200 px-3 py-2"
                />
                {(["json", "jsonl", "csv", "html"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    disabled={!canExportReports || exportingReport}
                    onClick={() => handleExportReport(fmt)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold uppercase disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export {fmt}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Researcher-Authored Findings */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Researcher-Authored Findings &amp; Limitations ({findings.length})</h2>
                <p className="text-slate-500 mt-0.5">
                  Human researcher interpretations are stored separately from calculated metrics with pseudonymous author attribution.
                </p>
              </div>

              {canAuthorFindings && (
                <form onSubmit={handleSaveFinding} className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4">
                  <label className="space-y-1 font-semibold text-slate-700 md:col-span-2"><span>Finding Title</span><input required value={findingTitle} onChange={(e) => setFindingTitle(e.target.value)} className="block w-full rounded-lg border p-2 bg-white font-normal" /></label>
                  <label className="space-y-1 font-semibold text-slate-700"><span>Experiment Objective</span><textarea required rows={2} value={findingObjective} onChange={(e) => setFindingObjective(e.target.value)} className="block w-full rounded-lg border p-2 bg-white font-normal" /></label>
                  <label className="space-y-1 font-semibold text-slate-700"><span>Evaluation Methodology</span><textarea required rows={2} value={findingMethodology} onChange={(e) => setFindingMethodology(e.target.value)} className="block w-full rounded-lg border p-2 bg-white font-normal" /></label>
                  <label className="space-y-1 font-semibold text-slate-700"><span>Researcher Interpretation</span><textarea required rows={2} value={findingInterpretation} onChange={(e) => setFindingInterpretation(e.target.value)} className="block w-full rounded-lg border p-2 bg-white font-normal" /></label>
                  <label className="space-y-1 font-semibold text-slate-700"><span>Experimental Limitations</span><textarea required rows={2} value={findingLimitations} onChange={(e) => setFindingLimitations(e.target.value)} className="block w-full rounded-lg border p-2 bg-white font-normal" /></label>
                  <div className="md:col-span-2 flex justify-end">
                    <button type="submit" disabled={savingFinding} className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold disabled:opacity-50">
                      {savingFinding ? "Saving..." : "Save Researcher Finding"}
                    </button>
                  </div>
                </form>
              )}

              {findings.length === 0 ? (
                <div className="py-6 text-center text-slate-500">No researcher-authored findings recorded yet.</div>
              ) : (
                <div className="space-y-3">
                  {findings.map((f: any) => (
                    <div key={f.id} className="rounded-xl border border-slate-200 p-4 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-sm text-slate-900">{f.title}</span>
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">{f.author_ref} • {f.provenance}</span>
                      </div>
                      <p className="text-slate-700"><strong>Interpretation:</strong> {f.interpretation}</p>
                      <p className="text-slate-600"><strong>Limitations:</strong> {f.limitations}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
