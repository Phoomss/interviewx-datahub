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

function badgeClass(status?: string): string {
  const s = (status || "").toUpperCase();
  if (s === "APPROVED" || s === "PASS" || s === "READY") {
    return "bg-emerald-100 text-emerald-800 border-emerald-200";
  }
  if (s === "PENDING_REVIEW" || s === "IN_REVIEW" || s === "NEEDS_REVISION" || s.includes("INSUFFICIENT")) {
    return "bg-amber-100 text-amber-800 border-amber-200";
  }
  if (s === "REJECTED" || s === "FAIL" || s === "OVERRIDDEN") {
    return "bg-rose-100 text-rose-800 border-rose-200";
  }
  return "bg-slate-100 text-slate-700 border-slate-200";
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
    ? ["IN_REVIEW", "APPROVED", "REJECTED", "NEEDS_REVISION", "OVERRIDDEN"]
    : ["IN_REVIEW", "APPROVED", "REJECTED", "NEEDS_REVISION"];

  const handleAssignReviewer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!reviewerUserId.trim() || assignmentNotes.trim().length < 5) {
      setFeedback({ type: "err", text: "กรุณาระบุ Reviewer User ID และหมายเหตุอย่างน้อย 5 ตัวอักษร" });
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
      setFeedback({ type: "ok", text: "มอบหมายผู้ตรวจสอบเรียบร้อยแล้ว (Backend RBAC verified)" });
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
      setFeedback({ type: "err", text: "กรุณากรอกความเห็นการตรวจสอบอย่างน้อย 5 ตัวอักษร" });
      return;
    }
    if (requiresRejectionReason && rejectionReason.trim().length < 5) {
      setFeedback({
        type: "err",
        text: `สถานะ ${newState} จำเป็นต้องระบุเหตุผลประกอบอย่างน้อย 5 ตัวอักษร`,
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
        text: `บันทึกผลการตรวจสอบสถานะ ${newState} ลงประวัติ Append-Only เรียบร้อยแล้ว`,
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

  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-5 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-indigo-100 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <FileSearch className="w-4 h-4 text-indigo-700" />
            <h4 className="text-sm font-bold text-slate-900">
              Assessment Detail &amp; Human Review Workflow
            </h4>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${badgeClass(
                assessment.reviewWorkflowState,
              )}`}
            >
              {assessment.reviewWorkflowState}
            </span>
            {assessment.isAdminOverride && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-800 border border-rose-200">
                ADMIN OVERRIDE
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 mt-1 font-mono">
            ID: {assessment.id} • Policy: {assessment.policyVersion} • Status: {assessment.assessmentStatus} •
            Records: {assessment.totalRecordsEvaluated}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Assigned Reviewer:{" "}
            <span className="font-mono text-slate-700">
              {assessment.assignedReviewer?.email || assessment.assignedReviewerId || "ยังไม่ได้มอบหมาย"}
            </span>
            {currentUserId && assessment.assignedReviewerId === currentUserId ? " (คุณคือผู้ได้รับมอบหมาย)" : ""}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-lg px-3.5 py-2.5 text-xs border ${
            feedback.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* 9-Dimension Breakdown */}
      {dimensions.length > 0 && (
        <div className="space-y-2">
          <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
            9-Dimension Quality Breakdown
          </h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {dimensions.map((d, idx) => (
              <div key={idx} className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800">{d.dimension}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${badgeClass(d.status)}`}>
                    {d.status}
                  </span>
                </div>
                {d.summary && <p className="text-[11px] text-slate-500 mt-1">{d.summary}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Blocking Issues */}
      {blockingIssues.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-1.5">
          <div className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            Blocking Issues ({blockingIssues.length})
          </div>
          <ul className="space-y-1 text-xs text-amber-800 list-disc pl-4">
            {blockingIssues.map((issue, idx) => (
              <li key={idx}>
                {typeof issue === "string" ? issue : issue.message || issue.code || JSON.stringify(issue)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Forms Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* ADMIN-Only Reviewer Assignment */}
        {isAdmin && (
          <form onSubmit={handleAssignReviewer} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <UserCheck className="w-4 h-4 text-indigo-600" />
              ADMIN: มอบหมายผู้ตรวจสอบตาม Track ({assessment.track})
            </div>
            <p className="text-[11px] text-slate-500">
              ระบบ Backend จะตรวจสอบสิทธิ์ของผู้รับมอบหมาย (Track A: ANNOTATOR/ML_ENGINEER/ADMIN, Track B:
              RESEARCHER/ADMIN)
            </p>
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">Reviewer User ID</label>
              <input
                type="text"
                value={reviewerUserId}
                onChange={(e) => setReviewerUserId(e.target.value)}
                placeholder="UUID ของผู้ตรวจสอบในระบบ"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">Assignment Notes</label>
              <input
                type="text"
                value={assignmentNotes}
                onChange={(e) => setAssignmentNotes(e.target.value)}
                placeholder="ระบุหมายเหตุการมอบหมาย (อย่างน้อย 5 ตัวอักษร)"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={assignBusy}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {assignBusy ? "กำลังมอบหมาย..." : "มอบหมายผู้ตรวจสอบ"}
            </button>
          </form>
        )}

        {/* Human Review Decision Form */}
        {isTrackEligibleReviewer ? (
          <form onSubmit={handleSubmitReview} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              บันทึกผลการตรวจสอบโดยมนุษย์ (Human Review Decision)
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">Target Workflow State</label>
              <select
                value={newState}
                onChange={(e) => setNewState(e.target.value as HumanReviewWorkflowState)}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {availableStates.map((st) => (
                  <option key={st} value={st}>
                    {st === "OVERRIDDEN" ? "OVERRIDDEN (ADMIN ONLY)" : st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">Review Comments</label>
              <textarea
                rows={2}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="สรุปผลการตรวจสอบหลักฐาน Stage 2–5 (อย่างน้อย 5 ตัวอักษร)"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            {requiresRejectionReason && (
              <div>
                <label className="block text-[11px] font-semibold text-rose-700 mb-1">
                  Mandatory Reason ({newState})
                </label>
                <input
                  type="text"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="ระบุเหตุผลในการปฏิเสธ / ขอแก้ไข / Override"
                  className="w-full rounded-lg border border-rose-300 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={reviewBusy}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {reviewBusy ? "กำลังบันทึก..." : "ยืนยันผลการตรวจสอบ"}
            </button>
          </form>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-800">โหมดอ่านอย่างเดียว (Read-Only)</p>
              <p className="mt-0.5">
                บทบาท {role} ไม่สามารถเปลี่ยนสถานะการอนุมัติของ Assessment นี้ได้ (Backend RBAC บังคับใช้ทุกคำขอ)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Append-Only Review History Timeline */}
      <div className="space-y-2">
        <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
          <History className="w-3.5 h-3.5 text-indigo-600" />
          Append-Only Review History ({history.length})
        </h5>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500 bg-white rounded-lg border border-dashed border-slate-200 p-3">
            ยังไม่มีประวัติการเปลี่ยนสถานะการตรวจสอบ
          </p>
        ) : (
          <div className="space-y-2">
            {history.map((entry) => (
              <div
                key={entry.id}
                className="rounded-lg border border-slate-200 bg-white p-3 text-xs flex flex-col gap-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-800">
                      {entry.previousState} → {entry.newState}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium">
                      {entry.actorRole}
                    </span>
                    {entry.isAdminOverride && (
                      <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-semibold">
                        OVERRIDE
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(entry.createdAt).toLocaleString("th-TH")}
                  </span>
                </div>
                <p className="text-slate-700">{entry.comments}</p>
                {entry.rejectionReason && (
                  <p className="text-rose-700 flex items-center gap-1">
                    <XCircle className="w-3 h-3 shrink-0" />
                    Reason: {entry.rejectionReason}
                  </p>
                )}
                <p className="text-[11px] text-slate-400 font-mono">
                  Actor: {entry.actor?.email || entry.actorId}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
