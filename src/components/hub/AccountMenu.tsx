"use client";

import Link from "next/link";
import { useState } from "react";
import { Popover } from "@/components/ui/Popover";
import { useDialogUrl } from "@/components/ui/Dialog";
import { demoUser, roleLabel, useSession } from "@/lib/demo/session";

// Notificações de exemplo (modo demonstração), Figma P02 75:32956.
const NOTES = [
  { tone: "Green", text: "Savana Ventures aceitou sua conexão", when: "Há 12 min", href: "/hub/conexoes" },
  { tone: "Red", text: "Sala “Soberania digital” começa em 15 min", when: "Há 40 min", href: "/hub/agora" },
  { tone: "Blue", text: "Nova norma no Radar: Indonésia", when: "Ontem", href: "/hub/radar" },
  { tone: "Muted", text: "Seu pedido de verificação está em análise", when: "2 dias", href: "/hub/conta" },
];

/** P02 Notificações e P03 Menu da conta (popovers ancorados na topbar). */
export function AccountMenu() {
  const { role, setRole } = useSession();
  const { open } = useDialogUrl();
  const [unread, setUnread] = useState(3);

  return (
    <div className="hub-account">
      <Popover
        title="Notificações"
        buttonClass="hub-icon-btn"
        panelClass="pop-notes"
        label={
          <>
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
              <path d="M10 2.5a5 5 0 0 0-5 5v3.2L3.5 13.5h13L15 10.7V7.5a5 5 0 0 0-5-5ZM8 15.5a2 2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
            <span className="sr-only">Notificações{unread ? `, ${unread} novas` : ""}</span>
            {unread > 0 && <span className="hub-icon-btn__dot" aria-hidden="true" />}
          </>
        }
      >
        {(close) => (
          <>
            <div className="pop__head">
              <h2 className="mono pop__title" tabIndex={-1}>
                Notificações{unread ? ` · ${unread} novas` : ""}
              </h2>
              <button type="button" className="pop__close" onClick={close}>
                <span className="sr-only">Fechar notificações</span>
                <span aria-hidden="true">✕</span>
              </button>
            </div>
            <ul className="pop-notes__list">
              {NOTES.map((n, i) => (
                <li key={n.text}>
                  <Link href={n.href} className="pop-notes__item" data-unread={i < unread} onClick={close}>
                    <span className={`hub-nav__sq tone-bg--${n.tone}`} aria-hidden="true" />
                    <span>
                      <span className="pop-notes__text">{n.text}</span>
                      <span className="mono pop-notes__when">{n.when}</span>
                    </span>
                    {i < unread && <span className="sr-only"> (não lida)</span>}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="pop__foot">
              <button type="button" className="btn btn--outline" onClick={() => setUnread(0)} disabled={unread === 0}>
                Marcar todas como lidas
              </button>
              <Link href="/hub/conta#notificacoes" className="link-mono" onClick={close}>
                Preferências
              </Link>
            </div>
          </>
        )}
      </Popover>

      <Popover
        title="Menu da conta"
        kind="menu"
        buttonClass="hub-avatar"
        panelClass="pop-menu"
        label={
          <>
            <span aria-hidden="true">{demoUser.initials}</span>
            <span className="sr-only">Menu da conta de {demoUser.name}</span>
          </>
        }
      >
        {(close) => (
          <>
            <div className="pop__head">
              <p className="mono pop__title">
                {demoUser.name} · {roleLabel[role]}
              </p>
              <button type="button" className="pop__close" onClick={close}>
                <span className="sr-only">Fechar menu</span>
                <span aria-hidden="true">✕</span>
              </button>
            </div>
            <p className="pop-menu__who">
              {demoUser.org} · {demoUser.email}
            </p>
            <ul role="menu" aria-label="Conta" className="pop-menu__list">
              <li role="none">
                <Link role="menuitem" href="/hub/conta" className="pop-menu__item" onClick={close}>
                  Minha conta <span className="mono">Perfil, segurança, 2FA</span>
                </Link>
              </li>
              <li role="none">
                <Link role="menuitem" href="/hub/privacidade" className="pop-menu__item" onClick={close}>
                  Central de Privacidade <span className="mono">Dados e consentimentos</span>
                </Link>
              </li>
              {role === "membro" && (
                <li role="none">
                  <button
                    role="menuitem"
                    type="button"
                    className="pop-menu__item"
                    onClick={() => {
                      close();
                      open("verificacao");
                    }}
                  >
                    Pedir verificação de pesquisador <span className="mono">ORCID ou Lattes</span>
                  </button>
                </li>
              )}
              {role === "editor" && (
                <li role="none">
                  <Link role="menuitem" href="/admin" className="pop-menu__item" onClick={close}>
                    Admin <span className="mono">Só editor e admin</span>
                  </Link>
                </li>
              )}
              <li role="none" className="pop-menu__out">
                <button
                  role="menuitem"
                  type="button"
                  className="btn btn--outline"
                  onClick={() => {
                    setRole("visitante");
                    close();
                  }}
                >
                  Sair
                </button>
              </li>
            </ul>
          </>
        )}
      </Popover>
    </div>
  );
}
