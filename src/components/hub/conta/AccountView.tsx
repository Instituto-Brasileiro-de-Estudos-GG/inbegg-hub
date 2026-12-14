"use client";

import Link from "next/link";
import { useState } from "react";
import { z } from "zod";
import { roleLabel, useSession } from "@/lib/demo/session";
import { ErrorSummary, Field, useZodForm } from "@/components/ui/form";
import { useToast } from "@/components/ui/Toasts";
import { PageHead } from "../PageHead";

const schema = z.object({
  nome: z.string().trim().min(2, "Informe o nome de exibição.").max(80),
  org: z.string().trim().max(120),
  tipo: z.string(),
  sobre: z.string().trim().max(600, "Use até 600 caracteres."),
  visivel: z.enum(["eu", "membros"]),
});
const TIPOS = ["Estúdio", "Fundo", "Governo", "Pesquisa", "Outro"];

/** Hub · Minha conta (Figma 75:33703). Demonstração: nada é gravado. */
export function AccountView() {
  const { role, mfa, user: demoUser } = useSession();
  const toast = useToast();
  const f = useZodForm(schema, { nome: demoUser.name, org: demoUser.org, tipo: "Pesquisa", sobre: "", visivel: "eu" as const });
  const [notes, setNotes] = useState({ conexoes: true, lembretes: true, newsletter: false });
  const [sessions, setSessions] = useState([
    { id: "a", device: "Chrome · macOS", where: "São Paulo · agora", current: true },
    { id: "b", device: "Safari · iPhone", where: "São Paulo · ontem", current: false },
  ]);
  const demo = (title: string) => toast({ kind: "info", title, text: "Demonstração: entra com o Supabase Auth." });

  return (
    <div className="hub-page">
      <PageHead title="Minha conta" lead="Perfil, segurança e notificações. Seus dados e consentimentos ficam na Central de Privacidade." />
      <nav aria-label="Seções da conta" className="hobs__filters acc-tabs">
        <a className="chip mono" href="#perfil">
          Perfil
        </a>
        <a className="chip mono" href="#seguranca">
          Segurança
        </a>
        <a className="chip mono" href="#notificacoes">
          Notificações
        </a>
        <Link className="chip mono" href="/hub/privacidade">
          Privacidade <span aria-hidden="true">↗</span>
        </Link>
      </nav>
      <div className="acc-grid">
        <form
          id="perfil"
          className="panel acc-panel"
          noValidate
          aria-labelledby="perfil-t"
          onSubmit={f.submit(() => toast({ kind: "success", title: "Perfil salvo", text: "Demonstração: nada foi gravado." }))}
        >
          <h2 id="perfil-t" className="mono panel__title">
            Perfil público
          </h2>
          <div className="acc-who">
            <span className="cx-card__av tone-bg--Blue acc-av" aria-hidden="true">
              {demoUser.initials}
            </span>
            <div>
              <p className="acc-who__n">{f.values.nome || demoUser.name}</p>
              <p className="mono cx-card__meta">
                {roleLabel[role]}
                {role === "membro" && " · verificação de pesquisador pendente"}
              </p>
            </div>
          </div>
          <ErrorSummary errors={f.errors} labels={{ nome: "Nome de exibição", sobre: "Sobre você" }} refEl={f.summary} />
          <div className="pdlg__row">
            <Field name="nome" label="Nome de exibição" value={f.values.nome} onChange={(e) => f.set("nome", e.target.value)} error={f.errors.nome} />
            <Field name="org" label="Organização" value={f.values.org} onChange={(e) => f.set("org", e.target.value)} />
          </div>
          <fieldset className="field chips">
            <legend className="mono field__label">Tipo</legend>
            <div className="chips__list">
              {TIPOS.map((t) => (
                <label key={t} className="chip mono">
                  <input type="radio" name="tipo" className="chip__input" checked={f.values.tipo === t} onChange={() => f.set("tipo", t)} />
                  <span className="chip__box" aria-hidden="true" />
                  {t}
                </label>
              ))}
            </div>
          </fieldset>
          <Field as="textarea" name="sobre" label="Sobre você" rows={4} maxLength={600} placeholder="Até 600 caracteres" hint={`${f.values.sobre.length} / 600`} value={f.values.sobre} onChange={(e) => f.set("sobre", e.target.value)} error={f.errors.sobre} />
          <fieldset className="field chips">
            <legend className="mono field__label">Quem vê meu perfil</legend>
            <div className="chips__list">
              {[
                ["eu", "Só eu"],
                ["membros", "Membros do Hub"],
              ].map(([v, l]) => (
                <label key={v} className="chip mono">
                  <input type="radio" name="visivel" className="chip__input" checked={f.values.visivel === v} onChange={() => f.set("visivel", v as "eu")} />
                  <span className="chip__box" aria-hidden="true" />
                  {l}
                </label>
              ))}
            </div>
            <p className="field__hint">Aparecer em Conexões é um consentimento: começa em “Só eu” e pode mudar quando quiser.</p>
          </fieldset>
          <div className="pdlg__actions">
            <button type="submit" className="btn btn--primary">
              Salvar perfil
            </button>
            <button type="button" className="btn btn--outline" onClick={f.reset}>
              Descartar
            </button>
          </div>
        </form>

        <div className="panel acc-panel">
          <section id="seguranca" aria-labelledby="seg-t">
            <h2 id="seg-t" className="mono panel__title">
              Segurança
            </h2>
            <dl className="drawer__meta acc-meta">
              <div>
                <dt className="mono">E-mail</dt>
                <dd>{demoUser.email} · verificado</dd>
              </div>
              <div>
                <dt className="mono">Senha</dt>
                <dd>Alterada há 3 meses</dd>
              </div>
              <div>
                <dt className="mono">Verificação em 2 etapas</dt>
                <dd>{mfa ? "Ativada neste navegador" : "Desativada"} · obrigatória para editor e admin</dd>
              </div>
              <div>
                <dt className="mono">Login social</dt>
                <dd>Google conectado · LinkedIn não conectado</dd>
              </div>
            </dl>
            <div className="pdlg__actions acc-act">
              <Link href="/hub/conta/2fa" className="btn btn--primary">
                {mfa ? "Reconfigurar 2FA" : "Ativar 2FA"}
              </Link>
              <button type="button" className="btn btn--outline" onClick={() => demo("Trocar senha")}>
                Trocar senha
              </button>
            </div>
            <h3 className="mono drawer__h3">Sessões ativas</h3>
            <ul className="acc-sessions">
              {sessions.map((s) => (
                <li key={s.id}>
                  <span>
                    <span className="acc-sessions__d">{s.device}</span>
                    <span className="mono cx-card__meta">{s.where}</span>
                  </span>
                  {s.current ? (
                    <span className="mono tag">Esta</span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn--outline acc-end"
                      onClick={() => {
                        setSessions((l) => l.filter((x) => x.id !== s.id));
                        toast({ kind: "success", title: "Sessão encerrada", text: s.device });
                      }}
                    >
                      Encerrar <span className="sr-only">{s.device}</span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
          <fieldset id="notificacoes" className="field acc-notes">
            <legend className="mono drawer__h3">Notificações por e-mail</legend>
            <label className="check">
              <input type="checkbox" checked={notes.conexoes} onChange={(e) => setNotes((n) => ({ ...n, conexoes: e.target.checked }))} />
              Pedidos de conexão e reuniões
            </label>
            <label className="check">
              <input type="checkbox" checked={notes.lembretes} onChange={(e) => setNotes((n) => ({ ...n, lembretes: e.target.checked }))} />
              Lembretes de salas e simpósios
            </label>
            <label className="check">
              <input type="checkbox" checked={notes.newsletter} onChange={(e) => setNotes((n) => ({ ...n, newsletter: e.target.checked }))} />
              Sinal Multipolar (newsletter mensal)
            </label>
          </fieldset>
        </div>
      </div>
    </div>
  );
}
