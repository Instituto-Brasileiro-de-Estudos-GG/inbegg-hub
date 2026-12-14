import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { footer as f } from "@/content/home";
import { NewsletterForm } from "./NewsletterForm";

/** § Rodapé (Figma 18:4387). */
export function SiteFooter() {
  return (
    <footer className="site-footer gridlines">
      <div className="wrap site-footer__grid">
        <div className="site-footer__news">
          <h2 className="eyebrow">
            <span className="eyebrow__index">{f.index}</span>
            <span>{f.newsletter.label}</span>
          </h2>
          <p className="site-footer__text">{f.newsletter.text}</p>
          <NewsletterForm />
        </div>
        <nav className="site-footer__cols" aria-label="Rodapé">
          {f.columns.map((c) => (
            <div key={c.title}>
              <h2 className="mono site-footer__col-title">{c.title}</h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l}>
                    <Link href={c.title === "Hub" ? "/hub" : c.title === "Contato" ? "/contato" : "/instituto"} className="site-footer__link">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="site-footer__brand">
          <Logo className="site-footer__logo" />
          <p className="mono site-footer__org">
            Instituto Brasileiro de Estudos em Games
            <br />
            Centro de pesquisas independente · Brasil
          </p>
          <ul className="site-footer__legal">
            {f.legal.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="mono" scroll={l.href.startsWith("?") ? false : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="mono site-footer__corridors" aria-hidden="true">
          {f.corridors}
        </p>
      </div>
      <div className="site-footer__bar">
        <p className="mono site-footer__secure">
          <span className="site-footer__dot" aria-hidden="true" /> Conexão segura
        </p>
        <Link href="/hub/observatorio" className="mono site-footer__hub">
          &gt; Acessar o Hub<span className="site-footer__cursor" aria-hidden="true">_</span>
        </Link>
        <p className="mono site-footer__copy">© 2026 InBEGG · v1.0</p>
      </div>
    </footer>
  );
}
