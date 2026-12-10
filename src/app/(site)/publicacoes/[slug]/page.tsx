import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { publicacoes, getPub, pubTypeLabel, exampleLabel, abnt } from "@/content/publicacoes";
import { Cover } from "@/components/site/home/Publications";
import { PageRail, Breadcrumb } from "@/components/site/PageIntro";
import { ShareLinks } from "@/components/site/publicacoes/ShareLinks";
import "@/styles/publicacoes.css";

export const dynamicParams = false;
export function generateStaticParams() {
  return publicacoes.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getPub((await params).slug);
  if (!p) return {};
  return { title: p.title, description: p.lead, openGraph: { title: p.title, description: p.lead, type: "article" } };
}

/** Matéria (Figma 75:37663): figura, coluna de 720, aside fixo com sumário, PDF, ABNT e compartilhar. */
export default async function PublicacaoPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPub((await params).slug);
  if (!p) notFound();
  const related = publicacoes.filter((o) => o.slug !== p.slug).sort((a, b) => Number(b.type === p.type) - Number(a.type === p.type)).slice(0, 3);
  const path = `/publicacoes/${p.slug}`;

  return (
    <article className="part" aria-labelledby="part-title">
      <header className="phero gridlines">
        <PageRail text="Instituto Brasileiro de Estudos em Games  ·  Publicações" />
        <div className="wrap">
          <Breadcrumb trail={[{ label: "Publicações", href: "/publicacoes" }]} current={pubTypeLabel[p.type]} />
          <p className="mono part__eyebrow">
            {pubTypeLabel[p.type]} · {p.tag} · <span className="part__ex">{exampleLabel}</span>
          </p>
          <h1 id="part-title" className="display part__title">
            {p.title}
          </h1>
          <p className="mono part__meta">
            {p.author} · {p.dateTime ? <time dateTime={p.dateTime}>{p.status}</time> : p.status} · {p.readMin} min de leitura · {p.langs}
          </p>
        </div>
      </header>

      <div className="wrap">
        <figure className="part__figure">
          <div className="part__cover">
            <Cover kind={p.cover} />
          </div>
          <figcaption className="mono">{p.figureCaption ?? `Ilustração de capa. ${exampleLabel}.`}</figcaption>
        </figure>

        <div className="part__grid">
          <div className="part__body">
            <p className="part__lead">{p.lead}</p>
            <p className="part__note mono" role="note">
              {exampleLabel}: texto escrito para o protótipo do site. A versão final sai com fontes e revisão do Conselho Científico.
            </p>
            {p.sections.map((s, i) => (
              <section key={s.id} aria-labelledby={`s-${s.id}`}>
                <h2 id={`s-${s.id}`} className="part__h2">
                  {s.title}
                </h2>
                {s.paragraphs.map((t, j) => (
                  <p key={j}>{t}</p>
                ))}
                {i === 0 && p.quote && (
                  <blockquote className="part__quote">
                    <p>{p.quote}</p>
                  </blockquote>
                )}
                {i === 0 && p.table && (
                  <div className="part__table">
                    <table>
                      <caption className="mono">{p.table.caption}</caption>
                      <thead>
                        <tr>
                          {p.table.head.map((h) => (
                            <th key={h} scope="col" className="mono">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {p.table.rows.map((r) => (
                          <tr key={r[0]}>
                            {r.map((c, k) => (k === 0 ? <th key={k} scope="row">{c}</th> : <td key={k}>{c}</td>))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="part__tnote">{p.table.note}</p>
                  </div>
                )}
              </section>
            ))}
          </div>

          <aside className="part__aside" aria-label="Sobre esta publicação">
            <nav aria-labelledby="toc-t" className="ptoc">
              <h2 id="toc-t" className="mono part__aside-h">
                Nesta página
              </h2>
              <ol>
                {p.sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#s-${s.id}`}>{s.title}</a>
                  </li>
                ))}
              </ol>
            </nav>
            <a className="btn btn--primary part__pdf" href={`${path}/pdf`} download>
              Baixar PDF <span aria-hidden="true">↓</span>
            </a>
            <div className="part__cite">
              <h2 className="mono part__aside-h">Como citar (ABNT)</h2>
              <p>
                {abnt(p)} Disponível em: inbe.gg{path}.
              </p>
            </div>
            <div>
              <h2 className="mono part__aside-h">Compartilhar</h2>
              <ShareLinks path={path} title={p.title} />
            </div>
          </aside>
        </div>

        <section className="prel" aria-labelledby="prel-t">
          <h2 id="prel-t" className="eyebrow">
            Leia também
          </h2>
          <ul className="pgrid">
            {related.map((o) => (
              <li key={o.slug} className="pcard">
                <Link href={`/publicacoes/${o.slug}`} className="pcard__link">
                  <span className="mono pcard__type">{pubTypeLabel[o.type]}</span>
                  <span className="pcard__title">{o.title}</span>
                  <span className="mono pcard__foot">
                    {o.status}
                    <span className="pcard__ex">{exampleLabel}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
