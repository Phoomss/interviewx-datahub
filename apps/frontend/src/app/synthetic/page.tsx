"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  Play,
  Layers,
  Eye,
  Plus,
  ArrowRight,
  Sliders,
  FileText,
  HelpCircle,
  MessageSquare,
  Award,
  Compass,
  Briefcase,
  GraduationCap,
  HeartPulse,
  Scale,
  Palette,
  FolderPlus,
  Download,
  Copy,
  Check,
  FileCheck,
  Trash2,
} from "lucide-react";
import { SyntheticPreviewModal } from "@/components/synthetic/SyntheticPreviewModal";
import { SkillSelector } from "@/components/taxonomy/SkillSelector";
import { apiFetch } from "@/lib/api";
import { useRole } from "@/context/RoleContext";
import { ExperimentProfileEditor, type Profile } from "@/components/training/ExperimentProfileEditor";

const DATASET_TYPES = [
  { id: "profile", label: "Professional Profile", labelTh: "โปรไฟล์ประวัติการทำงาน", desc: "ข้อมูลประวัติ ทักษะ การศึกษา และผลงาน", icon: Briefcase },
  { id: "resume", label: "Resume / CV", labelTh: "เรซูเม / ซีวีฉบับเต็ม", desc: "เรซูเมจัดหมวดหมู่ทักษะและผลงาน (ไม่บังคับมีประสบการณ์งาน)", icon: FileText },
  { id: "academic_cv", label: "Academic CV", labelTh: "ซีวีวิชาการ ทุน และงานวิจัย", desc: "ประวัติวิชาการ ผลงานตีพิมพ์ ทุนวิจัย และการสอน", icon: GraduationCap },
  { id: "portfolio", label: "Portfolio Case Study", labelTh: "แฟ้มผลงานกรณีศึกษาเชิงลึก", desc: "กรณีศึกษาโครงการจริง ปัญหา ข้อจำกัด ผลลัพธ์เชิงตัวเลข", icon: Sparkles },
  { id: "supporting_doc", label: "Supporting Document", labelTh: "เอกสารประกอบการสัมภาษณ์", desc: "ใบรับรองการอบรม ใบประกาศ ผลการเรียนจำลองลายน้ำสังเคราะห์", icon: FileCheck },
  { id: "interview_question", label: "Interview Question", labelTh: "คำถามสัมภาษณ์เฉพาะด้าน", desc: "คำถามพร้อมวัตถุประสงค์ เกณฑ์ตรวจ และ Red Flags", icon: HelpCircle },
  { id: "interview_answer", label: "Interview Answer", labelTh: "คำตอบสัมภาษณ์ตามเกรด", desc: "คำตอบจำลอง 6 ระดับ (Excellent ถึง Irrelevant)", icon: MessageSquare },
  { id: "rubric_evaluation", label: "Rubric Evaluation", labelTh: "เกณฑ์การให้คะแนน Rubric", desc: "มิติประเมิน คะแนนพร้อมเหตุผล และคำแนะนำตัดสินใจ", icon: Award },
  { id: "feedback", label: "Feedback & Coaching", labelTh: "รายงานฟีดแบ็ก & โค้ชชิ่ง", desc: "จุดเด่น จุดที่ต้องพัฒนา และคำแนะนำเสริมทักษะ", icon: Compass },
  { id: "scenario", label: "Scenario-based Dilemma", labelTh: "สถานการณ์จำลอง & จริยธรรม", desc: "โจทย์ปัญหาขัดแย้ง ข้อจำกัด และแนวทางปฏิบัติ", icon: Layers },
];

