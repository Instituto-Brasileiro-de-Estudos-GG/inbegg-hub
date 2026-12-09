"use client";

import { useEffect, useId, useRef, useState } from "react";
import { gsap, motionAllowed } from "@/lib/motion/gsap";

type Props = {
  label: React.ReactNode;
  buttonClass?: string;
  panelClass?: string;
  /** "dialog" (não modal) ou "menu" (setas navegam entre itens role=menuitem) */
  kind?: "dialog" | "menu";
  title: string;
  children: (close: () => void) => React.ReactNode;
};

/** Popover ancorado (P02, P03): não modal, Esc fecha, clique fora fecha, o foco volta ao gatilho. */
export function Popover({ label, buttonClass = "", panelClass = "", kind = "dialog", title, children }: Props) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();

  const close = (focus = true) => {
    setOpen(false);
    if (focus) btn.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const p = panel.current!;
    if (motionAllowed()) gsap.fromTo(p, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.2, ease: "power3.out" });
    const items = () => [...p.querySelectorAll<HTMLElement>(kind === "menu" ? "[role=menuitem]" : "a[href], button")];
    (kind === "menu" ? items()[0] : p.querySelector<HTMLElement>("h2, input, button, a[href]"))?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      }
      if (kind === "menu" && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        const list = items();
        const i = list.indexOf(document.activeElement as HTMLElement);
        const next = e.key === "ArrowDown" ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
        list[next]?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!p.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, kind]);

  return (
    <div className="popover">
      <button
        ref={btn}
        type="button"
        className={buttonClass}
        aria-expanded={open}
        aria-haspopup={kind === "menu" ? "menu" : "dialog"}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        {label}
      </button>
      {open && (
        <div
          ref={panel}
          id={id}
          className={`popover__panel ${panelClass}`}
          role={kind === "menu" ? undefined : "dialog"}
          aria-label={title}
        >
          {children(() => close())}
        </div>
      )}
    </div>
  );
}
