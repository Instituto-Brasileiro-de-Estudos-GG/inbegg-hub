"use client";

import { useRef } from "react";
import data from "@/content/instituto.json";
import { gsap, useGSAP, MQ, SplitText } from "@/lib/motion/gsap";
import { PageRail, Breadcrumb } from "../PageIntro";
import { CouncilOrbit } from "./CouncilOrbit";

/**
 * I01 · Hero do Instituto. Título em SplitText (chars) sobe com máscara, stagger 0,03.
 * Núcleo de voxels monta a partir do centro; a órbita tracejada gira devagar (60 s)
 * e as 8 cadeiras acendem em sequência. Tag amarela com ScrambleText.
 */
export function InstitutoHero() {
  const root = useRef<HTMLElement>(null);
  const h = data.hero;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const split = SplitText.create(".ihero__title", { type: "chars", mask: "chars" });
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from(split.chars, { yPercent: 110, duration: 1.1, stagger: 0.03 })
          .from(".ihero__kicker, .ihero__lead", { y: 16, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.35)
          .from(
            ".orbit-art__vx",
            { scale: 0, opacity: 0, transformOrigin: "50% 50%", duration: 0.9, stagger: { each: 0.05, from: "center" } },
            0.2,
          )
          .from(".orbit-art__outer, .orbit-art__inner, .ihero__hud", { opacity: 0, duration: 0.8 }, 0.3)
          .from(".orbit-art__seat", { opacity: 0.15, duration: 0.4, stagger: 0.12, ease: "power2.out" }, 0.7);
        document.querySelectorAll<HTMLElement>(".ihero__tag-v").forEach((el, i) => {
          tl.from(el, { duration: 0.9, scrambleText: { text: el.textContent ?? "", chars: "upperCase", speed: 0.6 } }, 1 + i * 0.12);
        });
        gsap.to(".orbit-art__outer", { rotation: 360, svgOrigin: "260 260", duration: 60, ease: "none", repeat: -1 });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="ihero gridlines" aria-labelledby="ihero-title">
      <PageRail text={data.rail} />
      <div className="wrap ihero__grid">
        <div className="ihero__copy">
          <Breadcrumb current="O Instituto" />
          <p className="eyebrow ihero__index">
            <span className="eyebrow__index">{h.index}</span>
          </p>
          <h1 id="ihero-title" className="display ihero__title">
            {h.title}
          </h1>
          <p className="mono ihero__kicker">{h.kicker}</p>
          <p className="ihero__lead">{h.lead}</p>
        </div>
        <div className="ihero__art">
          <p className="mono ihero__hud" aria-hidden="true">
            {h.hud}
          </p>
          <CouncilOrbit />
          <dl className="mono ihero__tag">
            {h.tag.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd className="ihero__tag-v">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
