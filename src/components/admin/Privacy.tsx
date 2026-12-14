"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Dialog, useDialogClose, useDialogUrl } from "@/components/ui/Dialog";
import { AdmHead, Seg, Status, useDone, type Tone } from "./ui";
import { addBusinessDays, daysLeft, lgpdDeadline, newId, nowISO, useAdmin, type Incident, type PrivacyRequest } from "@/lib/admin/store";

const tone: Record<PrivacyRequest["status"], Tone> = { aberto: "danger", andamento: "warn", concluido: "ok", recusado: "muted" };
const label: Record<PrivacyRequest["status"], string> = { aberto: "Aberto", andamento: "Em andamento", concluido: "Concluído", recusado: "Recusado" };
const br = (d: Date) => d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
const ymd = (s: string) => s.split("-").reverse().join("/");

// Registro das operações de tratamento (ROPA, SPEC §8)
const ROPA = [
  { op: "Conta e login", base: "Execução de contrato", keep: "Até excluir a conta" },
  { op: "Registros de acesso", base: "Obrigação legal (Marco Civil)", keep: "6 meses" },
  { op: "Conexões (perfil visível)", base: "Consentimento", keep: "Até revogar" },
  { op: "Cooperativa de Dados", base: "Consentimento · agregado", keep: "Até revogar" },
  { op: "Newsletter", base: "Consentimento", keep: "Até cancelar" },
  { op: "Medição de audiência", base: "Consentimento", keep: "13 meses" },
];
const DATA = ["E-mail", "Nome", "Perfil", "Consentimentos", "Dados da Cooperativa", "Logs"];

