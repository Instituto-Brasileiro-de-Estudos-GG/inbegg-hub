"use client";

import { useDialogUrl } from "@/components/ui/Dialog";
import { useSession } from "@/lib/demo/session";

/** Páginas só para quem está logado (Minha conta, Central de Privacidade). Visitante vê o convite ao login (P19). */
export function MemberOnly({ title, children }: { title: string; children: React.ReactNode }) {
  const { isMember, ready } = useSession();
  const { open } = useDialogUrl();
  if (!ready) return <div className="hub-page" aria-busy="true" />;
  if (isMember) return <>{children}</>;
  return (
    <div className="hub-page">
      <h1 className="display hub-page__title" tabIndex={-1}>
        {title}
      </h1>
      <div className="hub-state" role="status">
        <p className="mono hub-state__label">Entre para continuar</p>
        <p className="hub-state__text">Esta página mostra os seus dados. Entre na sua conta para ver.</p>
        <button type="button" className="btn btn--primary" onClick={() => open("entrar")} aria-haspopup="dialog">
          Entrar <span className="btn__arrow" aria-hidden="true">↗</span>
        </button>
      </div>
    </div>
  );
}
