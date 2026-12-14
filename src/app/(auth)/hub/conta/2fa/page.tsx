import type { Metadata } from "next";
import { Suspense } from "react";
import { MfaSetup } from "@/components/auth/MfaSetup";

export const metadata: Metadata = { title: "Ativar 2FA", robots: { index: false } };

export default function Page() {
  return (
    <Suspense>
      <MfaSetup />
    </Suspense>
  );
}
