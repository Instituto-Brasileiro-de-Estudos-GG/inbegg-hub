import type { Metadata } from "next";
import { Suspense } from "react";
import { ObservatoryView } from "@/components/hub/observatorio/ObservatoryView";
import { TableDialog } from "@/components/hub/observatorio/TableDialog";

export const metadata: Metadata = {
  title: "Observatório · Hub",
  description: "Mercados, crescimento e soberania digital no Sul Global, comparados ao Norte Global.",
};

export default function ObservatorioPage() {
  return (
    <Suspense>
      <ObservatoryView />
      <TableDialog />
    </Suspense>
  );
}
