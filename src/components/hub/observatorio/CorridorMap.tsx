"use client";

import Link from "next/link";
import { useMemo, useRef } from "react";
import { corridors, corridorStatusLabel, origin, researchOnly, type Corridor } from "@/lib/observatorio/data";
import { GRID, WORLD_ROWS } from "@/lib/observatorio/worldDots";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";
import { useObsFilters } from "./useFilters";

const CELL = 8;
const COLS = WORLD_ROWS[0].length;
const W = COLS * CELL;
const H = WORLD_ROWS.length * CELL;
const DOT = 3.2;

/** Longitude/latitude → coordenadas do SVG (mesma projeção da grade pontilhada). */
function project(lon: number, lat: number) {
  return {
    x: ((lon - GRID.lon0) / GRID.step) * CELL + CELL / 2,
    y: ((GRID.lat0 - lat) / GRID.step) * CELL + CELL / 2,
  };
}

/** Um path por "letra" da grade: milhares de quadradinhos em poucos nós do DOM. */
function buildDotPaths() {
  const paths: Record<string, string> = {};
  WORLD_ROWS.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === ".") continue;
      const x = c * CELL + (CELL - DOT) / 2;
      const y = r * CELL + (CELL - DOT) / 2;
      paths[ch] = (paths[ch] ?? "") + `M${x} ${y}h${DOT}v${DOT}h-${DOT}z`;
    }
  });
  return paths;
}

const O = project(origin.lon, origin.lat);
const ALL = [...corridors, researchOnly];

/** Arco curvo do Brasil até o destino (bezier quadrática, “sobe” como rota de voo). */
function arc(c: Corridor) {
  const d = project(c.lon, c.lat);
  const mx = (O.x + d.x) / 2;
  const my = (O.y + d.y) / 2;
  const dist = Math.hypot(d.x - O.x, d.y - O.y);
  return { d, path: `M${O.x} ${O.y} Q${mx} ${my - dist * 0.28} ${d.x} ${d.y}` };
}

// posição do rótulo em relação ao ponto (evita sobreposição entre Emirados, Índia e China)
const LABEL_POS: Record<string, "top" | "bottom" | "left" | "right"> = {
  ZA: "bottom",
  AE: "left",
  IN: "bottom",
  CN: "top",
  ID: "bottom",
  RU: "top",
};

type Props = {
  /** País em destaque (clique fixa, passar o mouse em outro painel destaca por um instante). */
  focus: string | null;
  /** País do cartão de detalhe (clique ou mouse sobre o próprio mapa). */
  detail: string | null;
  selected: string | null;
  onSelect: (iso2: string | null) => void;
  onHover: (iso2: string | null) => void;
};

/**
 * Mapa de corredores. Mapa-múndi pontilhado (países do recorte acesos), arcos do Brasil até cada corredor
 * e um cartão com o porquê de cada escolha. Teclado e leitor de tela usam os botões abaixo do mapa;
 * o desenho é decorativo (aria-hidden) e a tabela equivalente está em "Ver como tabela".
 * Animação: só transform e opacity, com ramo de movimento reduzido (sem viagem nem pulso).
 */
