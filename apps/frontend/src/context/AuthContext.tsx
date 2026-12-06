"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AUTH_USER_STORAGE_KEY,
  apiFetch,
  clearAuthStorage,
  getAuthToken,
  setAuthToken,
} from "@/lib/api";

export type AuthUserRole =
  | "ADMIN"
  | "ANNOTATOR"
  | "ML_ENGINEER"
  | "VIEWER"
  | "RESEARCHER"
  | "AUDITOR";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: AuthUserRole;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isDevMode: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  devSwitchRole: (role: AuthUserRole) => Promise<{ success: boolean; message?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const IS_DEV_MODE = process.env.NODE_ENV !== "production";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistSession = useCallback((accessToken: string, authUser: AuthUser) => {
    setAuthToken(accessToken);
    setToken(accessToken);
    setUser(authUser);
    try {
      window.localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(authUser));
    } catch {
      // ignore
    }
  }, []);

  const logout = useCallback(() => {
    clearAuthStorage();
    setToken(null);
    setUser(null);
    if (pathname !== "/login") {
      router.replace("/login");
    }
  }, [pathname, router]);

  // Verify existing session token on mount
  useEffect(() => {
    let active = true;

    async function bootstrapSession() {
      const storedToken = getAuthToken();
      if (!storedToken) {
        if (active) {
          setIsLoading(false);
          if (pathname !== "/login") {
            router.replace("/login");
          }
        }
        return;
      }

      try {
        const res = await apiFetch("/auth/me");
        if (!res.ok) {
          throw new Error("Session invalid or expired");
        }
        const json = await res.json();
        if (active && json?.user) {
          setToken(storedToken);
          setUser(json.user);
          try {
            window.localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(json.user));
          } catch {
            // ignore
          }
        } else if (active) {
          clearAuthStorage();
          if (pathname !== "/login") router.replace("/login");
        }
      } catch {
        if (active) {
          clearAuthStorage();
          setToken(null);
          setUser(null);
          if (pathname !== "/login") {
            router.replace("/login");
          }
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    bootstrapSession();
    return () => {
      active = false;
    };
  }, [pathname, router]);

  // Listen for 401 unauthorized events from apiFetch
  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener("interviewx:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("interviewx:unauthorized", handleUnauthorized);
  }, [logout]);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await apiFetch("/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const json = await res.json();
        if (!res.ok || !json?.accessToken || !json?.user) {
          return {
            success: false,
            message: json?.message || "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
          };
        }
        persistSession(json.accessToken, json.user);
        return { success: true };
      } catch (err: any) {
        return {
          success: false,
          message: err?.message || "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ยืนยันตัวตนได้",
        };
      }
    },
    [persistSession],
  );

  const devSwitchRole = useCallback(
    async (role: AuthUserRole) => {
      if (!IS_DEV_MODE) {
        return { success: false, message: "ปิดใช้งานการสลับบทบาทในโหมด Production" };
      }
      try {
        const res = await apiFetch("/auth/dev/switch-role", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role }),
        });
        const json = await res.json();
        if (!res.ok || !json?.accessToken || !json?.user) {
          return {
            success: false,
            message: json?.message || "ไม่สามารถสลับบทบาททดสอบได้",
          };
        }
        persistSession(json.accessToken, json.user);
        return { success: true };
      } catch (err: any) {
        return {
          success: false,
          message: err?.message || "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้",
        };
      }
    },
    [persistSession],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isLoading,
        isDevMode: IS_DEV_MODE,
        login,
        logout,
        devSwitchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
