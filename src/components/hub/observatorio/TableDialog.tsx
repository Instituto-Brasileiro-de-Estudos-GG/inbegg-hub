"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { corridors, corridorStatusLabel, researchOnly, indicators, indicatorValue, marketComparison, sources } from "@/lib/observatorio/data";
import { useObsFilters } from "./useFilters";
import { IllustrativeBadge } from "./Badge";

const csvEscape = (v: string) => (/[",;\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** P04 · Ver como tabela: alternativa textual do mapa e do gráfico (Figma 75:33021). */
export function TableDialog() {
  return (
    <Dialog name="tabela" variant="modal" labelledBy="tabela-title" describedBy="tabela-desc">
      <TableBody />
    </Dialog>
  );
}

function TableBody() {
  const [copied, setCopied] = useState("");
  const f = useObsFilters();
  const ind = indicators.find((i) => i.id === f.ind)!;
  const header = ["Corredor", "País", "Situação", "Jogadores (mi)", "Receita (US$ bi)", "Fonte", "Atualizado"];
  const rows = [...corridors.filter((c) => f.visibleIso.has(c.iso2)), researchOnly].map((c) => [c.corridor, c.country, corridorStatusLabel[c.status], "—", "—", sources[c.source].name, "—"]);

  const download = () => {
    const comp = [[], ["País", `${ind.label} ${f.ano} (índice ilustrativo 0–100)`], ...f.visible.map((c) => [c.name, String(indicatorValue(f.ind, c.iso2, f.ano) ?? "—")])];
    const csv = [header, ...rows, ...comp].map((r) => r.map(csvEscape).join(";")).join("\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "inbegg-corredores.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const cite = async () => {
    const text = `InBEGG. Observatório: corredores BRICS+. Hub Multipolar, ${new Date().getFullYear()}. Disponível em: ${location.origin}/hub/observatorio. Acesso em: ${new Date().toLocaleDateString("pt-BR")}.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied("Citação copiada.");
    } catch {
      setCopied(text);
    }
  };

  return (
    <div className="ptable">
      <p className="mono ptable__eyebrow">Alternativa textual do mapa e do gráfico</p>
      <h2 id="tabela-title" className="display ptable__title">
        Corredores em tabela
      </h2>
      <p id="tabela-desc" className="ptable__desc">
        Mesmos dados do mapa de corredores, em tabela navegável por leitor de tela. Valores ilustrativos até a carga real do Observatório.
      </p>
      <div className="ptable__scroll" tabIndex={0} role="region" aria-label="Tabela de corredores">
        <table className="dtable">
          <caption className="sr-only">Corredores do Brasil com os países do BRICS+</caption>
          <thead>
            <tr>
              {header.map((h) => (
                <th key={h} scope="col" className="mono">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <th scope="row">{r[0]}</th>
                {r.slice(1).map((v, j) => (
                  <td key={j} className="mono">
                    {v === "—" ? (
                      <>
                        <span aria-hidden="true">—</span>
                        <span className="sr-only">sem dado publicado</span>
                      </>
                    ) : (
                      v
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="ptable__note">Células “—” mostram o estado sem dado publicado. Nunca preencher com estimativa sem fonte.</p>

      <h3 className="mono ptable__h3">
        {marketComparison.title} · {ind.label} · {f.ano} <IllustrativeBadge />
      </h3>
      <div className="ptable__scroll" tabIndex={0} role="region" aria-label="Tabela da comparação de mercados">
        <table className="dtable">
          <caption className="sr-only">Comparação de mercados, {marketComparison.unit}</caption>
          <thead>
            <tr>
              <th scope="col" className="mono">País</th>
              <th scope="col" className="mono">{ind.label}: índice ilustrativo (0–100)</th>
            </tr>
          </thead>
          <tbody>
            {f.visible.map((c) => (
              <tr key={c.iso2}>
                <th scope="row">{c.name}</th>
                <td className="mono">{indicatorValue(f.ind, c.iso2, f.ano) ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="ptable__actions">
        <button type="button" className="btn btn--primary" onClick={download}>
          Baixar CSV
        </button>
        <button type="button" className="btn btn--outline" onClick={cite}>
          Copiar citação
        </button>
        <p className="ptable__copied" role="status">
          {copied}
        </p>
      </div>
    </div>
  );
}
