import type { Metadata } from "next";
import { Suspense } from "react";
import { Onboarding } from "@/components/auth/OtherForms";

export const metadata: Metadata = { title: "Boas-vindas", robots: { index: false } };

export default function Page() {
  return (
    <Suspense>
      <Onboarding />
    </Suspense>
  );
}
