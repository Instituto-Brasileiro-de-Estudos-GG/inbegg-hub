import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import "@/styles/site.css";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="conteudo" tabIndex={-1}>
    <section className="nf gridlines" aria-labelledby="nf-title">
      <div className="wrap">
        <p className="eyebrow">
          <span className="eyebrow__index">Erro 404</span>
          <span>Rota não mapeada</span>
        </p>
        <h1 id="nf-title" className="display nf__title">
          404
        </h1>
        <p className="nf__lead">
          Esta página ainda não foi construída ou o endereço mudou. O site está em desenvolvimento: por enquanto só a Home está no ar.
        </p>
        <Link className="btn btn--primary" href="/">
          Ir para o início <span className="btn__arrow" aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
      </main>
      <SiteFooter />
    </>
  );
}
