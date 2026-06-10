// Client API du panel admin vers le backend NestJS.
// Token JWT (compte admin) stocké en localStorage.

import type {
  AdminPayment,
  AdminStats,
  AdminUserDetail,
  AdminUsersResponse,
  AppStatus,
  LoginResponse,
} from "./types";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

const TOKEN_KEY = "ebook_admin_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as {
      error?: string | string[];
      message?: string;
    };
    let message = "Une erreur est survenue.";
    if (body.error)
      message = Array.isArray(body.error) ? body.error.join(", ") : body.error;
    else if (body.message) message = body.message;
    throw new ApiError(message, res.status);
  }

  // certaines réponses (approve/reject) renvoient un objet; toujours JSON ici
  return res.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) =>
    request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  status: () => request<AppStatus>("/status"),

  stats: () => request<AdminStats>("/admin/stats"),

  users: (params: { search?: string; skip?: number; take?: number } = {}) => {
    const q = new URLSearchParams();
    if (params.search) q.set("search", params.search);
    if (params.skip != null) q.set("skip", String(params.skip));
    if (params.take != null) q.set("take", String(params.take));
    const qs = q.toString();
    return request<AdminUsersResponse>(`/admin/users${qs ? `?${qs}` : ""}`);
  },
  user: (id: string) => request<AdminUserDetail>(`/admin/users/${id}`),

  payments: (params: { status?: string; provider?: string } = {}) => {
    const q = new URLSearchParams();
    if (params.status) q.set("status", params.status);
    if (params.provider) q.set("provider", params.provider);
    const qs = q.toString();
    return request<AdminPayment[]>(`/admin/payments${qs ? `?${qs}` : ""}`);
  },
  approvePayment: (id: string) =>
    request<AdminPayment>(`/admin/payments/${id}/approve`, { method: "POST" }),
  rejectPayment: (id: string, reason?: string) =>
    request<AdminPayment>(`/admin/payments/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
};

export { ApiError };
