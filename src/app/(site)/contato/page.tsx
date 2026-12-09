import type { Metadata } from "next";
import { ContactView } from "@/components/site/contato/ContactView";
import { Faq } from "@/components/site/contato/Faq";
import { subjects, type SubjectKey } from "@/content/contato";
import "@/styles/contato.css";

export const metadata: Metadata = {
  title: "Contato",
  description: "Fale com o InBEGG sobre pesquisa, parcerias, imprensa, Cooperativa de Dados ou privacidade.",
};

export default async function ContatoPage({ searchParams }: { searchParams: Promise<{ assunto?: string }> }) {
  const { assunto } = await searchParams;
  const initial: SubjectKey = subjects.some((s) => s.key === assunto) ? (assunto as SubjectKey) : "pesquisa";
  return (
    <>
      <ContactView key={initial} initialSubject={initial} />
      <Faq />
    </>
  );
}
