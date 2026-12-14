"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { Field, useZodForm, ErrorSummary } from "@/components/ui/form";
import { loginSchema } from "@/lib/auth/schemas";
import { auth, safeNext, type SignInOutcome } from "@/lib/auth/service";
import { useSession } from "@/lib/demo/session";
import { AlertBox, AuthHead, DemoNote, PasswordField, ProviderButtons, TextLink } from "./parts";

/** /entrar (Figma 21:14125 e erro 21:14996). */
export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { setRole, setMfa } = useSession();
  const f = useZodForm(loginSchema, { email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<string | null>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  const done = (o: SignInOutcome) => {
    setRole(o.role);
    setMfa(false);
    if (o.needsMfa) router.push(`/entrar/2fa?next=${encodeURIComponent(next)}`);
    else router.push(next);
  };

  const onSubmit = f.submit(async (v) => {
    setBusy(true);
    setFail(null);
    const r = await auth.signIn(v.email, v.password);
    setBusy(false);
    if (r.ok) return done(r.data);
    setFail(r.message);
    requestAnimationFrame(() => alertRef.current?.focus());
  });

  const provider = async (p: "google" | "linkedin") => {
    setBusy(true);
    const r = await auth.signInWithProvider(p);
    setBusy(false);
    if (r.ok) done(r.data);
  };

  return (
    <div className="auth-card">
      <AuthHead eyebrow="/entrar" title="Acesse o Hub" lead="Use sua conta de trabalho ou crie uma em menos de 2 minutos." />
      {fail && (
        <AlertBox title="Não foi possível entrar" refEl={alertRef}>
          {fail}
        </AlertBox>
      )}
      <ProviderButtons verb="Continuar" onPick={provider} busy={busy} />
      <form className="auth-form" onSubmit={onSubmit} noValidate aria-busy={busy}>
        <ErrorSummary errors={f.errors} labels={{ email: "E-mail", password: "Senha" }} refEl={f.summary} />
        <Field
          name="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="nome@estudio.com.br"
          value={f.values.email}
          onChange={(e) => f.set("email", e.target.value)}
          error={f.errors.email}
        />
        <div>
          <PasswordField value={f.values.password} onChange={(v) => f.set("password", v)} error={f.errors.password} autoComplete="current-password" />
          <p className="auth-forgot">
            <TextLink href={`/recuperar-senha${params.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`}>Esqueci minha senha</TextLink>
          </p>
        </div>
        <button type="submit" className="btn btn--primary auth-submit" disabled={busy}>
          {busy ? "Entrando…" : "Entrar"} <span className="btn__arrow" aria-hidden="true">↗</span>
        </button>
      </form>
      <p className="auth-alt">
        Ainda não tem conta? <TextLink href={`/cadastro?next=${encodeURIComponent(next)}`}>Criar conta</TextLink>
      </p>
      <p className="auth-note">Ao entrar com Google ou LinkedIn, recebemos só nome, e-mail e foto. Nada é publicado na sua conta.</p>
      <DemoNote>qualquer e-mail e uma senha com 10 caracteres ou mais entram como membro. Use editor@inbe.gg ou admin@inbe.gg para ver o back-office com 2FA.</DemoNote>
    </div>
  );
}
