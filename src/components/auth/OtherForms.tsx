"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Field, useZodForm, ErrorSummary } from "@/components/ui/form";
import { resetSchema } from "@/lib/auth/schemas";
import { auth, safeNext } from "@/lib/auth/service";
import { useSession } from "@/lib/demo/session";
import { AlertBox, AuthHead, DemoNote, TextLink } from "./parts";

/** /recuperar-senha (Figma 21:18482). Resposta sempre neutra. */
export function ResetForm() {
  const f = useZodForm(resetSchema, { email: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const next = useSearchParams().get("next");
  const onSubmit = f.submit(async (v) => {
    setBusy(true);
    await auth.requestPasswordReset(v.email);
    setBusy(false);
    setSent(true);
  });
  return (
    <div className="auth-card">
      <AuthHead eyebrow="/recuperar" title="Esqueceu a senha?" lead="Enviamos um link de uso único, válido por 1 hora." />
      {sent ? (
        <AlertBox title="Pedido recebido" tone="ok">
          Se houver uma conta com esse e-mail, o link chegará em instantes. Confira também a caixa de spam.
        </AlertBox>
      ) : (
        <form className="auth-form" onSubmit={onSubmit} noValidate aria-busy={busy}>
          <ErrorSummary errors={f.errors} labels={{ email: "E-mail" }} refEl={f.summary} />
          <Field name="email" label="E-mail" type="email" autoComplete="email" inputMode="email" placeholder="nome@estudio.com.br" value={f.values.email} onChange={(e) => f.set("email", e.target.value)} error={f.errors.email} />
          <button type="submit" className="btn btn--primary auth-submit" disabled={busy}>
            {busy ? "Enviando…" : "Enviar link"}
          </button>
        </form>
      )}
      <p className="auth-note">Não dizemos se o e-mail existe, para proteger quem está cadastrado.</p>
      <p className="auth-alt">
        <TextLink href={`/entrar${next ? `?next=${encodeURIComponent(safeNext(next))}` : ""}`}>← Voltar para entrar</TextLink>
      </p>
    </div>
  );
}

/** /verificar-email (Figma 21:19338). Reenviar com espera de 45 s. */
export function VerifyEmail() {
  const params = useSearchParams();
  const router = useRouter();
  const email = params.get("email") ?? "seu e-mail";
  const next = params.get("next");
  const { setRole } = useSession();
  const [left, setLeft] = useState(45);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const resend = async () => {
    await auth.resendVerification(email);
    setMsg("Enviamos um novo link.");
    setLeft(45);
  };
  const simulate = async () => {
    const r = await auth.confirmEmail(email);
    if (r.ok) {
      setRole(r.data.role);
      router.push(`/boas-vindas${next ? `?next=${encodeURIComponent(safeNext(next))}` : ""}`);
    }
  };
  const mmss = `0:${String(left).padStart(2, "0")}`;

  return (
    <div className="auth-card">
      <AuthHead
        eyebrow="/cadastro · confirmação"
        title="Confira seu e-mail"
        lead={
          <>
            Enviamos um link de confirmação para <strong>{email}</strong>. A conta só é ativada depois disso. O link vale por 24 horas.
          </>
        }
      />
      <div className="auth-row">
        <button type="button" className="btn btn--outline" onClick={resend} disabled={left > 0} aria-describedby="resend-wait">
          Reenviar
        </button>
        <TextLink href="/cadastro">Trocar e-mail</TextLink>
      </div>
      <p id="resend-wait" className="auth-note mono" aria-live="polite">
        {left > 0 ? `Reenvio disponível em ${mmss}` : msg || "Reenvio disponível."}
      </p>
      <DemoNote>nenhum e-mail é enviado.</DemoNote>
      <button type="button" className="btn btn--primary auth-submit" onClick={simulate}>
        Simular clique no link do e-mail
      </button>
    </div>
  );
}

const CORRIDORS = ["Africano", "Oriente Médio", "Asiático", "Sudeste Asiático"];
const GOALS = ["Dados", "Parceiros", "Investimento", "Pesquisa", "Regulação"];

/** /boas-vindas (Figma 75:36128). */
export function Onboarding() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [corridors, setCorridors] = useState<string[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const save = async () => {
    await auth.saveOnboarding({ corridors, goals });
    router.push(next);
  };
  return (
    <div className="auth-card">
      <AuthHead eyebrow="/cadastro · concluído" title="Bem-vindo ao Hub" lead="Personalize o que aparece primeiro. Dá para mudar depois em Minha conta." />
      <AlertBox title="Conta confirmada" tone="ok" />
      <fieldset className="auth-group">
        <legend className="mono auth-group__legend auth-group__legend--strong">Corredores de interesse</legend>
        <div className="chips__list">
          {CORRIDORS.map((c) => (
            <button key={c} type="button" className="chip mono" aria-pressed={corridors.includes(c)} onClick={() => toggle(corridors, setCorridors, c)}>
              <span className="chip__box" aria-hidden="true" />
              {c}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="auth-group">
        <legend className="mono auth-group__legend auth-group__legend--strong">O que você busca</legend>
        <div className="chips__list">
          {GOALS.map((c) => (
            <button key={c} type="button" className="chip mono" aria-pressed={goals.includes(c)} onClick={() => toggle(goals, setGoals, c)}>
              <span className="chip__box" aria-hidden="true" />
              {c}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="auth-row">
        <button type="button" className="btn btn--primary" onClick={save}>
          {next === "/hub/observatorio" ? "Ir para o Observatório" : "Continuar"}
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => router.push(next)}>
          Pular
        </button>
      </div>
    </div>
  );
}
