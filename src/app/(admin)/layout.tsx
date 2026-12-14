import type { Metadata } from "next";
import { Suspense } from "react";
import { HubProviders } from "@/components/hub/HubProviders";
import { AdminShell } from "@/components/admin/AdminShell";
import "@/styles/site.css";
import "@/styles/hub.css";
import "@/styles/admin.css";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin · InBEGG" }, robots: { index: false } };

/** Back-office (Figma 04). Desktop (1024px+), tema claro com barra lateral escura. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <HubProviders>
      <Suspense>
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </HubProviders>
  );
}
