"use client";

import Link from "next/link";
import { useState } from "react";
import { demoUser, roleLabel, useSession } from "@/lib/demo/session";
import { useToast } from "@/components/ui/Toasts";
import { useDialogUrl } from "@/components/ui/Dialog";
import { ConfirmDialog } from "../dialogs/SessionDialogs";
import { IllustrativeBadge } from "../observatorio/Badge";
import { PageHead } from "../PageHead";

type ConsentKey = "conexoes" | "cooperativa" | "newsletter" | "medicao";
const CONSENTS: { key: ConsentKey; label: string }[] = [
  { key: "conexoes", label: "Aparecer em Conexões" },
  { key: "cooperativa", label: "Cooperativa de Dados" },
  { key: "newsletter", label: "Sinal Multipolar (e-mail)" },
  { key: "medicao", label: "Medição de audiência" },
];
const fmt = (d: Date) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "").toUpperCase();

/**
 * LGPD · Central de Privacidade (Figma 21:20889): direitos do art. 18 em um lugar.
 * Demonstração: consentimentos e pedidos vivem só nesta sessão do navegador; o real usa consents e privacy_requests.
 */
export function PrivacyCenter() {
  const { role, setRole } = useSession();
  const toast = useToast();
  const { open } = useDialogUrl();
  const [consents, setConsents] = useState<Record<ConsentKey, string | null>>({ conexoes: "07 DEZ", cooperativa: null, newsletter: "07 DEZ", medicao: null });
  const [history, setHistory] = useState([
    { what: "Exportação de dados", when: "02 DEZ", status: "Concluído" },
    { what: "Correção de organização", when: "28 NOV", status: "Concluído" },
    { what: "Revogação · medição", when: "20 NOV", status: "Concluído" },
  ]);

  const toggle = (k: ConsentKey) => {
    const on = !consents[k];
    setConsents((c) => ({ ...c, [k]: on ? fmt(new Date()) : null }));
    if (!on) setHistory((h) => [{ what: `Revogação · ${CONSENTS.find((c) => c.key === k)!.label.toLowerCase()}`, when: fmt(new Date()), status: "Concluído" }, ...h]);
    toast({ kind: "success", title: on ? "Consentimento dado" : "Consentimento revogado", text: "Demonstração: o registro real é imutável em consents." });
  };

  const download = () => {
    const data = {
      exportado_em: new Date().toISOString(),
      aviso: "Exportação de demonstração: contém só o que este navegador guarda. A exportação real vem da Edge Function export-my-data.",
      conta: { nome: demoUser.name, email: demoUser.email, organizacao: demoUser.org, papel: roleLabel[role] },
      consentimentos: consents,
      preferencias_locais: Object.fromEntries(
        Object.keys(localStorage)
          .filter((k) => k.startsWith("inbegg-"))
          .map((k) => [k, localStorage.getItem(k)]),
      ),
    };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = "inbegg-meus-dados.json";
    a.click();
    URL.revokeObjectURL(a.href);
    setHistory((h) => [{ what: "Exportação de dados", when: fmt(new Date()), status: "Concluído" }, ...h]);
  };

  return (
    <div className="hub-page">
      <PageHead title="Privacidade" lead="Veja, baixe, corrija ou apague seus dados. Pedidos são respondidos em até 15 dias." />
      <div className="priv-grid">
        <section className="panel" aria-labelledby="pd-t">
          <h2 id="pd-t" className="mono panel__title">
            Seus dados
          </h2>
          <dl className="drawer__meta priv-data">
            <div>
              <dt>Conta</dt>
              <dd>Nome, e-mail, organização, país</dd>
            </div>
            <div>
              <dt>Atividade</dt>
              <dd>Reuniões, salas, materiais indicados</dd>
            </div>
            <div>
              <dt>Cooperativa</dt>
              <dd>Dados enviados (agregados)</dd>
            </div>
          </dl>
          <div className="pdlg__actions priv-act">
            <button type="button" className="btn btn--primary" onClick={download}>
              Baixar meus dados (JSON)
            </button>
            <Link href="/hub/conta#perfil" className="link-mono priv-link">
              Corrigir dados <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
        <section className="panel" aria-labelledby="pc-t">
          <h2 id="pc-t" className="mono panel__title">
            Consentimentos
          </h2>
          <ul className="priv-consents">
            {CONSENTS.map((c) => (
              <li key={c.key}>
                <span>
                  <span className="priv-consents__l" id={`c-${c.key}`}>
                    {c.label}
                  </span>
                  <span className="mono cx-card__meta">{consents[c.key] ? `Dado em ${consents[c.key]}` : "Não dado"}</span>
                </span>
                <button type="button" role="switch" aria-checked={Boolean(consents[c.key])} aria-labelledby={`c-${c.key}`} className="switch" onClick={() => toggle(c.key)}>
                  <span className="switch__knob" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="panel" aria-labelledby="ph-t">
          <h2 id="ph-t" className="mono panel__title">
            Histórico de pedidos
          </h2>
          <ul className="priv-hist">
            {history.map((h, i) => (
              <li key={i}>
                <span>
                  <span>{h.what}</span>
                  <span className="mono cx-card__meta">{h.when}</span>
                </span>
                <span className="mono cx-m__st cx-m__st--confirmada">{h.status}</span>
              </li>
            ))}
          </ul>
          <IllustrativeBadge />
        </section>
        <section className="priv-dpo" aria-labelledby="dpo-t">
          <h2 id="dpo-t" className="mono priv-dpo__t">
            Encarregado (DPO)
          </h2>
          <p>Dúvidas sobre seus dados ou sobre a Política de Privacidade.</p>
          <p className="mono priv-dpo__mail">
            <a href="mailto:privacidade@inbe.gg">privacidade@inbe.gg</a>
          </p>
          <p className="priv-dpo__small">Você também pode reclamar à ANPD (gov.br/anpd).</p>
          <p className="priv-dpo__links">
            <Link href="/privacidade">
              Política de Privacidade <span aria-hidden="true">↗</span>
            </Link>
            <Link href="/termos">
              Termos de Uso <span aria-hidden="true">↗</span>
            </Link>
          </p>
        </section>
        <section className="priv-del" aria-labelledby="del-t">
          <div>
            <h2 id="del-t" className="mono priv-del__t">
              Excluir conta
            </h2>
            <p>Apaga perfil, reuniões e participação nas salas. Dados exigidos por lei (registros de acesso) ficam guardados pelo prazo legal e depois são apagados.</p>
          </div>
          <button type="button" className="btn priv-del__btn" onClick={() => open("excluir-conta")} aria-haspopup="dialog">
            Excluir conta
          </button>
        </section>
      </div>
      <ConfirmDialog
        name="excluir-conta"
        title="Excluir sua conta?"
        text="Perfil, conexões, reuniões e participação nas salas são apagados. Registros de acesso exigidos por lei ficam guardados pelo prazo legal."
        confirmLabel="Excluir conta"
        onConfirm={() => {
          setRole("visitante");
          toast({ kind: "info", title: "Conta excluída", text: "Demonstração: a exclusão real usa a Edge Function delete-account." });
        }}
      />
    </div>
  );
}
