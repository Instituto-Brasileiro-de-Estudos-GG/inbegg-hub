"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { Dialog, useDialogClose, useDialogUrl } from "@/components/ui/Dialog";
import { useSession } from "@/lib/demo/session";
import { useToast } from "@/components/ui/Toasts";

/**
 * Ação de membro feita por visitante abre o P19; depois do login a ação é retomada (SPEC, Popups do Hub).
 * Uso: const run = useMemberAction(); run({ modal: "conectar", params: { id } }) ou run(() => fazAlgo()).
 */
export type MemberAction = { modal: string; params?: Record<string, string> } | (() => void);
export function useMemberAction() {
  const { isMember, setPending } = useSession();
  const { open } = useDialogUrl();
  return useCallback(
    (action: MemberAction) => {
      if (isMember) {
        if (typeof action === "function") action();
        else open(action.modal, action.params);
        return;
      }
      if (typeof action !== "function") {
        const q = new URLSearchParams(window.location.search);
        q.set("modal", action.modal);
        for (const [k, v] of Object.entries(action.params ?? {})) q.set(k, v);
        setPending(`${window.location.pathname}?${q.toString()}`);
      }
      open("entrar");
    },
    [isMember, open, setPending],
  );
}

/** P19 · Gate · Entrar para continuar (Figma 75:33651). Em demonstração, "Entrar" simula a sessão de membro. */
export function GateDialog() {
  return (
    <Dialog name="entrar" labelledBy="gate-title" describedBy="gate-desc" className="dialog--sm">
      <GateBody />
    </Dialog>
  );
}

function GateBody() {
  const { setRole, pending, setPending } = useSession();
  const close = useDialogClose();
  const router = useRouter();
  const toast = useToast();
  const enter = () => {
    setRole("membro");
    toast({ kind: "info", title: "Modo demonstração", text: "Você está vendo o Hub como membro. Nenhum dado é gravado." });
    if (pending) {
      const href = pending;
      setPending(null);
      router.replace(href, { scroll: false });
    } else close();
  };
  return (
    <div className="pdlg">
      <p className="mono pdlg__eyebrow">Recurso para membros</p>
      <h2 id="gate-title" className="display pdlg__title">
        Entre para conectar
      </h2>
      <p id="gate-desc" className="pdlg__text">
        Conexões, Ágora e Calculadora são para membros. A conta é gratuita.
      </p>
      <div className="pdlg__actions">
        <button type="button" className="btn btn--primary" onClick={enter}>
          Entrar
        </button>
        <button type="button" className="btn btn--outline" onClick={enter}>
          Criar conta
        </button>
      </div>
      <p className="pdlg__note">Depois do login, você volta exatamente para esta ação.</p>
      <p className="pdlg__demo mono">Demonstração: o login real entra com o Supabase. Aqui, entrar só simula a sessão.</p>
    </div>
  );
}

/** P21 · Sessão expirada (alertdialog, Figma 75:39824). */
export function SessionExpiredDialog() {
  return (
    <Dialog name="sessao-expirada" alert labelledBy="exp-title" describedBy="exp-desc" initialFocus=".pdlg__safe" className="dialog--sm">
      <ExpiredBody />
    </Dialog>
  );
}
function ExpiredBody() {
  const { setRole } = useSession();
  const close = useDialogClose();
  return (
    <div className="pdlg">
      <p className="mono pdlg__eyebrow pdlg__eyebrow--warn">Por segurança</p>
      <h2 id="exp-title" className="display pdlg__title">
        Sua sessão expirou
      </h2>
      <p id="exp-desc" className="pdlg__text">
        Entre de novo para continuar. O que você digitou na Calculadora foi guardado neste navegador.
      </p>
      <div className="pdlg__actions">
        <button
          type="button"
          className="btn btn--primary pdlg__safe"
          onClick={() => {
            setRole("membro");
            close();
          }}
        >
          Entrar de novo
        </button>
        <button
          type="button"
          className="btn btn--outline"
          onClick={() => {
            setRole("visitante");
            close();
          }}
        >
          Sair
        </button>
      </div>
    </div>
  );
}

/**
 * P22 · Confirmar ação destrutiva (Figma 75:39840). O foco inicial vai para o botão seguro (Cancelar).
 */
export function ConfirmDialog({
  name,
  title,
  text,
  confirmLabel,
  onConfirm,
}: {
  name: string;
  title: string;
  text: string;
  confirmLabel: string;
  onConfirm: () => void;
}) {
  return (
    <Dialog name={name} alert labelledBy={`${name}-title`} describedBy={`${name}-desc`} initialFocus=".pdlg__safe" className="dialog--sm">
      <ConfirmBody name={name} title={title} text={text} confirmLabel={confirmLabel} onConfirm={onConfirm} />
    </Dialog>
  );
}
function ConfirmBody({ name, title, text, confirmLabel, onConfirm }: { name: string; title: string; text: string; confirmLabel: string; onConfirm: () => void }) {
  const close = useDialogClose();
  return (
    <div className="pdlg">
      <p className="mono pdlg__eyebrow pdlg__eyebrow--danger">Não dá para desfazer</p>
      <h2 id={`${name}-title`} className="display pdlg__title">
        {title}
      </h2>
      <p id={`${name}-desc`} className="pdlg__text">
        {text}
      </p>
      <div className="pdlg__actions">
        <button type="button" className="btn btn--outline pdlg__safe" onClick={close}>
          Cancelar
        </button>
        <button
          type="button"
          className="btn btn--danger"
          onClick={() => {
            onConfirm();
            close();
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}
