"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export type ToastKind = "success" | "illustrative" | "error" | "info";
type Toast = { id: number; kind: ToastKind; title: string; text?: string };

const ICON: Record<ToastKind, string> = { success: "✓", illustrative: "!", error: "✕", info: "i" };
const KIND_LABEL: Record<ToastKind, string> = { success: "Sucesso", illustrative: "Aviso", error: "Erro", info: "Informação" };

const ToastCtx = createContext<((t: Omit<Toast, "id">) => void) | null>(null);

/** Toasts do Hub (Figma S03): região aria-live no canto inferior direito; somem em 6 s e pausam no hover/foco. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const seq = useRef(0);
  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = ++seq.current;
    setItems((cur) => [...cur.slice(-3), { ...t, id }]);
  }, []);
  const remove = (id: number) => setItems((cur) => cur.filter((t) => t.id !== id));

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="region" aria-label="Avisos">
        <ol aria-live="polite" aria-relevant="additions">
          {items.map((t) => (
            <ToastItem key={t.id} t={t} onClose={() => remove(t.id)} />
          ))}
        </ol>
      </div>
    </ToastCtx.Provider>
  );
}

function ToastItem({ t, onClose }: { t: Toast; onClose: () => void }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(onClose, 6000);
    return () => window.clearTimeout(id);
  }, [paused, onClose]);
  return (
    <li
      className={`toast toast--${t.kind}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <p className="mono toast__title">
        <span aria-hidden="true" className="toast__icon">
          {ICON[t.kind]}
        </span>
        <span className="sr-only">{KIND_LABEL[t.kind]}: </span>
        {t.title}
      </p>
      {t.text && <p className="toast__text">{t.text}</p>}
      <button type="button" className="toast__close" onClick={onClose}>
        <span className="sr-only">Fechar aviso</span>
        <span aria-hidden="true">×</span>
      </button>
    </li>
  );
}

export function useToast() {
  const c = useContext(ToastCtx);
  if (!c) throw new Error("useToast fora do ToastProvider");
  return c;
}
