"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { corridors, groups, marketComparison, radar, radarStatusLabel, library, agoraLive, type Group } from "@/lib/observatorio/data";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";
import { useDialogUrl } from "@/components/ui/Dialog";
import { KpiCards } from "./KpiCards";
import { CorridorMap } from "./CorridorMap";
import { IllustrativeBadge } from "./Badge";

/** Hub · Observatório · visão geral (Figma 18:7684 / mobile 21:23091). */
export function ObservatoryView() {
  const root = useRef<HTMLDivElement>(null);
  const { open } = useDialogUrl();
  const [on, setOn] = useState<Group[]>(["brics", "norte"]);
  const rows = marketComparison.rows.filter((r) => r.groups.some((g) => on.includes(g)));
  const max = 100;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".mbars__fill", { scaleX: 0, transformOrigin: "left", duration: 0.35, stagger: 0.04, ease: "power3.out", delay: 0.2 });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [on.join()] , revertOnUpdate: true },
  );

  const toggle = (g: Group) => setOn((cur) => (cur.includes(g) ? cur.filter((x) => x !== g) : [...cur, g]));

  return (
    <div ref={root} className="hub-page hobs">
      <div className="hobs__head">
        <div>
          <h1 className="display hub-page__title" tabIndex={-1}>
            Observatório
          </h1>
          <p className="hobs__lead">Mercados, crescimento e soberania digital no Sul Global, comparados ao Norte Global.</p>
        </div>
        <div className="hobs__filters" role="group" aria-label="Recorte da comparação de mercados">
          {groups.map((g) => (
            <button key={g.id} type="button" className="chip mono" aria-pressed={on.includes(g.id)} onClick={() => toggle(g.id)}>
              <span className="chip__box" aria-hidden="true" />
              {g.label}
            </button>
          ))}
          <label className="hobs__year">
            <span className="sr-only">Ano</span>
            <select className="mono hobs__select" defaultValue="2026">
              <option value="2026">2026</option>
            </select>
          </label>
        </div>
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
          <CorridorMap />
          {/* mobile: o mapa vira lista (Figma 21:23091) */}
          <ul className="clist">
            {corridors.map((c) => (
              <li key={c.code} className="clist__item">
                <span className={`hub-nav__sq tone-bg--${c.tone}`} aria-hidden="true" />
                <span className="mono clist__code">{c.code}</span>
                <span>
                  <span className="clist__country">{c.country}</span>
                  <span className="clist__note">{c.note}</span>
                </span>
              </li>
            ))}
          </ul>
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
          <ul className="radar">
            {radar.map((r) => (
              <li key={r.title} className="radar__item">
                <span className="mono radar__iso">
                  <abbr title={r.iso2}>{r.iso2}</abbr>
                </span>
                <span>
                  <span className="radar__title">{r.title}</span>
                  <span className="radar__sum">{r.summary}</span>
                </span>
                <span className={`mono radar__status radar__status--${r.status}`}>{radarStatusLabel[r.status]}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel hobs__bars" aria-labelledby="bars-title">
          <div className="panel__head">
            <h2 id="bars-title" className="mono panel__title">
              {marketComparison.title}
            </h2>
            {marketComparison.illustrative && <IllustrativeBadge />}
            <button type="button" className="link-mono panel__action" onClick={() => open("tabela")} aria-haspopup="dialog">
              Ver como tabela
            </button>
          </div>
          {rows.length ? (
            <ul className="mbars" aria-label={`Valores em ${marketComparison.unit}`}>
              {rows.map((r) => (
                <li key={r.iso2} className="mbars__row">
                  <span className="mono mbars__iso">
                    <abbr title={r.name}>{r.iso2}</abbr>
                  </span>
                  <span className="mbars__track" aria-hidden="true">
                    <span className={`mbars__fill tone-bg--${r.tone}`} style={{ transform: `scaleX(${r.value / max})` }} />
                  </span>
                  <span className="mono mbars__val">
                    {r.value}
                    <span className="sr-only"> de 100</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="hub-state hub-state--inline" role="status">
              <p className="mono hub-state__label">Nenhum mercado neste recorte</p>
              <p className="hub-state__text">Ative BRICS+, Sul Global ou Norte Global para ver a comparação.</p>
              <button type="button" className="btn btn--outline" onClick={() => setOn(["brics", "norte"])}>
                Limpar filtros
              </button>
            </div>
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
            <Link href="/hub/agora" className="btn agora-card__btn">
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
                  <Link href="/hub/biblioteca" className="lib__link">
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
