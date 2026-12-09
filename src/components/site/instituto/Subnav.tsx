"use client";

import { useRef, useState } from "react";
import data from "@/content/instituto.json";
import { gsap, ScrollTrigger, useGSAP, MQ } from "@/lib/motion/gsap";
import { scrollToTarget } from "@/lib/motion/scroll";

/**
 * I02 · Subnav fixo. Fica preso abaixo do header depois do hero. O marcador amarelo
 * segue a seção ativa e a barra de progresso faz scrub com a página. Clique rola até
 * a seção descontando header + subnav. Em reduced motion: sem scrub (a barra avança
 * por seção) e a rolagem é instantânea.
 */
export function Subnav() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const items = data.subnav;

  useGSAP(
    () => {
      const sections = items.map((it) => document.getElementById(it.id)).filter(Boolean) as HTMLElement[];
      // seção ativa: vale com ou sem movimento (não é animação)
      sections.forEach((s) =>
        ScrollTrigger.create({
          trigger: s,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (self) => self.isActive && setActive(s.id),
          onLeaveBack: (self) => self.trigger === sections[0] && setActive(null),
        }),
      );

      const fill = root.current!.querySelector<HTMLElement>(".subnav__fill")!;
      const page = document.querySelector<HTMLElement>(".instituto")!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          fill,
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { trigger: page, start: "top top", end: "bottom bottom", scrub: true } },
        );
      });
      mm.add(MQ.reduced, () => {
        gsap.set(fill, { scaleX: 0 });
        sections.forEach((s, i) =>
          ScrollTrigger.create({
            trigger: s,
            start: "bottom 50%",
            onEnter: () => gsap.set(fill, { scaleX: (i + 1) / sections.length }),
            onLeaveBack: () => gsap.set(fill, { scaleX: i / sections.length }),
          }),
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <nav ref={root} className="subnav" aria-label="Seções do Instituto">
      <div className="wrap subnav__inner">
        <ul className="subnav__list">
          {items.map((it) => (
            <li key={it.id}>
              <a
                href={`#${it.id}`}
                className="mono subnav__link"
                aria-current={active === it.id ? "location" : undefined}
                onClick={(e) => {
                  const t = document.getElementById(it.id);
                  if (!t) return;
                  e.preventDefault();
                  e.stopPropagation(); // o Lenis também ouve âncoras; aqui o deslocamento inclui o subnav
                  history.replaceState(null, "", `#${it.id}`);
                  scrollToTarget(t);
                }}
              >
                <span className="subnav__n">{it.n}</span> {it.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="subnav__progress mono" aria-hidden="true">
          <span>Progresso da leitura</span>
          <span className="subnav__track">
            <span className="subnav__fill" />
          </span>
        </div>
      </div>
    </nav>
  );
}
