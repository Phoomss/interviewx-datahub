"use client";

import React from "react";
import { formatImprovementDelta, formatMetricValue, formatRatePercent } from "@/lib/stage4-evaluation";

export interface ModelBarItem {
  label: string;
  modelId: string;
  variant: string;
  status: string;
  isMock: boolean;
  sampleCount: number;
  meanRubricScore: number | null;
  jsonValidityRate: number | null;
  successRate: number | null;
  meanLatencyMs: number | null;
  p95LatencyMs: number | null;
  tokensPerSecond: number | null;
}

export function MetricComparisonChart({
  items,
  baseVsFineTuned,
}: {
  items: ModelBarItem[];
  baseVsFineTuned?: Record<string, any> | null;
}) {
  if (!items || items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
        No benchmark model results available to visualize yet.
      </div>
    );
  }

  const maxLatency = Math.max(
    1,
    ...items.map((item) => (typeof item.meanLatencyMs === "number" ? item.meanLatencyMs : 0)),
  );
  const anyMock = items.some((item) => item.isMock);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold text-slate-800">
          Model Quality &amp; Performance Comparison
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
            anyMock
              ? "bg-amber-50 text-amber-800 border-amber-200"
              : "bg-emerald-50 text-emerald-700 border-emerald-200"
          }`}
        >
          {anyMock ? "MOCK EXECUTION — NOT REAL RESEARCH EVIDENCE" : "REAL EXECUTION"}
        </span>
      </div>

      {/* Quality & JSON Validity Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="text-xs font-semibold text-slate-700">
            Mean Rubric Score (0–10 scale) &amp; JSON Validity (%)
          </div>
          <div className="space-y-3">
            {items.map((item, idx) => {
              const scorePct =
                item.meanRubricScore !== null
                  ? Math.max(0, Math.min(100, (item.meanRubricScore / 10) * 100))
                  : 0;
              return (
                <div key={`${item.modelId}-${idx}`} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 truncate">
                      {item.label}{" "}
                      <span className="text-[10px] font-mono text-slate-500">
                        (n={item.sampleCount} • {item.status})
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-indigo-700 shrink-0">
                      Score: {formatMetricValue(item.meanRubricScore, "/10")} • JSON:{" "}
                      {formatRatePercent(item.jsonValidityRate)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    {item.meanRubricScore !== null ? (
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${scorePct}%` }}
                      />
                    ) : (
                      <div className="h-full w-full bg-slate-200" title="UNAVAILABLE" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Latency Bars */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="text-xs font-semibold text-slate-700">
            Mean / P95 Latency (ms) &amp; Throughput (tok/s)
          </div>
          <div className="space-y-3">
            {items.map((item, idx) => {
              const latPct =
                item.meanLatencyMs !== null
                  ? Math.max(4, Math.min(100, (item.meanLatencyMs / maxLatency) * 100))
                  : 0;
              return (
                <div key={`lat-${item.modelId}-${idx}`} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 truncate">{item.label}</span>
                    <span className="font-mono text-[11px] text-slate-700 shrink-0">
                      Mean: {formatMetricValue(item.meanLatencyMs, "ms", 1)} • P95:{" "}
                      {formatMetricValue(item.p95LatencyMs, "ms", 1)} •{" "}
                      {formatMetricValue(item.tokensPerSecond, "tok/s", 1)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    {item.meanLatencyMs !== null ? (
                      <div
                        className="h-full rounded-full bg-cyan-600 transition-all"
                        style={{ width: `${latPct}%` }}
                      />
                    ) : (
                      <div className="h-full w-full bg-slate-200" title="UNAVAILABLE" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Base vs Fine-Tuned Delta Summary */}
      {baseVsFineTuned && (
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-indigo-950">
              Base vs Fine-Tuned Improvement Summary
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                baseVsFineTuned.comparable_conditions
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              {baseVsFineTuned.comparable_conditions
                ? "Comparable Conditions Verified"
                : "Condition Differences Recorded"}
            </span>
          </div>

          {Array.isArray(baseVsFineTuned.comparability_warnings) &&
            baseVsFineTuned.comparability_warnings.length > 0 && (
              <div role="alert" className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-900 space-y-1">
                {baseVsFineTuned.comparability_warnings.map((w: string, i: number) => (
                  <div key={i}>• {w}</div>
                ))}
              </div>
            )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {[...(baseVsFineTuned.quality_deltas || []), ...(baseVsFineTuned.performance_deltas || [])]
              .filter((d: any) => d.status === "COMPUTED")
              .map((d: any) => (
                <div
                  key={d.metric}
                  className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-1"
                >
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                    {d.metric}
                  </div>
                  <div className="font-mono text-xs font-bold text-slate-900">
                    {formatImprovementDelta(d)}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    Base: {formatMetricValue(d.base_value)} → FT:{" "}
                    {formatMetricValue(d.fine_tuned_value)}
                  </div>
                </div>
              ))}
          </div>

          {baseVsFineTuned.training_diagnostics_note && (
            <div className="text-[11px] text-slate-600">
              {baseVsFineTuned.training_diagnostics_note}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
