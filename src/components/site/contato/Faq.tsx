"use client";

import { useRef } from "react";
import { contato } from "@/content/contato";
import { gsap, MQ, motionAllowed } from "@/lib/motion/gsap";

/**
 * § Perguntas frequentes. <details> nativo: funciona sem JS e por teclado.
 * C03: ao abrir, a resposta entra com opacity e y (o projeto anima só transform e opacity).
 */
export function Faq() {
  const root = useRef<HTMLElement>(null);
  const f = contato.faq;
  return (
    <section ref={root} className="csec faq" aria-labelledby="faq-title">
      <div className="wrap">
        <h2 id="faq-title" className="eyebrow">
          <span className="eyebrow__index">{f.index}</span>
          <span>{f.label}</span>
        </h2>
        <div className="faq__list">
          {f.items.map((it, i) => (
            <details
              key={it.q}
              className="faq__item"
              open={i === 0}
              onToggle={(e) => {
                const d = e.currentTarget;
                if (!d.open || !motionAllowed() || !window.matchMedia(MQ.motion).matches) return;
                gsap.fromTo(d.querySelector(".faq__a"), { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" });
              }}
            >
              <summary className="faq__q">
                <span className="mono faq__n" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="faq__qtext">{it.q}</span>
                <span className="mono faq__icon" aria-hidden="true" />
              </summary>
              <p className="faq__a">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
