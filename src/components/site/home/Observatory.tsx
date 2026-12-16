"use client";

import Link from "next/link";
import { useRef } from "react";
import { observatory as o } from "@/content/home";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";

const BARS = [14, 16, 19, 22, 25, 28, 31, 35, 39, 44]; // minigráfico decorativo do card de mercado

/**
 * § Observatório (pílula). M06: cards entram em cascata, números contam uma vez,
 * barras crescem (scaleY) e as faixas da calculadora crescem (scaleX).
 * Leitores de tela leem o valor final (sr-only); o número animado é aria-hidden.
 */
export function Observatory() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const st = { trigger: ".obs__grid", start: "top 78%", once: true };
        const tl = gsap.timeline({ scrollTrigger: st });
        tl.from(".obs__card", { y: 40, opacity: 0, duration: 0.9, stagger: 0.08 })
          .from(".obs__bar", { scaleY: 0, transformOrigin: "bottom", duration: 0.8, stagger: 0.04 }, 0.3)
          .from(".obs__share-fill", { scaleX: 0, transformOrigin: "left", duration: 1 }, 0.3)
          .from(".obs__dim-bar", { scaleX: 0, transformOrigin: "left", duration: 0.9, stagger: 0.08 }, 0.4)
          .from(".obs__split-seg", { scaleX: 0, transformOrigin: "left", duration: 0.7, stagger: 0.1, ease: "power3.out" }, 0.5);

        root.current!.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
          const nums = el.dataset.count!.split("|").map(Number);
          const decimals = Number(el.dataset.decimals ?? 0);
          const tpl = el.dataset.tpl!; // ex.: "US$ {0} bi"
          const fmt = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
          const state = nums.map(() => 0);
          const render = () => (el.textContent = tpl.replace(/\{(\d)\}/g, (_, i) => fmt.format(state[Number(i)])));
          render();
          gsap.to(state, {
            ...Object.fromEntries(nums.map((n, i) => [i, n])),
            duration: 1.6,
            ease: "power3.out",
            onUpdate: render,
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const [k1, k2, k3, k4] = o.kpis;

  return (
    <section ref={root} id="observatorio" className="obs gridlines" aria-labelledby="obs-title">
      <div className="wrap obs__layout">
        <div className="obs__intro">
          <p className="eyebrow">
            <span className="eyebrow__index">{o.index}</span>
            <span>{o.label}</span>
          </p>
          <h2 id="obs-title" className="display obs__title">
            {o.title.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </h2>
          <p className="obs__lead">{o.lead}</p>
          <Link className="btn btn--primary" href={o.cta.href}>
            {o.cta.label} <span className="btn__arrow" aria-hidden="true">↗</span>
          </Link>
          <p className="obs__sources mono">{o.sources}</p>
        </div>

        <div className="obs__grid">
          <article className="obs__card obs__card--wide">
            <h3 className="obs__label mono">{k1.label}</h3>
            <p className="obs__value display">
              <span aria-hidden="true" data-count="213.9" data-decimals="1" data-tpl="US$ {0} BI">
                {k1.value}
              </span>
              <span className="sr-only">{k1.value}</span>
            </p>
            <p className="obs__note">{k1.note}</p>
            <div className="obs__bars" aria-hidden="true">
              {BARS.map((h, i) => (
                <span key={i} className={`obs__bar${i === BARS.length - 1 ? " obs__bar--now" : ""}`} style={{ height: h }} />
              ))}
            </div>
          </article>

          <article className="obs__card obs__card--wide">
            <h3 className="obs__label mono">{k2.label}</h3>
            <p className="obs__value display tone-accent">
              <span aria-hidden="true" data-count="52" data-tpl="{0}%">
                {k2.value}
              </span>
              <span className="sr-only">{k2.value}</span>
            </p>
            <p className="obs__note">{k2.note}</p>
            <div className="obs__share" aria-hidden="true">
              <span className="obs__share-fill" style={{ width: "52%" }} />
            </div>
          </article>

          <article className="obs__card">
            <h3 className="obs__label mono">{k3.label}</h3>
            <p className="obs__value display">
              <span aria-hidden="true" data-count="1680" data-tpl="~{0}">
                {k3.value}
              </span>
              <span className="sr-only">cerca de 1.680</span>
            </p>
            <p className="obs__note">{k3.note}</p>
          </article>

          <article className="obs__card">
            <h3 className="obs__label mono">{k4.label}</h3>
            <p className="obs__value display tone-up">
              <span aria-hidden="true" data-count="25|7" data-tpl="{0}% vs {1}%">
                {k4.value}
              </span>
              <span className="sr-only">25% contra 7%</span>
            </p>
            <p className="obs__note">{k4.note}</p>
          </article>

          <article className="obs__card">
            <h3 className="obs__label mono">{o.index_.label}</h3>
            <p className="obs__version mono">{o.index_.version}</p>
            <ul className="obs__dims">
              {o.index_.dims.map((d) => (
                <li key={d.label}>
                  <span className="mono">{d.label}</span>
                  <span className="obs__dim-bar" style={{ background: `var(--${d.tone})` }} aria-hidden="true" />
                </li>
              ))}
            </ul>
          </article>

          <article className="obs__calc" data-theme="light">
            <div className="obs__calc-head">
              <h3 className="obs__label mono">{o.calculator.label}</h3>
              <p className="obs__badge mono">{o.calculator.badge}</p>
            </div>
            <p className="display obs__calc-title">{o.calculator.title}</p>
            <div className="obs__calc-body">
              <div className="obs__calc-input">
                <span className="mono">{o.calculator.revenueLabel}</span>
                <span className="obs__calc-revenue">{o.calculator.revenue}</span>
              </div>
              <div className="obs__split">
                <div className="obs__split-bar" aria-hidden="true">
                  {o.calculator.split.map((s) => (
                    <span key={s.label} className="obs__split-seg" style={{ flexGrow: s.pct, background: `var(--${s.tone})` }} />
                  ))}
                </div>
                <ul className="obs__split-legend">
                  {o.calculator.split.map((s) => (
                    <li key={s.label} style={{ flexGrow: s.pct }} className="mono">
                      {s.label}
                      <br />
                      {s.pct}%
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="obs__calc-note">{o.calculator.disclaimer}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
