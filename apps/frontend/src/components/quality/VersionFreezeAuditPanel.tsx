"use client";

import React, { useState } from "react";
import {
  Lock,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileCode2,
  ScrollText,
  Clock,
  Eye,
} from "lucide-react";
import { UserRole } from "@/context/RoleContext";
import {
  AuthenticDatasetSummary,
  AuthenticDatasetVersionSummary,
  FrozenManifestVerificationResponse,
  GovernanceAuditLogEntry,
  getAndVerifyFrozenManifest,
} from "@/lib/quality-api";

interface VersionFreezeAuditPanelProps {
  datasets: AuthenticDatasetSummary[];
  auditLogs: GovernanceAuditLogEntry[];
  role: UserRole;
  track: string;
}

function versionStatusBadge(status: string, isFrozen: boolean): string {
  if (isFrozen || status === "FROZEN") {
    return "bg-emerald-100 text-emerald-800 border-emerald-200";
  }
  if (status === "APPROVED_FOR_FREEZE" || status === "VALIDATED") {
    return "bg-blue-100 text-blue-800 border-blue-200";
  }
  return "bg-amber-100 text-amber-800 border-amber-200";
}

export default function VersionFreezeAuditPanel({
  datasets,
  auditLogs,
  role,
  track,
}: VersionFreezeAuditPanelProps) {
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [manifestResult, setManifestResult] = useState<FrozenManifestVerificationResponse | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const allVersions: Array<{ datasetName: string; datasetSlug: string; version: AuthenticDatasetVersionSummary }> =
    datasets.flatMap((ds) =>
      (ds.versions || []).map((v) => ({
        datasetName: ds.name,
        datasetSlug: ds.slug,
        version: v,
      })),
    );

  const handleVerifyManifest = async (versionId: string) => {
    setVerifyingId(versionId);
    setVerifyError(null);
    setManifestResult(null);
    try {
      const res = await getAndVerifyFrozenManifest(versionId);
      setManifestResult(res);
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : "ไม่สามารถตรวจสอบ Frozen Manifest ได้");
    } finally {
      setVerifyingId(null);
    }
  };

  const canViewAuditLogs = role === "ADMIN" || role === "AUDITOR";

  return (
    <div className="space-y-6">
      {/* Section 1: Dataset Versions & Freeze Lifecycle */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-700" />
              M4 Dataset Versions &amp; Immutable Freeze History ({track})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              แสดงสถานะเวอร์ชันแบบอ่านอย่างเดียว (Frozen versions ไม่สามารถแก้ไขได้ตาม M4 Immutability Policy)
            </p>
          </div>
          <span className="text-xs text-slate-500">
            Datasets: {datasets.length} • Versions: {allVersions.length}
          </span>
        </div>

        {allVersions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
            ยังไม่มี Authentic Dataset Versions ใน {track}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-medium">Dataset / Version</th>
                  <th className="py-2 px-3 font-medium">Lifecycle State</th>
                  <th className="py-2 px-3 font-medium">Records</th>
                  <th className="py-2 px-3 font-medium">Frozen At / Actor</th>
                  <th className="py-2 pl-3 font-medium text-right">Manifest Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allVersions.map(({ datasetName, version }) => (
                  <tr key={version.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-slate-800">{datasetName}</div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {version.versionTag} ({version.id.slice(0, 8)})
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${versionStatusBadge(
                          version.status,
                          version.isFrozen,
                        )}`}
                      >
                        {version.isFrozen && <Lock className="w-3 h-3" />}
                        {version.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {version.recordCount} (Q: {version.quarantinedRecordCount})
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">
                      {version.frozenAt ? (
                        <div>
                          <div>{new Date(version.frozenAt).toLocaleString("th-TH")}</div>
                          <div className="font-mono text-[10px]">
                            By: {version.frozenById ? version.frozenById.slice(0, 12) : "-"}
                          </div>
                        </div>
                      ) : (
                        <span>ยังไม่ Freeze</span>
                      )}
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      {version.isFrozen ? (
                        <button
                          type="button"
                          onClick={() => handleVerifyManifest(version.id)}
                          disabled={verifyingId !== null}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50"
                        >
                          <Eye className="w-3 h-3" />
                          {verifyingId === version.id ? "กำลังตรวจสอบ..." : "ตรวจ Manifest & Integrity"}
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Draft / Unfrozen</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {verifyError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
            {verifyError}
          </div>
        )}

        {/* Frozen Manifest & Quality Evidence Snapshot Viewer */}
        {manifestResult && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 pb-3">
              <div className="flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-emerald-700" />
                <h4 className="text-sm font-bold text-slate-900">
                  Frozen Manifest Verification: {manifestResult.versionTag}
                </h4>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                  manifestResult.integrityVerified
                    ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                    : "bg-rose-100 text-rose-800 border-rose-300"
                }`}
              >
                {manifestResult.integrityVerified ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> INTEGRITY VERIFIED
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5" /> INTEGRITY MISMATCH
                  </>
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                <div className="font-semibold text-slate-800">Cryptographic Integrity</div>
                <div className="font-mono text-[11px] text-slate-600 break-all">
                  Manifest Hash: {manifestResult.manifest.manifest_integrity_hash || manifestResult.storedHash || "-"}
                </div>
                <div className="font-mono text-[11px] text-slate-600 break-all">
                  Merkle SHA-256: {manifestResult.manifest.content_merkle_sha256 || "-"}
                </div>
                <div className="text-[11px] text-slate-500">
                  Policy: {manifestResult.manifest.governance_policy_applied || "-"}
                </div>
              </div>

              <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                <div className="font-semibold text-slate-800">Freeze &amp; Audit References</div>
                <div className="font-mono text-[11px] text-slate-600">
                  Frozen By: {manifestResult.manifest.approval_and_audit_references?.frozen_by_user_id || "-"}
                </div>
                <div className="font-mono text-[11px] text-slate-600">
                  Freeze Audit ID: {manifestResult.manifest.approval_and_audit_references?.freeze_audit_log_id || "-"}
                </div>
                <div className="text-[11px] text-slate-500">
                  Frozen At: {manifestResult.manifest.timestamps?.frozen_at_utc || "-"}
                </div>
              </div>
            </div>

            {/* Sealed Stage 7 Quality Evidence Snapshot */}
            <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                Sealed Quality Evidence Snapshot (Immutable inside manifest_snapshot_json)
              </div>
              {!manifestResult.manifest.quality_evidence_snapshot ? (
                <p className="text-xs text-slate-500">
                  เวอร์ชันนี้ถูก Freeze โดยไม่มี quality_evidence_snapshot แนบมาด้วย
                </p>
              ) : (
                <div className="space-y-2 text-xs">
                  <div className="flex flex-wrap gap-3 text-slate-700">
                    <span>
                      Central Assessment:{" "}
                      <strong className="font-mono">
                        {manifestResult.manifest.quality_evidence_snapshot.central_quality_assessment_id || "None"}
                      </strong>
                    </span>
                    <span>
                      Policy: {manifestResult.manifest.quality_evidence_snapshot.quality_policy_version || "-"}
                    </span>
                    <span>
                      Review State: {manifestResult.manifest.quality_evidence_snapshot.review_workflow_state || "-"}
                    </span>
                  </div>

                  {manifestResult.manifest.quality_evidence_snapshot.independent_readiness_decisions?.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
                      {manifestResult.manifest.quality_evidence_snapshot.independent_readiness_decisions.map((d) => (
                        <div key={d.readiness_evaluation_id} className="rounded border border-slate-200 p-2 bg-slate-50">
                          <div className="font-semibold text-[11px] text-slate-800">{d.intended_use}</div>
                          <div className="text-[11px] font-medium text-indigo-700 mt-0.5">{d.decision_status}</div>
                          <div className="font-mono text-[10px] text-slate-400 mt-0.5">
                            {d.reproducibility_hash.slice(0, 12)}...
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Section 2: Governance Audit History (ADMIN & AUDITOR) */}
      <div className="space-y-3 border-t border-slate-200 pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-indigo-600" />
            Governance Audit History &amp; Actor Trail
          </h3>
          <span className="text-xs text-slate-500">ADMIN &amp; AUDITOR Read-Only Feed</span>
        </div>

        {!canViewAuditLogs ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
            บันทึก Governance Audit Logs จำกัดสิทธิ์การเข้าถึงเฉพาะ ADMIN และ AUDITOR เท่านั้น (Backend RBAC Enforced)
          </div>
        ) : auditLogs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
            ยังไม่มีรายการ Governance Audit Logs
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-medium">Action</th>
                  <th className="py-2 px-3 font-medium">Entity</th>
                  <th className="py-2 px-3 font-medium">Actor</th>
                  <th className="py-2 pl-3 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.slice(0, 20).map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-2 pr-3 font-semibold text-slate-800">{log.action}</td>
                    <td className="py-2 px-3 font-mono text-[11px] text-slate-600">
                      {log.entityName}
                      {log.entityId ? `:${log.entityId.slice(0, 8)}` : ""}
                    </td>
                    <td className="py-2 px-3 text-slate-600">
                      {log.user?.email || log.userId || "system"}
                      {log.user?.role ? ` (${log.user.role})` : ""}
                    </td>
                    <td className="py-2 pl-3 text-slate-500 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(log.createdAt).toLocaleString("th-TH")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
