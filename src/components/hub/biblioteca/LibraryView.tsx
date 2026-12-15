"use client";

import { useMemo, useState } from "react";
import { libraryDocs, libraryCountries, docTypeLabel, type DocType } from "@/lib/hub/library";
import { useDialogUrl } from "@/components/ui/Dialog";
import { useMemberAction } from "../dialogs/SessionDialogs";
import { EmptyState } from "../States";
import { ChipGroup, PageHead } from "../PageHead";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const SUL = ["BR", "IN", "CN", "ZA", "ID", "AE"];
type TypeFilter = "todos" | DocType;
const typeOptions: { id: TypeFilter; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "artigo", label: "Artigo" },
  { id: "livro", label: "Livro" },
  { id: "relatorio", label: "Relatório" },
  { id: "case", label: "Case" },
];

/** Hub · Biblioteca (Figma 18:9345): busca, filtros por país e tipo, tabela que abre o P12. */
export function LibraryView() {
  const { open } = useDialogUrl();
  const run = useMemberAction();
  const [q, setQ] = useState("");
  const [applied, setApplied] = useState("");
  const [country, setCountry] = useState("todos");
  const [type, setType] = useState<TypeFilter>("todos");

  const rows = useMemo(() => {
    const t = norm(applied.trim());
    return libraryDocs.filter((d) => {
      if (t && !norm(`${d.title} ${d.authorsShort} ${(d.tags ?? []).join(" ")}`).includes(t)) return false;
      if (type !== "todos" && d.type !== type) return false;
      if (country === "sul") return d.country !== null && SUL.includes(d.country);
      if (country !== "todos") return d.country === country;
      return true;
    });
  }, [applied, country, type]);

  const reset = () => {
    setQ("");
    setApplied("");
    setCountry("todos");
    setType("todos");
  };

  return (
    <div className="hub-page">
      <PageHead title="Biblioteca" lead="Acervo científico sobre games, gamificação e eSports, organizado por país do BRICS e do Sul Global." />
      <div className="lib-grid">
        <div>
          <form
            role="search"
            className="lib-search"
            onSubmit={(e) => {
              e.preventDefault();
              setApplied(q);
            }}
          >
            <label htmlFor="lib-q" className="sr-only">
              Buscar no acervo
            </label>
            <span aria-hidden="true">⌕</span>
            <input id="lib-q" className="lib-search__input" placeholder="Buscar por título, autor ou tema" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="submit" className="btn btn--primary">
              Buscar
            </button>
          </form>
          <div className="lib-filters">
            <ChipGroup label="País" options={libraryCountries} value={country} onChange={setCountry} />
            <ChipGroup label="Tipo" options={typeOptions} value={type} onChange={setType} />
          </div>
          <p className="sr-only" aria-live="polite">
            {rows.length} {rows.length === 1 ? "resultado" : "resultados"}
          </p>
          {rows.length ? (
            <div className="panel lib-table-wrap">
              <table className="lib-table">
                <caption className="sr-only">Acervo da Biblioteca, {rows.length} itens</caption>
                <thead>
                  <tr>
                    <th scope="col" className="mono">Título</th>
                    <th scope="col" className="mono">Autor</th>
                    <th scope="col" className="mono">Ano</th>
                    <th scope="col" className="mono">País</th>
                    <th scope="col" className="mono">Tipo</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((d) => (
                    <tr key={d.id}>
                      <th scope="row">
                        <button type="button" className="lib-table__open" onClick={() => open("documento", { id: d.id })} aria-haspopup="dialog">
                          {d.title}
                        </button>
                      </th>
                      <td className="lib-table__muted">{d.authorsShort}</td>
                      <td className="mono">{d.year}</td>
                      <td className="mono">
                        {d.country ?? (
                          <>
                            <span aria-hidden="true">—</span>
                            <span className="sr-only">Global</span>
                          </>
                        )}
                      </td>
                      <td>
                        <span className="mono tag">{docTypeLabel[d.type]}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="Nada encontrado"
              text={type === "case" ? "A Biblioteca de Cases abre com os primeiros cases de exportação de 2027." : "Nenhum item com esses filtros. Tente outro termo ou limpe os filtros."}
              action={
                <button type="button" className="btn btn--outline" onClick={reset}>
                  Limpar filtros
                </button>
              }
            />
          )}
        </div>
        <aside className="lib-aside">
          <section className="lib-cases" aria-labelledby="cases-title">
            <p className="mono lib-cases__label">Biblioteca de cases</p>
            <h2 id="cases-title" className="display lib-cases__title">
              Cases de exportação
            </h2>
            <p className="lib-cases__text">Como estúdios brasileiros chegaram aos mercados do BRICS+: caminho, parceiros e obstáculos.</p>
            <button type="button" className="btn btn--primary lib-cases__btn" onClick={() => setType("case")}>
              Ver cases <span className="btn__arrow" aria-hidden="true">↗</span>
            </button>
          </section>
          <section className="panel lib-contrib" aria-labelledby="contrib-title">
            <h2 id="contrib-title" className="mono panel__title">
              Contribua com o acervo
            </h2>
            <p className="lib-contrib__text">Pesquisadores da rede podem indicar artigos, teses e relatórios. Cada envio passa pela curadoria do Conselho Científico.</p>
            <ol className="lib-steps mono">
              <li>
                <span>1</span> Envie o link ou o PDF
              </li>
              <li>
                <span>2</span> Curadoria em até 15 dias
              </li>
              <li>
                <span>3</span> Crédito público no portal
              </li>
            </ol>
            <button type="button" data-member="" className="btn btn--outline lib-contrib__btn" onClick={() => run({ modal: "sugerir" })} aria-haspopup="dialog">
              Indicar material <span className="btn__arrow" aria-hidden="true">↗</span>
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
