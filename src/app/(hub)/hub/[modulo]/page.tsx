import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { hubModules } from "@/content/hub";

// Módulos ainda não construídos (ordem do SPEC §12). Mostram o estado vazio em vez de um 404.
const BUILT = ["observatorio", "biblioteca", "radar", "simposios", "conexoes", "agora", "calculadora"];
const PENDING = hubModules.filter((m) => !BUILT.includes(m.slug));

export function generateStaticParams() {
  return PENDING.map((m) => ({ modulo: m.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ modulo: string }> }): Promise<Metadata> {
  const { modulo } = await params;
  const m = PENDING.find((x) => x.slug === modulo);
  return { title: m ? `${m.label} · Hub` : "Hub" };
}

export default async function HubModulePending({ params }: { params: Promise<{ modulo: string }> }) {
  const { modulo } = await params;
  const m = PENDING.find((x) => x.slug === modulo);
  if (!m) notFound();
  return (
    <div className="hub-page">
      <h1 className="display hub-page__title" tabIndex={-1}>
        {m.label}
      </h1>
      <div className="hub-state" role="status">
        <span className={`hub-state__sq tone-bg--${m.tone}`} aria-hidden="true" />
        <p className="mono hub-state__label">Módulo em construção</p>
        <p className="hub-state__text">Este módulo do Hub entra nas próximas etapas. Enquanto isso, o Observatório já está no ar.</p>
        <Link href="/hub/observatorio" className="btn btn--outline">
          Ir para o Observatório <span className="btn__arrow" aria-hidden="true">↗</span>
        </Link>
      </div>
    </div>
  );
}
