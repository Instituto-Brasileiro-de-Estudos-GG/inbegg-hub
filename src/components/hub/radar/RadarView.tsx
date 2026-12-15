"use client";

import { radarRows, themes, norms, radarUpdated } from "@/lib/hub/radar";
import { useDialogUrl } from "@/components/ui/Dialog";
import { useMemberAction } from "../dialogs/SessionDialogs";
import { PageHead } from "../PageHead";

/** Hub · Radar regulatório (Figma 18:10437): matriz país × tema; células com norma abrem o P17. */
export function RadarView() {
  const { open } = useDialogUrl();
  const run = useMemberAction();
  const eca = norms["eca-digital"];
  return (
    <div className="hub-page">
      <PageHead title="Radar regulatório" lead={`Regras de cada país sobre classificação etária, licenças de publicação, loot boxes, proteção de menores e dados. Mapeamento atualizado em ${radarUpdated}; cada célula abre a norma e a fonte.`} />
      <div className="panel radar-matrix">
        <table className="rm">
          <caption className="sr-only">Situação regulatória por país e tema. Células com botão abrem os detalhes da norma.</caption>
          <thead>
            <tr>
              <td />
              {themes.map((t) => (
                <th key={t.id} scope="col" className="mono">
                  {t.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {radarRows.map((r) => (
              <tr key={r.iso2} data-highlight={r.iso2 === "BR"}>
                <th scope="row" className="rm__country">
                  <span className="mono radar__iso" aria-hidden="true">
                    {r.iso2}
                  </span>
                  <span className="mono">
                    {r.name}
                    {r.note && ` · ${r.note}`}
                  </span>
                </th>
                {themes.map((t) => {
                  const c = r.cells[t.id];
                  return (
                    <td key={t.id}>
                      {c.norm ? (
                        <button
                          type="button"
                          className={`mono rm__cell rm__cell--${c.tone}`}
                          onClick={() => open("norma", { id: c.norm! })}
                          aria-haspopup="dialog"
                        >
                          {c.label}
                          <span className="sr-only">: ver norma {norms[c.norm].title}</span>
                        </button>
                      ) : (
                        <span className={`mono rm__cell rm__cell--${c.tone}`}>{c.label}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="radar-bottom">
        <section className="panel radar-feature" aria-labelledby="feat-title">
          <p className="mono radar-feature__eyebrow">Brasil · Loot boxes</p>
          <h2 id="feat-title" className="radar-feature__title">
            <button type="button" className="radar-feature__open" onClick={() => open("norma", { id: eca.id })} aria-haspopup="dialog">
              {eca.title} ({eca.law?.replace("Lei nº ", "Lei ")})
            </button>
          </h2>
          <p className="radar-feature__text">
            Em vigor desde março de 2026, veda caixas de recompensa em jogos direcionados a crianças e adolescentes ou de acesso provável por eles, conforme a classificação indicativa.
          </p>
          <p className="mono radar-feature__src">Fonte: {eca.source?.label}</p>
        </section>
        <section className="radar-alerts" aria-labelledby="alerts-title">
          <h2 id="alerts-title" className="mono radar-alerts__label">
            Alertas
          </h2>
          <p className="radar-alerts__text">Receba um aviso quando uma regra mudar nos mercados que você acompanha.</p>
          <button type="button" data-member="" className="btn radar-alerts__btn" onClick={() => run({ modal: "alertas" })} aria-haspopup="dialog">
            Ativar alertas <span className="btn__arrow" aria-hidden="true">↗</span>
          </button>
        </section>
      </div>
    </div>
  );
}
