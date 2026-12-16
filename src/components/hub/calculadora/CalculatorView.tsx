"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import { Dialog, useDialogClose } from "@/components/ui/Dialog";
import { ErrorSummary, Field, FieldError, useZodForm } from "@/components/ui/form";
import { useToast } from "@/components/ui/Toasts";
import { useMemberAction } from "../dialogs/SessionDialogs";
import { PageHead } from "../PageHead";

/**
 * Premissas da SIMULAÇÃO ILUSTRATIVA (Figma 18:10073). Não são alíquotas oficiais nem parecer tributário:
 * servem para mostrar a lógica. Com o Supabase, a Cooperativa de Dados fornece benchmarks reais (5+ estúdios).
 */
const STORES = [
  { id: "steam", label: "Steam", fee: 0.3 },
  { id: "appstore", label: "App Store", fee: 0.3 },
  { id: "googleplay", label: "Google Play", fee: 0.15 },
  { id: "epic", label: "Epic Games Store", fee: 0.12 },
  { id: "console", label: "Lojas de console", fee: 0.3 },
];
const MARKETS = ["EUA, Europa, América Latina", "BRICS+", "Sul Global", "Global"];
const REGIMES = [
  { id: "simples", label: "Simples Nacional", tax: 0.14 },
  { id: "presumido", label: "Lucro Presumido", tax: 0.16 },
  { id: "mei", label: "MEI", tax: 0.05 },
];
const FX = 0.08; // câmbio e IOF

const schema = z.object({
  receita: z.number({ invalid_type_error: "Informe o faturamento em dólares." }).positive("Informe um valor maior que zero.").max(1e9, "Valor alto demais para a simulação."),
  loja: z.string(),
  mercado: z.string(),
  custos: z.number().min(0).max(100),
  regime: z.string().min(1, "Escolha o tipo de empresa."),
  autorizo: z.boolean(),
});
type Values = z.infer<typeof schema>;
const KEY = "inbegg-calculadora";

function compute(v: Values) {
  const fee = STORES.find((s) => s.id === v.loja)!.fee;
  const tax = REGIMES.find((r) => r.id === v.regime)!.tax;
  const rest = Math.max(0, 1 - fee - FX - tax);
  const usd = (v.custos / 100) * rest;
  const stays = Math.max(0, rest - usd);
  return [
    { id: "com", label: "Comissões de plataforma", pct: fee, tone: "Red" },
    { id: "fx", label: "Câmbio e IOF", pct: FX, tone: "Saffron" },
    { id: "tax", label: "Tributos", pct: tax, tone: "Blue" },
    { id: "usd", label: "Custos em dólar", pct: usd, tone: "Ink" },
    { id: "fica", label: "Fica no Brasil", pct: stays, tone: "Green" },
  ];
}
const usdFmt = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const pct = (n: number) => `${Math.round(n * 100)}%`;

