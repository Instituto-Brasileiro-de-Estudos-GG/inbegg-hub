"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { corridors, indicators, indicatorValue, marketComparison, radar, radarStatusLabel, library, agoraLive } from "@/lib/observatorio/data";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";
import { useDialogUrl } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toasts";
import { EmptyState, ErrorState, Skeleton } from "../States";
import { KpiCards } from "./KpiCards";
import { CorridorMap } from "./CorridorMap";
import { IllustrativeBadge } from "./Badge";
import { Filters } from "./Filters";
import { useObsFilters } from "./useFilters";

/**
 * Hub · Observatório · visão geral (Figma 18:7684 / mobile 21:23091).
 * Os filtros (recorte, país, indicador, ano) valem para KPIs, mapa, radar e comparação.
 * ?estado=carregando|erro mostra S02/S03 no mapa (útil na apresentação; os dados ainda são locais).
 */
export function ObservatoryView() {
  const root = useRef<HTMLDivElement>(null);
  const { open } = useDialogUrl();
  const toast = useToast();
  const params = useSearchParams();
  const f = useObsFilters();
  const [mapState, setMapState] = useState<string | null>(params.get("estado"));
  const ind = indicators.find((i) => i.id === f.ind)!;

  const rows = f.visible
    .map((c) => ({ ...c, value: indicatorValue(f.ind, c.iso2, f.ano) }))
    .sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  const radarRows = radar.filter((r) => f.visibleIso.has(r.iso2));
  const corridorRows = corridors.filter((c) => f.visibleIso.has(c.iso2));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".mbars__fill", { scaleX: 0, transformOrigin: "left", duration: 0.35, stagger: 0.04, ease: "power3.out", delay: 0.1 });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [f.ind, f.ano, f.visible.length], revertOnUpdate: true },
  );

  const retry = () => {
    setMapState("carregando");
    window.setTimeout(() => {
      setMapState(null);
      toast({ kind: "success", title: "Mapa carregado", text: "A fonte voltou a responder." });
    }, 900);
  };

  return (
    <div ref={root} className="hub-page hobs">
      <div className="hobs__head">
        <div>
          <h1 className="display hub-page__title" tabIndex={-1}>
            Observatório
          </h1>
          <p className="hobs__lead">Mercados, crescimento e soberania digital no Sul Global, comparados ao Norte Global.</p>
        </div>
        <Filters />
      </div>

      <KpiCards />

      <div className="hobs__grid">
        <section className="panel hobs__map" aria-labelledby="map-title">
          <div className="panel__head">
            <h2 id="map-title" className="mono panel__title">
              Mapa de corredores
            </h2>
            <span className="mono panel__hint" aria-hidden="true">
              Passe o mouse nos nós
            </span>
            <button type="button" className="link-mono panel__action" onClick={() => open("tabela")} aria-haspopup="dialog">
              Ver como tabela
            </button>
          </div>
          {mapState === "carregando" ? (
            <Skeleton lines={7} label="Carregando o mapa" />
          ) : mapState === "erro" ? (
            <ErrorState
              title="Não foi possível carregar o mapa"
              text="A fonte Banco Mundial não respondeu. Os outros painéis seguem funcionando. Última versão salva: 06 dez."
              onRetry={retry}
              secondary={
                <button type="button" className="btn btn--outline" onClick={() => open("tabela")}>
                  Ver como tabela (última versão)
                </button>
              }
            />
          ) : (
            <>
              <CorridorMap />
              <ul className="clist">
                {corridorRows.map((c) => (
                  <li key={c.code} className="clist__item">
                    <span className={`hub-nav__sq tone-bg--${c.tone}`} aria-hidden="true" />
                    <span className="mono clist__code">{c.code}</span>
                    <span>
                      <span className="clist__country">{c.country}</span>
                      <span className="clist__note">{c.note}</span>
                    </span>
                  </li>
                ))}
                {corridorRows.length === 0 && <li className="clist__empty">Nenhum corredor neste recorte.</li>}
              </ul>
            </>
          )}
        </section>

        <section className="panel hobs__radar" aria-labelledby="radar-title">
          <div className="panel__head">
            <h2 id="radar-title" className="mono panel__title">
              Radar regulatório
            </h2>
            <Link href="/hub/radar" className="link-mono panel__action">
              Ver tudo <span aria-hidden="true">↗</span>
            </Link>
          </div>
          {radarRows.length ? (
            <ul className="radar">
              {radarRows.map((r) => (
                <li key={r.title} className="radar__item">
                  <span className="mono radar__iso">
                    <abbr title={r.iso2}>{r.iso2}</abbr>
                  </span>
                  <span>
                    <Link href={`/hub/radar?modal=norma&id=${r.id}`} className="radar__title">
                      {r.title}
                    </Link>
                    <span className="radar__sum">{r.summary}</span>
                  </span>
                  <span className={`mono radar__status radar__status--${r.status}`}>{radarStatusLabel[r.status]}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Sem normas neste recorte" text="Nenhuma norma do Radar para os países filtrados." />
          )}
        </section>

        <section className="panel hobs__bars" aria-labelledby="bars-title">
          <div className="panel__head">
            <h2 id="bars-title" className="mono panel__title">
              {marketComparison.title} · {ind.label} · {f.ano}
            </h2>
            {marketComparison.illustrative && <IllustrativeBadge />}
            <button type="button" className="link-mono panel__action" onClick={() => open("tabela")} aria-haspopup="dialog">
              Ver como tabela
            </button>
          </div>
          {rows.length ? (
            <ul className="mbars" aria-label={`${ind.label}, ${f.ano}, ${marketComparison.unit}`}>
              {rows.map((r) => (
                <li key={r.iso2} className="mbars__row">
                  <span className="mono mbars__iso">
                    <abbr title={r.name}>{r.iso2}</abbr>
                  </span>
                  <span className="mbars__track" aria-hidden="true">
                    <span className={`mbars__fill tone-bg--${r.tone}`} style={{ transform: `scaleX(${(r.value ?? 0) / 100})` }} />
                  </span>
                  <span className="mono mbars__val">
                    {r.value ?? "—"}
                    <span className="sr-only">{r.value === null ? " sem dado" : " de 100"}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Nenhum mercado neste recorte"
              text="Ative BRICS+, Sul Global ou Norte Global, ou escolha outros países."
              action={
                <button type="button" className="btn btn--outline" onClick={f.reset}>
                  Limpar filtros
                </button>
              }
            />
          )}
        </section>

        <div className="hobs__side">
          <section className="agora-card" aria-labelledby="agora-title">
            <p className="mono agora-card__label">
              <span className="agora-card__dot" aria-hidden="true" /> Ágora · ao vivo
            </p>
            <h2 id="agora-title" className="agora-card__title">
              {agoraLive.title}
            </h2>
            {agoraLive.illustrative && <IllustrativeBadge />}
            <Link href="/hub/agora?modal=sala&id=soberania" className="btn agora-card__btn">
              Entrar <span className="btn__arrow" aria-hidden="true">↗</span>
              <span className="sr-only"> na sala {agoraLive.title}</span>
            </Link>
          </section>
          <section className="panel hobs__lib" aria-labelledby="lib-title">
            <h2 id="lib-title" className="mono panel__title">
              Biblioteca · novos
            </h2>
            <ul className="lib">
              {library.map((b) => (
                <li key={b.title}>
                  <Link href={`/hub/biblioteca?modal=documento&id=${b.id}`} className="lib__link">
                    {b.title} · {b.authors}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
