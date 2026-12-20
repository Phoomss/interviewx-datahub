"use client";

import React from "react";

export function DatasetSplitChart({
  exportName,
  datasetVersion,
  freezeStatus,
  train,
  val,
  test,
  syntheticRecords,
  authenticRecords,
}: {
  exportName: string;
  datasetVersion: string;
  freezeStatus: string;
  train: number;
  val: number;
  test: number;
  syntheticRecords?: number | null;
  authenticRecords?: number | null;
}) {
  const total = train + val + test;
  const pct = (count: number) => (total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-bold text-slate-900">
          {exportName}{" "}
          <span className="font-mono text-[11px] text-indigo-700">
            ({datasetVersion} • {freezeStatus})
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-600">Total split records: n={total}</span>
      </div>

      {total === 0 ? (
        <div className="text-slate-500">No split counts available (UNAVAILABLE).</div>
      ) : (
        <div className="space-y-1.5">
          <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-slate-100 border border-slate-200">
            <div style={{ width: `${pct(train)}%` }} className="bg-indigo-600 h-full" title={`Train: ${train} (${pct(train)}%)`} />
            <div style={{ width: `${pct(val)}%` }} className="bg-amber-500 h-full" title={`Val: ${val} (${pct(val)}%)`} />
            <div style={{ width: `${pct(test)}%` }} className="bg-emerald-600 h-full" title={`Test: ${test} (${pct(test)}%)`} />
          </div>
          <div className="flex flex-wrap gap-4 text-[11px] text-slate-700 font-mono">
            <span>Train: {train} ({pct(train)}%)</span>
            <span>Val: {val} ({pct(val)}%)</span>
            <span>Test: {test} ({pct(test)}%)</span>
          </div>
        </div>
      )}

      {(syntheticRecords !== null && syntheticRecords !== undefined) ||
      (authenticRecords !== null && authenticRecords !== undefined) ? (
        <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-4 text-[11px] text-slate-600">
          <span>Synthetic records: <strong>{syntheticRecords ?? "UNAVAILABLE"}</strong></span>
          <span>Authorized authentic records: <strong>{authenticRecords ?? "UNAVAILABLE"}</strong></span>
        </div>
      ) : null}
    </div>
  );
}
