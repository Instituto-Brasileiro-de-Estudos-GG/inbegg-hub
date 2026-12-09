"use client";

import Link from "next/link";
import { useRef } from "react";
import data from "@/content/instituto.json";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";

/**
 * I06 · Transparência. 30% em count-up; os segmentos da barra de receita crescem em scaleX
 * na ordem 50 · 25 · 15 · 10. Documentos: no hover, a seta gira e o status embaralha.
 * A barra é decorativa; a lista logo abaixo é o equivalente em texto.
 */
export function Transparency() {
  const root = useRef<HTMLElement>(null);
  const t = data.transparency;

  useGSAP(
    (_, contextSafe) => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const el = root.current!.querySelector<HTMLElement>(".transp__cap-num")!;
        const state = { v: 0 };
        el.textContent = "0";
        gsap.to(state, {
          v: t.cap.value,
          duration: 1.4,
          ease: "power3.out",
          snap: { v: 1 },
          onUpdate: () => (el.textContent = String(state.v)),
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
        gsap.from(".transp__seg", {
          scaleX: 0,
          transformOrigin: "left",
          duration: 0.7,
          ease: "power3.inOut",
          stagger: 0.25,
          scrollTrigger: { trigger: ".transp__bar", start: "top 85%", once: true },
        });
        gsap.from(".transp__rule-item, .transp__rev-item, .transp__doc", {
          y: 16,
          opacity: 0,
          duration: 0.7,
          stagger: 0.04,
          scrollTrigger: { trigger: ".transp__grid", start: "top 80%", once: true },
        });
      });
      mm.add(`${MQ.motion} and ${MQ.finePointer}`, () => {
        const offs = gsap.utils.toArray<HTMLElement>(".transp__doc").map((row) => {
          const arrow = row.querySelector(".transp__arrow");
          const status = row.querySelector<HTMLElement>(".transp__status")!;
          const text = status.textContent ?? "";
          const enter = contextSafe!(() => {
            if (arrow) gsap.to(arrow, { rotation: 45, duration: 0.3, ease: "power3.out" });
            gsap.to(status, { duration: 0.5, scrambleText: { text, chars: "upperCase", speed: 0.8 } });
          });
          const leave = contextSafe!(() => arrow && gsap.to(arrow, { rotation: 0, duration: 0.3 }));
          row.addEventListener("pointerenter", enter);
          row.addEventListener("pointerleave", leave);
          return () => {
            row.removeEventListener("pointerenter", enter);
            row.removeEventListener("pointerleave", leave);
          };
        });
        return () => offs.forEach((f) => f());
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="transparencia" className="isec transp" aria-labelledby="transparencia-title" data-section>
      <div className="wrap">
        <p className="eyebrow">
          <span className="eyebrow__index">{t.index}</span>
          <span>{t.label}</span>
        </p>
        <h2 id="transparencia-title" className="display isec__title">
          {t.title}
        </h2>
        <div className="transp__grid">
          <div>
            <p className="display transp__cap">
              <span className="transp__cap-num" aria-hidden="true">
                {t.cap.value}
              </span>
              <span aria-hidden="true">%</span>
              <span className="sr-only">{t.cap.value}%</span>
            </p>
            <p className="mono transp__cap-label">{t.cap.label}</p>
            <ol className="transp__rules">
              {t.rules.map((r, i) => (
                <li key={r} className="transp__rule-item">
                  <span className="mono transp__n" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{r}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="mono transp__h3" id="receita-title">
              {t.revenue.label}
            </h3>
            <div className="transp__bar" aria-hidden="true">
              {t.revenue.items.map((it) => (
                <span key={it.label} className={`transp__seg tone-bg--${it.color}`} style={{ flexGrow: it.pct }} />
              ))}
            </div>
            <ul className="transp__rev" aria-labelledby="receita-title">
              {t.revenue.items.map((it) => (
                <li key={it.label} className="transp__rev-item">
                  <span className={`transp__swatch tone-bg--${it.color}`} aria-hidden="true" />
                  <span className="mono transp__pct">{it.pct}%</span>
                  <span>{it.label}</span>
                </li>
              ))}
            </ul>
            <p className="transp__note">{t.revenue.note}</p>
          </div>
          <div>
            <h3 className="mono transp__h3">{t.docs.label}</h3>
            <ul className="transp__docs">
              {t.docs.items.map((d) =>
                d.href ? (
                  <li key={d.title}>
                    <Link href={d.href} className="transp__doc transp__doc--link">
                      <span className="transp__doc-title">{d.title}</span>
                      <span className="mono transp__status-wrap">
                        <span className="transp__status">{d.status}</span>{" "}
                        <span className="transp__arrow" aria-hidden="true">
                          ↗
                        </span>
                      </span>
                    </Link>
                  </li>
                ) : (
                  <li key={d.title} className="transp__doc">
                    <span className="transp__doc-title">{d.title}</span>
                    <span className="mono transp__status-wrap">
                      <span className="sr-only">Previsto para </span>
                      <span className="transp__status">{d.status}</span>
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
