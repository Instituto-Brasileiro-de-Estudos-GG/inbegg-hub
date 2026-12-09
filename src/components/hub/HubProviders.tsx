"use client";

import { DemoSessionProvider } from "@/lib/demo/session";
import { ToastProvider } from "@/components/ui/Toasts";

export function HubProviders({ children }: { children: React.ReactNode }) {
  return (
    <DemoSessionProvider>
      <ToastProvider>{children}</ToastProvider>
    </DemoSessionProvider>
  );
}
