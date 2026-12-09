"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { Dialog, useDialogClose } from "@/components/ui/Dialog";
import { ErrorSummary, Field, FieldError, useZodForm } from "@/components/ui/form";
import { useToast } from "@/components/ui/Toasts";
import { allEvents } from "@/lib/hub/events";
import { demoUser } from "@/lib/demo/session";
import { IllustrativeBadge } from "../observatorio/Badge";

const schema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome."),
  email: z.string().trim().email("Informe um e-mail válido."),
  org: z.string().trim().max(160),
  modo: z.enum(["presencial", "online"], { errorMap: () => ({ message: "Escolha como vai participar." }) }),
  acess: z.string().trim().max(500, "Use até 500 caracteres."),
  lembrete: z.boolean(),
});

/** P14 · Inscrição no evento (Figma 81:43230). O lembrete por e-mail começa desmarcado (LGPD). */
export function SignupDialog() {
  return (
    <Dialog name="inscricao" labelledBy="ins-title">
      <SignupBody />
    </Dialog>
  );
}

function SignupBody() {
  const id = useSearchParams().get("id");
  const ev = allEvents.find((e) => e.id === id) ?? allEvents[0];
  const close = useDialogClose();
  const toast = useToast();
  const f = useZodForm(schema, { nome: demoUser.name, email: demoUser.email, org: demoUser.org, modo: "" as unknown as "online", acess: "", lembrete: false });
  return (
    <form
      className="pdlg"
      noValidate
      onSubmit={f.submit(() => {
        toast({ kind: "success", title: "Inscrição confirmada", text: `${ev.title}. Demonstração: nada foi gravado.` });
        close();
      })}
    >
      <p className="mono pdlg__eyebrow">
        {ev.year} · {ev.title}
      </p>
      <h2 id="ins-title" className="display pdlg__title">
        Inscrição no evento
      </h2>
      <ErrorSummary errors={f.errors} labels={{ nome: "Nome", email: "E-mail", modo: "Participação", acess: "Acessibilidade" }} refEl={f.summary} />
      <div className="pdlg__row">
        <Field name="nome" label="Nome" required autoComplete="name" value={f.values.nome} onChange={(e) => f.set("nome", e.target.value)} error={f.errors.nome} />
        <Field name="email" label="E-mail" required type="email" autoComplete="email" value={f.values.email} onChange={(e) => f.set("email", e.target.value)} error={f.errors.email} />
      </div>
      <Field name="org" label="Organização" autoComplete="organization" value={f.values.org} onChange={(e) => f.set("org", e.target.value)} />
      <fieldset className="field chips" aria-describedby={f.errors.modo ? "ins-m" : undefined}>
        <legend className="mono field__label" id="f-modo">
          Participação <span aria-hidden="true">*</span>
        </legend>
        <div className="chips__list">
          {[
            ["presencial", "Presencial"],
            ["online", "Online (transmissão)"],
          ].map(([v, l]) => (
            <label key={v} className="chip mono">
              <input type="radio" name="modo" className="chip__input" checked={f.values.modo === v} onChange={() => f.set("modo", v as "online")} />
              <span className="chip__box" aria-hidden="true" />
              {l}
            </label>
          ))}
        </div>
        <FieldError id="ins-m" text={f.errors.modo} />
      </fieldset>
      <Field
        name="acess"
        label="Precisa de algum recurso de acessibilidade? (opcional)"
        placeholder="Ex.: intérprete de Libras, assento reservado, legenda"
        hint="Usado só para preparar o evento e apagado 30 dias depois."
        value={f.values.acess}
        onChange={(e) => f.set("acess", e.target.value)}
        error={f.errors.acess}
      />
      <label className="check">
        <input type="checkbox" checked={f.values.lembrete} onChange={(e) => f.set("lembrete", e.target.checked)} />
        Quero receber o lembrete por e-mail 1 dia antes
      </label>
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Confirmar inscrição
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

/** P15 · Gravação (Figma 75:33504). Ainda não há gravação publicada: o player é demonstrativo. */
export function RecordingDialog() {
  return (
    <Dialog name="gravacao" labelledBy="rec-d-title" className="dialog--wide">
      <RecordingBody />
    </Dialog>
  );
}

function RecordingBody() {
  const [msg, setMsg] = useState("");
  return (
    <div className="pdlg">
      <p className="mono pdlg__eyebrow">Gravação · 1º Fórum Temático Online</p>
      <h2 id="rec-d-title" className="display pdlg__title">
        Soberania digital no Sul Global
      </h2>
      <IllustrativeBadge />
      <div className="player" role="img" aria-label="Área do player de vídeo. Nenhuma gravação publicada ainda.">
        <span className="player__play" aria-hidden="true">
          ▶
        </span>
        <p className="mono player__note">Primeira gravação em 2027</p>
      </div>
      <p className="mono player__bar">Legendas PT · EN · Libras · 1x · Transcrição</p>
      <div className="pdlg__actions">
        <button type="button" className="btn btn--outline" disabled>
          Ver transcrição
        </button>
        <button type="button" className="btn btn--outline" disabled>
          Baixar slides (PDF)
        </button>
        <button
          type="button"
          className="btn btn--outline"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(window.location.href);
              setMsg("Link copiado.");
            } catch {
              setMsg(window.location.href);
            }
          }}
        >
          Copiar link
        </button>
      </div>
      <p className="ptable__copied" role="status">
        {msg}
      </p>
    </div>
  );
}
