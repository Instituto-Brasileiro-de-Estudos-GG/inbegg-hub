"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { MotionToggle } from "@/components/ui/MotionToggle";
import { hubModules } from "@/content/hub";
import { roleLabel, useSession, type Role } from "@/lib/demo/session";

/** O que cada papel simulado consegue fazer no Hub (resumo mostrado abaixo do seletor). */
const CAN: { label: string; min: Role[] }[] = [
  { label: "Ver dados, radar e publicações", min: ["visitante", "membro", "pesquisador", "editor", "admin"] },
  { label: "Salvar, inscrever-se e conectar", min: ["membro", "pesquisador", "editor", "admin"] },
  { label: "Abrir debates na Ágora", min: ["pesquisador", "editor", "admin"] },
  { label: "Painel de gestão", min: ["editor", "admin"] },
];

/**
 * Seletor do modo demonstração: troca o papel simulado (não é login). Mostra o que o papel permite,
 * anuncia a troca e, para visitante, os botões que pedem conta ganham cadeado.
 */
function DemoRole() {
  const { role, setRole } = useSession();
  const [msg, setMsg] = useState("");
  return (
    <div className="demo-role">
      <label className="demo-role__field">
        <span className="mono demo-role__label">Demonstração · ver como</span>
        <select
          className="mono demo-role__select"
          value={role}
          aria-describedby="demo-role-can"
          onChange={(e) => {
            const r = e.target.value as Role;
            setRole(r);
            setMsg(`Agora você vê o Hub como ${roleLabel[r].toLowerCase()}.`);
          }}
        >
          {(Object.keys(roleLabel) as Role[]).map((r) => (
            <option key={r} value={r}>
              {roleLabel[r]}
            </option>
          ))}
        </select>
      </label>
      <ul id="demo-role-can" className="demo-role__can" aria-label={`O que ${roleLabel[role].toLowerCase()} pode fazer`}>
        {CAN.map((c) => {
          const ok = c.min.includes(role);
          return (
            <li key={c.label} data-ok={ok}>
              <span aria-hidden="true">{ok ? "✓" : "×"}</span>
              <span>
                {c.label}
                <span className="sr-only">{ok ? ": pode" : ": não pode"}</span>
              </span>
            </li>
          );
        })}
      </ul>
      {(role === "editor" || role === "admin") && (
        <Link href="/admin" className="mono demo-role__admin">
          Abrir painel de gestão <span aria-hidden="true">↗</span>
        </Link>
      )}
      <p className="sr-only" role="status">
        {msg}
      </p>
    </div>
  );
}

/**
 * Sidebar do Hub (Figma 18:7685). H01: item desliza 4 px no hover e o ativo ganha marcador amarelo.
 * Abaixo de 1024 px vira trilho de 72 px; abaixo de 640 px abre como gaveta pelo botão de menu.
 */
export function HubSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const groups = [
    { id: "modulos", label: "Módulos" },
    { id: "ferramentas", label: "Ferramentas" },
  ] as const;

  return (
    <>
      <div className="hub-mbar">
        <Link href="/hub/observatorio" className="hub-mbar__logo" aria-label="Hub Multipolar, Observatório">
          <Logo />
          <span className="mono hub-mbar__tag" aria-hidden="true">
            Hub
          </span>
        </Link>
        <button
          ref={btn}
          type="button"
          className="hub-mbar__menu"
          aria-expanded={open}
          aria-controls="hub-sidebar"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Fechar menu do Hub" : "Abrir menu do Hub"}</span>
          <span className="site-header__burger" aria-hidden="true" />
        </button>
      </div>
      <aside id="hub-sidebar" className="hub-side" data-open={open}>
        <div className="hub-side__brand">
          <Link href="/" className="hub-side__logo" aria-label="InBEGG, voltar ao site">
            <Logo />
          </Link>
          <p className="mono hub-side__tag">Hub multipolar</p>
        </div>
        <nav aria-label="Módulos do Hub" className="hub-side__nav">
          {groups.map((g) => (
            <div key={g.id} className="hub-side__group">
              <p className="mono hub-side__glabel" id={`hub-g-${g.id}`}>
                {g.label}
              </p>
              <ul aria-labelledby={`hub-g-${g.id}`}>
                {hubModules
                  .filter((m) => m.group === g.id)
                  .map((m) => {
                    const href = `/hub/${m.slug}`;
                    const active = pathname === href || pathname.startsWith(`${href}/`);
                    return (
                      <li key={m.slug}>
                        <Link href={href} className="hub-nav" aria-current={active ? "page" : undefined}>
                          <span className={`hub-nav__sq tone-bg--${m.tone}`} aria-hidden="true" />
                          <span className="mono hub-nav__label">{m.label}</span>
                          <span className="mono hub-nav__short" aria-hidden="true">
                            {m.short}
                          </span>
                          {m.n && (
                            <span className="mono hub-nav__n" aria-hidden="true">
                              {m.n}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="hub-side__foot">
          <DemoRole />
          <div className="hub-side__toggles">
            <ThemeToggle />
            <MotionToggle />
          </div>
          <Link href="/" className="mono hub-side__back">
            <span aria-hidden="true">←</span> Voltar ao site
          </Link>
        </div>
      </aside>
      {open && <div className="hub-side__scrim" aria-hidden="true" onClick={() => setOpen(false)} />}
    </>
  );
}
