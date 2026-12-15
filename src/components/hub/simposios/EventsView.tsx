"use client";

import { useState } from "react";
import { featured, program, calendarMonth } from "@/lib/hub/events";
import { Voxel } from "@/components/ui/Voxel";
import { useDialogUrl } from "@/components/ui/Dialog";
import { useMemberAction } from "../dialogs/SessionDialogs";
import { PageHead } from "../PageHead";

const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const WD = [
  ["D", "Domingo"],
  ["S", "Segunda"],
  ["T", "Terça"],
  ["Q", "Quarta"],
  ["Q", "Quinta"],
  ["S", "Sexta"],
  ["S", "Sábado"],
];

/** Link do Google Agenda com o evento preenchido (abre a tela de salvar na agenda da pessoa). */
function googleCalendarUrl() {
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `${featured.title} · InBEGG`,
    dates: "20270422/20270426",
    details: `${featured.lead}\n\nhttps://inbe.gg/hub/simposios`,
    location: featured.where,
    ctz: "America/Sao_Paulo",
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

/** Arquivo .ics para Outlook e Apple (gerado no navegador, sem serviço externo). */
function downloadIcs() {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//InBEGG//Hub//PT-BR",
    "BEGIN:VEVENT",
    `UID:${featured.id}@inbe.gg`,
    "DTSTAMP:20261209T000000Z",
    "DTSTART;VALUE=DATE:20270422",
    "DTEND;VALUE=DATE:20270426",
    `SUMMARY:${featured.title} · InBEGG`,
    `LOCATION:${featured.where}`,
    `DESCRIPTION:${featured.lead}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "inbegg-gamescom-latam-2027.ics";
  a.click();
  URL.revokeObjectURL(a.href);
}

function Calendar() {
  const [ym, setYm] = useState({ y: calendarMonth.year, m: calendarMonth.month });
  const first = new Date(ym.y, ym.m, 1).getDay();
  const days = new Date(ym.y, ym.m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const marked = (d: number) => ym.y === calendarMonth.year && ym.m === calendarMonth.month && calendarMonth.marked.includes(d);
  const move = (k: number) => setYm(({ y, m }) => ({ y: m + k < 0 ? y - 1 : m + k > 11 ? y + 1 : y, m: (m + k + 12) % 12 }));
  const label = `${MONTHS[ym.m]} ${ym.y}`;
  return (
    <section className="panel cal" aria-labelledby="cal-title">
      <div className="cal__head">
        <h2 id="cal-title" className="mono panel__title" aria-live="polite">
          {label}
        </h2>
        <button type="button" className="cal__nav" onClick={() => move(-1)}>
          <span aria-hidden="true">‹</span>
          <span className="sr-only">Mês anterior</span>
        </button>
        <button type="button" className="cal__nav" onClick={() => move(1)}>
          <span aria-hidden="true">›</span>
          <span className="sr-only">Próximo mês</span>
        </button>
      </div>
      <table className="cal__grid">
        <caption className="sr-only">Calendário de {label}. Dias marcados têm evento.</caption>
        <thead>
          <tr>
            {WD.map(([s, l], i) => (
              <th key={i} scope="col" className="mono">
                <abbr title={l}>{s}</abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((w, i) => (
            <tr key={i}>
              {w.map((d, j) => (
                <td key={j}>
                  {d && (
                    <span className="cal__day" data-marked={marked(d)}>
                      {d}
                      {marked(d) && <span className="sr-only">, {featured.title}</span>}
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** Hub · Simpósios (Figma 18:9709): abas Próximos / Gravações, destaque, programação e calendário. */
export function EventsView() {
  const [tab, setTab] = useState<"proximos" | "gravacoes">("proximos");
  const run = useMemberAction();
  const { open } = useDialogUrl();
  const tabs = [
    { id: "proximos", label: "Próximos" },
    { id: "gravacoes", label: "Gravações" },
  ] as const;

  return (
    <div className="hub-page">
      <PageHead title="Simpósios" lead="Seminários, fóruns e a Cúpula Anual do Sul Global: inscrições, programação e gravações.">
        <div role="tablist" aria-label="Simpósios" className="hobs__filters">
          {tabs.map((t) => (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              role="tab"
              type="button"
              className="chip mono"
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  const next = tab === "proximos" ? "gravacoes" : "proximos";
                  setTab(next);
                  document.getElementById(`tab-${next}`)?.focus();
                }
              }}
            >
              <span className="chip__box" aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </div>
      </PageHead>

      <div className="ev-grid">
        <div>
          {tab === "proximos" ? (
            <div id="panel-proximos" role="tabpanel" aria-labelledby="tab-proximos">
              <section className="ev-feature" aria-labelledby="ev-feat-title">
                <div>
                  <p className="mono ev-feature__eyebrow">Em destaque · presencial</p>
                  <h2 id="ev-feat-title" className="display ev-feature__year">
                    {featured.year}
                    <span className="sr-only"> · {featured.title}</span>
                  </h2>
                  <p className="ev-feature__lead">{featured.lead}</p>
                  <p className="mono ev-feature__where">{featured.where}</p>
                  <div className="ev-feature__actions">
                    <button type="button" data-member="" className="btn ev-feature__cta" onClick={() => run({ modal: "inscricao", params: { id: featured.id } })} aria-haspopup="dialog">
                      Inscrever-se <span className="btn__arrow" aria-hidden="true">↗</span>
                    </button>
                    <a className="btn ev-feature__ghost" href={googleCalendarUrl()} target="_blank" rel="noopener noreferrer">
                      + Google Agenda<span className="sr-only"> (abre em nova aba)</span>
                    </a>
                    <button type="button" className="btn ev-feature__ghost" onClick={downloadIcs}>
                      Outlook / Apple (.ics)
                    </button>
                  </div>
                </div>
                <div className="ev-feature__art" aria-hidden="true">
                  <Voxel color="Red" size={60} />
                  <Voxel color="Green" size={60} />
                  <Voxel color="Blue" size={48} />
                  <Voxel color="Yellow" size={52} />
                  <Voxel color="Saffron" size={56} />
                  <Voxel color="Neutral" size={44} />
                </div>
              </section>
              <h2 className="mono ev-prog__title">Programação</h2>
              <ul className="ev-prog">
                {program.map((e) => (
                  <li key={e.id} className={`ev-item ev-item--${e.tone}`}>
                    <span className="display ev-item__year">{e.year}</span>
                    <span>
                      <span className="ev-item__title">{e.title}</span>
                      <span className="mono ev-item__where">{e.where}</span>
                    </span>
                    <button type="button" data-member="" className="ev-item__go" onClick={() => run({ modal: "inscricao", params: { id: e.id } })} aria-haspopup="dialog">
                      <span aria-hidden="true">↗</span>
                      <span className="sr-only">Inscrever-se em {e.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div id="panel-gravacoes" role="tabpanel" aria-labelledby="tab-gravacoes" className="hub-state">
              <p className="mono hub-state__label">Nenhuma gravação publicada ainda</p>
              <p className="hub-state__text">As sessões entram aqui depois de cada evento, com legendas em português, inglês e espanhol. A primeira é prevista para 2027.</p>
              <button type="button" className="btn btn--outline" onClick={() => open("gravacao", { id: "forum-1" })} aria-haspopup="dialog">
                Ver o player (demonstração)
              </button>
            </div>
          )}
        </div>
        <aside className="ev-aside">
          <Calendar />
          <section className="panel ev-rec" aria-labelledby="rec-title">
            <h2 id="rec-title" className="mono panel__title">
              Gravações
            </h2>
            <p className="ev-rec__text">As sessões dos fóruns e seminários ficam disponíveis aqui depois de cada evento, com legendas em português, inglês e espanhol.</p>
            <button type="button" className="ev-rec__thumb" onClick={() => open("gravacao", { id: "forum-1" })} aria-haspopup="dialog">
              <span aria-hidden="true" className="ev-rec__play">
                ▶
              </span>
              <span className="mono">Primeira gravação em 2027</span>
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
