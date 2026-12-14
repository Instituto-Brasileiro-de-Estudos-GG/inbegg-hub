"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { Dialog, useDialogClose, useDialogUrl } from "@/components/ui/Dialog";
import { Field, useZodForm, ErrorSummary } from "@/components/ui/form";
import { AdmHead, Chips, Rule, Seg, Status, useDone, type Tone } from "./ui";
import { newId, useAdmin, type LibItem } from "@/lib/admin/store";

const tone: Record<LibItem["status"], Tone> = { publicado: "ok", rascunho: "muted", bloqueado: "danger", revisao: "warn" };
const label: Record<LibItem["status"], string> = { publicado: "Publicado", rascunho: "Rascunho", bloqueado: "Bloqueado", revisao: "Em revisão" };
type F = "todos" | "Artigo" | "Tese" | "Relatório" | "Case" | "sugestoes";

/** Biblioteca (Figma 75:37227) + A16 Novo item + A17 Revisar sugestão. */
export function Library() {
  const { db } = useAdmin();
  const { open } = useDialogUrl();
  const [f, setF] = useState<F>("todos");
  const sugg = db.library.filter((l) => l.suggestedBy && l.status === "revisao").length;
  const list = db.library.filter((l) => (f === "todos" ? true : f === "sugestoes" ? !!l.suggestedBy : l.type === f));
  return (
    <>
      <AdmHead
        title="Biblioteca"
        actions={
          <button type="button" className="btn btn--primary" onClick={() => open("novo-item")} aria-haspopup="dialog">
            + Novo item
          </button>
        }
      />
      <Chips
        label="Filtrar por tipo"
        value={f}
        onChange={setF}
        options={[
          { id: "todos", label: "Todos" },
          { id: "Artigo", label: "Artigos" },
          { id: "Tese", label: "Teses" },
          { id: "Relatório", label: "Relatórios" },
          { id: "Case", label: "Cases" },
          { id: "sugestoes", label: `Sugestões (${sugg})` },
        ]}
      />
      <div className="adm-table-wrap">
        <table className="adm-table">
          <caption className="sr-only">Itens da Biblioteca ({list.length})</caption>
          <thead>
            <tr>
              <th scope="col">Título</th>
              <th scope="col">Tipo</th>
              <th scope="col">País</th>
              <th scope="col">PDF acessível</th>
              <th scope="col">Licença</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {list.map((l) => (
              <tr key={l.id}>
                <th scope="row">
                  {l.suggestedBy && l.status === "revisao" ? (
                    <button type="button" className="adm-rowlink" onClick={() => open("sugestao", { id: l.id })} aria-haspopup="dialog">
                      {l.title}
                    </button>
                  ) : (
                    l.title
                  )}
                </th>
                <td>{l.type}</td>
                <td>{l.country}</td>
                <td>{l.pdf}</td>
                <td>{l.license}</td>
                <td>
                  <Status tone={tone[l.status]}>
                    {label[l.status]}
                    {l.statusNote ? `: ${l.statusNote}` : ""}
                  </Status>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Rule>Item com PDF não pode ser publicado sem tags de acessibilidade e resumo em HTML. Sugestões de membros chegam aqui como “Em revisão”.</Rule>
      <Dialog name="novo-item" labelledBy="a16-t">
        <NewItem />
      </Dialog>
      <Dialog name="sugestao" variant="drawer" labelledBy="a17-t">
        <ReviewSuggestion />
      </Dialog>
    </>
  );
}

const schema = z.object({
  title: z.string().trim().min(5, "Informe o título."),
  year: z.string().regex(/^(19|20)\d{2}$/, "Ano com 4 dígitos."),
  authors: z.string().trim().regex(/^[A-ZÀ-Ü][A-ZÀ-Ü'\- ]+, .+/, "Use o formato ABNT: SOBRENOME, Nome; SOBRENOME, Nome."),
  type: z.enum(["Artigo", "Tese", "Relatório", "Case", "Whitepaper"]),
  link: z.string().trim(),
  summary: z.string().trim().min(40, "O resumo em HTML é obrigatório (pelo menos 40 caracteres)."),
});

/** A16 · Novo item. Resumo em HTML obrigatório; PDF só publica com tags verificadas. */
function NewItem() {
  const { act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const f = useZodForm(schema, { title: "", year: "2026", authors: "", type: "Artigo" as const, link: "", summary: "" });
  const [file, setFile] = useState<string | null>(null);
  const [tagged, setTagged] = useState(false);
  const submit = f.submit((v) => {
    const hasPdf = !!file;
    const blocked = hasPdf && !tagged;
    const item: LibItem = {
      id: newId(),
      title: v.title,
      type: v.type,
      country: "BR",
      pdf: hasPdf ? (tagged ? "Sim (tags)" : "Não") : v.link ? "Link externo" : "—",
      license: "A confirmar",
      status: blocked ? "bloqueado" : "rascunho",
      statusNote: blocked ? "sem tags" : undefined,
      link: v.link || undefined,
    };
    act("Criou item da Biblioteca", v.title, (d) => ({ ...d, library: [item, ...d.library] }), blocked ? "bloqueado: PDF sem tags" : undefined);
    done(blocked ? "Item salvo, mas bloqueado" : "Item salvo", blocked ? "Falta verificar as tags do PDF para publicar." : undefined);
    close();
  });
  return (
    <form className="pdlg" onSubmit={submit} noValidate>
      <p className="mono pdlg__eyebrow">Biblioteca</p>
      <h2 id="a16-t" className="display pdlg__title">
        Novo item
      </h2>
      <ErrorSummary errors={f.errors} labels={{ title: "Título", year: "Ano", authors: "Autoria", summary: "Resumo em HTML" }} refEl={f.summary} />
      <div className="pdlg__row pdlg__row--wide">
        <Field name="title" label="Título" placeholder="Título do trabalho" value={f.values.title} onChange={(e) => f.set("title", e.target.value)} error={f.errors.title} />
        <Field name="year" label="Ano" inputMode="numeric" value={f.values.year} onChange={(e) => f.set("year", e.target.value)} error={f.errors.year} />
      </div>
      <Field name="authors" label="Autoria (ABNT)" placeholder="SOBRENOME, Nome; SOBRENOME, Nome" value={f.values.authors} onChange={(e) => f.set("authors", e.target.value)} error={f.errors.authors} />
      <Seg legend="Tipo" name="a16-t" value={f.values.type} onChange={(v) => f.set("type", v)} options={(["Artigo", "Tese", "Relatório", "Case", "Whitepaper"] as const).map((t) => ({ id: t, label: t }))} />
      <div className="upload">
        <label htmlFor="a16-file" className="mono">
          ⇪ Arraste o arquivo ou escolha
        </label>
        <input id="a16-file" type="file" accept="application/pdf" className="upload__input" aria-describedby="a16-hint" onChange={(e) => setFile(e.target.files?.[0]?.name ?? null)} />
        <p id="a16-hint" className="upload__hint">
          {file ? `Arquivo: ${file}` : "PDF com tags de acessibilidade ou link (DOI) abaixo"}
        </p>
      </div>
      <Field name="link" label="Link ou DOI (opcional)" placeholder="https://doi.org/…" inputMode="url" value={f.values.link} onChange={(e) => f.set("link", e.target.value)} />
      <Field as="textarea" name="summary" label="Resumo em HTML (obrigatório)" placeholder="Resumo em linguagem simples" rows={4} value={f.values.summary} onChange={(e) => f.set("summary", e.target.value)} error={f.errors.summary} />
      <label className="adm-check">
        <input type="checkbox" checked={tagged} onChange={(e) => setTagged(e.target.checked)} /> PDF verificado com tags (leitor de tela)
      </label>
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Salvar
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

/** A17 · Revisar sugestão de membro (drawer). */
function ReviewSuggestion() {
  const id = useSearchParams().get("id");
  const { db, act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const item = db.library.find((l) => l.id === id);
  const [decision, setDecision] = useState<"aceitar" | "ajuste" | "recusar">("aceitar");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState<string | null>(null);
  if (!item)
    return (
      <div className="drawer">
        <h2 id="a17-t" className="display drawer__title">
          Sugestão não encontrada
        </h2>
      </div>
    );
  const confirm = () => {
    if (decision !== "aceitar" && msg.trim().length < 10) return setErr("Explique ao membro o motivo (pelo menos 10 caracteres).");
    const status: LibItem["status"] = decision === "aceitar" ? (item.pdf === "Sim (tags)" ? "publicado" : "rascunho") : decision === "ajuste" ? "revisao" : "rascunho";
    act(
      decision === "aceitar" ? "Aceitou sugestão" : decision === "ajuste" ? "Pediu ajuste em sugestão" : "Recusou sugestão",
      item.title,
      (d) => ({
        ...d,
        library: decision === "recusar" ? d.library.filter((l) => l.id !== item.id) : d.library.map((l) => (l.id === item.id ? { ...l, status, suggestedBy: decision === "aceitar" ? undefined : l.suggestedBy } : l)),
      }),
      msg ? `mensagem ao membro: ${msg.slice(0, 120)}` : undefined,
    );
    done(decision === "aceitar" ? "Sugestão aceita" : decision === "ajuste" ? "Ajuste pedido" : "Sugestão recusada", "O membro recebe a mensagem por e-mail.");
    close();
  };
  return (
    <div className="drawer adm-dlg">
      <p className="mono pdlg__eyebrow">Sugestão · {item.suggestedBy}</p>
      <h2 id="a17-t" className="display drawer__title">
        {item.title}
      </h2>
      <dl className="drawer__meta">
        <div>
          <dt className="mono">Link</dt>
          <dd>
            {item.link ? (
              <a href={item.link} target="_blank" rel="noopener noreferrer">
                {item.link.replace(/^https?:\/\//, "")}… ↗<span className="sr-only"> (abre em nova aba)</span>
              </a>
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div>
          <dt className="mono">Licença declarada</dt>
          <dd>{item.license}</dd>
        </div>
        <div>
          <dt className="mono">PDF com tags</dt>
          <dd>{item.pdf}</dd>
        </div>
      </dl>
      <Seg legend="Decisão" name="a17-d" value={decision} onChange={(v) => (setDecision(v), setErr(null))} options={[{ id: "aceitar", label: "Aceitar" }, { id: "ajuste", label: "Pedir ajuste" }, { id: "recusar", label: "Recusar" }]} />
      <label className="field">
        <span className="mono field__label">Mensagem ao membro {decision === "aceitar" ? "(opcional)" : "(obrigatória)"}</span>
        <textarea className="field__input" rows={4} value={msg} onChange={(e) => (setMsg(e.target.value), setErr(null))} aria-invalid={!!err} aria-describedby={err ? "a17-err" : undefined} />
      </label>
      {err && (
        <p id="a17-err" className="field__error" role="alert">
          <span aria-hidden="true">⚠</span> {err}
        </p>
      )}
      <div className="pdlg__actions">
        <button type="button" className="btn btn--primary" onClick={confirm}>
          Confirmar
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </div>
  );
}
