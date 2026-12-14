"use client";

// Registro único dos plugins GSAP usados no site (todos gratuitos desde a 3.13).
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { Flip } from "gsap/Flip";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, Flip, MotionPathPlugin, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 1 });
}

/**
 * Preferência de movimento: o visitante pode sobrepor o "reduzir movimento" do sistema
 * pelo botão Animações (fica em <html data-motion="full|reduced">). Sem escolha, vale o sistema.
 */
export type MotionPref = "full" | "reduced" | "system";
export function motionPref(): MotionPref {
  if (typeof document === "undefined") return "system";
  const m = document.documentElement.dataset.motion;
  return m === "full" || m === "reduced" ? m : "system";
}
export function motionAllowed(): boolean {
  const p = motionPref();
  if (p !== "system") return p === "full";
  return window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
}

const ALWAYS = "(min-width: 0px)";
const NEVER = "not all";

/** Media queries usadas em todas as timelines (SPEC §10). motion/reduced respeitam a escolha do visitante. */
export const MQ = {
  get motion() {
    const p = motionPref();
    return p === "full" ? ALWAYS : p === "reduced" ? NEVER : "(prefers-reduced-motion: no-preference)";
  },
  get reduced() {
    const p = motionPref();
    return p === "full" ? NEVER : p === "reduced" ? ALWAYS : "(prefers-reduced-motion: reduce)";
  },
  finePointer: "(hover: hover) and (pointer: fine)",
  desktop: "(min-width: 1024px)",
};

export { gsap, ScrollTrigger, SplitText, Flip, MotionPathPlugin, useGSAP };
