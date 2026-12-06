"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  RefreshCw,
  Play,
  AlertTriangle,
  CheckCircle2,
  Languages,
  CopyCheck,
  BarChart3,
  ClipboardCheck,
  Lock,
  Database,
  Layers,
  FlaskConical,
  FileLock2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRole } from "@/context/RoleContext";
import AssessmentReviewPanel from "@/components/quality/AssessmentReviewPanel";
import VersionFreezeAuditPanel from "@/components/quality/VersionFreezeAuditPanel";
import {
  AuthenticDatasetSummary,
  AuthenticTrack,
  DiversityAssessmentRecord,
  EmbeddingCacheSummary,
  GovernanceAuditLogEntry,
  IntendedUseType,
  LanguageFlagRecord,
  QualityAssessmentRecord,
  ReadinessEvaluationRow,
  SimilarityPairRecord,
  SyntheticLanguageAuditResult,
  evaluateReadiness,
  evaluateSyntheticLanguageDiagnostic,
  getAuthenticDatasetDetail,
  getEmbeddingCacheSummary,
  getQualityAssessmentDetail,
  listAuthenticDatasets,
  listDiversityAssessments,
  listGovernanceAuditLogs,
  listLanguageFlags,
  listQualityAssessments,
  listReadinessEvaluations,
  listSimilarityPairs,
  runQualityAssessment,
} from "@/lib/quality-api";

type ActiveTab = "assessments" | "language" | "similarity" | "diversity" | "versions";

function statusBadgeClass(status?: string): string {
  const s = (status || "").toUpperCase();
  if (s === "READY" || s === "APPROVED" || s === "AVAILABLE" || s === "PASS" || s === "FROZEN") {
    return "bg-emerald-100 text-emerald-800 border-emerald-200";
  }
  if (
    s.includes("PENDING") ||
    s === "IN_REVIEW" ||
    s === "REVIEW_REQUIRED" ||
    s === "INSUFFICIENT_DATA" ||
    s === "NEEDS_REVISION" ||
    s === "COVERAGE_GAP"
  ) {
    return "bg-amber-100 text-amber-800 border-amber-200";
  }
  if (
    s === "REJECTED" ||
    s === "NOT_READY" ||
    s === "BLOCKED" ||
    s === "EXACT_DUPLICATE" ||
    s === "OVERRIDDEN"
  ) {
    return "bg-rose-100 text-rose-800 border-rose-200";
  }
  if (s === "SEMANTIC_SIMILARITY" || s === "INTENT_SIMILARITY") {
    return "bg-purple-100 text-purple-800 border-purple-200";
  }
  if (s === "LEXICAL_SIMILARITY") {
    return "bg-blue-100 text-blue-800 border-blue-200";
  }
  return "bg-slate-100 text-slate-700 border-slate-200";
}

