import type { Metadata } from "next";
import { Suspense } from "react";
import { AgoraView } from "@/components/hub/agora/AgoraView";

export const metadata: Metadata = { title: "Ágora · Hub" };

export default function AgoraPage() {
  return (
    <Suspense>
      <AgoraView />
    </Suspense>
  );
}
