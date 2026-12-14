"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { Dialog, useDialogClose, useDialogUrl } from "@/components/ui/Dialog";
import { Field, useZodForm, ErrorSummary } from "@/components/ui/form";
import { AdmHead, Rule, Seg, Status, useDone, type Tone } from "./ui";
import { newId, useAdmin, type AdminEvent } from "@/lib/admin/store";

const tone: Record<AdminEvent["status"], Tone> = { publicado: "ok", agendada: "info", rascunho: "muted" };
const label: Record<AdminEvent["status"], string> = { publicado: "Publicado", agendada: "Agendada", rascunho: "Rascunho" };

/** Agenda e salas (Figma 21:24959) + A08 Nova sala ou evento. */
export function Agenda() {
  const { db } = useAdmin();
  const { open } = useDialogUrl();
  return (
    <>
      <AdmHead
        title="Agenda e salas"
        actions={
          <>
            <button type="button" className="btn btn--primary" onClick={() => open("nova-sala", { tipo: "Simpósio" })} aria-haspopup="dialog">
              + Novo evento
            </button>
            <button type="button" className="btn btn--primary" onClick={() => open("nova-sala", { tipo: "Sala Ágora" })} aria-haspopup="dialog">
              + Nova sala
            </button>
          </>
        }
      />
      <div className="adm-table-wrap">
        <table className="adm-table">
          <caption className="sr-only">Eventos e salas</caption>
          <thead>
            <tr>
              <th scope="col">Evento ou sala</th>
              <th scope="col">Tipo</th>
              <th scope="col">Data</th>
              <th scope="col">Inscritos</th>
              <th scope="col">Transmissão</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {db.events.map((e) => (
              <tr key={e.id}>
                <th scope="row">{e.title}</th>
                <td>{e.kind}</td>
                <td>{e.date}</td>
                <td>{e.enrolled ?? "—"}</td>
                <td>{e.stream}</td>
                <td>
                  <Status tone={tone[e.status]}>{label[e.status]}</Status>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Rule title="Obrigatório para publicar">
        Legenda em português nas transmissões · local com acessibilidade física informado · gravação com transcrição · campo de necessidades de acessibilidade no formulário de inscrição.
      </Rule>
      <Dialog name="nova-sala" labelledBy="a08-t">
        <NewEvent />
      </Dialog>
    </>
  );
}

const schema = z.object({
  kind: z.enum(["Sala Ágora", "Simpósio", "Fórum online"]),
  title: z.string().trim().min(8, "Use pelo menos 8 caracteres."),
  start: z.string().min(1, "Informe o início."),
  end: z.string().min(1, "Informe o fim."),
});

/** A08 · Nova sala ou evento. Sem legenda ao vivo, não publica (só salva rascunho). */
function NewEvent() {
  const { act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const tipo = useSearchParams().get("tipo");
  const initialKind = tipo === "Simpósio" || tipo === "Fórum online" ? tipo : "Sala Ágora";
  const f = useZodForm(schema, { kind: initialKind, title: "", start: "2027-03-02T18:30", end: "2027-03-02T20:00" });
  const [captions, setCaptions] = useState(true);
  const [libras, setLibras] = useState(false);
  const [recording, setRecording] = useState(true);
  const [warn, setWarn] = useState<string | null>(null);
  const fmt = (iso: string) => new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

  const save = (publish: boolean) =>
    f.submit((v) => {
      if (new Date(v.end) <= new Date(v.start)) return setWarn("O fim precisa ser depois do início.");
      if (publish && !captions) return setWarn("Sem legenda ao vivo não dá para publicar. Marque a legenda ou salve como rascunho.");
      const e: AdminEvent = {
        id: newId(),
        title: v.title,
        kind: v.kind as AdminEvent["kind"],
        date: fmt(v.start),
        enrolled: publish ? 0 : null,
        stream: v.kind === "Simpósio" ? "Híbrido" : captions ? "Online + legenda" : "Online",
        captions,
        libras,
        recording,
        status: publish ? "agendada" : "rascunho",
      };
      act(publish ? "Publicou sala" : "Salvou rascunho de sala", v.title, (d) => ({ ...d, events: [e, ...d.events] }), `${v.kind} · ${e.date}`);
      done(publish ? "Sala publicada" : "Rascunho salvo");
      close();
    });

  return (
    <form className="pdlg" onSubmit={save(true)} noValidate>
      <p className="mono pdlg__eyebrow">Agenda</p>
      <h2 id="a08-t" className="display pdlg__title">
        {f.values.kind === "Sala Ágora" ? "Nova sala" : "Novo evento"}
      </h2>
      <ErrorSummary errors={f.errors} labels={{ title: "Título", start: "Início", end: "Fim" }} refEl={f.summary} />
      <Seg legend="Tipo" name="a08-k" value={f.values.kind} onChange={(v) => f.set("kind", v)} options={[{ id: "Sala Ágora", label: "Sala da Ágora" }, { id: "Simpósio", label: "Simpósio" }, { id: "Fórum online", label: "Fórum online" }]} />
      <Field name="title" label="Título" placeholder="Ex.: Regulação de loot boxes: Brasil e Índia" value={f.values.title} onChange={(e) => f.set("title", e.target.value)} error={f.errors.title} />
      <div className="adm-grid2">
        <Field name="start" label="Início (BRT)" type="datetime-local" value={f.values.start} onChange={(e) => f.set("start", e.target.value)} error={f.errors.start} />
        <Field name="end" label="Fim" type="datetime-local" value={f.values.end} onChange={(e) => f.set("end", e.target.value)} error={f.errors.end} />
      </div>
      <fieldset className="adm-seg">
        <legend className="mono field__label">Acessibilidade</legend>
        <label className="adm-check">
          <input type="checkbox" checked={captions} onChange={(e) => setCaptions(e.target.checked)} /> Legenda ao vivo (obrigatória para publicar)
        </label>
        <label className="adm-check">
          <input type="checkbox" checked={libras} onChange={(e) => setLibras(e.target.checked)} /> Intérprete de Libras
        </label>
        <label className="adm-check">
          <input type="checkbox" checked={recording} onChange={(e) => setRecording(e.target.checked)} /> Gravação com transcrição para a Biblioteca
        </label>
      </fieldset>
      {warn && (
        <p className="field__error" role="alert">
          <span aria-hidden="true">⚠</span> {warn}
        </p>
      )}
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Salvar e publicar
        </button>
        <button type="button" className="btn btn--outline" onClick={save(false)}>
          Salvar rascunho
        </button>
      </div>
    </form>
  );
}
