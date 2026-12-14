"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Dialog, useDialogClose, useDialogUrl } from "@/components/ui/Dialog";
import { Status, useDone } from "./ui";
import { IMAGE_MAX_MB, prepareImage } from "@/lib/admin/image";
import { articleTone, statusText } from "./Articles";
import {
  articleChecklist,
  canPublish,
  fmtDateTime,
  newId,
  nowISO,
  typeLabel,
  useAdmin,
  type Article,
  type ArticleType,
  type Block,
} from "@/lib/admin/store";

const COUNTRIES = ["BR", "CN", "IN", "ZA", "AE", "ID", "RU"];
const kindLabel: Record<Block["kind"], string> = { h2: "Título H2", h3: "Subtítulo H3", p: "Parágrafo", quote: "Citação", image: "Imagem" };

/** Editor de matéria (Figma 21:24450) com A02 Publicar ou agendar e A03 Histórico de versões. */
export function Editor() {
  const id = useSearchParams().get("id") ?? "";
  const { db, ready } = useAdmin();
  const stored = db.articles.find((a) => a.id === id);
  if (!ready) return <p aria-busy="true">Carregando…</p>;
  if (!stored)
    return (
      <div className="adm-empty">
        Matéria não encontrada. <Link href="/admin/materias">Voltar para Matérias</Link>
      </div>
    );
  return <EditorBody key={stored.id + stored.versions.length + stored.status} stored={stored} />;
}

