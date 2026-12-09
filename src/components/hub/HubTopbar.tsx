"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { hubModules } from "@/content/hub";
import { Clock } from "@/components/site/Clock";
import { useDialogUrl } from "@/components/ui/Dialog";
import { useSession } from "@/lib/demo/session";
import { AccountMenu } from "./AccountMenu";

/** Topbar do Hub (Figma 18:7733): trilha, busca global (Ctrl/⌘+K), relógio e conta. */
export function HubTopbar() {
  const pathname = usePathname();
  const { open, current } = useDialogUrl();
  const { isMember, ready } = useSession();
  const mod = hubModules.find((m) => pathname.startsWith(`/hub/${m.slug}`));
  const extra = pathname.startsWith("/hub/conta") ? "Minha conta" : pathname.startsWith("/hub/privacidade") ? "Privacidade" : pathname.startsWith("/admin") ? "Admin" : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (current !== "busca") open("busca");
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, current]);

  return (
    <header className="hub-top">
      <nav aria-label="Você está em" className="breadcrumb mono hub-top__crumbs">
        <ol>
          <li>
            <Link href="/hub/observatorio">/Hub</Link>
          </li>
          {mod && <li aria-current="page">{mod.label}</li>}
          {extra && <li aria-current="page">{extra}</li>}
          {mod?.slug === "observatorio" && <li aria-hidden="true">Visão geral</li>}
        </ol>
      </nav>
      <button type="button" className="hub-search" onClick={() => open("busca")} aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">
        <span aria-hidden="true">⌕</span>
        <span className="hub-search__ph">Buscar país, indicador ou estudo</span>
        <kbd className="mono hub-search__kbd" aria-hidden="true">
          ⌘K
        </kbd>
      </button>
      <div className="hub-top__clock">
        <Clock />
      </div>
      {ready && isMember ? (
        <AccountMenu />
      ) : (
        <button type="button" className="btn btn--primary hub-top__login" onClick={() => open("entrar")} aria-haspopup="dialog">
          Entrar <span className="btn__arrow" aria-hidden="true">↗</span>
        </button>
      )}
    </header>
  );
}
