"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { Dialog, useDialogClose, useDialogUrl } from "@/components/ui/Dialog";
import { Field, useZodForm, ErrorSummary } from "@/components/ui/form";
import { AdmHead, Seg, Status, useDone, type Tone } from "./ui";
import { newId, useAdmin, type AdminUser, type UserRole } from "@/lib/admin/store";

const roleLabel: Record<UserRole, string> = { membro: "Membro", pesquisador: "Pesquisador", editor: "Editor", admin: "Admin" };
const ver: Record<AdminUser["verification"], { t: string; tone: Tone }> = {
  ok: { t: "OK", tone: "ok" },
  orcid_pendente: { t: "ORCID pendente", tone: "warn" },
  suspensa: { t: "Suspensa", tone: "danger" },
  convite: { t: "Convite enviado", tone: "info" },
};
const ROLES = [
  { t: "Visitante", d: "Lê Observatório, Biblioteca e Radar. Sem conta." },
  { t: "Membro", d: "Conexões, Ágora, Calculadora e Cooperativa." },
  { t: "Pesquisador", d: "Membro + indica materiais e cria tópicos na Ágora. Exige ORCID ou Lattes." },
  { t: "Editor", d: "Cria e revisa matérias, eventos e dados. Não publica dados sem revisão." },
  { t: "Admin", d: "Tudo, inclusive papéis, LGPD e auditoria. Exige 2FA." },
];

