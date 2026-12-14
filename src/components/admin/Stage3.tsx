"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { allAdminItems } from "@/content/admin-nav";
import { AdmHead, Rule } from "./ui";

const what: Record<string, string> = {
  "/admin/usuarios": "Convidar editor (A09), aprovar pesquisador (A10) e alterar papel ou suspender (A11), com motivo na auditoria e 2FA obrigatório para a equipe.",
  "/admin/moderacao": "Fila de denúncias da Ágora e das Conexões e confirmação de suspensão (A12), com prazo de contestação de 7 dias.",
  "/admin/privacidade": "Pedidos LGPD com prazo de 15 dias e exportação em JSON (A13) e registro de incidentes com o prazo de 3 dias úteis para a ANPD (A14).",
};

/** Telas da etapa 3 do back-office: reservadas, com o que vai entrar. */
export function Stage3() {
  const pathname = usePathname();
  const item = allAdminItems.find((i) => pathname.startsWith(i.href));
  return (
    <>
      <AdmHead title={item?.label ?? "Em construção"} lead="Esta tela entra na próxima etapa do back-office." />
      <Rule title="O que vai ter aqui">{what[item?.href ?? ""] ?? "Em definição."}</Rule>
      <p className="adm-two--gap">
        <Link href="/admin" className="btn btn--outline">
          Voltar ao painel
        </Link>
      </p>
    </>
  );
}
