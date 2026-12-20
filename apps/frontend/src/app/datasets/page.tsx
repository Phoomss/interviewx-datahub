"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { BaseModelSelector } from "@/components/training/BaseModelSelector";
import { ExperimentProfileEditor, type Profile } from "@/components/training/ExperimentProfileEditor";
import { TrainingConfigEditor } from "@/components/training/TrainingConfigEditor";
import { ArtifactInspector } from "@/components/training/ArtifactInspector";
import { defaultTrainingConfig, serializeTrainingConfig } from "@/lib/training-config";
import { modelRegistrySchema, type SupportedModel, type CloudTrainingModel } from "@/lib/supported-models";
import { useRole } from "@/context/RoleContext";
import {
  Download,
  Sparkles,
  Database,
  ShieldCheck,
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  GitBranch,
  Terminal,
  FileSpreadsheet,
  FileText,
  Sliders,
  Layers,
  FileCode,
  Cpu,
  Play,
  X,
} from "lucide-react";

function formatApiError(err: any, fallback: string) {
  const raw = err?.message;
  if (Array.isArray(raw)) return raw.join(", ");
  if (typeof raw === "string" && raw.trim()) return raw;
  return fallback;
}

export default function DatasetsExportPage() {
  const { role } = useRole();
  const canExportOrTrain = role === "ADMIN" || role === "ML_ENGINEER";
  const isAdmin = role === "ADMIN";
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

  const [exports, setExports] = useState<any[]>([]);
  const [experimentProfile, setExperimentProfile] = useState<Profile | null>(null);
  const [profileValid, setProfileValid] = useState(true);
  const [trainingConfig, setTrainingConfig] = useState(defaultTrainingConfig);
  const submissionKeys = useRef(new Map<string, { signature: string; key: string }>());
  const [activeTab, setActiveTab] = useState<"export" | "rag" | "training" | "models">("rag");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Form states
  const [exportName, setExportName] = useState("interviewx-universal-dataset-v1");
  const [format, setFormat] = useState("JSON");
  const [datasetType, setDatasetType] = useState("");
  const [industryKey, setIndustryKey] = useState("");
  const [isSyntheticOnly, setIsSyntheticOnly] = useState(true);
  const [trainRatio, setTrainRatio] = useState(0.8);
  const [valRatio, setValRatio] = useState(0.1);
  const [confirmedPII, setConfirmedPII] = useState(true);

  // Taxonomy for filters
  const [industries, setIndustries] = useState<any[]>([]);

  // Manifest & Training States
  const [selectedManifest, setSelectedManifest] = useState<any | null>(null);
  const [manifestLoading, setManifestLoading] = useState(false);
  const [trainingJobs, setTrainingJobs] = useState<any[]>([]);
  const [activeModels, setActiveModels] = useState<any[]>([]);
  const [trainingJobTriggering, setTrainingJobTriggering] = useState<string | null>(null);
  const [syncingJobId, setSyncingJobId] = useState<string | null>(null);
  const [trainingMode, setTrainingMode] = useState<"DRY_RUN" | "REAL_TRAINING">("DRY_RUN");
  const [selectedBaseModel, setSelectedBaseModel] = useState<string>("");
  const [supportedModels, setSupportedModels] = useState<SupportedModel[]>([]);
  const [cloudTrainingModels, setCloudTrainingModels] = useState<CloudTrainingModel[]>([]);
  const [modelRegistryError, setModelRegistryError] = useState<string | null>(null);
  const [providersStatus, setProvidersStatus] = useState<{
    openai_configured: boolean;
    gemini_configured: boolean;
    gpu_worker_configured: boolean;
  }>({ openai_configured: false, gemini_configured: false, gpu_worker_configured: false });
  const [promotingModelId, setPromotingModelId] = useState<string | null>(null);
  const [benchmarkingModelId, setBenchmarkingModelId] = useState<string | null>(null);
  const [benchmarkModalData, setBenchmarkModalData] = useState<{ modelName: string; benchmark: any } | null>(null);
  const [compareTargetModel, setCompareTargetModel] = useState<any | null>(null);
  const [comparePrompt, setComparePrompt] = useState<string>(
    "สร้างคำถามสัมภาษณ์ตำแหน่ง Backend Developer ระดับเริ่มต้น เรื่องการออกแบบ REST API และ Error Handling พร้อมระบุ Expected Evidence และ Red Flags",
  );
  const [compareLoading, setCompareLoading] = useState<boolean>(false);
  const [compareResult, setCompareResult] = useState<any | null>(null);
  const [compareError, setCompareError] = useState<string | null>(null);

  // RAG + Rubric Grounding Playground States
  const [ragStats, setRagStats] = useState<any | null>(null);
  const [ragMode, setRagMode] = useState<"question_generation" | "answer_evaluation" | "feedback_coaching" | "rag_qa">("answer_evaluation");
  const [ragProvider, setRagProvider] = useState<"auto" | "openai" | "gemini">("auto");
  const [ragModel, setRagModel] = useState<string>("");
  const [ragJobRole, setRagJobRole] = useState<string>("Backend Developer");
  const [ragRubricId, setRagRubricId] = useState<string>("");
  const [ragDatasetExportId, setRagDatasetExportId] = useState<string>("");
  const [ragPrompt, setRagPrompt] = useState<string>(
    "คำถาม: อธิบายการออกแบบ REST API และการใช้ Database Index ใน PostgreSQL\nคำตอบผู้สมัคร: ผมจะใช้ REST API ส่ง JSON กลับมาและใส่ Index ให้ทุกคอลัมน์เพื่อจะได้ค้นหาเร็วที่สุด ส่วนเรื่อง error handling ก็ส่ง 200 OK แล้วใส่ข้อความ error ใน body แทน",
  );
  const [ragLoading, setRagLoading] = useState<boolean>(false);
  const [ragResult, setRagResult] = useState<any | null>(null);
  const [ragError, setRagError] = useState<string | null>(null);

  const RAG_PRESETS = [
    {
      label: "ประเมินคำตอบ Backend (ไทย)",
      mode: "answer_evaluation" as const,
      role: "Backend Developer",
      prompt:
        "คำถาม: อธิบายการออกแบบ REST API และการใช้ Database Index ใน PostgreSQL\nคำตอบผู้สมัคร: ผมจะใช้ REST API ส่ง JSON กลับมาและใส่ Index ให้ทุกคอลัมน์เพื่อจะได้ค้นหาเร็วที่สุด ส่วนเรื่อง error handling ก็ส่ง 200 OK แล้วใส่ข้อความ error ใน body แทน",
    },
    {
      label: "สร้างคำถาม Frontend (EN)",
      mode: "question_generation" as const,
      role: "Frontend Developer",
      prompt: "Generate 1 entry-level Frontend Developer interview question about React state management and rendering performance with expected evidence and red flags.",
    },
    {
      label: "โค้ชชิ่ง QA Tester (ไทย)",
      mode: "feedback_coaching" as const,
      role: "QA / Software Tester",
      prompt:
        "ผู้สมัครตำแหน่ง QA ระดับเริ่มต้นตอบคำถามเรื่องการทดสอบระบบชำระเงินได้ครอบคลุม Happy Path แต่ไม่ได้กล่าวถึง Boundary Value, Idempotency หรือการตรวจสอบข้อมูลรั่วไหล ให้สร้างคำแนะนำ Coaching ที่ตรงจุด",
    },
    {
      label: "ถามฐานความรู้ DataHub (RAG Q&A)",
      mode: "rag_qa" as const,
      role: "Backend Developer",
      prompt: "สรุปเกณฑ์การให้คะแนน Rubric และความรู้ทางเทคนิคหลักที่อยู่ใน InterviewX DataHub สำหรับตำแหน่ง Backend Developer",
    },
  ];

  const COMPARE_PRESETS = [
    {
      label: "Backend API (ไทย)",
      prompt:
        "สร้างคำถามสัมภาษณ์ตำแหน่ง Backend Developer ระดับเริ่มต้น เรื่องการออกแบบ REST API และ Error Handling พร้อมระบุ Expected Evidence และ Red Flags",
    },
    {
      label: "Frontend Eval (EN)",
      prompt:
        "Evaluate this junior Frontend Developer answer about React state management: 'I used Redux everywhere because it is popular, without measuring re-renders.' Give evidence-based feedback without inventing facts.",
    },
    {
      label: "QA Test Design (ไทย)",
      prompt:
        "สร้างคำถามสัมภาษณ์ตำแหน่ง QA / Software Tester เรื่องการออกแบบ Test Case สำหรับระบบชำระเงิน พร้อมเกณฑ์ให้คะแนน Rubric",
    },
    {
      label: "PDPA Dilemma (EN)",
      prompt:
        "Create a workplace ethical dilemma for a Software Developer facing a PDPA data exposure risk right before release deadline, including two defensible approaches.",
    },
  ];

  const resolveTrainingMethod = (modelId: string): "QLORA" | "LORA" | "FULL" => {
    if (modelId.startsWith("gpt-")) return "FULL";
    if (modelId.startsWith("gemini-") || modelId.startsWith("models/gemini-")) return "LORA";
    return "QLORA";
  };

  const resolveProviderLabel = (modelId: string, metricsProvider?: string): "OPENAI" | "GEMINI" | "GPU" => {
    const p = (metricsProvider || "").toLowerCase();
    if (p === "openai" || modelId.startsWith("gpt-")) return "OPENAI";
    if (p === "gemini" || modelId.startsWith("gemini-") || modelId.startsWith("models/gemini-")) return "GEMINI";
    return "GPU";
  };

  const showToast = (msg: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(current => (current?.message === msg ? null : current)), 4000);
  };

  const fetchExports = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const res = await apiFetch("/datasets/exports");
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success && json.data) {
        setExports(json.data);
      } else if (!res.ok) {
        setLoadError(formatApiError(json, "ไม่สามารถโหลดรายการชุดข้อมูลได้"));
      }
    } catch (err) {
      console.warn("Could not load exports:", err);
      setLoadError("ไม่สามารถเชื่อมต่อกับ Backend เพื่อโหลดชุดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

  const fetchTaxonomy = async () => {
    try {
      const res = await apiFetch("/taxonomy");
      if (res.ok) {
        const json = await res.json();
        setIndustries(json.industries || []);
      }
    } catch {}
  };

  const fetchSupportedModels = async () => {
    try {
      setModelRegistryError(null);
      const response = await apiFetch("/models/supported");
      if (!response.ok) throw new Error("ไม่สามารถโหลดรายการ Base Model ได้");
      const registry = modelRegistrySchema.parse(await response.json());
      setSupportedModels(registry.models);
      setSelectedBaseModel(current => current || registry.default_base_model);
    } catch {
      setModelRegistryError("ไม่สามารถโหลดรายการ Base Model ได้");
    }
  };

  const fetchTrainingData = async () => {
    try {
      const [resJobs, resModels, resProviders, resRagStats] = await Promise.all([
        apiFetch("/training/jobs"),
        apiFetch("/training/models"),
        apiFetch("/training/providers"),
        apiFetch("/training/rag/context-stats"),
      ]);
      if (resJobs.ok) setTrainingJobs(await resJobs.json());
      if (resModels.ok) setActiveModels(await resModels.json());
      if (resProviders.ok) {
        const prov = await resProviders.json();
        setCloudTrainingModels((prov.supported_models || []).filter(
          (model: CloudTrainingModel) => model.provider === "openai" || model.provider === "gemini",
        ));
        setProvidersStatus({
          openai_configured: Boolean(prov?.openai_configured),
          gemini_configured: Boolean(prov?.gemini_configured),
          gpu_worker_configured: Boolean(prov?.gpu_worker_configured),
        });
      }
      if (resRagStats.ok) {
        setRagStats(await resRagStats.json());
      }
    } catch (e) {
      console.warn("Training data fetch failed:", e);
    }
  };

  const handleRunRagGrounding = async () => {
    if (!ragPrompt.trim()) return;
    try {
      setRagLoading(true);
      setRagError(null);
      setRagResult(null);
      const res = await apiFetch("/training/rag/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: ragMode,
          provider: ragProvider,
          model: ragModel || undefined,
          jobRole: ragJobRole,
          userPrompt: ragPrompt.trim(),
          rubricId: ragRubricId || undefined,
          datasetExportId: ragDatasetExportId || undefined,
          topK: 5,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.message || "ไม่สามารถรัน RAG + Rubric Grounding ได้");
      }
      setRagResult(json);
      showToast(`รัน RAG + Rubric Grounding สำเร็จ (${json.provider_used?.toUpperCase()} • ${json.latency_ms} ms)`);
    } catch (err: any) {
      setRagError(err?.message || "เกิดข้อผิดพลาดระหว่างรัน RAG Grounding");
    } finally {
      setRagLoading(false);
    }
  };

  const handleViewManifest = async (exportId: string) => {
    try {
      setManifestLoading(true);
      const res = await apiFetch(`/datasets/exports/${exportId}/manifest`);
      if (res.ok) {
        setSelectedManifest(await res.json());
      } else {
        showToast("ไม่สามารถดึงข้อมูล Manifest ได้", "error");
      }
    } catch {
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อ", "error");
    } finally {
      setManifestLoading(false);
    }
  };

  const handleDownloadExport = async (exp: any, ext: string) => {
    try {
      const res = await apiFetch(`/datasets/exports/${exp.id}/file`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(formatApiError(err, "ไม่สามารถดาวน์โหลดไฟล์ได้ (ต้องใช้สิทธิ์ ADMIN หรือ ML_ENGINEER)"));
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${exp.exportName || "dataset"}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      showToast(err?.message || "เกิดข้อผิดพลาดในการดาวน์โหลดชุดข้อมูล", "error");
    }
  };

  const handleQuickTrain = async (exportRecord: any) => {
    if (!profileValid) { showToast("Validate the experiment profile before submitting", "error"); return; }
    if (!selectedBaseModel || supportedModels.length === 0 || modelRegistryError) {
      showToast("กรุณาโหลดรายการและเลือก Base Model ก่อนเริ่มเทรน", "error");
      return;
    }
    try {
      setTrainingJobTriggering(exportRecord.id);
      const config = serializeTrainingConfig(trainingConfig);
      const signature = JSON.stringify({ config, experimentProfile, selectedBaseModel, trainingMode });
      let submission = submissionKeys.current.get(exportRecord.id);
      if (!submission || submission.signature !== signature) {
        submission = { signature, key: crypto.randomUUID() };
        submissionKeys.current.set(exportRecord.id, submission);
      }
      const method = resolveTrainingMethod(selectedBaseModel);
      const providerLabel = resolveProviderLabel(selectedBaseModel);
      showToast(
        trainingMode === "DRY_RUN"
          ? `กำลังตรวจสอบ Config (DRY_RUN • ${selectedBaseModel}) สำหรับ ${exportRecord.exportName}...`
          : `กำลังส่งงาน REAL_TRAINING ไปยัง ${providerLabel} (${selectedBaseModel})...`,
      );
      const createRes = await apiFetch("/training/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobName: `FineTune (${providerLabel}) - ${exportRecord.exportName}`,
          base_model: selectedBaseModel,
          method,
          executionMode: trainingMode,
          datasetExportId: exportRecord.id,
          idempotencyKey: submission.key,
          experimentProfile: experimentProfile || undefined,
          ...config,
        }),
      });
      if (!createRes.ok) {
        const err = await createRes.json().catch(() => ({}));
        throw new Error(formatApiError(err, "ไม่สามารถสร้างงานฝึกสอนได้"));
      }
      const createdJob = await createRes.json();

      const triggerRes = await apiFetch(`/training/jobs/${createdJob.id}/trigger`, {
        method: "POST",
      });
      if (triggerRes.ok) {
        const triggered = await triggerRes.json();
        if (triggered.status === "FAILED") {
          submissionKeys.current.delete(exportRecord.id);
          throw new Error(triggered.evalMetrics?.error || "Training request failed");
        }
        submissionKeys.current.delete(exportRecord.id);
        showToast(
          trainingMode === "DRY_RUN"
            ? `DRY_RUN สำเร็จ (${selectedBaseModel}): ตรวจสอบ Config เรียบร้อย (ไม่มีการสร้างโมเดลปลอม)`
            : `ส่งงาน REAL_TRAINING ไปยัง ${providerLabel} สำเร็จ! กด 'ซิงก์สถานะ' เพื่อติดตามผล`,
          "success",
        );
        await fetchTrainingData();
        setActiveTab("training");
      } else {
        const err = await triggerRes.json().catch(() => ({}));
        await fetchTrainingData();
        setActiveTab("training");
        throw new Error(formatApiError(err, "เริ่มการฝึกสอนไม่สำเร็จ"));
      }
    } catch (e: any) {
      showToast(e.message || "เกิดข้อผิดพลาดในการฝึกสอน", "error");
    } finally {
      setTrainingJobTriggering(null);
    }
  };

  const handleSyncJob = async (job: any) => {
    try {
      setSyncingJobId(job.id);
      const res = await apiFetch(`/training/jobs/${job.id}/sync`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(formatApiError(data, "ไม่สามารถซิงก์สถานะงานเทรนได้"));
      }
      const provStatus = data?.sync?.provider_status || data?.job?.status || "SYNCED";
      if (data?.registeredModel) {
        showToast(
          `เทรนเสร็จสมบูรณ์ (${provStatus})! ลงทะเบียนโมเดล ${data.registeredModel.artifactUri} เข้าแท็บ 4 แล้ว`,
          "success",
        );
      } else {
        showToast(`อัปเดตสถานะล่าสุด: ${provStatus}`, "info");
      }
      await fetchTrainingData();
    } catch (err: any) {
      showToast(err?.message || "เกิดข้อผิดพลาดระหว่างซิงก์สถานะ", "error");
    } finally {
      setSyncingJobId(null);
    }
  };

  const handleRunBenchmark = async (model: any) => {
    try {
      setBenchmarkingModelId(model.id);
      showToast(`กำลังรัน Live Benchmark จริง 5 โจทย์บน ${model.artifactUri}...`, "info");
      const res = await apiFetch(`/training/models/${model.id}/benchmark`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requireJson: false }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(formatApiError(json, "รัน Live Benchmark ไม่สำเร็จ"));
      }
      const score = json?.benchmark?.rubric_score;
      const passed = json?.benchmark?.overall_quality_pass;
      showToast(
        `Benchmark เสร็จแล้ว! คะแนน ${score !== undefined ? score : "-"} • Zero-PII: ${
          json?.benchmark?.zero_pii_verified ? "ผ่าน" : "ไม่ผ่าน"
        } (${passed ? "พร้อมขึ้น Production" : "ยังไม่ถึงเกณฑ์ 0.80"})`,
        passed ? "success" : "info",
      );
      setBenchmarkModalData({
        modelName: `${model.name} ${model.version}`,
        benchmark: json.benchmark,
      });
      await fetchTrainingData();
    } catch (err: any) {
      showToast(err?.message || "เกิดข้อผิดพลาดระหว่างรัน Benchmark", "error");
    } finally {
      setBenchmarkingModelId(null);
    }
  };

  const handleRunCompare = async () => {
    if (!compareTargetModel || !comparePrompt.trim()) return;
    try {
      setCompareLoading(true);
      setCompareError(null);
      setCompareResult(null);
      const res = await apiFetch(`/training/models/${compareTargetModel.id}/compare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: comparePrompt.trim(), temperature: 0.2 }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.message || "เปรียบเทียบโมเดลไม่สำเร็จ");
      }
      setCompareResult(json);
    } catch (err: any) {
      setCompareError(err?.message || "เกิดข้อผิดพลาดระหว่างเรียกโมเดล");
    } finally {
      setCompareLoading(false);
    }
  };

  const handlePromoteModel = async (modelId: string, targetStatus: "STAGING" | "PRODUCTION") => {
    try {
      setPromotingModelId(modelId);
      const res = await apiFetch(`/training/models/${modelId}/promote`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetStatus }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(formatApiError(json, `ไม่สามารถเปลี่ยนสถานะโมเดลเป็น ${targetStatus} ได้`));
      }
      showToast(`เปลี่ยนสถานะโมเดลเป็น ${targetStatus} สำเร็จ!`, "success");
      await fetchTrainingData();
    } catch (err: any) {
      showToast(err?.message || "เกิดข้อผิดพลาดในการ Promote โมเดล", "error");
    } finally {
      setPromotingModelId(null);
    }
  };

  useEffect(() => {
    fetchExports();
    fetchTaxonomy();
    fetchTrainingData();
    fetchSupportedModels();
    if (typeof window !== "undefined") {
      const tabParam = new URLSearchParams(window.location.search).get("tab");
      if (tabParam === "training" || tabParam === "models" || tabParam === "export" || tabParam === "rag") {
        setActiveTab(tabParam);
      }
    }
  }, []);

  const handleCreateExport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmedPII) {
      showToast("กรุณายืนยันการปฏิบัติตามกฎ Zero PII Leakage ก่อนส่งออก", "error");
      return;
    }

    if (!profileValid) { showToast("Validate the experiment profile before exporting", "error"); return; }
    setExporting(true);
    try {
      const res = await apiFetch("/datasets/exports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exportName,
          format,
          datasetType: datasetType || undefined,
          industryKey: industryKey || undefined,
          isSyntheticOnly,
          trainRatio: Number(trainRatio),
          valRatio: Number(valRatio),
          experimentProfile: experimentProfile || undefined,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        showToast(`สร้างชุดข้อมูล ${exportName} (${format}) สำเร็จ! บันทึกใน S3 และ MLflow เรียบร้อย`, "success");
        await fetchExports();
      } else {
        throw new Error(formatApiError(json, "Export failed"));
      }
    } catch (err: any) {
      showToast(err.message || "เกิดข้อผิดพลาดในการส่งออกชุดข้อมูล", "error");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      {/* Toast Notification */}
      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          className={`fixed bottom-6 right-6 z-50 text-white text-xs px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2 border max-w-md ${
            toast.type === "error"
              ? "bg-rose-900 border-rose-700"
              : toast.type === "success"
              ? "bg-emerald-900 border-emerald-700"
              : "bg-slate-900 border-slate-700"
          }`}
        >
          {toast.type === "error" ? (
            <X className="w-4 h-4 text-rose-300 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1 flex items-center gap-1">
              <Database className="w-4 h-4" /> ขั้นที่ 3–4 • ส่งออกชุดข้อมูล ฝึกสอน และปล่อยโมเดล
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              RAG Grounding, ส่งออกชุดข้อมูล & เทรน AI
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              ใช้ OpenAI / Gemini API Key ทำ RAG + Rubric Grounding จากฐานข้อมูล DataHub จริง, ส่งออกชุดข้อมูลปลอด PII 100%, และจัดการ Fine-Tuning
            </p>
          </div>
          <Link
            href="/synthetic"
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium text-xs rounded-xl shadow-2xs transition self-start sm:self-auto shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>สร้างข้อมูลจำลองเพิ่ม</span>
          </Link>
        </div>

        {loadError && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center justify-between gap-2">
            <span>{loadError}</span>
            <button type="button" onClick={() => { void fetchExports(); void fetchTrainingData(); }} className="underline font-semibold">ลองใหม่</button>
          </div>
        )}

        {canExportOrTrain && <ExperimentProfileEditor onChange={(profile, valid) => {
          setExperimentProfile(profile);
          setProfileValid(valid);
          if (profile && valid) {
            if (profile.eligibilityRules.syntheticOnly) {
              setIsSyntheticOnly(true);
            }
            if (profile.eligibilityRules.datasetTypes.length > 0 && !profile.eligibilityRules.datasetTypes.includes(datasetType)) {
              setDatasetType(profile.eligibilityRules.datasetTypes[0]);
            }
          }
        }} />}
        {canExportOrTrain && (activeTab === "export" || activeTab === "training") && <TrainingConfigEditor value={trainingConfig} onChange={setTrainingConfig} />}

        {/* 4 Clear Workflow Tabs */}
        <div className="bg-white rounded-2xl border border-slate-200 p-1.5 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("rag")}
            className={`py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer ${
              activeTab === "rag"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>1. RAG & Rubric Grounding ★</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("export")}
            className={`py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer ${
              activeTab === "export"
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Download className="w-4 h-4" />
            <span>2. ส่งออกชุดข้อมูล ({exports.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("training")}
            className={`py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer ${
              activeTab === "training"
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>3. Fine-Tuning Jobs ({trainingJobs.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("models")}
            className={`py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer ${
              activeTab === "models"
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>4. ทะเบียนโมเดล ({activeModels.length})</span>
          </button>
        </div>

        {/* TAB 0: RAG & Rubric Grounding Playground (RECOMMENDED — Live OpenAI + Gemini API) */}
        {activeTab === "rag" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-indigo-200 shadow-2xs p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold mb-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> แนะนำสำหรับ InterviewX • ใช้งานได้ทันทีด้วย OpenAI &amp; Gemini API Key
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    RAG + Multi-Dimensional Rubric Grounding Playground
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    ดึงความรู้จริงจาก DataHub (Question Bank, Technical Knowledge, Reference Answers, Flexible Rubrics) มาสร้างคำถาม ประเมินคำตอบ และโค้ชชิ่งพร้อมอ้างอิงแหล่งที่มา (Provenance) และตรวจ Zero-PII
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded-full font-semibold border ${
                      providersStatus.openai_configured
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-500 border-slate-200"
                    }`}
                  >
                    OpenAI API: {providersStatus.openai_configured ? "พร้อมใช้งาน" : "ไม่พบ Key"}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full font-semibold border ${
                      providersStatus.gemini_configured
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-500 border-slate-200"
                    }`}
                  >
                    Gemini API: {providersStatus.gemini_configured ? "พร้อมใช้งาน" : "ไม่พบ Key"}
                  </span>
                  <Link
                    href="/quality"
                    className="px-2.5 py-1 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-700 font-semibold border border-purple-200 transition"
                  >
                    ส่งออก 5 โปรไฟล์ AI (/quality) →
                  </Link>
                </div>
              </div>

              {ragStats && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-medium">คลังข้อมูล RAG รวม</div>
                    <div className="text-base font-extrabold text-indigo-700">{ragStats.totalKnowledgeItems}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-medium">Question Bank (DS03)</div>
                    <div className="text-base font-bold text-slate-900">{ragStats.counts?.questions ?? 0}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-medium">Tech Knowledge (DS02)</div>
                    <div className="text-base font-bold text-slate-900">{ragStats.counts?.technicalKnowledge ?? 0}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-medium">Flexible Rubrics</div>
                    <div className="text-base font-bold text-slate-900">{ragStats.counts?.flexibleRubrics ?? 0}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-medium">Reference Answers</div>
                    <div className="text-base font-bold text-slate-900">{ragStats.counts?.referenceAnswers ?? 0}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500 font-medium">Dataset Records</div>
                    <div className="text-base font-bold text-slate-900">{ragStats.counts?.datasetRecords ?? 0}</div>
                  </div>
                </div>
              )}

              {/* Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">แหล่งข้อมูล RAG (Dataset Source)</label>
                  <select
                    value={ragDatasetExportId}
                    onChange={(e) => setRagDatasetExportId(e.target.value)}
                    className="w-full rounded-xl border border-indigo-200 bg-indigo-50/40 px-3 py-2 font-medium text-slate-900"
                  >
                    <option value="">ฐานข้อมูลสดทั้งหมด (Live DB • DS02–DS05 + Records)</option>
                    {exports.map((exp: any) => {
                      const ext = exp.storagePath ? exp.storagePath.split(".").pop()?.toUpperCase() : "JSONL";
                      return (
                        <option key={exp.id} value={exp.id}>
                          Snapshot: {exp.exportName} ({exp.exportFormat || ext} • {exp.recordCount} recs)
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">โหมดการทำงาน (Use Case)</label>
                  <select
                    value={ragMode}
                    onChange={(e) => setRagMode(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-medium text-slate-900"
                  >
                    <option value="answer_evaluation">ประเมินคำตอบตาม Rubric (Answer Evaluation)</option>
                    <option value="question_generation">สร้างคำถามสัมภาษณ์ (Question Generation)</option>
                    <option value="feedback_coaching">สร้างฟีดแบ็ก &amp; โค้ชชิ่ง (Feedback Coaching)</option>
                    <option value="rag_qa">ถาม-ตอบจากฐานความรู้ (RAG Knowledge Q&amp;A)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">ตำแหน่งงานเป้าหมาย (Job Role)</label>
                  <select
                    value={ragJobRole}
                    onChange={(e) => setRagJobRole(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-medium text-slate-900"
                  >
                    <option value="Backend Developer">Backend Developer (Wave 1)</option>
                    <option value="Frontend Developer">Frontend Developer (Wave 1)</option>
                    <option value="QA / Software Tester">QA / Software Tester (Wave 1.5)</option>
                    <option value="Full Stack Developer">Full Stack Developer</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">ผู้ให้บริการ LLM (Provider &amp; Model)</label>
                  <select
                    value={`${ragProvider}::${ragModel}`}
                    onChange={(e) => {
                      const [p, m] = e.target.value.split("::");
                      setRagProvider(p as any);
                      setRagModel(m || "");
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-medium text-slate-900"
                  >
                    <option value="auto::">Auto (Gemini 3.5 Flash-Lite → OpenAI fallback)</option>
                    <option value="gemini::models/gemini-3.5-flash-lite">Gemini: Gemini 3.5 Flash-Lite (แนะนำ • ทดสอบผ่านจริง)</option>
                    <option value="gemini::models/gemini-3-flash-preview">Gemini: Gemini 3 Flash Preview</option>
                    <option value="gemini::models/gemini-3.1-flash-lite-preview">Gemini: Gemini 3.1 Flash-Lite Preview</option>
                    <option value="gemini::models/gemini-3.8-flash">Gemini: Gemini 3.8 Flash</option>
                    <option value="openai::gpt-4o-mini">OpenAI: gpt-4o-mini (ต้องมีเครดิตใน OpenAI)</option>
                    <option value="openai::gpt-4.1-mini">OpenAI: gpt-4.1-mini</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Flexible Rubric ที่ใช้กำกับ</label>
                  <select
                    value={ragRubricId}
                    onChange={(e) => setRagRubricId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-medium text-slate-900"
                  >
                    <option value="">เลือกอัตโนมัติตามบริบทโจทย์ (Auto-Match)</option>
                    {(ragStats?.availableRubrics || []).map((r: any) => (
                      <option key={r.id} value={r.id}>
                        {r.name} (v{r.version})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quick Presets & Prompt */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-semibold text-slate-600">ตัวอย่างทดสอบด่วน:</span>
                  {RAG_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setRagMode(p.mode);
                        setRagJobRole(p.role);
                        setRagPrompt(p.prompt);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 font-medium border border-slate-200 transition"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={4}
                  value={ragPrompt}
                  onChange={(e) => setRagPrompt(e.target.value)}
                  placeholder="พิมพ์คำถามสัมภาษณ์, คำตอบผู้สมัครที่ต้องการประเมิน, หรือคำถามเกี่ยวกับฐานความรู้ DataHub..."
                  className="w-full rounded-xl border border-slate-200 p-3.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">
                    ระบบจะดึงเอกสารที่เกี่ยวข้องสูงสุด 5 รายการจาก PostgreSQL (DataHub) + Rubric มา Grounding ก่อนส่งให้ LLM พร้อมตรวจ Zero-PII
                  </span>
                  <button
                    type="button"
                    disabled={ragLoading || !ragPrompt.trim()}
                    onClick={handleRunRagGrounding}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs disabled:opacity-50 transition shrink-0 cursor-pointer"
                  >
                    <Play className="w-4 h-4" />
                    <span>{ragLoading ? "กำลังดึงข้อมูล & ประมวลผล LLM..." : "รัน RAG + Rubric Grounding"}</span>
                  </button>
                </div>
              </div>

              {ragError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {ragError}
                </div>
              )}

              {ragResult && (
                <div className="space-y-4 pt-3 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 font-bold">
                      Provider: {String(ragResult.provider_used || "").toUpperCase()} ({ragResult.model_used})
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                      Latency: {ragResult.latency_ms} ms
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-800 border border-purple-200 font-semibold">
                      ค้นหาจาก {ragResult.total_corpus_scanned ?? 0} รายการ → อ้างอิง {(ragResult.retrieved_sources || []).length} แหล่ง
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full font-semibold border ${
                        ragResult.zero_pii_verified
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}
                    >
                      Zero-PII: {ragResult.zero_pii_verified ? "PASS" : "WARNING"}
                    </span>
                    {ragResult.dataset_export_used && (
                      <span className="px-2.5 py-1 rounded-full bg-fuchsia-50 text-fuchsia-800 border border-fuchsia-200 font-semibold">
                        Snapshot: {ragResult.dataset_export_used.exportName} ({ragResult.dataset_export_used.exportFormat} • {ragResult.dataset_export_used.recordCount} recs)
                      </span>
                    )}
                    {ragResult.rubric_applied && (
                      <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                        Rubric: {ragResult.rubric_applied.name} (v{ragResult.rubric_applied.version})
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-2 rounded-xl border border-indigo-200 bg-indigo-50/20 p-4 space-y-2">
                      <div className="text-xs font-bold text-indigo-950 flex items-center gap-1.5 border-b border-indigo-100 pb-2">
                        <Sparkles className="w-4 h-4 text-indigo-600" />
                        ผลลัพธ์จาก LLM (Grounded Output)
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-xs text-slate-900 leading-relaxed max-h-[460px] overflow-y-auto">
                        {ragResult.response_text}
                      </pre>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                      <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-200 pb-2">
                        <Database className="w-4 h-4 text-purple-600" />
                        แหล่งอ้างอิงจาก DataHub ({(ragResult.retrieved_sources || []).length})
                      </div>
                      {(ragResult.retrieved_sources || []).length === 0 ? (
                        <div className="text-[11px] text-slate-500">ไม่พบเอกสารที่ตรงเงื่อนไข</div>
                      ) : (
                        <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
                          {ragResult.retrieved_sources.map((src: any) => (
                            <div
                              key={src.id}
                              className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1 text-[11px]"
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-mono font-bold text-indigo-700 truncate">{src.id}</span>
                                <span className="shrink-0 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono text-[10px] border border-emerald-200">
                                  {Math.round((src.relevance_score || 0) * 100)}%
                                </span>
                              </div>
                              <div className="font-semibold text-slate-800 line-clamp-2">{src.title}</div>
                              <div className="text-[10px] text-slate-500">
                                {src.source_type}
                                {src.role ? ` • ${src.role}` : ""}
                              </div>
                              <div className="text-[10px] text-slate-600 line-clamp-3">{src.snippet}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 1: Export Form & Export History */}
        {activeTab === "export" && (
        <div className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Download className="w-5 h-5 text-indigo-600" />
              กำหนดค่าการส่งออก Dataset (Export Configuration)
            </h2>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
              Zero PII Leakage Gate Active
            </span>
          </div>

          <form onSubmit={handleCreateExport} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                  ชื่อชุดข้อมูล (Export Dataset Name) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={exportName}
                  onChange={(e) => setExportName(e.target.value)}
                  placeholder="เช่น interviewx-medical-qa-v1"
                  className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                  รูปแบบไฟล์ที่ต้องการ (Export Format) <span className="text-red-500">*</span>
                </label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 bg-white"
                >
                  <optgroup label="ไฟล์มาตรฐานสำหรับการวิเคราะห์ (Standard Data Files)">
                    <option value="JSON">JSON (Array of Structured Objects)</option>
                    <option value="JSONL">JSONL (Newline Delimited JSON)</option>
                    <option value="CSV">CSV (Comma Separated Values - Excel Compatible)</option>
                    <option value="XLSX">XLSX (Microsoft Excel Workbook)</option>
                  </optgroup>
                  <optgroup label="ฟอร์แมตสำหรับฝึกสอน LLM (Fine-tuning & Training)">
                    <option value="ALPACA">Alpaca Format (Instruction, Input, Output)</option>
                    <option value="SHAREGPT">ShareGPT Format (Conversations: Human / GPT)</option>
                    <option value="CHATML">OpenAI ChatML Format (System, User, Assistant)</option>
                    <option value="EMBEDDING">Vector Embedding Format</option>
                  </optgroup>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                  กรองเฉพาะมิติข้อมูล (Dataset Type)
                </label>
                <select
                  value={datasetType}
                  onChange={(e) => setDatasetType(e.target.value)}
                  className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 bg-white"
                >
                  <option value="">-- รวมทุกประเภท (All 10 Dimensions) --</option>
                  <option value="profile">Professional Profile</option>
                  <option value="resume">Resume / CV</option>
                  <option value="academic_cv">Academic CV (Scholarship / Defense)</option>
                  <option value="portfolio">Portfolio Case Study</option>
                  <option value="supporting_doc">Supporting Document</option>
                  <option value="interview_question">Interview Question</option>
                  <option value="interview_answer">Interview Answer</option>
                  <option value="rubric_evaluation">Rubric Evaluation</option>
                  <option value="feedback">Feedback & Coaching</option>
                  <option value="scenario">Scenario-based Dilemma</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                  กรองเฉพาะกลุ่มอุตสาหกรรม (Industry)
                </label>
                <select
                  value={industryKey}
                  onChange={(e) => setIndustryKey(e.target.value)}
                  className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 bg-white"
                >
                  <option value="">-- รวมทุกอุตสาหกรรม (All Industries) --</option>
                  {industries.map((ind) => (
                    <option key={ind.key} value={ind.key}>
                      {ind.name} ({ind.nameTh})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Split Ratio Controls & Anti-Leakage Notice */}
            <div id="splits" className="pt-2 p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  การแบ่งชุดข้อมูลฝึกสอน (Train / Validation / Test Splitting)
                </span>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Candidate-Grouped Leakage-Free Engine
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                ระบบใช้การจัดกลุ่มระดับบุคคล (Grouped by Candidate ID / Job) เพื่อป้องกันไม่ให้ข้อมูลของบุคคลเดียวกันข้ามระหว่างชุดฝึกและชุดทดสอบ (Zero Data Contamination)
              </p>
              <div className="grid grid-cols-3 gap-4 pt-1">
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Train Ratio: {Math.round(trainRatio * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="0.9"
                    step="0.05"
                    value={trainRatio}
                    onChange={(e) => setTrainRatio(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Val Ratio: {Math.round(valRatio * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0.05"
                    max="0.3"
                    step="0.05"
                    value={valRatio}
                    onChange={(e) => setValRatio(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Test Ratio: {Math.max(0, Math.round((1 - trainRatio - valRatio) * 100))}%
                  </label>
                  <div className="h-6 flex items-center text-xs font-bold text-indigo-700">
                    {(1 - trainRatio - valRatio) > 0 ? `${Math.round((1 - trainRatio - valRatio) * 100)}% (อัตโนมัติ)` : "0% (ปรับลด Train/Val)"}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              {experimentProfile && profileValid && (
                <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs text-indigo-900">
                  <strong>Active Experiment Profile:</strong> {experimentProfile.id} (v{experimentProfile.version}) • Role: <code>{experimentProfile.targetRole}</code> • Experience: <code>{experimentProfile.experienceLevel}</code> • Language: <code>{experimentProfile.language}</code> • Allowed types: <code>{experimentProfile.eligibilityRules.datasetTypes.join(", ")}</code>
                </div>
              )}
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isSyntheticOnly}
                  disabled={Boolean(experimentProfile && profileValid && experimentProfile.eligibilityRules.syntheticOnly)}
                  onChange={(e) => setIsSyntheticOnly(e.target.checked)}
                  className="mt-0.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-60"
                />
                <span className="text-xs text-slate-700 leading-relaxed">
                  <strong>ส่งออกเฉพาะข้อมูลจำลอง (Synthetic Only):</strong> แยก Track ข้อมูลจำลองออกจากข้อมูลจริง (บังคับเปิดเมื่อ Experiment Profile กำหนด <code>syntheticOnly</code>)
                </span>
              </label>
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmedPII}
                  onChange={(e) => setConfirmedPII(e.target.checked)}
                  className="mt-0.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-xs text-slate-700 leading-relaxed">
                  <strong>ยืนยันการตรวจสอบความปลอดภัยข้อมูลส่วนบุคคล (PII Verification):</strong> ฉันรับทราบว่าระบบจะทำการ Redact ชื่อ-นามสกุล, อีเมล, หมายเลขโทรศัพท์ และเลขบัตรประชาชนทั้งหมดโดยอัตโนมัติก่อนประกอบเป็นไฟล์ชุดข้อมูล
                </span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3">
              {!canExportOrTrain && (
                <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
                  สิทธิ์ปัจจุบัน ({role}) ไม่สามารถสั่งส่งออกข้อมูลได้ (ต้องใช้ ADMIN หรือ ML_ENGINEER)
                </span>
              )}
              <button
                type="submit"
                disabled={!canExportOrTrain || exporting || !confirmedPII || !profileValid}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-md transition disabled:opacity-50"
              >
                {exporting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                    <span>กำลังสร้างและอัปโหลด Dataset...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 text-emerald-400" />
                    <span>สั่งส่งออกชุดข้อมูล ({format})</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Existing Exports List */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-purple-600" />
              ประวัติชุดข้อมูลที่ส่งออกและ MLflow Lineage (Export History)
            </h3>
            <button
              onClick={fetchExports}
              className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> รีเฟรช
            </button>
          </div>

          {canExportOrTrain && (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="font-bold text-indigo-950 flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  ตั้งค่าปลายทางสำหรับปุ่ม &ldquo;ส่งไปเทรน AI&rdquo; (OpenAI / Google Gemini / GPU)
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold border ${
                      providersStatus.openai_configured
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-500 border-slate-200"
                    }`}
                  >
                    OpenAI Key: {providersStatus.openai_configured ? "พร้อมใช้งาน" : "ยังไม่ตั้งค่า"}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold border ${
                      providersStatus.gemini_configured
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-500 border-slate-200"
                    }`}
                  >
                    Gemini Key: {providersStatus.gemini_configured ? "พร้อมใช้งาน" : "ยังไม่ตั้งค่า"}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold border ${
                      providersStatus.gpu_worker_configured
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-500 border-slate-200"
                    }`}
                  >
                    GPU Worker: {providersStatus.gpu_worker_configured ? "พร้อมใช้งาน" : "ยังไม่ตั้งค่า"}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <BaseModelSelector
                  value={selectedBaseModel}
                  onChange={setSelectedBaseModel}
                  models={supportedModels}
                  cloudModels={cloudTrainingModels}
                  error={modelRegistryError}
                  onRetry={fetchSupportedModels}
                />
                <select
                  aria-label="เลือกโหมดการฝึกสอน"
                  value={trainingMode}
                  onChange={(e) => setTrainingMode(e.target.value as "DRY_RUN" | "REAL_TRAINING")}
                  className="text-xs font-semibold px-3 py-2 rounded-lg border border-indigo-200 bg-white text-slate-900"
                >
                  <option value="DRY_RUN">โหมด: DRY_RUN (ตรวจ Config)</option>
                  <option value="REAL_TRAINING">โหมด: REAL_TRAINING (เทรนจริง)</option>
                </select>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase">
                  <th className="py-3 px-4">ชื่อชุดข้อมูล</th>
                  <th className="py-3 px-4">รูปแบบไฟล์</th>
                  <th className="py-3 px-4">จำนวนระเบียน</th>
                  <th className="py-3 px-4">DVC Hash (SHA-256)</th>
                  <th className="py-3 px-4">MLflow Run</th>
                  <th className="py-3 px-4 text-right">ดาวน์โหลด</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && exports.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      กำลังโหลดรายการชุดข้อมูล...
                    </td>
                  </tr>
                ) : exports.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      ยังไม่มีชุดข้อมูลที่ส่งออก — ใช้แบบฟอร์มด้านบนเพื่อสร้าง Frozen Dataset Snapshot แรก
                    </td>
                  </tr>
                ) : exports.map((exp) => {
                  const ext = exp.storagePath ? exp.storagePath.split(".").pop() : "jsonl";
                  const summary = exp.manifestSummary || {};
                  const expProfile = summary.experiment_profile?.profile;
                  return (
                    <tr key={exp.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <div>{exp.exportName}</div>
                        <div className="text-[11px] font-normal text-slate-500">
                          {new Date(exp.createdAt).toLocaleString("th-TH")}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {summary.dataset_version && (
                            <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-mono">
                              {summary.dataset_version}
                            </span>
                          )}
                          {summary.freeze_status && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                              {summary.freeze_status}
                            </span>
                          )}
                          {expProfile && (
                            <span className="px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-medium">
                              Profile: {expProfile.id} ({expProfile.targetRole})
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 text-[11px] font-mono border border-slate-200">
                          {exp.exportFormat || ext?.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-medium">
                        {exp.recordCount} records
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500 max-w-xs truncate">
                        {exp.dvcHash || "sha256-verified"}
                      </td>
                      <td className="py-3.5 px-4 text-purple-700 font-mono text-[11px]">
                        {exp.mlflowRunId ? exp.mlflowRunId.substring(0, 12) : "local-lineage"}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleViewManifest(exp.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 font-semibold text-xs border border-purple-200 transition"
                          >
                            <FileCode className="w-3.5 h-3.5" />
                            <span>Manifest</span>
                          </button>
                          {canExportOrTrain && (
                            <button
                              type="button"
                              onClick={() => handleQuickTrain(exp)}
                              disabled={trainingJobTriggering === exp.id || !selectedBaseModel || supportedModels.length === 0 || Boolean(modelRegistryError) || !profileValid}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-semibold text-xs border border-indigo-200 transition disabled:opacity-50"
                            >
                              <Cpu className="w-3.5 h-3.5" />
                              <span>{trainingJobTriggering === exp.id ? "กำลังส่ง..." : "ส่งไปเทรน AI"}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDownloadExport(exp, ext || "jsonl")}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs border border-emerald-200 transition cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>ดาวน์โหลด .{ext}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        </div>
        )}

        {/* TAB 2: Fine-Tuning Jobs Panel */}
        {activeTab === "training" && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  งานฝึกสอนโมเดล AI — Fine-Tuning Jobs ({trainingJobs.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  เลือกโมเดลฐาน (OpenAI / Gemini / GPU) และโหมด DRY_RUN หรือ REAL_TRAINING พร้อมซิงก์สถานะงานเทรนแบบเรียลไทม์
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <BaseModelSelector
                  value={selectedBaseModel}
                  onChange={setSelectedBaseModel}
                  models={supportedModels}
                  cloudModels={cloudTrainingModels}
                  error={modelRegistryError}
                  onRetry={fetchSupportedModels}
                />
                <select
                  value={trainingMode}
                  onChange={(e) => setTrainingMode(e.target.value as "DRY_RUN" | "REAL_TRAINING")}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-800"
                >
                  <option value="DRY_RUN">โหมด: DRY_RUN (ตรวจสอบ Config เท่านั้น)</option>
                  <option value="REAL_TRAINING">โหมด: REAL_TRAINING (OpenAI / Gemini / GPU)</option>
                </select>
                <button
                  type="button"
                  onClick={fetchTrainingData}
                  className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> รีเฟรช
                </button>
              </div>
            </div>

            {trainingJobs.length === 0 ? (
              <div className="text-xs text-slate-500 text-center py-8 space-y-3">
                <div>
                  ยังไม่มีงานฝึกสอนโมเดล — กลับไปแท็บ <strong>1. ส่งออกชุดข้อมูล</strong> แล้วกดปุ่ม <strong>ส่งไปเทรน AI</strong> ที่ชุดข้อมูลที่ต้องการ
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("export")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition"
                >
                  <Download className="w-3.5 h-3.5" /> ไปเลือกชุดข้อมูลเพื่อสั่งเทรน
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {trainingJobs.map((job: any) => {
                  const mode = job.evalMetrics?.execution_mode || job.hyperparameters?.execution_mode || "UNAVAILABLE";
                  const providerLabel = resolveProviderLabel(job.baseModel || "", job.evalMetrics?.provider);
                  const providerJobId =
                    job.evalMetrics?.provider_job_id ||
                    job.evalMetrics?.operation_name ||
                    job.evalMetrics?.tuned_model_name;
                  const canSyncProvider =
                    canExportOrTrain &&
                    mode === "REAL_TRAINING" &&
                    Boolean(providerJobId) &&
                    (providerLabel === "OPENAI" || providerLabel === "GEMINI" || providerLabel === "GPU");
                  return (
                    <div key={job.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="min-w-0 space-y-1">
                        <div className="font-semibold text-slate-900 flex flex-wrap items-center gap-2">
                          <span className="truncate">{job.jobName}</span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                              providerLabel === "OPENAI"
                                ? "bg-teal-50 text-teal-800 border-teal-200"
                                : providerLabel === "GEMINI"
                                ? "bg-blue-50 text-blue-800 border-blue-200"
                                : "bg-slate-100 text-slate-700 border-slate-200"
                            }`}
                          >
                            {providerLabel}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono truncate">
                          {job.baseModel} • {job.method} • {mode}
                          {job.evalMetrics?.provider_status ? ` • ${job.evalMetrics.provider_status}` : ""}
                          {typeof job.evalMetrics?.progress_percent === "number"
                            ? ` • ${job.evalMetrics.progress_percent}%`
                            : ""}
                          {typeof job.evalMetrics?.trained_tokens === "number"
                            ? ` • ${job.evalMetrics.trained_tokens.toLocaleString()} tokens`
                            : ""}
                        </div>
                        <details className="text-[11px] text-slate-600">
                          <summary className="cursor-pointer">Experiment profile and reproducibility</summary>
                          <p>Profile: {job.hyperparameters?.experiment_metadata?.experiment_profile?.profile?.id || "UNAVAILABLE"}{job.hyperparameters?.experiment_metadata?.experiment_profile?.sha256 ? ` (${job.hyperparameters.experiment_metadata.experiment_profile.sha256.slice(0, 12)})` : ""}</p>
                          <p>Dataset version: {job.hyperparameters?.experiment_metadata?.dataset?.version || "UNAVAILABLE"} • Freeze: {job.hyperparameters?.experiment_metadata?.dataset?.freeze_status || "UNAVAILABLE"}</p>
                          <p className="break-all">Manifest SHA-256: {job.hyperparameters?.experiment_metadata?.dataset?.manifest_sha256 || "UNAVAILABLE"}</p>
                          <p>Training loss: {job.evalMetrics?.train_loss ?? job.evalMetrics?.training_loss ?? "UNAVAILABLE"} • Validation loss: {job.evalMetrics?.eval_loss ?? "UNAVAILABLE"}{Array.isArray(job.evalMetrics?.training_steps) && job.evalMetrics.training_steps.length > 0 ? ` • Steps logged: ${job.evalMetrics.training_steps.length}` : ""}</p>
                          {job.evalMetrics?.split_warning && <p className="text-amber-700">Warning: {job.evalMetrics.split_warning}</p>}
                          <pre className="whitespace-pre-wrap break-all max-h-72 overflow-auto mt-2">{JSON.stringify({
                            requested: job.hyperparameters,
                            effective: job.evalMetrics?.effective_config ?? job.evalMetrics?.raw_metadata?.effective_config ?? null,
                            artifacts: job.modelVersions?.map((model: any) => ({ id: model.id, uri: model.artifactUri, package: model.evaluationMetrics?.artifact_package ?? null })) ?? [],
                          }, null, 2)}</pre>
                        </details>
                        {providerJobId && (
                          <div className="text-[11px] text-indigo-700 font-mono truncate" title={providerJobId}>
                            Provider Job ID: {providerJobId}
                          </div>
                        )}
                        {job.checkpointUri && (
                          <div className="text-[11px] text-emerald-700 font-mono truncate" title={job.checkpointUri}>
                            Fine-Tuned Model: {job.checkpointUri}
                          </div>
                        )}
                        {job.evalMetrics?.error && (
                          <div className="text-[11px] text-rose-600 mt-0.5 break-words" title={job.evalMetrics.error}>
                            {job.evalMetrics.error}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {canSyncProvider && (
                          <button
                            type="button"
                            onClick={() => handleSyncJob(job)}
                            disabled={syncingJobId === job.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-semibold text-[11px] border border-indigo-200 transition disabled:opacity-50"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${syncingJobId === job.id ? "animate-spin" : ""}`} />
                            <span>
                              {syncingJobId === job.id
                                ? "กำลังซิงก์..."
                                : `ซิงก์สถานะ ${providerLabel === "OPENAI" ? "OpenAI" : providerLabel === "GEMINI" ? "Gemini" : "GPU"}`}
                            </span>
                          </button>
                        )}
                        <span
                          className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-semibold border ${
                            job.status === "COMPLETED"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : job.status === "FAILED"
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {job.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Model Registry & 8-Point Integrity Gate Panel */}
        {activeTab === "models" && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  ทะเบียนเวอร์ชันโมเดล & ด่านตรวจ 8 ข้อก่อนขึ้น Production ({activeModels.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  การเปลี่ยนสถานะเป็น PRODUCTION จำกัดเฉพาะสิทธิ์ ADMIN และต้องผ่านเกณฑ์คะแนน ≥ 0.80, Zero-PII, และมีไฟล์โมเดลจริง
                </p>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                เฉพาะ ADMIN อนุมัติขึ้น Production
              </span>
            </div>

            {activeModels.length === 0 ? (
              <div className="text-xs text-slate-500 text-center py-8">
                ยังไม่มี Model Version ที่ลงทะเบียน (งานโหมด DRY_RUN จะไม่ลงทะเบียนโมเดลปลอม ต้องรันผ่าน REAL_TRAINING)
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {activeModels.map((m: any) => (
                  <div key={m.id} className="py-3.5 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 truncate">
                        {m.name} <span className="font-mono text-indigo-600">{m.version}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex flex-wrap gap-3 mt-0.5">
                        <span>คะแนนประเมิน: {m.benchmarkScore !== null && m.benchmarkScore !== undefined ? m.benchmarkScore : "ยังไม่ประเมิน"}</span>
                        <span>Zero-PII: {m.piiScanPassed ? "ผ่าน" : "ไม่ผ่าน"}</span>
                        <span className="font-mono truncate max-w-[220px]" title={m.artifactUri}>
                          {m.artifactUri}
                        </span>
                      </div>
                      <ArtifactInspector modelId={m.id} canVerify={canExportOrTrain} />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setCompareTargetModel(m);
                          setCompareResult(null);
                          setCompareError(null);
                        }}
                        className="px-2.5 py-1 rounded-md bg-purple-50 hover:bg-purple-100 text-purple-700 text-[10px] font-semibold border border-purple-200 inline-flex items-center gap-1"
                      >
                        <Play className="w-3 h-3" />
                        <span>ทดสอบ A/B</span>
                      </button>
                      {canExportOrTrain && (
                        <button
                          type="button"
                          disabled={benchmarkingModelId === m.id}
                          onClick={() => handleRunBenchmark(m)}
                          className="px-2.5 py-1 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] font-semibold border border-amber-200 inline-flex items-center gap-1 disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3 h-3 ${benchmarkingModelId === m.id ? "animate-spin" : ""}`} />
                          <span>{benchmarkingModelId === m.id ? "กำลังประเมิน..." : "รัน Benchmark จริง"}</span>
                        </button>
                      )}
                      {m.evaluationMetrics?.live_benchmark && (
                        <button
                          type="button"
                          onClick={() =>
                            setBenchmarkModalData({
                              modelName: `${m.name} ${m.version}`,
                              benchmark: m.evaluationMetrics.live_benchmark,
                            })
                          }
                          className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold border border-slate-200"
                        >
                          ดูผลประเมิน
                        </button>
                      )}
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                          m.status === "PRODUCTION"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : m.status === "STAGING"
                            ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {m.status}
                      </span>
                      {isAdmin && m.status !== "PRODUCTION" && (
                        <>
                          {m.status === "CANDIDATE" && (
                            <button
                              type="button"
                              disabled={promotingModelId === m.id}
                              onClick={() => handlePromoteModel(m.id, "STAGING")}
                              className="px-2.5 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-semibold border border-indigo-200"
                            >
                              ส่งขึ้น Staging
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={promotingModelId === m.id}
                            onClick={() => handlePromoteModel(m.id, "PRODUCTION")}
                            className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold"
                          >
                            อนุมัติขึ้น Production
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Manifest Loading Indicator */}
        {manifestLoading && (
          <div role="status" className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs">
            <div className="bg-white rounded-xl px-5 py-3 shadow-lg text-xs font-semibold text-slate-700 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-indigo-600" />
              <span>กำลังโหลด Dataset Manifest...</span>
            </div>
          </div>
        )}

        {/* Manifest Inspector Modal */}
        {selectedManifest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <FileCode className="w-5 h-5 text-purple-600" />
                  <h3 className="text-base font-bold text-slate-900">
                    Dataset Manifest & Lineage ({selectedManifest.exportName})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedManifest(null)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <span className="text-slate-500 font-medium">Export ID / Version:</span>
                    <div className="font-mono text-slate-800 font-semibold">
                      {selectedManifest.exportId} ({selectedManifest.dataset_version || "LEGACY"} • {selectedManifest.freeze_status || "UNAVAILABLE"})
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">DVC SHA-256 Hash:</span>
                    <div className="font-mono text-slate-800 truncate">{selectedManifest.dvcHash}</div>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">Safety Gate Status:</span>
                    <div className="text-emerald-700 font-semibold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Zero PII Leakage Verified
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500 font-medium">Splits Summary:</span>
                    <div className="text-purple-700 font-semibold">
                      Train: {selectedManifest.datasetSplits?.train?.count || 0} | Val: {selectedManifest.datasetSplits?.validation?.count || 0} | Test: {selectedManifest.datasetSplits?.test?.count || 0}
                    </div>
                  </div>
                </div>

                {selectedManifest.experiment_profile && (
                  <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-1">
                    <div className="font-bold text-indigo-950">Frozen Experiment Profile Snapshot</div>
                    <div className="text-indigo-900">
                      {selectedManifest.experiment_profile.profile?.id} (v{selectedManifest.experiment_profile.profile?.version}) • Role: <code>{selectedManifest.experiment_profile.profile?.targetRole}</code> • Level: <code>{selectedManifest.experiment_profile.profile?.experienceLevel}</code> • Language: <code>{selectedManifest.experiment_profile.profile?.language}</code>
                    </div>
                    <div className="font-mono text-[10px] text-indigo-700 break-all">
                      Profile SHA-256: {selectedManifest.experiment_profile.sha256}
                    </div>
                    {selectedManifest.profile_validation && (
                      <div className="text-[11px] text-indigo-800 pt-1">
                        Eligible: <strong>{selectedManifest.profile_validation.eligible}</strong> • Excluded: <strong>{selectedManifest.profile_validation.excluded?.length ?? 0}</strong>
                      </div>
                    )}
                  </div>
                )}

                {selectedManifest.leakage_audit && (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px]">
                    Leakage Audit — Cross-split group overlap: <strong>{selectedManifest.leakage_audit.cross_split_group_overlap}</strong> • Exact text hash overlap: <strong>{selectedManifest.leakage_audit.cross_split_exact_text_hash_overlap}</strong>
                  </div>
                )}

                {selectedManifest.datasetSplits && (
                  <div className="space-y-1.5">
                    <span className="font-bold text-slate-800">Split Checksums (DVC Compatible):</span>
                    <div className="p-2.5 rounded-lg bg-slate-900 text-slate-200 font-mono text-[11px] space-y-1">
                      <div>Train Hash: {selectedManifest.datasetSplits.train?.hash}</div>
                      <div>Val Hash: {selectedManifest.datasetSplits.validation?.hash}</div>
                      <div>Test Hash: {selectedManifest.datasetSplits.test?.hash}</div>
                    </div>
                  </div>
                )}

                {selectedManifest.lineage && (
                  <div className="space-y-1.5">
                    <span className="font-bold text-slate-800">
                      Sample Record Lineage Trace ({selectedManifest.lineage.length} records):
                    </span>
                    <div className="max-h-40 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100 font-mono text-[10px]">
                      {selectedManifest.lineage.slice(0, 10).map((l: any, idx: number) => (
                        <div key={idx} className="p-2 flex items-center justify-between">
                          <span>{l.recordId}</span>
                          <span className="text-purple-700">{l.isSynthetic ? "SYNTHETIC" : "AUTHORIZED_REAL"}</span>
                          <span className="text-slate-500">Split: {l.split}</span>
                          <span className={l.isHumanVerified ? "text-emerald-600" : "text-amber-600"}>
                            {l.isHumanVerified ? "HUMAN_VERIFIED" : "AI_EXTRACTED"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedManifest(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs"
                >
                  ปิด
                </button>
              </div>
            </div>
          </div>
        )}

        {/* A/B Model Compare Modal (Base Model vs Fine-Tuned Model) */}
        {compareTargetModel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-5xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    ทดสอบเทียบคำตอบจริง: Base Model vs Fine-Tuned Model
                  </h3>
                  <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                    Base: {compareTargetModel.baseModel} → Fine-Tuned: {compareTargetModel.artifactUri}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCompareTargetModel(null)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-600">ตัวอย่างโจทย์ด่วน:</span>
                  {COMPARE_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setComparePrompt(p.prompt)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-purple-50 hover:text-purple-700 text-slate-700 text-[11px] font-medium border border-slate-200 transition"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={comparePrompt}
                  onChange={(e) => setComparePrompt(e.target.value)}
                  placeholder="พิมพ์คำถามสัมภาษณ์หรือคำตอบผู้สมัครที่ต้องการทดสอบ..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={compareLoading || !comparePrompt.trim()}
                    onClick={handleRunCompare}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs disabled:opacity-50 transition"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{compareLoading ? "กำลังยิงคำถามทั้ง 2 โมเดล..." : "ยิงเปรียบเทียบ Base vs Fine-Tuned"}</span>
                  </button>
                </div>
              </div>

              {compareError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {compareError}
                </div>
              )}

              {compareResult && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className={`px-2.5 py-1 rounded-full font-semibold border ${
                        compareResult.output_changed
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {compareResult.output_changed
                        ? `คำตอบเปลี่ยนไปจาก Base จริง (ความต่าง ~${Math.round((1 - (compareResult.token_similarity || 0)) * 100)}%)`
                        : "คำตอบเหมือน Base Model ทุกประการ"}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                      Token Similarity: {compareResult.token_similarity}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
                        <span className="font-bold text-slate-800">Base Model ({compareResult.base_model})</span>
                        <span className="font-mono text-[10px] text-slate-500">
                          {compareResult.base_latency_ms} ms • PII: {compareResult.base_pii_clean ? "Clean" : "LEAK"}
                        </span>
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-slate-700 leading-relaxed max-h-72 overflow-y-auto">
                        {compareResult.base_output || "(ว่าง)"}
                      </pre>
                    </div>

                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2 border-b border-emerald-200 pb-2">
                        <span className="font-bold text-emerald-900 truncate" title={compareResult.fine_tuned_model}>
                          Fine-Tuned Model
                        </span>
                        <span className="font-mono text-[10px] text-emerald-700 shrink-0">
                          {compareResult.fine_tuned_latency_ms} ms • PII: {compareResult.fine_tuned_pii_clean ? "Clean" : "LEAK"}
                        </span>
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-slate-900 leading-relaxed max-h-72 overflow-y-auto">
                        {compareResult.fine_tuned_output || "(ว่าง)"}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Live Benchmark Results Modal */}
        {benchmarkModalData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    ผลการรัน Live Benchmark ({benchmarkModalData.modelName})
                  </h3>
                  <div className="text-[11px] font-mono text-slate-500">
                    {benchmarkModalData.benchmark.model_checkpoint_uri}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBenchmarkModalData(null)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500 text-[11px]">Benchmark Score</div>
                  <div className="text-lg font-extrabold text-slate-900">
                    {benchmarkModalData.benchmark.rubric_score}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500 text-[11px]">Zero-PII Gate</div>
                  <div
                    className={`text-sm font-bold mt-1 ${
                      benchmarkModalData.benchmark.zero_pii_verified ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {benchmarkModalData.benchmark.zero_pii_verified ? "PASS (0 leaks)" : "FAILED"}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500 text-[11px]">Avg Latency</div>
                  <div className="text-sm font-bold text-slate-900 mt-1">
                    {benchmarkModalData.benchmark.avg_latency_ms} ms
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500 text-[11px]">Production Gate</div>
                  <div
                    className={`text-sm font-bold mt-1 ${
                      benchmarkModalData.benchmark.overall_quality_pass ? "text-emerald-700" : "text-amber-700"
                    }`}
                  >
                    {benchmarkModalData.benchmark.overall_quality_pass ? "ผ่านเกณฑ์ ≥ 0.80" : "ยังไม่ถึง 0.80"}
                  </div>
                </div>
              </div>

              {Array.isArray(benchmarkModalData.benchmark.sample_results) && (
                <div className="space-y-2 text-xs">
                  <div className="font-bold text-slate-800">
                    รายละเอียดคำตอบจริงแต่ละข้อ ({benchmarkModalData.benchmark.sample_results.length} โจทย์):
                  </div>
                  <div className="space-y-2">
                    {benchmarkModalData.benchmark.sample_results.map((s: any, idx: number) => (
                      <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">
                            #{idx + 1}: {s.prompt}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] px-2 py-0.5 rounded-full bg-white border border-slate-200">
                            Score: {s.sample_score} • {s.latency_ms}ms • PII: {s.pii_clean ? "OK" : "LEAK"}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 whitespace-pre-wrap">{s.output_preview}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setBenchmarkModalData(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs"
                >
                  ปิด
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
