"use client";

import { useToast } from "@/components/ui/Toasts";

export type Tone = "ok" | "info" | "warn" | "danger" | "muted";

export function AdmHead({ title, lead, actions }: { title: string; lead?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="adm-head">
      <div>
        <h1 className="display adm-head__title" tabIndex={-1}>
          {title}
        </h1>
        {lead && <p className="adm-head__lead">{lead}</p>}
      </div>
      {actions && <div className="adm-head__actions">{actions}</div>}
    </header>
  );
}

export function Status({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`mono adm-tag adm-tag--${tone}`}>{children}</span>;
}

export function Chips<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="adm-chips" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" className="mono adm-chip" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Seg<T extends string>({ legend, value, options, onChange, name }: { legend: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; name: string }) {
  return (
    <fieldset className="adm-seg">
      <legend className="mono field__label">{legend}</legend>
      <div className="adm-seg__opts">
        {options.map((o) => (
          <label key={o.id} className="mono adm-seg__opt">
            <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Rule({ title = "Regra", children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="adm-rule">
      <p className="mono adm-rule__t">{title}</p>
      <p>{children}</p>
    </div>
  );
}

export function useDone() {
  const toast = useToast();
  return (title: string, text?: string) => toast({ kind: "success", title, text: text ?? "Registrado na auditoria." });
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="adm-empty" role="status">
      {children}
    </p>
  );
}
