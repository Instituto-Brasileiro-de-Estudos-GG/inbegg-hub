import type { Metadata } from "next";
import { Suspense } from "react";
import { MfaChallenge } from "@/components/auth/MfaChallenge";

export const metadata: Metadata = { title: "Verificação em 2 etapas", robots: { index: false } };

export default function Page() {
  return (
    <Suspense>
      <MfaChallenge />
    </Suspense>
  );
}
