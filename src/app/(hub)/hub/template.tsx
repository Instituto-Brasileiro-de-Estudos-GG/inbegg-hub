"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";

/** H01 · troca de módulo: o conteúdo entra 12 px abaixo e sobe em fade (0,35 s, expo.out), sem recarregar a sidebar. */
export default function HubTemplate({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(ref.current, { y: 12, opacity: 0, duration: 0.35, ease: "expo.out", clearProps: "transform" });
      });
      mm.add(MQ.reduced, () => {
        gsap.from(ref.current, { opacity: 0, duration: 0.2, ease: "none" });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return <div ref={ref}>{children}</div>;
}
