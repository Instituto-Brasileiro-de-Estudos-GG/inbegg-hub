"use server";

import { headers } from "next/headers";
import { contactSchema, fieldErrors, type FieldErrors } from "@/lib/contact/schema";
import { subjects } from "@/content/contato";

export type ContactResult =
  | { ok: true; protocol: string; subjectLabel: string; sla: string; demo: boolean }
  | { ok: false; errors?: FieldErrors; message?: string };

// Limite provisório de 5 envios por IP por hora (SPEC §4). Vive na memória do servidor;
// quando o Supabase entrar (etapa 2), passa a ser contado em contact_messages.
const hits = new Map<string, number[]>();
const WINDOW = 60 * 60 * 1000;
const LIMIT = 5;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (list.length >= LIMIT) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  return false;
}

function protocol(): string {
  const n = Math.floor(Math.random() * 9000) + 1000;
  return `C-${new Date().getFullYear()}-${n}`;
}

/**
 * Recebe o formulário de Contato. Valida com Zod, descarta robôs pelo honeypot e aplica o limite por IP.
 * Ainda não grava: a tabela contact_messages entra com o Supabase (etapa 2 do SPEC). Até lá a resposta
 * volta com demo = true e a interface avisa que nada foi enviado. Nunca registra dados pessoais em log.
 */
export async function sendContact(form: FormData): Promise<ContactResult> {
  // honeypot: campo invisível para pessoas; robôs preenchem
  if (String(form.get("website") ?? "") !== "") {
    return { ok: true, protocol: protocol(), subjectLabel: "", sla: "", demo: true };
  }

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "local";
  if (rateLimited(ip)) {
    return { ok: false, message: "Você enviou muitas mensagens na última hora. Tente de novo mais tarde ou escreva direto para contato@inbe.gg." };
  }

  const parsed = contactSchema.safeParse({
    name: form.get("name"),
    email: form.get("email"),
    org: form.get("org") ?? "",
    subject: form.get("subject"),
    message: form.get("message"),
  });
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error) };

  const s = subjects.find((x) => x.key === parsed.data.subject)!;
  const persisted = false; // TODO etapa 2: insert em contact_messages (RLS: insert anônimo, sem select) + e-mail ao destino s.to
  return { ok: true, protocol: protocol(), subjectLabel: s.label, sla: s.sla, demo: !persisted };
}
