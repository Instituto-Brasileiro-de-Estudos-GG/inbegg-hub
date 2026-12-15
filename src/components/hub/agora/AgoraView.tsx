"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { liveRoom, nextRooms, debates } from "@/lib/hub/members";
import { Dialog, useDialogClose, useDialogUrl } from "@/components/ui/Dialog";
import { ErrorSummary, Field, FieldError, useZodForm } from "@/components/ui/form";
import { useToast } from "@/components/ui/Toasts";
import { useSession } from "@/lib/demo/session";
import { useMemberAction } from "../dialogs/SessionDialogs";
import { ReportDialog } from "../dialogs/ReportDialog";
import { IllustrativeBadge } from "../observatorio/Badge";
import { EmptyState } from "../States";
import { PageHead } from "../PageHead";

type Tab = "aovivo" | "programadas" | "arquivo";

/** Hub · Ágora (Figma 18:8981) com P08, P09, P10 e P11. Salas e debates de exemplo. */
export function AgoraView() {
  const run = useMemberAction();
  const { open } = useDialogUrl();
  const { role } = useSession();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("aovivo");
  const [reminders, setReminders] = useState<string[]>([]);
  const tabs: { id: Tab; label: string }[] = [
    { id: "aovivo", label: "Ao vivo" },
    { id: "programadas", label: "Programadas" },
    { id: "arquivo", label: "Arquivo" },
  ];

  const newDebate = () =>
    run(() => {
      if (role === "pesquisador" || role === "editor" || role === "admin") open("novo-debate");
      else {
        toast({ kind: "info", title: "Só pesquisadores associados", text: "Peça a verificação com ORCID ou Lattes para abrir debates." });
        open("verificacao");
      }
    });

  return (
    <div className="hub-page">
      <PageHead title="Ágora" lead="Salas temáticas para debater soberania digital, gamificação e as economias de games do Sul Global.">
        <div role="tablist" aria-label="Salas" className="hobs__filters">
          {tabs.map((t, i) => (
            <button
              key={t.id}
              id={`atab-${t.id}`}
              role="tab"
              type="button"
              className="chip mono"
              aria-selected={tab === t.id}
              aria-controls="agora-panel"
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => {
                const k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                if (!k) return;
                const next = tabs[(i + k + tabs.length) % tabs.length].id;
                setTab(next);
                document.getElementById(`atab-${next}`)?.focus();
              }}
            >
              <span className="chip__box" aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </div>
      </PageHead>

      <div className="ev-grid">
        <div id="agora-panel" role="tabpanel" aria-labelledby={`atab-${tab}`}>
          {tab !== "arquivo" && tab === "aovivo" && (
            <section className="ag-live" aria-labelledby="live-title">
              <div className="ag-live__top">
                <p className="mono ag-live__label">
                  <span className="agora-card__dot" aria-hidden="true" /> {liveRoom.label}
                </p>
                <p className="mono ag-live__time">
                  <span className="sr-only">Tempo de sala: </span>
                  {liveRoom.elapsed}
                </p>
              </div>
              <h2 id="live-title" className="display ag-live__title">
                {liveRoom.title}
              </h2>
              <p className="ag-live__lead">{liveRoom.lead}</p>
              <div className="ag-live__foot">
                <ul className="ag-flags" aria-label="Países na mesa">
                  {liveRoom.flags.map((f) => (
                    <li key={f.iso2} className={`mono tone-bg--${f.tone}`}>
                      {f.iso2}
                    </li>
                  ))}
                </ul>
                <p className="mono ag-live__meta">{liveRoom.meta}</p>
                <button type="button" data-member="" className="btn ag-live__cta" onClick={() => run({ modal: "sala", params: { id: liveRoom.id } })} aria-haspopup="dialog">
                  Entrar na sala <span className="btn__arrow" aria-hidden="true">↗</span>
                </button>
              </div>
              <IllustrativeBadge />
            </section>
          )}
          {tab === "arquivo" ? (
            <EmptyState title="Arquivo vazio" text="As salas encerradas entram aqui com gravação e transcrição. A primeira é prevista para 2027." />
          ) : (
            <>
              <h2 className="mono ev-prog__title">Próximas salas</h2>
              <ul className="ev-prog">
                {nextRooms.map((r) => {
                  const on = reminders.includes(r.id);
                  return (
                    <li key={r.id} className={`ev-item ev-item--${r.tone}`}>
                      <span className="mono ag-when">
                        {r.date}
                        <br />
                        <span className="ag-when__t">{r.time}</span>
                      </span>
                      <span>
                        <span className="ev-item__title">{r.title}</span>
                        <span className="mono ev-item__where">{r.theme}</span>
                      </span>
                      <button
                        type="button"
                        data-member=""
                        className="btn btn--outline ag-remind"
                        aria-pressed={on}
                        onClick={() =>
                          run(() => {
                            setReminders((l) => (on ? l.filter((x) => x !== r.id) : [...l, r.id]));
                            toast({ kind: "success", title: on ? "Lembrete removido" : "Lembrete criado", text: `${r.title}. Demonstração: nada foi gravado.` });
                          })
                        }
                      >
                        <span aria-hidden="true">{on ? "✓" : "◷"}</span> {on ? "Lembrete ativo" : "Lembrar"}
                        <span className="sr-only">: {r.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
        <aside className="ev-aside ag-aside">
          <section className="panel" aria-labelledby="deb-title">
            <div className="panel__head">
              <h2 id="deb-title" className="mono panel__title">
                Debates abertos
              </h2>
              <button type="button" data-member="" data-researcher="" className="link-mono panel__action" onClick={newDebate} aria-haspopup="dialog">
                Abrir debate
              </button>
            </div>
            <ul className="ag-debates">
              {debates.map((d) => (
                <li key={d.id}>
                  <button type="button" className="ag-debate" onClick={() => open("debate", { id: d.id })} aria-haspopup="dialog">
                    <span className="ag-debate__t">{d.title}</span>
                    <span className="mono ag-debate__m">
                      {d.replies} respostas · ativo {d.active}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <IllustrativeBadge />
            <div className="ag-rules">
              <p className="mono ag-rules__t">Regras da Ágora</p>
              <p>Debate com fontes. Respeito entre países e posições. Moderação pelo InBEGG e pelo Conselho Consultivo.</p>
            </div>
          </section>
        </aside>
      </div>

      <JoinDialog />
      <DebateDrawer />
      <NewDebateDialog />
      <ReportDialog />
    </div>
  );
}

/** P08 · Entrar na sala ao vivo: preferências de acessibilidade antes de entrar (marcadas por padrão, não são consentimento). */
function JoinDialog() {
  return (
    <Dialog name="sala" labelledBy="join-title">
      <JoinBody />
    </Dialog>
  );
}
function JoinBody() {
  const close = useDialogClose();
  const toast = useToast();
  const [opts, setOpts] = useState({ legendas: true, libras: true, mudo: true });
  const go = (listen: boolean) => {
    toast({ kind: "info", title: listen ? "Você está só ouvindo" : "Você entrou na sala", text: "Demonstração: a sala ao vivo entra com o provedor de vídeo." });
    close();
  };
  const items = [
    ["legendas", "Ativar legendas automáticas (PT)"],
    ["libras", "Mostrar janela de intérprete de Libras"],
    ["mudo", "Entrar com microfone desligado"],
  ] as const;
  return (
    <div className="pdlg">
      <p className="mono pdlg__eyebrow">
        {liveRoom.label} · {liveRoom.elapsed}
      </p>
      <h2 id="join-title" className="display pdlg__title">
        {liveRoom.title}
      </h2>
      <fieldset className="field">
        <legend className="mono field__label">Antes de entrar</legend>
        {items.map(([k, l]) => (
          <label key={k} className="check">
            <input type="checkbox" checked={opts[k]} onChange={(e) => setOpts((o) => ({ ...o, [k]: e.target.checked }))} />
            {l}
          </label>
        ))}
      </fieldset>
      <p className="pdlg__info">
        Regras da Ágora: debate com fontes, respeito entre países e posições. A sessão é gravada para a Biblioteca; sua voz e imagem só aparecem se você pedir a palavra.
      </p>
      <div className="pdlg__actions">
        <button type="button" className="btn btn--primary" onClick={() => go(false)}>
          Entrar na sala <span className="btn__arrow" aria-hidden="true">↗</span>
        </button>
        <button type="button" className="btn btn--outline" onClick={() => go(true)}>
          Só ouvir
        </button>
      </div>
    </div>
  );
}

/** P09 · Debate aberto (drawer). Novas respostas aparecem com aria-live polite, sem roubar o foco. */
const replySchema = z.object({ texto: z.string().trim().min(10, "Escreva pelo menos 10 caracteres.").max(4000, "Use até 4000 caracteres.") });
function DebateDrawer() {
  return (
    <Dialog name="debate" variant="drawer" labelledBy="deb-d-title">
      <DebateBody />
    </Dialog>
  );
}
function DebateBody() {
  const id = useSearchParams().get("id");
  const d = debates.find((x) => x.id === id);
  const run = useMemberAction();
  const { role } = useSession();
  const [posts, setPosts] = useState(d?.posts ?? []);
  const [live, setLive] = useState("");
  const f = useZodForm(replySchema, { texto: "" });
  if (!d)
    return (
      <h2 id="deb-d-title" className="display pdlg__title">
        Debate não encontrado
      </h2>
    );
  return (
    <div className="drawer">
      <p className="mono pdlg__eyebrow">Debate · {d.replies + posts.length - d.posts.length} respostas</p>
      <h2 id="deb-d-title" className="display drawer__title">
        {d.title}
      </h2>
      <p className="drawer__src">Aberto por {d.opener} · {d.active}</p>
      <IllustrativeBadge />
      {posts.length ? (
        <ol className="ag-posts">
          {posts.map((p, i) => (
            <li key={i} className="ag-post">
              <p>{p.text}</p>
              <p className="mono ag-post__m">
                {p.who} · {p.role} · {p.when}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="pdlg__text">As respostas deste debate aparecem aqui.</p>
      )}
      <form
        className="pdlg"
        noValidate
        onSubmit={f.submit((v) =>
          run(() => {
            setPosts((l) => [...l, { who: "Eder Bronson", role: role === "pesquisador" ? "Pesquisador" : "Membro", when: "agora", text: v.texto }]);
            setLive("Sua resposta foi publicada.");
            f.reset();
          }),
        )}
      >
        <ErrorSummary errors={f.errors} labels={{ texto: "Sua resposta" }} refEl={f.summary} />
        <Field
          as="textarea"
          name="texto"
          label="Sua resposta"
          rows={4}
          maxLength={4000}
          placeholder="Cite a fonte quando trouxer dados."
          hint={`${f.values.texto.length} / 4000`}
          value={f.values.texto}
          onChange={(e) => f.set("texto", e.target.value)}
          error={f.errors.texto}
        />
        <div className="pdlg__actions">
          <button type="submit" className="btn btn--primary">
            Responder
          </button>
          <button type="button" data-member="" className="btn btn--outline" onClick={() => run({ modal: "denunciar", params: { id: d.id } })}>
            Denunciar
          </button>
        </div>
      </form>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </div>
  );
}

/** P10 · Abrir um debate (só pesquisadores associados). */
const debateSchema = z.object({
  pergunta: z.string().trim().min(10, "Escreva a pergunta (pelo menos 10 caracteres).").max(200),
  contexto: z.string().trim().min(20, "Explique o contexto e cite as fontes (pelo menos 20 caracteres).").max(4000),
  tema: z.string().min(1, "Escolha um tema."),
});
function NewDebateDialog() {
  return (
    <Dialog name="novo-debate" labelledBy="nd-title">
      <NewDebateBody />
    </Dialog>
  );
}
function NewDebateBody() {
  const close = useDialogClose();
  const toast = useToast();
  const f = useZodForm(debateSchema, { pergunta: "", contexto: "", tema: "" });
  return (
    <form
      className="pdlg"
      noValidate
      onSubmit={f.submit(() => {
        toast({ kind: "success", title: "Debate publicado", text: "Demonstração: nada foi gravado." });
        close();
      })}
    >
      <p className="mono pdlg__eyebrow">Só pesquisadores associados</p>
      <h2 id="nd-title" className="display pdlg__title">
        Abrir um debate
      </h2>
      <ErrorSummary errors={f.errors} labels={{ pergunta: "Pergunta", contexto: "Contexto", tema: "Tema" }} refEl={f.summary} />
      <Field name="pergunta" label="Pergunta" required placeholder="Ex.: Que métrica mostra captura de valor por estúdio?" value={f.values.pergunta} onChange={(e) => f.set("pergunta", e.target.value)} error={f.errors.pergunta} />
      <Field as="textarea" name="contexto" label="Contexto" required rows={4} placeholder="Explique o problema e cite as fontes." value={f.values.contexto} onChange={(e) => f.set("contexto", e.target.value)} error={f.errors.contexto} />
      <fieldset className="field chips" aria-describedby={f.errors.tema ? "nd-t" : undefined}>
        <legend className="mono field__label" id="f-tema">
          Tema <span aria-hidden="true">*</span>
        </legend>
        <div className="chips__list">
          {["Soberania", "Regulação", "Pagamentos", "Coprodução", "Gamificação"].map((t) => (
            <label key={t} className="chip mono">
              <input type="radio" name="tema" className="chip__input" checked={f.values.tema === t} onChange={() => f.set("tema", t)} />
              <span className="chip__box" aria-hidden="true" />
              {t}
            </label>
          ))}
        </div>
        <FieldError id="nd-t" text={f.errors.tema} />
      </fieldset>
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Publicar debate
        </button>
        <button
          type="button"
          className="btn btn--outline"
          onClick={() => {
            try {
              localStorage.setItem("inbegg-debate-rascunho", JSON.stringify(f.values));
            } catch {
              /* segue */
            }
            toast({ kind: "info", title: "Rascunho salvo neste navegador" });
          }}
        >
          Salvar rascunho
        </button>
      </div>
    </form>
  );
}
