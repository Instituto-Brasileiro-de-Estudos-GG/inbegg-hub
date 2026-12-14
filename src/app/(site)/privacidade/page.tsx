import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal/LegalPage";
import "@/styles/legal.css";

export const metadata: Metadata = { title: "Política de Privacidade", description: "Como o InBEGG trata dados pessoais no site e no Hub Multipolar." };

export default function Page() {
  return <LegalPage slug="privacidade" />;
}
