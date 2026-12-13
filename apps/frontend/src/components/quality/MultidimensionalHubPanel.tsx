"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  CopyCheck,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  PackageCheck,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import {
  AiProfileExportRow,
  AiExportProfileType,
  CoverageAnalysisResponse,
  DedupFindingRow,
  IngestionBatchRow,
  LibrarySummaryResponse,
  QuarantineRow,
  createEvaluationDimension,
  exportAiProfile,
  exportReviewCsv,
  getCoverageAnalysis,
  getGovernanceLibrary,
  importReviewCsv,
  ingestQuestionBatch,
  listAiProfileExports,
  listDedupFindings,
  listIngestionBatches,
  listQuarantineRows,
  reviewDedupFinding,
  runDedupScan,
  seedGovernanceBaseline,
} from "@/lib/multidimensional-api";

type SubTab = "frameworks" | "ingestion" | "dedup" | "coverage" | "ai_exports";

const PROFILE_META: Array<{
  id: AiExportProfileType;
  title: string;
  desc: string;
  requiresConsent?: boolean;
}> = [
  { id: "RAG_KNOWLEDGE", title: "A. RAG Knowledge Dataset", desc: "คำถาม + ความรู้เทคนิค + สมรรถนะ + Rubric สำหรับระบบค้นคืน" },
  { id: "QUESTION_GENERATION", title: "B. Question Generation Dataset", desc: "ชุดข้อมูลสำหรับสร้างคำถามสัมภาษณ์เฉพาะตำแหน่ง" },
  { id: "ANSWER_EVALUATION", title: "C. Answer Evaluation Dataset", desc: "ชุดข้อมูลสำหรับประเมินคำตอบตาม Framework & Evidence Policy" },
  { id: "FEEDBACK_GENERATION", title: "D. Feedback Dataset", desc: "จุดสำคัญ, ข้อผิดพลาดที่พบบ่อย และแนวคำตอบสำหรับให้คำแนะนำ" },
  { id: "FINE_TUNING", title: "E. Fine-Tuning Dataset", desc: "เฉพาะข้อมูลที่ผ่านอนุมัติ + Provenance + ยืนยันสิทธิ์ Fine-Tuning", requiresConsent: true },
];

const SAMPLE_CSV = `questionId,roleId,careerStage,questionType,competencyId,expectedConcepts,sourceRefs,questionText
Q-ING-001,backend_developer,ENTRY_LEVEL,ROLE_SPECIFIC_TECHNICAL,COMP-DB-SQL,"B-Tree Index|Query Plan|Cardinality","PG-Docs-16","How would you optimize database indexing for a high-throughput PostgreSQL service?"
Q-ING-002,frontend_developer,INTERNSHIP,ROLE_SPECIFIC_TECHNICAL,COMP-WEB-FRONTEND,"Generic","Internal","What challenges have you faced in your job?"`;

