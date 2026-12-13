"use client";

import React, { useState } from "react";
import {
  UserCheck,
  History,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  FileSearch,
  Sparkles,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { UserRole } from "@/context/RoleContext";
import {
  HumanReviewWorkflowState,
  QualityAssessmentRecord,
  assignQualityReviewer,
  submitQualityReviewDecision,
} from "@/lib/quality-api";

interface AssessmentReviewPanelProps {
  assessment: QualityAssessmentRecord;
  role: UserRole;
  currentUserId?: string;
  onUpdated: (updated: QualityAssessmentRecord) => void;
}

const STATE_LABELS: Record<HumanReviewWorkflowState, { th: string; desc: string; tone: string }> = {
  PENDING_REVIEW: {
    th: "รอตรวจสอบ",
    desc: "รอผู้ตรวจสอบรับเรื่อง",
    tone: "bg-amber-50 text-amber-800 border-amber-200",
  },
  IN_REVIEW: {
    th: "กำลังตรวจสอบ",
    desc: "รับเรื่องและกำลังตรวจหลักฐาน",
    tone: "bg-blue-50 text-blue-800 border-blue-200",
  },
  APPROVED: {
    th: "อนุมัติผ่าน",
    desc: "หลักฐานคุณภาพครบถ้วน",
    tone: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  NEEDS_REVISION: {
    th: "ขอแก้ไขเพิ่มเติม",
    desc: "ต้องปรับปรุงหรือเพิ่มข้อมูล",
    tone: "bg-amber-50 text-amber-800 border-amber-200",
  },
  REJECTED: {
    th: "ไม่ผ่านการตรวจ",
    desc: "ปฏิเสธพร้อมระบุเหตุผล",
    tone: "bg-rose-50 text-rose-800 border-rose-200",
  },
  OVERRIDDEN: {
    th: "Admin Override",
    desc: "อนุมัติ/แก้ไขโดยผู้ดูแลระบบ",
    tone: "bg-purple-50 text-purple-800 border-purple-200",
  },
};

function badgeClass(status?: string): string {
  const s = (status || "").toUpperCase();
  if (s === "APPROVED" || s === "PASS" || s === "READY") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (
    s === "PENDING_REVIEW" ||
    s === "IN_REVIEW" ||
    s === "NEEDS_REVISION" ||
    s.includes("INSUFFICIENT") ||
    s.includes("PENDING")
  ) {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  if (s === "REJECTED" || s === "FAIL" || s === "OVERRIDDEN") {
    return "bg-rose-50 text-rose-700 border-rose-200";
  }
  return "bg-slate-100 text-slate-700 border-slate-200";
}

function dotClass(status?: string): string {
  const s = (status || "").toUpperCase();
  if (s === "APPROVED" || s === "PASS" || s === "READY") return "bg-emerald-500";
  if (s === "REJECTED" || s === "FAIL" || s === "OVERRIDDEN") return "bg-rose-500";
  return "bg-amber-500";
}

export default function AssessmentReviewPanel({
  assessment,
  role,
  currentUserId,
  onUpdated,
}: AssessmentReviewPanelProps) {
  const [reviewerUserId, setReviewerUserId] = useState(assessment.assignedReviewerId || "");
  const [assignmentNotes, setAssignmentNotes] = useState("");
  const [assignBusy, setAssignBusy] = useState(false);

  const [newState, setNewState] = useState<HumanReviewWorkflowState>("IN_REVIEW");
  const [comments, setComments] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);

  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const isAdmin = role === "ADMIN";
  const isTrackEligibleReviewer =
    isAdmin ||
    (assessment.track === "TRACK_A_COMMERCIAL" && (role === "ANNOTATOR" || role === "ML_ENGINEER")) ||
    (assessment.track === "TRACK_B_RESEARCH_ONLY" && role === "RESEARCHER");

  const requiresRejectionReason =
    newState === "REJECTED" || newState === "NEEDS_REVISION" || newState === "OVERRIDDEN";

  const availableStates: HumanReviewWorkflowState[] = isAdmin
    ? ["IN_REVIEW", "APPROVED", "NEEDS_REVISION", "REJECTED", "OVERRIDDEN"]
    : ["IN_REVIEW", "APPROVED", "NEEDS_REVISION", "REJECTED"];

  const handleAssignReviewer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!reviewerUserId.trim() || assignmentNotes.trim().length < 5) {
      setFeedback({ type: "err", text: "กรุณาระบุรหัสผู้ตรวจสอบ (User ID) และหมายเหตุอย่างน้อย 5 ตัวอักษร" });
      return;
    }
    setAssignBusy(true);
    try {
      const updated = await assignQualityReviewer(
        assessment.id,
        reviewerUserId.trim(),
        assignmentNotes.trim(),
      );
      setAssignmentNotes("");
      setFeedback({ type: "ok", text: "มอบหมายผู้ตรวจสอบเรียบร้อยแล้ว" });
      onUpdated(updated);
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "มอบหมายผู้ตรวจสอบไม่สำเร็จ",
      });
    } finally {
      setAssignBusy(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (comments.trim().length < 5) {
      setFeedback({ type: "err", text: "กรุณาพิมพ์ความเห็นประกอบอย่างน้อย 5 ตัวอักษร" });
      return;
    }
    if (requiresRejectionReason && rejectionReason.trim().length < 5) {
      setFeedback({
        type: "err",
        text: `สถานะ ${STATE_LABELS[newState].th} จำเป็นต้องระบุเหตุผลอย่างน้อย 5 ตัวอักษร`,
      });
      return;
    }
    setReviewBusy(true);
    try {
      const res = await submitQualityReviewDecision(assessment.id, {
        newState,
        comments: comments.trim(),
        rejectionReason: requiresRejectionReason ? rejectionReason.trim() : undefined,
      });
      setComments("");
      setRejectionReason("");
      setFeedback({
        type: "ok",
        text: `บันทึกผล "${STATE_LABELS[newState].th}" ลงประวัติการตรวจเรียบร้อยแล้ว`,
      });
      onUpdated({
        ...res.assessment,
        reviewHistory: [...(assessment.reviewHistory || []), res.historyEntry],
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "บันทึกผลการตรวจสอบไม่สำเร็จ",
      });
    } finally {
      setReviewBusy(false);
    }
  };

  const dimensions = Array.isArray(assessment.dimensionResultsJson)
    ? assessment.dimensionResultsJson
    : [];
  const blockingIssues = Array.isArray(assessment.blockingIssuesJson)
    ? assessment.blockingIssuesJson
    : [];
  const history = Array.isArray(assessment.reviewHistory) ? assessment.reviewHistory : [];
  const currentMeta = STATE_LABELS[assessment.reviewWorkflowState] || STATE_LABELS.PENDING_REVIEW;

  return (
    <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/50 via-white to-slate-50 p-6 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200/80 pb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <FileSearch className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-base font-bold text-slate-900">รายละเอียดการประเมิน &amp; การตรวจสอบโดยมนุษย์</h4>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${currentMeta.tone}`}>
                {currentMeta.th} ({assessment.reviewWorkflowState})
              </span>
              {assessment.isAdminOverride && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                  Admin Override
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
              <span>
                ผู้ได้รับมอบหมาย:{" "}
                <strong className="text-slate-800">
                  {assessment.assignedReviewer?.email ||
                    (assessment.assignedReviewerId ? `${assessment.assignedReviewerId.slice(0, 12)}...` : "ยังไม่ได้มอบหมาย")}
                </strong>
                {currentUserId && assessment.assignedReviewerId === currentUserId ? " (คุณ)" : ""}
              </span>
              <span>•</span>
              <span>ข้อมูลที่ตรวจ: {assessment.totalRecordsEvaluated} รายการ</span>
              <span>•</span>
              <span>นโยบาย: {assessment.policyVersion}</span>
            </div>
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-sm border flex items-center gap-2 ${
            feedback.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Blocking Issues */}
      {blockingIssues.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 space-y-2">
          <div className="text-xs font-bold text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            ประเด็นที่ต้องแก้ไขก่อนอนุมัติ ({blockingIssues.length} รายการ)
          </div>
          <ul className="space-y-1.5 text-xs text-amber-900 list-disc pl-5">
            {blockingIssues.map((issue, idx) => (
              <li key={idx}>
                {typeof issue === "string" ? issue : issue.message || issue.code || JSON.stringify(issue)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 9-Dimension Breakdown */}
      {dimensions.length > 0 && (
        <div className="space-y-2.5">
          <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            ผลการตรวจแยก 9 มิติคุณภาพ
          </h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {dimensions.map((d, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs hover:border-indigo-200 transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${dotClass(d.status)}`} />
                    <span className="text-xs font-semibold text-slate-800 truncate">{d.dimension}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${badgeClass(
                      d.status,
                    )}`}
                  >
                    {d.status}
                  </span>
                </div>
                {d.summary && <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{d.summary}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* ADMIN Reviewer Assignment */}
        {isAdmin && (
          <form
            onSubmit={handleAssignReviewer}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <h5 className="text-sm font-bold text-slate-900">มอบหมายผู้ตรวจสอบ (สำหรับ Admin)</h5>
                <p className="text-xs text-slate-500">
                  {assessment.track === "TRACK_A_COMMERCIAL"
                    ? "Track A: มอบหมายได้เฉพาะ ANNOTATOR, ML_ENGINEER หรือ ADMIN"
                    : "Track B: มอบหมายได้เฉพาะ RESEARCHER หรือ ADMIN"}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  รหัสผู้ตรวจสอบ (Reviewer User ID)
                </label>
                <input
                  type="text"
                  value={reviewerUserId}
                  onChange={(e) => setReviewerUserId(e.target.value)}
                  placeholder="วาง UUID ของผู้ตรวจสอบ"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">หมายเหตุการมอบหมาย</label>
                <input
                  type="text"
                  value={assignmentNotes}
                  onChange={(e) => setAssignmentNotes(e.target.value)}
                  placeholder="เช่น มอบหมายตรวจความถูกต้องภาษาและความหลากหลาย"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={assignBusy}
              className="w-full py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition shadow-xs"
            >
              {assignBusy ? "กำลังบันทึกการมอบหมาย..." : "ยืนยันการมอบหมายผู้ตรวจสอบ"}
            </button>
          </form>
        )}

        {/* Human Review Decision Card */}
        {isTrackEligibleReviewer ? (
          <form
            onSubmit={handleSubmitReview}
            className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4 ${
              !isAdmin ? "lg:col-span-2" : ""
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h5 className="text-sm font-bold text-slate-900">บันทึกผลการตรวจสอบ</h5>
                <p className="text-xs text-slate-500">เลือกสถานะที่ต้องการและพิมพ์สรุปผลการตรวจ</p>
              </div>
            </div>

            {/* Friendly Pill Buttons for Decision */}
            <div className="flex flex-wrap gap-2">
              {availableStates.map((st) => {
                const selected = newState === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setNewState(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      selected
                        ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {STATE_LABELS[st].th}
                  </button>
                );
              })}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ความเห็นการตรวจสอบ</label>
                <textarea
                  rows={2}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="สรุปผลการตรวจหลักฐาน Stage 2–5..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {requiresRejectionReason && (
                <div>
                  <label className="block text-xs font-semibold text-rose-700 mb-1">
                    เหตุผลประกอบ (จำเป็นสำหรับ {STATE_LABELS[newState].th})
                  </label>
                  <input
                    type="text"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="ระบุเหตุผลให้ชัดเจนเพื่อบันทึกในประวัติถาวร"
                    className="w-full rounded-xl border border-rose-300 bg-rose-50/40 px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={reviewBusy}
              className="w-full py-2.5 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 transition shadow-xs"
            >
              {reviewBusy ? "กำลังบันทึกผล..." : `ยืนยันสถานะ: ${STATE_LABELS[newState].th}`}
            </button>
          </form>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900">โหมดดูข้อมูลอย่างเดียว</p>
              <p className="mt-1 leading-relaxed">
                บทบาทปัจจุบัน ({role}) สามารถตรวจสอบรายละเอียดและประวัติได้ แต่ไม่สามารถเปลี่ยนสถานะอนุมัติได้
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Append-Only Review History Timeline */}
      <div className="space-y-3">
        <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
          <History className="w-3.5 h-3.5 text-indigo-600" />
          ประวัติการตรวจสอบถาวร ({history.length} รายการ)
        </h5>
        {history.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white p-5 text-center text-xs text-slate-500 flex flex-col items-center gap-1.5">
            <RotateCcw className="w-4 h-4 text-slate-400" />
            <span>ยังไม่มีประวัติการเปลี่ยนสถานะ</span>
          </div>
        ) : (
          <div className="space-y-2.5 border-l-2 border-indigo-200 pl-4 ml-1.5">
            {history.map((entry) => (
              <div
                key={entry.id}
                className="relative rounded-xl border border-slate-200 bg-white p-3.5 text-xs shadow-2xs space-y-1.5"
              >
                <span
                  className={`absolute -left-[22px] top-4 w-2.5 h-2.5 rounded-full ring-4 ring-white ${dotClass(
                    entry.newState,
                  )}`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">
                      {STATE_LABELS[entry.previousState]?.th || entry.previousState} →{" "}
                      {STATE_LABELS[entry.newState]?.th || entry.newState}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold">
                      {entry.actorRole}
                    </span>
                    {entry.isAdminOverride && (
                      <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-semibold">
                        Admin Override
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(entry.createdAt).toLocaleString("th-TH")}
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed">{entry.comments}</p>
                {entry.rejectionReason && (
                  <p className="text-rose-700 bg-rose-50 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                    <XCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>เหตุผล: {entry.rejectionReason}</span>
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
