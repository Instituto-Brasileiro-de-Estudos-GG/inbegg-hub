"use client";

import { useRef } from "react";
import { kpis, kpiYear, sources, isPublishable } from "@/lib/observatorio/data";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";
import { IllustrativeBadge } from "./Badge";
import { useObsFilters } from "./useFilters";

/**
 * Cards de indicador (Figma kpi 1–4). H02: o card sobe no hover (power3.out, 0,25 s).
 * Fonte com licença não confirmada não publica; ano sem série publicada mostra "—".
 * O minigráfico do Figma só entra quando houver série publicada para desenhá-lo.
 */
export function KpiCards() {
  const root = useRef<HTMLUListElement>(null);
  const { ano } = useObsFilters();
  useGSAP(
    (_, contextSafe) => {
      const mm = gsap.matchMedia();
      mm.add(`${MQ.motion} and ${MQ.finePointer}`, () => {
        const offs = gsap.utils.toArray<HTMLElement>(".kpi").map((card) => {
          const y = gsap.quickTo(card, "y", { duration: 0.25, ease: "power3.out" });
          const on = contextSafe!(() => y(-4));
          const off = contextSafe!(() => y(0));
          card.addEventListener("pointerenter", on);
          card.addEventListener("pointerleave", off);
          return () => {
            card.removeEventListener("pointerenter", on);
            card.removeEventListener("pointerleave", off);
          };
        });
        return () => offs.forEach((f) => f());
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <ul ref={root} className="kpis" aria-label={`Indicadores principais, ${ano}`}>
      {kpis.map((k) => {
        const src = sources[k.source];
        const licensed = isPublishable(src);
        const hasYear = ano === kpiYear;
        const ok = licensed && hasYear;
        return (
          <li key={k.id} className="kpi" data-pending={!ok}>
            <p className="mono kpi__label">{k.label.replace(String(kpiYear), String(ano))}</p>
            {ok ? (
              <>
                <p className="display kpi__value">{k.value}</p>
                <p className={`mono kpi__sub${k.trend === "up" ? " tone-up" : ""}`}>
                  {k.trend === "up" && <span aria-hidden="true">▲ </span>}
                  {k.trend === "up" && <span className="sr-only">alta de </span>}
                  {k.sub}
                </p>
              </>
            ) : (
              <>
                <p className="display kpi__value" aria-hidden="true">
                  —
                </p>
                <p className="kpi__pending">
                  {!licensed ? "Aguardando a licença da fonte para publicar." : `Sem dado publicado para ${ano}.`}
                </p>
              </>
            )}
            <p className="mono kpi__src">
              <span className="sr-only">Fonte: </span>
              {src.name}
            </p>
            {k.illustrative && <IllustrativeBadge />}
          </li>
        );
      })}
    </ul>
  );
}
