"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { roleLabel, useSession } from "@/lib/demo/session";

/**
 * /admin no modo demonstração. Editor vê o aviso de etapa futura; os demais veem o S04 (403, Figma 108:19195).
 * Com o Supabase, a checagem vira server-side (forbidden()) com user_roles e exige 2FA.
 */
export function AdminGate() {
  const { role, ready, mfa, user } = useSession();
  const router = useRouter();
  const needsLogin = ready && role === "visitante";
  const needsMfa = ready && role === "editor" && !mfa;
  useEffect(() => {
    // sem sessão: /entrar?next=; editor sem 2FA nesta sessão: desafio antes do painel (SPEC §6)
    if (needsLogin) router.replace("/entrar?next=/admin");
    else if (needsMfa) router.replace("/entrar/2fa?next=/admin");
  }, [needsLogin, needsMfa, router]);
  if (!ready || needsLogin || needsMfa) return <div className="hub-page" aria-busy="true" />;
  if (role === "editor")
    return (
      <div className="hub-page">
        <h1 className="display hub-page__title" tabIndex={-1}>
          Back-office
        </h1>
        <div className="hub-state" role="status">
          <p className="mono hub-state__label">Em construção</p>
          <p className="hub-state__text">Matérias, Observatório (fontes e importação), Agenda, Usuários, Moderação, Privacidade e Auditoria entram na etapa 5 do SPEC.</p>
        </div>
      </div>
    );
  return (
    <div className="hub-page">
      <section className="s403" aria-labelledby="s403-t">
        <p className="mono s403__eyebrow">Erro 403 · área restrita</p>
        <h1 id="s403-t" className="display s403__title" tabIndex={-1}>
          Acesso negado
        </h1>
        <p className="s403__text">
          Esta área é para editores e admins do InBEGG. Sua conta é de {roleLabel[role].toLowerCase()}, por isso o painel não abre.
        </p>
        <dl className="drawer__meta">
          <div>
            <dt className="mono">Sua conta</dt>
            <dd>{`${user.name} · ${roleLabel[role].toLowerCase()}`}</dd>
          </div>
          <div>
            <dt className="mono">Área pedida</dt>
            <dd>/admin · back-office</dd>
          </div>
          <div>
            <dt className="mono">Quem libera</dt>
            <dd>Um admin, em Usuários e papéis</dd>
          </div>
        </dl>
        <div className="pdlg__actions">
          <Link href="/hub/observatorio" className="btn btn--primary">
            Voltar ao Hub
          </Link>
          <Link href="/contato" className="btn btn--outline">
            Falar com a equipe
          </Link>
        </div>
        <p className="pdlg__note">Se você é editor e vê esta tela, entre de novo com a verificação em 2 etapas. Sem ela o painel também fica bloqueado.</p>
      </section>
    </div>
  );
}
