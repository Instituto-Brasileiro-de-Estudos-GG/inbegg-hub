"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Dialog, useDialogClose, useDialogUrl } from "@/components/ui/Dialog";
import { AdmHead, Seg, Status, useDone, type Tone } from "./ui";
import { useAdmin, type Report } from "@/lib/admin/store";

const tone: Record<Report["status"], Tone> = { aberta: "danger", analise: "warn", resolvida: "ok" };
const label: Record<Report["status"], string> = { aberta: "Aberta", analise: "Em análise", resolvida: "Resolvida" };
const when = (iso: string) => {
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  return days < 1 ? `hoje ${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}` : days < 2 ? "ontem" : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
};

/** Moderação (Figma 21:25641) + A12 Confirmar suspensão. */
export function Moderation() {
  const { db, act } = useAdmin();
  const { open } = useDialogUrl();
  const done = useDone();
  const [sel, setSel] = useState(db.reports.find((r) => r.status !== "resolvida")?.id ?? db.reports[0]?.id ?? null);
  const r = db.reports.find((x) => x.id === sel);
  const decide = (decision: string, status: Report["status"]) => {
    if (!r) return;
    act("Moderou denúncia", `#${r.id} · ${r.title}`, (d) => ({ ...d, reports: d.reports.map((x) => (x.id === r.id ? { ...x, status, decision } : x)) }), decision);
    done("Decisão registrada", "O autor recebe a decisão e pode contestar em 7 dias.");
  };
  return (
    <>
      <AdmHead title="Moderação" lead="Denúncias da Ágora e de Conexões. Toda decisão fica registrada na auditoria." />
      <div className="adm-two adm-two--mod">
        <div className="adm-table-wrap">
          <table className="adm-table">
            <caption className="sr-only">Denúncias ({db.reports.length})</caption>
            <thead>
              <tr>
                <th scope="col">Denúncia</th>
                <th scope="col">Origem</th>
                <th scope="col">Recebida</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {db.reports.map((x) => (
                <tr key={x.id} className={x.id === sel ? "is-sel" : ""}>
                  <th scope="row">
                    <button type="button" className="adm-rowlink" aria-pressed={x.id === sel} aria-controls="mod-detail" onClick={() => setSel(x.id)}>
                      {x.title}
                    </button>
                  </th>
                  <td>{x.origin}</td>
                  <td>{when(x.received)}</td>
                  <td>
                    <Status tone={tone[x.status]}>{label[x.status]}</Status>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {r ? (
          <section id="mod-detail" className="adm-card adm-form" aria-labelledby="mod-t" aria-live="polite">
            <p className="mono adm-h2">Denúncia #{r.id}</p>
            <h2 id="mod-t" className="mod__title">
              {r.title}
            </h2>
            <blockquote className="mod__excerpt">“{r.excerpt}”</blockquote>
            <ul className="mod__meta">
              <li>Motivo: {r.reason}</li>
              <li>
                Denunciado por: {r.reporters} {r.reporters === 1 ? "membro" : "membros"}
              </li>
              <li>Regra violada: {r.rule}</li>
              {r.decision && <li>Decisão: {r.decision}</li>}
            </ul>
            {r.status !== "resolvida" ? (
              <>
                <button type="button" className="btn btn--primary" onClick={() => decide("Conteúdo ocultado e autor avisado", "resolvida")}>
                  Ocultar e avisar autor
                </button>
                <button type="button" className="btn btn--outline" onClick={() => decide("Mantido: sem violação", "resolvida")}>
                  Manter (sem violação)
                </button>
                <button type="button" className="btn btn--danger-outline" onClick={() => open("suspender", { id: r.id })} aria-haspopup="dialog">
                  Suspender conta
                </button>
                <p className="mono pdlg__note">O autor recebe a decisão e pode contestar em 7 dias.</p>
              </>
            ) : (
              <p className="pdlg__note">Denúncia resolvida. A decisão está na auditoria.</p>
            )}
          </section>
        ) : (
          <p className="adm-empty">Nenhuma denúncia.</p>
        )}
      </div>
      <Dialog name="suspender" alert labelledBy="a12-t" initialFocus=".a12-safe" className="dialog--sm">
        <ConfirmSuspend />
      </Dialog>
    </>
  );
}

/** A12 · Confirmar suspensão (alertdialog, foco em Cancelar). */
function ConfirmSuspend() {
  const { db, act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const id = useSearchParams().get("id");
  const r = db.reports.find((x) => x.id === id);
  const [dur, setDur] = useState<"7" | "30" | "revisao">("7");
  const [reason, setReason] = useState(r ? `${r.rule}: ${r.reason}.` : "");
  const [err, setErr] = useState<string | null>(null);
  const confirm = () => {
    if (!r) return close();
    if (reason.trim().length < 10) return setErr("Escreva o motivo que vai para o autor.");
    const until = dur === "revisao" ? "até revisão" : `${dur} dias`;
    act("Suspendeu conta (moderação)", `Denúncia #${r.id}`, (d) => ({
      ...d,
      reports: d.reports.map((x) => (x.id === r.id ? { ...x, status: "resolvida", decision: `Conta suspensa (${until})` } : x)),
      users: d.users.map((u) => (u.id === r.authorId ? { ...u, verification: "suspensa" } : u)),
    }), `${until}; motivo: ${reason}`);
    done("Conta suspensa", "O autor recebe o motivo por e-mail e pode contestar em 7 dias.");
    close();
  };
  return (
    <div className="pdlg adm-dlg">
      <p className="mono pdlg__eyebrow pdlg__eyebrow--danger">Denúncia #{r?.id}</p>
      <h2 id="a12-t" className="display pdlg__title">
        Suspender a conta?
      </h2>
      <p className="pdlg__text">O autor perde o acesso ao Hub e recebe o motivo por e-mail. Ele pode contestar em 7 dias.</p>
      <Seg legend="Duração" name="a12-d" value={dur} onChange={setDur} options={[{ id: "7", label: "7 dias" }, { id: "30", label: "30 dias" }, { id: "revisao", label: "Até revisão" }]} />
      <label className="field">
        <span className="mono field__label">Motivo (enviado ao autor)</span>
        <textarea className="field__input" rows={3} value={reason} onChange={(e) => (setReason(e.target.value), setErr(null))} />
      </label>
      {err && (
        <p className="field__error" role="alert">
          <span aria-hidden="true">⚠</span> {err}
        </p>
      )}
      <div className="pdlg__actions">
        <button type="button" className="btn btn--outline a12-safe" onClick={close}>
          Cancelar
        </button>
        <button type="button" className="btn btn--danger" onClick={confirm}>
          Suspender conta
        </button>
      </div>
    </div>
  );
}
