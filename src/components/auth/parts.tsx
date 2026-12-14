"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { FieldError } from "@/components/ui/form";

export function AuthHead({ eyebrow, title, lead, id = "auth-title" }: { eyebrow?: string; title: string; lead?: React.ReactNode; id?: string }) {
  return (
    <header className="auth-head">
      {eyebrow && <p className="mono auth-head__eyebrow">{eyebrow}</p>}
      <h1 id={id} className="display auth-head__title" tabIndex={-1}>
        {title}
      </h1>
      {lead && <p className="auth-head__lead">{lead}</p>}
    </header>
  );
}

/** Indicador dos 3 passos do cadastro. */
export function Steps({ current }: { current: 1 | 2 | 3 }) {
  const items = ["Conta", "Perfil", "Consentimentos"];
  return (
    <ol className="auth-steps" aria-label={`Etapa ${current} de 3`}>
      {items.map((t, i) => {
        const n = i + 1;
        const state = n < current ? "done" : n === current ? "current" : "todo";
        return (
          <li key={t} className={`auth-steps__item is-${state}`} aria-current={n === current ? "step" : undefined}>
            <span className="mono">
              0{n} {t}
              {state === "done" && <span className="sr-only"> (concluída)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function ProviderButtons({ verb, onPick, busy }: { verb: "Continuar" | "Cadastrar"; onPick: (p: "google" | "linkedin") => void; busy: boolean }) {
  return (
    <div className="auth-providers">
      <button type="button" className="auth-provider" onClick={() => onPick("google")} disabled={busy}>
        <span className="auth-provider__badge auth-provider__badge--g mono" aria-hidden="true">
          G
        </span>
        {verb} com Google
      </button>
      <button type="button" className="auth-provider" onClick={() => onPick("linkedin")} disabled={busy}>
        <span className="auth-provider__badge auth-provider__badge--in mono" aria-hidden="true">
          in
        </span>
        {verb} com LinkedIn
      </button>
      <p className="auth-or mono" aria-hidden="true">
        <span>ou</span>
      </p>
    </div>
  );
}

/** Senha com "Mostrar": aceita colar e gerenciador (WCAG 3.3.8). */
export function PasswordField({
  value,
  onChange,
  error,
  autoComplete,
  label = "Senha",
  hint,
  describedExtra,
}: {
  value: string;
  onChange: (v: string) => void;
  error?: string;
  autoComplete: "current-password" | "new-password";
  label?: string;
  hint?: string;
  describedExtra?: string;
}) {
  const [show, setShow] = useState(false);
  const uid = useId();
  const errId = error ? `${uid}-e` : undefined;
  const hintId = hint ? `${uid}-h` : undefined;
  return (
    <div className="field">
      <label htmlFor="f-password" className="mono field__label">
        {label}
      </label>
      <div className="auth-pass">
        <input
          id="f-password"
          name="password"
          type={show ? "text" : "password"}
          className="field__input"
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={[hintId, describedExtra, errId].filter(Boolean).join(" ") || undefined}
          spellCheck={false}
        />
        <button type="button" className="mono auth-pass__toggle" aria-pressed={show} onClick={() => setShow((s) => !s)}>
          {show ? "Ocultar" : "Mostrar"}
          <span className="sr-only"> senha</span>
        </button>
      </div>
      {hint && (
        <p id={hintId} className="field__hint">
          {hint}
        </p>
      )}
      {errId && <FieldError id={errId} text={error} />}
    </div>
  );
}

export function Check({
  name,
  checked,
  onChange,
  label,
  tag,
  hint,
  error,
}: {
  name: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  label: React.ReactNode;
  tag?: string;
  hint?: React.ReactNode;
  error?: string;
}) {
  const uid = useId();
  const hintId = hint ? `${uid}-h` : undefined;
  const errId = error ? `${uid}-e` : undefined;
  return (
    <div className="auth-check">
      <input
        type="checkbox"
        id={`f-${name}`}
        name={name}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-invalid={!!error}
        aria-describedby={[hintId, errId].filter(Boolean).join(" ") || undefined}
        className="auth-check__box"
      />
      <div>
        <label htmlFor={`f-${name}`} className="auth-check__label">
          {label}
          {tag && <span className="auth-check__tag"> · {tag}</span>}
        </label>
        {hint && (
          <p id={hintId} className="auth-check__hint">
            {hint}
          </p>
        )}
        {errId && <FieldError id={errId} text={error} />}
      </div>
    </div>
  );
}

export function AlertBox({ title, children, tone = "error", refEl }: { title: string; children?: React.ReactNode; tone?: "error" | "info" | "ok"; refEl?: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={refEl} tabIndex={-1} className={`auth-alert auth-alert--${tone}`} role={tone === "error" ? "alert" : "status"}>
      <p className="auth-alert__title">
        <span aria-hidden="true">{tone === "error" ? "⚠" : tone === "ok" ? "✓" : "i"}</span> {title}
      </p>
      {children && <div className="auth-alert__text">{children}</div>}
    </div>
  );
}

export function DemoNote({ children }: { children: React.ReactNode }) {
  return <p className="auth-demo mono">Demonstração: {children}</p>;
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="auth-link">
      {children}
    </Link>
  );
}