export function CorridorMap({ focus, detail, selected, onSelect, onHover }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const { visibleIso } = useObsFilters();
  const dots = useMemo(buildDotPaths, []);
  const arcs = useMemo(() => Object.fromEntries(ALL.map((c) => [c.iso2, arc(c)])), []);
  const inCut = (c: Corridor) => c.status === "pesquisa" || visibleIso.has(c.iso2);
  const shown = corridors.filter(inCut);
  const act = ALL.find((c) => c.iso2 === detail) ?? null;

  // entrada: terra aparece, arcos surgem em sequência e um ponto viaja por cada rota uma vez
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from(".cmap__world", { opacity: 0, duration: 0.6, clearProps: "opacity" })
          .from(".cmap__route", { opacity: 0, duration: 0.5, stagger: 0.08, clearProps: "opacity" }, "-=0.3")
          .from(".cmap__pin", { scale: 0, transformOrigin: "50% 50%", duration: 0.4, stagger: 0.06, ease: "back.out(2)", clearProps: "transform" }, "<");
        gsap.utils.toArray<SVGPathElement>(".cmap__route").forEach((p, i) => {
          const pkt = root.current?.querySelector(`.cmap__packet[data-iso="${p.dataset.iso}"]`);
          if (!pkt || p.dataset.status === "pesquisa") return;
          tl.fromTo(pkt, { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.6 + i * 0.12)
            .to(pkt, { motionPath: { path: p, align: p, alignOrigin: [0.5, 0.5] }, duration: 1.4, ease: "power1.inOut" }, "<")
            .to(pkt, { opacity: 0, duration: 0.2 }, ">-0.1");
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // corredor em foco: o ponto percorre a rota três vezes e o alvo pulsa (só com movimento liberado)
  useGSAP(
    () => {
      if (!focus) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const p = root.current?.querySelector<SVGPathElement>(`.cmap__route[data-iso="${focus}"]`);
        const pkt = root.current?.querySelector(`.cmap__packet[data-iso="${focus}"]`);
        if (p && pkt && p.dataset.status !== "pesquisa") {
          gsap.timeline({ repeat: 2 })
            .set(pkt, { opacity: 1 })
            .fromTo(pkt, { motionPath: { path: p, align: p, alignOrigin: [0.5, 0.5], start: 0, end: 0 } }, { motionPath: { path: p, align: p, alignOrigin: [0.5, 0.5], start: 0, end: 1 }, duration: 1.3, ease: "power1.inOut" })
            .to(pkt, { opacity: 0, duration: 0.2 });
        }
        gsap.fromTo(
          `.cmap__ring[data-iso="${focus}"]`,
          { scale: 0.6, opacity: 0.9, transformOrigin: "50% 50%" },
          { scale: 2.6, opacity: 0, duration: 1.2, repeat: 2, ease: "power2.out" },
        );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [focus], revertOnUpdate: true },
  );

  const pct = (v: number, total: number) => `${(v / total) * 100}%`;

  return (
    <div ref={root} className="cmap" data-focus={focus ?? undefined}>
      <div className="cmap__stage" onPointerLeave={() => onHover(null)}>
        <svg className="cmap__svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
          <g className="cmap__world">
          {Object.entries(dots).map(([ch, d]) => {
            const c = ch === "B" ? null : ALL.find((x) => x.dot === ch);
            const tone = ch === "o" ? "land" : ch === "B" ? "Green" : c && inCut(c) ? c.tone : "land";
            const dim = !!focus && ch !== "o" && ch !== "B" && c?.iso2 !== focus;
            return (
              <path
                key={ch}
                d={d}
                className={`cmap__land cmap__land--${tone}`}
                data-dim={dim || undefined}
                data-on={c && c.iso2 === focus ? true : undefined}
                onPointerEnter={c && inCut(c) ? () => onHover(c.iso2) : undefined}
                onClick={c && inCut(c) ? () => onSelect(selected === c.iso2 ? null : c.iso2) : undefined}
              />
            );
          })}
          </g>

          {ALL.map((c) => (
            <path
              key={c.iso2}
              className="cmap__route"
              data-iso={c.iso2}
              data-status={c.status}
              data-out={!inCut(c) || undefined}
              data-dim={(!!focus && focus !== c.iso2) || undefined}
              data-on={focus === c.iso2 || undefined}
              d={arcs[c.iso2].path}
            />
          ))}
          {ALL.map((c) => (
            <circle key={c.iso2} className="cmap__packet" data-iso={c.iso2} r="4" cx="0" cy="0" opacity="0" />
          ))}

          {ALL.map((c) => {
            const { d } = arcs[c.iso2];
            return (
              <g key={c.iso2} className="cmap__pin" data-out={!inCut(c) || undefined}>
                <rect className="cmap__ring" data-iso={c.iso2} x={d.x - 7} y={d.y - 7} width="14" height="14" />
                <rect className={`cmap__mark cmap__mark--${c.tone}`} x={d.x - 6} y={d.y - 6} width="12" height="12" />
              </g>
            );
          })}
          <rect className="cmap__mark cmap__mark--origin cmap__pin" x={O.x - 8} y={O.y - 8} width="16" height="16" />
        </svg>

        {/* rótulos em HTML (texto nítido em qualquer largura); decorativos, o teclado usa os botões abaixo */}
        <div className="cmap__labels" aria-hidden="true">
          <span className="mono cmap__label cmap__label--origin" style={{ left: pct(O.x, W), top: pct(O.y, H) }}>
            Brasil
          </span>
          {ALL.filter(inCut).map((c) => {
            const { d } = arcs[c.iso2];
            return (
              <span
                key={c.iso2}
                className={`mono cmap__label cmap__label--${LABEL_POS[c.iso2]}`}
                data-on={focus === c.iso2 || undefined}
                data-dim={(!!focus && focus !== c.iso2) || undefined}
                style={{ left: pct(d.x, W), top: pct(d.y, H) }}
                onPointerEnter={() => onHover(c.iso2)}
                onClick={() => onSelect(selected === c.iso2 ? null : c.iso2)}
              >
                {c.iso2 === "AE" ? "Emirados" : c.country}
              </span>
            );
          })}
        </div>
      </div>

      <div className="cmap__legend mono" aria-hidden="true">
        <span><i className="cmap__key cmap__key--prioritario" /> Prioritário</span>
        <span><i className="cmap__key cmap__key--missao_2028" /> Missões a partir de 2028</span>
        <span><i className="cmap__key cmap__key--pesquisa" /> Só pesquisa</span>
      </div>

      <div className="cmap__picker" role="group" aria-label="Escolha um corredor">
        {[...shown, researchOnly].map((c) => (
          <button
            key={c.iso2}
            type="button"
            className="chip mono cmap__chip"
            aria-pressed={selected === c.iso2}
            aria-controls="cmap-detail"
            onClick={() => onSelect(selected === c.iso2 ? null : c.iso2)}
            onPointerEnter={() => onHover(c.iso2)}
            onPointerLeave={() => onHover(null)}
          >
            <span className={`hub-nav__sq tone-bg--${c.tone}`} aria-hidden="true" />
            {c.iso2 === "AE" ? "Emirados" : c.country}
          </button>
        ))}
      </div>

      <div id="cmap-detail" className="cmap__detail" aria-live="polite">
        {act ? (
          <>
            <p className="mono cmap__eyebrow">
              {act.status === "pesquisa" ? "Fora das rotas" : act.note.replace(/ · 2028$/, "")} · {act.city}
            </p>
            <h3 className="cmap__title">{act.country}</h3>
            <p className={`mono cmap__status cmap__status--${act.status}`}>{corridorStatusLabel[act.status]}</p>
            <p className="cmap__why">{act.why}</p>
            <Link href="/hub/radar" className="link-mono cmap__more">
              Regras do país no Radar regulatório <span aria-hidden="true">↗</span>
            </Link>
          </>
        ) : (
          <>
            <p className="mono cmap__eyebrow">Brasil → BRICS+</p>
            <h3 className="cmap__title">
              {shown.length} {shown.length === 1 ? "país" : "países"} em {new Set(shown.map((c) => c.corridor)).size} corredores
            </h3>
            <p className="cmap__why">
              Escolhidos por três critérios: tamanho do mercado de games, canais institucionais com o Brasil e rotas viáveis de pagamento e
              distribuição. A Rússia entra só como pesquisa. Escolha um país para ver o porquê.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
