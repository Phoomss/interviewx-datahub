"use client";

export const AUTH_TOKEN_STORAGE_KEY = "interviewx_access_token";
export const AUTH_USER_STORAGE_KEY = "interviewx_auth_user";

export function getApiUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1").replace(/\/+$/, "");
}

export function getApiOrigin(): string {
  const apiUrl = getApiUrl();
  return apiUrl.replace(/\/api\/v1$/, "");
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearAuthStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(AUTH_USER_STORAGE_KEY);
    window.localStorage.removeItem("interviewx_resumes_cache");
  } catch {
    // ignore
  }
}

export function resolveApiEndpoint(pathOrUrl: string): string {
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  if (pathOrUrl.startsWith("/api/v1/")) {
    return `${getApiOrigin()}${pathOrUrl}`;
  }
  const normalizedPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${getApiUrl()}${normalizedPath}`;
}

/**
 * Authenticated fetch wrapper that automatically attaches Bearer JWT
 * and dispatches an unauthorized event on 401 responses.
 */
export async function apiFetch(pathOrUrl: string, init: RequestInit = {}): Promise<Response> {
  const url = resolveApiEndpoint(pathOrUrl);
  const headers = new Headers(init.headers || {});
  const token = getAuthToken();

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...init,
    headers,
  });

  if (response.status === 401 && typeof window !== "undefined" && !url.includes("/auth/")) {
    window.dispatchEvent(new CustomEvent("interviewx:unauthorized"));
  }

  return response;
}
