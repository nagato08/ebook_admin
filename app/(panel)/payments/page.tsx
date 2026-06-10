"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, X, CreditCard, Loader2, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import type { AdminPayment, PaymentStatus } from "@/lib/types";
import { fmtXAF, fmtDateTime } from "@/lib/format";
import {
  Panel,
  StatusBadge,
  ProviderTag,
  Spinner,
  EmptyState,
} from "@/components/ui";

type Filter = "PENDING" | "SUCCESSFUL" | "FAILED" | "ALL";

const TABS: { key: Filter; label: string }[] = [
  { key: "PENDING", label: "En attente" },
  { key: "SUCCESSFUL", label: "Payés" },
  { key: "FAILED", label: "Échecs" },
  { key: "ALL", label: "Tous" },
];

export default function PaymentsPage() {
  const [filter, setFilter] = useState<Filter>("PENDING");
  const [rows, setRows] = useState<AdminPayment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reject, setReject] = useState<AdminPayment | null>(null);

  // Pas de setState synchrone ici (sinon set-state-in-effect): le reset du
  // spinner se fait dans les handlers (changement de filtre / refresh).
  const load = useCallback(async () => {
    try {
      const data = await api.payments(
        filter === "ALL" ? {} : { status: filter },
      );
      setRows(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de chargement.");
      setRows([]);
    }
  }, [filter]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 0);
    return () => clearTimeout(t);
  }, [load]);

  const approve = async (p: AdminPayment) => {
    if (busyId) return;
    setBusyId(p.id);
    try {
      await api.approvePayment(p.id);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec de la validation.");
    } finally {
      setBusyId(null);
    }
  };

  const doReject = async (reason: string) => {
    if (!reject) return;
    const p = reject;
    setReject(null);
    setBusyId(p.id);
    try {
      await api.rejectPayment(p.id, reason || undefined);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Échec du rejet.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Paiements
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Valide les paiements manuels (MoMo direct) soumis par les utilisateurs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setRows(null);
            void load();
          }}
          aria-label="Rafraîchir"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-surface text-ink-soft hover:text-ink"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Tabs filtres */}
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              if (t.key !== filter) setRows(null);
              setFilter(t.key);
            }}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              filter === t.key
                ? "bg-brand-tint text-brand"
                : "text-ink-soft hover:bg-surface-2 hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <Panel className="border-danger/25 bg-danger-tint p-3 text-sm text-danger">
          {error}
        </Panel>
      )}

      <Panel className="overflow-hidden">
        {!rows ? (
          <div className="grid place-items-center py-16 text-ink-soft">
            <Spinner className="h-5 w-5" />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<CreditCard className="h-7 w-7" />}
            title="Aucun paiement"
            hint="Rien à afficher pour ce filtre."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-dim">
                  <th className="px-4 py-2.5 font-medium">Utilisateur</th>
                  <th className="px-4 py-2.5 font-medium">Source</th>
                  <th className="px-4 py-2.5 font-medium">Réf. / Tél.</th>
                  <th className="px-4 py-2.5 text-right font-medium">Montant</th>
                  <th className="px-4 py-2.5 font-medium">Statut</th>
                  <th className="px-4 py-2.5 font-medium">Date</th>
                  <th className="px-4 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-line-soft last:border-0 hover:bg-surface-2/50"
                  >
                    <td className="max-w-[14rem] px-4 py-3">
                      <p className="truncate font-medium text-ink">
                        {p.user.email}
                      </p>
                      <p className="tnum text-xs text-ink-dim">
                        +{p.creditsPack} crédits
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <ProviderTag provider={p.provider} />
                    </td>
                    <td className="max-w-[12rem] px-4 py-3">
                      <p className="tnum truncate text-xs text-ink-soft">
                        {p.providerRef || "—"}
                      </p>
                      <p className="tnum text-xs text-ink-dim">
                        {p.phoneNumber || "—"}
                      </p>
                    </td>
                    <td className="tnum px-4 py-3 text-right text-ink">
                      {fmtXAF(p.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status as PaymentStatus} />
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-soft">
                      {fmtDateTime(p.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      {p.status === "PENDING" ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => void approve(p)}
                            disabled={busyId === p.id}
                            className="inline-flex items-center gap-1 rounded-lg bg-money/15 px-2.5 py-1.5 text-xs font-medium text-money hover:bg-money/25 disabled:opacity-50"
                          >
                            {busyId === p.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                            Valider
                          </button>
                          <button
                            type="button"
                            onClick={() => setReject(p)}
                            disabled={busyId === p.id}
                            className="inline-flex items-center gap-1 rounded-lg bg-danger/10 px-2.5 py-1.5 text-xs font-medium text-danger hover:bg-danger/20 disabled:opacity-50"
                          >
                            <X className="h-3.5 w-3.5" />
                            Rejeter
                          </button>
                        </div>
                      ) : (
                        <p className="text-right text-xs text-ink-dim">
                          {p.failureReason || "—"}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {reject && (
        <RejectDialog
          payment={reject}
          onCancel={() => setReject(null)}
          onConfirm={doReject}
        />
      )}
    </div>
  );
}

function RejectDialog({
  payment,
  onCancel,
  onConfirm,
}: {
  payment: AdminPayment;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-xl border border-line bg-surface p-5"
        style={{ animation: "rise .2s ease-out both" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base font-semibold text-ink">Rejeter ce paiement ?</h3>
        <p className="mt-1 text-sm text-ink-soft">
          {payment.user.email} — {fmtXAF(payment.amount)}. L&apos;utilisateur ne
          sera pas crédité.
        </p>
        <label className="mt-4 mb-1.5 block text-xs font-medium text-ink-soft">
          Raison (optionnel)
        </label>
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Ex : transaction introuvable"
          className="h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/25"
        />
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink-soft hover:text-ink"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={() => onConfirm(reason.trim())}
            className="rounded-lg bg-danger/90 px-3 py-2 text-sm font-medium text-white hover:bg-danger"
          >
            Rejeter
          </button>
        </div>
      </div>
    </div>
  );
}
