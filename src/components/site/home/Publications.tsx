"use client";

import Link from "next/link";
import { useRef } from "react";
import { publications as p } from "@/content/home";
import { gsap, ScrollTrigger, useGSAP, MQ } from "@/lib/motion/gsap";

function Cover({ kind }: { kind: string }) {
  if (kind === "bars")
    return (
      <svg viewBox="0 0 240 150" aria-hidden="true" className="pub-cover">
        {Array.from({ length: 9 }).map((_, c) =>
          Array.from({ length: 2 + c }).map((__, r) => (
            <rect key={`${c}-${r}`} x={20 + c * 22} y={130 - r * 11} width="18" height="8" className={c === 8 ? "fill-accent" : "fill-muted"} opacity={c === 8 ? 1 : 0.35 + c * 0.07} />
          )),
        )}
        <rect x="0" y="48" width="240" height="1" className="fill-accent" opacity="0.6" />
      </svg>
    );
  if (kind === "fx")
    return (
      <svg viewBox="0 0 240 150" aria-hidden="true" className="pub-cover">
        {Array.from({ length: 60 }).map((_, i) => (
          <rect key={i} x={10 + (i % 12) * 20} y={14 + Math.floor(i / 12) * 28} width="2" height="2" className="fill-muted" opacity="0.5" />
        ))}
        <text x="120" y="92" textAnchor="middle" className="pub-cover__fx">
          US$→R$
        </text>
        <rect x="0" y="96" width="240" height="1" className="fill-accent" opacity="0.6" />
      </svg>
    );
  if (kind === "blocked")
    return (
      <svg viewBox="0 0 240 150" aria-hidden="true" className="pub-cover">
        <rect x="0" y="22" width="240" height="1" className="fill-accent" opacity="0.6" />
        <rect x="14" y="12" width="48" height="14" className="fill-down" />
        <text x="38" y="22" textAnchor="middle" className="pub-cover__tag">BLOQUEADO</text>
        <path d="M120 18 150 35V70L120 87 90 70V35Z" className="stroke-accent" fill="none" strokeDasharray="4 4" />
        <path d="M128 70 146 80 128 90 110 80Z" className="fill-down" />
        <path d="M110 80 128 90V110L110 100Z" className="fill-down-dark" />
        <path d="M128 90 146 80V100L128 110Z" className="fill-down-darker" />
      </svg>
    );
  return (
    <svg viewBox="0 0 240 150" aria-hidden="true" className="pub-cover">
      {Array.from({ length: 40 }).map((_, i) => (
        <rect key={i} x={12 + (i % 8) * 28} y={12 + Math.floor(i / 8) * 26} width="22" height="20" className={i === 21 ? "fill-highlight" : "fill-surface"} strokeWidth="1" stroke="currentColor" strokeOpacity="0.5" />
      ))}
      <rect x="0" y="92" width="240" height="1" className="fill-accent" opacity="0.6" />
    </svg>
  );
}

/** § Publicações recentes. M07: cards sobem em cascata; hover levanta o card (CSS). */
export function Publications() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.set(".pub", { y: 60, opacity: 0 });
        ScrollTrigger.batch(".pub", {
          start: "top 88%",
          once: true,
          onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: "expo.out" }),
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="publicacoes" className="pubs gridlines" aria-labelledby="pubs-title">
      <div className="wrap">
        <div className="pubs__head">
          <h2 id="pubs-title" className="eyebrow">
            <span className="eyebrow__index">{p.index}</span>
            <span>{p.label}</span>
          </h2>
          <Link className="link-mono" href={p.all.href}>
            {p.all.label} <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <ul className="pubs__list">
          {p.items.map((it) => (
            <li key={it.title} className="pub">
              <article className="pub__card">
                <div className="pub__cover">
                  <Cover kind={it.cover} />
                </div>
                <div className="pub__body">
                  <p className="pub__meta mono">
                    <span className="tone-accent">{it.type}</span>
                    {"dateTime" in it && it.dateTime ? <time dateTime={it.dateTime}>{it.meta}</time> : <span>{it.meta}</span>}
                  </p>
                  <h3 className="pub__title">
                    <Link href="/publicacoes" className="pub__link">
                      {it.title}
                    </Link>
                  </h3>
                  <p className="pub__foot mono">
                    {it.author}
                    <span className="pub__arrow" aria-hidden="true">
                      ↗
                    </span>
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
