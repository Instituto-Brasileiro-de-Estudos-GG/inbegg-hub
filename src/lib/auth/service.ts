"use client";

import type { AccountInput, ConsentInput, ProfileInput } from "./schemas";

/**
 * Camada única de conta e consentimentos. As telas só falam com este contrato.
 * Hoje: implementação de DEMONSTRAÇÃO (nada sai do navegador).
 * Com o Supabase (etapa 4): trocar `demoAuth` por uma implementação com supabase.auth,
 * user_roles, profiles e consents; os códigos de erro abaixo já seguem os do Supabase Auth.
 */
export type AuthErrorCode =
  | "invalid_credentials"
  | "over_request_rate_limit"
  | "email_exists"
  | "weak_password"
  | "mfa_verification_failed"
  | "unknown";

export type Result<T = void> = { ok: true; data: T } | { ok: false; code: AuthErrorCode; message: string };

export type DemoRole = "membro" | "pesquisador" | "editor" | "admin";
export type SignInOutcome = { role: DemoRole; needsMfa: boolean; needsVerification: boolean };

export const POLICY_VERSION = "0.1 · 07/12/2026";

export type ConsentRecord = { purpose: keyof ConsentInput; granted: boolean; policy_version: string; at: string };

export interface AuthService {
  signIn(email: string, password: string): Promise<Result<SignInOutcome>>;
  signInWithProvider(provider: "google" | "linkedin"): Promise<Result<SignInOutcome>>;
  signUp(account: AccountInput, profile: ProfileInput, consents: ConsentInput): Promise<Result<{ email: string }>>;
  resendVerification(email: string): Promise<Result>;
  confirmEmail(email: string): Promise<Result<{ role: DemoRole }>>;
  requestPasswordReset(email: string): Promise<Result>;
  verifyMfa(code: string, kind: "totp" | "recovery"): Promise<Result>;
  enrollMfa(): Promise<Result<{ secret: string; uri: string }>>;
  confirmMfaEnrollment(code: string): Promise<Result<{ recoveryCodes: string[] }>>;
  saveOnboarding(prefs: { corridors: string[]; goals: string[] }): Promise<Result>;
}

// ---------- implementação de demonstração ----------
const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms));
const store = {
  get<T>(k: string, d: T): T {
    try {
      const v = localStorage.getItem(k);
      return v ? (JSON.parse(v) as T) : d;
    } catch {
      return d;
    }
  },
  set(k: string, v: unknown) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {
      /* navegação privada */
    }
  },
};

const LOCK_KEY = "inbegg-demo-login-fails";
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
// lista mínima só para a demonstração; no Supabase vale a base do Have I Been Pwned
const LEAKED = new Set(["1234567890", "senha12345", "qwertyuiop", "0123456789", "password123", "12345678910"]);

function randomCode() {
  const a = "abcdefghjkmnpqrstuvwxyz23456789";
  const pick = () => a[Math.floor(Math.random() * a.length)];
  return `${Array.from({ length: 5 }, pick).join("")}-${Array.from({ length: 5 }, pick).join("")}`;
}

export const demoAuth: AuthService = {
  async signIn(email, password) {
    await wait();
    const lock = store.get<{ n: number; until?: number }>(LOCK_KEY, { n: 0 });
    if (lock.until && lock.until > Date.now())
      return { ok: false, code: "over_request_rate_limit", message: "Muitas tentativas. O acesso fica pausado por 15 minutos." };
    // demonstração: qualquer senha com 10+ caracteres entra
    if (password.length < 10) {
      const n = lock.n + 1;
      store.set(LOCK_KEY, n >= MAX_FAILS ? { n: 0, until: Date.now() + LOCK_MS } : { n });
      return { ok: false, code: "invalid_credentials", message: "Confira o e-mail e a senha. Depois de 5 tentativas, o acesso fica pausado por 15 min." };
    }
    store.set(LOCK_KEY, { n: 0 });
    const staff = /^admin@/i.test(email) ? "admin" : /^editor@/i.test(email) ? "editor" : null;
    return { ok: true, data: { role: staff ?? "membro", needsMfa: !!staff, needsVerification: false } };
  },
  async signInWithProvider() {
    await wait(700);
    return { ok: true, data: { role: "membro", needsMfa: false, needsVerification: false } };
  },
  async signUp(account, profile, consents) {
    await wait(700);
    if (LEAKED.has(account.password.toLowerCase()))
      return { ok: false, code: "weak_password", message: "Essa senha aparece em vazamentos conhecidos. Escolha outra." };
    const at = new Date().toISOString();
    const records: ConsentRecord[] = (Object.keys(consents) as (keyof ConsentInput)[]).map((purpose) => ({
      purpose,
      granted: consents[purpose],
      policy_version: POLICY_VERSION,
      at,
    }));
    // histórico imutável: só acrescenta (tabela consents)
    store.set("inbegg-demo-consents", [...store.get<ConsentRecord[]>("inbegg-demo-consents", []), ...records]);
    store.set("inbegg-demo-profile", { name: account.name, email: account.email, org: profile.org, kind: profile.kind, country: profile.country });
    return { ok: true, data: { email: account.email } };
  },
  async resendVerification() {
    await wait();
    return { ok: true, data: undefined };
  },
  async confirmEmail() {
    await wait(300);
    const p = store.get<{ kind?: DemoRole }>("inbegg-demo-profile", {});
    return { ok: true, data: { role: p.kind === "pesquisador" ? "pesquisador" : "membro" } };
  },
  async requestPasswordReset() {
    await wait();
    // resposta sempre neutra (SPEC §6)
    return { ok: true, data: undefined };
  },
  async verifyMfa(code, kind) {
    await wait();
    if (kind === "totp" && code === "000000")
      return { ok: false, code: "mfa_verification_failed", message: "Código inválido ou expirado. Confira o relógio do celular e tente o código seguinte." };
    return { ok: true, data: undefined };
  },
  async enrollMfa() {
    await wait(300);
    const secret = "JBSWY3DPEHPK3PXP";
    return { ok: true, data: { secret, uri: `otpauth://totp/InBEGG:${encodeURIComponent("conta@inbe.gg")}?secret=${secret}&issuer=InBEGG` } };
  },
  async confirmMfaEnrollment(code) {
    await wait();
    if (code === "000000") return { ok: false, code: "mfa_verification_failed", message: "Esse código não confere. Digite o código que aparece agora no app." };
    return { ok: true, data: { recoveryCodes: Array.from({ length: 10 }, randomCode) } };
  },
  async saveOnboarding(prefs) {
    await wait(300);
    store.set("inbegg-demo-onboarding", prefs);
    return { ok: true, data: undefined };
  },
};

export const auth: AuthService = demoAuth;

/** Só aceita caminhos internos em ?next= (evita redirecionamento aberto). */
export function safeNext(next: string | null | undefined, fallback = "/hub/observatorio") {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
