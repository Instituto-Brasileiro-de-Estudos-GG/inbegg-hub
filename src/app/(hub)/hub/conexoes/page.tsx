import type { Metadata } from "next";
import { Suspense } from "react";
import { ConnectionsView } from "@/components/hub/conexoes/ConnectionsView";

export const metadata: Metadata = { title: "Conexões · Hub" };

export default function ConexoesPage() {
  return (
    <Suspense>
      <ConnectionsView />
    </Suspense>
  );
}
