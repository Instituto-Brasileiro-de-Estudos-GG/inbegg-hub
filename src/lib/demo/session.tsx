"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/**
 * Sessão de DEMONSTRAÇÃO do Hub. Não é autenticação: só simula o papel de quem navega
 * para mostrar as telas de membro antes do Supabase (etapa 2). Nada sai do navegador.
 * Quando o Auth entrar, este contexto passa a ler a sessão real (auth.getUser + user_roles).
 */
export type Role = "visitante" | "membro" | "pesquisador" | "editor";

export const roleLabel: Record<Role, string> = {
  visitante: "Visitante",
  membro: "Membro",
  pesquisador: "Pesquisador",
  editor: "Editor",
};

export const demoUser = { name: "Eder Bronson", initials: "EB", org: "InBEGG", email: "eder@inbe.gg" };

type Ctx = {
  role: Role;
  isMember: boolean;
  ready: boolean;
  setRole: (r: Role) => void;
  /** guarda a ação pendente e devolve o usuário a ela depois do login (P19) */
  pending: string | null;
  setPending: (href: string | null) => void;
};

const SessionCtx = createContext<Ctx | null>(null);
const KEY = "inbegg-demo-role";

export function DemoSessionProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<Role>("visitante");
  const [ready, setReady] = useState(false);
  const [pending, setPendingState] = useState<string | null>(null);

  useEffect(() => {
    try {
      const r = localStorage.getItem(KEY) as Role | null;
      if (r && r in roleLabel) setRoleState(r);
      setPendingState(sessionStorage.getItem("inbegg-pending"));
    } catch {
      /* navegação privada */
    }
    setReady(true);
  }, []);

  const setRole = useCallback((r: Role) => {
    setRoleState(r);
    try {
      localStorage.setItem(KEY, r);
    } catch {
      /* segue sem salvar */
    }
  }, []);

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
    () => ({ role, isMember: role !== "visitante", ready, setRole, pending, setPending }),
    [role, ready, setRole, pending, setPending],
  );
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}

export function useSession() {
  const c = useContext(SessionCtx);
  if (!c) throw new Error("useSession fora do DemoSessionProvider");
  return c;
}
