"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { apiFetch, getApiOrigin } from "@/lib/api";
import {
  Sparkles,
  Database,
  FileText,
  Brain,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Sliders,
  Layers,
  GraduationCap,
  Briefcase,
  HeartPulse,
  Download,
  Eye,
  Zap,
  BarChart3,
  HelpCircle,
  FileCheck,
  Search,
  ChevronRight,
  Play,
  UploadCloud,
} from "lucide-react";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "สร้างข้อมูลจำลอง หรือ เตรียมหมวดอาชีพ",
    desc: "เลือกอุตสาหกรรมจาก 15 กลุ่ม (แพทย์, วิศวะ, กฎหมาย, การเงิน, ไอที ฯลฯ) แล้วสร้างข้อมูลจำลอง 10 มิติ ปลอด PII 100%",
    linkText: "ไปหน้าสร้างข้อมูลจำลอง",
    href: "/synthetic",
    badge: "ขั้นที่ 1 • สร้างข้อมูล",
    color: "from-purple-500 to-indigo-600",
    bgHover: "hover:border-purple-300",
  },
  {
    step: "02",
    title: "อัปโหลดเอกสารจริง & ตรวจทานอนุมัติ",
    desc: "นำเข้าไฟล์จริง 6 รูปแบบ (PDF, DOCX, XLSX, PPTX, PNG, JPG + OCR) ผูกความยินยอม PDPA แล้วตรวจเทียบ Side-by-Side",
    linkText: "ไปคลังเอกสาร & ตรวจทาน",
    href: "/resumes",
    badge: "ขั้นที่ 2 • ตรวจคุณภาพ",
    color: "from-indigo-500 to-blue-600",
    bgHover: "hover:border-indigo-300",
  },
  {
    step: "03",
    title: "ส่งออกชุดข้อมูลปลอด PII (8 รูปแบบ)",
    desc: "ส่งออกไฟล์ Alpaca, ShareGPT, ChatML, Embedding, JSONL, CSV, XLSX แบ่ง Train/Val/Test อัตโนมัติพร้อมตรวจสอบ Hash",
    linkText: "ไปส่งออกชุดข้อมูล",
    href: "/datasets",
    badge: "ขั้นที่ 3 • ส่งออก",
    color: "from-emerald-500 to-teal-600",
    bgHover: "hover:border-emerald-300",
  },
  {
    step: "04",
    title: "สั่งเทรนโมเดล AI & นำขึ้นใช้งาน",
    desc: "ทดสอบการตั้งค่า PEFT/QLoRA (DRY_RUN) หรือสั่งเทรนจริง และอนุมัติโมเดลขึ้น Production ผ่านด่านตรวจ 8 ข้อ",
    linkText: "ไปส่วนเทรน AI & โมเดล",
    href: "/datasets?tab=training",
    badge: "ขั้นที่ 4 • เทรน & ปล่อยใช้",
    color: "from-amber-500 to-orange-600",
    bgHover: "hover:border-amber-300",
  },
];

