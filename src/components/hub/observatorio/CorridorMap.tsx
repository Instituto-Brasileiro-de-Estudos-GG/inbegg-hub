"use client";

import { useRef, useState } from "react";
import { corridors, origin } from "@/lib/observatorio/data";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";
import { useObsFilters } from "./useFilters";

const W = 650;
const H = 380;

/**
 * Mapa de corredores (Figma 18:7829). Decorativo para leitor de tela no desenho; os nós são botões
 * focáveis com tooltip (hover ou foco) e a lista equivalente está em "Ver como tabela".
 * H02: rotas entram em sequência e o nó ativo ganha anel pulsante (só com movimento liberado).
 * Animação só com transform e opacity.
 */
export function CorridorMap() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const { visibleIso } = useObsFilters();
  const inCut = (iso2: string) => visibleIso.has(iso2);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".cmap__route", {
          opacity: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: "power3.out",
          delay: 0.15,
          clearProps: "opacity",
        });
        gsap.from(".cmap__node", {
          scale: 0,
          transformOrigin: "50% 50%",
          duration: 0.35,
          stagger: 0.06,
          ease: "back.out(2)",
          delay: 0.3,
          clearProps: "transform",
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // anel pulsante no nó ativo (loop curto; some em reduced motion)
  useGSAP(
    () => {
      if (!active) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          `.cmap__ring[data-code="${active}"]`,
          { scale: 0.6, opacity: 0.9, transformOrigin: "50% 50%" },
          {
            scale: 2,
            opacity: 0,
            duration: 1.2,
            repeat: -1,
            ease: "power2.out",
          },
        );
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [active] },
  );

  const act = corridors.find((c) => c.code === active);

  return (
    <div ref={root} className="cmap">
      <div className="cmap__stage">
        <svg
          className="cmap__svg"
          viewBox={`0 0 ${W} ${H}`}
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <pattern
              id="cmap-dots"
              width="20"
              height="19"
              patternUnits="userSpaceOnUse"
            >
              <rect width="2" height="2" className="cmap__dot" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill="url(#cmap-dots)" />
          {corridors.map((c) => (
            <line
              key={c.code}
              className="cmap__route"
              data-active={active === c.code}
            data-out={!inCut(c.iso2)}
              x1={origin.x}
              y1={origin.y}
              x2={c.x}
              y2={c.y}
            />
          ))}
          <rect
            className="cmap__origin"
            x={origin.x - 7}
            y={origin.y - 7}
            width="14"
            height="14"
          />
          <text className="cmap__olabel" x={origin.x - 12} y={origin.y + 28}>
            {origin.code} · {origin.country.toUpperCase()}
          </text>
          {corridors.map((c) => (
            <g key={c.code}>
              <rect
                className="cmap__ring"
                data-code={c.code}
                x={c.x - 6}
                y={c.y - 6}
                width="12"
                height="12"
              />
            </g>
          ))}
        </svg>
        {/* nós interativos em HTML, posicionados sobre o SVG (focáveis por teclado) */}
        <ul className="cmap__nodes">
          {corridors.map((c) => (
            <li
              key={c.code}
              style={{
                left: `${(c.x / W) * 100}%`,
                top: `${(c.y / H) * 100}%`,
              }}
            >
              <button
                type="button"
                className="cmap__node"
                aria-describedby={active === c.code ? "cmap-tip" : undefined}
                onPointerEnter={() => setActive(c.code)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(c.code)}
                onBlur={() => setActive(null)}
                onKeyDown={(e) => e.key === "Escape" && setActive(null)}
              >
                <span
                  className={`cmap__sq tone-bg--${c.tone}`}
                  aria-hidden="true"
                />
                <span className="mono cmap__code">{c.code}</span>
                <span className="sr-only">
                  {c.country}, {c.note}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {act && (
          <div
            id="cmap-tip"
            role="tooltip"
            className="cmap__tip"
            style={{
              left: `${(act.x / W) * 100}%`,
              top: `${(act.y / H) * 100}%`,
            }}
          >
            <span className="mono cmap__tip-country">{act.country}</span>
            <span className="cmap__tip-note">{act.note}</span>
          </div>
        )}
      </div>
      <p className="mono cmap__legend" aria-hidden="true">
        — Rotas ativas &nbsp;&nbsp; ▪ Nó de corredor
      </p>
    </div>
  );
}
