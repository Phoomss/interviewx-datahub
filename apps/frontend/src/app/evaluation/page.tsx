"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Cpu,
  Download,
  FlaskConical,
  GitCompare,
  History,
  Play,
  RefreshCw,
  Save,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useRole } from "@/context/RoleContext";
import { ExperimentProfileEditor, type Profile } from "@/components/training/ExperimentProfileEditor";
import { MetricComparisonChart } from "@/components/evaluation/MetricComparisonChart";
import {
  PLAYGROUND_PROMPT_TEMPLATES,
  STAGE4_TASKS,
  formatMetricValue,
  formatRatePercent,
  type Stage4ModelVariant,
  type Stage4Provider,
} from "@/lib/stage4-evaluation";

function formatApiError(err: any, fallback: string) {
  const raw = err?.message;
  if (Array.isArray(raw)) return raw.join(", ");
  if (typeof raw === "string" && raw.trim()) return raw;
  return fallback;
}

type Stage4Tab = "playground" | "compare" | "eval" | "benchmark" | "history" | "expert";

export default function EvaluationBenchmarkLabPage() {
  const { role } = useRole();
  const canRunExperiments = role === "ADMIN" || role === "ML_ENGINEER" || role === "RESEARCHER";
  const canReview = canRunExperiments || role === "ANNOTATOR";

  const [activeTab, setActiveTab] = useState<Stage4Tab>("playground");
  const [experimentProfile, setExperimentProfile] = useState<Profile | null>(null);
  const [profileValid, setProfileValid] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Shared loaded state
  const [loadingInit, setLoadingInit] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const [ollamaStatus, setOllamaStatus] = useState<any | null>(null);
  const [compatResult, setCompatResult] = useState<any | null>(null);
  const [compatBusy, setCompatBusy] = useState(false);
  const [evalDatasets, setEvalDatasets] = useState<any[]>([]);
  const [experiments, setExperiments] = useState<any[]>([]);
  const [expertData, setExpertData] = useState<{ reviews: any[]; inter_rater_agreement: any }>({
    reviews: [],
    inter_rater_agreement: { status: "UNAVAILABLE", paired_items: 0 },
  });

  // Tab 1: Playground state
  const [pgProvider, setPgProvider] = useState<Stage4Provider>("mock");
  const [pgModelId, setPgModelId] = useState("scb10x/llama3.1-typhoon2-8b-instruct");
  const [pgVariant, setPgVariant] = useState<Stage4ModelVariant>("base");
  const [pgTaskType, setPgTaskType] = useState<string>("interview_answer_evaluation");
  const [pgSystemPrompt, setPgSystemPrompt] = useState<string>(PLAYGROUND_PROMPT_TEMPLATES[0].systemPrompt);
  const [pgPrompt, setPgPrompt] = useState<string>(PLAYGROUND_PROMPT_TEMPLATES[0].prompt);
  const [pgTemperature, setPgTemperature] = useState(0.2);
  const [pgTopP, setPgTopP] = useState(0.9);
  const [pgTopK, setPgTopK] = useState(40);
  const [pgMaxTokens, setPgMaxTokens] = useState(512);
  const [pgContextLength, setPgContextLength] = useState(2048);
  const [pgSeed, setPgSeed] = useState(42);
  const [pgExpectJson, setPgExpectJson] = useState(true);
  const [pgExpName, setPgExpName] = useState("Playground Experiment 1");
  const [pgRunning, setPgRunning] = useState(false);
  const [pgSaving, setPgSaving] = useState(false);
  const [pgResult, setPgResult] = useState<any | null>(null);

  // Tab 2: Side-by-Side Compare state
  const [cmpName, setCmpName] = useState("Base vs Fine-Tuned Comparison");
  const [cmpMode, setCmpMode] = useState("base_vs_finetuned");
  const [cmpPrompt, setCmpPrompt] = useState("Explain REST API idempotency for a junior Backend Developer.");
  const [cmpAnswer, setCmpAnswer] = useState("I use an Idempotency-Key header stored in PostgreSQL with a unique constraint.");
  const [cmpBaseModel, setCmpBaseModel] = useState("scb10x/llama3.1-typhoon2-8b-instruct");
  const [cmpFtModel, setCmpFtModel] = useState("scb10x/llama3.1-typhoon2-8b-instruct");
  const [cmpProvider, setCmpProvider] = useState<Stage4Provider>("mock");
  const [cmpRunning, setCmpRunning] = useState(false);
  const [cmpResult, setCmpResult] = useState<any | null>(null);

  // Tab 3: Evaluation Lab state
  const [evalName, setEvalName] = useState("Stage 4 Frozen Test Evaluation");
  const [evalDatasetId, setEvalDatasetId] = useState("");
  const [evalTaskType, setEvalTaskType] = useState("interview_answer_evaluation");
  const [evalRubricVersion, setEvalRubricVersion] = useState("rubric-v1");
  const [evalProvider, setEvalProvider] = useState<Stage4Provider>("mock");
  const [evalModelId, setEvalModelId] = useState("scb10x/llama3.1-typhoon2-8b-instruct");
  const [evalVariant, setEvalVariant] = useState<Stage4ModelVariant>("base");
  const [evalSingleQuestion, setEvalSingleQuestion] = useState("Explain PostgreSQL B-Tree indexing.");
  const [evalSingleAnswer, setEvalSingleAnswer] = useState("B-Tree indexes speed up equality and range queries.");
  const [evalRunning, setEvalRunning] = useState(false);
  const [evalResult, setEvalResult] = useState<any | null>(null);
  const [datasetValidationInfo, setDatasetValidationInfo] = useState<any | null>(null);

  // Tab 4: Benchmark Lab state
  const [benchName, setBenchName] = useState("Multi-Model Benchmark Run");
  const [benchDatasetId, setBenchDatasetId] = useState("");
  const [benchTaskType, setBenchTaskType] = useState("interview_answer_evaluation");
  const [benchRubricVersion, setBenchRubricVersion] = useState("rubric-v1");
  const [benchRepetitions, setBenchRepetitions] = useState(1);
  const [benchTimeout, setBenchTimeout] = useState(60);
  const [benchProvider, setBenchProvider] = useState<Stage4Provider>("mock");
  const [benchBaseModel, setBenchBaseModel] = useState("scb10x/llama3.1-typhoon2-8b-instruct");
  const [benchCompareModel, setBenchCompareModel] = useState("unsloth/gemma-2-9b-it-bnb-4bit");
  const [benchRunning, setBenchRunning] = useState(false);
  const [benchResult, setBenchResult] = useState<any | null>(null);

  // Tab 5: Experiment History state
  const [historyTypeFilter, setHistoryTypeFilter] = useState("");
  const [historyModeFilter, setHistoryModeFilter] = useState("");
  const [historySearch, setHistorySearch] = useState("");
  const [selectedExperiment, setSelectedExperiment] = useState<any | null>(null);
  const [compareExpIds, setCompareExpIds] = useState<string[]>([]);
  const [expCompareResult, setExpCompareResult] = useState<any | null>(null);

  // Tab 6: Expert Evaluation state
  const [expertExpId, setExpertExpId] = useState("");
  const [expertRecordId, setExpertRecordId] = useState("test-rec-1");
  const [expertModelSlot, setExpertModelSlot] = useState("slot-1");
  const [expertBlinded, setExpertBlinded] = useState(true);
  const [expertRubricVersion, setExpertRubricVersion] = useState("rubric-v1");
  const [expertScoreTech, setExpertScoreTech] = useState(8);
  const [expertScoreClarity, setExpertScoreClarity] = useState(8);
  const [expertOverall, setExpertOverall] = useState(8);
  const [expertComments, setExpertComments] = useState("");
  const [expertSaving, setExpertSaving] = useState(false);

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast((cur) => (cur?.message === message ? null : cur)), 4500);
  };

  const loadAll = async () => {
    setLoadingInit(true);
    setInitError(null);
    try {
      const [resOllama, resDatasets, resExps, resExpert] = await Promise.all([
        apiFetch("/evaluation/ollama/status"),
        apiFetch("/evaluation/datasets"),
        apiFetch("/evaluation/experiments"),
        apiFetch("/evaluation/expert-reviews"),
      ]);
      if (resOllama.ok) setOllamaStatus(await resOllama.json());
      if (resDatasets.ok) {
        const list = await resDatasets.json();
        setEvalDatasets(Array.isArray(list) ? list : []);
        const firstEligible = (Array.isArray(list) ? list : []).find((d: any) => d.evaluation_eligible);
        if (firstEligible) {
          setEvalDatasetId((cur) => cur || firstEligible.id);
          setBenchDatasetId((cur) => cur || firstEligible.id);
        }
      }
      if (resExps.ok) {
        const list = await resExps.json();
        setExperiments(Array.isArray(list) ? list : []);
        if (Array.isArray(list) && list.length > 0) {
          setExpertExpId((cur) => cur || list[0].id);
        }
      }
      if (resExpert.ok) {
        setExpertData(await resExpert.json());
      }
    } catch {
      setInitError("Could not load Stage 4 Evaluation & Benchmarking data from backend.");
    } finally {
      setLoadingInit(false);
    }
  };

  useEffect(() => {
    void loadAll();
    if (typeof window !== "undefined") {
      const tabParam = new URLSearchParams(window.location.search).get("tab") as Stage4Tab | null;
      if (tabParam && ["playground", "compare", "eval", "benchmark", "history", "expert"].includes(tabParam)) {
        setActiveTab(tabParam);
      }
    }
  }, []);

  const refreshExperiments = async () => {
    const params = new URLSearchParams();
    if (historyTypeFilter) params.set("type", historyTypeFilter);
    if (historyModeFilter) params.set("executionMode", historyModeFilter);
    if (historySearch.trim()) params.set("search", historySearch.trim());
    const qs = params.toString() ? `?${params.toString()}` : "";
    const res = await apiFetch(`/evaluation/experiments${qs}`);
    if (res.ok) setExperiments(await res.json());
  };

  const handleCheckCompatibility = async (modelVersionId: string) => {
    setCompatBusy(true);
    try {
      const res = await apiFetch("/evaluation/ollama/compatibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modelVersionId }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(formatApiError(json, "Compatibility check failed"));
      setCompatResult(json);
    } catch (err: any) {
      showToast(err.message || "Compatibility check failed", "error");
    } finally {
      setCompatBusy(false);
    }
  };

  const handleRunPlayground = async () => {
    setPgRunning(true);
    setPgResult(null);
    try {
      const res = await apiFetch("/evaluation/playground/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: pgProvider,
          modelId: pgModelId,
          modelVariant: pgVariant,
          systemPrompt: pgSystemPrompt,
          messages: [{ role: "user", content: pgPrompt }],
          temperature: Number(pgTemperature),
          topP: Number(pgTopP),
          topK: Number(pgTopK),
          maxTokens: Number(pgMaxTokens),
          contextLength: Number(pgContextLength),
          seed: Number(pgSeed),
          expectJson: pgExpectJson,
          taskType: pgTaskType,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(formatApiError(json, "Inference failed"));
      setPgResult(json);
      showToast(
        json.is_mock
          ? "Mock inference completed (offline test response — not real model output)"
          : `Inference completed via ${json.provider}`,
        json.error ? "error" : "success",
      );
    } catch (err: any) {
      showToast(err.message || "Inference failed", "error");
    } finally {
      setPgRunning(false);
    }
  };

  const handleSavePlayground = async () => {
    if (!pgResult) return;
    if (!profileValid) {
      showToast("Validate the experiment profile before saving", "error");
      return;
    }
    setPgSaving(true);
    try {
      const res = await apiFetch("/evaluation/playground/experiments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experimentName: pgExpName,
          taskType: pgTaskType,
          experimentProfile: experimentProfile || undefined,
          request: {
            provider: pgProvider,
            modelId: pgModelId,
            modelVariant: pgVariant,
            prompt: pgPrompt,
            temperature: Number(pgTemperature),
            maxTokens: Number(pgMaxTokens),
            seed: Number(pgSeed),
          },
          result: pgResult,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(formatApiError(json, "Could not save playground experiment"));
      showToast(`Saved playground experiment ${json.id}`, "success");
      await refreshExperiments();
    } catch (err: any) {
      showToast(err.message || "Could not save experiment", "error");
    } finally {
      setPgSaving(false);
    }
  };

  const handleRunCompare = async () => {
    if (!profileValid) {
      showToast("Validate the experiment profile before comparing", "error");
      return;
    }
    setCmpRunning(true);
    setCmpResult(null);
    try {
      const res = await apiFetch("/evaluation/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          comparisonName: cmpName,
          comparisonMode: cmpMode,
          prompt: cmpPrompt,
          candidateAnswer: cmpAnswer || undefined,
          expectJson: true,
          experimentProfile: experimentProfile || undefined,
          models: [
            { provider: cmpProvider, modelId: cmpBaseModel, modelVariant: "base", label: `Base: ${cmpBaseModel}` },
            { provider: cmpProvider, modelId: cmpFtModel, modelVariant: "fine_tuned", label: `Fine-tuned: ${cmpFtModel}` },
          ],
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(formatApiError(json, "Comparison failed"));
      setCmpResult(json);
      showToast(`Comparison ${json.id} finished (${json.status})`, json.status === "FAILED" ? "error" : "success");
      await refreshExperiments();
    } catch (err: any) {
      showToast(err.message || "Comparison failed", "error");
    } finally {
      setCmpRunning(false);
    }
  };

  const handleValidateEvalDataset = async (id: string) => {
    if (!id) return;
    setDatasetValidationInfo(null);
    try {
      const res = await apiFetch(`/evaluation/datasets/${encodeURIComponent(id)}/validate`, { method: "POST" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(formatApiError(json, "Dataset validation failed"));
      setDatasetValidationInfo(json);
      showToast(`Validated frozen test split (${json.test_split_count} records, 0 train/test overlap)`, "success");
    } catch (err: any) {
      showToast(err.message || "Dataset validation failed", "error");
    }
  };

  const handleRunEvaluation = async () => {
    if (!profileValid) {
      showToast("Validate the experiment profile before evaluating", "error");
      return;
    }
    setEvalRunning(true);
    setEvalResult(null);
    try {
      const body: Record<string, any> = {
        evaluationName: evalName,
        taskType: evalTaskType,
        rubricVersion: evalRubricVersion,
        provider: evalProvider,
        modelId: evalModelId,
        modelVariant: evalVariant,
        experimentProfile: experimentProfile || undefined,
      };
      if (evalDatasetId) {
        body.datasetExportId = evalDatasetId;
      } else {
        body.singleRecord = {
          question: evalSingleQuestion,
          candidateAnswer: evalSingleAnswer,
        };
      }
      const res = await apiFetch("/evaluation/runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(formatApiError(json, "Evaluation run failed"));
      setEvalResult(json);
      showToast(`Evaluation ${json.id} finished (${json.status})`, json.status === "FAILED" ? "error" : "success");
      await refreshExperiments();
    } catch (err: any) {
      showToast(err.message || "Evaluation run failed", "error");
    } finally {
      setEvalRunning(false);
    }
  };

  const handleRunBenchmark = async () => {
    if (!benchDatasetId) {
      showToast("Select a frozen eligible evaluation dataset first", "error");
      return;
    }
    if (!profileValid) {
      showToast("Validate the experiment profile before benchmarking", "error");
      return;
    }
    setBenchRunning(true);
    setBenchResult(null);
    try {
      const res = await apiFetch("/evaluation/benchmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          benchmarkName: benchName,
          datasetExportId: benchDatasetId,
          taskType: benchTaskType,
          rubricVersion: benchRubricVersion,
          repetitions: Number(benchRepetitions),
          timeoutSeconds: Number(benchTimeout),
          experimentProfile: experimentProfile || undefined,
          models: [
            { provider: benchProvider, modelId: benchBaseModel, modelVariant: "base", label: `Base: ${benchBaseModel}` },
            { provider: benchProvider, modelId: benchCompareModel, modelVariant: "fine_tuned", label: `Fine-tuned: ${benchCompareModel}` },
          ],
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(formatApiError(json, "Benchmark execution failed"));
      setBenchResult(json);
      setExpertExpId(json.id);
      showToast(`Benchmark ${json.id} completed (${json.status})`, json.status === "FAILED" ? "error" : "success");
      await refreshExperiments();
    } catch (err: any) {
      showToast(err.message || "Benchmark execution failed", "error");
    } finally {
      setBenchRunning(false);
    }
  };

  const handleExportEvidence = async (experimentId: string, format: "json" | "jsonl" | "csv") => {
    try {
      const res = await apiFetch(`/evaluation/experiments/${encodeURIComponent(experimentId)}/export?format=${format}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(formatApiError(err, "Evidence export failed"));
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${experimentId}-evidence.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(`Exported ${format.toUpperCase()} research evidence for ${experimentId}`, "success");
    } catch (err: any) {
      showToast(err.message || "Evidence export failed", "error");
    }
  };

  const handleCompareExperiments = async () => {
    if (compareExpIds.length < 2) {
      showToast("Select at least 2 experiments to compare", "error");
      return;
    }
    try {
      const res = await apiFetch("/evaluation/experiments/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experimentIds: compareExpIds }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(formatApiError(json, "Experiment comparison failed"));
      setExpCompareResult(json);
    } catch (err: any) {
      showToast(err.message || "Experiment comparison failed", "error");
    }
  };

  const handleSubmitExpertReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expertExpId) {
      showToast("Select or enter an Experiment ID first", "error");
      return;
    }
    setExpertSaving(true);
    try {
      const res = await apiFetch("/evaluation/expert-reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experimentId: expertExpId,
          recordId: expertRecordId,
          modelSlot: expertModelSlot,
          blinded: expertBlinded,
          rubricVersion: expertRubricVersion,
          dimensionScores: {
            technical_accuracy: Number(expertScoreTech),
            explanation_clarity: Number(expertScoreClarity),
          },
          overallScore: Number(expertOverall),
          comments: expertComments || undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(formatApiError(json, "Could not submit expert review"));
      showToast(`Recorded human expert review ${json.id} (${json.reviewer_ref})`, "success");
      setExpertComments("");
      const revRes = await apiFetch("/evaluation/expert-reviews");
      if (revRes.ok) setExpertData(await revRes.json());
    } catch (err: any) {
      showToast(err.message || "Could not submit expert review", "error");
    } finally {
      setExpertSaving(false);
    }
  };

  const registeredModels = ollamaStatus?.registered_base_models || [];
  const installedOllamaModels = ollamaStatus?.ollama?.installed_models || [];
  const fineTunedArtifacts = ollamaStatus?.fine_tuned_artifacts || [];

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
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

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-violet-600 mb-1 flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4" /> Stage 4 • Model Evaluation, Benchmarking, Ollama &amp; Research Evidence
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Evaluation &amp; Benchmark Lab
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Experiment with Ollama &amp; registered models, compare Base vs Fine-tuned outputs, evaluate frozen test splits, and export reproducible research evidence.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={loadAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingInit ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <Link
              href="/datasets"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
            >
              <span>Dataset &amp; Training Lab</span>
            </Link>
          </div>
        </div>

        {initError && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center justify-between">
            <span>{initError}</span>
            <button type="button" onClick={loadAll} className="underline font-semibold">Retry</button>
          </div>
        )}

        {canRunExperiments && (
          <ExperimentProfileEditor
            onChange={(profile, valid) => {
              setExperimentProfile(profile);
              setProfileValid(valid);
            }}
          />
        )}

        {/* Navigation Tabs */}
        <div className="bg-white rounded-2xl border border-slate-200 p-1.5 shadow-2xs grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 text-xs font-semibold">
          {([
            ["playground", "1. Model Playground", Cpu],
            ["compare", "2. Model Compare", GitCompare],
            ["eval", "3. Evaluation Lab", ShieldCheck],
            ["benchmark", "4. Benchmark Lab", BarChart3],
            ["history", `5. History (${experiments.length})`, History],
            ["expert", `6. Expert Eval (${expertData.reviews.length})`, UserCheck],
          ] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === id
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: MODEL PLAYGROUND & OLLAMA */}
        {activeTab === "playground" && (
          <div className="space-y-6">
            {/* Ollama Local Discovery & Artifact Compatibility Panel */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-violet-600" />
                    Ollama Local Runtime &amp; Artifact Compatibility
                  </h2>
                  <p className="text-xs text-slate-500">
                    Read-only discovery separates locally installed Ollama models, registered DataHub base models, and fine-tuned artifacts requiring GGUF conversion.
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                    ollamaStatus?.ollama?.connected
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  Ollama: {ollamaStatus?.ollama?.connected ? `Connected (v${ollamaStatus.ollama.version || "local"})` : "Disconnected / Offline"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                  <div className="font-bold text-slate-800">Locally Installed Ollama Models ({installedOllamaModels.length})</div>
                  {installedOllamaModels.length === 0 ? (
                    <p className="text-slate-500">No local Ollama models detected (offline or none installed).</p>
                  ) : (
                    <ul className="space-y-1">
                      {installedOllamaModels.map((m: any) => (
                        <li key={m.name} className="font-mono text-[11px] text-slate-800 flex justify-between">
                          <span className="truncate">{m.name}</span>
                          <span className="text-slate-500">{m.quantization_level || m.parameter_size || "local"}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                  <div className="font-bold text-slate-800">Registered Base Models ({registeredModels.length})</div>
                  <ul className="space-y-1">
                    {registeredModels.map((m: any) => (
                      <li key={m.id} className="text-[11px] text-slate-700 truncate">
                        <span className="font-mono">{m.id}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                  <div className="font-bold text-slate-800">Fine-Tuned Artifacts ({fineTunedArtifacts.length})</div>
                  {fineTunedArtifacts.length === 0 ? (
                    <p className="text-slate-500">No registered fine-tuned artifacts yet.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {fineTunedArtifacts.slice(0, 5).map((art: any) => (
                        <div key={art.id} className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="truncate font-mono">{art.name} {art.version}</span>
                          <button
                            type="button"
                            disabled={compatBusy}
                            onClick={() => handleCheckCompatibility(art.id)}
                            className="shrink-0 px-2 py-0.5 rounded border border-violet-200 bg-violet-50 text-violet-800 font-semibold"
                          >
                            Check Ollama
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {compatResult && (
                <div className="rounded-xl border border-violet-200 bg-violet-50/40 p-3 text-xs space-y-1">
                  <div className="font-bold text-violet-950">
                    Compatibility Verdict: {compatResult.compatibility_status} • Directly Runnable by Ollama:{" "}
                    {compatResult.directly_runnable_by_ollama ? "YES" : "NO"}
                  </div>
                  <div className="text-[11px] text-slate-700 font-mono break-all">
                    Artifact: {compatResult.artifact_uri} ({compatResult.artifact_category})
                  </div>
                  {Array.isArray(compatResult.recommended_steps) &&
                    compatResult.recommended_steps.map((s: string, i: number) => (
                      <div key={i} className="text-[11px] text-slate-700">• {s}</div>
                    ))}
                </div>
              )}
            </div>

            {/* Playground Form & Result */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Model Playground &amp; Inference Controls</h2>
                <div className="flex flex-wrap gap-1.5">
                  {PLAYGROUND_PROMPT_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setPgTaskType(tpl.taskType);
                        setPgSystemPrompt(tpl.systemPrompt);
                        setPgPrompt(tpl.prompt);
                        setPgExpectJson(tpl.expectJson);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-violet-50 hover:text-violet-700 text-[11px] font-medium border border-slate-200"
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <label className="space-y-1 font-semibold text-slate-700">
                  <span>Provider</span>
                  <select
                    value={pgProvider}
                    onChange={(e) => setPgProvider(e.target.value as Stage4Provider)}
                    className="block w-full rounded-xl border border-slate-200 p-2 bg-white font-medium"
                  >
                    <option value="mock">Mock Provider (Offline Verification)</option>
                    <option value="ollama">Ollama Local Inference</option>
                    <option value="gpu_worker">Colab / Self-Hosted GPU Worker</option>
                  </select>
                </label>

                <label className="space-y-1 font-semibold text-slate-700">
                  <span>Model Identifier</span>
                  <input
                    value={pgModelId}
                    onChange={(e) => setPgModelId(e.target.value)}
                    className="block w-full rounded-xl border border-slate-200 p-2 font-mono"
                  />
                </label>

                <label className="space-y-1 font-semibold text-slate-700">
                  <span>Model Variant</span>
                  <select
                    value={pgVariant}
                    onChange={(e) => setPgVariant(e.target.value as Stage4ModelVariant)}
                    className="block w-full rounded-xl border border-slate-200 p-2 bg-white font-medium"
                  >
                    <option value="base">Base Model</option>
                    <option value="fine_tuned">Fine-Tuned Model</option>
                    <option value="local">Local Ollama Model</option>
                  </select>
                </label>

                <label className="space-y-1 font-semibold text-slate-700">
                  <span>Evaluation Task</span>
                  <select
                    value={pgTaskType}
                    onChange={(e) => setPgTaskType(e.target.value)}
                    className="block w-full rounded-xl border border-slate-200 p-2 bg-white font-medium"
                  >
                    {STAGE4_TASKS.map((t) => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                <label className="space-y-1 text-slate-700"><span>Temperature</span><input type="number" step="0.05" min="0" max="2" value={pgTemperature} onChange={(e) => setPgTemperature(Number(e.target.value))} className="block w-full rounded-lg border p-2" /></label>
                <label className="space-y-1 text-slate-700"><span>Top-p</span><input type="number" step="0.05" min="0.05" max="1" value={pgTopP} onChange={(e) => setPgTopP(Number(e.target.value))} className="block w-full rounded-lg border p-2" /></label>
                <label className="space-y-1 text-slate-700"><span>Top-k</span><input type="number" min="1" max="200" value={pgTopK} onChange={(e) => setPgTopK(Number(e.target.value))} className="block w-full rounded-lg border p-2" /></label>
                <label className="space-y-1 text-slate-700"><span>Max Tokens</span><input type="number" min="1" max="8192" value={pgMaxTokens} onChange={(e) => setPgMaxTokens(Number(e.target.value))} className="block w-full rounded-lg border p-2" /></label>
                <label className="space-y-1 text-slate-700"><span>Context Length</span><input type="number" min="128" max="131072" value={pgContextLength} onChange={(e) => setPgContextLength(Number(e.target.value))} className="block w-full rounded-lg border p-2" /></label>
                <label className="space-y-1 text-slate-700"><span>Seed</span><input type="number" min="0" value={pgSeed} onChange={(e) => setPgSeed(Number(e.target.value))} className="block w-full rounded-lg border p-2" /></label>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1 font-semibold text-slate-700">
                  <span>System Prompt</span>
                  <textarea rows={3} value={pgSystemPrompt} onChange={(e) => setPgSystemPrompt(e.target.value)} className="block w-full rounded-xl border border-slate-200 p-2.5 font-normal" />
                </label>
                <label className="space-y-1 font-semibold text-slate-700">
                  <span>User Prompt / Input</span>
                  <textarea rows={3} value={pgPrompt} onChange={(e) => setPgPrompt(e.target.value)} className="block w-full rounded-xl border border-slate-200 p-2.5 font-normal" />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs text-slate-700">
                  <input type="checkbox" checked={pgExpectJson} onChange={(e) => setPgExpectJson(e.target.checked)} />
                  <span>Expect Structured JSON Output</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    value={pgExpName}
                    onChange={(e) => setPgExpName(e.target.value)}
                    placeholder="Experiment name"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    disabled={!canRunExperiments || pgRunning || !pgPrompt.trim()}
                    onClick={handleRunPlayground}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{pgRunning ? "Running Inference..." : "Run Inference"}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!canRunExperiments || !pgResult || pgSaving || !profileValid}
                    onClick={handleSavePlayground}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{pgSaving ? "Saving..." : "Save Experiment"}</span>
                  </button>
                </div>
              </div>

              {pgResult && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${pgResult.is_mock ? "bg-amber-50 text-amber-800 border-amber-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}>
                      {pgResult.is_mock ? "MOCK RESPONSE" : "REAL RESPONSE"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 font-mono text-[11px]">
                      {pgResult.provider} • {pgResult.model_id}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 font-mono text-[11px]">
                      Latency: {formatMetricValue(pgResult.total_duration_ms, "ms", 1)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 font-mono text-[11px]">
                      Tokens: {pgResult.input_tokens ?? "UNAVAILABLE"} in / {pgResult.output_tokens ?? "UNAVAILABLE"} out • {formatMetricValue(pgResult.tokens_per_second, "tok/s", 1)}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full font-semibold text-[11px] border ${pgResult.json_valid ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}>
                      JSON Valid: {pgResult.json_valid === null ? "N/A" : pgResult.json_valid ? "YES" : "NO"}
                    </span>
                  </div>
                  {pgResult.error && <div role="alert" className="text-rose-700 font-semibold">{pgResult.error}</div>}
                  <pre className="rounded-lg bg-white border border-slate-200 p-3 whitespace-pre-wrap break-words max-h-64 overflow-auto font-mono text-[11px]">
                    {pgResult.structured_output ? JSON.stringify(pgResult.structured_output, null, 2) : pgResult.generated_text || "(empty)"}
                  </pre>
                  <details className="text-[11px] text-slate-600">
                    <summary className="cursor-pointer font-semibold">Effective Configuration &amp; Raw Telemetry</summary>
                    <pre className="mt-2 whitespace-pre-wrap break-all">{JSON.stringify({ effective_config: pgResult.effective_config, provider_metadata: pgResult.provider_metadata }, null, 2)}</pre>
                  </details>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: SIDE-BY-SIDE MODEL COMPARISON */}
        {activeTab === "compare" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <h2 className="text-base font-bold text-slate-900">Side-by-Side Model Comparison (Base vs Fine-Tuned / Multi-Model)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <label className="space-y-1 font-semibold text-slate-700"><span>Comparison Name</span><input value={cmpName} onChange={(e) => setCmpName(e.target.value)} className="block w-full rounded-xl border p-2" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Mode</span>
                <select value={cmpMode} onChange={(e) => setCmpMode(e.target.value)} className="block w-full rounded-xl border p-2 bg-white">
                  <option value="base_vs_finetuned">Base vs Fine-Tuned</option>
                  <option value="model_a_vs_b">Model A vs Model B</option>
                  <option value="config_ab">Same Model Config A/B</option>
                </select>
              </label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Base / Model A</span><input value={cmpBaseModel} onChange={(e) => setCmpBaseModel(e.target.value)} className="block w-full rounded-xl border p-2 font-mono" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Fine-Tuned / Model B</span><input value={cmpFtModel} onChange={(e) => setCmpFtModel(e.target.value)} className="block w-full rounded-xl border p-2 font-mono" /></label>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <label className="space-y-1 font-semibold text-slate-700"><span>Shared Interview Question / Prompt</span><textarea rows={3} value={cmpPrompt} onChange={(e) => setCmpPrompt(e.target.value)} className="block w-full rounded-xl border p-2.5 font-normal" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Candidate Answer (for Evidence Validation)</span><textarea rows={3} value={cmpAnswer} onChange={(e) => setCmpAnswer(e.target.value)} className="block w-full rounded-xl border p-2.5 font-normal" /></label>
            </div>
            <div className="flex items-center justify-between gap-3 text-xs">
              <label className="flex items-center gap-2 font-semibold text-slate-700">
                <span>Provider:</span>
                <select value={cmpProvider} onChange={(e) => setCmpProvider(e.target.value as Stage4Provider)} className="rounded-lg border p-1.5 bg-white">
                  <option value="mock">Mock Provider (Offline)</option>
                  <option value="ollama">Ollama Local</option>
                  <option value="gpu_worker">GPU Worker</option>
                </select>
              </label>
              <button
                type="button"
                disabled={!canRunExperiments || cmpRunning || !profileValid}
                onClick={handleRunCompare}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold disabled:opacity-50"
              >
                <GitCompare className="w-4 h-4" />
                <span>{cmpRunning ? "Comparing..." : "Run Side-by-Side Comparison"}</span>
              </button>
            </div>

            {cmpResult && (
              <div className="space-y-4 pt-3 border-t border-slate-100">
                <MetricComparisonChart
                  items={(cmpResult.slot_results || []).map((s: any) => ({
                    label: s.label,
                    modelId: s.model_id,
                    variant: s.model_variant,
                    status: s.inference?.error ? "FAILED" : s.inference?.is_mock ? "MOCK_COMPLETED" : "COMPLETED",
                    isMock: Boolean(s.inference?.is_mock),
                    sampleCount: s.quality_metrics?.sample_count ?? 1,
                    meanRubricScore: s.quality_metrics?.mean_rubric_score ?? null,
                    jsonValidityRate: s.quality_metrics?.json_validity_rate ?? null,
                    successRate: s.quality_metrics?.success_rate ?? null,
                    meanLatencyMs: s.performance_metrics?.mean_latency_ms ?? null,
                    p95LatencyMs: s.performance_metrics?.p95_latency_ms ?? null,
                    tokensPerSecond: s.performance_metrics?.mean_tokens_per_second ?? null,
                  }))}
                  baseVsFineTuned={cmpResult.base_vs_finetuned}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {(cmpResult.slot_results || []).map((s: any) => (
                    <div key={s.slot_index} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                      <div className="font-bold text-slate-900">{s.label}</div>
                      <div className="text-[11px] font-mono text-slate-500">
                        Template: {s.chat_template || "default"} • Latency: {formatMetricValue(s.inference?.total_duration_ms, "ms", 1)}
                      </div>
                      <pre className="rounded-lg bg-white border p-2.5 whitespace-pre-wrap break-words max-h-56 overflow-auto font-mono text-[11px]">
                        {s.inference?.structured_output ? JSON.stringify(s.inference.structured_output, null, 2) : s.inference?.generated_text || s.inference?.error}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: EVALUATION LAB */}
        {activeTab === "eval" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <h2 className="text-base font-bold text-slate-900">Evaluation Lab (Frozen Test Split &amp; Single-Record Rubric Validation)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1 font-semibold text-slate-700"><span>Evaluation Run Name</span><input value={evalName} onChange={(e) => setEvalName(e.target.value)} className="block w-full rounded-xl border p-2" /></label>
              <label className="space-y-1 font-semibold text-slate-700">
                <span>Frozen Evaluation Dataset (Test Split Only)</span>
                <select value={evalDatasetId} onChange={(e) => setEvalDatasetId(e.target.value)} className="block w-full rounded-xl border p-2 bg-white">
                  <option value="">-- Single Record Mode (No Frozen Dataset) --</option>
                  {evalDatasets.map((d: any) => (
                    <option key={d.id} value={d.id}>
                      {d.export_name} ({d.dataset_version} • {d.freeze_status} • test={d.splits?.test ?? 0}){d.evaluation_eligible ? "" : " [INELIGIBLE]"}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Task Type</span>
                <select value={evalTaskType} onChange={(e) => setEvalTaskType(e.target.value)} className="block w-full rounded-xl border p-2 bg-white">
                  {STAGE4_TASKS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Rubric Version</span><input value={evalRubricVersion} onChange={(e) => setEvalRubricVersion(e.target.value)} className="block w-full rounded-xl border p-2" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Provider</span>
                <select value={evalProvider} onChange={(e) => setEvalProvider(e.target.value as Stage4Provider)} className="block w-full rounded-xl border p-2 bg-white">
                  <option value="mock">Mock Provider (Offline)</option>
                  <option value="ollama">Ollama Local</option>
                  <option value="gpu_worker">GPU Worker</option>
                </select>
              </label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Model ID</span><input value={evalModelId} onChange={(e) => setEvalModelId(e.target.value)} className="block w-full rounded-xl border p-2 font-mono" /></label>
            </div>

            {!evalDatasetId && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs rounded-xl bg-slate-50 border border-slate-200 p-4">
                <label className="space-y-1 font-semibold text-slate-700"><span>Single Question</span><textarea rows={2} value={evalSingleQuestion} onChange={(e) => setEvalSingleQuestion(e.target.value)} className="block w-full rounded-lg border p-2 font-normal bg-white" /></label>
                <label className="space-y-1 font-semibold text-slate-700"><span>Candidate Answer</span><textarea rows={2} value={evalSingleAnswer} onChange={(e) => setEvalSingleAnswer(e.target.value)} className="block w-full rounded-lg border p-2 font-normal bg-white" /></label>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                {evalDatasetId && (
                  <button type="button" onClick={() => handleValidateEvalDataset(evalDatasetId)} className="px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-800 font-semibold">
                    Validate Frozen Test Split
                  </button>
                )}
                <select value={evalVariant} onChange={(e) => setEvalVariant(e.target.value as Stage4ModelVariant)} className="rounded-xl border p-2 bg-white">
                  <option value="base">Variant: Base</option>
                  <option value="fine_tuned">Variant: Fine-Tuned</option>
                </select>
              </div>
              <button
                type="button"
                disabled={!canRunExperiments || evalRunning || !profileValid}
                onClick={handleRunEvaluation}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold disabled:opacity-50"
              >
                <Play className="w-4 h-4" />
                <span>{evalRunning ? "Evaluating..." : "Run Evaluation"}</span>
              </button>
            </div>

            {datasetValidationInfo && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                Frozen Test Split Validated: <strong>{datasetValidationInfo.export_name}</strong> ({datasetValidationInfo.dataset_version}) • Test records: <strong>{datasetValidationInfo.test_split_count}</strong> • Train/Test Exact Overlap: <strong>{datasetValidationInfo.train_test_exact_overlap}</strong> • Manifest SHA-256: <code className="text-[10px]">{datasetValidationInfo.manifest_sha256}</code>
              </div>
            )}

            {evalResult && (
              <div className="space-y-4 pt-3 border-t border-slate-100 text-xs">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  <div className="rounded-xl border p-3 bg-slate-50"><div className="text-[10px] text-slate-500">Status / Mode</div><div className="font-bold text-slate-900">{evalResult.status} ({evalResult.execution_mode})</div></div>
                  <div className="rounded-xl border p-3 bg-slate-50"><div className="text-[10px] text-slate-500">Samples (OK / Fail)</div><div className="font-bold text-slate-900">{evalResult.quality_metrics?.sample_count} ({evalResult.quality_metrics?.successful_count}/{evalResult.quality_metrics?.failed_count})</div></div>
                  <div className="rounded-xl border p-3 bg-slate-50"><div className="text-[10px] text-slate-500">Mean Rubric Score</div><div className="font-bold text-indigo-700">{formatMetricValue(evalResult.quality_metrics?.mean_rubric_score)}</div></div>
                  <div className="rounded-xl border p-3 bg-slate-50"><div className="text-[10px] text-slate-500">JSON / Schema Valid</div><div className="font-bold text-emerald-700">{formatRatePercent(evalResult.quality_metrics?.json_validity_rate)} / {formatRatePercent(evalResult.quality_metrics?.schema_compliance_rate)}</div></div>
                  <div className="rounded-xl border p-3 bg-slate-50"><div className="text-[10px] text-slate-500">Evidence Quote Valid</div><div className="font-bold text-slate-900">{formatRatePercent(evalResult.quality_metrics?.evidence_validity_rate)}</div></div>
                  <div className="rounded-xl border p-3 bg-slate-50"><div className="text-[10px] text-slate-500">Mean / P95 Latency</div><div className="font-bold text-slate-900">{formatMetricValue(evalResult.performance_metrics?.mean_latency_ms, "ms", 1)} / {formatMetricValue(evalResult.performance_metrics?.p95_latency_ms, "ms", 1)}</div></div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b text-slate-600 uppercase text-[10px]">
                        <th className="py-2 px-3">Record</th>
                        <th className="py-2 px-3">Status</th>
                        <th className="py-2 px-3">JSON</th>
                        <th className="py-2 px-3">Schema</th>
                        <th className="py-2 px-3">Score</th>
                        <th className="py-2 px-3">Evidence Quotes</th>
                        <th className="py-2 px-3">Error</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(evalResult.record_results || []).map((r: any) => (
                        <tr key={r.record_id}>
                          <td className="py-2 px-3 font-mono">{r.record_id}</td>
                          <td className="py-2 px-3 font-semibold">{r.status}</td>
                          <td className="py-2 px-3">{r.json_valid === null ? "-" : r.json_valid ? "PASS" : "FAIL"}</td>
                          <td className="py-2 px-3">{r.schema_compliant === null ? "-" : r.schema_compliant ? "PASS" : "FAIL"}</td>
                          <td className="py-2 px-3 font-mono">{formatMetricValue(r.extracted_score)}</td>
                          <td className="py-2 px-3">{r.evidence_check?.quotes_checked ? `${r.evidence_check.quotes_verified}/${r.evidence_check.quotes_checked}` : "N/A"}</td>
                          <td className="py-2 px-3 text-rose-600">{r.error || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: BENCHMARK LAB */}
        {activeTab === "benchmark" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <h2 className="text-base font-bold text-slate-900">Benchmark Lab — Reproducible Multi-Model &amp; Base vs Fine-Tuned Benchmarking</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1 font-semibold text-slate-700"><span>Benchmark Name</span><input value={benchName} onChange={(e) => setBenchName(e.target.value)} className="block w-full rounded-xl border p-2" /></label>
              <label className="space-y-1 font-semibold text-slate-700">
                <span>Frozen Evaluation Dataset (Required)</span>
                <select value={benchDatasetId} onChange={(e) => setBenchDatasetId(e.target.value)} className="block w-full rounded-xl border p-2 bg-white">
                  <option value="">-- Select Frozen Dataset --</option>
                  {evalDatasets.map((d: any) => (
                    <option key={d.id} value={d.id}>
                      {d.export_name} ({d.dataset_version} • test={d.splits?.test ?? 0}){d.evaluation_eligible ? "" : " [INELIGIBLE]"}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Task Type</span>
                <select value={benchTaskType} onChange={(e) => setBenchTaskType(e.target.value)} className="block w-full rounded-xl border p-2 bg-white">
                  {STAGE4_TASKS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Base Model Variant</span><input value={benchBaseModel} onChange={(e) => setBenchBaseModel(e.target.value)} className="block w-full rounded-xl border p-2 font-mono" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Fine-Tuned / Candidate Variant</span><input value={benchCompareModel} onChange={(e) => setBenchCompareModel(e.target.value)} className="block w-full rounded-xl border p-2 font-mono" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Provider</span>
                <select value={benchProvider} onChange={(e) => setBenchProvider(e.target.value as Stage4Provider)} className="block w-full rounded-xl border p-2 bg-white">
                  <option value="mock">Mock Provider (Offline)</option>
                  <option value="ollama">Ollama Local</option>
                  <option value="gpu_worker">GPU Worker</option>
                </select>
              </label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Rubric Version</span><input value={benchRubricVersion} onChange={(e) => setBenchRubricVersion(e.target.value)} className="block w-full rounded-xl border p-2" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Repetitions (1–5)</span><input type="number" min="1" max="5" value={benchRepetitions} onChange={(e) => setBenchRepetitions(Number(e.target.value))} className="block w-full rounded-xl border p-2" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Timeout (s)</span><input type="number" min="5" max="300" value={benchTimeout} onChange={(e) => setBenchTimeout(Number(e.target.value))} className="block w-full rounded-xl border p-2" /></label>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={!canRunExperiments || benchRunning || !benchDatasetId || !profileValid}
                onClick={handleRunBenchmark}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-50"
              >
                <BarChart3 className="w-4 h-4" />
                <span>{benchRunning ? "Running Multi-Model Benchmark..." : "Execute Benchmark"}</span>
              </button>
            </div>

            {benchResult && (
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="font-semibold text-slate-800">
                    Benchmark ID: <code className="font-mono">{benchResult.id}</code> • Status: <strong>{benchResult.status}</strong> • Test Records: <strong>{benchResult.dataset?.evaluated_record_count}</strong>
                  </div>
                  <div className="flex gap-1.5">
                    {(["json", "jsonl", "csv"] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => handleExportEvidence(benchResult.id, fmt)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 font-semibold text-[11px]"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export {fmt.toUpperCase()}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <MetricComparisonChart
                  items={(benchResult.model_results || []).map((mr: any) => ({
                    label: mr.label,
                    modelId: mr.model_id,
                    variant: mr.model_variant,
                    status: mr.status,
                    isMock: Boolean(mr.is_mock),
                    sampleCount: mr.quality_metrics?.sample_count ?? 0,
                    meanRubricScore: mr.quality_metrics?.mean_rubric_score ?? null,
                    jsonValidityRate: mr.quality_metrics?.json_validity_rate ?? null,
                    successRate: mr.quality_metrics?.success_rate ?? null,
                    meanLatencyMs: mr.performance_metrics?.mean_latency_ms ?? null,
                    p95LatencyMs: mr.performance_metrics?.p95_latency_ms ?? null,
                    tokensPerSecond: mr.performance_metrics?.mean_tokens_per_second ?? null,
                  }))}
                  baseVsFineTuned={benchResult.base_vs_finetuned}
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 5: EXPERIMENT HISTORY & EVIDENCE EXPORT */}
        {activeTab === "history" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Unified Experiment History &amp; Research Evidence Export</h2>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select value={historyTypeFilter} onChange={(e) => setHistoryTypeFilter(e.target.value)} className="rounded-lg border p-1.5 bg-white">
                  <option value="">All Types</option>
                  <option value="BENCHMARK">Benchmark</option>
                  <option value="EVALUATION">Evaluation</option>
                  <option value="COMPARISON">Comparison</option>
                  <option value="PLAYGROUND">Playground</option>
                  <option value="TRAINING">Training (Stage 3C)</option>
                </select>
                <select value={historyModeFilter} onChange={(e) => setHistoryModeFilter(e.target.value)} className="rounded-lg border p-1.5 bg-white">
                  <option value="">All Modes</option>
                  <option value="MOCK">MOCK</option>
                  <option value="REAL">REAL</option>
                </select>
                <input
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Search ID, name, model..."
                  className="rounded-lg border px-2.5 py-1.5"
                />
                <button type="button" onClick={refreshExperiments} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold">
                  Filter
                </button>
                <button
                  type="button"
                  disabled={compareExpIds.length < 2}
                  onClick={handleCompareExperiments}
                  className="px-3 py-1.5 rounded-lg bg-violet-600 text-white font-semibold disabled:opacity-50"
                >
                  Compare Selected ({compareExpIds.length})
                </button>
              </div>
            </div>

            {experiments.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                No experiments recorded yet. Run a Playground, Evaluation, Benchmark, or Training experiment first.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b text-slate-600 uppercase text-[10px]">
                      <th className="py-2 px-3">Select</th>
                      <th className="py-2 px-3">Experiment</th>
                      <th className="py-2 px-3">Type</th>
                      <th className="py-2 px-3">Mode</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3">Models</th>
                      <th className="py-2 px-3 text-right">Evidence Export</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {experiments.map((exp: any) => (
                      <tr key={exp.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3">
                          <input
                            type="checkbox"
                            checked={compareExpIds.includes(exp.id)}
                            onChange={(e) => {
                              setCompareExpIds((cur) =>
                                e.target.checked ? [...cur, exp.id] : cur.filter((x) => x !== exp.id),
                              );
                            }}
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <button type="button" onClick={() => setSelectedExperiment(exp)} className="text-left font-bold text-indigo-700 hover:underline">
                            {exp.name}
                          </button>
                          <div className="font-mono text-[10px] text-slate-500">{exp.id}</div>
                        </td>
                        <td className="py-2.5 px-3 font-semibold">{exp.experiment_type}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${exp.is_mock ? "bg-amber-50 text-amber-800 border-amber-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}>
                            {exp.execution_mode}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-semibold">{exp.status}</td>
                        <td className="py-2.5 px-3 font-mono text-[11px] max-w-xs truncate">{(exp.model_ids || []).join(", ")}</td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex gap-1">
                            {(["json", "jsonl", "csv"] as const).map((fmt) => (
                              <button
                                key={fmt}
                                type="button"
                                onClick={() => handleExportEvidence(exp.id, fmt)}
                                className="px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-[10px] font-semibold uppercase"
                              >
                                {fmt}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {expCompareResult && (
              <div className="rounded-xl border border-violet-200 bg-violet-50/40 p-4 text-xs space-y-2">
                <div className="font-bold text-violet-950">Multi-Experiment Comparison ({expCompareResult.compared_count})</div>
                {expCompareResult.warnings?.map((w: string, i: number) => (
                  <div key={i} role="alert" className="text-amber-800 font-semibold">• {w}</div>
                ))}
                <pre className="whitespace-pre-wrap break-all max-h-60 overflow-auto bg-white border rounded-lg p-2.5 font-mono text-[11px]">
                  {JSON.stringify(expCompareResult.experiments, null, 2)}
                </pre>
              </div>
            )}

            {selectedExperiment && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">Experiment Reproducibility Details: {selectedExperiment.id}</span>
                  <button type="button" onClick={() => setSelectedExperiment(null)} className="text-slate-500 hover:text-slate-800">Close</button>
                </div>
                <pre className="whitespace-pre-wrap break-all max-h-72 overflow-auto bg-white border rounded-lg p-3 font-mono text-[11px]">
                  {JSON.stringify(selectedExperiment, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: LIGHTWEIGHT HUMAN EXPERT EVALUATION */}
        {activeTab === "expert" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 text-xs">
            <div>
              <h2 className="text-base font-bold text-slate-900">Human Expert Evaluation (Lightweight Rubric Review)</h2>
              <p className="text-slate-500 mt-0.5">
                Collect authentic human reviewer scores with pseudonymous attribution. Inter-rater agreement is computed only when 2+ distinct human reviewers evaluate the same item.
              </p>
            </div>

            <form onSubmit={handleSubmitExpertReview} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4">
              <label className="space-y-1 font-semibold text-slate-700"><span>Experiment ID</span><input required value={expertExpId} onChange={(e) => setExpertExpId(e.target.value)} className="block w-full rounded-lg border p-2 bg-white font-mono" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Record ID</span><input required value={expertRecordId} onChange={(e) => setExpertRecordId(e.target.value)} className="block w-full rounded-lg border p-2 bg-white font-mono" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Model Slot (Blinded Label)</span><input required value={expertModelSlot} onChange={(e) => setExpertModelSlot(e.target.value)} className="block w-full rounded-lg border p-2 bg-white font-mono" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Rubric Version</span><input required value={expertRubricVersion} onChange={(e) => setExpertRubricVersion(e.target.value)} className="block w-full rounded-lg border p-2 bg-white" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Technical Accuracy (0–10)</span><input type="number" step="0.5" min="0" max="10" value={expertScoreTech} onChange={(e) => setExpertScoreTech(Number(e.target.value))} className="block w-full rounded-lg border p-2 bg-white" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Explanation Clarity (0–10)</span><input type="number" step="0.5" min="0" max="10" value={expertScoreClarity} onChange={(e) => setExpertScoreClarity(Number(e.target.value))} className="block w-full rounded-lg border p-2 bg-white" /></label>
              <label className="space-y-1 font-semibold text-slate-700"><span>Overall Score (0–10)</span><input type="number" step="0.5" min="0" max="10" value={expertOverall} onChange={(e) => setExpertOverall(Number(e.target.value))} className="block w-full rounded-lg border p-2 bg-white" /></label>
              <label className="space-y-1 font-semibold text-slate-700 sm:col-span-2"><span>Qualitative Comments</span><input value={expertComments} onChange={(e) => setExpertComments(e.target.value)} placeholder="Evidence-grounded review note" className="block w-full rounded-lg border p-2 bg-white" /></label>
              <div className="sm:col-span-2 lg:col-span-3 flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 text-slate-700">
                  <input type="checkbox" checked={expertBlinded} onChange={(e) => setExpertBlinded(e.target.checked)} />
                  <span>Blinded model comparison mode</span>
                </label>
                <button type="submit" disabled={!canReview || expertSaving} className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold disabled:opacity-50">
                  {expertSaving ? "Submitting..." : "Submit Human Expert Review"}
                </button>
              </div>
            </form>

            <div className="rounded-xl border border-slate-200 p-3 bg-slate-50">
              <strong>Inter-Rater Agreement:</strong>{" "}
              {expertData.inter_rater_agreement?.status === "COMPUTED"
                ? `Computed across ${expertData.inter_rater_agreement.paired_items} paired item(s) • Mean spread: ${expertData.inter_rater_agreement.mean_score_spread} • Within-1-point rate: ${formatRatePercent(expertData.inter_rater_agreement.within_one_point_rate)}`
                : `UNAVAILABLE (${expertData.inter_rater_agreement?.reason || "No multi-reviewer data yet"})`}
            </div>

            {expertData.reviews.length === 0 ? (
              <div className="text-center py-6 text-slate-500">No human expert reviews submitted yet.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {expertData.reviews.map((rev: any) => (
                  <div key={rev.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-slate-800">{rev.reviewer_ref}</span> • Exp <code>{rev.experiment_id}</code> • Record <code>{rev.record_id}</code> ({rev.model_slot})
                      {rev.comments && <div className="text-slate-600 mt-0.5">{rev.comments}</div>}
                    </div>
                    <div className="font-mono font-bold text-indigo-700">
                      Overall: {rev.overall_score} • {rev.provenance}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
