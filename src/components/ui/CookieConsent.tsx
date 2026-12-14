"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Dialog, useDialogClose, useDialogUrl } from "./Dialog";
import { COOKIE_EVENT, readChoice, saveChoice, type CookieChoice } from "@/lib/cookies";
import "@/styles/cookies.css";

/** Banner de cookies (Figma 21:20187) e preferências (21:20866, ?modal=cookies). Não bloqueia a navegação. */
export function CookieConsent() {
  const [choice, setChoice] = useState<CookieChoice | null | undefined>(undefined);
  const { open } = useDialogUrl();

  useEffect(() => {
    setChoice(readChoice());
    const on = (e: Event) => setChoice((e as CustomEvent<CookieChoice>).detail);
    window.addEventListener(COOKIE_EVENT, on);
    return () => window.removeEventListener(COOKIE_EVENT, on);
  }, []);

  return (
    <>
      {choice === null && (
        <section className="cookies" aria-label="Cookies">
          <div className="cookies__text">
            <p className="mono cookies__eyebrow">/cookies</p>
            <p>Usamos cookies necessários para o site funcionar. Com sua permissão, usamos também cookies de medição de audiência, sem publicidade e sem venda de dados.</p>
            <Link href="/privacidade#cookies" className="cookies__link">
              Política de Privacidade
            </Link>
          </div>
          <div className="cookies__actions">
            <button type="button" className="btn btn--outline" onClick={() => saveChoice(false, false)}>
              Rejeitar não essenciais
            </button>
            <button type="button" className="btn btn--outline" onClick={() => saveChoice(true, true)}>
              Aceitar todos
            </button>
            <button type="button" className="cookies__custom" onClick={() => open("cookies")} aria-haspopup="dialog">
              Personalizar
            </button>
          </div>
        </section>
      )}
      <Dialog name="cookies" labelledBy="ck-title" className="dialog--sm">
        <Preferences current={choice ?? null} />
      </Dialog>
    </>
  );
}

function Preferences({ current }: { current: CookieChoice | null }) {
  const close = useDialogClose();
  const [analytics, setAnalytics] = useState(current?.analytics ?? false);
  const [prefs, setPrefs] = useState(current?.prefs ?? false);
  const rows = [
    { id: "ck-nec", title: "Necessários", text: "Login, segurança e lembrar suas escolhas. Sempre ativos.", on: true, locked: true, set: () => {} },
    { id: "ck-an", title: "Medição de audiência", text: "Páginas mais visitadas, sem identificar você. Ferramenta sem cookies de terceiros para anúncios.", on: analytics, locked: false, set: setAnalytics },
    { id: "ck-pr", title: "Preferências", text: "Lembrar tema claro/escuro e filtros do Observatório.", on: prefs, locked: false, set: setPrefs },
  ];
  return (
    <div className="pdlg ckp">
      <h2 id="ck-title" className="display pdlg__title">
        Preferências de cookies
      </h2>
      <ul className="ckp__list">
        {rows.map((r) => (
          <li key={r.id} className="ckp__row">
            <div>
              <label htmlFor={r.id} className="ckp__title">
                {r.title}
              </label>
              <p id={`${r.id}-d`} className="ckp__text">
                {r.text}
              </p>
            </div>
            <input
              id={r.id}
              type="checkbox"
              role="switch"
              className="ckp__switch"
              checked={r.on}
              disabled={r.locked}
              aria-describedby={`${r.id}-d`}
              onChange={(e) => r.set(e.target.checked)}
            />
          </li>
        ))}
      </ul>
      <div className="pdlg__actions ckp__actions">
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => {
            saveChoice(analytics, prefs);
            close();
          }}
        >
          Salvar escolhas
        </button>
        <button
          type="button"
          className="btn btn--outline"
          onClick={() => {
            saveChoice(false, false);
            close();
          }}
        >
          Rejeitar não essenciais
        </button>
      </div>
    </div>
  );
}