const ANSWER_QUALITIES = [
  { id: "Excellent", label: "Excellent (ดีเยี่ยม)", desc: "แม่นยำ ครอบคลุมข้อแลกเปลี่ยน & กรณีขอบเขต", color: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  { id: "Very Good", label: "Very Good (ดีมาก)", desc: "ถูกต้องและชัดเจน ขาดเพียงจุดรอง", color: "bg-teal-100 text-teal-800 border-teal-300" },
  { id: "Good", label: "Good (ดี)", desc: "ตรงประเด็น ครบเกณฑ์พื้นฐาน", color: "bg-blue-100 text-blue-800 border-blue-300" },
  { id: "Average", label: "Average (ปานกลาง)", desc: "ตอบกว้าง ขาดรายละเอียดเชิงปฏิบัติ", color: "bg-amber-100 text-amber-800 border-amber-300" },
  { id: "Poor", label: "Poor (อ่อน)", desc: "พบความเข้าใจผิดหรือ Red Flag", color: "bg-red-100 text-red-800 border-red-300" },
  { id: "Irrelevant", label: "Irrelevant (ไม่ตรงคำถาม)", desc: "หลงประเด็น ไม่สอดคล้องกับโจทย์", color: "bg-slate-200 text-slate-800 border-slate-300" },
];

export default function UniversalSyntheticStudioPage() {
  const { role } = useRole();
  const canGenerate = role === "ADMIN" || role === "ML_ENGINEER";
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

  // Taxonomy from API
  const [taxonomyLoading, setTaxonomyLoading] = useState(true);
  const [industries, setIndustries] = useState<any[]>([]);
  const [interviewCategories, setInterviewCategories] = useState<any[]>([]);
  const [interviewFormats, setInterviewFormats] = useState<any[]>([]);
  const [seniorityLevels, setSeniorityLevels] = useState<any[]>([]);
  const [skillCategories, setSkillCategories] = useState<any[]>([]);

  // Form State (Default to Single Job Domain: Software & IT Internship / Entry-level)
  const [showUniversalDomains, setShowUniversalDomains] = useState(false);
  const [jobName, setJobName] = useState("Software & IT Internship / Entry-level Generation");
  const [datasetType, setDatasetType] = useState("interview_question");
  const [selectedIndustryKey, setSelectedIndustryKey] = useState("tech");
  const [selectedProfessionKeys, setSelectedProfessionKeys] = useState<string[]>(["frontend_developer", "backend_developer"]);
  const [selectedInterviewCategory, setSelectedInterviewCategory] = useState("job");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [selectedFormat, setSelectedFormat] = useState("technical");
  const [seniority, setSeniority] = useState("Internship Candidate");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [language, setLanguage] = useState("en");
  const [difficulty, setDifficulty] = useState("Mid");
  const [answerQuality, setAnswerQuality] = useState("Excellent");
  const [batchSizePerProf, setBatchSizePerProf] = useState(1);

  // Modal & Preview State
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewData, setPreviewData] = useState<any | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [copiedPreview, setCopiedPreview] = useState(false);
  const [previewDatasetType, setPreviewDatasetType] = useState("profile");
  const [previewIndustry, setPreviewIndustry] = useState("");
  const [previewProfession, setPreviewProfession] = useState("");

  // Custom Profession Dialog State
  const [showAddProfModal, setShowAddProfModal] = useState(false);
  const [newProfName, setNewProfName] = useState("");
  const [newProfNameTh, setNewProfNameTh] = useState("");
  const [newProfSkills, setNewProfSkills] = useState("");
  const [addingProf, setAddingProf] = useState(false);

  // Batch Generation State
  const [generating, setGenerating] = useState(false);
  const [experimentProfile, setExperimentProfile] = useState<Profile | null>(null);
  const [profileValid, setProfileValid] = useState(true);
  const [records, setRecords] = useState<any[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [updatingRecordId, setUpdatingRecordId] = useState<string | null>(null);
  const [lastBatchResult, setLastBatchResult] = useState<{
    requestedCount: number;
    generatedCount: number;
    datasetType: string;
    syncedToResumes: boolean;
    qualityWarnings: string[];
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // 1. Fetch Taxonomy on Mount
  const fetchTaxonomy = async () => {
    try {
      setTaxonomyLoading(true);
      const res = await apiFetch("/taxonomy");
      if (!res.ok) throw new Error("Failed to load taxonomy");
      const data = await res.json();
      setIndustries(data.industries || []);
      setInterviewCategories(data.interviewCategories || []);
      setInterviewFormats(data.interviewFormats || []);
      setSeniorityLevels(data.seniorityLevels || []);
      setSkillCategories(data.skillCategories || []);

      if (data.industries && data.industries.length > 0) {
        const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
        const requestedIndustryKey = params?.get("industry");
        const requestedRoleKey = params?.get("role");
        const matchedInd =
          (requestedIndustryKey &&
            data.industries.find((ind: any) => ind.key === requestedIndustryKey)) ||
          data.industries.find((ind: any) => ind.key === "tech") ||
          data.industries[0];
        if (matchedInd.key !== "tech") {
          setShowUniversalDomains(true);
        }
        setSelectedIndustryKey(matchedInd.key);
        if (matchedInd.professions && matchedInd.professions.length > 0) {
          if (requestedRoleKey && matchedInd.professions.some((p: any) => p.key === requestedRoleKey)) {
            setSelectedProfessionKeys([requestedRoleKey]);
          } else if (matchedInd.key === "tech") {
            const wave1 = matchedInd.professions
              .filter((p: any) => p.key === "frontend_developer" || p.key === "backend_developer")
              .map((p: any) => p.key);
            setSelectedProfessionKeys(wave1.length > 0 ? wave1 : [matchedInd.professions[0].key]);
          } else {
            setSelectedProfessionKeys([matchedInd.professions[0].key]);
          }
        }
      }
      if (data.interviewCategories && data.interviewCategories.length > 0) {
        setSelectedInterviewCategory(data.interviewCategories[0].key);
      }
    } catch (err: any) {
      console.error("Taxonomy error:", err);
      showToast("ใช้ข้อมูลสำรองเนื่องจากเซิร์ฟเวอร์ยังไม่พร้อม");
    } finally {
      setTaxonomyLoading(false);
    }
  };

  // 2. Fetch Existing Dataset Records
  const fetchDatasetRecords = async () => {
    try {
      setLoadingRecords(true);
      const res = await apiFetch("/synthetic/records?limit=15");
      if (res.ok) {
        const json = await res.json();
        setRecords(json.items || []);
      }
    } catch (err) {
      console.warn("Records error:", err);
    } finally {
      setLoadingRecords(false);
    }
  };

  const handleClearRecords = async () => {
    if (!confirm("คุณต้องการล้างประวัติชุดข้อมูลสังเคราะห์ทั้งหมดออกจากระบบเพื่อเตรียมสร้างใหม่ใช่หรือไม่?")) {
      return;
    }
    try {
      const res = await apiFetch("/synthetic/records/clear", { method: "DELETE" });
      const json = await res.json();
      if (res.ok) {
        showToast(json.message || "ล้างชุดข้อมูลสังเคราะห์เรียบร้อย");
        await fetchDatasetRecords();
      } else {
        throw new Error(json.message || "Failed to clear");
      }
    } catch (e: any) {
      showToast(e.message || "เกิดข้อผิดพลาดในการล้างข้อมูล");
    }
  };

  useEffect(() => {
    fetchTaxonomy();
    fetchDatasetRecords();
  }, []);

  // Update selected professions when industry changes (including Many-to-Many associations)
  const currentIndustry = industries.find((ind) => ind.key === selectedIndustryKey) || industries[0];
  const availableProfessions = React.useMemo(() => {
    if (!currentIndustry) return [];
    const direct = currentIndustry.professions || [];
    const m2m = (currentIndustry.industryProfessions || []).map((ip: any) => ip.profession).filter(Boolean);
    const combined = [...direct];
    for (const p of m2m) {
      if (!combined.some((item) => item.key === p.key)) {
        combined.push(p);
      }
    }
    return combined;
  }, [currentIndustry]);

  const toggleProfessionSelection = (key: string) => {
    if (selectedProfessionKeys.includes(key)) {
      if (selectedProfessionKeys.length > 1) {
        setSelectedProfessionKeys(selectedProfessionKeys.filter((k) => k !== key));
      }
    } else {
      setSelectedProfessionKeys([...selectedProfessionKeys, key]);
    }
  };

  // Filter seniority according to context
  const filteredSeniorities = seniorityLevels.filter((s) => {
    if (selectedInterviewCategory === "academic" || selectedInterviewCategory === "research") {
      return s.category === "academic" || s.category === "career";
    }
    if (selectedIndustryKey === "healthcare") {
      return s.category === "healthcare_licensed" || s.category === "career";
    }
    return s.category === "career";
  });

  // Current category subcategories
  const currentCategoryObj = interviewCategories.find((c) => c.key === selectedInterviewCategory);
  const subcategories = Array.isArray(currentCategoryObj?.subcategories) ? currentCategoryObj.subcategories : [];

  // Handle Add Custom Profession
  const handleAddCustomProfession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfName.trim()) return;
    setAddingProf(true);

    try {
      const skillsArr = newProfSkills.split(",").map((s) => s.trim()).filter(Boolean);
      const key = newProfName.toLowerCase().replace(/[^a-z0-9]/g, "_");

      const res = await apiFetch("/taxonomy/professions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          industryId: selectedIndustryKey,
          key,
          name: newProfName,
          nameTh: newProfNameTh || newProfName,
          suggestedSkills: skillsArr,
        }),
      });

      if (!res.ok) throw new Error("ไม่สามารถเพิ่มอาชีพใหม่ได้");
      const created = await res.json();

      showToast(`เพิ่มตำแหน่งงาน '${created.name}' สำเร็จ!`);
      setShowAddProfModal(false);
      setNewProfName("");
      setNewProfNameTh("");
      setNewProfSkills("");
      await fetchTaxonomy();
      setSelectedProfessionKeys([created.key]);
    } catch (err: any) {
      showToast(err.message || "เกิดข้อผิดพลาดในการเพิ่มอาชีพ");
    } finally {
      setAddingProf(false);
    }
  };

  // Handle Live Preview
  const handleLivePreview = async () => {
    setPreviewLoading(true);
    setPreviewData(null);
    setShowPreviewModal(true);

    try {
      const activeProfKey = selectedProfessionKeys[0] || "software_engineer";
      const profObj = availableProfessions.find((p: any) => p.key === activeProfKey);
      const skillsArray = selectedSkills.length > 0
        ? selectedSkills
        : (profObj?.suggestedSkills as string[]) || [];

      setPreviewDatasetType(datasetType);
      setPreviewIndustry(currentIndustry?.nameTh || currentIndustry?.name || selectedIndustryKey);
      setPreviewProfession(profObj?.nameTh || profObj?.name || activeProfKey);

      const res = await apiFetch("/synthetic/universal/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          datasetType,
          industryKey: selectedIndustryKey,
          professionKey: activeProfKey,
          professionName: profObj?.name || activeProfKey,
          interviewCategory: selectedInterviewCategory,
          interviewSubcategory: selectedSubcategory || undefined,
          seniority,
          skills: skillsArray,
          language,
          difficulty,
          customParameters: {
            ...(datasetType === "interview_answer" ? { answer_quality: answerQuality } : {}),
            ...(datasetType === "supporting_doc" ? { document_type: "professional_certification" } : {}),
            interview_format: selectedFormat,
          },
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`AI Service (${res.status}): ${errorText}`);
      }
      const json = await res.json();
      setPreviewData(json.previewItem || json);
    } catch (err: any) {
      console.error("Preview generation error:", err);
      setPreviewData({
        error: true,
        message: err.message || "เกิดข้อผิดพลาดในการโหลดตัวอย่างข้อมูลสังเคราะห์",
      });
      showToast(err.message || "เกิดข้อผิดพลาดในการโหลดตัวอย่าง");
    } finally {
      setPreviewLoading(false);
    }
  };

  // Handle Universal Batch Generation
  const handleGenerateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileValid) { showToast("Validate the experiment profile before generating"); return; }
    setGenerating(true);

    try {
      const skillsArray = selectedSkills.length > 0
        ? selectedSkills
        : undefined;

      const res = await apiFetch("/synthetic/universal/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobName: `${jobName} - ${datasetType.toUpperCase()}`,
          datasetType,
          industryKey: selectedIndustryKey,
          professionKeys: selectedProfessionKeys,
          interviewCategory: selectedInterviewCategory,
          interviewSubcategory: selectedSubcategory || undefined,
          seniority,
          skills: skillsArray,
          language,
          difficulty,
          batchSizePerProfession: Number(batchSizePerProf),
          experimentProfile: experimentProfile || undefined,
          customParameters: {
            ...(datasetType === "interview_answer" ? { answer_quality: answerQuality } : {}),
            ...(datasetType === "supporting_doc" ? { document_type: "professional_certification" } : {}),
            interview_format: selectedFormat,
          },
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Universal generation failed");
      }

      const syncedToResumes = ["profile", "resume", "academic_cv"].includes(datasetType);
      setLastBatchResult({
        requestedCount: json.requestedCount || json.targetCount || Number(batchSizePerProf) * selectedProfessionKeys.length,
        generatedCount: json.generatedCount || 0,
        datasetType,
        syncedToResumes,
        qualityWarnings: Array.isArray(json.qualityWarnings) ? json.qualityWarnings : [],
      });
      showToast(`สร้างชุดข้อมูลจำลอง ${json.generatedCount} รายการข้าม ${selectedProfessionKeys.length} ตำแหน่งงานสำเร็จ!`);
      await fetchDatasetRecords();
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "เกิดข้อผิดพลาดในการสร้างข้อมูลจำลอง");
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleRecordStatus = async (rec: any) => {
    const nextStatus = rec.qualityStatus === "REJECTED" ? "VERIFIED" : "REJECTED";
    setUpdatingRecordId(rec.id);
    try {
      const res = await apiFetch(`/synthetic/records/${rec.id}/review`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          qualityStatus: nextStatus,
          reviewNotes:
            nextStatus === "REJECTED"
              ? "คัดออกจากการส่งออกโดยผู้ใช้ผ่านหน้าสร้างข้อมูลจำลอง"
              : "คืนสิทธิ์พร้อมส่งออกโดยผู้ใช้",
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "ไม่สามารถเปลี่ยนสถานะรายการได้");
      }
      showToast(
        nextStatus === "REJECTED"
          ? "คัดรายการนี้ออกจากการส่งออกเรียบร้อย"
          : "คืนสถานะพร้อมส่งออก (VERIFIED) เรียบร้อย"
      );
      await fetchDatasetRecords();
    } catch (err: any) {
      showToast(err.message || "เกิดข้อผิดพลาดในการอัปเดตสถานะ");
    } finally {
      setUpdatingRecordId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs px-4 py-3 rounded-lg shadow-xl flex items-center gap-2 border border-slate-700 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-8">
        {canGenerate && <ExperimentProfileEditor onChange={(profile, valid) => {
          setExperimentProfile(profile);
          setProfileValid(valid);
          if (profile && valid) {
            setSelectedProfessionKeys([profile.targetRole]);
            setSeniority(profile.experienceLevel);
            setLanguage(profile.language);
            if (profile.eligibilityRules.datasetTypes.length > 0 && !profile.eligibilityRules.datasetTypes.includes(datasetType)) {
              setDatasetType(profile.eligibilityRules.datasetTypes[0]);
            }
          }
        }} />}
        {canGenerate && experimentProfile && profileValid && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs text-indigo-900">
            <strong>Active Experiment Profile Applied:</strong> {experimentProfile.id} (v{experimentProfile.version}) • Role: <code>{experimentProfile.targetRole}</code> • Experience: <code>{experimentProfile.experienceLevel}</code> • Language: <code>{experimentProfile.language}</code> • Allowed types: <code>{experimentProfile.eligibilityRules.datasetTypes.join(", ")}</code>
          </div>
        )}
        {/* Header */}
        <div>
          <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full text-emerald-200 text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5 text-emerald-300" /> Single Job Domain Active • Software &amp; IT Internship / Entry-level (ปลอด PII 100%)
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                สร้างข้อมูลจำลองสาย Software &amp; IT (Synthetic Studio)
              </h1>
              <p className="mt-2 text-sm text-purple-100/90 max-w-3xl leading-relaxed">
                ตั้งค่าเริ่มต้นสำหรับสาย <strong>Frontend Developer</strong>, <strong>Backend Developer</strong> (Wave 1) และ <strong>QA / Software Tester</strong> (Wave 1.5) โดยยังคงข้อมูล Universal 14 อุตสาหกรรมเดิมไว้ใต้ปุ่มเปิดโหมดเพิ่มเติม
              </p>
            </div>
            <Link
              href="/datasets"
              className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl shadow-md transition self-start lg:self-auto shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>ไปส่งออกชุดข้อมูล & เทรน AI</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Next-Step Banner after generation */}
        {lastBatchResult && (
          <div className="space-y-2.5">
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-emerald-950">
                    สร้างข้อมูลจำลองสำเร็จ {lastBatchResult.generatedCount} / {lastBatchResult.requestedCount} รายการที่ร้องขอ (สถานะพร้อมส่งออก: VERIFIED)
                  </div>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    ขั้นตอนถัดไป: ตรวจสอบ Assessment Focus, Competency และความหลากหลายในตารางด้านล่าง หรือไปที่หน้า <strong>ส่งออกชุดข้อมูล &amp; เทรน AI</strong>
                    {lastBatchResult.syncedToResumes &&
                      " (ข้อมูลโปรไฟล์/เรซูเมถูกซิงก์ไปที่หน้าคลังเอกสาร & ตรวจทานให้อัตโนมัติแล้ว)"}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {lastBatchResult.syncedToResumes && (
                  <Link
                    href="/resumes"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 text-xs font-bold transition"
                  >
                    <FileText className="w-3.5 h-3.5" /> ดูในคลังเอกสาร
                  </Link>
                )}
                <Link
                  href="/datasets"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition"
                >
                  <Download className="w-3.5 h-3.5" /> ไปส่งออกชุดข้อมูล
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {lastBatchResult.qualityWarnings.length > 0 && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-1">
                <div className="font-bold">คำเตือนด้านความหลากหลาย / คุณภาพคำถาม (Quality Warnings):</div>
                <ul className="list-disc pl-5 space-y-0.5">
                  {lastBatchResult.qualityWarnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Studio Form */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8">
          {/* Section 1: Dataset Dimension (10 Types) */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 inline-flex items-center justify-center text-xs font-bold">1</span>
                เลือกประเภทชุดข้อมูลสังเคราะห์ (10 มิติข้อมูล - Universal Multi-Context)
              </label>
              <span className="text-xs text-slate-500">เลือกมิติข้อมูลสำหรับฝึกสอนและประเมิน LLM</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {DATASET_TYPES.map((t) => {
                const IconComponent = t.icon;
                const isSelected = datasetType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDatasetType(t.id)}
                    className={`text-left p-3.5 rounded-xl border transition flex flex-col justify-between ${
                      isSelected
                        ? "bg-purple-50 border-purple-600 ring-2 ring-purple-600/20 shadow-2xs"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <IconComponent className={`w-5 h-5 ${isSelected ? "text-purple-600" : "text-slate-500"}`} />
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-purple-600" />}
                      </div>
                      <div className="text-sm font-semibold text-slate-900">{t.label}</div>
                      <div className="text-xs text-purple-700 font-medium">{t.labelTh}</div>
                    </div>
                    <div className="text-xs text-slate-500 mt-2 line-clamp-2">{t.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Special Control: If Interview Answer is selected, choose Answer Quality */}
          {datasetType === "interview_answer" && (
            <div className="p-4 bg-purple-50/60 border border-purple-200 rounded-xl space-y-3">
              <label className="text-xs font-bold text-purple-900 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-purple-600" /> ระดับคุณภาพของคำตอบ (Answer Quality Spectrum)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {ANSWER_QUALITIES.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setAnswerQuality(q.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border text-center transition ${
                      answerQuality === q.id
                        ? `${q.color} ring-2 ring-purple-600 shadow-2xs`
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div>{q.label}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{q.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Section 2: Industry & Multi-Profession Selector */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 inline-flex items-center justify-center text-xs font-bold">2</span>
                เลือกตำแหน่งงาน (ค่าเริ่มต้น: Software &amp; IT Domain)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = !showUniversalDomains;
                    setShowUniversalDomains(next);
                    if (!next) {
                      setSelectedIndustryKey("tech");
                      setSelectedProfessionKeys(["frontend_developer", "backend_developer"]);
                    }
                  }}
                  className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg border transition ${
                    showUniversalDomains
                      ? "bg-amber-50 text-amber-800 border-amber-300"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {showUniversalDomains ? "กลับสู่โหมด Single Domain (IT)" : "เปิดโหมด Universal (15 กลุ่มเดิม)"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddProfModal(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:text-purple-800 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-lg border border-purple-200 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> เพิ่มตำแหน่งงานใหม่
                </button>
              </div>
            </div>

            {/* Industry Pills */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
              {(showUniversalDomains ? industries : industries.filter((ind) => ind.key === "tech")).map((ind) => (
                <button
                  key={ind.key}
                  type="button"
                  onClick={() => {
                    setSelectedIndustryKey(ind.key);
                    if (ind.professions && ind.professions.length > 0) {
                      setSelectedProfessionKeys([ind.professions[0].key]);
                    }
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition border ${
                    selectedIndustryKey === ind.key
                      ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                      : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                  }`}
                >
                  {ind.name}
                </button>
              ))}
            </div>

            {/* Professions Multi-Select Pills */}
            <div className="mt-3 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold text-slate-700">
                  ตำแหน่งงานในกลุ่ม {currentIndustry?.name} (เลือกได้หลายตำแหน่งสำหรับการสร้าง Batch):
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedProfessionKeys(availableProfessions.map((p: any) => p.key))}
                    className="text-purple-600 hover:underline font-medium"
                  >
                    เลือกทั้งหมด ({availableProfessions.length})
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => setSelectedProfessionKeys([availableProfessions[0]?.key || ""])}
                    className="text-slate-500 hover:underline font-medium"
                  >
                    ล้างตัวเลือก
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {availableProfessions.map((p: any) => {
                  const isChecked = selectedProfessionKeys.includes(p.key);
                  return (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => toggleProfessionSelection(p.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition inline-flex items-center gap-1.5 ${
                        isChecked
                          ? "bg-purple-600 text-white border-purple-600 shadow-2xs"
                          : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {isChecked && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{p.name}</span>
                      {p.nameTh && <span className="opacity-75 text-[11px]">({p.nameTh})</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 3: Interview Category, Subcategory & Format */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 inline-flex items-center justify-center text-xs font-bold">3</span>
                หมวดหมู่การสัมภาษณ์ (Interview Context)
              </label>
              <select
                value={selectedInterviewCategory}
                onChange={(e) => {
                  setSelectedInterviewCategory(e.target.value);
                  setSelectedSubcategory("");
                }}
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-600 text-slate-800"
              >
                {interviewCategories.map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {cat.name} ({cat.nameTh})
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-500">
                {currentCategoryObj?.description || "บริบทของการสัมภาษณ์ (ทุน, เข้าศึกษา, วิทยานิพนธ์, เลื่อนตำแหน่ง ฯลฯ)"}
              </p>
            </div>

            <div>
              <label className="text-sm font-bold text-slate-900 mb-2 block">
                หมวดหมู่ย่อย (Subcategory)
              </label>
              <select
                value={selectedSubcategory}
                onChange={(e) => setSelectedSubcategory(e.target.value)}
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-600 text-slate-800"
              >
                <option value="">-- ทั้งหมดในหมวดหมู่นี้ (Default) --</option>
                {subcategories.map((sub: any) => (
                  <option key={sub.key || sub} value={sub.key || sub}>
                    {sub.name || sub} {sub.nameTh ? `(${sub.nameTh})` : ""}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-500">
                จำแนกความเฉพาะเจาะจง เช่น General, Technical, Behavioral, Case Interview
              </p>
            </div>

            <div>
              <label className="text-sm font-bold text-slate-900 mb-2 block">
                รูปแบบการสัมภาษณ์ (Interview Format)
              </label>
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-600 text-slate-800"
              >
                {interviewFormats.length > 0 ? (
                  interviewFormats.map((fmt: any) => (
                    <option key={fmt.key} value={fmt.key}>
                      {fmt.name} ({fmt.nameTh})
                    </option>
                  ))
                ) : (
                  <>
                    <option value="behavioral">Behavioral Interview</option>
                    <option value="technical">Technical Interview</option>
                    <option value="case">Case Interview</option>
                    <option value="situational">Situational Interview</option>
                    <option value="structured">Structured Interview</option>
                    <option value="presentation">Presentation-Based Interview</option>
                    <option value="oral_defense">Oral Defense / Examination</option>
                  </>
                )}
              </select>
              <p className="mt-1.5 text-xs text-slate-500">
                เลือกรูปแบบสัมภาษณ์ 15 ชนิด (Structured, Panel, Dilemma, Defense)
              </p>
            </div>
          </div>

          {/* Section 4: Seniority & Interactive Skills Taxonomy */}
          <div className="pt-4 border-t border-slate-100 space-y-5">
            <div>
              <label className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 inline-flex items-center justify-center text-xs font-bold">4</span>
                ระดับประสบการณ์ / อาวุโส (Seniority)
              </label>
              <select
                value={seniority}
                onChange={(e) => setSeniority(e.target.value)}
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-600 text-slate-800"
              >
                {filteredSeniorities.map((s) => (
                  <option key={s.key} value={s.name}>
                    {s.name} ({s.nameTh})
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-500">
                ปรับตามบริบทของสายงาน (เช่น Student/No Experience, Senior, Fellow, PhD Candidate)
              </p>
            </div>

            <div className="pt-2">
              <SkillSelector
                selectedSkills={selectedSkills}
                onChange={(skills) => setSelectedSkills(skills)}
                recommendedSkills={(availableProfessions.find((p: any) => p.key === (selectedProfessionKeys[0] || ''))?.suggestedSkills as string[]) || []}
                professionName={availableProfessions.find((p: any) => p.key === (selectedProfessionKeys[0] || ''))?.name || selectedProfessionKeys[0]}
                allTaxonomyCategories={skillCategories}
              />
            </div>
          </div>

          {/* Section 5: Language, Difficulty & Batch Size */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                ภาษา (Language)
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="en">English (สากล)</option>
                <option value="th">ไทย (Thai)</option>
                <option value="mixed">Bilingual / Mixed</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                ระดับความยาก (Difficulty)
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="Entry">Entry / Foundational</option>
                <option value="Mid">Mid-level (มาตรฐาน)</option>
                <option value="Senior">Senior / Rigorous</option>
                <option value="Executive">Executive / High-Stakes</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                จำนวนสร้างต่ออาชีพ (Batch Size)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={batchSizePerProf}
                  onChange={(e) => setBatchSizePerProf(Number(e.target.value))}
                  className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 bg-white"
                />
                <span className="text-xs text-slate-500 whitespace-nowrap">
                  รวม {selectedProfessionKeys.length * batchSizePerProf} รายการ
                </span>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-500 flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>ทุกข้อมูลจะถูกประทับ Synthetic Metadata v2.0 และผ่าน Zero PII Leakage Gate</span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {!canGenerate && (
                <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
                  สิทธิ์ปัจจุบัน ({role}) ดูได้เท่านั้น — ต้องใช้ ADMIN หรือ ML_ENGINEER เพื่อสร้างข้อมูล
                </span>
              )}
              <button
                type="button"
                onClick={handleLivePreview}
                disabled={!canGenerate || previewLoading || generating}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 hover:border-purple-300 hover:from-purple-100 hover:to-indigo-100 text-purple-900 text-xs font-bold rounded-xl shadow-2xs transition group disabled:opacity-50"
                title="ทดสอบสร้างตัวอย่าง 1 รายการก่อนสั่งผลิตชุดใหญ่"
              >
                {previewLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-purple-600" />
                ) : (
                  <Sparkles className="w-4 h-4 text-purple-600 group-hover:scale-110 transition-transform" />
                )}
                <span>ดูตัวอย่างสด (Live Preview)</span>
              </button>

              <button
                type="button"
                onClick={handleGenerateBatch}
                disabled={!canGenerate || generating || selectedProfessionKeys.length === 0 || !profileValid}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-semibold rounded-xl shadow-md transition disabled:opacity-50"
              >
                {generating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>กำลังสร้างข้อมูลสังเคราะห์...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>สั่งสร้างชุดข้อมูล ({selectedProfessionKeys.length * batchSizePerProf} รายการ)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Section 6: Results Explorer */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-600" />
                คลังข้อมูลสังเคราะห์ล่าสุด (Universal Dataset Records)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                รายการที่มีสถานะ <strong className="text-emerald-700">พร้อมส่งออก (VERIFIED)</strong> จะถูกดึงไปใช้ได้ทันทีที่หน้า{" "}
                <Link href="/datasets" className="text-indigo-600 font-semibold hover:underline">
                  ส่งออกชุดข้อมูล & เทรน AI
                </Link>
              </p>
            </div>
            <div className="flex items-center gap-2">
              {canGenerate && records.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearRecords}
                  title="ล้างชุดข้อมูลสังเคราะห์ทั้งหมดเพื่อเริ่มต้นสร้างใหม่"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-800 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 transition"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" /> ล้างข้อมูลทั้งหมด
                </button>
              )}
              <button
                type="button"
                onClick={fetchDatasetRecords}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 bg-white"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingRecords ? "animate-spin" : ""}`} /> รีเฟรชรายการ
              </button>
            </div>
          </div>

          {records.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              ยังไม่มีข้อมูลสังเคราะห์ในระบบ สั่งสร้างข้อมูลด้านบนเพื่อเริ่มเตรียม Dataset
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                    <th className="py-3 px-4">มิติข้อมูล / โฟกัสการประเมิน</th>
                    <th className="py-3 px-4">ตำแหน่งงาน &amp; สมรรถนะ</th>
                    <th className="py-3 px-4">ประเภทคำถาม / กรอบประเมิน</th>
                    <th className="py-3 px-4">ระดับ / ความยาก</th>
                    <th className="py-3 px-4">สถานะคุณภาพ</th>
                    <th className="py-3 px-4">วันที่สร้าง</th>
                    <th className="py-3 px-4 text-right">การจัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.map((rec) => {
                    const parsedContent =
                      typeof rec.content === "string"
                        ? (() => {
                            try {
                              return JSON.parse(rec.content);
                            } catch {
                              return {};
                            }
                          })()
                        : (rec.content || {});
                    const focusLabel = parsedContent?.assessment_focus || null;
                    const firstComp = Array.isArray(parsedContent?.competencies_evaluated)
                      ? parsedContent.competencies_evaluated[0]
                      : null;
                    const qType = parsedContent?.question_type || null;
                    const qFramework = parsedContent?.applicable_evaluation_framework || null;
                    const qDiff = parsedContent?.difficulty || null;
                    const dupStatus = parsedContent?.duplicate_check_status || null;
                    return (
                    <tr key={rec.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 font-medium border border-purple-200">
                          {rec.datasetType}
                        </span>
                        {focusLabel && (
                          <div className="text-[11px] font-bold text-teal-700 mt-1">{focusLabel}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        <div className="font-semibold text-slate-900">
                          {typeof rec.profession === "object"
                            ? (rec.profession?.name || rec.profession?.key || rec.professionId || "Custom Profession")
                            : (rec.profession || rec.professionId || "Custom Profession")}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {firstComp ||
                            (typeof rec.industry === "object"
                              ? (rec.industry?.name || rec.industry?.key || rec.industryId || "-")
                              : (rec.industry || rec.industryId || "-"))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <div className="capitalize font-medium text-slate-800">
                          {qType ? String(qType).replace(/_/g, " ") : rec.interviewCategory?.replace(/_/g, " ")}
                        </div>
                        {qFramework && (
                          <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold">
                            {qFramework}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <div>{rec.seniorityLevel}</div>
                        {qDiff && <div className="text-[10px] text-slate-500 font-semibold">Difficulty: {qDiff}</div>}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            rec.qualityStatus === "REJECTED"
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : dupStatus === "REQUIRES_REVIEW"
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-emerald-100 text-emerald-800 border-emerald-200"
                          }`}
                        >
                          <CheckCircle2
                            className={`w-3 h-3 ${
                              rec.qualityStatus === "REJECTED" ? "text-rose-500" : "text-emerald-600"
                            }`}
                          />{" "}
                          {rec.qualityStatus === "REJECTED"
                            ? "คัดออกแล้ว"
                            : dupStatus === "REQUIRES_REVIEW"
                              ? "รอตรวจซ้ำ"
                              : "พร้อมส่งออก"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {new Date(rec.createdAt).toLocaleDateString("th-TH")}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              let content = rec.content;
                              if (typeof content === "string") {
                                try {
                                  content = JSON.parse(content);
                                } catch {}
                              }
                              setPreviewData(content);
                              setPreviewDatasetType(rec.datasetType || datasetType);
                              const indStr = typeof rec.industry === "object"
                                ? (rec.industry?.nameTh || rec.industry?.name || rec.industry?.key || "")
                                : (rec.industry || currentIndustry?.nameTh || currentIndustry?.name || selectedIndustryKey);
                              const profStr = typeof rec.profession === "object"
                                ? (rec.profession?.nameTh || rec.profession?.name || rec.profession?.key || "")
                                : (rec.profession || selectedProfessionKeys[0]);
                              setPreviewIndustry(indStr);
                              setPreviewProfession(profStr);
                              setShowPreviewModal(true);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 px-2.5 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 transition"
                          >
                            <Eye className="w-3.5 h-3.5" /> ดูเนื้อหา
                          </button>
                          {(canGenerate || role === "ANNOTATOR") && (
                            <button
                              type="button"
                              disabled={updatingRecordId === rec.id}
                              onClick={() => handleToggleRecordStatus(rec)}
                              className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md border transition disabled:opacity-50 ${
                                rec.qualityStatus === "REJECTED"
                                  ? "text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100"
                                  : "text-rose-700 bg-rose-50 border-rose-200 hover:bg-rose-100"
                              }`}
                            >
                              {rec.qualityStatus === "REJECTED" ? "คืนสิทธิ์ส่งออก" : "คัดออก"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* User-Friendly Enhanced Live Preview Modal */}
      <SyntheticPreviewModal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        datasetType={previewDatasetType}
        previewData={previewData}
        loading={previewLoading}
        onRegenerate={handleLivePreview}
        industryName={previewIndustry}
        professionName={previewProfession}
      />

      {/* Add Custom Profession Modal */}
      {showAddProfModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-purple-600" />
                เพิ่มตำแหน่งงานใหม่ (Custom Profession)
              </h3>
              <button
                type="button"
                onClick={() => setShowAddProfModal(false)}
                className="text-slate-400 hover:text-slate-600 font-semibold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCustomProfession} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  กลุ่มอุตสาหกรรม
                </label>
                <input
                  type="text"
                  disabled
                  value={currentIndustry?.name}
                  className="w-full text-xs px-3 py-2 bg-slate-100 rounded-lg border border-slate-200 text-slate-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  ชื่อตำแหน่งงานภาษาอังกฤษ <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น Robotic Surgery Specialist, ESG Auditor"
                  value={newProfName}
                  onChange={(e) => setNewProfName(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  ชื่อตำแหน่งงานภาษาไทย
                </label>
                <input
                  type="text"
                  placeholder="เช่น ผู้เชี่ยวชาญศัลยกรรมหุ่นยนต์"
                  value={newProfNameTh}
                  onChange={(e) => setNewProfNameTh(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  ทักษะแนะนำ (คั่นด้วยจุลภาค)
                </label>
                <input
                  type="text"
                  placeholder="Robotic Navigation, Precision Surgery, Patient Safety"
                  value={newProfSkills}
                  onChange={(e) => setNewProfSkills(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddProfModal(false)}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={addingProf}
                  className="px-4 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 disabled:opacity-50"
                >
                  {addingProf ? "กำลังบันทึก..." : "บันทึกตำแหน่งงาน"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
