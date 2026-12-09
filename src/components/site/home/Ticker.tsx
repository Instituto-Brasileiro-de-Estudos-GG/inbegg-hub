"use client";

import { useRef, useState } from "react";
import { ticker } from "@/content/home";
import { gsap, ScrollTrigger, useGSAP, MQ } from "@/lib/motion/gsap";

/**
 * M04 · Ticker: marquee infinito; a velocidade acompanha o scroll e inverte ao subir.
 * WCAG 2.2.2: movimento automático tem botão de pausa. Com "reduzir movimento", fica parado.
 */
export function Ticker() {
  const root = useRef<HTMLElement>(null);
  const loop = useRef<gsap.core.Tween | null>(null);
  const [paused, setPaused] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const tween = gsap.to(".ticker__track", { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
        loop.current = tween;
        const st = ScrollTrigger.create({
          onUpdate: (self) => {
            if (tween.paused()) return;
            const dir = self.direction || 1;
            const boost = 1 + Math.min(3, Math.abs(self.getVelocity()) / 500);
            gsap.to(tween, {
              timeScale: dir * boost,
              duration: 0.25,
              overwrite: true,
              onComplete: () => {
                gsap.to(tween, { timeScale: dir, duration: 0.8 });
              },
            });
          },
        });
        return () => {
          st.kill();
          loop.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const toggle = () => {
    const t = loop.current;
    if (!t) return;
    if (t.paused()) {
      t.play();
      setPaused(false);
    } else {
      t.pause();
      setPaused(true);
    }
  };

  const items = ticker.map((t) => (
    <li key={t.label} className="ticker__item">
      <span className="ticker__label">{t.label}</span>
      <span className="ticker__value">{t.value}</span>
      <span className={`ticker__delta ticker__delta--${t.tone}`} aria-hidden="true">
        {t.delta}
      </span>
    </li>
  ));

  return (
    <section ref={root} className="ticker" aria-label="Indicadores em destaque" data-theme="dark">
      <div className="ticker__viewport">
        <ul className="ticker__track">
          {items}
          {/* cópia para o loop contínuo, escondida dos leitores de tela */}
          <li aria-hidden="true" className="ticker__clone">
            <ul>{items}</ul>
          </li>
        </ul>
      </div>
      <button type="button" className="ticker__pause mono" onClick={toggle} aria-pressed={paused}>
        {paused ? "▶ Retomar" : "❚❚ Pausar"}
      </button>
    </section>
  );
}