/** Usuários e papéis (Figma 21:25466) + A09 Convidar + A10 Aprovar pesquisador + A11 Alterar papel. */
export function Users() {
  const { db } = useAdmin();
  const { open } = useDialogUrl();
  return (
    <>
      <AdmHead
        title="Usuários e papéis"
        actions={
          <button type="button" className="btn btn--primary" onClick={() => open("convidar")} aria-haspopup="dialog">
            Convidar editor
          </button>
        }
      />
      <ul className="adm-roles" aria-label="O que cada papel pode fazer">
        {ROLES.map((r) => (
          <li key={r.t} className="adm-card">
            <p className="mono adm-roles__t">{r.t}</p>
            <p className="adm-roles__d">{r.d}</p>
          </li>
        ))}
      </ul>
      <div className="adm-table-wrap">
        <table className="adm-table">
          <caption className="sr-only">Contas ({db.users.length}). Dados de exemplo.</caption>
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">Organização</th>
              <th scope="col">Papel</th>
              <th scope="col">Login</th>
              <th scope="col">Verificação</th>
              <th scope="col">Ações</th>
            </tr>
          </thead>
          <tbody>
            {db.users.map((u) => (
              <tr key={u.id}>
                <th scope="row">{u.name}</th>
                <td>{u.org}</td>
                <td>{roleLabel[u.role]}</td>
                <td>{u.login}</td>
                <td>
                  <Status tone={ver[u.verification].tone}>{ver[u.verification].t}</Status>
                </td>
                <td>
                  {u.verification === "orcid_pendente" ? (
                    <button type="button" className="adm-rowlink adm-link" onClick={() => open("pesquisador", { id: u.id })} aria-haspopup="dialog">
                      Aprovar ou recusar<span className="sr-only"> {u.name}</span>
                    </button>
                  ) : u.verification === "convite" ? (
                    <span className="adm-dlg__sub">Expira em 7 dias</span>
                  ) : (
                    <button type="button" className="adm-rowlink adm-link" onClick={() => open("acesso", { id: u.id })} aria-haspopup="dialog">
                      {u.verification === "suspensa" ? "Revisar" : "Editar"}
                      <span className="sr-only"> {u.name}</span>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="pdlg__note adm-two--gap">Nomes, organizações e e-mails desta tabela são de exemplo.</p>
      <Dialog name="convidar" labelledBy="a09-t" className="dialog--sm">
        <Invite />
      </Dialog>
      <Dialog name="pesquisador" variant="drawer" labelledBy="a10-t">
        <ApproveResearcher />
      </Dialog>
      <Dialog name="acesso" alert labelledBy="a11-t" initialFocus=".a11-safe" className="dialog--sm">
        <ChangeAccess />
      </Dialog>
    </>
  );
}

const inviteSchema = z.object({ email: z.string().trim().email("Digite um e-mail completo, como nome@instituicao.org"), role: z.enum(["editor", "admin"]) });

/** A09 · Convidar editor (só admin). 2FA obrigatório no primeiro acesso. */
function Invite() {
  const { db, act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const f = useZodForm(inviteSchema, { email: "", role: "editor" as const });
  const exists = db.users.some((u) => u.email.toLowerCase() === f.values.email.trim().toLowerCase());
  const submit = f.submit((v) => {
    if (exists) return;
    const u: AdminUser = { id: newId(), name: v.email.split("@")[0]!, org: "—", role: v.role, login: "Convite", verification: "convite", email: v.email };
    act("Convidou para a equipe", v.email, (d) => ({ ...d, users: [...d.users, u] }), `papel ${v.role}; 2FA obrigatório no primeiro acesso; convite expira em 7 dias`);
    done("Convite enviado", "O link vale por 7 dias. Registrado na auditoria.");
    close();
  });
  return (
    <form className="pdlg" onSubmit={submit} noValidate>
      <p className="mono pdlg__eyebrow">Só admin</p>
      <h2 id="a09-t" className="display pdlg__title">
        Convidar editor
      </h2>
      <ErrorSummary errors={{ ...f.errors, email: f.errors.email ?? (exists ? "Esse e-mail já tem conta." : undefined) }} labels={{ email: "E-mail" }} refEl={f.summary} />
      <Field name="email" label="E-mail" type="email" autoComplete="off" placeholder="nome@instituicao.org" value={f.values.email} onChange={(e) => f.set("email", e.target.value)} error={f.errors.email ?? (exists ? "Esse e-mail já tem conta." : undefined)} />
      <Seg legend="Papel" name="a09-r" value={f.values.role} onChange={(v) => f.set("role", v)} options={[{ id: "editor", label: "Editor" }, { id: "admin", label: "Admin" }]} />
      <p className="pdlg__info">No primeiro acesso a pessoa precisa ativar a verificação em 2 etapas. Sem ela, o painel não abre.</p>
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Enviar convite
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

/** A10 · Aprovar pesquisador (drawer). Motivo obrigatório ao recusar; decisão auditada (set_role). */
function ApproveResearcher() {
  const id = useSearchParams().get("id");
  const { db, act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const u = db.users.find((x) => x.id === id);
  const [decision, setDecision] = useState<"aprovar" | "recusar">("aprovar");
  const [reason, setReason] = useState("");
  const [err, setErr] = useState<string | null>(null);
  if (!u)
    return (
      <div className="drawer">
        <h2 id="a10-t" className="display drawer__title">
          Pedido não encontrado
        </h2>
      </div>
    );
  const days = u.requestedAt ? Math.max(0, Math.round((Date.now() - new Date(u.requestedAt).getTime()) / 86_400_000)) : 0;
  const confirm = () => {
    if (decision === "recusar" && reason.trim().length < 10) return setErr("Explique o motivo da recusa (pelo menos 10 caracteres). Ele vai por e-mail para a pessoa.");
    act(
      decision === "aprovar" ? "Aprovou pesquisador" : "Recusou pesquisador",
      u.name,
      (d) => ({ ...d, users: d.users.map((x) => (x.id === u.id ? { ...x, role: decision === "aprovar" ? "pesquisador" : x.role, verification: "ok" } : x)) }),
      decision === "aprovar" ? `set_role: membro → pesquisador; ORCID ${u.orcid}` : `motivo: ${reason}`,
    );
    done(decision === "aprovar" ? "Pesquisador aprovado" : "Pedido recusado", "A pessoa recebe a decisão por e-mail.");
    close();
  };
  return (
    <div className="drawer adm-dlg">
      <p className="mono pdlg__eyebrow">Pedido de verificação · há {days} {days === 1 ? "dia" : "dias"}</p>
      <h2 id="a10-t" className="display drawer__title">
        {u.name}
      </h2>
      <dl className="drawer__meta">
        <div>
          <dt className="mono">Instituição</dt>
          <dd>{u.org}</dd>
        </div>
        <div>
          <dt className="mono">ORCID</dt>
          <dd>
            {u.orcid ? (
              <a href={`https://orcid.org/${u.orcid}`} target="_blank" rel="noopener noreferrer">
                {u.orcid} ↗<span className="sr-only"> (abre em nova aba)</span>
              </a>
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div>
          <dt className="mono">Lattes</dt>
          <dd>—</dd>
        </div>
        <div>
          <dt className="mono">Área</dt>
          <dd>{u.area ?? "—"}</dd>
        </div>
        <div>
          <dt className="mono">Login</dt>
          <dd>{u.login}</dd>
        </div>
      </dl>
      <p className="pdlg__info">Confira se o nome do ORCID bate com o da conta e se há produção na área. A decisão vai para a auditoria.</p>
      <Seg legend="Decisão" name="a10-d" value={decision} onChange={(v) => (setDecision(v), setErr(null))} options={[{ id: "aprovar", label: "Aprovar" }, { id: "recusar", label: "Recusar" }]} />
      <label className="field">
        <span className="mono field__label">Motivo {decision === "recusar" ? "(obrigatório)" : "(opcional)"}</span>
        <textarea className="field__input" rows={3} value={reason} onChange={(e) => (setReason(e.target.value), setErr(null))} aria-invalid={!!err} aria-describedby={err ? "a10-err a10-h" : "a10-h"} />
        <span id="a10-h" className="field__hint">
          Enviado ao usuário por e-mail.
        </span>
      </label>
      {err && (
        <p id="a10-err" className="field__error" role="alert">
          <span aria-hidden="true">⚠</span> {err}
        </p>
      )}
      <div className="pdlg__actions">
        <button type="button" className="btn btn--primary" onClick={confirm}>
          Confirmar decisão
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

/** A11 · Alterar papel ou suspender (alertdialog). Motivo vai para a auditoria. */
function ChangeAccess() {
  const id = useSearchParams().get("id");
  const { db, act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const u = db.users.find((x) => x.id === id);
  const [role, setRole] = useState<UserRole>(u?.role ?? "membro");
  const [suspend, setSuspend] = useState(u?.verification === "suspensa");
  const [reason, setReason] = useState("");
  const [err, setErr] = useState<string | null>(null);
  if (!u)
    return (
      <div className="pdlg">
        <h2 id="a11-t" className="display pdlg__title">
          Conta não encontrada
        </h2>
        <button type="button" className="btn btn--outline a11-safe" onClick={close}>
          Fechar
        </button>
      </div>
    );
  const self = u.id === "eder";
  const changed = role !== u.role || suspend !== (u.verification === "suspensa");
  const save = () => {
    if (self) return setErr("Você não pode alterar o próprio papel. Peça a outro admin.");
    if (!changed) return close();
    if (reason.trim().length < 10) return setErr("Escreva o motivo (pelo menos 10 caracteres). Ele fica na auditoria.");
    const parts = [role !== u.role ? `papel ${u.role} → ${role}` : "", suspend !== (u.verification === "suspensa") ? (suspend ? "conta suspensa" : "suspensão retirada") : ""].filter(Boolean);
    act("Alterou acesso", u.name, (d) => ({ ...d, users: d.users.map((x) => (x.id === u.id ? { ...x, role, verification: suspend ? "suspensa" : x.verification === "suspensa" ? "ok" : x.verification } : x)) }), `${parts.join("; ")}; motivo: ${reason}`);
    done("Acesso alterado");
    close();
  };
  return (
    <div className="pdlg adm-dlg">
      <p className="mono pdlg__eyebrow">
        {u.name} · {roleLabel[u.role]}
      </p>
      <h2 id="a11-t" className="display pdlg__title">
        Alterar acesso
      </h2>
      <Seg legend="Papel" name="a11-r" value={role} onChange={(v) => (setRole(v), setErr(null))} options={(Object.keys(roleLabel) as UserRole[]).map((r) => ({ id: r, label: roleLabel[r] }))} />
      <label className="adm-check">
        <input type="checkbox" checked={suspend} onChange={(e) => (setSuspend(e.target.checked), setErr(null))} /> Suspender a conta (bloqueia login e esconde o perfil)
      </label>
      <label className="field">
        <span className="mono field__label">Motivo</span>
        <textarea className="field__input" rows={3} value={reason} onChange={(e) => (setReason(e.target.value), setErr(null))} aria-describedby="a11-h" />
        <span id="a11-h" className="field__hint">
          Fica na auditoria.
        </span>
      </label>
      {err && (
        <p className="field__error" role="alert">
          <span aria-hidden="true">⚠</span> {err}
        </p>
      )}
      <div className="pdlg__actions">
        <button type="button" className="btn btn--primary" onClick={save}>
          Salvar
        </button>
        <button type="button" className="btn btn--outline a11-safe" onClick={close}>
          Cancelar
        </button>
      </div>
    </div>
  );
}