/** Hub · Calculadora "Quanto fica no Brasil?" (Figma 18:10073) com P16. */
export function CalculatorView() {
  const run = useMemberAction();
  const toast = useToast();
  const f = useZodForm(schema, { receita: 100000, loja: "steam", mercado: MARKETS[0], custos: 40, regime: "simples", autorizo: false });
  const [result, setResult] = useState<{ rows: ReturnType<typeof compute>; receita: number } | null>(null);
  const [raw, setRaw] = useState("100.000");

  // o que foi digitado fica neste navegador (P21: sessão expirada não perde a simulação)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (saved) {
        (Object.keys(saved) as (keyof Values)[]).forEach((k) => k !== "autorizo" && f.set(k, saved[k]));
        setRaw(usdFmt.format(saved.receita));
      }
    } catch {
      /* segue */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try {
      const { autorizo: _a, ...rest } = f.values;
      localStorage.setItem(KEY, JSON.stringify(rest));
    } catch {
      /* segue */
    }
  }, [f.values]);

  const mei = f.values.regime === "mei" && f.values.receita > 16000;
  const stays = result?.rows.find((r) => r.id === "fica");

  return (
    <div className="hub-page">
      <PageHead title="Quanto fica no Brasil?" lead="Veja quanto da sua receita é absorvido por comissões, câmbio, tributos e custos em dólar." />
      <div className="calc-grid">
        <form
          className="panel calc-form"
          noValidate
          aria-labelledby="calc-in"
          onSubmit={f.submit((v) =>
            run(() => {
              setResult({ rows: compute(v), receita: v.receita });
              if (v.autorizo) toast({ kind: "success", title: "Consentimento registrado", text: "Demonstração: nada foi enviado ao Observatório." });
            }),
          )}
        >
          <h2 id="calc-in" className="mono panel__title">
            Seus dados
          </h2>
          <ErrorSummary errors={f.errors} labels={{ receita: "Faturamento", regime: "Tipo de empresa" }} refEl={f.summary} />
          <Field
            name="receita"
            label="Faturamento anual (US$)"
            inputMode="numeric"
            value={raw}
            onChange={(e) => {
              setRaw(e.target.value);
              const n = Number(e.target.value.replace(/\./g, "").replace(",", "."));
              f.set("receita", Number.isFinite(n) ? n : NaN);
            }}
            onBlur={() => Number.isFinite(f.values.receita) && setRaw(usdFmt.format(f.values.receita))}
            error={f.errors.receita}
          />
          <Field as="select" name="loja" label="Principal loja" options={STORES.map((s) => ({ value: s.id, label: s.label }))} value={f.values.loja} onChange={(e) => f.set("loja", e.target.value)} />
          <Field as="select" name="mercado" label="Mercados de destino" options={MARKETS.map((m) => ({ value: m, label: m }))} value={f.values.mercado} onChange={(e) => f.set("mercado", e.target.value)} />
          <div className="field">
            <label htmlFor="f-custos" className="mono field__label">
              Custos em moeda estrangeira
            </label>
            <input
              id="f-custos"
              type="range"
              min={0}
              max={100}
              step={5}
              className="calc-range"
              value={f.values.custos}
              aria-valuetext={`${f.values.custos}% dos custos`}
              onChange={(e) => f.set("custos", Number(e.target.value))}
            />
            <p className="calc-range__v">{f.values.custos}% dos custos</p>
          </div>
          <fieldset className="field" aria-describedby={f.errors.regime ? "calc-r" : undefined}>
            <legend className="mono field__label" id="f-regime">
              Tipo de empresa
            </legend>
            <div className="calc-radios">
              {REGIMES.map((r) => (
                <label key={r.id} className="calc-radio">
                  <input type="radio" name="regime" checked={f.values.regime === r.id} onChange={() => f.set("regime", r.id)} />
                  {r.label}
                </label>
              ))}
            </div>
            <FieldError id="calc-r" text={f.errors.regime} />
            {mei && <p className="field__hint">O faturamento informado passa do teto anual do MEI. Confira o enquadramento com seu contador.</p>}
          </fieldset>
          <label className="check">
            <input type="checkbox" checked={f.values.autorizo} onChange={(e) => f.set("autorizo", e.target.checked)} />
            Autorizo o uso anônimo destes dados no Observatório (LGPD).
          </label>
          <button type="submit" className="btn btn--primary calc-submit">
            Calcular <span className="btn__arrow" aria-hidden="true">↗</span>
          </button>
        </form>

        <section className="panel calc-out" aria-labelledby="calc-res">
          <div className="panel__head">
            <h2 id="calc-res" className="mono panel__title">
              Resultado
            </h2>
            <span className="mono calc-out__ill">Simulação hipotética</span>
          </div>
          <p className="calc-out__note">Os percentuais de comissão, câmbio, tributos e custos são hipotéticos e ainda não têm fonte: a metodologia está em construção e será publicada com a ferramenta.</p>
          <div aria-live="polite">
            {result && stays ? (
              <>
                <p className="mono calc-out__k">Fica no Brasil</p>
                <p className="display calc-out__big">{pct(stays.pct)}</p>
                <p className="mono calc-out__abs">
                  ≈ US$ {usdFmt.format(stays.pct * result.receita)} de US$ {usdFmt.format(result.receita)}
                </p>
                <div className="calc-bar" aria-hidden="true">
                  {result.rows.map((r) => (
                    <span key={r.id} className={`tone-bg--${r.tone}`} style={{ flexGrow: r.pct }} />
                  ))}
                </div>
                <table className="calc-table">
                  <caption className="sr-only">Para onde vai a receita, em porcentagem e em dólares</caption>
                  <tbody>
                    {result.rows.map((r) => (
                      <tr key={r.id}>
                        <th scope="row" className="mono">
                          <span className={`hub-nav__sq tone-bg--${r.tone}`} aria-hidden="true" /> {r.label}
                        </th>
                        <td className="mono calc-table__pct">{pct(r.pct)}</td>
                        <td className="mono calc-table__usd">US$ {usdFmt.format(r.pct * result.receita)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : (
              <div className="hub-state hub-state--inline">
                <p className="mono hub-state__label">Preencha os dados e calcule</p>
                <p className="hub-state__text">O resultado mostra quanto da receita fica no Brasil depois de comissões, câmbio, tributos e custos em dólar.</p>
              </div>
            )}
          </div>
          <details className="calc-prem">
            <summary className="mono">Premissas da simulação</summary>
            <p>
              Comissões de loja: Steam, App Store e consoles 30%; Google Play 15%; Epic 12%. Câmbio e IOF: 8%. Tributos: Simples 14%, Lucro Presumido 16%, MEI 5%. São valores de exemplo, não alíquotas oficiais nem
              orientação tributária.
            </p>
          </details>
          <div className="calc-cta">
            <p>
              <strong>Compare com estúdios parecidos com o seu.</strong>
              <br />
              Entre na Cooperativa de Dados e receba benchmarks do setor.
            </p>
            <button type="button" data-member="" className="btn btn--primary" onClick={() => run({ modal: "cooperativa" })} aria-haspopup="dialog">
              Entrar <span className="btn__arrow" aria-hidden="true">↗</span>
            </button>
          </div>
        </section>
      </div>
      <CoopDialog />
    </div>
  );
}

/** P16 · Compartilhar com a Cooperativa (consentimento específico; caixa desmarcada). */
const coopSchema = z.object({ concordo: z.literal(true, { errorMap: () => ({ message: "Marque a caixa para compartilhar." }) }) });
function CoopDialog() {
  return (
    <Dialog name="cooperativa" labelledBy="coop-title">
      <CoopBody />
    </Dialog>
  );
}
function CoopBody() {
  const close = useDialogClose();
  const toast = useToast();
  const f = useZodForm(coopSchema, { concordo: false as unknown as true });
  const rows = [
    ["O que enviamos", "Faixa de receita, comissões, câmbio, tributos, mercados de destino"],
    ["O que não enviamos", "Nome, CNPJ, e-mail"],
    ["Publicação", "Só agregados com 5 ou mais estúdios"],
    ["Revogar", "A qualquer momento na Central de Privacidade"],
  ];
  return (
    <form
      className="pdlg"
      noValidate
      onSubmit={f.submit(() => {
        toast({ kind: "success", title: "Dados compartilhados", text: "Demonstração: nada foi enviado. O consentimento real fica em consents (termo v1)." });
        close();
      })}
    >
      <p className="mono pdlg__eyebrow">Opcional · consentimento específico</p>
      <h2 id="coop-title" className="display pdlg__title">
        Ajude o Observatório
      </h2>
      <p className="pdlg__text">Seu resultado pode entrar na base da Cooperativa de Dados, sem identificar o estúdio. Em troca, você recebe o benchmark do setor.</p>
      <dl className="drawer__meta">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="mono">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <ErrorSummary errors={f.errors} labels={{ concordo: "Consentimento" }} refEl={f.summary} />
      <div className="field">
        <label className="check">
          <input id="f-concordo" type="checkbox" checked={Boolean(f.values.concordo)} onChange={(e) => f.set("concordo", e.target.checked as true)} aria-describedby={f.errors.concordo ? "coop-e" : undefined} />
          Concordo em compartilhar estes dados com a Cooperativa de Dados InBEGG (termo v1).
        </label>
        <FieldError id="coop-e" text={f.errors.concordo} />
      </div>
      <div className="pdlg__actions">
        <button type="submit" className="btn btn--primary">
          Compartilhar
        </button>
        <button type="button" className="btn btn--outline" onClick={close}>
          Agora não
        </button>
      </div>
    </form>
  );
}
