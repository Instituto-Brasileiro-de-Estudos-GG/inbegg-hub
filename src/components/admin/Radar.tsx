"use client";

import { useState } from "react";
import { motionAllowed } from "@/lib/motion/gsap";
import { AdmHead, Chips, Status, useDone } from "./ui";
import { newId, useAdmin, type RegItem } from "@/lib/admin/store";

const COUNTRY_ISO: Record<string, string> = { Brasil: "BR", China: "CN", Índia: "IN", "África do Sul": "ZA", Emirados: "AE", Indonésia: "ID", Rússia: "RU" };
type F = "todos" | "BR" | "ZA" | "AE" | "CN" | "IN" | "ID" | "RU";

/** Radar Regulatório no admin (Figma 75:37436): lista e edição. Publicar exige fonte oficial e revisão. */
export function RadarAdmin() {
  const { db, act } = useAdmin();
  const [f, setF] = useState<F>("todos");
  const [editing, setEditing] = useState<string | null>(null);
  const list = db.regs.filter((r) => f === "todos" || COUNTRY_ISO[r.country] === f);
  const cur = db.regs.find((r) => r.id === editing) ?? null;

  const openForm = (id: string | null) => {
    setEditing(id);
    if (id)
      requestAnimationFrame(() => {
        const el = document.getElementById("rad-t");
        el?.scrollIntoView({ block: "start", behavior: motionAllowed() ? "smooth" : "auto" });
        el?.focus({ preventScroll: true });
      });
  };

  const create = () => {
    const r: RegItem = { id: newId(), title: "Nova norma", law: "", country: "Brasil", theme: "", status: "Monitorar", what: "", url: "", reviewed: false, revisedAt: null, published: false };
    act("Criou norma", r.title, (d) => ({ ...d, regs: [r, ...d.regs] }));
    openForm(r.id);
  };

  return (
    <>
      <AdmHead
        title="Radar Regulatório"
        actions={
          <button type="button" className="btn btn--primary" onClick={create}>
            + Nova norma
          </button>
        }
      />
      <Chips label="Filtrar por país" value={f} onChange={setF} options={(["todos", "BR", "ZA", "AE", "CN", "IN", "ID", "RU"] as F[]).map((id) => ({ id, label: id === "todos" ? "Todos" : id === "RU" ? "RU · pesquisa" : id }))} />
      <div className="adm-table-wrap">
        <table className="adm-table">
          <caption className="sr-only">Normas do Radar ({list.length})</caption>
          <thead>
            <tr>
              <th scope="col">Norma</th>
              <th scope="col">País</th>
              <th scope="col">Tema</th>
              <th scope="col">Status legal</th>
              <th scope="col">Última revisão</th>
              <th scope="col">Publicação</th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id}>
                <th scope="row">
                  <button type="button" className="adm-rowlink" aria-expanded={editing === r.id} aria-controls="rad-form" onClick={() => openForm(editing === r.id ? null : r.id)}>
                    {r.title}
                    {r.law && r.law !== r.title ? ` (${r.law})` : ""}
                  </button>
                </th>
                <td>{COUNTRY_ISO[r.country] ?? r.country}</td>
                <td>{r.theme || "—"}</td>
                <td>{r.status}</td>
                <td>{r.revisedAt ? r.revisedAt.split("-").reverse().join("/") : "—"}</td>
                <td>
                  <Status tone={r.published ? "ok" : "muted"}>{r.published ? "Publicado" : "Rascunho"}</Status>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {cur && <RegForm key={cur.id} reg={cur} onClose={() => setEditing(null)} />}
      {!cur && <p className="pdlg__note adm-two--gap">Clique numa norma para editar.</p>}
    </>
  );
}

function RegForm({ reg, onClose }: { reg: RegItem; onClose: () => void }) {
  const { act } = useAdmin();
  const done = useDone();
  const [r, setR] = useState(reg);
  const [err, setErr] = useState<string | null>(null);
  const set = <K extends keyof RegItem>(k: K, v: RegItem[K]) => (setR((p) => ({ ...p, [k]: v })), setErr(null));
  const save = (publish: boolean) => {
    if (publish) {
      if (!/^https:\/\/\S+/.test(r.url)) return setErr("Informe a fonte oficial (URL https://).");
      if (!r.reviewed) return setErr("Marque a revisão por pesquisador para publicar.");
      if (r.what.trim().length < 20) return setErr("Explique o que muda em pelo menos 20 caracteres.");
    }
    const today = new Date().toISOString().slice(0, 10);
    act(publish ? "Publicou norma" : "Salvou rascunho de norma", r.title, (d) => ({ ...d, regs: d.regs.map((x) => (x.id === r.id ? { ...r, published: publish ? true : x.published, revisedAt: publish ? today : x.revisedAt } : x)) }));
    done(publish ? "Norma publicada" : "Rascunho salvo");
    onClose();
  };
  return (
    <section id="rad-form" className="adm-card adm-form rad-form" aria-labelledby="rad-t">
      <p className="mono adm-rule__t">Cada item precisa de fonte oficial e data de revisão</p>
      <h2 id="rad-t" className="adm-h2" tabIndex={-1}>
        Editar · {reg.title}
      </h2>
      <div className="adm-grid2">
        <label className="field">
          <span className="mono field__label">Norma</span>
          <input id="rad-law" className="field__input" value={r.law} onChange={(e) => set("law", e.target.value)} />
        </label>
        <label className="field">
          <span className="mono field__label">Status legal</span>
          <select className="field__input field__select" value={r.status} onChange={(e) => set("status", e.target.value)}>
            {["Em vigor", "Exigida", "Em implantação", "Em tramitação", "Voluntária", "Sem norma", "Monitorar"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="adm-grid2">
        <label className="field">
          <span className="mono field__label">Título curto</span>
          <input className="field__input" value={r.title} onChange={(e) => set("title", e.target.value)} />
        </label>
        <label className="field">
          <span className="mono field__label">País</span>
          <select className="field__input field__select" value={r.country} onChange={(e) => set("country", e.target.value)}>
            {Object.keys(COUNTRY_ISO).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="field">
        <span className="mono field__label">Tema</span>
        <input className="field__input" value={r.theme} onChange={(e) => set("theme", e.target.value)} />
      </label>
      <label className="field">
        <span className="mono field__label">O que muda (texto público)</span>
        <textarea className="field__input" rows={3} value={r.what} onChange={(e) => set("what", e.target.value)} />
      </label>
      <label className="field">
        <span className="mono field__label">Fonte oficial (URL)</span>
        <input className="field__input" inputMode="url" value={r.url} placeholder="https://…" onChange={(e) => set("url", e.target.value)} spellCheck={false} />
      </label>
      <label className="adm-check">
        <input type="checkbox" checked={r.reviewed} onChange={(e) => set("reviewed", e.target.checked)} /> Revisado por pesquisador (obrigatório para publicar)
      </label>
      {err && (
        <p className="field__error" role="alert">
          <span aria-hidden="true">⚠</span> {err}
        </p>
      )}
      <div className="pdlg__actions">
        <button type="button" className="btn btn--primary" onClick={() => save(true)}>
          Publicar
        </button>
        <button type="button" className="btn btn--outline" onClick={() => save(false)}>
          Salvar rascunho
        </button>
        <button type="button" className="btn btn--ghost" onClick={onClose}>
          Fechar
        </button>
      </div>
    </section>
  );
}
