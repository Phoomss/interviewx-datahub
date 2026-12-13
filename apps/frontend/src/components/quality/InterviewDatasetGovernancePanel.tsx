"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  PackageCheck,
  ShieldCheck,
  Layers,
  AlertCircle,
} from "lucide-react";
import {
  ACTIVE_DOMAIN_NAME,
  EXPERT_REVIEW_7_CRITERIA,
  INTERVIEW_12_QUALITY_DIMENSIONS,
} from "@/config/domain-scope";
import {
  CoreBundleRow,
  DomainOverviewResponse,
  InterviewDatasetFamily,
  exportCoreBundle,
  getInterviewDomainOverview,
  listCoreBundles,
  listInterviewFamilyRecords,
  verifyCoreBundle,
} from "@/lib/interview-datasets-api";

const FAMILY_LABELS: Array<{ id: InterviewDatasetFamily; title: string; subtitle: string }> = [
  { id: "DS01_ROLE_COMPETENCY", title: "DS01 — Role & Competency", subtitle: "Frontend & Backend (Wave 1)" },
  { id: "DS02_TECHNICAL_KNOWLEDGE", title: "DS02 — Technical Knowledge", subtitle: "SHARED_CORE vs ROLE_SPECIFIC" },
  { id: "DS03_QUESTION_BANK", title: "DS03 — Question Bank", subtitle: "5 Question Types + Concepts" },
  { id: "DS04_RUBRIC_ANCHOR", title: "DS04 — Rubric & Anchors", subtitle: "4 Core Dimensions (0–100)" },
  { id: "DS05_REFERENCE_ANSWER", title: "DS05 — Reference & STAR", subtitle: "Multi-path Alternatives" },
  { id: "DS06_EVALUATION_CASE", title: "DS06 — AI Eval Validation", subtitle: "NFR02 Human vs AI Calibration" },
];

