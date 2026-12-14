"use client";

import { useCallback, useId, useRef, useState } from "react";
import type { ZodType } from "zod";
import { gsap, motionAllowed } from "@/lib/motion/gsap";

export type Errors = Record<string, string | undefined>;

/**
 * Formulário pequeno com Zod (popups do Hub). No envio inválido: resumo de erros recebe o foco
 * (SPEC §9) e cada campo mostra o erro em texto + ícone, ligado por aria-describedby.
 */
export function useZodForm<T extends Record<string, unknown>>(schema: ZodType<T>, initial: T) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const summary = useRef<HTMLDivElement>(null);

  const set = useCallback(<K extends keyof T>(k: K, v: T[K]) => {
    setValues((p) => ({ ...p, [k]: v }));
    setErrors((e) => (e[k as string] ? { ...e, [k as string]: undefined } : e));
  }, []);

  const submit = (onValid: (v: T) => void) => (e?: React.FormEvent) => {
    e?.preventDefault();
    const r = schema.safeParse(values);
    if (r.success) {
      setErrors({});
      onValid(r.data);
      return;
    }
    const errs: Errors = {};
    for (const i of r.error.issues) {
      const k = String(i.path[0] ?? "_");
      if (!errs[k]) errs[k] = i.message;
    }
    setErrors(errs);
    requestAnimationFrame(() => {
      summary.current?.focus();
      if (motionAllowed()) gsap.fromTo(summary.current, { x: 0 }, { x: 4, duration: 0.06, repeat: 5, yoyo: true, clearProps: "x" });
    });
  };
  return { values, set, errors, submit, summary, reset: () => (setValues(initial), setErrors({})) };
}

export function ErrorSummary({ errors, labels, refEl }: { errors: Errors; labels: Record<string, string>; refEl: React.RefObject<HTMLDivElement | null> }) {
  const list = Object.entries(errors).filter(([, v]) => v);
  return (
    <div ref={refEl} tabIndex={-1} className="err-summary" hidden={!list.length} aria-labelledby="err-summary-t">
      {list.length > 0 && (
        <>
          <p id="err-summary-t" className="mono err-summary__title">
            <ErrIcon /> Revise {list.length === 1 ? "1 campo" : `${list.length} campos`}
          </p>
          <ul>
            {list.map(([k, v]) => (
              <li key={k}>
                <a href={`#f-${k}`}>
                  {labels[k] ?? k}: {v}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function ErrIcon() {
  return (
    <svg className="field__error-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M8 1 15 14H1Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8 6v4M8 11.5v1.2" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="field__error">
      <ErrIcon />
      <span>
        <span className="sr-only">Erro: </span>
        {text}
      </span>
    </p>
  );
}

type FieldProps = {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children?: never;
} & (
  | ({ as?: "input" } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "children">)
  | ({ as: "textarea" } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name" | "children">)
  | ({ as: "select"; options: { value: string; label: string }[] } & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "name" | "children">)
);

/** Campo com label visível, dica e erro ligados por aria-describedby. id = f-{name}. */
export function Field(props: FieldProps) {
  const { name, label, hint, error, required, ...rest } = props;
  const uid = useId();
  const id = `f-${name}`;
  const hintId = hint ? `${uid}-h` : undefined;
  const errId = error ? `${uid}-e` : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(" ") || undefined;
  const common = { id, name, "aria-invalid": !!error, "aria-describedby": describedBy, "aria-required": required || undefined };
  let control: React.ReactNode;
  if (rest.as === "textarea") {
    const { as: _a, ...r } = rest;
    control = <textarea {...r} {...common} className="field__input field__textarea" />;
  } else if (rest.as === "select") {
    const { as: _a, options, ...r } = rest;
    control = (
      <select {...r} {...common} className="field__input field__select">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  } else {
    const { as: _a, ...r } = rest as { as?: "input" } & React.InputHTMLAttributes<HTMLInputElement>;
    control = <input {...r} {...common} className={`field__input ${(r as { className?: string }).className ?? ""}`.trim()} />;
  }
  return (
    <div className="field">
      <label htmlFor={id} className="mono field__label">
        {label} {required && <span aria-hidden="true">*</span>}
      </label>
      {control}
      {hint && (
        <p id={hintId} className="field__hint">
          {hint}
        </p>
      )}
      <FieldError id={errId ?? ""} text={error} />
    </div>
  );
}
