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
    title: "เตรียมคลังข้อมูลสัมภาษณ์ IT (DS01–DS06)",
    desc: "จัดการ Role Competency, ความรู้เทคนิค, คำถามสัมภาษณ์, Rubric 5 มิติ และ Reference Answer สำหรับ Software & IT Internship / Entry-level",
    linkText: "เปิดคลัง DS01–DS06",
    href: "/quality",
    badge: "ขั้นที่ 1 • Single Domain",
    color: "from-teal-500 to-emerald-600",
    bgHover: "hover:border-teal-300",
  },
  {
    step: "02",
    title: "สร้างร่างข้อมูลจำลองสาย Software & IT",
    desc: "ใช้ AI สร้างร่างคำถาม-คำตอบจำลองสำหรับ Frontend, Backend และ QA / Software Tester ปลอด PII 100% (Option A ไม่ใช้ LangChain)",
    linkText: "ไปหน้าสร้างข้อมูลจำลอง IT",
    href: "/synthetic",
    badge: "ขั้นที่ 2 • Synthetic IT",
    color: "from-purple-500 to-indigo-600",
    bgHover: "hover:border-purple-300",
  },
  {
    step: "03",
    title: "ตรวจทานโดยผู้เชี่ยวชาญ (SME Review)",
    desc: "ผู้เชี่ยวชาญ (ADMIN / ANNOTATOR) ตรวจอนุมัติรายการ DS01–DS06 ครบ 7 เกณฑ์พร้อม Audit Trail ห้ามระบบอนุมัติอัตโนมัติ",
    linkText: "ไปหน้าตรวจอนุมัติ (SME)",
    href: "/quality",
    badge: "ขั้นที่ 3 • Quality Gate",
    color: "from-indigo-500 to-blue-600",
    bgHover: "hover:border-indigo-300",
  },
  {
    step: "04",
    title: "ส่งออก 7-File Core Bundle (SHA-256)",
    desc: "แพ็กเกจชุดข้อมูลเวอร์ชัน Immutable 7 ไฟล์ + Manifest SHA-256 สำหรับนำเข้าสู่ InterviewX Core พร้อมรองรับ Rollback",
    linkText: "ไปหน้าส่งออก Core Bundle",
    href: "/quality",
    badge: "ขั้นที่ 4 • Core Export",
    color: "from-amber-500 to-orange-600",
    bgHover: "hover:border-amber-300",
  },
];

const QUICK_MODULES = [
  {
    title: "ศูนย์ควบคุมคุณภาพ & คลัง DS01–DS06",
    titleTh: "Software & IT Interview Governance & Core Export",
    desc: "บริหารจัดการชุดข้อมูลสัมภาษณ์ 6 กลุ่ม (DS01–DS06), ตรวจทาน SME 7 เกณฑ์, เกณฑ์คุณภาพ 12 มิติ และส่งออก 7-File Core Bundle + SHA-256",
    href: "/quality",
    icon: CheckCircle2,
    tag: "Active MVP (หลัก)",
    tagColor: "bg-teal-100 text-teal-800 border-teal-200",
    iconBg: "bg-teal-100 text-teal-700",
  },
  {
    title: "สร้างข้อมูลจำลอง (Software & IT)",
    titleTh: "Single-Domain Synthetic Studio",
    desc: "สร้างร่างคำถาม-คำตอบและโปรไฟล์จำลองสำหรับ Frontend, Backend และ QA ระดับ Internship / Entry-level (เปิดสลับโหมด Universal เดิมได้)",
    href: "/synthetic",
    icon: Sparkles,
    tag: "Active MVP",
    tagColor: "bg-purple-100 text-purple-700 border-purple-200",
    iconBg: "bg-purple-100 text-purple-600",
  },
  {
    title: "หมวดหมู่อาชีพและทักษะ (IT Active)",
    titleTh: "Software & IT Taxonomy (+14 Archived)",
    desc: "แสดงกลุ่ม Technology & IT เป็นค่าเริ่มต้น (Frontend, Backend, QA, IT Support) โดยยังคงข้อมูล 14 กลุ่มอุตสาหกรรมเดิมไว้ครบถ้วนแบบไม่ลบ",
    href: "/taxonomy",
    icon: Sliders,
    tag: "Active + Archive",
    tagColor: "bg-indigo-100 text-indigo-700 border-indigo-200",
    iconBg: "bg-indigo-100 text-indigo-600",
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
    desc: "ตรวจสอบสถิติชุดข้อมูล, สัดส่วนข้อมูลจริง vs จำลอง, คิวงาน Redis และ Audit Logs ย้อนหลังทุกการอนุมัติ",
    href: "/analytics",
    icon: BarChart3,
    tag: "สถิติ & Audit",
    tagColor: "bg-rose-100 text-rose-800 border-rose-200",
    iconBg: "bg-rose-100 text-rose-700",
  },
  {
    title: "คลังเอกสาร & ตรวจทาน (Universal)",
    titleTh: "Document Upload & Side-by-Side QA",
    desc: "โมดูลอัปโหลดไฟล์เรซูเมจริง 6 รูปแบบ (+ OCR ไทย/อังกฤษ) ยังใช้งานได้ครบถ้วนเพื่อรองรับคลังเอกสารเดิมและเฟสถัดไป",
    href: "/resumes",
    icon: FileText,
    tag: "Preserved / Phase 2",
    tagColor: "bg-slate-100 text-slate-700 border-slate-200",
    iconBg: "bg-blue-100 text-blue-600",
  },
  {
    title: "ส่งออกชุดข้อมูล & เทรน AI (QLoRA)",
    titleTh: "Universal Export & Fine-Tuning Registry",
    desc: "ส่งออกไฟล์ 8 รูปแบบ (Alpaca, ShareGPT, ChatML) และโมดูลเทรน LoRA/QLoRA ที่คงไว้สำหรับงาน Fine-Tuning ระยะถัดไป",
    href: "/datasets",
    icon: Download,
    tag: "Deferred MVP",
    tagColor: "bg-slate-100 text-slate-700 border-slate-200",
    iconBg: "bg-emerald-100 text-emerald-700",
  },
];

