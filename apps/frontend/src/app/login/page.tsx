"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, ShieldCheck, AlertCircle, Crown, UserCheck, Bot, Eye, FlaskConical, ClipboardCheck } from "lucide-react";
import { InterviewXLogo } from "@/components/brand/InterviewXLogo";
import { useAuth, AuthUserRole } from "@/context/AuthContext";

const DEV_QUICK_ROLES: { role: AuthUserRole; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { role: "ADMIN", label: "Admin / DPO", desc: "สิทธิ์เต็ม + ห้องนิรภัย PII", icon: Crown },
  { role: "ML_ENGINEER", label: "ML Engineer", desc: "สร้างข้อมูล ส่งออก & เทรน AI", icon: Bot },
  { role: "ANNOTATOR", label: "Annotator", desc: "ตรวจทานและอนุมัติเอกสาร", icon: UserCheck },
  { role: "RESEARCHER", label: "Researcher", desc: "ข้อมูลวิจัย Track B เท่านั้น", icon: FlaskConical },
  { role: "AUDITOR", label: "Auditor", desc: "ตรวจ Audit Logs (อ่านอย่างเดียว)", icon: ClipboardCheck },
  { role: "VIEWER", label: "Viewer", desc: "ดูข้อมูลพื้นฐาน (อ่านอย่างเดียว)", icon: Eye },
];

export default function LoginPage() {
  const router = useRouter();
  const { login, devSwitchRole, isAuthenticated, isDevMode } = useAuth();

  const [email, setEmail] = useState("admin@interviewx.internal");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [devSwitching, setDevSwitching] = useState<AuthUserRole | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await login(email, password);
      if (res.success) {
        router.replace("/");
      } else {
        setError(res.message || "เข้าสู่ระบบไม่สำเร็จ");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDevQuickLogin = async (role: AuthUserRole) => {
    setError(null);
    setDevSwitching(role);
    try {
      const res = await devSwitchRole(role);
      if (res.success) {
        router.replace("/");
      } else {
        setError(res.message || "ไม่สามารถเข้าสู่ระบบโหมดทดสอบได้");
      }
    } finally {
      setDevSwitching(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex justify-center">
            <InterviewXLogo size="lg" showText={true} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              เข้าสู่ระบบ InterviewX DataHub
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              ยืนยันตัวตนด้วย JWT เพื่อเข้าถึงคลังข้อมูลและระบบธรรมาภิบาล PDPA
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/60 p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700">
                อีเมลองค์กร (Email)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@interviewx.internal"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-semibold text-slate-700">
                รหัสผ่าน (Password)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md transition disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? "กำลังตรวจสอบสิทธิ์..." : "เข้าสู่ระบบ"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {isDevMode && (
            <div className="pt-5 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                  Development Quick Login (Real JWT)
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                  DEV ONLY
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DEV_QUICK_ROLES.map((item) => {
                  const Icon = item.icon;
                  const busy = devSwitching === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      disabled={devSwitching !== null}
                      onClick={() => handleDevQuickLogin(item.role)}
                      className="p-2.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 text-left transition flex items-start gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Icon className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {busy ? "กำลังสลับ..." : item.label}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">{item.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Protected by Server-Side RBAC &amp; HMAC-SHA256 JWT</span>
          </div>
        </div>
      </div>
    </div>
  );
}
