"use client";

import { useRef } from "react";
import data from "@/content/instituto.json";
import { gsap, useGSAP, MQ, SplitText } from "@/lib/motion/gsap";

/**
 * I03 · Missão. A frase é dividida em palavras e vai de 0,25 a 1 de opacidade em scrub
 * (top 75% → bottom 55%). Colunas: a régua cresce em scaleX e o texto sobe 24 px em stagger.
 */
export function Mission() {
  const root = useRef<HTMLElement>(null);
  const m = data.mission;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const split = SplitText.create(".mission__statement", { type: "words" });
        gsap.fromTo(
          split.words,
          { opacity: 0.25 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: { trigger: ".mission__statement", start: "top 75%", end: "bottom 55%", scrub: true },
          },
        );
        const tl = gsap.timeline({ scrollTrigger: { trigger: ".mission__pillars", start: "top 80%", once: true } });
        tl.from(".mission__rule", { scaleX: 0, transformOrigin: "left", duration: 0.9, stagger: 0.08 }).from(
          ".mission__pillar-body, .mission__lens",
          { y: 24, opacity: 0, duration: 0.8, stagger: 0.08 },
          0.15,
        );
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="missao" className="isec mission" aria-labelledby="missao-title" data-section>
      <div className="wrap">
        <h2 id="missao-title" className="eyebrow">
          <span className="eyebrow__index">{m.index}</span>
          <span>{m.label}</span>
        </h2>
        <p className="mission__statement">{m.statement}</p>
        <ol className="mission__pillars">
          {m.pillars.map((p) => (
            <li key={p.n} className="mission__pillar">
              <span className="mission__rule" aria-hidden="true" />
              <div className="mission__pillar-body">
                <span className="mono mission__n" aria-hidden="true">
                  {p.n}
                </span>
                <div>
                  <h3 className="mono mission__ptitle">{p.title}</h3>
                  <p className="mission__ptext">{p.text}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <p className="mission__lens">
          <span className="mono mission__lens-tag">{m.lens.tag}</span>
          <span>{m.lens.text}</span>
        </p>
      </div>
    </section>
  );
}
