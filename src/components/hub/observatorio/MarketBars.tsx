"use client";

import { useEffect, useRef, useState } from "react";
import { indicators, indicatorValue, marketComparison, years, type Year } from "@/lib/observatorio/data";
import { gsap, useGSAP, MQ, Flip, motionAllowed } from "@/lib/motion/gsap";
import { EmptyState } from "../States";
import { IllustrativeBadge } from "./Badge";
import { useObsFilters } from "./useFilters";

type Props = {
  focus: string | null;
  onHover: (iso2: string | null) => void;
  onOpenTable: () => void;
};

/**
 * Comparação de mercados. Abas de indicador e de ano ali mesmo, botão "Reproduzir" que passa por
 * 2024 → 2026, barras que crescem do valor anterior e trocam de posição (Flip), variação contra o ano
 * anterior e uma linha de referência no Brasil. Passar o mouse numa linha acende o país no mapa.
 * Só transform e opacity; com movimento reduzido, os valores trocam sem animação.
 */
export function MarketBars({ focus, onHover, onOpenTable }: Props) {
  const root = useRef<HTMLElement>(null);
  const f = useObsFilters();
  const ind = indicators.find((i) => i.id === f.ind)!;
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const prevScale = useRef<Record<string, number>>({});

  const prevYear = years[years.indexOf(f.ano) - 1] as Year | undefined;
  const rows = f.visible
    .map((c) => {
      const value = indicatorValue(f.ind, c.iso2, f.ano);
      const before = prevYear ? indicatorValue(f.ind, c.iso2, prevYear) : null;
      return { ...c, value, delta: value !== null && before !== null ? value - before : null };
    })
    .sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  const br = rows.find((r) => r.iso2 === "BR")?.value ?? null;
  const brRank = rows.findIndex((r) => r.iso2 === "BR") + 1;

  useGSAP(
    () => {
      // posição final (antes de qualquer animação) para a próxima troca
      const rowsEls = root.current!.querySelectorAll(".mbars__row");
      const now = rowsEls.length ? Flip.getState(rowsEls) : null;
      const before = flipState.current;
      const scales = { ...prevScale.current };
      root.current!.querySelectorAll<HTMLElement>(".mbars__fill").forEach((el) => {
        prevScale.current[el.dataset.iso!] = Number(el.dataset.scale);
      });
      flipState.current = now;

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        if (before && rowsEls.length) {
          Flip.from(before, { targets: rowsEls, duration: 0.55, ease: "power3.inOut", simple: true });
        }
        gsap.utils.toArray<HTMLElement>(".mbars__fill").forEach((el) => {
          const to = Number(el.dataset.scale);
          gsap.fromTo(el, { scaleX: scales[el.dataset.iso!] ?? 0 }, { scaleX: to, duration: 0.6, ease: "power3.out" });
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [f.ind, f.ano, f.visible.length] },
  );

  // reprodução: 2024 → 2025 → 2026, um passo por vez, e para sozinha no fim
  const stop = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    setPlaying(false);
  };
  const play = () => {
    if (playing) return stop();
    setPlaying(true);
    const step = motionAllowed() ? 1300 : 900;
    const seq = [...years];
    f.update({ ano: seq[0] });
    let i = 1;
    const next = () => {
      if (i >= seq.length) return stop();
      f.update({ ano: seq[i++] });
      timer.current = window.setTimeout(next, step);
    };
    timer.current = window.setTimeout(next, step);
  };
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  const fmtDelta = (d: number) => (d > 0 ? `+${d}` : d < 0 ? `−${Math.abs(d)}` : "0");

  return (
    <section ref={root} className="panel hobs__bars" aria-labelledby="bars-title">
      <div className="panel__head">
        <h2 id="bars-title" className="mono panel__title">
          {marketComparison.title}
        </h2>
        {marketComparison.illustrative && <IllustrativeBadge />}
        <button type="button" className="link-mono panel__action" onClick={onOpenTable} aria-haspopup="dialog">
          Ver como tabela
        </button>
      </div>

      <div className="mbars__controls">
        <div role="group" aria-label="Indicador" className="seg">
          {indicators.map((i) => (
            <button key={i.id} type="button" className="mono seg__btn" aria-pressed={f.ind === i.id} onClick={() => { stop(); f.update({ ind: i.id }); }}>
              {i.short}
            </button>
          ))}
        </div>
        <div className="mbars__years">
          <div role="group" aria-label="Ano" className="seg">
            {years.map((y) => (
              <button key={y} type="button" className="mono seg__btn" aria-pressed={f.ano === y} onClick={() => { stop(); f.update({ ano: y }); }}>
                {y}
              </button>
            ))}
          </div>
          <button type="button" className="mono seg__play" onClick={play} aria-pressed={playing}>
            <span aria-hidden="true">{playing ? "■" : "▶"}</span> {playing ? "Parar" : "Reproduzir"}
            <span className="sr-only"> a evolução de {years[0]} a {years[years.length - 1]}</span>
          </button>
        </div>
      </div>

      {rows.length ? (
        <>
          <p className="mbars__summary" aria-live="polite">
            <span className="mono">{ind.label} · {f.ano}</span>
            {br !== null && (
              <span>
                {" "}Brasil em {brRank}º de {rows.length}
                {prevYear && rows.find((r) => r.iso2 === "BR")?.delta !== null && (
                  <> ({fmtDelta(rows.find((r) => r.iso2 === "BR")!.delta!)} contra {prevYear})</>
                )}
              </span>
            )}
          </p>
          <ul className="mbars" aria-label={`${ind.label}, ${f.ano}, ${marketComparison.unit}`}>
            {rows.map((r) => {
              const scale = (r.value ?? 0) / 100;
              return (
                <li
                  key={r.iso2}
                  data-flip-id={r.iso2}
                  className="mbars__row"
                  data-br={r.iso2 === "BR" || undefined}
                  data-on={focus === r.iso2 || undefined}
                  data-dim={(!!focus && focus !== r.iso2) || undefined}
                  onPointerEnter={() => onHover(r.iso2)}
                  onPointerLeave={() => onHover(null)}
                >
                  <span className="mbars__name">{r.name}</span>
                  <span className="mbars__track" aria-hidden="true">
                    <span className={`mbars__fill tone-bg--${r.tone}`} data-iso={r.iso2} data-scale={scale} style={{ transform: `scaleX(${scale})` }} />
                    {br !== null && <span className="mbars__ref" style={{ left: `${br}%` }} />}
                  </span>
                  <span className="mono mbars__val">
                    {r.value ?? "—"}
                    <span className="sr-only">{r.value === null ? " sem dado" : " de 100"}</span>
                  </span>
                  <span className={`mono mbars__delta${r.delta === null ? "" : r.delta > 0 ? " is-up" : r.delta < 0 ? " is-down" : ""}`}>
                    {r.delta === null ? "" : fmtDelta(r.delta)}
                    {r.delta !== null && <span className="sr-only"> contra {prevYear}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mono mbars__legend" aria-hidden="true">
            <i className="mbars__key" /> Referência: Brasil · {prevYear ? `variação contra ${prevYear}` : "primeiro ano da série"}
          </p>
        </>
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
  );
}
