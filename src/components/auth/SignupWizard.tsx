"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Field, useZodForm, ErrorSummary } from "@/components/ui/form";
import { accountSchema, consentSchema, countries, orgTypes, profileSchema, PASSWORD_MIN } from "@/lib/auth/schemas";
import { auth, safeNext } from "@/lib/auth/service";
import { useSession } from "@/lib/demo/session";
import { AlertBox, AuthHead, Check, DemoNote, PasswordField, ProviderButtons, Steps, TextLink } from "./parts";

const DRAFT = "inbegg-signup-draft"; // sem senha: ela fica só na memória da página

/** /cadastro em 3 passos (Figma 21:15857, 21:16732, 21:17604). Etapa na URL: ?etapa=1|2|3. */
export function SignupWizard() {
  const router = useRouter();
  const params = useSearchParams();
  const nextParam = params.get("next");
  const step = (Number(params.get("etapa")) || 1) as 1 | 2 | 3;
  const { setRole } = useSession();

  const acc = useZodForm(accountSchema, { name: "", email: "", password: "" });
  const prof = useZodForm(profileSchema, { kind: "membro" as "membro" | "pesquisador", org: "", orgType: "estudio", country: "BR", researcherId: "" });
  const cons = useZodForm(consentSchema, { terms: false as true, adult: false as true, connections: false, cooperative: false, newsletter: false });
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<string | null>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);

  // rascunho sem senha, para sobreviver ao "voltar" do navegador
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    try {
      const d = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
      if (d?.acc) (["name", "email"] as const).forEach((k) => d.acc[k] && acc.set(k, d.acc[k]));
      if (d?.prof) (Object.keys(d.prof) as (keyof typeof prof.values)[]).forEach((k) => prof.set(k, d.prof[k]));
    } catch {
      /* segue */
    }
    // sem senha em memória não dá para pular etapas (ex.: recarregou na etapa 3)
    if (step > 1) go(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT, JSON.stringify({ acc: { name: acc.values.name, email: acc.values.email }, prof: prof.values }));
    } catch {
      /* segue */
    }
  }, [acc.values.name, acc.values.email, prof.values]);

  useEffect(() => {
    document.getElementById("auth-title")?.focus();
  }, [step]);

  function go(n: 1 | 2 | 3, replace = false) {
    const q = new URLSearchParams();
    if (n > 1) q.set("etapa", String(n));
    if (nextParam) q.set("next", nextParam);
    const url = `/cadastro${q.size ? `?${q}` : ""}`;
    if (replace) router.replace(url, { scroll: false });
    else router.push(url, { scroll: false });
  }

  const provider = async (p: "google" | "linkedin") => {
    setBusy(true);
    const r = await auth.signInWithProvider(p);
    setBusy(false);
    // com provedor, o nome e o e-mail vêm dele; seguimos para o perfil
    if (r.ok) {
      acc.set("name", acc.values.name || "Eder Bronson");
      acc.set("email", acc.values.email || "eder@inbe.gg");
      acc.set("password", "provedor-externo");
      go(2);
    }
  };

  const pw = acc.values.password;
  const rules = [
    { ok: pw.length >= PASSWORD_MIN, text: `${PASSWORD_MIN} caracteres ou mais` },
    { ok: null, text: "Não pode ser uma senha vazada (conferimos ao criar a conta)" },
  ];

  const finish = cons.submit(async (c) => {
    setBusy(true);
    setFail(null);
    const a = accountSchema.safeParse(acc.values);
    const pr = profileSchema.safeParse(prof.values);
    if (!a.success || !pr.success) {
      setBusy(false);
      go(1);
      return;
    }
    const r = await auth.signUp(a.data, pr.data, c);
    setBusy(false);
    if (!r.ok) {
      setFail(r.message);
      requestAnimationFrame(() => alertRef.current?.focus());
      return;
    }
    try {
      sessionStorage.removeItem(DRAFT);
    } catch {
      /* segue */
    }
    setRole("visitante"); // a conta só ativa depois da confirmação do e-mail
    const q = new URLSearchParams({ email: r.data.email });
    if (nextParam) q.set("next", safeNext(nextParam));
    router.push(`/verificar-email?${q}`);
  });

  const requiredOk = cons.values.terms && cons.values.adult;

  return (
    <div className="auth-card">
      <Steps current={step} />

      {step === 1 && (
        <>
          <AuthHead title="Criar conta" lead="Gratuita. Você escolhe o que fica visível no próximo passo." />
          <ProviderButtons verb="Cadastrar" onPick={provider} busy={busy} />
          <form className="auth-form" onSubmit={acc.submit(() => go(2))} noValidate>
            <ErrorSummary errors={acc.errors} labels={{ name: "Nome completo", email: "E-mail de trabalho", password: "Senha" }} refEl={acc.summary} />
            <Field name="name" label="Nome completo" autoComplete="name" value={acc.values.name} onChange={(e) => acc.set("name", e.target.value)} error={acc.errors.name} />
            <Field
              name="email"
              label="E-mail de trabalho"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="nome@estudio.com.br"
              value={acc.values.email}
              onChange={(e) => acc.set("email", e.target.value)}
              error={acc.errors.email}
            />
            <PasswordField value={pw} onChange={(v) => acc.set("password", v)} error={acc.errors.password} autoComplete="new-password" describedExtra="pw-rules" />
            <ul id="pw-rules" className="auth-rules mono" aria-live="polite">
              {rules.map((r) => (
                <li key={r.text} className={r.ok ? "is-ok" : ""}>
                  <span aria-hidden="true">{r.ok ? "✓" : "○"}</span> {r.text}
                  {r.ok !== null && <span className="sr-only">{r.ok ? ": atendido" : ": ainda não"}</span>}
                </li>
              ))}
            </ul>
            <button type="submit" className="btn btn--primary auth-submit">
              Continuar <span aria-hidden="true">→</span>
            </button>
          </form>
          <p className="auth-alt">
            Já tem conta? <TextLink href={`/entrar${nextParam ? `?next=${encodeURIComponent(safeNext(nextParam))}` : ""}`}>Entrar</TextLink>
          </p>
        </>
      )}

      {step === 2 && (
        <>
          <AuthHead title="Seu perfil" lead="Define o que você pode fazer no Hub." />
          <form className="auth-form" onSubmit={prof.submit(() => go(3))} noValidate>
            <ErrorSummary errors={prof.errors} labels={{ org: "Organização", researcherId: "ORCID ou Lattes" }} refEl={prof.summary} />
            <fieldset className="auth-kinds">
              <legend className="sr-only">Tipo de conta</legend>
              {[
                { v: "membro", t: "Membro", d: "Estúdio, fundo, publisher ou órgão público. Usa Conexões, Ágora e Cooperativa." },
                { v: "pesquisador", t: "Pesquisador associado", d: "Indica materiais e escreve na Ágora. Validação por Lattes ou ORCID." },
              ].map((k) => (
                <label key={k.v} className="auth-kind">
                  <input
                    type="radio"
                    name="kind"
                    value={k.v}
                    checked={prof.values.kind === k.v}
                    onChange={() => prof.set("kind", k.v as "membro" | "pesquisador")}
                    className="auth-kind__radio"
                    aria-describedby={`kind-${k.v}`}
                  />
                  <span>
                    <span className="mono auth-kind__title">{k.t}</span>
                    <span id={`kind-${k.v}`} className="auth-kind__text">
                      {k.d}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
            <Field name="org" label="Organização" autoComplete="organization" value={prof.values.org} onChange={(e) => prof.set("org", e.target.value)} error={prof.errors.org} />
            <Field as="select" name="orgType" label="Tipo" options={[...orgTypes]} value={prof.values.orgType} onChange={(e) => prof.set("orgType", e.target.value)} />
            <Field as="select" name="country" label="País" options={[...countries]} value={prof.values.country} onChange={(e) => prof.set("country", e.target.value)} />
            {prof.values.kind === "pesquisador" && (
              <Field
                name="researcherId"
                label="ORCID ou Lattes"
                hint="Ex.: 0000-0002-1825-0097 ou http://lattes.cnpq.br/1234567890123456. A equipe valida antes de liberar o papel."
                value={prof.values.researcherId}
                onChange={(e) => prof.set("researcherId", e.target.value)}
                error={prof.errors.researcherId}
                spellCheck={false}
              />
            )}
            <button type="submit" className="btn btn--primary auth-submit">
              Continuar <span aria-hidden="true">→</span>
            </button>
          </form>
          <p className="auth-alt">
            <button type="button" className="auth-link auth-link--btn" onClick={() => router.back()}>
              ← Voltar
            </button>
          </p>
        </>
      )}

      {step === 3 && (
        <>
          <AuthHead title="Consentimentos" lead="Nada vem marcado. Você pode mudar tudo depois na Central de Privacidade." />
          {fail && (
            <AlertBox title="Não foi possível criar a conta" refEl={alertRef}>
              {fail} <TextLink href="/cadastro">Voltar à etapa 1</TextLink>
            </AlertBox>
          )}
          <form className="auth-form" onSubmit={finish} noValidate aria-busy={busy}>
            <ErrorSummary errors={cons.errors} labels={{ terms: "Termos e Privacidade", adult: "Idade" }} refEl={cons.summary} />
            <fieldset className="auth-group">
              <legend className="mono auth-group__legend">Para criar a conta</legend>
              <Check
                name="terms"
                checked={cons.values.terms}
                onChange={(v) => cons.set("terms", v as true)}
                tag="obrigatório"
                label={
                  <>
                    Aceito os{" "}
                    <a href="/termos" target="_blank" rel="noopener">
                      Termos de Uso<span className="sr-only"> (abre em nova aba)</span>
                    </a>{" "}
                    e li a{" "}
                    <a href="/privacidade" target="_blank" rel="noopener">
                      Política de Privacidade<span className="sr-only"> (abre em nova aba)</span>
                    </a>
                  </>
                }
                hint="Base legal: execução de contrato (LGPD, art. 7º, V). Links abrem em nova aba."
                error={cons.errors.terms}
              />
              <Check name="adult" checked={cons.values.adult} onChange={(v) => cons.set("adult", v as true)} tag="obrigatório" label="Declaro ter 18 anos ou mais" hint="O Hub é um serviço profissional destinado a adultos." error={cons.errors.adult} />
            </fieldset>
            <fieldset className="auth-group">
              <legend className="mono auth-group__legend">Escolhas suas</legend>
              <Check name="connections" checked={cons.values.connections} onChange={(v) => cons.set("connections", v)} tag="opcional" label="Aparecer nas sugestões de Conexões" hint="Seu nome, organização e país ficam visíveis para outros membros." />
              <Check name="cooperative" checked={cons.values.cooperative} onChange={(v) => cons.set("cooperative", v)} tag="opcional" label="Compartilhar dados anônimos com a Cooperativa" hint="Seus números entram agregados, em grupos de 5 ou mais estúdios." />
              <Check name="newsletter" checked={cons.values.newsletter} onChange={(v) => cons.set("newsletter", v)} tag="opcional" label="Receber o Sinal Multipolar por e-mail" hint="Uma edição por mês. Cancelamento em um clique." />
            </fieldset>
            <button type="submit" className={`btn btn--primary auth-submit ${requiredOk ? "" : "is-pending"}`} disabled={busy} aria-describedby="req-note">
              {busy ? "Criando conta…" : "Criar conta"}
            </button>
            <p id="req-note" className="sr-only">
              {requiredOk ? "" : "Marque os dois itens obrigatórios para criar a conta."}
            </p>
          </form>
          <p className="auth-legal mono">Controlador: Instituto Brasileiro de Estudos em Games. Encarregado (DPO): privacidade@inbe.gg</p>
          <p className="auth-alt">
            <button type="button" className="auth-link auth-link--btn" onClick={() => router.back()}>
              ← Voltar
            </button>
          </p>
          <DemoNote>usar a senha 1234567890 mostra o erro de senha vazada.</DemoNote>
        </>
      )}
    </div>
  );
}
