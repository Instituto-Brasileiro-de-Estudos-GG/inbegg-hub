"use client";

import { useRef, useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { manifesto } from "@/content/manifesto";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";

/**
 * Manifesto em popup sobre o hero (?modal=manifesto). O texto sobe como créditos de TV.
 * WCAG 2.2.2: movimento com mais de 5 s tem botão de pausar; Esc fecha (Dialog).
 * Reduced motion: sem rolagem automática, o texto fica parado e rola pela barra.
 */
export function ManifestoDialog() {
  return (
    <Dialog name="manifesto" labelledBy="manifesto-title" className="dialog--manifesto">
      <ManifestoCredits />
    </Dialog>
  );
}

function ManifestoCredits() {
  const root = useRef<HTMLDivElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  const [paused, setPaused] = useState(false);
  const [animated, setAnimated] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        setAnimated(true);
        const view = root.current!.querySelector<HTMLElement>(".manifesto__view")!;
        const roll = root.current!.querySelector<HTMLElement>(".manifesto__roll")!;
        const dist = () => roll.offsetHeight + view.clientHeight;
        // O <dialog> só abre (showModal) depois que este efeito roda: até lá a caixa mede 0 e o
        // tween nasceria com duração zero. Por isso a rolagem começa quando a caixa ganha altura.
        const start = () => {
          if (tween.current || view.clientHeight === 0 || roll.offsetHeight === 0) return;
          // ~38 px/s: dá para ler com calma
          tween.current = gsap.fromTo(
            roll,
            { y: () => view.clientHeight },
            { y: () => -roll.offsetHeight, duration: () => dist() / 38, ease: "none", repeat: -1, invalidateOnRefresh: true },
          );
        };
        const ro = new ResizeObserver(start);
        ro.observe(view);
        ro.observe(roll);
        start();
        return () => {
          ro.disconnect();
          tween.current?.kill();
          tween.current = null;
          setAnimated(false);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const toggle = () => {
    const t = tween.current;
    if (!t) return;
    if (t.paused()) t.resume();
    else t.pause();
    setPaused(t.paused());
  };
  const restart = () => {
    tween.current?.restart();
    setPaused(false);
  };

  return (
    <div ref={root} className="manifesto">
      <p className="mono manifesto__kicker">{manifesto.kicker}</p>
      <h2 id="manifesto-title" className="display manifesto__title">
        {manifesto.title}
      </h2>
      <div className={`manifesto__view ${animated ? "is-animated" : ""}`} tabIndex={animated ? -1 : 0} aria-label="Texto do manifesto">
        <div className="manifesto__roll">
          {manifesto.paragraphs.map((p, i) => (
            <p key={i} className={i === manifesto.paragraphs.length - 1 ? "manifesto__end display" : undefined}>
              {p}
            </p>
          ))}
          <p className="mono manifesto__sig">{manifesto.signature}</p>
        </div>
      </div>
      {animated && (
        <div className="manifesto__controls">
          <button type="button" className="btn btn--outline manifesto__toggle" onClick={toggle}>
            {paused ? "▶ Continuar" : "❚❚ Pausar"}
          </button>
          <button type="button" className="btn btn--ghost" onClick={restart}>
            Recomeçar
          </button>
        </div>
      )}
    </div>
  );
}
