import Link from "next/link";

/** Trilho vertical e breadcrumb comuns às páginas internas do site (Figma: Hero Instituto / Hero Contato). */
export function PageRail({ text }: { text: string }) {
  return (
    <p className="hero__rail mono" aria-hidden="true">
      {text}
    </p>
  );
}

export function Breadcrumb({ current }: { current: string }) {
  return (
    <nav aria-label="Você está em" className="breadcrumb mono">
      <ol>
        <li>
          <Link href="/">Início</Link>
        </li>
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}
