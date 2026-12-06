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
  FolderLock,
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
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (status === "APPROVED_FOR_FREEZE" || status === "VALIDATED") {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }
  return "bg-amber-50 text-amber-700 border-amber-200";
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
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FolderLock className="w-5 h-5 text-emerald-600" />
              เวอร์ชันชุดข้อมูลและการล็อกถาวร (Version Freeze)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              เวอร์ชันที่ Freeze แล้วจะถูกผนึกหลักฐานและไม่สามารถแก้ไขได้ เพื่อความน่าเชื่อถือในการเทรน AI
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
            {datasets.length} ชุดข้อมูล • {allVersions.length} เวอร์ชัน
          </span>
        </div>

        {allVersions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center space-y-1.5">
            <Lock className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">ยังไม่มีเวอร์ชันข้อมูลแท้ใน {track}</p>
            <p className="text-xs text-slate-500">
              เมื่อนำเข้าข้อมูลแท้จาก TPQI / ESCO / O*NET และสร้างเวอร์ชัน รายการจะปรากฏที่นี่โดยอัตโนมัติ
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {allVersions.map(({ datasetName, version }) => (
              <div
                key={version.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-emerald-200 transition flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{datasetName}</h4>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">{version.versionTag}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${versionStatusBadge(
                      version.status,
                      version.isFrozen,
                    )}`}
                  >
                    {version.isFrozen && <Lock className="w-3 h-3" />}
                    {version.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
                  <span>
                    {version.recordCount} รายการ
                    {version.frozenAt
                      ? ` • Freeze เมื่อ ${new Date(version.frozenAt).toLocaleDateString("th-TH")}`
                      : " • ยังไม่ Freeze"}
                  </span>

                  {version.isFrozen ? (
                    <button
                      type="button"
                      onClick={() => handleVerifyManifest(version.id)}
                      disabled={verifyingId !== null}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {verifyingId === version.id ? "กำลังตรวจสอบ..." : "ตรวจ Manifest"}
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400">Draft</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {verifyError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            {verifyError}
          </div>
        )}

        {/* Frozen Manifest & Quality Evidence Snapshot Viewer */}
        {manifestResult && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/80 pb-3">
              <div className="flex items-center gap-2">
                <FileCode2 className="w-5 h-5 text-emerald-700" />
                <h4 className="text-sm font-bold text-slate-900">
                  ผลการตรวจสอบ Frozen Manifest: {manifestResult.versionTag}
                </h4>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                  manifestResult.integrityVerified
                    ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                    : "bg-rose-100 text-rose-800 border-rose-300"
                }`}
              >
                {manifestResult.integrityVerified ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> ยืนยันความถูกต้องครบถ้วน (Verified)
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" /> พบความคลาดเคลื่อนของ Hash
                  </>
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-1.5">
                <div className="font-bold text-slate-800">ลายนิ้วมือดิจิทัล (Cryptographic Hash)</div>
                <div className="font-mono text-[11px] text-slate-600 break-all">
                  Manifest: {manifestResult.manifest.manifest_integrity_hash || manifestResult.storedHash || "-"}
                </div>
                <div className="font-mono text-[11px] text-slate-600 break-all">
                  Merkle: {manifestResult.manifest.content_merkle_sha256 || "-"}
                </div>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-1.5">
                <div className="font-bold text-slate-800">ข้อมูลการ Freeze และอ้างอิง Audit</div>
                <div className="text-slate-600">
                  นโยบาย: {manifestResult.manifest.governance_policy_applied || "-"}
                </div>
                <div className="text-slate-600">
                  เวลา Freeze: {manifestResult.manifest.timestamps?.frozen_at_utc || "-"}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                หลักฐานคุณภาพที่ผนึกไว้ในเวอร์ชันนี้ (Quality Evidence Snapshot)
              </div>
              {!manifestResult.manifest.quality_evidence_snapshot ? (
                <p className="text-xs text-slate-500">ไม่มีหลักฐานคุณภาพแนบในเวอร์ชันนี้</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {manifestResult.manifest.quality_evidence_snapshot.independent_readiness_decisions?.map((d) => (
                    <div key={d.readiness_evaluation_id} className="rounded-xl border border-slate-200 p-3 bg-slate-50">
                      <div className="font-bold text-[11px] text-slate-800">{d.intended_use}</div>
                      <div className="text-xs font-semibold text-indigo-700 mt-1">{d.decision_status}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Section 2: Governance Audit History */}
      <div className="space-y-3 border-t border-slate-200 pt-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ScrollText className="w-5 h-5 text-indigo-600" />
            ประวัติการดำเนินการธรรมาภิบาล (Audit Logs)
          </h3>
          <span className="text-xs text-slate-500">เฉพาะ Admin และ Auditor</span>
        </div>

        {!canViewAuditLogs ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600">
            บันทึก Governance Audit Logs จำกัดสิทธิ์เฉพาะบทบาท ADMIN และ AUDITOR เท่านั้น
          </div>
        ) : auditLogs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
            ยังไม่มีรายการ Audit Logs
          </div>
        ) : (
          <div className="space-y-2">
            {auditLogs.slice(0, 15).map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50 transition"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold text-[11px]">
                    {log.action}
                  </span>
                  <span className="font-medium text-slate-800">{log.entityName}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-600">
                    {log.user?.email || log.userId || "system"}
                    {log.user?.role ? ` (${log.user.role})` : ""}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(log.createdAt).toLocaleString("th-TH")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
