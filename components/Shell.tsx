"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  Users,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { clearToken } from "@/lib/api";

const NAV = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/payments", label: "Paiements", icon: CreditCard },
  { href: "/users", label: "Utilisateurs", icon: Users },
];

export default function Shell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = () => {
    clearToken();
    router.replace("/login");
  };

  return (
    <div className="flex min-h-dvh">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-surface px-3 py-5 sm:flex">
        <div className="flex items-center gap-2 px-3 pb-6">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-tint text-brand">
            <ShieldCheck className="h-4.5 w-4.5" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-ink">Admin</p>
            <p className="text-[11px] text-ink-dim">bookmarkerfast</p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-brand-tint text-brand"
                    : "text-ink-soft hover:bg-surface-2 hover:text-ink"
                }`}
              >
                <item.icon className="h-4.5 w-4.5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-danger-tint hover:text-danger"
        >
          <LogOut className="h-4.5 w-4.5" />
          Déconnexion
        </button>
      </aside>

      {/* Colonne principale */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-bg/80 px-4 py-3 backdrop-blur sm:px-6">
          {/* Nav mobile */}
          <nav className="flex items-center gap-1 sm:hidden">
            {NAV.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-label={item.label}
                  className={`grid h-9 w-9 place-items-center rounded-lg ${
                    active
                      ? "bg-brand-tint text-brand"
                      : "text-ink-soft hover:text-ink"
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                </Link>
              );
            })}
          </nav>
          <div className="hidden text-sm text-ink-dim sm:block">
            Panneau d&apos;administration
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden max-w-[12rem] truncate text-sm text-ink-soft sm:block">
              {email}
            </span>
            <button
              type="button"
              onClick={logout}
              aria-label="Déconnexion"
              className="grid h-9 w-9 place-items-center rounded-lg text-ink-soft hover:bg-danger-tint hover:text-danger sm:hidden"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