const ACTIVE_IT_ROLE_CARDS = [
  {
    key: "frontend_developer",
    name: "Frontend Developer",
    th: "นักพัฒนาเว็บส่วนหน้า (Internship / Entry-level)",
    wave: "Wave 1 • Active MVP",
    waveClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    icon: "⚛️",
    skills: "HTML/CSS, JS/TS, React/Next.js, HTTP/REST",
  },
  {
    key: "backend_developer",
    name: "Backend Developer",
    th: "นักพัฒนาระบบหลังบ้าน (Internship / Entry-level)",
    wave: "Wave 1 • Active MVP",
    waveClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    icon: "🛠️",
    skills: "REST API, SQL/PostgreSQL, Auth, Git, Debugging",
  },
  {
    key: "qa_software_tester",
    name: "QA / Software Tester",
    th: "วิศวกรทดสอบซอฟต์แวร์ (Internship / Entry-level)",
    wave: "Wave 1.5 • Expansion",
    waveClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    icon: "🧪",
    skills: "Test Case Design, Bug Report, API & Regression Testing",
  },
  {
    key: "fullstack_developer",
    name: "Full-Stack Developer",
    th: "นักพัฒนาซอฟต์แวร์ครบวงจร",
    wave: "Future Wave",
    waveClass: "bg-slate-100 text-slate-600 border-slate-200",
    icon: "🧩",
    skills: "Web Architecture, Frontend + Backend + DB",
  },
  {
    key: "data_analyst",
    name: "Data / IT Analyst",
    th: "นักวิเคราะห์ข้อมูลและระบบไอที",
    wave: "Future Wave",
    waveClass: "bg-slate-100 text-slate-600 border-slate-200",
    icon: "📊",
    skills: "SQL, Data Analysis, Requirement & Reporting",
  },
  {
    key: "it_support",
    name: "IT Support",
    th: "เจ้าหน้าที่สนับสนุนระบบเทคโนโลยีสารสนเทศ",
    wave: "Future Wave",
    waveClass: "bg-slate-100 text-slate-600 border-slate-200",
    icon: "🖥️",
    skills: "Troubleshooting, Networking, OS & Incident Support",
  },
];

