"use client";

import { useId, useState } from "react";

/**
 * Inscrição no Sinal Multipolar. A confirmação dupla (E06) e a gravação do
 * consentimento entram quando o Supabase for ligado; por enquanto avisamos com honestidade.
 */
export function NewsletterForm() {
  const id = useId();
  const [msg, setMsg] = useState("");
  return (
    <form
      className="newsletter"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setMsg("As inscrições abrem com o lançamento do Hub. Nenhum dado foi enviado.");
      }}
    >
      <label htmlFor={`${id}-email`} className="sr-only">
        Seu e-mail
      </label>
      <input id={`${id}-email`} type="email" name="email" autoComplete="email" placeholder="Seu e-mail" className="newsletter__input" />
      <button type="submit" className="btn btn--primary newsletter__btn">
        Assinar <span className="btn__arrow" aria-hidden="true">↗</span>
      </button>
      <p className="newsletter__msg" role="status">
        {msg}
      </p>
    </form>
  );
}
