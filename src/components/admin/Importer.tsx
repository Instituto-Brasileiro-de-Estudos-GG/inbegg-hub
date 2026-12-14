"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog, useDialogClose, useDialogUrl } from "@/components/ui/Dialog";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";
import { AdmHead, Empty, Status, useDone } from "./ui";
import { importBlockers, nowISO, useAdmin, type ImportDraft } from "@/lib/admin/store";

// colunas com dado identificável não entram no banco (SPEC §8: minimização)
const IDENTIFIABLE = /^(cnpj|cpf|email|e-mail|telefone|celular|nome_responsavel|rg)$/i;
const TARGETS = [
  { value: "regiao", label: "região (UF)" },
  { value: "periodo", label: "período (ano)" },
  { value: "faixa", label: "faixa de receita" },
  { value: "exterior", label: "atua no exterior (sim/não)" },
  { value: "valor", label: "valor (número)" },
  { value: "ignorar", label: "ignorar" },
];
const guess = (c: string) =>
  IDENTIFIABLE.test(c) ? "ignorar" : /^(uf|estado|regiao|região|pais|país)$/i.test(c) ? "regiao" : /ano|period/i.test(c) ? "periodo" : /fatur|receita/i.test(c) ? "faixa" : /exterior/i.test(c) ? "exterior" : /valor|qtd|quant|estudios/i.test(c) ? "valor" : "ignorar";

type Parsed = { cols: string[]; rows: string[][] };
function parseCsv(text: string): Parsed {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
  const sep = (lines[0]?.split(";").length ?? 0) > (lines[0]?.split(",").length ?? 0) ? ";" : ",";
  const split = (l: string) => l.split(sep).map((c) => c.trim().replace(/^"|"$/g, ""));
  return { cols: split(lines[0] ?? ""), rows: lines.slice(1).map(split) };
}

function buildDraft(file: string, size: number, p: Parsed, sourceId: string, mapping?: Record<string, string>, illustrative = false, note = ""): ImportDraft {
  const map = mapping ?? Object.fromEntries(p.cols.map((c) => [c, guess(c)]));
  const dropped = p.cols.filter((c) => IDENTIFIABLE.test(c));
  const regionCol = p.cols.findIndex((c) => map[c] === "regiao");
  const valueCol = p.cols.findIndex((c) => map[c] === "valor");
  let invalid = 0;
  const agg = new Map<string, number>();
  for (const r of p.rows) {
    const reg = regionCol >= 0 ? r[regionCol] : "";
    if (regionCol >= 0 && !reg) {
      invalid++;
      continue;
    }
    const key = reg || "Total";
    const add = valueCol >= 0 ? Number(String(r[valueCol]).replace(",", ".")) || 0 : 1;
    agg.set(key, (agg.get(key) ?? 0) + add);
  }
  const preview = [...agg.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, value]) => ({ label, value }));
  // colunas identificáveis saem dos dados guardados
  const keep = p.cols.map((c, i) => (IDENTIFIABLE.test(c) ? -1 : i));
  const data = p.rows.slice(0, 5000).map((r) => keep.map((i) => (i < 0 ? "" : r[i] ?? "")));
  return { file: `${file} · ${Math.max(1, Math.round(size / 1024))} KB`, sourceId, rows: p.rows.length, cols: p.cols, mapping: map, dropped, invalid, preview, illustrative, note, data };
}

/** Arquivo de exemplo com números de 2023 da Abragames (SP, RJ e RS), só para ilustrar a prévia. */
function exampleCsv() {
  const rows: string[] = ["uf,ano_fundacao,faturamento_faixa,atua_exterior,cnpj"];
  const add = (uf: string, n: number) => {
    for (let i = 0; i < n; i++) rows.push(`${uf},${2005 + (i % 18)},${["ate-360k", "360k-4.8mi", "acima-4.8mi"][i % 3]},${i % 4 === 0 ? "sim" : "nao"},00.000.000/0001-00`);
  };
  add("SP", 302);
  add("RJ", 107);
  add("RS", 69);
  for (let i = 0; i < 8; i++) rows.push(`,2019,ate-360k,nao,00.000.000/0001-00`);
  return rows.join("\n");
}

