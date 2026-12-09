"use client";

import { z } from "zod";
import { Dialog, useDialogClose } from "@/components/ui/Dialog";
import { ErrorSummary, Field, useZodForm } from "@/components/ui/form";
import { useToast } from "@/components/ui/Toasts";

const schema = z
  .object({
    orcid: z.string().trim().regex(/^$|^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/, "Use o formato 0000-0000-0000-000X."),
    lattes: z.string().trim().regex(/^$|^https?:\/\/(www\.)?lattes\.cnpq\.br\/\S+$/, "Cole o endereço do currículo, como http://lattes.cnpq.br/…"),
    instituicao: z.string().trim().min(2, "Informe a instituição."),
    area: z.string().trim().min(2, "Informe a área."),
  })
  .refine((v) => v.orcid || v.lattes, { message: "Informe o ORCID ou o currículo Lattes.", path: ["orcid"] });

const labels = { orcid: "ORCID", lattes: "Currículo Lattes", instituicao: "Instituição", area: "Área" };

/** P20 · Pedir verificação de pesquisador (Figma 75:33668). */
export function VerificationDialog() {
  return (
    <Dialog name="verificacao" labelledBy="verif-title">
      <Body />
    </Dialog>
  );
}

function Body() {
  const close = useDialogClose();
  const toast = useToast();
  const f = useZodForm(schema, { orcid: "", lattes: "", instituicao: "", area: "" });
  return (
    <form className="pdlg" noValidate onSubmit={f.submit(() => {
      toast({ kind: "success", title: "Pedido enviado", text: "Demonstração: nada foi gravado. A revisão real leva até 5 dias úteis." });
      close();
    })}>
      <p className="mono pdlg__eyebrow">Revisão por um admin em até 5 dias úteis</p>
      <h2 id="verif-title" className="display pdlg__title">
        Sou pesquisador
      </h2>
      <ErrorSummary errors={f.errors} labels={labels} refEl={f.summary} />
      <Field name="orcid" label="ORCID" placeholder="0000-0000-0000-0000" hint="Formato 0000-0000-0000-000X" inputMode="numeric" value={f.values.orcid} onChange={(e) => f.set("orcid", e.target.value)} error={f.errors.orcid} />
      <Field name="lattes" label="Ou currículo Lattes" type="url" placeholder="http://lattes.cnpq.br/…" value={f.values.lattes} onChange={(e) => f.set("lattes", e.target.value)} error={f.errors.lattes} />
      <div className="pdlg__row">
        <Field name="instituicao" label="Instituição" required placeholder="Universidade ou centro" value={f.values.instituicao} onChange={(e) => f.set("instituicao", e.target.value)} error={f.errors.instituicao} />
        <Field name="area" label="Área" required placeholder="Economia, comunicação…" value={f.values.area} onChange={(e) => f.set("area", e.target.value)} error={f.errors.area} />
      </div>
      <p className="pdlg__info">Pesquisadores podem abrir debates na Ágora e indicar materiais à Biblioteca.</p>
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
