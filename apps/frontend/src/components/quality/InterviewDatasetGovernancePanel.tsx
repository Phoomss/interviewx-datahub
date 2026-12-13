"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  PackageCheck,
  ShieldCheck,
  Layers,
  AlertCircle,
  ClipboardCheck,
  X,
  Search,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Clock,
  CheckCheck,
  Sparkles,
  FileCheck2,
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
  submitRecordExpertReview,
  verifyCoreBundle,
} from "@/lib/interview-datasets-api";

type StatusFilter = "ALL" | "PENDING" | "APPROVED" | "REVISION";

interface FamilyMeta {
  id: InterviewDatasetFamily;
  code: string;
  titleTh: string;
  subtitle: string;
  requiredForExport?: number;
}

const FAMILY_META: FamilyMeta[] = [
  {
    id: "DS01_ROLE_COMPETENCY",
    code: "DS01",
    titleTh: "สมรรถนะตำแหน่งงาน",
    subtitle: "Frontend & Backend (Wave 1)",
    requiredForExport: 1,
  },
  {
    id: "DS02_TECHNICAL_KNOWLEDGE",
    code: "DS02",
    titleTh: "คลังความรู้เทคนิค",
    subtitle: "แกนกลาง + เฉพาะตำแหน่ง",
  },
  {
    id: "DS03_QUESTION_BANK",
    code: "DS03",
    titleTh: "คลังคำถามสัมภาษณ์",
    subtitle: "5 ประเภทคำถาม + แนวคิดคาดหวัง",
    requiredForExport: 1,
  },
  {
    id: "DS04_RUBRIC_ANCHOR",
    code: "DS04",
    titleTh: "เกณฑ์ให้คะแนน 4 มิติ",
    subtitle: "Rubric 0–100 + Score Anchors",
    requiredForExport: 4,
  },
  {
    id: "DS05_REFERENCE_ANSWER",
    code: "DS05",
    titleTh: "แนวคำตอบ & STAR",
    subtitle: "คำตอบตัวอย่างหลายแนวทาง",
  },
  {
    id: "DS06_EVALUATION_CASE",
    code: "DS06",
    titleTh: "เทียบผล AI vs มนุษย์",
    subtitle: "ชุดสอบเทียบ NFR02 (r ≥ 0.70)",
  },
];

const QUICK_REVIEW_NOTES = [
  "ตรวจสอบความถูกต้องทางเทคนิคและความสอดคล้องกับระดับ Internship/Entry-level เรียบร้อย",
  "เนื้อหาชัดเจน ตรงตามเกณฑ์ประเมิน 4 มิติ พร้อมนำไปใช้งานใน InterviewX Core",
  "ขอปรับรายละเอียดคำอธิบายและเพิ่มตัวอย่างให้ชัดเจนขึ้นก่อนอนุมัติ",
];

function extractReadableError(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : fallback;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.message)) return parsed.message.join(", ");
    if (typeof parsed?.message === "string") return parsed.message;
  } catch {
    // Plain text error
  }
  return raw || fallback;
}

function getThaiLifecycleInfo(statusRaw: string): {
  label: string;
  badgeClass: string;
  bucket: "PENDING" | "APPROVED" | "REVISION";
} {
  const s = (statusRaw || "").toUpperCase();
  if (s === "PUBLISHED") {
    return {
      label: "เผยแพร่แล้ว",
      badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
      bucket: "APPROVED",
    };
  }
  if (s === "APPROVED") {
    return {
      label: "อนุมัติแล้ว",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      bucket: "APPROVED",
    };
  }
  if (s === "NEEDS_REVISION") {
    return {
      label: "ส่งกลับแก้ไข",
      badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
      bucket: "REVISION",
    };
  }
  if (s === "REJECTED") {
    return {
      label: "ไม่อนุมัติ",
      badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
      bucket: "REVISION",
    };
  }
  if (s === "VALIDATED" || s === "PENDING_REVIEW" || s === "EXPERT_REVIEW") {
    return {
      label: "รอผู้เชี่ยวชาญตรวจ",
      badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
      bucket: "PENDING",
    };
  }
  return {
    label: statusRaw || "ฉบับร่าง",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    bucket: "PENDING",
  };
}

