"use client";

import Link from "next/link";
import { useEffect } from "react";

/** 500 (Figma 75:39099). Mostra só a referência do erro; nenhum dado pessoal vai para o console. */
export function ServerError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const ref = error.digest ?? "sem referência";
  useEffect(() => {
    document.getElementById("err-title")?.focus();
  }, []);
  return (
    <section className="nf err500 gridlines" aria-labelledby="err-title">
      <div className="wrap err500__grid">
        <div>
          <p className="mono err500__eyebrow">Erro 500 · sinal instável</p>
          <h1 id="err-title" className="display nf__title err500__title" tabIndex={-1}>
            Fora do ar
          </h1>
          <p className="nf__lead">Algo falhou do nosso lado. Já registramos o erro. Tente de novo em alguns minutos.</p>
          <div className="err500__actions">
            <button type="button" className="btn btn--primary" onClick={reset}>
              Tentar de novo
            </button>
            <Link href="/" className="btn btn--outline">
              Ir para o início
            </Link>
          </div>
        </div>
        <dl className="err500__status">
          <div>
            <dt className="mono">Site</dt>
            <dd>Instável</dd>
          </div>
          <div>
            <dt className="mono">Hub</dt>
            <dd>Instável</dd>
          </div>
          <div>
            <dt className="mono">Dados do Observatório</dt>
            <dd>Preservados</dd>
          </div>
          <div>
            <dt className="mono">Código do erro</dt>
            <dd>
              ref {ref} <span className="err500__hint">(para o suporte)</span>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
