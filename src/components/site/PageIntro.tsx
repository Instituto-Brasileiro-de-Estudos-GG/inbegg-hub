import Link from "next/link";

/** Trilho vertical e breadcrumb comuns às páginas internas do site (Figma: Hero Instituto / Hero Contato). */
export function PageRail({ text }: { text: string }) {
  return (
    <p className="hero__rail mono" aria-hidden="true">
      {text}
    </p>
  );
}

export function Breadcrumb({ current, trail = [] }: { current: string; trail?: { label: string; href: string }[] }) {
  return (
    <nav aria-label="Você está em" className="breadcrumb mono">
      <ol>
        <li>
          <Link href="/">Início</Link>
        </li>
        {trail.map((t) => (
          <li key={t.href}>
            <Link href={t.href}>{t.label}</Link>
          </li>
        ))}
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}