export default function MultidimensionalHubPanel({ role }: { role: string }) {
  const [subTab, setSubTab] = useState<SubTab>("frameworks");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [library, setLibrary] = useState<LibrarySummaryResponse | null>(null);
  const [coverage, setCoverage] = useState<CoverageAnalysisResponse | null>(null);
  const [batches, setBatches] = useState<IngestionBatchRow[]>([]);
  const [quarantine, setQuarantine] = useState<QuarantineRow[]>([]);
  const [dedupFindings, setDedupFindings] = useState<DedupFindingRow[]>([]);
  const [aiExports, setAiExports] = useState<AiProfileExportRow[]>([]);
  const [viewingCardMd, setViewingCardMd] = useState<string | null>(null);

  // Add custom dimension state
  const [showAddDim, setShowAddDim] = useState(false);
  const [dimCode, setDimCode] = useState("");
  const [dimName, setDimName] = useState("");
  const [dimNameTh, setDimNameTh] = useState("");
  const [dimDesc, setDimDesc] = useState("");

  // Ingestion form state
  const [ingestFormat, setIngestFormat] = useState<"CSV" | "JSON" | "JSONL">("CSV");
  const [ingestSourceName, setIngestSourceName] = useState("manual-batch.csv");
  const [ingestContent, setIngestContent] = useState(SAMPLE_CSV);

  // CSV review re-import state
  const [csvImportText, setCsvImportText] = useState("");

  // AI Profile Export state
  const [exportProfile, setExportProfile] = useState<AiExportProfileType>("ANSWER_EVALUATION");
  const [exportVersion, setExportVersion] = useState("1.0.0");
  const [exportFormat, setExportFormat] = useState<"jsonl" | "json" | "csv">("jsonl");
  const [fineTuningConsent, setFineTuningConsent] = useState(false);

  const canManage = role === "ADMIN" || role === "ML_ENGINEER";
  const canIngest = role === "ADMIN" || role === "ML_ENGINEER" || role === "ANNOTATOR";
  const canReview = role === "ADMIN" || role === "ANNOTATOR";

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [lib, cov, b, q, d, ex] = await Promise.all([
        getGovernanceLibrary().catch(() => null),
        getCoverageAnalysis().catch(() => null),
        listIngestionBatches().catch(() => []),
        listQuarantineRows().catch(() => []),
        listDedupFindings().catch(() => []),
        listAiProfileExports().catch(() => []),
      ]);
      if (lib) setLibrary(lib);
      if (cov) setCoverage(cov);
      setBatches(b);
      setQuarantine(q);
      setDedupFindings(d);
      setAiExports(ex);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "โหลดข้อมูลไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSeedBaseline = async () => {
    setBusy("seed");
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const seeded = await seedGovernanceBaseline();
      setLibrary(seeded);
      setStatusMsg(
        `ตั้งค่าคลังมาตรฐานสำเร็จ: ${seeded.counts.dimensions} มิติ, ${seeded.counts.frameworks} กรอบประเมิน (STAR + Non-STAR), ${seeded.counts.rubrics} Flexible Rubrics, ${seeded.counts.competencies} สมรรถนะ`,
      );
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ตั้งค่าคลังมาตรฐานไม่สำเร็จ");
    } finally {
      setBusy(null);
    }
  };

  const handleCreateDimension = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("dim");
    setErrorMsg(null);
    try {
      await createEvaluationDimension({
        code: dimCode,
        name: dimName,
        nameTh: dimNameTh || undefined,
        category: "CUSTOM",
        description: dimDesc,
      });
      setStatusMsg(`เพิ่มมิติการประเมิน '${dimCode.toUpperCase()}' สำเร็จ (ไม่ต้องแก้ Schema)`);
      setShowAddDim(false);
      setDimCode("");
      setDimName("");
      setDimNameTh("");
      setDimDesc("");
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "เพิ่มมิติไม่สำเร็จ");
    } finally {
      setBusy(null);
    }
  };

  const handleIngest = async () => {
    setBusy("ingest");
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = (await ingestQuestionBatch({
        sourceFormat: ingestFormat,
        sourceName: ingestSourceName,
        rawContent: ingestContent,
        runDeduplication: true,
      })) as IngestionBatchRow;
      setStatusMsg(
        `นำเข้าชุด ${res.batchCode} เสร็จสิ้น: รับเข้า ${res.acceptedCount} รายการ, กักกัน (Quarantine) ${res.quarantinedCount} รายการ, แจ้งเตือนซ้ำ/เทมเพลต ${res.duplicateFlaggedCount} รายการ`,
      );
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "นำเข้าชุดข้อมูลไม่สำเร็จ");
    } finally {
      setBusy(null);
    }
  };

  const handleDedupScan = async () => {
    setBusy("dedup");
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await runDedupScan();
      setStatusMsg(`สแกนครบ ${res.scannedQuestions} คำถาม — พบรายการที่ต้องตรวจสอบ ${res.findingsFlagged} รายการ`);
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "สแกนคำถามซ้ำไม่สำเร็จ");
    } finally {
      setBusy(null);
    }
  };

  const handleReviewDedup = async (id: string, reviewStatus: "APPROVED" | "REJECTED") => {
    setBusy(`dedup-${id}`);
    setErrorMsg(null);
    try {
      await reviewDedupFinding(id, {
        reviewStatus,
        reviewNotes:
          reviewStatus === "APPROVED"
            ? "ยืนยันผลตรวจซ้ำ/เทมเพลตทั่วไปตามเกณฑ์ SME"
            : "ตรวจสอบแล้วเป็นคำถามเฉพาะตำแหน่งที่แตกต่างกันจริง (Unique)",
      });
      setStatusMsg("บันทึกผลตรวจทาน Deduplication เรียบร้อยแล้ว");
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "บันทึกผลตรวจทานไม่สำเร็จ");
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadReviewCsv = async () => {
    setBusy("csv-export");
    setErrorMsg(null);
    try {
      const res = await exportReviewCsv();
      const blob = new Blob([res.csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.filename;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg(`ดาวน์โหลดแบบฟอร์ม CSV Review (${res.rowCount} รายการ) เรียบร้อยแล้ว`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ดาวน์โหลด CSV ไม่สำเร็จ");
    } finally {
      setBusy(null);
    }
  };

  const handleImportReviewCsv = async () => {
    if (!csvImportText.trim()) return;
    setBusy("csv-import");
    setErrorMsg(null);
    try {
      const res = await importReviewCsv(csvImportText);
      setStatusMsg(`นำเข้าผลตรวจ CSV เสร็จสิ้น: บันทึก ${res.appliedCount} รายการ, ข้าม ${res.skippedCount}, ไม่ผ่านตรวจสอบ ${res.errorCount}`);
      setCsvImportText("");
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "นำเข้าผลตรวจ CSV ไม่สำเร็จ");
    } finally {
      setBusy(null);
    }
  };

  const handleAiExport = async () => {
    setBusy("ai-export");
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await exportAiProfile({
        profile: exportProfile,
        exportVersion: exportVersion.trim() || "1.0.0",
        format: exportFormat,
        explicitFineTuningConsent: exportProfile === "FINE_TUNING" ? fineTuningConsent : undefined,
      });
      setStatusMsg(
        `ส่งออกโปรไฟล์ ${res.profile} v${res.exportVersion} สำเร็จ (${res.recordCount} รายการ, SHA-256: ${res.checksumSha256.slice(0, 14)}...)`,
      );
      setViewingCardMd(res.datasetCardMd);
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ส่งออกชุดข้อมูล AI ไม่สำเร็จ");
    } finally {
      setBusy(null);
    }
  };

  const subTabs: Array<{ id: SubTab; label: string; badge?: number; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "frameworks", label: "กรอบประเมิน & Rubric (Non-STAR)", badge: library?.counts.frameworks ?? 0, icon: Layers },
    { id: "ingestion", label: "นำเข้า & กักกันข้อมูล", badge: quarantine.length, icon: UploadCloud },
    { id: "dedup", label: "ตรวจซ้ำ & เทมเพลตทั่วไป", badge: dedupFindings.filter((f) => f.reviewStatus === "PENDING_REVIEW").length, icon: CopyCheck },
    { id: "coverage", label: "Coverage & CSV Review", badge: coverage?.coverageGaps.length ?? 0, icon: BarChart3 },
    { id: "ai_exports", label: "ส่งออก AI 5 โปรไฟล์", badge: aiExports.length, icon: PackageCheck },
  ];

  return (
    <div className="space-y-5">
      {/* Alerts */}
      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
          <button type="button" onClick={() => setErrorMsg(null)} className="p-1 text-rose-500 hover:text-rose-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {statusMsg && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{statusMsg}</span>
          </div>
          <button type="button" onClick={() => setStatusMsg(null)} className="p-1 text-emerald-600 hover:text-emerald-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Clean Sub-Tab Navigation */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {subTabs.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  active
                    ? "bg-teal-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
                {typeof t.badge === "number" && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => void loadAll()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          รีเฟรช
        </button>
      </div>

      {/* TAB 1: Multi-Dimensional Evaluation Frameworks & Flexible Rubrics */}
      {subTab === "frameworks" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Multi-Dimensional Evaluation • STAR ไม่บังคับทุกคำถาม</span>
              </div>
              <h3 className="text-base font-bold text-slate-900">
                คลังมิติการประเมิน, กรอบการประเมิน (Frameworks) และ Flexible Rubrics
              </h3>
              <p className="text-xs text-slate-500">
                รองรับกรอบประเมินหลายรูปแบบ (Technical, Competency, Problem-solving, SJT, Case, Knowledge, Communication, STAR และ Custom) พร้อมโครงสร้างคะแนนที่ต่างกันได้
              </p>
            </div>
            {canManage && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddDim((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" /> เพิ่มมิติใหม่
                </button>
                <button
                  type="button"
                  disabled={busy === "seed"}
                  onClick={() => void handleSeedBaseline()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {busy === "seed" ? "กำลังตั้งค่า..." : "ตั้งค่าคลังมาตรฐาน (17 มิติ / 9 กรอบ)"}
                </button>
              </div>
            )}
          </div>

          {showAddDim && canManage && (
            <form onSubmit={(e) => void handleCreateDimension(e)} className="rounded-2xl border border-teal-200 bg-teal-50/40 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                value={dimCode}
                onChange={(e) => setDimCode(e.target.value)}
                placeholder="รหัสมิติ เช่น SYSTEM_THINKING"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                required
                value={dimName}
                onChange={(e) => setDimName(e.target.value)}
                placeholder="ชื่อมิติภาษาอังกฤษ เช่น System Thinking"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                value={dimNameTh}
                onChange={(e) => setDimNameTh(e.target.value)}
                placeholder="ชื่อมิติภาษาไทย (ไม่บังคับ)"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                required
                value={dimDesc}
                onChange={(e) => setDimDesc(e.target.value)}
                placeholder="คำอธิบายมิติอย่างน้อย 5 ตัวอักษร"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <div className="sm:col-span-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddDim(false)} className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600">
                  ยกเลิก
                </button>
                <button type="submit" disabled={busy === "dim"} className="px-4 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-bold">
                  บันทึกมิติใหม่
                </button>
              </div>
            </form>
          )}

          {/* Evaluation Frameworks Grid */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h4 className="text-sm font-bold text-slate-900">
              กรอบการประเมินทั้งหมด ({library?.frameworks.length ?? 0})
            </h4>
            {!library || library.frameworks.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                ยังไม่มีกรอบการประเมินในฐานข้อมูล — กดปุ่ม <strong>ตั้งค่าคลังมาตรฐาน</strong> ด้านบนเพื่อสร้างครบทั้ง 9 กรอบ (STAR + Non-STAR)
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {library.frameworks.map((fw) => (
                  <div key={fw.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-teal-700">{fw.frameworkCode}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                        {fw.frameworkType}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900">{fw.nameTh || fw.name}</div>
                    <p className="text-[11px] text-slate-500 line-clamp-2">{fw.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Heterogeneous Flexible Rubrics */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h4 className="text-sm font-bold text-slate-900">
              Flexible Rubrics แยกตามกรอบคะแนน ({library?.rubrics.length ?? 0})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(library?.rubrics ?? []).map((r) => (
                <div key={r.id} className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-indigo-700">{r.rubricCode}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-indigo-200 text-indigo-700">
                      Scale: {String(r.scoringScaleJson?.min ?? 0)}–{String(r.scoringScaleJson?.max ?? 100)}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900">{r.name}</div>
                  <div className="flex flex-wrap gap-1">
                    {(r.criteriaJson || []).map((c, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] text-slate-700">
                        {c.label || c.key}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Configurable Evaluation Dimensions */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h4 className="text-sm font-bold text-slate-900">
              มิติการประเมินที่ปรับแต่งได้ ({library?.dimensions.length ?? 0} มิติ)
            </h4>
            <div className="flex flex-wrap gap-2">
              {(library?.dimensions ?? []).map((d) => (
                <span
                  key={d.id}
                  title={d.description}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700"
                >
                  {d.nameTh ? `${d.nameTh} (${d.name})` : d.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Multi-Format Ingestion & Quarantine */}
      {subTab === "ingestion" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">นำเข้าชุดคำถามสัมภาษณ์ (CSV / JSON / JSONL)</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ตรวจสอบโครงสร้างอัตโนมัติ, จัดรูปแบบข้อความไทย-อังกฤษ (NFC), แยกแถวไม่ผ่านเข้า Quarantine และห้ามอนุมัติอัตโนมัติ
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={ingestFormat}
                onChange={(e) => setIngestFormat(e.target.value as "CSV" | "JSON" | "JSONL")}
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                <option value="CSV">CSV (UTF-8)</option>
                <option value="JSON">JSON Array</option>
                <option value="JSONL">JSONL (Line-delimited)</option>
              </select>
              <input
                value={ingestSourceName}
                onChange={(e) => setIngestSourceName(e.target.value)}
                placeholder="ชื่อแหล่งข้อมูลหรือไฟล์"
                className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <textarea
              rows={7}
              value={ingestContent}
              onChange={(e) => setIngestContent(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 font-mono text-[11px] bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            {canIngest && (
              <button
                type="button"
                disabled={busy === "ingest"}
                onClick={() => void handleIngest()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs disabled:opacity-50"
              >
                <UploadCloud className="w-4 h-4" />
                {busy === "ingest" ? "กำลังนำเข้า & ตรวจสอบ..." : "นำเข้าชุดข้อมูลและสแกนคำถามซ้ำ"}
              </button>
            )}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h4 className="text-sm font-bold text-slate-900">ประวัติการนำเข้า ({batches.length})</h4>
              {batches.length === 0 ? (
                <p className="text-xs text-slate-500">ยังไม่มีรอบการนำเข้า</p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {batches.map((b) => (
                    <div key={b.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-slate-800">{b.batchCode}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200">{b.status}</span>
                      </div>
                      <div className="text-[11px] text-slate-600">
                        รับเข้า {b.acceptedCount} • กักกัน {b.quarantinedCount} • แจ้งซ้ำ/เทมเพลต {b.duplicateFlaggedCount}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 space-y-3">
              <h4 className="text-sm font-bold text-amber-900">รายการกักกันที่ยังไม่ผ่านเกณฑ์ ({quarantine.length})</h4>
              {quarantine.length === 0 ? (
                <p className="text-xs text-amber-800">ไม่มีรายการค้างใน Quarantine</p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {quarantine.map((q) => (
                    <div key={q.id} className="rounded-xl border border-amber-200 bg-white p-3 text-xs space-y-1">
                      <div className="font-bold text-slate-800">แถวที่ #{q.rowIndex}</div>
                      <ul className="list-disc pl-4 text-[11px] text-rose-700">
                        {(q.validationErrorsJson || []).map((err, idx) => (
                          <li key={idx}>{err}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Multi-Stage Deduplication & Role-Masked Detection */}
      {subTab === "dedup" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">ตรวจคำถามซ้ำหลายระดับ &amp; เทมเพลตทั่วไป (Role-Masked Detection)</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ใช้ SHA-256 + Token Jaccard + TF-IDF Cosine + บริบทตำแหน่งงาน + ตัวจับคำถามเทมเพลตทั่วไป โดยส่งให้ผู้เชี่ยวชาญตัดสิน (ไม่ลบทิ้งอัตโนมัติ)
              </p>
            </div>
            {canManage && (
              <button
                type="button"
                disabled={busy === "dedup"}
                onClick={() => void handleDedupScan()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" />
                {busy === "dedup" ? "กำลังสแกน..." : "รันสแกน Deduplication ใหม่"}
              </button>
            )}
          </div>

          {dedupFindings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-10 text-center text-xs text-slate-500">
              ไม่พบคำถามซ้ำหรือเทมเพลตทั่วไปที่ค้างตรวจสอบ — กดปุ่ม <strong>รันสแกน Deduplication ใหม่</strong> เพื่อตรวจสอบคลังล่าสุด
            </div>
          ) : (
            <div className="space-y-2.5">
              {dedupFindings.map((f) => (
                <div key={f.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        {f.classification}
                      </span>
                      <span className="font-mono font-bold text-slate-800">{f.sourceQuestion?.questionId}</span>
                      <span className="text-[11px] text-slate-500">
                        Jaccard: {(f.lexicalScore * 100).toFixed(0)}% • TF-IDF: {(f.tfidfScore * 100).toFixed(0)}% • Role-Specificity: {(f.roleSpecificityScore * 100).toFixed(0)}%
                      </span>
                    </div>
                    <p className="font-semibold text-slate-800">{f.sourceQuestion?.questionText}</p>
                    <p className="text-[11px] text-slate-600">{f.rationale}</p>
                  </div>
                  {canReview && f.reviewStatus === "PENDING_REVIEW" && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busy === `dedup-${f.id}`}
                        onClick={() => void handleReviewDedup(f.id, "APPROVED")}
                        className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold"
                      >
                        ยืนยันว่าซ้ำ/เทมเพลต
                      </button>
                      <button
                        type="button"
                        disabled={busy === `dedup-${f.id}`}
                        onClick={() => void handleReviewDedup(f.id, "REJECTED")}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-bold"
                      >
                        ถือว่าไม่ซ้ำ (Unique)
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Coverage Analysis & Offline CSV Review */}
      {subTab === "coverage" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">คำถามทั้งหมด / Unique</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">
                {coverage?.totals.totalRecords ?? 0} <span className="text-sm font-semibold text-teal-600">/ {coverage?.totals.uniqueRecords ?? 0}</span>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">อนุมัติแล้ว / รอตรวจ</div>
              <div className="text-2xl font-extrabold text-emerald-700 mt-1">
                {coverage?.totals.approvedRecords ?? 0} <span className="text-sm font-semibold text-amber-600">/ {coverage?.totals.pendingRecords ?? 0}</span>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">มีแหล่งที่มา (Provenance)</div>
              <div className="text-2xl font-extrabold text-indigo-700 mt-1">
                {Math.round((coverage?.totals.provenanceRate ?? 0) * 100)}%
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">ช่องว่างที่ต้องปรับปรุง</div>
              <div className="text-2xl font-extrabold text-amber-700 mt-1">
                {coverage?.coverageGaps.length ?? 0}
              </div>
            </div>
          </div>

          {/* Actionable Coverage Gaps */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h4 className="text-sm font-bold text-slate-900">รายการช่องว่างความครอบคลุม (Actionable Coverage Gaps)</h4>
            {(coverage?.coverageGaps ?? []).length === 0 ? (
              <p className="text-xs text-emerald-700 font-semibold">ไม่พบช่องว่างสำคัญในชุดข้อมูล</p>
            ) : (
              <div className="space-y-2">
                {coverage?.coverageGaps.map((g, idx) => (
                  <div key={idx} className="rounded-xl border border-amber-200/80 bg-amber-50/40 px-4 py-2.5 text-xs flex items-start gap-2.5">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${g.severity === "HIGH" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800"}`}>
                      {g.severity}
                    </span>
                    <span className="text-slate-700">{g.message}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Offline CSV Review Export & Re-Import */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-teal-600" />
                  ส่งออก / นำเข้าผลตรวจทานผู้เชี่ยวชาญแบบ CSV (Offline SME Review)
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  ตรวจสอบความถูกต้องและบังคับ Separation of Duties (ผู้สร้างไม่สามารถอนุมัติรายการตัวเองได้) ก่อนอัปเดตฐานข้อมูล
                </p>
              </div>
              <button
                type="button"
                disabled={busy === "csv-export"}
                onClick={() => void handleDownloadReviewCsv()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold"
              >
                <Download className="w-3.5 h-3.5" />
                ดาวน์โหลด CSV สำหรับตรวจทาน
              </button>
            </div>
            {canReview && (
              <div className="space-y-2">
                <textarea
                  rows={3}
                  value={csvImportText}
                  onChange={(e) => setCsvImportText(e.target.value)}
                  placeholder="วางเนื้อหา CSV ที่ผู้เชี่ยวชาญกรอกช่อง decision (APPROVED / NEEDS_REVISION / REJECTED) และ reviewNotes แล้วที่นี่..."
                  className="w-full rounded-xl border border-slate-300 p-3 font-mono text-[11px]"
                />
                <button
                  type="button"
                  disabled={busy === "csv-import" || !csvImportText.trim()}
                  onClick={() => void handleImportReviewCsv()}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-50"
                >
                  นำเข้าผลตรวจ CSV (ตรวจสอบก่อนบันทึก)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: 5 Separated AI Export Profiles + Dataset Card */}
      {subTab === "ai_exports" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">ส่งออกชุดข้อมูล AI แยกตามวัตถุประสงค์ (5 Separated AI Export Profiles)</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ส่งออกเฉพาะรายการที่ผ่าน SME Approval + ตรวจกรอง PII 100% + สร้าง Dataset Card (Markdown/JSON) และ SHA-256 Checksum อัตโนมัติ
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {PROFILE_META.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setExportProfile(p.id)}
                  className={`text-left rounded-xl border p-3.5 transition ${
                    exportProfile === p.id
                      ? "border-teal-500 bg-teal-50/50 ring-2 ring-teal-500/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">{p.title}</div>
                  <p className="text-[11px] text-slate-500 mt-1">{p.desc}</p>
                </button>
              ))}
            </div>

            {canManage && (
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
                <input
                  value={exportVersion}
                  onChange={(e) => setExportVersion(e.target.value)}
                  placeholder="1.0.0"
                  className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono"
                />
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as "jsonl" | "json" | "csv")}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                >
                  <option value="jsonl">JSONL</option>
                  <option value="json">JSON</option>
                  <option value="csv">CSV</option>
                </select>
                {exportProfile === "FINE_TUNING" && (
                  <label className="inline-flex items-center gap-2 text-xs text-amber-800 font-semibold">
                    <input
                      type="checkbox"
                      checked={fineTuningConsent}
                      onChange={(e) => setFineTuningConsent(e.target.checked)}
                      className="rounded border-slate-300 text-teal-600"
                    />
                    ยืนยันสิทธิ์การใช้ข้อมูลสำหรับ Fine-Tuning ตามนโยบาย Governance
                  </label>
                )}
                <button
                  type="button"
                  disabled={busy === "ai-export"}
                  onClick={() => void handleAiExport()}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs disabled:opacity-50"
                >
                  <PackageCheck className="w-4 h-4" />
                  {busy === "ai-export" ? "กำลังส่งออก..." : `ส่งออก ${exportProfile}`}
                </button>
              </div>
            )}
          </div>

          {/* Exported AI Profiles List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h4 className="text-sm font-bold text-slate-900">ประวัติการส่งออก AI Profiles ({aiExports.length})</h4>
            {aiExports.length === 0 ? (
              <p className="text-xs text-slate-500">ยังไม่มีรายการส่งออก — อนุมัติรายการ DS03 ในโหมดแรกอย่างน้อย 1 รายการแล้วกดส่งออกได้เลย</p>
            ) : (
              <div className="space-y-2">
                {aiExports.map((ex) => (
                  <div key={ex.id} className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{ex.profile}</span>
                      <span className="ml-2 font-mono text-teal-700 font-bold">v{ex.exportVersion}</span>
                      <span className="ml-2 text-slate-500">({ex.recordCount} รายการ • {ex.format.toUpperCase()})</span>
                      <div className="font-mono text-[10px] text-slate-500 mt-0.5">SHA-256: {ex.checksumSha256}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setViewingCardMd(ex.datasetCardMd)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
                    >
                      <FileText className="w-3.5 h-3.5 text-teal-600" />
                      ดู Dataset Card
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {viewingCardMd && (
            <div className="rounded-2xl border border-slate-200 bg-slate-900 text-slate-100 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-teal-300">Dataset Card (Markdown)</span>
                <button type="button" onClick={() => setViewingCardMd(null)} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <pre className="text-xs font-mono whitespace-pre-wrap leading-relaxed">{viewingCardMd}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
