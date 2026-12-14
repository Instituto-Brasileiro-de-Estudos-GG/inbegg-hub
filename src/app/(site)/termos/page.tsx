import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal/LegalPage";
import "@/styles/legal.css";

export const metadata: Metadata = { title: "Termos de Uso", description: "Regras de uso do Hub Multipolar do InBEGG." };

export default function Page() {
  return <LegalPage slug="termos" />;
}
