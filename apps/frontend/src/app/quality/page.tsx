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
  Search,
  Sparkles,
  Award,
  ChevronRight,
  Clock,
  Info,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRole } from "@/context/RoleContext";
import AssessmentReviewPanel from "@/components/quality/AssessmentReviewPanel";
import VersionFreezeAuditPanel from "@/components/quality/VersionFreezeAuditPanel";
import InterviewDatasetGovernancePanel from "@/components/quality/InterviewDatasetGovernancePanel";
import MultidimensionalHubPanel from "@/components/quality/MultidimensionalHubPanel";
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

type WorkspaceMode = "interview_ds" | "multidimensional" | "authentic_pipeline";
type AuthenticTab = "assessments" | "versions" | "language" | "similarity" | "diversity";

function humanStatusLabel(status?: string): string {
  const s = (status || "").toUpperCase();
  if (s === "READY" || s === "AVAILABLE") return "พร้อมใช้งาน";
  if (s === "APPROVED") return "อนุมัติแล้ว";
  if (s === "PENDING_AUTHENTIC_DATA_VALIDATION") return "รอข้อมูลแท้";
  if (s === "PENDING_REVIEW") return "รอตรวจสอบ";
  if (s === "IN_REVIEW") return "กำลังตรวจสอบ";
  if (s === "NEEDS_REVISION") return "ขอแก้ไข";
  if (s === "INSUFFICIENT_DATA") return "ข้อมูลยังไม่พอ";
  if (s === "COVERAGE_GAP") return "ยังมีช่องว่างข้อมูล";
  if (s === "NOT_READY" || s === "BLOCKED") return "ยังไม่พร้อม";
  if (s === "REJECTED") return "ไม่ผ่าน";
  if (s === "OVERRIDDEN") return "Admin Override";
  return status || "รอตรวจสอบ";
}

function statusBadgeClass(status?: string): string {
  const s = (status || "").toUpperCase();
  if (s === "READY" || s === "APPROVED" || s === "AVAILABLE" || s === "PASS" || s === "FROZEN") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (
    s.includes("PENDING") ||
    s === "IN_REVIEW" ||
    s === "REVIEW_REQUIRED" ||
    s === "INSUFFICIENT_DATA" ||
    s === "NEEDS_REVISION" ||
    s === "COVERAGE_GAP"
  ) {
    return "bg-amber-50 text-amber-800 border-amber-200";
  }
  if (
    s === "REJECTED" ||
    s === "NOT_READY" ||
    s === "BLOCKED" ||
    s === "EXACT_DUPLICATE" ||
    s === "OVERRIDDEN"
  ) {
    return "bg-rose-50 text-rose-700 border-rose-200";
  }
  if (s === "SEMANTIC_SIMILARITY" || s === "INTENT_SIMILARITY") {
    return "bg-purple-50 text-purple-700 border-purple-200";
  }
  if (s === "LEXICAL_SIMILARITY") {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }
  return "bg-slate-100 text-slate-700 border-slate-200";
}

