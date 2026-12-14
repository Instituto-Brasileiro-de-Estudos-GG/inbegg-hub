"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { Dialog, useDialogClose, useDialogUrl } from "@/components/ui/Dialog";
import { Field, useZodForm, ErrorSummary } from "@/components/ui/form";
import { AdmHead, Chips, Seg, Status, useDone, type Tone } from "./ui";
import { fmtDate, newId, nowISO, slugify, statusLabel, typeLabel, useAdmin, type Article, type ArticleStatus, type ArticleType } from "@/lib/admin/store";

const tone: Record<ArticleStatus, Tone> = { rascunho: "muted", revisao: "info", agendado: "warn", publicado: "ok" };
const filters: { id: "todas" | ArticleStatus; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "rascunho", label: "Rascunho" },
  { id: "revisao", label: "Em revisão" },
  { id: "agendado", label: "Agendadas" },
  { id: "publicado", label: "Publicadas" },
];

export function statusText(a: Article) {
  if (a.status === "agendado" && a.scheduledFor) return `Agendado ${new Date(a.scheduledFor).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}`;
  return statusLabel[a.status];
}
export const articleTone = tone;

/** Matérias (Figma 21:24341) + A01 Nova matéria. */
export function Articles() {
  const { db } = useAdmin();
  const params = useSearchParams();
  const router = useRouter();
  const f = (params.get("status") as ArticleStatus | null) ?? "todas";
  const { open } = useDialogUrl();
  const list = db.articles.filter((a) => f === "todas" || a.status === f).sort((a, b) => b.updated.localeCompare(a.updated));
  const langs = (a: Article) => ["PT", a.langs.en === "completo" && "EN", a.langs.es === "completo" && "ES"].filter(Boolean).join(" · ");
  return (
    <>
      <AdmHead
        title="Matérias"
        actions={
          <button type="button" className="btn btn--primary" onClick={() => open("nova-materia")} aria-haspopup="dialog">
            + Nova matéria
          </button>
        }
      />
      <Chips label="Filtrar por status" value={f} options={filters} onChange={(v) => router.replace(v === "todas" ? "/admin/materias" : `/admin/materias?status=${v}`, { scroll: false })} />
      <div className="adm-table-wrap">
        <table className="adm-table">
          <caption className="sr-only">Matérias ({list.length})</caption>
          <thead>
            <tr>
              <th scope="col">Título</th>
              <th scope="col">Tipo</th>
              <th scope="col">Autor</th>
              <th scope="col">Idiomas</th>
              <th scope="col">Atualizado</th>
              <th scope="col">Status</th>
              <th scope="col">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <th scope="row">
                  <Link href={`/admin/materias/editar?id=${a.id}`} className="adm-rowlink">
                    {a.title}
                  </Link>
                </th>
                <td>{typeLabel[a.type]}</td>
                <td>{a.author}</td>
                <td>{langs(a)}</td>
                <td>{fmtDate(a.updated)}</td>
                <td>
                  <Status tone={tone[a.status]}>{statusText(a)}</Status>
                </td>
                <td className="adm-actions">
                  <button type="button" className="adm-del" onClick={() => open("excluir", { id: a.id })} aria-haspopup="dialog" title="Excluir matéria">
                    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
                      <path d="M3 4h10M6.5 4V2.5h3V4M4.5 4l.6 9.5h5.8l.6-9.5M7 6.5v5M9 6.5v5" fill="none" stroke="currentColor" strokeWidth="1.3" />
                    </svg>
                    <span className="sr-only">Excluir {a.title}</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog name="excluir" alert labelledBy="del-t" describedBy="del-d" initialFocus=".del-safe" className="dialog--sm">
        <DeleteArticle />
      </Dialog>
      <Dialog name="nova-materia" labelledBy="a01-t" className="dialog--sm">
        <NewArticle />
      </Dialog>
    </>
  );
}

const schema = z.object({
  type: z.enum(["artigo", "whitepaper", "boletim", "radar"]),
  title: z.string().trim().min(8, "Use pelo menos 8 caracteres.").max(140, "Use até 140 caracteres."),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Só letras minúsculas, números e hífen."),
  lang: z.enum(["pt", "en", "es"]),
});

