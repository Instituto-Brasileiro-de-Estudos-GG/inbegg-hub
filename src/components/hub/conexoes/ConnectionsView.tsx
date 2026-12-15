"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { z } from "zod";
import { profiles, kindLabel, meetings as seedMeetings, meetingDays, type Kind, type Meeting, type Profile } from "@/lib/hub/members";
import { Dialog, useDialogClose, useDialogUrl } from "@/components/ui/Dialog";
import { ErrorSummary, Field, FieldError, useZodForm } from "@/components/ui/form";
import { useToast } from "@/components/ui/Toasts";
import { Popover } from "@/components/ui/Popover";
import { useMemberAction, ConfirmDialog } from "../dialogs/SessionDialogs";
import { ReportDialog } from "../dialogs/ReportDialog";
import { IllustrativeBadge } from "../observatorio/Badge";
import { EmptyState } from "../States";
import { PageHead } from "../PageHead";

const byId = (id: string | null) => profiles.find((p) => p.id === id);

/** Converte "AAAA-MM-DD" + "HH:mm" em BRT para o horário no fuso da outra parte (Intl, sem libs). */
function inTz(day: string, time: string, tz: string) {
  const [y, m, d] = day.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d, hh + 3, mm)); // BRT = UTC−3, sem horário de verão
  return new Intl.DateTimeFormat("pt-BR", { timeZone: tz, hour: "2-digit", minute: "2-digit" }).format(utc);
}

const corridorsList = ["Corredor africano", "Sudeste Asiático", "Oriente Médio", "Corredor asiático", "Institucional"];
const statusLabel = { confirmada: "Confirmada", responder: "Responder", pendente: "Pendente" } as const;

