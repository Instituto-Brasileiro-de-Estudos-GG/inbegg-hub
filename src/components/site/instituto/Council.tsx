"use client";

import { useRef } from "react";
import data from "@/content/instituto.json";
import type { VoxelColor } from "@/content/hero-voxels";
import { Voxel } from "@/components/ui/Voxel";
import { gsap, ScrollTrigger, useGSAP, MQ } from "@/lib/motion/gsap";

/**
 * I04 · Conselho. Cards entram com ScrollTrigger.batch (y 40, stagger 0,06).
 * No hover, o voxel da cadeira gira (scaleX −1 → 1) e o card sobe 6 px via quickTo.
 * Regra: o nome só aparece depois do aceite formal; até lá, "Nome a anunciar".
 */
export function Council() {
  const root = useRef<HTMLElement>(null);
  const c = data.council;

  useGSAP(
    (_, contextSafe) => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.set(".seat", { y: 40, opacity: 0 });
        const batch = ScrollTrigger.batch(".seat", {
          start: "top 85%",
          once: true,
          onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.9, stagger: 0.06, overwrite: true }),
        });
        return () => batch.forEach((t) => t.kill());
      });
      mm.add(`${MQ.motion} and ${MQ.finePointer}`, () => {
        const cleanups = gsap.utils.toArray<HTMLElement>(".seat").map((card) => {
          const lift = gsap.quickTo(card, "y", { duration: 0.35, ease: "power3.out" });
          const spin = card.querySelector(".voxel-icon__spin");
          const enter = contextSafe!(() => {
            lift(-6);
            gsap.fromTo(spin, { scaleX: -1 }, { scaleX: 1, svgOrigin: "26 30", duration: 0.6, ease: "expo.out" });
          });
          const leave = contextSafe!(() => lift(0));
          card.addEventListener("pointerenter", enter);
          card.addEventListener("pointerleave", leave);
          return () => {
            card.removeEventListener("pointerenter", enter);
            card.removeEventListener("pointerleave", leave);
          };
        });
        return () => cleanups.forEach((f) => f());
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="governanca" className="isec council" aria-labelledby="governanca-title" data-section>
      <div className="wrap">
        <p className="eyebrow">
          <span className="eyebrow__index">{c.index}</span>
          <span>{c.label}</span>
        </p>
        <div className="isec__head">
          <h2 id="governanca-title" className="display isec__title">
            {c.title}
          </h2>
          <p className="isec__intro">{c.intro}</p>
        </div>
        <ul className="council__grid">
          {c.seats.map((s) => (
            <li key={s.n} className="seat">
              <div className="seat__top">
                <Voxel color={s.color as VoxelColor} size={44} />
                <span className="mono seat__n">Cadeira {s.n}</span>
              </div>
              <p className="mono seat__group">{s.group}</p>
              <h3 className="seat__name">{s.name ?? c.pending}</h3>
              <p className="seat__focus">{s.focus}</p>
              <p className="mono seat__status">{s.status}</p>
            </li>
          ))}
        </ul>
        <div className="council__sci">
          <h3 className="mono">{c.scientific.label}</h3>
          <p>{c.scientific.text}</p>
        </div>
      </div>
    </section>
  );
}
