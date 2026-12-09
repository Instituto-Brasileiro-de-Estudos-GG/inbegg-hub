import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountView } from "@/components/hub/conta/AccountView";
import { MemberOnly } from "@/components/hub/MemberOnly";

export const metadata: Metadata = { title: "Minha conta · Hub" };

export default function ContaPage() {
  return (
    <Suspense>
      <MemberOnly title="Minha conta">
        <AccountView />
      </MemberOnly>
    </Suspense>
  );
}
