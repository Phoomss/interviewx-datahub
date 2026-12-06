"use client";

import React, { createContext, useContext } from "react";
import { useAuth, AuthUserRole } from "@/context/AuthContext";

export type UserRole = AuthUserRole;

interface RoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => Promise<void>;
  canSwitchRole: boolean;
  roleInfo: {
    label: string;
    labelTh: string;
    description: string;
    canAccessPii: boolean;
    color: string;
    bgBadge: string;
  };
}

const ROLE_DEFINITIONS: Record<
  UserRole,
  { label: string; labelTh: string; description: string; canAccessPii: boolean; color: string; bgBadge: string }
> = {
  ADMIN: {
    label: "Admin / DPO",
    labelTh: "ผู้ดูแลระบบ / DPO",
    description: "มีสิทธิ์เต็มในการตรวจสอบและถอดรหัส PII Vault (บันทึก Audit Log ทุกครั้ง)",
    canAccessPii: true,
    color: "text-purple-700 border-purple-300",
    bgBadge: "bg-purple-100 text-purple-800 border-purple-200",
  },
  ANNOTATOR: {
    label: "Annotator",
    labelTh: "ผู้ตรวจสอบเอกสาร",
    description: "มีสิทธิ์ตรวจสอบข้อมูลสกัดและอนุมัติเรซูเม แต่ถูกจำกัดการเข้าถึง PII Vault (403)",
    canAccessPii: false,
    color: "text-indigo-700 border-indigo-300",
    bgBadge: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
  ML_ENGINEER: {
    label: "ML Engineer",
    labelTh: "วิศวกร AI & Data",
    description: "มีสิทธิ์สร้างชุดข้อมูลและส่งออก Dataset สำหรับเทรน LLM (เข้าถึงเฉพาะข้อมูลปลอด PII)",
    canAccessPii: false,
    color: "text-emerald-700 border-emerald-300",
    bgBadge: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  VIEWER: {
    label: "Viewer",
    labelTh: "ผู้ดูข้อมูลทั่วไป",
    description: "สิทธิ์ดูแดชบอร์ดและข้อมูลพื้นฐานแบบอ่านอย่างเดียว",
    canAccessPii: false,
    color: "text-slate-700 border-slate-300",
    bgBadge: "bg-slate-100 text-slate-800 border-slate-200",
  },
  RESEARCHER: {
    label: "Researcher",
    labelTh: "นักวิจัย (Track B)",
    description: "เข้าถึงและส่งออกข้อมูลวิจัย Track B เท่านั้น (จำกัดสิทธิ์ PII และ Track A)",
    canAccessPii: false,
    color: "text-cyan-700 border-cyan-300",
    bgBadge: "bg-cyan-100 text-cyan-800 border-cyan-200",
  },
  AUDITOR: {
    label: "Auditor",
    labelTh: "ผู้ตรวจสอบธรรมาภิบาล",
    description: "ตรวจสอบ Audit Logs และรายงานธรรมาภิบาลแบบอ่านอย่างเดียว",
    canAccessPii: false,
    color: "text-amber-700 border-amber-300",
    bgBadge: "bg-amber-100 text-amber-800 border-amber-200",
  },
};

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const { user, isDevMode, devSwitchRole } = useAuth();
  const role: UserRole = user?.role || "VIEWER";

  const setRole = async (newRole: UserRole) => {
    if (!isDevMode) return;
    await devSwitchRole(newRole);
  };

  return (
    <RoleContext.Provider
      value={{
        role,
        setRole,
        canSwitchRole: isDevMode,
        roleInfo: ROLE_DEFINITIONS[role] || ROLE_DEFINITIONS.VIEWER,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
}
