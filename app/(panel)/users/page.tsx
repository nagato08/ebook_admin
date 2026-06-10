"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, Users as UsersIcon, ChevronRight } from "lucide-react";
import { api } from "@/lib/api";
import type { AdminUsersResponse } from "@/lib/types";
import { fmtDate, initials } from "@/lib/format";
import { Panel, Spinner, EmptyState } from "@/components/ui";

export default function UsersPage() {
  const [search, setSearch] = useState("");
  const [data, setData] = useState<AdminUsersResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (q: string) => {
    setData(null);
    setError(null);
    try {
      setData(await api.users({ search: q || undefined, take: 50 }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de chargement.");
    }
  }, []);

  // Debounce de la recherche
  useEffect(() => {
    const id = setTimeout(() => void load(search.trim()), 300);
    return () => clearTimeout(id);
  }, [search, load]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Utilisateurs
        </h1>
        <p className="mt-1 text-sm text-ink-soft">
          {data ? `${data.total} compte(s)` : "Chargement…"}
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-dim" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par email ou nom…"
          className="h-10 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-ink outline-none placeholder:text-ink-dim focus:border-brand focus:ring-2 focus:ring-brand/25"
        />
      </div>

      {error && (
        <Panel className="border-danger/25 bg-danger-tint p-3 text-sm text-danger">
          {error}
        </Panel>
      )}

      <Panel className="overflow-hidden">
        {!data ? (
          <div className="grid place-items-center py-16 text-ink-soft">
            <Spinner className="h-5 w-5" />
          </div>
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={<UsersIcon className="h-7 w-7" />}
            title="Aucun utilisateur"
            hint="Aucun compte ne correspond à la recherche."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-dim">
                  <th className="px-4 py-2.5 font-medium">Utilisateur</th>
                  <th className="px-4 py-2.5 text-right font-medium">Crédits</th>
                  <th className="px-4 py-2.5 text-right font-medium">Ebooks</th>
                  <th className="px-4 py-2.5 text-right font-medium">Paiements</th>
                  <th className="px-4 py-2.5 font-medium">Inscrit</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {data.items.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-line-soft last:border-0 hover:bg-surface-2/50"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/users/${u.id}`}
                        className="flex items-center gap-3"
                      >
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-tint text-xs font-semibold text-brand">
                          {initials(u.name, u.email)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-ink">
                            {u.name || "—"}
                          </span>
                          <span className="block truncate text-xs text-ink-dim">
                            {u.email}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="tnum px-4 py-3 text-right text-ink">
                      {u.credits}
                    </td>
                    <td className="tnum px-4 py-3 text-right text-ink-soft">
                      {u._count.books}
                    </td>
                    <td className="tnum px-4 py-3 text-right text-ink-soft">
                      {u._count.payments}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-soft">
                      {fmtDate(u.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/users/${u.id}`}
                        aria-label="Détail"
                        className="inline-grid h-7 w-7 place-items-center rounded-md text-ink-dim hover:bg-surface-2 hover:text-ink"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
