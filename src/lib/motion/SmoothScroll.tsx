"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, motionAllowed } from "./gsap";
import { setLenis } from "./scroll";

/** Lenis só no site institucional e só sem "reduzir movimento". */
export function SmoothScroll() {
  useEffect(() => {
    if (!motionAllowed()) return;
    const lenis = new Lenis({ duration: 1.1, anchors: { offset: -80 } });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      setLenis(null);
      lenis.destroy();
    };
  }, []);
  return null;
}
