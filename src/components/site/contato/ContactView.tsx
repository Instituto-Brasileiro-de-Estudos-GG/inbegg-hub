"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useTransition } from "react";
import { contato, subjects, type SubjectKey } from "@/content/contato";
import { contactSchema, fieldErrors, type FieldErrors } from "@/lib/contact/schema";
import { sendContact, type ContactResult } from "@/app/(site)/contato/actions";
import { gsap, useGSAP, MQ, Flip, motionAllowed } from "@/lib/motion/gsap";
import { Voxel } from "@/components/ui/Voxel";
import { stickyOffset } from "@/lib/motion/scroll";
import { PageRail, Breadcrumb } from "../PageIntro";
import { Terminal } from "./Terminal";

type Values = { name: string; email: string; org: string; subject: SubjectKey; message: string };
type Sent = Extract<ContactResult, { ok: true }>;

const ORDER: (keyof Values)[] = ["name", "email", "subject", "message"];

function ErrorText({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="field__error">
      <svg className="field__error-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
        <path d="M8 1 15 14H1Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M8 6v4M8 11.5v1.2" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <span>
        <span className="sr-only">Erro: </span>
        {text}
      </span>
    </p>
  );
}

/**
 * Hero (C01) + Formulário e canais (C02, C03) da página Contato.
 * O assunto escolhido alimenta o terminal do hero. Validação Zod no navegador e de novo na Server Action.
 */