function ReadinessCard({
  title,
  subtitle,
  icon: Icon,
  accentBg,
  row,
}: {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accentBg: string;
  row?: ReadinessEvaluationRow | null;
}) {
  const status = row?.decisionStatus || "PENDING_AUTHENTIC_DATA_VALIDATION";
  const rawGaps = Array.isArray(row?.blockingGapsJson) ? row.blockingGapsJson : [];
  const gaps = rawGaps.map((g) => (typeof g === "string" ? g : g.message || g.code || JSON.stringify(g)));

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs hover:shadow-sm hover:border-indigo-200 transition-all flex flex-col justify-between gap-3">
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${accentBg}`}>
            <Icon className="w-4 h-4" />
          </div>
          <span
            title={status}
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusBadgeClass(
              status,
            )}`}
          >
            {humanStatusLabel(status)}
          </span>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{subtitle}</p>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-2.5 space-y-1.5">
        {gaps.length === 0 ? (
          <p className="text-xs text-emerald-700 flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>ไม่พบเงื่อนไขที่ติดขัด</span>
          </p>
        ) : (
          <ul className="space-y-1">
            {gaps.slice(0, 2).map((gap, idx) => (
              <li key={idx} className="text-xs text-amber-800 flex items-start gap-1.5 leading-snug">
                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-500" />
                <span className="line-clamp-2">{gap}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
          <span>ข้อมูลแท้: {row?.evaluatedRecordCount ?? 0} รายการ</span>
          <span className="font-mono">{row?.policyVersion || "v1.0.0"}</span>
        </div>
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

  // Top-level 2-mode switch: keep DS01–DS06 super clean and focused by default
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>("interview_ds");
  const [track, setTrack] = useState<AuthenticTrack>("TRACK_A_COMMERCIAL");
  const [authenticTab, setAuthenticTab] = useState<AuthenticTab>("assessments");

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

  const loadAllAuthentic = useCallback(async () => {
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
    if (workspaceMode === "authentic_pipeline") {
      setSelectedAssessment(null);
      void loadAllAuthentic();
    }
  }, [loadAllAuthentic, workspaceMode]);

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
        await loadAllAuthentic();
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
        setAuthenticTab("assessments");
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "รันการประเมินคุณภาพกลางไม่สำเร็จ");
    } finally {
      setActionBusy(null);
    }
  };

  const handleSelectAssessment = async (assessmentId: string) => {
    if (selectedAssessment?.id === assessmentId) {
      setSelectedAssessment(null);
      return;
    }
    setActionBusy(`detail-${assessmentId}`);
    setErrorMsg(null);
    try {
      const full = await getQualityAssessmentDetail(assessmentId);
      setSelectedAssessment(full);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ไม่สามารถโหลดรายละเอียดการประเมินได้");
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
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-8 shadow-sm flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-bold text-slate-900">
              หน้านี้จำกัดสิทธิ์เฉพาะทีมตรวจคุณภาพข้อมูล
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              บทบาทปัจจุบันของคุณคือ <strong className="text-slate-900">{role}</strong> หากต้องการใช้งานศูนย์ควบคุมคุณภาพ
              กรุณาเปลี่ยนบทบาทเป็น ADMIN, ML_ENGINEER, RESEARCHER, ANNOTATOR หรือ AUDITOR
            </p>
          </div>
        </div>
      </div>
    );
  }

  const authenticTabs: Array<{
    id: AuthenticTab;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "assessments", label: "ตรวจคุณภาพ & อนุมัติ", count: assessments.length, icon: ClipboardCheck },
    { id: "versions", label: "เวอร์ชัน & Audit", count: datasets.length, icon: FileLock2 },
    { id: "language", label: "ความสะอาดของภาษา", count: languageFlags.length, icon: Languages },
    { id: "similarity", label: "ความซ้ำซ้อน", count: similarityPairs.length, icon: CopyCheck },
    { id: "diversity", label: "ความหลากหลาย 8 มิติ", count: diversityList.length, icon: BarChart3 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Clean, Calm Top Header + 2-Mode Switcher */}
      <header className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-teal-700">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              <span>ศูนย์ควบคุมคุณภาพ &amp; ตรวจอนุมัติชุดข้อมูล (Quality Hub)</span>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold text-[11px]">
                สิทธิ์: {role}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {workspaceMode === "interview_ds"
                ? "ตรวจทานและอนุมัติชุดข้อมูลสัมภาษณ์ IT (DS01–DS06)"
                : workspaceMode === "multidimensional"
                  ? "กรอบประเมินหลายมิติ • นำเข้า • Dedup • Coverage • ส่งออก AI"
                  : "ตรวจสอบคุณภาพและความพร้อมข้อมูลแท้ (Authentic Pipeline)"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              {workspaceMode === "interview_ds"
                ? "เลือกหมวด DS01–DS06 ด้านล่าง กด 'ตรวจและอนุมัติ' เพื่อตรวจเช็ก 7 เกณฑ์ผู้เชี่ยวชาญ แล้วส่งออก 7-File Core Bundle"
                : workspaceMode === "multidimensional"
                  ? "จัดการ Evaluation Frameworks (STAR + Non-STAR), Flexible Rubrics, Batch Ingestion & Quarantine, Role-Aware Dedup และส่งออก AI 5 โปรไฟล์พร้อม Dataset Card"
                  : "ตรวจสอบคุณภาพข้อมูลแท้จากแหล่งมาตรฐาน (TPQI / ESCO / O*NET) แยก Track A / Track B พร้อมประเมินความพร้อม 4 เป้าหมาย"}
            </p>
          </div>

          {/* Primary 3-Mode Segmented Control */}
          <div className="inline-flex flex-wrap p-1.5 rounded-2xl bg-slate-100 border border-slate-200/80 self-start lg:self-center shrink-0 gap-1">
            <button
              type="button"
              onClick={() => setWorkspaceMode("interview_ds")}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                workspaceMode === "interview_ds"
                  ? "bg-white text-teal-700 shadow-xs ring-1 ring-slate-200"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Award className="w-4 h-4" />
              <span>DS01–DS06 Review</span>
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceMode("multidimensional")}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                workspaceMode === "multidimensional"
                  ? "bg-white text-teal-700 shadow-xs ring-1 ring-slate-200"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Frameworks • Dedup • AI Export</span>
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceMode("authentic_pipeline")}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                workspaceMode === "authentic_pipeline"
                  ? "bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Authentic Pipeline</span>
            </button>
          </div>
        </div>
      </header>

      {/* MODE 1: Single Job Domain DS01–DS06 Workspace */}
      {workspaceMode === "interview_ds" && <InterviewDatasetGovernancePanel role={role} />}

      {/* MODE 2: Multi-Dimensional Evaluation, Ingestion, Dedup, Coverage & 5 AI Export Profiles */}
      {workspaceMode === "multidimensional" && <MultidimensionalHubPanel role={role} />}

      {/* MODE 2: Authentic Quality & 4-Target Readiness Pipeline (Preserved 100%) */}
      {workspaceMode === "authentic_pipeline" && (
        <div className="space-y-6">
          {/* Authentic Action & Track Bar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              {allowedTracks.map((t) => {
                const active = track === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTrack(t)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                      active ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {t === "TRACK_A_COMMERCIAL"
                      ? "Track A • เชิงพาณิชย์ (Commercial)"
                      : "Track B • วิจัยเท่านั้น (Research)"}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void loadAllAuthentic()}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                รีเฟรช
              </button>
              {canRunChecks && (
                <>
                  <button
                    type="button"
                    onClick={handleRunAssessment}
                    disabled={actionBusy !== null}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition disabled:opacity-50"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    {actionBusy === "assessment" ? "กำลังตรวจ..." : "ตรวจคุณภาพกลาง"}
                  </button>
                  <button
                    type="button"
                    onClick={handleEvaluateReadiness}
                    disabled={actionBusy !== null}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {actionBusy === "readiness" ? "กำลังประเมิน..." : "ประเมินความพร้อม 4 ด้าน"}
                  </button>
                </>
              )}
            </div>
          </div>

          {maxAuthenticRecordCount === 0 && (
            <div className="rounded-2xl border border-amber-200/90 bg-amber-50/70 px-5 py-3.5 flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-950 space-y-0.5">
                <p className="font-bold">ยังไม่มีข้อมูลแท้ใน Track นี้ (0 รายการ) — แสดงสถานะตามจริง</p>
                <p className="text-amber-800">
                  ระบบแยกข้อมูลจำลอง (Synthetic) ออกจากข้อมูลแท้อย่างเด็ดขาด สถานะจะเปลี่ยนเป็น{" "}
                  <strong>พร้อมใช้งาน</strong> เมื่อนำเข้าและอนุมัติข้อมูลแท้จาก TPQI / ESCO / O*NET แล้ว
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-xs sm:text-sm text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 4 Independent Readiness Cards */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">ความพร้อมใช้งานแยก 4 เป้าหมาย</h2>
                <p className="text-xs text-slate-500">ประเมินเกณฑ์แต่ละเป้าหมายแยกกันอย่างอิสระ</p>
              </div>
              <span className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                ประวัติการประเมิน {readinessRows.length} รายการ
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
              <ReadinessCard
                title="1. ความพร้อมข้อมูลแท้"
                subtitle="ตรวจสอบว่ามีข้อมูลต้นฉบับแท้ที่ผ่านการยืนยันแล้ว"
                icon={Database}
                accentBg="bg-blue-50 text-blue-600"
                row={latestByIntendedUse.AUTHENTIC_DATA_AVAILABILITY}
              />
              <ReadinessCard
                title="2. ความพร้อมสำหรับ RAG"
                subtitle="ความสะอาดของภาษาและความไม่ซ้ำซ้อนสำหรับระบบค้นคืน"
                icon={Search}
                accentBg="bg-teal-50 text-teal-600"
                row={latestByIntendedUse.RAG_READINESS}
              />
              <ReadinessCard
                title="3. ความพร้อม Fine-Tuning"
                subtitle="ความหลากหลายและความสมบูรณ์สำหรับฝึกสอนโมเดล LLM"
                icon={Sparkles}
                accentBg="bg-purple-50 text-purple-600"
                row={latestByIntendedUse.FINETUNING_READINESS}
              />
              <ReadinessCard
                title="4. ความพร้อม Benchmark"
                subtitle="การแยกชุดทดสอบ (Train/Eval Split) เพื่อวัดผลอย่างแม่นยำ"
                icon={Award}
                accentBg="bg-amber-50 text-amber-600"
                row={latestByIntendedUse.BENCHMARK_READINESS}
              />
            </div>
          </section>

          {/* Authentic Sub-Tabs */}
          <section className="bg-white border border-slate-200/90 rounded-3xl shadow-2xs overflow-hidden">
            <div className="p-3 sm:p-4 border-b border-slate-100 bg-slate-50/70 overflow-x-auto">
              <div className="inline-flex items-center gap-1.5 min-w-max">
                {authenticTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = authenticTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAuthenticTab(tab.id)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                        active
                          ? "bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200"
                          : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          active ? "bg-indigo-50 text-indigo-700" : "bg-slate-200/70 text-slate-600"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-5 sm:p-6">
              {authenticTab === "assessments" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        รายการประเมินคุณภาพกลาง &amp; การอนุมัติโดยมนุษย์
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        คลิกเลือกการ์ดด้านล่างเพื่อดูผล 9 มิติ, มอบหมายผู้ตรวจ หรือบันทึกผลการอนุมัติ
                      </p>
                    </div>
                    {canRunChecks && (
                      <button
                        type="button"
                        onClick={handleRunAssessment}
                        disabled={actionBusy !== null}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition shadow-xs"
                      >
                        <Play className="w-3.5 h-3.5" />
                        {actionBusy === "assessment" ? "กำลังรัน..." : "สร้างการประเมินรอบใหม่"}
                      </button>
                    )}
                  </div>

                  {assessments.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-10 text-center space-y-2">
                      <ClipboardCheck className="w-7 h-7 text-slate-400 mx-auto" />
                      <p className="text-sm font-semibold text-slate-700">ยังไม่มีรายการประเมินใน Track นี้</p>
                      <p className="text-xs text-slate-500">
                        กดปุ่ม <strong>สร้างการประเมินรอบใหม่</strong> ด้านบนเพื่อเริ่มรวบรวมหลักฐานคุณภาพ
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {assessments.map((a) => {
                        const isSelected = selectedAssessment?.id === a.id;
                        return (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => handleSelectAssessment(a.id)}
                            className={`text-left rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                              isSelected
                                ? "border-indigo-400 bg-indigo-50/40 ring-2 ring-indigo-100 shadow-sm"
                                : "border-slate-200 bg-white hover:border-indigo-200 hover:shadow-xs"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 w-full">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusBadgeClass(
                                      a.reviewWorkflowState,
                                    )}`}
                                  >
                                    {humanStatusLabel(a.reviewWorkflowState)}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusBadgeClass(
                                      a.assessmentStatus,
                                    )}`}
                                  >
                                    {humanStatusLabel(a.assessmentStatus)}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500 font-mono pt-1">
                                  รหัส: {a.id.slice(0, 12)}... • ข้อมูล {a.totalRecordsEvaluated} รายการ
                                </p>
                              </div>
                              <ChevronRight
                                className={`w-4 h-4 shrink-0 mt-1 transition ${
                                  isSelected ? "text-indigo-600 rotate-90" : "text-slate-400"
                                }`}
                              />
                            </div>

                            <div className="flex items-center justify-between w-full text-[11px] text-slate-400 border-t border-slate-100 pt-2.5">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(a.assessedAt).toLocaleString("th-TH")}
                              </span>
                              <span className="font-semibold text-indigo-600">
                                {actionBusy === `detail-${a.id}`
                                  ? "กำลังโหลด..."
                                  : isSelected
                                    ? "กำลังเปิดดู"
                                    : "คลิกเพื่อตรวจสอบ"}
                              </span>
                            </div>
                          </button>
                        );
                      })}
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

              {authenticTab === "versions" && (
                <VersionFreezeAuditPanel
                  datasets={datasets}
                  auditLogs={auditLogs}
                  role={role}
                  track={track}
                />
              )}

              {authenticTab === "language" && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        การตรวจสอบความถูกต้องของภาษา (ข้อมูลแท้)
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        ตรวจหาข้อความผสมภาษาอังกฤษโดยไม่จำเป็น โดยไม่แก้ไขข้อความต้นฉบับ
                      </p>
                    </div>

                    {languageFlags.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center text-xs text-slate-500">
                        ไม่พบรายการแจ้งเตือนด้านภาษาในข้อมูลแท้ของ Track นี้
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {languageFlags.map((flag) => (
                          <div
                            key={flag.id}
                            className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-800">
                                {flag.targetLanguage.toUpperCase()} → {flag.detectedLanguage.toUpperCase()} ({flag.issueType})
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusBadgeClass(
                                  flag.reviewStatus,
                                )}`}
                              >
                                {humanStatusLabel(flag.reviewStatus)}
                              </span>
                            </div>
                            <p className="font-mono text-[11px] text-slate-500">Record: {flag.authenticRecordId}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Separate Read-Only Synthetic Diagnostic */}
                  <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50/70 to-white p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                          <FlaskConical className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900">
                              ตรวจภาษาข้อมูลจำลอง (อ่านอย่างเดียว)
                            </h4>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                              SYNTHETIC_DIAGNOSTIC_ONLY
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                            ใช้ตรวจเช็กคุณภาพภาษาไทยในชุดข้อมูลจำลองเดิม โดยไม่แก้ไขข้อมูลและไม่นำไปรวมกับชุดข้อมูลแท้
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleRunSyntheticDiagnostic}
                        disabled={actionBusy !== null}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-purple-700 text-white hover:bg-purple-800 disabled:opacity-50 transition shadow-xs"
                      >
                        <Play className="w-3.5 h-3.5" />
                        {actionBusy === "synthetic" ? "กำลังตรวจสอบ..." : "เริ่มตรวจภาษาข้อมูลจำลอง"}
                      </button>
                    </div>

                    {syntheticAudit && (
                      <div className="grid grid-cols-3 gap-3">
                        <div className="rounded-xl bg-white border border-purple-100 p-3 text-center">
                          <div className="text-[11px] text-slate-500">ตรวจทั้งหมด</div>
                          <div className="text-lg font-bold text-slate-900">{syntheticAudit.totalEvaluated}</div>
                        </div>
                        <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-center">
                          <div className="text-[11px] text-emerald-700">ผ่านเกณฑ์</div>
                          <div className="text-lg font-bold text-emerald-700">{syntheticAudit.passedCount}</div>
                        </div>
                        <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-center">
                          <div className="text-[11px] text-amber-700">พบข้อสังเกต</div>
                          <div className="text-lg font-bold text-amber-700">{syntheticAudit.flaggedCount}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {authenticTab === "similarity" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-slate-200 p-5 bg-slate-50/60 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-slate-500">Embedding Cache ใน Track นี้</p>
                        <p className="text-3xl font-bold text-slate-900 mt-1">
                          {cacheSummary?.totalCachedEmbeddings ?? cacheSummary?.totalCached ?? 0}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">แสดงเฉพาะสถิติ (ไม่เปิดเผย Vector ดิบ)</p>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                        <Database className="w-6 h-6" />
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 p-5 bg-slate-50/60 space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                        <Layers className="w-4 h-4 text-indigo-600" />
                        ประเภทการตรวจความซ้ำซ้อนที่แยกชัดเจน
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {["EXACT_DUPLICATE", "LEXICAL_SIMILARITY", "SEMANTIC_SIMILARITY", "INTENT_SIMILARITY"].map(
                          (tag) => (
                            <span
                              key={tag}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${statusBadgeClass(tag)}`}
                            >
                              {tag}
                            </span>
                          ),
                        )}
                      </div>
                    </div>
                  </div>

                  {similarityPairs.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center text-xs text-slate-500">
                      ยังไม่พบคู่ข้อมูลที่ซ้ำซ้อนใน Track นี้
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {similarityPairs.map((pair) => (
                        <div
                          key={pair.id}
                          className="rounded-xl border border-slate-200 bg-white p-4 text-xs space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusBadgeClass(
                                pair.similarityType,
                              )}`}
                            >
                              {pair.similarityType}
                            </span>
                            <span className="font-bold text-slate-900">
                              {(pair.similarityScore * 100).toFixed(1)}% คล้ายกัน
                            </span>
                          </div>
                          <p className="font-mono text-[11px] text-slate-500 truncate">
                            {pair.sourceRecordId} → {pair.targetRecordId}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {authenticTab === "diversity" && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">การวิเคราะห์ความหลากหลาย 8 มิติ</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      วัดความสมดุลของอาชีพ ทักษะ ระดับความยาก และภาษา บนข้อมูลแท้เท่านั้น (Shannon, Simpson, Gini)
                    </p>
                  </div>

                  {diversityList.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center text-xs text-slate-500">
                      ยังไม่มีผลการวิเคราะห์ความหลากหลายสำหรับ Track นี้
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {diversityList.map((d) => (
                        <div
                          key={d.id}
                          className="rounded-2xl border border-slate-200 bg-white p-4 text-xs space-y-2 shadow-2xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusBadgeClass(
                                d.status,
                              )}`}
                            >
                              {humanStatusLabel(d.status)}
                            </span>
                            <span className="text-slate-500">
                              {d.totalRecordsAnalyzed ?? d.authenticRecordCount ?? 0} รายการ
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                            <span className="font-mono">{d.id.slice(0, 12)}...</span>
                            <span>{new Date(d.assessedAt || d.createdAt || "").toLocaleString("th-TH")}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