function getRecordCode(rec: Record<string, unknown>): string {
  return String(
    rec.questionId ??
      rec.knowledgeId ??
      rec.competencyId ??
      rec.evaluationDimension ??
      rec.referenceId ??
      rec.evaluationCaseId ??
      rec.id ??
      "—",
  );
}

function getRecordTitle(rec: Record<string, unknown>): string {
  return String(
    rec.questionText ??
      rec.topicTitle ??
      rec.roleName ??
      rec.evaluationDimension ??
      rec.referenceAnswer ??
      rec.candidateAnswer ??
      rec.summary ??
      "",
  );
}

function getRecordBody(rec: Record<string, unknown>): string {
  return String(
    rec.summary ??
      rec.jobDescription ??
      rec.dimensionDescription ??
      rec.referenceAnswer ??
      rec.expertFeedback ??
      "",
  );
}

function getRecordTags(rec: Record<string, unknown>): string[] {
  const tags: string[] = [];
  if (rec.roleKey) tags.push(String(rec.roleKey).replace(/_/g, " "));
  if (rec.careerStage) tags.push(String(rec.careerStage));
  if (rec.questionType) tags.push(String(rec.questionType).replace(/_/g, " "));
  if (rec.difficulty) tags.push(String(rec.difficulty));
  if (rec.knowledgeScope) tags.push(String(rec.knowledgeScope).replace(/_/g, " "));
  if (rec.skillLevel) tags.push(String(rec.skillLevel));
  if (rec.version) tags.push(`v${String(rec.version)}`);
  return tags;
}

