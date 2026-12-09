"use client";

import Link from "next/link";
import { useRef } from "react";
import { hubTeaser as h } from "@/content/home";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";

/**
 * § Hub Multipolar (teaser). Sempre escura (data-theme="dark").
 * M09: módulos entram a partir da grade; os nós pulsam em sequência BRICS
 * duas vezes e param (sem loop infinito).
 */
export function HubTeaser() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
        tl.from(".hubt__title .block", { yPercent: 100, opacity: 0, duration: 1, stagger: 0.08 })
          .from(".hubt__node", { y: 32, opacity: 0, duration: 0.8, stagger: 0.07 }, 0.15)
          .to(".hubt__dot", { scale: 1.6, duration: 0.25, yoyo: true, repeat: 3, stagger: 0.12, ease: "power2.inOut" }, 0.8);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="hub" className="hubt gridlines" data-theme="dark" aria-labelledby="hubt-title">
      <div className="wrap hubt__layout">
        <div className="hubt__intro">
          <p className="eyebrow">
            <span className="eyebrow__index tone-highlight">{h.index}</span>
            <span>{h.label}</span>
          </p>
          <h2 id="hubt-title" className="display hubt__title">
            {h.title.map((l) => (
              <span key={l} className="block line-mask">
                <span className="block">{l}</span>
              </span>
            ))}
          </h2>
          <p className="hubt__lead">{h.lead}</p>
          <Link className="btn btn--outline" href={h.cta.href}>
            {h.cta.label} <span className="btn__arrow" aria-hidden="true">↗</span>
          </Link>
        </div>
        <ul className="hubt__nodes">
          {h.nodes.map((n) => (
            <li key={n.n} className={`hubt__node${n.wide ? " hubt__node--wide" : ""}`}>
              <Link href={n.href} className="hubt__link">
                <span className="hubt__meta mono">
                  <span className="hubt__dot" style={{ background: `var(--${n.tone})` }} aria-hidden="true" />
                  Node/{n.n}
                  <span className="hubt__arrow" style={{ color: `var(--${n.tone})` }} aria-hidden="true">
                    ↗
                  </span>
                </span>
                <span className="display hubt__name">{n.title}</span>
                <span className="hubt__text">{n.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
