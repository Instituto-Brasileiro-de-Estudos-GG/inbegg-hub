import type { Metadata } from "next";
import { Suspense } from "react";
import { LibraryView } from "@/components/hub/biblioteca/LibraryView";
import { DocumentDrawer, SuggestDialog } from "@/components/hub/biblioteca/LibraryDialogs";

export const metadata: Metadata = { title: "Biblioteca · Hub" };

export default function BibliotecaPage() {
  return (
    <Suspense>
      <LibraryView />
      <DocumentDrawer />
      <SuggestDialog />
    </Suspense>
  );
}
