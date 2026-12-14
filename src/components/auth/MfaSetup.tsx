"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Field, useZodForm, ErrorSummary } from "@/components/ui/form";
import { otpSchema } from "@/lib/auth/schemas";
import { auth } from "@/lib/auth/service";
import { useSession } from "@/lib/demo/session";
import { AlertBox, AuthHead, DemoNote, TextLink } from "./parts";

/** /hub/conta/2fa (Figma 75:35232). Depois de ativar, mostra os 10 códigos de recuperação. */
export function MfaSetup() {
  const router = useRouter();
  const { isMember, ready, setMfa } = useSession();
  const [secret, setSecret] = useState("");
  const [svg, setSvg] = useState("");
  const [codes, setCodes] = useState<string[] | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<string | null>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const f = useZodForm(otpSchema, { code: "", trust: false });

  useEffect(() => {
    if (ready && !isMember) router.replace("/entrar?next=/hub/conta/2fa");
  }, [ready, isMember, router]);

  useEffect(() => {
    auth.enrollMfa().then(async (r) => {
      if (!r.ok) return;
      setSecret(r.data.secret);
      // cores vêm do CSS (currentColor); o quadro do QR fica sempre no tema claro para leitura
      const raw = await QRCode.toString(r.data.uri, { type: "svg", margin: 0 });
      setSvg(raw.replace(/<path fill="[^"]*" d="M0 0h\d+v\d+H0z"\/>/, "").replace(/stroke="#[0-9a-f]+"/i, 'stroke="currentColor"'));
    });
  }, []);

  const onSubmit = f.submit(async (v) => {
    setBusy(true);
    setFail(null);
    const r = await auth.confirmMfaEnrollment(v.code);
    setBusy(false);
    if (!r.ok) {
      setFail(r.message);
      requestAnimationFrame(() => alertRef.current?.focus());
      return;
    }
    setMfa(true);
    setCodes(r.data.recoveryCodes);
    requestAnimationFrame(() => document.getElementById("codes-title")?.focus());
  });

  const download = () => {
    const blob = new Blob([`InBEGG · códigos de recuperação do 2FA\nCada código vale uma vez.\n\n${codes!.join("\n")}\n`], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "inbegg-codigos-de-recuperacao.txt";
    a.click();
    URL.revokeObjectURL(a.href);
    setSaved(true);
  };

  if (codes)
    return (
      <div className="auth-card">
        <AuthHead id="codes-title" eyebrow="/conta · segurança" title="2FA ativado" lead="Guarde estes 10 códigos num lugar seguro. Cada um vale uma vez, se você perder o celular." />
        <ol className="auth-codes mono" aria-label="Códigos de recuperação">
          {codes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ol>
        <div className="auth-row">
          <button type="button" className="btn btn--outline" onClick={download}>
            Baixar .txt
          </button>
          <button type="button" className="btn btn--outline" onClick={() => navigator.clipboard?.writeText(codes.join("\n")).then(() => setSaved(true))}>
            Copiar
          </button>
        </div>
        <label className="auth-check auth-check--inline">
          <input type="checkbox" className="auth-check__box" checked={saved} onChange={(e) => setSaved(e.target.checked)} />
          <span className="auth-check__label">Guardei os códigos</span>
        </label>
        <button type="button" className="btn btn--primary auth-submit" disabled={!saved} onClick={() => router.push("/hub/conta")}>
          Concluir
        </button>
      </div>
    );

  return (
    <div className="auth-card">
      <AuthHead eyebrow="/conta · segurança" title="Ative o 2FA" lead="Escaneie o QR code com um app autenticador e confirme com o primeiro código." />
      <div className="auth-qr">
        <div className="auth-qr__img" data-theme="light" role="img" aria-label="QR code para o app autenticador" dangerouslySetInnerHTML={{ __html: svg }} />
        <div>
          <p className="mono field__label">Segredo</p>
          <p className="mono auth-qr__secret">{secret.replace(/(.{4})/g, "$1 ").trim()}</p>
          <p className="field__hint">Não consegue escanear? Digite este segredo no app.</p>
        </div>
      </div>
      {fail && (
        <AlertBox title="Código não confere" refEl={alertRef}>
          {fail}
        </AlertBox>
      )}
      <form className="auth-form" onSubmit={onSubmit} noValidate aria-busy={busy}>
        <ErrorSummary errors={f.errors} labels={{ code: "Primeiro código" }} refEl={f.summary} />
        <Field
          name="code"
          label="Primeiro código"
          autoComplete="one-time-code"
          inputMode="numeric"
          maxLength={6}
          placeholder="000 000"
          className="auth-otp"
          value={f.values.code}
          onChange={(e) => f.set("code", e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
          error={f.errors.code}
        />
        <div className="auth-row">
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? "Ativando…" : "Ativar"}
          </button>
          <TextLink href="/hub/conta">Cancelar</TextLink>
        </div>
      </form>
      <p className="auth-note">Guarde os 10 códigos de recuperação que aparecem depois da ativação.</p>
      <DemoNote>qualquer código de 6 dígitos ativa, menos 000000.</DemoNote>
    </div>
  );
}
