"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Maximize2, Minimize2, ShieldAlert, ShieldCheck } from "lucide-react";
import { COMMITTEE_DEMO_SECTIONS, formatOptionalValue, type PresentationMode } from "@/lib/stage5-showcase";
import { DatasetSplitChart } from "./DatasetSplitChart";
import { TrainingLossChart } from "./TrainingLossChart";
import { MetricComparisonChart } from "@/components/evaluation/MetricComparisonChart";

export function CommitteeDemoMode({
  demoData,
  mode,
  onExit,
}: {
  demoData: any;
  mode: PresentationMode;
  onExit: () => void;
}) {
  const [sectionIdx, setSectionIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current = COMMITTEE_DEMO_SECTIONS[sectionIdx];
  const sections = demoData?.sections || {};
  const overview = sections.overview || {};
  const summary = overview.summary || {};
  const datasets = sections.datasets?.datasets || [];
  const trainingRuns = sections.training?.training_runs || [];
  const baseModels = sections.models?.supported_base_models || [];
  const trainedArtifacts = sections.models?.trained_artifacts || [];
  const benchmarks = sections.benchmarks?.benchmarks || [];
  const comparisons = sections.benchmarks?.comparisons || [];
  const evaluations = sections.benchmarks?.evaluations || [];
  const expertEvidence = sections.benchmarks?.expert_evidence || {};
  const findings = sections.findings || [];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setSectionIdx((i) => Math.min(COMMITTEE_DEMO_SECTIONS.length - 1, i + 1));
      if (e.key === "ArrowLeft") setSectionIdx((i) => Math.max(0, i - 1));
      if (e.key === "Escape" && !document.fullscreenElement) onExit();
    };
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFsChange);
    };
  }, [onExit]);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore unsupported fullscreen in headless browsers
    }
  };

  const primaryBenchmark = benchmarks[0] || comparisons[0] || null;
  const primaryTraining = trainingRuns[0] || null;

  return (
    <div ref={containerRef} className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Persistent Mode Indicator — NEVER hidden in fullscreen */}
      <div
        role="status"
        className={`px-6 py-2.5 text-xs font-bold flex flex-wrap items-center justify-between gap-2 border-b ${
          mode === "demo"
            ? "bg-amber-100 text-amber-950 border-amber-300"
            : "bg-emerald-100 text-emerald-950 border-emerald-300"
        }`}
      >
        <div className="flex items-center gap-2">
          {mode === "demo" ? <ShieldAlert className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
          <span>
            {mode === "demo"
              ? "DEMONSTRATION FIXTURE MODE — MOCK EVIDENCE INCLUDED (NOT VERIFIED SCIENTIFIC RESULTS)"
              : "REAL EVIDENCE MODE — VERIFIED STORED EVIDENCE ONLY (MOCK RESULTS EXCLUDED)"}
          </span>
        </div>
        <span className="font-mono text-[11px]">
          Read-Only Presentation • Retrieved: {demoData?.retrieved_at || "N/A"}
        </span>
      </div>

      {/* Top Controls */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Research Workspace</span>
          </button>
          <span className="text-xs font-bold text-slate-500">
            Committee Demonstration Mode • Section {current.index} of {COMMITTEE_DEMO_SECTIONS.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={sectionIdx === 0}
            onClick={() => setSectionIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>
          <button
            type="button"
            disabled={sectionIdx === COMMITTEE_DEMO_SECTIONS.length - 1}
            onClick={() => setSectionIdx((i) => Math.min(COMMITTEE_DEMO_SECTIONS.length - 1, i + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-40"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}</span>
          </button>
        </div>
      </div>

      {/* Main Presentation Layout */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Section Navigation List */}
        <aside className="lg:col-span-1 space-y-1">
          {COMMITTEE_DEMO_SECTIONS.map((sec, idx) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setSectionIdx(idx)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition ${
                idx === sectionIdx
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-white hover:text-slate-900"
              }`}
            >
              {sec.title}
            </button>
          ))}
        </aside>

        {/* Active Presentation Slide */}
        <main className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-xs p-8 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-2xl font-extrabold text-slate-900">{current.title}</h2>
            <p className="text-sm text-slate-600 mt-1">{current.subtitle}</p>
          </div>

          {current.id === "overview" && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 border"><div className="text-xs text-slate-500">Frozen Dataset Versions</div><div className="text-2xl font-extrabold">{summary.frozen_dataset_versions_count ?? 0}</div></div>
              <div className="p-4 rounded-xl bg-slate-50 border"><div className="text-xs text-slate-500">Supported Model Families</div><div className="text-2xl font-extrabold">{summary.supported_model_families_count ?? 0}</div></div>
              <div className="p-4 rounded-xl bg-slate-50 border"><div className="text-xs text-slate-500">Completed Real Training Runs</div><div className="text-2xl font-extrabold">{summary.completed_real_training_runs ?? 0}</div></div>
              <div className="p-4 rounded-xl bg-slate-50 border"><div className="text-xs text-slate-500">Verified Real Experiments</div><div className="text-2xl font-extrabold">{summary.verified_real_experiments_count ?? 0}</div></div>
              <div className="p-4 rounded-xl bg-slate-50 border"><div className="text-xs text-slate-500">Mock Benchmarks (Non-Scientific)</div><div className="text-2xl font-extrabold">{summary.mock_benchmarks_count ?? 0}</div></div>
              <div className="p-4 rounded-xl bg-slate-50 border"><div className="text-xs text-slate-500">Human Expert Reviews</div><div className="text-2xl font-extrabold">{summary.human_expert_reviews_count ?? 0}</div></div>
            </div>
          )}

          {current.id === "scope" && (
            <div className="space-y-3 text-sm text-slate-700">
              <p>InterviewX DataHub enforces explicit Single Job Experiment Profiles snapshotted immutably into every profiled frozen dataset export and training run.</p>
              <div className="p-4 rounded-xl bg-slate-50 border text-xs">
                <strong>Recorded Experiment Profile IDs:</strong>{" "}
                {(overview.available_filters?.profiles || []).length > 0
                  ? overview.available_filters.profiles.join(", ")
                  : "None recorded yet (choose explicitly per experiment)."}
              </div>
            </div>
          )}

          {(current.id === "dataset_prep" || current.id === "dataset_provenance") && (
            <div className="space-y-4">
              {datasets.length === 0 ? (
                <p className="text-sm text-slate-500">No frozen dataset exports available yet.</p>
              ) : (
                datasets.slice(0, 3).map((d: any) => (
                  <DatasetSplitChart
                    key={d.id}
                    exportName={d.export_name}
                    datasetVersion={d.dataset_version}
                    freezeStatus={d.freeze_status}
                    train={d.splits?.train ?? 0}
                    val={d.splits?.val ?? 0}
                    test={d.splits?.test ?? 0}
                    syntheticRecords={d.composition?.synthetic_records}
                    authenticRecords={d.composition?.authentic_authorized_records}
                  />
                ))
              )}
            </div>
          )}

          {current.id === "finetuning" && (
            <div className="space-y-3 text-sm">
              <p className="text-slate-700">Approved GPU QLoRA base models ({baseModels.length}) and trained artifacts ({trainedArtifacts.length}):</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {baseModels.map((m: any) => (
                  <div key={m.id} className="p-3 rounded-xl border bg-slate-50">
                    <div className="font-bold text-slate-900">{m.label}</div>
                    <div className="font-mono text-slate-600">{m.id}</div>
                    <div className="text-slate-500 mt-1">Family: {m.family} • Template: {m.chat_template} • {m.validation_status}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {current.id === "training_config" && (
            <div className="space-y-3 text-xs">
              {!primaryTraining ? (
                <p className="text-sm text-slate-500">No training runs available in {mode === "real" ? "Real Evidence Mode" : "Demonstration Mode"}.</p>
              ) : (
                <div className="p-4 rounded-xl border bg-slate-50 space-y-2">
                  <div className="font-bold text-sm text-slate-900">{primaryTraining.job_name} ({primaryTraining.base_model})</div>
                  <div>Epochs: {formatOptionalValue(primaryTraining.configuration?.epochs)} • LR: {formatOptionalValue(primaryTraining.configuration?.learning_rate)} • LoRA r/alpha: {formatOptionalValue(primaryTraining.configuration?.lora_r)}/{formatOptionalValue(primaryTraining.configuration?.lora_alpha)} • Seed: {formatOptionalValue(primaryTraining.configuration?.seed)}</div>
                  <div>Revisions: {primaryTraining.revisions?.revision_status} • GPU: {formatOptionalValue(primaryTraining.environment?.gpu_model)} • Precision: {formatOptionalValue(primaryTraining.environment?.precision)}</div>
                </div>
              )}
            </div>
          )}

          {current.id === "training_diag" && (
            <TrainingLossChart
              title={primaryTraining?.job_name || "Training Diagnostics"}
              steps={primaryTraining?.diagnostics?.training_steps || []}
              isMock={primaryTraining?.is_mock}
            />
          )}

          {current.id === "evaluation" && (
            <div className="space-y-3 text-xs">
              {evaluations.length === 0 ? (
                <p className="text-sm text-slate-500">No evaluation runs available in {mode === "real" ? "Real Evidence Mode" : "Demonstration Mode"}.</p>
              ) : (
                evaluations.slice(0, 3).map((ev: any) => (
                  <div key={ev.id} className="p-4 rounded-xl border bg-slate-50 space-y-1">
                    <div className="font-bold text-slate-900">{ev.name} ({ev.status} • {ev.execution_mode})</div>
                    <div>Samples: {ev.quality_metrics?.sample_count ?? "UNAVAILABLE"} • Mean Rubric Score: {formatOptionalValue(ev.quality_metrics?.mean_rubric_score)} • Mean Latency: {formatOptionalValue(ev.performance_metrics?.mean_latency_ms, "ms")}</div>
                  </div>
                ))
              )}
            </div>
          )}

          {(current.id === "base_vs_ft" || current.id === "benchmark") && (
            <div>
              {!primaryBenchmark ? (
                <p className="text-sm text-slate-500">No comparable benchmark or Base vs Fine-tuned run available in {mode === "real" ? "Real Evidence Mode" : "Demonstration Mode"}.</p>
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
            </div>
          )}

          {current.id === "rubric_evidence" && (
            <div className="space-y-3 text-sm text-slate-700">
              <p>Deterministic evidence quote checks verify cited excerpts against actual candidate answers, while human expert reviews track pseudonymous reviewer agreement.</p>
              <div className="p-4 rounded-xl border bg-slate-50 text-xs space-y-1">
                <div>Total Human Expert Reviews: <strong>{expertEvidence.total_reviews ?? 0}</strong> • Distinct Reviewers: <strong>{expertEvidence.distinct_reviewers ?? 0}</strong></div>
                <div>Inter-Rater Agreement: <strong>{expertEvidence.inter_rater_agreement?.status || "UNAVAILABLE"}</strong> {expertEvidence.inter_rater_agreement?.reason ? `(${expertEvidence.inter_rater_agreement.reason})` : ""}</div>
              </div>
            </div>
          )}

          {current.id === "findings" && (
            <div className="space-y-3 text-xs">
              {findings.length === 0 ? (
                <p className="text-sm text-slate-500">No researcher-authored findings recorded yet.</p>
              ) : (
                findings.map((f: any) => (
                  <div key={f.id} className="p-4 rounded-xl border bg-slate-50 space-y-1">
                    <div className="font-bold text-sm text-slate-900">{f.title}</div>
                    <div className="text-slate-500">Author: {f.author_ref} • {f.provenance}</div>
                    <p className="text-slate-800">{f.interpretation}</p>
                    <p className="text-slate-600"><strong>Limitations:</strong> {f.limitations}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {current.id === "limitations" && (
            <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">
              <li>Offline mocked executions verify software contracts and pipelines only; they are never scientific evidence of real model quality.</li>
              <li>Real GPU training, revision pinning, GGUF conversion, Ollama inference, and real benchmark runs require controlled external execution authorization.</li>
              <li>P95 latency and correlation metrics require sufficient sample sizes and variance; statistically undefined values are reported explicitly as UNAVAILABLE.</li>
            </ul>
          )}

          {current.id === "reproducibility" && (
            <div className="space-y-3 text-xs text-slate-700">
              <div className="p-4 rounded-xl border bg-slate-50 space-y-1">
                <div><strong>Evidence Contract:</strong> <code>stage5_showcase_contract_version: &quot;{demoData?.contract_version || "1.0.0"}&quot;</code></div>
                <div><strong>Integrity Method:</strong> Non-self-referential SHA-256 over canonical sorted-keys JSON payload.</div>
                <div><strong>Security &amp; Privacy:</strong> Zero credentials exported, PII redaction enforced, CSV formula neutralization &amp; HTML XSS escaping applied.</div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