export default function InterviewDatasetGovernancePanel({ role }: { role: string }) {
  const [overview, setOverview] = useState<DomainOverviewResponse | null>(null);
  const [bundles, setBundles] = useState<CoreBundleRow[]>([]);
  const [selectedFamily, setSelectedFamily] = useState<InterviewDatasetFamily>("DS03_QUESTION_BANK");
  const [records, setRecords] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(false);

  // Filters & UI toggles
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [showPolicyDrawer, setShowPolicyDrawer] = useState(false);
  const [showExportDrawer, setShowExportDrawer] = useState(false);

  // Export state
  const [bundleVersion, setBundleVersion] = useState("1.0.0");
  const [exporting, setExporting] = useState(false);

  // Banners
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modal Expert Review state
  const [reviewingRecord, setReviewingRecord] = useState<Record<string, unknown> | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [checkedCriteria, setCheckedCriteria] = useState<Record<string, boolean>>({});
  const [submittingReview, setSubmittingReview] = useState(false);

  const canExport = role === "ADMIN" || role === "ML_ENGINEER";
  const canExpertReview = role === "ADMIN" || role === "ANNOTATOR";

  const refresh = useCallback(async () => {
    setLoading(true);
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
      setErrorMsg(extractReadableError(err, "โหลดข้อมูล DS01–DS06 ไม่สำเร็จ"));
    } finally {
      setLoading(false);
    }
  }, [selectedFamily]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Compute live summary metrics across all 6 families
  const summaryStats = useMemo(() => {
    let total = 0;
    let approved = 0;
    let pending = 0;
    const byFamily: Record<string, { total: number; approved: number; pending: number }> = {};

    for (const fam of FAMILY_META) {
      const rows = overview?.countsByFamily?.[fam.id] ?? [];
      let famTotal = 0;
      let famApproved = 0;
      let famPending = 0;
      for (const r of rows) {
        const c = Number(r._count || 0);
        famTotal += c;
        const info = getThaiLifecycleInfo(r.lifecycleStatus);
        if (info.bucket === "APPROVED") famApproved += c;
        else if (info.bucket === "PENDING") famPending += c;
      }
      byFamily[fam.id] = { total: famTotal, approved: famApproved, pending: famPending };
      total += famTotal;
      approved += famApproved;
      pending += famPending;
    }

    const ds01Approved = byFamily.DS01_ROLE_COMPETENCY?.approved ?? 0;
    const ds03Approved = byFamily.DS03_QUESTION_BANK?.approved ?? 0;
    const ds04Approved = byFamily.DS04_RUBRIC_ANCHOR?.approved ?? 0;
    const exportReady = ds01Approved >= 1 && ds03Approved >= 1 && ds04Approved >= 4;

    return {
      total,
      approved,
      pending,
      byFamily,
      ds01Approved,
      ds03Approved,
      ds04Approved,
      exportReady,
    };
  }, [overview]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      const info = getThaiLifecycleInfo(String(rec.lifecycleStatus ?? ""));
      if (statusFilter !== "ALL" && info.bucket !== statusFilter) return false;
      if (!q) return true;
      const haystack = `${getRecordCode(rec)} ${getRecordTitle(rec)} ${getRecordBody(rec)} ${getRecordTags(rec).join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [records, searchQuery, statusFilter]);

  const activeFamilyMeta = FAMILY_META.find((f) => f.id === selectedFamily) ?? FAMILY_META[0];
  const passedCriteriaCount = Object.values(checkedCriteria).filter(Boolean).length;

  const handleOpenReview = (rec: Record<string, unknown>) => {
    setReviewingRecord(rec);
    setReviewNotes("");
    const init: Record<string, boolean> = {};
    for (const c of EXPERT_REVIEW_7_CRITERIA) init[c.key] = true;
    setCheckedCriteria(init);
    setErrorMsg(null);
  };

  const handleToggleAllCriteria = (checked: boolean) => {
    const next: Record<string, boolean> = {};
    for (const c of EXPERT_REVIEW_7_CRITERIA) next[c.key] = checked;
    setCheckedCriteria(next);
  };

  const handleSubmitReview = async (
    decision: "APPROVED" | "NEEDS_REVISION" | "REJECTED",
    openNextPending = false,
  ) => {
    if (!reviewingRecord) return;
    if (reviewNotes.trim().length < 5) {
      setErrorMsg("กรุณากรอกหมายเหตุการตรวจสอบอย่างน้อย 5 ตัวอักษร (หรือกดเลือกข้อความด่วนด้านล่าง)");
      return;
    }
    setSubmittingReview(true);
    setErrorMsg(null);
    setStatusMsg(null);
    const currentId = String(reviewingRecord.id);
    const currentCode = getRecordCode(reviewingRecord);
    try {
      await submitRecordExpertReview(selectedFamily, currentId, {
        decision,
        reviewNotes: reviewNotes.trim(),
      });
      const label =
        decision === "APPROVED"
          ? "อนุมัติเรียบร้อย"
          : decision === "NEEDS_REVISION"
            ? "ส่งกลับแก้ไขแล้ว"
            : "บันทึกผลไม่อนุมัติแล้ว";
      setStatusMsg(`${currentCode}: ${label}`);

      // Refresh data and optionally jump to next pending record in same family
      const [ov, bnd, recs] = await Promise.all([
        getInterviewDomainOverview(),
        listCoreBundles().catch(() => []),
        listInterviewFamilyRecords(selectedFamily).catch(() => []),
      ]);
      setOverview(ov);
      setBundles(bnd);
      setRecords(recs);

      if (openNextPending) {
        const nextPending = recs.find(
          (r) =>
            String(r.id) !== currentId &&
            getThaiLifecycleInfo(String(r.lifecycleStatus ?? "")).bucket === "PENDING",
        );
        if (nextPending) {
          handleOpenReview(nextPending);
          return;
        }
      }
      setReviewingRecord(null);
    } catch (err) {
      setErrorMsg(extractReadableError(err, "บันทึกผล Expert Review ไม่สำเร็จ"));
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      setErrorMsg(null);
      setStatusMsg(null);
      const b = await exportCoreBundle(bundleVersion.trim() || "1.0.0");
      setStatusMsg(
        `ส่งออก Core Bundle v${b.bundleVersion} สำเร็จ (SHA-256: ${b.manifestIntegrityHash.slice(0, 14)}...)`,
      );
      await refresh();
    } catch (err) {
      setErrorMsg(extractReadableError(err, "ส่งออก Core Bundle ไม่สำเร็จ"));
    } finally {
      setExporting(false);
    }
  };

  const handleVerify = async (bundleId: string) => {
    try {
      setErrorMsg(null);
      const res = await verifyCoreBundle(bundleId);
      setStatusMsg(
        res.integrityValid
          ? `ตรวจสอบแล้ว: Manifest SHA-256 ถูกต้องสมบูรณ์ (${res.manifestIntegrityHash.slice(0, 16)}...)`
          : "คำเตือน: ค่า Manifest Integrity Hash ไม่ตรงกับข้อมูลต้นฉบับ!",
      );
    } catch (err) {
      setErrorMsg(extractReadableError(err, "ตรวจสอบ Bundle ไม่สำเร็จ"));
    }
  };

  const approvalPercent =
    summaryStats.total > 0 ? Math.round((summaryStats.approved / summaryStats.total) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Feedback Alerts */}
      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-rose-500 hover:text-rose-700 p-1"
            aria-label="ปิดข้อความแจ้งเตือน"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {statusMsg && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{statusMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-emerald-600 hover:text-emerald-800 p-1"
            aria-label="ปิดข้อความสำเร็จ"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Clean Summary & Export Readiness Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* KPI Overview Strip (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Active Domain • {ACTIVE_DOMAIN_NAME}</span>
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-1.5">
                ความคืบหน้าการตรวจอนุมัติชุดข้อมูล (DS01–DS06)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              รีเฟรช
            </button>
          </div>

          {/* Smooth Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 font-medium">
                อนุมัติแล้ว <strong className="text-slate-900">{summaryStats.approved}</strong> จาก{" "}
                <strong className="text-slate-900">{summaryStats.total}</strong> รายการ
              </span>
              <span className="font-bold text-teal-700">{approvalPercent}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-500"
                style={{ width: `${approvalPercent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-amber-800">รอผู้เชี่ยวชาญตรวจ</div>
              <div className="text-xl font-extrabold text-amber-900 mt-0.5">{summaryStats.pending}</div>
            </div>
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-emerald-800">อนุมัติพร้อมส่งออก</div>
              <div className="text-xl font-extrabold text-emerald-900 mt-0.5">{summaryStats.approved}</div>
            </div>
            <div className="rounded-xl bg-indigo-50/70 border border-indigo-200/80 px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-indigo-800">Core Bundles</div>
              <div className="text-xl font-extrabold text-indigo-900 mt-0.5">{bundles.length}</div>
            </div>
          </div>
        </div>

        {/* Guided Export Readiness Checklist (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-indigo-600" />
                เช็กลิสต์ก่อนส่งออก Core Bundle
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  summaryStats.exportReady
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-800 border-amber-200"
                }`}
              >
                {summaryStats.exportReady ? "พร้อมส่งออก" : "รอตรวจให้ครบ"}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              {[
                {
                  family: "DS01_ROLE_COMPETENCY" as InterviewDatasetFamily,
                  label: "DS01 สมรรถนะตำแหน่งงาน (≥ 1)",
                  current: summaryStats.ds01Approved,
                  ok: summaryStats.ds01Approved >= 1,
                },
                {
                  family: "DS03_QUESTION_BANK" as InterviewDatasetFamily,
                  label: "DS03 คลังคำถามสัมภาษณ์ (≥ 1)",
                  current: summaryStats.ds03Approved,
                  ok: summaryStats.ds03Approved >= 1,
                },
                {
                  family: "DS04_RUBRIC_ANCHOR" as InterviewDatasetFamily,
                  label: "DS04 เกณฑ์ให้คะแนนครบ 4 มิติ",
                  current: summaryStats.ds04Approved,
                  ok: summaryStats.ds04Approved >= 4,
                },
              ].map((item) => (
                <button
                  key={item.family}
                  type="button"
                  onClick={() => {
                    setSelectedFamily(item.family);
                    setStatusFilter(item.ok ? "ALL" : "PENDING");
                  }}
                  className="w-full flex items-center justify-between gap-2 rounded-xl border border-slate-100 hover:border-indigo-200 bg-slate-50/70 hover:bg-indigo-50/40 px-3 py-2 text-left transition"
                >
                  <span className="flex items-center gap-2 text-slate-700 font-medium">
                    {item.ok ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                    )}
                    {item.label}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-slate-700 shrink-0">
                    {item.current} อนุมัติ
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowExportDrawer((prev) => !prev)}
              className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                summaryStats.exportReady
                  ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              <PackageCheck className="w-4 h-4" />
              <span>{showExportDrawer ? "ซ่อนส่วนส่งออก Bundle" : "เปิดส่วนส่งออก 7-File Bundle"}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPolicyDrawer((prev) => !prev)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 transition"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>มาตรฐาน 12 มิติ</span>
              {showPolicyDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible 12 Quality Dimensions & Policy Reference */}
      {showPolicyDrawer && (
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>กรอบคุณภาพ 12 มิติ ({overview?.qualityPolicy.version ?? "qual-policy-2.0.0"})</span>
              </div>
              <span className="text-[11px] font-semibold text-indigo-700">
                NFR02: r ≥ {overview?.domainPolicy.nfr02.minCorrelation ?? 0.7}, MAE ≤{" "}
                {overview?.domainPolicy.nfr02.maxMae ?? 15}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {INTERVIEW_12_QUALITY_DIMENSIONS.map((dim) => (
                <span
                  key={dim}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-mono text-slate-700"
                >
                  {dim}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>เกณฑ์ตรวจอนุมัติโดยผู้เชี่ยวชาญ 7 ข้อ (Expert Review Gate)</span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-700">
              {EXPERT_REVIEW_7_CRITERIA.map((c, idx) => (
                <li key={c.key} className="flex items-start gap-1.5">
                  <span className="font-bold text-indigo-600">{idx + 1}.</span>
                  <span>{c.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Collapsible 7-File Core Bundle Export Drawer */}
      {showExportDrawer && (
        <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-indigo-600" />
                ส่งออกชุดข้อมูลเข้า InterviewX Core (7-File Versioned Bundle + SHA-256)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                สร้างแพ็กเกจเวอร์ชัน Immutable ปลอด PII พร้อม Manifest SHA-256 สำหรับนำเข้าสู่ระบบ InterviewX Core
              </p>
            </div>
            {canExport && (
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-600" htmlFor="bundle-ver-input">
                  เวอร์ชัน:
                </label>
                <input
                  id="bundle-ver-input"
                  type="text"
                  value={bundleVersion}
                  onChange={(e) => setBundleVersion(e.target.value)}
                  placeholder="1.0.0"
                  className="w-24 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => void handleExport()}
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition disabled:opacity-50"
                >
                  {exporting ? "กำลังส่งออก..." : "ส่งออก Core Bundle"}
                </button>
              </div>
            )}
          </div>

          {bundles.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              ยังไม่มี Core Bundle ที่ส่งออก — เมื่อตรวจอนุมัติครบตามเช็กลิสต์ด้านบน สามารถกดปุ่ม{" "}
              <strong>ส่งออก Core Bundle</strong> ได้ทันที
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {bundles.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">Bundle v{b.bundleVersion}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {b.status}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 truncate">
                      SHA-256: {b.manifestIntegrityHash.slice(0, 22)}...
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleVerify(b.id)}
                    className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-100 transition"
                  >
                    <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                    ตรวจ SHA-256
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Clean Family Selector Tabs (DS01–DS06) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {FAMILY_META.map((fam) => {
          const active = selectedFamily === fam.id;
          const counts = summaryStats.byFamily[fam.id] ?? { total: 0, approved: 0, pending: 0 };
          const allApproved = counts.total > 0 && counts.pending === 0;
          return (
            <button
              key={fam.id}
              type="button"
              onClick={() => {
                setSelectedFamily(fam.id);
                setReviewingRecord(null);
              }}
              className={`text-left rounded-2xl border p-3.5 transition-all flex flex-col justify-between gap-2 ${
                active
                  ? "border-teal-500 bg-teal-50/50 ring-2 ring-teal-500/20 shadow-xs"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`text-xs font-black font-mono px-2 py-0.5 rounded-md ${
                    active ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {fam.code}
                </span>
                {allApproved ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : counts.pending > 0 ? (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    รอ {counts.pending}
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400">0</span>
                )}
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 leading-snug">{fam.titleTh}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {counts.approved}/{counts.total} อนุมัติ
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Records Workspace Card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        {/* Toolbar: Title + Search + Status Filter Pills */}
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/60 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <span>
                  {activeFamilyMeta.code} • {activeFamilyMeta.titleTh}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-700">
                  {filteredRecords.length} รายการ
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{activeFamilyMeta.subtitle}</p>
            </div>

            {/* Search Box */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหารหัส, คำถาม, ตำแหน่งงาน..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "ALL", label: "ทั้งหมด" },
                  { id: "PENDING", label: "รอผู้เชี่ยวชาญตรวจ" },
                  { id: "APPROVED", label: "อนุมัติแล้ว" },
                  { id: "REVISION", label: "ส่งกลับแก้ไข / ไม่อนุมัติ" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    statusFilter === f.id
                      ? "bg-slate-900 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {canExpertReview &&
              filteredRecords.some(
                (r) => getThaiLifecycleInfo(String(r.lifecycleStatus ?? "")).bucket === "PENDING",
              ) && (
                <button
                  type="button"
                  onClick={() => {
                    const firstPending = filteredRecords.find(
                      (r) => getThaiLifecycleInfo(String(r.lifecycleStatus ?? "")).bucket === "PENDING",
                    );
                    if (firstPending) handleOpenReview(firstPending);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>เริ่มตรวจรายการถัดไป</span>
                </button>
              )}
          </div>
        </div>

        {/* Records List */}
        <div className="p-4 sm:p-5">
          {filteredRecords.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 py-10 px-4 text-center space-y-2">
              <Sparkles className="w-7 h-7 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                {records.length === 0
                  ? `ยังไม่มีข้อมูลในกลุ่ม ${activeFamilyMeta.code} (${activeFamilyMeta.titleTh})`
                  : "ไม่พบรายการที่ตรงกับตัวกรองที่เลือก"}
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {selectedFamily === "DS06_EVALUATION_CASE"
                  ? "ชุดข้อมูล DS06 ต้องใช้คะแนนจริงจากการประเมินของมนุษย์เทียบกับ AI (ห้ามสร้างคะแนนจำลองเป็น Gold Standard)"
                  : records.length > 0
                    ? "ลองเปลี่ยนตัวกรองสถานะเป็น 'ทั้งหมด' หรือล้างช่องค้นหา"
                    : "เพิ่มรายการใหม่ผ่าน API /api/v1/interview-datasets หรือสร้างร่างจากหน้าสร้างข้อมูลจำลอง"}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredRecords.map((rec) => {
                const rawStatus = String(rec.lifecycleStatus ?? "NORMALIZED");
                const statusInfo = getThaiLifecycleInfo(rawStatus);
                const code = getRecordCode(rec);
                const title = getRecordTitle(rec);
                const body = getRecordBody(rec);
                const tags = getRecordTags(rec);

                return (
                  <div
                    key={String(rec.id)}
                    className="rounded-2xl border border-slate-200/80 hover:border-teal-300 bg-white hover:bg-slate-50/40 p-4 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md">
                          {code}
                        </span>
                        <span
                          title={rawStatus}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusInfo.badgeClass}`}
                        >
                          {statusInfo.label}
                        </span>
                        {tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200/80 text-[10px] font-medium text-slate-600"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {title && (
                        <p className="text-sm font-semibold text-slate-800 leading-snug line-clamp-2">
                          {title}
                        </p>
                      )}
                      {body && body !== title && (
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{body}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {canExpertReview && rawStatus !== "PUBLISHED" && (
                        <button
                          type="button"
                          onClick={() => handleOpenReview(rec)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${
                            statusInfo.bucket === "APPROVED"
                              ? "border border-slate-200 bg-white hover:bg-slate-100 text-slate-700"
                              : "bg-teal-600 hover:bg-teal-700 text-white shadow-xs"
                          }`}
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          <span>{statusInfo.bucket === "APPROVED" ? "ดู / แก้ไขผลตรวจ" : "ตรวจและอนุมัติ"}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Focused Modal Dialog for SME Expert Review */}
      {reviewingRecord && canExpertReview && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sme-review-title"
        >
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/80 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 font-mono text-[11px] font-bold">
                    {activeFamilyMeta.code}
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-700">
                    {getRecordCode(reviewingRecord)}
                  </span>
                </div>
                <h3 id="sme-review-title" className="text-base font-bold text-slate-900 mt-1">
                  ตรวจอนุมัติโดยผู้เชี่ยวชาญ (SME Review)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewingRecord(null)}
                className="p-1.5 rounded-xl hover:bg-slate-200/80 text-slate-500 transition"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5">
              {/* Record Content Preview */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {getRecordTags(reviewingRecord).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <p className="text-sm font-bold text-slate-900 leading-relaxed">
                  {getRecordTitle(reviewingRecord)}
                </p>
                {getRecordBody(reviewingRecord) &&
                  getRecordBody(reviewingRecord) !== getRecordTitle(reviewingRecord) && (
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {getRecordBody(reviewingRecord)}
                    </p>
                  )}
                {Array.isArray(reviewingRecord.expectedConceptsJson) &&
                  reviewingRecord.expectedConceptsJson.length > 0 && (
                    <div className="pt-2 border-t border-slate-200/80">
                      <div className="text-[11px] font-bold text-slate-600 mb-1.5">
                        แนวคิดที่คาดหวัง (Expected Concepts):
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(reviewingRecord.expectedConceptsJson as unknown[]).map((c, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-800"
                          >
                            {String(c)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
              </div>

              {/* 7 Criteria Checklist */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">
                    เช็กลิสต์ผู้เชี่ยวชาญ 7 ข้อ ({passedCriteriaCount}/7 ผ่าน)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleAllCriteria(passedCriteriaCount < 7)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>{passedCriteriaCount < 7 ? "เลือกครบทั้งหมด" : "ล้างการเลือก"}</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {EXPERT_REVIEW_7_CRITERIA.map((c) => {
                    const checked = Boolean(checkedCriteria[c.key]);
                    return (
                      <label
                        key={c.key}
                        className={`flex items-center gap-2.5 text-xs rounded-xl border px-3 py-2.5 cursor-pointer transition ${
                          checked
                            ? "border-teal-300 bg-teal-50/60 text-slate-900 font-medium"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setCheckedCriteria((prev) => ({ ...prev, [c.key]: e.target.checked }))
                          }
                          className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                        />
                        <span>{c.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Review Notes + Quick-Fill Chips */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-900 block" htmlFor="sme-notes-input">
                  หมายเหตุผู้เชี่ยวชาญ <span className="text-rose-500">*</span>{" "}
                  <span className="font-normal text-slate-500">(บังคับอย่างน้อย 5 ตัวอักษรสำหรับ Audit Log)</span>
                </label>
                <textarea
                  id="sme-notes-input"
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  rows={3}
                  placeholder="พิมพ์ความเห็นจากการตรวจ หรือคลิกข้อความสำเร็จรูปด้านล่าง..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_REVIEW_NOTES.map((note, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setReviewNotes(note)}
                      className="text-left px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-200 text-[11px] text-slate-600 hover:text-teal-800 transition"
                    >
                      + {note.slice(0, 42)}...
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={submittingReview}
                  onClick={() => void handleSubmitReview("NEEDS_REVISION")}
                  className="px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition disabled:opacity-50"
                >
                  ส่งกลับแก้ไข
                </button>
                <button
                  type="button"
                  disabled={submittingReview}
                  onClick={() => void handleSubmitReview("REJECTED")}
                  className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition disabled:opacity-50"
                >
                  ไม่อนุมัติ
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={submittingReview}
                  onClick={() => void handleSubmitReview("APPROVED", false)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition disabled:opacity-50"
                >
                  {submittingReview ? "กำลังบันทึก..." : "อนุมัติ"}
                </button>
                <button
                  type="button"
                  disabled={submittingReview}
                  onClick={() => void handleSubmitReview("APPROVED", true)}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition disabled:opacity-50"
                >
                  <span>อนุมัติ &amp; ไปรายการถัดไป</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
