"use client";

import Link from "next/link";
import { useRef } from "react";
import { axes } from "@/content/home";
import { PixelIcon } from "../PixelIcon";
import { gsap, SplitText, useGSAP, MQ } from "@/lib/motion/gsap";

/** § Eixos de atuação. M05: frase revela palavra a palavra com o scroll; pixels dos ícones surgem. */
export function Axes() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const split = SplitText.create(".axes__statement", { type: "words", aria: "none" });
        gsap.from(split.words, {
          opacity: 0.15,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: ".axes__statement", start: "top 75%", end: "bottom 55%", scrub: true },
        });
        gsap.from(".axes__rule", {
          scaleX: 0,
          transformOrigin: "left",
          duration: 1.2,
          scrollTrigger: { trigger: ".axes__list", start: "top 85%", once: true },
        });
        gsap.utils.toArray<HTMLElement>(".axes__item").forEach((item, i) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: ".axes__list", start: "top 80%", once: true } });
          tl.from(item.querySelectorAll(".pixel-icon__px"), {
            scale: 0,
            transformOrigin: "50% 50%",
            duration: 0.4,
            ease: "back.out(2)",
            stagger: { each: 0.012, from: "random" },
            delay: i * 0.08,
          }).from(item.querySelectorAll(".axes__title, .axes__text, .axes__more"), { y: 16, opacity: 0, duration: 0.6, stagger: 0.06 }, 0.15);
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="eixos" className="axes gridlines" aria-labelledby="axes-title">
      <div className="wrap">
        <p className="eyebrow">
          <span className="eyebrow__index">{axes.index}</span>
          <span>{axes.label}</span>
        </p>
        <h2 id="axes-title" className="display axes__statement">
          {axes.statement.map(([t, tone]) => (
            <span key={t} className={`tone-${tone}`}>
              {t}
            </span>
          ))}
        </h2>
        <hr className="axes__rule" />
        <ul className="axes__list">
          {axes.items.map((it) => (
            <li key={it.n} className="axes__item">
              <div className="axes__head">
                <PixelIcon name={it.icon} />
                <span className="axes__n mono" aria-hidden="true">
                  {it.n}
                </span>
              </div>
              <h3 className="axes__title mono">{it.title}</h3>
              <p className="axes__text">{it.text}</p>
              <Link className="link-mono axes__more" href="/instituto#missao">
                Saiba mais <span className="sr-only">sobre {it.title}</span> <span aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
