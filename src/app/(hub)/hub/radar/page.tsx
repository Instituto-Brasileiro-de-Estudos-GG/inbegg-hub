import type { Metadata } from "next";
import { Suspense } from "react";
import { RadarView } from "@/components/hub/radar/RadarView";
import { AlertsDialog, NormDrawer } from "@/components/hub/radar/RadarDialogs";

export const metadata: Metadata = { title: "Radar regulatório · Hub" };

export default function RadarPage() {
  return (
    <Suspense>
      <RadarView />
      <NormDrawer />
      <AlertsDialog />
    </Suspense>
  );
}
