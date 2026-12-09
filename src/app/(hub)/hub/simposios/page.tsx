import type { Metadata } from "next";
import { Suspense } from "react";
import { EventsView } from "@/components/hub/simposios/EventsView";
import { RecordingDialog, SignupDialog } from "@/components/hub/simposios/EventDialogs";

export const metadata: Metadata = { title: "Simpósios · Hub" };

export default function SimposiosPage() {
  return (
    <Suspense>
      <EventsView />
      <SignupDialog />
      <RecordingDialog />
    </Suspense>
  );
}
