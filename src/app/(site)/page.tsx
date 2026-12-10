import { Suspense } from "react";
import { Hero } from "@/components/site/home/Hero";
import { Ticker } from "@/components/site/home/Ticker";
import { Axes } from "@/components/site/home/Axes";
import { Observatory } from "@/components/site/home/Observatory";
import { Publications } from "@/components/site/home/Publications";
import { Agenda } from "@/components/site/home/Agenda";
import { About } from "@/components/site/home/About";
import { HubTeaser } from "@/components/site/home/HubTeaser";
import { ManifestoDialog } from "@/components/site/home/ManifestoDialog";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Ticker />
      <Axes />
      <Observatory />
      <Publications />
      <Agenda />
      <About />
      <HubTeaser />
      <Suspense>
        <ManifestoDialog />
      </Suspense>
    </>
  );
}
