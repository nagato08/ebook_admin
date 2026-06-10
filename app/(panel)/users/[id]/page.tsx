"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CreditCard,
  Coins,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { api } from "@/lib/api";
import type { AdminUserDetail, PaymentStatus } from "@/lib/types";
import { fmtXAF, fmtDate, fmtDateTime, initials } from "@/lib/format";
import {
  Panel,
  Spinner,
  StatusBadge,
  ProviderTag,
  EmptyState,
} from "@/components/ui";

export default function UserDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [data, setData] = useState<AdminUserDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .user(id)
      .then((d) => active && setData(d))
      .catch(
        (e: unknown) =>
          active &&
          setError(e instanceof Error ? e.message : "Erreur de chargement."),
      );
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="space-y-5">
      <Link
        href="/users"
        className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Utilisateurs
      </Link>

      {error && (
        <Panel className="border-danger/25 bg-danger-tint p-3 text-sm text-danger">
          {error}
        </Panel>
      )}

      {!data ? (
        <div className="grid place-items-center py-16 text-ink-soft">
          <Spinner className="h-5 w-5" />
        </div>
      ) : (
        <>
          {/* Profil */}
          <Panel className="p-5">
            <div className="flex flex-wrap items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-tint text-lg font-semibold text-brand">
                {initials(data.user.name, data.user.email)}
              </span>
              <div className="min-w-0 flex-1">
                <h1 className="truncate text-xl font-semibold text-ink">
                  {data.user.name || "—"}
                </h1>
                <p className="truncate text-sm text-ink-soft">
                  {data.user.email}
                </p>
                <p className="mt-1 text-xs text-ink-dim">
                  Inscrit le {fmtDate(data.user.createdAt)} ·{" "}
                  {data.user.emailVerified ? "email vérifié" : "email non vérifié"}
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-line bg-surface-2 px-4 py-2">
                <Coins className="h-4.5 w-4.5 text-brand" />
                <span className="tnum text-lg font-semibold text-ink">
                  {data.user.credits}
                </span>
                <span className="text-xs text-ink-dim">crédits</span>
              </div>
            </div>
          </Panel>

          {/* Paiements */}
          <Section
            icon={<CreditCard className="h-4 w-4" />}
            title="Paiements"
            count={data.payments.length}
          >
            {data.payments.length === 0 ? (
              <EmptyState title="Aucun paiement" />
            ) : (
              <ul className="divide-y divide-line-soft">
                {data.payments.map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-center gap-3 px-4 py-3"
                  >
                    <StatusBadge status={p.status as PaymentStatus} />
                    <ProviderTag provider={p.provider} />
                    <span className="tnum text-sm text-ink">
                      {fmtXAF(p.amount)}
                    </span>
                    <span className="tnum text-xs text-ink-dim">
                      +{p.creditsPack} cr.
                    </span>
                    <span className="ml-auto text-xs text-ink-soft">
                      {fmtDateTime(p.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {/* Ebooks */}
          <Section
            icon={<BookOpen className="h-4 w-4" />}
            title="Ebooks"
            count={data.books.length}
          >
            {data.books.length === 0 ? (
              <EmptyState title="Aucun ebook" />
            ) : (
              <ul className="divide-y divide-line-soft">
                {data.books.map((b) => (
                  <li
                    key={b.id}
                    className="flex items-center gap-3 px-4 py-3"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {b.title}
                      </span>
                      <span className="text-xs text-ink-dim">
                        {fmtDate(b.createdAt)}
                      </span>
                    </span>
                    <span className="text-xs text-ink-soft">{b.status}</span>
                    {b.unlocked ? (
                      <CheckCircle2 className="h-4 w-4 text-money" />
                    ) : (
                      <XCircle className="h-4 w-4 text-ink-dim" />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {/* Crédits (ledger) */}
          <Section
            icon={<Coins className="h-4 w-4" />}
            title="Mouvements de crédits"
            count={data.ledger.length}
          >
            {data.ledger.length === 0 ? (
              <EmptyState title="Aucun mouvement" />
            ) : (
              <ul className="divide-y divide-line-soft">
                {data.ledger.map((l) => (
                  <li
                    key={l.id}
                    className="flex items-center gap-3 px-4 py-2.5"
                  >
                    <span
                      className={`tnum w-12 text-sm font-medium ${
                        l.delta >= 0 ? "text-money" : "text-danger"
                      }`}
                    >
                      {l.delta >= 0 ? `+${l.delta}` : l.delta}
                    </span>
                    <span className="flex-1 truncate text-xs text-ink-soft">
                      {l.reason}
                    </span>
                    <span className="tnum text-xs text-ink-dim">
                      solde {l.balanceAfter}
                    </span>
                    <span className="ml-2 hidden text-xs text-ink-dim sm:block">
                      {fmtDateTime(l.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </>
      )}
    </div>
  );
}

function Section({
  icon,
  title,
  count,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <Panel className="overflow-hidden">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="text-ink-soft">{icon}</span>
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        <span className="tnum rounded-full bg-surface-2 px-2 py-0.5 text-xs text-ink-soft">
          {count}
        </span>
      </div>
      {children}
    </Panel>
  );
}