export default function InterviewDatasetGovernancePanel({ role }: { role: string }) {
  const [overview, setOverview] = useState<DomainOverviewResponse | null>(null);
  const [bundles, setBundles] = useState<CoreBundleRow[]>([]);
  const [selectedFamily, setSelectedFamily] = useState<InterviewDatasetFamily>("DS03_QUESTION_BANK");
  const [records, setRecords] = useState<Array<Record<string, unknown>>>([]);
  const [bundleVersion, setBundleVersion] = useState("1.0.0");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canExport = role === "ADMIN" || role === "ML_ENGINEER";

  const refresh = useCallback(async () => {
    try {
      setErrorMsg(null);
      const [ov, bnd, recs] = await Promise.all([
        getInterviewDomainOverview(),
        listCoreBundles().catch(() => []),
        listInterviewFamilyRecords(selectedFamily).catch(() => []),
      ]);
      setOverview(ov);
      setBundles(bnd);
      setRecords(recs);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "โหลดข้อมูล DS01–DS06 ไม่สำเร็จ");
    }
  }, [selectedFamily]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleExport = async () => {
    try {
      setErrorMsg(null);
      setStatusMsg(null);
      const b = await exportCoreBundle(bundleVersion);
      setStatusMsg(`ส่งออก Core Bundle v${b.bundleVersion} สำเร็จ (${b.manifestIntegrityHash.slice(0, 12)}...)`);
      await refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ส่งออก Core Bundle ไม่สำเร็จ");
    }
  };

  const handleVerify = async (bundleId: string) => {
    try {
      const res = await verifyCoreBundle(bundleId);
      setStatusMsg(
        res.integrityValid
          ? `Manifest SHA-256 ถูกต้อง (${res.manifestIntegrityHash.slice(0, 16)}...)`
          : "คำเตือน: Manifest Integrity Hash ไม่ตรงกัน!",
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ตรวจสอบ Bundle ไม่สำเร็จ");
    }
  };

  return (
    <div className="space-y-6">
      {/* Active Single Job Domain Banner */}
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700">
            <ShieldCheck className="w-4 h-4" />
            <span>Single Job Domain Rebaseline Active Scope</span>
          </div>
          <h3 className="text-base font-bold text-slate-900">{ACTIVE_DOMAIN_NAME}</h3>
          <p className="text-xs text-slate-600">
            Wave 1 MVP: <strong>Frontend Developer</strong>, <strong>Backend Developer</strong> | Wave 1.5:{" "}
            <strong>QA / Software Tester</strong> | Option A LLM Gateway (Zero LangChain)
          </p>
        </div>
        <div className="text-xs text-slate-600 bg-white rounded-xl border border-indigo-100 px-3.5 py-2.5">
          <div>NFR02 Gate: Pearson r &ge; {overview?.domainPolicy.nfr02.minCorrelation ?? 0.7}, MAE &le; {overview?.domainPolicy.nfr02.maxMae ?? 15}</div>
          <div>Quality Policy: <strong>{overview?.qualityPolicy.version ?? "qual-policy-2.0.0"}</strong> (12 มิติ)</div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* DS01–DS06 Family Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {FAMILY_LABELS.map((fam) => {
          const active = selectedFamily === fam.id;
          const counts = overview?.countsByFamily?.[fam.id] ?? [];
          const total = counts.reduce((acc, c) => acc + c._count, 0);
          return (
            <button
              key={fam.id}
              type="button"
              onClick={() => setSelectedFamily(fam.id)}
              className={`text-left rounded-2xl border p-4 transition-all ${
                active
                  ? "border-indigo-500 bg-indigo-50/40 ring-1 ring-indigo-500"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900">{fam.title}</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {total} รายการ
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">{fam.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* 12 Quality Dimensions + 7 Expert Review Criteria */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <Layers className="w-4 h-4 text-indigo-600" />
            <span>กรอบคุณภาพ 12 มิติ (qual-policy-2.0.0)</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {INTERVIEW_12_QUALITY_DIMENSIONS.map((dim) => (
              <span
                key={dim}
                className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-mono text-slate-700"
              >
                {dim}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>เกณฑ์การตรวจสอบโดยผู้เชี่ยวชาญ 7 ข้อ (Expert Review Gate)</span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-slate-600">
            {EXPERT_REVIEW_7_CRITERIA.map((c) => (
              <li key={c.key} className="truncate">• {c.label}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Records Preview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-900">
            รายการใน {selectedFamily} ({records.length})
          </h4>
        </div>
        {records.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            ยังไม่มีข้อมูลในกลุ่ม {selectedFamily} — สร้างผ่าน API `/api/v1/interview-datasets` เพื่อเริ่ม Expert Review
          </p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {records.slice(0, 10).map((rec) => (
              <div
                key={String(rec.id)}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
              >
                <span className="font-mono text-slate-700 truncate">
                  {String(rec.questionId ?? rec.knowledgeId ?? rec.roleId ?? rec.rubricId ?? rec.referenceId ?? rec.evaluationCaseId ?? rec.id)}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  {String(rec.lifecycleStatus ?? "NORMALIZED")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 7-File Core Bundle Export */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-indigo-600" />
            <h4 className="text-xs font-bold text-slate-900">
              ส่งออกชุดข้อมูลเข้า InterviewX Core (7-File Versioned Bundle)
            </h4>
          </div>
          {canExport && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={bundleVersion}
                onChange={(e) => setBundleVersion(e.target.value)}
                placeholder="1.0.0"
                className="w-24 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-mono"
              />
              <button
                type="button"
                onClick={handleExport}
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
              >
                Export Core Bundle
              </button>
            </div>
          )}
        </div>

        {bundles.length === 0 ? (
          <p className="text-xs text-slate-500">ยังไม่มี Core Bundle ที่ส่งออก</p>
        ) : (
          <div className="space-y-2">
            {bundles.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
              >
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-900">v{b.bundleVersion}</span>
                  <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {b.status}
                  </span>
                  <div className="font-mono text-[10px] text-slate-500">
                    SHA-256: {b.manifestIntegrityHash.slice(0, 24)}...
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleVerify(b.id)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Verify SHA-256
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