/** Hub · Conexões (Figma 18:8617) com P05, P06, P07, P11, P22 e P23. Perfis e reuniões de exemplo. */
export function ConnectionsView() {
  const run = useMemberAction();
  const { open } = useDialogUrl();
  const toast = useToast();
  const [kind, setKind] = useState<"todos" | Kind>("todos");
  const [corridor, setCorridor] = useState<string | null>(null);
  const [day, setDay] = useState(meetingDays[0].id);
  const [list, setList] = useState<Meeting[]>(seedMeetings);
  const [connected, setConnected] = useState<string[]>([]);

  const shown = profiles.filter((p) => (kind === "todos" || p.kind === kind) && (!corridor || p.corridor === corridor));
  const dayMeetings = list.filter((m) => m.day === day).sort((a, b) => a.time.localeCompare(b.time));

  const kinds: { id: "todos" | Kind; label: string }[] = [
    { id: "todos", label: "Todos" },
    { id: "estudio", label: "Estúdios" },
    { id: "fundo", label: "Fundos" },
    { id: "publisher", label: "Publishers" },
    { id: "governo", label: "Governo" },
  ];

  return (
    <div className="hub-page">
      <PageHead title="Conexões" lead="Encontre estúdios, fundos, publishers e órgãos públicos nos corredores do Sul Global.">
        <div className="hobs__filters">
          <div role="group" aria-label="Tipo de organização" className="hobs__chips">
            {kinds.map((k) => (
              <button key={k.id} type="button" className="chip mono" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>
                <span className="chip__box" aria-hidden="true" />
                {k.label}
              </button>
            ))}
          </div>
          <Popover
            title="Filtrar por corredor"
            buttonClass="chip mono hobs__dd"
            panelClass="pop-countries"
            label={
              <>
                {corridor ?? "Corredor"} <span aria-hidden="true">▾</span>
              </>
            }
          >
            {(close) => (
              <fieldset className="pop-countries__set">
                <legend className="mono pop__title">Corredor</legend>
                {[null, ...corridorsList].map((c) => (
                  <label key={c ?? "todos"} className="pop-countries__opt">
                    <input
                      type="radio"
                      name="corredor"
                      checked={corridor === c}
                      onChange={() => {
                        setCorridor(c);
                        close();
                      }}
                    />
                    {c ?? "Todos os corredores"}
                  </label>
                ))}
              </fieldset>
            )}
          </Popover>
        </div>
      </PageHead>

      <div className="cx-grid">
        <section aria-labelledby="sug-title">
          <h2 id="sug-title" className="mono ev-prog__title cx-title">
            Sugestões para você · perfis de exemplo <IllustrativeBadge />
          </h2>
          <p className="sr-only" aria-live="polite">
            {shown.length} perfis
          </p>
          {shown.length ? (
            <ul className="cx-cards">
              {shown.map((p) => (
                <li key={p.id} className="cx-card">
                  <div className="cx-card__head">
                    <span className={`cx-card__av tone-bg--${p.tone}`} aria-hidden="true">
                      {p.initials}
                    </span>
                    <div>
                      <h3 className="cx-card__name">{p.name}</h3>
                      <p className="mono cx-card__meta">
                        {kindLabel[p.kind]} · {p.city}, {p.iso2}
                      </p>
                    </div>
                    <p className="cx-card__match">
                      <span className="mono">Match</span>
                      <strong className="display">{p.match}%</strong>
                    </p>
                  </div>
                  <span className="cx-card__bar" aria-hidden="true">
                    <span style={{ transform: `scaleX(${p.match / 100})` }} />
                  </span>
                  <p className="cx-card__corr">
                    <span aria-hidden="true">▪</span> {p.corridor}
                  </p>
                  <ul className="drawer__tags">
                    {p.tags.map((t) => (
                      <li key={t} className="cx-tag">
                        {t}
                      </li>
                    ))}
                  </ul>
                  <div className="cx-card__actions">
                    {connected.includes(p.id) ? (
                      <button type="button" className="btn btn--outline" onClick={() => open("remover", { id: p.id })} aria-haspopup="dialog">
                        Conectado <span className="sr-only">com {p.name}. Remover conexão</span>
                      </button>
                    ) : (
                      <button type="button" data-member="" className="btn btn--primary" onClick={() => run({ modal: "conectar", params: { id: p.id } })} aria-haspopup="dialog">
                        Conectar <span className="btn__arrow" aria-hidden="true">↗</span>
                        <span className="sr-only"> com {p.name}</span>
                      </button>
                    )}
                    <button type="button" className="btn btn--outline" onClick={() => open("perfil", { id: p.id })} aria-haspopup="dialog">
                      Ver perfil <span className="sr-only">de {p.name}</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Nenhum perfil com esse filtro"
              text="Tente outro tipo de organização ou corredor."
              action={
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => {
                    setKind("todos");
                    setCorridor(null);
                  }}
                >
                  Limpar filtros
                </button>
              }
            />
          )}
        </section>

        <aside className="panel cx-meet" aria-labelledby="meet-title">
          <h2 id="meet-title" className="mono panel__title">
            Minhas reuniões
          </h2>
          <p className="mono cx-meet__sub">Hub multipolar · combinadas entre membros</p>
          <div role="group" aria-label="Dia" className="cx-days">
            {meetingDays.map((d) => (
              <button key={d.id} type="button" className="cx-day" aria-pressed={day === d.id} onClick={() => setDay(d.id)}>
                <span className="mono">{d.wd}</span>
                <span className="display">{d.d}</span>
              </button>
            ))}
          </div>
          {dayMeetings.length ? (
            <ul className="cx-mlist">
              {dayMeetings.map((m) => {
                const p = byId(m.with)!;
                return (
                  <li key={m.id} className="cx-m">
                    <span className="mono cx-m__time">{m.time}</span>
                    <span>
                      <span className="cx-m__who">{p.name}</span>
                      <span className="mono cx-m__fmt">{m.format}</span>
                    </span>
                    {m.status === "responder" ? (
                      <button type="button" data-member="" className="mono cx-m__st cx-m__st--responder" onClick={() => run({ modal: "responder", params: { id: m.id } })} aria-haspopup="dialog">
                        Responder <span aria-hidden="true">↗</span>
                        <span className="sr-only"> à proposta de {p.name}</span>
                      </button>
                    ) : (
                      <span className={`mono cx-m__st cx-m__st--${m.status}`}>{statusLabel[m.status]}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="cx-m__empty">Nenhuma reunião neste dia.</p>
          )}
          <p className="cx-meet__note">Online ou presencial: quem convida sugere e a outra parte aceita ou propõe outro formato.</p>
          <IllustrativeBadge />
          <button type="button" data-member="" className="btn btn--primary cx-meet__cta" onClick={() => run({ modal: "reuniao", params: { id: "savana" } })} aria-haspopup="dialog">
            Solicitar reunião <span className="btn__arrow" aria-hidden="true">↗</span>
          </button>
        </aside>
      </div>

      <ProfileDrawer />
      <ConnectDialog onSent={(id) => setConnected((c) => [...c, id])} />
      <ProposeDialog
        onSent={(m) => {
          setList((l) => [...l, m]);
          setDay(m.day);
        }}
      />
      <RespondDialog
        list={list}
        onAnswer={(id, patch) => setList((l) => (patch === null ? l.filter((m) => m.id !== id) : l.map((m) => (m.id === id ? { ...m, ...patch } : m))))}
      />
      <RemoveConfirm
        onRemove={(id) => {
          setConnected((c) => c.filter((x) => x !== id));
          setList((l) => l.filter((m) => m.with !== id));
          toast({ kind: "info", title: "Conexão removida", text: "Demonstração: nada foi gravado." });
        }}
      />
      <ReportDialog />
    </div>
  );
}

function RemoveConfirm({ onRemove }: { onRemove: (id: string) => void }) {
  const id = useSearchParams().get("id");
  const p = byId(id);
  return (
    <ConfirmDialog
      name="remover"
      title="Remover esta conexão?"
      text={`${p?.name ?? "A outra parte"} deixa de ver seus dados de contato e as reuniões marcadas são canceladas.`}
      confirmLabel="Remover conexão"
      onConfirm={() => id && onRemove(id)}
    />
  );
}

/** P05 · Perfil completo (drawer). */
function ProfileDrawer() {
  return (
    <Dialog name="perfil" variant="drawer" labelledBy="prof-title">
      <ProfileBody />
    </Dialog>
  );
}
function ProfileBody() {
  const p = byId(useSearchParams().get("id"));
  const run = useMemberAction();
  if (!p)
    return (
      <h2 id="prof-title" className="display pdlg__title">
        Perfil não encontrado
      </h2>
    );
  const rows = [
    ["Corredores", p.corridors ?? p.corridor],
    ["Procura", p.seeks],
    ["Oferece", p.offers],
    ["Visibilidade", "Perfil visível a membros (consentido)"],
    ["Por que o match", p.why],
  ].filter(([, v]) => v) as [string, string][];
  return (
    <div className="drawer">
      <p className="mono pdlg__eyebrow">Perfil de exemplo · match {p.match}%</p>
      <h2 id="prof-title" className="display drawer__title">
        {p.name}
      </h2>
      <div className="cx-card__head">
        <span className={`cx-card__av tone-bg--${p.tone}`} aria-hidden="true">
          {p.initials}
        </span>
        <div>
          <p className="cx-card__name">{p.name}</p>
          <p className="mono cx-card__meta">
            {kindLabel[p.kind]} · {p.city}, {p.iso2}
            {p.size && ` · ${p.size}`}
          </p>
        </div>
      </div>
      {p.about && <p className="drawer__lead">{p.about}</p>}
      <ul className="drawer__tags">
        {[...p.tags, ...(p.langs ? [p.langs] : [])].map((t) => (
          <li key={t} className="mono tag">
            {t}
          </li>
        ))}
      </ul>
      <dl className="drawer__meta">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="mono">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="pdlg__actions">
        <button type="button" data-member="" className="btn btn--primary" onClick={() => run({ modal: "conectar", params: { id: p.id } })}>
          Conectar <span className="btn__arrow" aria-hidden="true">↗</span>
        </button>
        <button type="button" data-member="" className="btn btn--outline" onClick={() => run({ modal: "reuniao", params: { id: p.id } })}>
          Pedir reunião
        </button>
      </div>
      <button type="button" data-member="" className="link-mono cx-report" onClick={() => run({ modal: "denunciar", params: { id: p.id } })}>
        Denunciar perfil
      </button>
      <IllustrativeBadge />
    </div>
  );
}

/** P06 · Pedido de conexão. */
const connectSchema = z.object({
  motivo: z.string().min(1, "Escolha um motivo."),
  mensagem: z.string().trim().max(300, "Use até 300 caracteres."),
});
function ConnectDialog({ onSent }: { onSent: (id: string) => void }) {
  return (
    <Dialog name="conectar" labelledBy="con-title">
      <ConnectBody onSent={onSent} />
    </Dialog>
  );
}
function ConnectBody({ onSent }: { onSent: (id: string) => void }) {
  const p = byId(useSearchParams().get("id"));
  const close = useDialogClose();
  const toast = useToast();
  const f = useZodForm(connectSchema, { motivo: "", mensagem: "" });
  if (!p) return <h2 id="con-title">Perfil não encontrado</h2>;
  return (
    <form
      className="pdlg"
      noValidate
      onSubmit={f.submit(() => {
        onSent(p.id);
        toast({ kind: "success", title: "Conexão enviada", text: `${p.name} vai receber seu pedido. Demonstração: nada foi gravado.` });
        close();
      })}
    >
      <p className="mono pdlg__eyebrow">Para {p.name}</p>
      <h2 id="con-title" className="display pdlg__title">
        Apresente-se
      </h2>
      <p className="pdlg__text">A outra parte vê seu nome, organização e esta mensagem. Ela pode aceitar, recusar ou ignorar.</p>
      <ErrorSummary errors={f.errors} labels={{ motivo: "Motivo", mensagem: "Mensagem" }} refEl={f.summary} />
      <fieldset className="field chips" aria-describedby={f.errors.motivo ? "con-m" : undefined}>
        <legend className="mono field__label" id="f-motivo">
          Motivo <span aria-hidden="true">*</span>
        </legend>
        <div className="chips__list">
          {["Investimento", "Coprodução", "Publishing", "Pesquisa"].map((m) => (
            <label key={m} className="chip mono">
              <input type="radio" name="motivo" className="chip__input" checked={f.values.motivo === m} onChange={() => f.set("motivo", m)} />
              <span className="chip__box" aria-hidden="true" />
              {m}
            </label>
          ))}
        </div>
        <FieldError id="con-m" text={f.errors.motivo} />
      </fieldset>
      <Field
        as="textarea"
        name="mensagem"
        label="Mensagem (opcional)"
        rows={4}
        maxLength={300}
        placeholder="Em até 300 caracteres, diga o que você propõe."
        hint={`${f.values.mensagem.length} / 300`}
        value={f.values.mensagem}
        onChange={(e) => f.set("mensagem", e.target.value)}
        error={f.errors.mensagem}
      />
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Enviar pedido
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

/** P07 · Propor reunião. Só quem tem conexão aceita propõe (SPEC); em demonstração, liberado. */
const proposeSchema = z.object({
  formato: z.enum(["Online", "Presencial", "A combinar"], { errorMap: () => ({ message: "Escolha o formato." }) }),
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Escolha a data."),
  hora: z.string().regex(/^\d{2}:\d{2}$/, "Escolha o horário."),
  pauta: z.string().trim().min(10, "Escreva a pauta (pelo menos 10 caracteres).").max(500),
});
function ProposeDialog({ onSent }: { onSent: (m: Meeting) => void }) {
  return (
    <Dialog name="reuniao" labelledBy="pro-title">
      <ProposeBody onSent={onSent} />
    </Dialog>
  );
}
function ProposeBody({ onSent }: { onSent: (m: Meeting) => void }) {
  const p = byId(useSearchParams().get("id")) ?? profiles[1];
  const close = useDialogClose();
  const toast = useToast();
  const f = useZodForm(proposeSchema, { formato: "" as unknown as "Online", data: meetingDays[1].id, hora: "11:00", pauta: "" });
  const other = useMemo(() => (f.values.data && f.values.hora ? inTz(f.values.data, f.values.hora, p.tz) : ""), [f.values.data, f.values.hora, p.tz]);
  return (
    <form
      className="pdlg"
      noValidate
      onSubmit={f.submit((v) => {
        onSent({ id: `m${Date.now()}`, day: v.data, time: v.hora, with: p.id, format: `${v.formato} · aguarda ${p.name}`, status: "pendente", agenda: v.pauta });
        toast({ kind: "success", title: "Proposta enviada", text: `${p.name} pode aceitar ou sugerir outro horário. Demonstração: nada foi gravado.` });
        close();
      })}
    >
      <p className="mono pdlg__eyebrow">Hub multipolar · para {p.name}</p>
      <h2 id="pro-title" className="display pdlg__title">
        Propor uma reunião
      </h2>
      <ErrorSummary errors={f.errors} labels={{ formato: "Formato", data: "Data", hora: "Horário", pauta: "Pauta" }} refEl={f.summary} />
      <fieldset className="field chips" aria-describedby={f.errors.formato ? "pro-f" : undefined}>
        <legend className="mono field__label" id="f-formato">
          Formato (vocês decidem)
        </legend>
        <div className="chips__list">
          {(["Online", "Presencial", "A combinar"] as const).map((m) => (
            <label key={m} className="chip mono">
              <input type="radio" name="formato" className="chip__input" checked={f.values.formato === m} onChange={() => f.set("formato", m)} />
              <span className="chip__box" aria-hidden="true" />
              {m === "A combinar" ? "Deixar para combinar" : m}
            </label>
          ))}
        </div>
        <FieldError id="pro-f" text={f.errors.formato} />
      </fieldset>
      <div className="pdlg__row">
        <Field name="data" label="Data sugerida" type="date" min="2026-12-10" value={f.values.data} onChange={(e) => f.set("data", e.target.value)} error={f.errors.data} />
        <Field name="hora" label="Horário (seu fuso · BRT)" type="time" step={900} value={f.values.hora} onChange={(e) => f.set("hora", e.target.value)} error={f.errors.hora} />
      </div>
      <p className="pdlg__note" aria-live="polite">
        {p.name} vê o horário no fuso dela ({p.city} · {other}).
      </p>
      <Field
        as="textarea"
        name="pauta"
        label="Pauta"
        rows={3}
        placeholder="Ex.: apresentar o vertical slice e conversar sobre publishing na África do Sul"
        value={f.values.pauta}
        onChange={(e) => f.set("pauta", e.target.value)}
        error={f.errors.pauta}
      />
      <p className="pdlg__info">
        A outra parte pode aceitar, sugerir outro horário ou outro formato. Online: link da sala com legenda gerado na confirmação. Presencial: o local é combinado entre vocês. Confirmada, a reunião vai para o e-mail dos dois com arquivo .ics.
      </p>
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Enviar proposta
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

/** P23 · Responder proposta de reunião (aceitar, outro horário, outro formato, recusar). */
const answerSchema = z
  .object({
    resp: z.enum(["aceitar", "horario", "formato", "recusar"], { errorMap: () => ({ message: "Escolha sua resposta." }) }),
    data: z.string(),
    hora: z.string(),
    formato: z.string(),
    obs: z.string().max(300),
  })
  .refine((v) => v.resp !== "horario" || (v.data && v.hora), { message: "Sugira data e horário.", path: ["data"] })
  .refine((v) => v.resp !== "formato" || v.formato, { message: "Escolha o formato que você prefere.", path: ["formato"] });

function RespondDialog({ list, onAnswer }: { list: Meeting[]; onAnswer: (id: string, patch: Partial<Meeting> | null) => void }) {
  return (
    <Dialog name="responder" labelledBy="res-title">
      <RespondBody list={list} onAnswer={onAnswer} />
    </Dialog>
  );
}
function RespondBody({ list, onAnswer }: { list: Meeting[]; onAnswer: (id: string, patch: Partial<Meeting> | null) => void }) {
  const id = useSearchParams().get("id");
  const m = list.find((x) => x.id === id);
  const p: Profile | undefined = m ? byId(m.with) : undefined;
  const close = useDialogClose();
  const toast = useToast();
  const f = useZodForm(answerSchema, { resp: "" as unknown as "aceitar", data: m?.day ?? "", hora: m?.time ?? "", formato: "", obs: "" });
  if (!m || !p)
    return (
      <h2 id="res-title" className="display pdlg__title">
        Proposta não encontrada
      </h2>
    );
  const proposedFormat = m.format.replace(/^Proposta: /, "").replace(/ · aguarda você$/, "");
  const opts = [
    ["aceitar", "Aceitar"],
    ["horario", "Sugerir outro horário"],
    ["formato", "Sugerir outro formato"],
    ["recusar", "Recusar"],
  ] as const;
  return (
    <form
      className="pdlg"
      noValidate
      onSubmit={f.submit((v) => {
        if (v.resp === "aceitar") onAnswer(m.id, { status: "confirmada", format: proposedFormat.charAt(0).toUpperCase() + proposedFormat.slice(1) });
        else if (v.resp === "recusar") onAnswer(m.id, null);
        else if (v.resp === "horario") onAnswer(m.id, { status: "pendente", day: v.data, time: v.hora, format: `Novo horário · aguarda ${p.name}` });
        else onAnswer(m.id, { status: "pendente", format: `${v.formato}${v.obs ? ` · ${v.obs}` : ""} · aguarda ${p.name}` });
        toast({
          kind: v.resp === "recusar" ? "info" : "success",
          title: v.resp === "aceitar" ? "Reunião confirmada" : v.resp === "recusar" ? "Proposta recusada" : "Contraproposta enviada",
          text: "Demonstração: nada foi gravado.",
        });
        close();
      })}
    >
      <p className="mono pdlg__eyebrow">Hub multipolar · de {p.name}</p>
      <h2 id="res-title" className="display pdlg__title">
        Proposta de reunião
      </h2>
      <dl className="drawer__meta">
        <div>
          <dt className="mono">Quando</dt>
          <dd>
            {meetingDays.find((d) => d.id === m.day)?.wd}, {m.day.slice(8)} dez · {m.time} BRT ({p.city} · {inTz(m.day, m.time, p.tz)})
          </dd>
        </div>
        <div>
          <dt className="mono">Formato proposto</dt>
          <dd>{proposedFormat.charAt(0).toUpperCase() + proposedFormat.slice(1)}</dd>
        </div>
        {m.agenda && (
          <div>
            <dt className="mono">Pauta</dt>
            <dd>{m.agenda}</dd>
          </div>
        )}
      </dl>
      <ErrorSummary errors={f.errors} labels={{ resp: "Resposta", data: "Data e horário", formato: "Formato" }} refEl={f.summary} />
      <fieldset className="field chips" aria-describedby={f.errors.resp ? "res-r" : undefined}>
        <legend className="mono field__label" id="f-resp">
          Sua resposta
        </legend>
        <div className="chips__list">
          {opts.map(([v, l]) => (
            <label key={v} className="chip mono">
              <input type="radio" name="resp" className="chip__input" checked={f.values.resp === v} onChange={() => f.set("resp", v)} />
              <span className="chip__box" aria-hidden="true" />
              {l}
            </label>
          ))}
        </div>
        <FieldError id="res-r" text={f.errors.resp} />
      </fieldset>
      {f.values.resp === "horario" && (
        <div className="pdlg__row">
          <Field name="data" label="Nova data" type="date" value={f.values.data} onChange={(e) => f.set("data", e.target.value)} error={f.errors.data} />
          <Field name="hora" label="Novo horário (BRT)" type="time" step={900} value={f.values.hora} onChange={(e) => f.set("hora", e.target.value)} />
        </div>
      )}
      {f.values.resp === "formato" && (
        <>
          <fieldset className="field chips" aria-describedby={f.errors.formato ? "res-f" : undefined}>
            <legend className="mono field__label" id="f-formato">
              Formato que você prefere
            </legend>
            <div className="chips__list">
              {["Online", "Presencial"].map((x) => (
                <label key={x} className="chip mono">
                  <input type="radio" name="formato2" className="chip__input" checked={f.values.formato === x} onChange={() => f.set("formato", x)} />
                  <span className="chip__box" aria-hidden="true" />
                  {x}
                </label>
              ))}
            </div>
            <FieldError id="res-f" text={f.errors.formato} />
          </fieldset>
          <Field name="obs" label="Local ou observação (opcional)" placeholder="Ex.: posso encontrar em São Paulo na semana seguinte" value={f.values.obs} onChange={(e) => f.set("obs", e.target.value)} />
        </>
      )}
      <p className="pdlg__info">A reunião só fica confirmada quando os dois concordam com data, horário e formato. Cada mudança volta para a outra parte.</p>
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Enviar resposta
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
