import { Suspense } from "react";
import { HubSidebar } from "@/components/hub/HubSidebar";
import { HubTopbar } from "@/components/hub/HubTopbar";
import { HubTabbar } from "@/components/hub/HubTabbar";
import { SearchPalette } from "@/components/hub/SearchPalette";
import { HubProviders } from "@/components/hub/HubProviders";
import { GateDialog, SessionExpiredDialog } from "@/components/hub/dialogs/SessionDialogs";
import { VerificationDialog } from "@/components/hub/dialogs/VerificationDialog";
import "@/styles/site.css";
import "@/styles/hub.css";

/** Casca do Hub Multipolar. Sem Lenis (SPEC §2): rolagem nativa e microinterações curtas. */
export default function HubLayout({ children }: { children: React.ReactNode }) {
  return (
    <HubProviders>
    <div className="hub">
      <HubSidebar />
      <div className="hub__body">
        <Suspense>
          <HubTopbar />
        </Suspense>
        <main id="conteudo" tabIndex={-1} className="hub__main">
          {children}
        </main>
      </div>
      <HubTabbar />
      <Suspense>
        <SearchPalette />
        <GateDialog />
        <SessionExpiredDialog />
        <VerificationDialog />
      </Suspense>
    </div>
    </HubProviders>
  );
}
