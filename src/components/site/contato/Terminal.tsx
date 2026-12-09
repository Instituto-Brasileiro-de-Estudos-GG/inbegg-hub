"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP, MQ, motionAllowed } from "@/lib/motion/gsap";

type Props = { subject: string; to: string; sla: string; progress: number; title: string };

/**
 * ART · Terminal de roteamento (sempre escuro). C01: digita linha a linha e o cursor pisca.
 * Ao trocar o assunto, ASSUNTO e DESTINO embaralham para o novo valor.
 * A barra mostra quanto do formulário já está preenchido.
 * Para leitor de tela, um resumo em texto (aria-live) substitui o desenho.
 */
export function Terminal({ subject, to, sla, progress, title }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".term__line", { opacity: 0, duration: 0.01, stagger: 0.28, delay: 0.5 });
        gsap.from(".term__line", { x: -6, duration: 0.3, stagger: 0.28, delay: 0.5, ease: "power2.out" });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // embaralha ASSUNTO e DESTINO quando o assunto muda (não na primeira renderização)
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!motionAllowed()) return;
    const els = root.current?.querySelectorAll<HTMLElement>("[data-scramble]");
    els?.forEach((el) => {
      gsap.to(el, { duration: 0.6, scrambleText: { text: el.dataset.scramble ?? "", chars: "upperCase", speed: 0.8 } });
    });
  }, [subject, to]);

  const filled = Math.round(progress * 10);
  const bar = "■".repeat(filled) + "□".repeat(10 - filled);
  const pct = Math.round(progress * 100);

  return (
    <div ref={root} className="term">
      <div className="term__bar" aria-hidden="true">
        <span className="term__dot term__dot--r" />
        <span className="term__dot term__dot--y" />
        <span className="term__dot term__dot--g" />
        <span className="term__title">{title}</span>
      </div>
      <div className="term__body" aria-hidden="true">
        <p className="term__line">{"> inbegg.contato --rotear"}</p>
        <p className="term__line">
          {"  "}
          <span className="term__hl">
            [{bar}] {String(pct).padStart(3, " ")}%
          </span>
        </p>
        <p className="term__line">
          {"  ASSUNTO_   "}
          <span data-scramble={subject.toUpperCase()}>{subject.toUpperCase()}</span>
        </p>
        <p className="term__line">
          {"  DESTINO_   "}
          <span data-scramble={to}>{to}</span>
        </p>
        <p className="term__line">{`  META_      RESPOSTA EM ${sla.toUpperCase()}`}</p>
        <p className="term__line term__hl">
          {pct === 100 ? "> pronto para enviar" : "> aguardando mensagem"}
          <span className="term__cursor">_</span>
        </p>
      </div>
      <p className="sr-only" aria-live="polite">
        Assunto: {subject}. A mensagem vai para {to}. Meta de resposta: {sla}.
      </p>
    </div>
  );
}
