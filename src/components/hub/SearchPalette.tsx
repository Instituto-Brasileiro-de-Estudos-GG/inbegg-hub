"use client";

import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { hubModules } from "@/content/hub";
import { corridors, radar, radarStatusLabel } from "@/lib/observatorio/data";
import { libraryDocs, docTypeLabel } from "@/lib/hub/library";
import { allEvents } from "@/lib/hub/events";

type Item = { id: string; group: string; title: string; meta: string; tag: string; href: string; tone?: string };

// Índice local enquanto a busca do banco não existe. Só conteúdo que já está publicado no Hub.
const INDEX: Item[] = [
  ...hubModules.map((m) => ({ id: `m-${m.slug}`, group: "Módulos", title: m.label, meta: "Hub multipolar", tag: "Módulo", href: `/hub/${m.slug}`, tone: m.tone })),
  ...corridors.map((c) => ({ id: `c-${c.code}`, group: "Observatório", title: `${c.country} · ${c.code}`, meta: c.note, tag: "Corredor", href: `/hub/observatorio?modal=tabela`, tone: c.tone })),
  ...radar.map((r) => ({ id: `r-${r.id}`, group: "Radar regulatório", title: `${r.iso2} · ${r.title}`, meta: `${r.summary} · ${radarStatusLabel[r.status]}`, tag: "Radar", href: `/hub/radar?modal=norma&id=${r.id}` })),
  ...libraryDocs.map((d) => ({ id: `b-${d.id}`, group: "Biblioteca", title: d.title, meta: `${d.authorsShort} · ${d.year} · ${docTypeLabel[d.type]}`, tag: "Doc", href: `/hub/biblioteca?modal=documento&id=${d.id}` })),
  ...allEvents.map((e) => ({ id: `e-${e.id}`, group: "Simpósios", title: e.title, meta: `${e.year} · ${e.where}`, tag: "Evento", href: "/hub/simposios" })),
];

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** P01 · Busca global (palette). Combobox com lista; ↑↓ navegam, Enter abre, Esc fecha. */
export function SearchPalette() {
  return (
    <Dialog name="busca" variant="palette" labelledBy="busca-title">
      <PaletteBody />
    </Dialog>
  );
}

function PaletteBody() {
  const router = useRouter();
  const uid = useId();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const t = norm(q.trim());
    if (!t) return INDEX.filter((i) => i.group === "Módulos");
    return INDEX.filter((i) => norm(`${i.title} ${i.meta} ${i.group}`).includes(t));
  }, [q]);

  const grouped = useMemo(() => {
    const g = new Map<string, Item[]>();
    for (const r of results) g.set(r.group, [...(g.get(r.group) ?? []), r]);
    return [...g.entries()];
  }, [results]);

  const go = (it: Item) => router.push(it.href);

  return (
    <div className="palette">
      <p className="mono palette__eyebrow">Busca · Ctrl/⌘ + K</p>
      <h2 id="busca-title" className="display palette__title">
        O que você procura?
      </h2>
      <div className="palette__field">
        <span aria-hidden="true">⌕</span>
        <label htmlFor={`${uid}-q`} className="sr-only">
          Buscar no Hub
        </label>
        <input
          id={`${uid}-q`}
          data-autofocus
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls={`${uid}-list`}
          aria-autocomplete="list"
          aria-activedescendant={results[active] ? `${uid}-${results[active].id}` : undefined}
          className="palette__input"
          placeholder="País, indicador, norma ou estudo"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(results.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            } else if (e.key === "Enter" && results[active]) {
              e.preventDefault();
              go(results[active]);
            }
          }}
        />
        <kbd className="mono palette__esc" aria-hidden="true">
          Esc
        </kbd>
      </div>
      <div id={`${uid}-list`} role="listbox" aria-label="Resultados" className="palette__results">
        {grouped.map(([group, items]) => (
          <div key={group} role="group" aria-label={`${group}, ${items.length}`}>
            <p className="mono palette__group" aria-hidden="true">
              {group} · {items.length}
            </p>
            {items.map((it) => {
              const idx = results.indexOf(it);
              return (
                <div
                  key={it.id}
                  id={`${uid}-${it.id}`}
                  role="option"
                  aria-selected={idx === active}
                  className="palette__item"
                  onMouseEnter={() => setActive(idx)}
                  onClick={() => go(it)}
                >
                  {it.tone ? <span className={`hub-nav__sq tone-bg--${it.tone}`} aria-hidden="true" /> : <span aria-hidden="true" />}
                  <span>
                    <span className="palette__ititle">{it.title}</span>
                    <span className="mono palette__meta">{it.meta}</span>
                  </span>
                  <span className="mono palette__tag" aria-hidden="true">
                    {it.tag}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
        {results.length === 0 && <p className="palette__empty">Nada encontrado para “{q}”. Tente o nome de um país ou de uma norma.</p>}
      </div>
      <p className="palette__help">↑↓ para navegar · Enter para abrir · Esc para fechar.</p>
      <p className="sr-only" aria-live="polite">
        {q ? `${results.length} ${results.length === 1 ? "resultado" : "resultados"}` : ""}
      </p>
    </div>
  );
}