/** Importar e revisar (Figma 21:24783) + A06 Importar arquivo + A07 Publicar importação. */
export function Importer() {
  const { db, act, patch } = useAdmin();
  const { open } = useDialogUrl();
  const done = useDone();
  const imp = db.imp;
  const src = imp ? db.sources.find((s) => s.id === imp.sourceId) : null;
  const bars = useRef<HTMLDivElement>(null);
  const max = Math.max(1, ...(imp?.preview.map((p) => p.value) ?? [1]));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(".imp-bar__fill", { scaleX: 0, duration: 0.6, ease: "power3.out", stagger: 0.06 });
      });
      return () => mm.revert();
    },
    { scope: bars, dependencies: [imp?.preview.map((p) => p.value).join()], revertOnUpdate: true },
  );

  const remap = (col: string, to: string) => {
    if (!imp) return;
    act("Mapeou coluna", `${imp.file.split(" · ")[0]}: ${col} → ${to}`, (d) => {
      const cur = d.imp!;
      const mapping = { ...cur.mapping, [col]: to };
      const [name, size] = cur.file.split(" · ");
      const re = buildDraft(name!, (parseInt(size ?? "1", 10) || 1) * 1024, { cols: cur.cols, rows: cur.data }, cur.sourceId, mapping, cur.illustrative, cur.note);
      return { ...d, imp: { ...re, rows: cur.rows, dropped: cur.dropped } };
    });
  };

  if (!imp)
    return (
      <>
        <AdmHead
          title="Importar e revisar"
          actions={
            <button type="button" className="btn btn--primary" onClick={() => open("importar")} aria-haspopup="dialog">
              + Importar arquivo
            </button>
          }
        />
        <Empty>Nenhuma importação em revisão. Envie um CSV ou sincronize uma fonte em Fontes e séries.</Empty>
        <Dialog name="importar" labelledBy="a06-t">
          <ImportDialog />
        </Dialog>
      </>
    );

  const step = 3;
  return (
    <>
      <AdmHead title="Importar e revisar" />
      <ol className="imp-steps" aria-label={`Etapa ${step} de 4`}>
        {["Enviar arquivo", "Mapear colunas", "Validar", "Publicar versão"].map((t, i) => (
          <li key={t} className={i < step ? "is-done" : ""} aria-current={i === step - 1 ? "step" : undefined}>
            {i + 1} {t}
          </li>
        ))}
      </ol>
      <div className="imp-grid">
        <div>
          <div className="imp-file">
            <p className="adm-mono">{imp.file.split(" · ")[0]}</p>
            <p className="adm-head__lead">
              {imp.rows.toLocaleString("pt-BR")} linhas · {imp.cols.length} colunas · {imp.file.split(" · ")[1]}
            </p>
            <p className="adm-head__lead">Fonte: {src?.provider ?? "—"}</p>
            <button type="button" className="ed-side__links adm-rowlink" onClick={() => open("importar")} aria-haspopup="dialog">
              Trocar arquivo
            </button>
          </div>
          <div className="imp-val" role="status">
            <p className="mono adm-dlg__sub">Validação</p>
            <p>✓ {(imp.rows - imp.invalid).toLocaleString("pt-BR")} linhas válidas</p>
            {imp.invalid > 0 && (
              <p>
                <span aria-hidden="true">⚠</span> {imp.invalid} linhas sem região (ficam de fora)
              </p>
            )}
            {imp.dropped.map((c) => (
              <p key={c}>✕ Coluna {c} removida (LGPD)</p>
            ))}
          </div>
        </div>
        <section className="adm-card" aria-labelledby="map-t">
          <h2 id="map-t" className="adm-h2">
            Mapear colunas
          </h2>
          <table className="adm-map">
            <caption className="sr-only">Para onde vai cada coluna do arquivo</caption>
            <thead>
              <tr>
                <th scope="col">Coluna do arquivo</th>
                <th scope="col">Vira</th>
              </tr>
            </thead>
            <tbody>
              {imp.cols.map((c) => (
                <tr key={c} className={imp.dropped.includes(c) ? "is-drop" : ""}>
                  <th scope="row" className="adm-mono">
                    {c}
                  </th>
                  <td>
                    {imp.dropped.includes(c) ? (
                      "→ ignorar (dado identificável, não entra no banco)"
                    ) : (
                      <select aria-label={`Destino da coluna ${c}`} value={imp.mapping[c]} onChange={(e) => remap(c, e.target.value)}>
                        {TARGETS.map((t) => (
                          <option key={t.value} value={t.value}>
                            → {t.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <div className="adm-two adm-two--gap">
        <section className="adm-card" aria-labelledby="prev-t">
          <h2 id="prev-t" className="adm-h2">
            Prévia do gráfico
          </h2>
          <div ref={bars} className="imp-bars" aria-hidden="true">
            {imp.preview.map((p) => (
              <div key={p.label} className="imp-bar">
                <span>{p.label}</span>
                <span className="imp-bar__track">
                  <span className="imp-bar__fill" style={{ transform: `scaleX(${p.value / max})` }} />
                  <span className="imp-bar__v" style={{ left: `${(p.value / max) * 100}%` }}>
                    {p.value.toLocaleString("pt-BR")}
                  </span>
                </span>
              </div>
            ))}
          </div>
          <table className="sr-only">
            <caption>Prévia: linhas por região</caption>
            <tbody>
              {imp.preview.map((p) => (
                <tr key={p.label}>
                  <th scope="row">{p.label}</th>
                  <td>{p.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {imp.illustrative && <p className="mono adm-dlg__sub">Dado ilustrativo · exemplo com números de 2023 da Abragames (SP, RJ e RS), só para ilustrar a prévia.</p>}
        </section>
        <section className="adm-card adm-form" aria-labelledby="pubv-t">
          <h2 id="pubv-t" className="adm-h2">
            Publicar versão
          </h2>
          <label className="field">
            <span className="mono field__label">Nota de versão</span>
            <textarea
              className="field__input"
              rows={3}
              value={imp.note}
              placeholder={`${src?.series ?? "Série"} (prévia). ${imp.invalid} linhas sem região excluídas.`}
              onChange={(e) => {
                const note = e.target.value;
                patch((d) => ({ ...d, imp: d.imp ? { ...d.imp, note } : d.imp }));
              }}
            />
          </label>
          <p className="pdlg__note">Versão anterior (v{db.importVersion}) continua disponível para citação.</p>
          <div className="pdlg__actions">
            <button type="button" className="btn btn--primary" onClick={() => open("publicar-importacao")} aria-haspopup="dialog">
              Publicar v{db.importVersion + 1}
            </button>
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => {
                act("Descartou importação", imp.file.split(" · ")[0]!, (d) => ({ ...d, imp: null }));
                done("Importação descartada");
              }}
            >
              Descartar
            </button>
          </div>
        </section>
      </div>
      <Dialog name="importar" labelledBy="a06-t">
        <ImportDialog />
      </Dialog>
      <Dialog name="publicar-importacao" alert labelledBy="a07-t" initialFocus=".a07-safe">
        <PublishImport />
      </Dialog>
    </>
  );
}

/** A06 · Importar arquivo: escolhe a fonte, envia o CSV e confere o mapeamento antes de mandar para revisão. */
function ImportDialog() {
  const { db, act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const order = { CSV: 0, COOPERATIVA: 1, MANUAL: 2, API: 3 } as const;
  const uploadable = db.sources.filter((s) => s.method !== "API" && s.status !== "desativada").sort((a, b) => order[a.method] - order[b.method]);
  const [sourceId, setSourceId] = useState(uploadable[0]?.id ?? "");
  const [draft, setDraft] = useState<ImportDraft | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  const read = async (file: File) => {
    setErr(null);
    if (!/\.csv$/i.test(file.name)) return setErr("Envie um arquivo .csv (UTF-8).");
    if (file.size > 10 * 1024 * 1024) return setErr("O arquivo passa de 10 MB.");
    const p = parseCsv(await file.text());
    if (p.cols.length < 2 || !p.rows.length) return setErr("Não achamos colunas e linhas nesse arquivo. Confira o separador (vírgula ou ponto e vírgula).");
    setDraft(buildDraft(file.name, file.size, p, sourceId));
  };
  const example = () => {
    const text = exampleCsv();
    setDraft(buildDraft("abragames_2023_exemplo.csv", text.length, parseCsv(text), sourceId, undefined, true));
  };
  useEffect(() => {
    setDraft((d) => (d ? { ...d, sourceId } : d));
  }, [sourceId]);

  const send = () => {
    if (!draft) return setErr("Escolha um arquivo primeiro.");
    act("Enviou arquivo para revisão", draft.file.split(" · ")[0]!, (d) => ({ ...d, imp: draft, sources: d.sources.map((s) => (s.id === draft.sourceId ? { ...s, status: "revisar", lastRun: "agora" } : s)) }), `${draft.rows} linhas; ${draft.dropped.length} colunas descartadas`);
    done("Arquivo validado", "As linhas foram para revisão.");
    close();
  };

  return (
    <div className="pdlg adm-dlg">
      <p className="mono pdlg__eyebrow">CSV ou manual</p>
      <h2 id="a06-t" className="display pdlg__title">
        Nova importação
      </h2>
      <fieldset className="adm-seg">
        <legend className="mono field__label">Fonte</legend>
        <div className="adm-seg__opts">
          {uploadable.map((s) => (
            <label key={s.id} className="mono adm-seg__opt">
              <input type="radio" name="a06-src" checked={sourceId === s.id} onChange={() => setSourceId(s.id)} />
              <span>
                {s.provider.split(" · ")[0]} · {s.method}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div
        className={`upload ${over ? "is-over" : ""}`}
        onDragOver={(e) => (e.preventDefault(), setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const f = e.dataTransfer.files[0];
          if (f) void read(f);
        }}
      >
        <label htmlFor="a06-file" className="mono">
          ⇪ Arraste o arquivo ou escolha
        </label>
        <input id="a06-file" type="file" accept=".csv,text/csv" className="upload__input" aria-describedby="a06-hint" onChange={(e) => e.target.files?.[0] && read(e.target.files[0])} />
        <p id="a06-hint" className="upload__hint">
          CSV UTF-8, até 10 MB. O arquivo vai para o bucket privado “imports”.
        </p>
        <button type="button" className="adm-rowlink" onClick={example}>
          Usar arquivo de exemplo
        </button>
      </div>
      {err && (
        <p className="field__error" role="alert">
          <span aria-hidden="true">⚠</span> {err}
        </p>
      )}
      {draft && (
        <table className="adm-map">
          <caption className="mono adm-dlg__sub">
            {draft.file} · {draft.rows} linhas
          </caption>
          <thead>
            <tr>
              <th scope="col">Coluna do arquivo</th>
              <th scope="col">Vira</th>
              <th scope="col">Observação</th>
            </tr>
          </thead>
          <tbody>
            {draft.cols.map((c) => (
              <tr key={c} className={draft.dropped.includes(c) ? "is-drop" : ""}>
                <th scope="row" className="adm-mono">
                  {c}
                </th>
                <td>{draft.dropped.includes(c) ? "(descartada)" : TARGETS.find((t) => t.value === draft.mapping[c])?.label}</td>
                <td>{draft.dropped.includes(c) ? "dado identificável · não entra no banco" : "dá para ajustar na revisão"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="pdlg__actions">
        <button type="button" className="btn btn--primary" onClick={send} disabled={!draft}>
          Validar e mandar para revisão
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

/** A07 · Publicar importação (alertdialog). publish_import() recusa licença não confirmada. */
function PublishImport() {
  const { db, act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const imp = db.imp;
  const src = imp ? db.sources.find((s) => s.id === imp.sourceId) : null;
  const blockers = importBlockers(db);
  const publish = () => {
    if (blockers.length || !imp) return;
    const v = db.importVersion + 1;
    act("Publicou importação", `${src?.series ?? imp.file} v${v}`, (d) => ({
      ...d,
      imp: null,
      importVersion: v,
      sources: d.sources.map((s) => (s.id === imp.sourceId ? { ...s, status: "ok", lastRun: "agora", runs: [{ at: nowISO(), rows: imp.rows - imp.invalid, result: "ok", stage: "publicado" }, ...s.runs] } : s)),
    }), `${imp.rows - imp.invalid} linhas; nota: ${imp.note || "—"}`);
    done(`Versão v${v} publicada`, "O Observatório foi atualizado. Registrado na auditoria.");
    close();
  };
  if (!imp)
    return (
      <div className="pdlg">
        <h2 id="a07-t" className="display pdlg__title">
          Nada para publicar
        </h2>
        <button type="button" className="btn btn--outline a07-safe" onClick={close}>
          Voltar
        </button>
      </div>
    );
  return (
    <div className="pdlg adm-dlg">
      <p className="mono pdlg__eyebrow">Confirmação</p>
      <h2 id="a07-t" className="display pdlg__title">
        Publicar {(imp.rows - imp.invalid).toLocaleString("pt-BR")} linhas?
      </h2>
      <dl className="drawer__meta">
        <div>
          <dt className="mono">Aprovadas</dt>
          <dd>{(imp.rows - imp.invalid).toLocaleString("pt-BR")}</dd>
        </div>
        <div>
          <dt className="mono">Rejeitadas</dt>
          <dd>{imp.invalid} (sem região)</dd>
        </div>
        <div>
          <dt className="mono">Pendentes</dt>
          <dd>0</dd>
        </div>
        <div>
          <dt className="mono">Licença da fonte</dt>
          <dd>{src?.licenseStatus === "ok" ? `${src.license} · confirmada` : "A confirmar"}</dd>
        </div>
      </dl>
      {blockers.map((b) => (
        <p key={b} className="field__error" role="alert">
          <span aria-hidden="true">⚠</span> Bloqueado: {b}
        </p>
      ))}
      <div className="pdlg__actions">
        <button type="button" className="btn btn--primary" disabled={blockers.length > 0} onClick={publish}>
          Publicar
        </button>
        <button type="button" className="btn btn--outline a07-safe" onClick={close}>
          Voltar
        </button>
      </div>
      <p className="pdlg__note">Publicar atualiza o Observatório e fica registrado na auditoria. Valores substituídos guardam a importação de origem.</p>
      {imp.illustrative && (
        <p>
          <Status tone="warn">Dado ilustrativo</Status>
        </p>
      )}
    </div>
  );
}
