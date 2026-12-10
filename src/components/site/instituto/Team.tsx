"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import data from "@/content/instituto.json";
import { gsap, useGSAP, MQ } from "@/lib/motion/gsap";

/**
 * I05 · Equipe. Contadores 4 · 3 · 50 com count-up (snap 1) uma vez, ao entrar.
 * Linhas da tabela revelam em sequência (só opacity e y, regra de motion do projeto).
 * Card amarelo da Rede em parallax leve (y −30).
 */
export function Team() {
  const root = useRef<HTMLElement>(null);
  const t = data.team;
  const people = t.people as Record<string, { name: string; initials: string; fullName: string; bio: string; photo?: string } | undefined>;
  // aberta por hover (mouse) ou fixada por clique/teclado
  const [hovered, setHovered] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const open = pinned ?? hovered;

  useGSAP(
    () => {
      if (!open) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from(`[data-panel="${CSS.escape(open)}"] .team__panel-inner`, { y: -8, opacity: 0, duration: 0.35, ease: "power3.out" });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [open] },
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>(".team__num").forEach((el) => {
          const end = Number(el.dataset.value);
          const state = { v: 0 };
          el.textContent = "0";
          gsap.to(state, {
            v: end,
            duration: 1.4,
            ease: "power3.out",
            snap: { v: 1 },
            onUpdate: () => (el.textContent = String(state.v)),
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        });
        gsap.from(".team__row", {
          y: 12,
          opacity: 0,
          duration: 0.6,
          stagger: 0.06,
          scrollTrigger: { trigger: ".team__table", start: "top 80%", once: true },
        });
        gsap.fromTo(
          ".team__network",
          { y: 30 },
          { y: -30, ease: "none", scrollTrigger: { trigger: ".team__body", start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="equipe" className="isec team" aria-labelledby="equipe-title" data-section>
      <div className="wrap">
        <h2 id="equipe-title" className="eyebrow">
          <span className="eyebrow__index">{t.index}</span>
          <span>{t.label}</span>
        </h2>
        <ul className="team__stats">
          {t.stats.map((s) => (
            <li key={s.label}>
              <span className="display team__stat">
                <span className="team__num" data-value={s.value} aria-hidden="true">
                  {s.value}
                </span>
                <span className="sr-only">{s.value}</span>
              </span>
              <span className="mono team__stat-label">{s.label}</span>
            </li>
          ))}
        </ul>
        <div className="team__body">
          <div>
            <table className="team__table">
              <caption className="sr-only">Núcleo de 2027: pasta, função e regime de cada posição. Abra a função para ver quem ocupa.</caption>
              <thead>
                <tr>
                  {t.columns.map((c) => (
                    <th key={c} scope="col" className="mono">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              {t.roles.map(([pasta, funcao, regime], i) => {
                const person = people[funcao];
                const isOpen = open === funcao;
                const pid = `team-panel-${i}`;
                return (
                  <tbody
                    key={funcao}
                    className={`team__group ${isOpen ? "is-open" : ""}`}
                    onMouseEnter={(e) => {
                      if ((e.nativeEvent as PointerEvent).pointerType !== "touch") setHovered(funcao);
                    }}
                    onMouseLeave={() => setHovered((h) => (h === funcao ? null : h))}
                    onKeyDown={(e) => {
                      if (e.key === "Escape" && isOpen) {
                        setPinned(null);
                        setHovered(null);
                      }
                    }}
                  >
                    <tr className="team__row">
                      <td className="mono team__pasta">{pasta}</td>
                      <th scope="row" className="team__funcao">
                        <button
                          type="button"
                          className="team__toggle"
                          aria-expanded={isOpen}
                          aria-controls={pid}
                          onClick={() => {
                            setPinned(pinned === funcao ? null : funcao);
                            if (pinned === funcao) setHovered(null);
                          }}
                        >
                          {funcao}
                          <span className="team__chev mono" aria-hidden="true">
                            {isOpen ? "−" : "+"}
                          </span>
                        </button>
                      </th>
                      <td className="mono team__regime">{regime}</td>
                    </tr>
                    <tr className="team__panel" id={pid} data-panel={funcao} hidden={!isOpen}>
                      <td colSpan={3}>
                        {person ? (
                          <div className="team__panel-inner">
                            {person.photo ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img className="team__photo team__photo--img" src={person.photo} alt={`Retrato de ${person.name}`} width={120} height={120} loading="lazy" />
                            ) : (
                              <div className="team__photo" role="img" aria-label={`Foto de ${person.name} (em breve)`}>
                                <span className="display">{person.initials}</span>
                              </div>
                            )}
                            <div>
                              <p className="team__name">{person.name}</p>
                              <p className="mono team__fullname">{person.fullName}</p>
                              <p className="team__bio">{person.bio}</p>
                            </div>
                          </div>
                        ) : (
                          <div className="team__panel-inner team__panel-inner--tba">
                            <div className="team__photo team__photo--tba" aria-hidden="true">
                              <span className="display">?</span>
                            </div>
                            <div>
                              <p className="team__name">A anunciar</p>
                              <p className="team__bio">{t.tbaText}</p>
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  </tbody>
                );
              })}
            </table>
            <p className="team__note">{t.note}</p>
          </div>
          <aside className="team__network" aria-labelledby="rede-title">
            <p className="mono team__network-label">{t.network.label}</p>
            <h3 id="rede-title" className="display team__network-title">
              {t.network.title}
            </h3>
            <p className="team__network-text">{t.network.text}</p>
            <Link className="btn btn--primary" href={t.network.cta.href}>
              {t.network.cta.label} <span className="btn__arrow" aria-hidden="true">↗</span>
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
