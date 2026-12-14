import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal/LegalPage";
import "@/styles/legal.css";

export const metadata: Metadata = { title: "Declaração de Acessibilidade", description: "Compromisso do InBEGG com a WCAG 2.2 AA e como relatar barreiras." };

export default function Page() {
  return <LegalPage slug="acessibilidade" />;
}
