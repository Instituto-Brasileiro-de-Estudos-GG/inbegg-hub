"use client";

import type Lenis from "lenis";
import { motionAllowed } from "./gsap";

// Instância do Lenis (só existe quando o movimento está liberado).
let current: Lenis | null = null;
export function setLenis(l: Lenis | null) {
  current = l;
}

/** Altura do que fica preso no topo: header + subnav (medidos no DOM). */
export function stickyOffset(): number {
  const header = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 80;
  const subnav = document.querySelector<HTMLElement>(".subnav")?.offsetHeight ?? 0;
  return header + subnav;
}

/**
 * Rola até um elemento descontando o header (e o subnav, se houver).
 * Com movimento: Lenis em 0,8 s. Em reduced motion: salto instantâneo.
 * Depois move o foco para o destino, para leitor de tela e teclado.
 */
export function scrollToTarget(target: HTMLElement) {
  const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - stickyOffset());
  const focus = () => {
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  };
  if (current && motionAllowed()) {
    current.scrollTo(y, { duration: 0.8, onComplete: focus });
  } else {
    window.scrollTo({ top: y, behavior: "auto" });
    focus();
  }
}
