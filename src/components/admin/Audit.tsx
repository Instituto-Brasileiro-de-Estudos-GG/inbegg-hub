"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Dialog, useDialogClose, useDialogUrl } from "@/components/ui/Dialog";
import { AdmHead, Rule } from "./ui";
import { fmtDateTime, useAdmin } from "@/lib/admin/store";

/** Auditoria (Figma 21:25972) + A15 Detalhe. Somente leitura; exporta o período em CSV. */
export function Audit() {
  const { db } = useAdmin();
  const { open } = useDialogUrl();
  const [q, setQ] = useState("");
  const list = db.audit.filter((a) => `${a.who} ${a.action} ${a.target}`.toLowerCase().includes(q.trim().toLowerCase()));
  const exportCsv = () => {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const csv = ["data,quem,papel,acao,alvo,detalhe", ...list.map((a) => [a.at, a.who, a.role, a.action, a.target, a.detail ?? ""].map(esc).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }));
    const el = document.createElement("a");
    el.href = url;
    el.download = `inbegg-auditoria-${new Date().toISOString().slice(0, 10)}.csv`;
    el.click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <AdmHead
        title="Auditoria"
        lead="Toda ação administrativa fica registrada. Ninguém edita nem apaga este registro."
        actions={
          <button type="button" className="btn btn--outline" onClick={exportCsv}>
            Exportar CSV
          </button>
        }
      />
      <label className="field adm-filter">
        <span className="mono field__label">Filtrar por pessoa, ação ou alvo</span>
        <input className="field__input" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <p className="sr-only" aria-live="polite">
        {list.length} registros
      </p>
      <div className="adm-table-wrap">
        <table className="adm-table">
          <caption className="sr-only">Registro de auditoria</caption>
          <thead>
            <tr>
              <th scope="col">Quando</th>
              <th scope="col">Quem</th>
              <th scope="col">Ação</th>
              <th scope="col">Alvo</th>
            </tr>
          </thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td className="adm-mono">
                  <time dateTime={a.at}>{fmtDateTime(a.at)}</time>
                </td>
                <td>
                  {a.who} <span className="adm-dlg__sub">{a.role}</span>
                </td>
                <th scope="row">
                  <button type="button" className="adm-rowlink" onClick={() => open("auditoria", { id: a.id })} aria-haspopup="dialog">
                    {a.action}
                  </button>
                </th>
                <td>{a.target}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Rule>Com o Supabase, o registro fica na tabela audit_log, só com inserção (sem update nem delete pela RLS), e é preenchido por log_action().</Rule>
      <Dialog name="auditoria" variant="drawer" labelledBy="a15-t">
        <AuditDetail />
      </Dialog>
    </>
  );
}

function AuditDetail() {
  const id = useSearchParams().get("id");
  const { db } = useAdmin();
  const close = useDialogClose();
  const a = db.audit.find((x) => x.id === id);
  return (
    <div className="drawer">
      <p className="mono pdlg__eyebrow">Somente leitura</p>
      <h2 id="a15-t" className="display drawer__title">
        {a ? a.action : "Registro não encontrado"}
      </h2>
      {a && (
        <dl className="drawer__meta">
          <div>
            <dt className="mono">Quando</dt>
            <dd>{new Date(a.at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}</dd>
          </div>
          <div>
            <dt className="mono">Quem</dt>
            <dd>
              {a.who} · {a.role}
            </dd>
          </div>
          <div>
            <dt className="mono">Alvo</dt>
            <dd>{a.target}</dd>
          </div>
          <div>
            <dt className="mono">Detalhe</dt>
            <dd>{a.detail ?? "—"}</dd>
          </div>
          <div>
            <dt className="mono">ID</dt>
            <dd className="adm-mono">{a.id}</dd>
          </div>
        </dl>
      )}
      <div className="pdlg__actions">
        <button type="button" className="btn btn--outline" onClick={close}>
          Fechar
        </button>
      </div>
    </div>
  );
}
