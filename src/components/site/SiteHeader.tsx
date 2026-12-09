"use client";

import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { MotionToggle } from "@/components/ui/MotionToggle";
import { Clock } from "./Clock";
import { nav } from "@/content/home";
import { gsap, ScrollTrigger, useGSAP, MQ } from "@/lib/motion/gsap";

/** M01 · Header: some ao rolar para baixo, volta ao subir; borda aparece após 80px. */
export function SiteHeader() {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  // Páginas com subnav fixo (Instituto, I02) mantêm o header visível: o subnav fica preso logo abaixo dele.
  const keepVisible = useRef(false);
  keepVisible.current = pathname === "/instituto";

  useGSAP(
    () => {
      const el = ref.current!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const show = gsap.quickTo(el, "yPercent", { duration: 0.35, ease: "power3.out" });
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            el.dataset.scrolled = String(self.scroll() > 80);
            if (keepVisible.current || el.contains(document.activeElement)) return show(0); // nunca esconder com foco dentro
            show(self.direction === 1 && self.scroll() > 240 ? -100 : 0);
          },
        });
      });
      mm.add(MQ.reduced, () => {
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => (el.dataset.scrolled = String(self.scroll() > 80)),
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  // menu mobile: Esc fecha e devolve o foco ao botão
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtn.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const isCurrent = (href: string) => (href.startsWith("/#") ? false : pathname === href);

  return (
    <header ref={ref} className="site-header" data-scrolled="false" data-menu={menuOpen}>
      <div className="site-header__inner">
        <Link href="/" className="site-header__logo" aria-label="InBEGG, página inicial">
          <Logo />
        </Link>
        <nav aria-label="Principal" className="site-nav" id="menu-principal">
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="site-nav__link"
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Clock />
        <MotionToggle />
        <ThemeToggle />
        <Link href="/hub/observatorio" className="btn btn--primary site-header__hub">
          Hub multipolar <span className="btn__arrow" aria-hidden="true">↗</span>
        </Link>
        <button
          ref={menuBtn}
          type="button"
          className="site-header__menu"
          aria-expanded={menuOpen}
          aria-controls="menu-principal"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span className="sr-only">{menuOpen ? "Fechar menu" : "Abrir menu"}</span>
          <span aria-hidden="true" className="site-header__burger" />
        </button>
      </div>
    </header>
  );
}
