"use client";

import Link from "next/link";
import { useRef } from "react";
import { hero } from "@/content/home";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";
import { HeroArt } from "./HeroArt";

/**
 * Hero (Figma 18:2752).
 * M02 · entrada: linhas do título sobem com máscara, kicker com ScrambleText,
 *       voxels montam de posições aleatórias.
 * M03 · scroll: seção presa por 60% da tela; o cubo se abre um pouco, o anel gira
 *       e o contador vai de 37% a 100%.
 * Hover: voxels perto do cursor se afastam alguns pixels e voltam (só mouse fino).
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const art = useRef<SVGSVGElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const svg = art.current!;
      const voxels = gsap.utils.toArray<SVGGElement>(".vx", svg);
      const mm = gsap.matchMedia();

      // ---------- M02 · entrada ----------
      mm.add(MQ.motion, () => {
        const kicker = root.current!.querySelector<HTMLElement>(".hero__kicker")!;
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from(".hero__line > span", { yPercent: 110, duration: 1.1, stagger: 0.08 })
          .from(
            kicker,
            { duration: 1.2, scrambleText: { text: kicker.textContent ?? "", chars: "upperCase", speed: 0.6 } },
            0.25,
          )
          .from([".hero__lead", ".hero__actions"], { y: 16, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.45)
          .from(
            voxels.map((v) => v.querySelector(".vx-scroll")),
            {
              y: () => gsap.utils.random(-140, 140),
              opacity: 0,
              duration: 1.2,
              stagger: { each: 0.006, from: "random" },
            },
            0.1,
          )
          .from(".hero-art__node, .hero-art__px, .hero-art__tick", { opacity: 0, duration: 0.6, stagger: 0.02 }, 0.6);
      });

      // ---------- M03 · scroll (desktop) ----------
      mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
        const cx = 320;
        const cy = 260;
        const counter = svg.querySelector<SVGTSpanElement>(".hud-render")!;
        const state = { pct: 37 };
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=60%",
            pin: true,
            scrub: 0.6,
          },
        });
        voxels.forEach((v) => {
          const dx = Number(v.dataset.cx) - cx;
          const dy = Number(v.dataset.cy) - cy;
          const len = Math.hypot(dx, dy) || 1;
          // abertura discreta: no máximo ~36px, proporcional à distância do centro
          const amt = Math.min(36, len * 0.22);
          tl.to(v.querySelector(".vx-scroll"), { x: (dx / len) * amt, y: (dy / len) * amt, ease: "none" }, 0);
        });
        tl.to(".hero-art__orbits", { rotation: 24, svgOrigin: "320 320", ease: "none" }, 0)
          .to(state, {
            pct: 100,
            ease: "none",
            onUpdate: () => (counter.textContent = String(Math.round(state.pct))),
          }, 0)
          .to(".hero__scroll-hint", { opacity: 0, ease: "none", duration: 0.2 }, 0);
      });

      // ---------- Hover: espalhar voxels perto do cursor ----------
      mm.add(`${MQ.motion} and ${MQ.finePointer}`, () => {
        const RADIUS = 110; // unidades da arte (640 de largura)
        const MAX = 12; // deslocamento máximo, discreto
        const items = voxels.map((v) => {
          const inner = v.querySelector<SVGGElement>(".vx-hover")!;
          const k = Number(v.getAttribute("transform")!.match(/scale\(([\d.]+)\)/)![1]);
          return {
            cx: Number(v.dataset.cx),
            cy: Number(v.dataset.cy),
            k,
            x: gsap.quickTo(inner, "x", { duration: 0.6, ease: "power3.out" }),
            y: gsap.quickTo(inner, "y", { duration: 0.6, ease: "power3.out" }),
          };
        });
        const pt = svg.createSVGPoint();
        let raf = 0;
        let last: PointerEvent | null = null;

        const apply = () => {
          raf = 0;
          if (!last) return;
          pt.x = last.clientX;
          pt.y = last.clientY;
          const ctm = svg.getScreenCTM();
          if (!ctm) return;
          const p = pt.matrixTransform(ctm.inverse());
          for (const it of items) {
            const dx = it.cx - p.x;
            const dy = it.cy - p.y;
            const d = Math.hypot(dx, dy);
            if (d < RADIUS) {
              const f = (1 - d / RADIUS) ** 2 * MAX;
              // o deslocamento é aplicado dentro do scale do voxel; compensamos para ficar em px da arte
              it.x(((dx / (d || 1)) * f) / it.k);
              it.y(((dy / (d || 1)) * f) / it.k);
            } else {
              it.x(0);
              it.y(0);
            }
          }
        };
        const onMove = contextSafe!((e: PointerEvent) => {
          last = e;
          if (!raf) raf = requestAnimationFrame(apply);
        });
        const onLeave = contextSafe!(() => {
          last = null;
          items.forEach((it) => {
            it.x(0);
            it.y(0);
          });
        });
        svg.addEventListener("pointermove", onMove);
        svg.addEventListener("pointerleave", onLeave);
        return () => {
          cancelAnimationFrame(raf);
          svg.removeEventListener("pointermove", onMove);
          svg.removeEventListener("pointerleave", onLeave);
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="hero gridlines" aria-labelledby="hero-title">
      <p className="hero__rail mono" aria-hidden="true">
        {hero.rail}
      </p>
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">
            <span className="eyebrow__index">{hero.index}</span>
          </p>
          <h1 id="hero-title" className="display hero__title">
            {hero.title.map((line) => (
              <span key={line} className="hero__line line-mask">
                <span>{line}</span>
              </span>
            ))}
          </h1>
          <p className="hero__kicker mono">{hero.kicker}</p>
          <p className="hero__lead">{hero.lead}</p>
          <div className="hero__actions">
            <Link className="btn btn--primary" href={hero.primary.href}>
              {hero.primary.label} <span className="btn__arrow" aria-hidden="true">↗</span>
            </Link>
            <Link className="btn btn--ghost" href={hero.secondary.href} scroll={false} aria-haspopup="dialog">
              {hero.secondary.label} <span className="btn__arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className="hero__art">
          <HeroArt ref={art} />
          <p className="hero__scroll-hint mono" aria-hidden="true">
            {"//Scroll ↓"}
          </p>
        </div>
      </div>
    </section>
  );
}
