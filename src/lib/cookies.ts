"use client";

/**
 * Escolha de cookies (SPEC §8). Antes da escolha, só o essencial. A escolha fica no navegador
 * e, com o Supabase, também em consents (purpose "cookies_analytics" / "cookies_prefs").
 */
export type CookieChoice = { analytics: boolean; prefs: boolean; at: string; v: 1 };
const KEY = "inbegg-cookies";
export const COOKIE_EVENT = "inbegg-cookies";

export function readChoice(): CookieChoice | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? "null") as CookieChoice | null;
    return c && c.v === 1 ? c : null;
  } catch {
    return null;
  }
}

export function saveChoice(analytics: boolean, prefs: boolean) {
  const c: CookieChoice = { analytics, prefs, at: new Date().toISOString(), v: 1 };
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* navegação privada: a escolha vale só nesta página */
  }
  window.dispatchEvent(new CustomEvent(COOKIE_EVENT, { detail: c }));
  return c;
}
