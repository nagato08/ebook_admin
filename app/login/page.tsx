"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Loader2, AlertCircle } from "lucide-react";
import { api, setToken, clearToken } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const { token } = await api.login(email.trim(), password);
      setToken(token);
      // Vérifie le privilège admin avant d'entrer.
      const status = await api.status();
      if (!status.admin) {
        clearToken();
        setError("Ce compte n'a pas les droits administrateur.");
        return;
      }
      router.replace("/dashboard");
    } catch (err) {
      clearToken();
      setError(
        err instanceof Error ? err.message : "Échec de la connexion.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div
        className="w-full max-w-sm"
        style={{ animation: "rise .5s ease-out both" }}
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-4 grid h-12 w-12 place-items-center rounded-xl border border-brand/30 bg-brand-tint text-brand">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <h1 className="text-xl font-semibold text-ink">Panneau admin</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Accès réservé à l&apos;administrateur de bookmarkerfast.
          </p>
        </div>

        <form
          onSubmit={submit}
          className="rounded-xl border border-line bg-surface p-5"
        >
          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-lg border border-danger/25 bg-danger-tint px-3 py-2 text-sm text-danger"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <label className="mb-1.5 block text-xs font-medium text-ink-soft">
            Email
          </label>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4 h-11 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-dim focus:border-brand focus:ring-2 focus:ring-brand/25"
            placeholder="admin@exemple.com"
          />

          <label className="mb-1.5 block text-xs font-medium text-ink-soft">
            Mot de passe
          </label>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-5 h-11 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-dim focus:border-brand focus:ring-2 focus:ring-brand/25"
            placeholder="••••••••"
          />

          <button
            type="submit"
            disabled={loading || !email || !password}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-strong font-medium text-white transition-colors hover:bg-brand disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
            ) : (
              "Se connecter"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
