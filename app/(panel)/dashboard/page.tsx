"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  BookOpen,
  Coins,
  Clock,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { api } from "@/lib/api";
import type { AdminStats, AdminPayment } from "@/lib/types";
import { fmtXAF, fmtDateTime } from "@/lib/format";
import { Panel, ProviderTag, Spinner, EmptyState } from "@/components/ui";

export default function DashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [pending, setPending] = useState<AdminPayment[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.stats(), api.payments({ status: "PENDING" })])
      .then(([s, p]) => {
        if (!active) return;
        setStats(s);
        setPending(p);
      })
      .catch((e: unknown) => {
        if (active)
          setError(e instanceof Error ? e.message : "Erreur de chargement.");
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Tableau de bord
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          Vue d&apos;ensemble de l&apos;activité.
        </p>
      </div>

      {error && (
        <Panel className="border-danger/25 bg-danger-tint p-4 text-sm text-danger">
          {error}
        </Panel>
      )}

      {/* Cartes stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={Coins}
          label="Revenus (payés)"
          value={stats ? fmtXAF(stats.revenue) : null}
          accent="money"
        />
        <StatCard
          icon={Clock}
          label="Paiements en attente"
          value={stats ? String(stats.payments.pending) : null}
          accent="pending"
          href="/payments?status=PENDING"
        />
        <StatCard
          icon={Users}
          label="Utilisateurs"
          value={stats ? String(stats.users) : null}
          href="/users"
        />
        <StatCard
          icon={BookOpen}
          label="Ebooks générés"
          value={stats ? `${stats.booksReady}/${stats.books}` : null}
        />
      </div>

      {/* Paiements en attente (à valider) */}
      <Panel>
        <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-5">
          <h2 className="text-sm font-semibold text-ink">
            Paiements à valider
          </h2>
          <Link
            href="/payments?status=PENDING"
            className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:text-brand-strong"
          >
            Tout voir <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {!pending ? (
          <div className="grid place-items-center py-12 text-ink-soft">
            <Spinner className="h-5 w-5" />
          </div>
        ) : pending.length === 0 ? (
          <EmptyState
            icon={<Clock className="h-7 w-7" />}
            title="Aucun paiement en attente"
            hint="Les paiements manuels soumis par les utilisateurs apparaîtront ici."
          />
        ) : (
          <ul className="divide-y divide-line">
            {pending.slice(0, 6).map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-3 px-4 py-3 sm:px-5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {p.user.email}
                  </p>
                  <p className="text-xs text-ink-dim">{fmtDateTime(p.createdAt)}</p>
                </div>
                <ProviderTag provider={p.provider} />
                <span className="tnum w-24 text-right text-sm text-ink">
                  {fmtXAF(p.amount)}
                </span>
                <Link
                  href="/payments?status=PENDING"
                  className="shrink-0 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-soft hover:border-brand/40 hover:text-brand"
                >
                  Traiter
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string | null;
  accent?: "money" | "pending";
  href?: string;
}) {
  const accentCls =
    accent === "money"
      ? "text-money"
      : accent === "pending"
        ? "text-pending"
        : "text-brand";

  const inner = (
    <Panel className="h-full p-4 transition-colors hover:border-line-soft">
      <div className="flex items-center justify-between">
        <span className={`grid h-9 w-9 place-items-center rounded-lg bg-surface-2 ${accentCls}`}>
          <Icon className="h-4.5 w-4.5" />
        </span>
        {href && <ArrowRight className="h-4 w-4 text-ink-dim" />}
      </div>
      <p className="mt-3 text-xs font-medium uppercase tracking-wide text-ink-dim">
        {label}
      </p>
      <p className="tnum mt-1 text-2xl font-semibold text-ink">
        {value ?? <span className="text-ink-dim">···</span>}
      </p>
    </Panel>
  );

  return href ? (
    <Link href={href} className="block">
      {inner}
    </Link>
  ) : (
    inner
  );
}
