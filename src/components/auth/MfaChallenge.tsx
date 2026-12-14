"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { Field, useZodForm, ErrorSummary } from "@/components/ui/form";
import { otpSchema, recoverySchema } from "@/lib/auth/schemas";
import { auth, safeNext } from "@/lib/auth/service";
import { useSession } from "@/lib/demo/session";
import { AlertBox, AuthHead, Check, DemoNote } from "./parts";

/** /entrar/2fa (Figma 75:34339). Editores e admins sempre passam aqui antes do /admin. */
export function MfaChallenge() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"), "/admin");
  const { setMfa } = useSession();
  const [mode, setMode] = useState<"totp" | "recovery">("totp");
  const totp = useZodForm(otpSchema, { code: "", trust: false });
  const rec = useZodForm(recoverySchema, { code: "", trust: false });
  const f = mode === "totp" ? totp : rec;
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<string | null>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  const onSubmit = f.submit(async (v) => {
    setBusy(true);
    setFail(null);
    const r = await auth.verifyMfa(v.code.replace(/\s/g, ""), mode);
    setBusy(false);
    if (r.ok) {
      setMfa(true);
      router.push(next);
      return;
    }
    setFail(r.message);
    requestAnimationFrame(() => alertRef.current?.focus());
  });

  return (
    <div className="auth-card">
      <AuthHead
        eyebrow="/entrar · etapa 2 de 2"
        title="Verificação em 2 etapas"
        lead={mode === "totp" ? "Digite o código de 6 dígitos do seu app autenticador." : "Digite um dos 10 códigos de recuperação que você guardou ao ativar o 2FA. Cada código vale uma vez."}
      />
      {fail && (
        <AlertBox title="Código não aceito" refEl={alertRef}>
          {fail}
        </AlertBox>
      )}
      <form className="auth-form" onSubmit={onSubmit} noValidate aria-busy={busy} key={mode}>
        <ErrorSummary errors={f.errors} labels={{ code: "Código" }} refEl={f.summary} />
        {mode === "totp" ? (
          <Field
            name="code"
            label="Código"
            autoComplete="one-time-code"
            inputMode="numeric"
            maxLength={6}
            placeholder="000 000"
            className="auth-otp"
            value={totp.values.code}
            onChange={(e) => totp.set("code", e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
            error={totp.errors.code}
          />
        ) : (
          <Field
            name="code"
            label="Código de recuperação"
            autoComplete="off"
            placeholder="xxxxx-xxxxx"
            spellCheck={false}
            value={rec.values.code}
            onChange={(e) => rec.set("code", e.target.value)}
            error={rec.errors.code}
          />
        )}
        <Check
          name="trust"
          checked={f.values.trust}
          onChange={(v) => (mode === "totp" ? totp.set("trust", v) : rec.set("trust", v))}
          label="Confiar neste navegador por 30 dias"
          hint="Não marque em computador compartilhado."
        />
        <div className="auth-row">
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? "Verificando…" : "Verificar"}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => (setMode(mode === "totp" ? "recovery" : "totp"), setFail(null))}>
            {mode === "totp" ? "Usar código de recuperação" : "Usar o app autenticador"}
          </button>
        </div>
      </form>
      <p className="auth-note">Editores e admins sempre passam por esta etapa antes de abrir o back-office.</p>
      <DemoNote>qualquer código de 6 dígitos funciona, menos 000000, que mostra o erro.</DemoNote>
    </div>
  );
}