const QUICK_MODULES = [
  {
    title: "สร้างข้อมูลจำลอง (Synthetic)",
    titleTh: "Universal Synthetic Studio",
    desc: "สร้างข้อมูล 10 มิติ (โปรไฟล์, เรซูเม, คำถาม-คำตอบ, เกณฑ์ประเมิน, คำแนะนำ, สถานการณ์จำลอง) ครอบคลุม 15 อุตสาหกรรม ปลอด PII",
    href: "/synthetic",
    icon: Sparkles,
    tag: "แนะนำสำหรับเริ่มต้น",
    tagColor: "bg-purple-100 text-purple-700 border-purple-200",
    iconBg: "bg-purple-100 text-purple-600",
  },
  {
    title: "หมวดหมู่อาชีพและทักษะ",
    titleTh: "Taxonomy & Skill Catalog",
    desc: "ดูและเพิ่มกลุ่มอุตสาหกรรม (15 กลุ่ม), ตำแหน่งงาน (80+ อาชีพ), รูปแบบสัมภาษณ์ และคลังทักษะได้ทันทีโดยไม่ต้องแก้โค้ด",
    href: "/taxonomy",
    icon: Sliders,
    tag: "ตั้งค่าโครงสร้าง",
    tagColor: "bg-indigo-100 text-indigo-700 border-indigo-200",
    iconBg: "bg-indigo-100 text-indigo-600",
  },
  {
    title: "คลังเอกสาร & ตรวจทาน",
    titleTh: "Document Upload & Side-by-Side QA",
    desc: "อัปโหลดเอกสารจริง 6 รูปแบบ (+ OCR ไทย/อังกฤษ) สกัดข้อมูลอัตโนมัติพร้อมเลขหน้าอ้างอิง และตรวจอนุมัติแบบเทียบหน้าจอคู่",
    href: "/resumes",
    icon: FileText,
    tag: "6 รูปแบบ + OCR",
    tagColor: "bg-blue-100 text-blue-700 border-blue-200",
    iconBg: "bg-blue-100 text-blue-600",
  },
  {
    title: "ศูนย์ควบคุมคุณภาพ & ความพร้อมข้อมูล",
    titleTh: "Data Quality Governance & Training Readiness",
    desc: "ตรวจสอบความสอดคล้องภาษา ความซ้ำซ้อน ความหลากหลาย 8 มิติ, Human Review RBAC, M4 Version Freeze และความพร้อม 4 เป้าหมาย",
    href: "/quality",
    icon: CheckCircle2,
    tag: "Stages 2–8",
    tagColor: "bg-teal-100 text-teal-800 border-teal-200",
    iconBg: "bg-teal-100 text-teal-700",
  },
  {
    title: "ส่งออกชุดข้อมูล & เทรน AI",
    titleTh: "Export, Fine-Tuning & Model Registry",
    desc: "ส่งออกชุดข้อมูล 8 รูปแบบปลอด PII 100%, สั่งฝึกสอนโมเดล LoRA/QLoRA และอนุมัติเวอร์ชันโมเดลขึ้น Production",
    href: "/datasets",
    icon: Download,
    tag: "Zero-PII & Training",
    tagColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    iconBg: "bg-emerald-100 text-emerald-700",
  },
  {
    title: "ความยินยอม PDPA & ข้อมูลส่วนบุคคล",
    titleTh: "Consent Records & Encrypted PII Vault",
    desc: "ลงทะเบียน/เพิกถอนใบยินยอม PDPA, ทดสอบสิทธิ์การใช้งานข้อมูล และตรวจสอบข้อมูลส่วนบุคคลเข้ารหัส AES-256 (เฉพาะ Admin)",
    href: "/consent",
    icon: ShieldCheck,
    tag: "PDPA & AES-256",
    tagColor: "bg-amber-100 text-amber-800 border-amber-200",
    iconBg: "bg-amber-100 text-amber-700",
  },
  {
    title: "รายงานสมดุลข้อมูล & บันทึกการใช้งาน",
    titleTh: "Diversity Analytics & Audit Logs",
    desc: "ตรวจสอบความหลากหลายของสายอาชีพ (Shannon-Wiener Index), สัดส่วนข้อมูลจริง vs จำลอง, คิวงาน และ Audit Logs",
    href: "/analytics",
    icon: BarChart3,
    tag: "สถิติ & Audit",
    tagColor: "bg-rose-100 text-rose-800 border-rose-200",
    iconBg: "bg-rose-100 text-rose-700",
  },
];

const DEFAULT_INDUSTRY_CARDS = [
  { key: "tech", name: "เทคโนโลยีและสารสนเทศ", en: "Technology & IT", icon: "💻" },
  { key: "finance", name: "การเงิน การธนาคาร และฟินเทค", en: "Finance & Fintech", icon: "📊" },
  { key: "healthcare", name: "การแพทย์และสาธารณสุข", en: "Healthcare & Medical", icon: "🩺" },
  { key: "engineering", name: "วิศวกรรมและอุตสาหกรรม", en: "Engineering & Industrial", icon: "⚙️" },
  { key: "business", name: "ธุรกิจ การจัดการ และการตลาด", en: "Business & Management", icon: "💼" },
  { key: "education", name: "การศึกษาและวิชาการ", en: "Education & Academic", icon: "🎓" },
  { key: "legal", name: "กฎหมายและภาครัฐ", en: "Legal & Government", icon: "⚖️" },
  { key: "creative", name: "การออกแบบ สื่อ และคอนเทนต์", en: "Design & Creative", icon: "🎨" },
  { key: "hospitality", name: "การบริการและการท่องเที่ยว", en: "Hospitality & Tourism", icon: "✈️" },
  { key: "science", name: "วิทยาศาสตร์และเทคโนโลยีชีวภาพ", en: "Science & Biotech", icon: "🔬" },
  { key: "agriculture", name: "เกษตรกรรมและอุตสาหกรรมอาหาร", en: "Agriculture & Food", icon: "🌾" },
  { key: "logistics", name: "โลจิสติกส์และซัพพลายเชน", en: "Logistics & Supply Chain", icon: "🚚" },
  { key: "architecture", name: "สถาปัตยกรรมและการออกแบบพื้นที่", en: "Architecture & Spatial", icon: "🏛️" },
  { key: "environment", name: "สิ่งแวดล้อมและพลังงานสะอาด", en: "Environment & Energy", icon: "🌱" },
  { key: "social_dev", name: "พัฒนาสังคมและนโยบายสาธารณะ", en: "Social Development", icon: "🤝" },
];

