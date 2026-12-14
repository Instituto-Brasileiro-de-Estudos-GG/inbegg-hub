import type { Metadata } from "next";
import { Suspense } from "react";
import { SignupWizard } from "@/components/auth/SignupWizard";

export const metadata: Metadata = { title: "Criar conta", robots: { index: false } };

export default function Page() {
  return (
    <Suspense>
      <SignupWizard />
    </Suspense>
  );
}
