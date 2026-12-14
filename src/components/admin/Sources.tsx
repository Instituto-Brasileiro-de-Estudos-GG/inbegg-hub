"use client";

import { useSearchParams } from "next/navigation";
import { z } from "zod";
import { Dialog, useDialogClose, useDialogUrl } from "@/components/ui/Dialog";
import { Field, useZodForm, ErrorSummary } from "@/components/ui/form";
import { useSession } from "@/lib/demo/session";
import { AdmHead, Rule, Seg, Status, useDone, type Tone } from "./ui";
import { fmtDateTime, newId, nowISO, useAdmin, type Source, type SourceMethod } from "@/lib/admin/store";

const methodTone: Record<SourceMethod, Tone> = { API: "info", CSV: "warn", MANUAL: "muted", COOPERATIVA: "ok" };
const statusTone: Record<Source["status"], Tone> = { ok: "ok", erro: "danger", revisar: "warn", aguardando: "muted", desativada: "muted" };
const statusText: Record<Source["status"], string> = { ok: "OK", erro: "Erro", revisar: "Revisar", aguardando: "Aguardando", desativada: "Desativada" };
const legend: { m: SourceMethod; t: string }[] = [
  { m: "API", t: "Coleta automática agendada" },
  { m: "CSV", t: "Importação manual com revisão" },
  { m: "MANUAL", t: "Digitado a partir de relatório público" },
  { m: "COOPERATIVA", t: "Formulário dos estúdios" },
];