function EditorBody({ stored }: { stored: Article }) {
  const { act } = useAdmin();
  const { open } = useDialogUrl();
  const done = useDone();
  const [a, setA] = useState<Article>(stored);
  const dirty = JSON.stringify(a) !== JSON.stringify(stored);
  const checks = useMemo(() => articleChecklist(a), [a]);
  const last = useRef<{ id: string; start: number; end: number } | null>(null);

  // aviso ao sair com alterações não salvas
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const set = <K extends keyof Article>(k: K, v: Article[K]) => setA((p) => ({ ...p, [k]: v }));
  const setBlock = (bid: string, patch: Partial<Block>) => setA((p) => ({ ...p, blocks: p.blocks.map((b) => (b.id === bid ? ({ ...b, ...patch } as Block) : b)) }));
  const [imgErr, setImgErr] = useState<string | null>(null);
  const [busyImg, setBusyImg] = useState(false);
  const [over, setOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const replaceFor = useRef<string | null>(null);

  /** Imagem: escolhe o arquivo, reduz no navegador e entra como bloco com alt obrigatório. */
  const onImageFile = async (file: File | undefined) => {
    if (!file) return;
    setImgErr(null);
    setBusyImg(true);
    try {
      const img = await prepareImage(file);
      const target = replaceFor.current;
      if (target) {
        setBlock(target, { file: img.file, src: img.src, size: img.size } as Partial<Block>);
        requestAnimationFrame(() => document.getElementById(`b-${target}`)?.focus());
      } else addBlock("image", img);
    } catch (e) {
      setImgErr((e as Error).message);
    } finally {
      setBusyImg(false);
      replaceFor.current = null;
      if (fileInput.current) fileInput.current.value = "";
    }
  };
  const pickImage = (replace?: string) => {
    replaceFor.current = replace ?? null;
    fileInput.current?.click();
  };

  const addBlock = (kind: Block["kind"], img?: { src: string; file: string; size: string }) => {
    const b: Block = kind === "image" ? { id: newId(), kind, file: img?.file ?? "imagem", alt: "", src: img?.src, size: img?.size, caption: "" } : { id: newId(), kind, text: "" };
    setA((p) => {
      const at = last.current ? p.blocks.findIndex((x) => x.id === last.current!.id) + 1 : p.blocks.length;
      const blocks = [...p.blocks];
      blocks.splice(at || blocks.length, 0, b);
      return { ...p, blocks };
    });
    requestAnimationFrame(() => document.getElementById(`b-${b.id}`)?.focus());
  };
  const move = (bid: string, dir: -1 | 1) =>
    setA((p) => {
      const i = p.blocks.findIndex((b) => b.id === bid);
      const j = i + dir;
      if (j < 0 || j >= p.blocks.length) return p;
      const blocks = [...p.blocks];
      [blocks[i], blocks[j]] = [blocks[j]!, blocks[i]!];
      return { ...p, blocks };
    });
  const remove = (bid: string) => setA((p) => ({ ...p, blocks: p.blocks.filter((b) => b.id !== bid) }));

  /** B, I e Link envolvem a seleção do último parágrafo focado (Markdown simples). */
  const wrap = (before: string, after: string, placeholder: string) => {
    const l = last.current;
    if (!l) return;
    const b = a.blocks.find((x) => x.id === l.id);
    if (!b || b.kind === "image") return;
    const sel = b.text.slice(l.start, l.end) || placeholder;
    const text = b.text.slice(0, l.start) + before + sel + after + b.text.slice(l.end);
    setBlock(b.id, { text } as Partial<Block>);
    requestAnimationFrame(() => {
      const el = document.getElementById(`b-${b.id}`) as HTMLTextAreaElement | null;
      el?.focus();
      el?.setSelectionRange(l.start + before.length, l.start + before.length + sel.length);
    });
  };
  const remember = (bid: string) => (e: React.SyntheticEvent<HTMLTextAreaElement>) => {
    last.current = { id: bid, start: e.currentTarget.selectionStart, end: e.currentTarget.selectionEnd };
  };

  const saveDraft = () => {
    const v = (stored.versions.at(-1)?.v ?? 0) + 1;
    act("Salvou rascunho", `${a.title} (v${v})`, (d) => ({
      ...d,
      articles: d.articles.map((x) =>
        x.id === a.id ? { ...a, updated: nowISO(), versions: [...stored.versions, { v, at: nowISO(), by: "Você", note: "rascunho salvo", title: a.title, summary: a.summary, blocks: a.blocks }] } : x,
      ),
    }));
    done("Rascunho salvo", `Versão v${v} criada. Registrado na auditoria.`);
  };

  const failed = checks.filter((c) => !c.ok && !c.optional);
  const imgsBad = new Set(a.blocks.filter((b) => b.kind === "image" && b.alt.trim().length < 5).map((b) => b.id));

  return (
    <div className="ed">
      <div>
        <label htmlFor="ed-title" className="mono ed__label">
          Título
        </label>
        <textarea id="ed-title" className="ed__title" rows={2} value={a.title} onChange={(e) => set("title", e.target.value)} />
        <p className="mono ed__slug">/publicacoes/{a.slug}</p>
        <div className="field">
          <label htmlFor="ed-sum" className="mono field__label">
            Resumo (aparece nos cards e no SEO · {a.summary.length}/160 caracteres)
          </label>
          <textarea id="ed-sum" className="field__input" rows={2} maxLength={160} value={a.summary} onChange={(e) => set("summary", e.target.value)} />
        </div>

        <div className="ed__doc">
          <div className="ed__tools" role="toolbar" aria-label="Inserir no texto" aria-controls="ed-blocks">
            <button type="button" className="ed__tool" onClick={() => addBlock("h2")}>
              H2
            </button>
            <button type="button" className="ed__tool" onClick={() => addBlock("h3")}>
              H3
            </button>
            <button type="button" className="ed__tool" onMouseDown={(e) => e.preventDefault()} onClick={() => wrap("**", "**", "negrito")} aria-label="Negrito">
              B
            </button>
            <button type="button" className="ed__tool" onMouseDown={(e) => e.preventDefault()} onClick={() => wrap("_", "_", "itálico")} aria-label="Itálico">
              I
            </button>
            <button type="button" className="ed__tool" onMouseDown={(e) => e.preventDefault()} onClick={() => wrap("[", "](https://)", "texto do link")}>
              Link
            </button>
            <button type="button" className="ed__tool" onClick={() => addBlock("p")}>
              Parágrafo
            </button>
            <button type="button" className="ed__tool" onClick={() => addBlock("quote")}>
              Citação
            </button>
            <button type="button" className="ed__tool ed__tool--img" onClick={() => pickImage()} aria-describedby="ed-img-help" disabled={busyImg}>
              {busyImg ? "Enviando…" : "+ Imagem"}
            </button>
          </div>
          <p id="ed-img-help" className="ed__help">
            Para pôr uma imagem: clique onde ela deve entrar no texto, depois em <strong>+ Imagem</strong>, e escolha o arquivo (JPG, PNG, WebP ou GIF, até {IMAGE_MAX_MB} MB). Também dá para
            arrastar a imagem para dentro do texto. Em seguida, descreva a imagem no campo de texto alternativo.
          </p>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => onImageFile(e.target.files?.[0])} />
          {imgErr && (
            <p className="field__error ed__imgerr" role="alert">
              <span aria-hidden="true">⚠</span> {imgErr}
            </p>
          )}
          <div
            id="ed-blocks"
            className={`ed__blocks ${over ? "is-over" : ""}`}
            onDragOver={(e) => {
              if (e.dataTransfer.types.includes("Files")) {
                e.preventDefault();
                setOver(true);
              }
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              const f = e.dataTransfer.files[0];
              if (!f) return;
              e.preventDefault();
              setOver(false);
              void onImageFile(f);
            }}
          >
            {a.blocks.map((b, i) => (
              <div key={b.id} className={`ed-block ed-block--${b.kind}`}>
                {b.kind === "image" ? (
                  <figure className={`ed-img ${imgsBad.has(b.id) ? "ed-img--bad" : ""}`}>
                    <div className="ed-img__media">
                      {b.src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={b.src} alt="" className="ed-img__pic" />
                      ) : (
                        <button type="button" className="ed-img__empty" onClick={() => pickImage(b.id)}>
                          <span aria-hidden="true">⇪</span> Escolher arquivo
                          <span className="sr-only"> para a imagem {i + 1}</span>
                        </button>
                      )}
                      <div className="ed-img__meta">
                        <p className="ed-img__file">
                          {b.file}
                          {b.size ? ` · ${b.size}` : b.src ? "" : " · sem arquivo"}
                        </p>
                        {b.src && (
                          <button type="button" className="ed-img__swap" onClick={() => pickImage(b.id)}>
                            Trocar imagem<span className="sr-only"> {i + 1}</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <label htmlFor={`b-${b.id}`} className="mono field__label">
                      Texto alternativo (obrigatório)
                    </label>
                    <input
                      id={`b-${b.id}`}
                      value={b.alt}
                      placeholder="Descreva o que a imagem mostra…"
                      onChange={(e) => setBlock(b.id, { alt: e.target.value })}
                      aria-invalid={imgsBad.has(b.id)}
                      aria-describedby={imgsBad.has(b.id) ? `b-${b.id}-e` : undefined}
                    />
                    {imgsBad.has(b.id) && (
                      <p id={`b-${b.id}-e`} className="field__error">
                        <span aria-hidden="true">⚠</span> Falta o texto alternativo da imagem. A publicação fica bloqueada até preencher.
                      </p>
                    )}
                    <p className="field__hint">Diga o que a imagem mostra e o que o leitor precisa entender dela, como num telefonema. Ex.: “Gráfico de barras: custos em dólar sobem 40% entre 2022 e 2025”.</p>
                    <label htmlFor={`c-${b.id}`} className="mono field__label">
                      Legenda e crédito (opcional)
                    </label>
                    <input id={`c-${b.id}`} value={b.caption ?? ""} placeholder="Ex.: Custos dolarizados por etapa. Fonte: Abragames, 2023." onChange={(e) => setBlock(b.id, { caption: e.target.value } as Partial<Block>)} />
                  </figure>
                ) : (
                  <textarea
                    id={`b-${b.id}`}
                    aria-label={`${kindLabel[b.kind]} ${i + 1}`}
                    rows={b.kind === "p" ? 3 : 1}
                    value={b.text}
                    onChange={(e) => setBlock(b.id, { text: e.target.value } as Partial<Block>)}
                    onSelect={remember(b.id)}
                    onFocus={remember(b.id)}
                    placeholder={b.kind === "p" ? "Escreva o parágrafo. **negrito**, _itálico_, [link](https://…)" : kindLabel[b.kind]}
                  />
                )}
                <div className="ed-block__tools">
                  <button type="button" className="ed-block__btn" onClick={() => move(b.id, -1)} disabled={i === 0} aria-label={`Subir ${kindLabel[b.kind].toLowerCase()} ${i + 1}`}>
                    ↑
                  </button>
                  <button type="button" className="ed-block__btn" onClick={() => move(b.id, 1)} disabled={i === a.blocks.length - 1} aria-label={`Descer ${kindLabel[b.kind].toLowerCase()} ${i + 1}`}>
                    ↓
                  </button>
                  <button type="button" className="ed-block__btn" onClick={() => remove(b.id)} aria-label={`Remover ${kindLabel[b.kind].toLowerCase()} ${i + 1}`}>
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <aside className="ed-side" aria-label="Publicação e metadados">
        <section className="adm-card" aria-labelledby="ed-pub">
          <h2 id="ed-pub" className="ed-side__h">
            Publicação
          </h2>
          <p>
            <Status tone={articleTone[stored.status]}>{statusText(stored)}</Status>
          </p>
          {stored.reviewer && <p className="adm-head__lead">Revisor: {stored.reviewer}</p>}
          {dirty && (
            <p className="mono pdlg__note" role="status">
              Alterações não salvas
            </p>
          )}
          <div className="ed-side__row">
            <button type="button" className="btn btn--primary" onClick={() => (dirty && saveDraft(), open("publicar", { quando: "agora" }))} aria-haspopup="dialog">
              Publicar
            </button>
            <button type="button" className="btn btn--outline" onClick={() => (dirty && saveDraft(), open("publicar", { quando: "agendar" }))} aria-haspopup="dialog">
              Agendar
            </button>
          </div>
          <div className="ed-side__links">
            <button type="button" onClick={saveDraft} disabled={!dirty}>
              Salvar rascunho
            </button>
            <button type="button" onClick={() => open("previa")} aria-haspopup="dialog">
              Ver prévia
            </button>
            {stored.status === "publicado" && (
              <Link href={`/publicacoes/${a.slug}`} target="_blank" rel="noopener" prefetch={false}>
                Ver no site ↗<span className="sr-only"> (abre em nova aba)</span>
              </Link>
            )}
          </div>
        </section>

        <section className="adm-card" aria-labelledby="ed-tipo">
          <h2 id="ed-tipo" className="ed-side__h">
            Tipo e temas
          </h2>
          <label className="field">
            <span className="mono field__label">Tipo</span>
            <select className="field__input field__select" value={a.type} onChange={(e) => set("type", e.target.value as ArticleType)}>
              {(Object.keys(typeLabel) as ArticleType[]).map((t) => (
                <option key={t} value={t}>
                  {typeLabel[t]}
                </option>
              ))}
            </select>
          </label>
          <div className="adm-chips" role="group" aria-label="Países">
            {COUNTRIES.map((c) => (
              <button key={c} type="button" className="mono adm-chip" aria-pressed={a.countries.includes(c)} onClick={() => set("countries", a.countries.includes(c) ? a.countries.filter((x) => x !== c) : [...a.countries, c])}>
                {c}
              </button>
            ))}
          </div>
          <label className="field">
            <span className="mono field__label">Temas (separe por vírgula)</span>
            <input className="field__input" value={a.themes.join(", ")} onChange={(e) => set("themes", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} />
          </label>
        </section>

        <section className="adm-card" aria-labelledby="ed-lang">
          <h2 id="ed-lang" className="ed-side__h">
            Idiomas
          </h2>
          <div className="ed-langs">
            <span className="mono">PT</span>
            <span>
              <Status tone="ok">Completo</Status>
            </span>
            {(["en", "es"] as const).map((l) => (
              <LangRow key={l} code={l} value={a.langs[l]} onChange={(v) => set("langs", { ...a.langs, [l]: v })} />
            ))}
          </div>
        </section>

        <section className="adm-card" aria-labelledby="ed-a11y">
          <h2 id="ed-a11y" className="ed-side__h">
            Checklist de acessibilidade
          </h2>
          <ul className="ed-check">
            {checks
              .filter((c) => !c.optional)
              .map((c) => (
                <li key={c.id} className={c.ok ? "" : "is-bad"}>
                  <span aria-hidden="true">{c.ok ? "✓" : "✕"}</span>
                  {c.label}
                  <span className="sr-only">{c.ok ? ": ok" : ": pendente"}</span>
                </li>
              ))}
          </ul>
          <label className="adm-check">
            <input type="checkbox" checked={a.sourcesCited} onChange={(e) => set("sourcesCited", e.target.checked)} />
            Todo número do texto tem fonte citada
          </label>
          {failed.length > 0 && <p className="pdlg__note">{failed.length === 1 ? "1 item bloqueia" : `${failed.length} itens bloqueiam`} a publicação.</p>}
        </section>

        <section className="adm-card" aria-labelledby="ed-ver">
          <h2 id="ed-ver" className="ed-side__h">
            Versões
          </h2>
          <ul className="ed-vers">
            {[...stored.versions]
              .reverse()
              .slice(0, 3)
              .map((v) => (
                <li key={v.v}>
                  v{v.v} · {fmtDateTime(v.at)} · {v.by}
                </li>
              ))}
            {!stored.versions.length && <li>Nenhuma versão salva ainda.</li>}
          </ul>
          <div className="ed-side__links">
            <button type="button" onClick={() => open("versoes")} aria-haspopup="dialog">
              Histórico de versões
            </button>
          </div>
        </section>
      </aside>

      <Dialog name="publicar" labelledBy="a02-t" className="dialog--sm">
        <PublishDialog article={a} />
      </Dialog>
      <Dialog name="previa" labelledBy="prev-title" className="dialog--preview">
        <Preview article={a} />
      </Dialog>
      <Dialog name="versoes" variant="drawer" labelledBy="a03-t">
        <Versions article={stored} />
      </Dialog>
    </div>
  );
}

function LangRow({ code, value, onChange }: { code: "en" | "es"; value: Article["langs"]["en"]; onChange: (v: Article["langs"]["en"]) => void }) {
  return (
    <>
      <label htmlFor={`lang-${code}`} className="mono">
        {code.toUpperCase()}
      </label>
      <select id={`lang-${code}`} className="field__input field__select" value={value} onChange={(e) => onChange(e.target.value as Article["langs"]["en"])}>
        <option value="completo">Completo</option>
        <option value="traduzir">Traduzir</option>
        <option value="nao">Sem versão</option>
      </select>
    </>
  );
}

/** A02 · Publicar ou agendar. Sem o checklist completo o botão fica desativado. */
function PublishDialog({ article }: { article: Article }) {
  const { act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const params = useSearchParams();
  const [when, setWhen] = useState<"agora" | "agendar">(params.get("quando") === "agendar" ? "agendar" : "agora");
  const [date, setDate] = useState("2026-12-15");
  const [time, setTime] = useState("09:00");
  const checks = articleChecklist(article);
  const ok = canPublish(article);
  const confirm = () => {
    if (!ok) return;
    const scheduledFor = when === "agendar" ? new Date(`${date}T${time}:00-03:00`).toISOString() : undefined;
    act(when === "agora" ? "Publicou matéria" : "Agendou matéria", article.title, (d) => ({
      ...d,
      articles: d.articles.map((x) => (x.id === article.id ? { ...x, ...article, status: when === "agora" ? "publicado" : "agendado", scheduledFor, reviewer: undefined, updated: nowISO() } : x)),
    }), scheduledFor ? `para ${date} ${time} (BRT)` : undefined);
    done(when === "agora" ? "Matéria publicada" : "Publicação agendada");
    close();
  };
  return (
    <div className="pdlg adm-dlg">
      <p className="mono pdlg__eyebrow">Checklist obrigatório</p>
      <h2 id="a02-t" className="display pdlg__title">
        Publicar matéria
      </h2>
      <ul className="adm-dlg__list">
        {checks.map((c) => (
          <li key={c.id} className="adm-dlg__item">
            <span className={`adm-dlg__dot ${c.ok ? "" : c.optional ? "adm-dlg__dot--warn" : "adm-dlg__dot--bad"}`} aria-hidden="true" />
            <span>
              {c.label}
              <span className="adm-dlg__sub">{c.detail}</span>
            </span>
            <Status tone={c.ok ? "ok" : c.optional ? "warn" : "danger"}>{c.ok ? "OK" : c.optional ? "Pendente" : "Bloqueia"}</Status>
          </li>
        ))}
      </ul>
      <fieldset className="adm-seg">
        <legend className="mono field__label">Quando</legend>
        <div className="adm-seg__opts">
          {(["agora", "agendar"] as const).map((w) => (
            <label key={w} className="mono adm-seg__opt">
              <input type="radio" name="quando" checked={when === w} onChange={() => setWhen(w)} />
              <span>{w === "agora" ? "Publicar agora" : "Agendar"}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {when === "agendar" && (
        <div className="adm-grid2">
          <label className="field">
            <span className="mono field__label">Data</span>
            <input type="date" className="field__input" value={date} min="2026-12-14" onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="field">
            <span className="mono field__label">Hora (BRT)</span>
            <input type="time" className="field__input" value={time} onChange={(e) => setTime(e.target.value)} />
          </label>
        </div>
      )}
      <p className="pdlg__info" id="a02-rule">
        Sem o checklist completo o botão fica desativado e o banco recusa a publicação (constraint publish_requires_a11y).
      </p>
      <div className="pdlg__actions">
        <button type="button" className="btn btn--primary" disabled={!ok} aria-describedby="a02-rule" onClick={confirm}>
          {when === "agora" ? "Publicar agora" : "Agendar publicação"}
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Voltar ao editor
        </button>
      </div>
    </div>
  );
}

/** A03 · Histórico de versões (drawer). Restaurar cria versão nova; nada é apagado. */
function Versions({ article }: { article: Article }) {
  const { act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const vs = [...article.versions].reverse();
  const [pick, setPick] = useState(vs[1]?.v ?? vs[0]?.v);
  const current = vs[0];
  const chosen = vs.find((v) => v.v === pick);
  const diff = useMemo(() => {
    if (!current || !chosen || chosen.v === current.v) return null;
    const a = [chosen.title, chosen.summary, ...chosen.blocks.map((b) => (b.kind === "image" ? `[imagem] ${b.alt}` : b.text))];
    const b = [current.title, current.summary, ...current.blocks.map((x) => (x.kind === "image" ? `[imagem] ${x.alt}` : x.text))];
    const out: { del: string; ins: string }[] = [];
    for (let i = 0; i < Math.max(a.length, b.length) && out.length < 3; i++) if (a[i] !== b[i]) out.push({ del: a[i] ?? "", ins: b[i] ?? "" });
    return out;
  }, [current, chosen]);
  const restore = () => {
    if (!chosen || !current) return;
    const v = current.v + 1;
    act("Restaurou versão", `${article.title} (v${chosen.v} → v${v})`, (d) => ({
      ...d,
      articles: d.articles.map((x) =>
        x.id === article.id ? { ...x, title: chosen.title, summary: chosen.summary, blocks: chosen.blocks, updated: nowISO(), versions: [...x.versions, { ...chosen, v, at: nowISO(), by: "Você", note: `restaurada da v${chosen.v}` }] } : x,
      ),
    }));
    done("Versão restaurada", `Criada a v${v} com o conteúdo da v${chosen.v}.`);
    close();
  };
  return (
    <div className="drawer adm-dlg">
      <p className="mono pdlg__eyebrow">article_versions</p>
      <h2 id="a03-t" className="display drawer__title">
        Versões
      </h2>
      {!vs.length ? (
        <p className="pdlg__text">Nenhuma versão salva. Use “Salvar rascunho” no editor.</p>
      ) : (
        <>
          <ul className="adm-dlg__list">
            {vs.map((v, i) => (
              <li key={v.v} className="adm-dlg__item adm-dlg__item--2">
                <span>
                  v{v.v} · {v.note}
                  <span className="adm-dlg__sub">
                    {v.by} · {fmtDateTime(v.at)}
                  </span>
                </span>
                {i === 0 ? (
                  <Status tone="ok">Atual</Status>
                ) : (
                  <button type="button" className="btn btn--outline" aria-pressed={pick === v.v} onClick={() => setPick(v.v)}>
                    Ver<span className="sr-only"> v{v.v}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
          {chosen && current && chosen.v !== current.v && (
            <>
              <h3 className="mono drawer__h3">
                Comparar v{chosen.v} → v{current.v}
              </h3>
              <div className="adm-diff">
                {diff && diff.length ? (
                  diff.map((d, i) => (
                    <p key={i}>
                      <del>
                        <span className="sr-only">Removido: </span>− {d.del || "(vazio)"}
                      </del>
                      <ins>
                        <span className="sr-only">Incluído: </span>+ {d.ins || "(vazio)"}
                      </ins>
                    </p>
                  ))
                ) : (
                  <p>Sem diferenças de texto.</p>
                )}
              </div>
            </>
          )}
          <div className="pdlg__actions">
            {chosen && current && chosen.v !== current.v && (
              <button type="button" className="btn btn--primary" onClick={restore}>
                Restaurar v{chosen.v}
              </button>
            )}
            <button type="button" className="btn btn--outline" onClick={close}>
              Fechar
            </button>
          </div>
          <p className="pdlg__note">Restaurar cria uma nova versão com o conteúdo escolhido. Nada é apagado.</p>
        </>
      )}
    </div>
  );
}

/** Markdown mínimo do editor: **negrito**, _itálico_ e [texto](https://…), sem HTML cru. */
function Inline({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|_([^_]+)_|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={k++}>{m[1]}</strong>);
    else if (m[2]) out.push(<em key={k++}>{m[2]}</em>);
    else
      out.push(
        <a key={k++} href={m[4]} target="_blank" rel="noopener noreferrer">
          {m[3]}
        </a>,
      );
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** Prévia da matéria como o leitor vai ver (com as imagens enviadas). */
function Preview({ article }: { article: Article }) {
  const close = useDialogClose();
  return (
    <article className="pv">
      <p className="mono pdlg__eyebrow">Prévia · {typeLabel[article.type]} · não publicada</p>
      <h2 id="prev-title" className="display pv__title">
        {article.title}
      </h2>
      {article.summary && <p className="pv__lead">{article.summary}</p>}
      <div className="pv__body">
        {article.blocks.map((b) => {
          if (b.kind === "image")
            return (
              <figure key={b.id} className="pv__fig">
                {b.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.src} alt={b.alt} />
                ) : (
                  <div className="pv__noimg" role="img" aria-label={b.alt || "Imagem sem arquivo"}>
                    {b.file} · sem arquivo
                  </div>
                )}
                {b.caption && <figcaption className="mono">{b.caption}</figcaption>}
              </figure>
            );
          if (b.kind === "h2") return <h3 key={b.id} className="pv__h2">{b.text}</h3>;
          if (b.kind === "h3") return <h4 key={b.id} className="pv__h3">{b.text}</h4>;
          if (b.kind === "quote")
            return (
              <blockquote key={b.id} className="pv__quote">
                <p>
                  <Inline text={b.text} />
                </p>
              </blockquote>
            );
          return b.text ? (
            <p key={b.id}>
              <Inline text={b.text} />
            </p>
          ) : null;
        })}
      </div>
      <div className="pdlg__actions">
        <button type="button" className="btn btn--outline" onClick={close}>
          Voltar ao editor
        </button>
      </div>
    </article>
  );
}
