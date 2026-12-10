import type { Metadata } from "next";
import { PubList } from "@/components/site/publicacoes/PubList";
import "@/styles/publicacoes.css";

export const metadata: Metadata = {
  title: "Publicações",
  description: "Whitepapers, boletins, relatórios e notas do Radar do InBEGG. Acesso aberto, com fonte citada para cada número.",
};

export default function PublicacoesPage() {
  return <PubList />;
}
