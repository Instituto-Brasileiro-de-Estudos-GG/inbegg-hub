import type { Metadata } from "next";
import { InstitutoHero } from "@/components/site/instituto/InstitutoHero";
import { Subnav } from "@/components/site/instituto/Subnav";
import { Mission } from "@/components/site/instituto/Mission";
import { Council } from "@/components/site/instituto/Council";
import { Team } from "@/components/site/instituto/Team";
import { Transparency } from "@/components/site/instituto/Transparency";
import "@/styles/instituto.css";

export const metadata: Metadata = {
  title: "O Instituto",
  description:
    "Missão, governança, equipe e contas abertas do InBEGG, centro de pesquisas independente sobre a economia dos games no Brasil, no BRICS e no Sul Global.",
};

export default function InstitutoPage() {
  return (
    <div className="instituto">
      <InstitutoHero />
      <Subnav />
      <Mission />
      <Council />
      <Team />
      <Transparency />
    </div>
  );
}
