"use client";

import { useSearchParams } from "next/navigation";
import { z } from "zod";
import { Dialog, useDialogClose } from "@/components/ui/Dialog";
import { ErrorSummary, FieldError, useZodForm } from "@/components/ui/form";
import { useToast } from "@/components/ui/Toasts";
import { norms } from "@/lib/hub/radar";
import { useMemberAction } from "../dialogs/SessionDialogs";

/** P17 · Norma (drawer, Figma 75:33556). Conteúdo informativo, não é parecer jurídico. */
export function NormDrawer() {
  return (
    <Dialog name="norma" variant="drawer" labelledBy="norm-title">
      <NormBody />
    </Dialog>
  );
}

function NormBody() {
  const id = useSearchParams().get("id") ?? "";
  const n = norms[id];
  const toast = useToast();
  const run = useMemberAction();
  if (!n)
    return (
      <div className="pdlg">
        <h2 id="norm-title" className="display pdlg__title">
          Norma não encontrada
        </h2>
      </div>
    );
  const rows = [
    ["Norma", n.law],
    ["Vigência", n.since],
    ["Tema", n.theme],
    ["O que muda", n.what],
    ["Quem é afetado", n.who],
  ].filter(([, v]) => v) as [string, string][];
  return (
    <div className="drawer">
      <p className="mono pdlg__eyebrow">
        {n.country} · {n.status}
      </p>
      <h2 id="norm-title" className="display drawer__title">
        {n.title}
      </h2>
      <dl className="drawer__meta drawer__meta--stack">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="mono">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {n.history && (
        <>
          <h3 className="mono drawer__h3">Histórico</h3>
          <ol className="timeline">
            {n.history.map((h) => (
              <li key={h.label}>
                <span className="timeline__dot" aria-hidden="true" />
                <span>{h.label}</span>
                <span className="mono timeline__when">{h.when}</span>
              </li>
            ))}
          </ol>
        </>
      )}
      {n.source && <p className="mono pdlg__src">Fonte: {n.source.label}</p>}
      <p className="pdlg__info">Conteúdo informativo, não é parecer jurídico.</p>
      <div className="pdlg__actions">
        {n.source?.url && (
          <a className="btn btn--primary" href={n.source.url} target="_blank" rel="noopener noreferrer">
            Ver fonte <span className="btn__arrow" aria-hidden="true">↗</span>
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        )}
        <button
          type="button"
          data-member=""
          className="btn btn--outline"
          onClick={() => run(() => toast({ kind: "success", title: "Norma seguida", text: `Você recebe avisos sobre ${n.title}. Demonstração: nada foi gravado.` }))}
        >
          Seguir esta norma
        </button>
      </div>
    </div>
  );
}

const countries = ["Brasil", "África do Sul", "Emirados", "China", "Índia", "Indonésia"];
const topics = ["Loot boxes", "Classificação etária", "Licenças", "Dados pessoais"];
const schema = z.object({
  paises: z.array(z.string()).min(1, "Escolha pelo menos um país."),
  temas: z.array(z.string()).min(1, "Escolha pelo menos um tema."),
  freq: z.enum(["hora", "semanal"], { errorMap: () => ({ message: "Escolha a frequência." }) }),
});

/** P18 · Receber alertas (consentimento; caixas desmarcadas, LGPD). */
export function AlertsDialog() {
  return (
    <Dialog name="alertas" labelledBy="alert-title">
      <AlertsBody />
    </Dialog>
  );
}

function AlertsBody() {
  const close = useDialogClose();
  const toast = useToast();
  const f = useZodForm(schema, { paises: [] as string[], temas: [] as string[], freq: "" as unknown as "hora" });
  const toggle = (k: "paises" | "temas", v: string) => f.set(k, f.values[k].includes(v) ? f.values[k].filter((x) => x !== v) : [...f.values[k], v]);
  return (
    <form
      className="pdlg"
      noValidate
      onSubmit={f.submit(() => {
        toast({ kind: "success", title: "Alertas ativados", text: "Demonstração: o consentimento real fica gravado em consents e pode ser revogado na Central de Privacidade." });
        close();
      })}
    >
      <p className="mono pdlg__eyebrow">Consentimento · pode cancelar quando quiser</p>
      <h2 id="alert-title" className="display pdlg__title">
        Receber alertas
      </h2>
      <ErrorSummary errors={f.errors} labels={{ paises: "Países", temas: "Temas", freq: "Frequência" }} refEl={f.summary} />
      <fieldset className="field chips" aria-describedby={f.errors.paises ? "al-p" : undefined}>
        <legend className="mono field__label" id="f-paises">
          Países
        </legend>
        <div className="chips__list">
          {countries.map((c) => (
            <label key={c} className="chip mono">
              <input type="checkbox" className="chip__input" checked={f.values.paises.includes(c)} onChange={() => toggle("paises", c)} />
              <span className="chip__box" aria-hidden="true" />
              {c}
            </label>
          ))}
        </div>
        <FieldError id="al-p" text={f.errors.paises} />
      </fieldset>
      <fieldset className="field chips" aria-describedby={f.errors.temas ? "al-t" : undefined}>
        <legend className="mono field__label" id="f-temas">
          Temas
        </legend>
        <div className="chips__list">
          {topics.map((c) => (
            <label key={c} className="chip mono">
              <input type="checkbox" className="chip__input" checked={f.values.temas.includes(c)} onChange={() => toggle("temas", c)} />
              <span className="chip__box" aria-hidden="true" />
              {c}
            </label>
          ))}
        </div>
        <FieldError id="al-t" text={f.errors.temas} />
      </fieldset>
      <fieldset className="field chips" aria-describedby={f.errors.freq ? "al-f" : undefined}>
        <legend className="mono field__label" id="f-freq">
          Frequência
        </legend>
        <div className="chips__list">
          {[
            ["hora", "Na hora"],
            ["semanal", "Resumo semanal"],
          ].map(([v, l]) => (
            <label key={v} className="chip mono">
              <input type="radio" name="freq" className="chip__input" checked={f.values.freq === v} onChange={() => f.set("freq", v as "hora")} />
              <span className="chip__box" aria-hidden="true" />
              {l}
            </label>
          ))}
        </div>
        <FieldError id="al-f" text={f.errors.freq} />
      </fieldset>
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Ativar alertas
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
