"use client";

import Link from "next/link";
import { useRef } from "react";
import { about } from "@/content/home";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";

/** § Sobre o InBEGG. Entrada simples (fade + y). */
export function About() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".about__reveal", {
          y: 24,
          opacity: 0,
          duration: 0.9,
          stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="sobre" className="about gridlines" aria-labelledby="about-title">
      <div className="wrap about__layout">
        <div>
          <p className="eyebrow about__reveal">
            <span className="eyebrow__index">{about.index}</span>
            <span>{about.label}</span>
          </p>
          <h2 id="about-title" className="about__statement about__reveal">
            {about.statement}
          </h2>
          <p className="about__lead about__reveal">{about.lead}</p>
          <Link className="btn btn--ghost about__reveal" href={about.cta.href}>
            {about.cta.label} <span className="btn__arrow" aria-hidden="true">↗</span>
          </Link>
        </div>
        <div>
          <ul className="about__principles">
            {about.principles.map((pr) => (
              <li key={pr.n} className="about__principle about__reveal">
                <span className="about__n mono" aria-hidden="true">
                  {pr.n}
                </span>
                <div>
                  <h3 className="mono about__ptitle">{pr.title}</h3>
                  <p className="about__ptext">{pr.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <ul className="about__links about__reveal">
            {about.links.map((l) => (
              <li key={l.label}>
                {l.href ? (
                  <Link className="link-mono" href={l.href}>
                    {l.label} <span aria-hidden="true">↗</span>
                  </Link>
                ) : (
                  <span className="link-mono about__soon">
                    {l.label} <span className="about__soon-tag">em {l.soon}</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
