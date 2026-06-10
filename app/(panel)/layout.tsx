"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, getToken, clearToken } from "@/lib/api";
import { Spinner } from "@/components/ui";
import Shell from "@/components/Shell";

/** Décode l'email depuis le payload JWT (sans vérif — affichage seulement). */
function emailFromToken(token: string): string {
  try {
    const payload = JSON.parse(atob(token.split(".")[1] ?? "")) as {
      email?: string;
    };
    return payload.email ?? "";
  } catch {
    return "";
  }
}

export default function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    let active = true;
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    // Vérifie que le token appartient bien à l'admin (statut.admin).
    api
      .status()
      .then((s) => {
        if (!active) return;
        if (!s.admin) {
          clearToken();
          router.replace("/login");
          return;
        }
        setEmail(emailFromToken(token));
        setReady(true);
      })
      .catch(() => {
        if (!active) return;
        clearToken();
        router.replace("/login");
      });
    return () => {
      active = false;
    };
  }, [router]);

  if (!ready) {
    return (
      <div className="grid min-h-dvh place-items-center text-ink-soft">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  return <Shell email={email}>{children}</Shell>;
}