/** Fontes e séries (Figma 21:24569) + A04 Nova fonte + A05 Sincronização. */
export function Sources() {
  const { db } = useAdmin();
  const { role } = useSession();
  const { open } = useDialogUrl();
  return (
    <>
      <AdmHead
        title="Fontes e séries"
        lead="De onde vem cada número do Observatório. Cada série guarda fonte, licença e data de coleta."
        actions={
          role === "admin" ? (
            <button type="button" className="btn btn--primary" onClick={() => open("nova-fonte")} aria-haspopup="dialog">
              + Nova fonte
            </button>
          ) : undefined
        }
      />
      <ul className="adm-legend" aria-label="Legenda dos métodos">
        {legend.map((l) => (
          <li key={l.m}>
            <Status tone={methodTone[l.m]}>{l.m}</Status> {l.t}
          </li>
        ))}
      </ul>
      <div className="adm-table-wrap">
        <table className="adm-table">
          <caption className="sr-only">Fontes e séries do Observatório</caption>
          <thead>
            <tr>
              <th scope="col">Série</th>
              <th scope="col">Fonte</th>
              <th scope="col">Método</th>
              <th scope="col">Frequência</th>
              <th scope="col">Última coleta</th>
              <th scope="col">Licença</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {db.sources.map((s) => (
              <tr key={s.id}>
                <th scope="row">
                  <button type="button" className="adm-rowlink" onClick={() => open("fonte", { id: s.id })} aria-haspopup="dialog">
                    {s.series}
                  </button>
                </th>
                <td>{s.provider}</td>
                <td>
                  <Status tone={methodTone[s.method]}>{s.method}</Status>
                </td>
                <td>{s.freq}</td>
                <td>{s.lastRun}</td>
                <td>
                  {s.license}
                  {s.licenseStatus === "a_confirmar" && <span className="adm-dlg__sub">Licença a confirmar</span>}
                </td>
                <td>
                  <Status tone={statusTone[s.status]}>{s.statusNote && s.status === "erro" ? s.statusNote : statusText[s.status]}</Status>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Rule>Relatórios pagos (como Newzoo) entram só como números já divulgados publicamente, com citação. Nada de republicar a base completa. Cada gráfico do site mostra fonte, licença e data.</Rule>
      <Dialog name="nova-fonte" labelledBy="a04-t">
        <NewSource />
      </Dialog>
      <Dialog name="fonte" variant="drawer" labelledBy="a05-t">
        <SourceSync />
      </Dialog>
    </>
  );
}

const schema = z
  .object({
    series: z.string().trim().min(3, "Informe o nome da série."),
    provider: z.string().trim().min(3, "Informe a fonte."),
    freq: z.string().trim().min(3, "Informe a frequência."),
    method: z.enum(["API", "CSV", "MANUAL", "COOPERATIVA"]),
    url: z.string().trim(),
    license: z.string().trim().min(2, "Informe a licença."),
    licenseStatus: z.enum(["a_confirmar", "ok"]),
    citation: z.string().trim().min(5, "Diga como citar no site."),
  })
  .superRefine((v, ctx) => {
    if (v.method === "API" && !/^https:\/\/\S+/.test(v.url)) ctx.addIssue({ code: "custom", path: ["url"], message: "Informe a URL base (https://…)." });
  });

/** A04 · Nova fonte (só admin). Licença "a confirmar" bloqueia qualquer publicação da fonte. */
function NewSource() {
  const { act } = useAdmin();
  const close = useDialogClose();
  const done = useDone();
  const f = useZodForm(schema, { series: "", provider: "", freq: "", method: "API" as SourceMethod, url: "", license: "", licenseStatus: "a_confirmar" as const, citation: "" });
  const submit = f.submit((v) => {
    const s: Source = { id: newId(), series: v.series, provider: v.provider, method: v.method, freq: v.freq, lastRun: "—", license: v.license, licenseStatus: v.licenseStatus, status: "aguardando", citation: v.citation, url: v.url || undefined, runs: [] };
    act("Criou fonte", `${v.series} · ${v.provider}`, (d) => ({ ...d, sources: [...d.sources, s] }), `licença ${v.licenseStatus === "ok" ? "confirmada" : "a confirmar"}`);
    done("Fonte criada");
    close();
  });
  return (
    <form className="pdlg" onSubmit={submit} noValidate>
      <p className="mono pdlg__eyebrow">Só admin</p>
      <h2 id="a04-t" className="display pdlg__title">
        Nova fonte
      </h2>
      <ErrorSummary errors={f.errors} labels={{ series: "Série", provider: "Fonte", freq: "Frequência", url: "URL base", license: "Licença", citation: "Como citar" }} refEl={f.summary} />
      <div className="adm-grid2">
        <Field name="series" label="Série" placeholder="Ex.: PIB e usuários de internet" value={f.values.series} onChange={(e) => f.set("series", e.target.value)} error={f.errors.series} />
        <Field name="provider" label="Fonte" placeholder="Ex.: Banco Mundial · WDI" value={f.values.provider} onChange={(e) => f.set("provider", e.target.value)} error={f.errors.provider} />
      </div>
      <Field name="freq" label="Frequência" placeholder="Ex.: trimestral" value={f.values.freq} onChange={(e) => f.set("freq", e.target.value)} error={f.errors.freq} />
      <Seg legend="Método" name="a04-m" value={f.values.method} onChange={(v) => f.set("method", v)} options={(["API", "CSV", "MANUAL", "COOPERATIVA"] as const).map((m) => ({ id: m, label: m }))} />
      {f.values.method === "API" && <Field name="url" label="URL base da API" placeholder="https://…" inputMode="url" value={f.values.url} onChange={(e) => f.set("url", e.target.value)} error={f.errors.url} spellCheck={false} />}
      <div className="adm-grid2">
        <Field name="license" label="Licença" placeholder="Ex.: CC BY 4.0" value={f.values.license} onChange={(e) => f.set("license", e.target.value)} error={f.errors.license} />
        <Field
          as="select"
          name="licenseStatus"
          label="Status da licença"
          options={[
            { value: "a_confirmar", label: "A confirmar" },
            { value: "ok", label: "Confirmada" },
          ]}
          value={f.values.licenseStatus}
          onChange={(e) => f.set("licenseStatus", e.target.value as "a_confirmar" | "ok")}
        />
      </div>
      <Field name="citation" label="Como citar no site" placeholder="Ex.: World Bank, World Development Indicators" value={f.values.citation} onChange={(e) => f.set("citation", e.target.value)} error={f.errors.citation} />
      <p className="pdlg__info">Enquanto a licença estiver “a confirmar”, nenhuma série desta fonte é publicada.</p>
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Salvar fonte
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

/** A05 · Sincronização (drawer). Sincronizar manda para revisão; nada vai direto ao site. */
function SourceSync() {
  const id = useSearchParams().get("id");
  const { db, act } = useAdmin();
  const { role } = useSession();
  const close = useDialogClose();
  const done = useDone();
  const s = db.sources.find((x) => x.id === id);
  if (!s)
    return (
      <div className="drawer">
        <h2 id="a05-t" className="display drawer__title">
          Fonte não encontrada
        </h2>
      </div>
    );
  const sync = () => {
    const rows = s.method === "API" ? Math.max(1, s.runs[0]?.rows ?? 10) : 0;
    act("Sincronizou fonte", s.provider, (d) => ({
      ...d,
      sources: d.sources.map((x) => (x.id === s.id ? { ...x, status: "revisar", statusNote: undefined, lastRun: "agora", runs: [{ at: nowISO(), rows, result: "ok", stage: "staging" }, ...x.runs] } : x)),
    }), `${rows} linhas para revisão`);
    done("Sincronização concluída", `${rows} linhas foram para Importar e revisar.`);
  };
  const toggle = () => {
    const off = s.status !== "desativada";
    act(off ? "Desativou fonte" : "Reativou fonte", s.provider, (d) => ({ ...d, sources: d.sources.map((x) => (x.id === s.id ? { ...x, status: off ? "desativada" : "aguardando" } : x)) }));
    done(off ? "Fonte desativada" : "Fonte reativada");
    close();
  };
  const confirmLicense = () => {
    act("Confirmou licença", s.provider, (d) => ({ ...d, sources: d.sources.map((x) => (x.id === s.id ? { ...x, licenseStatus: "ok" } : x)) }), s.license);
    done("Licença confirmada", "As séries desta fonte podem ser publicadas.");
  };
  return (
    <div className="drawer adm-dlg">
      <p className="mono pdlg__eyebrow">
        {s.provider} · {s.method} · {s.freq}
      </p>
      <h2 id="a05-t" className="display drawer__title">
        Sincronização
      </h2>
      <dl className="drawer__meta">
        <div>
          <dt className="mono">Série</dt>
          <dd>{s.series}</dd>
        </div>
        <div>
          <dt className="mono">Última execução</dt>
          <dd>{s.runs[0] ? `${fmtDateTime(s.runs[0].at)} · ${s.runs[0].result === "ok" ? "ok" : "erro"} · ${s.runs[0].rows} linhas` : "Nunca executada"}</dd>
        </div>
        <div>
          <dt className="mono">Próxima</dt>
          <dd>{s.method === "API" && s.status !== "desativada" ? `${s.freq} (Supabase Cron)` : "Manual, por upload"}</dd>
        </div>
        <div>
          <dt className="mono">Licença</dt>
          <dd>
            {s.license} · {s.licenseStatus === "ok" ? "ok" : "a confirmar"}
          </dd>
        </div>
        <div>
          <dt className="mono">Como citar</dt>
          <dd>{s.citation}</dd>
        </div>
      </dl>
      <h3 className="mono drawer__h3">Execuções</h3>
      {s.runs.length ? (
        <ul className="adm-dlg__list">
          {s.runs.map((r, i) => (
            <li key={i} className="adm-dlg__item">
              <span className={`adm-dlg__dot ${r.result === "erro" ? "adm-dlg__dot--bad" : ""}`} aria-hidden="true" />
              <span>
                {fmtDateTime(r.at)} · {r.result === "erro" ? r.note ?? "falhou" : `${r.rows} linhas${r.stage === "staging" ? " para revisão" : ""}`}
                <span className="adm-dlg__sub">{r.stage === "staging" ? "Staging" : r.stage === "publicado" ? "Publicado" : "Repetiu em 10 min"}</span>
              </span>
              <Status tone={r.result === "ok" ? "ok" : "danger"}>{r.result === "ok" ? "OK" : "Erro"}</Status>
            </li>
          ))}
        </ul>
      ) : (
        <p className="pdlg__text">Nenhuma execução ainda.</p>
      )}
      <div className="pdlg__actions">
        {s.method === "API" && s.status !== "desativada" && (
          <button type="button" className="btn btn--primary" onClick={sync}>
            Sincronizar agora
          </button>
        )}
        {role === "admin" && s.licenseStatus === "a_confirmar" && (
          <button type="button" className="btn btn--primary" onClick={confirmLicense}>
            Confirmar licença
          </button>
        )}
        <button type="button" className={`btn ${s.status === "desativada" ? "btn--outline" : "btn--danger-outline"}`} onClick={toggle}>
          {s.status === "desativada" ? "Reativar fonte" : "Desativar fonte"}
        </button>
      </div>
      <p className="pdlg__note">Sincronizar manda as linhas para Importar e revisar. Nada vai direto ao site.</p>
    </div>
  );
}