export default function Home() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
  const [stats, setStats] = useState<{
    activeRolesCount: number | null;
    dsTotalCount: number | null;
    datasetRecordsCount: number | null;
    documentsCount: number | null;
  }>({
    activeRolesCount: null,
    dsTotalCount: null,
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
        const [taxRes, dsRes, recRes, docRes, healthRes, sysRes] = await Promise.all([
          apiFetch("/taxonomy?activeDomainOnly=true").catch(() => null),
          apiFetch("/interview-datasets/policy").catch(() => null),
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
            activeRolesCount: totalProfs ?? prev.activeRolesCount,
          }));
        }
        if (dsRes?.ok) {
          const dsData = await dsRes.json();
          const families = dsData?.countsByFamily || {};
          const dsTotal = Object.values(families).reduce(
            (sum: number, rows: any) =>
              sum +
              (Array.isArray(rows)
                ? rows.reduce((acc: number, row: any) => acc + Number(row?._count || 0), 0)
                : 0),
            0
          );
          setStats((prev) => ({
            ...prev,
            dsTotalCount: dsTotal,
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
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold text-teal-200 border border-white/10">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-300" />
              <span>Single Job Domain Mode • Software &amp; IT Internship / Entry-level</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              ศูนย์กำกับและเตรียมชุดข้อมูลสัมภาษณ์ <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-indigo-200 to-purple-300">
                Software &amp; IT (Internship / Entry-level)
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
              InterviewX Specialized Interview Dataset &amp; Data Governance Platform สำหรับสายงาน Frontend, Backend และ QA / Software Tester:
              บริหารชุดข้อมูล DS01–DS06, ตรวจอนุมัติโดยผู้เชี่ยวชาญ 7 เกณฑ์, คุณภาพ 12 มิติ และส่งออก 7-File Core Bundle + SHA-256 (ข้อมูล Universal 14 กลุ่มเดิมยังถูกเก็บรักษาไว้แบบไม่ลบ)
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/quality"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white font-bold text-xs sm:text-sm shadow-lg hover:shadow-teal-500/25 transition group"
              >
                <CheckCircle2 className="w-4 h-4 text-teal-100" />
                <span>เปิดคลัง DS01–DS06 &amp; SME Review</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </Link>

              <Link
                href="/synthetic"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm border border-white/15 backdrop-blur-md transition"
              >
                <Sparkles className="w-4 h-4 text-purple-300" />
                <span>สร้างข้อมูลจำลอง Software &amp; IT</span>
              </Link>

              <Link
                href="/taxonomy"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm border border-slate-700 transition"
              >
                <Sliders className="w-4 h-4 text-indigo-300" />
                <span>โครงสร้างตำแหน่งงาน IT (Active)</span>
              </Link>
            </div>
          </div>

          {/* Quick Real-Time Metrics Bar */}
          <div className="relative z-10 mt-10 pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-teal-300">
                1 Active
              </div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">โดเมนหลัก: Software &amp; IT (14 Archived)</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">
                {stats.activeRolesCount !== null ? `${stats.activeRolesCount} IT Roles` : "Wave 1 (2+1)"}
              </div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">Wave 1: Frontend &amp; Backend • 1.5: QA</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-indigo-300">
                {stats.dsTotalCount !== null ? stats.dsTotalCount.toLocaleString() : "—"}
              </div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">รายการในคลัง DS01–DS06</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-purple-300">
                {stats.datasetRecordsCount !== null ? stats.datasetRecordsCount.toLocaleString() : "—"}
              </div>
              <div className="text-xs text-slate-400 font-medium mt-0.5">
                ข้อมูลจำลองในคลัง ({stats.documentsCount !== null ? `${stats.documentsCount} เอกสารจริง` : "Zero-PII"})
              </div>
            </div>
          </div>
        </div>

        {/* 4-Step Guided Workflow */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <Play className="w-5 h-5 text-teal-600" />
                ขั้นตอนการทำงานหลัก 4 ขั้นตอน (Single-Domain Governance Workflow)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                เตรียมคลัง DS01–DS06 → สร้างร่างข้อมูลจำลอง IT → ตรวจอนุมัติโดยผู้เชี่ยวชาญ (SME) → ส่งออก 7-File Core Bundle + SHA-256
              </p>
            </div>
            <Link
              href="/quality"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:text-teal-700"
            >
              <span>เริ่มขั้นที่ 1 ที่หน้า Quality Hub</span>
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

        {/* Active Single Job Domain Roles Quick-Start Cards */}
        <section className="bg-gradient-to-r from-teal-50 via-indigo-50 to-slate-50 rounded-2xl border border-teal-100 p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-teal-700 flex items-center gap-1.5 mb-1">
                <Briefcase className="w-4 h-4" /> Active Single Job Domain — Software &amp; IT Internship / Entry-level
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                ตำแหน่งเป้าหมายในแผน Rebaseline (คลิกเพื่อเปิดหน้าสร้างข้อมูลจำลองเฉพาะตำแหน่ง)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Wave 1 โฟกัส Frontend &amp; Backend Developer และขยาย Wave 1.5 ไปยัง QA / Software Tester โดยยังคงข้อมูล Universal 14 กลุ่มเดิมไว้ครบถ้วนในหน้า Taxonomy
              </p>
            </div>
            <Link
              href="/taxonomy"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-teal-200 text-teal-700 text-xs font-semibold rounded-xl hover:bg-teal-100 transition whitespace-nowrap self-start sm:self-auto"
            >
              <Sliders className="w-3.5 h-3.5" /> ดู Taxonomy (IT + 14 Archived)
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {ACTIVE_IT_ROLE_CARDS.map((role) => (
              <Link
                key={role.key}
                href={`/synthetic?industry=tech&role=${role.key}`}
                className="p-4 bg-white rounded-xl border border-teal-100/80 hover:border-teal-300 hover:shadow-xs transition group flex flex-col justify-between gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{role.icon}</span>
                    <div>
                      <div className="font-bold text-sm text-slate-900 group-hover:text-teal-700 transition">
                        {role.name}
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">{role.th}</div>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${role.waveClass}`}>
                    {role.wave}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="truncate">{role.skills}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-teal-600 shrink-0 group-hover:translate-x-1 transition" />
                </div>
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
