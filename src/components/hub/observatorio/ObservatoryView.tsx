"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { radar, radarStatusLabel, library, agoraLive } from "@/lib/observatorio/data";
import { useDialogUrl } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toasts";
import { EmptyState, ErrorState, Skeleton } from "../States";
import { MarketBars } from "./MarketBars";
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
  const { open } = useDialogUrl();
  const toast = useToast();
  const params = useSearchParams();
  const f = useObsFilters();
  const [mapState, setMapState] = useState<string | null>(params.get("estado"));
  // país em destaque, compartilhado entre mapa e comparação (clique fixa; passar o mouse destaca).
  // Passar o mouse na comparação só acende o país no mapa: o cartão de detalhe não muda, senão a
  // altura do painel do mapa variava, a comparação (logo abaixo) mexia sob o cursor e tremia.
  const [selected, setSelected] = useState<string | null>(null);
  const [mapHover, setMapHover] = useState<string | null>(null);
  const [barHover, setBarHover] = useState<string | null>(null);
  const focus = mapHover ?? barHover ?? selected;
  const detail = mapHover ?? selected;
  const radarRows = radar.filter((r) => f.visibleIso.has(r.iso2));

  const retry = () => {
    setMapState("carregando");
    window.setTimeout(() => {
      setMapState(null);
      toast({ kind: "success", title: "Mapa carregado", text: "A fonte voltou a responder." });
    }, 900);
  };

  return (
    <div className="hub-page hobs">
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
            <CorridorMap focus={focus} detail={detail} selected={selected} onSelect={setSelected} onHover={setMapHover} />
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

        <MarketBars focus={focus} onHover={setBarHover} onOpenTable={() => open("tabela")} />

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
