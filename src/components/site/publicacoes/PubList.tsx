"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { publicacoes, pubTypeLabel, exampleLabel, type PubType } from "@/content/publicacoes";
import { Cover } from "@/components/site/home/Publications";
import { gsap, ScrollTrigger, useGSAP, MQ } from "@/lib/motion/gsap";
import { PageRail, Breadcrumb } from "../PageIntro";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const PER_PAGE = 6;
const TYPES: { id: "todas" | PubType; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "whitepaper", label: "Whitepapers" },
  { id: "boletim", label: "Boletins" },
  { id: "relatorio", label: "Relatório anual" },
  { id: "radar", label: "Notas do Radar" },
  { id: "indice", label: "Índice" },
  { id: "case", label: "Cases" },
];
const COUNTRIES = ["todos", "BR", "ZA", "AE", "CN", "IN", "ID"];

/** /publicacoes (Figma 108:16355): busca, tipo, país, ordenação, destaque e paginação. */
export function PubList() {
  const root = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [type, setType] = useState<"todas" | PubType>("todas");
  const [country, setCountry] = useState("todos");
  const [sort, setSort] = useState<"recentes" | "antigas" | "az">("recentes");
  const [page, setPage] = useState(1);

  const list = useMemo(() => {
    const t = norm(q.trim());
    const r = publicacoes.filter(
      (p) =>
        (type === "todas" || p.type === type) &&
        (country === "todos" || p.countries.includes(country)) &&
        (!t || norm(`${p.title} ${p.lead} ${p.author} ${p.tag}`).includes(t)),
    );
    return r.sort((a, b) => (sort === "az" ? a.title.localeCompare(b.title, "pt-BR") : sort === "antigas" ? a.year - b.year : b.year - a.year));
  }, [q, type, country, sort]);

  const filtering = q || type !== "todas" || country !== "todos";
  const featured = !filtering ? publicacoes.find((p) => p.featured) : undefined;
  const rest = list.filter((p) => p !== featured);
  const pages = Math.max(1, Math.ceil(rest.length / PER_PAGE));
  const shown = rest.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".plist__title", { yPercent: 30, opacity: 0, duration: 0.9, ease: "expo.out" });
        gsap.set(".pcard", { y: 30, opacity: 0 });
        ScrollTrigger.batch(".pcard", { start: "top 90%", once: true, onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: "expo.out" }) });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [page, type, country, q, sort], revertOnUpdate: true },
  );

  const reset = (fn: () => void) => {
    fn();
    setPage(1);
  };

  return (
    <div ref={root}>
      <section className="phero gridlines" aria-labelledby="plist-title">
        <PageRail text="Instituto Brasileiro de Estudos em Games  ·  2027" />
        <div className="wrap">
          <Breadcrumb current="Publicações" />
          <p className="eyebrow phero__index">
            <span className="eyebrow__index">/01</span>
          </p>
          <div className="plist__head">
            <div>
              <h1 id="plist-title" className="display plist__title">
                Publicações
              </h1>
              <p className="phero__lead">Whitepapers, boletins, relatórios e notas do Radar. Tudo em acesso aberto, com fonte citada para cada número.</p>
            </div>
            <form role="search" className="plist__search" onSubmit={(e) => e.preventDefault()}>
              <span aria-hidden="true">⌕</span>
              <label htmlFor="pub-q" className="sr-only">
                Buscar publicações
              </label>
              <input id="pub-q" className="plist__input" placeholder="Buscar por tema, país ou autor" value={q} onChange={(e) => reset(() => setQ(e.target.value))} />
              {q && (
                <button type="button" className="mono plist__esc" onClick={() => reset(() => setQ(""))}>
                  Limpar
                </button>
              )}
            </form>
          </div>
        </div>
      </section>

      <section className="wrap plist" aria-labelledby="plist-res">
        <h2 id="plist-res" className="sr-only">
          Resultados
        </h2>
        <div className="plist__filters">
          <div className="plist__chips" role="group" aria-labelledby="pf-tipo">
            <span id="pf-tipo" className="mono plist__chips-label">
              Tipo
            </span>
            {TYPES.map((t) => (
              <button key={t.id} type="button" className="chip mono" aria-pressed={type === t.id} onClick={() => reset(() => setType(t.id))}>
                <span className="chip__box" aria-hidden="true" />
                {t.label}
              </button>
            ))}
          </div>
          <div className="plist__row">
            <div className="plist__chips" role="group" aria-labelledby="pf-pais">
              <span id="pf-pais" className="mono plist__chips-label">
                País
              </span>
              {COUNTRIES.map((c) => (
                <button key={c} type="button" className="chip mono" aria-pressed={country === c} onClick={() => reset(() => setCountry(c))}>
                  <span className="chip__box" aria-hidden="true" />
                  {c === "todos" ? "Todos" : c}
                </button>
              ))}
            </div>
            <label className="mono plist__sort">
              Ordenar:
              <select className="plist__select" value={sort} onChange={(e) => reset(() => setSort(e.target.value as typeof sort))}>
                <option value="recentes">Mais recentes</option>
                <option value="antigas">Mais antigas</option>
                <option value="az">Título A–Z</option>
              </select>
            </label>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {list.length} {list.length === 1 ? "publicação" : "publicações"}
        </p>

        {featured && (
          <Link href={`/publicacoes/${featured.slug}`} className="pfeat">
            <span className="pfeat__cover" aria-hidden="true">
              <Cover kind={featured.cover} />
            </span>
            <span className="pfeat__body">
              <span className="mono pfeat__meta">
                {pubTypeLabel[featured.type]} · Destaque · {exampleLabel}
              </span>
              <span className="display pfeat__title">{featured.title}</span>
              <span className="pfeat__lead">{featured.lead}</span>
              <span className="mono pfeat__foot">
                {featured.status} · {featured.readMin} min · {featured.langs} <span aria-hidden="true">→</span>
              </span>
            </span>
          </Link>
        )}

        {shown.length ? (
          <ul className="pgrid">
            {shown.map((p) => (
              <li key={p.slug} className="pcard">
                <Link href={`/publicacoes/${p.slug}`} className="pcard__link">
                  <span className="mono pcard__type">{pubTypeLabel[p.type]}</span>
                  <span className="pcard__title">{p.title}</span>
                  <span className="mono pcard__foot">
                    {p.status}
                    <span className="pcard__ex">{exampleLabel}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          !featured && (
            <div className="plist__empty" role="status">
              <p className="mono">Nenhuma publicação encontrada</p>
              <p className="plist__empty-text">Tente outro termo ou limpe os filtros.</p>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() =>
                  reset(() => {
                    setQ("");
                    setType("todas");
                    setCountry("todos");
                  })
                }
              >
                Limpar filtros
              </button>
            </div>
          )
        )}

        {pages > 1 && (
          <nav className="pager mono" aria-label="Páginas">
            <button type="button" className="pager__btn" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
              ← Anterior
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" className="pager__btn" aria-current={page === n ? "page" : undefined} onClick={() => setPage(n)}>
                <span className="sr-only">Página </span>
                {n}
              </button>
            ))}
            <button type="button" className="pager__btn" disabled={page === pages} onClick={() => setPage((p) => p + 1)}>
              Próxima →
            </button>
          </nav>
        )}
      </section>
    </div>
  );
}
