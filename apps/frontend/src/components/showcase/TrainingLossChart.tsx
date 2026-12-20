"use client";

import React from "react";

export interface TrainingStepPoint {
  step?: number;
  epoch?: number;
  train_loss?: number | null;
  eval_loss?: number | null;
  learning_rate?: number | null;
}

export function TrainingLossChart({
  title,
  steps,
  isMock,
}: {
  title: string;
  steps: TrainingStepPoint[];
  isMock?: boolean;
}) {
  const trainPoints = (steps || []).filter(
    (s) => typeof s.train_loss === "number" && Number.isFinite(s.train_loss),
  );
  const evalPoints = (steps || []).filter(
    (s) => typeof s.eval_loss === "number" && Number.isFinite(s.eval_loss),
  );

  if (trainPoints.length === 0 && evalPoints.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-1">
        <div className="font-bold text-slate-800">{title} — Training Diagnostics</div>
        <p>No recorded training or validation loss steps are available for this run (UNAVAILABLE).</p>
        <p className="text-[11px] text-slate-500">
          Training loss is never fabricated or interpolated from missing observations.
        </p>
      </div>
    );
  }

  const allX = [...trainPoints, ...evalPoints].map((p, idx) =>
    typeof p.step === "number" ? p.step : idx + 1,
  );
  const allY = [
    ...trainPoints.map((p) => p.train_loss as number),
    ...evalPoints.map((p) => p.eval_loss as number),
  ];

  const minX = Math.min(...allX);
  const maxX = Math.max(...allX);
  const minY = Math.min(0, Math.min(...allY));
  const maxY = Math.max(0.1, Math.max(...allY));

  const W = 520;
  const H = 180;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (x: number) =>
    maxX === minX ? padL + plotW / 2 : padL + ((x - minX) / (maxX - minX)) * plotW;
  const toY = (y: number) =>
    maxY === minY ? padT + plotH / 2 : padT + plotH - ((y - minY) / (maxY - minY)) * plotH;

  const trainPolyline = trainPoints
    .map((p, idx) => `${toX(typeof p.step === "number" ? p.step : idx + 1)},${toY(p.train_loss as number)}`)
    .join(" ");
  const evalPolyline = evalPoints
    .map((p, idx) => `${toX(typeof p.step === "number" ? p.step : idx + 1)},${toY(p.eval_loss as number)}`)
    .join(" ");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-bold text-slate-900">
          {title} — Recorded Loss Curve (n={steps.length} logged step(s))
        </div>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
            isMock
              ? "bg-amber-50 text-amber-800 border-amber-200"
              : "bg-indigo-50 text-indigo-800 border-indigo-200"
          }`}
        >
          {isMock ? "DRY_RUN / MOCK" : "TRAINING DIAGNOSTIC ONLY"}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${title} training and validation loss over training steps`}
        className="w-full max-w-2xl h-auto bg-slate-50/70 rounded-lg border border-slate-100"
      >
        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#94a3b8" strokeWidth="1" />
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#94a3b8" strokeWidth="1" />
        <text x={padL - 6} y={padT + 4} textAnchor="end" fontSize="10" fill="#475569">
          {maxY.toFixed(2)}
        </text>
        <text x={padL - 6} y={H - padB} textAnchor="end" fontSize="10" fill="#475569">
          {minY.toFixed(2)}
        </text>
        <text x={padL} y={H - 8} fontSize="10" fill="#475569">
          Step {minX}
        </text>
        <text x={W - padR} y={H - 8} textAnchor="end" fontSize="10" fill="#475569">
          Step {maxX}
        </text>

        {trainPoints.length > 1 && (
          <polyline fill="none" stroke="#4f46e5" strokeWidth="2" points={trainPolyline} />
        )}
        {trainPoints.map((p, idx) => (
          <circle
            key={`tr-${idx}`}
            cx={toX(typeof p.step === "number" ? p.step : idx + 1)}
            cy={toY(p.train_loss as number)}
            r="3.5"
            fill="#4f46e5"
          />
        ))}

        {evalPoints.length > 1 && (
          <polyline fill="none" stroke="#0d9488" strokeWidth="2" strokeDasharray="4 3" points={evalPolyline} />
        )}
        {evalPoints.map((p, idx) => (
          <rect
            key={`ev-${idx}`}
            x={toX(typeof p.step === "number" ? p.step : idx + 1) - 3}
            y={toY(p.eval_loss as number) - 3}
            width="6"
            height="6"
            fill="#0d9488"
          />
        ))}
      </svg>

      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block" />
          Train Loss ({trainPoints.length} pts)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-teal-600 inline-block" />
          Validation Loss ({evalPoints.length} pts)
        </span>
        <span>Axis: Training Step (unsmoothed raw logs)</span>
      </div>
      <p className="text-[11px] text-slate-500">
        Lower training loss is an optimization diagnostic only and does not by itself prove higher interview evaluation quality.
      </p>
    </div>
  );
}
