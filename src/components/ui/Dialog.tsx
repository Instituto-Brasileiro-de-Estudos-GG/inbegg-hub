"use client";

import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { gsap, motionAllowed } from "@/lib/motion/gsap";
import "@/styles/dialog.css";

const DialogCloseCtx = createContext<() => void>(() => {});
/** Fecha o popup atual (para botões Cancelar dentro do conteúdo). */
export function useDialogClose() {
  return useContext(DialogCloseCtx);
}

export type DialogVariant = "modal" | "drawer" | "palette" | "sheet";

type Props = {
  /** valor de ?modal= que abre este popup */
  name: string;
  variant?: DialogVariant;
  /** id do título (aria-labelledby) */
  labelledBy: string;
  describedBy?: string;
  className?: string;
  /** alertdialog (P21, P22): o foco inicial vai para o botão seguro */
  alert?: boolean;
  /** seletor do elemento que recebe o foco inicial */
  initialFocus?: string;
  children: React.ReactNode;
};

/** Abre um popup pondo ?modal=nome na URL (o botão voltar fecha; o link pode ser compartilhado). */
export function useDialogUrl() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const open = useCallback(
    (name: string, extra?: Record<string, string>) => {
      const q = new URLSearchParams(params.toString());
      q.set("modal", name);
      for (const [k, v] of Object.entries(extra ?? {})) q.set(k, v);
      sessionStorage.setItem("inbegg-dialog-pushed", "1");
      router.push(`${pathname}?${q.toString()}`, { scroll: false });
    },
    [params, pathname, router],
  );
  return { open, current: params.get("modal") };
}

/**
 * Popup único do projeto (CLAUDE.md §6, SPEC "Popups e estados do Hub").
 * Usa o <dialog> nativo com showModal(): o fundo fica inert e o foco preso.
 * Esc fecha; o foco volta ao gatilho. Abaixo de 640px qualquer variante vira bottom sheet (CSS).
 */
export function Dialog({ name, variant = "modal", labelledBy, describedBy, className = "", alert = false, initialFocus, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const isOpen = params.get("modal") === name;

  const close = useCallback(() => {
    const pushed = sessionStorage.getItem("inbegg-dialog-pushed") === "1";
    sessionStorage.removeItem("inbegg-dialog-pushed");
    if (pushed) {
      router.back();
    } else {
      const q = new URLSearchParams(params.toString());
      q.delete("modal");
      q.delete("id");
      const qs = q.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }
  }, [params, pathname, router]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (isOpen && !d.open) {
      trigger.current = document.activeElement as HTMLElement | null;
      d.showModal();
      // foco inicial: campo marcado com data-autofocus; senão, o título do popup
      const first =
        (initialFocus ? d.querySelector<HTMLElement>(initialFocus) : null) ??
        d.querySelector<HTMLElement>("[data-autofocus]") ??
        d.querySelector<HTMLElement>(`#${CSS.escape(labelledBy)}`);
      if (first) {
        if (!first.matches("input, textarea, select, button, a[href]")) first.setAttribute("tabindex", "-1");
        first.focus();
      }
      const panel = d.querySelector(".dialog__panel");
      if (motionAllowed()) {
        gsap.fromTo(d, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power3.out" });
        const from = variant === "drawer" ? { x: 24 } : { y: 12 };
        gsap.fromTo(panel, from, { x: 0, y: 0, duration: 0.3, ease: "power3.out" });
      }
    } else if (!isOpen && d.open) {
      sessionStorage.removeItem("inbegg-dialog-pushed");
      d.close();
      const t = trigger.current;
      if (t && document.contains(t)) t.focus();
      else document.querySelector<HTMLElement>("main h1")?.focus();
    }
  }, [isOpen, variant, labelledBy, initialFocus]);

  return (
    <dialog
      ref={ref}
      className={`dialog dialog--${variant} ${className}`}
      role={alert ? "alertdialog" : undefined}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onCancel={(e) => {
        e.preventDefault(); // Esc: fechamos pela URL para manter o histórico coerente
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close(); // clique fora do painel
      }}
    >
      <div className="dialog__panel">
        <button type="button" className="dialog__close" onClick={close}>
          <span className="sr-only">Fechar</span>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
        {isOpen ? <DialogCloseCtx.Provider value={close}>{children}</DialogCloseCtx.Provider> : null}
      </div>
    </dialog>
  );
}
