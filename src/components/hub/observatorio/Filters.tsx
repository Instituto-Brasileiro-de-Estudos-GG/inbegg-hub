"use client";

import { countries, groups, indicators, years, type IndicatorId, type Year } from "@/lib/observatorio/data";
import { Popover } from "@/components/ui/Popover";
import { useObsFilters } from "./useFilters";

/** Barra de filtros do Observatório: recorte (chips), países, indicador e ano. Tudo afeta todos os painéis. */
export function Filters() {
  const f = useObsFilters();
  const paisLabel = f.pais.length === 0 ? "Todos os países" : f.pais.length === 1 ? countries.find((c) => c.iso2 === f.pais[0])?.name : `${f.pais.length} países`;

  return (
    <div className="hobs__filters">
      <div role="group" aria-label="Recorte" className="hobs__chips">
        {groups.map((g) => (
          <button
            key={g.id}
            type="button"
            className="chip mono"
            aria-pressed={f.recorte.includes(g.id)}
            onClick={() => f.update({ recorte: f.recorte.includes(g.id) ? f.recorte.filter((x) => x !== g.id) : [...f.recorte, g.id] })}
          >
            <span className="chip__box" aria-hidden="true" />
            {g.label}
          </button>
        ))}
      </div>
      <Popover
        title="Filtrar por país"
        buttonClass="chip mono hobs__dd"
        panelClass="pop-countries"
        label={
          <>
            <span className="sr-only">Países: </span>
            {paisLabel} <span aria-hidden="true">▾</span>
          </>
        }
      >
        {(close) => (
          <fieldset className="pop-countries__set">
            <legend className="mono pop__title">Países</legend>
            {countries.map((c) => {
              const checked = f.pais.includes(c.iso2);
              return (
                <label key={c.iso2} className="pop-countries__opt">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => f.update({ pais: checked ? f.pais.filter((x) => x !== c.iso2) : [...f.pais, c.iso2] })}
                  />
                  <span className={`hub-nav__sq tone-bg--${c.tone}`} aria-hidden="true" />
                  {c.name}
                </label>
              );
            })}
            <div className="pop__foot">
              <button type="button" className="btn btn--outline" onClick={() => f.update({ pais: [] })}>
                Todos
              </button>
              <button type="button" className="btn btn--primary" onClick={close}>
                Aplicar
              </button>
            </div>
          </fieldset>
        )}
      </Popover>
      <label className="hobs__sel">
        <span className="sr-only">Indicador</span>
        <select className="mono obs-select" value={f.ind} onChange={(e) => f.update({ ind: e.target.value as IndicatorId })}>
          {indicators.map((i) => (
            <option key={i.id} value={i.id}>
              {i.short}
            </option>
          ))}
        </select>
      </label>
      <label className="hobs__sel">
        <span className="sr-only">Ano</span>
        <select className="mono obs-select" value={f.ano} onChange={(e) => f.update({ ano: Number(e.target.value) as Year })}>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </label>
      {!f.isDefault && (
        <button type="button" className="link-mono hobs__clear" onClick={f.reset}>
          Limpar filtros
        </button>
      )}
      <p className="sr-only" aria-live="polite">
        {`${f.visible.length} ${f.visible.length === 1 ? "país" : "países"} no recorte, ${indicators.find((i) => i.id === f.ind)?.label}, ${f.ano}.`}
      </p>
    </div>
  );
}