export default function Home() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
  const [stats, setStats] = useState<{
    industriesCount: number | null;
    professionsCount: number | null;
    datasetRecordsCount: number | null;
    documentsCount: number | null;
  }>({
    industriesCount: null,
    professionsCount: null,
    datasetRecordsCount: null,
    documentsCount: null,
  });
  const [healthState, setHealthState] = useState<{
    checked: boolean;
    backendOk: boolean;
    redisConnected: boolean | null;
    apiLatencyP95Ms: number | null;
  }>({
    checked: false,
    backendOk: false,
    redisConnected: null,
    apiLatencyP95Ms: null,
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [taxRes, recRes, docRes, healthRes, sysRes] = await Promise.all([
          apiFetch("/taxonomy").catch(() => null),
          apiFetch("/synthetic/records?limit=1").catch(() => null),
          apiFetch("/documents").catch(() => null),
          apiFetch("/health").catch(() => null),
          apiFetch("/analytics/system-metrics").catch(() => null),
        ]);

        if (taxRes?.ok) {
          const taxData = await taxRes.json();
          const totalProfs = (taxData.industries || []).reduce(
            (acc: number, ind: any) => acc + (ind.professions?.length || 0),
            0
          );
          setStats((prev) => ({
            ...prev,
            industriesCount: taxData.industries?.length ?? prev.industriesCount,
            professionsCount: totalProfs ?? prev.professionsCount,
          }));
        }
        if (recRes?.ok) {
          const recData = await recRes.json();
          setStats((prev) => ({
            ...prev,
            datasetRecordsCount: recData.total ?? 0,
          }));
        }
        if (docRes?.ok) {
          const docData = await docRes.json();
          const docsArr = Array.isArray(docData) ? docData : docData?.data || [];
          setStats((prev) => ({
            ...prev,
            documentsCount: docsArr.length,
          }));
        }

        let redisConnected: boolean | null = null;
        let apiLatencyP95Ms: number | null = null;
        if (sysRes?.ok) {
          const sysJson = await sysRes.json();
          const payload = sysJson?.data || sysJson;
          redisConnected = typeof payload?.queueStatus?.isConnected === "boolean"
            ? payload.queueStatus.isConnected
            : null;
          apiLatencyP95Ms = typeof payload?.apiLatencyP95Ms === "number"
            ? payload.apiLatencyP95Ms
            : null;
        }

        setHealthState({
          checked: true,
          backendOk: Boolean(healthRes?.ok),
          redisConnected,
          apiLatencyP95Ms,
        });
      } catch {
        setHealthState((prev) => ({ ...prev, checked: true, backendOk: false }));
      }
    };
    loadStats();
  }, [apiUrl]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-12">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 text-white p-8 sm:p-12 shadow-xl border border-slate-800">
          <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 rounded-full bg-purple-500/10 blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"></div>

          <div className="relative z-10 max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold text-purple-200 border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-purple-300" />
              <span>Universal Interview Dataset Generator & Management Platform</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              ศูนย์ผลิตและเตรียมชุดข้อมูล <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-indigo-200 to-emerald-300">
                สำหรับสัมภาษณ์สากลทุกวิชาชีพ
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
              จัดการชุดข้อมูลสำหรับฝึกสอน AI สัมภาษณ์งานครบวงจรในที่เดียว: สร้างข้อมูลจำลอง 10 มิติ, อัปโหลดและตรวจทานเอกสารจริง 6 รูปแบบ (+ OCR),
              ส่งออกไฟล์ 8 รูปแบบปลอด PII 100% และสั่ง Fine-Tuning ครอบคลุม 15 อุตสาหกรรม 80+ สายอาชีพ
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/synthetic"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm shadow-lg hover:shadow-purple-500/25 transition group"
              >
                <Sparkles className="w-4 h-4 text-purple-200" />
                <span>เริ่มสร้างข้อมูลจำลอง</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </Link>

              <Link
                href="/resumes"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm border border-white/15 backdrop-blur-md transition"
              >
                <UploadCloud className="w-4 h-4 text-indigo-300" />
                <span>คลังเอกสาร & ตรวจทาน</span>
              </Link>

              <Link
                href="/datasets"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm border border-slate-700 transition"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>ส่งออกชุดข้อมูล & เทรน AI</span>
              </Link>
            </div>
          </div>

          {/* Quick Real-Time Metrics Bar */}
          <div className="relative z-10 mt-10 pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">
                {stats.industriesCount !== null ? `${stats.industriesCount}` : "15"}
              </div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">กลุ่มอุตสาหกรรม</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-purple-300">
                {stats.professionsCount !== null ? `${stats.professionsCount}+` : "80+"}
              </div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">ตำแหน่งงานในระบบ</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-indigo-300">
                {stats.datasetRecordsCount !== null ? stats.datasetRecordsCount.toLocaleString() : "—"}
              </div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">ข้อมูลจำลองในคลัง (10 มิติ)</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-300">
                {stats.documentsCount !== null ? stats.documentsCount.toLocaleString() : "—"}
              </div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">เอกสารในคลังตรวจทาน</div>
            </div>
          </div>
        </div>

        {/* 4-Step Guided Workflow */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <Play className="w-5 h-5 text-purple-600" />
                ขั้นตอนการทำงานหลัก 4 ขั้นตอน (End-to-End Workflow)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                เริ่มจากเตรียมข้อมูล → ตรวจคุณภาพ → ส่งออกชุดข้อมูลปลอด PII → สั่งเทรนและนำโมเดลขึ้นใช้งานจริง
              </p>
            </div>
            <Link
              href="/synthetic"
              className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 hover:text-purple-700"
            >
              <span>เริ่มขั้นที่ 1 ทันที</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.step}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs hover:shadow-md transition space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center text-xs font-black font-mono">
                      {step.step}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                      {step.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{step.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
                </div>

                <Link
                  href={step.href}
                  className="pt-3 border-t border-slate-100 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition group"
                >
                  <span>{step.linkText}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* 6 Core Functional Modules (Card Grid) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-600" />
                โมดูลการทำงานทั้งหมด (System Features & Modules)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                เลือกเครื่องมือที่ต้องการใช้งานเพื่อเข้าถึงฟังก์ชันโดยตรง
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {QUICK_MODULES.map((mod) => {
              const IconComp = mod.icon;
              return (
                <Link
                  key={mod.title}
                  href={mod.href}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs hover:shadow-md hover:border-slate-300 transition flex flex-col justify-between group space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className={`w-11 h-11 rounded-xl ${mod.iconBg} flex items-center justify-center`}>
                        <IconComp className="w-5 h-5" />
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${mod.tagColor}`}>
                        {mod.tag}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition">
                        {mod.title}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 mt-0.5">{mod.titleTh}</p>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">{mod.desc}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700 group-hover:text-indigo-600">
                    <span>เปิดใช้งานโมดูล</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 15 Industries Quick-Start Cards (links directly to /synthetic?industry=...) */}
        <section className="bg-gradient-to-r from-purple-50 via-indigo-50 to-slate-50 rounded-2xl border border-purple-100 p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5 mb-1">
                <Briefcase className="w-4 h-4" /> รองรับ 15 กลุ่มอุตสาหกรรม (คลิกเพื่อเริ่มสร้างข้อมูลทันที)
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                ครอบคลุมการสัมภาษณ์งานทุกสายอาชีพ (ไม่จำกัดเฉพาะสาย IT)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                คลิกกลุ่มอุตสาหกรรมที่ต้องการเพื่อเปิดหน้าสร้างข้อมูลจำลองพร้อมเลือกสายงานนั้นให้อัตโนมัติ
              </p>
            </div>
            <Link
              href="/taxonomy"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-purple-200 text-purple-700 text-xs font-semibold rounded-xl hover:bg-purple-100 transition whitespace-nowrap self-start sm:self-auto"
            >
              <Sliders className="w-3.5 h-3.5" /> จัดการหมวดหมู่อาชีพและทักษะ
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 pt-2">
            {DEFAULT_INDUSTRY_CARDS.map((ind) => (
              <Link
                key={ind.key}
                href={`/synthetic?industry=${ind.key}`}
                className="p-3 bg-white rounded-xl border border-purple-100/70 hover:border-purple-300 hover:shadow-2xs transition group"
              >
                <div className="text-lg mb-1">{ind.icon}</div>
                <div className="font-bold text-xs text-slate-800 group-hover:text-purple-700 transition">
                  {ind.name}
                </div>
                <div className="text-[10px] text-slate-500 font-medium truncate">{ind.en}</div>
              </Link>
            ))}
          </div>
        </section>

        {/* Live Infrastructure & Services Status */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">
                สถานะการเชื่อมต่อระบบ (Live Service Status)
              </h3>
            </div>
            {!healthState.checked ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
                กำลังตรวจสอบ...
              </span>
            ) : healthState.backendOk ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> เชื่อมต่อ API สำเร็จ
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-800">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> ไม่สามารถเชื่อมต่อ Backend API
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
              <div className="text-slate-500 text-[11px]">Backend Core API</div>
              <div className="font-bold text-slate-800">NestJS (Port 4000)</div>
              <div className={`text-[10px] font-semibold ${!healthState.checked ? "text-slate-400" : healthState.backendOk ? "text-emerald-600" : "text-rose-600"}`}>
                {!healthState.checked ? "● กำลังตรวจสอบ" : healthState.backendOk ? "● พร้อมใช้งาน" : "● ออฟไลน์"}
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
              <div className="text-slate-500 text-[11px]">Background Queue (Redis)</div>
              <div className="font-bold text-slate-800">BullMQ 4 คิวงาน</div>
              <div className={`text-[10px] font-semibold ${healthState.redisConnected === null ? "text-slate-500" : healthState.redisConnected ? "text-emerald-600" : "text-amber-600"}`}>
                {healthState.redisConnected === null
                  ? "● ดูรายละเอียดที่หน้ารายงาน"
                  : healthState.redisConnected
                  ? "● เชื่อมต่อแล้ว"
                  : "● โหมดสำรอง (Redis ออฟไลน์)"}
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
              <div className="text-slate-500 text-[11px]">ความเร็วตอบสนอง (P95)</div>
              <div className="font-bold text-slate-800">
                {healthState.apiLatencyP95Ms !== null ? `${healthState.apiLatencyP95Ms} ms` : "—"}
              </div>
              <div className="text-[10px] text-slate-500 font-medium">วัดจากคำขอล่าสุดจริง</div>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
              <div className="text-slate-500 text-[11px]">เอกสาร API & ตรวจสอบเชิงลึก</div>
              <div className="font-bold text-slate-800">Swagger / Analytics</div>
              <Link href="/analytics" className="text-[10px] text-indigo-600 hover:underline font-semibold inline-block">
                เปิดรายงานสมดุล & สถิติ →
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-slate-200 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div>InterviewX DataHub • แพลตฟอร์มจัดการชุดข้อมูลสำหรับฝึกสอน InterviewX AI</div>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/taxonomy" className="hover:underline">หมวดหมู่อาชีพและทักษะ</Link>
          <Link href="/synthetic" className="hover:underline">สร้างข้อมูลจำลอง</Link>
          <Link href="/resumes" className="hover:underline">คลังเอกสาร & ตรวจทาน</Link>
          <Link href="/quality" className="hover:underline">ศูนย์ควบคุมคุณภาพข้อมูล</Link>
          <Link href="/datasets" className="hover:underline">ส่งออกชุดข้อมูล & เทรน AI</Link>
          <Link href="/consent" className="hover:underline">ความยินยอม PDPA</Link>
          <a href={`${getApiOrigin()}/docs`} target="_blank" rel="noreferrer" className="hover:underline">Swagger API</a>
        </div>
      </footer>
    </div>
  );
}
