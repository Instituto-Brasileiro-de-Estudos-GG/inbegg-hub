import { legalDocs, type LegalDoc } from "@/content/legal";
import { Breadcrumb } from "../PageIntro";

/** Página legal (Figma 108:17143): selo de rascunho, sumário fixo e seções numeradas. */
export function LegalPage({ slug }: { slug: LegalDoc["slug"] }) {
  const d = legalDocs[slug];
  const numbered = slug !== "acessibilidade";
  return (
    <article className="legal wrap" aria-labelledby="legal-title">
      <Breadcrumb current={d.title} />
      <p className="mono legal__draft">
        Rascunho para revisão jurídica · versão {d.version} · {d.updated}
      </p>
      <h1 id="legal-title" className="display legal__title">
        {d.title}
      </h1>
      <p className="mono legal__meta">
        Última atualização: <time dateTime={d.updatedISO}>{d.updated}</time> · Leitura de {d.readMin} min
      </p>
      <div className="legal__grid">
        <nav className="legal__toc" aria-labelledby="legal-toc">
          <h2 id="legal-toc" className="mono legal__toc-h">
            Nesta página
          </h2>
          <ol>
            {d.sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>
                  {numbered ? `${i + 1}. ` : ""}
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="legal__body">
          {d.sections.map((s, i) => (
            <section key={s.id} aria-labelledby={s.id}>
              <h2 id={s.id} className="legal__h2">
                {numbered ? `${i + 1}. ` : ""}
                {s.title}
              </h2>
              {s.body.map((p, j) => (
                <p key={j}>{p}</p>
              ))}
            </section>
          ))}
          <p className="legal__note">
            Versões anteriores ficam disponíveis nesta página. Dúvidas: {d.contact} [provisório].
          </p>
        </div>
      </div>
    </article>
  );
}
