"use client";

import { z } from "zod";
import { Dialog, useDialogClose } from "@/components/ui/Dialog";
import { ErrorSummary, Field, FieldError, useZodForm } from "@/components/ui/form";
import { useToast } from "@/components/ui/Toasts";

const motivos = ["Discurso ofensivo", "Assédio", "Spam", "Perfil falso", "Dado pessoal exposto", "Outro"];
const schema = z.object({
  motivo: z.string().min(1, "Escolha um motivo."),
  detalhes: z.string().trim().max(1000, "Use até 1000 caracteres."),
});

/** P11 · Denunciar conteúdo (Figma 75:33340). Anônima para o autor; vai para moderation_reports. */
export function ReportDialog() {
  return (
    <Dialog name="denunciar" labelledBy="rep-title">
      <Body />
    </Dialog>
  );
}

function Body() {
  const close = useDialogClose();
  const toast = useToast();
  const f = useZodForm(schema, { motivo: "", detalhes: "" });
  return (
    <form
      className="pdlg"
      noValidate
      onSubmit={f.submit(() => {
        toast({ kind: "success", title: "Denúncia enviada", text: "A moderação responde em até 72 h. Demonstração: nada foi gravado." });
        close();
      })}
    >
      <p className="mono pdlg__eyebrow">Denúncia · anônima para o autor</p>
      <h2 id="rep-title" className="display pdlg__title">
        O que está errado?
      </h2>
      <ErrorSummary errors={f.errors} labels={{ motivo: "Motivo", detalhes: "Detalhes" }} refEl={f.summary} />
      <fieldset className="field chips" aria-describedby={f.errors.motivo ? "rep-m" : undefined}>
        <legend className="mono field__label" id="f-motivo">
          Motivo <span aria-hidden="true">*</span>
        </legend>
        <div className="chips__list">
          {motivos.map((m) => (
            <label key={m} className="chip mono">
              <input type="radio" name="motivo" className="chip__input" checked={f.values.motivo === m} onChange={() => f.set("motivo", m)} />
              <span className="chip__box" aria-hidden="true" />
              {m}
            </label>
          ))}
        </div>
        <FieldError id="rep-m" text={f.errors.motivo} />
      </fieldset>
      <Field as="textarea" name="detalhes" label="Detalhes (opcional)" rows={4} placeholder="Ajude a moderação a entender." value={f.values.detalhes} onChange={(e) => f.set("detalhes", e.target.value)} error={f.errors.detalhes} />
      <p className="pdlg__info">A moderação responde em até 72 h. O autor recebe a decisão e pode contestar em 7 dias.</p>
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Enviar denúncia
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
