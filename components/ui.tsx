import type { ReactNode } from "react";
import type { PaymentStatus } from "@/lib/types";

/* ---- Badge statut paiement ---- */
const PAY_META: Record<
  PaymentStatus,
  { label: string; cls: string }
> = {
  SUCCESSFUL: {
    label: "Payé",
    cls: "text-money bg-money-tint border-money/25",
  },
  PENDING: {
    label: "En attente",
    cls: "text-pending bg-pending-tint border-pending/25",
  },
  FAILED: {
    label: "Échec",
    cls: "text-danger bg-danger-tint border-danger/25",
  },
};

export function StatusBadge({ status }: { status: PaymentStatus }) {
  const m = PAY_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${m.cls}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {m.label}
    </span>
  );
}

/* ---- Pastille provider ---- */
export function ProviderTag({ provider }: { provider: string | null }) {
  const label = provider || "—";
  const isManual = provider === "manual";
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
        isManual
          ? "border-brand/30 bg-brand-tint text-brand"
          : "border-line bg-surface-2 text-ink-soft"
      }`}
    >
      {isManual ? "Manuel" : label}
    </span>
  );
}

/* ---- Carte panneau ---- */
export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-line bg-surface ${className}`}
    >
      {children}
    </div>
  );
}

/* ---- État vide ---- */
export function EmptyState({
  icon,
  title,
  hint,
}: {
  icon?: ReactNode;
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      {icon && <div className="text-ink-dim">{icon}</div>}
      <p className="font-medium text-ink">{title}</p>
      {hint && <p className="max-w-sm text-sm text-ink-soft">{hint}</p>}
    </div>
  );
}

/* ---- Spinner ---- */
export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      role="status"
      aria-label="Chargement"
    />
  );
}
