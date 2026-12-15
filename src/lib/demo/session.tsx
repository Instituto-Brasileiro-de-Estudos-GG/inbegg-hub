"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/**
 * Sessão de DEMONSTRAÇÃO do Hub. Não é autenticação: só simula o papel de quem navega
 * para mostrar as telas de membro antes do Supabase (etapa 2). Nada sai do navegador.
 * Quando o Auth entrar, este contexto passa a ler a sessão real (auth.getUser + user_roles).
 */
export type Role = "visitante" | "membro" | "pesquisador" | "editor" | "admin";

export const roleLabel: Record<Role, string> = {
  visitante: "Visitante",
  membro: "Membro",
  pesquisador: "Pesquisador",
  editor: "Editor",
  admin: "Admin",
};

/** editor e admin abrem o /admin (com 2FA); só admin vê Usuários, Privacidade e Auditoria. */
export const isStaff = (r: Role) => r === "editor" || r === "admin";

export const demoUser = { name: "Eder Bronson", initials: "EB", org: "InBEGG", email: "eder@inbe.gg" };

export type DemoUser = { name: string; initials: string; org: string; email: string };

type Ctx = {
  role: Role;
  /** quem está logado (perfil do cadastro de demonstração ou o usuário padrão) */
  user: DemoUser;
  /** 2FA confirmado nesta sessão: exigido para editor abrir o /admin */
  mfa: boolean;
  setMfa: (v: boolean) => void;
  signOut: () => void;
  isMember: boolean;
  ready: boolean;
  setRole: (r: Role) => void;
  /** guarda a ação pendente e devolve o usuário a ela depois do login (P19) */
  pending: string | null;
  setPending: (href: string | null) => void;
};

const SessionCtx = createContext<Ctx | null>(null);
const KEY = "inbegg-demo-role";
const MFA_KEY = "inbegg-demo-mfa";

function readUser(): DemoUser {
  try {
    const p = JSON.parse(localStorage.getItem("inbegg-demo-profile") ?? "null") as { name?: string; email?: string; org?: string } | null;
    if (p?.name && p.email) {
      const initials = p.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
      return { name: p.name, email: p.email, org: p.org ?? "", initials };
    }
  } catch {
    /* segue com o padrão */
  }
  return demoUser;
}

export function DemoSessionProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<Role>("visitante");
  const [ready, setReady] = useState(false);
  const [pending, setPendingState] = useState<string | null>(null);
  const [mfa, setMfaState] = useState(false);
  const [user, setUser] = useState<DemoUser>(demoUser);

  useEffect(() => {
    try {
      const r = localStorage.getItem(KEY) as Role | null;
      if (r && r in roleLabel) setRoleState(r);
      setMfaState(sessionStorage.getItem(MFA_KEY) === "1");
      setUser(readUser());
      setPendingState(sessionStorage.getItem("inbegg-pending"));
    } catch {
      /* navegação privada */
    }
    setReady(true);
  }, []);

  // o papel simulado fica no <html> para o CSS marcar o que exige conta (cadeado) ou pesquisador
  useEffect(() => {
    if (ready) document.documentElement.dataset.demoRole = role;
  }, [role, ready]);

  const setRole = useCallback((r: Role) => {
    setRoleState(r);
    try {
      localStorage.setItem(KEY, r);
    } catch {
      /* segue sem salvar */
    }
  }, []);

  const setMfa = useCallback((v: boolean) => {
    setMfaState(v);
    try {
      if (v) sessionStorage.setItem(MFA_KEY, "1");
      else sessionStorage.removeItem(MFA_KEY);
    } catch {
      /* segue */
    }
  }, []);

  const signOut = useCallback(() => {
    setRole("visitante");
    setMfa(false);
  }, [setRole, setMfa]);

  const setPending = useCallback((href: string | null) => {
    setPendingState(href);
    try {
      if (href) sessionStorage.setItem("inbegg-pending", href);
      else sessionStorage.removeItem("inbegg-pending");
    } catch {
      /* segue */
    }
  }, []);

  const value = useMemo(
    () => ({ role, user, mfa, setMfa, signOut, isMember: role !== "visitante", ready, setRole: (r: Role) => (setRole(r), setUser(readUser())), pending, setPending }),
    [role, user, mfa, setMfa, signOut, ready, setRole, pending, setPending],
  );
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}

export function useSession() {
  const c = useContext(SessionCtx);
  if (!c) throw new Error("useSession fora do DemoSessionProvider");
  return c;
}
