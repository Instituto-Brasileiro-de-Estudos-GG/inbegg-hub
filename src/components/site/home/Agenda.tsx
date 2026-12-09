"use client";

import Link from "next/link";
import { useRef } from "react";
import { agenda as a } from "@/content/home";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";

/** § Agenda. M08: linhas entram da esquerda; hover inverte o fundo (CSS). */
export function Agenda() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".agenda__row", {
          x: -32,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          scrollTrigger: { trigger: ".agenda__list", start: "top 80%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="seminarios" className="agenda gridlines" aria-labelledby="agenda-title">
      <div className="wrap">
        <p className="eyebrow">
          <span className="eyebrow__index">{a.index}</span>
          <span>{a.label}</span>
        </p>
        <h2 id="agenda-title" className="display agenda__title">
          {a.title}
        </h2>
        <ul className="agenda__list">
          {a.items.map((it) => (
            <li key={it.title} className="agenda__row">
              <p className="agenda__date display">
                <time dateTime={it.date}>{it.date}</time>
              </p>
              <div className="agenda__info">
                <h3 className="agenda__name">
                  <Link href="/hub/simposios" className="agenda__link">
                    {it.title}
                  </Link>
                </h3>
                <p className="agenda__meta mono">{it.meta}</p>
              </div>
              <span className="agenda__cta mono" aria-hidden="true">
                Inscrever-se
              </span>
              <span className="agenda__arrow" aria-hidden="true">
                ↗
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