/** Privacidade (Figma 21:25789) + A13 Responder pedido + A14 Registrar incidente. */
export function Privacy() {
  const { db } = useAdmin();
  const { open } = useDialogUrl();
  return (
    <>
      <AdmHead title="Privacidade (LGPD)" lead="Pedidos dos titulares, registro das operações de tratamento e incidentes." />
      <div className="adm-table-wrap">
        <table className="adm-table">
          <caption className="sr-only">Pedidos dos titulares (art. 18)</caption>
          <thead>
            <tr>
              <th scope="col">Pedido</th>
              <th scope="col">Titular</th>
              <th scope="col">Tipo (art. 18)</th>
              <th scope="col">Recebido</th>
              <th scope="col">Prazo</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {db.requests.map((r) => {
              const left = daysLeft(lgpdDeadline(r.received));
              const openReq = r.status === "aberto" || r.status === "andamento";
              return (
                <tr key={r.id}>
                  <th scope="row">
                    <button type="button" className="adm-rowlink" onClick={() => open("pedido", { id: r.id })} aria-haspopup="dialog">
                      #{r.id}
                    </button>
                  </th>
                  <td>{r.holder}</td>
                  <td>{r.type}</td>
                  <td>{ymd(r.received).slice(0, 5)}</td>
                  <td>{openReq ? (left >= 0 ? `${left} ${left === 1 ? "dia" : "dias"}` : `vencido há ${-left}`) : "—"}</td>
                  <td>
                    <Status tone={tone[r.status]}>{label[r.status]}</Status>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="adm-two adm-two--half adm-two--gap">
        <section className="adm-card" aria-labelledby="ropa-t">
          <h2 id="ropa-t" className="adm-h2">
            Registro de operações
          </h2>
          <table className="adm-map">
            <caption className="sr-only">Operações de tratamento, base legal e retenção</caption>
            <thead>
              <tr>
                <th scope="col">Operação</th>
                <th scope="col">Base legal</th>
                <th scope="col">Retenção</th>
              </tr>
            </thead>
            <tbody>
              {ROPA.map((o) => (
                <tr key={o.op}>
                  <th scope="row">{o.op}</th>
                  <td>{o.base}</td>
                  <td className="adm-mono">{o.keep}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="adm-card adm-form" aria-labelledby="inc-t">
          <h2 id="inc-t" className="adm-h2">
            Incidentes de segurança
          </h2>
          {db.incidents.length ? (
            <ul className="adm-feed">
              {db.incidents.map((i) => (
                <li key={i.id}>
                  <strong>{i.what.slice(0, 80)}</strong> · {i.holders} titulares · {i.risk ? `comunicar até ${i.deadline}` : "sem risco relevante"}
                </li>
              ))}
            </ul>
          ) : (
            <p>Nenhum incidente registrado.</p>
          )}
          <p className="pdlg__note">Em caso de incidente com risco relevante, comunicar a ANPD e os titulares no prazo da Resolução CD/ANPD nº 15/2024 (3 dias úteis).</p>
          <button type="button" className="btn btn--danger-outline" onClick={() => open("incidente")} aria-haspopup="dialog">
            Registrar incidente
          </button>
        </section>
      </div>
      <Dialog name="pedido" variant="drawer" labelledBy="a13-t">
        <Respond />
      </Dialog>
      <Dialog name="incidente" labelledBy="a14-t">
        <NewIncident />
      </Dialog>
    </>
  );
}

/** A13 · Responder pedido LGPD (drawer). Mostra o prazo e gera a exportação em JSON. */
function Respond() {
  const id = useSearchParams().get("id");
  const { db, act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const r = db.requests.find((x) => x.id === id);
  const [status, setStatus] = useState<PrivacyRequest["status"]>(r?.status === "aberto" ? "andamento" : r?.status ?? "andamento");
  const [reply, setReply] = useState(r?.reply ?? "");
  const [exported, setExported] = useState(!!r?.exported);
  const [err, setErr] = useState<string | null>(null);
  if (!r)
    return (
      <div className="drawer">
        <h2 id="a13-t" className="display drawer__title">
          Pedido não encontrado
        </h2>
      </div>
    );
  const dl = lgpdDeadline(r.received);
  const left = daysLeft(dl);
  const isAccess = /acesso|cópia|portab/i.test(r.type);
  const exportJson = () => {
    // exportação de demonstração: estrutura igual à de export-my-data, com dados de exemplo
    const data = {
      gerado_em: nowISO(),
      pedido: `#${r.id}`,
      aviso: "Exportação de demonstração com dados de exemplo.",
      perfil: { email: r.holder, organizacao: "exemplo", papel: "membro" },
      consentimentos: [{ finalidade: "termos", concedido: true, versao: "0.1" }],
      conexoes: [],
      reunioes: [],
      mensagens_agora: [],
      cooperativa: [],
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `inbegg-pedido-${r.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
  };
  const save = () => {
    if (status === "recusado" && reply.trim().length < 20) return setErr("Ao recusar, explique o motivo ao titular (pelo menos 20 caracteres).");
    if (status === "concluido" && isAccess && !exported) return setErr("Gere a exportação antes de concluir um pedido de acesso.");
    if (status === "concluido" && reply.trim().length < 10) return setErr("Escreva a resposta que vai ao titular.");
    act("Respondeu pedido LGPD", `#${r.id} · ${r.type}`, (d) => ({ ...d, requests: d.requests.map((x) => (x.id === r.id ? { ...x, status, reply, exported } : x)) }), `status ${label[status].toLowerCase()}`);
    done("Pedido atualizado");
    close();
  };
  return (
    <div className="drawer adm-dlg">
      <p className="mono pdlg__eyebrow">
        Pedido #{r.id} · {r.type} · prazo: {left >= 0 ? `${left} dias` : "vencido"}
      </p>
      <h2 id="a13-t" className="display drawer__title">
        Responder titular
      </h2>
      <dl className="drawer__meta">
        <div>
          <dt className="mono">Titular</dt>
          <dd>{r.holder} (conta ativa)</dd>
        </div>
        <div>
          <dt className="mono">Recebido</dt>
          <dd>{ymd(r.received)}</dd>
        </div>
        <div>
          <dt className="mono">Prazo</dt>
          <dd>{br(dl)} (15 dias · art. 19, II)</dd>
        </div>
        <div>
          <dt className="mono">Identidade</dt>
          <dd>Confirmada pelo login</dd>
        </div>
      </dl>
      {isAccess && (
        <>
          <button type="button" className="btn btn--outline" onClick={exportJson}>
            {exported ? "Gerar de novo (JSON)" : "Gerar exportação (JSON)"}
          </button>
          <p className="pdlg__note">O arquivo inclui perfil, consentimentos, conexões, reuniões, mensagens e envios à Cooperativa. Link expira em 7 dias.</p>
        </>
      )}
      <label className="field">
        <span className="mono field__label">Resposta ao titular</span>
        <textarea className="field__input" rows={4} value={reply} onChange={(e) => (setReply(e.target.value), setErr(null))} aria-describedby="a13-h" />
        <span id="a13-h" className="field__hint">
          Texto enviado por e-mail.
        </span>
      </label>
      <Seg legend="Status" name="a13-s" value={status} onChange={(v) => (setStatus(v), setErr(null))} options={[{ id: "andamento", label: "Em andamento" }, { id: "concluido", label: "Concluído" }, { id: "recusado", label: "Recusado (com motivo)" }]} />
      {err && (
        <p className="field__error" role="alert">
          <span aria-hidden="true">⚠</span> {err}
        </p>
      )}
      <div className="pdlg__actions">
        <button type="button" className="btn btn--primary" onClick={save}>
          Salvar
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

/** A14 · Registrar incidente. Com risco relevante, calcula 3 dias úteis para ANPD e titulares. */
function NewIncident() {
  const { act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const [detected, setDetected] = useState("");
  const [confirmed, setConfirmed] = useState("");
  const [what, setWhat] = useState("");
  const [data, setData] = useState<string[]>([]);
  const [holders, setHolders] = useState("");
  const [risk, setRisk] = useState(false);
  const [measures, setMeasures] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const deadline = risk && confirmed ? br(addBusinessDays(new Date(confirmed), 3)) : null;
  const submit = () => {
    if (!detected || !confirmed) return setErr("Informe quando o incidente foi detectado e confirmado.");
    if (new Date(confirmed) < new Date(detected)) return setErr("A confirmação não pode ser antes da detecção.");
    if (what.trim().length < 20) return setErr("Descreva o que aconteceu (pelo menos 20 caracteres).");
    if (!data.length) return setErr("Marque os dados afetados.");
    if (measures.trim().length < 10) return setErr("Descreva as medidas adotadas.");
    const inc: Incident = { id: newId(), detected, confirmed, what, data, holders: Number(holders) || 0, risk, deadline: deadline ?? undefined, measures, at: nowISO() };
    act("Registrou incidente", what.slice(0, 60), (d) => ({ ...d, incidents: [inc, ...d.incidents] }), risk ? `risco relevante; comunicar ANPD e titulares até ${deadline}` : "sem risco relevante");
    done("Incidente registrado", risk ? `Comunique a ANPD e os titulares até ${deadline}.` : "Registro guardado por no mínimo 5 anos.");
    close();
  };
  const set = (fn: () => void) => () => (fn(), setErr(null));
  return (
    <div className="pdlg adm-dlg">
      <p className="mono pdlg__eyebrow pdlg__eyebrow--danger">Res. CD/ANPD 15/2024</p>
      <h2 id="a14-t" className="display pdlg__title">
        Registrar incidente
      </h2>
      <div className="adm-grid2">
        <label className="field">
          <span className="mono field__label">Detectado em</span>
          <input type="datetime-local" className="field__input" value={detected} onChange={(e) => set(() => setDetected(e.target.value))()} />
        </label>
        <label className="field">
          <span className="mono field__label">Confirmado em</span>
          <input type="datetime-local" className="field__input" value={confirmed} onChange={(e) => set(() => setConfirmed(e.target.value))()} />
        </label>
      </div>
      <label className="field">
        <span className="mono field__label">O que aconteceu</span>
        <textarea className="field__input" rows={3} placeholder="Descreva o evento, os sistemas e como foi descoberto" value={what} onChange={(e) => set(() => setWhat(e.target.value))()} />
      </label>
      <fieldset className="adm-seg">
        <legend className="mono field__label">Dados afetados</legend>
        <div className="adm-seg__opts">
          {DATA.map((d) => (
            <label key={d} className="mono adm-seg__opt">
              <input type="checkbox" checked={data.includes(d)} onChange={() => set(() => setData((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d])))()} />
              <span>{d}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="adm-grid2">
        <label className="field">
          <span className="mono field__label">Titulares (estimativa)</span>
          <input className="field__input" inputMode="numeric" placeholder="Ex.: 120" value={holders} onChange={(e) => setHolders(e.target.value.replace(/\D/g, ""))} />
        </label>
        <fieldset className="adm-seg">
          <legend className="mono field__label">Risco ou dano relevante?</legend>
          <div className="adm-seg__opts">
            {(["Sim", "Não"] as const).map((o) => (
              <label key={o} className="mono adm-seg__opt">
                <input type="radio" name="a14-risk" checked={risk === (o === "Sim")} onChange={() => setRisk(o === "Sim")} />
                <span>{o}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <p className={`pdlg__info ${risk ? "pdlg__info--warn" : ""}`} aria-live="polite">
        {risk
          ? `Com risco relevante: comunicar a ANPD e os titulares em até 3 dias úteis. ${deadline ? `Prazo calculado: ${deadline}.` : "Informe a data de confirmação para calcular o prazo."} O registro fica guardado por no mínimo 5 anos.`
          : "Sem risco relevante: o registro fica guardado por no mínimo 5 anos, sem comunicação obrigatória."}
      </p>
      <label className="field">
        <span className="mono field__label">Medidas adotadas</span>
        <textarea className="field__input" rows={3} placeholder="Contenção, correção e prevenção" value={measures} onChange={(e) => set(() => setMeasures(e.target.value))()} />
      </label>
      {err && (
        <p className="field__error" role="alert">
          <span aria-hidden="true">⚠</span> {err}
        </p>
      )}
      <div className="pdlg__actions">
        <button type="button" className="btn btn--primary" onClick={submit}>
          Registrar
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </div>
  );
}
