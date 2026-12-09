"use client";

import { useEffect, useState } from "react";
import { motionAllowed } from "@/lib/motion/gsap";

/**
 * Botão "Animações". Começa seguindo o "reduzir movimento" do sistema (WCAG 2.3.3)
 * e deixa o visitante escolher. A escolha fica em localStorage e a página recarrega
 * para montar (ou desmontar) as timelines do zero.
 */
export function MotionToggle() {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => setOn(motionAllowed()), []);

  const toggle = () => {
    const next = on ? "reduced" : "full";
    try {
      localStorage.setItem("inbegg-motion", next);
    } catch {
      /* navegação privada */
    }
    document.documentElement.setAttribute("data-motion", next);
    window.location.reload();
  };

  return (
    <button type="button" className="motion-toggle" aria-pressed={on ?? undefined} onClick={toggle}>
      <span className="motion-toggle__label">Animações</span>{" "}
      <span className="motion-toggle__state">{on === false ? "Off" : "On"}</span>
    </button>
  );
}