function ReadinessCard({
  title,
  subtitle,
  row,
}: {
  title: string;
  subtitle: string;
  row?: ReadinessEvaluationRow | null;
}) {
  const status = row?.decisionStatus || "PENDING_AUTHENTIC_DATA_VALIDATION";
  const rawGaps = Array.isArray(row?.blockingGapsJson) ? row.blockingGapsJson : [];
  const gaps = rawGaps.map((g) => (typeof g === "string" ? g : g.message || g.code || JSON.stringify(g)));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between gap-3">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusBadgeClass(
              status,
            )}`}
          >
            {status}
          </span>
        </div>
        {row && (
          <p className="text-[10px] font-mono text-slate-400 mt-1.5">
            Policy {row.policyVersion} • Records: {row.evaluatedRecordCount} • Hash:{" "}
            {row.reproducibilityHash.slice(0, 10)}
          </p>
        )}
      </div>

      <div className="border-t border-slate-100 pt-2.5">
        {gaps.length === 0 ? (
          <p className="text-xs text-slate-500">ไม่มี Blocking Gaps ที่ตรวจพบในรอบล่าสุด</p>
        ) : (
          <ul className="space-y-1">
            {gaps.slice(0, 3).map((gap, idx) => (
              <li key={idx} className="text-xs text-amber-800 flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600" />
                <span>{gap}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function QualityGovernancePage() {
  const { user } = useAuth();
  const { role } = useRole();

  const allowedTracks = useMemo<AuthenticTrack[]>(() => {
    if (role === "ADMIN" || role === "AUDITOR") {
      return ["TRACK_A_COMMERCIAL", "TRACK_B_RESEARCH_ONLY"];
    }
    if (role === "ML_ENGINEER" || role === "ANNOTATOR") {
      return ["TRACK_A_COMMERCIAL"];
    }
    if (role === "RESEARCHER") {
      return ["TRACK_B_RESEARCH_ONLY"];
    }
    return [];
  }, [role]);

  const canRunChecks = role === "ADMIN" || role === "ML_ENGINEER" || role === "RESEARCHER";

  const [track, setTrack] = useState<AuthenticTrack>("TRACK_A_COMMERCIAL");
  const [activeTab, setActiveTab] = useState<ActiveTab>("assessments");

  const [loading, setLoading] = useState<boolean>(false);
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [readinessRows, setReadinessRows] = useState<ReadinessEvaluationRow[]>([]);
  const [assessments, setAssessments] = useState<QualityAssessmentRecord[]>([]);
  const [selectedAssessment, setSelectedAssessment] = useState<QualityAssessmentRecord | null>(null);
  const [languageFlags, setLanguageFlags] = useState<LanguageFlagRecord[]>([]);
  const [similarityPairs, setSimilarityPairs] = useState<SimilarityPairRecord[]>([]);
  const [cacheSummary, setCacheSummary] = useState<EmbeddingCacheSummary | null>(null);
  const [diversityList, setDiversityList] = useState<DiversityAssessmentRecord[]>([]);
  const [syntheticAudit, setSyntheticAudit] = useState<SyntheticLanguageAuditResult | null>(null);
  const [datasets, setDatasets] = useState<AuthenticDatasetSummary[]>([]);
  const [auditLogs, setAuditLogs] = useState<GovernanceAuditLogEntry[]>([]);

  useEffect(() => {
    if (allowedTracks.length > 0 && !allowedTracks.includes(track)) {
      setTrack(allowedTracks[0]);
    }
  }, [allowedTracks, track]);

  const loadAll = useCallback(async () => {
    if (allowedTracks.length === 0) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const promises = [
        listReadinessEvaluations(track),
        listQualityAssessments(track),
        listLanguageFlags(track),
        listSimilarityPairs(track),
        getEmbeddingCacheSummary(track),
        listDiversityAssessments(track),
        listAuthenticDatasets(track),
        role === "ADMIN" || role === "AUDITOR" ? listGovernanceAuditLogs(30) : Promise.resolve([]),
      ] as const;

      const [readinessRes, assessmentRes, langRes, simRes, cacheRes, divRes, dsRes, auditRes] =
        await Promise.allSettled(promises);

      if (readinessRes.status === "fulfilled") setReadinessRows(readinessRes.value);
      if (assessmentRes.status === "fulfilled") setAssessments(assessmentRes.value);
      if (langRes.status === "fulfilled") setLanguageFlags(langRes.value);
      if (simRes.status === "fulfilled") setSimilarityPairs(simRes.value);
      if (cacheRes.status === "fulfilled") setCacheSummary(cacheRes.value);
      if (divRes.status === "fulfilled") setDiversityList(divRes.value);
      if (auditRes.status === "fulfilled") setAuditLogs(auditRes.value);

      if (dsRes.status === "fulfilled") {
        const enriched = await Promise.all(
          dsRes.value.map(async (ds) => {
            if (Array.isArray(ds.versions)) return ds;
            try {
              return await getAuthenticDatasetDetail(ds.id);
            } catch {
              return ds;
            }
          }),
        );
        setDatasets(enriched);
      }

      const firstRejected = [readinessRes, assessmentRes].find((r) => r.status === "rejected");
      if (firstRejected && firstRejected.status === "rejected") {
        setErrorMsg(firstRejected.reason?.message || "ไม่สามารถโหลดข้อมูลบางส่วนได้");
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการโหลดข้อมูล");
    } finally {
      setLoading(false);
    }
  }, [allowedTracks.length, role, track]);

  useEffect(() => {
    setSelectedAssessment(null);
    loadAll();
  }, [loadAll]);

  const latestByIntendedUse = useMemo(() => {
    const map: Partial<Record<IntendedUseType, ReadinessEvaluationRow>> = {};
    for (const row of readinessRows) {
      if (!map[row.intendedUse]) {
        map[row.intendedUse] = row;
      }
    }
    return map;
  }, [readinessRows]);

  const maxAuthenticRecordCount = useMemo(() => {
    const avail = latestByIntendedUse.AUTHENTIC_DATA_AVAILABILITY;
    return avail?.evaluatedRecordCount ?? 0;
  }, [latestByIntendedUse]);

  const handleEvaluateReadiness = async () => {
    setActionBusy("readiness");
    setErrorMsg(null);
    try {
      const res = await evaluateReadiness(track);
      if (Array.isArray(res.evaluations) && res.evaluations.length > 0) {
        setReadinessRows((prev) => [...res.evaluations, ...prev]);
      } else {
        await loadAll();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ประเมินความพร้อมไม่สำเร็จ");
    } finally {
      setActionBusy(null);
    }
  };

  const handleRunAssessment = async () => {
    setActionBusy("assessment");
    setErrorMsg(null);
    try {
      const res = await runQualityAssessment(track);
      if (res.assessment) {
        setAssessments((prev) => [res.assessment, ...prev]);
        setSelectedAssessment(res.assessment);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "รันการประเมินคุณภาพกลางไม่สำเร็จ");
    } finally {
      setActionBusy(null);
    }
  };

  const handleSelectAssessment = async (assessmentId: string) => {
    setActionBusy(`detail-${assessmentId}`);
    setErrorMsg(null);
    try {
      const full = await getQualityAssessmentDetail(assessmentId);
      setSelectedAssessment(full);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ไม่สามารถโหลดรายละเอียด Assessment ได้");
    } finally {
      setActionBusy(null);
    }
  };

  const handleAssessmentUpdated = (updated: QualityAssessmentRecord) => {
    setSelectedAssessment(updated);
    setAssessments((prev) => prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a)));
  };

  const handleRunSyntheticDiagnostic = async () => {
    setActionBusy("synthetic");
    setErrorMsg(null);
    try {
      const res = await evaluateSyntheticLanguageDiagnostic("th");
      setSyntheticAudit(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ไม่สามารถตรวจสอบข้อมูลสังเคราะห์ได้");
    } finally {
      setActionBusy(null);
    }
  };

  if (allowedTracks.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 flex items-start gap-4">
          <Lock className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <h1 className="text-lg font-semibold text-amber-900">
              จำกัดสิทธิ์การเข้าถึงศูนย์ควบคุมคุณภาพข้อมูล (RBAC Enforced)
            </h1>
            <p className="text-sm text-amber-800 mt-1">
              บทบาทปัจจุบันของคุณคือ <strong>{role}</strong> ซึ่งไม่มีสิทธิ์เข้าถึง Authentic Data Quality Governance
              กรุณาใช้บัญชี ADMIN, ML_ENGINEER, RESEARCHER, ANNOTATOR หรือ AUDITOR
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-600" />
            <h1 className="text-xl font-bold text-slate-900">
              Data Quality &amp; Training Readiness Hub
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
              Stages 2–8 Live
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            ตรวจสอบความสอดคล้องของภาษา ความซ้ำซ้อน ความหลากหลาย 8 มิติ การประเมินคุณภาพกลาง 9 มิติ
            Human Review RBAC, M4 Version Freeze และความพร้อมใช้งานแยก 4 เป้าหมาย
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Track Selector */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            {allowedTracks.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTrack(t)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                  track === t
                    ? "bg-white text-indigo-700 shadow-sm border border-slate-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t === "TRACK_A_COMMERCIAL" ? "Track A (Commercial)" : "Track B (Research Only)"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            รีเฟรช
          </button>

          {canRunChecks && (
            <button
              type="button"
              onClick={handleEvaluateReadiness}
              disabled={actionBusy !== null}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              {actionBusy === "readiness" ? "กำลังประเมิน..." : "ประเมินความพร้อม 4 มิติ"}
            </button>
          )}
        </div>
      </div>

      {/* Authentic-Only Honesty Notice when 0 authentic records */}
      {maxAuthenticRecordCount === 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 space-y-0.5">
            <p className="font-semibold">
              สถานะข้อมูลแท้ในเครื่องปัจจุบัน: PENDING_AUTHENTIC_DATA_VALIDATION (0 Authentic Records)
            </p>
            <p>
              ระบบยังคงแยกระเบียนข้อมูลสังเคราะห์ (Synthetic) ออกจากชุดข้อมูลแท้อย่างเคร่งครัด
              และจะไม่รายงานความพร้อมเป็น READY จนกว่าจะมีการนำเข้าและตรวจสอบข้อมูลแท้จาก TPQI / ESCO / O*NET
            </p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Stage 7: 4 Independent Readiness Decisions */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Stage 7: 4 Independent Intended-Use Readiness Decisions
          </h2>
          <span className="text-xs text-slate-500">
            Track: {track} • Stored Evaluations: {readinessRows.length}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <ReadinessCard
            title="Authentic Data Availability"
            subtitle="ความพร้อมของข้อมูลต้นฉบับแท้ใน Track"
            row={latestByIntendedUse.AUTHENTIC_DATA_AVAILABILITY}
          />
          <ReadinessCard
            title="RAG Readiness"
            subtitle="ความพร้อมสำหรับการค้นคืนความรู้ (Retrieval)"
            row={latestByIntendedUse.RAG_READINESS}
          />
          <ReadinessCard
            title="Fine-Tuning Readiness"
            subtitle="ความพร้อมสำหรับการฝึกสอนโมเดล LLM"
            row={latestByIntendedUse.FINETUNING_READINESS}
          />
          <ReadinessCard
            title="Benchmark Readiness"
            subtitle="ความพร้อมสำหรับชุดทดสอบประเมินผลมาตรฐาน"
            row={latestByIntendedUse.BENCHMARK_READINESS}
          />
        </div>
      </section>

      {/* Tabs */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-4 pt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("assessments")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border-b-2 transition ${
              activeTab === "assessments"
                ? "border-indigo-600 text-indigo-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            Assessments &amp; Human Review ({assessments.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("versions")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border-b-2 transition ${
              activeTab === "versions"
                ? "border-indigo-600 text-indigo-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <FileLock2 className="w-4 h-4" />
            Version Freeze &amp; Audit ({datasets.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("language")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border-b-2 transition ${
              activeTab === "language"
                ? "border-indigo-600 text-indigo-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Languages className="w-4 h-4" />
            Language Consistency ({languageFlags.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("similarity")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border-b-2 transition ${
              activeTab === "similarity"
                ? "border-indigo-600 text-indigo-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <CopyCheck className="w-4 h-4" />
            Similarity &amp; Embeddings ({similarityPairs.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("diversity")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border-b-2 transition ${
              activeTab === "diversity"
                ? "border-indigo-600 text-indigo-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            8-Dimension Diversity ({diversityList.length})
          </button>
        </div>

        <div className="p-5">
          {/* Tab 1: Central Quality Assessments & Human Review */}
          {activeTab === "assessments" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Stage 6: Centralized Quality Assessment &amp; Human Review Workflow
                  </h3>
                  <p className="text-xs text-slate-500">
                    คลิกเลือกรายการเพื่อดูรายละเอียด 9 มิติ, มอบหมายผู้ตรวจสอบ (ADMIN), บันทึกผล Human Review และดูประวัติ Append-Only
                  </p>
                </div>
                {canRunChecks && (
                  <button
                    type="button"
                    onClick={handleRunAssessment}
                    disabled={actionBusy !== null}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {actionBusy === "assessment" ? "กำลังรัน..." : "รันการประเมินคุณภาพกลาง"}
                  </button>
                )}
              </div>

              {assessments.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
                  ยังไม่มีรายการประเมินคุณภาพกลางสำหรับ {track}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-3 font-medium">Assessment ID</th>
                        <th className="py-2 px-3 font-medium">Assessment Status</th>
                        <th className="py-2 px-3 font-medium">Review Workflow</th>
                        <th className="py-2 px-3 font-medium">Records</th>
                        <th className="py-2 px-3 font-medium">Assessed At</th>
                        <th className="py-2 pl-3 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {assessments.map((a) => (
                        <tr
                          key={a.id}
                          className={`hover:bg-slate-50 ${
                            selectedAssessment?.id === a.id ? "bg-indigo-50/60" : ""
                          }`}
                        >
                          <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-700">
                            {a.id.slice(0, 14)}...
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusBadgeClass(
                                a.assessmentStatus,
                              )}`}
                            >
                              {a.assessmentStatus}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusBadgeClass(
                                a.reviewWorkflowState,
                              )}`}
                            >
                              {a.reviewWorkflowState}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-700">{a.totalRecordsEvaluated}</td>
                          <td className="py-2.5 px-3 text-slate-500">
                            {new Date(a.assessedAt).toLocaleString("th-TH")}
                          </td>
                          <td className="py-2.5 pl-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleSelectAssessment(a.id)}
                              disabled={actionBusy !== null}
                              className="px-2.5 py-1 rounded-md text-[11px] font-semibold border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50"
                            >
                              {actionBusy === `detail-${a.id}` ? "กำลังโหลด..." : "ดูรายละเอียด / Review"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {selectedAssessment && (
                <AssessmentReviewPanel
                  assessment={selectedAssessment}
                  role={role}
                  currentUserId={user?.id}
                  onUpdated={handleAssessmentUpdated}
                />
              )}
            </div>
          )}

          {/* Tab 2: Version Freeze & Audit UI */}
          {activeTab === "versions" && (
            <VersionFreezeAuditPanel
              datasets={datasets}
              auditLogs={auditLogs}
              role={role}
              track={track}
            />
          )}

          {/* Tab 3: Language Consistency + Separate Synthetic Diagnostic */}
          {activeTab === "language" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Stage 2: Authentic Language Consistency Flags ({track})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  ตรวจจับข้อความผสมภาษาหรือภาษาที่ไม่ตรงเป้าหมายแบบ Non-Destructive (ไม่แก้ไขข้อความต้นฉบับ)
                </p>

                {languageFlags.length === 0 ? (
                  <div className="mt-3 rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                    ไม่พบ Authentic Language Flags ใน {track}
                  </div>
                ) : (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-3 font-medium">Record ID</th>
                          <th className="py-2 px-3 font-medium">Target / Detected</th>
                          <th className="py-2 px-3 font-medium">Issue</th>
                          <th className="py-2 px-3 font-medium">Severity</th>
                          <th className="py-2 pl-3 font-medium">Review</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {languageFlags.map((flag) => (
                          <tr key={flag.id}>
                            <td className="py-2 pr-3 font-mono text-[11px]">{flag.authenticRecordId}</td>
                            <td className="py-2 px-3">
                              {flag.targetLanguage} → {flag.detectedLanguage}
                            </td>
                            <td className="py-2 px-3">{flag.issueType}</td>
                            <td className="py-2 px-3">{flag.severity}</td>
                            <td className="py-2 pl-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] border ${statusBadgeClass(
                                  flag.reviewStatus,
                                )}`}
                              >
                                {flag.reviewStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Strictly Separated Read-Only Synthetic Diagnostic */}
              <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <FlaskConical className="w-5 h-5 text-purple-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-purple-950">
                          Read-Only Synthetic Language Diagnostic
                        </h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                          SYNTHETIC_DIAGNOSTIC_ONLY
                        </span>
                      </div>
                      <p className="text-xs text-purple-800 mt-0.5">
                        ตรวจสอบคุณภาพภาษาไทยในระเบียนข้อมูลสังเคราะห์เดิมแบบอ่านอย่างเดียว
                        แยกออกจาก Authentic Track และไม่รวมในคะแนนความพร้อมชุดข้อมูลแท้
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunSyntheticDiagnostic}
                    disabled={actionBusy !== null}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-700 text-white hover:bg-purple-800 disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {actionBusy === "synthetic" ? "กำลังตรวจสอบ..." : "ตรวจภาษาข้อมูลสังเคราะห์ (TH)"}
                  </button>
                </div>

                {syntheticAudit && (
                  <div className="rounded-lg bg-white border border-purple-200 p-3 text-xs space-y-2">
                    <div className="flex flex-wrap gap-4 font-medium text-slate-800">
                      <span>Classification: {syntheticAudit.classification}</span>
                      <span>Evaluated: {syntheticAudit.totalEvaluated}</span>
                      <span className="text-emerald-700">Passed: {syntheticAudit.passedCount}</span>
                      <span className="text-amber-700">Flagged: {syntheticAudit.flaggedCount}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 4: Similarity & Embeddings */}
          {activeTab === "similarity" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/50">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <Database className="w-4 h-4 text-indigo-600" />
                    Embedding Cache Metadata (No Raw Vectors Exposed)
                  </div>
                  <p className="text-2xl font-bold text-slate-900 mt-2">
                    {cacheSummary?.totalCachedEmbeddings ?? cacheSummary?.totalCached ?? 0}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Cached embeddings scoped to {track}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/50">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    Strict Similarity Taxonomy Separation
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {["EXACT_DUPLICATE", "LEXICAL_SIMILARITY", "SEMANTIC_SIMILARITY", "INTENT_SIMILARITY"].map(
                      (tag) => (
                        <span
                          key={tag}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${statusBadgeClass(tag)}`}
                        >
                          {tag}
                        </span>
                      ),
                    )}
                  </div>
                </div>
              </div>

              {similarityPairs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                  ยังไม่พบคู่ข้อมูลซ้ำซ้อนใน {track}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-3 font-medium">Type</th>
                        <th className="py-2 px-3 font-medium">Source → Target</th>
                        <th className="py-2 px-3 font-medium">Score</th>
                        <th className="py-2 pl-3 font-medium">Review Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {similarityPairs.map((pair) => (
                        <tr key={pair.id}>
                          <td className="py-2 pr-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusBadgeClass(
                                pair.similarityType,
                              )}`}
                            >
                              {pair.similarityType}
                            </span>
                          </td>
                          <td className="py-2 px-3 font-mono text-[11px]">
                            {pair.sourceRecordId} → {pair.targetRecordId}
                          </td>
                          <td className="py-2 px-3">{(pair.similarityScore * 100).toFixed(1)}%</td>
                          <td className="py-2 pl-3">{pair.reviewStatus}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Tab 5: 8-Dimension Diversity */}
          {activeTab === "diversity" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Stage 5: 8-Dimension Dataset Diversity &amp; Coverage Gap Analysis
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  วิเคราะห์ Shannon Entropy, Simpson Index, Gini Concentration และ Coverage Gaps บนข้อมูลแท้เท่านั้น
                </p>
              </div>

              {diversityList.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                  ยังไม่มีผลการวิเคราะห์ความหลากหลายสำหรับ {track}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-3 font-medium">Assessment ID</th>
                        <th className="py-2 px-3 font-medium">Status</th>
                        <th className="py-2 px-3 font-medium">Authentic Records</th>
                        <th className="py-2 px-3 font-medium">Reproducibility Hash</th>
                        <th className="py-2 pl-3 font-medium">Created At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {diversityList.map((d) => (
                        <tr key={d.id}>
                          <td className="py-2 pr-3 font-mono text-[11px]">{d.id}</td>
                          <td className="py-2 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusBadgeClass(
                                d.status,
                              )}`}
                            >
                              {d.status}
                            </span>
                          </td>
                          <td className="py-2 px-3">{d.totalRecordsAnalyzed ?? d.authenticRecordCount ?? 0}</td>
                          <td className="py-2 px-3 font-mono text-[11px] text-slate-500">
                            {d.reproducibilityHash ? `${d.reproducibilityHash.slice(0, 12)}...` : "-"}
                          </td>
                          <td className="py-2 pl-3 text-slate-500">
                            {new Date(d.assessedAt || d.createdAt || "").toLocaleString("th-TH")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