export function ContactView({ initialSubject }: { initialSubject: SubjectKey }) {
  const root = useRef<HTMLDivElement>(null);
  const formWrap = useRef<HTMLDivElement>(null);
  const sentTitle = useRef<HTMLHeadingElement>(null);
  const [v, setV] = useState<Values>({ name: "", email: "", org: "", subject: initialSubject, message: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formMsg, setFormMsg] = useState("");
  const [sent, setSent] = useState<Sent | null>(null);
  const [pending, start] = useTransition();
  const s = subjects.find((x) => x.key === v.subject)!;
  const max = contato.form.maxMessage;

  const progress = useMemo(() => {
    let n = 0;
    if (v.name.trim().length >= 2) n++;
    if (contactSchema.shape.email.safeParse(v.email).success) n++;
    if (v.subject) n++;
    if (v.message.trim().length >= 10) n++;
    return n / 4;
  }, [v]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const title = root.current!.querySelector<HTMLElement>(".chero__title")!;
        gsap.from(title, { duration: 0.9, scrambleText: { text: title.textContent ?? "", chars: "upperCase", speed: 0.5 } });
        gsap.from(".chero__lead, .term", { y: 16, opacity: 0, duration: 0.8, stagger: 0.1, delay: 0.2 });
        gsap.from(".cform .field, .cform__foot, .channels__item, .channels__note", {
          y: 16,
          opacity: 0,
          duration: 0.7,
          stagger: 0.05,
          scrollTrigger: { trigger: ".cform-sec", start: "top 80%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    setV((p) => ({ ...p, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const shake = (el: Element | null) => {
    if (!el || !motionAllowed()) return;
    gsap.fromTo(el, { x: 0 }, { x: 4, duration: 0.06, repeat: 5, yoyo: true, ease: "none", clearProps: "x" });
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = contactSchema.safeParse(v);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      const firstKey = ORDER.find((k) => errs[k]);
      setFormMsg(`Revise ${Object.keys(errs).length === 1 ? "o campo marcado" : "os campos marcados"} antes de enviar.`);
      if (firstKey) {
        const el = form.querySelector<HTMLElement>(firstKey === "subject" ? "input[name=subject]:checked, input[name=subject]" : `[name=${firstKey}]`);
        el?.focus();
        shake(form.querySelector(`[data-field=${firstKey}]`));
      }
      return;
    }
    setFormMsg("");
    const fd = new FormData(form);
    start(async () => {
      const res = await sendContact(fd);
      if (!res.ok) {
        if (res.errors) setErrors(res.errors);
        setFormMsg(res.message ?? "Revise os campos marcados antes de enviar.");
        return;
      }
      // C03: o formulário dá lugar ao card de sucesso via Flip e o foco vai para o título
      const state = formWrap.current ? Flip.getState(formWrap.current) : null;
      setSent(res);
      requestAnimationFrame(() => {
        if (state && formWrap.current && motionAllowed()) {
          Flip.from(state, { duration: 0.5, ease: "expo.out", scale: true });
          gsap.from(".sent > *", { opacity: 0, y: 12, duration: 0.5, stagger: 0.06, delay: 0.1 });
        }
        // foco no título sem esconder o card atrás do header fixo
        sentTitle.current?.focus({ preventScroll: true });
        const top = formWrap.current?.getBoundingClientRect().top ?? 0;
        if (top < stickyOffset() + 16 || top > window.innerHeight * 0.6) {
          window.scrollTo({ top: window.scrollY + top - stickyOffset() - 24, behavior: "auto" });
        }
      });
    });
  };

  const reset = () => {
    setSent(null);
    setV({ name: "", email: "", org: "", subject: v.subject, message: "" });
    setErrors({});
    requestAnimationFrame(() => document.getElementById("c-name")?.focus());
  };

  const describedBy = (k: keyof Values, extra?: string) =>
    [errors[k] ? `c-${k}-err` : null, extra].filter(Boolean).join(" ") || undefined;

  return (
    <div ref={root}>
      {/* ---------------- HERO ---------------- */}
      <section className="chero gridlines" aria-labelledby="chero-title">
        <PageRail text={contato.rail} />
        <div className="wrap chero__grid">
          <div>
            <Breadcrumb current="Contato" />
            <p className="eyebrow chero__index">
              <span className="eyebrow__index">{contato.hero.index}</span>
            </p>
            <h1 id="chero-title" className="display chero__title">
              {contato.hero.title}
            </h1>
            <p className="chero__lead">{contato.hero.lead}</p>
          </div>
          <Terminal subject={s.label} to={s.to} sla={s.sla} progress={progress} title={contato.hero.terminalTitle} />
        </div>
      </section>

      {/* ---------------- FORMULÁRIO E CANAIS ---------------- */}
      <section id="formulario" className="csec cform-sec" aria-labelledby="cform-title">
        <div className="wrap cform-sec__grid">
          <div>
            <h2 id="cform-title" className="eyebrow">
              <span className="eyebrow__index">{contato.form.index}</span>
              <span>{contato.form.label}</span>
            </h2>
            <div ref={formWrap} className="cform-wrap" data-flip-id="cform">
              {sent ? (
                <div className="sent" role="status">
                  <div className="sent__top">
                    <Voxel color="Green" size={52} />
                    <p className="mono sent__protocol">
                      Protocolo <span>{sent.protocol}</span>
                    </p>
                  </div>
                  <h3 ref={sentTitle} tabIndex={-1} className="display sent__title">
                    {contato.sent.title}
                  </h3>
                  {sent.demo ? (
                    <p className="sent__text">
                      Ambiente de demonstração: a mensagem ainda não é gravada nem encaminhada. Assunto: {sent.subjectLabel || "—"}.
                      Para falar com o instituto agora, escreva para {s.to}.
                    </p>
                  ) : (
                    <p className="sent__text">
                      Enviamos uma cópia para o seu e-mail. Assunto: {sent.subjectLabel}. Meta de resposta: {sent.sla}.
                    </p>
                  )}
                  <div className="sent__actions">
                    <button type="button" className="btn btn--outline" onClick={reset}>
                      {contato.sent.again} <span className="btn__arrow" aria-hidden="true">↗</span>
                    </button>
                    <Link href="/" className="btn btn--ghost">
                      {contato.sent.home} <span className="btn__arrow" aria-hidden="true">↗</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <form className="cform" noValidate onSubmit={onSubmit} aria-describedby="cform-req">
                  <div className="cform__row">
                    <div className="field" data-field="name">
                      <label htmlFor="c-name" className="mono field__label">
                        Nome <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="c-name"
                        name="name"
                        autoComplete="name"
                        required
                        placeholder="Seu nome"
                        className="field__input"
                        value={v.name}
                        onChange={(e) => set("name", e.target.value)}
                        aria-invalid={!!errors.name}
                        aria-describedby={describedBy("name")}
                      />
                      <ErrorText id="c-name-err" text={errors.name} />
                    </div>
                    <div className="field" data-field="email">
                      <label htmlFor="c-email" className="mono field__label">
                        E-mail <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id="c-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        required
                        placeholder="voce@estudio.com.br"
                        className="field__input"
                        value={v.email}
                        onChange={(e) => set("email", e.target.value)}
                        aria-invalid={!!errors.email}
                        aria-describedby={describedBy("email")}
                      />
                      <ErrorText id="c-email-err" text={errors.email} />
                    </div>
                  </div>
                  <div className="field" data-field="org">
                    <label htmlFor="c-org" className="mono field__label">
                      Organização (opcional)
                    </label>
                    <input
                      id="c-org"
                      name="org"
                      autoComplete="organization"
                      placeholder="Estúdio, fundo, órgão público, universidade"
                      className="field__input"
                      value={v.org}
                      onChange={(e) => set("org", e.target.value)}
                      aria-invalid={!!errors.org}
                      aria-describedby={describedBy("org")}
                    />
                    <ErrorText id="c-org-err" text={errors.org} />
                  </div>
                  <fieldset className="field chips" data-field="subject" aria-describedby={describedBy("subject")}>
                    <legend className="mono field__label">
                      Assunto <span aria-hidden="true">*</span>
                    </legend>
                    <div className="chips__list">
                      {subjects.map((x) => (
                        <label key={x.key} className="chip mono">
                          <input
                            type="radio"
                            name="subject"
                            value={x.key}
                            checked={v.subject === x.key}
                            onChange={() => set("subject", x.key)}
                            className="chip__input"
                          />
                          <span className="chip__box" aria-hidden="true" />
                          {x.label}
                        </label>
                      ))}
                    </div>
                    <ErrorText id="c-subject-err" text={errors.subject} />
                  </fieldset>
                  <div className="field" data-field="message">
                    <label htmlFor="c-message" className="mono field__label">
                      Mensagem <span aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="c-message"
                      name="message"
                      required
                      rows={8}
                      maxLength={max}
                      placeholder="Conte o que você precisa. Quanto mais contexto, mais rápida a resposta."
                      className="field__input field__textarea"
                      value={v.message}
                      onChange={(e) => set("message", e.target.value)}
                      aria-invalid={!!errors.message}
                      aria-describedby={describedBy("message", "c-count")}
                    />
                    <div className="field__meta">
                      <ErrorText id="c-message-err" text={errors.message} />
                      <p id="c-count" className="mono field__count">
                        {v.message.length} / {max}
                        <span className="sr-only"> caracteres</span>
                      </p>
                    </div>
                  </div>
                  {/* honeypot: fora da tela e fora da ordem de tabulação */}
                  <div className="hp" aria-hidden="true">
                    <label htmlFor="c-website">Não preencha este campo</label>
                    <input id="c-website" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
                  </div>
                  <p className="cform__privacy">
                    {contato.form.privacy}{" "}
                    <Link href={contato.form.privacyLink.href}>{contato.form.privacyLink.label}</Link>.
                  </p>
                  <div className="cform__foot">
                    <button type="submit" className="btn btn--primary cform__submit" aria-disabled={pending} disabled={pending}>
                      {pending ? "Enviando…" : contato.form.submit} <span className="btn__arrow" aria-hidden="true">↗</span>
                      {pending && <span className="cform__progress" aria-hidden="true" />}
                    </button>
                    <p id="cform-req" className="mono cform__req">
                      {contato.form.required}
                    </p>
                  </div>
                  <p className="cform__msg" role="alert">
                    {formMsg}
                  </p>
                </form>
              )}
            </div>
          </div>

          <aside className="channels" aria-labelledby="channels-title">
            <h2 id="channels-title" className="mono channels__title">
              {contato.channels.label}
            </h2>
            <ul className="channels__list">
              {contato.channels.items.map((c) => (
                <li key={c.email} className="channels__item">
                  <a href={`mailto:${c.email}`} className="channels__card">
                    <span className="mono channels__label">{c.label}</span>
                    <span className="channels__email">{c.email}</span>
                    {c.note && <span className="channels__note-line">{c.note}</span>}
                    <span className="mono channels__arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
              <li className="channels__item">
                <div className="channels__card channels__card--static">
                  <span className="mono channels__label">{contato.channels.networks.label}</span>
                  <span className="channels__email">{contato.channels.networks.names.join("  ·  ")}</span>
                </div>
              </li>
            </ul>
            <p className="channels__note">{contato.channels.note}</p>
          </aside>
        </div>
      </section>
    </div>
  );
}
