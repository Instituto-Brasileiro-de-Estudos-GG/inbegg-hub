import type { Metadata } from "next";
import { Suspense } from "react";
import { PrivacyCenter } from "@/components/hub/conta/PrivacyCenter";
import { MemberOnly } from "@/components/hub/MemberOnly";

export const metadata: Metadata = { title: "Central de Privacidade · Hub" };

export default function PrivacidadePage() {
  return (
    <Suspense>
      <MemberOnly title="Privacidade">
        <PrivacyCenter />
      </MemberOnly>
    </Suspense>
  );
}