function NewArticle() {
  const { db, act } = useAdmin();
  const close = useDialogClose();
  const router = useRouter();
  const done = useDone();
  const f = useZodForm(schema, { type: "artigo" as const, title: "", slug: "", lang: "pt" as const });
  const [touchedSlug, setTouchedSlug] = useState(false);
  const taken = db.articles.some((a) => a.slug === f.values.slug);
  const submit = f.submit((v) => {
    if (taken) return;
    const id = v.slug;
    const art: Article = {
      id,
      slug: v.slug,
      title: v.title,
      type: v.type as ArticleType,
      author: "Pesquisa InBEGG",
      langs: { pt: v.lang === "pt" ? "completo" : "traduzir", en: v.lang === "en" ? "completo" : "nao", es: v.lang === "es" ? "completo" : "nao" },
      updated: nowISO(),
      status: "rascunho",
      summary: "",
      countries: [],
      themes: [],
      sourcesCited: false,
      blocks: [{ id: newId(), kind: "h2", text: "Introdução" }, { id: newId(), kind: "p", text: "" }],
      versions: [],
    };
    act("Criou rascunho", v.title, (d) => ({ ...d, articles: [art, ...d.articles] }));
    done("Rascunho criado");
    // substitui a entrada do popup no histórico: "voltar" leva à lista, sem reabrir o popup
    sessionStorage.removeItem("inbegg-dialog-pushed");
    router.replace(`/admin/materias/editar?id=${id}`);
  });
  return (
    <form className="pdlg" onSubmit={submit} noValidate>
      <p className="mono pdlg__eyebrow">Conteúdo</p>
      <h2 id="a01-t" className="display pdlg__title">
        Nova matéria
      </h2>
      <ErrorSummary errors={{ ...f.errors, slug: f.errors.slug ?? (taken ? "Esse endereço já existe." : undefined) }} labels={{ title: "Título", slug: "Endereço" }} refEl={f.summary} />
      <Seg legend="Tipo" name="a01-type" value={f.values.type} onChange={(v) => f.set("type", v)} options={[{ id: "artigo", label: "Matéria" }, { id: "whitepaper", label: "Whitepaper" }, { id: "boletim", label: "Boletim" }, { id: "radar", label: "Nota do Radar" }]} />
      <Field
        name="title"
        label="Título"
        placeholder="Título da publicação"
        value={f.values.title}
        onChange={(e) => {
          f.set("title", e.target.value);
          if (!touchedSlug) f.set("slug", slugify(e.target.value));
        }}
        error={f.errors.title}
      />
      <Field
        name="slug"
        label="Endereço (slug)"
        hint={`/publicacoes/${f.values.slug || "…"} · gerado do título; só letras minúsculas, números e hífen.`}
        value={f.values.slug}
        onChange={(e) => {
          setTouchedSlug(true);
          f.set("slug", e.target.value);
        }}
        error={f.errors.slug ?? (taken ? "Esse endereço já existe." : undefined)}
        spellCheck={false}
      />
      <Seg legend="Idioma principal" name="a01-lang" value={f.values.lang} onChange={(v) => f.set("lang", v)} options={[{ id: "pt", label: "PT-BR" }, { id: "en", label: "EN" }, { id: "es", label: "ES" }]} />
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Criar rascunho
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

/** Excluir matéria (alertdialog, foco em Cancelar). Publicada sai do site; a exclusão fica na auditoria. */
function DeleteArticle() {
  const id = useSearchParams().get("id");
  const { db, act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const a = db.articles.find((x) => x.id === id);
  const [typed, setTyped] = useState("");
  if (!a)
    return (
      <div className="pdlg">
        <h2 id="del-t" className="display pdlg__title">
          Matéria não encontrada
        </h2>
        <p id="del-d" className="pdlg__text">
          Ela pode já ter sido excluída.
        </p>
        <button type="button" className="btn btn--outline del-safe" onClick={close}>
          Fechar
        </button>
      </div>
    );
  const published = a.status === "publicado" || a.status === "agendado";
  const ok = !published || typed.trim().toLowerCase() === "excluir";
  const confirm = () => {
    if (!ok) return;
    act("Excluiu matéria", a.title, (d) => ({ ...d, articles: d.articles.filter((x) => x.id !== a.id) }), `status ${statusLabel[a.status].toLowerCase()}; ${a.versions.length} versões`);
    done("Matéria excluída", "A exclusão ficou registrada na auditoria.");
    close();
  };
  return (
    <div className="pdlg">
      <p className="mono pdlg__eyebrow pdlg__eyebrow--danger">Ação permanente</p>
      <h2 id="del-t" className="display pdlg__title">
        Excluir matéria?
      </h2>
      <p className="pdlg__info">{a.title}</p>
      <p id="del-d" className="pdlg__text">
        {published
          ? `Ela está ${a.status === "publicado" ? "publicada" : "agendada"}: sai do site e o endereço /publicacoes/${a.slug} passa a dar 404. O texto e as ${a.versions.length} versões são apagados e não dá para desfazer.`
          : `A matéria e as ${a.versions.length} versões são apagadas e não dá para desfazer.`}
      </p>
      {published && (
        <label className="field">
          <span className="mono field__label">Para confirmar, digite excluir</span>
          <input className="field__input" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" spellCheck={false} />
        </label>
      )}
      <div className="pdlg__actions">
        <button type="button" className="btn btn--outline del-safe" onClick={close}>
          Cancelar
        </button>
        <button type="button" className="btn btn--danger" onClick={confirm} disabled={!ok}>
          Excluir matéria
        </button>
      </div>
    </div>
  );
}
