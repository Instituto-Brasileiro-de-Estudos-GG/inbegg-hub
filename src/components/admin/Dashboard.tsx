"use client";

import Link from "next/link";
import { AdmHead, Status, type Tone } from "./ui";
import { fmtDateTime, useAdmin } from "@/lib/admin/store";
import { useSession } from "@/lib/demo/session";

/** Painel (Figma 21:24235): o que precisa de atenção hoje. Números contados da base. */
export function Dashboard() {
  const { db } = useAdmin();
  const { role } = useSession();
  const drafts = db.articles.filter((a) => a.status === "rascunho").length;
  const review = db.articles.filter((a) => a.status === "revisao").length;
  const toReview = db.sources.filter((s) => s.status === "revisar").length + (db.imp ? 1 : 0);
  const kpis = [
    { l: "Rascunhos", n: drafts, s: "Matérias", href: "/admin/materias?status=rascunho" },
    { l: "Em revisão", n: review, s: "Matérias", href: "/admin/materias?status=revisao" },
    { l: "Dados a revisar", n: toReview, s: "Importações", href: "/admin/observatorio/importar" },
    ...(role === "admin" ? [{ l: "Pedidos LGPD", n: 1, s: "Prazo: 12 dias", href: "/admin/privacidade", alert: true }] : []),
    { l: "Denúncias", n: 0, s: "Ágora e Conexões", href: "/admin/moderacao" },
  ];
  const queue: { item: string; type: string; due: string; status: string; tone: Tone; href: string }[] = [
    ...(role === "admin" ? [{ item: "Pedido de exportação de dados", type: "LGPD", due: "19/12", status: "Aberto", tone: "danger" as Tone, href: "/admin/privacidade" }] : []),
    ...db.sources.filter((s) => s.status === "revisar" || s.status === "erro").map((s) => ({ item: `${s.provider.split(" · ")[0]} · ${s.series.toLowerCase()}`, type: s.status === "erro" ? "API" : "Importação CSV", due: "—", status: s.status === "erro" ? s.statusNote ?? "Erro" : "Revisar", tone: (s.status === "erro" ? "danger" : "warn") as Tone, href: s.status === "erro" ? `/admin/observatorio/fontes?modal=fonte&id=${s.id}` : "/admin/observatorio/importar" })),
    ...db.articles.filter((a) => a.status === "revisao").map((a) => ({ item: a.title, type: "Matéria", due: "—", status: "Em revisão", tone: "info" as Tone, href: `/admin/materias/editar?id=${a.id}` })),
    ...db.library.filter((l) => l.status === "revisao").map((l) => ({ item: l.title, type: "Biblioteca", due: "—", status: "Pendente", tone: "warn" as Tone, href: `/admin/biblioteca?modal=sugestao&id=${l.id}` })),
  ];
  return (
    <>
      <AdmHead title="Painel" lead="O que precisa da sua atenção hoje." />
      <ul className="adm-kpis">
        {kpis.map((k) => (
          <li key={k.l}>
            <Link href={k.href} className="adm-kpi">
              <span className="mono adm-kpi__l">{k.l}</span>
              <span className={`adm-kpi__n ${k.alert && k.n > 0 ? "adm-kpi__n--alert" : ""}`}>{k.n}</span>
              <span className="adm-kpi__s">{k.s}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="adm-two">
        <section aria-labelledby="fila-t">
          <h2 id="fila-t" className="adm-h2">
            Fila de trabalho
          </h2>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Tipo</th>
                  <th scope="col">Prazo</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {queue.map((q) => (
                  <tr key={q.item}>
                    <th scope="row">
                      <Link href={q.href} className="adm-rowlink">
                        {q.item}
                      </Link>
                    </th>
                    <td>{q.type}</td>
                    <td>{q.due}</td>
                    <td>
                      <Status tone={q.tone}>{q.status}</Status>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section aria-labelledby="ativ-t" className="adm-card">
          <h2 id="ativ-t" className="adm-h2">
            Atividade recente
          </h2>
          <ul className="adm-feed">
            {db.audit.slice(0, 6).map((a) => (
              <li key={a.id}>
                <time dateTime={a.at}>{fmtDateTime(a.at)}</time> · {a.who.split(" ")[0]} · {a.action.toLowerCase()}: {a.target}
              </li>
            ))}
          </ul>
          {role === "admin" && (
            <p>
              <Link href="/admin/auditoria" className="mono adm-top__site">
                Ver auditoria →
              </Link>
            </p>
          )}
        </section>
      </div>
    </>
  );
}
