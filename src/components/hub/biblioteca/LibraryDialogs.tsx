"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { Dialog, useDialogClose } from "@/components/ui/Dialog";
import { ErrorSummary, Field, FieldError, useZodForm } from "@/components/ui/form";
import { useToast } from "@/components/ui/Toasts";
import { libraryDocs, docTypeLabel } from "@/lib/hub/library";

/** P12 · Documento (drawer, Figma 75:33376). */
export function DocumentDrawer() {
  return (
    <Dialog name="documento" variant="drawer" labelledBy="doc-title">
      <DocBody />
    </Dialog>
  );
}

function DocBody() {
  const id = useSearchParams().get("id");
  const d = libraryDocs.find((x) => x.id === id);
  const [msg, setMsg] = useState("");
  if (!d)
    return (
      <div className="pdlg">
        <h2 id="doc-title" className="display pdlg__title">
          Documento não encontrado
        </h2>
        <p className="pdlg__text">O link pode estar desatualizado. Volte ao acervo e escolha outro item.</p>
      </div>
    );
  const copy = async () => {
    if (!d.abnt) return;
    try {
      await navigator.clipboard.writeText(d.abnt);
      setMsg("Citação copiada.");
    } catch {
      setMsg("Não foi possível copiar. Selecione o texto da citação.");
    }
  };
  const meta = [
    ["Formato", d.format],
    ["Idioma", d.lang],
    ["Usado em", d.usedIn],
    ["Ano", String(d.year)],
  ].filter(([, v]) => v) as [string, string][];
  return (
    <div className="drawer">
      <p className="mono pdlg__eyebrow">
        {docTypeLabel[d.type]}
        {d.access === "aberto" && " · Acesso aberto"}
      </p>
      <h2 id="doc-title" className="display drawer__title">
        {d.title}
      </h2>
      <p className="drawer__src">{d.source ?? d.authorsShort}</p>
      {d.tags && (
        <ul className="drawer__tags">
          {d.tags.map((t) => (
            <li key={t} className="mono tag">
              {t}
            </li>
          ))}
        </ul>
      )}
      {d.summary && (
        <>
          <h3 className="mono drawer__h3">Resumo do InBEGG (HTML)</h3>
          <p className="drawer__lead">{d.summary}</p>
        </>
      )}
      <dl className="drawer__meta">
        {meta.map(([k, v]) => (
          <div key={k}>
            <dt className="mono">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mono drawer__h3">Como citar (ABNT)</h3>
      <p className="drawer__cite">{d.abnt ?? "Citação ABNT em preparação pela curadoria."}</p>
      <div className="pdlg__actions">
        {d.url && (
          <a className="btn btn--primary" href={d.url} target="_blank" rel="noopener noreferrer">
            Abrir na editora <span className="btn__arrow" aria-hidden="true">↗</span>
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        )}
        <a className="btn btn--outline" href={`/api/biblioteca/${d.id}`} download>
          Baixar PDF <span className="sr-only">(ficha do InBEGG)</span>
        </a>
        <button type="button" className="btn btn--outline" onClick={copy} disabled={!d.abnt}>
          Copiar citação
        </button>
      </div>
      <p className="drawer__src">O PDF é a ficha de leitura do InBEGG; o texto integral fica com a editora.</p>
      <p className="ptable__copied" role="status">
        {msg}
      </p>
    </div>
  );
}

const MAX = 20 * 1024 * 1024;
const schema = z
  .object({
    titulo: z.string().trim().min(3, "Informe o título do trabalho."),
    ano: z.string().regex(/^(19|20)\d{2}$/, "Use um ano com 4 dígitos.").refine((v) => Number(v) <= new Date().getFullYear() + 1, "Ano no futuro."),
    autoria: z.string().trim().min(3, "Informe a autoria (Sobrenome, Nome)."),
    tipo: z.enum(["artigo", "tese", "relatorio", "case"]),
    link: z.string().trim().regex(/^$|^https?:\/\/\S+$/, "Use um endereço que comece com https://"),
    arquivo: z.string(),
    tamanho: z.number(),
    declaro: z.boolean(),
  })
  .refine((v) => v.link || v.arquivo, { message: "Envie um link ou um arquivo PDF.", path: ["link"] })
  .refine((v) => !v.arquivo || v.tamanho <= MAX, { message: "O arquivo passa de 20 MB.", path: ["arquivo"] })
  .refine((v) => !v.arquivo || v.declaro, { message: "Confirme que pode compartilhar o arquivo.", path: ["declaro"] });

const labels = { titulo: "Título", ano: "Ano", autoria: "Autoria", tipo: "Tipo", link: "Link", arquivo: "Arquivo", declaro: "Declaração" };
const tipos = [
  { id: "artigo", label: "Artigo" },
  { id: "tese", label: "Tese" },
  { id: "relatorio", label: "Relatório" },
  { id: "case", label: "Case de exportação" },
] as const;

/** P13 · Sugerir um estudo (Figma 75:33414). */
export function SuggestDialog() {
  return (
    <Dialog name="sugerir" labelledBy="sug-title">
      <SuggestBody />
    </Dialog>
  );
}

function SuggestBody() {
  const close = useDialogClose();
  const toast = useToast();
  const f = useZodForm(schema, { titulo: "", ano: String(new Date().getFullYear()), autoria: "", tipo: "artigo" as const, link: "", arquivo: "", tamanho: 0, declaro: false });
  return (
    <form
      className="pdlg"
      noValidate
      onSubmit={f.submit(() => {
        toast({ kind: "success", title: "Enviado para revisão", text: "Demonstração: nada foi gravado. A curadoria real leva até 15 dias." });
        close();
      })}
    >
      <p className="mono pdlg__eyebrow">Vai para revisão da equipe</p>
      <h2 id="sug-title" className="display pdlg__title">
        Sugerir um estudo
      </h2>
      <ErrorSummary errors={f.errors} labels={labels} refEl={f.summary} />
      <div className="pdlg__row pdlg__row--wide">
        <Field name="titulo" label="Título" required placeholder="Título do trabalho" value={f.values.titulo} onChange={(e) => f.set("titulo", e.target.value)} error={f.errors.titulo} />
        <Field name="ano" label="Ano" required inputMode="numeric" value={f.values.ano} onChange={(e) => f.set("ano", e.target.value)} error={f.errors.ano} />
      </div>
      <Field name="autoria" label="Autoria" required placeholder="Sobrenome, Nome; Sobrenome, Nome" value={f.values.autoria} onChange={(e) => f.set("autoria", e.target.value)} error={f.errors.autoria} />
      <fieldset className="field chips">
        <legend className="mono field__label">Tipo</legend>
        <div className="chips__list">
          {tipos.map((t) => (
            <label key={t.id} className="chip mono">
              <input type="radio" name="tipo" className="chip__input" checked={f.values.tipo === t.id} onChange={() => f.set("tipo", t.id)} />
              <span className="chip__box" aria-hidden="true" />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>
      <Field name="link" label="Link (DOI ou repositório)" type="url" placeholder="https://doi.org/…" value={f.values.link} onChange={(e) => f.set("link", e.target.value)} error={f.errors.link} />
      <div className="field">
        <label htmlFor="f-arquivo" className="upload">
          <span aria-hidden="true">⇪</span> <span className="mono">Arraste o arquivo ou escolha</span>
          <span className="upload__hint">{f.values.arquivo || "PDF com tags de acessibilidade, até 20 MB. Opcional se houver link."}</span>
        </label>
        <input
          id="f-arquivo"
          type="file"
          accept="application/pdf"
          className="upload__input"
          aria-describedby={f.errors.arquivo ? "arq-err" : undefined}
          onChange={(e) => {
            const file = e.target.files?.[0];
            f.set("arquivo", file?.name ?? "");
            f.set("tamanho", file?.size ?? 0);
          }}
        />
        <FieldError id="arq-err" text={f.errors.arquivo} />
      </div>
      <div className="field">
        <label className="check">
          <input id="f-declaro" type="checkbox" checked={f.values.declaro} onChange={(e) => f.set("declaro", e.target.checked)} aria-describedby={f.errors.declaro ? "dec-err" : undefined} />
          Declaro que posso compartilhar este arquivo (licença aberta ou autorização).
        </label>
        <FieldError id="dec-err" text={f.errors.declaro} />
      </div>
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Enviar para revisão
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
